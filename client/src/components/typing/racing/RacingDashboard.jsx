import React, { useEffect, useState } from 'react';
import {
  Award,
  Bot,
  Car,
  CheckCircle2,
  Coins,
  DoorOpen,
  Flame,
  Gauge,
  Globe,
  History,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import api from '../../../api/client';
import LazyRacing3DScene from './LazyRacing3DScene';
import RaceInviteModal from './RaceInviteModal';
import {
  ACHIEVEMENT_DEFS,
  DIFFICULTY_LEVELS,
  RACE_MODES,
  TRACK_CIRCUITS,
  getDefaultRacingProfile,
  getGraphicsPreference,
  getPlayerGarage,
  getRacingProfile,
  savePlayerGarage,
  saveRacingProfileLocally,
} from '../../../utils/racingStorage';

function formatBestTime(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const sec = ms / 1000;
  return sec < 60 ? `${sec.toFixed(2)}s` : `${Math.floor(sec / 60)}m ${(sec % 60).toFixed(0)}s`;
}

export default function RacingDashboard({
  currentUser = null,
  isAuthenticated = false,
  onStartSession,
  onOpenGarage,
  onOpenLeaderboard,
}) {
  const [profile, setProfile] = useState(() => ({
    ...getDefaultRacingProfile(),
    ...getRacingProfile(currentUser),
  }));
  const [garage, setGarage] = useState(() => getPlayerGarage(currentUser));
  const [publicRooms, setPublicRooms] = useState([]);
  const [history, setHistory] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  // Match setup controls
  const [selectedMode, setSelectedMode] = useState('words_100');
  const [selectedDifficulty, setSelectedDifficulty] = useState('intermediate');
  const [selectedTrack, setSelectedTrack] = useState('neon_coast');
  const [practiceBots, setPracticeBots] = useState(1);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [prefer2D] = useState(() => getGraphicsPreference());

  const fetchHubData = async () => {
    setLoadingRooms(true);
    try {
      const roomsRes = await api.get('/typing/rooms');
      setPublicRooms(Array.isArray(roomsRes.data?.rooms) ? roomsRes.data.rooms : []);
    } catch {
      setPublicRooms([]);
    } finally {
      setLoadingRooms(false);
    }

    if (isAuthenticated) {
      try {
        const [profRes, histRes] = await Promise.all([
          api.get('/typing/racing/profile'),
          api.get('/typing/racing/history'),
        ]);
        if (profRes.data?.profile) {
          setProfile(profRes.data.profile);
          saveRacingProfileLocally(profRes.data.profile, currentUser);
          if (profRes.data.profile.garage) {
            setGarage((prev) => {
              const merged = { ...prev, ...profRes.data.profile.garage };
              savePlayerGarage(merged, currentUser);
              return merged;
            });
          }
        }
        if (Array.isArray(histRes.data?.sessions)) {
          setHistory(histRes.data.sessions);
        }
      } catch {
        // Non-blocking fallback
      }
    }
  };

  useEffect(() => {
    setProfile({ ...getDefaultRacingProfile(), ...getRacingProfile(currentUser) });
    setGarage(getPlayerGarage(currentUser));
    fetchHubData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAuthenticated]);

  const handleJoinByCode = (e) => {
    e.preventDefault();
    const cleaned = joinCodeInput.trim().toUpperCase();
    if (!cleaned || cleaned.length < 4) {
      setJoinError('Enter a valid room code (e.g. A7K9P2)');
      return;
    }
    setJoinError('');
    onStartSession({ type: 'join_code', roomCode: cleaned });
  };

  const unlockedSet = new Set(
    (profile.achievements || []).map((a) => (typeof a === 'string' ? a : a?.id)).filter(Boolean)
  );
  const xpPercent = profile.nextLevelXp
    ? Math.min(100, Math.round(((profile.currentLevelXp || 0) / profile.nextLevelXp) * 100))
    : 0;

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 space-y-5">
      {/* Hero Banner: 3D Preview + Primary Action Modes */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900/95 to-indigo-950/60 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Hero Copy & Quick Modes */}
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-5 z-10">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-300">
                <Sparkles className="w-3.5 h-3.5" />
                Clearfeed 3D Multiplayer Circuit
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                Type Fast. Overtake Real Rivals.
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Race friends or public opponents in real time on a 3D multi-lane highway. Every verified keystroke accelerates your car smoothly — with server-authoritative anti-cheat timing.
              </p>
            </div>

            {/* Race Setup Config Pills */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Mode
                  </label>
                  <select
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                    aria-label="Select race mode"
                  >
                    {RACE_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                    aria-label="Select difficulty"
                  >
                    {DIFFICULTY_LEVELS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Circuit
                  </label>
                  <select
                    value={selectedTrack}
                    onChange={(e) => setSelectedTrack(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                    aria-label="Select circuit"
                  >
                    {TRACK_CIRCUITS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Primary CTA Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      type: 'quick_match',
                      mode: selectedMode,
                      difficulty: selectedDifficulty,
                      trackTheme: selectedTrack,
                    })
                  }
                  data-testid="hub-play-online-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 px-4 py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-sky-500/20 transition"
                >
                  <Globe className="w-4 h-4" />
                  Play Online
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      type: 'create_private',
                      mode: selectedMode,
                      difficulty: selectedDifficulty,
                      trackTheme: selectedTrack,
                    })
                  }
                  data-testid="hub-create-room-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-indigo-400/50 bg-indigo-500/20 hover:bg-indigo-500/30 px-4 py-3 text-xs sm:text-sm font-bold text-indigo-100 transition"
                >
                  <Plus className="w-4 h-4" />
                  Create Private Room
                </button>
              </div>

              {/* Secondary Actions Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      type: 'practice',
                      mode: selectedMode,
                      difficulty: selectedDifficulty,
                      trackTheme: selectedTrack,
                      aiBotCount: practiceBots,
                    })
                  }
                  data-testid="hub-practice-btn"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 transition"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  Practice ({practiceBots > 0 ? `${practiceBots} AI Pacer` : 'Solo'})
                </button>

                <select
                  value={practiceBots}
                  onChange={(e) => setPracticeBots(Number(e.target.value))}
                  aria-label="Practice AI pacers count"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-300"
                >
                  <option value={0}>Solo (0 AI)</option>
                  <option value={1}>vs 1 AI</option>
                  <option value={2}>vs 2 AI</option>
                  <option value={3}>vs 3 AI</option>
                </select>

                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-2 text-xs font-bold text-amber-200 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Invite Friends
                </button>
              </div>
            </div>
          </div>

          {/* Right Hero: Live 3D Showcase Diorama */}
          <div className="lg:col-span-6 p-3 sm:p-4 flex flex-col gap-2">
            <div className="relative h-[230px] sm:h-[310px] lg:h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-800">
              <LazyRacing3DScene
                sceneMode="showcase"
                carConfig={garage}
                force2D={prefer2D}
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                <div className="pointer-events-auto rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-1.5 backdrop-blur-md text-[11px] text-slate-300">
                  Your Build: <strong className="text-white">{garage.licensePlate || 'RACER'}</strong>
                </div>
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenGarage}
                    data-testid="hub-garage-btn"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-sky-500/40 px-3 py-1.5 text-xs font-bold text-sky-300 backdrop-blur-md transition"
                  >
                    <Car className="w-3.5 h-3.5" />
                    Car Garage
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    data-testid="hub-leaderboard-btn"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-amber-500/40 px-3 py-1.5 text-xs font-bold text-amber-300 backdrop-blur-md transition"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    Leaderboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Join Room by Code + Open Public Rooms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Join Room Form */}
        <form
          onSubmit={handleJoinByCode}
          className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <DoorOpen className="w-4 h-4 text-sky-400" />
              Join Room by Code
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Have a 6-character invitation code or link from a friend? Enter it below.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              maxLength={8}
              value={joinCodeInput}
              onChange={(e) => {
                setJoinCodeInput(e.target.value.toUpperCase());
                setJoinError('');
              }}
              placeholder="e.g. X9K4M2"
              data-testid="hub-join-code-input"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm font-bold tracking-widest text-white uppercase placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              data-testid="hub-join-code-submit"
              className="rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-black uppercase text-slate-950 transition"
            >
              Join
            </button>
          </div>
          {joinError && <p className="text-xs text-rose-400">{joinError}</p>}
        </form>

        {/* Live Public Lobbies */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-950/90 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              Open Public Lobbies
            </h3>
            <button
              type="button"
              onClick={fetchHubData}
              disabled={loadingRooms}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {publicRooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
              No public lobbies waiting right now — click <strong>Play Online</strong> to open the queue or <strong>Create Private Room</strong>!
            </div>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {publicRooms.map((r) => (
                <div
                  key={r.code}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-3.5 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white truncate">{r.name}</span>
                      <span className="font-mono text-[10px] rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
                        {r.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Host @{r.hostUsername} ·{' '}
                      {RACE_MODES.find((m) => m.id === r.config?.mode)?.shortLabel || '100 Words'} ·{' '}
                      {r.playerCount}/{r.maxPlayers} racers
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartSession({ type: 'join_code', roomCode: r.code })}
                    className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Player Stats & Progression */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-sky-400" />
              Player Racing Profile & Telemetry
            </h3>
            <p className="text-xs text-slate-400">
              {isAuthenticated
                ? `Verified account stats for @${currentUser?.username}`
                : 'Sign in to track persistent ranks, achievements, and garage unlocks across devices'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-bold text-white">
                Level {profile.level || 1} · {profile.xp || 0} XP
              </div>
              <div className="w-32 h-1.5 rounded-full bg-slate-800 mt-1 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 rounded-full"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300">
              <Coins className="w-3.5 h-3.5" />
              {profile.coins || 0}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { label: 'Total Races', value: profile.totalRaces || 0, icon: Shield, color: 'text-slate-200' },
            { label: 'Total Wins', value: profile.totalWins || 0, icon: Trophy, color: 'text-amber-300' },
            { label: 'Win Rate', value: `${profile.winPercentage || 0}%`, icon: CheckCircle2, color: 'text-emerald-300' },
            { label: 'Avg WPM', value: profile.avgRaceWpm || 0, icon: Zap, color: 'text-sky-300' },
            { label: 'Highest WPM', value: profile.highestRaceWpm || 0, icon: Flame, color: 'text-rose-300' },
            { label: 'Avg Accuracy', value: `${profile.avgRaceAccuracy || 0}%`, icon: Sparkles, color: 'text-indigo-300' },
            { label: 'Best Time', value: formatBestTime(profile.bestRaceTimeMs), icon: History, color: 'text-cyan-300' },
            {
              label: 'Win Streak',
              value: `${profile.currentWinStreak || 0} (Max ${profile.bestWinStreak || 0})`,
              icon: Bot,
              color: 'text-amber-200',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 space-y-1"
            >
              <div className="text-[10px] uppercase font-semibold text-slate-400">{stat.label}</div>
              <div className={`font-mono text-sm sm:text-base font-black ${stat.color}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Distance & Achievements */}
        <div className="pt-2 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              Achievements ({unlockedSet.size}/{ACHIEVEMENT_DEFS.length})
            </span>
            <span className="text-slate-400 font-mono">
              Distance raced:{' '}
              <strong className="text-white">
                {profile.totalDistanceMeters >= 1000
                  ? `${(profile.totalDistanceMeters / 1000).toFixed(2)} km`
                  : `${profile.totalDistanceMeters || 0} m`}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ACHIEVEMENT_DEFS.map((ach) => {
              const unlocked = unlockedSet.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-2xl border p-3 flex items-start gap-2.5 transition ${
                    unlocked
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : 'border-slate-800 bg-slate-900/45 opacity-70'
                  }`}
                >
                  <div className="text-xl leading-none">{ach.icon}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white truncate">{ach.title}</span>
                      {!unlocked && <Lock className="w-3 h-3 text-slate-500 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {ach.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Verified Race History */}
        {history.length > 0 && (
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Recent Verified Races
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {history.slice(0, 6).map((sess) => {
                const mine = (sess.results || []).find(
                  (r) =>
                    r.username === currentUser?.username ||
                    (r.user && String(r.user) === String(currentUser?._id))
                );
                return (
                  <div
                    key={sess._id}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {RACE_MODES.find((m) => m.id === sess.mode)?.shortLabel || sess.mode}{' '}
                        <span className="text-slate-400 capitalize">· {sess.difficulty}</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Room {sess.roomCode} · Rank #{mine?.rank || '—'}
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-bold text-emerald-400">{mine?.wpm || 0} WPM</div>
                      <div className="text-[10px] text-sky-300">{mine?.accuracy || 100}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Invite Friends Modal */}
      <RaceInviteModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        currentUser={currentUser}
        defaultMode={selectedMode}
        defaultDifficulty={selectedDifficulty}
        onRoomReady={(createdRoom) => {
          setInviteOpen(false);
          if (createdRoom?.code) {
            onStartSession({ type: 'room', roomCode: createdRoom.code });
          }
        }}
      />
    </div>
  );
}
