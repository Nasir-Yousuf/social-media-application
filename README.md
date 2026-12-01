# 🌿 Clearfeed — The Anti-Algorithm Social Platform, Developer Studio & Offline Mesh

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live%20Demo-clearfeed--web.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://clearfeed-web.vercel.app/)
[![Backend API](https://img.shields.io/badge/API-Render%20Live-46e3b7?style=for-the-badge&logo=render&logoColor=black)](https://clearfeed-api.onrender.com)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tauri 2](https://img.shields.io/badge/Desktop-Tauri%202%20%2B%20Rust-ffc131?style=for-the-badge&logo=tauri&logoColor=black)](https://tauri.app/)
[![Expo SDK 58](https://img.shields.io/badge/Android-Expo%20SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber?style=for-the-badge)](LICENSE)

**"Unfiltered. Chronological. Yours."**  
A cross-platform social network, developer studio, interactive learning academy, real-time voice platform, and offline peer-to-peer mesh ecosystem—engineered for thinkers, writers, and software engineers across **Web**, **Windows Desktop**, and **Android**.

[**Explore Live Web App »**](https://clearfeed-web.vercel.app/) · [Report Bug](https://github.com/Nasir-Yousuf/social-media-application/issues) · [Request Feature](https://github.com/Nasir-Yousuf/social-media-application/issues)

</div>

---

## 📑 Table of Contents

- [Executive Summary](#-executive-summary)
- [Monorepo & Workspace Structure](#-monorepo--workspace-structure)
- [System Architecture](#-system-architecture)
- [Core Features](#-core-features)
  - [1. Chronological Feed & Calm Social Experience](#1--chronological-feed--calm-social-experience)
  - [2. Multi-File CodeHub Studio & Remix Diffs](#2--multi-file-codehub-studio--remix-diffs)
  - [3. Clearfeed Learn & Academy (15 Tracks · 470 Lessons)](#3--clearfeed-learn--academy-15-tracks--470-lessons)
  - [4. Real-Time 1:1 Calling, Group Voice Mesh & Live Spaces](#4--real-time-11-calling-group-voice-mesh--live-spaces)
  - [5. AI Companion & Classroom Mentor (Google Gemini)](#5--ai-companion--classroom-mentor-google-gemini)
  - [6. Typing Arena, Digest & Knowledge Base](#6--typing-arena-digest--knowledge-base)
  - [7. Security & Administrative Governance](#7-️-security--administrative-governance)
- [Clearfeed Mesh: Standalone Offline P2P Subsystem](#-clearfeed-mesh-standalone-offline-p2p-subsystem)
- [Cross-Platform Clients](#-cross-platform-clients)
- [Tech Stack](#-tech-stack)
- [API & Real-Time Architecture](#-api--real-time-architecture)
- [Local Development & Setup](#-local-development--setup)
- [Testing & Verification Suites](#-testing--verification-suites)
- [Cloud Deployment & Environment Variables](#-cloud-deployment--environment-variables)
- [Native Packaging & Distribution](#-native-packaging--distribution)
- [Engineering Decisions & Trade-Offs](#-engineering-decisions--trade-offs)
- [Author & License](#-author--license)

---

## 💡 Executive Summary

Modern social networks are built around opaque ranking algorithms, outrage amplification, and attention extraction. **Clearfeed** re-engineers social interaction and technical learning from first principles:

- **Strictly Chronological Timeline**: Posts appear in the exact order they are published—no shadow-boosting, no algorithmic downranking, and deliberate pagination instead of infinite-scroll traps.
- **Cross-Platform Parity**: Unified experience across **Web** (`client/`), **Windows Desktop** (`desktop/`, Tauri 2 + Rust), and **Android** (`mobile-android/`, React Native + Expo SDK 58), backed by shared monorepo packages (`packages/shared` and `packages/mesh-core`).
- **Developer-First CodeHub**: Multi-file VS Code-styled code posts, 1-click remixing/forking with parent lineage, and inline visual diffs.
- **Universal Learn & Academy**: **15 tracks and 470 bilingual lessons** (English + বাংলা) with interactive sandboxes, quizzes, XP leaderboards, **Ed25519 Root CA signed certificates**, and SQLite offline-to-online idempotent sync.
- **Real-Time Voice & Calling**: WebRTC 1:1 audio calling with multi-device ring dismissal, group voice mesh, and live multi-speaker **Spaces** rooms with optional LiveKit SFU & TURN relay support.
- **Autonomous Offline P2P Mesh**: **Clearfeed Mesh (CFM1)** enables zero-cloud, account-free encrypted messaging over BLE GATT, Wi-Fi Direct, and Local LAN mDNS/TCP with multi-hop store-and-forward routing and Bloom-filter epidemic sync.
- **Zero-Cloud-Cost Media Storage**: Client-side image downscaling and MongoDB binary buffer storage for profile avatars and cover images, eliminating S3/Cloudinary storage bills.

---

## 📁 Monorepo & Workspace Structure

```text
social-media-518/
├── client/                  # React 19 + Vite 8 + Tailwind CSS v4 Web App (Vercel)
├── desktop/                 # Tauri 2 + Rust + React 19 + TypeScript Native Desktop App
├── mobile-android/          # React Native 0.88 + Expo SDK 58 Android App + Native Modules
│   └── modules/
│       ├── clearfeed-ble-mesh/   # Native Android BLE GATT Server/Client module
│       └── clearfeed-telecom/    # Native Android Telecom/Call integration module
├── mobile/                  # Shared/legacy Expo configuration and assets
├── server/                  # Node.js + Express 5 + Mongoose 9 + Socket.io 4.8 API (Render)
├── packages/
│   ├── shared/              # @clearfeed/shared — API contracts, models, events, theme, validators
│   └── mesh-core/           # @clearfeed/mesh-core — CFM1 wire protocol, crypto, Bloom sync, ACK
├── scripts/                 # Workspace utility scripts
├── docs/                    # Project documentation
├── vercel.json              # Vercel build & /api/* proxy rewrite to Render
└── package.json             # Root scripts and npm workspaces (packages/*)
```

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Clients ["Cross-Platform Clients"]
        WEB["Web App (React 19 + Vite 8)"]
        DESKTOP["Desktop App (Tauri 2 + Rust + React 19)"]
        ANDROID["Android App (React Native + Expo SDK 58)"]
    end

    subgraph Edge ["Edge & Proxy"]
        VERCEL["Vercel CDN & /api/* Rewrite"]
    end

    subgraph Backend ["Application & Real-Time Layer (Render)"]
        EXPRESS["Express 5 REST API"]
        SOCKET["Socket.io 4.8 Signaling & Chat"]
        WEBRTC_SIG["1:1 Calling, Group Mesh & Spaces Engine"]
        AI["Google Gemini AI Service"]
        RBAC["RBAC, Rate Limiting & Proxy IP Telemetry"]
    end

    subgraph Shared ["Monorepo Core"]
        SHARED["@clearfeed/shared"]
        MESHCORE["@clearfeed/mesh-core (CFM1)"]
    end

    subgraph Offline ["Offline-First & P2P Layer"]
        SQLITE["Local SQLite / AsyncStorage (470 Lessons + Outbox)"]
        MESH_NET["Clearfeed Mesh (BLE GATT · Wi-Fi Direct · LAN TCP)"]
    end

    subgraph Data ["Persistence (MongoDB Atlas)"]
        MONGO[("Users, Posts, Comments, Messages, Learning & Binary Media")]
    end

    WEB --> VERCEL --> EXPRESS
    DESKTOP --> EXPRESS
    ANDROID --> EXPRESS
    WEB <--> SOCKET
    DESKTOP <--> SOCKET
    ANDROID <--> SOCKET
    SOCKET --> WEBRTC_SIG
    EXPRESS --> AI
    EXPRESS --> RBAC
    EXPRESS --> MONGO
    DESKTOP -.-> SQLITE
    ANDROID -.-> SQLITE
    DESKTOP -.-> MESH_NET
    ANDROID -.-> MESH_NET
    Clients -.-> SHARED
    MESH_NET -.-> MESHCORE
```

---

## 🌟 Core Features

### 1. 🌿 Chronological Feed & Calm Social Experience
- **Pure Chronology**: Time-ordered timeline with cursor-based pagination—no algorithmic feed manipulation or infinite scroll traps.
- **Rich Profiles**: Customizable bios, role badges, compressed binary **avatars**, and **profile cover images** (`1b2f16e`).
- **Social Graph & Discovery**: Member directory, search across posts/users, bookmarks, notifications, and curated Digest view.

### 2. 💻 Multi-File CodeHub Studio & Remix Diffs
- **VS Code-Styled Multi-File Posts**: Attach multiple files (HTML, CSS, JS, TS, Python, SQL, Markdown, etc.) in a single post with syntax highlighting and 1-tap copy.
- **Remix & Fork Lineage**: Fork any shared codebase into the composer with automatic `Forked from @author` attribution.
- **Inline Visual Diffs**: Inspect changes between parent and remixed codebases with line-by-line additions and deletions.
- **Code Practice**: Dedicated interactive coding practice views across Web (`CodePracticePage`) and Desktop (`CodePracticeView`).

### 3. 🎓 Clearfeed Learn & Academy (15 Tracks · 470 Lessons)
Integrated natively across **Web**, **Desktop**, and **Android**:
- **15 Complete Tracks (470 Lessons)**:
  - **Foundations**: Computer Basics, HTML, CSS, Bootstrap 5, JavaScript, English Grammar Master.
  - **Frontend & Modern Web**: React, TypeScript, Tailwind CSS, Next.js App Router.
  - **Python & AI**: Python from A to Z, PyCharm IDE, Python for AI & ML, AI Academy.
  - **Databases & Systems**: MySQL Mastery.
- **Bilingual Support (English + বাংলা)**: Instant toggles for English, বাংলা, or side-by-side bilingual reading.
- **Quizzes, XP & Leaderboard**: End-of-lesson formative quizzes, XP progression, and community leaderboards.
- **Ed25519 Signed Certificates**: Track completion certificates are cryptographically signed by the server's Ed25519 Root CA and verifiable against tampering.
- **Offline-First Sync**: Desktop (SQLite via Rust) and Android (`expo-sqlite`) run all 470 lessons 100% offline and idempotently sync completed lessons/XP upon reconnection.

### 4. 📞 Real-Time 1:1 Calling, Group Voice Mesh & Live Spaces
- **1:1 Audio Calling**: WebRTC calling with Socket.io signaling, ICE/STUN/TURN negotiation, and **multi-device ring dismissal** (answering or declining on one device immediately dismisses ringing on all other logged-in devices).
- **Group Voice Mesh**: Peer-to-peer multi-party audio mesh (`groupCallMesh.js`) for group conversations.
- **Live Spaces**: Multi-speaker voice rooms (`SpacesModal`, `SpacesScreen`) with Host, Speaker, and Listener roles, **Raise Hand** elevation requests, real-time mute/speaking state, and optional **LiveKit SFU** / **TURN** support (`spacesMediaAdapter.js`).
- **System Diagnostics Harness**: Built-in `/diagnostics` view across Web, Desktop, and Android to probe signaling RTT, inspect ICE/TURN NAT traversal (`srflx` / `relay`), and test microphone RMS levels.

### 5. 🤖 AI Companion & Classroom Mentor (Google Gemini)
Powered by **Google Gemini** (`gemini-2.5-flash` by default, configurable via `GEMINI_MODEL`):
- **1-on-1 AI Companion**: Direct chat with customizable AI name, relationship persona presets, and language preference (English, বাংলা, or Banglish) with real-time streaming and typing indicators.
- **Classroom AI Mentor**: 1-click **Ask AI Classmate** inside lesson discussions for step-by-step explanations and runnable code examples.
- **Feed & Comment Mentions**: Tag `@ai` in post comments for context-aware assistance.

### 6. ⌨️ Typing Arena, Digest & Knowledge Base
- **Typing Arena**: Built-in typing speed and accuracy practice (`TypingArenaPage` / `TypingArenaView`) with code and prose drills.
- **Personal Bookmarks & Digest**: Save posts and code snippets to `/bookmarks` and review highlights in `/digest`.

### 7. 🛡️ Security & Administrative Governance
- **Hardened Express 5 Backend**: `helmet`, `express-rate-limit`, `express-mongo-sanitize`, `express-validator`, bcrypt password hashing, and stateless JWT authentication.
- **Reverse-Proxy-Aware IP Telemetry**: Configurable `TRUST_PROXY_HOPS` for accurate client IP extraction behind Vercel/Cloudflare/Render.
- **Socket.io Authorization**: Authenticated socket handshakes and room/call ownership checks.
- **Admin Dashboard**: User directory, role toggles, account suspension controls, live traffic audit logs, and protected maintainer safeguards (`ADMIN_EMAILS`, `ADMIN_USERNAMES`).

---

## 📡 Clearfeed Mesh: Standalone Offline P2P Subsystem

**"Connect nearby. Communicate offline."**

Clearfeed Mesh (`@clearfeed/mesh-core`) is an autonomous, zero-cloud, account-free peer-to-peer communication subsystem built into **Android** and **Windows Desktop**:

- **Zero Cloud Coupling**: Operates without internet, cell service, MongoDB, or user accounts. Private keys and local mesh messages stay on-device.
- **Modern Cryptography**:
  - **Ed25519**: Device identity and packet signatures.
  - **X25519**: Diffie-Hellman key agreement.
  - **ChaCha20-Poly1305**: Authenticated encryption (AEAD) for message payloads.
  - **SHA-256**: Key derivation and human-verifiable safety fingerprints (`XXXX : XXXX : XXXX : XXXX`).
- **Multi-Transport Networking**:
  - **BLE GATT**: Custom Android native module (`clearfeed-ble-mesh`) and Windows WinRT BLE with battery-aware adaptive duty cycling.
  - **Wi-Fi Direct & Local LAN**: High-speed mDNS/TCP peer discovery and packet transfer.
- **Multi-Hop Store-and-Forward & Bloom Sync**:
  - **CFM1 Wire Protocol**: Versioned packets with mutable hop/TTL counters separate from the sender's immutable Ed25519 signature.
  - **Zero-Knowledge Relays**: Intermediate nodes forward encrypted packets up to 5 hops without access to plaintext.
  - **Bloom Filter Epidemic Sync**: Efficiently reconciles missing packets across intermittent peers using SQLite-backed outboxes.
  - **Honest Delivery States**: Distinguishes between *Saved Locally*, *Queued*, *Sent to Neighbor*, *Relayed*, *Acknowledged* (signed `END_TO_END_ACK`), and *Expired*.

---

## 🖥️ Cross-Platform Clients

| Platform | Directory | Runtime & Key Capabilities |
| :--- | :--- | :--- |
| **Web** | [`client/`](./client) | React 19, Vite 8, Tailwind CSS v4, WebRTC calling & Spaces, CodeHub, Typing Arena, Learn (470 lessons), Diagnostics |
| **Windows Desktop** | [`desktop/`](./desktop) | Tauri 2 + Rust 2021, React 19 + TypeScript, bundled `rusqlite`, OS `keyring` Credential Manager, System Tray, WinRT BLE/LAN Mesh, global shortcuts (`Ctrl+B`, `Ctrl+L`, `Ctrl+M`, `Ctrl+,`) |
| **Android** | [`mobile-android/`](./mobile-android) | React Native 0.88 + Expo SDK 58, `expo-sqlite`, `react-native-webrtc`, custom `clearfeed-ble-mesh` & `clearfeed-telecom` native modules, QR peer pairing, AMOLED dark UI |

---

## 🛠️ Tech Stack

- **Web Frontend (`client/`)**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Socket.io-client, Lucide React, Date-fns
- **Desktop (`desktop/`)**: Tauri 2, Rust (`tokio`, `rusqlite`, `keyring`, `ed25519-dalek`, `x25519-dalek`, `chacha20poly1305`), React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Android (`mobile-android/`)**: React Native 0.88, Expo SDK 58, React Navigation v7, `expo-sqlite`, `expo-secure-store`, `expo-camera`, `react-native-webrtc`, `@noble/curves`, `@noble/ciphers`, `@noble/hashes`
- **Backend (`server/`)**: Node.js >= 20, Express 5, Mongoose 9, Socket.io 4.8, `bcryptjs`, `jsonwebtoken`, `helmet`, `compression`, `express-rate-limit`, `express-mongo-sanitize`, `express-validator`
- **Database**: MongoDB Atlas (production) · `mongodb-memory-server` (zero-config local fallback when `MONGODB_URI` is omitted)
- **Monorepo Packages (`packages/`)**: `@clearfeed/shared`, `@clearfeed/mesh-core`

---

## 🔌 API & Real-Time Architecture

| Route Prefix | Purpose |
| :--- | :--- |
| `/api/auth` | Registration, login, JWT session refresh (`/me`) |
| `/api/posts` | Chronological feed, post creation, deletion |
| `/api/comments` | Post comments and `@ai` mention triggers |
| `/api/codehub` | Multi-file CodeHub posts, remixing, and lineage diffs |
| `/api/learning` | 15-track progress sync, quizzes, exams, Ed25519 certificates |
| `/api/ai` | Google Gemini AI Companion & Classroom Mentor endpoints |
| `/api/messages` | Direct & group messaging + AI companion settings |
| `/api/calls` | 1:1 & group call state and ICE/TURN configuration |
| `/api/spaces` | Live multi-speaker audio Spaces lifecycle & speaker elevation |
| `/api/users` | Profiles, binary avatars, cover images, member directory |
| `/api/bookmarks` | Personal saved posts and code snippets |
| `/api/notifications` | Real-time activity notifications |
| `/api/search` | Full-text search across posts, code, and members |
| `/api/typing` | Typing Arena drills and stats |
| `/api/admin` | RBAC management, user suspension, live IP traffic logs |

---

## 🚀 Local Development & Setup

### Prerequisites
- **Node.js**: `>= 20.0.0` (see `engines` in `package.json`)
- **npm**: `>= 9.0.0`
- **Git**
- *(Optional for Desktop)*: Rust toolchain (`rustup`) + Visual Studio C++ Build Tools
- *(Optional for Android)*: Android Studio / JDK 17+ / Expo Go or EAS CLI

### 1. Clone & Install
```bash
git clone https://github.com/Nasir-Yousuf/social-media-application.git
cd social-media-application
npm run install:all
```

### 2. Run Full-Stack Web (Backend + Client)
```bash
# Starts Express API on port 5180 and Vite Web Client on port 5173
# Uses embedded mongodb-memory-server automatically if MONGODB_URI is not set
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

### 3. Run Desktop App (Tauri 2 + Rust)
```bash
# Frontend preview only (http://localhost:1420):
npm run dev:desktop

# Full stack (Server + Native Tauri Desktop window):
npm run desktop:full
```

### 4. Run Android App (`mobile-android/`)
```bash
# Start Expo dev server for mobile-android:
npm run mobile

# Or build/run directly on connected Android device/emulator:
cd mobile-android && npm run android
```

---

## 🧪 Testing & Verification Suites

Each workspace includes automated verification suites:

```bash
# Backend API, Security, RBAC, Calling, Spaces, AI, Learn & CodeHub (14 suites):
npm run test:server

# Web Client utilities, diffing, calling & Spaces adapters:
npm --prefix client test

# Desktop Mesh protocol tests:
npm --prefix desktop test

# Android parity, Mesh crypto/BLE/LAN/multi-hop, SQLite, Calling, Spaces & Learn (13 suites):
npm --prefix mobile-android test

# Shared monorepo packages:
npm run test:shared
npm run test:mesh-core
```

---

## 🌐 Cloud Deployment & Environment Variables

| Layer | Host | Configuration |
| :--- | :--- | :--- |
| **Web Frontend** | [Vercel](https://vercel.com/) | Root `vercel.json` builds `client/` and proxies `/api/*` to Render |
| **Backend API** | [Render](https://render.com/) | `https://clearfeed-api.onrender.com` · Start: `node server/server.js` |
| **Database** | [MongoDB Atlas](https://www.mongodb.com/atlas) | MongoDB Atlas cluster (`MONGODB_URI`) |

### Key Backend Variables (`server/.env`)
See [`server/.env.example`](./server/.env.example) for the complete template:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | HTTP & Socket.io server port | `5180` |
| `NODE_ENV` | Runtime mode | `development` / `production` |
| `JWT_SECRET` | Secret key for signing JWTs | Strong random string |
| `MONGODB_URI` | MongoDB Atlas URI (omit in dev for in-memory DB) | `mongodb+srv://...` |
| `TRUST_PROXY_HOPS` | Trusted reverse-proxy hop count | `1` |
| `CLIENT_URL` | Allowed CORS origins (comma-separated) | `https://clearfeed-web.vercel.app` |
| `ADMIN_EMAILS` / `ADMIN_USERNAMES` | Protected admin accounts | `admin@example.com` |
| `GEMINI_API_KEY` | Google AI Studio API key (server-side only) | `AIzaSy...` |
| `GEMINI_MODEL` | Gemini model ID | `gemini-2.5-flash` |
| `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | *(Optional)* LiveKit SFU for high-scale Spaces | `wss://...` |
| `CLOUDFLARE_TURN_KEY_ID` / `CLOUDFLARE_TURN_API_TOKEN` | *(Optional)* Cloudflare TURN for strict NAT traversal | — |
| `METERED_DOMAIN` / `METERED_API_KEY` / `TURN_STATIC_SECRET` | *(Optional)* Alternative TURN relay providers | — |

---

## 📦 Native Packaging & Distribution

### Android APK (`mobile-android/`)
```bash
cd mobile-android
# Preview APK via EAS:
npm run build:apk

# Or local Gradle release build:
cd android && ./gradlew assembleRelease
# Output: mobile-android/android/app/build/outputs/apk/release/app-release.apk
```

### Windows Desktop Installer (`desktop/`)
Requires Rust (`rustup`), Node.js >= 20, and Visual Studio C++ Build Tools:
```bash
cd desktop
npm run build
npm run desktop:build
# Outputs NSIS (.exe) and WiX (.msi) installers under desktop/src-tauri/target/release/bundle/
```

---

## ⚖️ Engineering Decisions & Trade-Offs

1. **In-Database Binary Media vs. Object Storage**: Compressed 128×128 avatars and profile covers are stored directly in MongoDB with HTTP `Cache-Control` and `304` handling, eliminating S3/Cloudinary costs and IAM complexity.
2. **Chronological Pagination vs. Infinite Scroll**: Explicit cursor pagination respects user agency and avoids doomscrolling traps.
3. **Shared Monorepo Core (`@clearfeed/shared`, `@clearfeed/mesh-core`)**: Keeps API contracts, validators, and CFM1 cryptography identical across Web, Desktop, Android, and Server.
4. **Offline-First SQLite + Idempotent Outbox**: Guarantees zero-latency learning (470 lessons) and mesh messaging in air-gapped environments while preventing duplicate XP awards on reconnection.

---

## 👤 Author & License

- **Nasir Yousuf** — Founder & Lead Developer ([@Nasir-Yousuf](https://github.com/Nasir-Yousuf))
- Licensed under the [MIT License](LICENSE).
