import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, ArrowRight, Repeat, Sparkles } from 'lucide-react';
import { ALPHABET, additiveStepwise } from '../../utils/cipherAndHashLab';

const PRESETS = [
  { label: 'Slide 8: "hello" (k=15)', text: 'hello', key: 15, mode: 'encrypt' },
  { label: 'Slide 9 Decrypt: "WTAAD" (k=15)', text: 'WTAAD', key: 15, mode: 'decrypt' },
  { label: 'Slide 10 Caesar (k=3)', text: 'Meet me after the lunch', key: 3, mode: 'encrypt' },
];

export const AdditiveModuloWheelLab = ({ lang = 'both' }) => {
  const [text, setText] = useState('hello');
  const [keyVal, setKeyVal] = useState(15);
  const [mode, setMode] = useState('encrypt');
  const [cursor, setCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const { rows, result } = additiveStepwise(text || 'hello', keyVal, mode);
  const safeIdx = Math.min(cursor, Math.max(0, rows.length - 1));
  const activeRow = rows[safeIdx];

  useEffect(() => {
    if (!isPlaying || rows.length === 0) return undefined;
    const timer = setTimeout(() => {
      if (cursor < rows.length - 1) {
        setCursor((c) => c + 1);
      } else {
        setIsPlaying(false);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [isPlaying, cursor, rows.length]);

  // Detect duplicate letter occurrences (proves monoalphabetic 1-to-1 pattern leak)
  const charCounts = rows.reduce((acc, r) => {
    const ch = r.inputChar.toLowerCase();
    acc[ch] = (acc[ch] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Z26 Additive &amp; Caesar Stepper
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 11 · Slides 4–10</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Modulo-26 Addition, Negative Wraparound &amp; Monoalphabetic Leaks
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'Z26 (a=00..z=25) ব্যবহার করে Additive ও Caesar সাইফার ধাপে ধাপে দেখুন এবং একই অক্ষর বারবার একই সংকেত দেওয়ায় কীভাবে প্যাটার্ন ফাঁস হয় তা লক্ষ্য করুন।'
              : 'Step through (P + k) mod 26 or (C − k) mod 26 character by character, inspect negative wraparound, and spot identical letters mapping 1-to-1.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setText(p.text);
                setKeyVal(p.key);
                setMode(p.mode);
                setCursor(0);
                setIsPlaying(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 hover:border-amber-500 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            {mode === 'encrypt' ? 'Plaintext (a–z):' : 'Ciphertext (A–Z):'}
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCursor(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
          />
        </div>

        <div className="md:col-span-4">
          <label className="text-[11px] font-bold text-neutral-500 flex justify-between mb-1">
            <span>Secret Key k ∈ Z₂₆:</span>
            <span className="font-mono font-black text-amber-600 dark:text-amber-400">
              k = {keyVal} {keyVal === 3 ? '(Caesar Classic!)' : ''}
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={25}
            value={keyVal}
            onChange={(e) => setKeyVal(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        <div className="md:col-span-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'encrypt' ? 'decrypt' : 'encrypt'))}
            className="flex-1 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCursor(0);
              setIsPlaying(true);
            }}
            className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCursor(0);
            }}
            className="px-2.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Z26 Alphabet Lookup Ribbon (Slide 6) */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-bold text-neutral-500">
          Slide 6 Z₂₆ Reference Strip (Green = Input Letter, Amber = Output Letter):
        </div>
        <div className="grid grid-cols-13 gap-1 text-center font-mono text-[10px]">
          {ALPHABET.split('').map((ch, i) => {
            const isIn = activeRow?.inVal === i;
            const isOut = activeRow?.outVal === i;
            return (
              <div
                key={ch}
                className={`py-1 rounded-lg border transition-all ${
                  isIn && isOut
                    ? 'bg-indigo-500 text-white border-indigo-500 font-black'
                    : isIn
                      ? 'bg-emerald-500 text-white border-emerald-500 font-black scale-105'
                      : isOut
                        ? 'bg-amber-500 text-white border-amber-500 font-black scale-105'
                        : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <div>{mode === 'encrypt' ? ch : ch.toUpperCase()}</div>
                <div className="text-[9px] opacity-80">{String(i).padStart(2, '0')}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Character-by-character trace + Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8 flex flex-wrap gap-1.5">
          {rows.map((r, idx) => {
            const isDup = charCounts[r.inputChar.toLowerCase()] > 1;
            const isSelected = idx === safeIdx;
            return (
              <button
                key={`${r.inputChar}-${idx}`}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCursor(idx);
                }}
                className={`px-2.5 py-2 rounded-xl border font-mono text-xs cursor-pointer transition-all flex flex-col items-center min-w-[54px] ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/25'
                    : isDup
                      ? 'border-rose-400/50 bg-rose-500/5'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40'
                }`}
              >
                <span className="font-bold text-neutral-800 dark:text-neutral-200">
                  {r.inputChar} ({String(r.inVal).padStart(2, '0')})
                </span>
                <ArrowRight className="w-3 h-3 text-neutral-400 my-0.5 rotate-90" />
                <span className="font-black text-amber-600 dark:text-amber-400">
                  {r.outChar} ({String(r.outVal).padStart(2, '0')})
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 bg-neutral-50 dark:bg-neutral-900/50 space-y-2">
          <div className="text-[11px] font-bold text-neutral-500">
            Active Formula Trace (Click any tile left):
          </div>
          {activeRow && (
            <div className="font-mono text-xs space-y-1">
              <div>
                Input <strong>{activeRow.inputChar}</strong> →{' '}
                <strong>{String(activeRow.inVal).padStart(2, '0')}</strong>
              </div>
              <div>
                {mode === 'encrypt'
                  ? `C = (${activeRow.inVal} + ${keyVal}) = ${activeRow.rawOp} ≡ ${activeRow.outVal} (mod 26)`
                  : `P = (${activeRow.inVal} − ${keyVal}) = ${activeRow.rawOp} ≡ ${activeRow.outVal} (mod 26)`}
              </div>
              {activeRow.rawOp < 0 && (
                <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold">
                  Slide 9 Wraparound: {activeRow.rawOp} + 26 = {activeRow.outVal} in Z₂₆!
                </div>
              )}
            </div>
          )}
          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <span className="text-[10px] font-bold text-neutral-400 block">Final Output:</span>
            <span className="font-mono text-base font-black text-amber-600 dark:text-amber-400 break-all">
              {result || '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>
          Rose-tinted tiles highlight repeated plaintext letters (like both &quot;l&quot;s in &quot;hello&quot;) — notice they ALWAYS map to the identical ciphertext letter, proving monoalphabetic weakness!
        </span>
      </div>
    </div>
  );
};

export default AdditiveModuloWheelLab;
