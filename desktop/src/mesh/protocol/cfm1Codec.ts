import {
  CFM1_MAGIC,
  CFM1_VERSION,
  CFM1Frame,
  CFM1PacketType,
  bytesToHex,
  hexToBytes,
  serializeCFM1Frame,
  deserializeCFM1Frame,
  signFrame,
  verifyFrameSignature,
  computeSha256,
} from '@clearfeed/mesh-core';
import { MeshEnvelope, PacketType, BROADCAST_PUBKEY, createEnvelope } from './wireProtocol';

function mapEnvelopeTypeToCFM1(type: number): CFM1PacketType {
  switch (type) {
    case PacketType.BEACON:
      return CFM1PacketType.BEACON_HELLO;
    case PacketType.ANNOUNCE:
    case PacketType.KEY_EXCHANGE:
      return CFM1PacketType.HANDSHAKE;
    case PacketType.ROUTED_DATA:
      return CFM1PacketType.BROADCAST_SIGNED;
    case PacketType.DELIVERY_ACK:
      return CFM1PacketType.DELIVERY_ACK;
    case PacketType.SYNC_SUMMARY:
      return CFM1PacketType.SYNC_SUMMARY;
    default:
      return CFM1PacketType.BROADCAST_SIGNED;
  }
}

function to32Bytes(hexStr: string | undefined): Uint8Array {
  if (!hexStr || hexStr.toLowerCase() === BROADCAST_PUBKEY) {
    return new Uint8Array(32);
  }
  const clean = hexStr.trim().toLowerCase();
  if (clean.length === 64 && /^[0-9a-f]+$/.test(clean)) {
    return hexToBytes(clean);
  }
  return new Uint8Array(32);
}

function derive16BytePacketId(packetId: string): Uint8Array {
  const utf8 = new TextEncoder().encode(packetId || `${Date.now()}`);
  return computeSha256(utf8).slice(0, 16);
}

/**
 * Encodes a JS MeshEnvelope into a canonical binary CFM1Frame signed with Ed25519
 * so Windows WinRT BLE / TCP and Android BleMeshService.kt / LanWifiMeshService.kt
 * can exchange and verify frames identically.
 */
export function envelopeToCFM1Bytes(
  envelope: MeshEnvelope,
  secretKeyHex: string
): Uint8Array {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(envelope));
  const senderPubkey = to32Bytes(envelope.senderPubkey);
  const recipientPubkey = to32Bytes(envelope.recipientPubkey);
  const packetId = derive16BytePacketId(envelope.packetId);
  const secretBytes = hexToBytes(secretKeyHex);

  const frame: CFM1Frame = {
    magic: CFM1_MAGIC,
    version: CFM1_VERSION,
    packetType: mapEnvelopeTypeToCFM1(envelope.type),
    ttl: Math.max(1, Math.min(7, envelope.hopsRemaining || 5)),
    hopCount: Math.max(0, Math.min(7, envelope.hopCount || 0)),
    packetId,
    senderPubkey,
    recipientPubkey,
    timestampMs: BigInt(envelope.timestamp || Date.now()),
    nonce: new Uint8Array(12),
    payloadLen: jsonBytes.length,
    ciphertext: jsonBytes,
    tag: new Uint8Array(16),
    signature: new Uint8Array(64),
  };

  frame.signature = signFrame(secretBytes, frame);
  return serializeCFM1Frame(frame);
}

/**
 * Decodes inbound binary CFM1Frame bytes (or raw UTF-8 JSON MeshEnvelope bytes)
 * back into a validated MeshEnvelope for MeshRouter.
 */
export function decodeInboundBytesToEnvelope(rawBytes: Uint8Array): MeshEnvelope | null {
  if (!rawBytes || rawBytes.length === 0) return null;

  // 1. Canonical binary CFM1Frame ('C','F','M','1')
  if (
    rawBytes.length >= 190 &&
    rawBytes[0] === 0x43 &&
    rawBytes[1] === 0x46 &&
    rawBytes[2] === 0x4d &&
    rawBytes[3] === 0x31
  ) {
    try {
      const frame = deserializeCFM1Frame(rawBytes);
      if (!verifyFrameSignature(frame)) {
        console.warn('[CFM1Codec] Dropping binary CFM1 frame with invalid Ed25519 signature');
        return null;
      }

      const payloadStr = new TextDecoder().decode(frame.ciphertext).trim();
      if (payloadStr.startsWith('{') && payloadStr.endsWith('}')) {
        const parsed = JSON.parse(payloadStr) as MeshEnvelope;
        if (parsed && parsed.magic === 'CFM1') {
          return parsed;
        }
      }

      // Native Rust frame (e.g., mesh_send_message raw text)
      const senderHex = bytesToHex(frame.senderPubkey);
      const recHex = bytesToHex(frame.recipientPubkey);
      const isZeroRec = /^0+$/.test(recHex);
      return createEnvelope({
        type: PacketType.ROUTED_DATA,
        packetId: `cfm-${bytesToHex(frame.packetId)}`,
        senderPubkey: senderHex,
        recipientPubkey: isZeroRec ? BROADCAST_PUBKEY : recHex,
        hopsRemaining: frame.ttl,
        hopCount: frame.hopCount,
        payload: {
          text: payloadStr,
          senderNickname: `Node_${senderHex.slice(0, 6).toUpperCase()}`,
        },
      });
    } catch (err: any) {
      console.warn('[CFM1Codec] Binary CFM1 decode failed:', err?.message);
      return null;
    }
  }

  // 2. UTF-8 JSON MeshEnvelope fallback
  try {
    const str = new TextDecoder().decode(rawBytes).trim();
    if (str.startsWith('{') && str.endsWith('}')) {
      const parsed = JSON.parse(str) as MeshEnvelope;
      if (parsed && parsed.magic === 'CFM1') {
        return parsed;
      }
    }
  } catch {}

  return null;
}
