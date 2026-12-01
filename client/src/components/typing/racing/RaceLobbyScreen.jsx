import React, { useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  Flag,
  LogOut,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  UserX,
  Users,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  RACE_MODES,
  TRACK_CIRCUITS,
  getCarModel,
} from '../../../utils/racingStorage';

export function UnauthenticatedRoomGate({
  roomCode,
  previewRoom,
  previewError,
  loadingPreview,
  onGuestJoin,
  onNavigateLogin,
  onNavigateRegister,
  onBackToHub,
}) {
  const [guestLoading, setGuestLoading] = useState(false);

  const handleGuest = async () => {
    setGuestLoading(true);
    try {
      await onGuestJoin();
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto my-6 rounded-3xl border border-slate-800 bg-slate-950/95 p-6 sm:p-8 shadow-2xl">
      <div className="flex items-center justify-between gap-3 mb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-xs font-bold text-sky-300">
          <Flag className="w-3.5 h-3.5" />
          Private Room Invitation
        </span>
        <span className="font-mono text-sm font-black tracking-widest rounded-lg bg-slate-900 border border-slate-700 px-3 py-1 text-white">
          {roomCode}
        </span>
      </div>

      {loadingPreview ? (
        <div className="py-10 text-center text-sm text-slate-400">
          Checking room <span className="font-mono text-sky-300">{roomCode}</span>...
        </div>
      ) : previewError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/25 p-5 text-center space-y-4">
          <p className="text-sm font-semibold text-rose-200">{previewError}</p>
          <p className="text-xs text-slate-400">
            This room may have finished, been closed by the host, or expired.
          </p>
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition"
          >
            Back to Racing Hub
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h2 className="text-lg font-bold text-white">
              {previewRoom?.name || `Room ${roomCode}`}
            </h2>
            <div className="flex flex-wrap gap-2 text-xs text-slate-300">
              <span className="rounded-md bg-slate-800 px-2.5 py-1">
                Host: <strong className="text-white">@{previewRoom?.hostUsername || 'racer'}</strong>
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1">
                Mode:{' '}
                <strong className="text-sky-300">
                  {RACE_MODES.find((m) => m.id === previewRoom?.config?.mode)?.shortLabel || '100 Words'}
                </strong>
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 capitalize">
                Difficulty: <strong className="text-amber-300">{previewRoom?.config?.difficulty || 'intermediate'}</strong>
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1">
                Players: <strong>{previewRoom?.playerCount || 1}/{previewRoom?.maxPlayers || 6}</strong>
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={guestLoading}
              onClick={handleGuest}
              data-testid="guest-join-room-btn"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition"
            >
              <Sparkles className="w-4 h-4" />
              {guestLoading ? 'Joining Grid as Guest...' : 'Continue as Guest Racer & Join Room'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onNavigateLogin}
                className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition"
              >
                Sign In to Clearfeed
              </button>
              <button
                type="button"
                onClick={onNavigateRegister}
                className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition"
              >
                Create Account
              </button>
            </div>
            <button
              type="button"
              onClick={onBackToHub}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-200 pt-1 transition"
            >
              Return to Typing Arena Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RaceLobbyScreen({
  room,
  currentUserId,
  socketConnected = true,
  onToggleReady,
  onUpdateConfig,
  onAddBot,
  onRemoveBot,
  onKickPlayer,
  onStartRace,
  onLeaveRoom,
  onCloseRoom,
  onOpenInviteModal,
  actionBusy = false,
  errorMessage = '',
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const [botSpeed, setBotSpeed] = useState(65);

  if (!room) return null;

  const isHost = room.hostId === currentUserId;
  const participants = room.participants || [];
  const localParticipant = participants.find((p) => p.userId === currentUserId);
  const humanParticipants = participants.filter((p) => !p.isBot);
  const otherHumansNotReady = humanParticipants.some(
    (p) => p.userId !== room.hostId && !p.isReady
  );
  const canStart = isHost && !otherHumansNotReady && participants.length >= 1 && socketConnected;

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/typing?room=${room.code}`
      : `https://clearfeed-web.vercel.app/typing?room=${room.code}`;

  const copyText = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      // Fallback copy input
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setter(true);
      setTimeout(() => setter(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Race me in Clearfeed 3D Typing Arena (${room.code})`,
          text: `Join my typing race room ${room.code} on Clearfeed!`,
          url: inviteUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    copyText(inviteUrl, setCopiedLink);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Join my Clearfeed 3D Typing Race! Room Code: ${room.code} -> ${inviteUrl}`
  )}`;

  const currentMode = RACE_MODES.find((m) => m.id === room.config?.mode) || RACE_MODES[2];

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-3 sm:py-5 space-y-4">
      {/* Top Room Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-4 sm:p-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border ${
                  room.visibility === 'public'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : room.visibility === 'practice'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                }`}
              >
                {room.visibility === 'public'
                  ? 'Public Matchmaking Room'
                  : room.visibility === 'practice'
                    ? 'Solo / AI Practice Circuit'
                    : 'Private Room'}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                  socketConnected ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {socketConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {socketConnected ? 'Real-Time Synced' : 'Reconnecting...'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {room.name || `Race Room ${room.code}`}
              </h2>
              <button
                type="button"
                onClick={() => copyText(room.code, setCopiedCode)}
                title="Click to copy room code"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 px-3 py-1 font-mono text-sm font-black tracking-widest text-sky-300 transition"
                data-testid="lobby-room-code"
              >
                {room.code}
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-xs text-slate-400">
              {currentMode.label} · <span className="capitalize">{room.config?.difficulty}</span> ·{' '}
              {room.playerCount}/{room.maxPlayers} Racers on Grid
            </p>
          </div>

          {/* Invitation & Share Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(inviteUrl, setCopiedLink)}
              data-testid="copy-invite-link-btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition shadow-md shadow-sky-500/20"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedLink ? 'Invite Link Copied!' : 'Copy Invite Link'}
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition"
            >
              <Share2 className="w-3.5 h-3.5 text-sky-400" />
              Share
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-300 transition"
            >
              WhatsApp
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={() =>
                copyText(
                  `🏁 Join my Clearfeed 3D Typing Race!\nRoom Code: **${room.code}**\nLink: ${inviteUrl}`,
                  setCopiedDiscord
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-300 transition"
            >
              {copiedDiscord ? 'Copied for Discord!' : 'Discord / Messenger'}
            </button>

            <button
              type="button"
              onClick={onOpenInviteModal}
              data-testid="open-invite-friends-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-300 transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Invite Friends
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-200">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Main Split Grid: Roster & Track Config */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Starting Grid / Participants */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-950/90 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider">
              <Users className="w-4 h-4 text-sky-400" />
              Starting Grid ({participants.length}/{room.maxPlayers})
            </h3>
            <span className="text-[11px] text-slate-400">
              {otherHumansNotReady
                ? 'Waiting for racers to click Ready...'
                : 'Grid ready for launch'}
            </span>
          </div>

          <div className="space-y-2.5" data-testid="lobby-player-list">
            {participants.map((p, index) => {
              const isMe = p.userId === currentUserId;
              const isRoomHost = p.userId === room.hostId;
              const carMeta = getCarModel(p.carConfig?.selectedCarId);
              const connected = p.connectionStatus === 'connected';

              return (
                <div
                  key={p.userId}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition ${
                    isMe
                      ? 'border-sky-500/50 bg-sky-950/25'
                      : 'border-slate-800 bg-slate-900/65'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 text-center font-mono text-xs font-bold text-slate-400">
                      P{index + 1}
                    </div>

                    {p.avatarUrl ? (
                      <img
                        src={p.avatarUrl}
                        alt={p.username}
                        className="w-9 h-9 rounded-full object-cover border border-slate-700"
                      />
                    ) : (
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-white border border-white/20"
                        style={{ backgroundColor: p.carConfig?.paintColor || '#3b82f6' }}
                      >
                        {(p.username || 'R').slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm text-white truncate">
                          @{p.username}
                        </span>
                        {isMe && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                            YOU
                          </span>
                        )}
                        {isRoomHost && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            <Crown className="w-3 h-3" /> HOST
                          </span>
                        )}
                        {p.isBot && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
                            <Bot className="w-3 h-3" /> AI PACER
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full border border-white/30"
                          style={{ backgroundColor: p.carConfig?.paintColor || carMeta.color }}
                        />
                        <span>{carMeta.name}</span>
                        <span>·</span>
                        <span className={connected ? 'text-emerald-400' : 'text-amber-400'}>
                          {connected ? 'Connected' : 'Reconnecting'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    {isRoomHost || p.isReady ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                        Not Ready
                      </span>
                    )}

                    {isHost && !isMe && (
                      <button
                        type="button"
                        onClick={() => (p.isBot ? onRemoveBot(p.userId) : onKickPlayer(p.userId))}
                        title={p.isBot ? 'Remove AI Pacer' : 'Remove player from room'}
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/25 p-1.5 text-rose-300 transition"
                      >
                        <UserX className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Race Configuration & Controls */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                Race Settings
              </h3>
              {!isHost && (
                <span className="text-[11px] text-slate-400">Host controlled</span>
              )}
            </div>

            {/* Mode Picker */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Race Length / Mode
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {RACE_MODES.map((m) => {
                  const selected = room.config?.mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={!isHost || actionBusy}
                      onClick={() => onUpdateConfig({ mode: m.id })}
                      className={`rounded-xl px-2.5 py-2 text-xs font-semibold border transition text-left ${
                        selected
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 disabled:hover:text-slate-400'
                      } disabled:cursor-not-allowed`}
                    >
                      {m.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Picker */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Passage Difficulty
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {DIFFICULTY_LEVELS.map((d) => {
                  const selected = room.config?.difficulty === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={!isHost || actionBusy}
                      onClick={() => onUpdateConfig({ difficulty: d.id })}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold border transition text-left ${
                        selected
                          ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      } disabled:cursor-not-allowed`}
                    >
                      <div>{d.label}</div>
                      <div className="text-[10px] opacity-70 font-normal truncate">{d.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Track Theme Picker */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                3D Circuit Environment
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {TRACK_CIRCUITS.map((t) => {
                  const selected = room.config?.trackTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!isHost || actionBusy}
                      onClick={() => onUpdateConfig({ trackTheme: t.id })}
                      className={`rounded-xl px-2.5 py-2 text-[11px] font-semibold border transition text-center ${
                        selected
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      } disabled:cursor-not-allowed`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Host Optional Labeled AI Practice Pacer */}
            {isHost && participants.length < (room.maxPlayers || 6) && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-violet-400" />
                    Add AI Practice Pacer
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Always labeled [AI PACER] — never disguised as human
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={botSpeed}
                    onChange={(e) => setBotSpeed(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                    aria-label="AI target WPM"
                  >
                    <option value={45}>45 WPM</option>
                    <option value={65}>65 WPM</option>
                    <option value={85}>85 WPM</option>
                    <option value={105}>105 WPM</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onAddBot(botSpeed)}
                    disabled={actionBusy}
                    className="inline-flex items-center gap-1 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/40 px-2.5 py-1 text-xs font-bold text-violet-200 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Bot
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            {isHost ? (
              <button
                type="button"
                disabled={!canStart || actionBusy}
                onClick={onStartRace}
                data-testid="start-race-btn"
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 disabled:opacity-45 disabled:cursor-not-allowed px-5 py-3.5 text-sm font-black uppercase tracking-wider text-slate-950 shadow-xl shadow-emerald-500/20 transition"
              >
                <Play className="w-4 h-4 fill-current" />
                {otherHumansNotReady ? 'Waiting for Players to Ready Up' : 'Launch 3D Race'}
              </button>
            ) : (
              <button
                type="button"
                disabled={actionBusy || !socketConnected}
                onClick={() => onToggleReady(!localParticipant?.isReady)}
                data-testid="toggle-ready-btn"
                className={`w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-black uppercase tracking-wider transition shadow-lg ${
                  localParticipant?.isReady
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                }`}
              >
                {localParticipant?.isReady ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Ready! (Click to Unready)
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" /> Click When Ready
                  </>
                )}
              </button>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLeaveRoom}
                data-testid="leave-room-btn"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Leave Room
              </button>

              {isHost && (
                <button
                  type="button"
                  onClick={onCloseRoom}
                  data-testid="close-room-btn"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-300 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Close Room
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
