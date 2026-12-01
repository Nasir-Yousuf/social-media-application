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
    id: 'm11-q1',
    question: 'What is the fundamental difference between Monoalphabetic and Polyalphabetic substitution ciphers?',
    options: [
      'Monoalphabetic uses matrices; Polyalphabetic uses only numbers.',
      'Monoalphabetic is 1-to-1 (every "l" maps to the same symbol, e.g., hello→KHOOR); Polyalphabetic is 1-to-many (each "l" can map differently, e.g., hello→ABNZF).',
      'Polyalphabetic rearranges character positions without changing symbols.',
      'Monoalphabetic cannot be decrypted.',
    ],
    correctIndex: 1,
    explanation:
      'Slides 4–5: In monoalphabetic substitution, each character maps identically regardless of position; polyalphabetic hides letter frequencies with 1-to-many mapping.',
  },
  {
    id: 'm11-q2',
    question: 'In Lecture 11 Slide 10, Julius Caesar communicated with his officers using which additive shift key?',
    options: ['k = 1', 'k = 3 (e.g., "Meet me after the lunch" → "PHHW PH DIWHU WKH OXQFK")', 'k = 12', 'k = 15'],
    correctIndex: 1,
    explanation: 'Julius Caesar used key k = 3, shifting each letter 3 places down the alphabet.',
  },
  {
    id: 'm11-q3',
    question: 'Encrypting "hello" with Additive Cipher key k = 15 yields "WTAAD". During decryption of "A" (00), what does (00 − 15) mod 26 equal?',
    options: ['15 → p', '11 → l (because -15 wraps around to +11 in Z₂₆)', '14 → o', '01 → b'],
    correctIndex: 1,
    explanation: 'Slide 9: Adding 26 to -15 yields 11 in modulo 26, restoring plaintext "l".',
  },
  {
    id: 'm11-q4',
    question: 'Why does the Multiplicative Cipher only permit 12 keys in Z₂₆* (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25)?',
    options: [
      'Because only those 12 numbers are coprime to 26 (given by Euler’s Totient φ(26)) and thus have multiplicative inverses!',
      'Because numbers above 12 never fit in memory.',
      'Because Julius Caesar banned even keys.',
      'Because Z₂₆ only has 12 letters.',
    ],
    correctIndex: 0,
    explanation:
      'Slides 11–12: Only integers coprime to 26 (in Z₂₆*) possess a multiplicative inverse k⁻¹ needed to decrypt.',
  },
  {
    id: 'm11-q5',
    question: 'What is the size of the key domain for any Affine Cipher (Slide 14), and what are its two stages?',
    options: [
      '26 keys · Additive followed by Playfair',
      '26 × 12 = 312 keys · C = (P × k₁ + k₂) mod 26 where k₁ ∈ Z₂₆* and k₂ ∈ Z₂₆',
      '5 × 5 = 25 keys · Two-letter digraph pairs',
      '3,120 keys · Repeating keyword',
    ],
    correctIndex: 1,
    explanation:
      'Slide 14–15: Affine combines multiplicative key k₁ (12 choices) with additive key k₂ (26 choices), creating 26 × 12 = 312 key pairs.',
  },
  {
    id: 'm11-q6',
    question: 'In the Autokey Cipher (Slide 19–21), where do subkeys k₂, k₃, k₄, ... come from?',
    options: [
      'Repeating a 6-letter French keyword over and over.',
      'Automatically from the previous plaintext integer values: k = (k₁, P₁, P₂, ...).',
      'Random noise shared via trusted courier.',
      'Multiplying a 4×4 key matrix.',
    ],
    correctIndex: 1,
    explanation:
      'After initial shared key k₁ (e.g., 12), Autokey automatically feeds plaintext values P₁, P₂, ... as subsequent subkeys!',
  },
  {
    id: 'm11-q7',
    question: 'Who invented the Playfair Cipher in 1854, how are I and J handled, and how do you handle double letters like "hello"?',
    options: [
      'Blaise de Vigenère; J is deleted; skip both l’s.',
      'Charles Wheatstone (named after Baron Playfair); I and J share one 5×5 cell; insert a bogus letter ("x") between duplicate pairs → "he lx lo" → "ECQZBX".',
      'Lester S. Hill; pad with zeros into 4×4 matrix.',
      'Vernam; discard 25 keys.',
    ],
    correctIndex: 1,
    explanation:
      'Slides 24–26: Charles Wheatstone invented Playfair in 1854; I/J share one cell in the 5×5 matrix; bogus "x" splits "ll" into "lx lo".',
  },
  {
    id: 'm11-q8',
    question: 'Which famous cipher repeats an agreed keyword (such as "PASCAL" = 15,0,18,2,0,11) across the message?',
    options: ['Vigenère Cipher', 'Playfair Cipher', 'Caesar Cipher', 'Hill Cipher'],
    correctIndex: 0,
    explanation: 'Slides 29–31: Designed by Blaise de Vigenère, repeating an initial key stream of length 1 ≤ m ≤ 26.',
  },
  {
    id: 'm11-q9',
    question: 'Why is the One-Time Pad (Vernam Cipher, Slide 32) theoretically unbreakable, yet impractical for commercial mass networks?',
    options: [
      'True random equal-length never-reused pads leave zero statistical clues, making ciphertext-only attacks impossible—but generating & securely distributing new equal-length random keys for every message is practically impossible.',
      'It is too easy for Eve to break using single-letter frequencies.',
      'It requires a 5×5 matrix that only fits 10 letters.',
      'It always produces the same ciphertext for every message.',
    ],
    correctIndex: 0,
    explanation:
      'Slide 32: Perfect secrecy fails commercially because huge truly random key generation and distributing equal-length keys beforehand is a mammoth bottleneck.',
  },
  {
    id: 'm11-q10',
    question: 'What mathematical requirement must the m × m key matrix K satisfy in the Hill Cipher (Slide 33)?',
    options: [
      'Every entry must be 0 or 1.',
      'Key matrix K must have a modular multiplicative inverse K⁻¹ so the receiver can decrypt!',
      'K must be 5 × 5 with I/J merged.',
      'All entries must come from a Vigenère keyword.',
    ],
    correctIndex: 1,
    explanation: 'Slide 33: Without an invertible matrix K⁻¹, the receiver cannot undo C = P × K mod 26.',
  },
];

const CLASSIFY_DRILL = [
  { id: 'c1', name: 'Affine Cipher C = (P·k₁ + k₂) mod 26', expected: 'mono' },
  { id: 'c2', name: 'Vigenère Cipher (Keyword "PASCAL")', expected: 'poly' },
  { id: 'c3', name: 'Multiplicative Cipher (k ∈ Z₂₆*)', expected: 'mono' },
  { id: 'c4', name: 'Playfair Cipher (5×5 Digraph Matrix)', expected: 'poly' },
  { id: 'c5', name: 'Autokey Cipher (k = k₁, P₁, P₂...)', expected: 'poly' },
  { id: 'c6', name: 'Hill Cipher (m × m Key Matrix)', expected: 'poly' },
];

const FLASHCARDS = [
  {
    q: 'Slide 12 vs 13 vs 16 Quick Check: Encrypt "hello" with Additive (k=15), Multiplicative (k=7), and Affine (7, 2)',
    a: 'Additive (k=15) → "WTAAD" · Multiplicative (k=7, 7⁻¹=15) → "XCZZU" · Affine (7, 2) → "ZEBBW".',
  },
  {
    q: 'What are the 3 Playfair Encryption vs Decryption rules (Slides 25 & 27)?',
    a: '1) Same Row: Encrypt → shift right; Decrypt → shift left. 2) Same Column: Encrypt → shift down; Decrypt → shift up. 3) Neither: Same row, other letter’s column (identical in both directions!).',
  },
  {
    q: 'Slide 21 Autokey & Slide 34 Hill Cipher Transformations',
    a: 'Autokey: "Attack is today" (k₁=12) → "MTMTCMSALHRDY". Hill: "code is ready" + bogus "z" → 3×4 matrix P × 4×4 matrix K mod 26 → "OHKNIHGHFISS" (slide erratum printed OHKNIHGKLISS).',
  },
];

export const ClassicalSubstitutionQuiz = ({ onComplete }) => {
  const [answers, setAnswers] = useState({});
  const [drill, setDrill] = useState({});
  const [revealed, setRevealed] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const mcqScore = MCQS.reduce((s, q) => (answers[q.id] === q.correctIndex ? s + 1 : s), 0);
  const drillScore = CLASSIFY_DRILL.reduce((s, d) => (drill[d.id] === d.expected ? s + 1 : s), 0);
  const totalScore = mcqScore + drillScore;
  const totalPossible = MCQS.length + CLASSIFY_DRILL.length;
  const percent = Math.round((totalScore / totalPossible) * 100);

  const handleSubmit = () => {
    setSubmitted(true);
    if (percent >= 70 && onComplete) onComplete();
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            Module 11 Mastery Assessment
          </span>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            Traditional Substitution Ciphers Checkpoint ({totalPossible} Items)
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setAnswers({});
            setDrill({});
            setSubmitted(false);
          }}
          className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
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
                    style = 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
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

      {/* Classification Drill */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-amber-500/5">
        <div className="flex items-center gap-2 text-xs font-black text-amber-700 dark:text-amber-300">
          <HelpCircle className="w-4 h-4" />
          <span>Cipher Family Drill: Monoalphabetic (1-to-1) vs. Polyalphabetic (1-to-Many)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CLASSIFY_DRILL.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2"
            >
              <div className="text-xs font-bold">{item.name}</div>
              <div className="flex gap-1.5">
                {[
                  { id: 'mono', label: 'Monoalphabetic' },
                  { id: 'poly', label: 'Polyalphabetic' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDrill((p) => ({ ...p, [item.id]: opt.id }))}
                    className={`flex-1 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      drill[item.id] === opt.id
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Award className="w-4 h-4" />
          <span>Submit Cipher Checkpoint</span>
        </button>

        {submitted && (
          <div
            className={`px-4 py-2 rounded-xl border text-xs font-black ${
              percent >= 70
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
            }`}
          >
            Score: {totalScore}/{totalPossible} ({percent}%) — {percent >= 70 ? 'Classical Ciphers Mastered!' : 'Review explanations & retry (70%+ completes lesson)'}
          </div>
        )}
      </div>

      {/* Flashcards */}
      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-1.5 text-xs font-black text-neutral-700 dark:text-neutral-300">
          <BookOpen className="w-4 h-4 text-emerald-500" />
          <span>Exam Worked-Calculation Flashcards</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FLASHCARDS.map((card, i) => {
            const open = !!revealed[i];
            return (
              <div
                key={card.q}
                className="p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-2 text-xs"
              >
                <div className="font-bold text-neutral-900 dark:text-neutral-100">{card.q}</div>
                <button
                  type="button"
                  onClick={() => setRevealed((p) => ({ ...p, [i]: !p[i] }))}
                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 cursor-pointer"
                >
                  {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{open ? 'Hide Solution' : 'Reveal Solution'}</span>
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

export default ClassicalSubstitutionQuiz;
