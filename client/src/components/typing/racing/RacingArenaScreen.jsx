import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  Loader2,
  Search,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import api from '../../../api/client';
import socketService from '../../../services/socket';
import racingAudio from '../../../utils/racingAudio';
import {
  RACE_MODES,
  getGraphicsPreference,
  getPlayerGarage,
  setGraphicsPreference,
} from '../../../utils/racingStorage';
import { generatePracticePassage } from '../../../data/typing/passages';
import LazyRacing3DScene from './LazyRacing3DScene';
import RaceLobbyScreen, { UnauthenticatedRoomGate } from './RaceLobbyScreen';
import RaceResultsPodium from './RaceResultsPodium';
import RacingHUD from './RacingHUD';
import RaceInviteModal from './RaceInviteModal';

export default function RacingArenaScreen({
  sessionRequest,
  currentUser = null,
  token = null,
  isAuthenticated = false,
  onLoginGuest = null,
  onBackToHub = null,
  onShareResult = null,
  onRoomCodeChange = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const localUserId = currentUser?._id || currentUser?.id || 'local-visitor';

  const [socketConnected, setSocketConnected] = useState(() => socketService.getIsConnected());
  const [prefer2D, setPrefer2D] = useState(() => getGraphicsPreference());
  const [rematchRequested, setRematchRequested] = useState(false);

  // Active multiplayer / server room state
  const [room, setRoom] = useState(null);
  const [passageText, setPassageText] = useState('');
  const [resultsData, setResultsData] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  // Unauthenticated invite room gate state
  const [previewRoom, setPreviewRoom] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  // Quick match searching state
  const [matchmaking, setMatchmaking] = useState({
    searching: false,
    queuePosition: 1,
    queueSize: 1,
    mode: 'words_100',
    difficulty: 'intermediate',
  });

  // Invite friends modal
  const [inviteOpen, setInviteOpen] = useState(false);

  // Countdown & timer synced with server clock
  const clockOffsetRef = useRef(0);
  const [countdownSeconds, setCountdownSeconds] = useState(3);
  const [remainingMs, setRemainingMs] = useState(null);
  const lastSpokenCountdownRef = useRef(null);

  // Typing engine state
  const [verifiedIndex, setVerifiedIndex] = useState(0);
  const [wrongChar, setWrongChar] = useState('');
  const [localStats, setLocalStats] = useState({ wpm: 0, accuracy: 100, progress: 0 });
  const [overtakeBanner, setOvertakeBanner] = useState('');
  const prevRankRef = useRef(null);

  // Buffered delta sync refs
  const verifiedIndexRef = useRef(0);
  const pendingFromRef = useRef(0);
  const pendingTextRef = useRef('');
  const pendingKeystrokesRef = useRef(0);
  const pendingErrorsRef = useRef(0);
  const localTotalKeysRef = useRef(0);
  const localErrorKeysRef = useRef(0);
  const flushTimerRef = useRef(null);

  // Local offline solo fallback state (only used when offline or unauthenticated practice)
  const [localPractice, setLocalPractice] = useState(null);
  const localBotTimerRef = useRef(null);

  const isLocalPracticeMode = Boolean(localPractice);
  const activePhase = isLocalPracticeMode
    ? localPractice.phase
    : room?.status || (matchmaking.searching ? 'searching' : 'idle');

  const clearTypingBuffers = useCallback(() => {
    setVerifiedIndex(0);
    verifiedIndexRef.current = 0;
    pendingFromRef.current = 0;
    pendingTextRef.current = '';
    pendingKeystrokesRef.current = 0;
    pendingErrorsRef.current = 0;
    localTotalKeysRef.current = 0;
    localErrorKeysRef.current = 0;
    setWrongChar('');
    setLocalStats({ wpm: 0, accuracy: 100, progress: 0 });
    prevRankRef.current = null;
    lastSpokenCountdownRef.current = null;
    setOvertakeBanner('');
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
  }, []);

  // Track socket connectivity cleanly
  useEffect(() => {
    const unsub = socketService.onConnectionChange((connected) => {
      setSocketConnected(connected);
    });
    return () => unsub();
  }, []);

  // Stop engine on unmount
  useEffect(() => {
    return () => {
      racingAudio.stopEngine();
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
      if (localBotTimerRef.current) clearInterval(localBotTimerRef.current);
    };
  }, []);

  // Sync URL room param when room changes
  useEffect(() => {
    if (onRoomCodeChange) {
      onRoomCodeChange(room?.code || null);
    }
  }, [room?.code, onRoomCodeChange]);

  // Listen to authoritative Socket.IO race events
  useEffect(() => {
    const handleRoomState = ({ room: nextRoom } = {}) => {
      if (!nextRoom) return;
      setRoom(nextRoom);
      if (nextRoom.passage?.text) {
        setPassageText(nextRoom.passage.text);
      }
      if (nextRoom.status === 'lobby') {
        setResultsData(null);
        setRematchRequested(false);
        clearTypingBuffers();
        racingAudio.stopEngine();
      }
      if (nextRoom.serverNow) {
        clockOffsetRef.current = nextRoom.serverNow - Date.now();
      }
    };

    const handleCountdown = (payload = {}) => {
      if (payload.serverNow) {
        clockOffsetRef.current = payload.serverNow - Date.now();
      }
      setResultsData(null);
      clearTypingBuffers();
      if (payload.room) {
        setRoom(payload.room);
        if (payload.room.passage?.text) {
          setPassageText(payload.room.passage.text);
        }
      }
    };

    const handleStarted = (payload = {}) => {
      if (payload.serverNow) {
        clockOffsetRef.current = payload.serverNow - Date.now();
      }
      if (payload.room) {
        setRoom(payload.room);
        if (payload.room.passage?.text) {
          setPassageText(payload.room.passage.text);
        }
      }
      racingAudio.playRaceStart();
      racingAudio.startEngine(35);
    };

    const handleTick = ({ roomCode, racers = [], remainingMs: rem } = {}) => {
      setRoom((prev) => {
        if (!prev || (roomCode && prev.code !== roomCode)) return prev;
        return { ...prev, participants: racers };
      });
      if (rem !== undefined) {
        setRemainingMs(rem);
      }
      const me = racers.find((r) => r.userId === localUserId);
      if (me) {
        setLocalStats({
          wpm: me.wpm || 0,
          accuracy: me.accuracy ?? 100,
          progress: me.progress || 0,
        });
        racingAudio.updateEnginePitch((me.wpm || 0) * 1.45, (me.wpm || 0) >= 85);

        if (prevRankRef.current !== null && me.rank < prevRankRef.current && racers.length > 1) {
          racingAudio.playOvertake();
          setOvertakeBanner(`OVERTAKE! #${me.rank}`);
          setTimeout(() => setOvertakeBanner(''), 2000);
        }
        prevRankRef.current = me.rank;
      }
    };

    const handleFinished = (payload) => {
      racingAudio.stopEngine();
      racingAudio.playFinishLine();
      setResultsData(payload);
      setRoom((prev) => (prev ? { ...prev, status: 'finished' } : prev));

      if (payload?.winner?.userId === localUserId) {
        racingAudio.playVictory();
      }
      const myRes = payload?.results?.find((r) => r.userId === localUserId);
      if (myRes?.newlyUnlockedAchievements?.length > 0) {
        setTimeout(() => racingAudio.playAchievement(), 450);
      }
    };

    const handleMatchStatus = (status = {}) => {
      setMatchmaking((prev) => ({
        ...prev,
        searching: Boolean(status.searching),
        queuePosition: status.queuePosition || 1,
        queueSize: status.queueSize || 1,
      }));
    };

    const handleMatchFound = ({ room: matchedRoom } = {}) => {
      setMatchmaking((prev) => ({ ...prev, searching: false }));
      if (matchedRoom) {
        setRoom(matchedRoom);
        if (matchedRoom.passage?.text) setPassageText(matchedRoom.passage.text);
      }
    };

    const handleKicked = ({ reason } = {}) => {
      racingAudio.stopEngine();
      setRoom(null);
      setStatusError(reason || 'You were removed from the room by the host.');
    };

    const handleClosed = ({ reason } = {}) => {
      racingAudio.stopEngine();
      setRoom(null);
      setStatusError(reason || 'The host closed this racing room.');
    };

    const handleError = ({ message } = {}) => {
      if (message) setStatusError(message);
    };

    const unsubs = [
      socketService.on('race:room_state', handleRoomState),
      socketService.on('race:countdown', handleCountdown),
      socketService.on('race:started', handleStarted),
      socketService.on('race:state_tick', handleTick),
      socketService.on('race:finished', handleFinished),
      socketService.on('race:matchmake_status', handleMatchStatus),
      socketService.on('race:match_found', handleMatchFound),
      socketService.on('race:kicked', handleKicked),
      socketService.on('race:room_closed', handleClosed),
      socketService.on('race:error', handleError),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [clearTypingBuffers, localUserId]);

  // Synchronized countdown + local race timer loop
  useEffect(() => {
    if (isLocalPracticeMode) return;
    if (!room || (room.status !== 'countdown' && room.status !== 'racing')) return;

    const interval = setInterval(() => {
      const serverNowEst = Date.now() + clockOffsetRef.current;
      if (room.status === 'countdown' && room.raceStartsAt) {
        const diff = Math.max(0, room.raceStartsAt - serverNowEst);
        const sec = Math.ceil(diff / 1000);
        setCountdownSeconds(sec);
        if (sec !== lastSpokenCountdownRef.current && sec >= 0 && sec <= 3) {
          lastSpokenCountdownRef.current = sec;
          if (sec > 0) racingAudio.playCountdown(sec);
        }
      } else if (room.status === 'racing' && room.raceEndsAt) {
        setRemainingMs(Math.max(0, room.raceEndsAt - serverNowEst));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isLocalPracticeMode, room]);

  // Helper: launch local offline/unauthenticated practice cleanly
  const startLocalPracticeFallback = useCallback(
    ({ mode = 'words_100', difficulty = 'intermediate', trackTheme = 'neon_coast', aiBotCount = 1 }) => {
      clearTypingBuffers();
      setRoom(null);
      setResultsData(null);
      setStatusError('');

      const generated = generatePracticePassage({ mode, difficulty, language: 'en' });
      const garage = getPlayerGarage(currentUser);
      const bots = Array.from({ length: Math.min(3, aiBotCount) }).map((_, i) => ({
        userId: `local_bot_${i + 1}`,
        username: `Pacer_${i + 1}`,
        name: `AI Pacer ${i + 1}`,
        isBot: true,
        botWpm: 48 + i * 20,
        laneIndex: i + 1,
        carConfig: {
          selectedCarId: i % 2 === 0 ? 'cyber_cruiser' : 'thunder_rs',
          paintColor: i % 2 === 0 ? '#3b82f6' : '#eab308',
          neonUnderglow: '#c084fc',
          decalId: 'racing_stripes',
          wheelId: 'sport_5spoke',
          licensePlate: `BOT0${i + 1}`,
        },
        progress: 0,
        wpm: 0,
        accuracy: 100,
        rank: i + 2,
      }));

      const humanRacer = {
        userId: localUserId,
        username: currentUser?.username || 'you',
        name: currentUser?.name || 'You',
        isBot: false,
        laneIndex: 0,
        carConfig: garage,
        progress: 0,
        wpm: 0,
        accuracy: 100,
        rank: 1,
      };

      setPassageText(generated.text);
      const startsAt = Date.now() + 2500;
      const modeSpec = RACE_MODES.find((m) => m.id === mode) || RACE_MODES[2];
      const endsAt = modeSpec.durationSec ? startsAt + modeSpec.durationSec * 1000 : null;

      setLocalPractice({
        phase: 'countdown',
        mode,
        difficulty,
        trackTheme,
        startsAt,
        endsAt,
        racers: [humanRacer, ...bots],
      });
    },
    [clearTypingBuffers, currentUser, localUserId]
  );

  // Execute requested sessionRequest whenever it changes
  useEffect(() => {
    if (!sessionRequest) return;
    let cancelled = false;

    const runRequest = async () => {
      setStatusError('');
      setPreviewError('');
      setResultsData(null);

      // Clean up any local practice
      if (localBotTimerRef.current) {
        clearInterval(localBotTimerRef.current);
        localBotTimerRef.current = null;
      }
      setLocalPractice(null);

      // 1. Offline / unauthenticated solo practice works immediately without login
      if (sessionRequest.type === 'practice' && (!isAuthenticated || !token)) {
        startLocalPracticeFallback({
          mode: sessionRequest.mode || 'words_100',
          difficulty: sessionRequest.difficulty || 'intermediate',
          trackTheme: sessionRequest.trackTheme || 'neon_coast',
          aiBotCount: sessionRequest.aiBotCount ?? 1,
        });
        return;
      }

      // 2. Unauthenticated visitor opening a room invite (?room=CODE)
      if ((sessionRequest.type === 'join_code' || sessionRequest.type === 'room') && (!isAuthenticated || !token)) {
        const cleanCode = String(sessionRequest.roomCode || '').trim().toUpperCase();
        if (!cleanCode) return;
        setPreviewLoading(true);
        try {
          const res = await api.get(`/typing/rooms/${cleanCode}`);
          if (!cancelled) {
            setPreviewRoom(res.data?.room || null);
          }
        } catch (err) {
          if (!cancelled) {
            setPreviewError(err.response?.data?.message || `Room "${cleanCode}" not found or expired.`);
          }
        } finally {
          if (!cancelled) setPreviewLoading(false);
        }
        return;
      }

      // Authenticated flows require live socket connection
      if (!isAuthenticated || !token) return;

      setActionBusy(true);
      try {
        await socketService.connect(token);
        const garage = getPlayerGarage(currentUser);

        if (sessionRequest.type === 'join_code' || sessionRequest.type === 'room') {
          const cleanCode = String(sessionRequest.roomCode || '').trim().toUpperCase();
          const res = await socketService.joinRaceRoom({ code: cleanCode, carConfig: garage });
          if (!cancelled && res?.room) {
            setRoom(res.room);
            if (res.room.serverNow) {
              clockOffsetRef.current = res.room.serverNow - Date.now();
            }
            if (res.room.passage?.text) setPassageText(res.room.passage.text);
            if (res.room.status === 'racing') {
              const me = res.room.participants?.find((p) => p.userId === localUserId);
              if (me) {
                const vChars = me.verifiedChars || 0;
                setVerifiedIndex(vChars);
                verifiedIndexRef.current = vChars;
                pendingFromRef.current = vChars;
                localTotalKeysRef.current = Math.max(vChars, me.totalKeystrokes || vChars);
                localErrorKeysRef.current = me.errorCount || 0;
                setLocalStats({
                  wpm: me.wpm || 0,
                  accuracy: me.accuracy ?? 100,
                  progress: me.progress || 0,
                });
              }
              if (res.room.raceEndsAt) {
                setRemainingMs(Math.max(0, res.room.raceEndsAt - (res.room.serverNow || Date.now())));
              }
            }
            if (res.room.status === 'finished' && res.room.lastResults) {
              setResultsData(res.room.lastResults);
            }
          }
        } else if (sessionRequest.type === 'create_private') {
          const res = await socketService.createRaceRoom({
            name: sessionRequest.name || `${currentUser?.username || 'Racer'}'s Room`,
            visibility: 'private',
            config: {
              mode: sessionRequest.mode || 'words_100',
              difficulty: sessionRequest.difficulty || 'intermediate',
              trackTheme: sessionRequest.trackTheme || 'neon_coast',
            },
            carConfig: garage,
          });
          if (!cancelled && res?.room) {
            setRoom(res.room);
          }
        } else if (sessionRequest.type === 'practice') {
          const res = await socketService.createRaceRoom({
            name: 'Practice Circuit',
            visibility: 'practice',
            config: {
              mode: sessionRequest.mode || 'words_100',
              difficulty: sessionRequest.difficulty || 'intermediate',
              trackTheme: sessionRequest.trackTheme || 'neon_coast',
              allowAiPractice: true,
            },
            carConfig: garage,
            aiBotCount: sessionRequest.aiBotCount ?? 1,
          });
          if (!cancelled && res?.room) {
            setRoom(res.room);
          }
        } else if (sessionRequest.type === 'quick_match') {
          setMatchmaking({
            searching: true,
            queuePosition: 1,
            queueSize: 1,
            mode: sessionRequest.mode || 'words_100',
            difficulty: sessionRequest.difficulty || 'intermediate',
          });
          const res = await socketService.joinRaceMatchmaking({
            mode: sessionRequest.mode || 'words_100',
            difficulty: sessionRequest.difficulty || 'intermediate',
            carConfig: garage,
          });
          if (!cancelled && res?.matched && res.room) {
            setMatchmaking((prev) => ({ ...prev, searching: false }));
            setRoom(res.room);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setMatchmaking((prev) => ({ ...prev, searching: false }));
          if (sessionRequest.type === 'practice') {
            startLocalPracticeFallback({
              mode: sessionRequest.mode || 'words_100',
              difficulty: sessionRequest.difficulty || 'intermediate',
              trackTheme: sessionRequest.trackTheme || 'neon_coast',
              aiBotCount: sessionRequest.aiBotCount ?? 1,
            });
          } else {
            setStatusError(err.message || 'Unable to connect to racing room.');
          }
        }
      } finally {
        if (!cancelled) setActionBusy(false);
      }
    };

    runRequest();
    return () => {
      cancelled = true;
    };
  }, [sessionRequest, isAuthenticated, token, currentUser, localUserId, startLocalPracticeFallback]);

  // Drive local fallback practice tick loop cleanly when offline/guest practice runs
  useEffect(() => {
    if (!localPractice) return;
    if (localBotTimerRef.current) clearInterval(localBotTimerRef.current);

    localBotTimerRef.current = setInterval(() => {
      setLocalPractice((prev) => {
        if (!prev || prev.phase === 'finished') return prev;
        const now = Date.now();
        if (prev.phase === 'countdown') {
          const rem = Math.max(0, prev.startsAt - now);
          const sec = Math.ceil(rem / 1000);
          setCountdownSeconds(sec);
          if (now >= prev.startsAt) {
            racingAudio.playRaceStart();
            racingAudio.startEngine(35);
            return { ...prev, phase: 'racing', actualStart: now };
          }
          return prev;
        }

        const elapsedMs = Math.max(250, now - (prev.actualStart || prev.startsAt));
        const minutes = elapsedMs / 60000;
        const charLen = Math.max(1, passageText.length);

        const nextRacers = prev.racers.map((r) => {
          if (!r.isBot) {
            const chars = verifiedIndexRef.current;
            const totalKeys = Math.max(chars, localTotalKeysRef.current);
            const errKeys = localErrorKeysRef.current;
            const wpm = Math.round((chars / 5) / minutes);
            const acc = totalKeys > 0 ? Math.max(0, Math.round(((totalKeys - errKeys) / totalKeys) * 100)) : 100;
            const progress = Math.min(100, (chars / charLen) * 100);
            return { ...r, wpm, accuracy: acc, progress };
          }
          const botChars = Math.min(charLen, Math.floor((r.botWpm * 5) * minutes));
          const progress = Math.min(100, (botChars / charLen) * 100);
          return { ...r, wpm: r.botWpm, accuracy: 97, progress };
        });

        const sorted = [...nextRacers].sort((a, b) => b.progress - a.progress);
        sorted.forEach((r, idx) => {
          const found = nextRacers.find((x) => x.userId === r.userId);
          if (found) found.rank = idx + 1;
        });

        const me = nextRacers.find((r) => !r.isBot);
        if (me) {
          setLocalStats({ wpm: me.wpm, accuracy: me.accuracy, progress: me.progress });
          racingAudio.updateEnginePitch(me.wpm * 1.4, me.wpm >= 85);
        }

        if (prev.endsAt) {
          setRemainingMs(Math.max(0, prev.endsAt - now));
        }

        const timeUp = prev.endsAt && now >= prev.endsAt;
        const meFinished = verifiedIndexRef.current >= charLen && prev.mode !== 'sprint_15';
        if (timeUp || meFinished) {
          racingAudio.stopEngine();
          racingAudio.playFinishLine();
          const finalRanked = [...nextRacers].sort((a, b) => b.progress - a.progress || b.wpm - a.wpm);
          const results = finalRanked.map((r, i) => ({
            ...r,
            rank: i + 1,
            completionTimeMs: elapsedMs,
            score: Math.round(r.wpm * (0.5 + 0.5 * (r.accuracy / 100))),
            xpEarned: 0,
            coinsEarned: 0,
          }));
          setResultsData({
            roomCode: 'LOCAL',
            mode: prev.mode,
            difficulty: prev.difficulty,
            durationMs: elapsedMs,
            winner: results[0],
            podium: results.slice(0, 3),
            results,
          });
          return { ...prev, phase: 'finished', racers: nextRacers };
        }

        return { ...prev, racers: nextRacers };
      });
    }, 100);

    return () => {
      if (localBotTimerRef.current) clearInterval(localBotTimerRef.current);
    };
  }, [localPractice, passageText.length]);

  // Flush buffered typing progress delta chunk to server
  const flushProgressDelta = useCallback(async () => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    if (!room?.code || room.status !== 'racing') return;
    if (!pendingTextRef.current && pendingKeystrokesRef.current === 0) return;

    const payload = {
      code: room.code,
      fromIndex: pendingFromRef.current,
      text: pendingTextRef.current,
      keystrokesDelta: pendingKeystrokesRef.current,
      errorDelta: pendingErrorsRef.current,
    };

    pendingFromRef.current = verifiedIndexRef.current;
    pendingTextRef.current = '';
    pendingKeystrokesRef.current = 0;
    pendingErrorsRef.current = 0;

    try {
      await socketService.sendRaceProgressDelta(payload);
    } catch {
      // Non-fatal; state ticks synchronize cleanly
    }
  }, [room?.code, room?.status]);

  const handleTypeCharacter = useCallback(
    (ch) => {
      if (activePhase !== 'racing') return;
      const curIdx = verifiedIndexRef.current;
      if (curIdx >= passageText.length) return;

      const expected = passageText[curIdx];
      pendingKeystrokesRef.current += 1;
      localTotalKeysRef.current += 1;

      if (ch === expected) {
        const nextIdx = curIdx + 1;
        verifiedIndexRef.current = nextIdx;
        setVerifiedIndex(nextIdx);
        setWrongChar('');
        pendingTextRef.current += ch;
        racingAudio.playKey(true);
        racingAudio.revThrottle();

        // Update immediate visual smoothness for local racer before server tick arrives
        if (!isLocalPracticeMode) {
          const pct = Math.min(100, (nextIdx / Math.max(1, passageText.length)) * 100);
          setRoom((prev) => {
            if (!prev) return prev;
            const elapsedMs = Math.max(400, Date.now() + clockOffsetRef.current - (prev.startedAt || Date.now()));
            const estWpm = Math.round((nextIdx / 5) / (elapsedMs / 60000));
            const acc =
              localTotalKeysRef.current > 0
                ? Math.max(0, Math.round(((localTotalKeysRef.current - localErrorKeysRef.current) / localTotalKeysRef.current) * 100))
                : 100;
            setLocalStats({ wpm: estWpm, accuracy: acc, progress: pct });
            return {
              ...prev,
              participants: (prev.participants || []).map((p) =>
                p.userId === localUserId ? { ...p, progress: pct, wpm: estWpm, accuracy: acc } : p
              ),
            };
          });
        }

        if (ch === ' ' || nextIdx >= passageText.length) {
          flushProgressDelta();
        } else if (!flushTimerRef.current) {
          flushTimerRef.current = setTimeout(flushProgressDelta, 100);
        }
      } else {
        // Incorrect keystroke does NOT advance car progress
        pendingErrorsRef.current += 1;
        localErrorKeysRef.current += 1;
        setWrongChar(ch);
        racingAudio.playKey(false);
        if (!flushTimerRef.current) {
          flushTimerRef.current = setTimeout(flushProgressDelta, 150);
        }
      }
    },
    [activePhase, flushProgressDelta, isLocalPracticeMode, localUserId, passageText]
  );

  const handleBackspace = useCallback(() => {
    setWrongChar('');
  }, []);

  // Room action handlers
  const handleToggleReady = async (ready) => {
    if (!room?.code) return;
    setActionBusy(true);
    try {
      await socketService.setRaceReady(room.code, ready);
    } catch (err) {
      setStatusError(err.message || 'Could not update ready state');
    } finally {
      setActionBusy(false);
    }
  };

  const handleUpdateConfig = async (updates) => {
    if (!room?.code) return;
    setActionBusy(true);
    try {
      await socketService.updateRaceConfig(room.code, updates);
    } catch (err) {
      setStatusError(err.message || 'Could not update settings');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddBot = async (targetWpm) => {
    if (!room?.code) return;
    setActionBusy(true);
    try {
      await socketService.addRaceBot(room.code, targetWpm);
    } catch (err) {
      setStatusError(err.message || 'Could not add AI pacer');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRemoveBot = async (botId) => {
    if (!room?.code) return;
    try {
      await socketService.removeRaceBot(room.code, botId);
    } catch (err) {
      setStatusError(err.message);
    }
  };

  const handleKickPlayer = async (targetUserId) => {
    if (!room?.code) return;
    try {
      await socketService.kickRacePlayer(room.code, targetUserId);
    } catch (err) {
      setStatusError(err.message);
    }
  };

  const handleStartRace = async () => {
    if (!room?.code) return;
    racingAudio.unlockFromGesture();
    setActionBusy(true);
    setStatusError('');
    try {
      await socketService.startRaceRoom(room.code);
    } catch (err) {
      setStatusError(err.message || 'Could not start race');
    } finally {
      setActionBusy(false);
    }
  };

  const handleLeaveAndExit = async () => {
    racingAudio.stopEngine();
    if (localBotTimerRef.current) clearInterval(localBotTimerRef.current);
    setLocalPractice(null);
    if (matchmaking.searching) {
      socketService.leaveRaceMatchmaking();
      setMatchmaking((prev) => ({ ...prev, searching: false }));
    }
    if (room?.code) {
      await socketService.leaveRaceRoom(room.code);
      setRoom(null);
    }
    if (onBackToHub) onBackToHub();
  };

  const handleCloseRoom = async () => {
    if (!room?.code) return;
    racingAudio.stopEngine();
    await socketService.closeRaceRoom(room.code);
    setRoom(null);
    if (onBackToHub) onBackToHub();
  };

  const handlePlayAgain = async () => {
    if (isLocalPracticeMode) {
      startLocalPracticeFallback({
        mode: localPractice.mode,
        difficulty: localPractice.difficulty,
        trackTheme: localPractice.trackTheme,
        aiBotCount: localPractice.racers.filter((r) => r.isBot).length,
      });
      return;
    }
    if (room?.code) {
      setActionBusy(true);
      try {
        const res = await socketService.returnRaceToLobby(room.code);
        if (res?.room) {
          setRoom(res.room);
        }
        if (res?.room?.status === 'lobby') {
          setRematchRequested(false);
          setResultsData(null);
        } else {
          setRematchRequested(true);
        }
      } catch (err) {
        setStatusError(err.message);
      } finally {
        setActionBusy(false);
      }
    }
  };

  const toggle2DMode = () => {
    const next = !prefer2D;
    setPrefer2D(next);
    setGraphicsPreference(next);
  };

  // RENDER 1: Unauthenticated ?room=CODE landing card
  if ((sessionRequest?.type === 'join_code' || sessionRequest?.type === 'room') && !isAuthenticated && sessionRequest?.roomCode) {
    return (
      <UnauthenticatedRoomGate
        roomCode={String(sessionRequest.roomCode).toUpperCase()}
        previewRoom={previewRoom}
        previewError={previewError}
        loadingPreview={previewLoading}
        onGuestJoin={async () => {
          if (onLoginGuest) await onLoginGuest();
        }}
        onNavigateLogin={() => navigate('/login', { state: { from: location } })}
        onNavigateRegister={() => navigate('/register', { state: { from: location } })}
        onBackToHub={onBackToHub}
      />
    );
  }

  // RENDER 2: Unauthenticated create_private / quick_match gate
  if ((sessionRequest?.type === 'create_private' || sessionRequest?.type === 'quick_match') && !isAuthenticated) {
    return (
      <div className="w-full max-w-lg mx-auto my-8 rounded-3xl border border-slate-800 bg-slate-950/95 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-xs font-bold text-sky-300">
          <Sparkles className="w-3.5 h-3.5" />
          Multiplayer Account Required
        </div>
        <h2 className="text-xl font-black text-white">
          Sign in or hop in as a Guest Racer
        </h2>
        <p className="text-xs text-slate-400">
          Real-time Socket.IO rooms verify every racer session. Continue instantly with a Guest Racer pass or sign into your Clearfeed account.
        </p>
        <div className="space-y-2.5">
          {onLoginGuest && (
            <button
              type="button"
              onClick={onLoginGuest}
              className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 px-5 py-3 text-sm font-black text-slate-950 transition"
            >
              Continue as Guest Racer
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/login', { state: { from: location } })}
              className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white transition"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/register', { state: { from: location } })}
              className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white transition"
            >
              Create Account
            </button>
          </div>
          <button
            type="button"
            onClick={onBackToHub}
            className="text-xs text-slate-400 hover:text-white pt-1 transition"
          >
            Back to Hub
          </button>
        </div>
      </div>
    );
  }

  // RENDER 3: Searching Public Matchmaking Queue
  if (matchmaking.searching) {
    return (
      <div className="w-full max-w-lg mx-auto my-8 rounded-3xl border border-slate-800 bg-slate-950/95 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
          <Search className="w-7 h-7 text-sky-400 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">Searching Public Matchmaking...</h2>
          <p className="text-xs text-slate-400 mt-1">
            {RACE_MODES.find((m) => m.id === matchmaking.mode)?.shortLabel || '100 Words'} ·{' '}
            <span className="capitalize">{matchmaking.difficulty}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs text-slate-300 space-y-1">
          <div>
            Queue position: <strong className="text-sky-300">#{matchmaking.queuePosition}</strong> ({matchmaking.queueSize} waiting)
          </div>
          <div className="text-[11px] text-slate-500">
            Clearfeed never inserts fake bots into public matchmaking queues.
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => {
              socketService.leaveRaceMatchmaking();
              setMatchmaking((prev) => ({ ...prev, searching: false }));
              startLocalPracticeFallback({
                mode: matchmaking.mode,
                difficulty: matchmaking.difficulty,
                aiBotCount: 2,
              });
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 px-4 py-2.5 text-xs font-bold text-violet-200 transition"
          >
            <Bot className="w-4 h-4" />
            Practice vs AI Pacers Instead
          </button>
          <button
            type="button"
            onClick={handleLeaveAndExit}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 transition"
          >
            <X className="w-4 h-4" /> Cancel
          </button>
        </div>
      </div>
    );
  }

  // RENDER 4: Room closed / error state when not in room
  if (!room && !localPractice) {
    return (
      <div className="w-full max-w-lg mx-auto my-8 rounded-3xl border border-slate-800 bg-slate-950/95 p-6 text-center space-y-4">
        {actionBusy ? (
          <div className="py-6 flex flex-col items-center gap-2 text-xs text-slate-300">
            <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
            Connecting to race room...
          </div>
        ) : (
          <>
            <WifiOff className="w-8 h-8 mx-auto text-rose-400" />
            <h3 className="text-lg font-bold text-white">Room Session Ended</h3>
            <p className="text-xs text-slate-400">
              {statusError || 'Unable to connect to this racing room.'}
            </p>
            <button
              type="button"
              onClick={onBackToHub}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition"
            >
              Return to Racing Hub
            </button>
          </>
        )}
      </div>
    );
  }

  // RENDER 5: Lobby Phase
  if (activePhase === 'lobby' && room) {
    return (
      <>
        <RaceLobbyScreen
          room={room}
          currentUserId={localUserId}
          socketConnected={socketConnected}
          onToggleReady={handleToggleReady}
          onUpdateConfig={handleUpdateConfig}
          onAddBot={handleAddBot}
          onRemoveBot={handleRemoveBot}
          onKickPlayer={handleKickPlayer}
          onStartRace={handleStartRace}
          onLeaveRoom={handleLeaveAndExit}
          onCloseRoom={handleCloseRoom}
          onOpenInviteModal={() => setInviteOpen(true)}
          actionBusy={actionBusy}
          errorMessage={statusError}
        />

        <RaceInviteModal
          isOpen={inviteOpen}
          onClose={() => setInviteOpen(false)}
          roomCode={room.code}
          roomName={room.name}
          currentUser={currentUser}
          defaultMode={room.config?.mode}
          defaultDifficulty={room.config?.difficulty}
        />
      </>
    );
  }

  // RENDER 6: Results Podium Phase
  if (activePhase === 'finished' && resultsData) {
    return (
      <div className="space-y-4 pb-8">
        <div className="h-[220px] sm:h-[260px] w-full max-w-5xl mx-auto px-2 sm:px-4">
          <LazyRacing3DScene
            sceneMode="race"
            racers={isLocalPracticeMode ? localPractice.racers : room?.participants || []}
            localUserId={localUserId}
            racePhase="finished"
            trackTheme={isLocalPracticeMode ? localPractice.trackTheme : room?.config?.trackTheme}
            force2D={prefer2D}
            onToggle2D={(val) => {
              setPrefer2D(val);
              setGraphicsPreference(val);
            }}
          />
        </div>

        <RaceResultsPodium
          resultsData={resultsData}
          currentUserId={localUserId}
          isRoomMode={Boolean(room && room.visibility !== 'practice')}
          isHost={Boolean(room && room.hostId === localUserId)}
          rematchRequested={rematchRequested}
          onPlayAgain={handlePlayAgain}
          onReturnToLobby={room && room.hostId === localUserId ? handlePlayAgain : null}
          onBackToHub={handleLeaveAndExit}
          onShareResult={onShareResult}
        />
      </div>
    );
  }

  // RENDER 7: Active Countdown & Live 3D Race
  const activeRacers = isLocalPracticeMode ? localPractice.racers : room?.participants || [];
  const activeModeId = isLocalPracticeMode ? localPractice.mode : room?.config?.mode;
  const activeModeSpec = RACE_MODES.find((m) => m.id === activeModeId) || RACE_MODES[2];
  const activeTheme = isLocalPracticeMode
    ? localPractice.trackTheme
    : room?.config?.trackTheme || 'neon_coast';

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-2 sm:py-3 flex flex-col gap-3">
      {/* 3D Racing Viewport + Countdown Overlay */}
      <div className="relative h-[185px] sm:h-[320px] lg:h-[380px] w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
        <LazyRacing3DScene
          sceneMode="race"
          racers={activeRacers}
          localUserId={localUserId}
          racePhase={activePhase}
          countdownSeconds={countdownSeconds}
          trackTheme={activeTheme}
          modeLabel={activeModeSpec.shortLabel}
          force2D={prefer2D}
          onToggle2D={(val) => {
            setPrefer2D(val);
            setGraphicsPreference(val);
          }}
        />

        {activePhase === 'countdown' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-slate-950/35">
            <div className="text-center">
              <div className="text-xs font-bold uppercase tracking-[0.35em] text-sky-300 mb-1">
                Engines Armed
              </div>
              <div
                className="text-6xl sm:text-7xl font-black text-white drop-shadow-[0_4px_24px_rgba(56,189,248,0.65)]"
                data-testid="race-countdown-number"
              >
                {countdownSeconds > 0 ? countdownSeconds : 'GO!'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live HUD & Typing Passage */}
      <RacingHUD
        passageText={passageText}
        verifiedIndex={verifiedIndex}
        wrongChar={wrongChar}
        wpm={localStats.wpm}
        accuracy={localStats.accuracy}
        progress={localStats.progress}
        remainingMs={remainingMs}
        modeSpec={activeModeSpec}
        racers={activeRacers}
        localUserId={localUserId}
        racePhase={activePhase}
        countdownSeconds={countdownSeconds}
        overtakeBanner={overtakeBanner}
        prefer2D={prefer2D}
        onToggle2D={toggle2DMode}
        onLeaveRace={handleLeaveAndExit}
        onTypeCharacter={handleTypeCharacter}
        onBackspace={handleBackspace}
      />
    </div>
  );
}
