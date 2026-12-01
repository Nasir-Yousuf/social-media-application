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
    id: 'm8-q1',
    question: 'What does the Greek root "kryptos" mean, and what is Cryptography?',
    options: [
      'It means "fast math", and is used only for video compression.',
      'It means "secret writing" — the study of secure communication techniques over an un-trusted channel.',
      'It means "public speaking" — sending readable plaintext to everyone.',
      'It means "hardware interrupt" inside keyboards.',
    ],
    correctIndex: 1,
    explanation:
      'Cryptography comes from the Greek word kryptos ("secret writing") and lets only the sender and intended recipient read messages sent across an untrusted channel.',
  },
  {
    id: 'm8-q2',
    question: 'If the message "go back" is shifted 1 character RIGHT and 1 character LEFT (Slide 4), what are the two outputs?',
    options: [
      'Right: "fn azbj", Left: "hp cbdl"',
      'Right: "hp cbdl", Left: "fn azbj"',
      'Right: "og kcab", Left: "back go"',
      'Right: "hq ccdl", Left: "fm azai"',
    ],
    correctIndex: 1,
    explanation:
      'Shifting each letter +1 right turns g→h, o→p, b→c, a→b, c→d, k→l ("hp cbdl"). Shifting -1 left yields "fn azbj".',
  },
  {
    id: 'm8-q3',
    question: 'What are the 4 security needs provided by modern cryptography (Slide 15)?',
    options: [
      'Speed, Color, Audio, Storage',
      'Confidentiality, Integrity, Non-repudiation, Authentication',
      'HTML, CSS, JavaScript, PHP',
      'Router, Switch, Modem, Cable',
    ],
    correctIndex: 1,
    explanation:
      'Modern cryptography provides Confidentiality (privacy), Integrity (no undetected edits), Non-repudiation (cannot deny sending), and Authentication (proving identity).',
  },
  {
    id: 'm8-q4',
    question: 'In Asymmetric-Key cryptography, which key is used to encrypt for Confidentiality (privacy), vs. for Authenticity (digital signature)?',
    options: [
      'Both use the same shared secret key.',
      'Confidentiality encrypts with RECEIVER’s Public Key (decrypted by Receiver’s Private Key); Authenticity signs with SENDER’s Private Key (verified by Sender’s Public Key).',
      'Confidentiality uses Sender’s Private Key so everyone can read it.',
      'No keys are ever mathematically related.',
    ],
    correctIndex: 1,
    explanation:
      'For privacy (Slides 31–32), lock with the recipient’s Public Key so only their Private Key opens it. For digital signature/authenticity, sign with your Private Key so anyone can verify using your Public Key!',
  },
  {
    id: 'm8-q5',
    question: 'How many shared secret keys are required for a community of n = 10 people using Symmetric-Key cryptography vs. Asymmetric-Key?',
    options: [
      'Symmetric: 10 keys · Asymmetric: 45 key pairs',
      'Symmetric: n(n−1)/2 = 45 keys · Asymmetric: n = 10 personal key pairs',
      'Symmetric: 100 keys · Asymmetric: 100 keys',
      'Symmetric: 1 key total · Asymmetric: 0 keys',
    ],
    correctIndex: 1,
    explanation:
      'Symmetric requires n(n−1)/2 = (10×9)/2 = 45 pairwise secret keys, whereas Asymmetric only needs n = 10 personal key pairs!',
  },
  {
    id: 'm8-q6',
    question: 'Which protocol lets Alice and Bob exchange a secret over an insecure network WITHOUT ever sending keys across the network?',
    options: [
      'Caesar Shift Protocol',
      'Three-Pass Protocol (double-padlock exchange)',
      'Unencrypted HTTP',
      'Block Padding Protocol',
    ],
    correctIndex: 1,
    explanation:
      'In the Three-Pass Protocol (Slide 36), Alice locks with her padlock → Bob adds his padlock → Alice removes hers → Bob removes his and opens the box!',
  },
  {
    id: 'm8-q7',
    question: 'What is the difference between a Substitution Cipher and a Transposition Cipher?',
    options: [
      'Substitution replaces symbols with other symbols (e.g., A→D); Transposition keeps the exact same symbols and rearranges their positions (e.g., "hello"→"elhol").',
      'Substitution only works on videos; Transposition only works on audio.',
      'Transposition deletes half the letters permanently.',
      'They are two names for RSA.',
    ],
    correctIndex: 0,
    explanation:
      'Substitution swaps character identity (monoalphabetic or polyalphabetic), while Transposition permutes character locations (keyless, keyed, or columnar).',
  },
  {
    id: 'm8-q8',
    question: 'In a Stream Cipher using XOR (Slide 47), if Plaintext = 1001 and Keystream = 1010, what is Ciphertext, and how do you decrypt it?',
    options: [
      'Ciphertext = 0011; decrypt by XORing Ciphertext 0011 with the SAME Keystream 1010 → 1001.',
      'Ciphertext = 1111; decrypt by deleting the keystream.',
      'Ciphertext = 0101; decrypt by shifting 3 letters right.',
      'Stream ciphers cannot decrypt binary bits.',
    ],
    correctIndex: 0,
    explanation:
      'Bitwise XOR: 1⊕1=0, 0⊕0=0, 0⊕1=1, 1⊕0=1 → 1001 ⊕ 1010 = 0011. Applying XOR again with 1010 recovers 1001!',
  },
  {
    id: 'm8-q9',
    question: 'How does Triple DES (3DES) strengthen plain DES using three 56-bit keys (168-bit total)?',
    options: [
      'It runs only 1 encryption pass and ignores keys 2 and 3.',
      'It performs Encrypt (Key 1) → Decrypt (Key 2) → Encrypt (Key 3) on each data block.',
      'It compresses images into AVIF files.',
      'It uses public and private keys instead of symmetric keys.',
    ],
    correctIndex: 1,
    explanation:
      'Slide 38: 3DES encrypts with Key 1, decrypts with Key 2, and encrypts again with Key 3 using 168-bit effective key strength.',
  },
  {
    id: 'm8-q10',
    question: 'Why does the modern world still use BOTH Symmetric-Key and Asymmetric-Key cryptography (Slide 39)?',
    options: [
      'Asymmetric is too fast and breaks computers.',
      'They complement each other: Asymmetric handles authentication, digital signatures & secure key exchange, while much faster Symmetric handles bulk message encryption.',
      'Symmetric cannot encrypt text; Asymmetric cannot encrypt numbers.',
      'Old browsers only support Caesar ciphers.',
    ],
    correctIndex: 1,
    explanation:
      'Asymmetric math is slower, so it handles identity verification and symmetric key exchange; Symmetric (like AES) then encrypts large messages rapidly.',
  },
];

const SORT_DRILLS = [
  { id: 'c1', name: 'AES / DES / 3DES / IDEA', answer: 'symmetric' },
  { id: 'c2', name: 'RSA / Rabin / ElGamal / ECC', answer: 'asymmetric' },
  { id: 'c3', name: 'Supports Digital Signature & Non-Repudiation', answer: 'asymmetric' },
  { id: 'c4', name: 'Requires n(n−1)/2 keys for n people', answer: 'symmetric' },
  { id: 'c5', name: '"hello" → "elhol" (Position swap)', answer: 'transposition' },
  { id: 'c6', name: '"go back" → "hp cbdl" (Letter shift)', answer: 'substitution' },
];

const SHORT_QS = [
  {
    id: 'm8-sq1',
    question: 'Define Cryptanalysis and explain why cryptographers must study it (Slide 44).',
    modelAnswer:
      'Cryptography is the science/art of creating secret codes, while Cryptanalysis is the science/art of breaking them (recovering plaintext, forging signatures). We study cryptanalysis not to break others’ secrets illegally, but to discover vulnerabilities in our own cryptosystems so we can design stronger codes.',
    points: [
      'Cryptography = building secret codes; Cryptanalysis = breaking them',
      'Cryptology = umbrella combining both',
      'Purpose: find weaknesses to build stronger encryption',
    ],
  },
  {
    id: 'm8-sq2',
    question: 'Explain why Block Ciphers require padding with the Slide 48 example.',
    modelAnswer:
      'Block ciphers encrypt fixed n-bit blocks together (64, 128, 256, or 512 bits). If the final chunk of plaintext is shorter than n bits, padding characters (like "Xend" making "self" into 8-char "selfXend") must be added so every block has equal length.',
    points: [
      'Fixed block sizes: 64, 128, 256, or 512 bits',
      'Incomplete final block must be padded to full n-bit boundary',
    ],
  },
];

export const CryptographyQuiz = ({ onComplete }) => {
  const [tab, setTab] = useState('mcq');
  const [answers, setAnswers] = useState({});
  const [sortChoices, setSortChoices] = useState({});
  const [revealed, setRevealed] = useState({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = MCQS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const scorePercent = Math.round((correctCount / MCQS.length) * 100);

  return (
    <div className="space-y-6 font-sans">
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-amber-500/10 via-violet-500/10 to-emerald-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Module 8 Mastery Assessment
          </span>
          <h3 className="text-lg font-black text-neutral-900 dark:text-neutral-100 mt-0.5">
            Cryptography Overview, Ciphers &amp; Key Systems Checkpoint
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Complete the Lecture 08 MCQs, classification drills, and short-answer review.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
            <span className="text-[10px] font-bold text-neutral-400 uppercase block">MCQ Score</span>
            <span className="text-lg font-black font-mono text-emerald-500">
              {correctCount}/{MCQS.length} ({scorePercent}%)
            </span>
          </div>

          {scorePercent >= 70 && onComplete && (
            <button
              type="button"
              onClick={onComplete}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Claim Lesson XP</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {[
          { id: 'mcq', label: `MCQs (${answeredCount}/${MCQS.length})`, icon: HelpCircle },
          { id: 'sort', label: 'Crypto Classification Drill', icon: CheckCircle2 },
          { id: 'short', label: 'Short Answer Prep', icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                tab === t.id
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'mcq' && (
        <div className="space-y-4">
          {MCQS.map((q, idx) => {
            const chosen = answers[q.id];
            const isAns = chosen !== undefined;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{q.question}</h4>
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isThis = chosen === oIdx;
                    const isRight = q.correctIndex === oIdx;
                    let cls = 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 text-neutral-700 dark:text-neutral-300';
                    if (isAns) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold';
                      else if (isThis) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {isAns && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {isAns && isThis && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {isAns && (
                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-xs text-neutral-700 dark:text-neutral-300">
                    <strong className="text-amber-700 dark:text-amber-400">Explanation: </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>
      )}

      {tab === 'sort' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Match each concept or algorithm to its category:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SORT_DRILLS.map((item) => {
              const choice = sortChoices[item.id];
              const ok = choice === item.answer;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                    <span>{item.name}</span>
                    {choice && (
                      <span className={ok ? 'text-emerald-500' : 'text-rose-500'}>
                        {ok ? '✓' : '✗'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                    {['symmetric', 'asymmetric', 'substitution', 'transposition'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSortChoices((prev) => ({ ...prev, [item.id]: opt }))}
                        className={`py-1 rounded-lg border capitalize cursor-pointer ${
                          choice === opt
                            ? 'bg-amber-600 text-white border-amber-500'
                            : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'short' && (
        <div className="space-y-4">
          {SHORT_QS.map((sq, idx) => {
            const open = !!revealed[sq.id];
            return (
              <div
                key={sq.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-black text-xs flex items-center justify-center shrink-0">
                      Q{idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{sq.question}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => ({ ...prev, [sq.id]: !prev[sq.id] }))}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold cursor-pointer shrink-0"
                  >
                    {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{open ? 'Hide' : 'Reveal'}</span>
                  </button>
                </div>
                {open && (
                  <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-800/40 text-xs text-neutral-700 dark:text-neutral-300 space-y-2">
                    <p className="leading-relaxed">{sq.modelAnswer}</p>
                    <ul className="list-disc list-inside text-[11px] text-neutral-600 dark:text-neutral-400">
                      {sq.points.map((pt, pIdx) => (
                        <li key={pIdx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CryptographyQuiz;
