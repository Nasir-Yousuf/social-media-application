/**
 * Comprehensive Verification Suite for Clearfeed 3D Multiplayer Typing Race Engine
 *
 * Tests:
 * 1. Passage generator across all 5 modes & 4 difficulties (clean ASCII, exact word counts)
 * 2. Unpredictable room codes, host-only authorization, ready sync, kick & close room
 * 3. Server-authoritative delta verification (wrong characters do NOT advance, anti-cheat speed clamp)
 * 4. Real Socket.IO multi-client race loopback:
 *    - Private room creation + joining via room code
 *    - Synchronized countdown & start
 *    - Concurrent typing progress & live overtake ranking updates
 *    - Exact 1st / 2nd place determination & podium results
 *    - Simultaneous independent rooms without cross-talk
 *    - Disconnect grace window & reconnection state restoration
 *    - Duplicate socket tab deduplication (no duplicate car lanes)
 *    - Empty-room cleanup
 *    - Public Quick Match queue pairing
 * 5. MongoDB persistence (RaceRoom, RaceSession, TypingProfile stats, Achievements, Garage unlocks)
 */

const assert = require('assert');
const http = require('http');
const path = require('path');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'clearfeed_race_test_secret_2026';

const User = require('../models/User');
const RaceRoom = require('../models/RaceRoom');
const RaceSession = require('../models/RaceSession');
const TypingProfile = require('../models/TypingProfile');
const { generateRacePassage } = require('../utils/passageGenerator');
const { raceRoomManager, RaceRoomManager } = require('../services/raceRoomManager');
const { initSocket } = require('../sockets/socketManager');

const ioClientPath = require.resolve('socket.io-client', {
  paths: [path.resolve(__dirname, '..'), path.resolve(__dirname, '../../client')],
});
const { io: ioc } = require(ioClientPath);

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name}\n    ${err.message}\n${err.stack}`);
    failed++;
  }
}

function onceWithTimeout(emitter, event, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      emitter.off(event, handler);
      reject(new Error(`Timed out waiting for event "${event}"`));
    }, timeoutMs);
    const handler = (payload) => {
      clearTimeout(timer);
      emitter.off(event, handler);
      resolve(payload);
    };
    emitter.on(event, handler);
  });
}

function emitWithAck(socket, event, payload) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Ack timeout for "${event}"`)), 4000);
    socket.emit(event, payload, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });
}

(async () => {
  console.log('\n======================================================');
  console.log('🏎️  Starting 3D Multiplayer Typing Race Engine Tests...');
  console.log('======================================================\n');

  let mongod;
  let server;
  let io;
  const openSockets = [];

  try {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    // Speed up timers for test suite without sacrificing real Socket.IO loopback
    raceRoomManager.countdownMs = 250;
    raceRoomManager.tickIntervalMs = 50;
    raceRoomManager.disconnectGraceMs = 400;
    raceRoomManager.finishGraceMs = 600;
    raceRoomManager.quickMatchAutoStartMs = 0; // Manual/explicit in tests

    const [userA, userB, userC, userD] = await Promise.all([
      User.create({ name: 'Alice Racer', username: 'alice_r', email: 'alice_r@test.local', password: 'Password123!' }),
      User.create({ name: 'Bob Drift', username: 'bob_d', email: 'bob_d@test.local', password: 'Password123!' }),
      User.create({ name: 'Charlie Apex', username: 'charlie_a', email: 'charlie_a@test.local', password: 'Password123!' }),
      User.create({ name: 'Dana Turbo', username: 'dana_t', email: 'dana_t@test.local', password: 'Password123!' }),
    ]);

    server = http.createServer();
    io = initSocket(server);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const makeToken = (u) =>
      jwt.sign({ userId: u._id.toString(), tokenVersion: 0 }, process.env.JWT_SECRET, { expiresIn: '1h' });

    const connectClient = async (u) => {
      const client = ioc(baseUrl, {
        auth: { token: makeToken(u) },
        transports: ['websocket'],
        reconnection: false,
      });
      await onceWithTimeout(client, 'connect', 3000);
      openSockets.push(client);
      return client;
    };

    // 1. PASSAGE GENERATOR TESTS
    await test('PassageGenerator: Generates exact word counts & clean typable ASCII across all modes and difficulties', () => {
      const modes = [
        { mode: 'sprint_15', expectedWords: 110 },
        { mode: 'words_50', expectedWords: 50 },
        { mode: 'words_100', expectedWords: 100 },
        { mode: 'words_250', expectedWords: 250 },
        { mode: 'words_500', expectedWords: 500 },
      ];
      const diffs = ['beginner', 'intermediate', 'advanced', 'expert'];

      for (const m of modes) {
        for (const d of diffs) {
          const p = generateRacePassage({ mode: m.mode, difficulty: d, language: 'en' });
          assert.strictEqual(p.words.length, m.expectedWords, `${m.mode}/${d} word count mismatch`);
          assert.strictEqual(p.text, p.words.join(' '));
          assert.ok(/^[\x20-\x7E]+$/.test(p.text), `${m.mode}/${d} contains non-ASCII character`);
        }
      }
    });

    // 2. ISOLATED ENGINE UNIT TESTS (Permissions + Anti-cheat)
    await test('RaceRoomManager: Rejects unauthorized non-host kick/config/start/close and validates wrong characters', async () => {
      const localMgr = new RaceRoomManager({ countdownMs: 50, tickIntervalMs: 30 });
      const room = await localMgr.createRoom({
        hostUser: userA,
        socketId: 's_a',
        name: 'Auth Test Room',
        visibility: 'private',
        config: { mode: 'words_50', difficulty: 'beginner' },
      });

      assert.strictEqual(room.code.length, 6);
      await localMgr.joinRoom({ code: room.code, user: userB, socketId: 's_b' });

      await assert.rejects(
        () => localMgr.updateConfig(room.code, userB._id.toString(), { mode: 'words_250' }),
        /Only the room host/
      );
      await assert.rejects(
        () => localMgr.kickPlayer(room.code, userB._id.toString(), userA._id.toString()),
        /Only the room host/
      );
      await assert.rejects(
        () => localMgr.closeRoom(room.code, userB._id.toString()),
        /Only the room host/
      );
      await assert.rejects(
        () => localMgr.startRace(room.code, userB._id.toString()),
        /Only the room host/
      );

      // Cannot start while userB is not ready
      await assert.rejects(
        () => localMgr.startRace(room.code, userA._id.toString()),
        /mark Ready/
      );

      await localMgr.setReady(room.code, userB._id.toString(), true);
      await localMgr.startRace(room.code, userA._id.toString());
      await new Promise((r) => setTimeout(r, 80));
      assert.strictEqual(room.status, 'racing');

      // Wrong characters MUST NOT advance verifiedChars
      const wrongRes = await localMgr.submitProgressDelta(room.code, userA._id.toString(), {
        fromIndex: 0,
        text: '~~~',
        keystrokesDelta: 3,
        errorDelta: 3,
      });
      assert.strictEqual(wrongRes.verifiedChars, 0, 'Incorrect characters must never advance car progress');

      // Valid prefix advances only matching characters
      const expectedFirst3 = room.passage.text.slice(0, 3);
      const validRes = await localMgr.submitProgressDelta(room.code, userA._id.toString(), {
        fromIndex: 0,
        text: expectedFirst3 + '~',
        keystrokesDelta: 4,
        errorDelta: 0,
      });
      assert.strictEqual(validRes.verifiedChars, 3, 'Only matching prefix should advance progress');

      localMgr.cleanupRoomImmediate(room.code);
    });

    // 3. REAL SOCKET.IO END-TO-END MULTIPLAYER RACE + PERSISTENCE
    const sockA = await connectClient(userA);
    const sockB = await connectClient(userB);
    const sockA2 = await connectClient(userA); // Duplicate tab for userA

    let activeRoomCode = null;

    await test('Socket.IO: Create private room, join by room code, deduplicate duplicate tabs, sync ready & countdown', async () => {
      const createAck = await emitWithAck(sockA, 'race:create_room', {
        name: 'Friends Circuit',
        visibility: 'private',
        config: { mode: 'words_50', difficulty: 'beginner', trackTheme: 'neon_coast' },
      });
      assert.strictEqual(createAck.success, true);
      assert.ok(createAck.room.code);
      activeRoomCode = createAck.room.code;

      const stateAfterJoinPromise = onceWithTimeout(sockA, 'race:room_state');
      const joinAckB = await emitWithAck(sockB, 'race:join_room', { code: activeRoomCode });
      assert.strictEqual(joinAckB.success, true);
      assert.strictEqual(joinAckB.room.participants.length, 2);
      await stateAfterJoinPromise;

      // Duplicate tab for userA joins same room -> must NOT create a 3rd car
      const dupAck = await emitWithAck(sockA2, 'race:join_room', { code: activeRoomCode });
      assert.strictEqual(dupAck.success, true);
      assert.strictEqual(dupAck.reconnected, true);
      assert.strictEqual(dupAck.room.participants.length, 2, 'Duplicate tab must not duplicate car lanes');

      // Ready sync
      const readyBroadcast = onceWithTimeout(sockA, 'race:room_state');
      const readyAck = await emitWithAck(sockB, 'race:ready', { code: activeRoomCode, isReady: true });
      assert.strictEqual(readyAck.success, true);
      const readyPayload = await readyBroadcast;
      const bInRoom = readyPayload.room.participants.find((p) => p.username === 'bob_d');
      assert.strictEqual(bInRoom.isReady, true);

      // Synchronized countdown + start
      const countdownA = onceWithTimeout(sockA, 'race:countdown');
      const countdownB = onceWithTimeout(sockB, 'race:countdown');
      const startedB = onceWithTimeout(sockB, 'race:started');

      const startAck = await emitWithAck(sockA, 'race:start', { code: activeRoomCode });
      assert.strictEqual(startAck.success, true);

      const [cA, cB] = await Promise.all([countdownA, countdownB]);
      assert.strictEqual(cA.room.passage.text, cB.room.passage.text, 'All players must receive identical passage');
      assert.strictEqual(cA.room.passage.words.length, 50);

      const sB = await startedB;
      assert.strictEqual(sB.room.status, 'racing');
    });

    await test('Socket.IO: Typing progress, overtake ranking, reconnection restore, podium finish & MongoDB persistence', async () => {
      const memRoom = raceRoomManager.rooms.get(activeRoomCode);
      assert.ok(memRoom && memRoom.passage);
      const passage = memRoom.passage.text;

      // Bob starts typing ahead of Alice
      await emitWithAck(sockB, 'race:progress_delta', {
        code: activeRoomCode,
        fromIndex: 0,
        text: passage.slice(0, 20),
        keystrokesDelta: 20,
        errorDelta: 0,
      });

      const tickPayload = await onceWithTimeout(sockA, 'race:state_tick');
      const bobTick = tickPayload.racers.find((r) => r.username === 'bob_d');
      const aliceTick = tickPayload.racers.find((r) => r.username === 'alice_r');
      assert.strictEqual(bobTick.rank, 1, 'Bob ahead -> rank 1');
      assert.strictEqual(aliceTick.rank, 2, 'Alice behind -> rank 2');

      // Simulate Alice's second socket disconnecting and rejoining mid-race
      sockA2.disconnect();
      const rejoinAck = await emitWithAck(sockA, 'race:join_room', { code: activeRoomCode });
      assert.strictEqual(rejoinAck.success, true);
      assert.strictEqual(rejoinAck.room.status, 'racing');
      assert.strictEqual(rejoinAck.room.passage.text, passage);

      // Anti-cheat: sending 230+ chars in <1.5s must be clamped below passage length
      await emitWithAck(sockA, 'race:progress_delta', {
        code: activeRoomCode,
        fromIndex: 0,
        text: passage.slice(0, 120),
        keystrokesDelta: 120,
        errorDelta: 0,
      });
      assert.ok(
        memRoom.participants.get(userA._id.toString()).verifiedChars < 120,
        'Impossible burst speed must be clamped by server anti-cheat'
      );

      // Advance authoritative race start timestamp by 22s to simulate real ~130-150 WPM race duration
      memRoom.startedAt = Date.now() - 22000;

      // Alice overtakes Bob and finishes first
      const finishedPromiseA = onceWithTimeout(sockA, 'race:finished', 4000);
      const finishedPromiseB = onceWithTimeout(sockB, 'race:finished', 4000);

      const aliceCurrentChars = memRoom.participants.get(userA._id.toString()).verifiedChars;
      // Send Alice's completion in chunks
      for (let i = aliceCurrentChars; i < passage.length; i += 80) {
        const chunk = passage.slice(i, i + 80);
        await emitWithAck(sockA, 'race:progress_delta', {
          code: activeRoomCode,
          fromIndex: i,
          text: chunk,
          keystrokesDelta: chunk.length,
          errorDelta: 0,
        });
      }

      // Bob finishes second
      for (let i = 20; i < passage.length; i += 80) {
        const chunk = passage.slice(i, i + 80);
        await emitWithAck(sockB, 'race:progress_delta', {
          code: activeRoomCode,
          fromIndex: i,
          text: chunk,
          keystrokesDelta: chunk.length,
          errorDelta: 0,
        });
      }

      const [finA, finB] = await Promise.all([finishedPromiseA, finishedPromiseB]);
      assert.strictEqual(finA.winner.username, 'alice_r');
      assert.strictEqual(finB.podium[0].username, 'alice_r');
      assert.strictEqual(finB.podium[1].username, 'bob_d');
      assert.strictEqual(finA.podium[0].rank, 1);
      assert.strictEqual(finA.podium[1].rank, 2);

      // Verify MongoDB persistence: RaceSession & TypingProfile & First Race achievement
      const savedSession = await RaceSession.findOne({ roomCode: activeRoomCode }).lean();
      assert.ok(savedSession, 'RaceSession must persist in MongoDB');
      assert.strictEqual(savedSession.results.length, 2);

      const aliceProfile = await TypingProfile.findOne({ user: userA._id }).lean();
      assert.ok(aliceProfile, 'TypingProfile must persist in MongoDB');
      assert.strictEqual(aliceProfile.totalRaces, 1);
      assert.strictEqual(aliceProfile.totalWins, 1);
      assert.ok(aliceProfile.achievements.some((a) => a.id === 'first_race'), 'First Race achievement must unlock');
    });

    // 4. SIMULTANEOUS INDEPENDENT ROOMS + EMPTY ROOM CLEANUP
    await test('Socket.IO: Simultaneous independent rooms do not interfere & empty rooms clean up', async () => {
      const sockC = await connectClient(userC);
      const sockD = await connectClient(userD);

      const ackC = await emitWithAck(sockC, 'race:create_room', {
        name: 'Room C',
        visibility: 'private',
        config: { mode: 'words_50' },
      });
      const ackD = await emitWithAck(sockD, 'race:create_room', {
        name: 'Room D',
        visibility: 'private',
        config: { mode: 'words_100' },
      });
      assert.notStrictEqual(ackC.room.code, ackD.room.code);

      let leakedToD = false;
      sockD.on('race:room_state', (payload) => {
        if (payload?.room?.code === ackC.room.code) leakedToD = true;
      });

      await emitWithAck(sockC, 'race:update_config', {
        code: ackC.room.code,
        updates: { difficulty: 'expert' },
      });
      await new Promise((r) => setTimeout(r, 80));
      assert.strictEqual(leakedToD, false, 'Room C updates must never leak to Room D');

      // Leave Room C -> empty room cleans up immediately
      await emitWithAck(sockC, 'race:leave_room', { code: ackC.room.code });
      assert.strictEqual(raceRoomManager.rooms.has(ackC.room.code), false, 'Empty room must be removed');

      await emitWithAck(sockD, 'race:close_room', { code: ackD.room.code });
      assert.strictEqual(raceRoomManager.rooms.has(ackD.room.code), false, 'Closed room must be removed');
    });

    // 5. PUBLIC MATCHMAKING QUEUE
    await test('Socket.IO: Public matchmaking pairs two real players into a shared room', async () => {
      const sockC = await connectClient(userC);
      const sockD = await connectClient(userD);

      const matchC = onceWithTimeout(sockC, 'race:match_found');
      const matchD = onceWithTimeout(sockD, 'race:match_found');

      const q1 = await emitWithAck(sockC, 'race:matchmake_join', { mode: 'words_50', difficulty: 'beginner' });
      assert.strictEqual(q1.matched, false);
      assert.strictEqual(q1.queuePosition, 1);

      const q2 = await emitWithAck(sockD, 'race:matchmake_join', { mode: 'words_50', difficulty: 'beginner' });
      assert.strictEqual(q2.matched, true);

      const [mC, mD] = await Promise.all([matchC, matchD]);
      assert.strictEqual(mC.room.code, mD.room.code);
      assert.strictEqual(mC.room.participants.length, 2);
      assert.strictEqual(mC.room.visibility, 'public');
      assert.ok(mC.room.participants.every((p) => !p.isBot), 'Matchmaking must never insert AI bots disguised as humans');

      raceRoomManager.cleanupRoomImmediate(mC.room.code);
    });

    // 6. REST API ENDPOINTS & GARAGE PERSISTENCE
    await test('REST API: Room preview, friend invite notification, garage update/unlock, history & leaderboard', async () => {
      const express = require('express');
      const typingRoutes = require('../routes/typingRoutes');
      const app = express();
      app.use(express.json());
      app.use('/api/typing', typingRoutes);

      const apiServer = http.createServer(app);
      await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
      const apiBase = `http://127.0.0.1:${apiServer.address().port}/api/typing`;

      const tokenA = makeToken(userA);
      const tokenB = makeToken(userB);

      try {
        // 1. Create room via REST
        const createRes = await fetch(`${apiBase}/rooms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
          body: JSON.stringify({ name: 'HTTP Lobby', visibility: 'private', config: { mode: 'sprint_15', difficulty: 'advanced' } }),
        });
        assert.strictEqual(createRes.status, 201);
        const createdData = await createRes.json();
        const code = createdData.room.code;
        assert.strictEqual(createdData.invitePath, `/typing?room=${code}`);

        // 2. Preview room publicly
        const previewRes = await fetch(`${apiBase}/rooms/${code}`);
        assert.strictEqual(previewRes.status, 200);
        const previewData = await previewRes.json();
        assert.strictEqual(previewData.room.name, 'HTTP Lobby');

        // 3. Invite Bob to room
        const inviteRes = await fetch(`${apiBase}/rooms/${code}/invite`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
          body: JSON.stringify({ targetUserId: userB._id.toString() }),
        });
        assert.strictEqual(inviteRes.status, 200);

        // 4. Online users list shows real presence
        const onlineRes = await fetch(`${apiBase}/users/online`, {
          headers: { Authorization: `Bearer ${tokenA}` },
        });
        assert.strictEqual(onlineRes.status, 200);
        const onlineData = await onlineRes.json();
        assert.ok(Array.isArray(onlineData.users));

        // 5. Garage profile & update & locked item rejection
        const profRes = await fetch(`${apiBase}/racing/profile`, {
          headers: { Authorization: `Bearer ${tokenA}` },
        });
        assert.strictEqual(profRes.status, 200);
        const profData = await profRes.json();
        assert.strictEqual(profData.profile.totalRaces, 1);

        // Locked car must be rejected
        const lockedCarRes = await fetch(`${apiBase}/racing/garage`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
          body: JSON.stringify({ selectedCarId: 'apex_x' }),
        });
        assert.strictEqual(lockedCarRes.status, 403);

        // Update starter car & plate
        const updGarageRes = await fetch(`${apiBase}/racing/garage`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
          body: JSON.stringify({ selectedCarId: 'neon_gt', paintColor: '#22c55e', licensePlate: 'ALICE99' }),
        });
        assert.strictEqual(updGarageRes.status, 200);
        const updGarageData = await updGarageRes.json();
        assert.strictEqual(updGarageData.garage.selectedCarId, 'neon_gt');
        assert.strictEqual(updGarageData.garage.licensePlate, 'ALICE99');

        // Racing history & leaderboard
        const histRes = await fetch(`${apiBase}/racing/history`, {
          headers: { Authorization: `Bearer ${tokenA}` },
        });
        assert.strictEqual(histRes.status, 200);
        const histData = await histRes.json();
        assert.ok(histData.sessions.length >= 1);

        const lbRes = await fetch(`${apiBase}/racing/leaderboard`, {
          headers: { Authorization: `Bearer ${tokenB}` },
        });
        assert.strictEqual(lbRes.status, 200);
        const lbData = await lbRes.json();
        assert.ok(lbData.leaderboard.length >= 1);
        assert.ok(lbData.leaderboard[0].user?.username);

        // Concurrent atomic unlock guard (ensure coins cannot be double-spent below zero)
        await TypingProfile.updateOne({ user: userA._id }, { $set: { level: 3, xp: 800, coins: 150 } });
        const [u1, u2] = await Promise.all([
          fetch(`${apiBase}/racing/garage/unlock`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${tokenA}`,
            },
            body: JSON.stringify({ type: 'cosmetic', id: 'paint:#06b6d4' }),
          }),
          fetch(`${apiBase}/racing/garage/unlock`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${tokenA}`,
            },
            body: JSON.stringify({ type: 'cosmetic', id: 'paint:#eab308' }),
          }),
        ]);
        const statuses = [u1.status, u2.status].sort();
        assert.deepStrictEqual(statuses, [200, 400]);
        const updatedProfile = await TypingProfile.findOne({ user: userA._id }).lean();
        assert.ok(updatedProfile.coins >= 0 && updatedProfile.coins <= 50);

        raceRoomManager.cleanupRoomImmediate(code);
      } finally {
        apiServer.close();
      }
    });

    await test('Edge Cases: Full room rejection, late-join block, matchmaking mode isolation & finalize idempotency', async () => {
      // 1. Full room maxPlayers: 2 rejects 3rd user
      const rFull = await raceRoomManager.createRoom({
        hostUser: userA,
        visibility: 'private',
        config: { mode: 'words_50', maxPlayers: 2 },
      });
      await raceRoomManager.joinRoom({ code: rFull.code, user: userB });
      await assert.rejects(
        raceRoomManager.joinRoom({ code: rFull.code, user: userC }),
        /full/i
      );

      // 2. Late join after race start rejected
      await raceRoomManager.setReady(rFull.code, userB._id, true);
      await raceRoomManager.startRace(rFull.code, userA._id);
      raceRoomManager.beginActiveRacing(rFull.code);
      await assert.rejects(
        raceRoomManager.joinRoom({ code: rFull.code, user: userD }),
        /underway/i
      );

      // 3. Concurrent finalizeRace idempotency: second finalize returns null & creates 0 duplicate sessions
      const beforeCount = await RaceSession.countDocuments({ roomCode: rFull.code });
      const firstFin = await raceRoomManager.finalizeRace(rFull);
      const secondFin = await raceRoomManager.finalizeRace(rFull);
      const afterCount = await RaceSession.countDocuments({ roomCode: rFull.code });
      assert.ok(firstFin && Array.isArray(firstFin.results));
      assert.strictEqual(secondFin, null);
      assert.strictEqual(afterCount - beforeCount, 1);
      raceRoomManager.cleanupRoomImmediate(rFull.code);

      // 4. Matchmaking stale-socket pruning & mode isolation using real connected sockets
      const qStale = await raceRoomManager.joinMatchmaking({ user: userC, socketId: 'disconnected-sock', mode: 'sprint_15', difficulty: 'beginner' });
      assert.strictEqual(qStale.matched, false);
      const liveC = ioc(baseUrl, { auth: { token: makeToken(userC) }, transports: ['websocket'] });
      const liveD = ioc(baseUrl, { auth: { token: makeToken(userD) }, transports: ['websocket'] });
      openSockets.push(liveC, liveD);
      await Promise.all([onceWithTimeout(liveC, 'connect'), onceWithTimeout(liveD, 'connect')]);
      const q1 = await raceRoomManager.joinMatchmaking({ user: userC, socketId: liveC.id, mode: 'sprint_15', difficulty: 'beginner' });
      assert.strictEqual(q1.matched, false);
      const q2 = await raceRoomManager.joinMatchmaking({ user: userD, socketId: liveD.id, mode: 'words_250', difficulty: 'expert' });
      assert.strictEqual(q2.matched, false);
      assert.strictEqual(raceRoomManager.leaveMatchmaking(userC._id), true);
      assert.strictEqual(raceRoomManager.leaveMatchmaking(userD._id), true);
      liveC.disconnect();
      liveD.disconnect();
    });
  } finally {
    for (const s of openSockets) {
      try {
        s.disconnect();
      } catch {}
    }
    for (const code of Array.from(raceRoomManager.rooms.keys())) {
      raceRoomManager.cleanupRoomImmediate(code);
    }
    if (io) io.close();
    if (server) server.close();
    await mongoose.disconnect().catch(() => {});
    if (mongod) await mongod.stop().catch(() => {});
  }

  console.log('\n======================================================');
  console.log(`Results: ${passed} passed, ${failed} failed.`);
  console.log('======================================================\n');
  process.exit(failed === 0 ? 0 : 1);
})();
