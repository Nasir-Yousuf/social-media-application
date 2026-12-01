import React, { useState, useEffect } from 'react';
import { Play, StepForward, RotateCcw, ArrowDown, Repeat } from 'lucide-react';
import { autokeyStepwise, vigenereStepwise } from '../../utils/cipherAndHashLab';

export const PolyalphabeticStreamLab = ({ lang = 'both' }) => {
  const [cipherType, setCipherType] = useState('autokey'); // 'autokey' | 'vigenere'
  const [opMode, setOpMode] = useState('encrypt');
  const [plaintext, setPlaintext] = useState('Attack is today');
  const [autokeySeed, setAutokeySeed] = useState(12); // Slide 20: k1 = 12 -> MTMTCMSALHRDY
  const [vigKeyword, setVigKeyword] = useState('PASCAL'); // Slide 30: She is listening + PASCAL -> HHWKSWXSLGNTCG
  const [cursor, setCursor] = useState(99);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeData =
    cipherType === 'autokey'
      ? autokeyStepwise(plaintext || 'Attack is today', autokeySeed, opMode)
      : vigenereStepwise(plaintext || 'She is listening', vigKeyword || 'PASCAL', opMode);

  const rows = activeData.rows;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => {
      if (cursor < rows.length) {
        setCursor((c) => c + 1);
      } else {
        setIsPlaying(false);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [isPlaying, cursor, rows.length]);

  const switchCipher = (type) => {
    setIsPlaying(false);
    setCipherType(type);
    setOpMode('encrypt');
    setPlaintext(type === 'autokey' ? 'Attack is today' : 'She is listening');
    setCursor(99);
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              One-to-Many Polyalphabetic Stream
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 11 · Slides 18–23, 29–31</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Autokey Chained Subkeys vs. Vigenère Repeating Keyword
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'Autokey-তে আগের অক্ষর নিজেই পরের অক্ষরের সাব-কী হয়, আর Vigenère-এ কী-ওয়ার্ড বারবার পুনরাবৃত্তি হয়—ফলে একই অক্ষর প্রতিবার ভিন্ন সাইফারটেক্সটে বদলায়!'
              : 'Watch plaintext characters cascade into Autokey subkeys (turning all 3 "a"s into M, T, D) or tile "PASCAL" across "She is listening".'}
          </p>
        </div>

        <div className="flex gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => switchCipher('autokey')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              cipherType === 'autokey'
                ? 'bg-white dark:bg-neutral-800 text-teal-600 dark:text-teal-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            Autokey (Slides 19–23)
          </button>
          <button
            type="button"
            onClick={() => switchCipher('vigenere')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              cipherType === 'vigenere'
                ? 'bg-white dark:bg-neutral-800 text-teal-600 dark:text-teal-400 shadow-xs'
                : 'text-neutral-500'
            }`}
          >
            Vigenère (Slides 29–31)
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            {opMode === 'encrypt' ? 'Plaintext:' : 'Ciphertext:'}
          </label>
          <input
            type="text"
            value={plaintext}
            onChange={(e) => {
              setPlaintext(e.target.value);
              setCursor(99);
            }}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
          />
        </div>

        <div className="md:col-span-4">
          {cipherType === 'autokey' ? (
            <>
              <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                Initial Subkey k₁ ({autokeySeed} on Slide 20):
              </label>
              <input
                type="number"
                min={0}
                max={25}
                value={autokeySeed}
                onChange={(e) => setAutokeySeed(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm"
              />
            </>
          ) : (
            <>
              <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                Repeating Keyword (e.g. PASCAL):
              </label>
              <input
                type="text"
                value={vigKeyword}
                onChange={(e) => setVigKeyword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-sm uppercase"
              />
            </>
          )}
        </div>

        <div className="md:col-span-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              const nextMode = opMode === 'encrypt' ? 'decrypt' : 'encrypt';
              setPlaintext(activeData.result);
              setOpMode(nextMode);
              setCursor(99);
            }}
            className="flex-1 px-2.5 py-2 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{opMode === 'encrypt' ? 'Flip→Dec' : 'Flip→Enc'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCursor(1);
              setIsPlaying(true);
            }}
            className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
            title="Animate Key Stream"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCursor((c) => (c >= rows.length ? 1 : c + 1));
            }}
            className="px-2.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 cursor-pointer"
            title="Step"
          >
            <StepForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCursor(rows.length);
            }}
            className="px-2.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 cursor-pointer"
            title="Show All"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Matrix Table matching Slides 21 & 30 */}
      <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full text-center font-mono text-xs border-collapse">
          <tbody>
            <tr className="bg-neutral-100 dark:bg-neutral-900">
              <td className="p-2 text-left font-sans font-black text-[11px] text-neutral-500">
                {opMode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
              </td>
              {rows.map((r, i) => (
                <td
                  key={`in-${i}`}
                  className={`p-2 font-black border-l border-neutral-200 dark:border-neutral-800 ${
                    r.inputChar.toLowerCase() === 'a' || r.inputChar.toLowerCase() === 's'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : ''
                  }`}
                >
                  {r.inputChar}
                </td>
              ))}
            </tr>
            <tr className="border-t border-neutral-200 dark:border-neutral-800">
              <td className="p-2 text-left font-sans font-bold text-[11px] text-neutral-400">
                In Val
              </td>
              {rows.map((r, i) => (
                <td key={`iv-${i}`} className="p-1.5 border-l border-neutral-200 dark:border-neutral-800">
                  {String(r.inVal).padStart(2, '0')}
                </td>
              ))}
            </tr>
            <tr className="border-t border-neutral-200 dark:border-neutral-800 bg-teal-500/5">
              <td className="p-2 text-left font-sans font-black text-[11px] text-teal-700 dark:text-teal-300">
                Key Stream {cipherType === 'autokey' ? '(k₁, P₁...)' : '(Repeat)'}
              </td>
              {rows.map((r, i) => (
                <td
                  key={`ks-${i}`}
                  className={`p-1.5 border-l border-neutral-200 dark:border-neutral-800 font-bold ${
                    i === 0 && cipherType === 'autokey'
                      ? 'bg-teal-500 text-white'
                      : 'text-teal-700 dark:text-teal-300'
                  } ${i + 1 > cursor ? 'opacity-20' : ''}`}
                >
                  {cipherType === 'vigenere' ? `${r.keyChar}(${String(r.kVal).padStart(2, '0')})` : String(r.subkey).padStart(2, '0')}
                </td>
              ))}
            </tr>
            <tr className="border-t border-neutral-200 dark:border-neutral-800">
              <td className="p-2 text-left font-sans font-bold text-[11px] text-neutral-400">
                Out Val
              </td>
              {rows.map((r, i) => (
                <td
                  key={`ov-${i}`}
                  className={`p-1.5 border-l border-neutral-200 dark:border-neutral-800 ${
                    i + 1 > cursor ? 'opacity-20' : ''
                  }`}
                >
                  {String(r.outVal).padStart(2, '0')}
                </td>
              ))}
            </tr>
            <tr className="border-t border-neutral-200 dark:border-neutral-800 bg-indigo-500/10">
              <td className="p-2 text-left font-sans font-black text-[11px] text-indigo-700 dark:text-indigo-300">
                {opMode === 'encrypt' ? 'Ciphertext' : 'Plaintext'}
              </td>
              {rows.map((r, i) => (
                <td
                  key={`out-${i}`}
                  className={`p-2 font-black border-l border-neutral-200 dark:border-neutral-800 text-indigo-600 dark:text-indigo-400 ${
                    i + 1 > cursor ? 'opacity-20' : ''
                  }`}
                >
                  {r.outChar}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-xs">
        <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
          <ArrowDown className="w-4 h-4 text-teal-500 shrink-0" />
          <span>
            {cipherType === 'autokey'
              ? 'Slide 21 Note: Watch the highlighted "a"s in "attack is today" turn into M, T, and D — frequency analysis cannot crack repeated letters!'
              : 'Slide 30 Note: "PASCAL" (15, 00, 18, 02, 00, 11) tiles repeatedly across every block of 6 letters.'}
          </span>
        </div>
        <div className="font-mono text-base font-black text-indigo-600 dark:text-indigo-400">
          {activeData.result.slice(0, cursor)}
        </div>
      </div>
    </div>
  );
};

export default PolyalphabeticStreamLab;
