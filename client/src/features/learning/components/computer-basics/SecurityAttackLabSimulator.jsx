import React, { useState } from 'react';
import {
  Eye,
  Activity,
  Edit3,
  UserX,
  Repeat,
  Ban,
  Flame,
  ShieldCheck,
  ShieldAlert,
  Play,
} from 'lucide-react';

const ATTACKS = [
  {
    id: 'snooping',
    name: '1. Snooping',
    type: 'Passive',
    goal: 'Confidentiality',
    icon: Eye,
    detectable: 'Hard to Detect',
    preventable: 'Easy to Prevent (Encipherment)',
    actor: 'Eve / Darth',
    wireBefore: 'GET /secret-report.pdf · Salary=$95,000',
    attackOutcome: 'Eve silently copies the file on the wire without modifying a single bit. Neither Bob nor Alice notices!',
    wireAfter: 'Ciphertext: #8f!2kQ09a... [Eve reads nothing]',
    defenseName: 'Cryptography / Encryption',
  },
  {
    id: 'traffic-analysis',
    name: '2. Traffic Analysis',
    type: 'Passive',
    goal: 'Confidentiality',
    icon: Activity,
    detectable: 'Hard to Detect',
    preventable: 'Mitigated via Traffic Padding / VPN Tunnels',
    actor: 'Eve / Darth',
    wireBefore: 'From: ceo@company.com → To: rival-buyer@corp.com (14 requests at 2 AM)',
    attackOutcome: 'Even when payloads are encrypted, Eve reads sender/receiver addresses & request/response timing pairs to guess a secret merger!',
    wireAfter: 'Encrypted VPN Tunnel + Dummy Padding Traffic hides who talks to whom',
    defenseName: 'VPN / Onion Routing & Address Masking',
  },
  {
    id: 'modification',
    name: '3. Modification',
    type: 'Active',
    goal: 'Integrity',
    icon: Edit3,
    detectable: 'Easier to Detect',
    preventable: 'Hard to Prevent Completely',
    actor: 'Attacker',
    wireBefore: 'Bank Tx: Pay $200 to Freelancer → Altered mid-transit to: Pay $200 to ATTACKER!',
    attackOutcome: 'Attacker intercepts a bank transaction (or deletes/delays it) and alters the beneficiary or type to profit!',
    wireAfter: 'Integrity Hash / Digital Signature mismatch detected → Bank rejects tampered message!',
    defenseName: 'Integrity Checksum & Digital Signatures',
  },
  {
    id: 'masquerading',
    name: '4. Masquerading (Spoofing)',
    type: 'Active',
    goal: 'Integrity',
    icon: UserX,
    detectable: 'Easier to Detect',
    preventable: 'Hard to Prevent Completely',
    actor: 'Imposter / Fake Bank Site',
    wireBefore: 'Fake Site IP substitutes real bank IP (or stolen PIN pretends to be Customer)!',
    attackOutcome: 'Victim logs into a spoofed clone bank website, handing over passwords & card details to an imposter!',
    wireAfter: 'TLS Certificate & Multi-Factor Authentication catch fake server immediately!',
    defenseName: 'Authentication + TLS Certificates + MFA',
  },
  {
    id: 'replaying',
    name: '5. Replaying',
    type: 'Active',
    goal: 'Integrity',
    icon: Repeat,
    detectable: 'Easier to Detect',
    preventable: 'Hard to Prevent Completely',
    actor: 'Attacker',
    wireBefore: 'Valid Tx captured: "Pay $500 to Contractor" → Attacker sends an exact copy AGAIN!',
    attackOutcome: 'Bank processes the replayed copy twice—paying the attacker $1,000 instead of $500!',
    wireAfter: 'Unique Timestamp + One-Time Nonce #8821 already used → Duplicate rejected!',
    defenseName: 'Timestamps & One-Time Sequence Nonces',
  },
  {
    id: 'repudiation',
    name: '6. Repudiation (Insider)',
    type: 'Active',
    goal: 'Integrity',
    icon: Ban,
    detectable: 'Easier to Detect',
    preventable: 'Hard to Prevent Completely',
    actor: 'Sender OR Receiver',
    wireBefore: 'Customer orders bank transfer / Buyer pays Manufacturer → Later one party LIES: "I never sent/received it!"',
    attackOutcome: 'Unique among attacks: performed by one of the two communicating parties themselves denying the transaction!',
    wireAfter: 'Asymmetric Digital Signature proves undeniably who signed and received!',
    defenseName: 'Asymmetric Digital Signatures (Non-repudiation)',
  },
  {
    id: 'dos',
    name: '7. Denial of Service (DoS)',
    type: 'Active',
    goal: 'Availability',
    icon: Flame,
    detectable: 'Easier to Detect',
    preventable: 'Hard to Prevent Completely',
    actor: 'Flood / Disruptor',
    wireBefore: '100,000 bogus requests/sec flood server (OR attacker deletes server replies / loops client retries)',
    attackOutcome: 'Server CPU hits 100% and crashes—legitimate users cannot reach the website at all!',
    wireAfter: 'Firewall Rate-Limiter + DDoS Scrubbing drops bogus flood packets; real users stay online!',
    defenseName: 'Firewall Rate Limiting & Redundant Servers',
  },
];

export const SecurityAttackLabSimulator = ({ lang = 'both' }) => {
  const [selectedId, setSelectedId] = useState('snooping');
  const [defenseActive, setDefenseActive] = useState(false);
  const [triggered, setTriggered] = useState(true);

  const attack = ATTACKS.find((a) => a.id === selectedId) || ATTACKS[0];
  const Icon = attack.icon;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              Interactive 7-Attack Incident Simulator
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 09 · Slides 12–25</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Passive vs. Active Attacks: Simulate All 7 Security Threats &amp; Defenses
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? '৭টি আক্রমণ (Snooping থেকে DoS) নির্বাচন করে দেখুন প্যাসিভ বনাম অ্যাক্টিভ আক্রমণ কীভাবে কাজ করে এবং কীভাবে প্রতিহত করা যায়।'
              : 'Select any of the 7 textbook attacks to see how Eve/Darth strikes Bob & Alice—then activate the defense to stop it!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDefenseActive((d) => !d)}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
            defenseActive
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
          }`}
        >
          {defenseActive ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          <span>{defenseActive ? `Defense ON (${attack.defenseName})` : 'System Unprotected (Click to Defend)'}</span>
        </button>
      </div>

      {/* Attack Selector Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ATTACKS.map((a) => {
          const isSelected = a.id === selectedId;
          const isPassive = a.type === 'Passive';
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setSelectedId(a.id);
                setTriggered(true);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isSelected
                  ? isPassive
                    ? 'bg-sky-600 border-sky-400 text-white shadow-xs'
                    : 'bg-rose-600 border-rose-400 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
            >
              {a.name}
            </button>
          );
        })}
      </div>

      {/* Dark Incident Monitor */}
      <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2.5 rounded-xl border ${
                attack.type === 'Passive'
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-400'
                  : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-white">{attack.name}</h4>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono mt-0.5">
                <span
                  className={
                    attack.type === 'Passive' ? 'text-sky-400 font-bold' : 'text-rose-400 font-bold'
                  }
                >
                  Effect: {attack.type} Attack
                </span>
                <span className="text-neutral-500">·</span>
                <span className="text-amber-300">Threatens: {attack.goal}</span>
                <span className="text-neutral-500">·</span>
                <span className="text-neutral-400">Actor: {attack.actor}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTriggered(true)}
            className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Replay Incident</span>
          </button>
        </div>

        {/* Network Wire State */}
        {triggered && (
          <div
            className={`p-4 rounded-xl border space-y-2 ${
              defenseActive
                ? 'border-emerald-500/40 bg-emerald-950/25'
                : 'border-rose-500/50 bg-rose-950/30'
            }`}
          >
            <div className="text-[11px] font-mono uppercase font-bold text-neutral-400">
              {defenseActive ? 'Protected Network Trace:' : 'Unprotected Network Trace:'}
            </div>
            <div className="font-mono text-xs font-bold text-white break-words">
              {defenseActive ? attack.wireAfter : attack.wireBefore}
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed pt-1">
              {defenseActive
                ? `🛡️ Neutralized by ${attack.defenseName}!`
                : `⚠️ Impact: ${attack.attackOutcome}`}
            </p>
          </div>
        )}

        {/* Detectability vs Preventability Paradox Card (Slides 23–24) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 uppercase block">Detectability</span>
            <strong className={attack.type === 'Passive' ? 'text-amber-400' : 'text-emerald-400'}>
              {attack.detectable}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 uppercase block">Preventability</span>
            <strong className="text-sky-400">{attack.preventable}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityAttackLabSimulator;
