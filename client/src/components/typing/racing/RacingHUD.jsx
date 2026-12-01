import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bot,
  ChevronUp,
  Clock,
  Eye,
  Flag,
  Gauge,
  LogOut,
  SlidersHorizontal,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import racingAudio from '../../../utils/racingAudio';

export default function RacingHUD({
  passageText = '',
  verifiedIndex = 0,
  wrongChar = '',
  wpm = 0,
  accuracy = 100,
  progress = 0,
  remainingMs = null,
  modeSpec = null,
  racers = [],
  localUserId = '',
  racePhase = 'racing', // 'countdown' | 'racing' | 'finished'
  countdownSeconds = 3,
  overtakeBanner = '',
  prefer2D = false,
  onToggle2D = null,
  onLeaveRace = null,
  onTypeCharacter = null,
  onBackspace = null,
}) {
  const inputRef = useRef(null);
  const activeCursorRef = useRef(null);
  const [audioOpen, setAudioOpen] = useState(false);
  const [audioSettings, setAudioSettings] = useState(() => racingAudio.getSettings());
  const [focused, setFocused] = useState(true);

  // Keep mobile + desktop hidden input focused during countdown/racing
  useEffect(() => {
    if (racePhase === 'racing' || racePhase === 'countdown') {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [racePhase]);

  // Smooth auto-scroll passage window so active word always stays visible
  useEffect(() => {
    if (!activeCursorRef.current) return;
    activeCursorRef.current.scrollIntoView({
      block: 'center',
      behavior: 'auto',
    });
  }, [verifiedIndex]);

  const syncAudioUI = () => {
    setAudioSettings({ ...racingAudio.getSettings() });
  };

  const handleUnlockAudio = () => {
    racingAudio.unlockFromGesture();
  };

  const toggleMasterMute = () => {
    racingAudio.unlockFromGesture();
    racingAudio.setMuted(!audioSettings.isMuted);
    syncAudioUI();
  };

  const rankedRacers = useMemo(() => {
    return [...racers].sort((a, b) => (a.rank || 99) - (b.rank || 99));
  }, [racers]);

  const localRacer = rankedRacers.find((r) => r.userId === localUserId);
  const localRank = localRacer?.rank || 1;

  const wordsRemaining = useMemo(() => {
    if (!passageText) return 0;
    const rest = passageText.slice(verifiedIndex).trim();
    return rest ? rest.split(/\s+/).length : 0;
  }, [passageText, verifiedIndex]);

  const formatTimer = (ms) => {
    if (ms === null || ms === undefined) return null;
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs}s`;
  };

  // Render passage tokens word-by-word so words never wrap awkwardly mid-word
  const renderedPassage = useMemo(() => {
    if (!passageText) return null;
    const segments = passageText.split(/(\s+)/);
    let offset = 0;

    return segments.map((seg, segIdx) => {
      const start = offset;
      offset += seg.length;

      // Whitespace segment
      if (/^\s+$/.test(seg)) {
        const isDone = start < verifiedIndex;
        const isCurrent = start === verifiedIndex;
        return (
          <span
            key={segIdx}
            ref={isCurrent ? activeCursorRef : undefined}
            className={`inline-block min-w-[0.42em] rounded-sm ${
              isCurrent
                ? wrongChar
                  ? 'bg-rose-500/80 text-white border-b-2 border-rose-300'
                  : 'bg-sky-400/35 border-b-2 border-sky-400 animate-pulse'
                : isDone
                  ? 'text-emerald-400/50'
                  : 'text-slate-600'
            }`}
          >
            {'\u00A0'}
          </span>
        );
      }

      // Word token
      const wordDone = start + seg.length <= verifiedIndex;
      const wordUntouched = start > verifiedIndex;

      if (wordDone) {
        return (
          <span key={segIdx} className="text-emerald-400">
            {seg}
          </span>
        );
      }

      if (wordUntouched) {
        return (
          <span key={segIdx} className="text-slate-300/85">
            {seg}
          </span>
        );
      }

      // Active word: render char-by-char
      return (
        <span key={segIdx} className="inline">
          {seg.split('').map((ch, cIdx) => {
            const absIdx = start + cIdx;
            const isTyped = absIdx < verifiedIndex;
            const isCursor = absIdx === verifiedIndex;

            return (
              <span
                key={absIdx}
                ref={isCursor ? activeCursorRef : undefined}
                className={
                  isTyped
                    ? 'text-emerald-400'
                    : isCursor
                      ? wrongChar
                        ? 'bg-rose-500/90 text-white rounded px-[1px] border-b-2 border-rose-200'
                        : 'bg-sky-500/30 text-white rounded px-[1px] border-b-2 border-sky-400'
                      : 'text-slate-300'
                }
              >
                {ch}
              </span>
            );
          })}
        </span>
      );
    });
  }, [passageText, verifiedIndex, wrongChar]);

  const handleInputChange = (e) => {
    handleUnlockAudio();
    if (e.nativeEvent?.inputType === 'insertFromPaste' || e.nativeEvent?.inputType === 'insertFromDrop') {
      e.target.value = '';
      return;
    }
    const val = e.target.value;
    if (!val) return;
    for (const ch of val) {
      if (onTypeCharacter) onTypeCharacter(ch);
    }
    e.target.value = '';
  };

  const handleInputKeyDown = (e) => {
    handleUnlockAudio();
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (onBackspace) onBackspace();
      return;
    }
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Top Telemetry + Controls Bar */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-950/90 px-3 sm:px-4 py-2 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {/* Position Pill */}
          <div className="flex items-center gap-1.5 rounded-xl bg-sky-500/15 border border-sky-500/30 px-2.5 py-1">
            <Flag className="w-3.5 h-3.5 text-sky-400" />
            <span className="font-mono text-xs sm:text-sm font-black text-white">
              #{localRank}
            </span>
            <span className="text-[11px] text-slate-400">/ {Math.max(1, rankedRacers.length)}</span>
          </div>

          {/* WPM */}
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="font-mono text-base sm:text-lg font-black text-emerald-400" data-testid="hud-wpm">
                {Math.round(wpm)}
              </span>
              <span className="ml-1 text-[10px] uppercase font-bold text-slate-400">WPM</span>
            </div>
          </div>

          {/* Accuracy */}
          <div className="flex items-center gap-1.5">
            <Target className="w-4 h-4 text-sky-400" />
            <div>
              <span className="font-mono text-sm sm:text-base font-bold text-sky-300" data-testid="hud-accuracy">
                {accuracy}%
              </span>
              <span className="ml-1 text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">
                ACC
              </span>
            </div>
          </div>

          {/* Words Left / Countdown Timer */}
          <div className="flex items-center gap-1.5">
            {modeSpec?.type === 'time' || remainingMs !== null ? (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono text-xs sm:text-sm font-bold text-amber-300">
                  {formatTimer(remainingMs)}
                </span>
              </>
            ) : (
              <>
                <Activity className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono text-xs sm:text-sm font-bold text-slate-200">
                  {wordsRemaining} <span className="text-[10px] text-slate-400 font-normal">words left</span>
                </span>
              </>
            )}
          </div>

          {/* Progress */}
          <div className="hidden md:flex items-center gap-1.5 font-mono text-xs font-bold text-slate-300">
            <Gauge className="w-3.5 h-3.5 text-indigo-400" />
            {Math.round(progress)}%
          </div>
        </div>

        {/* Right Controls: Audio, 2D/3D Toggle, Quit */}
        <div className="flex items-center gap-1.5 ml-auto">
          {overtakeBanner && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-0.5 text-[11px] font-black text-emerald-300 animate-bounce">
              <ChevronUp className="w-3.5 h-3.5" />
              {overtakeBanner}
            </span>
          )}

          {onToggle2D && (
            <button
              type="button"
              onClick={onToggle2D}
              title={prefer2D ? 'Switch to 3D graphics' : 'Switch to low-power 2D view'}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition"
            >
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              {prefer2D ? '3D' : '2D'}
            </button>
          )}

          <button
            type="button"
            onClick={toggleMasterMute}
            title={audioSettings.isMuted ? 'Unmute audio' : 'Mute all audio'}
            className={`rounded-xl border p-1.5 transition ${
              audioSettings.isMuted
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
            }`}
            aria-label={audioSettings.isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {audioSettings.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setAudioOpen((v) => !v)}
            title="Sound settings"
            className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 p-1.5 text-slate-300 transition"
            aria-label="Audio mixer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {onLeaveRace && (
            <button
              type="button"
              onClick={onLeaveRace}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          )}
        </div>

        {/* Audio Mixer Popover */}
        {audioOpen && (
          <div className="absolute right-3 top-12 z-40 w-60 rounded-2xl border border-slate-700 bg-slate-950 p-3.5 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between font-bold text-white">
              <span>Audio Mixer</span>
              <button
                type="button"
                onClick={() => setAudioOpen(false)}
                className="text-slate-400 hover:text-white text-[11px]"
              >
                Done
              </button>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Master Volume</span>
                <span>{Math.round(audioSettings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioSettings.masterVolume}
                onChange={(e) => {
                  racingAudio.unlockFromGesture();
                  racingAudio.setMasterVolume(Number(e.target.value));
                  syncAudioUI();
                }}
                className="w-full accent-sky-400"
              />
            </div>
            <label className="flex items-center justify-between cursor-pointer text-slate-300">
              <span>Engine Synth</span>
              <input
                type="checkbox"
                checked={!audioSettings.engineMuted}
                onChange={(e) => {
                  racingAudio.unlockFromGesture();
                  racingAudio.setEngineMuted(!e.target.checked);
                  syncAudioUI();
                }}
                className="accent-sky-400"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer text-slate-300">
              <span>Race SFX & Key Ticks</span>
              <input
                type="checkbox"
                checked={!audioSettings.sfxMuted}
                onChange={(e) => {
                  racingAudio.unlockFromGesture();
                  racingAudio.setSfxMuted(!e.target.checked);
                  syncAudioUI();
                }}
                className="accent-sky-400"
              />
            </label>
          </div>
        )}
      </div>

      {/* Live Mini Standings Strip */}
      {rankedRacers.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
          {rankedRacers.map((r) => {
            const isMe = r.userId === localUserId;
            return (
              <div
                key={r.userId}
                className={`rounded-xl border px-2.5 py-1.5 text-[11px] ${
                  isMe
                    ? 'border-sky-500/50 bg-sky-950/35'
                    : 'border-slate-800 bg-slate-950/80'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono font-black text-slate-400">#{r.rank}</span>
                  <span className="font-semibold text-white truncate flex-1">{r.username}</span>
                  {r.isBot && <Bot className="w-3 h-3 text-violet-300 shrink-0" />}
                  <span className="font-mono font-bold text-emerald-400">{Math.round(r.wpm || 0)}</span>
                </div>
                <div className="mt-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${Math.max(3, Math.min(100, r.progress || 0))}%`,
                      backgroundColor: r.carConfig?.paintColor || '#38bdf8',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Typing Passage Box */}
      <div
        onClick={() => {
          handleUnlockAudio();
          inputRef.current?.focus();
        }}
        className={`relative rounded-2xl border p-3.5 sm:p-5 bg-slate-950/95 shadow-inner cursor-text transition ${
          wrongChar
            ? 'border-rose-500/65 ring-1 ring-rose-500/30'
            : focused
              ? 'border-sky-500/45 ring-1 ring-sky-500/20'
              : 'border-slate-800'
        }`}
        data-testid="typing-passage-box"
      >
        {/* Accessible hidden/mobile input */}
        <input
          ref={inputRef}
          type="text"
          value=""
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={racePhase !== 'racing'}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Race typing input"
          data-testid="race-typing-input"
          className="absolute inset-0 opacity-0 w-full h-full cursor-text z-10"
        />

        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
          <span>
            {racePhase === 'countdown'
              ? `Starting in ${countdownSeconds > 0 ? countdownSeconds : 'GO'}... Fingers ready!`
              : wrongChar
                ? `Wrong key "${wrongChar === ' ' ? 'SPACE' : wrongChar}" — type "${
                    passageText[verifiedIndex] === ' ' ? 'SPACE' : passageText[verifiedIndex] || ''
                  }" to continue advancing`
                : 'Type the highlighted passage — accurate speed powers your car!'}
          </span>
          {!focused && racePhase === 'racing' && (
            <span className="rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-amber-300 font-semibold">
              Tap here to focus keyboard
            </span>
          )}
        </div>

        <div className="relative h-24 sm:h-28 overflow-y-auto pr-1 font-mono text-base sm:text-xl leading-relaxed tracking-wide select-none break-words">
          {renderedPassage}
        </div>
      </div>
    </div>
  );
}
