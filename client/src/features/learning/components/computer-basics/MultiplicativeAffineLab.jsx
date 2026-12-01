import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ArrowRight, KeyRound } from 'lucide-react';
import {
  ALPHABET,
  Z26_STAR,
  Z26_INVERSES,
  multiplicativeStepwise,
  affineStepwise,
} from '../../utils/cipherAndHashLab';

export const MultiplicativeAffineLab = ({ lang = 'both' }) => {
  const [labMode, setLabMode] = useState('affine'); // 'multiplicative' | 'affine'
  const [text, setText] = useState('hello');
  const [k1, setK1] = useState(7); // Default from Slides 12 & 16!
  const [k2, setK2] = useState(2); // Default from Slide 16 ("ZEBBW")
  const [opMode, setOpMode] = useState('encrypt');

  const multData = multiplicativeStepwise(text || 'hello', k1, opMode);
  const affineData = affineStepwise(text || 'hello', k1, k2, opMode);
  const isValidK1 = k1 in Z26_INVERSES;

  // Collision check over all 26 letters when multiplying by k1!
  const seenOutputs = new Map();
  let collisionExample = null;
  ALPHABET.split('').forEach((ch, idx) => {
    const out = (idx * k1) % 26;
    if (seenOutputs.has(out) && !collisionExample) {
      collisionExample = {
        a: seenOutputs.get(out),
        b: `${ch}(${idx})`,
        out: `${ALPHABET[out].toUpperCase()}(${out})`,
      };
    }
    if (!seenOutputs.has(out)) seenOutputs.set(out, `${ch}(${idx})`);
  });

  const activeData = labMode === 'multiplicative' ? multData : affineData;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Z₂₆* Inverse &amp; 2-Stage Affine Machine
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 11 · Slides 11–17</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Multiplicative Collision Proof &amp; Affine Cipher Pair (k₁, k₂)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কেন মাল্টিপ্লিকেটিভ কী শুধু Z26* সেটের ১২টি মান হতে পারে (নাহলে একাধিক অক্ষর এক হয়ে যায়!) এবং কীভাবে Affine সাইফার দুটি ধাপ মিলিয়ে ৩১২টি কী তৈরি করে তা পরীক্ষা করুন।'
              : 'Test an invalid key like k₁=2 to witness collisions firsthand, then run Slide 12 ("XCZZU") and Slide 16 ("ZEBBW") with exact modular inverses.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => setLabMode('multiplicative')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              labMode === 'multiplicative'
                ? 'bg-white dark:bg-neutral-800 text-purple-600 dark:text-purple-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            Multiplicative (C = P·k₁)
          </button>
          <button
            type="button"
            onClick={() => setLabMode('affine')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              labMode === 'affine'
                ? 'bg-white dark:bg-neutral-800 text-purple-600 dark:text-purple-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            Affine (C = P·k₁ + k₂)
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            Text Input (try &quot;hello&quot;, &quot;XCZZU&quot;, &quot;ZEBBW&quot;):
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
          />
        </div>

        <div className="md:col-span-3">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            Multiplicative Key k₁ (0–25):
          </label>
          <select
            value={k1}
            onChange={(e) => setK1(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-xs cursor-pointer"
          >
            <optgroup label="Valid Z₂₆* Keys (12 Invertible Coprimes)">
              {Z26_STAR.map((v) => (
                <option key={v} value={v}>
                  k₁ = {v} (inverse k₁⁻¹ = {Z26_INVERSES[v]})
                </option>
              ))}
            </optgroup>
            <optgroup label="Test Invalid Non-Invertible Keys!">
              {[2, 4, 6, 8, 10, 12, 13, 14].map((v) => (
                <option key={v} value={v}>
                  k₁ = {v} (INVALID — causes collision!)
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {labMode === 'affine' && (
          <div className="md:col-span-2">
            <label className="text-[11px] font-bold text-neutral-500 block mb-1">
              Additive k₂ ({k2}):
            </label>
            <input
              type="range"
              min={0}
              max={25}
              value={k2}
              onChange={(e) => setK2(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>
        )}

        <div className={`${labMode === 'affine' ? 'md:col-span-3' : 'md:col-span-5'} flex gap-1.5`}>
          <button
            type="button"
            onClick={() => setOpMode('encrypt')}
            className={`flex-1 py-2 rounded-xl text-xs font-black border cursor-pointer ${
              opMode === 'encrypt'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
            }`}
          >
            Encrypt
          </button>
          <button
            type="button"
            onClick={() => setOpMode('decrypt')}
            className={`flex-1 py-2 rounded-xl text-xs font-black border cursor-pointer ${
              opMode === 'decrypt'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
            }`}
          >
            Decrypt
          </button>
          <button
            type="button"
            onClick={() => {
              setText('hello');
              setK1(7);
              setK2(2);
              setOpMode('encrypt');
            }}
            className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-bold cursor-pointer"
          >
            Slide Preset
          </button>
        </div>
      </div>

      {/* Collision / Key Domain Banner */}
      <div
        className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
          isValidK1
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
            : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
        }`}
      >
        {isValidK1 ? (
          <>
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
            <div>
              <strong>k₁ = {k1} is valid in Z₂₆*!</strong> Its unique inverse is{' '}
              <strong className="font-mono">{Z26_INVERSES[k1]}</strong> because{' '}
              <span className="font-mono">
                ({k1} × {Z26_INVERSES[k1]}) mod 26 = {(k1 * Z26_INVERSES[k1]) % 26} = 1
              </span>
              . {labMode === 'affine' && `Total Affine key pairs = 12 × 26 = 312 (Slide 14).`}
            </div>
          </>
        ) : (
          <>
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <div>
              <strong>COLLISION ALERT (Why Z₂₆* Excludes k₁ = {k1})!</strong> Both{' '}
              <span className="font-mono font-bold">{collisionExample?.a}</span> and{' '}
              <span className="font-mono font-bold">{collisionExample?.b}</span> collapse to{' '}
              <span className="font-mono font-bold">{collisionExample?.out}</span>! Decryption becomes impossible because gcd({k1}, 26) ≠ 1.
            </div>
          </>
        )}
      </div>

      {/* Pipeline Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300">
              <th className="p-2 text-left rounded-tl-xl">Input Char</th>
              <th className="p-2 text-left">Value</th>
              {labMode === 'affine' && (
                <th className="p-2 text-left">
                  Stage 1 ({opMode === 'encrypt' ? `T = P×${k1} mod 26` : `T = C−${k2} mod 26`})
                </th>
              )}
              <th className="p-2 text-left">
                {labMode === 'multiplicative'
                  ? opMode === 'encrypt'
                    ? `× ${k1} mod 26`
                    : `× ${Z26_INVERSES[k1] ?? '?'} (k⁻¹) mod 26`
                  : opMode === 'encrypt'
                    ? `Stage 2 (T+${k2} mod 26)`
                    : `Stage 2 (T×${Z26_INVERSES[k1] ?? '?'} mod 26)`}
              </th>
              <th className="p-2 text-left rounded-tr-xl">Output</th>
            </tr>
          </thead>
          <tbody>
            {activeData.rows.map((r, i) => (
              <tr
                key={`${r.inputChar}-${i}`}
                className="border-t border-neutral-200 dark:border-neutral-800"
              >
                <td className="p-2 font-bold">{r.inputChar}</td>
                <td className="p-2">{String(r.inVal).padStart(2, '0')}</td>
                {labMode === 'affine' && (
                  <td className="p-2 text-indigo-600 dark:text-indigo-400">
                    T = {String(r.intermediate).padStart(2, '0')}
                  </td>
                )}
                <td className="p-2 flex items-center gap-1">
                  <ArrowRight className="w-3 h-3 text-neutral-400" />
                  <span>{String(r.outVal).padStart(2, '0')}</span>
                </td>
                <td className="p-2 font-black text-purple-600 dark:text-purple-400">
                  {r.outChar}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Output Summary */}
      <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-neutral-600 dark:text-neutral-300">
          <KeyRound className="w-4 h-4 text-purple-500" />
          <span>
            {opMode === 'encrypt' ? 'Encrypted Ciphertext:' : 'Decrypted Plaintext:'}
          </span>
        </div>
        <span className="font-mono text-lg font-black text-purple-600 dark:text-purple-400 tracking-wider">
          {activeData.result || '—'}
        </span>
      </div>
    </div>
  );
};

export default MultiplicativeAffineLab;
