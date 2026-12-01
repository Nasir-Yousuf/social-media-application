import React, { useState } from 'react';
import { LockOpen, Calculator, Repeat, Info } from 'lucide-react';
import {
  ALPHABET,
  mod26,
  charToZ26,
  z26ToChar,
  hillTransformText,
} from '../../utils/cipherAndHashLab';

const MATRIX_NAMES = [
  ['O', 'H', 'K', 'N'],
  ['I', 'H', 'G', 'H'],
  ['F', 'I', 'S', 'S'],
];

export const OtpAndHillMatrixLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('hill'); // 'hill' | 'otp'

  // Hill Cipher state (Slides 33-34)
  const [hillText, setHillText] = useState('code is ready');
  const [hillMode, setHillMode] = useState('encrypt');
  const [selectedCell, setSelectedCell] = useState({ r: 0, c: 0 });

  // OTP Perfect Secrecy Proof state (Slide 32)
  const [secretWord, setSecretWord] = useState('CAT');
  const [padKeys, setPadKeys] = useState([4, 2, 21]); // Slide 32 example: 04, 02, 21!
  const [fakePlaintext, setFakePlaintext] = useState('DOG');

  const hillData = hillTransformText(hillText || 'code is ready', hillMode);
  const activeR = Math.min(selectedCell.r, hillData.outMatrix.length - 1);
  const activeC = Math.min(selectedCell.c, 3);
  const rowP = hillData.inMatrix[activeR] || [0, 0, 0, 0];
  const colK = hillData.keyMatrix.map((row) => row[activeC]);
  const dotTerms = rowP.map((v, k) => `${v}×${colK[k]}`);
  const dotSum = rowP.reduce((s, v, k) => s + v * colK[k], 0);

  // Compute OTP ciphertext and fake collision key
  const cleanSecret = (secretWord.toLowerCase().replace(/[^a-z]/g, '') || 'cat').slice(0, 5);
  const normalizedPad = cleanSecret.split('').map((_, idx) => mod26(padKeys[idx] ?? 7));
  const otpCipher = cleanSecret
    .split('')
    .map((ch, idx) => z26ToChar(charToZ26(ch) + normalizedPad[idx], true))
    .join('');

  const cleanFake = (fakePlaintext.toLowerCase().replace(/[^a-z]/g, '') || 'dog')
    .padEnd(cleanSecret.length, 'x')
    .slice(0, cleanSecret.length);

  // Find a valid alternative pad producing the EXACT same otpCipher from cleanFake!
  const fakePad = cleanFake
    .split('')
    .map((ch, idx) => mod26(charToZ26(otpCipher[idx]) - charToZ26(ch)));

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              One-Time Pad &amp; Hill 4×4 Matrix
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 11 · Slides 32–34</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Perfect Secrecy Proof (Vernam OTP) &amp; Hill Block-Matrix Diffusion
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'One-Time Pad-এ কেন একই সাইফারটেক্সট থেকে যেকোনো অর্থবোধক শব্দ তৈরি হতে পারে এবং Hill সাইফারে P × K mod 26 ম্যাট্রিক্স গুণন কীভাবে কাজ করে তা দেখুন।'
              : 'Explore Slide 34’s clickable 4×4 Hill matrix multiplication (with K⁻¹ inverse decryption), or prove why a One-Time Pad cannot be cracked mathematically.'}
          </p>
        </div>

        <div className="flex gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => setTab('hill')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === 'hill'
                ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Hill 4×4 Matrix (Slides 33–34)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('otp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === 'otp'
                ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            <LockOpen className="w-3.5 h-3.5" />
            <span>One-Time Pad Proof (Slide 32)</span>
          </button>
        </div>
      </div>

      {tab === 'hill' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={hillText}
              onChange={(e) => setHillText(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
            />
            <button
              type="button"
              onClick={() => {
                setHillText(hillData.result);
                setHillMode((m) => (m === 'encrypt' ? 'decrypt' : 'encrypt'));
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>{hillMode === 'encrypt' ? 'Decrypt Result via K⁻¹' : 'Re-Encrypt via K'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHillText('code is ready');
                setHillMode('encrypt');
                setSelectedCell({ r: 0, c: 0 });
              }}
              className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold cursor-pointer"
            >
              Slide 34 Preset (&quot;code is ready&quot;)
            </button>
          </div>

          {hillData.paddingAdded > 0 && (
            <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
              Block Padding Rule: Padded with {hillData.paddingAdded} bogus &apos;z&apos; →{' '}
              <span className="font-mono">&quot;{hillData.paddedText}&quot;</span> (even 4-char rows!)
            </div>
          )}

          {/* 3-Matrix Display: Input * Key = Output */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 items-start font-mono text-xs">
            {/* Matrix P (or C) */}
            <div className="p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-1.5">
              <div className="font-sans font-black text-neutral-700 dark:text-neutral-200">
                1. {hillMode === 'encrypt' ? 'Plaintext Matrix P' : 'Ciphertext Matrix C'} ({hillData.inMatrix.length}×4)
              </div>
              <div className="space-y-1">
                {hillData.inMatrix.map((row, r) => (
                  <div
                    key={r}
                    className={`grid grid-cols-4 gap-1 p-1 rounded-lg ${
                      r === activeR ? 'bg-amber-500/15 ring-1 ring-amber-500' : ''
                    }`}
                  >
                    {row.map((val, c) => (
                      <div key={c} className="text-center py-1 rounded bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                        <span className="font-bold">{String(val).padStart(2, '0')}</span>
                        <span className="block text-[9px] text-neutral-400">
                          {ALPHABET[val]}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Matrix K (or K^-1) */}
            <div className="p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-1.5">
              <div className="font-sans font-black text-neutral-700 dark:text-neutral-200">
                2. {hillMode === 'encrypt' ? 'Invertible Key Matrix K' : 'Inverse Key Matrix K⁻¹'} (4×4)
              </div>
              <div className="grid grid-cols-4 gap-1">
                {hillData.keyMatrix.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`text-center py-1 rounded border ${
                        c === activeC
                          ? 'bg-sky-500/15 border-sky-500 font-bold text-sky-700 dark:text-sky-300'
                          : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {String(val).padStart(2, '0')}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Matrix C (clickable) */}
            <div className="p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 space-y-1.5">
              <div className="font-sans font-black text-indigo-700 dark:text-indigo-300">
                3. Output Matrix (Click any cell to inspect!)
              </div>
              <div className="space-y-1">
                {hillData.outMatrix.map((row, r) => (
                  <div key={r} className="grid grid-cols-4 gap-1">
                    {row.map((val, c) => {
                      const isSel = r === activeR && c === activeC;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setSelectedCell({ r, c })}
                          className={`text-center py-1 rounded-lg border cursor-pointer transition-all ${
                            isSel
                              ? 'bg-indigo-600 text-white border-indigo-500 scale-105'
                              : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 hover:border-indigo-400'
                          }`}
                        >
                          <span className="font-black">{String(val).padStart(2, '0')}</span>
                          <span className={`block text-[9px] font-bold ${isSel ? 'text-indigo-100' : 'text-indigo-600 dark:text-indigo-400'}`}>
                            {z26ToChar(val, hillMode === 'encrypt')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="pt-1 font-bold text-right text-indigo-700 dark:text-indigo-300">
                Output: {hillData.result}
              </div>
            </div>
          </div>

          {/* Dot Product Breakdown */}
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-xs space-y-1.5">
            <div className="font-mono font-bold text-neutral-800 dark:text-neutral-100">
              Cell [{activeR + 1},{activeC + 1}] = ({dotTerms.join(' + ')}) mod 26 = {dotSum} mod 26 ={' '}
              <span className="text-indigo-600 dark:text-indigo-400 font-black">
                {mod26(dotSum)} ({z26ToChar(dotSum, hillMode === 'encrypt')})
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-500" />
              <span>
                Math Verification Note: Multiplying &quot;codeisreadyz&quot; by Slide 34’s matrix K computes exact ciphertext <strong className="font-mono">OHKNIHGHFISS</strong> (so decrypting by K⁻¹ restores exact &quot;codeisreadyz&quot;; Slide 34 printed textbook erratum <span className="font-mono">OHKNIHGKLISS</span>).
                {MATRIX_NAMES.length === 3 ? '' : ''}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-2">
              <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                1. Alice’s Secret Message + Random Pad
              </div>
              <input
                type="text"
                maxLength={5}
                value={secretWord}
                onChange={(e) => setSecretWord(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-sm uppercase"
              />
              <div className="flex gap-1.5">
                {normalizedPad.map((val, idx) => (
                  <input
                    key={idx}
                    type="number"
                    min={0}
                    max={25}
                    value={val}
                    onChange={(e) => {
                      const next = [...padKeys];
                      next[idx] = Number(e.target.value) || 0;
                      setPadKeys(next);
                    }}
                    className="w-12 px-1.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs text-center"
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setPadKeys(
                    cleanSecret.split('').map((_, i) => (i * 11 + cleanSecret.charCodeAt(i) + 5) % 26)
                  )
                }
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer"
              >
                Sample New Random Keys (Slide 32)
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2 text-center flex flex-col justify-center">
              <div className="text-xs font-black text-amber-700 dark:text-amber-300">
                2. Transmitted Ciphertext
              </div>
              <div className="font-mono text-3xl font-black tracking-widest text-amber-600 dark:text-amber-400">
                {otpCipher}
              </div>
              <p className="text-[11px] text-neutral-500">
                Eve intercepts &quot;{otpCipher}&quot; and tries EVERY key in the universe...
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
              <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                3. Why Eve Still Sees Zero Clues!
              </div>
              <label className="text-[10px] font-bold text-neutral-500 block">
                Pick ANY completely different word of length {cleanSecret.length}:
              </label>
              <input
                type="text"
                maxLength={cleanSecret.length}
                value={fakePlaintext}
                onChange={(e) => setFakePlaintext(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-sm uppercase"
              />
              <div className="p-2 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-[11px]">
                <span className="text-neutral-400 block text-[10px]">
                  Valid Equilikely Pad for &quot;{cleanFake.toUpperCase()}&quot;:
                </span>
                <span className="font-black text-emerald-600 dark:text-emerald-400">
                  [{fakePad.map((v) => String(v).padStart(2, '0')).join(', ')}] → {otpCipher}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300">
            <strong>Perfect Secrecy Proof (Slide 32):</strong> Because ANY word like &quot;{cleanFake.toUpperCase()}&quot; can produce the exact same ciphertext &quot;{otpCipher}&quot; under a valid random pad, brute force learns <strong>nothing</strong>! Yet commercial deployment fails due to generating massive random pads + the mammoth key-distribution problem.
          </div>
        </div>
      )}
    </div>
  );
};

export default OtpAndHillMatrixLab;
