import React, { useState, useEffect } from 'react';
import {
  Play,
  StepForward,
  RotateCcw,
  Lock,
  Unlock,
  Eye,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  User,
} from 'lucide-react';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

const shiftText = (str, shift) => {
  const norm = ((shift % 26) + 26) % 26;
  return str
    .split('')
    .map((ch) => {
      const lower = ch.toLowerCase();
      const idx = ALPHABET.indexOf(lower);
      if (idx === -1) return ch;
      const shifted = ALPHABET[(idx + norm) % 26];
      return ch === ch.toUpperCase() ? shifted.toUpperCase() : shifted;
    })
    .join('');
};

const PRESET_MESSAGES = [
  { label: 'Slide 14: "Happy Valentine\'s Day"', text: "Happy Valentine's Day", encKey: -1 },
  { label: 'Slide 4: "go back"', text: 'go back', encKey: 1 },
  { label: 'Secret Pin: "Meet at 9 PM"', text: 'Meet at 9 PM', encKey: 3 },
];

export const CipherPipelineAnimator = ({ lang = 'both' }) => {
  const [plaintext, setPlaintext] = useState("Happy Valentine's Day");
  const [encryptKey, setEncryptKey] = useState(-1); // Slide 14 shifts 1 left => Gzoox Uzkdmshmd'r Czx
  const [decryptKey, setDecryptKey] = useState(-1); // Matching key by default; user can break it!
  const [stage, setStage] = useState(0); // 0 idle, 1 encrypt, 2 channel/Eve, 3 decrypt, 4 verified
  const [charCursor, setCharCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const safePlain = plaintext || 'hello';
  const ciphertext = shiftText(safePlain, encryptKey);
  const decryptedText = shiftText(ciphertext, -decryptKey);
  const keyMatches = encryptKey === decryptKey;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (stage === 1 && charCursor < safePlain.length) {
        setCharCursor((c) => c + 1);
      } else if (stage < 4) {
        setStage((s) => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, stage === 1 ? 85 : 850);
    return () => clearTimeout(timer);
  }, [isPlaying, stage, charCursor, safePlain.length]);

  const handleRunPipeline = () => {
    setStage(1);
    setCharCursor(0);
    setIsPlaying(true);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setCharCursor(safePlain.length);
    setStage((s) => (s < 4 ? s + 1 : 0));
  };

  const activeLetter =
    safePlain[Math.min(charCursor, Math.max(0, safePlain.length - 1))] || '';
  const activeAlphaIdx = ALPHABET.indexOf(activeLetter.toLowerCase());

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Interactive Encryption &amp; Decryption Pipeline
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 08 · Slides 14–20</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Plaintext → Ciphertext → Plaintext (Untrusted Channel Visualizer)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'অ্যালিস কীভাবে প্লেইনটেক্সটকে সাইফারটেক্সটে রূপান্তর করে অসুরক্ষিত পথে পাঠায় এবং বব সঠিক কী দিয়ে ডিক্রিপ্ট করে তা দেখুন।'
              : 'Type any message, watch character-by-character encryption scramble it past Eve, and test right vs. wrong decryption keys!'}
          </p>
        </div>

        {/* Preset buttons */}
        <div className="flex flex-wrap gap-1.5">
          {PRESET_MESSAGES.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPlaintext(p.text);
                setEncryptKey(p.encKey);
                setDecryptKey(p.encKey);
                setStage(0);
                setCharCursor(0);
                setIsPlaying(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 hover:border-amber-500 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs & Key Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 space-y-1">
          <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
            1. Original Plaintext / Cleartext (Sender: Alice)
          </label>
          <input
            type="text"
            value={plaintext}
            maxLength={32}
            onChange={(e) => {
              setPlaintext(e.target.value);
              setStage(0);
              setCharCursor(0);
              setIsPlaying(false);
            }}
            className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs font-mono font-bold text-neutral-900 dark:text-white"
          />
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
            2. Sender Encryption Key (Shift)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="-10"
              max="10"
              value={encryptKey}
              onChange={(e) => {
                const v = Number(e.target.value);
                setEncryptKey(v);
                setDecryptKey(v);
              }}
              className="flex-1 accent-amber-500 cursor-pointer"
            />
            <span className="font-mono text-xs font-black px-2 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {encryptKey >= 0 ? `+${encryptKey}` : encryptKey}
            </span>
          </div>
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
            3. Receiver Decryption Key (Test!)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="-10"
              max="10"
              value={decryptKey}
              onChange={(e) => setDecryptKey(Number(e.target.value))}
              className="flex-1 accent-emerald-500 cursor-pointer"
            />
            <span
              className={`font-mono text-xs font-black px-2 py-1 rounded-lg ${
                keyMatches
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
              }`}
            >
              {decryptKey >= 0 ? `+${decryptKey}` : decryptKey}
            </span>
          </div>
        </div>
      </div>

      {/* Main Dark Stage */}
      <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
        {/* Slide 16 White Board Reference Strip (a-z = 00..25) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span>Slide 16 Reference Strip: Plaintext (a–z) ↔ Numeric Value (00–25)</span>
            {activeAlphaIdx >= 0 && stage === 1 && (
              <span className="text-amber-400 font-bold">
                Encoding &apos;{activeLetter}&apos; ({String(activeAlphaIdx).padStart(2, '0')}) → &apos;
                {shiftText(activeLetter, encryptKey)}&apos;
              </span>
            )}
          </div>
          <div className="grid grid-cols-13 sm:grid-cols-26 gap-0.5 text-center font-mono text-[9px]">
            {ALPHABET.split('').map((ch, idx) => {
              const isLit = stage === 1 && idx === activeAlphaIdx;
              return (
                <div
                  key={ch}
                  className={`rounded py-1 border transition-all ${
                    isLit
                      ? 'bg-amber-500 text-black border-amber-300 font-black scale-110'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <div>{ch}</div>
                  <div className="text-[8px] opacity-75">{String(idx).padStart(2, '0')}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3-Column Alice -> Untrusted Channel (Eve) -> Bob */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* ALICE (Sender + Encrypt) */}
          <div
            className={`md:col-span-4 rounded-xl border p-4 space-y-2.5 transition-all ${
              stage === 1
                ? 'border-amber-400 bg-amber-950/30 shadow-lg shadow-amber-500/15'
                : 'border-neutral-800 bg-neutral-900/70'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black text-amber-400">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Alice (Sender)</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15">
                Key: {encryptKey >= 0 ? `+${encryptKey}` : encryptKey}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-black/50 border border-neutral-800">
              <div className="text-[10px] text-neutral-400">Plaintext / Cleartext:</div>
              <div className="font-mono text-xs font-bold text-white break-all">{safePlain}</div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-bold">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Encryption Algorithm + Key</span>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30">
              <div className="text-[10px] text-amber-300">Generated Ciphertext:</div>
              <div className="font-mono text-xs font-black text-amber-200 break-all">
                {stage === 0
                  ? '— Click Animate —'
                  : stage === 1
                    ? safePlain
                        .split('')
                        .map((c, idx) => (idx < charCursor ? shiftText(c, encryptKey) : c))
                        .join('')
                    : ciphertext}
              </div>
            </div>
          </div>

          {/* UNTRUSTED CHANNEL + EVE */}
          <div
            className={`md:col-span-4 rounded-xl border p-4 flex flex-col justify-between space-y-3 transition-all ${
              stage === 2
                ? 'border-rose-400 bg-rose-950/30 shadow-lg shadow-rose-500/15'
                : 'border-neutral-800 bg-neutral-900/70'
            }`}
          >
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Un-Trusted Communication Channel
              </span>
              <p className="text-[11px] text-neutral-400 pt-1">
                Anyone on the network can copy packets here—only scrambling keeps secrets safe!
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-rose-500/40 space-y-1.5 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-rose-400">
                <Eye className="w-4 h-4" />
                <span>Eavesdropper (Eve) Sees:</span>
              </div>
              <div className="font-mono text-xs font-black text-amber-300 break-all">
                {stage >= 2 ? ciphertext : 'Waiting for transmission...'}
              </div>
              <div className="text-[10px] text-neutral-400">
                {stage >= 2 ? 'Unreadable without the secret key!' : 'Channel idle'}
              </div>
            </div>

            <div className="text-[10px] font-mono text-center text-neutral-400">
              3 Components: Message + Algorithm + Key
            </div>
          </div>

          {/* BOB (Receiver + Decrypt) */}
          <div
            className={`md:col-span-4 rounded-xl border p-4 space-y-2.5 transition-all ${
              stage >= 3
                ? keyMatches
                  ? 'border-emerald-400 bg-emerald-950/30 shadow-lg shadow-emerald-500/15'
                  : 'border-rose-400 bg-rose-950/30'
                : 'border-neutral-800 bg-neutral-900/70'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black text-emerald-400">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Bob (Recipient)</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 flex items-center gap-1">
                <KeyRound className="w-3 h-3" /> {decryptKey >= 0 ? `+${decryptKey}` : decryptKey}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-black/50 border border-neutral-800">
              <div className="text-[10px] text-neutral-400">Received Ciphertext:</div>
              <div className="font-mono text-xs font-bold text-amber-200 break-all">
                {stage >= 3 ? ciphertext : '—'}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-bold">
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              <span>Decryption Algorithm (Inverse)</span>
            </div>

            <div
              className={`p-2.5 rounded-lg border ${
                stage >= 3
                  ? keyMatches
                    ? 'bg-emerald-950/50 border-emerald-500/40'
                    : 'bg-rose-950/50 border-rose-500/40'
                  : 'bg-black/40 border-neutral-800'
              }`}
            >
              <div className="text-[10px] flex items-center justify-between">
                <span className="text-neutral-300">Decrypted Output:</span>
                {stage >= 3 && (
                  keyMatches ? (
                    <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Exact Match!
                    </span>
                  ) : (
                    <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Wrong Key!
                    </span>
                  )
                )}
              </div>
              <div className="font-mono text-xs font-black text-white break-all mt-0.5">
                {stage >= 3 ? decryptedText : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRunPipeline}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Animate Encrypt → Send → Decrypt</span>
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>Step Stage</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStage(0);
              setCharCursor(0);
            }}
            className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CipherPipelineAnimator;
