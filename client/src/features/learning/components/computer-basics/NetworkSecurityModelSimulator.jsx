import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Play,
  RotateCcw,
  KeyRound,
  User,
  Radio,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const NETWORK_CRITERIA = [
  { name: 'Delivery', desc: 'Data must reach the exact intended destination (nobody else!).' },
  { name: 'Accuracy', desc: 'Data must arrive intact without silent corruption or dropped bits.' },
  { name: 'Performance', desc: 'Measured by transit time & response speed.' },
  { name: 'Reliability', desc: 'Consistent uptime and minimal failure frequency.' },
  { name: 'Security', desc: 'Protected against unauthorized access, tampering & loss.' },
  { name: 'Consistency / Timeliness', desc: 'Delivered steadily without erratic delays (crucial for audio/video).' },
  { name: 'Recovery', desc: 'Speed of bouncing back after link failures or attacks.' },
];

const INFOSEC_TOOLS = [
  { name: 'Policy', role: 'Written rules defining who can access what (passwords, acceptable use).' },
  { name: 'Awareness', role: 'Helping everyone notice phishing links & suspicious attachments.' },
  { name: 'Training', role: 'Hands-on drills teaching staff how to respond to real incidents.' },
  { name: 'Education', role: 'Deep foundational understanding of why security systems work.' },
  { name: 'Technology', role: 'Firewalls, encryption, antivirus, and intrusion detection tools.' },
];

export const NetworkSecurityModelSimulator = ({ lang = 'both' }) => {
  const [useTransformation, setUseTransformation] = useState(true);
  const [useTrustedThirdParty, setUseTrustedThirdParty] = useState(true);
  const [opponentAttacking, setOpponentAttacking] = useState(true);
  const [packetSent, setPacketSent] = useState(false);

  const isProtected = useTransformation && useTrustedThirdParty;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              Interactive Network Security Model
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 09 · Slides 4–7</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Slide 6 Network Security Model &amp; The 7 Network Criteria
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'সুরক্ষা রূপান্তর ও বিশ্বস্ত তৃতীয় পক্ষ অন/অফ করে দেখুন প্রতিপক্ষ চ্যানেলে আক্রমণ করলে কী ঘটে।'
              : 'Toggle the Security Transformation and Trusted Third Party to watch what happens when an Opponent targets the channel!'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setUseTransformation((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
              useTransformation
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Security Transform: {useTransformation ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setUseTrustedThirdParty((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
              useTrustedThirdParty
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Trusted 3rd Party: {useTrustedThirdParty ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setOpponentAttacking((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
              opponentAttacking
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Opponent: {opponentAttacking ? 'Active ⚠️' : 'Absent'}
          </button>
        </div>
      </div>

      {/* Slide 6 Architecture Stage */}
      <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
        {/* Top: Trusted Third Party */}
        <div
          className={`p-3 rounded-xl border text-center max-w-md mx-auto transition-all ${
            useTrustedThirdParty
              ? 'border-sky-500/50 bg-sky-950/30 text-sky-200'
              : 'border-neutral-800 bg-neutral-900/40 text-neutral-500 opacity-60'
          }`}
        >
          <div className="text-xs font-black flex items-center justify-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-sky-400" />
            <span>Trusted Third Party (Arbiter &amp; Secret Key Distributor)</span>
          </div>
          <div className="text-[10px] mt-0.5">
            {useTrustedThirdParty
              ? 'Safely distributes matching Secret Information to Sender & Recipient.'
              : 'DISABLED: Sender & Recipient have no trusted way to verify or distribute secret keys!'}
          </div>
        </div>

        {/* Middle Row: Sender -> Channel -> Recipient */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-black text-emerald-400">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Sender Principal</span>
              <span className="text-[10px] font-mono">TCP/IP Route</span>
            </div>
            <div className="text-[11px] font-mono text-neutral-300">
              Message → {useTransformation ? '[Transform + Secret Info] → Secure Msg' : 'RAW UNPROTECTED TEXT!'}
            </div>
          </div>

          <div
            className={`md:col-span-4 p-3.5 rounded-xl border text-center space-y-1.5 ${
              opponentAttacking && !isProtected
                ? 'border-rose-500 bg-rose-950/40'
                : 'border-teal-500/40 bg-teal-950/20'
            }`}
          >
            <div className="text-xs font-black flex items-center justify-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-teal-400" />
              <span>Logical Information Channel</span>
            </div>
            <div className="font-mono text-[11px] text-amber-300">
              {packetSent
                ? useTransformation
                  ? 'Wire Payload: #9a!K$7mQz2...'
                  : 'Wire Payload: "TRANSFER $500 TO BOB"'
                : 'Click "Transmit Message" below'}
            </div>
            {opponentAttacking && (
              <div className="text-[10px] font-bold text-rose-400 flex items-center justify-center gap-1">
                {isProtected ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Opponent Blocked by Secret Transform!</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Opponent Compromised Channel!</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-4 p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-black text-sky-400">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Recipient Principal</span>
              <span className="text-[10px] font-mono">Verify</span>
            </div>
            <div className="text-[11px] font-mono text-neutral-300">
              {packetSent
                ? isProtected
                  ? '✓ Verified & Unscrambled Safely!'
                  : opponentAttacking
                    ? '⚠️ Secret Leaked or Tampered!'
                    : 'Received (Unencrypted!)'
                : 'Waiting for channel...'}
            </div>
          </div>
        </div>

        {/* Status & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 text-xs">
            {isProtected ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4" /> Channel Cooperating Securely
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                <AlertTriangle className="w-4 h-4" /> Vulnerability Detected! Enable Transform + Trusted 3rd Party.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPacketSent(true)}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Transmit Message</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPacketSent(false);
                setUseTransformation(true);
                setUseTrustedThirdParty(true);
                setOpponentAttacking(true);
              }}
              className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom: 7 Network Criteria + 5 InfoSec Tools Quick Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs font-black text-neutral-900 dark:text-white">
            7 Important Criteria of Any Computer Network (Slide 4)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {NETWORK_CRITERIA.map((c) => (
              <div key={c.name} className="p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 text-[11px]">
                <strong className="text-teal-600 dark:text-teal-400">{c.name}:</strong>{' '}
                <span className="text-neutral-600 dark:text-neutral-400">{c.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs font-black text-neutral-900 dark:text-white">
            5 Necessary Tools for Information Security (Slide 5)
          </div>
          <div className="space-y-1.5">
            {INFOSEC_TOOLS.map((t, idx) => (
              <div key={t.name} className="p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 text-[11px] flex items-start gap-2">
                <span className="font-mono font-black text-sky-500">{idx + 1}.</span>
                <div>
                  <strong className="text-neutral-900 dark:text-white">{t.name}:</strong>{' '}
                  <span className="text-neutral-600 dark:text-neutral-400">{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkSecurityModelSimulator;
