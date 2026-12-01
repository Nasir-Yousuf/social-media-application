import React, { useState } from 'react';
import {
  Shuffle,
  Repeat,
  BarChart3,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const applyCaesar = (text, shift) => {
  const s = ((shift % 26) + 26) % 26;
  return text
    .split('')
    .map((ch) => {
      const upper = ch.toUpperCase();
      const i = ALPHA.indexOf(upper);
      if (i === -1) {
        // Slide 14 digit rule: replace 3 with 7, 2 with 6 (mod 10 + 4)
        if (ch >= '0' && ch <= '9') {
          return String((Number(ch) + 4) % 10);
        }
        return ch;
      }
      const mapped = ALPHA[(i + s) % 26];
      return ch === ch.toLowerCase() ? mapped.toLowerCase() : mapped;
    })
    .join('');
};

const computeColumnar = (word, keyOrder) => {
  const clean = word.replace(/\s+/g, '') || 'HELLOCRYPTO';
  const cols = keyOrder.length;
  const rows = Math.ceil(clean.length / cols);
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      row.push(idx < clean.length ? clean[idx] : 'X');
    }
    grid.push(row);
  }
  const cipherCols = keyOrder.map((colIdx) => grid.map((r) => r[colIdx]).join(''));
  return { grid, cipherText: cipherCols.join(''), clean };
};

export const ClassicalCiphersPlayground = ({ lang = 'both' }) => {
  const [mode, setMode] = useState('substitution'); // 'substitution' | 'transposition'
  const [subText, setSubText] = useState('go back');
  const [shift, setShift] = useState(1); // Slide 4: +1 => hp cbdl, -1 => fn azbj
  const [transWord, setTransWord] = useState('hello');
  const [permKey, setPermKey] = useState('elhol'); // Slide 45: hello -> elhol (indices [1, 2, 0, 4, 3])
  const [colKey, setColKey] = useState([2, 0, 3, 1]); // Columnar read order

  const subCipher = applyCaesar(subText, shift);

  // Letter frequency analysis for Cryptanalysis demo
  const lettersOnly = subCipher.toUpperCase().replace(/[^A-Z]/g, '');
  const freqMap = {};
  for (const ch of lettersOnly) {
    freqMap[ch] = (freqMap[ch] || 0) + 1;
  }
  const topFreq = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Slide 45 tile permutation for 5-letter or dynamic word
  const tiles = (transWord || 'hello').split('');
  const slide45Indices = [1, 2, 0, 4, 3];
  const transposedTiles =
    permKey === 'elhol' && tiles.length === 5
      ? slide45Indices.map((fromIdx, toIdx) => ({ char: tiles[fromIdx], fromIdx, toIdx }))
      : tiles.map((_, toIdx) => {
          const fromIdx = (tiles.length - 1 - toIdx);
          return { char: tiles[fromIdx], fromIdx, toIdx };
        });

  const columnar = computeColumnar(transWord, colKey);

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Interactive Classical Cipher Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 08 · Slides 4, 14 &amp; 45</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Substitution Ciphers (Replace Symbols) vs. Transposition Ciphers (Shuffle Positions)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'প্রতিস্থাপন (অক্ষর বদলানো) বনাম স্থানান্তর (অক্ষরের অবস্থান অদলবদল)—দুটি প্রাচীন কৌশলের পার্থক্য ও দুর্বলতা নিজেই দেখুন।'
              : 'Compare replacing characters on a cipher ring vs. physically scrambling tile positions without changing a single letter!'}
          </p>
        </div>

        {/* Mode Switch */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setMode('substitution')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === 'substitution'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>1. Substitution</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('transposition')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === 'transposition'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>2. Transposition</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          MODE 1: SUBSTITUTION CIPHER WHEEL + CRYPTANALYSIS
         ======================================================== */}
      {mode === 'substitution' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSubText('go back');
                  setShift(1);
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 text-xs font-bold cursor-pointer"
              >
                Slide 4 (+1 Right): go back → hp cbdl
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubText('go back');
                  setShift(-1);
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer"
              >
                Slide 4 (-1 Left): go back → fn azbj
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubText('CODE 32');
                  setShift(3);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer"
              >
                Julius Caesar (+3) &amp; Digits (3→7, 2→6)
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-6 space-y-1.5">
                <label className="text-[11px] font-bold text-neutral-400">Plaintext Message:</label>
                <input
                  type="text"
                  value={subText}
                  maxLength={36}
                  onChange={(e) => setSubText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono text-xs text-white"
                />
              </div>

              <div className="md:col-span-6 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-sky-400">Monoalphabetic Shift Key:</span>
                  <span className="font-mono text-amber-400">{shift >= 0 ? `+${shift}` : shift}</span>
                </div>
                <input
                  type="range"
                  min="-13"
                  max="13"
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Parallel Alphabet Substitution Strip */}
            <div className="space-y-1 overflow-x-auto pb-1">
              <div className="text-[10px] font-mono text-neutral-400">
                Top row = Plaintext Letter · Bottom row = Replaced Ciphertext Letter
              </div>
              <div className="grid grid-cols-13 sm:grid-cols-26 gap-0.5 text-center font-mono text-[10px]">
                {ALPHA.split('').map((letter, idx) => {
                  const mapped = ALPHA[(((idx + shift) % 26) + 26) % 26];
                  const isUsed = subText.toUpperCase().includes(letter);
                  return (
                    <div
                      key={letter}
                      className={`rounded py-1 border transition-all ${
                        isUsed
                          ? 'bg-sky-600/30 border-sky-400 text-white font-black'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-500'
                      }`}
                    >
                      <div>{letter}</div>
                      <div className="text-[8px] text-amber-400">↓</div>
                      <div className={isUsed ? 'text-emerald-300' : 'text-neutral-400'}>{mapped}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Output + Cryptanalysis Vulnerability */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-black/50 border border-sky-500/30 space-y-1">
                <div className="text-[10px] font-mono uppercase text-sky-400">Substituted Ciphertext</div>
                <div className="font-mono text-base font-black text-emerald-300 break-all">
                  {subCipher}
                </div>
                <p className="text-[11px] text-neutral-400">
                  Every occurrence of the same letter maps to the exact same symbol (Monoalphabetic)!
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/50 border border-rose-500/30 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-400">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Why Cryptanalysis Breaks It (Letter Frequency Leak!)</span>
                </div>
                {topFreq.length > 0 ? (
                  <div className="space-y-1">
                    {topFreq.map(([ch, count]) => (
                      <div key={ch} className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="w-4 font-black text-amber-300">{ch}</span>
                        <div className="flex-1 h-2 rounded bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full bg-rose-500 rounded"
                            style={{ width: `${Math.round((count / Math.max(1, lettersOnly.length)) * 100)}%` }}
                          />
                        </div>
                        <span className="text-neutral-400">{count}x</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-neutral-500">Type letters above to see frequency patterns.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODE 2: TRANSPOSITION CIPHER TILE SHUFFLER & COLUMNAR
         ======================================================== */}
      {mode === 'transposition' && (
        <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 flex-1">
              <label className="text-[11px] font-bold text-neutral-400">
                Plaintext Word or Phrase (Notice: Letters NEVER Change, Only Positions Move!)
              </label>
              <input
                type="text"
                value={transWord}
                maxLength={16}
                onChange={(e) => setTransWord(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono text-xs text-white"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 pt-4 sm:pt-0">
              <button
                type="button"
                onClick={() => {
                  setTransWord('hello');
                  setPermKey('elhol');
                }}
                className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold cursor-pointer"
              >
                Slide 45: &quot;hello&quot; → &quot;elhol&quot;
              </button>
              <button
                type="button"
                onClick={() => setColKey((prev) => [...prev.slice(1), prev[0]])}
                className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rotate Column Key</span>
              </button>
            </div>
          </div>

          {/* Tile Position Permutation Visualizer */}
          <div className="p-4 rounded-xl bg-black/50 border border-violet-500/30 space-y-3">
            <div className="text-xs font-black text-violet-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>1. Keyed Position Swapping (Same Letters, Shuffled Slots)</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {transposedTiles.map((item, idx) => (
                <div
                  key={idx}
                  className="px-3 py-2 rounded-xl bg-violet-950/50 border border-violet-500/40 text-center min-w-[52px]"
                >
                  <div className="text-[9px] font-mono text-neutral-400">
                    Pos {item.fromIdx + 1} → {item.toIdx + 1}
                  </div>
                  <div className="text-base font-mono font-black text-white">{item.char}</div>
                </div>
              ))}
            </div>

            <div className="text-xs font-mono text-neutral-300">
              Result: <strong className="text-emerald-400">&quot;{transposedTiles.map((t) => t.char).join('')}&quot;</strong>
            </div>
          </div>

          {/* Keyed Columnar Transposition Matrix */}
          <div className="p-4 rounded-xl bg-black/50 border border-neutral-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-sky-400">
                2. Keyed Columnar Transposition (Write Rows → Read Columns by Key [{colKey.map((k) => k + 1).join(', ')}])
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                Ciphertext: {columnar.cipherText}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="text-center font-mono text-xs border-collapse">
                <thead>
                  <tr>
                    {colKey.map((colIdx, orderIdx) => (
                      <th key={orderIdx} className="px-3 py-1 border border-neutral-800 bg-neutral-900 text-amber-400">
                        Col {colIdx + 1} (Read #{orderIdx + 1})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {columnar.grid.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {colKey.map((colIdx, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 border border-neutral-800 text-white font-bold">
                          {row[colIdx]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassicalCiphersPlayground;
