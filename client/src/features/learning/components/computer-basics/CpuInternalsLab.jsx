import React, { useState, useEffect } from 'react';
import {
  Cpu,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Zap,
  Play,
  RotateCcw,
  Layers,
} from 'lucide-react';

const COMPAT_SCENARIOS = [
  {
    id: 'upward',
    title: 'Upward (Forward) Compatibility',
    titleBn: 'আপওয়ার্ড (ফরোয়ার্ড) সামঞ্জস্য',
    appLabel: '1998 App (Built for Intel Pentium II)',
    hwLabel: '2026 Modern Intel Core i9 CPU',
    compatible: true,
    noteEn: 'Passes! Old software written for an earlier CPU runs smoothly on newer future CPUs in the same family.',
    noteBn: 'সফল! পুরনো সিপিইউ-র জন্য তৈরি সফটওয়্যার একই পরিবারের নতুন প্রজন্মের সিপিইউ-তে অনায়াসে চলে।',
  },
  {
    id: 'downward',
    title: 'Downward (Backward) Compatibility',
    titleBn: 'ডাউনওয়ার্ড (ব্যাকওয়ার্ড) সামঞ্জস্য',
    appLabel: 'PS4 Game Disc (Legacy Software)',
    hwLabel: 'PlayStation 5 Console (New Hardware)',
    compatible: true,
    noteEn: 'Passes! Newer hardware is specifically engineered to understand and execute legacy software.',
    noteBn: 'সফল! নতুন হার্ডওয়্যার পূর্বসূরি প্রজন্মের পুরনো সফটওয়্যার বা গেম চালাতে সক্ষম হয়।',
  },
  {
    id: 'mismatch',
    title: 'Incompatible Architecture (No Compatibility)',
    titleBn: 'ভিন্ন আর্কিটেকচার (অসামঞ্জস্যপূর্ণ)',
    appLabel: '2026 Heavy 64-bit AI Engine',
    hwLabel: '1985 16-bit Intel 80286 CPU',
    compatible: false,
    noteEn: 'Fails! A 16-bit legacy CPU lacks 64-bit registers and modern instruction sets needed by newer software.',
    noteBn: 'ব্যর্থ! পুরনো ১৬-বিট প্রসেসরে আধুনিক ৬৪-বিট নির্দেশনা ও রেজিস্টার না থাকায় নতুন সফটওয়্যার চলবে না।',
  },
];

const REGISTER_TICKS = [
  {
    step: 1,
    active: 'PC',
    title: 'Program Counter (PC) Points Next',
    descEn: 'PC holds 0x0100 — the address of the next instruction "MUL 3.14, R1" waiting in RAM.',
    descBn: 'PC রেজিস্টার পরবর্তী নির্দেশনার ঠিকানা 0x0100 ধরে রাখে।',
  },
  {
    step: 2,
    active: 'IR',
    title: 'Instruction Register (IR) Decodes',
    descEn: 'Control Unit fetches the opcode into IR and decodes that it needs a floating-point multiply.',
    descBn: 'IR রেজিস্টার নির্দেশনাটি ধরে রাখে যাতে কন্ট্রোল ইউনিট ডিকোড করতে পারে।',
  },
  {
    step: 3,
    active: 'AC',
    title: 'Accumulator (AC) & ALU Compute',
    descEn: 'ALU computes the partial product in sub-nanosecond time and stores the live result inside AC.',
    descBn: 'ALU ১ ন্যানো-সেকেন্ডের কম সময়ে হিসাব করে তাৎক্ষণিক ফলাফল AC রেজিস্টারে রাখে।',
  },
  {
    step: 4,
    active: 'MAR',
    title: 'MAR & MBR Write Result Back',
    descEn: 'MAR sets target RAM address 0x0400 while MBR buffers the final byte onto the Data Bus.',
    descBn: 'MAR টার্গেট ঠিকানা দেয় এবং MBR চূড়ান্ত ডাটা বাসে পাঠিয়ে দেয়।',
  },
];

export const CpuInternalsLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('registers'); // 'registers' | 'compat' | 'fpu'
  const [regStep, setRegStep] = useState(0);
  const [compatId, setCompatId] = useState('upward');

  // FPU Coprocessor Race
  const [isRacingFpu, setIsRacingFpu] = useState(false);
  const [cpuOnlyPct, setCpuOnlyPct] = useState(0);
  const [fpuPct, setFpuPct] = useState(0);

  useEffect(() => {
    if (!isRacingFpu) return;
    let c = 0;
    let f = 0;
    const timer = setInterval(() => {
      c = Math.min(100, c + 8);
      f = Math.min(100, f + 25);
      setCpuOnlyPct(c);
      setFpuPct(f);
      if (c >= 100 && f >= 100) {
        setIsRacingFpu(false);
        clearInterval(timer);
      }
    }, 180);
    return () => clearInterval(timer);
  }, [isRacingFpu]);

  const currentReg = REGISTER_TICKS[regStep];
  const currentCompat = COMPAT_SCENARIOS.find((c) => c.id === compatId) || COMPAT_SCENARIOS[0];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              Interactive CPU Anatomy Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Lesson 9</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Inside the CPU: Registers, Compatibility &amp; Math Coprocessor
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'সিপিইউ-র অভ্যন্তরীণ রেজিস্টার (PC, IR, AC, MAR/MBR), আপওয়ার্ড/ডাউনওয়ার্ড সামঞ্জস্য এবং কো-প্রসেসরের গতি পরীক্ষা করুন।'
              : 'Step through internal CPU registers, test Upward vs Downward compatibility, and race a Math Coprocessor (FPU)!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          {[
            { id: 'registers', label: '1. CPU Registers' },
            { id: 'compat', label: '2. Compatibility' },
            { id: 'fpu', label: '3. Coprocessor (FPU)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'registers' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              {[
                { key: 'PC', name: 'Program Counter', val: '0x0100' },
                { key: 'IR', name: 'Instruction Reg', val: 'MUL 3.14' },
                { key: 'AC', name: 'Accumulator', val: '15.70' },
                { key: 'MAR', name: 'MAR / MBR', val: '0x0400' },
              ].map((r) => {
                const isActive = currentReg.active === r.key;
                return (
                  <div
                    key={r.key}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      isActive
                        ? 'border-indigo-400 bg-indigo-500/20 shadow-md scale-[1.03]'
                        : 'border-neutral-800 bg-neutral-900/70 opacity-70'
                    }`}
                  >
                    <div className="text-[10px] text-indigo-300 font-bold">{r.name}</div>
                    <div className="text-sm font-black mt-0.5">{r.key}</div>
                    <div className="text-[11px] text-emerald-400 mt-1">{r.val}</div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
              <div className="text-xs font-black text-indigo-300">
                Tick {currentReg.step}/4: {currentReg.title}
              </div>
              <p className="text-xs text-neutral-200">
                {lang === 'bn' ? currentReg.descBn : currentReg.descEn}
              </p>
              {lang === 'both' && (
                <p className="text-xs text-indigo-300/80 pt-1 border-t border-indigo-500/20">
                  🇧🇩 {currentReg.descBn}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setRegStep((s) => (s - 1 + REGISTER_TICKS.length) % REGISTER_TICKS.length)}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold cursor-pointer"
              >
                ← Prev Tick
              </button>
              <div className="flex gap-1.5">
                {REGISTER_TICKS.map((t, i) => (
                  <button
                    key={t.step}
                    type="button"
                    onClick={() => setRegStep(i)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      regStep === i ? 'bg-indigo-600 text-white' : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {t.step}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRegStep((s) => (s + 1) % REGISTER_TICKS.length)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold cursor-pointer"
              >
                Next Tick →
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'compat' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {COMPAT_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setCompatId(sc.id)}
                className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                  compatId === sc.id
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
              <div className="md:col-span-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-center space-y-1">
                <Layers className="w-5 h-5 mx-auto text-sky-400" />
                <div className="text-[10px] text-neutral-400 uppercase font-mono">Software</div>
                <div className="text-xs font-bold">{currentCompat.appLabel}</div>
              </div>
              <div className="md:col-span-3 flex flex-col items-center gap-1">
                <ArrowRight className={`w-5 h-5 ${currentCompat.compatible ? 'text-emerald-400' : 'text-rose-400'}`} />
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    currentCompat.compatible
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {currentCompat.compatible ? 'Runs Smoothly' : 'Blocked'}
                </span>
              </div>
              <div className="md:col-span-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-center space-y-1">
                <Cpu className="w-5 h-5 mx-auto text-indigo-400" />
                <div className="text-[10px] text-neutral-400 uppercase font-mono">Hardware CPU</div>
                <div className="text-xs font-bold">{currentCompat.hwLabel}</div>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
                currentCompat.compatible
                  ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
              }`}
            >
              {currentCompat.compatible ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p>{lang === 'bn' ? currentCompat.noteBn : currentCompat.noteEn}</p>
                {lang === 'both' && <p className="text-[11px] opacity-80 mt-1">🇧🇩 {currentCompat.noteBn}</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'fpu' && (
        <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold text-amber-400 uppercase">
                Task: 10,000 Floating-Point sin(x) × √y Equations
              </div>
              <p className="text-xs text-neutral-300 mt-0.5">
                Compare Integer CPU emulation vs. Dedicated Math Coprocessor (FPU) silicon!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isRacingFpu}
                onClick={() => {
                  setCpuOnlyPct(0);
                  setFpuPct(0);
                  setIsRacingFpu(true);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  isRacingFpu ? 'bg-neutral-800 text-neutral-500' : 'bg-amber-500 hover:bg-amber-600 text-black'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Math Offload Race</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRacingFpu(false);
                  setCpuOnlyPct(0);
                  setFpuPct(0);
                }}
                className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sky-300">Main CPU Alone (Software Emulation)</span>
                <span>{cpuOnlyPct}%</span>
              </div>
              <div className="h-3 rounded-full bg-neutral-900 overflow-hidden border border-neutral-800">
                <div className="h-full bg-sky-500 transition-all duration-150" style={{ width: `${cpuOnlyPct}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> CPU + Math Coprocessor (Hardware FPU)
                </span>
                <span>{fpuPct}%</span>
              </div>
              <div className="h-3 rounded-full bg-neutral-900 overflow-hidden border border-neutral-800">
                <div className="h-full bg-emerald-500 transition-all duration-150" style={{ width: `${fpuPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CpuInternalsLab;
