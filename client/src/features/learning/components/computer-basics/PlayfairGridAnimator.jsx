import React, { useState, useEffect } from 'react';
import { Grid3X3, Play, StepForward, Repeat, Sparkles } from 'lucide-react';
import {
  SLIDE_PLAYFAIR_MATRIX,
  buildPlayfairMatrix,
  playfairStepwise,
} from '../../utils/cipherAndHashLab';

const RULE_META = {
  'same-row': {
    label: 'Rule 1 — Same Row (Shift Horizontal)',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
    desc: 'Letters sit in the SAME ROW → shift each 1 step Right (Encrypt) or Left (Decrypt), wrapping around.',
  },
  'same-col': {
    label: 'Rule 2 — Same Column (Shift Vertical)',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/30',
    desc: 'Letters sit in the SAME COLUMN → shift each 1 step Down (Encrypt) or Up (Decrypt), wrapping around.',
  },
  rectangle: {
    label: 'Rule 3 — Rectangle Corners (Swap Columns)',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    desc: 'Different row & column → keep each letter’s OWN row, jump to the OTHER letter’s column!',
  },
};

export const PlayfairGridAnimator = ({ lang = 'both' }) => {
  const [text, setText] = useState('hello');
  const [matrixKey, setMatrixKey] = useState(''); // Blank uses exact Slide 24/26 matrix!
  const [mode, setMode] = useState('encrypt');
  const [pairIdx, setPairIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const matrix = matrixKey.trim() ? buildPlayfairMatrix(matrixKey) : SLIDE_PLAYFAIR_MATRIX;
  const { steps, result } = playfairStepwise(text || 'hello', matrix, mode);
  const safeIdx = Math.min(pairIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIdx];

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return undefined;
    const timer = setTimeout(() => {
      if (pairIdx < steps.length - 1) {
        setPairIdx((p) => p + 1);
      } else {
        setIsPlaying(false);
      }
    }, 1150);
    return () => clearTimeout(timer);
  }, [isPlaying, pairIdx, steps.length]);

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              5×5 Playfair Digraph Animator
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 11 · Slides 24–28</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Digraph Splitting (&quot;he lx lo&quot;) &amp; 5×5 Row / Column / Rectangle Rules
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'পাশাপাশি দুই অক্ষর একই হলে কীভাবে মাঝখানে \'x\' বসে এবং ৫×৫ গ্রিডে রো, কলাম বা আয়তক্ষেত্রের নিয়মে জোড়া অক্ষর এনক্রিপ্ট হয় তা লাইভ দেখুন।'
              : 'Watch duplicate pairs split with bogus "x" ("he ll o" → "he lx lo") and click any pair to highlight its exact 5×5 geometric rule!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMatrixKey('');
            setText('hello');
            setMode('encrypt');
            setPairIdx(0);
          }}
          className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold cursor-pointer hover:border-emerald-500 shrink-0"
        >
          Reset to Slide 26 Grid (&quot;hello&quot; → &quot;ECQZBX&quot;)
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            {mode === 'encrypt' ? 'Plaintext (try "hello" or "balloon"):' : 'Ciphertext Pairs:'}
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setPairIdx(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
          />
        </div>
        <div className="md:col-span-4">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            Custom Keyword (leave empty = exact Slide 24–28 Grid):
          </label>
          <input
            type="text"
            value={matrixKey}
            onChange={(e) => setMatrixKey(e.target.value)}
            placeholder="Default: Slide 24 L-G-D-B-A matrix"
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-xs uppercase"
          />
        </div>
        <div className="md:col-span-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setText(result);
              setMode((m) => (m === 'encrypt' ? 'decrypt' : 'encrypt'));
              setPairIdx(0);
            }}
            className="flex-1 px-2.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{mode === 'encrypt' ? 'Decrypt' : 'Encrypt'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPairIdx(0);
              setIsPlaying(true);
            }}
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setPairIdx((p) => (p < steps.length - 1 ? p + 1 : 0));
            }}
            className="px-2.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Layout: 5x5 Matrix Left + Pair Stepper Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="inline-grid grid-cols-5 gap-1.5 p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            {matrix.map((row, r) =>
              row.map((cell, c) => {
                const isInput =
                  activeStep &&
                  ((activeStep.posA.r === r && activeStep.posA.c === c) ||
                    (activeStep.posB.r === r && activeStep.posB.c === c));
                const isOutput =
                  activeStep &&
                  ((activeStep.outPosA.r === r && activeStep.outPosA.c === c) ||
                    (activeStep.outPosB.r === r && activeStep.outPosB.c === c));
                const isIJ = cell === 'I/J';

                return (
                  <div
                    key={`${r}-${c}`}
                    className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center font-mono font-black text-sm transition-all ${
                      isInput && isOutput
                        ? 'bg-indigo-600 text-white border-indigo-400 scale-105 shadow-md'
                        : isInput
                          ? 'bg-amber-500 text-white border-amber-400 scale-105 shadow-md'
                          : isOutput
                            ? 'bg-emerald-500 text-white border-emerald-400 scale-105 shadow-md'
                            : isIJ
                              ? 'bg-orange-500/20 border-orange-500/40 text-orange-700 dark:text-orange-300'
                              : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    <span>{cell}</span>
                    {(isInput || isOutput) && (
                      <span className="text-[8px] font-sans uppercase leading-none mt-0.5">
                        {isInput && isOutput ? 'In/Out' : isInput ? 'In' : 'Out'}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div className="flex gap-3 text-[10px] font-bold mt-2 text-neutral-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Input Pair
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Output Pair
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> Shared I/J Cell
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {/* Pairs Strip */}
          <div>
            <div className="text-[11px] font-bold text-neutral-500 mb-1.5 flex items-center gap-1.5">
              <Grid3X3 className="w-3.5 h-3.5 text-emerald-500" />
              <span>1. Prepared Digraph Pairs (Click any pair to trace on 5×5 Grid):</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {steps.map((s, idx) => (
                <button
                  key={`${s.inPair}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setPairIdx(idx);
                  }}
                  className={`px-3 py-2 rounded-xl border font-mono text-xs cursor-pointer transition-all ${
                    idx === safeIdx
                      ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/25'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40'
                  }`}
                >
                  <div className="font-bold">{s.inPair}</div>
                  <div className="text-[10px] text-neutral-400">↓</div>
                  <div className="font-black text-emerald-600 dark:text-emerald-400">
                    {s.outPair}
                  </div>
                  {s.bogusInserted && (
                    <span className="block text-[9px] text-amber-600 dark:text-amber-400 font-sans font-bold">
                      +x split!
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Active Rule Explanation */}
          {activeStep && (
            <div className={`p-4 rounded-2xl border space-y-1.5 text-xs ${RULE_META[activeStep.rule].color}`}>
              <div className="font-black text-sm">{RULE_META[activeStep.rule].label}</div>
              <p>{RULE_META[activeStep.rule].desc}</p>
              <div className="font-mono font-bold pt-1">
                Active Pair: &quot;{activeStep.inPair}&quot; → &quot;{activeStep.outPair}&quot;
              </div>
            </div>
          )}

          {/* Output readout */}
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-neutral-600 dark:text-neutral-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              {mode === 'encrypt' ? 'Playfair Ciphertext:' : 'Decoded Pairs:'}
            </span>
            <span className="font-mono text-lg font-black text-emerald-600 dark:text-emerald-400 tracking-wider">
              {result}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayfairGridAnimator;
