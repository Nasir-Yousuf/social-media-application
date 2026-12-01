import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, KeyRound, Scale } from 'lucide-react';
import { computeVisualDigest128 } from '../../utils/cipherAndHashLab';

const SCHEMES = [
  {
    id: 'unkeyed-hash',
    badge: 'No Key',
    title: 'Plain Unkeyed Hash H(M)',
    subtitle: 'Naive Mistake',
    summary: 'No secret key! Anyone (including Eve) can recompute H(M\') after altering M.',
    integrity: false,
    authentication: false,
    nonRepudiation: false,
    how: 'Send [M || H(M)] plaintext — Eve swaps M and replaces H(M) with H(M\')!',
  },
  {
    id: 'sym-hash',
    badge: 'Slide 31 (a)',
    title: 'Symmetric-Encrypted Hash E(K, H(M))',
    subtitle: 'Shared Key K',
    summary: 'Hash is encrypted using shared key K_AB. Eve cannot forge without K_AB.',
    integrity: true,
    authentication: true,
    nonRepudiation: false,
    how: 'Only Alice & Bob hold K_AB — but Bob could also forge a message and blame Alice (no Non-Repudiation)!',
  },
  {
    id: 'pk-hash',
    badge: 'Slide 31 (b)',
    title: 'Public-Key Signed Hash E(PR_a, H(M))',
    subtitle: 'Digital Signature',
    summary: 'Signed with Alice’s private key PR_a, verified via PU_a.',
    integrity: true,
    authentication: true,
    nonRepudiation: true,
    how: 'ONLY Alice has PR_a, so Alice cannot later deny sending it in court!',
  },
  {
    id: 'keyed-mac',
    badge: 'Slide 31 (c) / 28',
    title: 'Keyed-Hash MAC: H(K || M || K)',
    subtitle: 'No Encryption Needed!',
    summary: 'Mixes shared secret K right inside hash calculation H(KMK) — fast & authentic.',
    integrity: true,
    authentication: true,
    nonRepudiation: false,
    how: 'Key K stays secret on Alice & Bob’s machines; Eve cannot produce matching H(K || M\' || K).',
  },
];

export const MacVsHashAuthSimulator = ({ lang = 'both' }) => {
  const [schemeId, setSchemeId] = useState('keyed-mac');
  const [message, setMessage] = useState('TCP_SEQ=42: Transfer $200');
  const [secretKey, setSecretKey] = useState('SharedKey_KAB');
  const [eveAttack, setEveAttack] = useState(true);

  const scheme = SCHEMES.find((s) => s.id === schemeId) || SCHEMES[0];
  const alteredMessage = eveAttack ? `${message} [ALTERED→$9999]` : message;

  const senderTag =
    schemeId === 'unkeyed-hash'
      ? computeVisualDigest128(message).rawHex.slice(0, 16)
      : schemeId === 'pk-hash'
        ? `SIG_PR_ALICE_${computeVisualDigest128(message).rawHex.slice(0, 12)}`
        : computeVisualDigest128(`${secretKey}|${message}|${secretKey}`).rawHex.slice(0, 16);

  // If Eve attacks: for unkeyed hash she CAN recompute a matching H(M')!
  const wireTag =
    eveAttack && schemeId === 'unkeyed-hash'
      ? computeVisualDigest128(alteredMessage).rawHex.slice(0, 16)
      : senderTag;

  const receiverExpectedTag =
    schemeId === 'unkeyed-hash'
      ? computeVisualDigest128(alteredMessage).rawHex.slice(0, 16)
      : schemeId === 'pk-hash'
        ? `SIG_PR_ALICE_${computeVisualDigest128(alteredMessage).rawHex.slice(0, 12)}`
        : computeVisualDigest128(`${secretKey}|${alteredMessage}|${secretKey}`).rawHex.slice(0, 16);

  const receiverFooled = eveAttack && wireTag === receiverExpectedTag;

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              MAC vs. Hash Code Arena
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 10 · Slides 11, 28–31</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Why Plain Hashes Need Keys: MAC vs. Keyed Hash H(KMK) vs. Digital Signature
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কী-ছাড়া হ্যাশ (Unkeyed Hash) ইভের পরিবর্তন ধরতে পারে না—কিন্তু MAC, H(KMK) এবং ডিজিটাল স্বাক্ষর কীভাবে তা ধরে এবং Non-repudiation-এর পার্থক্য দেখুন।'
              : 'Compare all 3 Slide 31 hash authentication techniques against plain hashing when Eve tampers with the message in transit.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEveAttack((v) => !v)}
          className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all ${
            eveAttack
              ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
              : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>{eveAttack ? 'Eve Tamper Attack: ON' : 'Eve Tamper Attack: OFF'}</span>
        </button>
      </div>

      {/* Scheme selector cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {SCHEMES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSchemeId(s.id)}
            className={`text-left p-3 rounded-2xl border cursor-pointer transition-all space-y-1 ${
              schemeId === s.id
                ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20'
                : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 hover:border-neutral-300'
            }`}
          >
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
              {s.badge}
            </span>
            <div className="text-xs font-black text-neutral-900 dark:text-neutral-100 pt-1">
              {s.title}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{s.subtitle}</div>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            Original Message + Sequence # (Slide 29 X.25/HDLC/TCP):
          </label>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-mono"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold text-neutral-500 block mb-1">
            Shared Secret Key K_AB (Used by MAC &amp; Keyed Hash):
          </label>
          <div className="relative">
            <KeyRound className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              disabled={schemeId === 'unkeyed-hash' || schemeId === 'pk-hash'}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-mono disabled:opacity-50"
            />
          </div>
        </div>
      </div>

      {/* Simulation readout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
        <div className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 space-y-1">
          <div className="font-sans font-black text-indigo-600 dark:text-indigo-400">Alice Sends</div>
          <div className="text-neutral-500 text-[10px]">Message:</div>
          <div className="break-all">{message}</div>
          <div className="text-neutral-500 text-[10px] pt-1">Auth Tag Sent:</div>
          <div className="text-indigo-600 dark:text-indigo-300 font-bold break-all">{senderTag}</div>
        </div>

        <div className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 space-y-1">
          <div className="font-sans font-black text-amber-600 dark:text-amber-400">
            Channel ({eveAttack ? 'Eve Active' : 'Clean'})
          </div>
          <div className="text-neutral-500 text-[10px]">Arriving Message:</div>
          <div className={eveAttack ? 'text-rose-500 font-bold break-all' : 'break-all'}>
            {alteredMessage}
          </div>
          <div className="text-neutral-500 text-[10px] pt-1">Arriving Tag:</div>
          <div className="break-all">{wireTag}</div>
        </div>

        <div
          className={`p-3.5 rounded-2xl border space-y-1.5 ${
            receiverFooled
              ? 'border-rose-500 bg-rose-500/10'
              : eveAttack
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-emerald-500/40 bg-emerald-500/5'
          }`}
        >
          <div className="font-sans font-black flex items-center gap-1.5">
            {receiverFooled ? (
              <ShieldAlert className="w-4 h-4 text-rose-500" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            )}
            <span>Bob’s Verification</span>
          </div>
          <div className="text-[10px] text-neutral-500">Bob Recomputes:</div>
          <div className="break-all font-bold">{receiverExpectedTag}</div>
          <div className="font-sans text-[11px] font-bold pt-1">
            {!eveAttack
              ? 'MATCH — Genuine untouched message!'
              : receiverFooled
                ? 'EVE FOOLED BOB! Plain unkeyed H(M) had no secret key, so Eve updated the hash too!'
                : 'ATTACK BLOCKED! Eve didn’t have the secret/private key, so her modified message fails tag check!'}
          </div>
        </div>
      </div>

      {/* Courtroom / Security Properties Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 bg-neutral-50 dark:bg-neutral-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs">
          <Scale className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-black text-neutral-900 dark:text-neutral-100">
              {scheme.title} — Courtroom &amp; Security Verdict
            </div>
            <p className="text-neutral-600 dark:text-neutral-300 mt-0.5">{scheme.how}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0 text-[11px] font-bold">
          <span className={`px-2.5 py-1 rounded-full ${scheme.integrity ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-600'}`}>
            Integrity: {scheme.integrity ? 'YES' : 'NO'}
          </span>
          <span className={`px-2.5 py-1 rounded-full ${scheme.authentication ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-600'}`}>
            Auth: {scheme.authentication ? 'YES' : 'NO'}
          </span>
          <span className={`px-2.5 py-1 rounded-full ${scheme.nonRepudiation ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>
            Non-Repudiation: {scheme.nonRepudiation ? 'YES (Judge Proof)' : 'NO'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MacVsHashAuthSimulator;
