import React, { useState } from 'react';
import {
  Cable,
  Cpu,
  Monitor,
  Wifi,
  Usb,
  Zap,
} from 'lucide-react';

const BUS_STANDARDS = [
  {
    id: 'isa',
    year: '1981',
    name: 'ISA (Industry Standard Architecture)',
    width: '8-bit / 16-bit',
    clock: '8 MHz',
    bandwidth: '16 MB/s',
    pct: 4,
    descEn: 'Original IBM PC slot; slow 8/16-bit cards without automatic Plug-and-Play.',
    descBn: '১৯৮১ সালের আদি আইবিএম পিসি স্লট; মাত্র ৮-১৬ বিট এবং ধীরগতির।',
  },
  {
    id: 'mca',
    year: '1987',
    name: 'MCA (Micro Channel Architecture)',
    width: '32-bit',
    clock: '10 MHz',
    bandwidth: '40 MB/s',
    pct: 8,
    descEn: 'IBM proprietary 32-bit bus; failed commercially because it broke ISA backward compatibility.',
    descBn: 'আইবিএম-এর নিজস্ব ৩২-বিট বাস; পুরনো ISA কার্ড সমর্থন না করায় ব্যর্থ হয়।',
  },
  {
    id: 'eisa',
    year: '1988',
    name: 'EISA (Extended ISA)',
    width: '32-bit',
    clock: '8.33 MHz',
    bandwidth: '33 MB/s',
    pct: 7,
    descEn: 'Open 9-company consortium standard that kept full backward compatibility with 16-bit ISA.',
    descBn: '৯টি কোম্পানির ওপেন স্ট্যান্ডার্ড যা ৩২-বিট হয়েও পুরনো ISA কার্ড চালাত।',
  },
  {
    id: 'pci',
    year: '1993',
    name: 'PCI (Peripheral Component Interconnect)',
    width: '32-bit / 64-bit',
    clock: '33 / 66 MHz',
    bandwidth: '133–533 MB/s',
    pct: 25,
    descEn: 'Intel open standard with Plug-and-Play that revolutionized sound, network, and 3D video cards.',
    descBn: 'ইন্টেলের ৩২/৬৪-বিট উন্মুক্ত স্ট্যান্ডার্ড যা সাউন্ড ও গ্রাফিক্স কার্ডে বিপ্লব আনে।',
  },
  {
    id: 'pcie',
    year: 'Modern',
    name: 'PCIe 4.0 / 5.0 (PCI Express x16)',
    width: 'Serial Lanes (x16)',
    clock: '16–32 GT/s',
    bandwidth: '32–64 GB/s',
    pct: 100,
    descEn: 'Point-to-point high-speed serial lanes powering modern RTX GPUs and NVMe SSDs.',
    descBn: 'আধুনিক গ্রাফিক্স কার্ড ও NVMe এসএসডি চালানো অতি দ্রুতগতির সিরিয়াল লেন।',
  },
];

const PORTS = [
  {
    id: 'usb',
    name: 'USB (Universal Serial Bus)',
    badge: 'Hot-Swappable · 127 Devices',
    color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    descEn: 'Co-invented by Ajay Bhatt (Intel). Supports hot-swapping, power delivery, and up to 127 daisy-chained devices!',
    descBn: 'অজয় ভাট উদ্ভাবিত; পিসি চালু রেখেই খোলা-লাগানো যায় এবং ১২৭টি ডিভাইস যুক্ত হয়!',
  },
  {
    id: 'serial',
    name: 'Serial Port (COM)',
    badge: '1 Bit at a Time',
    color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    descEn: 'Transmits 1 single bit sequentially down a wire (legacy modems and old mice).',
    descBn: 'একটি তারের মধ্য দিয়ে একবারে মাত্র ১ বিট করে ডাটা পাঠায়।',
  },
  {
    id: 'parallel',
    name: 'Parallel Port (LPT · 25-pin)',
    badge: '8 Bits Simultaneously',
    color: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    descEn: 'Sends 8 bits (1 Byte) in parallel across 8 wires simultaneously (classic dot-matrix printers).',
    descBn: '৮টি তার দিয়ে একসাথে পুরো ১ বাইট ডাটা প্রিন্টারে পাঠাত।',
  },
  {
    id: 'ps2',
    name: 'PS/2 Mini-DIN Ports',
    badge: 'Purple Keyboard · Green Mouse',
    color: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    descEn: 'Color-coded circular ports before USB; NOT hot-swappable (required rebooting!).',
    descBn: 'বেগুনি কীবোর্ড ও সবুজ মাউসের গোল পোর্ট; প্লাগ লাগাতে রিস্টার্ট লাগত।',
  },
  {
    id: 'rj45',
    name: 'Ethernet (RJ-45)',
    badge: 'LAN / Broadband',
    color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
    descEn: 'Connects desktop PCs directly to routers/switches for high-reliability wired networking.',
    descBn: 'রাউটার থেকে সরাসরি উচ্চগতির তারযুক্ত ইন্টারনেট সংযোগ দেয়।',
  },
  {
    id: 'video',
    name: 'VGA (Analog) → HDMI / DisplayPort',
    badge: 'Display Output',
    color: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    descEn: 'Blue 15-pin analog VGA evolved into crisp digital HDMI and DisplayPort (video + audio).',
    descBn: 'পুরনো নীল VGA পোর্ট বিবর্তিত হয়ে আধুনিক ডিজিটাল HDMI ও DisplayPort হয়েছে।',
  },
];

export const BusStandardsAndPortsLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('standards'); // 'standards' | 'ports'
  const [selectedStdId, setSelectedStdId] = useState('pci');
  const [selectedPortId, setSelectedPortId] = useState('usb');

  const std = BUS_STANDARDS.find((s) => s.id === selectedStdId) || BUS_STANDARDS[0];
  const port = PORTS.find((p) => p.id === selectedPortId) || PORTS[0];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Interactive Expansion &amp; Ports Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Lesson 12</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Bus Standards (ISA → PCIe) &amp; External I/O Ports Explorer
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'ISA থেকে PCIe পর্যন্ত বাসের বিবর্তন এবং সিরিয়াল, প্যারালাল, PS/2, USB ও HDMI পোর্টের পার্থক্য দেখুন।'
              : 'Compare internal bus generations by bandwidth and inspect every connector on a PC back panel!'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setTab('standards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'standards' ? 'bg-sky-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Bus Standards (ISA–PCIe)
          </button>
          <button
            type="button"
            onClick={() => setTab('ports')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'ports' ? 'bg-emerald-600 text-white shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            PC Ports &amp; USB
          </button>
        </div>
      </div>

      {tab === 'standards' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {BUS_STANDARDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedStdId(item.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  selectedStdId === item.id
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {item.year} · {item.id.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-sky-400" />
                <h4 className="text-sm sm:text-base font-black">{std.name}</h4>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Max Bandwidth: {std.bandwidth}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[10px] block">Era</span>
                <strong className="text-white">{std.year}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[10px] block">Bus Width</span>
                <strong className="text-amber-300">{std.width}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[10px] block">Clock</span>
                <strong className="text-emerald-400">{std.clock}</strong>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                <span>Relative Throughput vs PCIe</span>
                <span>{std.bandwidth}</span>
              </div>
              <div className="h-3 rounded-full bg-neutral-900 border border-neutral-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300" style={{ width: `${std.pct}%` }} />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-200 space-y-1">
              <p>{lang === 'bn' ? std.descBn : std.descEn}</p>
              {lang === 'both' && <p className="text-sky-300/80 text-[11px]">🇧🇩 {std.descBn}</p>}
            </div>
          </div>
        </div>
      )}

      {tab === 'ports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {PORTS.map((p) => {
              const Icon = p.id === 'usb' ? Usb : p.id === 'rj45' ? Wifi : p.id === 'video' ? Monitor : Cable;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPortId(p.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                    selectedPortId === p.id
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{p.name}</span>
                  </div>
                  <div className="text-[10px] opacity-75 font-mono">{p.badge}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 border border-neutral-800 text-white space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>{port.name}</span>
              </h4>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${port.color}`}>
                {port.badge}
              </span>
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed">
              {lang === 'bn' ? port.descBn : port.descEn}
            </p>
            {lang === 'both' && (
              <p className="text-xs text-emerald-300/80 pt-1 border-t border-neutral-800">
                🇧🇩 {port.descBn}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BusStandardsAndPortsLab;
