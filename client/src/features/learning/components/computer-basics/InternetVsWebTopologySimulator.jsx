import React, { useEffect, useState } from 'react';
import {
  Globe,
  Network,
  Shield,
  ShieldCheck,
  Play,
  RotateCcw,
  Zap,
  AlertTriangle,
  Mail,
  FolderUp,
  MessageSquare,
  Layers,
  Lock,
  Building2,
} from 'lucide-react';

const TIMELINE_ERAS = [
  {
    year: '1958–1969',
    era: 'ARPANET Birth',
    eraBn: 'আর্পানেটের জন্ম',
    title: 'Cold War Resilience → First 2 Nodes Linked',
    descEn: 'President Eisenhower launched ARPA (1958) so military computers could communicate even if central lines failed. In 1969, the first nodes of ARPANET linked up—creating packet-switched networking.',
    descBn: '১৯৫৮ সালে প্রেসিডেন্ট আইজেনহাওয়ার ARPA প্রকল্প শুরু করেন যাতে যুদ্ধের সময়ও সামরিক ডাটা চলাচল না থামে। ১৯৬৯ সালে প্রথম নোডগুলো যুক্ত হয়ে ইন্টারনেটের সূচনা হয়।',
    color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  {
    year: '1984',
    era: 'MILNET & ARPANET Split',
    eraBn: 'সামরিক ও শিক্ষা নেটওয়ার্ক ভাগ',
    title: 'Military vs. Research & Universities',
    descEn: 'The network split into two interconnected halves: MILNET for defense operations, and ARPANET for universities and researchers—later evolving into the public Internet.',
    descBn: 'নেটওয়ার্কটি দুটি ভাগে বিভক্ত হয়: সামরিক কাজের জন্য MILNET এবং বিশ্ববিদ্যালয় ও গবেষণার জন্য ARPANET—যা পরে আধুনিক ইন্টারনেটে পরিণত হয়।',
    color: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  },
  {
    year: '1989–1991',
    era: 'Tim Berners-Lee & WWW',
    eraBn: 'টিম বার্নার্স-লি ও ওয়ার্ল্ড ওয়াইড ওয়েব',
    title: 'Hypertext, First Browser & info.cern.ch',
    descEn: 'At CERN (Switzerland), Sir Tim Berners-Lee invented the World Wide Web (1989), built the first browser & server (1990), and launched the first public website (1991).',
    descBn: 'সুইজারল্যান্ডের CERN-এ স্যার টিম বার্নার্স-লি ওয়েব (WWW) উদ্ভাবন করেন (১৯৮৯), প্রথম ব্রাউজার ও সার্ভার তৈরি করেন (১৯৯০) এবং ১৯৯১ সালে প্রথম ওয়েবসাইট চালু করেন।',
    color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  {
    year: '1993–1995',
    era: 'Mosaic & Public Internet',
    eraBn: 'গ্রাফিক্যাল ব্রাউজার ও উন্মুক্ত ইন্টারনেট',
    title: 'Images Arrive & US Govt Relinquishes Control',
    descEn: 'Mosaic (1993) added images to webpages. In 1995, the US government handed Internet governance to independent bodies, opening the Internet to everyone on Earth!',
    descBn: '১৯৯৩ সালে মোজাইক ব্রাউজার ছবি যুক্ত করে। ১৯৯৫ সালে মার্কিন সরকার নিয়ন্ত্রণ ছেড়ে দিলে সাধারণ মানুষ ও ব্যবসায়ের জন্য ইন্টারনেট উন্মুক্ত হয়।',
    color: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
  },
  {
    year: '2000s–2020s',
    era: 'Web 2.0 → Mobile & AI',
    eraBn: 'ওয়েব ২.০ থেকে মোবাইল ও এআই যুগ',
    title: 'Social Media, Smartphones & 5B+ Connected Users',
    descEn: 'Web 2.0 (Facebook, YouTube, blogs) turned readers into creators. The 2010s brought smartphones; the 2020s brought decentralized Web3 & AI-driven experiences.',
    descBn: 'ওয়েব ২.০-তে মানুষ নিজেই কন্টেন্ট তৈরি করতে শুরু করে। ২০১০-এ স্মার্টফোন এবং ২০২০-এর দশকে Web3 ও এআই-চালিত আধুনিক ওয়েব যুক্ত হয়।',
    color: 'border-teal-500/40 bg-teal-500/10 text-teal-300',
  },
];

const NETWORK_ZONES = {
  intranet: {
    title: 'Intranet (Internal Staff Only)',
    titleBn: 'ইন্ট্রানেট (শুধুমাত্র অভ্যন্তরীণ কর্মীদের জন্য)',
    badge: 'Private · Firewall Protected',
    descEn: 'A private internal website network accessible only to company employees (HR portal, internal files). Blocked from outside strangers by a Firewall.',
    descBn: 'প্রতিষ্ঠানের অভ্যন্তরীণ ওয়েব নেটওয়ার্ক—শুধু নিজস্ব কর্মীরা ব্যবহার করতে পারেন। বাইরের সবাই ফায়ারওয়াল দ্বারা আটকে যায়।',
    employeeAllowed: true,
    partnerAllowed: false,
    publicAllowed: false,
  },
  extranet: {
    title: 'Extranet (Authorized Partners & Vendors)',
    titleBn: 'এক্সট্রানেট (অনুমোদিত পার্টনার ও গ্রাহক)',
    badge: 'Controlled Access · VPN / Login',
    descEn: 'Extends selected Intranet tools to trusted external suppliers, partners, or customers via secure login—without exposing the whole internal company network.',
    descBn: 'অনুমোদিত বাইরের ভেন্ডর, পার্টনার বা ক্রেতাদের নির্দিষ্ট সেবায় প্রবেশের নিয়ন্ত্রিত অনুমতি দেয়, তবে পুরো নেটওয়ার্ক সুরক্ষিত থাকে।',
    employeeAllowed: true,
    partnerAllowed: true,
    publicAllowed: false,
  },
  internet: {
    title: 'Public Internet (Global Network of Networks)',
    titleBn: 'পাবলিক ইন্টারনেট (বিশ্বব্যাপী উন্মুক্ত নেটওয়ার্ক)',
    badge: 'Open Worldwide Access',
    descEn: 'Connects millions of networks across the planet via regional and national backbones so anyone with a browser or app can reach public servers.',
    descBn: 'বিশ্বের লক্ষ লক্ষ নেটওয়ার্কের সমষ্টি—যেখানে যেকোনো প্রান্তের মানুষ ও সার্ভার একে অপরের সাথে তথ্য আদান-প্রদান করতে পারে।',
    employeeAllowed: true,
    partnerAllowed: true,
    publicAllowed: true,
  },
};

export const InternetVsWebTopologySimulator = ({ lang = 'both', initialTab = 'arpanet' }) => {
  const [activeTab, setActiveTab] = useState(initialTab); // 'arpanet' | 'highway'
  const [downNode, setDownNode] = useState(null); // null | 'R1' | 'R2'
  const [packetStage, setPacketStage] = useState(0); // 0 idle, 1..4 hops
  const [isSending, setIsSending] = useState(false);
  const [zoneMode, setZoneMode] = useState('intranet');
  const [selectedTimelineIdx, setSelectedTimelineIdx] = useState(2);
  const [selectedVehicle, setSelectedVehicle] = useState('www');

  // Route selection adapts dynamically around any knocked-out node!
  const activeRoute =
    downNode === 'R1'
      ? ['Client', 'R2 (Backup)', 'R3', 'Server']
      : ['Client', 'R1 (Primary)', 'R3', 'Server'];

  useEffect(() => {
    if (!isSending) return;
    const timer = setTimeout(() => {
      if (packetStage < activeRoute.length - 1) {
        setPacketStage((p) => p + 1);
      } else {
        setIsSending(false);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [isSending, packetStage, activeRoute.length]);

  const handleSendPacket = () => {
    setPacketStage(0);
    setIsSending(true);
  };

  const handleToggleNode = (nodeId) => {
    setIsSending(false);
    setPacketStage(0);
    setDownNode((prev) => (prev === nodeId ? null : nodeId));
  };

  const zone = NETWORK_ZONES[zoneMode];
  const era = TIMELINE_ERAS[selectedTimelineIdx];

  const VEHICLES = [
    {
      id: 'www',
      name: 'World Wide Web (HTTP/HTTPS)',
      icon: Globe,
      color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
      analogy: 'Web Browser Delivery Truck',
      descEn: 'Fetches interlinked HTML webpages, images, CSS, and videos via URLs and hyperlinks.',
      descBn: 'ওয়েব ব্রাউজারের মাধ্যমে URL ও হাইপারলিঙ্ক দিয়ে HTML ওয়েবপেজ, ছবি ও ভিডিও দেখায়।',
    },
    {
      id: 'email',
      name: 'E-Mail (SMTP / IMAP)',
      icon: Mail,
      color: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
      analogy: 'Express Postal Van',
      descEn: 'Sends messages and documents globally in minutes—uses the Internet WITHOUT needing a webpage!',
      descBn: 'দ্রুতগতির ডিজিটাল ডাকসেবা—ওয়েবসাইট ছাড়াই সরাসরি মেইল সার্ভারের মধ্যে চিঠি পাঠায়!',
    },
    {
      id: 'ftp',
      name: 'FTP (File Transfer)',
      icon: FolderUp,
      color: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
      analogy: 'Heavy Cargo Freight Truck',
      descEn: 'Copies large data and program files directly from one computer to another.',
      descBn: 'এক কম্পিউটার থেকে অন্য কম্পিউটারে বড় প্রোগ্রাম বা ফাইল কপি করার জন্য ব্যবহৃত প্রোটোকল।',
    },
    {
      id: 'chat',
      name: 'IRC / Telnet / Real-Time Chat',
      icon: MessageSquare,
      color: 'text-violet-400 border-violet-500/40 bg-violet-500/10',
      analogy: 'Live Radio Intercom Lane',
      descEn: 'Powers real-time chat channels (IRC) and remote keyboard control (Telnet) over the Internet.',
      descBn: 'তাৎক্ষণিক লাইভ চ্যাট (IRC) বা দূরবর্তী কম্পিউটার নিয়ন্ত্রণ (Telnet) চালায় ইন্টারনেটের ওপর।',
    },
  ];

  const currentVehicle = VEHICLES.find((v) => v.id === selectedVehicle) || VEHICLES[0];

  return (
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-sm space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive Network &amp; Web Explorer
            </span>
            <span className="text-xs text-neutral-400 font-mono">Lecture 02 · Internet &amp; WWW</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100 mt-1">
            ARPANET Routing Resilience, Firewall Zones &amp; Internet vs. WWW
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {lang === 'bn'
              ? 'আর্পানেট কীভাবে ব্যর্থ রোড এড়িয়ে প্যাকেট পাঠায় এবং ইন্টারনেট ও ওয়ার্ল্ড ওয়াইড ওয়েবের পার্থক্য দেখুন।'
              : 'Break a router node to watch packets reroute automatically, and inspect why the Internet is the highway while WWW is a vehicle!'}
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('arpanet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'arpanet'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            ARPANET &amp; Zones
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('highway')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'highway'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            Internet ≠ WWW
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: ARPANET SELF-HEALING MESH + INTRANET/EXTRANET
         ======================================================== */}
      {activeTab === 'arpanet' && (
        <div className="space-y-5">
          {/* ARPANET Self-Healing Packet Routing */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  1958–1969 First Principles: Why Packet Switching?
                </span>
                <h4 className="text-sm sm:text-base font-black text-white mt-0.5">
                  Self-Healing Mesh Network (Click Router R1 to Simulate Damage!)
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleNode('R1')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    downNode === 'R1'
                      ? 'bg-rose-600 border-rose-400 text-white'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:border-rose-500/60'
                  }`}
                >
                  {downNode === 'R1' ? 'Repair Router R1' : 'Break Router R1 💥'}
                </button>
                <button
                  type="button"
                  onClick={handleSendPacket}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Send Data Packet</span>
                </button>
              </div>
            </div>

            {/* Mesh Diagram */}
            <div className="grid grid-cols-4 gap-3 items-center py-4 px-2 rounded-xl bg-black/50 border border-neutral-800">
              {/* Node 0: Sender */}
              <div
                className={`p-3 rounded-xl border text-center transition-all ${
                  packetStage === 0 && isSending
                    ? 'border-emerald-400 bg-emerald-500/20 scale-105 shadow-md shadow-emerald-500/20'
                    : 'border-sky-500/40 bg-sky-950/30'
                }`}
              >
                <Network className="w-5 h-5 mx-auto text-sky-400 mb-1" />
                <div className="text-xs font-black">Sender PC</div>
                <div className="text-[10px] font-mono text-sky-300">Origin Node</div>
              </div>

              {/* Middle Split: Primary R1 vs Backup R2 */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleToggleNode('R1')}
                  className={`w-full p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    downNode === 'R1'
                      ? 'border-rose-500 bg-rose-950/50 text-rose-300 line-through opacity-80'
                      : packetStage === 1 && activeRoute[1].startsWith('R1')
                        ? 'border-emerald-400 bg-emerald-500/25 scale-105 shadow-md shadow-emerald-500/20'
                        : 'border-neutral-700 bg-neutral-900 hover:border-amber-500/50'
                  }`}
                >
                  <div className="text-xs font-black flex items-center justify-center gap-1">
                    {downNode === 'R1' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />}
                    <span>Router R1</span>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400">
                    {downNode === 'R1' ? 'OFFLINE!' : 'Primary Path'}
                  </div>
                </button>

                <div
                  className={`w-full p-2.5 rounded-xl border text-center transition-all ${
                    packetStage === 1 && activeRoute[1].startsWith('R2')
                      ? 'border-amber-400 bg-amber-500/25 scale-105 shadow-md shadow-amber-500/20'
                      : 'border-neutral-700 bg-neutral-900'
                  }`}
                >
                  <div className="text-xs font-black">Router R2</div>
                  <div className="text-[10px] font-mono text-amber-400">Backup Detour</div>
                </div>
              </div>

              {/* Node 2: Core Backbone R3 */}
              <div
                className={`p-3 rounded-xl border text-center transition-all ${
                  packetStage === 2
                    ? 'border-emerald-400 bg-emerald-500/20 scale-105 shadow-md shadow-emerald-500/20'
                    : 'border-neutral-700 bg-neutral-900'
                }`}
              >
                <Zap className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
                <div className="text-xs font-black">Backbone R3</div>
                <div className="text-[10px] font-mono text-neutral-400">Relay Hop</div>
              </div>

              {/* Node 3: Destination Server */}
              <div
                className={`p-3 rounded-xl border text-center transition-all ${
                  packetStage === 3
                    ? 'border-emerald-400 bg-emerald-500/25 scale-105 shadow-md shadow-emerald-500/20'
                    : 'border-violet-500/40 bg-violet-950/30'
                }`}
              >
                <Globe className="w-5 h-5 mx-auto text-violet-400 mb-1" />
                <div className="text-xs font-black">Target Host</div>
                <div className="text-[10px] font-mono text-violet-300">
                  {packetStage === 3 ? 'Delivered ✓' : 'Waiting'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-neutral-900/90 px-3.5 py-2.5 rounded-xl border border-neutral-800">
              <span className="text-neutral-400">
                Active Route:{' '}
                <strong className={downNode === 'R1' ? 'text-amber-400' : 'text-emerald-400'}>
                  {activeRoute.join(' → ')}
                </strong>
              </span>
              <span className="text-neutral-300">
                {downNode === 'R1'
                  ? 'R1 destroyed, so packet automatically rerouted via R2!'
                  : 'Try breaking R1 to see why ARPANET survived failures!'}
              </span>
            </div>
          </div>

          {/* Intranet vs Extranet vs Internet Interactive Gatekeeper */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-sky-500" />
                  <span>Intranet vs. Extranet vs. Public Internet (Who Passes the Firewall?)</span>
                </h4>
              </div>

              <div className="flex items-center gap-1.5">
                {(['intranet', 'extranet', 'internet']).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoneMode(z)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      zoneMode === z
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Company Staff / Employee', icon: Building2, allowed: zone.employeeAllowed },
                { label: 'Authorized Vendor / Partner', icon: Lock, allowed: zone.partnerAllowed },
                { label: 'Random Public Internet User', icon: Globe, allowed: zone.publicAllowed },
              ].map((actor, idx) => {
                const Icon = actor.icon;
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                      actor.allowed
                        ? 'border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500/40 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-bold">{actor.label}</span>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/40">
                      {actor.allowed ? 'ALLOWED ✓' : 'FIREWALL BLOCK ✕'}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              <strong className="text-neutral-900 dark:text-white">{zone.title}:</strong>{' '}
              {lang === 'bn' ? zone.descBn : zone.descEn}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: INTERNET VS WWW HIGHWAY ANALOGY + TIMELINE
         ======================================================== */}
      {activeTab === 'highway' && (
        <div className="space-y-5">
          {/* Highway vs Vehicles Visualizer */}
          <div className="rounded-2xl bg-neutral-950 p-5 sm:p-6 border border-neutral-800 text-white space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                The #1 Beginner Confusion Solved
              </span>
              <h4 className="text-base font-black text-white mt-0.5">
                The Internet is the Highway; the Web (WWW) is Only One Vehicle on It!
              </h4>
            </div>

            {/* Layer 1: Vehicles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {VEHICLES.map((v) => {
                const Icon = v.icon;
                const active = v.id === selectedVehicle;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVehicle(v.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? `${v.color} ring-2 ring-white/20 scale-[1.02]`
                        : 'border-neutral-800 bg-neutral-900/70 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1.5" />
                    <div className="text-xs font-black text-white">{v.name}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{v.analogy}</div>
                  </button>
                );
              })}
            </div>

            {/* Selected Vehicle Detail */}
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs space-y-1">
              <div className="font-bold text-white">{currentVehicle.name}</div>
              <p className="text-neutral-300">
                {lang === 'bn' ? currentVehicle.descBn : currentVehicle.descEn}
              </p>
            </div>

            {/* Layer 2: Underlying Internet Highway */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-sky-950/60 via-emerald-950/50 to-indigo-950/60 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <div className="text-xs font-black text-sky-300">
                    UNDERLYING INFRASTRUCTURE: THE INTERNET (TCP/IP + Fiber Cables + Routers)
                  </div>
                  <div className="text-[11px] text-neutral-300">
                    Physical + software network of networks carrying Web pages, Emails, FTP files &amp; Chats simultaneously.
                  </div>
                </div>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 hidden sm:block" />
            </div>
          </div>

          {/* Interactive Timeline 1958 -> 2020s */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-neutral-900 dark:text-neutral-100">
                Evolution Timeline (Click Any Era)
              </h4>
              <button
                type="button"
                onClick={() => setSelectedTimelineIdx(0)}
                className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {TIMELINE_ERAS.map((item, idx) => (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => setSelectedTimelineIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    idx === selectedTimelineIdx
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {item.year} · {item.era}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-white space-y-1.5">
              <div className="text-xs font-mono text-emerald-400 font-bold">
                {era.year} — {lang === 'bn' ? era.eraBn : era.era}
              </div>
              <div className="text-sm font-black">{era.title}</div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                {lang === 'bn' ? era.descBn : era.descEn}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternetVsWebTopologySimulator;
