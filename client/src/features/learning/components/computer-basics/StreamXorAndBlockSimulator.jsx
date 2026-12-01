import React, { useState, useEffect } from 'react';
import {
  Play,
  StepForward,
  RotateCcw,
  Binary,
  Blocks,
  ArrowDown,
  CheckCircle2,
} from 'lucide-react';

// Slide 47 exact 17-bit example
const DEFAULT_BITS = '10011011110100001';
const DEFAULT_STREAM_PATTERN = '10';

// Slide 48 exact quote
const DEFAULT_BLOCK_TEXT = 'The only thing we have to fear is fear itself';

export const StreamXorAndBlockSimulator = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('stream'); // 'stream' | 'block'

  // TAB 1: Stream XOR State
  const [plainBits, setPlainBits] = useState(DEFAULT_BITS);
  const [keyPattern, setKeyPattern] = useState(DEFAULT_STREAM_PATTERN);
  const [bitCursor, setBitCursor] = useState(0);
  const [isDecryptPass, setIsDecryptPass] = useState(false);
  const [isPlayingXor, setIsPlayingXor] = useState(false);

  // TAB 2: Block Cipher Slicer & Padding State
  const [blockInput, setBlockInput] = useState(DEFAULT_BLOCK_TEXT);
  const [blockSize, setBlockSize] = useState(8);
  const [blockStage, setBlockStage] = useState(3); // 0 raw, 1 strip spaces, 2 slice+pad, 3 transform blocks

  const sanitizedBits = (plainBits || '1001').replace(/[^01]/g, '') || '1001';
  const sanitizedKey = (keyPattern || '10').replace(/[^01]/g, '') || '10';
  const keystream = sanitizedBits
    .split('')
    .map((_, idx) => sanitizedKey[idx % sanitizedKey.length])
    .join('');

  const xorBits = (a, b) =>
    a
      .split('')
      .map((bit, idx) => (bit === b[idx] ? '0' : '1'))
      .join('');

  const cipherBits = xorBits(sanitizedBits, keystream);
  const recoveredBits = xorBits(cipherBits, keystream);

  useEffect(() => {
    if (!isPlayingXor) return;
    const timer = setTimeout(() => {
      if (bitCursor < sanitizedBits.length) {
        setBitCursor((c) => c + 1);
      } else {
        setIsPlayingXor(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [isPlayingXor, bitCursor, sanitizedBits.length]);

  const activeIdx = Math.min(Math.max(0, bitCursor - 1), sanitizedBits.length - 1);
  const inputRowBits = isDecryptPass ? cipherBits : sanitizedBits;
  const outputRowBits = isDecryptPass ? recoveredBits : cipherBits;

  // Block Cipher Logic (Slide 48)
  const modifiedPlain = (blockInput || DEFAULT_BLOCK_TEXT).replace(/\s+/g, '');
  const rawBlocks = [];
  for (let i = 0; i < modifiedPlain.length; i += blockSize) {
    rawBlocks.push(modifiedPlain.slice(i, i + blockSize));
  }
  const paddedBlocks = rawBlocks.map((blk) => {
    if (blk.length === blockSize) return { raw: blk, pad: '' };
    const need = blockSize - blk.length;
    const padStr = need === 4 && blk === 'self' ? 'Xend' : 'X'.repeat(need);
    return { raw: blk, pad: padStr };
  });
  const transformedBlocks = paddedBlocks.map((b) =>
    (b.raw + b.pad).split('').reverse().join('')
  );

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive Modern Bit-Level Ciphers
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 08 · Slides 46–48</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            {tab === 'stream'
              ? 'Stream Cipher: Bit-by-Bit Periodic XOR Encryption & Decryption'
              : 'Block Cipher: Slicing, Padding Incomplete Blocks & Transformation'}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'আধুনিক কম্পিউটার টেক্সট, ছবি ও ভিডিওকে বিটের স্ট্রিমে রূপান্তর করে স্ট্রিম সাইফার (XOR) বা ব্লক সাইফার (Padding) দিয়ে এনক্রিপ্ট করে।'
              : 'Step through bitwise XOR logic gates bit-by-bit, or watch a sentence get padded and transformed in fixed-size blocks!'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setTab('stream')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'stream'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>Stream XOR</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('block')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'block'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <Blocks className="w-3.5 h-3.5" />
            <span>Block &amp; Padding</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: STREAM CIPHER XOR BITWISE STEPPER
         ======================================================== */}
      {tab === 'stream' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 space-y-1">
              <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
                Plaintext Bitstream (0s &amp; 1s):
              </label>
              <input
                type="text"
                value={plainBits}
                maxLength={20}
                onChange={(e) => {
                  setPlainBits(e.target.value.replace(/[^01]/g, ''));
                  setBitCursor(0);
                  setIsPlayingXor(false);
                }}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-xs font-bold text-neutral-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
                Periodic Keystream Pattern:
              </label>
              <input
                type="text"
                value={keyPattern}
                maxLength={6}
                onChange={(e) => {
                  setKeyPattern(e.target.value.replace(/[^01]/g, ''));
                  setBitCursor(0);
                }}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-xs font-bold text-neutral-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-3 flex items-end">
              <button
                type="button"
                onClick={() => {
                  setIsDecryptPass((d) => !d);
                  setBitCursor(0);
                  setIsPlayingXor(true);
                }}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  isDecryptPass
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'bg-amber-600 text-white border-amber-500'
                }`}
              >
                {isDecryptPass ? 'Mode: Decrypt (C ⊕ K)' : 'Mode: Encrypt (P ⊕ K)'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            {/* Bit Matrix */}
            <div className="overflow-x-auto space-y-2 pb-1">
              {[
                { label: isDecryptPass ? 'Ciphertext:' : 'Plaintext:', bits: inputRowBits, color: 'text-sky-300' },
                { label: 'Keystream:', bits: keystream, color: 'text-amber-300' },
                {
                  label: isDecryptPass ? 'Plaintext:' : 'Ciphertext:',
                  bits: outputRowBits,
                  color: 'text-emerald-400',
                  maskByCursor: true,
                },
              ].map((row, rIdx) => (
                <div key={rIdx} className="flex items-center gap-2 font-mono text-xs">
                  <span className="w-24 shrink-0 text-[11px] font-bold text-neutral-400">{row.label}</span>
                  <div className="flex gap-1">
                    {row.bits.split('').map((bit, bIdx) => {
                      const revealed = !row.maskByCursor || bIdx < bitCursor;
                      const isActiveBit = bIdx === activeIdx && bitCursor > 0;
                      return (
                        <span
                          key={bIdx}
                          className={`w-6 h-7 rounded flex items-center justify-center border font-black transition-all ${
                            isActiveBit
                              ? 'border-emerald-400 bg-emerald-500/25 text-white scale-110'
                              : revealed
                                ? `border-neutral-800 bg-neutral-900 ${row.color}`
                                : 'border-neutral-900 bg-black/40 text-neutral-700'
                          }`}
                        >
                          {revealed ? bit : '·'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Active XOR Logic Gate Inspector */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="font-mono text-xs space-y-1">
                <div className="text-[10px] uppercase text-emerald-400 font-bold">
                  XOR Rule (Same bits → 0, Different bits → 1)
                </div>
                {bitCursor > 0 ? (
                  <div className="text-sm font-black text-white">
                    Bit #{activeIdx + 1}:{' '}
                    <span className="text-sky-300">{inputRowBits[activeIdx]}</span> ⊕{' '}
                    <span className="text-amber-300">{keystream[activeIdx]}</span> ={' '}
                    <span className="text-emerald-400">{outputRowBits[activeIdx]}</span>
                  </div>
                ) : (
                  <div className="text-neutral-400">Press Animate or Step to watch XOR work bit-by-bit!</div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBitCursor(0);
                    setIsPlayingXor(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Animate XOR</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingXor(false);
                    setBitCursor((c) => Math.min(sanitizedBits.length, c + 1));
                  }}
                  className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>1 Bit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingXor(false);
                    setPlainBits(DEFAULT_BITS);
                    setKeyPattern(DEFAULT_STREAM_PATTERN);
                    setBitCursor(0);
                    setIsDecryptPass(false);
                  }}
                  className="p-2 rounded-xl text-neutral-400 hover:text-white cursor-pointer"
                  title="Reset to Slide 47 example"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: BLOCK CIPHER SLICER & PADDING VISUALIZER
         ======================================================== */}
      {tab === 'block' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={blockInput}
              maxLength={60}
              onChange={(e) => setBlockInput(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-xs text-neutral-900 dark:text-white"
            />
            <div className="flex items-center gap-1.5">
              {[4, 8].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBlockSize(sz)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    blockSize === sz
                      ? 'bg-indigo-600 text-white'
                      : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {sz}-Char Blocks
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-4">
            {/* Step buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                '1. Raw Plaintext',
                '2. Compact Stream',
                '3. Slice + Pad Block',
                '4. Transform Blocks',
              ].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setBlockStage(idx)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    blockStage >= idx
                      ? 'bg-indigo-600/30 border-indigo-400 text-white'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-500'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {blockStage >= 1 && (
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-xs">
                <span className="text-neutral-400 block text-[10px]">Modified Plaintext (spaces stripped):</span>
                <span className="text-sky-300 break-all">{modifiedPlain}</span>
              </div>
            )}

            {blockStage >= 2 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>
                    Chopped into equal {blockSize}-character blocks (amber = automatic Padding!):
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {paddedBlocks.map((b, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 rounded-xl bg-neutral-900 border border-indigo-500/40 font-mono text-xs"
                    >
                      <span className="text-white font-bold">{b.raw}</span>
                      {b.pad && (
                        <span className="text-amber-300 font-black bg-amber-500/20 px-1 rounded ml-0.5">
                          {b.pad}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {blockStage >= 3 && (
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-2">
                <div className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Encrypted Ciphertext Blocks (Transformed Together):</span>
                </div>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  {transformedBlocks.map((tb, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-black/60 border border-emerald-500/30 text-emerald-300 font-bold"
                    >
                      {tb}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] font-mono text-neutral-300 break-all">
                  Final Ciphertext: <strong className="text-white">{transformedBlocks.join('')}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamXorAndBlockSimulator;
