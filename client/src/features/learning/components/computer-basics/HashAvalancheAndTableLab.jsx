import React, { useState } from 'react';
import { Flame, Table2, HelpCircle, CheckCircle2, ArrowRightLeft } from 'lucide-react';
import {
  computeVisualDigest128,
  compareHexDigests,
  hashNameToBucket,
} from '../../utils/cipherAndHashLab';

const SLIDE14_PRESETS = [
  {
    label: 'Slide 14: "over" vs "ouer"',
    a: 'The red fox jumps over the blue dog',
    b: 'The red fox jumps ouer the blue dog',
  },
  {
    label: 'Slide 14: "over" vs "oevr"',
    a: 'The red fox jumps over the blue dog',
    b: 'The red fox jumps oevr the blue dog',
  },
  {
    label: 'Slide 14: "over" vs "oer"',
    a: 'The red fox jumps over the blue dog',
    b: 'The red fox jumps oer the blue dog',
  },
  {
    label: 'Slide 14: "Fox" vs "fox"',
    a: 'Fox',
    b: 'fox',
  },
];

const INITIAL_NAMES = ['John Smith', 'Lisa Smith', 'Sam Doe', 'Sandra Dee'];

export const HashAvalancheAndTableLab = ({ lang = 'both' }) => {
  const [mode, setMode] = useState('avalanche'); // 'avalanche' | 'hashtable' | 'puzzle'
  const [textA, setTextA] = useState('The red fox jumps over the blue dog');
  const [textB, setTextB] = useState('The red fox jumps ouer the blue dog');

  // Hash Table state (Slide 12)
  const [tableNames, setTableNames] = useState(INITIAL_NAMES);
  const [newName, setNewName] = useState('Alice Rahman');
  const [lookupTarget, setLookupTarget] = useState('Sam Doe');

  // Alice Math Commitment state (Slide 15)
  const [aliceSecret, setAliceSecret] = useState('x = 42, y = 17');
  const [bobGuess, setBobGuess] = useState('x = 42, y = 17');
  const [aliceCommitted, setAliceCommitted] = useState(true);
  const [aliceRevealed, setAliceRevealed] = useState(false);

  const digA = computeVisualDigest128(textA);
  const digB = computeVisualDigest128(textB);
  const diffStats = compareHexDigests(digA.rawHex, digB.rawHex);

  const buckets = Array.from({ length: 16 }, (_, idx) => ({
    slot: String(idx).padStart(2, '0'),
    items: tableNames.filter((n) => hashNameToBucket(n, 16) === idx),
  }));
  const lookupSlot = lookupTarget.trim() ? hashNameToBucket(lookupTarget, 16) : null;

  const secretCommitmentHash = computeVisualDigest128(aliceSecret).formatted;
  const bobCheckHash = computeVisualDigest128(bobGuess).formatted;
  const puzzleMatched = secretCommitmentHash === bobCheckHash;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Avalanche &amp; Hash Table Visualizer
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 10 · Slides 12–16</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Fixed-Length Fingerprints, Avalanche Effect &amp; O(1) Hash Tables
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'মাত্র ১টি অক্ষর পরিবর্তন করলে পুরো হ্যাশ ডাইজেস্ট কীভাবে আমূল বদলে যায় (Avalanche Effect) এবং হ্যাশ টেবিল কীভাবে দ্রুত তথ্য খোঁজে তা পরীক্ষা করুন।'
              : 'Flip a single letter to watch ~50% of digest bits cascade, inspect Slide 12 bucket indexing, or play Alice’s sealed commitment game.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          {[
            { id: 'avalanche', label: 'Avalanche Comparator', icon: Flame },
            { id: 'hashtable', label: 'Slide 12 Hash Table', icon: Table2 },
            { id: 'puzzle', label: 'Slide 15 Proof Game', icon: HelpCircle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  mode === t.id
                    ? 'bg-white dark:bg-neutral-800 text-amber-600 dark:text-amber-400 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'avalanche' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {SLIDE14_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTextA(p.a);
                  setTextB(p.b);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 hover:border-amber-500 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2 bg-cyan-500/5">
              <div className="flex items-center justify-between text-xs font-bold text-cyan-700 dark:text-cyan-300">
                <span>Input A (n-bit variable message)</span>
                <span className="font-mono">{textA.length * 8} bits</span>
              </div>
              <textarea
                rows={2}
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-cyan-500"
              />
              <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <span className="block text-[10px] font-bold text-neutral-400 mb-1">
                  Fixed 128-bit Digest A (m-bit output):
                </span>
                <div className="font-mono text-xs font-bold tracking-wider break-all flex flex-wrap gap-1">
                  {digA.rawHex.split('').map((ch, idx) => (
                    <span
                      key={idx}
                      className={
                        ch !== digB.rawHex[idx]
                          ? 'text-cyan-600 dark:text-cyan-400'
                          : 'text-neutral-400'
                      }
                    >
                      {ch}
                      {(idx + 1) % 4 === 0 ? ' ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2 bg-rose-500/5">
              <div className="flex items-center justify-between text-xs font-bold text-rose-700 dark:text-rose-300">
                <span>Input B (try editing just 1 letter!)</span>
                <span className="font-mono">{textB.length * 8} bits</span>
              </div>
              <textarea
                rows={2}
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-rose-500"
              />
              <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <span className="block text-[10px] font-bold text-neutral-400 mb-1">
                  Fixed 128-bit Digest B (changed nibbles highlighted):
                </span>
                <div className="font-mono text-xs font-bold tracking-wider break-all flex flex-wrap gap-1">
                  {digB.rawHex.split('').map((ch, idx) => (
                    <span
                      key={idx}
                      className={
                        ch !== digA.rawHex[idx]
                          ? 'text-rose-600 dark:text-rose-400 underline decoration-rose-500/50'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      {ch}
                      {(idx + 1) % 4 === 0 ? ' ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 bg-neutral-50 dark:bg-neutral-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-200">
              <ArrowRightLeft className="w-4 h-4 text-amber-500" />
              <span>
                Avalanche Meter: <strong>{diffStats.diffHexChars}/{diffStats.totalHexChars}</strong> hex characters differ ·{' '}
                <strong>{diffStats.diffBits}/{diffStats.totalBits}</strong> bits flipped (<strong>{diffStats.percentBitsChanged}%</strong>)
              </span>
            </div>
            <div className="w-full sm:w-48 h-2.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300"
                style={{ width: `${diffStats.percentBitsChanged}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {mode === 'hashtable' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Add person key..."
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const clean = newName.trim();
                if (clean && !tableNames.includes(clean)) {
                  setTableNames((prev) => [...prev, clean]);
                  setLookupTarget(clean);
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              Insert into Hash Map
            </button>
            <select
              value={lookupTarget}
              onChange={(e) => setLookupTarget(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-bold cursor-pointer"
            >
              {tableNames.map((n) => (
                <option key={n} value={n}>
                  Lookup O(1): {n} → Bucket {String(hashNameToBucket(n, 16)).padStart(2, '0')}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
            {buckets.map((b) => {
              const isTarget = lookupSlot === Number(b.slot);
              return (
                <div
                  key={b.slot}
                  className={`p-2.5 rounded-xl border text-xs transition-all ${
                    isTarget
                      ? 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/30'
                      : b.items.length > 0
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 opacity-60'
                  }`}
                >
                  <div className="font-mono font-black text-[11px] text-neutral-400">
                    Slot {b.slot}
                  </div>
                  <div className="mt-1 space-y-0.5 min-h-[20px]">
                    {b.items.length === 0 ? (
                      <span className="text-[10px] text-neutral-400 italic">empty</span>
                    ) : (
                      b.items.map((item) => (
                        <div
                          key={item}
                          className="text-[11px] font-bold text-neutral-800 dark:text-neutral-100 truncate"
                        >
                          {item}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Slide 12 &amp; 16 Insight: Instead of scanning variable-length names one by one, hashing a name computes its exact bucket number in constant time!
          </p>
        </div>
      )}

      {mode === 'puzzle' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-indigo-500/5">
              <div className="text-xs font-black text-indigo-700 dark:text-indigo-300">
                Step 1 — Alice Commits Hash Without Spoiling Answer
              </div>
              <input
                type="text"
                value={aliceSecret}
                onChange={(e) => {
                  setAliceSecret(e.target.value);
                  setAliceCommitted(true);
                  setAliceRevealed(false);
                }}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs"
              />
              {aliceCommitted && (
                <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-[11px]">
                  <span className="text-neutral-400 block text-[10px]">
                    Alice gives Bob ONLY this one-way hash (impossible to reverse!):
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold break-all">
                    {secretCommitmentHash}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setAliceRevealed((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                {aliceRevealed ? 'Hide Alice’s Secret Solution' : 'Days Later → Alice Reveals Solution'}
              </button>
            </div>

            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-emerald-500/5">
              <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                Step 2 — Bob Checks Alice Wasn’t Bluffing
              </div>
              <input
                type="text"
                value={bobGuess}
                onChange={(e) => setBobGuess(e.target.value)}
                placeholder="Type Bob's or revealed solution..."
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs"
              />
              <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-[11px]">
                <span className="text-neutral-400 block text-[10px]">Bob hashes candidate → checks against Alice’s Day-1 digest:</span>
                <span className="font-bold break-all">{bobCheckHash}</span>
              </div>
              <div
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  puzzleMatched
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {puzzleMatched
                    ? 'Hash Match! Proves Alice solved it back on Day 1 without changing her answer.'
                    : 'Mismatch! Different input cannot forge Alice’s Day-1 commitment digest.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HashAvalancheAndTableLab;
