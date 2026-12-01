use std::collections::HashMap;
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};
use serde::{Deserialize, Serialize};
use socket2::{Domain, Protocol, Socket, Type};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UdpSocket};
use tokio::sync::{mpsc, Mutex};

use super::protocol::{CFM1Frame, CFM1_DEFAULT_LAN_PORT};

pub const CFM1_UDP_BEACON_HEADER: &str = "CFM1_BEACON:";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LanPeerRecord {
    pub peer_id: String,
    pub ip: String,
    pub port: u16,
    pub pubkey_prefix: String,
    pub nickname: String,
    pub last_seen_ms: u64,
}

#[derive(Debug, Clone)]
pub enum LanEvent {
    PeerDiscovered(LanPeerRecord),
    FrameBytesReceived { remote_ip: String, bytes: Vec<u8> },
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

#[derive(Clone)]
pub struct LanTransport {
    pub is_running: Arc<Mutex<bool>>,
    pub peers: Arc<Mutex<HashMap<String, LanPeerRecord>>>,
    event_tx: mpsc::Sender<LanEvent>,
}

impl LanTransport {
    pub fn new(event_tx: mpsc::Sender<LanEvent>) -> Self {
        Self {
            is_running: Arc::new(Mutex::new(false)),
            peers: Arc::new(Mutex::new(HashMap::new())),
            event_tx,
        }
    }

    /// Starts TCP server, UDP discovery beacon listener (SO_REUSEADDR), and periodic UDP broadcaster
    pub async fn start(
        &self,
        local_node_id: String,
        local_pubkey_prefix: String,
        local_nickname: String,
        listen_port: u16,
    ) -> Result<(), String> {
        {
            let mut running = self.is_running.lock().await;
            if *running {
                return Ok(());
            }
            *running = true;
        }

        let port = if listen_port == 0 { CFM1_DEFAULT_LAN_PORT } else { listen_port };

        // 1. TCP Server Listener (Port 49152)
        let is_running_tcp = self.is_running.clone();
        let event_tx_tcp = self.event_tx.clone();
        tokio::spawn(async move {
            let addr = format!("0.0.0.0:{}", port);
            if let Ok(listener) = TcpListener::bind(&addr).await {
                while *is_running_tcp.lock().await {
                    match listener.accept().await {
                        Ok((mut socket, peer_addr)) => {
                            let tx = event_tx_tcp.clone();
                            tokio::spawn(async move {
                                Self::handle_tcp_connection(&mut socket, peer_addr, tx).await;
                            });
                        }
                        Err(_) => break,
                    }
                }
            }
        });

        // 2. UDP Beacon Receiver (with SO_REUSEADDR so multiple local tests / services don't conflict)
        let is_running_udp = self.is_running.clone();
        let event_tx_udp = self.event_tx.clone();
        let peers_udp = self.peers.clone();
        let self_node_id = local_node_id.clone();
        let self_prefix = local_pubkey_prefix.clone();

        tokio::spawn(async move {
            let bind_addr: SocketAddr = format!("0.0.0.0:{}", port).parse().unwrap();
            let socket2_sock = match Socket::new(Domain::IPV4, Type::DGRAM, Some(Protocol::UDP)) {
                Ok(s) => s,
                Err(_) => return,
            };
            let _ = socket2_sock.set_reuse_address(true);
            let _ = socket2_sock.set_broadcast(true);
            let _ = socket2_sock.set_nonblocking(true);
            if socket2_sock.bind(&bind_addr.into()).is_err() {
                return;
            }
            let std_udp: std::net::UdpSocket = socket2_sock.into();
            let Ok(socket) = UdpSocket::from_std(std_udp) else {
                return;
            };

            let mut buf = [0u8; 4096];
            while *is_running_udp.lock().await {
                match tokio::time::timeout(
                    std::time::Duration::from_secs(2),
                    socket.recv_from(&mut buf),
                )
                .await
                {
                    Ok(Ok((len, peer_addr))) => {
                        let data = &buf[0..len];
                        if let Ok(text) = std::str::from_utf8(data) {
                            let trimmed = text.trim();
                            if let Some(rest) = trimmed.strip_prefix(CFM1_UDP_BEACON_HEADER) {
                                let parts: Vec<&str> = rest.split(':').collect();
                                if parts.len() >= 3 {
                                    let node_id = parts[0];
                                    let pub_prefix = parts[1].to_lowercase();
                                    let peer_port = parts[2].parse::<u16>().unwrap_or(CFM1_DEFAULT_LAN_PORT);
                                    let nickname = if parts.len() > 3 && !parts[3].is_empty() {
                                        parts[3].to_string()
                                    } else {
                                        format!("CFM1_LAN_{}", &pub_prefix.chars().take(4).collect::<String>())
                                    };

                                    if node_id == self_node_id && pub_prefix == self_prefix {
                                        continue;
                                    }

                                    let rec = LanPeerRecord {
                                        peer_id: if !pub_prefix.is_empty() {
                                            pub_prefix.clone()
                                        } else {
                                            format!("LAN_{}", peer_addr.ip())
                                        },
                                        ip: peer_addr.ip().to_string(),
                                        port: peer_port,
                                        pubkey_prefix: pub_prefix,
                                        nickname,
                                        last_seen_ms: now_ms(),
                                    };
                                    peers_udp.lock().await.insert(rec.peer_id.clone(), rec.clone());
                                    let _ = event_tx_udp.send(LanEvent::PeerDiscovered(rec)).await;
                                    continue;
                                }
                            }
                        }

                        // Also accept raw CFM1Frame or JSON over UDP
                        if data.starts_with(b"CFM1") || data.starts_with(b"{") {
                            let _ = event_tx_udp
                                .send(LanEvent::FrameBytesReceived {
                                    remote_ip: peer_addr.ip().to_string(),
                                    bytes: data.to_vec(),
                                })
                                .await;
                        }
                    }
                    _ => {}
                }
            }
        });

        // 3. Periodic UDP Beacon Broadcaster (interoperates with Android LanWifiMeshService.kt)
        let is_running_bcast = self.is_running.clone();
        let bcast_node_id = local_node_id;
        let bcast_prefix = local_pubkey_prefix;
        let bcast_nick = local_nickname;

        tokio::spawn(async move {
            let beacon_msg = format!(
                "{}{}:{}:{}:{}",
                CFM1_UDP_BEACON_HEADER, bcast_node_id, bcast_prefix, port, bcast_nick
            );
            while *is_running_bcast.lock().await {
                let _ = Self::broadcast_udp_bytes(beacon_msg.as_bytes(), port).await;
                tokio::time::sleep(std::time::Duration::from_secs(4)).await;
            }
        });

        Ok(())
    }

    pub async fn stop(&self) {
        *self.is_running.lock().await = false;
        self.peers.lock().await.clear();
    }

    pub async fn send_tcp_bytes(target_addr: &str, payload_bytes: &[u8]) -> Result<(), String> {
        let mut stream = tokio::time::timeout(
            std::time::Duration::from_secs(3),
            TcpStream::connect(target_addr),
        )
        .await
        .map_err(|_| format!("Timeout connecting to {}", target_addr))?
        .map_err(|e| format!("Failed to connect to {}: {}", target_addr, e))?;

        let len_prefix = (payload_bytes.len() as u32).to_be_bytes();
        stream
            .write_all(&len_prefix)
            .await
            .map_err(|e| format!("Failed to write length prefix: {}", e))?;
        stream
            .write_all(payload_bytes)
            .await
            .map_err(|e| format!("Failed to write payload: {}", e))?;
        stream.flush().await.map_err(|e| e.to_string())?;
        Ok(())
    }

    /// Sends a CFM1 frame directly to an IP:Port over TCP with 4-byte BE length prefix
    pub async fn send_tcp_direct(target_addr: &str, frame: &CFM1Frame) -> Result<(), String> {
        let raw = frame.serialize();
        Self::send_tcp_bytes(target_addr, &raw).await
    }

    pub async fn broadcast_udp_bytes(bytes: &[u8], port: u16) -> Result<(), String> {
        let socket = UdpSocket::bind("0.0.0.0:0")
            .await
            .map_err(|e| e.to_string())?;
        socket.set_broadcast(true).map_err(|e| e.to_string())?;
        let target = format!("255.255.255.255:{}", port);
        socket.send_to(bytes, &target).await.map_err(|e| e.to_string())?;
        Ok(())
    }

    pub async fn broadcast_udp_beacon(frame: &CFM1Frame) -> Result<(), String> {
        let bytes = frame.serialize();
        Self::broadcast_udp_bytes(&bytes, CFM1_DEFAULT_LAN_PORT).await
    }

    async fn handle_tcp_connection(
        socket: &mut TcpStream,
        peer_addr: SocketAddr,
        tx: mpsc::Sender<LanEvent>,
    ) {
        let remote_ip = peer_addr.ip().to_string();
        loop {
            let mut len_buf = [0u8; 4];
            if socket.read_exact(&mut len_buf).await.is_err() {
                break;
            }
            let length = u32::from_be_bytes(len_buf) as usize;
            if length == 0 || length > 10 * 1024 * 1024 {
                break;
            }

            let mut frame_buf = vec![0u8; length];
            if socket.read_exact(&mut frame_buf).await.is_err() {
                break;
            }

            if tx
                .send(LanEvent::FrameBytesReceived {
                    remote_ip: remote_ip.clone(),
                    bytes: frame_buf,
                })
                .await
                .is_err()
            {
                break;
            }
        }
    }
}
