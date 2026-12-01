import React, { useState } from 'react';
import {
  ScanBarcode,
  FileText,
  Landmark,
  CheckCircle2,
  Droplets,
} from 'lucide-react';

const BARCODE_PRESETS = [
  { code: '890123456789', item: 'Notebook (A4 200 Pages)', price: '$3.50', bars: [2, 1, 3, 1, 2, 2, 1, 4, 1, 2, 1, 3] },
  { code: '049000028904', item: 'Wireless Optical Mouse', price: '$18.00', bars: [1, 3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 2] },
];

export const OpticalRecognitionLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('omr'); // 'barcode' | 'omr' | 'ocr' | 'micr'
  const [barcodeIdx, setBarcodeIdx] = useState(0);

  // OMR Bubble Sheet State
  const ANSWER_KEY = { q1: 'B', q2: 'C', q3: 'A' };
  const [omrBubbles, setOmrBubbles] = useState({ q1: 'B', q2: 'A', q3: 'A' });

  // OCR State
  const [ocrScanned, setOcrScanned] = useState(false);

  // MICR Coffee Stain Test
  const [hasCoffeeStain, setHasCoffeeStain] = useState(false);

  const omrScore = Object.keys(ANSWER_KEY).reduce(
    (sum, q) => (omrBubbles[q] === ANSWER_KEY[q] ? sum + 1 : sum),
    0
  );

  const bc = BARCODE_PRESETS[barcodeIdx];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              Interactive Direct-Entry Capture Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 04 · Lesson 21</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Optical &amp; Magnetic Data Capture: Barcode, OMR, OCR &amp; MICR
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'বারকোড লেজার, পরীক্ষার OMR শিট মূল্যায়ন, OCR টেক্সট রূপান্তর ও ব্যাংকের MICR কালি পরীক্ষা করুন।'
              : 'Test Barcode lasers, grade an OMR bubble sheet, convert scans with OCR, and spill coffee on a MICR check!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          {[
            { id: 'omr', label: 'OMR Grader' },
            { id: 'barcode', label: 'Barcode Laser' },
            { id: 'ocr', label: 'OCR Text' },
            { id: 'micr', label: 'MICR Cheque' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                tab === t.id ? 'bg-indigo-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'omr' && (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400">
              OMR Infrared Beam Scanner (Detects Reduced Light Reflection)
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-300">
              Auto-Score: {omrScore} / 3
            </span>
          </div>

          <div className="space-y-2.5">
            {['q1', 'q2', 'q3'].map((q, idx) => (
              <div key={q} className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-neutral-300">
                  Question {idx + 1} (Key: {ANSWER_KEY[q]})
                </span>
                <div className="flex items-center gap-2">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const filled = omrBubbles[q] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setOmrBubbles((prev) => ({ ...prev, [q]: opt }))}
                        className={`w-8 h-8 rounded-full border-2 font-mono text-xs font-black cursor-pointer transition-all ${
                          filled
                            ? 'bg-neutral-200 text-black border-white scale-105'
                            : 'bg-black text-neutral-400 border-neutral-700 hover:border-neutral-500'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                  <span className={`text-xs font-bold ml-2 ${omrBubbles[q] === ANSWER_KEY[q] ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {omrBubbles[q] === ANSWER_KEY[q] ? '✓' : '✗'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'barcode' && (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
              <ScanBarcode className="w-4 h-4" /> Photoelectric UPC Barcode Scanner
            </span>
            <div className="flex gap-1.5">
              {BARCODE_PRESETS.map((p, i) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => setBarcodeIdx(i)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    barcodeIdx === i ? 'bg-sky-600 text-white' : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  Product #{i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white text-black flex flex-col items-center space-y-2 relative overflow-hidden">
            <div className="h-0.5 w-full bg-rose-500/80 shadow-sm shadow-rose-500 animate-pulse" />
            <div className="flex items-stretch h-16 gap-1">
              {bc.bars.map((w, i) => (
                <div
                  key={i}
                  className={i % 2 === 0 ? 'bg-black' : 'bg-white'}
                  style={{ width: `${w * 6}px` }}
                />
              ))}
            </div>
            <div className="font-mono text-xs tracking-widest font-bold">{bc.code}</div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono flex justify-between">
            <span className="text-emerald-400">Decoded Item: {bc.item}</span>
            <span className="text-amber-300 font-bold">Price: {bc.price}</span>
          </div>
        </div>
      )}

      {tab === 'ocr' && (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> OCR: Image Pixels → Editable Unicode Text
            </span>
            <button
              type="button"
              onClick={() => setOcrScanned((v) => !v)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold cursor-pointer"
            >
              {ocrScanned ? 'Show Raw Bitmap Scan' : 'Run OCR Character Recognition'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
              <div className="text-[10px] uppercase font-mono text-neutral-400">1. Flatbed Scanner Bitmap</div>
              <div className="p-3 rounded-lg bg-neutral-800/70 font-serif italic text-neutral-300 select-none">
                "Chapter 4: Computer Input Devices" (Frozen Image Pixels — Cannot Copy/Search)
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/40 space-y-1.5">
              <div className="text-[10px] uppercase font-mono text-emerald-400">2. OCR Digital Output</div>
              {ocrScanned ? (
                <div className="p-3 rounded-lg bg-black font-mono text-emerald-300 select-text">
                  Chapter 4: Computer Input Devices [Editable &amp; Searchable Text ✓]
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-black/50 text-neutral-500 font-mono">
                  Click "Run OCR" to recognize letter shapes...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'micr' && (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-teal-400 flex items-center gap-1.5">
              <Landmark className="w-4 h-4" /> MICR Bank Cheque Reader (Iron Oxide Magnetic Ink)
            </span>
            <button
              type="button"
              onClick={() => setHasCoffeeStain((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                hasCoffeeStain
                  ? 'bg-amber-700/40 border-amber-500 text-amber-200'
                  : 'bg-neutral-900 border-neutral-700 text-neutral-300'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{hasCoffeeStain ? 'Remove Coffee Stain' : 'Spill Coffee Over Cheque'}</span>
            </button>
          </div>

          <div className="relative p-5 rounded-xl bg-amber-50 text-neutral-900 border-2 border-amber-300 font-mono space-y-3 overflow-hidden">
            <div className="flex justify-between text-xs font-bold">
              <span>CLEARFEED NATIONAL BANK</span>
              <span>CHEQUE #004821</span>
            </div>
            <div className="text-sm font-black tracking-widest pt-3 border-t border-amber-300/80">
              ⑆021000021⑆ ⑈884920144⑈ 004821
            </div>
            {hasCoffeeStain && (
              <div className="absolute right-12 bottom-1 w-28 h-16 rounded-full bg-amber-900/75 blur-[1px] pointer-events-none flex items-center justify-center text-[10px] font-bold text-amber-100">
                Coffee Stain!
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Magnetic Head Result:</strong> <code>021000021 - 884920144</code> read with 100% accuracy! Even with coffee stains, magnetized iron oxide ink passes cleanly.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpticalRecognitionLab;
