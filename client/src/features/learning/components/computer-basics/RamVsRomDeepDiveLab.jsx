import React, { useState, useEffect } from 'react';
import {
  Zap,
  Sun,
  Flame,
  Cpu,
  RefreshCw,
  HardDrive,
} from 'lucide-react';

const ROM_TYPES = [
  {
    id: 'mrom',
    name: 'MROM (Mask ROM)',
    badge: 'Factory Permanent',
    erasable: false,
    method: 'Hardwired with photo-masks at silicon factory; cannot be altered.',
    methodBn: 'চিপ তৈরির কারখানাতেই স্থায়ীভাবে কোড লেখা হয়; আর বদলানো যায় না।',
  },
  {
    id: 'prom',
    name: 'PROM (Programmable ROM)',
    badge: 'Burn Fuses Once',
    erasable: false,
    method: 'Shipped blank; user blows microscopic fuses ONCE with a PROM burner.',
    methodBn: 'খালি কেনা হয়; পি-রম বার্নারে ফিউজ পুড়িয়ে মাত্র একবার লেখা যায়।',
  },
  {
    id: 'eprom',
    name: 'EPROM (Erasable PROM)',
    badge: 'UV Quartz Window',
    erasable: true,
    method: 'Shining Ultraviolet (UV) light through its quartz window for ~20 mins wipes it clean!',
    methodBn: 'চিপের কোয়ার্টজ কাঁচের জানালায় ২০ মিনিট আল্ট্রাভায়োলেট (UV) আলো ফেলে মুছতে হয়।',
  },
  {
    id: 'eeprom',
    name: 'EEPROM / Flash Memory',
    badge: 'Electrical Erase (SSD/USB)',
    erasable: true,
    method: 'Erased electrically in milliseconds without UV light; powers USB drives & NVMe SSDs!',
    methodBn: 'কোনো আলো ছাড়াই বৈদ্যুতিক সংকেতে মিলি-সেকেন্ডে মোছা ও লেখা যায় (পেনড্রাইভ/এসএসডি)।',
  },
];

export const RamVsRomDeepDiveLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('sram-dram'); // 'sram-dram' | 'rom'

  // DRAM capacitor leak simulation
  const [dramCharge, setDramCharge] = useState(92);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setDramCharge((prev) => {
        if (autoRefresh) return prev < 65 ? 100 : prev - 5;
        return Math.max(0, prev - 7);
      });
    }, 320);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  // ROM lab state
  const [romId, setRomId] = useState('eprom');
  const [romData, setRomData] = useState('BIOS_BOOT_v1.0');
  const currentRom = ROM_TYPES.find((r) => r.id === romId) || ROM_TYPES[0];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive Silicon Physics Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 03 · Lesson 16</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            SRAM vs. DRAM (Leaky Capacitor) &amp; 5 Generations of ROM
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কেন DRAM প্রতি সেকেন্ডে রিফ্রেশ চায় কিন্তু SRAM চায় না, এবং EPROM-এর UV আলো থেকে Flash রমের বিবর্তন দেখুন।'
              : 'Turn off DRAM auto-refresh to watch capacitor data leak away, or erase EPROM with UV light!'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setTab('sram-dram')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'sram-dram' ? 'bg-emerald-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            SRAM vs. DRAM
          </button>
          <button
            type="button"
            onClick={() => setTab('rom')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'rom' ? 'bg-violet-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            MROM → Flash ROM
          </button>
        </div>
      </div>

      {tab === 'sram-dram' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* SRAM Card */}
          <div className="rounded-2xl bg-neutral-950 p-5 border border-emerald-500/40 text-white space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-400">6-Transistor Flip-Flop</span>
                <h4 className="text-base font-black">SRAM (CPU Cache)</h4>
              </div>
              <Cpu className="w-6 h-6 text-emerald-400" />
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>Stored Bit State:</span>
                <strong className="text-emerald-400">LOCKED = 1 (100% Stable)</strong>
              </div>
              <div className="h-3 rounded-full bg-neutral-900 overflow-hidden">
                <div className="h-full w-full bg-emerald-500" />
              </div>
              <p className="text-[11px] text-neutral-300">
                Zero charge leakage! Holds bits rock-solid without refresh cycles (5–10× faster, expensive).
              </p>
            </div>
          </div>

          {/* DRAM Card */}
          <div className="rounded-2xl bg-neutral-950 p-5 border border-amber-500/40 text-white space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-400">1 Transistor + 1 Capacitor</span>
                <h4 className="text-base font-black">DRAM (Main System RAM)</h4>
              </div>
              <button
                type="button"
                onClick={() => setAutoRefresh((r) => !r)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                  autoRefresh
                    ? 'bg-sky-600 border-sky-400 text-white'
                    : 'bg-rose-600 border-rose-400 text-white'
                }`}
              >
                {autoRefresh ? 'Auto-Refresh: ON' : 'Auto-Refresh: OFF'}
              </button>
            </div>

            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>Capacitor Charge:</span>
                <strong className={dramCharge > 30 ? 'text-amber-300' : 'text-rose-400'}>
                  {dramCharge}% {dramCharge === 0 ? '(BIT LOST!)' : ''}
                </strong>
              </div>
              <div className="h-3 rounded-full bg-neutral-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${dramCharge > 30 ? 'bg-amber-400' : 'bg-rose-500'}`}
                  style={{ width: `${dramCharge}%` }}
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-neutral-400">Leaky bucket needs constant recharge!</span>
                <button
                  type="button"
                  onClick={() => setDramCharge(100)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Recharge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'rom' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ROM_TYPES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRomId(r.id);
                  setRomData('BIOS_BOOT_v1.0');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  romId === r.id
                    ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <div className="text-xs font-black">{r.name}</div>
                <div className="text-[10px] opacity-75">{r.badge}</div>
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-violet-300">{currentRom.name}</h4>
                <p className="text-xs text-neutral-300 mt-0.5">
                  {lang === 'bn' ? currentRom.methodBn : currentRom.method}
                </p>
              </div>
              <div className="px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono text-xs text-emerald-400">
                Chip Data: {romData}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {romId === 'eprom' && (
                <button
                  type="button"
                  onClick={() => setRomData('[ERASED BY UV LIGHT]')}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sun className="w-3.5 h-3.5" /> Shine UV Light (20 min)
                </button>
              )}
              {romId === 'eeprom' && (
                <button
                  type="button"
                  onClick={() => setRomData('[ELECTRICALLY REWRITTEN v2.0]')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" /> Electrical Flash Rewrite (1 ms)
                </button>
              )}
              {romId === 'prom' && (
                <button
                  type="button"
                  onClick={() => setRomData('FUSES_BLOWN_PERMANENTLY')}
                  className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" /> Burn PROM Fuses (One-Time)
                </button>
              )}
              {!currentRom.erasable && (
                <span className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold inline-flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" /> Read-Only Forever (Cannot Erase)
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RamVsRomDeepDiveLab;
