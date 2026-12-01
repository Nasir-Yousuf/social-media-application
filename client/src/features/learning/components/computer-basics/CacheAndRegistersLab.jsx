import React, { useState } from 'react';
import {
  Zap,
  Cpu,
  Database,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const CACHE_ITEMS = [
  { id: 'score', label: 'playerScore = 99', tier: 'L1', latency: '1 ns', hit: true },
  { id: 'texture', label: 'grassTexture.dds', tier: 'L2', latency: '4 ns', hit: true },
  { id: 'enemy', label: 'enemyAI_table', tier: 'L3', latency: '12 ns', hit: true },
  { id: 'map', label: 'worldMap_4K.bin', tier: 'RAM', latency: '60 ns', hit: false },
];

export const CacheAndRegistersLab = ({ lang = 'both' }) => {
  const [selectedReq, setSelectedReq] = useState(CACHE_ITEMS[0]);
  const [hits, setHits] = useState(3);
  const [misses, setMisses] = useState(1);

  const handleRequest = (item) => {
    setSelectedReq(item);
    if (item.hit) setHits((h) => h + 1);
    else setMisses((m) => m + 1);
  };

  const hitRate = Math.round((hits / Math.max(1, hits + misses)) * 100);

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
              Interactive Cache Hit/Miss Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 03 · Lesson 17</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            CPU Registers &amp; L1 / L2 / L3 Cache Hit vs. Miss Simulator
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'ক্লিক করে দেখুন কীভাবে L1/L2/L3 ক্যাশ হিট হলে ১-১২ ন্যানো-সেকেন্ডে ডাটা পাওয়া যায় এবং মিস হলে RAM-এ যেতে হয়।'
              : 'Click data items to trace CPU lookups across L1, L2, L3 Cache and Main RAM!'}
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
          Cache Hit Rate: {hitRate}% ({hits} Hits / {misses} Misses)
        </div>
      </div>

      {/* Request Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CACHE_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleRequest(item)}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedReq.id === item.id
                ? 'border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-300'
                : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            <div className="text-xs font-mono font-bold truncate">{item.label}</div>
            <div className="text-[10px] opacity-75 mt-0.5">
              Located in: {item.tier} ({item.latency})
            </div>
          </button>
        ))}
      </div>

      {/* Lookup Pipeline */}
      <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-center text-center text-xs font-mono">
          {[
            { tier: 'CPU', name: 'Registers', speed: '< 1 ns' },
            { tier: 'L1', name: 'L1 Cache', speed: '1 ns' },
            { tier: 'L2', name: 'L2 Cache', speed: '4 ns' },
            { tier: 'L3', name: 'L3 Cache', speed: '12 ns' },
            { tier: 'RAM', name: 'Main DRAM', speed: '60 ns' },
          ].map((node) => {
            const isTarget = selectedReq.tier === node.tier;
            return (
              <div
                key={node.tier}
                className={`p-3 rounded-xl border-2 transition-all ${
                  isTarget
                    ? selectedReq.hit
                      ? 'border-emerald-400 bg-emerald-500/20 scale-105 shadow-lg'
                      : 'border-rose-400 bg-rose-500/20 scale-105 shadow-lg'
                    : 'border-neutral-800 bg-neutral-900/70 text-neutral-400'
                }`}
              >
                {node.tier === 'CPU' ? (
                  <Cpu className="w-5 h-5 mx-auto mb-1 text-amber-400" />
                ) : node.tier === 'RAM' ? (
                  <Database className="w-5 h-5 mx-auto mb-1 text-sky-400" />
                ) : (
                  <Zap className="w-5 h-5 mx-auto mb-1 text-orange-400" />
                )}
                <div className="font-black text-white">{node.name}</div>
                <div className="text-[10px] text-neutral-400">{node.speed}</div>
              </div>
            );
          })}
        </div>

        <div
          className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
            selectedReq.hit
              ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
          }`}
        >
          {selectedReq.hit ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div>
            <strong>
              {selectedReq.hit ? `CACHE HIT in ${selectedReq.tier}!` : 'CACHE MISS → Fetched from Main RAM!'}
            </strong>{' '}
            <code>{selectedReq.label}</code> returned in <strong>{selectedReq.latency}</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};

export default CacheAndRegistersLab;
