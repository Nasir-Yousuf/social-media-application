pub mod mesh;
pub mod storage;
pub mod tray;

use std::sync::Arc;
use serde::Deserialize;
use tauri::{AppHandle, Emitter, Manager, State};
use tokio::sync::{mpsc, Mutex};

use mesh::{
    generate_keypair, sign_frame_header, BleEvent, BleRadioStatus, BleTransport, CFM1Frame,
    CFM1PacketType, CFM1_DEFAULT_LAN_PORT, CFM1_MAGIC, CFM1_VERSION, LanEvent, LanTransport,
    MeshPeerInfo, MeshRouter,
};
use storage::{
    secure_delete_token, secure_get_mesh_key, secure_get_token, secure_store_mesh_key,
    secure_store_token, CachedPost, DesktopDatabase, LearnLessonRecord, LearnProgressRecord,
};

pub struct AppState {
    pub db: Arc<Mutex<Option<DesktopDatabase>>>,
    pub router: Arc<Mutex<Option<MeshRouter>>>,
}

#[derive(Debug, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MeshStartConfig {
    pub nickname: Option<String>,
    pub pubkey_hex: Option<String>,
    pub secret_key_hex: Option<String>,
    pub listen_port: Option<u16>,
    pub enable_ble: Option<bool>,
    pub enable_lan: Option<bool>,
    pub battery_saver: Option<bool>,
    pub relay_enabled: Option<bool>,
}

// --- IPC: DESKTOP INFO & SYSTEM ---
#[tauri::command]
fn get_desktop_info() -> Result<serde_json::Value, String> {
    Ok(serde_json::json!({
        "appName": "Clearfeed Desktop",
        "version": "2.0.0",
        "platform": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "meshTransportStatus": "READY_OFFLINE",
        "systemTrayEnabled": true,
        "sqlitePersistence": "ACTIVE",
        "credentialManager": "ACTIVE"
    }))
}

// --- IPC: WINDOWS CREDENTIAL MANAGER ---
#[tauri::command]
fn cmd_secure_store_token(token: String) -> Result<(), String> {
    secure_store_token(&token)
}

#[tauri::command]
fn cmd_secure_get_token() -> Result<Option<String>, String> {
    secure_get_token()
}

#[tauri::command]
fn cmd_secure_delete_token() -> Result<(), String> {
    secure_delete_token()
}

#[tauri::command]
fn cmd_secure_store_mesh_key(secret_hex: String, public_hex: String) -> Result<(), String> {
    secure_store_mesh_key(&secret_hex, &public_hex)
}

#[tauri::command]
fn cmd_secure_get_mesh_key() -> Result<Option<(String, String)>, String> {
    secure_get_mesh_key()
}

// --- IPC: SQLITE OFFLINE PERSISTENCE ---
#[tauri::command]
async fn cmd_db_cache_posts(
    posts: Vec<CachedPost>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        db.cache_posts(&posts)
    } else {
        Err("Database not initialized".to_string())
    }
}

#[tauri::command]
async fn cmd_db_get_posts(
    limit: i64,
    state: State<'_, AppState>,
) -> Result<Vec<CachedPost>, String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        db.get_cached_posts(limit)
    } else {
        Err("Database not initialized".to_string())
    }
}

#[tauri::command]
async fn cmd_db_cache_lessons(
    lessons: Vec<LearnLessonRecord>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        db.cache_lessons(&lessons)
    } else {
        Err("Database not initialized".to_string())
    }
}

#[tauri::command]
async fn cmd_db_get_lesson(
    lesson_id: String,
    state: State<'_, AppState>,
) -> Result<Option<LearnLessonRecord>, String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        db.get_lesson(&lesson_id)
    } else {
        Err("Database not initialized".to_string())
    }
}

#[tauri::command]
async fn cmd_db_save_learn_progress(
    progress: LearnProgressRecord,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        db.save_learn_progress(&progress)
    } else {
        Err("Database not initialized".to_string())
    }
}

#[tauri::command]
async fn cmd_db_vacuum_and_prune(
    state: State<'_, AppState>,
) -> Result<serde_json::Value, String> {
    let db_lock = state.db.lock().await;
    if let Some(db) = db_lock.as_ref() {
        let (pruned_packets, pruned_posts) = db.vacuum_and_prune()?;
        Ok(serde_json::json!({
            "pruned_packets": pruned_packets,
            "pruned_posts": pruned_posts,
            "success": true
        }))
    } else {
        Err("Database not initialized".to_string())
    }
}

fn decode_hex_32(hex_opt: Option<&str>) -> Option<[u8; 32]> {
    let s = hex_opt?;
    let bytes = hex::decode(s.trim()).ok()?;
    if bytes.len() == 32 {
        let mut arr = [0u8; 32];
        arr.copy_from_slice(&bytes);
        Some(arr)
    } else {
        None
    }
}

fn emit_transport_state(app: &AppHandle, router: &MeshRouter) {
    let _ = app.emit(
        "mesh://transport-state",
        serde_json::json!({
            "state": router.compute_transport_state_str(),
            "bleStatus": router.ble_status.as_str(),
            "lanRunning": router.lan_running,
            "peersCount": router.peers.len(),
        }),
    );
}

// --- IPC: NATIVE CLEARFEED MESH NETWORKING (BLE + LAN) ---
#[tauri::command]
async fn mesh_start(
    config: Option<MeshStartConfig>,
    state: State<'_, AppState>,
    app: AppHandle,
) -> Result<bool, String> {
    let cfg = config.unwrap_or_default();

    // Check if router is already running
    {
        let existing = state.router.lock().await;
        if let Some(r) = existing.as_ref() {
            emit_transport_state(&app, r);
            return Ok(true);
        }
    }

    let (gen_sec, gen_pub) = generate_keypair();
    let pub_bytes = decode_hex_32(cfg.pubkey_hex.as_deref()).unwrap_or_else(|| gen_pub.to_bytes());
    let sec_bytes = decode_hex_32(cfg.secret_key_hex.as_deref()).unwrap_or_else(|| gen_sec.to_bytes());
    let nickname = cfg
        .nickname
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| format!("Win_{}", hex::encode(&pub_bytes[0..3]).to_uppercase()));

    let mut router = MeshRouter::new(pub_bytes, sec_bytes, nickname.clone());
    router.battery_saver_mode = cfg.battery_saver.unwrap_or(false);
    router.relay_enabled = cfg.relay_enabled.unwrap_or(true);

    let (ble_tx, mut ble_rx) = mpsc::channel::<BleEvent>(128);
    let (lan_tx, mut lan_rx) = mpsc::channel::<LanEvent>(128);

    let ble = Arc::new(BleTransport::new(ble_tx));
    let lan = Arc::new(LanTransport::new(lan_tx));

    router.ble_transport = Some(ble.clone());
    router.lan_transport = Some(lan.clone());

    let enable_ble = cfg.enable_ble.unwrap_or(true);
    let enable_lan = cfg.enable_lan.unwrap_or(true);
    let listen_port = cfg.listen_port.unwrap_or(CFM1_DEFAULT_LAN_PORT);

    if enable_ble {
        let mut trunc = [0u8; 8];
        trunc.copy_from_slice(&pub_bytes[0..8]);
        let sync_hash = [0x00, 0x00, 0x00, 0x01];
        match ble.start(trunc, sync_hash).await {
            Ok(status) => {
                router.ble_status = status;
            }
            Err(_) => {
                router.ble_status = BleRadioStatus::Unsupported;
            }
        }
    } else {
        router.ble_status = BleRadioStatus::ReadyOffline;
    }

    if enable_lan {
        let pub_prefix = hex::encode(&pub_bytes[0..8]);
        let node_id = format!("win_{}", &pub_prefix[0..6]);
        if lan.start(node_id, pub_prefix, nickname, listen_port).await.is_ok() {
            router.lan_running = true;
        }
    }

    emit_transport_state(&app, &router);

    {
        let mut router_lock = state.router.lock().await;
        *router_lock = Some(router);
    }

    // Event pump for BLE
    let router_ble = state.router.clone();
    let app_ble = app.clone();
    tauri::async_runtime::spawn(async move {
        while let Some(evt) = ble_rx.recv().await {
            let mut lock = router_ble.lock().await;
            let Some(router) = lock.as_mut() else {
                break;
            };
            match evt {
                BleEvent::PeerDiscovered(rec) => {
                    router.upsert_ble_peer(rec);
                    let _ = app_ble.emit("mesh://peer-updated", router.get_peers_list());
                    emit_transport_state(&app_ble, router);
                }
                BleEvent::PeerLost(pid) => {
                    router.remove_ble_peer(&pid);
                    let _ = app_ble.emit("mesh://peer-updated", router.get_peers_list());
                    emit_transport_state(&app_ble, router);
                }
                BleEvent::FrameBytesReceived { peer_id, bytes } => {
                    router.stats.bytes_received += bytes.len() as u64;
                    let _ = app_ble.emit(
                        "mesh://packet-received",
                        serde_json::json!({
                            "transport": "BLE",
                            "peerId": peer_id,
                            "bytesHex": hex::encode(&bytes),
                        }),
                    );
                }
                BleEvent::StatusChanged(status) => {
                    router.ble_status = status;
                    emit_transport_state(&app_ble, router);
                }
            }
        }
    });

    // Event pump for LAN
    let router_lan = state.router.clone();
    let app_lan = app.clone();
    tauri::async_runtime::spawn(async move {
        while let Some(evt) = lan_rx.recv().await {
            let mut lock = router_lan.lock().await;
            let Some(router) = lock.as_mut() else {
                break;
            };
            match evt {
                LanEvent::PeerDiscovered(rec) => {
                    router.upsert_lan_peer(rec);
                    let _ = app_lan.emit("mesh://peer-updated", router.get_peers_list());
                    emit_transport_state(&app_lan, router);
                }
                LanEvent::FrameBytesReceived { remote_ip, bytes } => {
                    router.stats.bytes_received += bytes.len() as u64;
                    let _ = app_lan.emit(
                        "mesh://packet-received",
                        serde_json::json!({
                            "transport": "LAN",
                            "peerId": remote_ip,
                            "bytesHex": hex::encode(&bytes),
                        }),
                    );
                }
            }
        }
    });

    Ok(true)
}

#[tauri::command]
async fn mesh_stop(state: State<'_, AppState>, app: AppHandle) -> Result<bool, String> {
    let mut router_lock = state.router.lock().await;
    if let Some(router) = router_lock.take() {
        if let Some(ble) = router.ble_transport {
            let _ = ble.stop().await;
        }
        if let Some(lan) = router.lan_transport {
            lan.stop().await;
        }
    }
    let _ = app.emit(
        "mesh://transport-state",
        serde_json::json!({
            "state": "READY_OFFLINE",
            "bleStatus": "READY_OFFLINE",
            "lanRunning": false,
            "peersCount": 0,
        }),
    );
    Ok(true)
}

#[tauri::command]
async fn mesh_send_packet(
    target_peer_id: Option<String>,
    payload_hex: String,
    state: State<'_, AppState>,
) -> Result<serde_json::Value, String> {
    let bytes = hex::decode(payload_hex.trim()).map_err(|e| format!("Invalid payload hex: {}", e))?;

    let (ble_opt, lan_targets) = {
        let mut router_lock = state.router.lock().await;
        let router = router_lock.as_mut().ok_or_else(|| "Mesh router not active".to_string())?;
        router.stats.packets_sent += 1;
        router.stats.bytes_sent += bytes.len() as u64;

        let targets: Vec<String> = if let Some(ref target) = target_peer_id {
            let clean = target.to_lowercase();
            router
                .lan_endpoints
                .values()
                .filter(|p| {
                    p.peer_id.eq_ignore_ascii_case(&clean)
                        || p.pubkey_prefix.eq_ignore_ascii_case(&clean)
                        || clean.starts_with(&p.pubkey_prefix)
                })
                .map(|p| format!("{}:{}", p.ip, p.port))
                .collect()
        } else {
            router
                .lan_endpoints
                .values()
                .map(|p| format!("{}:{}", p.ip, p.port))
                .collect()
        };

        (router.ble_transport.clone(), targets)
    };

    let mut sent_lan = 0usize;
    for addr in lan_targets {
        if LanTransport::send_tcp_bytes(&addr, &bytes).await.is_ok() {
            sent_lan += 1;
        }
    }

    let mut sent_ble = 0usize;
    if let Some(ble) = ble_opt {
        if let Ok(count) = ble.send_packet_bytes(target_peer_id.as_deref(), &bytes).await {
            sent_ble = count;
        }
    }

    Ok(serde_json::json!({
        "success": true,
        "sentLanTargets": sent_lan,
        "sentBleTargets": sent_ble,
    }))
}

#[tauri::command]
async fn mesh_send_message(
    recipient_pubkey: String,
    text: String,
    ttl: Option<u8>,
    priority: Option<u8>,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let (frame, ble_opt, lan_targets) = {
        let mut router_lock = state.router.lock().await;
        let router = router_lock.as_mut().ok_or_else(|| "Mesh router not active".to_string())?;

        let mut rec_bytes = [0xFFu8; 32];
        if let Ok(decoded) = hex::decode(recipient_pubkey.trim()) {
            if decoded.len() == 32 {
                rec_bytes.copy_from_slice(&decoded);
            }
        }

        let mut packet_id = [0u8; 16];
        let uuid = uuid::Uuid::new_v4();
        packet_id.copy_from_slice(uuid.as_bytes());

        let now_ms = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;

        let mut frame = CFM1Frame {
            magic: CFM1_MAGIC,
            version: CFM1_VERSION,
            packet_type: CFM1PacketType::BroadcastSigned,
            ttl: ttl.unwrap_or(5),
            hop_count: 0,
            packet_id,
            sender_pubkey: router.my_pubkey,
            recipient_pubkey: rec_bytes,
            timestamp_ms: now_ms,
            nonce: [0u8; 12],
            payload_len: text.len() as u16,
            ciphertext: text.as_bytes().to_vec(),
            tag: [0u8; 16],
            signature: [0u8; 64],
        };

        let signing_key = ed25519_dalek::SigningKey::from_bytes(&router.my_secret);
        sign_frame_header(&signing_key, &mut frame);
        router.add_to_store_and_forward(&frame, priority.unwrap_or(1));
        router.stats.packets_sent += 1;

        let targets: Vec<String> = router
            .lan_endpoints
            .values()
            .map(|p| format!("{}:{}", p.ip, p.port))
            .collect();

        (frame, router.ble_transport.clone(), targets)
    };

    let raw = frame.serialize();
    for addr in lan_targets {
        let _ = LanTransport::send_tcp_bytes(&addr, &raw).await;
    }
    if let Some(ble) = ble_opt {
        let _ = ble.send_packet_bytes(None, &raw).await;
    }

    Ok(hex::encode(frame.packet_id))
}

#[tauri::command]
async fn mesh_get_peers(state: State<'_, AppState>) -> Result<Vec<MeshPeerInfo>, String> {
    let router_lock = state.router.lock().await;
    if let Some(router) = router_lock.as_ref() {
        Ok(router.get_peers_list())
    } else {
        Ok(Vec::new())
    }
}

#[tauri::command]
async fn mesh_get_diagnostics(state: State<'_, AppState>) -> Result<serde_json::Value, String> {
    let router_lock = state.router.lock().await;
    if let Some(router) = router_lock.as_ref() {
        Ok(router.get_diagnostics())
    } else {
        Ok(serde_json::json!({
            "running": false,
            "transportState": "INITIALIZING",
            "bleStatus": "INITIALIZING",
            "bleAvailable": false,
            "lanRunning": false,
            "batterySaver": false,
            "relayEnabled": true,
            "activePeersCount": 0,
            "storedPacketsCount": 0,
            "packetsForwarded": 0,
            "packetsDropped": 0,
            "bytesReceived": 0,
            "bytesSent": 0,
            "peersCount": 0
        }))
    }
}

#[tauri::command]
async fn mesh_set_battery_saver(
    enabled: bool,
    state: State<'_, AppState>,
) -> Result<bool, String> {
    let mut router_lock = state.router.lock().await;
    if let Some(router) = router_lock.as_mut() {
        router.battery_saver_mode = enabled;
        Ok(true)
    } else {
        Err("Mesh router not active".to_string())
    }
}

#[tauri::command]
async fn mesh_set_relay_enabled(
    enabled: bool,
    state: State<'_, AppState>,
) -> Result<bool, String> {
    let mut router_lock = state.router.lock().await;
    if let Some(router) = router_lock.as_mut() {
        router.relay_enabled = enabled;
        Ok(true)
    } else {
        Err("Mesh router not active".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            db: Arc::new(Mutex::new(None)),
            router: Arc::new(Mutex::new(None)),
        })
        .setup(|app| {
            // 1. Initialize System Tray
            if let Err(e) = tray::create_system_tray(app.handle()) {
                eprintln!("[Desktop Tray Warning] Failed to initialize system tray: {}", e);
            }

            // 2. Initialize SQLite database in AppData
            if let Ok(app_data_dir) = app.path().app_data_dir() {
                if let Ok(db) = DesktopDatabase::new(app_data_dir) {
                    let state = app.state::<AppState>();
                    let db_arc = state.db.clone();
                    tauri::async_runtime::spawn(async move {
                        let mut lock = db_arc.lock().await;
                        *lock = Some(db);
                    });
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_desktop_info,
            cmd_secure_store_token,
            cmd_secure_get_token,
            cmd_secure_delete_token,
            cmd_secure_store_mesh_key,
            cmd_secure_get_mesh_key,
            cmd_db_cache_posts,
            cmd_db_get_posts,
            cmd_db_cache_lessons,
            cmd_db_get_lesson,
            cmd_db_save_learn_progress,
            cmd_db_vacuum_and_prune,
            mesh_start,
            mesh_stop,
            mesh_send_packet,
            mesh_send_message,
            mesh_get_peers,
            mesh_get_diagnostics,
            mesh_set_battery_saver,
            mesh_set_relay_enabled
        ])
        .run(tauri::generate_context!())
        .expect("error while running Clearfeed Desktop application");
}
