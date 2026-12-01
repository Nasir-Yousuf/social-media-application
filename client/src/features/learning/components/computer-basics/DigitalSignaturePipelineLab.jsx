import React, { useState, useEffect } from 'react';
import {
  FileSignature,
  Play,
  StepForward,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Clock,
  AlertTriangle,
  KeyRound,
  CopyCheck,
} from 'lucide-react';
import { computeVisualDigest128 } from '../../utils/cipherAndHashLab';

const SIGNATURE_PRESETS = [
  { label: 'Bank Order: "Pay Bob $100"', msg: 'Pay Bob $100' },
  { label: 'Slide 7: "Pay Eve $50"', msg: 'Pay Eve $50' },
  { label: 'Grade Report: "Alice = A+"', msg: 'Course Grade Report: Alice = A+' },
];

export const DigitalSignaturePipelineLab = ({ lang = 'both' }) => {
  const [message, setMessage] = useState('Pay Bob $100');
  const [encryptEnvelope, setEncryptEnvelope] = useState(true); // Steps 5-6 in Slide 4
  const [includeTimestamp, setIncludeTimestamp] = useState(true); // Slide 7 Replay protection
  const [tamperActive, setTamperActive] = useState(false);
  const [replayAttempted, setReplayAttempted] = useState(false);
  const [step, setStep] = useState(0); // 0 idle, 1 hash, 2 sign PR_Alice, 3 envelope/channel, 4 bob unwrap & hash, 5 compare result
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState('pipeline'); // 'pipeline' | 'comparison'

  const effectiveMessage = message.trim() || 'Pay Bob $100';
  const signedPayload = includeTimestamp
    ? `${effectiveMessage} | TS=2026-12-01T15:50Z`
    : effectiveMessage;

  const senderDigest = computeVisualDigest128(signedPayload);
  const simulatedSig = `SIG_PR_ALICE[${senderDigest.rawHex.slice(0, 16)}...]`;

  const transmittedPayload = tamperActive
    ? `${effectiveMessage.replace(/100|50|Bob/g, (m) => (m === '100' ? '9999' : m === '50' ? '5000' : 'Eve'))}${includeTimestamp ? ' | TS=2026-12-01T15:50Z' : ''} (TAMPERED)`
    : signedPayload;

  const bobComputedDigest = computeVisualDigest128(transmittedPayload);
  // Decrypted digest from S using Alice's Public Key matches original senderDigest unless spoofed
  const digestsMatch = senderDigest.rawHex === bobComputedDigest.rawHex;
  const replayBlocked = replayAttempted && includeTimestamp;
  const verificationPassed = digestsMatch && !replayBlocked;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => {
      if (step < 5) {
        setStep((s) => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  const handlePlay = () => {
    setStep(1);
    setIsPlaying(true);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setStep((s) => (s < 5 ? s + 1 : 0));
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              Interactive Signing &amp; Verification Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 10 · Slides 3–10</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Digital Signature 10-Step Pipeline &amp; Replay Defense Studio
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'কীভাবে হ্যাশ ডাইজেস্ট ও প্রাইভেট কী দিয়ে ডিজিটাল স্বাক্ষর তৈরি হয় এবং ইভ মাঝপথে বার্তা বদলালে বা রি-প্লে করলে কীভাবে ধরা পড়ে তা দেখুন।'
              : 'Sign a message with Alice’s Private Key, toggle Slide 4’s envelope encryption & Slide 7 timestamps, and test tampering or replay attacks.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('pipeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'pipeline'
                ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            Signing Pipeline (Slides 4–5)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('comparison')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'comparison'
                ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            Ink vs. Crypto vs. Signature (Slides 6–10)
          </button>
        </div>
      </div>

      {activeTab === 'pipeline' ? (
        <div className="space-y-5">
          {/* Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {SIGNATURE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setMessage(p.msg);
                      setTamperActive(false);
                      setReplayAttempted(false);
                      setStep(0);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 hover:border-indigo-500 cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setStep(5);
                }}
                placeholder="Type message M to sign..."
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-sm font-mono text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="lg:col-span-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEncryptEnvelope((v) => !v)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  encryptEnvelope
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-500'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Steps 5–6 Envelope (Bob Public Key): {encryptEnvelope ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIncludeTimestamp((v) => !v)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  includeTimestamp
                    ? 'bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300'
                    : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-500'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Slide 7 Timestamp: {includeTimestamp ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTamperActive((v) => !v);
                  setStep(5);
                }}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  tamperActive
                    ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{tamperActive ? 'Eve Modified M!' : 'Simulate Eve Tampering M'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReplayAttempted((v) => !v);
                  setStep(5);
                }}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  replayAttempted
                    ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                }`}
              >
                <CopyCheck className="w-3.5 h-3.5" />
                <span>{replayAttempted ? 'Replay Attack Active!' : 'Simulate Eve Replaying Copy'}</span>
              </button>
            </div>
          </div>

          {/* Animation bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlay}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Animate 10-Step Process</span>
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-700 dark:text-neutral-300 hover:border-indigo-500 flex items-center gap-1.5 cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>Next Step ({step}/5)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep(0);
                setTamperActive(false);
                setReplayAttempted(false);
              }}
              className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* 3-Column Visual Flow: Alice (Signing) -> Channel -> Bob (Verification) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Alice */}
            <div
              className={`rounded-2xl p-4 border transition-all space-y-2.5 ${
                step === 1 || step === 2
                  ? 'border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/20'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  1. Alice (Sender Signing)
                </span>
                <FileSignature className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-[11px] space-y-1.5 font-mono">
                <div className="p-2 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <span className="text-neutral-400 block text-[10px]">Message M:</span>
                  <span className="text-neutral-800 dark:text-neutral-200 break-all">{signedPayload}</span>
                </div>
                <div
                  className={`p-2 rounded-lg border transition-opacity ${
                    step >= 1
                      ? 'bg-sky-500/10 border-sky-500/30 opacity-100'
                      : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 opacity-50'
                  }`}
                >
                  <span className="text-sky-600 dark:text-sky-400 block text-[10px] font-bold">
                    Step 2: Hash Digest h = H(M):
                  </span>
                  <span className="text-sky-800 dark:text-sky-200 break-all">
                    {senderDigest.formatted.slice(0, 19)}...
                  </span>
                </div>
                <div
                  className={`p-2 rounded-lg border transition-opacity ${
                    step >= 2
                      ? 'bg-indigo-500/10 border-indigo-500/30 opacity-100'
                      : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 opacity-50'
                  }`}
                >
                  <span className="text-indigo-600 dark:text-indigo-400 block text-[10px] font-bold">
                    Steps 3–4: S = Encrypt(h, Alice’s PRIVATE Key):
                  </span>
                  <span className="text-indigo-800 dark:text-indigo-200 break-all">{simulatedSig}</span>
                </div>
              </div>
            </div>

            {/* Channel + Eve */}
            <div
              className={`rounded-2xl p-4 border transition-all space-y-2.5 ${
                step === 3
                  ? 'border-amber-500 bg-amber-500/5 ring-2 ring-amber-500/20'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  2. Untrusted Channel [M || S]
                </span>
                <KeyRound className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-[11px] space-y-2">
                <div
                  className={`p-2.5 rounded-lg border font-mono ${
                    encryptEnvelope
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {encryptEnvelope ? (
                    <>
                      <span className="font-bold block text-[10px]">
                        Steps 5–6 Confidential Envelope Active:
                      </span>
                      Wrapped with Bob’s Public Key (Confidentiality + Auth!). Even Eve cannot read plaintext M in transit.
                    </>
                  ) : (
                    <>
                      <span className="font-bold block text-[10px]">
                        Plain Signature Only (Slide 9 N.B.):
                      </span>
                      Packet [M || S] travels readable! Signatures alone prove authenticity &amp; integrity, NOT secrecy.
                    </>
                  )}
                </div>

                {tamperActive && (
                  <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 font-bold">
                    Eve altered M in transit → &quot;{transmittedPayload.slice(0, 38)}...&quot;
                  </div>
                )}

                {replayAttempted && (
                  <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200 font-bold">
                    {includeTimestamp
                      ? 'Eve re-sent old captured [M || S], but Bob sees expired Timestamp TS!'
                      : 'No Timestamp! Eve replayed "Pay Eve" packet and identical copy looks brand new (Slide 7)!'}
                  </div>
                )}
              </div>
            </div>

            {/* Bob */}
            <div
              className={`rounded-2xl p-4 border transition-all space-y-2.5 ${
                step >= 4
                  ? verificationPassed
                    ? 'border-emerald-500 bg-emerald-500/5 ring-2 ring-emerald-500/20'
                    : 'border-rose-500 bg-rose-500/5 ring-2 ring-rose-500/20'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  3. Bob (Verification &amp; Verdict)
                </span>
                {verificationPassed ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                )}
              </div>
              <div className="text-[11px] font-mono space-y-1.5">
                <div className="p-2 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <span className="text-neutral-400 block text-[10px]">
                    Step 8 — Recomputed h = H(Received M):
                  </span>
                  <span className={digestsMatch ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>
                    {bobComputedDigest.formatted.slice(0, 19)}...
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <span className="text-neutral-400 block text-[10px]">
                    Step 9 — h&apos; = Decrypt(S, Alice’s PUBLIC Key):
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    {senderDigest.formatted.slice(0, 19)}...
                  </span>
                </div>

                {step >= 5 && (
                  <div
                    className={`p-2.5 rounded-lg border font-sans font-bold flex items-start gap-2 ${
                      verificationPassed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {verificationPassed ? (
                      <>
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          VALID (h === h&apos;)! Authentic sender Alice, intact data, non-repudiation guaranteed.
                          {replayAttempted && !includeTimestamp ? ' (Warning: Replay succeeded because Timestamp was OFF!)' : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          {!digestsMatch
                            ? 'REJECTED (h ≠ h\')! Message was altered after signing — digital signature invalidated!'
                            : 'REJECTED! Replay detected via expired Timestamp!'}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Slide 6-7 Table */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-neutral-50 dark:bg-neutral-900/40">
            <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
              Conventional Ink Signature vs. Digital Signature (Slides 6–7)
            </h4>
            <div className="space-y-2 text-xs">
              {[
                {
                  keyPoint: 'Inclusion',
                  conv: 'Written directly ON the check/paper (single combined artifact).',
                  dig: 'Sent as TWO separate items: Message (M) + separate Digital Signature (S).',
                },
                {
                  keyPoint: 'Verification',
                  conv: 'Visual comparison with signature specimen on file.',
                  dig: 'Mathematical algorithm combines Message + Signature using Signer’s Public Key.',
                },
                {
                  keyPoint: 'Relationship',
                  conv: 'One-to-many (same handwritten signature signs hundreds of documents).',
                  dig: 'One-to-one (Msg #1’s signature CANNOT verify Msg #2 — bound to exact bits!).',
                },
                {
                  keyPoint: 'Duplicity & Replay',
                  conv: 'Photocopy looks visibly different from original wet-ink paper.',
                  dig: 'Bit-for-bit duplicate is identical! Needs a Timestamp (t) to stop Eve replaying.',
                },
              ].map((row) => (
                <div
                  key={row.keyPoint}
                  className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-2"
                >
                  <div className="font-black text-indigo-600 dark:text-indigo-400">{row.keyPoint}</div>
                  <div className="text-neutral-600 dark:text-neutral-400">
                    <span className="font-bold text-neutral-800 dark:text-neutral-200 block text-[10px]">Ink:</span>
                    {row.conv}
                  </div>
                  <div className="text-neutral-600 dark:text-neutral-300">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-[10px]">Digital:</span>
                    {row.dig}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slide 10 Cryptosystem vs Digital Signature */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-neutral-50 dark:bg-neutral-900/40">
            <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
              Cryptosystem vs. Digital Signature Key Ownership (Slide 10)
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-1">
                <div className="font-black text-sky-700 dark:text-sky-300">
                  Asymmetric Cryptosystem (Secrecy / Confidentiality)
                </div>
                <p className="text-neutral-700 dark:text-neutral-300">
                  Uses the <strong>RECEIVER’s keys</strong>: Alice encrypts with <strong>Bob’s Public Key</strong>, and Bob decrypts with <strong>Bob’s Private Key</strong>.
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                  Protects Confidentiality, NOT Sender Authenticity (anyone has Bob’s public key!).
                </p>
              </div>

              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
                <div className="font-black text-indigo-700 dark:text-indigo-300">
                  Digital Signature (Authenticity, Integrity &amp; Non-repudiation)
                </div>
                <p className="text-neutral-700 dark:text-neutral-300">
                  Uses the <strong>SENDER’s keys</strong>: Alice signs with <strong>Alice’s Private Key</strong>, and Bob verifies with <strong>Alice’s Public Key</strong>.
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                  Provides Authenticity, Integrity &amp; Non-repudiation — NOT Confidentiality (combine with Slide 4 Steps 5–6 to get all 4!).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigitalSignaturePipelineLab;
