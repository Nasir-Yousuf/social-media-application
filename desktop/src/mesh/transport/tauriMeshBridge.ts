/**
 * Clearfeed Native Windows Desktop Tauri 2 Mesh Bridge
 *
 * Bridges the Desktop UI / MeshRouter with the native Rust WinRT BLE (Dual-Role)
 * and Tokio TCP/UDP LAN mesh daemon running in Tauri.
 */

import { isTauri } from '../../services/secureStorage';
import desktopLanTransport from './lanTransport';
import { bytesToHex, hexToBytes } from '@clearfeed/mesh-core';

export interface NativeMeshPeer {
  id: string;
  name: string;
  rssi: number;
  transport: 'BLE' | 'LAN' | 'WIFI_DIRECT';
  lastSeen: number;
  pubkey: string;
  isDirect: boolean;
  ip?: string | null;
  port?: number | null;
}

export interface NativeMeshDiagnostics {
  running: boolean;
  transportState?: string;
  bleStatus?: string;
  bleAvailable?: boolean;
  lanRunning?: boolean;
  batterySaver: boolean;
  relayEnabled: boolean;
  activePeersCount: number;
  storedPacketsCount: number;
  packetsForwarded: number;
  packetsDropped: number;
  bytesReceived: number;
  bytesSent: number;
}

export interface NativePacketEvent {
  transport: 'BLE' | 'LAN';
  peerId: string;
  bytesHex: string;
}

type PeerListener = (peers: NativeMeshPeer[]) => void;
type PacketListener = (bytes: Uint8Array, meta: { transport: string; peerId: string }) => void;
type TransportStateListener = (info: {
  state: string;
  bleStatus?: string;
  lanRunning?: boolean;
  peersCount?: number;
}) => void;
type AckListener = (ack: { packetId: string; recipientPubkey: string; timestamp: number }) => void;

class TauriMeshBridge {
  private peerListeners: Set<PeerListener> = new Set();
  private packetListeners: Set<PacketListener> = new Set();
  private stateListeners: Set<TransportStateListener> = new Set();
  private ackListeners: Set<AckListener> = new Set();
  private unlistenFunctions: Array<() => void> = [];
  private isInitialized = false;

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (!isTauri()) {
      desktopLanTransport.onPeers((lanPeers) => {
        const mapped: NativeMeshPeer[] = lanPeers.map((p) => ({
          id: p.peerId,
          name: p.nickname || `Node-${p.peerId.slice(0, 6)}`,
          rssi: -50,
          transport: p.transport,
          lastSeen: p.lastSeen,
          pubkey: p.pubKeyPrefix,
          isDirect: true,
        }));
        this.notifyPeers(mapped);
      });
      return;
    }

    try {
      const { listen } = await import('@tauri-apps/api/event');

      const unlistenPeer = await listen<NativeMeshPeer[]>('mesh://peer-updated', (event) => {
        if (event.payload) {
          this.notifyPeers(event.payload);
        }
      });
      this.unlistenFunctions.push(unlistenPeer);

      const unlistenPacket = await listen<NativePacketEvent>('mesh://packet-received', (event) => {
        if (event.payload?.bytesHex) {
          try {
            const bytes = hexToBytes(event.payload.bytesHex);
            for (const l of this.packetListeners) {
              try {
                l(bytes, {
                  transport: event.payload.transport,
                  peerId: event.payload.peerId,
                });
              } catch {}
            }
          } catch {}
        }
      });
      this.unlistenFunctions.push(unlistenPacket);

      const unlistenState = await listen<any>('mesh://transport-state', (event) => {
        if (event.payload) {
          for (const l of this.stateListeners) {
            try {
              l(event.payload);
            } catch {}
          }
        }
      });
      this.unlistenFunctions.push(unlistenState);

      const unlistenAck = await listen<{ packetId: string; recipientPubkey: string; timestamp: number }>(
        'mesh://ack-received',
        (event) => {
          if (event.payload) {
            for (const l of this.ackListeners) {
              try {
                l(event.payload);
              } catch {}
            }
          }
        }
      );
      this.unlistenFunctions.push(unlistenAck);
    } catch (err) {
      console.warn('[TauriMeshBridge] Failed to bind native event listeners:', err);
    }
  }

  public async startMesh(config?: {
    nickname?: string;
    pubkeyHex?: string;
    secretKeyHex?: string;
    listenPort?: number;
    enableBle?: boolean;
    enableLan?: boolean;
    batterySaver?: boolean;
    relayEnabled?: boolean;
  }): Promise<boolean> {
    await this.initialize();
    if (!isTauri()) {
      await desktopLanTransport.start(
        config?.nickname,
        config?.pubkeyHex?.slice(0, 16),
        config?.listenPort ?? 49152
      );
      return true;
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<boolean>('mesh_start', {
        config: {
          nickname: config?.nickname,
          pubkeyHex: config?.pubkeyHex,
          secretKeyHex: config?.secretKeyHex,
          listenPort: config?.listenPort ?? 49152,
          enableBle: config?.enableBle ?? true,
          enableLan: config?.enableLan ?? true,
          batterySaver: config?.batterySaver ?? false,
          relayEnabled: config?.relayEnabled ?? true,
        },
      });
    } catch (err) {
      console.error('[TauriMeshBridge] mesh_start failed:', err);
      return false;
    }
  }

  public async stopMesh(): Promise<boolean> {
    if (!isTauri()) {
      desktopLanTransport.stop();
      return true;
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<boolean>('mesh_stop');
    } catch (err) {
      console.error('[TauriMeshBridge] mesh_stop failed:', err);
      return false;
    }
  }

  public async sendPacketBytes(
    payloadBytes: Uint8Array,
    targetPeerId?: string
  ): Promise<{ success: boolean; sentLanTargets?: number; sentBleTargets?: number }> {
    if (!isTauri()) {
      return { success: false };
    }
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke('mesh_send_packet', {
        targetPeerId: targetPeerId || null,
        payloadHex: bytesToHex(payloadBytes),
      });
    } catch (err) {
      console.warn('[TauriMeshBridge] mesh_send_packet warning:', err);
      return { success: false };
    }
  }

  public async sendMessage(
    recipientPubkey: string,
    text: string,
    ttl?: number,
    priority?: number
  ): Promise<string | null> {
    if (!isTauri()) {
      return null;
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<string>('mesh_send_message', {
        recipientPubkey,
        text,
        ttl: ttl ?? 5,
        priority: priority ?? 1,
      });
    } catch (err) {
      console.error('[TauriMeshBridge] mesh_send_message failed:', err);
      return null;
    }
  }

  public async getPeers(): Promise<NativeMeshPeer[]> {
    if (!isTauri()) {
      return desktopLanTransport.getPeers().map((p) => ({
        id: p.peerId,
        name: p.nickname || `Node-${p.peerId.slice(0, 6)}`,
        rssi: -50,
        transport: p.transport,
        lastSeen: p.lastSeen,
        pubkey: p.pubKeyPrefix,
        isDirect: true,
      }));
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<NativeMeshPeer[]>('mesh_get_peers');
    } catch (err) {
      console.warn('[TauriMeshBridge] mesh_get_peers notice:', err);
      return [];
    }
  }

  public async getDiagnostics(): Promise<NativeMeshDiagnostics | null> {
    if (!isTauri()) {
      return {
        running: true,
        transportState: 'READY_OFFLINE',
        bleAvailable: false,
        lanRunning: true,
        batterySaver: false,
        relayEnabled: true,
        activePeersCount: desktopLanTransport.getPeers().length,
        storedPacketsCount: 0,
        packetsForwarded: 0,
        packetsDropped: 0,
        bytesReceived: 0,
        bytesSent: 0,
      };
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<NativeMeshDiagnostics>('mesh_get_diagnostics');
    } catch (err) {
      console.warn('[TauriMeshBridge] mesh_get_diagnostics notice:', err);
      return null;
    }
  }

  public async setBatterySaver(enabled: boolean): Promise<boolean> {
    if (!isTauri()) return true;
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<boolean>('mesh_set_battery_saver', { enabled });
    } catch {
      return false;
    }
  }

  public async setRelayEnabled(enabled: boolean): Promise<boolean> {
    if (!isTauri()) return true;
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<boolean>('mesh_set_relay_enabled', { enabled });
    } catch {
      return false;
    }
  }

  public onPeers(listener: PeerListener): () => void {
    this.peerListeners.add(listener);
    return () => this.peerListeners.delete(listener);
  }

  public onPacket(listener: PacketListener): () => void {
    this.packetListeners.add(listener);
    return () => this.packetListeners.delete(listener);
  }

  public onTransportState(listener: TransportStateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  public onAck(listener: AckListener): () => void {
    this.ackListeners.add(listener);
    return () => this.ackListeners.delete(listener);
  }

  private notifyPeers(peers: NativeMeshPeer[]): void {
    for (const l of this.peerListeners) {
      try {
        l(peers);
      } catch {}
    }
  }

  public dispose(): void {
    for (const u of this.unlistenFunctions) {
      try {
        u();
      } catch {}
    }
    this.unlistenFunctions = [];
  }
}

export const tauriMeshBridge = new TauriMeshBridge();
export default tauriMeshBridge;
