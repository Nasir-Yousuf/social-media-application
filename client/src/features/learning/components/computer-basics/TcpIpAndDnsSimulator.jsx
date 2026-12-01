import React, { useState, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  StepForward,
  CheckCircle2,
  Search,
  Server,
  Globe,
  ShieldAlert,
  Package,
} from 'lucide-react';

const DNS_DOMAINS = {
  'www.example.com': {
    ip: '93.184.216.34',
    tld: '.com (Generic Commercial)',
    authServer: 'ns1.example.com',
  },
  'youtube.com': {
    ip: '142.250.190.78',
    tld: '.com (Generic Commercial)',
    authServer: 'ns1.google.com',
  },
  'juniv.edu': {
    ip: '103.133.175.42',
    tld: '.edu (Educational Institution)',
    authServer: 'dns.juniv.edu',
  },
  'cse.dtu.in': {
    ip: '14.139.251.106',
    tld: '.in (Country Code: India)',
    authServer: 'dtu DNS server',
  },
};

const DNS_STEPS = [
  {
    step: 1,
    actor: 'User Browser',
    titleEn: '1. User Enters Domain Name',
    titleBn: '১. ব্রাউজারে ডোমেইন নাম লেখা',
    descEn: 'You type the human-friendly name into the browser address bar and press Enter.',
    descBn: 'আপনি ব্রাউজারে মানুষের পড়া যায় এমন ডোমেইন নাম লিখে এন্টার চাপলেন।',
  },
  {
    step: 2,
    actor: 'Local Cache',
    titleEn: '2. Local Browser/OS Cache Check',
    titleBn: '২. লোকাল ক্যাশ মেমোরি পরীক্ষা',
    descEn: 'Browser checks if it recently visited this site. If cached, it skips the whole trip and connects immediately!',
    descBn: 'ব্রাউজার দেখে সম্প্রতি সাইটটি খোলা হয়েছিল কি না। ক্যাশে পাওয়া গেলে আর দূরের সার্ভারে যেতে হয় না!',
  },
  {
    step: 3,
    actor: 'ISP DNS Resolver',
    titleEn: '3. Query ISP Recursive DNS Resolver',
    titleBn: '৩. আইএসপি রিজলভারের কাছে জিজ্ঞাসা',
    descEn: 'Cache miss! Your computer asks your ISP’s DNS Resolver: "Do you know the IP for this site?"',
    descBn: 'ক্যাশে না পেয়ে পিসি আপনার ইন্টারনেট সেবাদাতার (ISP) DNS রিজলভারের কাছে ঠিকানা চায়।',
  },
  {
    step: 4,
    actor: 'Root DNS Server (.)',
    titleEn: '4. Ask Root DNS Server',
    titleBn: '৪. রুট (Root) ডিএনএস সার্ভারে যোগাযোগ',
    descEn: 'Root server doesn’t know the final IP, but points to the right TLD server based on extension (.com / .edu / .in).',
    descBn: 'রুট সার্ভার চূড়ান্ত আইপি জানে না, তবে শেষের এক্সটেনশন (.com বা .edu) দেখে সঠিক TLD সার্ভারের দিকনির্দেশনা দেয়।',
  },
  {
    step: 5,
    actor: 'TLD Server',
    titleEn: '5. Ask Top-Level Domain (TLD) Server',
    titleBn: '৫. টিএলডি (TLD) সার্ভারে যাত্রা',
    descEn: 'The TLD server (.com / .in / .edu) directs the resolver to the organization’s Authoritative DNS server.',
    descBn: 'TLD সার্ভার রিজলভারকে সরাসরি ওই প্রতিষ্ঠানের অথোরিটেটিভ ডিএনএস সার্ভারের ঠিকানা দেয়।',
  },
  {
    step: 6,
    actor: 'Authoritative DNS',
    titleEn: '6. Authoritative DNS Returns Real IP',
    titleBn: '৬. অথোরিটেটিভ সার্ভার থেকে আসল আইপি প্রাপ্তি',
    descEn: 'The Authoritative Server holds the exact DNS records and replies with the real numerical IP address!',
    descBn: 'অথোরিটেটিভ সার্ভারেই আসল রেকর্ড জমা থাকে—এটি রিজলভারকে নির্ভুল সংখ্যার IP ঠিকানা পাঠিয়ে দেয়!',
  },
  {
    step: 7,
    actor: 'Resolver → Browser',
    titleEn: '7. Resolver Caches & Replies to Browser',
    titleBn: '৭. রিজলভার ক্যাশ করে ব্রাউজারে পাঠায়',
    descEn: 'Resolver caches the IP for faster future lookups and hands the IP address back to your browser.',
    descBn: 'রিজলভার ভবিষ্যতের জন্য আইপি সেভ করে রেখে আপনার ব্রাউজারে ঠিকানাটি পৌঁছে দেয়।',
  },
  {
    step: 8,
    actor: 'Web Server Connect',
    titleEn: '8. Browser Connects to Web Server IP!',
    titleBn: '৮. আইপি দিয়ে ওয়েব সার্ভারে সংযোগ!',
    descEn: 'Your browser now dials the numerical IP address directly via TCP/IP and downloads the webpage!',
    descBn: 'ব্রাউজার এখন ওই IP ঠিকানা ব্যবহার করে সরাসরি ওয়েব সার্ভারে যুক্ত হয়ে ওয়েবসাইট লোড করে!',
  },
];

export const TcpIpAndDnsSimulator = ({ lang = 'both', initialTab = 'dns' }) => {
  const [activeTab, setActiveTab] = useState(initialTab); // 'tcpip' | 'dns'

  // TAB 1: TCP/IP Packet Splitter & IPv4 Validator
  const [message, setMessage] = useState('HELLO WEB-101!');
  const [simulatePacketLoss, setSimulatePacketLoss] = useState(true);
  const [tcpStep, setTcpStep] = useState(0); // 0 idle, 1 split, 2 transit/drop, 3 retransmit/done
  const [isTcpRunning, setIsTcpRunning] = useState(false);
  const [octets, setOctets] = useState([192, 168, 1, 1]);

  // TAB 2: DNS 8-step Tracer
  const [selectedDomain, setSelectedDomain] = useState('www.example.com');
  const [cacheHitMode, setCacheHitMode] = useState(false);
  const [dnsStepIdx, setDnsStepIdx] = useState(0);
  const [isDnsPlaying, setIsDnsPlaying] = useState(false);

  const chunks = [];
  const cleanMsg = message || 'HELLO!';
  const chunkSize = Math.max(2, Math.ceil(cleanMsg.length / 4));
  for (let i = 0; i < cleanMsg.length; i += chunkSize) {
    chunks.push(cleanMsg.slice(i, i + chunkSize));
  }

  useEffect(() => {
    if (!isTcpRunning) return;
    const timer = setTimeout(() => {
      if (tcpStep < 3) {
        setTcpStep((s) => s + 1);
      } else {
        setIsTcpRunning(false);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [isTcpRunning, tcpStep]);

  useEffect(() => {
    if (!isDnsPlaying) return;
    const targetEnd = cacheHitMode ? 1 : DNS_STEPS.length - 1;
    const timer = setTimeout(() => {
      if (dnsStepIdx < targetEnd) {
        setDnsStepIdx((idx) => idx + 1);
      } else {
        setIsDnsPlaying(false);
      }
    }, 950);
    return () => clearTimeout(timer);
  }, [isDnsPlaying, dnsStepIdx, cacheHitMode]);

  const handleRunTcp = () => {
    setTcpStep(1);
    setIsTcpRunning(true);
  };

  const handleOctetChange = (index, rawVal) => {
    const val = Number(rawVal);
    setOctets((prev) => prev.map((o, idx) => (idx === index ? (Number.isNaN(val) ? 0 : val) : o)));
  };

  const isIpValid = octets.every((o) => Number.isInteger(o) && o >= 0 && o <= 255);
  const domainMeta = DNS_DOMAINS[selectedDomain];
  const currentDns = DNS_STEPS[dnsStepIdx];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              Interactive Protocol &amp; DNS Lab
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · TCP/IP, IPv4 &amp; DNS</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            {activeTab === 'dns'
              ? 'DNS Phonebook Tracer (8-Step Hierarchical Resolution)'
              : 'TCP/IP Packet Slicer, Retransmission & IPv4 Address Inspector'}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'ডোমেইন নাম থেকে কীভাবে IP ঠিকানা বের হয় এবং TCP/IP কীভাবে ডাটাকে প্যাকেটে ভাগ করে নিখুঁতভাবে পাঠায় তা পরীক্ষা করুন।'
              : 'Trace a domain lookup across Root → TLD → Authoritative servers, or test TCP packet splitting and IPv4 octet rules!'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dns')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'dns'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            DNS Lookup (8 Steps)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tcpip')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'tcpip'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            TCP/IP &amp; IPv4
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: DNS 8-STEP TRACER
         ======================================================== */}
      {activeTab === 'dns' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {Object.keys(DNS_DOMAINS).map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => {
                    setSelectedDomain(dom);
                    setDnsStepIdx(0);
                    setIsDnsPlaying(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                    selectedDomain === dom
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={cacheHitMode}
                onChange={(e) => {
                  setCacheHitMode(e.target.checked);
                  setDnsStepIdx(0);
                  setIsDnsPlaying(false);
                }}
                className="rounded accent-emerald-500"
              />
              <span>Simulate Local Cache Hit (Fast!)</span>
            </label>
          </div>

          {/* Visual DNS Tree Canvas */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            {/* Step Progress Pills */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {DNS_STEPS.map((st, idx) => {
                const skipped = cacheHitMode && idx > 1 && idx < 7;
                const active = idx === dnsStepIdx;
                const done = idx < dnsStepIdx && !skipped;
                return (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => {
                      setIsDnsPlaying(false);
                      setDnsStepIdx(idx);
                    }}
                    className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-500/30'
                        : skipped
                          ? 'bg-neutral-900/40 border-neutral-800 text-neutral-600 line-through'
                          : done
                            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    Step {st.step}
                  </button>
                );
              })}
            </div>

            {/* Hierarchy Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              {[
                { label: 'Browser', sub: selectedDomain, steps: [0, 7], icon: Globe },
                { label: 'Local Cache', sub: cacheHitMode ? 'FOUND!' : 'Miss', steps: [1], icon: Search },
                { label: 'ISP Resolver', sub: 'Recursive', steps: [2, 6], icon: Server },
                { label: 'Root DNS (.)', sub: 'Points to TLD', steps: [3], icon: Server },
                { label: 'TLD Server', sub: domainMeta.tld.split(' ')[0], steps: [4], icon: Server },
                { label: 'Authoritative', sub: domainMeta.authServer, steps: [5], icon: CheckCircle2 },
              ].map((node, idx) => {
                const Icon = node.icon;
                const isLit = node.steps.includes(dnsStepIdx);
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-center transition-all space-y-1 ${
                      isLit
                        ? 'border-indigo-400 bg-indigo-500/20 scale-105 shadow-lg shadow-indigo-500/20'
                        : 'border-neutral-800 bg-neutral-900/70 text-neutral-400'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mx-auto ${isLit ? 'text-indigo-300 animate-pulse' : 'text-neutral-500'}`} />
                    <div className="text-[11px] font-black text-white">{node.label}</div>
                    <div className="text-[10px] font-mono text-neutral-400 truncate">{node.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Active Step Narration + Resolved Output */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-black text-indigo-400">
                  {lang === 'bn' ? currentDns.titleBn : currentDns.titleEn}
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {lang === 'bn' ? currentDns.descBn : currentDns.descEn}
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-xl bg-black/60 border border-emerald-500/30 shrink-0 text-center">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Resolved IPv4</div>
                <div className="text-sm font-mono font-black text-emerald-400">
                  {dnsStepIdx >= 5 || (cacheHitMode && dnsStepIdx >= 1) ? domainMeta.ip : '?.?.?.?'}
                </div>
                <div className="text-[10px] text-sky-300">{domainMeta.tld}</div>
              </div>
            </div>

            {/* Playback Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDnsStepIdx(0);
                    setIsDnsPlaying(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Animate Full Lookup</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsDnsPlaying(false);
                    setDnsStepIdx((prev) => Math.min(DNS_STEPS.length - 1, prev + 1));
                  }}
                  disabled={dnsStepIdx >= DNS_STEPS.length - 1}
                  className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>Next Step</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsDnsPlaying(false);
                  setDnsStepIdx(0);
                }}
                className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: TCP/IP PACKET SLICER & IPv4 OCTET VALIDATOR
         ======================================================== */}
      {activeTab === 'tcpip' && (
        <div className="space-y-5">
          {/* TCP Packet Slicer */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                  TCP Reliability Simulator
                </span>
                <h4 className="text-sm sm:text-base font-black text-white">
                  How TCP Splits Messages into Numbered Packets &amp; Recovers Lost Data
                </h4>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulatePacketLoss}
                  onChange={(e) => setSimulatePacketLoss(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>Drop Packet #2 in Transit</span>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={message}
                maxLength={28}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setTcpStep(0);
                }}
                placeholder="Type any message to send..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={handleRunTcp}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Send via TCP/IP</span>
              </button>
            </div>

            {/* Packet Visualization */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2">
              <div className="md:col-span-3 p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
                <div className="text-[10px] font-mono text-neutral-400">Sender (TCP Split)</div>
                <div className="text-xs font-mono font-bold text-sky-300 mt-1 break-all">
                  &quot;{cleanMsg}&quot;
                </div>
              </div>

              <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {chunks.map((chunk, idx) => {
                  const isDroppedStep = simulatePacketLoss && idx === 1 && tcpStep === 2;
                  const isDelivered = tcpStep >= 3 || (tcpStep === 2 && !isDroppedStep);
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isDroppedStep
                          ? 'border-rose-500 bg-rose-950/60 text-rose-300 animate-pulse'
                          : isDelivered
                            ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                            : tcpStep >= 1
                              ? 'border-sky-500/60 bg-sky-950/40 text-sky-200'
                              : 'border-neutral-800 bg-neutral-900 text-neutral-500'
                      }`}
                    >
                      <div className="text-[10px] font-mono flex items-center justify-center gap-1">
                        <Package className="w-3 h-3" />
                        <span>#{idx + 1}/{chunks.length}</span>
                      </div>
                      <div className="text-xs font-mono font-black mt-1">&quot;{chunk}&quot;</div>
                      <div className="text-[9px] font-mono mt-0.5">
                        {isDroppedStep
                          ? 'LOST! Resending...'
                          : isDelivered
                            ? 'ACK ✓'
                            : tcpStep >= 1
                              ? 'Ready'
                              : 'Idle'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="md:col-span-3 p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
                <div className="text-[10px] font-mono text-neutral-400">Receiver (Reassembled)</div>
                <div className="text-xs font-mono font-bold text-emerald-400 mt-1 break-all">
                  {tcpStep === 3
                    ? `"${cleanMsg}" ✓`
                    : tcpStep === 2
                      ? simulatePacketLoss
                        ? 'Missing #2 — Waiting...'
                        : 'Assembling...'
                      : 'Waiting for packets...'}
                </div>
              </div>
            </div>
          </div>

          {/* IPv4 Interactive 4-Octet Inspector */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
                  IPv4 Address Builder (4 Numbers from 0 to 255 Separated by Dots)
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Try typing a number above 255 (like 300) to see why IPv4 rejects it—each octet is strictly 8 bits (2⁸ = 256 values: 0–255)!
                </p>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-xs font-mono font-black border shrink-0 ${
                  isIpValid
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                }`}
              >
                {isIpValid ? `VALID IP: ${octets.join('.')}` : 'INVALID IPv4 (>255 or <0)'}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {octets.map((val, idx) => {
                const validOctet = Number.isInteger(val) && val >= 0 && val <= 255;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border bg-white dark:bg-neutral-900 space-y-1.5 ${
                      validOctet
                        ? 'border-neutral-200 dark:border-neutral-800'
                        : 'border-rose-500 ring-1 ring-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-neutral-400">
                      <span>Octet {idx + 1}</span>
                      {!validOctet && <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />}
                    </div>
                    <input
                      type="number"
                      value={val}
                      onChange={(e) => handleOctetChange(idx, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-black/40 font-mono text-sm font-black text-neutral-900 dark:text-white"
                    />
                    <div className="text-[10px] font-mono text-sky-600 dark:text-sky-400">
                      {validOctet
                        ? `8-bit: ${val.toString(2).padStart(8, '0')}`
                        : 'Must be 0–255!'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>Quick test presets:</span>
              <button
                type="button"
                onClick={() => setOctets([192, 168, 1, 1])}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono font-bold hover:border-emerald-500 cursor-pointer"
              >
                192.168.1.1 (Router)
              </button>
              <button
                type="button"
                onClick={() => setOctets([93, 184, 216, 34])}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono font-bold hover:border-emerald-500 cursor-pointer"
              >
                93.184.216.34 (example.com)
              </button>
              <button
                type="button"
                onClick={() => setOctets([300, 168, 1, 1])}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono font-bold text-rose-500 hover:border-rose-500 cursor-pointer"
              >
                300.168.1.1 (Invalid!)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TcpIpAndDnsSimulator;
