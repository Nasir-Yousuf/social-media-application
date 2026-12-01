import React, { useState } from 'react';
import {
  Lock,
  FileCheck2,
  Activity,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

const TRIAD_LEGS = [
  {
    id: 'confidentiality',
    ciaTitle: 'Confidentiality (C)',
    ciaBn: 'গোপনীয়তা (Confidentiality)',
    dadTitle: 'Disclosure (D)',
    dadBn: 'গোপন তথ্য ফাঁস (Disclosure)',
    icon: Lock,
    ciaDesc: 'Confidential info must NEVER be readable by unauthorized users (Alice → Bob hidden from Eve).',
    dadAttack: 'Eve intercepts the unencrypted chat or database backup and reads private medical & bank secrets!',
    service: 'Data Confidentiality Service',
    mechanism: 'AES / TLS Encryption & Access Control Lists',
  },
  {
    id: 'integrity',
    ciaTitle: 'Integrity (I)',
    ciaBn: 'অখণ্ডতা (Integrity)',
    dadTitle: 'Alteration (A)',
    dadBn: 'অননুমোদিত পরিবর্তন (Alteration)',
    icon: FileCheck2,
    ciaDesc: 'Data may ONLY be modified by authorized means; Bob detects instantly if Eve altered anything.',
    dadAttack: 'Attacker intercepts a $100 transfer and silently edits it to $9,900 before it reaches the bank!',
    service: 'Data Integrity & Authentication Service',
    mechanism: 'Cryptographic Hashing + Digital Signatures',
  },
  {
    id: 'availability',
    ciaTitle: 'Availability (A)',
    ciaBn: 'প্রাপ্যতা (Availability)',
    dadTitle: 'Denial (D)',
    dadBn: 'সেবা ব্যাহত করা (Denial)',
    icon: Activity,
    ciaDesc: 'Authorized users must be able to access systems and data whenever legitimately needed.',
    dadAttack: 'Attacker floods the website with 500,000 fake requests per second, crashing it for real students!',
    service: 'Availability & Recovery Service',
    mechanism: 'Firewalls, Rate Limiting, Load Balancing & Backups',
  },
];

export const CiaVsDadTriadSimulator = ({ lang = 'both' }) => {
  const [compromised, setCompromised] = useState({
    confidentiality: false,
    integrity: false,
    availability: false,
  });
  const [selectedLegId, setSelectedLegId] = useState('confidentiality');

  const toggleAttack = (id) => {
    setSelectedLegId(id);
    setCompromised((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeLeg = TRIAD_LEGS.find((l) => l.id === selectedLegId) || TRIAD_LEGS[0];
  const anyCompromised = Object.values(compromised).some(Boolean);
  const score =
    3 - Object.values(compromised).filter(Boolean).length;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive CIA vs. DAD Triad Tug-of-War
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 09 · Slides 8–10</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            The Security Battle: CIA Triad vs. Hacker&apos;s DAD Triad
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'CIA (গোপনীয়তা, অখণ্ডতা, প্রাপ্যতা) বনাম হ্যাকারদের DAD (ফাঁস, পরিবর্তন, বাধা)—যেকোনো বাহুতে ক্লিক করে আক্রমণ ও প্রতিরক্ষা দেখুন।'
              : 'Strike any side with a DAD attack (Disclosure, Alteration, Denial), then deploy the matching Security Service & Mechanism!'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-mono font-black border ${
              score === 3
                ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-500 border-rose-500/30'
            }`}
          >
            CIA Integrity: {score}/3 Pillars Standing
          </span>
          {anyCompromised && (
            <button
              type="button"
              onClick={() =>
                setCompromised({ confidentiality: false, integrity: false, availability: false })
              }
              className="p-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              title="Fortify All"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Dark Interactive Triad Arena */}
      <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
        {/* 3 Opposing Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TRIAD_LEGS.map((leg) => {
            const Icon = leg.icon;
            const isHit = compromised[leg.id];
            const isSelected = selectedLegId === leg.id;
            return (
              <div
                key={leg.id}
                onClick={() => setSelectedLegId(leg.id)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-3 ${
                  isHit
                    ? 'border-rose-500 bg-rose-950/35 shadow-lg shadow-rose-500/15'
                    : isSelected
                      ? 'border-emerald-400 bg-emerald-950/25 shadow-lg shadow-emerald-500/15'
                      : 'border-emerald-500/40 bg-neutral-900/70 hover:border-emerald-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-2 rounded-xl ${
                        isHit ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-white">
                        {lang === 'bn' ? leg.ciaBn : leg.ciaTitle}
                      </div>
                      <div className="text-[10px] font-mono text-rose-300">
                        Opposed by: {lang === 'bn' ? leg.dadBn : leg.dadTitle}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-neutral-300 leading-relaxed min-h-[42px]">
                  {isHit ? `⚠️ DAD ATTACK HIT: ${leg.dadAttack}` : leg.ciaDesc}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleAttack(leg.id);
                  }}
                  className={`w-full py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    isHit
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-rose-600/80 hover:bg-rose-600 text-white'
                  }`}
                >
                  {isHit ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Deploy Defense Mechanism</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Simulate {leg.dadTitle}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* 3 Aspects of Security Breakdown for Selected Pillar (Slide 10) */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-sky-400 font-bold">
            Slide 10: 3 Aspects of Security for {activeLeg.ciaTitle}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/30">
              <span className="font-black text-rose-400 block">1. Security Attack</span>
              <span className="text-neutral-300">{activeLeg.dadTitle} — compromises info security.</span>
            </div>
            <div className="p-3 rounded-lg bg-sky-950/30 border border-sky-500/30">
              <span className="font-black text-sky-400 block">2. Security Service</span>
              <span className="text-neutral-300">{activeLeg.service} — counters attacks.</span>
            </div>
            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30">
              <span className="font-black text-emerald-400 block">3. Security Mechanism</span>
              <span className="text-neutral-300">{activeLeg.mechanism} — detects, prevents, or recovers.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CiaVsDadTriadSimulator;
