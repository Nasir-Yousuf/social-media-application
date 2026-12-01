import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  Users,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  FileSignature,
  EyeOff,
} from 'lucide-react';

export const SymmetricVsAsymmetricPadlockLab = ({ lang = 'both' }) => {
  const [protocolTab, setProtocolTab] = useState('symmetric'); // 'symmetric' | 'asymmetric' | 'threepass'
  const [asymMode, setAsymMode] = useState('confidentiality'); // 'confidentiality' | 'signature'
  const [communitySize, setCommunitySize] = useState(10); // m persons => m(m-1)/2 symmetric keys
  const [threePassStep, setThreePassStep] = useState(0); // 0..3

  const symKeysNeeded = (communitySize * (communitySize - 1)) / 2;
  const asymKeyPairsNeeded = communitySize;

  const THREE_PASS_STEPS = [
    {
      step: 0,
      owner: 'Alice',
      locks: ['Alice Padlock 🔴'],
      descEn: 'Pass 1: Alice puts her secret inside the box, snaps HER padlock on it, and mails it to Bob. (NO key sent!)',
      descBn: 'ধাপ ১: অ্যালিস গোপন তথ্য বাক্সে রেখে নিজের তালা লাগিয়ে ববের কাছে পাঠায়। (কোনো চাবি পাঠানো হয়নি!)',
    },
    {
      step: 1,
      owner: 'Bob',
      locks: ['Alice Padlock 🔴', 'Bob Padlock 🔵'],
      descEn: 'Pass 2: Bob cannot open Alice’s lock—so he snaps HIS OWN padlock onto the box too and sends it back to Alice!',
      descBn: 'ধাপ ২: বব অ্যালিসের তালা খুলতে না পেরে নিজেও নিজের একটি তালা লাগিয়ে বাক্সটি অ্যালিসকে ফেরত পাঠায়!',
    },
    {
      step: 2,
      owner: 'Alice',
      locks: ['Bob Padlock 🔵'],
      descEn: 'Pass 3: Alice unlocks and removes HER padlock using her secret key, leaving ONLY Bob’s padlock, and mails it back!',
      descBn: 'ধাপ ৩: অ্যালিস নিজের চাবি দিয়ে নিজের তালা খুলে ফেলে, ফলে এখন শুধু ববের তালা ঝুলছে—এবং বাক্সটি আবার ববের কাছে পাঠায়!',
    },
    {
      step: 3,
      owner: 'Bob',
      locks: [],
      descEn: 'Unlocked! Bob removes HIS own padlock with his private key and reads the secret—zero keys ever crossed the network!',
      descBn: 'খুলে গেছে! বব নিজের চাবি দিয়ে নিজের তালা খুলে গোপন বার্তা পড়ে নেয়—নেটওয়ার্কে কোনো চাবিই আদান-প্রদান হয়নি!',
    },
  ];

  const current3Pass = THREE_PASS_STEPS[threePassStep];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
              Interactive Postal Padlock &amp; Key Exchange Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 08 · Slides 23–36, 43</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Symmetric Key Scaling vs. Asymmetric Open-Padlock &amp; Three-Pass Protocol
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'সিমেট্রিক চাবি বিতরণের সমস্যা n(n-1)/2, পাবলিক/প্রাইভেট তালার জাদু এবং চাবি ছাড়াই থ্রি-পাস প্রোটোকল দেখুন।'
              : 'Explore why symmetric keys explode as n(n−1)/2, how open padlocks solve secrecy & signatures, and how 3-pass avoids sending keys!'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          {[
            { id: 'symmetric', label: '1. Symmetric + n(n−1)/2' },
            { id: 'asymmetric', label: '2. Asymmetric Padlock' },
            { id: 'threepass', label: '3. Three-Pass Protocol' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setProtocolTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                protocolTab === t.id
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          TAB 1: SYMMETRIC POSTAL ANALOGY + KEY EXPLOSION METER
         ======================================================== */}
      {protocolTab === 'symmetric' && (
        <div className="space-y-5">
          {/* Postal Box Visualization */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-4">
            <div className="text-xs font-black text-amber-400">
              Slide 24–25: Symmetric-Key Postal Analogy (EK = DK · Shared Secret Key)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="p-4 rounded-xl bg-neutral-900 border border-amber-500/40 space-y-1.5 text-center">
                <Lock className="w-6 h-6 mx-auto text-amber-400" />
                <div className="text-xs font-black">Alice Encrypts</div>
                <p className="text-[11px] text-neutral-300">
                  Locks box with <strong>Shared Key #1</strong> and drops it into insecure public mail.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-1.5 text-center">
                <KeyRound className="w-6 h-6 mx-auto text-rose-400" />
                <div className="text-xs font-black text-rose-300">The Catch: Key Distribution!</div>
                <p className="text-[11px] text-neutral-300">
                  How does Bob get an identical copy of <strong>Key #1</strong> safely? (Face-to-face, trusted courier David, or encrypted envelope!)
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/40 space-y-1.5 text-center">
                <Unlock className="w-6 h-6 mx-auto text-emerald-400" />
                <div className="text-xs font-black">Bob Decrypts</div>
                <p className="text-[11px] text-neutral-300">
                  Uses the <strong>exact same key</strong> to unlock and reply. (Both know the same secret!)
                </p>
              </div>
            </div>
          </div>

          {/* Community Key Explosion Formula Calculator (Slide 34 & 43) */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-500" />
                <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
                  Community Key Explosion Calculator (Slide 34 &amp; 43)
                </h4>
              </div>
              <span className="font-mono text-xs font-black px-3 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-400">
                n = {communitySize} People
              </span>
            </div>

            <input
              type="range"
              min="2"
              max="30"
              value={communitySize}
              onChange={(e) => setCommunitySize(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-rose-500/40 space-y-1">
                <div className="text-xs font-bold text-rose-500">
                  Symmetric-Key Formula: n(n − 1) / 2
                </div>
                <div className="text-2xl font-black font-mono text-neutral-900 dark:text-white">
                  {symKeysNeeded} Shared Secret Keys
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Every pair needs its own private key! At 100 people, that explodes to <strong>4,950 keys</strong>!
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-emerald-500/40 space-y-1">
                <div className="text-xs font-bold text-emerald-500">
                  Asymmetric-Key Formula: Only n Key Pairs
                </div>
                <div className="text-2xl font-black font-mono text-neutral-900 dark:text-white">
                  {asymKeyPairsNeeded} Personal Key Pairs
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Each person keeps 1 secret private key and shares 1 public padlock openly!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: ASYMMETRIC OPEN PADLOCK & DUAL MODES (SLIDES 29-32)
         ======================================================== */}
      {protocolTab === 'asymmetric' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAsymMode('confidentiality')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                asymMode === 'confidentiality'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Mode 1: Confidentiality / Privacy (Slide 31)</span>
            </button>
            <button
              type="button"
              onClick={() => setAsymMode('signature')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                asymMode === 'signature'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <FileSignature className="w-3.5 h-3.5" />
              <span>Mode 2: Digital Signature / Authenticity (Slide 32)</span>
            </button>
          </div>

          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            {asymMode === 'confidentiality' ? (
              <>
                <div className="text-xs font-black text-sky-400">
                  Rule: &quot;Receiver&apos;s PUBLIC padlock locks it → Only Receiver&apos;s PRIVATE key unlocks it!&quot;
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div className="p-4 rounded-xl bg-neutral-900 border border-sky-500/40 space-y-2">
                    <div className="text-xs font-black text-sky-300">1. Rassel / Alice (Sender)</div>
                    <p className="text-[11px] text-neutral-300">
                      Grabs <strong>Ellen&apos;s OPEN Public Padlock (Public Key)</strong> and snaps it onto the secret box!
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-2 text-center">
                    <div className="text-xs font-black text-rose-300">Interceptor (Eve) Fails!</div>
                    <p className="text-[11px] text-neutral-300">
                      Even though Eve ALSO has Ellen&apos;s Public Key, a public padlock only <strong>locks</strong>—it cannot unlock the box!
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/40 space-y-2">
                    <div className="text-xs font-black text-emerald-300">2. Ellen / Bob (Receiver)</div>
                    <p className="text-[11px] text-neutral-300">
                      Uses her strictly secret <strong>Private Key</strong> (which never left her pocket) to unlock and read!
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs font-black text-emerald-400">
                  Rule: &quot;Sender signs with SENDER&apos;S PRIVATE key → Anyone verifies with SENDER&apos;S PUBLIC key!&quot;
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/40 space-y-2">
                    <div className="text-xs font-black text-emerald-300">1. Legitimate Vendor (Sender)</div>
                    <p className="text-[11px] text-neutral-300">
                      Encrypts / signs receipt using <strong>Vendor&apos;s Own Private Key</strong>—nobody else in the world possesses this key!
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-950/30 border border-sky-500/40 space-y-2 text-center">
                    <ShieldCheck className="w-6 h-6 mx-auto text-sky-400" />
                    <div className="text-xs font-black text-sky-300">Non-Repudiation Guaranteed!</div>
                    <p className="text-[11px] text-neutral-300">
                      The sender CANNOT deny sending it later, and an imposter cannot forge the signature!
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/40 space-y-2">
                    <div className="text-xs font-black text-emerald-300">2. Rassel (E-Customer)</div>
                    <p className="text-[11px] text-neutral-300">
                      Verifies with the <strong>Vendor&apos;s Public Key</strong>—100% certain the vendor is genuine!
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: THREE-PASS PROTOCOL ANIMATOR (SLIDE 36)
         ======================================================== */}
      {protocolTab === 'threepass' && (
        <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-violet-400">
              Slide 36: Three-Pass Protocol (ZERO Keys Sent Across the Network!)
            </span>
            <button
              type="button"
              onClick={() => setThreePassStep(0)}
              className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {THREE_PASS_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setThreePassStep(idx)}
                className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  threePassStep === idx
                    ? 'bg-violet-600 border-violet-400 text-white'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                }`}
              >
                {idx < 3 ? `Pass ${idx + 1}` : 'Opened ✓'}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-black/50 border border-violet-500/30 text-center space-y-3">
            <div className="text-xs font-mono text-neutral-400">
              Currently Holding Box: <strong className="text-white">{current3Pass.owner}</strong>
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-neutral-900 border border-neutral-700">
              <span className="text-xs font-black text-amber-300">📦 Secret Box</span>
              {current3Pass.locks.length === 0 ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                  UNLOCKED! Secret Read ✓
                </span>
              ) : (
                current3Pass.locks.map((lk) => (
                  <span
                    key={lk}
                    className="px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-500/40 text-xs font-bold text-white"
                  >
                    {lk}
                  </span>
                ))
              )}
            </div>

            <p className="text-xs text-neutral-200 max-w-xl mx-auto leading-relaxed">
              {lang === 'bn' ? current3Pass.descBn : current3Pass.descEn}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setThreePassStep((s) => (s + 1) % THREE_PASS_STEPS.length)}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{threePassStep === 3 ? 'Replay 3-Pass' : 'Next Pass'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SymmetricVsAsymmetricPadlockLab;
