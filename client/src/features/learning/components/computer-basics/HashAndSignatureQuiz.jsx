import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  Eye,
  EyeOff,
  HelpCircle,
  BookOpen,
} from 'lucide-react';

const MCQS = [
  {
    id: 'm10-q1',
    question: 'Who first proposed the concept of a Digital Signature, and in what year?',
    options: [
      'Ron Rivest in 1995',
      'Whitfield Diffie (Stanford University) in 1976',
      'Julius Caesar in 50 BCE',
      'Lester S. Hill in 1929',
    ],
    correctIndex: 1,
    explanation:
      'Digital signature was first proposed in 1976 by Whitfield Diffie of Stanford University (Slide 3).',
  },
  {
    id: 'm10-q2',
    question: 'How is a digital signature created on the sender side before optional envelope encryption?',
    options: [
      'Hash the message M into a digest h, then encrypt digest h with the SENDER’s PRIVATE key.',
      'Encrypt M directly with the RECEIVER’s public key.',
      'Compress M with ZIP and attach a password.',
      'Scan a handwritten pen signature into a JPEG.',
    ],
    correctIndex: 0,
    explanation:
      'The sender hashes M to get message digest h, then encrypts h with their own PRIVATE key. The recipient verifies with the sender’s PUBLIC key (Slides 3–5).',
  },
  {
    id: 'm10-q3',
    question: 'Which security service is NOT provided by a plain Digital Signature (Slide 9 N.B.)?',
    options: [
      'Sender Authentication',
      'Message Integrity',
      'Non-repudiation',
      'Confidentiality of the message',
    ],
    correctIndex: 3,
    explanation:
      'A digital signature provides Authentication, Integrity, and Non-repudiation — NOT Confidentiality. For confidentiality, Steps 5–6 also encrypt with the recipient’s public key!',
  },
  {
    id: 'm10-q4',
    question: 'Why does a digital signature need a factor of time (such as a timestamp) on documents like "Pay Eve"?',
    options: [
      'To make the font larger in PDF viewers.',
      'Because digital copies are identical to originals — without a timestamp, Eve can replay the old signed document to get paid twice!',
      'To speed up MD5 from 128 bits to 512 bits.',
      'Because asymmetric keys expire every 5 seconds.',
    ],
    correctIndex: 1,
    explanation:
      'Slide 7: Unlike paper ink, a copied digital file is identical to the original, so Eve can replay old signed instructions unless a timestamp binds it to one time.',
  },
  {
    id: 'm10-q5',
    question: 'What are the exact block size and output digest lengths of MD5 and SHA-1 (Slide 17)?',
    options: [
      'MD5: 512-bit blocks → 128-bit digest · SHA-1: 160-bit digest (both Merkle–Damgård)',
      'MD5: 64-bit digest · SHA-1: 128-bit digest',
      'MD5: 256-bit digest · SHA-1: 512-bit digest',
      'Both compress text to variable length outputs.',
    ],
    correctIndex: 0,
    explanation:
      'MD5 divides messages into 512-bit blocks and produces a 128-bit digest; NIST’s SHA-1 produces a 160-bit digest. Both use Merkle–Damgård construction.',
  },
  {
    id: 'm10-q6',
    question: 'How does Slide 19 safely verify passwords during login if attackers can steal the password table?',
    options: [
      'It stores plaintext passwords in hidden folders.',
      'It stores only the one-way hash digest h(P_A); during login it hashes the typed password h(Pass) and checks if h(Pass) === h(P_A).',
      'It removes all passwords completely.',
      'It encrypts passwords with Caesar shift k = 3.',
    ],
    correctIndex: 1,
    explanation:
      'Storing one-way hashes makes recovering original passwords from a compromised file practically impossible.',
  },
  {
    id: 'm10-q7',
    question: 'Which hash property specifically defends against the Birthday Attack (Slide 23)?',
    options: [
      'Pre-image resistance',
      'Division-remainder indexing',
      'Strong Collision Resistance (requiring digests at least twice as long as pre-image bit strength)',
      'Symmetric key wrapping',
    ],
    correctIndex: 2,
    explanation:
      'Collision resistance means it is infeasible to find ANY pair m1 ≠ m2 with H(m1) = H(m2), requiring 2× bit length to defeat the Birthday Attack.',
  },
  {
    id: 'm10-q8',
    question: 'Using Slide 25’s Division-Remainder method H(k) = k mod 97, what is H(3205) (0-based vs 1-based)?',
    options: [
      '04 (0-based) or 05 (1-based)',
      '72 (0-based) or 73 (1-based)',
      '37 (0-based) or 38 (1-based)',
      '67 (0-based) or 68 (1-based)',
    ],
    correctIndex: 0,
    explanation: '3205 = 97 × 33 + 4, so 3205 mod 97 = 04 (and 04 + 1 = 05 if memory addresses start at 01).',
  },
  {
    id: 'm10-q9',
    question: 'Using Slide 26’s Mid-Square method on k = 3205 (3205² = 10272025), what is the 2-digit hash address?',
    options: ['10', '25', '72', '04'],
    correctIndex: 2,
    explanation:
      'Deleting digits from both ends leaves the 4th and 5th digits from right: 102[72]025 → 72.',
  },
  {
    id: 'm10-q10',
    question: 'Why does a Message Authentication Code (MAC) fail to provide Non-repudiation (Slide 11)?',
    options: [
      'Because MACs do not work on text messages.',
      'Because sender and receiver share the SAME secret key K_AB, so the receiver could also have fabricated the tag!',
      'Because MACs always compress to 2 bits.',
      'Because MACs expose the secret key in plaintext inside every packet.',
    ],
    correctIndex: 1,
    explanation:
      'Both Alice and Bob hold shared key K_AB in a MAC, so an outside judge cannot prove Alice generated the tag rather than Bob!',
  },
];

const MATRIX_DRILL = [
  { id: 'd1', label: 'Plain Unkeyed Hash H(M)', expected: 'fingerprint-only' },
  { id: 'd2', label: 'Keyed-Hash MAC H(K || M || K)', expected: 'auth-shared' },
  { id: 'd3', label: 'Digital Signature E(PR_sender, H(M))', expected: 'non-repudiation' },
  { id: 'd4', label: 'Mid-Square Hash H(k) from k²', expected: 'table-indexing' },
];

const FLASHCARDS = [
  {
    q: 'Difference between Cryptography & Digital Signature Key Usage (Slide 10)?',
    a: 'An asymmetric cryptosystem uses the RECEIVER’s public/private keys (for Confidentiality). A digital signature uses the SENDER’s private/public keys (for Authentication, Integrity & Non-repudiation).',
  },
  {
    q: 'Pre-image vs. Second Pre-image vs. Collision Resistance?',
    a: 'Pre-image: given h, hard to find any m with H(m)=h. Second pre-image: given m1, hard to find m2≠m1 with H(m2)=H(m1). Collision: hard to find ANY two m1≠m2 with H(m1)=H(m2).',
  },
  {
    q: '3 Ways to Authenticate Messages Using Hash Codes (Slide 31)?',
    a: '(a) Encrypt digest with shared symmetric key K, (b) Encrypt digest with sender’s private key PR_a (Digital Signature), or (c) Keyed-hash MAC computing H(K || M || K) with no encryption!',
  },
];

export const HashAndSignatureQuiz = ({ onComplete }) => {
  const [answers, setAnswers] = useState({});
  const [matrixChoices, setMatrixChoices] = useState({});
  const [revealedCards, setRevealedCards] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const mcqScore = MCQS.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const drillScore = MATRIX_DRILL.reduce(
    (sum, item) => (matrixChoices[item.id] === item.expected ? sum + 1 : sum),
    0
  );
  const totalScore = mcqScore + drillScore;
  const totalPossible = MCQS.length + MATRIX_DRILL.length;
  const percent = Math.round((totalScore / totalPossible) * 100);

  const handleSubmit = () => {
    setSubmitted(true);
    if (percent >= 70 && onComplete) onComplete();
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            Module 10 Mastery Assessment
          </span>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Digital Signature, Hash &amp; MAC Checkpoint ({totalPossible} Questions)
          </h3>
        </div>

        <button
          type="button"
          onClick={() => {
            setAnswers({});
            setMatrixChoices({});
            setSubmitted(false);
          }}
          className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Quiz</span>
        </button>
      </div>

      {/* MCQs */}
      <div className="space-y-4">
        {MCQS.map((q, idx) => {
          const picked = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-2.5 bg-neutral-50/70 dark:bg-neutral-900/40"
            >
              <div className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-neutral-100">
                {idx + 1}. {q.question}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  let style =
                    'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300';
                  if (submitted) {
                    if (isCorrect) style = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold';
                    else if (isPicked) style = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400';
                  } else if (isPicked) {
                    style = 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left px-3 py-2 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {submitted && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Role Matching Drill */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-indigo-500/5">
        <div className="flex items-center gap-2 text-xs font-black text-indigo-700 dark:text-indigo-300">
          <HelpCircle className="w-4 h-4" />
          <span>Role Classification Drill (Match Mechanism to Security Role)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MATRIX_DRILL.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5"
            >
              <div className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{item.label}</div>
              <select
                value={matrixChoices[item.id] || ''}
                onChange={(e) =>
                  setMatrixChoices((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs"
              >
                <option value="">-- Select primary guarantee --</option>
                <option value="fingerprint-only">File fingerprint / accidental checksum (no secret key)</option>
                <option value="auth-shared">Integrity + Auth via shared secret (no Non-repudiation)</option>
                <option value="non-repudiation">Integrity + Auth + Judge-Proof Non-repudiation</option>
                <option value="table-indexing">Fast O(1) hash table slot lookup formula</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Award className="w-4 h-4" />
          <span>Submit Checkpoint &amp; Check Score</span>
        </button>

        {submitted && (
          <div
            className={`px-4 py-2 rounded-xl border text-xs font-black ${
              percent >= 70
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
            }`}
          >
            Score: {totalScore}/{totalPossible} ({percent}%) — {percent >= 70 ? 'Mastery Unlocked!' : 'Review explanations & retry (70%+ marks lesson complete)'}
          </div>
        )}
      </div>

      {/* Short Answer Revision Cards */}
      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-1.5 text-xs font-black text-neutral-700 dark:text-neutral-300">
          <BookOpen className="w-4 h-4 text-emerald-500" />
          <span>Exam Short-Answer Revision Cards</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FLASHCARDS.map((card, i) => {
            const open = !!revealedCards[i];
            return (
              <div
                key={card.q}
                className="p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-2 text-xs"
              >
                <div className="font-bold text-neutral-900 dark:text-neutral-100">{card.q}</div>
                <button
                  type="button"
                  onClick={() => setRevealedCards((p) => ({ ...p, [i]: !p[i] }))}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 cursor-pointer"
                >
                  {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{open ? 'Hide Answer' : 'Reveal Answer'}</span>
                </button>
                {open && <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">{card.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HashAndSignatureQuiz;
