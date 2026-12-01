import React, { useState } from 'react';
import {
  Printer,
  Monitor,
  Smartphone,
  Power,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

const DEVICES = [
  { id: 'printer', name: 'Laser Printer', category: 'hard', survivesBlackout: true, desc: 'Permanent toner fused onto physical paper.' },
  { id: 'monitor', name: 'OLED Monitor', category: 'soft', survivesBlackout: false, desc: 'Transient glowing pixels that vanish when power cuts.' },
  { id: 'touchscreen', name: 'Smartphone Touchscreen', category: 'hybrid', survivesBlackout: false, desc: 'Hybrid I/O: detects finger touch (Input) & displays UI (Output).' },
  { id: 'headset', name: 'VoIP Audio Headset', category: 'hybrid', survivesBlackout: false, desc: 'Hybrid I/O: Microphone (Input) + Earphone Speakers (Output).' },
  { id: 'plotter', name: 'Architectural Plotter', category: 'hard', survivesBlackout: true, desc: 'Draws permanent blueprints onto large paper sheets.' },
  { id: 'nic', name: 'Network Card (NIC) / Modem', category: 'hybrid', survivesBlackout: false, desc: 'Hybrid I/O: transmits uploads (Out) & receives packets (In).' },
];

export const HardVsSoftCopyLab = ({ lang = 'both' }) => {
  const [powerOn, setPowerOn] = useState(true);
  const [guesses, setGuesses] = useState({});

  const correctCount = DEVICES.reduce(
    (sum, d) => (guesses[d.id] === d.category ? sum + 1 : sum),
    0
  );

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              Interactive Output &amp; Hybrid I/O Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 05 · Lesson 23</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Hard Copy vs. Soft Copy Blackout Test &amp; Hybrid I/O Classifier
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'বিদ্যুৎ বন্ধ করে দেখুন কোন আউটপুট টিকে থাকে (হার্ড কপি) আর কোনটি গায়েব হয়ে যায় (সফট কপি)!'
              : 'Toggle the blackout switch to see what survives without electricity, and classify Hybrid I/O hardware!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPowerOn((p) => !p)}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
            powerOn ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{powerOn ? 'Simulate Power Cut' : 'Restore Electricity'}</span>
        </button>
      </div>

      {/* Blackout Simulation Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border-2 border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/20 space-y-2">
          <div className="flex items-center justify-between text-xs font-black text-amber-700 dark:text-amber-300">
            <span className="flex items-center gap-1.5"><Printer className="w-4 h-4" /> Hard Copy (Paper)</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px]">
              100% Visible ✓
            </span>
          </div>
          <p className="text-xs text-neutral-700 dark:text-neutral-300">
            Printed essay stays physically readable even in total blackout!
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border-2 transition-all space-y-2 ${
            powerOn
              ? 'border-sky-500/40 bg-sky-50/60 dark:bg-sky-950/20'
              : 'border-neutral-800 bg-neutral-950 text-neutral-500'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-black">
            <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
              <Monitor className="w-4 h-4" /> Soft Copy (Screen)
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] ${powerOn ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300' : 'bg-rose-500/20 text-rose-400'}`}>
              {powerOn ? 'Glowing Live' : 'BLACK SCREEN!'}
            </span>
          </div>
          <p className="text-xs">
            {powerOn ? 'Dynamic pixels & 144 FPS video running smoothly.' : 'Electricity lost — soft copy output vanished instantly!'}
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border-2 transition-all space-y-2 ${
            powerOn
              ? 'border-violet-500/40 bg-violet-50/60 dark:bg-violet-950/20'
              : 'border-neutral-800 bg-neutral-950 text-neutral-500'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-black">
            <span className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400">
              <Smartphone className="w-4 h-4" /> Hybrid I/O
            </span>
            <span className="text-[10px] font-mono">Input + Output</span>
          </div>
          <p className="text-xs">
            Touchscreen reads finger taps (Input) &amp; draws pixels (Output) in one panel!
          </p>
        </div>
      </div>

      {/* Classifier Drill */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-neutral-700 dark:text-neutral-300">
          <span>Quick Classification Drill: Hard Copy vs. Soft Copy vs. Hybrid I/O</span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400">Score: {correctCount}/{DEVICES.length}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEVICES.map((d) => {
            const picked = guesses[d.id];
            const isRight = picked === d.category;
            return (
              <div key={d.id} className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-neutral-900 dark:text-neutral-100">
                  <span>{d.name}</span>
                  {picked && (isRight ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />)}
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                  {[
                    { k: 'hard', l: 'Hard Copy' },
                    { k: 'soft', l: 'Soft Copy' },
                    { k: 'hybrid', l: 'Hybrid I/O' },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => setGuesses((prev) => ({ ...prev, [d.id]: opt.k }))}
                      className={`py-1 rounded-lg border cursor-pointer ${
                        picked === opt.k
                          ? opt.k === d.category
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-rose-600 text-white border-rose-500'
                          : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HardVsSoftCopyLab;
