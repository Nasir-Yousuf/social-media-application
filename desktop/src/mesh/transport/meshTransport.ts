import { MeshEnvelope } from '../protocol/wireProtocol';
import { envelopeToCFM1Bytes, decodeInboundBytesToEnvelope } from '../protocol/cfm1Codec';
import socketService from '../../services/socket';
import { isTauri } from '../../services/secureStorage';
import meshStorage from '../storage/meshStorage';
import tauriMeshBridge from './tauriMeshBridge';
import desktopLanTransport from './lanTransport';

export enum TransportState {
  INITIALIZING = 'INITIALIZING',
  READY_OFFLINE = 'READY_OFFLINE',
  SCANNING = 'SCANNING',
  CONNECTED_PEERS = 'CONNECTED_PEERS',
  NO_PEERS_FOUND = 'NO_PEERS_FOUND',
  BLUETOOTH_OFF = 'BLUETOOTH_OFF',
  PERMISSIONS_NEEDED = 'PERMISSIONS_NEEDED',
  UNSUPPORTED = 'UNSUPPORTED',
}

class DesktopMeshTransportManager {
  private currentState: TransportState = TransportState.INITIALIZING;
  private subscribers: Set<(state: TransportState) => void> = new Set();
  private packetListeners: Set<(envelope: MeshEnvelope) => void> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;
  private isSocketBound = false;
  private isNativeBound = false;
  private peerCount = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel('clearfeed_mesh_local_bus');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data && event.data.magic === 'CFM1') {
            this.emitIncomingPacket(event.data);
          }
        };
      } catch {}
    }

    // Listen to local JS LAN transport fallback
    desktopLanTransport.onPacket((envelope: MeshEnvelope) => {
      this.emitIncomingPacket(envelope);
    });

    desktopLanTransport.onPeers((peers) => {
      if (!isTauri()) {
        this.peerCount = peers.length;
        this.currentState = this.peerCount > 0 ? TransportState.CONNECTED_PEERS : TransportState.READY_OFFLINE;
        this.notifyState();
      }
    });
  }

  public async initialize(identity?: {
    nickname?: string;
    publicKeyHex?: string;
    secretKeyHex?: string;
  }): Promise<void> {
    try {
      if (!this.isSocketBound) {
        this.isSocketBound = true;
        socketService.on('mesh:packet', (envelope: MeshEnvelope) => {
          if (envelope && envelope.magic === 'CFM1') {
            this.emitIncomingPacket(envelope);
          }
        });
      }

      // 1. Native Windows Tauri WinRT BLE + Tokio LAN Mesh Daemon
      if (isTauri()) {
        if (!this.isNativeBound) {
          this.isNativeBound = true;

          tauriMeshBridge.onPacket((bytes) => {
            const envelope = decodeInboundBytesToEnvelope(bytes);
            if (envelope) {
              this.emitIncomingPacket(envelope);
            }
          });

          tauriMeshBridge.onPeers((nativePeers) => {
            this.peerCount = nativePeers.length;
            if (this.peerCount > 0) {
              this.currentState = TransportState.CONNECTED_PEERS;
            }
            this.notifyState();
          });

          tauriMeshBridge.onTransportState((info) => {
            if (info?.state && info.state in TransportState) {
              this.currentState = info.state as TransportState;
              this.notifyState();
            }
          });
        }

        const id = identity || (await meshStorage.loadIdentity());
        await tauriMeshBridge.startMesh({
          nickname: id?.nickname,
          pubkeyHex: id?.publicKeyHex,
          secretKeyHex: id?.secretKeyHex,
          enableBle: true,
          enableLan: true,
        });

        const diag = await tauriMeshBridge.getDiagnostics();
        if (diag?.transportState && diag.transportState in TransportState) {
          this.currentState = diag.transportState as TransportState;
        } else {
          this.currentState = this.peerCount > 0 ? TransportState.CONNECTED_PEERS : TransportState.READY_OFFLINE;
        }
        this.notifyState();
        return;
      }

      // 2. Non-Tauri browser/preview fallback
      await desktopLanTransport.start();
      this.currentState = this.peerCount > 0 ? TransportState.CONNECTED_PEERS : TransportState.READY_OFFLINE;
      this.notifyState();
    } catch {
      this.currentState = TransportState.UNSUPPORTED;
      this.notifyState();
    }
  }

  public onStateChange(cb: (state: TransportState) => void): () => void {
    this.subscribers.add(cb);
    cb(this.currentState);
    return () => this.subscribers.delete(cb);
  }

  private notifyState(): void {
    for (const cb of this.subscribers) {
      try {
        cb(this.currentState);
      } catch {}
    }
  }

  public setState(state: TransportState): void {
    this.currentState = state;
    this.notifyState();
  }

  public onPacket(cb: (envelope: MeshEnvelope) => void): () => void {
    this.packetListeners.add(cb);
    return () => this.packetListeners.delete(cb);
  }

  public emitIncomingPacket(envelope: MeshEnvelope): void {
    for (const listener of this.packetListeners) {
      try {
        listener(envelope);
      } catch (err: any) {
        console.warn('[DesktopMeshTransport] Listener error:', err?.message);
      }
    }
  }

  private async transmitNative(envelope: MeshEnvelope, targetPeerPubkey?: string): Promise<boolean> {
    if (!isTauri()) return false;
    try {
      const id = await meshStorage.loadIdentity();
      if (!id?.secretKeyHex) return false;
      const frameBytes = envelopeToCFM1Bytes(envelope, id.secretKeyHex);
      const targetPrefix = targetPeerPubkey ? targetPeerPubkey.slice(0, 16) : undefined;
      const res = await tauriMeshBridge.sendPacketBytes(frameBytes, targetPrefix);
      return Boolean(res.success);
    } catch (err: any) {
      console.warn('[DesktopMeshTransport] Native BLE/LAN transmit warning:', err?.message);
      return false;
    }
  }

  public async broadcastPacket(envelope: MeshEnvelope): Promise<boolean> {
    let sent = false;

    // 1. Native WinRT Bluetooth LE + Tokio LAN (works 100% with Wi-Fi OFF)
    if (await this.transmitNative(envelope)) {
      sent = true;
    }

    // 2. Local window BroadcastChannel
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(envelope);
        sent = true;
      } catch {}
    }

    // 3. Socket.io relay when online
    try {
      if (socketService.isConnected) {
        socketService.emit('mesh:packet', envelope);
        sent = true;
      }
    } catch {}

    return sent;
  }

  public async sendDirect(peerPubkey: string, envelope: MeshEnvelope): Promise<boolean> {
    if (isTauri()) {
      await this.transmitNative(envelope, peerPubkey);
    }
    return this.broadcastPacket(envelope);
  }

  public getStateExplanation(): string {
    switch (this.currentState) {
      case TransportState.READY_OFFLINE:
        return 'Offline radio ready. Turn on Bluetooth to discover and message nearby phones or desktops even with Wi-Fi turned off.';
      case TransportState.SCANNING:
        return 'Scanning & advertising over Windows Bluetooth LE (CFM1) and Local LAN. Nearby devices will appear automatically.';
      case TransportState.NO_PEERS_FOUND:
        return 'No nearby peers found yet. Keep Bluetooth enabled on both devices and open Clearfeed Mesh nearby.';
      case TransportState.BLUETOOTH_OFF:
        return 'Windows Bluetooth radio is turned OFF. Turn on Bluetooth in Windows Settings to message nearby devices without Wi-Fi.';
      case TransportState.PERMISSIONS_NEEDED:
        return 'Bluetooth permissions are required to discover and connect to nearby Mesh peers.';
      case TransportState.CONNECTED_PEERS:
        return `Connected to nearby mesh peers (${this.peerCount} active over Bluetooth LE / LAN). Offline encrypted messaging active.`;
      case TransportState.UNSUPPORTED:
        return 'Bluetooth Low Energy hardware was not detected on this machine. Local LAN & protocol core remain active.';
      default:
        return 'Initializing Windows Bluetooth LE & LAN mesh subsystem...';
    }
  }
}

export const meshTransport = new DesktopMeshTransportManager();
export default meshTransport;
