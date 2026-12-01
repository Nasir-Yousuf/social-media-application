import React, { useState, useEffect } from 'react';
import {
  Play,
  StepForward,
  RotateCcw,
  Lock,
  Unlock,
  Globe,
  Server,
  Database,
  Utensils,
  Monitor,
  Eye,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

const JOURNEY_SCENARIOS = {
  youtube: {
    id: 'youtube',
    label: 'Dynamic: youtube.com Search',
    url: 'youtube.com/results?q=coding',
    usesDb: true,
    steps: [
      {
        titleEn: '1. User Types URL',
        titleBn: '১. ব্যবহারকারী URL লিখলেন',
        techEn: 'You type youtube.com in your Chrome browser and press Enter.',
        techBn: 'আপনি ব্রাউজারে youtube.com লিখে এন্টার চাপলেন।',
        analogyEn: 'A hungry Customer walks into the Restaurant and looks at the menu.',
        analogyBn: 'একজন ক্ষুধার্ত গ্রাহক (ব্রাউজার) রেস্তোরাঁয় প্রবেশ করলেন।',
        activeNode: 'browser',
      },
      {
        titleEn: '2. DNS Finds Server IP',
        titleBn: '২. ডিএনএস সার্ভারের IP খুঁজে দেয়',
        techEn: 'DNS translates youtube.com → 142.250.190.78 in milliseconds.',
        techBn: 'DNS youtube.com নামটিকে 142.250.190.78 আইপি ঠিকানায় রূপান্তর করে।',
        analogyEn: 'GPS looks up the restaurant’s exact street address.',
        analogyBn: 'জিপিএস রেস্তোরাঁর সঠিক রাস্তার ঠিকানা বের করে দেয়।',
        activeNode: 'dns',
      },
      {
        titleEn: '3. Browser Sends Request',
        titleBn: '৩. ব্রাউজার রিকোয়েস্ট পাঠায়',
        techEn: 'Browser sends an HTTP/HTTPS GET request across the Internet to YouTube’s Web Server.',
        techBn: 'ব্রাউজার ইন্টারনেটের মাধ্যমে ইউটিউবের ওয়েব সার্ভারে একটি রিকোয়েস্ট পাঠায়।',
        analogyEn: 'Customer places an Order with the Waiter: "One coding video list, please!"',
        analogyBn: 'গ্রাহক ওয়েটারের (ওয়েব সার্ভার) কাছে অর্ডার দিলেন: "কোডিং ভিডিও দিন!"',
        activeNode: 'wire-out',
      },
      {
        titleEn: '4. Web Server Processes Logic',
        titleBn: '৪. সার্ভার রিকোয়েস্ট প্রসেস করে',
        techEn: 'YouTube’s Web Server receives the search request and sees it needs live video data.',
        techBn: 'ওয়েব সার্ভার অনুরোধটি বুঝে নেয় এবং বুঝতে পারে এর জন্য ডাটাবেস দরকার।',
        analogyEn: 'Waiter walks into the Kitchen and checks what ingredients are needed.',
        analogyBn: 'ওয়েটার রান্নাঘরে গিয়ে শেফকে অর্ডার প্রস্তুত করতে বলেন।',
        activeNode: 'server',
      },
      {
        titleEn: '5. Database Lookup (Dynamic Data)',
        titleBn: '৫. ডাটাবেস থেকে তথ্য সংগ্রহ',
        techEn: 'Server queries the Database for matching video titles, thumbnails, views & JSON metadata.',
        techBn: 'সার্ভার ডাটাবেস থেকে ভিডিওর তালিকা, থাম্বনেইল ও ভিউ সংখ্যা খুঁজে বের করে।',
        analogyEn: 'Chef pulls fresh ingredients from the Storage Pantry / Fridge (Database).',
        analogyBn: 'শেফ স্টোরেজ/ফ্রিজ (ডাটাবেস) থেকে তাজা উপাদান বের করে আনেন।',
        activeNode: 'database',
      },
      {
        titleEn: '6. Server Sends Response',
        titleBn: '৬. সার্ভার রেসপন্স পাঠায়',
        techEn: 'Web Server packages HTML, CSS, JavaScript & JSON data into an HTTP/HTTPS Response.',
        techBn: 'ওয়েব সার্ভার HTML, CSS, JavaScript ও JSON সাজিয়ে ব্রাউজারের দিকে রেসপন্স পাঠায়।',
        analogyEn: 'Waiter carries the freshly cooked meal tray back to the customer’s table.',
        analogyBn: 'ওয়েটার রান্না করা গরম খাবার গ্রাহকের টেবিলে নিয়ে আসেন।',
        activeNode: 'wire-in',
      },
      {
        titleEn: '7. Browser Renders Webpage',
        titleBn: '৭. ব্রাউজার স্ক্রিনে ওয়েবসাইট দেখায়',
        techEn: 'Chrome parses HTML (structure), CSS (design), and JS (interactivity) and streams the video!',
        techBn: 'ব্রাউজার HTML, CSS ও JS প্রক্রিয়াজাত করে স্ক্রিনে ঝকঝকে ইউটিউব পেজ ও ভিডিও দেখায়!',
        analogyEn: 'Customer enjoys the delicious meal on their plate!',
        analogyBn: 'গ্রাহক তৃপ্তিসহকারে খাবার (ওয়েবপেজ) উপভোগ করেন!',
        activeNode: 'render',
      },
    ],
  },
  static: {
    id: 'static',
    label: 'Static: www.example.com',
    url: 'www.example.com/about.html',
    usesDb: false,
    steps: [
      {
        titleEn: '1. User Types URL',
        titleBn: '১. ব্যবহারকারী URL লিখলেন',
        techEn: 'You enter https://www.example.com in your browser.',
        techBn: 'আপনি ব্রাউজারে https://www.example.com লিখলেন।',
        analogyEn: 'Customer walks up to a bakery counter for a ready-made muffin.',
        analogyBn: 'গ্রাহক বেকারির কাউন্টারে একটি তৈরি কেক কিনতে এলেন।',
        activeNode: 'browser',
      },
      {
        titleEn: '2. DNS Finds Server IP',
        titleBn: '২. ডিএনএস সার্ভারের IP খুঁজে দেয়',
        techEn: 'DNS resolves www.example.com → 93.184.216.34.',
        techBn: 'DNS www.example.com থেকে আইপি ঠিকানা 93.184.216.34 বের করে।',
        analogyEn: 'Finds the exact bakery street number.',
        analogyBn: 'দোকানের সঠিক ঠিকানা খুঁজে বের করে।',
        activeNode: 'dns',
      },
      {
        titleEn: '3. Browser Sends Request',
        titleBn: '৩. ব্রাউজার রিকোয়েস্ট পাঠায়',
        techEn: 'Browser sends GET /about.html to the Origin Web Server.',
        techBn: 'ব্রাউজার অরিজিন ওয়েব সার্ভারে GET /about.html রিকোয়েস্ট পাঠায়।',
        analogyEn: 'Customer asks: "One blueberry muffin please!"',
        analogyBn: 'গ্রাহক বললেন: "একটি রেডিমেড কেক দিন!"',
        activeNode: 'wire-out',
      },
      {
        titleEn: '4. Web Server Grabs Static Files',
        titleBn: '৪. সার্ভার রেডিমেড ফাইল নেয়',
        techEn: 'Static page! Server immediately grabs pre-saved HTML, CSS & images from disk.',
        techBn: 'এটি স্ট্যাটিক পেজ—সার্ভার আগে থেকেই সেভ করা HTML ও CSS ফাইল হাতে নেয়।',
        analogyEn: 'Waiter grabs the pre-baked muffin directly from the display shelf.',
        analogyBn: 'ওয়েটার সরাসরি শেল্ফ থেকে তৈরি কেকটি তুলে নেন।',
        activeNode: 'server',
      },
      {
        titleEn: '5. Database Skipped (Not Needed!)',
        titleBn: '৫. ডাটাবেস প্রয়োজন নেই (স্কিপ)',
        techEn: 'Static pages look identical for everyone, so no Database query is needed!',
        techBn: 'সবার জন্য একই পেজ হওয়ায় ডাটাবেসে খোঁজ করার প্রয়োজনই হয় না!',
        analogyEn: 'No custom cooking in the back kitchen required.',
        analogyBn: 'রান্নাঘরের ফ্রিজ খুলে নতুন করে রান্নার দরকার পড়ল না।',
        activeNode: 'server',
      },
      {
        titleEn: '6. Server Sends Static Response',
        titleBn: '৬. সার্ভার ফাইল ফেরত পাঠায়',
        techEn: 'Server returns HTTP 200 OK with HTML + CSS + image files.',
        techBn: 'সার্ভার HTTP 200 OK সহ HTML, CSS ও ছবি পাঠিয়ে দেয়।',
        analogyEn: 'Waiter hands the muffin box to the customer.',
        analogyBn: 'ওয়েটার প্যাকেটটি গ্রাহকের হাতে দেন।',
        activeNode: 'wire-in',
      },
      {
        titleEn: '7. Browser Renders Webpage',
        titleBn: '৭. ব্রাউজার পেজ প্রদর্শন করে',
        techEn: 'Browser draws the clean, fast static webpage on screen!',
        techBn: 'ব্রাউজার দ্রুত সুন্দর ওয়েবপেজটি স্ক্রিনে ফুটিয়ে তোলে!',
        analogyEn: 'Customer enjoys the instant snack!',
        analogyBn: 'গ্রাহক সাথে সাথেই খাবার উপভোগ করেন!',
        activeNode: 'render',
      },
    ],
  },
};

export const WebsiteJourneySimulator = ({ lang = 'both' }) => {
  const [scenarioId, setScenarioId] = useState('youtube');
  const [analogyMode, setAnalogyMode] = useState(false);
  const [httpsEnabled, setHttpsEnabled] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario = JOURNEY_SCENARIOS[scenarioId];
  const currentStep = scenario.steps[stepIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (stepIdx < scenario.steps.length - 1) {
        setStepIdx((s) => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 1050);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, scenario.steps.length]);

  const handleSwitchScenario = (id) => {
    setScenarioId(id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              Interactive Client–Server &amp; HTTPS Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Website Lifecycle</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            How a Website Works: Client → DNS → Server → Database → Browser
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'রেস্তোরাঁ উপমা ও প্রযুক্তিগত ধাপে দেখুন ব্রাউজার কীভাবে ওয়েবসাইট আনে এবং HTTPS কীভাবে ডাটা সুরক্ষিত রাখে!'
              : 'Toggle the Restaurant Analogy and switch HTTP vs HTTPS to watch what an eavesdropper sees on the wire!'}
          </p>
        </div>

        {/* Mode Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAnalogyMode((a) => !a)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              analogyMode
                ? 'bg-amber-500 text-white border-amber-400 shadow-xs'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>{analogyMode ? 'Restaurant Analogy: ON' : 'Show Restaurant Analogy'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHttpsEnabled((h) => !h)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              httpsEnabled
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                : 'bg-rose-600 text-white border-rose-500 shadow-xs'
            }`}
          >
            {httpsEnabled ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>{httpsEnabled ? 'HTTPS:// (SSL/TLS Locked)' : 'HTTP:// (Unencrypted!)'}</span>
          </button>
        </div>
      </div>

      {/* Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {Object.values(JOURNEY_SCENARIOS).map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSwitchScenario(sc.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                scenarioId === sc.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="px-3 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono text-xs flex items-center gap-1.5">
          {httpsEnabled ? (
            <Lock className="w-3 h-3 text-emerald-500" />
          ) : (
            <Unlock className="w-3 h-3 text-rose-500" />
          )}
          <span className={httpsEnabled ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
            {httpsEnabled ? 'https://' : 'http://'}
          </span>
          <span className="text-neutral-700 dark:text-neutral-200">{scenario.url}</span>
        </div>
      </div>

      {/* Main Dark Stage */}
      <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
        {/* Stepper Bar */}
        <div className="grid grid-cols-7 gap-1.5">
          {scenario.steps.map((st, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                idx === stepIdx
                  ? 'bg-teal-600 border-teal-400 text-white shadow-md shadow-teal-500/30'
                  : idx < stepIdx
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-500'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {/* 4 Core Website Actors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              key: 'browser',
              match: ['browser', 'render'],
              techTitle: 'Client (Browser)',
              analogyTitle: 'Customer',
              sub: currentStep.activeNode === 'render' ? 'Page Rendered ✓' : 'User Agent',
              icon: Monitor,
            },
            {
              key: 'dns',
              match: ['dns'],
              techTitle: 'DNS Phonebook',
              analogyTitle: 'Street Directory',
              sub: stepIdx >= 1 ? 'IP Found ✓' : 'Waiting',
              icon: Globe,
            },
            {
              key: 'server',
              match: ['server', 'wire-out', 'wire-in'],
              techTitle: 'Web Server',
              analogyTitle: 'Waiter / Kitchen',
              sub: 'Origin Server',
              icon: Server,
            },
            {
              key: 'database',
              match: ['database'],
              techTitle: 'Database',
              analogyTitle: 'Storage Pantry',
              sub: scenario.usesDb ? 'Dynamic Data' : 'Skipped (Static)',
              icon: Database,
            },
          ].map((actor) => {
            const Icon = actor.icon;
            const lit = actor.match.includes(currentStep.activeNode);
            const muted = actor.key === 'database' && !scenario.usesDb;
            return (
              <div
                key={actor.key}
                className={`p-3.5 rounded-xl border text-center transition-all space-y-1 ${
                  muted
                    ? 'border-neutral-800/60 bg-neutral-900/30 opacity-45'
                    : lit
                      ? 'border-teal-400 bg-teal-500/20 scale-105 shadow-lg shadow-teal-500/20'
                      : 'border-neutral-800 bg-neutral-900/80'
                }`}
              >
                <Icon className={`w-5 h-5 mx-auto ${lit ? 'text-teal-300 animate-pulse' : 'text-neutral-400'}`} />
                <div className="text-xs font-black text-white">
                  {analogyMode ? actor.analogyTitle : actor.techTitle}
                </div>
                <div className="text-[10px] font-mono text-neutral-400">{actor.sub}</div>
              </div>
            );
          })}
        </div>

        {/* HTTP vs HTTPS Wire Snooper Box */}
        <div
          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
            httpsEnabled
              ? 'border-emerald-500/40 bg-emerald-950/25'
              : 'border-rose-500/50 bg-rose-950/30'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <div className={`p-2 rounded-lg ${httpsEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
              {httpsEnabled ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-xs font-black flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {httpsEnabled
                    ? 'Public Wi-Fi Hacker (Eve) Sees Encrypted SSL/TLS Ciphertext:'
                    : 'DANGER! Public Wi-Fi Hacker (Eve) Reads Plain HTTP Traffic:'}
                </span>
              </div>
              <div className="font-mono text-[11px] mt-1 text-neutral-200 break-all">
                {httpsEnabled
                  ? 'TLSv1.3 Ciphertext: 7f9a#c2!0e8b4d11a9f6e... [UNREADABLE WITHOUT KEY]'
                  : `Plaintext HTTP: GET /${scenario.url.split('/')[1] || ''} · Cookie: session=user_12345 · Exposed!`}
              </div>
            </div>
          </div>

          <span
            className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full shrink-0 ${
              httpsEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {httpsEnabled ? 'Protected 🔒' : 'Exposed ⚠️'}
          </span>
        </div>

        {/* Step Narrative */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
          <div className="text-xs font-black text-teal-400">
            {lang === 'bn' ? currentStep.titleBn : currentStep.titleEn}
          </div>
          <p className="text-xs text-neutral-200 leading-relaxed">
            {analogyMode
              ? lang === 'bn'
                ? `🍽️ উপমা: ${currentStep.analogyBn}`
                : `🍽️ Restaurant Analogy: ${currentStep.analogyEn}`
              : lang === 'bn'
                ? currentStep.techBn
                : currentStep.techEn}
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                setIsPlaying(true);
              }}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Complete Flow</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((prev) => Math.min(scenario.steps.length - 1, prev + 1));
              }}
              disabled={stepIdx >= scenario.steps.length - 1}
              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>Step</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WebsiteJourneySimulator;
