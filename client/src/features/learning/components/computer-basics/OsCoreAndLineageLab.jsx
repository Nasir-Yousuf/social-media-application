import React, { useState } from 'react';
import {
  Cpu,
  HardDrive,
  Layers,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';

const OS_ROLES = [
  { id: 'load', name: '1. Program Loading', desc: 'Reads .exe binary from SSD, allocates RAM, and jumps CPU PC to entry point.' },
  { id: 'resource', name: '2. Resource Management', desc: 'Arbitrates CPU time, RAM blocks & printer access fairly between competing apps.' },
  { id: 'memory', name: '3. Memory Management', desc: 'Tracks free vs occupied RAM pages so apps never overwrite each other.' },
  { id: 'security', name: '4. Security & Auth', desc: 'Checks login passwords and isolates file permissions between users.' },
];

const OS_LINEAGE = [
  {
    id: 'dos',
    name: 'MS-DOS (1981)',
    type: 'Single-User · Single-Tasking CUI',
    descEn: 'Text-only prompt for IBM PCs; could run only ONE program at a time.',
    descBn: 'টেক্সট-ভিত্তিক ওএস; একবারে কেবল একটি প্রোগ্রামই চালানো যেত।',
  },
  {
    id: 'windows',
    name: 'Microsoft Windows (1985 → Win 95 → Win 11)',
    type: 'GUI · Plug & Play Multitasking',
    descEn: 'Started as a shell on DOS; Windows 95 introduced the Start button, Taskbar & true 32-bit multitasking.',
    descBn: 'উইন্ডোজ ৯৫ স্টার্ট বাটন, টাস্কবার ও পূর্ণাঙ্গ মাল্টিটাস্কিং নিয়ে আসে।',
  },
  {
    id: 'unix',
    name: 'Unix (1969 AT&T Bell Labs)',
    type: 'Multi-User · Multi-Tasking (C)',
    descEn: 'Created by Ken Thompson & Dennis Ritchie and rewritten in C for portability across hardware.',
    descBn: 'কেন থম্পসন ও ডেনিস রিচি নির্মিত বহু-ব্যবহারকারী শক্তিশালী ওএস (C ভাষায় লেখা)।',
  },
  {
    id: 'linux',
    name: 'Linux (1991 Open Source)',
    type: 'Supercomputers · Cloud · Android',
    descEn: 'Written by Linus Torvalds; today powers 100% of top 500 supercomputers, cloud servers, and Android!',
    descBn: 'লিনাস টরভাল্ডস উদ্ভাবিত ফ্রি কার্নেল; আজ বিশ্বের সেরা ৫০০ সুপারকম্পিউটার ও অ্যান্ড্রয়েড চালায়!',
  },
  {
    id: 'macos',
    name: 'Apple macOS (1984 Mac → Darwin Unix)',
    type: 'GUI Pioneer · Unix Core',
    descEn: 'Popularized the consumer GUI in 1984 and evolved onto the rock-solid Darwin Unix foundation.',
    descBn: '১৯৮৪ সালে প্রথম জনপ্রিয় GUI আনে; আধুনিক macOS ইউনিক্স ভিত্তির ওপর তৈরি।',
  },
];

const TRANSIENT_TOOLS = [
  { id: 'format', name: 'FORMAT.exe', size: '48 MB', role: 'Prepares & initializes a USB flash drive file system.' },
  { id: 'chkdsk', name: 'CHKDSK / ScanDisk', size: '32 MB', role: 'Checks disk sectors for errors and repairs FAT/NTFS tables.' },
  { id: 'defrag', name: 'Disk Defragmenter', size: '64 MB', role: 'Reorders scattered file clusters, then unloads from RAM!' },
];

export const OsCoreAndLineageLab = ({ lang = 'both', initialTab = 'roles' }) => {
  const [tab, setTab] = useState(initialTab); // 'roles' | 'lineage' | 'kernel'
  const [activeRoleId, setActiveRoleId] = useState('load');
  const [lineageId, setLineageId] = useState('linux');
  const [loadedTransient, setLoadedTransient] = useState(null);

  const role = OS_ROLES.find((r) => r.id === activeRoleId) || OS_ROLES[0];
  const lineage = OS_LINEAGE.find((o) => o.id === lineageId) || OS_LINEAGE[0];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Interactive Operating System Studio
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 06 · OS Architecture</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            OS Roles, Historical Lineage &amp; Kernel vs. Transient RAM Map
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'অপারেটিং সিস্টেমের দায়িত্ব, MS-DOS/Unix/Linux/Windows ইতিহাস এবং র‍্যামে কার্নেল বনাম ট্রানজিয়েন্ট প্রোগ্রাম দেখুন।'
              : 'Explore OS management roles, trace DOS → Linux/Windows/macOS evolution, and test Kernel vs Transient RAM!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          {[
            { id: 'roles', label: '1. OS Manager' },
            { id: 'lineage', label: '2. OS Lineage' },
            { id: 'kernel', label: '3. Kernel vs Transient' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                tab === t.id ? 'bg-purple-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'roles' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {OS_ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRoleId(r.id)}
                className={`p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                  activeRoleId === r.id
                    ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-purple-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4" /> Hotel General Manager Bridge: {role.name}
              </span>
              <span className="text-[10px] font-mono text-emerald-400">Convenience + Efficiency</span>
            </div>
            <p className="text-xs text-neutral-200">{role.desc}</p>
            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] font-mono">
              <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sky-300">Apps (Guests)</div>
              <div className="p-2 rounded-lg bg-purple-600/30 border border-purple-400 text-white font-bold">OS Kernel (Manager)</div>
              <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-emerald-300">CPU / RAM / I/O</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'lineage' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {OS_LINEAGE.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setLineageId(o.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  lineageId === o.id
                    ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {o.name.split(' (')[0]}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black flex items-center gap-2 text-purple-300">
                <GitBranch className="w-4 h-4" /> {lineage.name}
              </h4>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {lineage.type}
              </span>
            </div>
            <p className="text-xs text-neutral-200">{lang === 'bn' ? lineage.descBn : lineage.descEn}</p>
            {lang === 'both' && <p className="text-xs text-purple-300/80 pt-1 border-t border-neutral-800">🇧🇩 {lineage.descBn}</p>}
          </div>
        </div>
      )}

      {tab === 'kernel' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-3">
            <div className="flex items-center justify-between text-xs font-black text-emerald-400">
              <span className="flex items-center gap-1.5"><Cpu className="w-4 h-4" /> Live RAM Memory Map</span>
              <span className="text-[10px] font-mono text-neutral-400">Boot → Shutdown</span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-emerald-600/20 border-2 border-emerald-500 text-emerald-200 flex items-center justify-between">
                <span>OS KERNEL (Nucleus)</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/30 font-bold">PINNED IN RAM ✓</span>
              </div>
              <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-200 flex items-center justify-between">
                <span>User Apps (Browser / Editor)</span>
                <span className="text-[10px]">Active</span>
              </div>
              <div
                className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                  loadedTransient
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-neutral-900 border-dashed border-neutral-700 text-neutral-500'
                }`}
              >
                <span>{loadedTransient ? `${loadedTransient.name} (${loadedTransient.size})` : 'Transient Slot: FREE RAM'}</span>
                {loadedTransient && (
                  <button
                    type="button"
                    onClick={() => setLoadedTransient(null)}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Unload
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 p-5 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <div className="text-xs font-black text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-amber-500" /> Transient Utilities on Disk (Load on Demand)
            </div>
            <div className="space-y-2">
              {TRANSIENT_TOOLS.map((tool) => {
                const isLoaded = loadedTransient?.id === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setLoadedTransient(isLoaded ? null : tool)}
                    className={`w-full p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                      isLoaded
                        ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <div>
                      <div className="font-mono font-bold">{tool.name}</div>
                      <div className="text-[11px] opacity-75">{tool.role}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 shrink-0 ml-2 flex items-center gap-1">
                      {isLoaded ? <><CheckCircle2 className="w-3 h-3 text-emerald-500" /> In RAM</> : 'Load'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OsCoreAndLineageLab;
