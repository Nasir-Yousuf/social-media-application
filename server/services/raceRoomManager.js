/**
 * Clearfeed 3D Multiplayer Typing Race Engine (Server-Authoritative)
 *
 * Responsibilities:
 * - Cryptographic room code generation & private/public/practice room lifecycle
 * - Public matchmaking queue (real players only; never spoofs AI as human)
 * - Host-only authorization checks (start, kick, close, update config)
 * - Synchronized countdown & server timestamps
 * - Character-by-character delta verification against server-assigned passage
 * - Per-socket rate limits & human-velocity anti-cheat bounds
 * - Live rank & overtake computation + 10 Hz state broadcasts
 * - Disconnect grace windows, seamless reconnection & duplicate-tab handling
 * - End-of-race MongoDB persistence (RaceSession, TypingProfile, Achievements)
 */

const crypto = require('crypto');
const mongoose = require('mongoose');
const RaceRoom = require('../models/RaceRoom');
const RaceSession = require('../models/RaceSession');
const TypingProfile = require('../models/TypingProfile');
const { generateRacePassage } = require('../utils/passageGenerator');
const {
  RACE_MODES,
  DIFFICULTY_LEVELS,
  TRACK_THEMES,
  CAR_MODELS,
  ACHIEVEMENT_DEFS,
  computeLevelFromXp,
  getDefaultUnlockedCars,
  getDefaultUnlockedCosmetics,
} = require('../utils/racingCatalog');

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PLAUSIBLE_WPM = 260;
const MAX_PROGRESS_EVENTS_PER_SEC = 35;

const BOT_PROFILES = [
  { name: 'PaceBot Alpha [AI]', username: 'ai_pace_alpha', selectedCarId: 'neon_gt', paintColor: '#22c55e', neonUnderglow: '#4ade80', baseWpm: 42 },
  { name: 'PaceBot Turbo [AI]', username: 'ai_pace_turbo', selectedCarId: 'cyber_cruiser', paintColor: '#3b82f6', neonUnderglow: '#38bdf8', baseWpm: 62 },
  { name: 'PaceBot Apex [AI]', username: 'ai_pace_apex', selectedCarId: 'thunder_rs', paintColor: '#eab308', neonUnderglow: '#fde047', baseWpm: 82 },
  { name: 'PaceBot Phantom [AI]', username: 'ai_pace_phantom', selectedCarId: 'shadow_v12', paintColor: '#a855f7', neonUnderglow: '#c084fc', baseWpm: 102 },
  { name: 'PaceBot Hyper [AI]', username: 'ai_pace_hyper', selectedCarId: 'apex_x', paintColor: '#e2e8f0', neonUnderglow: '#38bdf8', baseWpm: 120 },
];

class RaceRoomManager {
  constructor(options = {}) {
    this.rooms = new Map(); // roomCode -> RoomState
    this.userRoomIndex = new Map(); // userId -> roomCode
    this.matchmakingQueue = []; // Queue entries for public Quick Match
    this.io = null;

    // Tunable timings (overridable in automated tests)
    this.countdownMs = options.countdownMs ?? 3000;
    this.disconnectGraceMs = options.disconnectGraceMs ?? 30000;
    this.emptyRoomGraceMs = options.emptyRoomGraceMs ?? 15000;
    this.finishGraceMs = options.finishGraceMs ?? 20000;
    this.tickIntervalMs = options.tickIntervalMs ?? 100;
    this.quickMatchAutoStartMs = options.quickMatchAutoStartMs ?? 4500;
  }

  setIO(io) {
    this.io = io;
  }

  isDbConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
  }

  generateRoomCode() {
    for (let attempt = 0; attempt < 16; attempt++) {
      const bytes = crypto.randomBytes(6);
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
      }
      if (!this.rooms.has(code)) {
        return code;
      }
    }
    return crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
  }

  sanitizeCarConfig(carConfig = {}, username = 'RACER') {
    const validCarIds = new Set(CAR_MODELS.map((c) => c.id));
    const selectedCarId = validCarIds.has(carConfig?.selectedCarId)
      ? carConfig.selectedCarId
      : 'street_phantom';
    const defaultCar = CAR_MODELS.find((c) => c.id === selectedCarId) || CAR_MODELS[0];

    const cleanHex = (val, fallback) =>
      typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;

    const cleanPlate = (typeof carConfig?.licensePlate === 'string' && carConfig.licensePlate.trim()
      ? carConfig.licensePlate.trim()
      : username || 'RACER'
    )
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 8) || 'RACER';

    return {
      selectedCarId,
      paintColor: cleanHex(carConfig?.paintColor, defaultCar.defaultPaint),
      neonUnderglow: cleanHex(carConfig?.neonUnderglow, '#38bdf8'),
      decalId: typeof carConfig?.decalId === 'string' ? carConfig.decalId.slice(0, 32) : 'none',
      wheelId: typeof carConfig?.wheelId === 'string' ? carConfig.wheelId.slice(0, 32) : 'sport_5spoke',
      licensePlate: cleanPlate,
    };
  }

  sanitizeConfig(config = {}) {
    const mode = RACE_MODES[config.mode] ? config.mode : 'words_100';
    const difficulty = DIFFICULTY_LEVELS[config.difficulty] ? config.difficulty : 'intermediate';
    const trackTheme = TRACK_THEMES.includes(config.trackTheme) ? config.trackTheme : 'neon_coast';
    const language = typeof config.language === 'string' && config.language.trim()
      ? config.language.trim().toLowerCase().slice(0, 10)
      : 'en';
    const maxPlayers = Math.max(2, Math.min(6, Math.round(Number(config.maxPlayers) || 6)));
    const allowAiPractice = Boolean(config.allowAiPractice);

    return {
      mode,
      difficulty,
      language,
      trackTheme,
      maxPlayers,
      allowAiPractice,
    };
  }

  async resolveUserCarConfig(user) {
    const fallbackUsername = user?.username || 'RACER';
    if (!this.isDbConnected() || !user?._id || !mongoose.Types.ObjectId.isValid(user._id)) {
      return this.sanitizeCarConfig(user?.carConfig || {}, fallbackUsername);
    }
    try {
      const profile = await TypingProfile.findOne({ user: user._id }).select('garage').lean();
      if (profile && profile.garage) {
        return this.sanitizeCarConfig(profile.garage, fallbackUsername);
      }
    } catch (_) {}
    return this.sanitizeCarConfig(user?.carConfig || {}, fallbackUsername);
  }

  makeParticipant({ user, socketId = null, role = 'RACER', isReady = false, isBot = false, laneIndex = 0, carConfig = {}, botWpm = 65 }) {
    const userId = (user._id || user.id).toString();
    return {
      userId,
      username: user.username || 'racer',
      name: user.name || user.username || 'Racer',
      avatarUrl: user.avatarUrl || '',
      role,
      isReady: Boolean(isReady),
      isBot: Boolean(isBot),
      botTargetWpm: isBot ? botWpm : 0,
      connectionStatus: isBot ? 'connected' : socketId ? 'connected' : 'disconnected',
      socketIds: new Set(socketId ? [socketId] : []),
      disconnectGraceTimer: null,
      laneIndex,
      carConfig: this.sanitizeCarConfig(carConfig, user.username || 'RACER'),
      // Authoritative race telemetry
      verifiedChars: 0,
      totalKeystrokes: 0,
      errorCount: 0,
      wpm: 0,
      rawWpm: 0,
      accuracy: 100,
      progress: 0,
      distanceMeters: 0,
      score: 0,
      finished: false,
      finishTimeMs: null,
      rank: laneIndex + 1,
      wantsRematch: false,
      flaggedSpeed: false,
      lastProgressAt: 0,
      progressRateWindow: { windowStartMs: 0, eventCount: 0 },
      botAccumulatorChars: 0,
    };
  }

  assignNextLaneIndex(room) {
    const used = new Set(Array.from(room.participants.values()).map((p) => p.laneIndex));
    for (let i = 0; i < 6; i++) {
      if (!used.has(i)) return i;
    }
    return room.participants.size;
  }

  async persistRoomToDb(room) {
    if (!this.isDbConnected()) return;
    if (room.visibility === 'practice') return;
    if (!mongoose.Types.ObjectId.isValid(room.hostId)) return;

    try {
      const participantsSnapshot = Array.from(room.participants.values()).map((p) => ({
        user: !p.isBot && mongoose.Types.ObjectId.isValid(p.userId) ? p.userId : null,
        username: p.username,
        name: p.name,
        avatarUrl: p.avatarUrl,
        isReady: p.isReady,
        isBot: p.isBot,
        carConfig: p.carConfig,
      }));

      await RaceRoom.findOneAndUpdate(
        { code: room.code },
        {
          $set: {
            code: room.code,
            name: room.name,
            visibility: room.visibility,
            host: room.hostId,
            status: room.status,
            config: room.config,
            participants: participantsSnapshot,
            activeSessionId: room.lastSessionId || null,
            expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    } catch (err) {
      console.warn('persistRoomToDb note:', err.message);
    }
  }

  async createRoom({
    hostUser,
    socketId = null,
    name = '',
    visibility = 'private',
    config = {},
    carConfig = null,
    aiBotCount = 0,
  }) {
    if (!hostUser || !(hostUser._id || hostUser.id)) {
      throw new Error('Authenticated user required to create a racing room.');
    }

    const hostId = (hostUser._id || hostUser.id).toString();
    // Cleanly leave any previous room before creating a new one
    if (this.userRoomIndex.has(hostId)) {
      const prevCode = this.userRoomIndex.get(hostId);
      await this.leaveRoom(prevCode, hostId, socketId);
    }

    const code = this.generateRoomCode();
    const sanitizedConfig = this.sanitizeConfig(config);
    const cleanVisibility = ['private', 'public', 'practice'].includes(visibility)
      ? visibility
      : 'private';

    const resolvedCar = carConfig
      ? this.sanitizeCarConfig(carConfig, hostUser.username)
      : await this.resolveUserCarConfig(hostUser);

    const roomName =
      typeof name === 'string' && name.trim()
        ? name.trim().slice(0, 60)
        : cleanVisibility === 'practice'
        ? `${hostUser.name || hostUser.username}'s Practice Track`
        : cleanVisibility === 'public'
        ? 'Public Quick Match'
        : `${hostUser.name || hostUser.username}'s Race Room`;

    const room = {
      code,
      name: roomName,
      visibility: cleanVisibility,
      hostId,
      status: 'lobby',
      config: sanitizedConfig,
      participants: new Map(),
      passage: null,
      countdownStartsAt: null,
      raceStartsAt: null,
      raceEndsAt: null,
      startedAt: null,
      endedAt: null,
      finishOrder: [],
      lastResults: null,
      lastSessionId: null,
      countdownTimer: null,
      tickInterval: null,
      endTimer: null,
      finishGraceTimer: null,
      emptyCleanupTimer: null,
      quickMatchTimer: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const hostParticipant = this.makeParticipant({
      user: hostUser,
      socketId,
      role: 'HOST',
      isReady: true,
      isBot: false,
      laneIndex: 0,
      carConfig: resolvedCar,
    });

    room.participants.set(hostId, hostParticipant);

    // Explicitly add labeled AI bots only if Practice Mode requested bots
    const requestedBots = cleanVisibility === 'practice' ? Math.max(0, Math.min(5, Number(aiBotCount) || 0)) : 0;
    for (let i = 0; i < requestedBots; i++) {
      this.internalAddBot(room, BOT_PROFILES[i % BOT_PROFILES.length]);
    }

    this.rooms.set(code, room);
    this.userRoomIndex.set(hostId, code);

    await this.persistRoomToDb(room);
    return room;
  }

  internalAddBot(room, botPreset, customWpm = null) {
    if (room.participants.size >= room.config.maxPlayers) {
      throw new Error('Room is full.');
    }
    const existingBotCount = Array.from(room.participants.values()).filter((p) => p.isBot).length;
    const preset = botPreset || BOT_PROFILES[existingBotCount % BOT_PROFILES.length];
    const botId = `bot_${room.code}_${existingBotCount + 1}_${Date.now().toString(36).slice(-3)}`;
    const targetWpm = Math.max(25, Math.min(160, Number(customWpm) || preset.baseWpm));
    const laneIndex = this.assignNextLaneIndex(room);

    const bot = this.makeParticipant({
      user: {
        _id: botId,
        username: preset.username,
        name: `${preset.name} (${targetWpm} WPM)`,
        avatarUrl: '',
      },
      socketId: null,
      role: 'RACER',
      isReady: true,
      isBot: true,
      laneIndex,
      botWpm: targetWpm,
      carConfig: {
        selectedCarId: preset.selectedCarId,
        paintColor: preset.paintColor,
        neonUnderglow: preset.neonUnderglow,
        decalId: 'racing_stripes',
        wheelId: 'sport_5spoke',
        licensePlate: 'AIBOT',
      },
    });

    room.participants.set(botId, bot);
    return bot;
  }

  async addBotToRoom(code, actorId, targetWpm = null) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can add AI practice pacers.');
    }
    if (room.status !== 'lobby') {
      throw new Error('Cannot add AI pacers after the race has started.');
    }
    const bot = this.internalAddBot(room, null, targetWpm);
    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return { room, bot };
  }

  async removeBotFromRoom(code, actorId, botId) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can remove AI pacers.');
    }
    if (room.status !== 'lobby') {
      throw new Error('Cannot remove AI pacers during an active race.');
    }
    const target = room.participants.get(botId);
    if (!target || !target.isBot) {
      throw new Error('AI pacer not found in room.');
    }
    room.participants.delete(botId);
    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return room;
  }

  async getRoomPreview(code) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return null;

    const memRoom = this.rooms.get(cleanCode);
    if (memRoom && memRoom.status !== 'closed') {
      return this.formatRoomState(memRoom, { includePassage: false });
    }

    if (this.isDbConnected()) {
      const dbRoom = await RaceRoom.findOne({ code: cleanCode, status: { $ne: 'closed' } })
        .populate('host', 'name username avatarUrl')
        .lean();
      if (dbRoom) {
        if (dbRoom.expiresAt && new Date(dbRoom.expiresAt).getTime() < Date.now()) {
          return null;
        }
        return {
          code: dbRoom.code,
          name: dbRoom.name,
          visibility: dbRoom.visibility,
          hostId: dbRoom.host?._id?.toString() || dbRoom.host?.toString(),
          hostUsername: dbRoom.host?.username || '',
          status: dbRoom.status === 'racing' || dbRoom.status === 'countdown' ? 'lobby' : dbRoom.status,
          config: dbRoom.config,
          playerCount: dbRoom.participants?.length || 0,
          maxPlayers: dbRoom.config?.maxPlayers || 6,
          participants: (dbRoom.participants || []).map((p, idx) => ({
            userId: p.user?.toString() || p.username,
            username: p.username,
            name: p.name,
            avatarUrl: p.avatarUrl,
            isReady: p.isReady,
            isBot: p.isBot,
            laneIndex: idx,
            carConfig: p.carConfig,
          })),
        };
      }
    }

    return null;
  }

  async restoreRoomFromDbIfNeeded(cleanCode) {
    if (this.rooms.has(cleanCode)) return this.rooms.get(cleanCode);
    if (!this.isDbConnected()) return null;

    const dbRoom = await RaceRoom.findOne({ code: cleanCode, status: { $ne: 'closed' } })
      .populate('host', 'name username avatarUrl')
      .lean();
    if (!dbRoom) return null;
    if (dbRoom.expiresAt && new Date(dbRoom.expiresAt).getTime() < Date.now()) {
      return null;
    }

    const hostId = dbRoom.host?._id?.toString() || dbRoom.host?.toString();
    const room = {
      code: dbRoom.code,
      name: dbRoom.name,
      visibility: dbRoom.visibility || 'private',
      hostId,
      status: 'lobby',
      config: this.sanitizeConfig(dbRoom.config),
      participants: new Map(),
      passage: null,
      countdownStartsAt: null,
      raceStartsAt: null,
      raceEndsAt: null,
      startedAt: null,
      endedAt: null,
      finishOrder: [],
      lastResults: null,
      lastSessionId: dbRoom.activeSessionId || null,
      countdownTimer: null,
      tickInterval: null,
      endTimer: null,
      finishGraceTimer: null,
      emptyCleanupTimer: null,
      quickMatchTimer: null,
      createdAt: dbRoom.createdAt || new Date(),
      updatedAt: new Date(),
    };

    (dbRoom.participants || []).forEach((p, idx) => {
      const uid = p.user?.toString() || `restored_${idx}`;
      if (!p.isBot) {
        room.participants.set(
          uid,
          this.makeParticipant({
            user: { _id: uid, username: p.username, name: p.name, avatarUrl: p.avatarUrl },
            socketId: null,
            role: uid === hostId ? 'HOST' : 'RACER',
            isReady: uid === hostId,
            isBot: false,
            laneIndex: idx,
            carConfig: p.carConfig,
          })
        );
      }
    });

    this.rooms.set(cleanCode, room);
    return room;
  }

  async joinRoom({ code, user, socketId = null, carConfig = null }) {
    if (!user || !(user._id || user.id)) {
      throw new Error('Authentication required to join a room.');
    }

    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 4) {
      throw new Error('Please enter a valid room code.');
    }

    const userId = (user._id || user.id).toString();
    const room = await this.restoreRoomFromDbIfNeeded(cleanCode);
    if (!room || room.status === 'closed') {
      throw new Error('Room not found or invitation has expired.');
    }

    if (room.emptyCleanupTimer) {
      clearTimeout(room.emptyCleanupTimer);
      room.emptyCleanupTimer = null;
    }

    // Leave any *other* room this user belonged to
    const previousCode = this.userRoomIndex.get(userId);
    if (previousCode && previousCode !== cleanCode) {
      await this.leaveRoom(previousCode, userId, socketId);
    }

    const existing = room.participants.get(userId);
    if (existing) {
      // Handle reconnection or duplicate browser tab cleanly without adding a second car
      if (existing.disconnectGraceTimer) {
        clearTimeout(existing.disconnectGraceTimer);
        existing.disconnectGraceTimer = null;
      }
      if (socketId) {
        existing.socketIds.add(socketId);
      }
      existing.connectionStatus = 'connected';
      if (carConfig && room.status === 'lobby') {
        existing.carConfig = this.sanitizeCarConfig(carConfig, user.username);
      }
      this.userRoomIndex.set(userId, cleanCode);
      room.updatedAt = new Date();
      return {
        room,
        reconnected: true,
        state: this.formatRoomState(room, {
          includePassage: room.status === 'countdown' || room.status === 'racing' || room.status === 'finished',
        }),
      };
    }

    if (room.status === 'racing' || room.status === 'countdown') {
      throw new Error('This race is already underway. Wait for the round to finish or join another lobby.');
    }

    if (room.participants.size >= room.config.maxPlayers) {
      throw new Error('This racing room is full.');
    }

    const resolvedCar = carConfig
      ? this.sanitizeCarConfig(carConfig, user.username)
      : await this.resolveUserCarConfig(user);

    const isHost = room.hostId === userId || room.participants.size === 0;
    if (room.participants.size === 0) {
      room.hostId = userId;
    }

    const participant = this.makeParticipant({
      user,
      socketId,
      role: isHost ? 'HOST' : 'RACER',
      isReady: isHost,
      isBot: false,
      laneIndex: this.assignNextLaneIndex(room),
      carConfig: resolvedCar,
    });

    room.participants.set(userId, participant);
    this.userRoomIndex.set(userId, cleanCode);
    room.updatedAt = new Date();
    await this.persistRoomToDb(room);

    return {
      room,
      reconnected: false,
      state: this.formatRoomState(room, { includePassage: false }),
    };
  }

  async leaveRoom(code, userId, socketId = null) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room) return null;

    const uId = userId ? userId.toString() : null;
    if (!uId) return null;

    const participant = room.participants.get(uId);
    if (!participant) return null;

    if (socketId) {
      participant.socketIds.delete(socketId);
    } else {
      participant.socketIds.clear();
    }

    // If user still has another open socket in this room, keep them in the room
    if (participant.socketIds.size > 0) {
      return { room, removed: false, closed: false };
    }

    if (participant.disconnectGraceTimer) {
      clearTimeout(participant.disconnectGraceTimer);
      participant.disconnectGraceTimer = null;
    }

    room.participants.delete(uId);
    if (this.userRoomIndex.get(uId) === cleanCode) {
      this.userRoomIndex.delete(uId);
    }

    // Check remaining human participants
    const remainingHumans = Array.from(room.participants.values()).filter((p) => !p.isBot);
    if (remainingHumans.length === 0) {
      this.cleanupRoomImmediate(cleanCode);
      return { room: null, removed: true, closed: true };
    }

    // Transfer host if leaving user was host
    let newHostId = null;
    if (room.hostId === uId) {
      const nextHost = remainingHumans[0];
      room.hostId = nextHost.userId;
      nextHost.role = 'HOST';
      nextHost.isReady = true;
      newHostId = nextHost.userId;
    }

    // Re-check if active race can finish immediately now that a player left
    if (room.status === 'racing') {
      const connectedUnfinished = remainingHumans.filter((p) => !p.finished && p.connectionStatus === 'connected');
      if (connectedUnfinished.length === 0 && room.passage?.type === 'words') {
        await this.finalizeRace(room);
      }
    }

    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return { room, removed: true, closed: false, newHostId };
  }

  async setReady(code, userId, isReady) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');

    const uId = userId.toString();
    const participant = room.participants.get(uId);
    if (!participant) throw new Error('You are not a member of this room.');

    if (room.status === 'finished') {
      participant.wantsRematch = Boolean(isReady);
      return room;
    }

    if (room.status !== 'lobby') {
      throw new Error('Cannot change ready status while race is running.');
    }

    participant.isReady = Boolean(isReady);
    room.updatedAt = new Date();
    return room;
  }

  async updateConfig(code, actorId, updates = {}) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can modify race settings.');
    }
    if (room.status !== 'lobby') {
      throw new Error('Settings can only be changed while in the lobby.');
    }

    const merged = this.sanitizeConfig({ ...room.config, ...updates });
    if (merged.maxPlayers < room.participants.size) {
      merged.maxPlayers = Math.max(room.participants.size, 2);
    }

    if (typeof updates.name === 'string' && updates.name.trim()) {
      room.name = updates.name.trim().slice(0, 60);
    }

    room.config = merged;
    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return room;
  }

  async updateParticipantCar(code, userId, carConfig) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.status !== 'lobby' && room.status !== 'finished') {
      throw new Error('Cannot swap vehicles mid-race.');
    }
    const participant = room.participants.get(userId.toString());
    if (!participant) throw new Error('Participant not found in room.');

    participant.carConfig = this.sanitizeCarConfig(carConfig, participant.username);
    room.updatedAt = new Date();
    return room;
  }

  async kickPlayer(code, actorId, targetUserId) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can remove players.');
    }

    const targetId = targetUserId.toString();
    if (targetId === actorId.toString()) {
      throw new Error('Host cannot kick themselves. Use Close Room or Leave Room.');
    }

    const target = room.participants.get(targetId);
    if (!target) throw new Error('Player is not in this room.');

    const kickedSocketIds = Array.from(target.socketIds);
    if (target.disconnectGraceTimer) {
      clearTimeout(target.disconnectGraceTimer);
      target.disconnectGraceTimer = null;
    }

    room.participants.delete(targetId);
    if (this.userRoomIndex.get(targetId) === cleanCode) {
      this.userRoomIndex.delete(targetId);
    }

    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return { room, kickedSocketIds, kickedUserId: targetId };
  }

  async closeRoom(code, actorId) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can close this room.');
    }

    const socketIdsToNotify = [];
    for (const p of room.participants.values()) {
      if (!p.isBot) {
        socketIdsToNotify.push(...Array.from(p.socketIds));
        if (this.userRoomIndex.get(p.userId) === cleanCode) {
          this.userRoomIndex.delete(p.userId);
        }
      }
    }

    this.cleanupRoomImmediate(cleanCode);
    return { code: cleanCode, socketIdsToNotify };
  }

  cleanupRoomImmediate(code) {
    const room = this.rooms.get(code);
    if (!room) return;

    if (room.countdownTimer) clearTimeout(room.countdownTimer);
    if (room.tickInterval) clearInterval(room.tickInterval);
    if (room.endTimer) clearTimeout(room.endTimer);
    if (room.finishGraceTimer) clearTimeout(room.finishGraceTimer);
    if (room.emptyCleanupTimer) clearTimeout(room.emptyCleanupTimer);
    if (room.quickMatchTimer) clearTimeout(room.quickMatchTimer);

    for (const p of room.participants.values()) {
      if (p.disconnectGraceTimer) clearTimeout(p.disconnectGraceTimer);
      if (!p.isBot && this.userRoomIndex.get(p.userId) === code) {
        this.userRoomIndex.delete(p.userId);
      }
    }

    room.status = 'closed';
    this.rooms.delete(code);

    if (this.isDbConnected()) {
      RaceRoom.updateOne({ code }, { $set: { status: 'closed', expiresAt: new Date(Date.now() + 60000) } }).catch(() => {});
    }
  }

  async startRace(code, actorId, { bypassHostCheck = false } = {}) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');
    if (!bypassHostCheck && room.hostId !== actorId.toString()) {
      throw new Error('Only the room host can start the race.');
    }
    if (room.status !== 'lobby') {
      throw new Error('Race has already started or is not in lobby state.');
    }

    const participantsList = Array.from(room.participants.values());
    if (room.visibility !== 'practice' && participantsList.length < 2) {
      throw new Error('At least 2 racers are required in multiplayer. Invite a friend or add an AI Practice Pacer.');
    }

    const unreadyRacers = participantsList.filter(
      (p) => !p.isBot && p.userId !== room.hostId && !p.isReady
    );
    if (unreadyRacers.length > 0) {
      throw new Error(`Waiting for ${unreadyRacers.map((u) => `@${u.username}`).join(', ')} to mark Ready.`);
    }

    if (room.quickMatchTimer) {
      clearTimeout(room.quickMatchTimer);
      room.quickMatchTimer = null;
    }

    // Generate server-authoritative passage
    const passage = generateRacePassage({
      mode: room.config.mode,
      difficulty: room.config.difficulty,
      language: room.config.language,
    });

    // Reset telemetry for all participants
    room.passage = passage;
    room.finishOrder = [];
    room.lastResults = null;
    room.finalizing = false;
    room.status = 'countdown';
    room.countdownStartsAt = Date.now();
    room.raceStartsAt = room.countdownStartsAt + this.countdownMs;
    room.raceEndsAt = passage.type === 'time' ? room.raceStartsAt + (passage.durationSec || 15) * 1000 : null;
    room.startedAt = null;
    room.endedAt = null;

    let lane = 0;
    for (const p of room.participants.values()) {
      p.laneIndex = lane++;
      p.verifiedChars = 0;
      p.totalKeystrokes = 0;
      p.errorCount = 0;
      p.wpm = 0;
      p.rawWpm = 0;
      p.accuracy = 100;
      p.progress = 0;
      p.distanceMeters = 0;
      p.score = 0;
      p.finished = false;
      p.finishTimeMs = null;
      p.rank = lane;
      p.wantsRematch = false;
      p.flaggedSpeed = false;
      p.botAccumulatorChars = 0;
    }

    await this.persistRoomToDb(room);

    // Emit countdown immediately
    if (this.io) {
      this.io.to(`race:${cleanCode}`).emit('race:countdown', {
        roomCode: cleanCode,
        countdownMs: this.countdownMs,
        countdownStartsAt: room.countdownStartsAt,
        raceStartsAt: room.raceStartsAt,
        raceEndsAt: room.raceEndsAt,
        serverNow: Date.now(),
        room: this.formatRoomState(room, { includePassage: true }),
      });
    }

    if (room.countdownTimer) clearTimeout(room.countdownTimer);
    room.countdownTimer = setTimeout(() => {
      this.beginActiveRacing(cleanCode);
    }, this.countdownMs);

    return room;
  }

  beginActiveRacing(code) {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'countdown') return;

    room.status = 'racing';
    room.startedAt = Date.now();
    if (room.passage?.type === 'time') {
      room.raceEndsAt = room.startedAt + (room.passage.durationSec || 15) * 1000;
    }

    if (this.io) {
      this.io.to(`race:${code}`).emit('race:started', {
        roomCode: code,
        startedAt: room.startedAt,
        raceEndsAt: room.raceEndsAt,
        serverNow: Date.now(),
        room: this.formatRoomState(room, { includePassage: true }),
      });
    }

    // Authoritative 10 Hz tick loop (updates AI pacers, computes rankings, broadcasts state)
    if (room.tickInterval) clearInterval(room.tickInterval);
    room.tickInterval = setInterval(() => {
      this.tickRoom(code);
    }, this.tickIntervalMs);

    // Timed Sprint auto-finish
    if (room.passage?.type === 'time' && room.raceEndsAt) {
      if (room.endTimer) clearTimeout(room.endTimer);
      const waitMs = Math.max(50, room.raceEndsAt - Date.now());
      room.endTimer = setTimeout(() => {
        const currentRoom = this.rooms.get(code);
        if (currentRoom && currentRoom.status === 'racing') {
          this.finalizeRace(currentRoom);
        }
      }, waitMs);
    }
  }

  tickRoom(code) {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'racing') return;

    const now = Date.now();
    const elapsedSec = Math.max(0.1, (now - room.startedAt) / 1000);
    const dtSec = this.tickIntervalMs / 1000;
    const modeSpec = RACE_MODES[room.config.mode] || RACE_MODES.words_100;

    // Advance explicitly labeled AI bots deterministically with subtle wave variance
    for (const p of room.participants.values()) {
      if (!p.isBot || p.finished) continue;

      const wave = Math.sin(elapsedSec * 1.4 + p.laneIndex * 1.9) * 3.5;
      const instantWpm = Math.max(20, (p.botTargetWpm || 65) + wave);
      const charsPerSec = (instantWpm * 5) / 60;
      p.botAccumulatorChars += charsPerSec * dtSec;

      const wholeAdvance = Math.floor(p.botAccumulatorChars);
      if (wholeAdvance > 0) {
        p.botAccumulatorChars -= wholeAdvance;
        p.verifiedChars = Math.min(room.passage.charCount, p.verifiedChars + wholeAdvance);
        p.totalKeystrokes = p.verifiedChars;
      }

      p.wpm = Math.round((p.verifiedChars / 5) / Math.max(elapsedSec / 60, 0.016));
      p.rawWpm = p.wpm;
      p.accuracy = 97.5;
      p.score = Math.round(p.wpm * (0.5 + 0.5 * (p.accuracy / 100)) * 10) / 10;
      p.progress = this.computeProgressPercent(room, p.verifiedChars);
      p.distanceMeters = Math.round((p.progress / 100) * modeSpec.trackLengthMeters);

      if (room.passage.type === 'words' && p.verifiedChars >= room.passage.charCount && !p.finished) {
        p.finished = true;
        p.finishTimeMs = now - room.startedAt;
        room.finishOrder.push(p.userId);
      }
    }

    this.recomputeRankings(room);

    if (this.io) {
      this.io.to(`race:${code}`).emit('race:state_tick', {
        roomCode: code,
        serverNow: now,
        elapsedMs: now - room.startedAt,
        remainingMs: room.raceEndsAt ? Math.max(0, room.raceEndsAt - now) : null,
        racers: this.formatRacersTelemetry(room),
      });
    }

    // For Sprint 15s, end when clock expires
    if (room.passage.type === 'time' && room.raceEndsAt && now >= room.raceEndsAt) {
      this.finalizeRace(room);
    }
  }

  computeProgressPercent(room, verifiedChars) {
    if (!room.passage) return 0;
    if (room.passage.type === 'time') {
      // Visual sprint distance: 120 WPM * 15s = 150 chars baseline -> scales cleanly up to 100%
      const visualTargetChars = Math.max(150, Math.min(room.passage.charCount, 225));
      return Math.min(100, Math.round((verifiedChars / visualTargetChars) * 1000) / 10);
    }
    return Math.min(100, Math.round((verifiedChars / Math.max(1, room.passage.charCount)) * 1000) / 10);
  }

  recomputeRankings(room) {
    const finishIndexMap = new Map();
    room.finishOrder.forEach((uid, idx) => finishIndexMap.set(uid, idx));

    const sorted = Array.from(room.participants.values()).sort((a, b) => {
      const aFin = finishIndexMap.has(a.userId);
      const bFin = finishIndexMap.has(b.userId);
      if (aFin && bFin) {
        return finishIndexMap.get(a.userId) - finishIndexMap.get(b.userId);
      }
      if (aFin) return -1;
      if (bFin) return 1;

      if (b.verifiedChars !== a.verifiedChars) return b.verifiedChars - a.verifiedChars;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return b.score - a.score;
    });

    sorted.forEach((p, idx) => {
      p.rank = idx + 1;
    });
    return sorted;
  }

  async submitProgressDelta(code, userId, payload = {}) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status !== 'racing' || !room.passage) {
      return null;
    }

    const uId = userId.toString();
    const player = room.participants.get(uId);
    if (!player || player.isBot || player.finished) {
      return null;
    }

    const now = Date.now();
    // Per-socket rate limiting
    if (now - player.progressRateWindow.windowStartMs > 1000) {
      player.progressRateWindow = { windowStartMs: now, eventCount: 0 };
    }
    player.progressRateWindow.eventCount += 1;
    if (player.progressRateWindow.eventCount > MAX_PROGRESS_EVENTS_PER_SEC) {
      return { rateLimited: true };
    }

    const { fromIndex = 0, text = '', keystrokesDelta = 0, errorDelta = 0 } = payload;
    const passageText = room.passage.text;
    const V = player.verifiedChars;

    let mismatchErrors = 0;
    let matchedCount = 0;

    if (typeof text === 'string' && text.length > 0 && text.length <= 300) {
      const parsedFrom = Math.max(0, Math.floor(Number(fromIndex) || 0));
      if (parsedFrom <= V && parsedFrom + text.length > V) {
        const offset = V - parsedFrom;
        const candidate = text.slice(offset);

        for (let i = 0; i < candidate.length && V + i < passageText.length; i++) {
          if (candidate[i] === passageText[V + i]) {
            matchedCount += 1;
          } else {
            // Incorrect characters must NOT advance the car
            mismatchErrors += 1;
            break;
          }
        }
      }
    }

    // Anti-cheat human velocity ceiling (260 WPM sustained + 15-char burst tolerance)
    const elapsedSec = Math.max(0.25, (now - room.startedAt) / 1000);
    const maxPlausibleChars = Math.ceil(((MAX_PLAUSIBLE_WPM * 5) / 60) * elapsedSec) + 15;
    const allowedAdvance = Math.max(0, Math.min(matchedCount, maxPlausibleChars - V));
    if (matchedCount > allowedAdvance) {
      player.flaggedSpeed = true;
    }

    player.verifiedChars = Math.min(passageText.length, V + allowedAdvance);
    const safeErrDelta = Math.max(0, Math.min(25, Math.floor(Number(errorDelta) || 0)));
    player.errorCount += safeErrDelta + mismatchErrors;
    const safeKeysDelta = Math.max(0, Math.min(300, Math.floor(Number(keystrokesDelta) || 0)));
    player.totalKeystrokes = Math.max(
      player.verifiedChars + player.errorCount,
      player.totalKeystrokes + safeKeysDelta
    );

    const calcElapsedSec = Math.max(0.5, (now - room.startedAt) / 1000);
    player.wpm = Math.min(
      MAX_PLAUSIBLE_WPM,
      Math.round((player.verifiedChars / 5) / (calcElapsedSec / 60))
    );
    player.rawWpm = Math.min(
      350,
      Math.round((player.totalKeystrokes / 5) / (calcElapsedSec / 60))
    );

    const attempts = player.verifiedChars + player.errorCount;
    player.accuracy =
      attempts > 0
        ? Math.max(0, Math.min(100, Math.round((player.verifiedChars / attempts) * 1000) / 10))
        : 100;
    player.score = Math.round(player.wpm * (0.5 + 0.5 * (player.accuracy / 100)) * 10) / 10;

    const modeSpec = RACE_MODES[room.config.mode] || RACE_MODES.words_100;
    player.progress = this.computeProgressPercent(room, player.verifiedChars);
    player.distanceMeters = Math.round((player.progress / 100) * modeSpec.trackLengthMeters);
    player.lastProgressAt = now;

    // Word-count race finish detection
    let justFinished = false;
    if (room.passage.type === 'words' && player.verifiedChars >= passageText.length) {
      player.finished = true;
      player.finishTimeMs = now - room.startedAt;
      room.finishOrder.push(player.userId);
      justFinished = true;
    }

    this.recomputeRankings(room);

    if (justFinished) {
      if (this.io) {
        this.io.to(`race:${cleanCode}`).emit('race:player_finished', {
          roomCode: cleanCode,
          userId: player.userId,
          username: player.username,
          rank: player.rank,
          wpm: player.wpm,
          accuracy: player.accuracy,
          finishTimeMs: player.finishTimeMs,
        });
      }

      const activeHumans = Array.from(room.participants.values()).filter(
        (p) => !p.isBot && p.connectionStatus === 'connected'
      );
      const allHumansFinished = activeHumans.every((p) => p.finished);

      if (allHumansFinished) {
        await this.finalizeRace(room);
      } else if (!room.finishGraceTimer) {
        // Give remaining racers a fair grace window to cross the finish line
        room.finishGraceTimer = setTimeout(() => {
          const r = this.rooms.get(cleanCode);
          if (r && r.status === 'racing') {
            this.finalizeRace(r);
          }
        }, this.finishGraceMs);
      }
    }

    return {
      verifiedChars: player.verifiedChars,
      wpm: player.wpm,
      rawWpm: player.rawWpm,
      accuracy: player.accuracy,
      progress: player.progress,
      rank: player.rank,
      finished: player.finished,
    };
  }

  async finalizeRace(room) {
    if (!room || room.status !== 'racing' || room.finalizing) return null;
    room.finalizing = true;

    if (room.tickInterval) {
      clearInterval(room.tickInterval);
      room.tickInterval = null;
    }
    if (room.endTimer) {
      clearTimeout(room.endTimer);
      room.endTimer = null;
    }
    if (room.finishGraceTimer) {
      clearTimeout(room.finishGraceTimer);
      room.finishGraceTimer = null;
    }

    room.status = 'finished';
    room.endedAt = Date.now();
    const totalDurationMs = Math.max(500, room.endedAt - (room.startedAt || room.endedAt));
    const modeSpec = RACE_MODES[room.config.mode] || RACE_MODES.words_100;

    // Finalize metrics for unfinished racers using race duration
    for (const p of room.participants.values()) {
      if (!p.finished) {
        const sec = Math.max(0.5, totalDurationMs / 1000);
        p.wpm = Math.min(MAX_PLAUSIBLE_WPM, Math.round((p.verifiedChars / 5) / (sec / 60)));
        const attempts = p.verifiedChars + p.errorCount;
        p.accuracy =
          attempts > 0
            ? Math.max(0, Math.min(100, Math.round((p.verifiedChars / attempts) * 1000) / 10))
            : 100;
        p.score = Math.round(p.wpm * (0.5 + 0.5 * (p.accuracy / 100)) * 10) / 10;
        p.finishTimeMs = totalDurationMs;
        p.progress = this.computeProgressPercent(room, p.verifiedChars);
        p.distanceMeters = Math.round((p.progress / 100) * modeSpec.trackLengthMeters);
      }
    }

    const ranked = this.recomputeRankings(room);
    const humanCount = ranked.filter((r) => !r.isBot).length;
    const hasOpponents = ranked.length >= 2;
    const isMultiplayer = humanCount >= 2;

    const resultsPayload = [];
    for (const p of ranked) {
      const rankBonusXp = p.rank === 1 ? 120 : p.rank === 2 ? 75 : p.rank === 3 ? 45 : 25;
      const baseXp = Math.max(15, Math.round(p.wpm * 0.9 + (p.accuracy / 100) * 35));
      const xpEarned = baseXp + (hasOpponents ? rankBonusXp : 10);
      const coinsEarned =
        p.rank === 1 && hasOpponents ? 90 : p.rank === 2 && hasOpponents ? 55 : p.rank === 3 && hasOpponents ? 35 : 20;

      const item = {
        userId: p.userId,
        user: !p.isBot && mongoose.Types.ObjectId.isValid(p.userId) ? p.userId : null,
        username: p.username,
        name: p.name,
        avatarUrl: p.avatarUrl,
        isBot: p.isBot,
        rank: p.rank,
        wpm: p.wpm,
        rawWpm: p.rawWpm,
        accuracy: p.accuracy,
        verifiedChars: p.verifiedChars,
        errorCount: p.errorCount,
        completionTimeMs: p.finishTimeMs || totalDurationMs,
        score: p.score,
        xpEarned,
        coinsEarned,
        distanceMeters: p.distanceMeters,
        carConfig: p.carConfig,
        newlyUnlockedAchievements: [],
        isNewPersonalBest: false,
      };

      if (!p.isBot && this.isDbConnected() && mongoose.Types.ObjectId.isValid(p.userId)) {
        try {
          const updateMeta = await this.persistPlayerRaceStats({
            userId: p.userId,
            mode: room.config.mode,
            difficulty: room.config.difficulty,
            wpm: p.wpm,
            accuracy: p.accuracy,
            completionTimeMs: item.completionTimeMs,
            distanceMeters: p.distanceMeters,
            rank: p.rank,
            isMultiplayer,
            hasOpponents,
            xpEarned,
            coinsEarned,
          });
          item.newlyUnlockedAchievements = updateMeta.newlyUnlockedAchievements;
          item.isNewPersonalBest = updateMeta.isNewPersonalBest;
          item.level = updateMeta.level;
          item.totalXp = updateMeta.totalXp;
          item.coins = updateMeta.coins;
        } catch (statsErr) {
          console.warn('persistPlayerRaceStats error:', statsErr.message);
        }
      }

      resultsPayload.push(item);
    }

    const winnerEntry = ranked[0];
    const winnerUserId =
      winnerEntry && !winnerEntry.isBot && mongoose.Types.ObjectId.isValid(winnerEntry.userId)
        ? winnerEntry.userId
        : null;

    if (this.isDbConnected()) {
      try {
        const sessionDoc = await RaceSession.create({
          roomCode: room.code,
          roomType: room.visibility,
          mode: room.config.mode,
          difficulty: room.config.difficulty,
          language: room.config.language,
          trackTheme: room.config.trackTheme,
          passageWordCount: room.passage.wordCount,
          passageCharCount: room.passage.charCount,
          durationMs: totalDurationMs,
          startedAt: new Date(room.startedAt),
          endedAt: new Date(room.endedAt),
          winner: winnerUserId,
          results: resultsPayload.map((r) => ({
            user: r.user,
            username: r.username,
            name: r.name,
            avatarUrl: r.avatarUrl,
            isBot: r.isBot,
            rank: r.rank,
            wpm: r.wpm,
            rawWpm: r.rawWpm,
            accuracy: r.accuracy,
            verifiedChars: r.verifiedChars,
            errorCount: r.errorCount,
            completionTimeMs: r.completionTimeMs,
            score: r.score,
            xpEarned: r.xpEarned,
            coinsEarned: r.coinsEarned,
            carConfig: {
              selectedCarId: r.carConfig?.selectedCarId,
              paintColor: r.carConfig?.paintColor,
              decalId: r.carConfig?.decalId,
            },
          })),
        });
        room.lastSessionId = sessionDoc._id;
      } catch (sessionErr) {
        console.warn('RaceSession create error:', sessionErr.message);
      }
    }

    room.lastResults = {
      roomCode: room.code,
      mode: room.config.mode,
      difficulty: room.config.difficulty,
      durationMs: totalDurationMs,
      winner: winnerEntry
        ? {
            userId: winnerEntry.userId,
            username: winnerEntry.username,
            name: winnerEntry.name,
            isBot: winnerEntry.isBot,
            wpm: winnerEntry.wpm,
            accuracy: winnerEntry.accuracy,
          }
        : null,
      podium: resultsPayload.slice(0, 3),
      results: resultsPayload,
    };

    await this.persistRoomToDb(room);

    if (this.io) {
      this.io.to(`race:${room.code}`).emit('race:finished', room.lastResults);
    }

    return room.lastResults;
  }

  async persistPlayerRaceStats({
    userId,
    mode,
    difficulty,
    wpm,
    accuracy,
    completionTimeMs,
    distanceMeters,
    rank,
    isMultiplayer,
    hasOpponents,
    xpEarned,
    coinsEarned,
  }) {
    let profile = await TypingProfile.findOne({ user: userId });
    if (!profile) {
      profile = new TypingProfile({
        user: userId,
        garage: {
          selectedCarId: 'street_phantom',
          paintColor: '#ef4444',
          neonUnderglow: '#38bdf8',
          decalId: 'none',
          wheelId: 'sport_5spoke',
          licensePlate: '',
          unlockedCars: getDefaultUnlockedCars(),
          unlockedCosmetics: getDefaultUnlockedCosmetics(),
        },
      });
    }

    const prevRaces = profile.totalRaces || 0;
    const newRaces = prevRaces + 1;
    const didWin = hasOpponents && rank === 1;
    const didPodium = hasOpponents && rank <= 3;

    profile.totalRaces = newRaces;
    if (didWin) {
      profile.totalWins = (profile.totalWins || 0) + 1;
      profile.currentWinStreak = (profile.currentWinStreak || 0) + 1;
      profile.bestWinStreak = Math.max(profile.bestWinStreak || 0, profile.currentWinStreak);
    } else if (hasOpponents) {
      profile.currentWinStreak = 0;
    }

    if (didPodium) {
      profile.totalPodiums = (profile.totalPodiums || 0) + 1;
    }

    profile.avgRaceWpm = Math.round(((profile.avgRaceWpm || 0) * prevRaces + wpm) / newRaces);
    profile.avgRaceAccuracy =
      Math.round((((profile.avgRaceAccuracy || 0) * prevRaces + accuracy) / newRaces) * 10) / 10;
    profile.highestRaceWpm = Math.max(profile.highestRaceWpm || 0, wpm);
    profile.bestWpm = Math.max(profile.bestWpm || 0, wpm);
    profile.bestAccuracy = Math.max(profile.bestAccuracy || 0, accuracy);
    profile.totalDistanceMeters = (profile.totalDistanceMeters || 0) + Math.max(0, distanceMeters || 0);

    if (completionTimeMs > 0 && mode !== 'sprint_15') {
      if (!profile.bestRaceTimeMs || completionTimeMs < profile.bestRaceTimeMs) {
        profile.bestRaceTimeMs = completionTimeMs;
      }
    }

    let isNewPersonalBest = false;
    if (!profile.racePersonalBests) {
      profile.racePersonalBests = new Map();
    }
    const existingModePb = profile.racePersonalBests.get(mode);
    if (!existingModePb || wpm > (existingModePb.wpm || 0)) {
      isNewPersonalBest = true;
      profile.racePersonalBests.set(mode, {
        wpm,
        accuracy,
        completionTimeMs,
        difficulty,
        date: new Date(),
      });
    }

    profile.xp = (profile.xp || 0) + xpEarned;
    profile.coins = (profile.coins || 0) + coinsEarned;
    const levelInfo = computeLevelFromXp(profile.xp);
    profile.level = levelInfo.level;

    // Achievement unlock evaluation
    const existingAchIds = new Set((profile.achievements || []).map((a) => a.id));
    const newlyUnlockedAchievements = [];
    const unlock = (id) => {
      if (existingAchIds.has(id)) return;
      const def = ACHIEVEMENT_DEFS.find((d) => d.id === id);
      if (!def) return;
      const entry = {
        id: def.id,
        title: def.title,
        description: def.description,
        icon: def.icon,
        unlockedAt: new Date(),
      };
      profile.achievements.push(entry);
      existingAchIds.add(id);
      newlyUnlockedAchievements.push(entry);
    };

    if (profile.totalRaces >= 1) unlock('first_race');
    if (wpm >= 80) unlock('speed_demon');
    if (wpm >= 100) unlock('cyber_master');
    if (accuracy >= 100 && wpm > 0) unlock('perfect_accuracy');
    if (profile.totalWins >= 10) unlock('wins_10');
    if (profile.totalRaces >= 100) unlock('races_100');
    if (profile.bestWinStreak >= 5) unlock('unbeatable_streak');

    await profile.save();

    return {
      newlyUnlockedAchievements,
      isNewPersonalBest,
      level: profile.level,
      totalXp: profile.xp,
      coins: profile.coins,
      isMultiplayer,
    };
  }

  async returnToLobby(code, actorId) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.status === 'closed') throw new Error('Room not found.');

    const uId = actorId.toString();
    const participant = room.participants.get(uId);
    if (!participant) throw new Error('You are not a member of this room.');

    if (room.hostId !== uId) {
      // Non-host can mark wantsRematch while waiting for host to reset room
      participant.wantsRematch = true;
      return room;
    }

    // Host resets room cleanly back to lobby for next race
    room.status = 'lobby';
    room.passage = null;
    room.startedAt = null;
    room.endedAt = null;
    room.countdownStartsAt = null;
    room.raceStartsAt = null;
    room.raceEndsAt = null;
    room.finishOrder = [];

    for (const p of room.participants.values()) {
      p.verifiedChars = 0;
      p.totalKeystrokes = 0;
      p.errorCount = 0;
      p.wpm = 0;
      p.rawWpm = 0;
      p.accuracy = 100;
      p.progress = 0;
      p.distanceMeters = 0;
      p.score = 0;
      p.finished = false;
      p.finishTimeMs = null;
      p.isReady = p.isBot || p.userId === room.hostId || Boolean(p.wantsRematch);
      p.wantsRematch = false;
    }

    room.updatedAt = new Date();
    await this.persistRoomToDb(room);
    return room;
  }

  async joinMatchmaking({ user, socketId, mode = 'words_100', difficulty = 'intermediate', carConfig = null }) {
    if (!user || !(user._id || user.id)) {
      throw new Error('Authentication required for online matchmaking.');
    }

    const userId = (user._id || user.id).toString();
    const resolvedCar = carConfig
      ? this.sanitizeCarConfig(carConfig, user.username)
      : await this.resolveUserCarConfig(user);

    const cleanMode = RACE_MODES[mode] ? mode : 'words_100';
    const cleanDiff = DIFFICULTY_LEVELS[difficulty] ? difficulty : 'intermediate';

    // Prune disconnected/stale entries when Socket.IO is attached
    if (this.io) {
      this.matchmakingQueue = this.matchmakingQueue.filter(
        (q) => q.socketId && this.io.sockets.sockets.has(q.socketId)
      );
    }

    // Deduplicate existing queue entry for this user
    this.matchmakingQueue = this.matchmakingQueue.filter((q) => q.userId !== userId);

    const entry = {
      userId,
      user: {
        _id: userId,
        username: user.username,
        name: user.name || user.username,
        avatarUrl: user.avatarUrl || '',
      },
      socketId,
      mode: cleanMode,
      difficulty: cleanDiff,
      carConfig: resolvedCar,
      joinedAt: Date.now(),
    };

    this.matchmakingQueue.push(entry);

    // Pair players requesting the exact same race mode first (fallback after 15s wait only)
    const now = Date.now();
    const sameModeCandidates = this.matchmakingQueue.filter((q) => q.mode === cleanMode);
    let batch = [];

    if (sameModeCandidates.length >= 2) {
      batch = sameModeCandidates.slice(0, 6);
    } else {
      const staleWaiting = this.matchmakingQueue.filter(
        (q) => q.userId !== userId && now - q.joinedAt >= 15000
      );
      if (staleWaiting.length >= 1) {
        batch = [staleWaiting[0], entry];
      }
    }

    if (batch.length >= 2) {
      const batchIds = new Set(batch.map((b) => b.userId));
      this.matchmakingQueue = this.matchmakingQueue.filter((q) => !batchIds.has(q.userId));
      const hostEntry = batch[0];

      const room = await this.createRoom({
        hostUser: hostEntry.user,
        socketId: hostEntry.socketId,
        name: 'Quick Match Grand Prix',
        visibility: 'public',
        config: {
          mode: hostEntry.mode,
          difficulty: hostEntry.difficulty,
          maxPlayers: 6,
        },
        carConfig: hostEntry.carConfig,
      });

      const matchedEntries = [hostEntry];
      for (let i = 1; i < batch.length; i++) {
        const peer = batch[i];
        await this.joinRoom({
          code: room.code,
          user: peer.user,
          socketId: peer.socketId,
          carConfig: peer.carConfig,
        });
        const pObj = room.participants.get(peer.userId);
        if (pObj) pObj.isReady = true;
        matchedEntries.push(peer);
      }

      return {
        matched: true,
        room,
        matchedEntries,
        queueSize: this.matchmakingQueue.length,
      };
    }

    return {
      matched: false,
      queuePosition: this.matchmakingQueue.length,
      queueSize: this.matchmakingQueue.length,
    };
  }

  leaveMatchmaking(userId) {
    if (!userId) return false;
    const uId = userId.toString();
    const before = this.matchmakingQueue.length;
    this.matchmakingQueue = this.matchmakingQueue.filter((q) => q.userId !== uId);
    return this.matchmakingQueue.length !== before;
  }

  handleSocketDisconnect(userId, socketId) {
    if (!userId) return [];
    const uId = userId.toString();
    this.leaveMatchmaking(uId);

    const updates = [];
    const code = this.userRoomIndex.get(uId);
    if (!code) return updates;

    const room = this.rooms.get(code);
    if (!room) {
      this.userRoomIndex.delete(uId);
      return updates;
    }

    const participant = room.participants.get(uId);
    if (!participant) return updates;

    participant.socketIds.delete(socketId);
    if (participant.socketIds.size > 0) {
      // User still has another active tab/socket in this room
      return updates;
    }

    participant.connectionStatus = 'reconnecting';

    if (participant.disconnectGraceTimer) {
      clearTimeout(participant.disconnectGraceTimer);
    }

    const graceMs = room.status === 'racing' ? this.disconnectGraceMs : Math.min(10000, this.disconnectGraceMs);

    participant.disconnectGraceTimer = setTimeout(async () => {
      const currentRoom = this.rooms.get(code);
      if (!currentRoom) return;
      const p = currentRoom.participants.get(uId);
      if (!p || p.socketIds.size > 0) return;

      const leaveRes = await this.leaveRoom(code, uId, null);
      if (this.io && leaveRes?.room) {
        this.io.to(`race:${code}`).emit('race:room_state', {
          room: this.formatRoomState(leaveRes.room, {
            includePassage: leaveRes.room.status === 'racing' || leaveRes.room.status === 'countdown',
          }),
        });
      }
    }, graceMs);

    updates.push({
      code,
      state: this.formatRoomState(room, {
        includePassage: room.status === 'racing' || room.status === 'countdown',
      }),
    });
    return updates;
  }

  getActivePublicRooms() {
    const list = [];
    for (const room of this.rooms.values()) {
      if (room.visibility === 'public' && room.status === 'lobby' && room.participants.size < room.config.maxPlayers) {
        list.push(this.formatRoomState(room, { includePassage: false }));
      }
    }
    return list;
  }

  getRoomByUser(userId) {
    const code = this.userRoomIndex.get(userId?.toString());
    return code ? this.rooms.get(code) || null : null;
  }

  formatRacersTelemetry(room) {
    return Array.from(room.participants.values())
      .map((p) => ({
        userId: p.userId,
        username: p.username,
        name: p.name,
        avatarUrl: p.avatarUrl,
        isBot: p.isBot,
        role: p.role,
        isReady: p.isReady,
        connectionStatus: p.connectionStatus,
        laneIndex: p.laneIndex,
        carConfig: p.carConfig,
        verifiedChars: p.verifiedChars,
        totalKeystrokes: p.totalKeystrokes,
        errorCount: p.errorCount,
        wpm: p.wpm,
        rawWpm: p.rawWpm,
        accuracy: p.accuracy,
        progress: p.progress,
        distanceMeters: p.distanceMeters,
        score: p.score,
        rank: p.rank,
        finished: p.finished,
        finishTimeMs: p.finishTimeMs,
        wantsRematch: p.wantsRematch,
      }))
      .sort((a, b) => a.laneIndex - b.laneIndex);
  }

  formatRoomState(room, { includePassage = false } = {}) {
    if (!room) return null;
    const racers = this.formatRacersTelemetry(room);
    const hostParticipant = room.participants.get(room.hostId);

    return {
      code: room.code,
      name: room.name,
      visibility: room.visibility,
      hostId: room.hostId,
      hostUsername: hostParticipant?.username || '',
      status: room.status,
      config: room.config,
      playerCount: racers.length,
      humanCount: racers.filter((r) => !r.isBot).length,
      maxPlayers: room.config.maxPlayers,
      countdownStartsAt: room.countdownStartsAt,
      raceStartsAt: room.raceStartsAt,
      raceEndsAt: room.raceEndsAt,
      startedAt: room.startedAt,
      endedAt: room.endedAt,
      serverNow: Date.now(),
      participants: racers,
      passage: includePassage && room.passage ? room.passage : null,
      lastResults: room.status === 'finished' ? room.lastResults : null,
    };
  }
}

const raceRoomManager = new RaceRoomManager();

module.exports = {
  raceRoomManager,
  RaceRoomManager,
  BOT_PROFILES,
};
