// Web-101 & Computer Science Foundations
// Expandable Module-Driven Curriculum for Computer Basics (Currently 32+ Lessons)
// Ultra-Engaging, 16-Year-Old Friendly with First-Principles Stories, Deep Analogies & Bilingual (English + বাংলা) Explanations

import { MODULE_1_LESSONS } from './lessonsData/module1.js';
import { MODULE_2_LESSONS } from './lessonsData/module2.js';
import { MODULE_3_LESSONS } from './lessonsData/module3.js';
import { MODULE_4_LESSONS } from './lessonsData/module4.js';
import { MODULE_5_LESSONS } from './lessonsData/module5.js';
import { MODULE_6_LESSONS } from './lessonsData/module6.js';
import { MODULE_7_LESSONS } from './lessonsData/module7.js';
import { MODULE_8_LESSONS } from './lessonsData/module8.js';
import { MODULE_9_LESSONS } from './lessonsData/module9.js';
import { MODULE_10_LESSONS } from './lessonsData/module10.js';
import { MODULE_11_LESSONS } from './lessonsData/module11.js';

export const COMPUTER_BASICS_MODULES = [
  {
    id: 'module-1',
    number: 1,
    title: {
      en: 'Module 1: Computer Hardware & Software Fundamentals',
      bn: 'মডিউল ১: কম্পিউটার হার্ডওয়্যার ও সফটওয়্যার মূলনীতি',
    },
    subtitle: {
      en: 'Core working principles, 5 functional units, IPO cycle, memory vs storage & electrical vs electronic.',
      bn: 'কাজের মূলনীতি, ৫টি কার্যকরী ইউনিট, আইপিও সাইকেল, মেমোরি বনাম স্টোরেজ ও ইলেকট্রিক্যাল বনাম ইলেকট্রনিক।',
    },
    lessons: MODULE_1_LESSONS,
  },
  {
    id: 'module-2',
    number: 2,
    title: {
      en: 'Module 2: CPU Fundamentals & Architecture',
      bn: 'মডিউল ২: সিপিইউ আর্কিটেকচার ও বাস সিস্টেম',
    },
    subtitle: {
      en: 'Inside the CPU, registers, compatibility, RISC vs CISC, bus highways, expansion ports & processing speed.',
      bn: 'সিপিইউ-র অভ্যন্তরীণ গঠন, রেজিস্টার, সামঞ্জস্য, রিস্ক বনাম সিস্ক, বাস হাইওয়ে ও প্রসেসর গতি।',
    },
    lessons: MODULE_2_LESSONS,
  },
  {
    id: 'module-3',
    number: 3,
    title: {
      en: 'Module 3: Memory Fundamentals & Hierarchy',
      bn: 'মডিউল ৩: মেমোরি ও স্টোরেজ সিস্টেম',
    },
    subtitle: {
      en: 'Digital capacity units (Bit to EB), classifications, SRAM vs DRAM, ROM subtypes & CPU read/write cycles.',
      bn: 'ডিজিটাল মেমোরির একক (বিট থেকে এক্সাবাইট), শ্রেণিবিভাগ, র‍্যাম/রমের প্রকারভেদ ও রিড/রাইট সাইকেল।',
    },
    lessons: MODULE_3_LESSONS,
  },
  {
    id: 'module-4',
    number: 4,
    title: {
      en: 'Module 4: Input Devices & Human-Machine Interfaces',
      bn: 'মডিউল ৪: ইনপুট ডিভাইস ও ইন্টারফেস',
    },
    subtitle: {
      en: 'Keyboard mechanics & IRQ 1 interrupts, mice & pointing devices, OMR/OCR/MICR & speech technologies.',
      bn: 'কীবোর্ড ও IRQ 1 ইন্টারাপ্ট, মাউস কৌশল, ওএমআর/ওসিআর/এমআইসিআর ও স্পিচ টেকনোলজি।',
    },
    lessons: MODULE_4_LESSONS,
  },
  {
    id: 'module-5',
    number: 5,
    title: {
      en: 'Module 5: Output Devices & Display Technologies',
      bn: 'মডিউল ৫: আউটপুট ও ডিসপ্লে প্রযুক্তি',
    },
    subtitle: {
      en: 'Hard copy vs soft copy, impact & laser printers, print spooling (SPOOL), CRT vs LCD & audio DAC.',
      bn: 'হার্ড কপি বনাম সফট কপি, প্রিন্টার ও স্পুলিং, সিআরটি বনাম এলসিডি ও অডিও ডিএসি।',
    },
    lessons: MODULE_5_LESSONS,
  },
  {
    id: 'module-6',
    number: 6,
    title: {
      en: 'Module 6: Operating Systems & System Utilities',
      bn: 'মডিউল ৬: অপারেটিং সিস্টেম ও সিস্টেম ইউটিলিটি',
    },
    subtitle: {
      en: 'OS roles, efficiency metrics, DOS/Unix/Linux/Windows/macOS lineage, kernel vs transient & security tools.',
      bn: 'অপারেটিং সিস্টেমের দায়িত্ব, দক্ষতা পরিমাপ, ইতিহাস, কার্নেল বনাম ট্রানজিয়েন্ট ও নিরাপত্তা ইউটিলিটি।',
    },
    lessons: MODULE_6_LESSONS,
  },
  {
    id: 'module-7',
    number: 7,
    title: {
      en: 'Module 7: Internet, World Wide Web & How Websites Work',
      bn: 'মডিউল ৭: ইন্টারনেট, ওয়ার্ল্ড ওয়াইড ওয়েব ও ওয়েবসাইটের কার্যপ্রণালী',
    },
    subtitle: {
      en: 'ARPANET, Intranet vs Extranet, WWW vs Internet, Client–Server, TCP/IP & IPv4, DNS, Browsers, 16 Web Files, HTTP/HTTPS & 8-Stage Dev Loop.',
      bn: 'আরপানেট, ইন্ট্রানেট বনাম এক্সট্রানেট, ওয়েব বনাম ইন্টারনেট, ক্লায়েন্ট–সার্ভার, TCP/IP, DNS, ব্রাউজার, ১৬টি ওয়েব ফাইল, HTTPS ও ডেভেলপমেন্ট ধাপ।',
    },
    lessons: MODULE_7_LESSONS,
  },
  {
    id: 'module-8',
    number: 8,
    title: {
      en: 'Module 8: Overview of Cryptography',
      bn: 'মডিউল ৮: ক্রিপ্টোগ্রাফির মূলনীতি ও সাইফারসমূহ',
    },
    subtitle: {
      en: 'Plaintext vs ciphertext, substitution & transposition, stream XOR & block padding, symmetric vs asymmetric padlocks, 3-pass protocol & RSA/DES/3DES/AES.',
      bn: 'প্লেইনটেক্সট বনাম সাইফারটেক্সট, সাবস্টিটিউশন ও ট্রান্সপজিশন, স্ট্রিম XOR ও ব্লক প্যাডিং, সিমেট্রিক বনাম অ্যাসিমেট্রিক তালা ও RSA/AES।',
    },
    lessons: MODULE_8_LESSONS,
  },
  {
    id: 'module-9',
    number: 9,
    title: {
      en: 'Module 9: Network Security Basics',
      bn: 'মডিউল ৯: নেটওয়ার্ক নিরাপত্তার মৌলিক ধারণা',
    },
    subtitle: {
      en: 'Network criteria, InfoSec tools, Security Model, CIA vs DAD triads, and all 7 Passive vs Active security attacks & defenses.',
      bn: 'নেটওয়ার্ক মানদণ্ড, ইনফোসেক টুলস, সিকিউরিটি মডেল, CIA বনাম DAD ট্রায়াড এবং প্যাসিভ বনাম অ্যাক্টিভ আক্রমণ।',
    },
    lessons: MODULE_9_LESSONS,
  },
  {
    id: 'module-10',
    number: 10,
    title: {
      en: 'Module 10: Digital Signatures & Cryptographic Hash Functions',
      bn: 'মডিউল ১০: ডিজিটাল স্বাক্ষর ও ক্রিপ্টোগ্রাফিক হ্যাশ ফাংশন',
    },
    subtitle: {
      en: '10-step signing pipeline, hash tables & avalanche effect, MD5/SHA, login vaults, simple hash math, MACs & H(KMK).',
      bn: 'স্বাক্ষরের ১০ ধাপ, অ্যাভালাঞ্চ ইফেক্ট ও হ্যাশ টেবিল, MD5/SHA, পাসওয়ার্ড ভল্ট, সহজ হ্যাশ গণিত এবং MAC।',
    },
    lessons: MODULE_10_LESSONS,
  },
  {
    id: 'module-11',
    number: 11,
    title: {
      en: 'Module 11: Traditional Substitution Ciphers',
      bn: 'মডিউল ১১: ঐতিহ্যবাহী সাবস্টিটিউশন সাইফারসমূহ',
    },
    subtitle: {
      en: 'Monoalphabetic (Additive, Caesar, Multiplicative, Affine) vs Polyalphabetic (Autokey, Playfair, Vigenère, One-Time Pad, Hill Matrix).',
      bn: 'মনো-অ্যালফাবেটিক (অ্যাডিটিভ, সিজার, মাল্টিপ্লিকেটিভ, অ্যাফাইন) বনাম পলি-অ্যালফাবেটিক (অটো-কী, প্লেফেয়ার, ভিজেনের, OTP ও হিল)।',
    },
    lessons: MODULE_11_LESSONS,
  },
];

export const COMPUTER_BASICS_LESSONS = COMPUTER_BASICS_MODULES.flatMap((mod) => mod.lessons);

export const getComputerBasicsModuleForLesson = (lessonId) =>
  COMPUTER_BASICS_MODULES.find((mod) => mod.lessons.some((l) => l.id === lessonId)) || null;

export const COMPUTER_BASICS_TRACK = {
  id: 'computer-basics',
  title: 'Computer Hardware & Software Fundamentals',
  subtitle: {
    en: 'Master hardware, software, CPU architecture, memory, I/O devices & operating systems',
    bn: 'হার্ডওয়্যার, সফটওয়্যার, সিপিইউ আর্কিটেকচার, মেমোরি, ইনপুট/আউটপুট এবং অপারেটিং সিস্টেমের সম্পূর্ণ পাঠ',
  },
  description: {
    en: 'Comprehensive Computer & CS Fundamentals featuring first-principles stories, relatable analogies, and interactive animated visualizers across hardware, CPU architecture, memory hierarchy, I/O systems, operating systems, and upcoming security/computing modules.',
    bn: 'কম্পিউটার ফান্ডামেন্টালসের পূর্ণাঙ্গ ও ইন্টারেক্টিভ কোর্স। সহজ গল্প, বাস্তব উপমা ও লাইভ অ্যানিমেশনের মাধ্যমে হার্ডওয়্যার, সিপিইউ, মেমোরি, ইনপুট/আউটপুট, অপারেটিং সিস্টেম এবং আধুনিক কম্পিউটিংয়ের প্রতিটি বিষয় শিখুন।',
  },
  icon: 'cpu',
  color: 'from-emerald-500 via-teal-600 to-sky-600',
  accentColor: '#10b981',
  badge: `${COMPUTER_BASICS_LESSONS.length} Lessons • Web-101 + CS Foundations`,
  category: 'Foundations',
  totalLessons: COMPUTER_BASICS_LESSONS.length,
};

export default COMPUTER_BASICS_LESSONS;
