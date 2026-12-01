import React from 'react';
import { Bot, Flag, Gauge, Sparkles } from 'lucide-react';
import { getCarModel } from '../../../utils/racingStorage';

export default function Racing2DFallback({
  racers = [],
  localUserId = '',
  racePhase = 'lobby',
  countdownSeconds = 3,
  trackTheme = 'neon_coast',
  modeLabel = '',
  isFallbackNotice = false,
  onTry3D = null,
}) {
  const ordered = [...racers].sort((a, b) => (a.laneIndex ?? 0) - (b.laneIndex ?? 0));

  const themeBg =
    trackTheme === 'cyber_district'
      ? 'from-slate-950 via-fuchsia-950/30 to-slate-950'
      : trackTheme === 'mountain_pass'
        ? 'from-slate-950 via-amber-950/25 to-slate-950'
        : 'from-slate-950 via-sky-950/30 to-slate-950';

  return (
    <div
      className={`relative w-full h-full min-h-[220px] rounded-2xl border border-slate-800 bg-gradient-to-b ${themeBg} overflow-hidden flex flex-col justify-between p-3 sm:p-4 select-none`}
      data-testid="racing-2d-fallback"
    >
      {/* Header strip */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-300 z-10">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 border border-slate-700 px-2.5 py-0.5 font-semibold text-sky-300">
            <Gauge className="w-3.5 h-3.5" />
            2D Performance Circuit
          </span>
          {modeLabel && (
            <span className="hidden sm:inline text-slate-400 font-medium">{modeLabel}</span>
          )}
        </div>
        {isFallbackNotice && onTry3D && (
          <button
            type="button"
            onClick={onTry3D}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition"
          >
            <Sparkles className="w-3 h-3 text-sky-400" />
            Switch to 3D
          </button>
        )}
      </div>

      {/* Multi-lane highway */}
      <div className="relative my-2 flex-1 flex flex-col justify-center gap-2">
        {/* Checkered Start & Finish markers */}
        <div className="absolute inset-y-0 left-3 w-1 rounded-full bg-slate-500/40 pointer-events-none" />
        <div className="absolute inset-y-0 right-4 w-2 bg-gradient-to-b from-amber-300 via-white to-amber-300 opacity-60 rounded-full pointer-events-none flex items-center justify-center">
          <Flag className="w-3 h-3 text-slate-950" />
        </div>

        {ordered.length === 0 ? (
          <div className="text-center text-xs text-slate-400 py-8">
            Waiting for racers to line up on the grid...
          </div>
        ) : (
          ordered.map((racer, idx) => {
            const isLocal = racer.userId === localUserId;
            const progress = Math.max(0, Math.min(100, Number(racer.progress) || 0));
            const paint = racer.carConfig?.paintColor || '#38bdf8';
            const neon = racer.carConfig?.neonUnderglow || '#38bdf8';
            const carMeta = getCarModel(racer.carConfig?.selectedCarId);

            return (
              <div
                key={racer.userId || idx}
                className={`relative rounded-xl border px-3 py-2 transition-colors ${
                  isLocal
                    ? 'bg-sky-950/45 border-sky-500/60'
                    : 'bg-slate-900/75 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono font-bold text-slate-400">#{racer.rank || idx + 1}</span>
                    <span className={`font-semibold truncate ${isLocal ? 'text-sky-200' : 'text-slate-200'}`}>
                      {racer.username || racer.name || 'Racer'}
                    </span>
                    {isLocal && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-sky-300">
                        You
                      </span>
                    )}
                    {racer.isBot && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-300">
                        <Bot className="w-2.5 h-2.5" /> AI
                      </span>
                    )}
                    <span className="hidden md:inline text-slate-500 text-[10px]">
                      · {carMeta.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-emerald-400 font-bold">{Math.round(racer.wpm || 0)} WPM</span>
                    <span className="text-slate-400">{Math.round(progress)}%</span>
                  </div>
                </div>

                {/* Lane track bar + moving car token */}
                <div className="relative h-5 rounded-full bg-slate-950/90 border border-slate-800/90 overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-150 ease-out"
                    style={{
                      width: `${Math.max(4, progress)}%`,
                      background: `linear-gradient(90deg, ${neon}33, ${paint}88)`,
                    }}
                  />
                  {/* Moving sleek car silhouette indicator */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-150 ease-out flex items-center"
                    style={{ left: `${Math.max(4, Math.min(96, progress))}%` }}
                  >
                    <div
                      className="w-7 h-3.5 rounded-full border border-white/50 shadow-md flex items-center justify-end pr-0.5"
                      style={{
                        backgroundColor: paint,
                        boxShadow: `0 0 10px ${neon}`,
                      }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-100" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Countdown / phase badge */}
      {racePhase === 'countdown' && (
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center z-20 pointer-events-none">
          <div className="text-center">
            <div className="text-xs uppercase tracking-[0.3em] text-sky-300 font-bold mb-1">
              Get Ready
            </div>
            <div className="text-6xl font-black text-white drop-shadow-lg">
              {countdownSeconds > 0 ? countdownSeconds : 'GO!'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
