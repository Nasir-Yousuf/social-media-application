import React, { useState, useEffect } from 'react';
import {
  Shield,
  Zap,
  Lock,
  Play,
  RotateCcw,
  ArrowRight,
  Cpu,
} from 'lucide-react';

const KEY_STRENGTHS = [
  {
    name: 'DES (1974 · IBM)',
    bits: '56-bit Symmetric',
    status: 'Broken / Legacy',
    color: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    desc: 'First major commercial symmetric cipher, but 56 bits (~7.2×10¹⁶ keys) can be brute-forced by modern computers.',
  },
  {
    name: 'IDEA (1991 · Switzerland)',
    bits: '128-bit Key / 64-bit Blocks',
    status: 'Classic PGP',
    color: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    desc: 'Strong 128-bit symmetric encryption widely used in earlier PGP (Pretty Good Privacy) email security.',
  },
  {
    name: '3DES (Triple DES)',
    bits: '168-bit (3 × 56-bit Keys)',
    status: 'Hardened DES',
    color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    desc: 'Runs Encrypt(K1) → Decrypt(K2) → Encrypt(K3) on each block, vastly multiplying brute-force difficulty.',
  },
  {
    name: 'AES (Modern Standard)',
    bits: '128 / 192 / 256-bit Symmetric',
    status: 'Ultra Fast & Secure ✓',
    color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    desc: 'Hardware-accelerated symmetric block cipher securing Wi-Fi, disk encryption, and HTTPS bulk data.',
  },
  {
    name: 'RSA (1978 · MIT)',
    bits: '512 (Weak) · 768 · 1024–2048+ bit Asymmetric',
    status: 'Public-Key Standard',
    color: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    desc: 'Named for Rivest, Shamir & Adleman: 512-bit is weak, 1024+ bit resists attacks, ideal for key exchange & signatures.',
  },
];

export const CryptosystemsAndHybridLab = ({ lang = 'both' }) => {
  const [tab, setTab] = useState('hybrid'); // 'hybrid' | '3des'
  const [hybridStep, setHybridStep] = useState(0); // 0..3
  const [isPlaying, setIsPlaying] = useState(false);
  const [desStep, setDesStep] = useState(0); // 0..3
  const [selectedAlgIdx, setSelectedAlgIdx] = useState(3);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (hybridStep < 3) {
        setHybridStep((s) => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 950);
    return () => clearTimeout(timer);
  }, [isPlaying, hybridStep]);

  const HYBRID_STEPS = [
    {
      title: 'Step 1: Generate Fast AES Session Key',
      desc: 'Alice’s browser creates a fresh random 128/256-bit Symmetric AES key (super fast for big data!).',
    },
    {
      title: 'Step 2: Asymmetric RSA Protects Only the Tiny Key',
      desc: 'RSA (Asymmetric) is slow for big files—so Alice uses Bob’s RSA Public Key ONLY to lock & send the tiny AES key safely!',
    },
    {
      title: 'Step 3: Bob Unlocks the AES Key with Private RSA Key',
      desc: 'Bob uses his secret RSA Private Key to recover the shared AES session key. Now both share it without ever sending it in plaintext!',
    },
    {
      title: 'Step 4: Fast Symmetric AES Encrypts All Bulk Traffic!',
      desc: 'Slide 39 Insight: Asymmetric + Symmetric work in parallel! RSA handled key exchange/authentication; AES encrypts gigabytes of video & pages effortlessly.',
    },
  ];

  const THREE_DES_STAGES = [
    { label: 'Input 64-bit Block', val: 'DATA_01' },
    { label: '1. Encrypt with Key 1', val: '#9x!Q2a' },
    { label: '2. Decrypt with Key 2', val: 'm4@Z8pL' },
    { label: '3. Encrypt with Key 3', val: '7F!k$9W' },
  ];

  const alg = KEY_STRENGTHS[selectedAlgIdx];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Interactive Cryptosystems &amp; Hybrid Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 08 · Slides 37–39</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            RSA, DES, 3DES (E-D-E), IDEA &amp; Why Symmetric + Asymmetric Work Together
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কেন অ্যাসিমেট্রিক (RSA) এবং সিমেট্রিক (AES) একসাথে ব্যবহৃত হয় এবং 3DES কীভাবে E-D-E ধাপে কাজ করে তা দেখুন।'
              : 'Watch how slow RSA and fast AES team up in real websites, and step through 3DES Encrypt-Decrypt-Encrypt!'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setTab('hybrid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'hybrid'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Hybrid RSA + AES
          </button>
          <button
            type="button"
            onClick={() => setTab('3des')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === '3des'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            3DES (E-D-E) &amp; Key Sizes
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: HYBRID RSA + AES ANIMATION (SLIDE 39)
         ======================================================== */}
      {tab === 'hybrid' && (
        <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HYBRID_STEPS.map((st, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHybridStep(idx);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  idx === hybridStep
                    ? 'border-emerald-400 bg-emerald-500/20 text-white'
                    : idx < hybridStep
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-400'
                }`}
              >
                <div className="text-[10px] font-mono">Phase {idx + 1}</div>
                <div className="text-[11px] font-black mt-0.5 line-clamp-1">{st.title.replace(/^Step \d: /, '')}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-xl border space-y-2 transition-all ${
                hybridStep === 1 || hybridStep === 2
                  ? 'border-violet-400 bg-violet-950/30 scale-[1.02]'
                  : 'border-neutral-800 bg-neutral-900/70'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black text-violet-300">
                <span className="flex items-center gap-1.5"><Lock className="w-4 h-4" /> Asymmetric Layer (RSA / ECC)</span>
                <span className="text-[10px] font-mono">Slower · 1024–2048+ bits</span>
              </div>
              <p className="text-xs text-neutral-300">
                Handles <strong>Authentication</strong>, <strong>Digital Signatures</strong>, and securely delivering the tiny session key.
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border space-y-2 transition-all ${
                hybridStep === 0 || hybridStep === 3
                  ? 'border-emerald-400 bg-emerald-950/30 scale-[1.02]'
                  : 'border-neutral-800 bg-neutral-900/70'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black text-emerald-300">
                <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" /> Symmetric Layer (AES)</span>
                <span className="text-[10px] font-mono">Blazing Fast · Hardware CPU</span>
              </div>
              <p className="text-xs text-neutral-300">
                Once the key is shared, AES encrypts <strong>large messages, banking data, and HD video streams</strong> at wire speed!
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <div className="text-xs font-black text-emerald-400">{HYBRID_STEPS[hybridStep].title}</div>
            <p className="text-xs text-neutral-200 leading-relaxed">{HYBRID_STEPS[hybridStep].desc}</p>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setHybridStep(0);
                setIsPlaying(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Hybrid Handshake</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setHybridStep(0);
              }}
              className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: 3DES E-D-E PIPELINE & KEY STRENGTH EXPLORER
         ======================================================== */}
      {tab === '3des' && (
        <div className="space-y-5">
          {/* 3DES Stepper */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                <Cpu className="w-4 h-4" />
                <span>Slide 38: Triple DES (3DES) — Encrypt (K1) → Decrypt (K2) → Encrypt (K3) = 168-bit Key</span>
              </div>
              <button
                type="button"
                onClick={() => setDesStep((s) => (s + 1) % THREE_DES_STAGES.length)}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Step E-D-E</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {THREE_DES_STAGES.map((st, idx) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setDesStep(idx)}
                  className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                    idx === desStep
                      ? 'border-amber-400 bg-amber-500/20 scale-105'
                      : idx < desStep
                        ? 'border-emerald-500/40 bg-emerald-950/30'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <div className="text-[10px] font-bold text-neutral-300">{st.label}</div>
                  <div className="font-mono text-sm font-black text-amber-300 mt-1">{st.val}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 5 Cryptosystems Comparison Selector */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {KEY_STRENGTHS.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelectedAlgIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    idx === selectedAlgIdx
                      ? 'bg-sky-600 text-white'
                      : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-sky-400" />
                  <span className="text-sm font-black">{alg.name}</span>
                </div>
                <p className="text-xs text-neutral-300">{alg.desc}</p>
              </div>
              <div className={`px-3 py-2 rounded-xl border text-center shrink-0 ${alg.color}`}>
                <div className="text-[10px] font-mono uppercase">{alg.status}</div>
                <div className="text-xs font-mono font-black">{alg.bits}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CryptosystemsAndHybridLab;
