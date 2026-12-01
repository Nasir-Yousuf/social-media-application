use std::collections::HashMap;
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};
use serde::{Deserialize, Serialize};
use tokio::sync::{mpsc, Mutex};

pub const FRAGMENT_HEADER_SIZE: usize = 6;
pub const BLE_SAFE_MIN_CHUNK: usize = 20;
pub const MAX_BLE_FRAME_SIZE: usize = 65536;
pub const REASSEMBLY_TIMEOUT_MS: u64 = 15_000;

/// Valid 128-bit CFM1 UUIDs (matches Android BleMeshService.kt)
pub const CFM1_SERVICE_GUID_U128: u128 = 0x0000CF01_0000_1000_8000_00805F9B34FB;
pub const CFM1_TX_RX_GUID_U128: u128 = 0x0000CF02_0000_1000_8000_00805F9B34FB;
pub const CFM1_IDENTITY_GUID_U128: u128 = 0x0000CF03_0000_1000_8000_00805F9B34FB;
pub const CFM1_MANUFACTURER_ID: u16 = 0xCF01;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum BleRadioStatus {
    Initializing,
    ReadyOffline,
    Scanning,
    ConnectedPeers,
    BluetoothOff,
    Unsupported,
}

impl BleRadioStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Initializing => "INITIALIZING",
            Self::ReadyOffline => "READY_OFFLINE",
            Self::Scanning => "SCANNING",
            Self::ConnectedPeers => "CONNECTED_PEERS",
            Self::BluetoothOff => "BLUETOOTH_OFF",
            Self::Unsupported => "UNSUPPORTED",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BlePeerRecord {
    pub peer_id: String,
    pub address: String,
    pub bt_address_u64: u64,
    pub nickname: String,
    pub rssi: i16,
    pub mtu: usize,
    pub truncated_pubkey: String,
    pub last_seen_ms: u64,
}

#[derive(Debug, Clone)]
pub enum BleEvent {
    PeerDiscovered(BlePeerRecord),
    PeerLost(String),
    FrameBytesReceived { peer_id: String, bytes: Vec<u8> },
    StatusChanged(BleRadioStatus),
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

pub fn compute_frame_short_id(frame_bytes: &[u8]) -> u16 {
    if frame_bytes.len() >= 24 {
        return u16::from_be_bytes([frame_bytes[22], frame_bytes[23]]);
    }
    let mut sum: u16 = 0;
    for &b in frame_bytes {
        sum = sum.wrapping_add(b as u16);
    }
    sum
}

pub fn fragment_payload_for_mtu(frame_bytes: &[u8], negotiated_mtu: usize) -> Result<Vec<Vec<u8>>, String> {
    if frame_bytes.is_empty() {
        return Err("Cannot fragment empty payload".to_string());
    }
    if frame_bytes.len() > MAX_BLE_FRAME_SIZE {
        return Err(format!("Frame size {} exceeds 64KB limit", frame_bytes.len()));
    }

    let usable_chunk = negotiated_mtu.saturating_sub(3).max(BLE_SAFE_MIN_CHUNK);
    let max_data = usable_chunk.saturating_sub(FRAGMENT_HEADER_SIZE);
    if max_data < 14 {
        return Err("MTU too small for 6-byte fragment header".to_string());
    }

    let short_id = compute_frame_short_id(frame_bytes);
    let total_frags = (frame_bytes.len() + max_data - 1) / max_data;
    if total_frags > 0xFFFF {
        return Err("Frame requires too many fragments".to_string());
    }

    let total_u16 = total_frags as u16;
    let mut chunks = Vec::with_capacity(total_frags);

    for i in 0..total_frags {
        let start = i * max_data;
        let end = (start + max_data).min(frame_bytes.len());
        let slice = &frame_bytes[start..end];

        let mut chunk = Vec::with_capacity(FRAGMENT_HEADER_SIZE + slice.len());
        chunk.extend_from_slice(&short_id.to_be_bytes());
        chunk.extend_from_slice(&(i as u16).to_be_bytes());
        chunk.extend_from_slice(&total_u16.to_be_bytes());
        chunk.extend_from_slice(slice);
        chunks.push(chunk);
    }

    Ok(chunks)
}

struct InFlightAssembly {
    total_frags: u16,
    chunks: HashMap<u16, Vec<u8>>,
    total_bytes: usize,
    created_at_ms: u64,
}

pub struct BleFragmentReassembler {
    in_flight: HashMap<(String, u16), InFlightAssembly>,
}

impl BleFragmentReassembler {
    pub fn new() -> Self {
        Self {
            in_flight: HashMap::new(),
        }
    }

    pub fn ingest(&mut self, peer_id: &str, raw_chunk: &[u8]) -> Result<Option<Vec<u8>>, String> {
        let now = now_ms();
        self.in_flight
            .retain(|_, a| now.saturating_sub(a.created_at_ms) <= REASSEMBLY_TIMEOUT_MS);

        if raw_chunk.len() < FRAGMENT_HEADER_SIZE {
            // Allow single unfragmented JSON or CFM1 fallback if valid
            if raw_chunk.starts_with(b"CFM1") || (raw_chunk.starts_with(b"{") && raw_chunk.ends_with(b"}")) {
                return Ok(Some(raw_chunk.to_vec()));
            }
            return Err("BLE chunk shorter than 6-byte fragment header".to_string());
        }

        // Check if raw JSON was written directly without fragmentation
        if raw_chunk.starts_with(b"{") && raw_chunk.ends_with(b"}") {
            return Ok(Some(raw_chunk.to_vec()));
        }

        let short_id = u16::from_be_bytes([raw_chunk[0], raw_chunk[1]]);
        let frag_idx = u16::from_be_bytes([raw_chunk[2], raw_chunk[3]]);
        let total_frags = u16::from_be_bytes([raw_chunk[4], raw_chunk[5]]);

        if total_frags == 0 || frag_idx >= total_frags {
            return Err(format!("Invalid fragment header: idx={} total={}", frag_idx, total_frags));
        }

        let data = raw_chunk[FRAGMENT_HEADER_SIZE..].to_vec();
        let key = (peer_id.to_string(), short_id);

        let assembly = self.in_flight.entry(key.clone()).or_insert_with(|| InFlightAssembly {
            total_frags,
            chunks: HashMap::new(),
            total_bytes: 0,
            created_at_ms: now,
        });

        if assembly.total_frags != total_frags {
            self.in_flight.remove(&key);
            return Err("Conflicting total_frags for frame".to_string());
        }

        if !assembly.chunks.contains_key(&frag_idx) {
            assembly.total_bytes += data.len();
            assembly.chunks.insert(frag_idx, data);
            if assembly.total_bytes > MAX_BLE_FRAME_SIZE {
                self.in_flight.remove(&key);
                return Err("Reassembled frame exceeds 64KB limit".to_string());
            }
        }

        if assembly.chunks.len() == total_frags as usize {
            let mut full = Vec::with_capacity(assembly.total_bytes);
            for i in 0..total_frags {
                if let Some(part) = assembly.chunks.get(&i) {
                    full.extend_from_slice(part);
                } else {
                    return Ok(None);
                }
            }
            self.in_flight.remove(&key);
            return Ok(Some(full));
        }

        Ok(None)
    }
}

pub fn build_compact_beacon(truncated_pubkey_8: &[u8; 8], sync_hash_4: &[u8; 4]) -> [u8; 13] {
    let mut beacon = [0u8; 13];
    beacon[0] = 0x01; // CFM1 version 1
    beacon[1..9].copy_from_slice(truncated_pubkey_8);
    beacon[9..13].copy_from_slice(sync_hash_4);
    beacon
}

#[derive(Clone)]
pub struct BleTransport {
    pub status: Arc<Mutex<BleRadioStatus>>,
    pub is_running: Arc<Mutex<bool>>,
    pub is_scanning: Arc<Mutex<bool>>,
    pub is_advertising: Arc<Mutex<bool>>,
    pub connected_peers: Arc<Mutex<HashMap<String, BlePeerRecord>>>,
    pub reassembler: Arc<Mutex<BleFragmentReassembler>>,
    event_tx: mpsc::Sender<BleEvent>,
    #[cfg(windows)]
    winrt: Arc<Mutex<Option<winrt_impl::WinRtBleState>>>,
}

impl BleTransport {
    pub fn new(event_tx: mpsc::Sender<BleEvent>) -> Self {
        Self {
            status: Arc::new(Mutex::new(BleRadioStatus::Initializing)),
            is_running: Arc::new(Mutex::new(false)),
            is_scanning: Arc::new(Mutex::new(false)),
            is_advertising: Arc::new(Mutex::new(false)),
            connected_peers: Arc::new(Mutex::new(HashMap::new())),
            reassembler: Arc::new(Mutex::new(BleFragmentReassembler::new())),
            event_tx,
            #[cfg(windows)]
            winrt: Arc::new(Mutex::new(None)),
        }
    }

    pub async fn get_status(&self) -> BleRadioStatus {
        *self.status.lock().await
    }

    pub async fn start(&self, truncated_pubkey: [u8; 8], sync_hash: [u8; 4]) -> Result<BleRadioStatus, String> {
        {
            let mut running = self.is_running.lock().await;
            if *running {
                return Ok(*self.status.lock().await);
            }
            *running = true;
        }

        #[cfg(windows)]
        {
            let transport = self.clone();
            let result = tokio::task::spawn_blocking(move || {
                winrt_impl::start_winrt_ble(transport, truncated_pubkey, sync_hash)
            })
            .await
            .map_err(|e| format!("BLE worker join error: {}", e))?;

            match result {
                Ok(status) => {
                    *self.status.lock().await = status;
                    let _ = self.event_tx.send(BleEvent::StatusChanged(status)).await;
                    Ok(status)
                }
                Err(e) => {
                    eprintln!("[WinRT BLE Notice] {}", e);
                    let status = if e.contains("turned off") || e.contains("Radio Off") {
                        BleRadioStatus::BluetoothOff
                    } else {
                        BleRadioStatus::Unsupported
                    };
                    *self.status.lock().await = status;
                    *self.is_running.lock().await = false;
                    let _ = self.event_tx.send(BleEvent::StatusChanged(status)).await;
                    Ok(status)
                }
            }
        }

        #[cfg(not(windows))]
        {
            let _ = (truncated_pubkey, sync_hash);
            *self.status.lock().await = BleRadioStatus::Unsupported;
            let _ = self.event_tx.send(BleEvent::StatusChanged(BleRadioStatus::Unsupported)).await;
            Ok(BleRadioStatus::Unsupported)
        }
    }

    pub async fn stop(&self) -> Result<(), String> {
        *self.is_running.lock().await = false;
        *self.is_scanning.lock().await = false;
        *self.is_advertising.lock().await = false;

        #[cfg(windows)]
        {
            let mut lock = self.winrt.lock().await;
            if let Some(state) = lock.take() {
                let _ = tokio::task::spawn_blocking(move || {
                    state.stop();
                })
                .await;
            }
        }

        self.connected_peers.lock().await.clear();
        *self.status.lock().await = BleRadioStatus::ReadyOffline;
        let _ = self.event_tx.send(BleEvent::StatusChanged(BleRadioStatus::ReadyOffline)).await;
        Ok(())
    }

    /// Broadcast or send a serialized packet (CFM1 binary or UTF-8 JSON) over BLE GATT
    /// to connected Central or Peripheral peers using MTU-aware 6-byte fragmentation.
    pub async fn send_packet_bytes(&self, target_peer_id: Option<&str>, payload_bytes: &[u8]) -> Result<usize, String> {
        if !*self.is_running.lock().await {
            return Err("BLE transport is not running".to_string());
        }

        #[cfg(windows)]
        {
            let winrt_arc = self.winrt.clone();
            let target = target_peer_id.map(|s| s.to_string());
            let bytes = payload_bytes.to_vec();

            tokio::task::spawn_blocking(move || {
                let guard = winrt_arc.blocking_lock();
                if let Some(state) = guard.as_ref() {
                    state.send_payload(target.as_deref(), &bytes)
                } else {
                    Ok(0)
                }
            })
            .await
            .map_err(|e| format!("BLE send task error: {}", e))?
        }

        #[cfg(not(windows))]
        {
            let _ = (target_peer_id, payload_bytes);
            Ok(0)
        }
    }

    pub async fn get_peers(&self) -> Vec<BlePeerRecord> {
        self.connected_peers.lock().await.values().cloned().collect()
    }
}

#[cfg(windows)]
mod winrt_impl {
    use super::*;
    use std::collections::HashSet;
    use std::sync::Mutex as StdMutex;
    use windows::core::{GUID, HSTRING};
    use windows::Devices::Bluetooth::{
        BluetoothAdapter, BluetoothCacheMode, BluetoothConnectionStatus, BluetoothError,
        BluetoothLEDevice,
    };
    use windows::Devices::Bluetooth::Advertisement::{
        BluetoothLEAdvertisementPublisher,
        BluetoothLEAdvertisementPublisherStatus, BluetoothLEAdvertisementWatcher,
        BluetoothLEManufacturerData, BluetoothLEScanningMode,
    };
    use windows::Devices::Bluetooth::GenericAttributeProfile::{
        GattCharacteristic, GattCharacteristicProperties,
        GattClientCharacteristicConfigurationDescriptorValue, GattCommunicationStatus,
        GattLocalCharacteristic, GattLocalCharacteristicParameters, GattProtectionLevel,
        GattServiceProvider, GattServiceProviderAdvertisingParameters, GattSession,
        GattValueChangedEventArgs, GattWriteOption, GattWriteRequestedEventArgs,
    };
    use windows::Devices::Radios::RadioState;
    use windows::Foundation::TypedEventHandler;
    use windows::Storage::Streams::{DataReader, DataWriter, IBuffer};

    fn guid_from_u128(v: u128) -> GUID {
        GUID::from_u128(v)
    }

    fn bytes_to_ibuffer(bytes: &[u8]) -> windows::core::Result<IBuffer> {
        let writer = DataWriter::new()?;
        writer.WriteBytes(bytes)?;
        writer.DetachBuffer()
    }

    fn ibuffer_to_bytes(buf: &IBuffer) -> windows::core::Result<Vec<u8>> {
        let reader = DataReader::FromBuffer(buf)?;
        let len = reader.UnconsumedBufferLength()? as usize;
        let mut out = vec![0u8; len];
        if len > 0 {
            reader.ReadBytes(&mut out)?;
        }
        Ok(out)
    }

    fn format_bt_addr(addr: u64) -> String {
        let b = addr.to_be_bytes();
        format!(
            "{:02X}:{:02X}:{:02X}:{:02X}:{:02X}:{:02X}",
            b[2], b[3], b[4], b[5], b[6], b[7]
        )
    }

    struct CentralConnection {
        peer_id: String,
        tx_rx_char: GattCharacteristic,
        mtu: usize,
    }

    pub struct WinRtBleState {
        service_provider: Option<GattServiceProvider>,
        publisher: Option<BluetoothLEAdvertisementPublisher>,
        watcher: Option<BluetoothLEAdvertisementWatcher>,
        server_tx_rx_char: Option<GattLocalCharacteristic>,
        central_conns: Arc<StdMutex<HashMap<u64, CentralConnection>>>,
        connecting_addrs: Arc<StdMutex<HashSet<u64>>>,
    }

    // WinRT COM pointers in MTA are thread-safe to invoke across threads
    unsafe impl Send for WinRtBleState {}
    unsafe impl Sync for WinRtBleState {}

    impl WinRtBleState {
        pub fn stop(self) {
            if let Some(watcher) = self.watcher {
                let _ = watcher.Stop();
            }
            if let Some(publisher) = self.publisher {
                let _ = publisher.Stop();
            }
            if let Some(provider) = self.service_provider {
                let _ = provider.StopAdvertising();
            }
        }

        pub fn send_payload(&self, target_peer_id: Option<&str>, payload_bytes: &[u8]) -> Result<usize, String> {
            let mut sent_targets = 0usize;

            // 1. Send via Central GATT Client connections
            {
                let conns = self.central_conns.lock().map_err(|e| e.to_string())?;
                for (_addr, conn) in conns.iter() {
                    if let Some(target) = target_peer_id {
                        if !conn.peer_id.eq_ignore_ascii_case(target) {
                            continue;
                        }
                    }
                    let chunks = fragment_payload_for_mtu(payload_bytes, conn.mtu)?;
                    for chunk in chunks {
                        if let Ok(buf) = bytes_to_ibuffer(&chunk) {
                            let _ = conn
                                .tx_rx_char
                                .WriteValueWithOptionAsync(&buf, GattWriteOption::WriteWithoutResponse)
                                .and_then(|op| op.get());
                        }
                        std::thread::sleep(std::time::Duration::from_millis(15));
                    }
                    sent_targets += 1;
                }
            }

            // 2. Notify subscribed Peripheral GATT Server clients (e.g., Android Central connected to Windows)
            if let Some(ref server_char) = self.server_tx_rx_char {
                if let Ok(subscribed) = server_char.SubscribedClients() {
                    let count = subscribed.Size().unwrap_or(0);
                    if count > 0 {
                        let chunks = fragment_payload_for_mtu(payload_bytes, 185)?;
                        for chunk in chunks {
                            if let Ok(buf) = bytes_to_ibuffer(&chunk) {
                                let _ = server_char.NotifyValueAsync(&buf).and_then(|op| op.get());
                            }
                            std::thread::sleep(std::time::Duration::from_millis(15));
                        }
                        sent_targets += count as usize;
                    }
                }
            }

            Ok(sent_targets)
        }
    }

    pub fn start_winrt_ble(
        transport: BleTransport,
        truncated_pubkey: [u8; 8],
        sync_hash: [u8; 4],
    ) -> Result<BleRadioStatus, String> {
        let adapter_op = BluetoothAdapter::GetDefaultAsync()
            .map_err(|e| format!("BluetoothAdapter API unavailable: {}", e))?;
        let adapter = adapter_op
            .get()
            .map_err(|e| format!("No Bluetooth adapter found: {}", e))?;

        let is_le = adapter.IsLowEnergySupported().unwrap_or(false);
        if !is_le {
            return Err("Bluetooth Low Energy not supported on this adapter".to_string());
        }

        if let Ok(radio_op) = adapter.GetRadioAsync() {
            if let Ok(radio) = radio_op.get() {
                let state = radio.State().unwrap_or(RadioState::Unknown);
                if state != RadioState::On {
                    return Err("Bluetooth Radio Off — Bluetooth is turned off in Windows Settings".to_string());
                }
            }
        }

        let service_guid = guid_from_u128(CFM1_SERVICE_GUID_U128);
        let tx_rx_guid = guid_from_u128(CFM1_TX_RX_GUID_U128);
        let identity_guid = guid_from_u128(CFM1_IDENTITY_GUID_U128);
        let compact_beacon = build_compact_beacon(&truncated_pubkey, &sync_hash);

        let central_conns: Arc<StdMutex<HashMap<u64, CentralConnection>>> =
            Arc::new(StdMutex::new(HashMap::new()));
        let connecting_addrs: Arc<StdMutex<HashSet<u64>>> = Arc::new(StdMutex::new(HashSet::new()));

        // --- 1. PERIPHERAL ROLE: GATT Server + Advertiser ---
        let mut service_provider: Option<GattServiceProvider> = None;
        let mut server_tx_rx_char: Option<GattLocalCharacteristic> = None;

        if adapter.IsPeripheralRoleSupported().unwrap_or(false) {
            if let Ok(provider_res) = GattServiceProvider::CreateAsync(service_guid).and_then(|op| op.get()) {
                if provider_res.Error().unwrap_or(BluetoothError::OtherError) == BluetoothError::Success {
                    if let Ok(provider) = provider_res.ServiceProvider() {
                        if let Ok(service) = provider.Service() {
                            // 1a. TX_RX_FRAME_CHAR (Read | Write | WriteWithoutResponse | Notify)
                            if let Ok(tx_params) = GattLocalCharacteristicParameters::new() {
                                let _ = tx_params.SetCharacteristicProperties(
                                    GattCharacteristicProperties::Read
                                        | GattCharacteristicProperties::Write
                                        | GattCharacteristicProperties::WriteWithoutResponse
                                        | GattCharacteristicProperties::Notify,
                                );
                                let _ = tx_params.SetReadProtectionLevel(GattProtectionLevel::Plain);
                                let _ = tx_params.SetWriteProtectionLevel(GattProtectionLevel::Plain);

                                if let Ok(char_res) = service
                                    .CreateCharacteristicAsync(tx_rx_guid, &tx_params)
                                    .and_then(|op| op.get())
                                {
                                    if let Ok(tx_char) = char_res.Characteristic() {
                                        let t_write = transport.clone();
                                        let _ = tx_char.WriteRequested(&TypedEventHandler::<
                                            GattLocalCharacteristic,
                                            GattWriteRequestedEventArgs,
                                        >::new(move |_sender, args| {
                                            if let Some(args) = args {
                                                if let Ok(deferral) = args.GetDeferral() {
                                                    let t_inner = t_write.clone();
                                                    if let Ok(req) = args.GetRequestAsync().and_then(|op| op.get()) {
                                                        let peer_id = args
                                                            .Session()
                                                            .and_then(|s| s.DeviceId())
                                                            .and_then(|d| d.Id())
                                                            .map(|s| s.to_string())
                                                            .unwrap_or_else(|_| "ble-central".to_string());
                                                        if let Ok(val) = req.Value() {
                                                            if let Ok(chunk) = ibuffer_to_bytes(&val) {
                                                                let reassembler = t_inner.reassembler.clone();
                                                                let tx = t_inner.event_tx.clone();
                                                                let pid = peer_id.clone();
                                                                tauri::async_runtime::spawn(async move {
                                                                    let mut lock = reassembler.lock().await;
                                                                    if let Ok(Some(full_bytes)) = lock.ingest(&pid, &chunk) {
                                                                        let _ = tx
                                                                            .send(BleEvent::FrameBytesReceived {
                                                                                peer_id: pid,
                                                                                bytes: full_bytes,
                                                                            })
                                                                            .await;
                                                                    }
                                                                });
                                                            }
                                                        }
                                                        if req.Option().unwrap_or(GattWriteOption::WriteWithoutResponse)
                                                            == GattWriteOption::WriteWithResponse
                                                        {
                                                            let _ = req.Respond();
                                                        }
                                                    }
                                                    let _ = deferral.Complete();
                                                }
                                            }
                                            Ok(())
                                        }));

                                        let t_sub = transport.clone();
                                        let _ = tx_char.SubscribedClientsChanged(&TypedEventHandler::<
                                            GattLocalCharacteristic,
                                            windows::core::IInspectable,
                                        >::new(move |sender, _| {
                                            if let Some(ch) = sender {
                                                let count = ch.SubscribedClients().and_then(|c| c.Size()).unwrap_or(0);
                                                let t_inner = t_sub.clone();
                                                tauri::async_runtime::spawn(async move {
                                                    let status = if count > 0 || !t_inner.connected_peers.lock().await.is_empty() {
                                                        BleRadioStatus::ConnectedPeers
                                                    } else {
                                                        BleRadioStatus::Scanning
                                                    };
                                                    *t_inner.status.lock().await = status;
                                                    let _ = t_inner.event_tx.send(BleEvent::StatusChanged(status)).await;
                                                });
                                            }
                                            Ok(())
                                        }));

                                        server_tx_rx_char = Some(tx_char);
                                    }
                                }
                            }

                            // 1b. PEER_IDENTITY_CHAR (Read compact 13B beacon)
                            if let Ok(id_params) = GattLocalCharacteristicParameters::new() {
                                let _ = id_params.SetCharacteristicProperties(GattCharacteristicProperties::Read);
                                let _ = id_params.SetReadProtectionLevel(GattProtectionLevel::Plain);
                                if let Ok(buf) = bytes_to_ibuffer(&compact_beacon) {
                                    let _ = id_params.SetStaticValue(&buf);
                                }
                                let _ = service.CreateCharacteristicAsync(identity_guid, &id_params).and_then(|op| op.get());
                            }

                            if let Ok(adv_params) = GattServiceProviderAdvertisingParameters::new() {
                                let _ = adv_params.SetIsConnectable(true);
                                let _ = adv_params.SetIsDiscoverable(true);
                                if provider.StartAdvertisingWithParameters(&adv_params).is_ok() {
                                    let t_adv = transport.clone();
                                    tauri::async_runtime::spawn(async move {
                                        *t_adv.is_advertising.lock().await = true;
                                    });
                                }
                            }
                            service_provider = Some(provider);
                        }
                    }
                }
            }
        }

        // --- 1c. Manufacturer Beacon Publisher (for cross-device Windows/Android passive detection) ---
        let mut publisher: Option<BluetoothLEAdvertisementPublisher> = None;
        if let Ok(pub_inst) = BluetoothLEAdvertisementPublisher::new() {
            if let Ok(adv) = pub_inst.Advertisement() {
                if let Ok(mfr) = BluetoothLEManufacturerData::new() {
                    let _ = mfr.SetCompanyId(CFM1_MANUFACTURER_ID);
                    if let Ok(buf) = bytes_to_ibuffer(&compact_beacon) {
                        let _ = mfr.SetData(&buf);
                    }
                    if let Ok(list) = adv.ManufacturerData() {
                        let _ = list.Append(&mfr);
                    }
                }
                let _ = adv.SetLocalName(&HSTRING::from(format!(
                    "CFM1_{}",
                    hex::encode(&truncated_pubkey[0..2]).to_uppercase()
                )));
            }
            if pub_inst.Start().is_ok() {
                let _ = pub_inst.Status().map(|s| s == BluetoothLEAdvertisementPublisherStatus::Started);
                publisher = Some(pub_inst);
            }
        }

        // --- 2. CENTRAL ROLE: Advertisement Watcher + GATT Client ---
        let mut watcher: Option<BluetoothLEAdvertisementWatcher> = None;
        if adapter.IsCentralRoleSupported().unwrap_or(false) {
            if let Ok(w) = BluetoothLEAdvertisementWatcher::new() {
                let _ = w.SetScanningMode(BluetoothLEScanningMode::Active);

                let t_watch = transport.clone();
                let conns_watch = central_conns.clone();
                let conn_pending = connecting_addrs.clone();

                let _ = w.Received(&TypedEventHandler::new(move |_sender, args: &Option<windows::Devices::Bluetooth::Advertisement::BluetoothLEAdvertisementReceivedEventArgs>| {
                    let Some(args) = args else { return Ok(()); };
                    let Ok(adv) = args.Advertisement() else { return Ok(()); };

                    let mut matched_cfm1 = false;
                    let mut extracted_pubkey = String::new();

                    // Match Service UUID 0000CF01-...
                    if let Ok(uuids) = adv.ServiceUuids() {
                        let size = uuids.Size().unwrap_or(0);
                        for i in 0..size {
                            if let Ok(u) = uuids.GetAt(i) {
                                if u == service_guid {
                                    matched_cfm1 = true;
                                }
                            }
                        }
                    }

                    // Match Manufacturer Data 0xCF01
                    if let Ok(mfrs) = adv.ManufacturerData() {
                        let size = mfrs.Size().unwrap_or(0);
                        for i in 0..size {
                            if let Ok(m) = mfrs.GetAt(i) {
                                if m.CompanyId().unwrap_or(0) == CFM1_MANUFACTURER_ID {
                                    matched_cfm1 = true;
                                    if let Ok(buf) = m.Data() {
                                        if let Ok(data) = ibuffer_to_bytes(&buf) {
                                            if data.len() >= 9 {
                                                extracted_pubkey = hex::encode(&data[1..9]);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Also inspect Service Data sections (0x21 = 128-bit UUID service data from Android)
                    if let Ok(sections) = adv.DataSections() {
                        let size = sections.Size().unwrap_or(0);
                        for i in 0..size {
                            if let Ok(sec) = sections.GetAt(i) {
                                if sec.DataType().unwrap_or(0) == 0x21 {
                                    if let Ok(buf) = sec.Data() {
                                        if let Ok(bytes) = ibuffer_to_bytes(&buf) {
                                            // 16-byte UUID (little-endian) + 13-byte compact beacon
                                            if bytes.len() >= 25 && bytes[12..16] == [0x01, 0xCF, 0x00, 0x00] {
                                                matched_cfm1 = true;
                                                extracted_pubkey = hex::encode(&bytes[17..25]);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    if !matched_cfm1 {
                        return Ok(());
                    }

                    let bt_addr = args.BluetoothAddress().unwrap_or(0);
                    if bt_addr == 0 {
                        return Ok(());
                    }

                    let rssi = args.RawSignalStrengthInDBm().unwrap_or(-65);
                    let addr_str = format_bt_addr(bt_addr);
                    let local_name = adv.LocalName().map(|s| s.to_string()).unwrap_or_default();
                    let nickname = if !local_name.is_empty() {
                        local_name
                    } else if !extracted_pubkey.is_empty() {
                        format!("CFM1_{}", &extracted_pubkey[0..extracted_pubkey.len().min(6)].to_uppercase())
                    } else {
                        format!("BLE_{}", addr_str.replace(':', ""))
                    };

                    let peer_record = BlePeerRecord {
                        peer_id: if !extracted_pubkey.is_empty() {
                            extracted_pubkey.clone()
                        } else {
                            addr_str.clone()
                        },
                        address: addr_str.clone(),
                        bt_address_u64: bt_addr,
                        nickname: nickname.clone(),
                        rssi,
                        mtu: 185,
                        truncated_pubkey: extracted_pubkey.clone(),
                        last_seen_ms: now_ms(),
                    };

                    let t_peer = t_watch.clone();
                    let rec_clone = peer_record.clone();
                    tauri::async_runtime::spawn(async move {
                        t_peer
                            .connected_peers
                            .lock()
                            .await
                            .insert(rec_clone.peer_id.clone(), rec_clone.clone());
                        let _ = t_peer.event_tx.send(BleEvent::PeerDiscovered(rec_clone)).await;
                    });

                    // Connect GATT if not already connected/connecting
                    let should_connect = {
                        let conns = conns_watch.lock().ok();
                        let pending = conn_pending.lock().ok();
                        match (conns, pending) {
                            (Some(c), Some(mut p)) => {
                                if !c.contains_key(&bt_addr) && !p.contains(&bt_addr) {
                                    p.insert(bt_addr);
                                    true
                                } else {
                                    false
                                }
                            }
                            _ => false,
                        }
                    };

                    if should_connect {
                        let t_conn = t_watch.clone();
                        let c_map = conns_watch.clone();
                        let p_set = conn_pending.clone();
                        let mut rec_mut = peer_record;

                        std::thread::spawn(move || {
                            let _ = connect_central_peer(
                                bt_addr,
                                service_guid,
                                tx_rx_guid,
                                identity_guid,
                                &mut rec_mut,
                                t_conn,
                                c_map,
                            );
                            if let Ok(mut p) = p_set.lock() {
                                p.remove(&bt_addr);
                            }
                        });
                    }

                    Ok(())
                }));

                if w.Start().is_ok() {
                    let t_scan = transport.clone();
                    tauri::async_runtime::spawn(async move {
                        *t_scan.is_scanning.lock().await = true;
                    });
                    watcher = Some(w);
                }
            }
        }

        let state = WinRtBleState {
            service_provider,
            publisher,
            watcher,
            server_tx_rx_char,
            central_conns,
            connecting_addrs,
        };

        let winrt_arc = transport.winrt.clone();
        tauri::async_runtime::spawn(async move {
            *winrt_arc.lock().await = Some(state);
        });

        Ok(BleRadioStatus::Scanning)
    }

    fn connect_central_peer(
        bt_addr: u64,
        service_guid: GUID,
        tx_rx_guid: GUID,
        identity_guid: GUID,
        peer: &mut BlePeerRecord,
        transport: BleTransport,
        central_conns: Arc<StdMutex<HashMap<u64, CentralConnection>>>,
    ) -> windows::core::Result<()> {
        let device = BluetoothLEDevice::FromBluetoothAddressAsync(bt_addr)?.get()?;

        let services_res = device
            .GetGattServicesForUuidWithCacheModeAsync(service_guid, BluetoothCacheMode::Uncached)?
            .get()?;
        if services_res.Status()? != GattCommunicationStatus::Success {
            return Ok(());
        }
        let services = services_res.Services()?;
        if services.Size()? == 0 {
            return Ok(());
        }
        let service = services.GetAt(0)?;

        // Negotiate / read MaxPduSize
        let mut usable_mtu = 185usize;
        if let Ok(session) = GattSession::FromDeviceIdAsync(&device.BluetoothDeviceId()?)?.get() {
            let pdu = session.MaxPduSize().unwrap_or(23) as usize;
            if pdu > 23 {
                usable_mtu = pdu;
            }
        }
        peer.mtu = usable_mtu;

        // Read PEER_IDENTITY_CHAR (0000CF03)
        if let Ok(id_res) = service
            .GetCharacteristicsForUuidWithCacheModeAsync(identity_guid, BluetoothCacheMode::Uncached)?
            .get()
        {
            if let Ok(chars) = id_res.Characteristics() {
                if chars.Size().unwrap_or(0) > 0 {
                    if let Ok(id_char) = chars.GetAt(0) {
                        if let Ok(read_res) = id_char.ReadValueWithCacheModeAsync(BluetoothCacheMode::Uncached)?.get() {
                            if let Ok(val) = read_res.Value() {
                                if let Ok(bytes) = ibuffer_to_bytes(&val) {
                                    if bytes.len() >= 9 {
                                        let pub_hex = hex::encode(&bytes[1..9]);
                                        peer.truncated_pubkey = pub_hex.clone();
                                        peer.peer_id = pub_hex;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Get TX_RX_FRAME_CHAR (0000CF02) & enable Notify
        let tx_res = service
            .GetCharacteristicsForUuidWithCacheModeAsync(tx_rx_guid, BluetoothCacheMode::Uncached)?
            .get()?;
        let tx_chars = tx_res.Characteristics()?;
        if tx_chars.Size()? == 0 {
            return Ok(());
        }
        let tx_rx_char = tx_chars.GetAt(0)?;

        let peer_id_for_notify = peer.peer_id.clone();
        let t_notify = transport.clone();
        tx_rx_char.ValueChanged(&TypedEventHandler::<GattCharacteristic, GattValueChangedEventArgs>::new(
            move |_sender, args| {
                if let Some(args) = args {
                    if let Ok(buf) = args.CharacteristicValue() {
                        if let Ok(chunk) = ibuffer_to_bytes(&buf) {
                            let reassembler = t_notify.reassembler.clone();
                            let tx = t_notify.event_tx.clone();
                            let pid = peer_id_for_notify.clone();
                            tauri::async_runtime::spawn(async move {
                                let mut lock = reassembler.lock().await;
                                if let Ok(Some(full_bytes)) = lock.ingest(&pid, &chunk) {
                                    let _ = tx
                                        .send(BleEvent::FrameBytesReceived {
                                            peer_id: pid,
                                            bytes: full_bytes,
                                        })
                                        .await;
                                }
                            });
                        }
                    }
                }
                Ok(())
            },
        ))?;

        let _ = tx_rx_char
            .WriteClientCharacteristicConfigurationDescriptorAsync(
                GattClientCharacteristicConfigurationDescriptorValue::Notify,
            )?
            .get();

        // Track disconnect
        let c_disc = central_conns.clone();
        let t_disc = transport.clone();
        let pid_disc = peer.peer_id.clone();
        let _ = device.ConnectionStatusChanged(&TypedEventHandler::<BluetoothLEDevice, windows::core::IInspectable>::new(
            move |dev, _| {
                if let Some(dev) = dev {
                    if dev.ConnectionStatus().unwrap_or(BluetoothConnectionStatus::Disconnected)
                        == BluetoothConnectionStatus::Disconnected
                    {
                        if let Ok(mut map) = c_disc.lock() {
                            map.remove(&bt_addr);
                        }
                        let t_inner = t_disc.clone();
                        let p_inner = pid_disc.clone();
                        tauri::async_runtime::spawn(async move {
                            t_inner.connected_peers.lock().await.remove(&p_inner);
                            let _ = t_inner.event_tx.send(BleEvent::PeerLost(p_inner)).await;
                        });
                    }
                }
                Ok(())
            },
        ));

        if let Ok(mut map) = central_conns.lock() {
            map.insert(
                bt_addr,
                CentralConnection {
                    peer_id: peer.peer_id.clone(),
                    tx_rx_char,
                    mtu: usable_mtu,
                },
            );
        }

        let peer_clone = peer.clone();
        let t_update = transport.clone();
        tauri::async_runtime::spawn(async move {
            t_update
                .connected_peers
                .lock()
                .await
                .insert(peer_clone.peer_id.clone(), peer_clone.clone());
            let _ = t_update.event_tx.send(BleEvent::PeerDiscovered(peer_clone)).await;
            let _ = t_update.event_tx.send(BleEvent::StatusChanged(BleRadioStatus::ConnectedPeers)).await;
        });

        Ok(())
    }
}
