import React, { useState, useEffect } from 'react';
import {
  Gauge,
  Zap,
  Cpu,
  Activity,
} from 'lucide-react';

export const CpuSpeedMetricsLab = ({ lang = 'both' }) => {
  const [clockGhz, setClockGhz] = useState(3.5);
  const [cores, setCores] = useState(8);
  const [ipc, setIpc] = useState(4); // Instructions per clock per core
  const [hasFpu, setHasFpu] = useState(true);
  const [pulseOn, setPulseOn] = useState(false);

  // Visual clock heartbeat synced qualitatively with clockGhz
  useEffect(() => {
    const intervalMs = Math.max(140, Math.round(900 / clockGhz));
    const timer = setInterval(() => {
      setPulseOn((p) => !p);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [clockGhz]);

  const bips = (clockGhz * cores * ipc).toFixed(1);
  const mips = Math.round(clockGhz * cores * ipc * 1000).toLocaleString();
  const gflops = (clockGhz * cores * (hasFpu ? 16 : 1.5)).toFixed(1);
  const cycleNs = (1 / clockGhz).toFixed(2);

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Interactive Performance Calculator
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Lesson 13</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            CPU Clock Speed, Nanoseconds, MIPS, BIPS &amp; FLOPS Lab
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'ক্লক স্পিড (GHz), কোর সংখ্যা ও কো-প্রসেসর পরিবর্তন করে MIPS, BIPS এবং GFLOPS হিসাব দেখুন।'
              : 'Adjust Clock Speed (GHz), Cores, IPC, and FPU Coprocessor to compute live MIPS, BIPS & FLOPS!'}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono text-white shrink-0">
          <span className={`w-2.5 h-2.5 rounded-full transition-all ${pulseOn ? 'bg-amber-400 scale-125 shadow-sm shadow-amber-400' : 'bg-neutral-700'}`} />
          <span>1 Cycle = {cycleNs} ns</span>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-neutral-700 dark:text-neutral-300">Clock Speed</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">{clockGhz.toFixed(1)} GHz</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="6.0"
            step="0.5"
            value={clockGhz}
            onChange={(e) => setClockGhz(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="text-[10px] text-neutral-400">{(clockGhz * 1000).toFixed(0)} million ticks/sec</div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-neutral-700 dark:text-neutral-300">CPU Cores &amp; IPC</span>
            <span className="font-mono text-sky-600 dark:text-sky-400">{cores} Cores × {ipc} IPC</span>
          </div>
          <div className="flex gap-1.5">
            {[2, 4, 8, 16].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCores(c)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  cores === c
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                }`}
              >
                {c}C
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 4].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setIpc(v)}
                className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer border ${
                  ipc === v
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-500'
                }`}
              >
                {v} IPC
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2 flex flex-col justify-between">
          <div className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
            Math Coprocessor (Vector FPU)
          </div>
          <button
            type="button"
            onClick={() => setHasFpu((v) => !v)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              hasFpu
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
            }`}
          >
            {hasFpu ? 'FPU Hardware: ENABLED ⚡' : 'FPU Hardware: DISABLED'}
          </button>
          <div className="text-[10px] text-neutral-400">Boosts FLOPS for 3D &amp; AI decimals</div>
        </div>
      </div>

      {/* Live Readout Cards */}
      <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-sky-400 font-bold">
            <Cpu className="w-4 h-4" /> MIPS (Millions/sec)
          </div>
          <div className="text-xl font-black text-white">{mips}</div>
          <div className="text-[10px] text-neutral-400">Million Instructions Per Second</div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-bold">
            <Activity className="w-4 h-4" /> BIPS (Billions/sec)
          </div>
          <div className="text-xl font-black text-amber-300">{bips} BIPS</div>
          <div className="text-[10px] text-neutral-400">Billion Instructions Per Second</div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-bold">
            <Zap className="w-4 h-4" /> GFLOPS (Floating-Point)
          </div>
          <div className="text-xl font-black text-emerald-400">{gflops} GFLOPS</div>
          <div className="text-[10px] text-neutral-400">Scientific / AI Decimal Muscle</div>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/50 text-xs text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
        <Gauge className="w-4 h-4 text-amber-500 shrink-0" />
        <span>
          <strong>Time Scale:</strong> In 1 human eye blink (300 ms), this CPU completes roughly{' '}
          <strong className="font-mono">{(Number(bips) * 0.3).toFixed(1)} billion</strong> instructions!
        </span>
      </div>
    </div>
  );
};

export default CpuSpeedMetricsLab;
