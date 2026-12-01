import React from 'react';
import {
  Award,
  Bot,
  Crown,
  Flame,
  Home,
  Medal,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ACHIEVEMENT_DEFS, RACE_MODES, getCarModel } from '../../../utils/racingStorage';

function formatTimeMs(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const totalSec = ms / 1000;
  if (totalSec < 60) return `${totalSec.toFixed(2)}s`;
  const mins = Math.floor(totalSec / 60);
  const rem = (totalSec % 60).toFixed(1).padStart(4, '0');
  return `${mins}:${rem}`;
}

export default function RaceResultsPodium({
  resultsData,
  currentUserId,
  isRoomMode = false,
  isHost = false,
  rematchRequested = false,
  onPlayAgain,
  onReturnToLobby,
  onBackToHub,
  onShareResult,
}) {
  if (!resultsData) return null;

  const { podium = [], results = [], winner, mode, difficulty, durationMs } = resultsData;
  const localResult = results.find((r) => r.userId === currentUserId);
  const modeMeta = RACE_MODES.find((m) => m.id === mode);

  const first = podium[0] || null;
  const second = podium[1] || null;
  const third = podium[2] || null;

  const podiumCards = [
    second ? { slot: 2, data: second, heightClass: 'sm:h-36', badge: '2ND', border: 'border-slate-400/50', glow: 'from-slate-500/20 to-slate-900', text: 'text-slate-200' } : null,
    first ? { slot: 1, data: first, heightClass: 'sm:h-44', badge: '1ST', border: 'border-amber-400/70', glow: 'from-amber-500/25 to-slate-900', text: 'text-amber-300' } : null,
    third ? { slot: 3, data: third, heightClass: 'sm:h-32', badge: '3RD', border: 'border-orange-500/50', glow: 'from-orange-500/20 to-slate-900', text: 'text-orange-300' } : null,
  ].filter(Boolean);

  const unlockedAchievementObjects = (localResult?.newlyUnlockedAchievements || []).map((item) => {
    const achId = typeof item === 'string' ? item : item?.id;
    const matched = ACHIEVEMENT_DEFS.find((a) => a.id === achId);
    if (matched) return matched;
    if (item && typeof item === 'object' && item.title) return item;
    const safeId = String(achId || 'achievement');
    return {
      id: safeId,
      title: safeId.replace(/_/g, ' '),
      icon: '🏅',
    };
  });

  return (
    <div
      className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-4 space-y-5 animate-fadeIn"
      data-testid="race-results-podium"
    >
      {/* Winner Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 p-5 sm:p-7 text-center shadow-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-300 mb-3">
          <Trophy className="w-4 h-4" />
          Checkered Flag · {modeMeta?.shortLabel || mode} · <span className="capitalize">{difficulty}</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
          {winner
            ? winner.userId === currentUserId
              ? 'Victory! You Won the Race!'
              : `@${winner.username} Takes 1st Place!`
            : 'Race Completed!'}
        </h2>

        {winner && (
          <p className="mt-1.5 text-sm text-slate-300">
            Winning pace: <strong className="text-emerald-400">{Math.round(winner.wpm)} WPM</strong> ·{' '}
            <strong>{winner.accuracy}% accuracy</strong> · Total duration{' '}
            <strong className="text-sky-300">{formatTimeMs(durationMs)}</strong>
          </p>
        )}

        {/* Personal Best & Rewards Banner */}
        {localResult && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {localResult.isNewPersonalBest && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-3.5 py-1 text-xs font-black uppercase text-slate-950 shadow-lg">
                <Flame className="w-3.5 h-3.5" /> New Personal Best!
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-300">
              <Sparkles className="w-3.5 h-3.5" /> +{localResult.xpEarned || 0} XP
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              +{localResult.coinsEarned || 0} Coins
            </span>
            {unlockedAchievementObjects.map((ach) => (
              <span
                key={ach.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200"
              >
                <Award className="w-3.5 h-3.5 text-emerald-300" />
                {ach.icon} Unlocked: {ach.title}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Podium Stage */}
      {podiumCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2">
          {podiumCards.map(({ slot, data, heightClass, border, glow, text }) => {
            const carMeta = getCarModel(data.carConfig?.selectedCarId);
            const isMe = data.userId === currentUserId;
            return (
              <div
                key={data.userId}
                className={`rounded-3xl border ${border} bg-gradient-to-b ${glow} p-4 flex flex-col justify-between ${heightClass} transition-transform duration-300 ${
                  slot === 1 ? 'sm:scale-[1.03] shadow-xl shadow-amber-500/10' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 font-mono text-sm font-black ${text}`}>
                    {slot === 1 ? <Crown className="w-4 h-4" /> : <Medal className="w-4 h-4" />}
                    {slot === 1 ? '1ST PLACE' : slot === 2 ? '2ND PLACE' : '3RD PLACE'}
                  </span>
                  {isMe && (
                    <span className="rounded-md bg-sky-500/25 px-2 py-0.5 text-[10px] font-bold text-sky-200">
                      YOU
                    </span>
                  )}
                </div>

                <div className="my-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-white truncate">@{data.username}</span>
                    {data.isBot && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-violet-500/25 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">
                        <Bot className="w-2.5 h-2.5" /> AI
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: data.carConfig?.paintColor || carMeta.color }}
                    />
                    {carMeta.name}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">WPM</div>
                    <div className="font-mono text-sm font-black text-emerald-400">{Math.round(data.wpm)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Acc</div>
                    <div className="font-mono text-sm font-bold text-sky-300">{data.accuracy}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Time</div>
                    <div className="font-mono text-xs font-semibold text-slate-200">
                      {formatTimeMs(data.completionTimeMs)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard Standings */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950/90 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Official Telemetry & Standings
          </h3>
          <span className="text-[11px] text-slate-500">Server-verified timing</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/70 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Rank</th>
                <th className="px-4 py-2.5">Driver</th>
                <th className="px-4 py-2.5">Vehicle</th>
                <th className="px-4 py-2.5 text-right">WPM</th>
                <th className="px-4 py-2.5 text-right">Accuracy</th>
                <th className="px-4 py-2.5 text-right">Time</th>
                <th className="px-4 py-2.5 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {results.map((r) => {
                const isMe = r.userId === currentUserId;
                const carMeta = getCarModel(r.carConfig?.selectedCarId);
                return (
                  <tr key={r.userId} className={isMe ? 'bg-sky-950/30' : ''}>
                    <td className="px-4 py-3 font-mono font-black text-slate-300">#{r.rank}</td>
                    <td className="px-4 py-3 font-semibold text-white">
                      <div className="flex items-center gap-1.5">
                        <span>@{r.username}</span>
                        {isMe && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300">
                            YOU
                          </span>
                        )}
                        {r.isBot && (
                          <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-300">
                            AI
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: r.carConfig?.paintColor || carMeta.color }}
                        />
                        {carMeta.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                      {Math.round(r.wpm)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sky-300">{r.accuracy}%</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-300">
                      {formatTimeMs(r.completionTimeMs)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-amber-300">
                      {r.score}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {onPlayAgain && (
          <button
            type="button"
            disabled={rematchRequested && !isHost}
            onClick={onPlayAgain}
            data-testid="podium-play-again-btn"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 disabled:opacity-70 px-6 py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-emerald-500/20 transition"
          >
            <RotateCcw className="w-4 h-4" />
            {isRoomMode && isHost
              ? 'Play Again (Reset Room)'
              : rematchRequested
                ? 'Rematch Requested — Waiting for Host'
                : 'Play Again'}
          </button>
        )}

        {isRoomMode && onReturnToLobby && (
          <button
            type="button"
            onClick={onReturnToLobby}
            data-testid="podium-return-lobby-btn"
            className="inline-flex items-center gap-2 rounded-2xl border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 px-5 py-3 text-xs sm:text-sm font-bold text-sky-200 transition"
          >
            <Users className="w-4 h-4" />
            Return to Lobby
          </button>
        )}

        {onShareResult && localResult && (
          <button
            type="button"
            onClick={() => onShareResult(localResult)}
            className="inline-flex items-center gap-2 rounded-2xl border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 px-5 py-3 text-xs sm:text-sm font-bold text-indigo-200 transition"
          >
            <Share2 className="w-4 h-4" />
            Share to Feed
          </button>
        )}

        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-300 transition"
        >
          <Home className="w-4 h-4" />
          Back to Hub
        </button>
      </div>
    </div>
  );
}
