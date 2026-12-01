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
    id: 'm9-q1',
    question: 'What is a Computer Network and what are its 7 important criteria (Slides 3–4)?',
    options: [
      'A standalone calculator; criteria: color, screen size, weight.',
      'A set of devices (nodes) connected by communication links to share resources; criteria: Delivery, Accuracy, Performance, Reliability, Security, Consistency/Timeliness, and Recovery.',
      'Only wireless Bluetooth mice; criteria: battery life only.',
      'A single CPU register inside ALU.',
    ],
    correctIndex: 1,
    explanation:
      'Nodes connected by communication links share resources (like Internet, printers, file servers) and must meet Delivery, Accuracy, Performance, Reliability, Security, Consistency/Timeliness, and Recovery.',
  },
  {
    id: 'm9-q2',
    question: 'Which 3 pillars form the CIA Triad, and what are the 3 matching threats of the DAD Triad (Slides 8–9)?',
    options: [
      'Confidentiality → Disclosure, Integrity → Alteration, Availability → Denial',
      'CPU → RAM, Input → Output, HTML → CSS',
      'Cryptography → Cryptanalysis, Public → Private, Stream → Block',
      'Policy → Training, Awareness → Education, Router → Modem',
    ],
    correctIndex: 0,
    explanation:
      'Hackers’ DAD Triad directly opposes the CIA Triad: Disclosure breaks Confidentiality, Alteration breaks Integrity, and Denial breaks Availability.',
  },
  {
    id: 'm9-q3',
    question: 'Which attacks threaten Confidentiality, and are they Passive or Active?',
    options: [
      'Modification and DoS — Passive attacks',
      'Snooping and Traffic Analysis — Passive attacks (goal is only to obtain information without altering data or harming the system)',
      'Masquerading and Replaying — Passive attacks',
      'Repudiation — Passive attack',
    ],
    correctIndex: 1,
    explanation:
      'Snooping (reading intercepted data) and Traffic Analysis (inferring patterns from addresses/timing even when encrypted) are Passive attacks threatening Confidentiality.',
  },
  {
    id: 'm9-q4',
    question: 'What makes Repudiation unique compared to external hacker attacks like Snooping or DoS (Slide 21)?',
    options: [
      'It only affects CRT monitors.',
      'It is performed by one of the two communicating parties themselves—sender denies sending, or receiver denies receiving!',
      'It requires breaking a physical submarine cable.',
      'It only happens in passive attacks.',
    ],
    correctIndex: 1,
    explanation:
      'In Repudiation, either the sender denies having sent a transfer order, or a seller denies having received an electronic payment—threatening Integrity!',
  },
  {
    id: 'm9-q5',
    question: 'A hacker creates a cloned fake bank website and tricks innocent users into typing their login credentials. What attack is this?',
    options: [
      'Traffic Analysis',
      'Masquerading / Spoofing (threatening Integrity, Active Attack)',
      'Snooping',
      'Repudiation',
    ],
    correctIndex: 1,
    explanation:
      'Masquerading (Spoofing) happens when an attacker impersonates a legitimate user or fakes a legitimate bank site/IP address.',
  },
  {
    id: 'm9-q6',
    question: 'Which statement accurately compares Passive vs. Active attacks regarding detection and prevention (Slides 23–24)?',
    options: [
      'Passive attacks are easy to detect and impossible to prevent.',
      'Passive attacks are difficult to detect (system continues normally) but can be prevented via encryption; Active attacks are easier to detect but hard to prevent absolutely.',
      'Both Passive and Active attacks alter user files.',
      'Active attacks never harm system resources.',
    ],
    correctIndex: 1,
    explanation:
      'Passive attacks leave no trace of modification (hard to detect, preventable via encipherment). Active attacks visibly disrupt or alter systems (easier to detect, harder to stop 100% across all vulnerabilities).',
  },
  {
    id: 'm9-q7',
    question: 'Which of the following is a Denial of Service (DoS) strategy mentioned in Slide 22?',
    options: [
      'Flooding a server with bogus requests to crash it, deleting server responses, or making clients overload the system with repeated requests.',
      'Encrypting an email with AES-256.',
      'Checking a DNS cache for 93.184.216.34.',
      'Using a Trusted Third Party to distribute secret keys.',
    ],
    correctIndex: 0,
    explanation:
      'DoS threatens Availability by overloading servers with bogus requests, deleting server replies, or tricking clients into endlessly re-sending requests.',
  },
];

const TRIAGE_ITEMS = [
  { id: 't1', name: 'Snooping (Eavesdropping)', cia: 'confidentiality', mode: 'passive' },
  { id: 't2', name: 'Traffic Analysis (Address/Pattern Monitoring)', cia: 'confidentiality', mode: 'passive' },
  { id: 't3', name: 'Modification (Altering Bank Tx)', cia: 'integrity', mode: 'active' },
  { id: 't4', name: 'Masquerading (Spoofing Fake Bank)', cia: 'integrity', mode: 'active' },
  { id: 't5', name: 'Replaying (Resending Captured Payment)', cia: 'integrity', mode: 'active' },
  { id: 't6', name: 'Repudiation (Denying Sent/Received Msg)', cia: 'integrity', mode: 'active' },
  { id: 't7', name: 'Denial of Service (Flood Crashing Server)', cia: 'availability', mode: 'active' },
];

const SHORT_QS = [
  {
    id: 'm9-sq1',
    question: 'Distinguish between Security Attack, Security Service, and Security Mechanism (Slide 10).',
    modelAnswer:
      'A Security Attack is any action that compromises information security. A Security Service enhances data processing/transfer security to counter attacks. A Security Mechanism is the specific technical tool (like encryption, hashing, or firewalls) used to detect, prevent, or recover from threats.',
    points: [
      'Attack = threat/compromise action',
      'Service = defensive layer countering attacks',
      'Mechanism = concrete tech detecting, preventing, or recovering',
    ],
  },
  {
    id: 'm9-sq2',
    question: 'Even if data is encrypted, how can Traffic Analysis still threaten Confidentiality (Slide 16)?',
    modelAnswer:
      'Even when ciphertext hides message contents, an interceptor (Eve) can observe metadata—such as sender/receiver email or IP addresses and paired request-response timing patterns—to guess the nature of the communication.',
    points: [
      'Ciphertext hides payload, not necessarily metadata',
      'Addresses + request/response pairs reveal transaction nature',
    ],
  },
];

export const NetworkSecurityQuiz = ({ onComplete }) => {
  const [tab, setTab] = useState('mcq');
  const [answers, setAnswers] = useState({});
  const [triage, setTriage] = useState({});
  const [revealed, setRevealed] = useState({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = MCQS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const scorePercent = Math.round((correctCount / MCQS.length) * 100);

  return (
    <div className="space-y-6 font-sans">
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-teal-500/10 via-sky-500/10 to-rose-500/10 border border-teal-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Module 9 Mastery Assessment
          </span>
          <h3 className="text-lg font-black text-neutral-900 dark:text-neutral-100 mt-0.5">
            Network Security Basics, CIA vs. DAD &amp; Attack Defense Checkpoint
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Verify mastery of Lecture 09 with MCQs, the 7-Attack Triage Drill, and short-answer prep.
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
          { id: 'triage', label: '7-Attack Triage Drill', icon: CheckCircle2 },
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
                  ? 'bg-teal-600 text-white shadow-xs'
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
                  <span className="w-6 h-6 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-black text-xs flex items-center justify-center shrink-0">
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
                  <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/20 border border-teal-200/60 dark:border-teal-800/40 text-xs text-neutral-700 dark:text-neutral-300">
                    <strong className="text-teal-700 dark:text-teal-400">Explanation: </strong>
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

      {tab === 'triage' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Slide 25 Matrix Drill: For each attack, select BOTH whether it is <strong>Passive vs. Active</strong> AND which <strong>CIA Goal</strong> it threatens:
          </p>
          <div className="space-y-3">
            {TRIAGE_ITEMS.map((item) => {
              const sel = triage[item.id] || {};
              const modeOk = sel.mode === item.mode;
              const ciaOk = sel.cia === item.cia;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="text-xs font-bold text-neutral-900 dark:text-white">{item.name}</div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <div className="flex gap-1">
                      {['passive', 'active'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setTriage((prev) => ({
                              ...prev,
                              [item.id]: { ...(prev[item.id] || {}), mode: m },
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg border capitalize cursor-pointer ${
                            sel.mode === m
                              ? modeOk
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-rose-600 text-white border-rose-500'
                              : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-1">
                      {['confidentiality', 'integrity', 'availability'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setTriage((prev) => ({
                              ...prev,
                              [item.id]: { ...(prev[item.id] || {}), cia: g },
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg border capitalize cursor-pointer ${
                            sel.cia === g
                              ? ciaOk
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-rose-600 text-white border-rose-500'
                              : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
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

export default NetworkSecurityQuiz;
