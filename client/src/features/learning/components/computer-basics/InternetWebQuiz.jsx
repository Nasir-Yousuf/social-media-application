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
    id: 'm7-q1',
    question: 'What is the fundamental difference between the Internet and the World Wide Web (WWW)?',
    options: [
      'They are two identical words for Google Chrome.',
      'The Internet is the global physical & software network of networks (the highway), whereas the WWW is one service running on top of it (interlinked webpages via HTTP/URLs).',
      'The WWW was invented in 1958 by the US military, while the Internet was invented by Tim Berners-Lee in 1995.',
      'Email works only inside the WWW and cannot use the Internet directly.',
    ],
    correctIndex: 1,
    explanation:
      'Think of the Internet as the global highway infrastructure connecting millions of networks, while the WWW, Email (SMTP), FTP, and IRC are different vehicles riding on that highway!',
  },
  {
    id: 'm7-q2',
    question: 'Why did the U.S. Department of Defense start ARPA / ARPANET in 1958–1969?',
    options: [
      'To stream high-definition MP4 movies to desktop browsers.',
      'To create a decentralized network that could keep transmitting military & research data uninterrupted even if central nodes failed.',
      'To invent CSS styling and web fonts for online shopping stores.',
      'To replace human mathematicians with 64-bit registers.',
    ],
    correctIndex: 1,
    explanation:
      'ARPA (1958) aimed to maintain uninterrupted communication during war without a single central point of failure. In 1969 its first nodes interconnected, and in 1984 it split into MILNET and ARPANET.',
  },
  {
    id: 'm7-q3',
    question: 'Which image file format uses mathematical curves so logos stay sharp at any zoom level without pixelating?',
    options: [
      '.jpg (JPEG)',
      '.png',
      '.svg (Scalable Vector Graphics)',
      '.gif',
    ],
    correctIndex: 2,
    explanation:
      'SVG stores shapes as math equations rather than fixed pixel grids, making it perfect for sharp logos and icons at any screen zoom.',
  },
  {
    id: 'm7-q4',
    question: 'In the Client–Server model, what happens when you open https://www.example.com in Chrome?',
    options: [
      'Your Chrome browser acts as the Server and sends HTML files to Google.',
      'Chrome acts as the Client sending a request; the Web Server processes it (optionally querying a Database) and sends back HTML/CSS/JS/images in a response.',
      'The Database runs inside your keyboard and renders pixels without a browser.',
      'Your computer physically copies the entire Internet onto your hard drive first.',
    ],
    correctIndex: 1,
    explanation:
      'Chrome (the Client) requests resources; the Web Server receives the request, fetches dynamic data from a Database if needed, and returns a response.',
  },
  {
    id: 'm7-q5',
    question: 'Which of the following is a VALID IPv4 address according to the 4-octet rule?',
    options: [
      '192.168.1',
      '300.168.1.1',
      '192.168.1.1',
      '192.168.1.256',
    ],
    correctIndex: 2,
    explanation:
      'An IPv4 address has 4 numeric parts separated by dots (.), and each part must be strictly between 0 and 255. Numbers like 300 or 256 cannot fit in 8 bits!',
  },
  {
    id: 'm7-q6',
    question: 'Why is DNS called the "Phonebook of the Internet", and what is the correct resolution order on a cache miss?',
    options: [
      'It stores passwords; Order: Authoritative → TLD → Root → Browser.',
      'It translates human domain names (like www.example.com) into numeric IP addresses; Order: Local Cache → ISP Resolver → Root Server → TLD Server → Authoritative Server.',
      'It converts CSS colors into MP3 audio files.',
      'It blocks hackers from opening ports on an Intranet.',
    ],
    correctIndex: 1,
    explanation:
      'Humans remember names, computers route IP numbers. On a cache miss, the ISP Resolver asks Root (.) → TLD (.com/.edu) → Authoritative DNS Server to get the real IP.',
  },
  {
    id: 'm7-q7',
    question: 'What is the purpose of an Inverse Domain (.arpa) in DNS?',
    options: [
      'Translating domain names into HTML code.',
      'Performing Reverse DNS lookups—mapping an IP address back to its domain name for diagnostics and verifying traffic legitimacy.',
      'Only serving websites located in Antarctica.',
      'Replacing SSL/TLS certificates.',
    ],
    correctIndex: 1,
    explanation:
      'While Generic (.com, .edu) and Country Code (.in, .bd, .jp) domains map names to IPs, Inverse Domains (.arpa) perform reverse lookups from IP back to domain name.',
  },
  {
    id: 'm7-q8',
    question: 'How does an Extranet differ from an Intranet?',
    options: [
      'An Intranet is open to the entire public Internet without any firewall.',
      'An Intranet is only for internal staff; an Extranet grants controlled login access to authorized external partners, vendors, or customers without exposing the full internal network.',
      'An Extranet has no servers and runs offline.',
      'They are exact opposites of TCP and IP.',
    ],
    correctIndex: 1,
    explanation:
      'Intranet = private internal staff network protected by a firewall. Extranet = controlled bridge for trusted external vendors/customers.',
  },
  {
    id: 'm7-q9',
    question: 'What does HTTPS:// add compared to plain HTTP://?',
    options: [
      'Larger fonts and automatic GIF animations.',
      'An encryption & authentication layer (SSL/TLS) so traffic between client and server cannot be read in plaintext on the network.',
      'It removes the need for DNS and IP addresses.',
      'It runs only on Internet Explorer 1995.',
    ],
    correctIndex: 1,
    explanation:
      'HTTPS adds SSL/TLS encryption (building on early secure HTTP concepts like S-HTTP) so passwords, messages, and pages are scrambled from Wi-Fi eavesdroppers.',
  },
  {
    id: 'm7-q10',
    question: 'In the 8-stage Web Development Workflow, what happens after Testing and Deployment?',
    options: [
      'The website is permanently frozen and can never change.',
      'Maintenance—continuously fixing bugs, updating software, improving security, monitoring performance, and adding new features.',
      'Deleting the database so users start over daily.',
      'Converting all PHP files into .ico favicons.',
    ],
    correctIndex: 1,
    explanation:
      'Web development is a continuous cycle (Planning → Designing → Front-End → Back-End → Database → Testing → Deployment → Maintenance ↺).',
  },
];

const SORT_ITEMS = [
  { id: 's1', name: 'Google Chrome / Edge', answer: 'client' },
  { id: 's2', name: 'Database Server (MySQL)', answer: 'server' },
  { id: 's3', name: 'Web Server Hosting HTML', answer: 'server' },
  { id: 's4', name: 'Mobile App Requesting Feed', answer: 'client' },
  { id: 's5', name: '.svg Vector Logo', answer: 'asset' },
  { id: 's6', name: '.woff2 Web Font', answer: 'asset' },
  { id: 's7', name: '.json Data Exchange', answer: 'asset' },
  { id: 's8', name: 'Mail Server (SMTP)', answer: 'server' },
];

const SHORT_QUESTIONS = [
  {
    id: 'm7-sq1',
    question: 'Explain how a website works in 6–7 steps using the Restaurant Analogy.',
    modelAnswer:
      'When you enter a URL (Customer enters restaurant), DNS finds the server IP (street address). Your browser (Customer) sends an HTTP/HTTPS request (Order) to the Web Server (Waiter/Kitchen). For dynamic pages, the server queries the Database (Storage Pantry) for live data, then sends HTML/CSS/JS/JSON back (Prepared food), which the browser renders on screen.',
    examPoints: [
      'User enters URL → DNS translates domain to IP',
      'Browser (Client) sends HTTP/HTTPS Request → Web Server processes',
      'Database queried if dynamic → Response (HTML/CSS/JS) rendered by Browser',
    ],
  },
  {
    id: 'm7-sq2',
    question: 'Distinguish between Generic Domains, Country Code Domains, and Inverse Domains.',
    modelAnswer:
      'Generic Domains (.com, .org, .net, .edu) represent global organization categories. Country Code Domains (.bd, .in, .us, .uk, .jp) represent specific countries/regions. Inverse Domains (.arpa) map IP addresses back to domain names for reverse DNS diagnostics and security checks.',
    examPoints: [
      'Generic = category (.com, .edu, .org)',
      'Country Code = geography (.bd, .in, .uk, .jp)',
      'Inverse = IP → domain name reverse lookup (.arpa)',
    ],
  },
];

export const InternetWebQuiz = ({ onComplete }) => {
  const [activeTab, setActiveTab] = useState('mcq');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [sortingAnswers, setSortingAnswers] = useState({});
  const [revealedShort, setRevealedShort] = useState({});

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = MCQS.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const scorePercent = Math.round((correctCount / MCQS.length) * 100);

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-indigo-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Module 7 Mastery Assessment
          </span>
          <h3 className="text-lg font-black text-neutral-900 dark:text-neutral-100 mt-0.5">
            Internet, WWW, DNS &amp; Website Architecture Checkpoint
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Score 70%+ on the MCQs or complete the interactive sorting drills below.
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
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Award className="w-4 h-4" />
              <span>Claim Lesson XP</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {[
          { id: 'mcq', label: `MCQs (${answeredCount}/${MCQS.length})`, icon: HelpCircle },
          { id: 'sort', label: 'Client / Server / Asset Drill', icon: CheckCircle2 },
          { id: 'short', label: 'Short Answer Prep', icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: MCQs */}
      {activeTab === 'mcq' && (
        <div className="space-y-4">
          {MCQS.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isAnswered = chosen !== undefined;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-black text-xs flex items-center justify-center shrink-0">
                    {qIdx + 1}
                  </span>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{q.question}</h4>
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isThis = chosen === optIdx;
                    const isRight = q.correctIndex === optIdx;
                    let cls = 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 text-neutral-700 dark:text-neutral-300';
                    if (isAnswered) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold';
                      else if (isThis) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {isAnswered && isThis && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/60 dark:border-sky-800/40 text-xs text-neutral-700 dark:text-neutral-300">
                    <strong className="text-sky-700 dark:text-sky-400">Why: </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAnswers({})}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Quiz Answers</span>
            </button>
          )}
        </div>
      )}

      {/* Tab 2: Sorting Drill */}
      {activeTab === 'sort' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 space-y-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            Classify each item as a <strong>Client</strong>, <strong>Server</strong>, or <strong>Web File Asset</strong>:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SORT_ITEMS.map((item) => {
              const choice = sortingAnswers[item.id];
              const isCorrect = choice === item.answer;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                    <span>{item.name}</span>
                    {choice && (
                      <span className={isCorrect ? 'text-emerald-500' : 'text-rose-500'}>
                        {isCorrect ? '✓ Correct' : '✗ Try again'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                    {['client', 'server', 'asset'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSortingAnswers((prev) => ({ ...prev, [item.id]: opt }))}
                        className={`py-1 rounded-lg border capitalize cursor-pointer ${
                          choice === opt
                            ? 'bg-sky-600 text-white border-sky-500'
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

      {/* Tab 3: Short Answer */}
      {activeTab === 'short' && (
        <div className="space-y-4">
          {SHORT_QUESTIONS.map((sq, idx) => {
            const open = !!revealedShort[sq.id];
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
                    onClick={() => setRevealedShort((prev) => ({ ...prev, [sq.id]: !prev[sq.id] }))}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold text-neutral-700 dark:text-neutral-300 cursor-pointer shrink-0"
                  >
                    {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{open ? 'Hide' : 'Reveal Answer'}</span>
                  </button>
                </div>

                {open && (
                  <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-800/40 text-xs text-neutral-700 dark:text-neutral-300 space-y-2">
                    <p className="leading-relaxed">{sq.modelAnswer}</p>
                    <ul className="list-disc list-inside text-[11px] text-neutral-600 dark:text-neutral-400">
                      {sq.examPoints.map((pt, pIdx) => (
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

export default InternetWebQuiz;
