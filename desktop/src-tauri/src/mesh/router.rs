use std::collections::{HashMap, HashSet};
use std::sync::Arc;
use serde::{Deserialize, Serialize};

use super::lan::{LanPeerRecord, LanTransport};
use super::ble::{BlePeerRecord, BleRadioStatus, BleTransport};
use super::protocol::CFM1Frame;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MeshPeerInfo {
    pub id: String,
    pub name: String,
    pub rssi: i16,
    pub transport: String, // "BLE" | "LAN" | "WIFI_DIRECT"
    pub last_seen: u64,
    pub pubkey: String,
    pub is_direct: bool,
    pub status: String, // "discovered", "verified", "blocked"
    pub hop_distance: u8,
    pub safety_number: String,
    pub ip: Option<String>,
    pub port: Option<u16>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MeshStats {
    pub packets_sent: u64,
    pub packets_relayed: u64,
    pub packets_stored: u64,
    pub acks_verified: u64,
    pub dropped_invalid_signatures: u64,
    pub dropped_duplicates: u64,
    pub bytes_sent: u64,
    pub bytes_received: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StoreForwardPacket {
    pub packet_id: [u8; 16],
    pub sender_pubkey: [u8; 32],
    pub recipient_pubkey: [u8; 32],
    pub packet_type: u8,
    pub priority: u8,
    pub raw_bytes: Vec<u8>,
    pub size_bytes: usize,
    pub timestamp_ms: u64,
    pub ttl: u8,
    pub hop_count: u8,
    pub created_at: u64,
}

pub struct MeshRouter {
    pub my_pubkey: [u8; 32],
    pub my_secret: [u8; 32],
    pub my_nickname: String,
    pub relay_enabled: bool,
    pub battery_saver_mode: bool,
    pub ble_status: BleRadioStatus,
    pub lan_running: bool,

    pub peers: HashMap<String, MeshPeerInfo>,
    pub lan_endpoints: HashMap<String, LanPeerRecord>,
    pub ble_endpoints: HashMap<String, BlePeerRecord>,
    pub verified_peers: HashSet<String>,
    pub blocked_peers: HashSet<String>,
    pub seen_packets: HashSet<[u8; 16]>,
    pub store_and_forward_queue: Vec<StoreForwardPacket>,
    pub stats: MeshStats,
    pub peer_anomaly_scores: HashMap<String, u32>,

    pub lan_transport: Option<Arc<LanTransport>>,
    pub ble_transport: Option<Arc<BleTransport>>,
}

impl MeshRouter {
    pub const MAX_SF_BYTES: usize = 25 * 1024 * 1024; // 25 MB
    pub const MAX_SF_AGE_MS: u64 = 48 * 60 * 60 * 1000; // 48 Hours
    pub const MAX_PER_SENDER: usize = 50;

    pub fn new(pubkey: [u8; 32], secret: [u8; 32], nickname: String) -> Self {
        Self {
            my_pubkey: pubkey,
            my_secret: secret,
            my_nickname: nickname,
            relay_enabled: true,
            battery_saver_mode: false,
            ble_status: BleRadioStatus::Initializing,
            lan_running: false,
            peers: HashMap::new(),
            lan_endpoints: HashMap::new(),
            ble_endpoints: HashMap::new(),
            verified_peers: HashSet::new(),
            blocked_peers: HashSet::new(),
            seen_packets: HashSet::new(),
            store_and_forward_queue: Vec::new(),
            stats: MeshStats::default(),
            peer_anomaly_scores: HashMap::new(),
            lan_transport: None,
            ble_transport: None,
        }
    }

    pub fn upsert_ble_peer(&mut self, rec: BlePeerRecord) {
        let key = if !rec.truncated_pubkey.is_empty() {
            rec.truncated_pubkey.to_lowercase()
        } else {
            rec.peer_id.to_lowercase()
        };
        self.ble_endpoints.insert(key.clone(), rec.clone());

        let existing = self.peers.get(&key).cloned();
        let transport = if self.lan_endpoints.contains_key(&key) {
            "LAN".to_string()
        } else {
            "BLE".to_string()
        };

        self.peers.insert(
            key.clone(),
            MeshPeerInfo {
                id: rec.peer_id,
                name: rec.nickname,
                rssi: rec.rssi,
                transport,
                last_seen: rec.last_seen_ms,
                pubkey: if !rec.truncated_pubkey.is_empty() {
                    rec.truncated_pubkey
                } else {
                    existing.as_ref().map(|p| p.pubkey.clone()).unwrap_or_default()
                },
                is_direct: true,
                status: existing.as_ref().map(|p| p.status.clone()).unwrap_or_else(|| "discovered".to_string()),
                hop_distance: 0,
                safety_number: existing.as_ref().map(|p| p.safety_number.clone()).unwrap_or_default(),
                ip: existing.as_ref().and_then(|p| p.ip.clone()),
                port: existing.as_ref().and_then(|p| p.port),
            },
        );
    }

    pub fn upsert_lan_peer(&mut self, rec: LanPeerRecord) {
        let key = if !rec.pubkey_prefix.is_empty() {
            rec.pubkey_prefix.to_lowercase()
        } else {
            rec.peer_id.to_lowercase()
        };
        self.lan_endpoints.insert(key.clone(), rec.clone());

        let existing = self.peers.get(&key).cloned();
        self.peers.insert(
            key,
            MeshPeerInfo {
                id: rec.peer_id,
                name: rec.nickname,
                rssi: -40,
                transport: "LAN".to_string(),
                last_seen: rec.last_seen_ms,
                pubkey: if !rec.pubkey_prefix.is_empty() {
                    rec.pubkey_prefix
                } else {
                    existing.as_ref().map(|p| p.pubkey.clone()).unwrap_or_default()
                },
                is_direct: true,
                status: existing.as_ref().map(|p| p.status.clone()).unwrap_or_else(|| "discovered".to_string()),
                hop_distance: 0,
                safety_number: existing.as_ref().map(|p| p.safety_number.clone()).unwrap_or_default(),
                ip: Some(rec.ip),
                port: Some(rec.port),
            },
        );
    }

    pub fn remove_ble_peer(&mut self, peer_id: &str) {
        let key = peer_id.to_lowercase();
        self.ble_endpoints.remove(&key);
        if !self.lan_endpoints.contains_key(&key) {
            self.peers.remove(&key);
        }
    }

    pub fn is_packet_seen(&self, packet_id: &[u8; 16]) -> bool {
        self.seen_packets.contains(packet_id)
    }

    pub fn mark_packet_seen(&mut self, packet_id: [u8; 16]) {
        self.seen_packets.insert(packet_id);
    }

    pub fn record_peer_anomaly(&mut self, sender_pubkey_hex: &str) {
        let entry = self.peer_anomaly_scores.entry(sender_pubkey_hex.to_string()).or_insert(0);
        *entry += 1;
        self.stats.dropped_invalid_signatures += 1;
    }

    pub fn purge_delivered_packet(&mut self, packet_id: &[u8; 16]) {
        self.store_and_forward_queue.retain(|p| &p.packet_id != packet_id);
    }

    pub fn add_to_store_and_forward(&mut self, frame: &CFM1Frame, priority: u8) {
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;

        let cutoff = now.saturating_sub(Self::MAX_SF_AGE_MS);
        self.store_and_forward_queue.retain(|p| p.created_at >= cutoff);

        let sender_count = self.store_and_forward_queue.iter()
            .filter(|p| p.sender_pubkey == frame.sender_pubkey)
            .count();
        if sender_count >= Self::MAX_PER_SENDER {
            if let Some(pos) = self.store_and_forward_queue.iter().position(|p| p.sender_pubkey == frame.sender_pubkey) {
                self.store_and_forward_queue.remove(pos);
            }
        }

        let raw_bytes = frame.serialize();
        let size_bytes = raw_bytes.len();
        let mut current_bytes: usize = self.store_and_forward_queue.iter().map(|p| p.size_bytes).sum();
        while current_bytes + size_bytes > Self::MAX_SF_BYTES && !self.store_and_forward_queue.is_empty() {
            let removed = self.store_and_forward_queue.remove(0);
            current_bytes -= removed.size_bytes;
        }

        self.store_and_forward_queue.push(StoreForwardPacket {
            packet_id: frame.packet_id,
            sender_pubkey: frame.sender_pubkey,
            recipient_pubkey: frame.recipient_pubkey,
            packet_type: frame.packet_type as u8,
            priority,
            raw_bytes,
            size_bytes,
            timestamp_ms: frame.timestamp_ms,
            ttl: frame.ttl,
            hop_count: frame.hop_count,
            created_at: now,
        });
        self.stats.packets_stored += 1;
    }

    pub fn get_peers_list(&self) -> Vec<MeshPeerInfo> {
        self.peers.values().cloned().collect()
    }

    pub fn compute_transport_state_str(&self) -> &'static str {
        if !self.peers.is_empty() {
            "CONNECTED_PEERS"
        } else if self.ble_status == BleRadioStatus::BluetoothOff && !self.lan_running {
            "BLUETOOTH_OFF"
        } else if self.ble_status == BleRadioStatus::Unsupported && !self.lan_running {
            "UNSUPPORTED"
        } else if self.ble_status == BleRadioStatus::Scanning {
            "SCANNING"
        } else {
            "READY_OFFLINE"
        }
    }

    pub fn get_diagnostics(&self) -> serde_json::Value {
        let total_bytes: usize = self.store_and_forward_queue.iter().map(|p| p.size_bytes).sum();
        let total_mb = (total_bytes as f64 / (1024.0 * 1024.0) * 100.0).round() / 100.0;

        serde_json::json!({
            "running": true,
            "transportState": self.compute_transport_state_str(),
            "bleStatus": self.ble_status.as_str(),
            "bleAvailable": self.ble_status != BleRadioStatus::Unsupported && self.ble_status != BleRadioStatus::BluetoothOff,
            "lanRunning": self.lan_running,
            "batterySaver": self.battery_saver_mode,
            "relayEnabled": self.relay_enabled,
            "activePeersCount": self.peers.len(),
            "storedPacketsCount": self.store_and_forward_queue.len(),
            "packetsForwarded": self.stats.packets_relayed,
            "packetsDropped": self.stats.dropped_invalid_signatures + self.stats.dropped_duplicates,
            "bytesReceived": self.stats.bytes_received,
            "bytesSent": self.stats.bytes_sent,
            "stats": self.stats,
            "peersCount": self.peers.len(),
            "storeForward": {
                "totalCount": self.store_and_forward_queue.len(),
                "totalBytes": total_bytes,
                "totalMB": total_mb,
                "maxMB": 25.0,
                "maxAgeHours": 48,
                "maxPerSender": Self::MAX_PER_SENDER
            }
        })
    }
}
