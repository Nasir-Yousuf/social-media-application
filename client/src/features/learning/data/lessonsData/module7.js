// Module 7: Internet, World Wide Web & How Websites Work (Web-101 Lecture File 02)
// Lessons 33 to 40: Internet Origins (ARPANET), WWW vs Internet, Client-Server, TCP/IP & IPv4, DNS, Browsers & 16 File Types, Website Lifecycle & HTTP/HTTPS Workflow, and Module 7 Checkpoint.

export const MODULE_7_LESSONS = [
  // ========================================================
  // LESSON 33: The Birth of the Internet: From ARPANET to Global Backbone
  // ========================================================
  {
    id: 'cb-internet-origin-and-evolution',
    track: 'computer-basics',
    order: 33,
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    title: {
      en: '33. The Birth of the Internet: From ARPANET to Global Backbone',
      bn: '৩৩. ইন্টারনেটের জন্ম ও বিবর্তন: আরপানেট থেকে বিশ্বব্যাপী নেটওয়ার্ক',
    },
    subtitle: {
      en: 'Why the Internet was invented, ARPANET history, classic services, access methods, and Intranet vs. Extranet.',
      bn: 'কেন ইন্টারনেট তৈরি হলো, আরপানেটের ইতিহাস, প্রধান সেবাসমূহ, সংযোগ পদ্ধতি এবং ইন্ট্রানেট বনাম এক্সট্রানেট।',
    },
    keyTakeaways: [
      'The Internet is a worldwide "network of networks" linked by regional and national backbones using a common software standard.',
      'Origin story: Started in 1958 as ARPA (under President Eisenhower) so military communication would survive without a fragile single central hub.',
      'In 1969 ARPANET connected its first nodes; in 1984 it split into MILNET (military) and ARPANET (research/education); in 1995 the US govt opened it to the public.',
      'Early Internet power tools include Email, Telnet (remote login), FTP (file transfer), Mailing Lists, Gopher, IRC (real-time chat), BBS, and WWW.',
      'You can connect via LAN, Dial-up Modem, Direct TCP/IP, Gateway, or High-Speed Data Link (Fiber/Broadband).',
      'Intranet = private internal company network behind a firewall; Extranet = controlled extension for trusted external vendors/customers.',
    ],
    keyTakeawaysBn: [
      'ইন্টারনেট হলো আঞ্চলিক ও জাতীয় ব্যাকবোনের মাধ্যমে যুক্ত সারা বিশ্বের অসংখ্য নেটওয়ার্কের একটি বিশাল "নেটওয়ার্কের নেটওয়ার্ক"।',
      'উৎপত্তির গল্প: ১৯৫৮ সালে প্রেসিডেন্ট আইজেনহাওয়ার ARPA প্রকল্প শুরু করেন যাতে যুদ্ধের সময় কেন্দ্রীয় ব্যবস্থা ধ্বংস হলেও সামরিক যোগাযোগ সচল থাকে।',
      '১৯৬৯ সালে আরপানেটের প্রথম নোড যুক্ত হয়; ১৯৮৪ সালে MILNET ও ARPANET ভাগে বিভক্ত হয়; ১৯৯৫ সালে মার্কিন সরকার এটি সবার জন্য উন্মুক্ত করে।',
      'ইন্টারনেটের গুরুত্বপূর্ণ সেবা: ই-মেইল, টেলনেট (রিমোট কন্ট্রোল), FTP (ফাইল স্থানান্তর), গোফার (Gopher), IRC চ্যাট, BBS এবং ওয়েব (WWW)।',
      'সংযোগের ৫টি পথ: LAN, মডেম (ডায়াল-আপ), ডাইরেক্ট TCP/IP, গেটওয়ে এবং হাই-স্পিড ডাটা লিংক।',
      'ইন্ট্রানেট হলো ফায়ারওয়াল সুরক্ষিত প্রতিষ্ঠানের নিজস্ব নেটওয়ার্ক; এক্সট্রানেট হলো অনুমোদিত বাইরের পার্টনারদের জন্য সীমিত প্রবেশাধিকার।',
    ],
    contentSections: [
      {
        heading: 'The Problem Before the Internet: One Cut Wire Could Silence Everything',
        headingBn: 'ইন্টারনেট আসার আগের সমস্যা: একটি তার কাটলেই সব যোগাযোগ বন্ধ!',
        bodyEn: `> **Origin Story (1958–1969):** Imagine a giant school intercom where every classroom wire meets at ONE switchboard in the principal's office. If that single room loses power, nobody can talk to anyone! During the 1950s Cold War, U.S. defense planners feared a single strike could destroy central telephone hubs and blind military command.

To solve this existential problem, President Eisenhower launched **ARPA (Advanced Research Projects Agency)** in **1958** inside the U.S. Department of Defense. Researchers invented a radical new idea: **instead of one unbroken phone line, chop messages into tiny digital packets and let them hop across a web of interconnected computers!** If one router broke, packets automatically detoured around the damage!

### Key Milestones in Internet History
1. **1958 (ARPA Launched):** Project created to design resilient, uninterrupted military & scientific data transmission.
2. **1969 (First ARPANET Nodes):** The very first nodes interconnected—officially sparking the birth of the modern Internet! *(Note: By the late 1960s/early 1970s ARPANET expanded across universities; after its mission transitioned, the original ARPANET backbone was eventually retired in 1990.)*
3. **1984 (The Great Split):** The network divided into two interconnected systems: **MILNET** for strict military use, and **ARPANET** for universities and education—which grew into the Internet we use today.
4. **1995 (Public Freedom):** Initially subsidized and restricted by the U.S. government (ordinary citizens and businesses couldn't join!). In **1995**, control passed to independent governing bodies, opening the doors for commercial ISPs and everyone on Earth!`,
        bodyBn: `> **উৎপত্তির গল্প (১৯৫৮–১৯৬৯):** কল্পনা করুন আপনার স্কুলের সব ক্লাসরুমের স্পিকার প্রধান শিক্ষকের ঘরের মাত্র একটি সুইচবোর্ডের সাথে যুক্ত। ওই ঘরটির বিদ্যুৎ চলে গেলে পুরো স্কুলের যোগাযোগ একসাথে বন্ধ! ১৯৫০-এর দশকের শীতল যুদ্ধের সময় মার্কিন প্রতিরক্ষা বিজ্ঞানীরা ভয় পেতেন যে শত্রুর একটি আঘাতেই কেন্দ্রীয় টেলিফোন ব্যবস্থা ধ্বংস হয়ে যেতে পারে।

এই বড় সমস্যা সমাধানের জন্য ১৯৫৮ সালে মার্কিন প্রেসিডেন্ট আইজেনহাওয়ার **ARPA (Advanced Research Projects Agency)** প্রকল্প চালু করেন। বিজ্ঞানীরা একটি যুগান্তকারী ধারণা বের করলেন: **একটি মাত্র সরাসরি লাইনের বদলে তথ্যকে ছোট ছোট প্যাকেটে ভাগ করে অনেকগুলো কম্পিউটারের জালের ভেতর দিয়ে পাঠানো হবে!** একটি পথ নষ্ট হলেও প্যাকেটগুলো অন্য পথ ঘুরে গন্তব্যে পৌঁছে যাবে!

### ইন্টারনেট ইতিহাসের ৪টি মাইলফলক
১. **১৯৫৮ (ARPA-র সূচনা):** যুদ্ধ বা দুর্যোগের মধ্যেও নিরবচ্ছিন্ন সামরিক ও গবেষণামূলক তথ্য বিনিময়ের জন্য প্রকল্পটি শুরু হয়।
২. **১৯৬৯ (প্রথম আরপানেট সংযোগ):** প্রথম দুটি কম্পিউটার নোড পরস্পর যুক্ত হয়—যা আধুনিক ইন্টারনেটের আনুষ্ঠানিক জন্ম!
৩. **১৯৮৪ (MILNET ও ARPANET বিভাজন):** নেটওয়ার্কটি দুটি ভাগে ভাগ হয়—সামরিক কাজের জন্য **MILNET** এবং বিশ্ববিদ্যালয় ও গবেষণার জন্য **ARPANET**, যা পরবর্তীতে আজকের ইন্টারনেটে রূপ নেয়।
৪. **১৯৯৫ (সবার জন্য উন্মুক্ত):** শুরুর দিকে সাধারণ মানুষ বা ব্যবসা প্রতিষ্ঠান এটি ব্যবহারের অনুমতি পেত না। ১৯৯৫ সালে মার্কিন সরকার নিয়ন্ত্রণ স্বাধীন সংস্থার হাতে ছেড়ে দিলে পৃথিবীর সবার জন্য ইন্টারনেট খুলে যায়!`,
      },
      {
        heading: 'What Is the Internet & What Can It Do? (Features + 5 Access Methods)',
        headingBn: 'ইন্টারনেট কী এবং এর প্রধান ক্ষমতা ও সংযোগের ৫টি উপায়',
        bodyEn: `> **Simple Analogy:** Think of the Internet as a **global postal + road network for digital bits**. Just as local neighborhood streets connect to city highways and international airports, local computer networks connect through regional and national **backbone connections** into one worldwide **network of networks**.

Because every computer uses a common software standard, anyone can exchange text, photos, movies, audio, and programs across businesses, universities, governments, and homes—slashing communication costs to nearly zero.

### Major Tools & Features Powered by the Internet
- **Electronic Mail (E-Mail):** The classic killer app—sending letters and attached documents across continents in minutes instead of weeks.
- **Telnet:** Lets a user remotely control another computer's terminal right from their own keyboard.
- **FTP (File Transfer Protocol):** Copies large data and software program files reliably from one computer to another.
- **Gopher:** An early hierarchical text menu system that helped people browse files around the Internet *before* graphical websites existed.
- **IRC (Internet Relay Chat) & Mailing Lists / BBS:** Real-time public chat channels, private messaging, bulletin board services (BBS), news groups, stock quotes, and early online games.
- **World Wide Web (WWW):** The fastest-growing multimedia layer combining text, graphics, and clickable links (explored deeply in the next lesson!).

### 5 Ways Users Connect to the Internet
1. **Through a LAN (Local Area Network):** Computers in an office, school lab, or home Wi-Fi router share one gateway out to the Internet.
2. **Through a Modem (Dial-up Connection):** Converts digital bits into audible phone-line signals (famous 1990s dial-up beeps!).
3. **Direct Connection using TCP/IP:** Dedicated always-on IP link directly onto the Internet backbone.
4. **Through a Gateway Connection:** Routing traffic via an intermediary gateway device bridging two different networks.
5. **High-Speed Data Link:** Modern broadband fiber-optic or dedicated high-bandwidth lines.`,
        bodyBn: `> **সহজ উপমা:** ইন্টারনেটকে সারা পৃথিবীজুড়ে বিস্তৃত **ডিজিটাল তথ্যের একটি বিশাল সড়ক ও মহাসড়ক ব্যবস্থা** ভাবুন। আপনার পাড়ার ছোট রাস্তা যেমন মূল মহাসড়কে মেশে, তেমনি বাড়ি, স্কুল ও অফিসের ছোট নেটওয়ার্কগুলো আঞ্চলিক ও জাতীয় **ব্যাকবোন (Backbone)** তারের মাধ্যমে এক বিশাল "নেটওয়ার্কের নেটওয়ার্কে" যুক্ত হয়।

### ইন্টারনেটের প্রধান সেবাসমূহ
- **ই-মেইল (Electronic Mail):** মুহূর্তের মধ্যে বিশ্বের যেকোনো প্রান্তে চিঠি ও ডকুমেন্ট পাঠানোর সবচেয়ে জনপ্রিয় ও সস্তা মাধ্যম।
- **টেলনেট (Telnet):** নিজের কীবোর্ড ব্যবহার করে দূরের আরেকটি কম্পিউটারের সিস্টেম দূর থেকেই পরিচালনা করার সুবিধা।
- **এফটিপি (FTP - File Transfer Protocol):** এক কম্পিউটার থেকে অন্য কম্পিউটারে বড় ডাটা বা প্রোগ্রাম ফাইল কপি করার প্রোটোকল।
- **গোফার (Gopher):** গ্রাফিক্যাল ওয়েবসাইট আসার আগে ধাপে ধাপে মেনু দেখে তথ্য খোঁজার একটি প্রাচীন পদ্ধতি।
- **IRC চ্যাট, মেইলিং লিস্ট ও BBS:** রিয়েল-টাইম পাবলিক বা প্রাইভেট চ্যাট চ্যানেল, বুলেটিন বোর্ড এবং আলোচনা গ্রুপ।
- **ওয়ার্ল্ড ওয়াইড ওয়েব (WWW):** লেখা, ছবি, ভিডিও এবং ক্লিকেবল লিঙ্কের সমন্বয়ে ইন্টারনেটের সবচেয়ে দ্রুত বর্ধনশীল অংশ।

### ইন্টারনেটে সংযুক্ত হওয়ার ৫টি উপায়
১. **LAN-এর মাধ্যমে:** অফিস, ল্যাব বা বাসার ওয়াইফাই/লোকাল নেটওয়ার্কের মাধ্যমে।
২. **মডেম (ডায়াল-আপ সংযোগ):** টেলিফোন লাইন ও মডেম ব্যবহার করে (৯০-এর দশকের জনপ্রিয় পদ্ধতি)।
৩. **ডাইরেক্ট TCP/IP সংযোগ:** সরাসরি প্রোটোকল ব্যবহার করে সার্বক্ষণিক সংযোগ।
৪. **গেটওয়ে সংযোগের মাধ্যমে:** দুটি ভিন্ন নেটওয়ার্কের মাঝে সেতুবন্ধনকারী গেটওয়ে ডিভাইস দিয়ে।
৫. **হাই-স্পিড ডাটা লিংক:** আধুনিক দ্রুতগতির অপটিক্যাল ফাইবার ও ব্রডব্যান্ড সংযোগ।`,
      },
      {
        heading: 'Intranet vs. Extranet vs. Internet: Who Gets Past the Firewall?',
        headingBn: 'ইন্ট্রানেট বনাম এক্সট্রানেট বনাম ইন্টারনেট: কার প্রবেশাধিকার কোথায়?',
        bodyEn: `Not every web network is meant for the whole world! Organizations protect private secrets using **Firewalls** and divide networks into three clear rings:

> **School Analogy:** The **Public City Park** is the **Internet** (anyone can enter). The **Teachers' Lounge** is an **Intranet** (strictly staff-only). **Parent-Teacher Visiting Day** is an **Extranet** (authorized outsiders get a visitor pass to specific rooms, not the whole building!).

| Network Ring | Who Can Access It? | Protection & Purpose | Real Example |
| :--- | :--- | :--- | :--- |
| **Intranet** | **Internal employees/staff ONLY** | Built with web tech inside the organization; blocked from outsiders by a **Firewall**. | A hospital's private employee payroll & patient-record portal. |
| **Extranet** | Staff **+ Authorized External Partners, Vendors & Customers** | Controlled, authenticated access to needed services without exposing the entire internal network. | A car factory's portal letting tire suppliers check live inventory orders. |
| **Internet** | **Public worldwide users** | Open global infrastructure connecting millions of public servers & billions of users. | Wikipedia, YouTube, or your school's public homepage. |

**Try the Lab Above:** Click **Break Router R1** to see why ARPANET's packet routing survives broken links, then switch between **Intranet, Extranet, and Internet** to test who gets blocked by the Firewall!`,
        bodyBn: `সব ওয়েব নেটওয়ার্ক পৃথিবীর সবার জন্য উন্মুক্ত নয়! প্রতিষ্ঠানগুলো **ফায়ারওয়াল (Firewall)** দিয়ে গোপন তথ্য রক্ষা করে এবং নেটওয়ার্ককে ৩টি স্তরে ভাগ করে:

> **স্কুল ক্যাম্পাসের উপমা:** শহরের উন্মুক্ত **পাবলিক পার্ক** হলো **ইন্টারনেট** (সবাই ঢুকতে পারে)। স্কুলের **শিক্ষক মিলনায়তন** হলো **ইন্ট্রানেট** (শুধুমাত্র নিজস্ব শিক্ষকদের জন্য)। আর **অভিভাবক দিবস** হলো **এক্সট্রানেট** (অনুমোদিত অতিথিরা পাস নিয়ে নির্দিষ্ট কক্ষে ঢুকতে পারেন, কিন্তু পুরো স্কুলের গোপন ফাইলে নয়!)।

| নেটওয়ার্কের ধরণ | কারা প্রবেশ করতে পারে? | সুরক্ষা ও উদ্দেশ্য | বাস্তব উদাহরণ |
| :--- | :--- | :--- | :--- |
| **ইন্ট্রানেট (Intranet)** | **শুধুমাত্র প্রতিষ্ঠানের নিজস্ব কর্মী** | ওয়েব প্রযুক্তিতে তৈরি অভ্যন্তরীণ নেটওয়ার্ক; বাইরের মানুষ **ফায়ারওয়াল** দিয়ে আটকে দেওয়া হয়। | কোনো ব্যাংকের নিজস্ব কর্মীদের বেতন ও অভ্যন্তরীণ নোটিশ পোর্টাল। |
| **এক্সট্রানেট (Extranet)** | কর্মী + **অনুমোদিত পার্টনার, ভেন্ডর ও গ্রাহক** | পুরো নেটওয়ার্ক উন্মুক্ত না করেই বাইরে থাকা নির্দিষ্ট পার্টনারকে নিরাপদ লগইনে প্রয়োজনীয় সেবা দেওয়া। | একটি গাড়ি কারখানার পোর্টাল যেখানে টায়ার সরবরাহকারীরা কেবল অর্ডার স্ট্যাটাস দেখতে পায়। |
| **ইন্টারনেট (Internet)** | **বিশ্বের যেকোনো সাধারণ মানুষ** | কোটি কোটি কম্পিউটার ও সার্ভারের উন্মুক্ত বৈশ্বিক নেটওয়ার্ক। | ইউটিউব, উইকিপিডিয়া বা যেকোনো পাবলিক ওয়েবসাইট। |`,
      },
    ],
    interactiveType: 'module7-internet-web',
  },

  // ========================================================
  // LESSON 34: The World Wide Web (WWW) & Why Internet ≠ Web
  // ========================================================
  {
    id: 'cb-world-wide-web-vs-internet',
    track: 'computer-basics',
    order: 34,
    difficulty: 'Beginner',
    estimatedMinutes: 14,
    title: {
      en: '34. The World Wide Web (WWW) & Why Internet ≠ Web',
      bn: '৩৪. ওয়ার্ল্ড ওয়াইড ওয়েব (WWW) এবং কেন ইন্টারনেট ও ওয়েব এক নয়',
    },
    subtitle: {
      en: 'Tim Berners-Lee at CERN, hyperlinks & URLs, Web 1.0 to Web3/AI, and separating the highway from the cars.',
      bn: 'CERN-এ টিম বার্নার্স-লির আবিষ্কার, হাইপারলিঙ্ক, ওয়েবের বিবর্তন এবং মহাসড়ক বনাম গাড়ির উপমা।',
    },
    keyTakeaways: [
      'The Internet and the World Wide Web (WWW) are NOT the same thing: the Internet is the infrastructure ("highway"), while the WWW is one service ("delivery truck") running on top of it.',
      'Sir Tim Berners-Lee (British scientist & later W3C Director) proposed WWW in 1989 at CERN (building on his 1980 ENQUIRE prototype), built the first browser/server in 1990, and launched the first site (info.cern.ch) in 1991.',
      'WWW connects interlinked hypertext and multimedia pages globally through clickable Hyperlinks—no manual terminal commands needed!',
      '5 Key Pillars of the WWW: HTTP/HTTPS (rules), Hyperlinks (clickable bridges), URL (addresses), Web Browsers (clients), and Web Servers (hosts).',
      'Web Evolution: Origins (1989–1991) → Mosaic & Public Access (1991–1995) → Dot-Com Boom & Google (1995–2000) → Web 2.0 Social/YouTube (2000–2010) → Mobile, Web3 & AI (2010–Present).',
    ],
    keyTakeawaysBn: [
      'ইন্টারনেট এবং ওয়ার্ল্ড ওয়াইড ওয়েব (WWW) এক জিনিস নয়: ইন্টারনেট হলো ভৌত ও সফটওয়্যার অবকাঠামো ("মহাসড়ক"), আর ওয়েব হলো তার ওপর চলা একটি সেবা ("গাড়ি")।',
      'ব্রিটিশ বিজ্ঞানী স্যার টিম বার্নার্স-লি ১৯৮৯ সালে CERN-এ WWW-এর প্রস্তাব দেন, ১৯৯০ সালে প্রথম ব্রাউজার ও সার্ভার তৈরি করেন এবং ১৯৯১ সালে প্রথম ওয়েবসাইট (info.cern.ch) চালু করেন।',
      'হাইপারলিঙ্কের মাধ্যমে কোনো কমান্ড মুখস্থ না করেই এক ডকুমেন্ট থেকে পৃথিবীর অন্য প্রান্তের ফাইলে মুহূর্তে যাওয়া যায়।',
      'ওয়েবের ৫টি প্রধান উপাদান: HTTP/HTTPS, হাইপারলিঙ্ক, URL ঠিকানা, ওয়েব ব্রাউজার এবং ওয়েব সার্ভার।',
      'বিবর্তন: সূচনা (১৯৮৯-৯১) → মোজাইক ও পাবলিক অ্যাক্সেস (১৯৯১-৯৫) → ডট-কম ও গুগল (১৯৯৫-২০০০) → ওয়েব ২.০ (২০০০-১০) → মোবাইল, ওয়েব৩ ও এআই (২০১০-বর্তমান)।',
    ],
    contentSections: [
      {
        heading: 'Origin Story: Why Did Tim Berners-Lee Invent the Web at CERN?',
        headingBn: 'উৎপত্তির গল্প: CERN-এ টিম বার্নার্স-লি কেন ওয়েব উদ্ভাবন করলেন?',
        bodyEn: `> **The Frustrating Problem in 1989:** Imagine thousands of brilliant scientists flying into **CERN** (the giant physics lab in Switzerland) from 100 countries. Each team stored research notes on different, incompatible computers. To fetch a colleague's paper, you had to walk to their desk, learn cryptic terminal commands, and figure out which obscure folder held the file. Knowledge was getting lost every time a scientist left!

A British software engineer named **Tim Berners-Lee** (who had earlier experimented with hypertext ideas like *ENQUIRE* in 1980 and later became Director of the **World Wide Web Consortium (W3C)**) asked a genius question:

*"What if every research document lived in one interconnected space where you could simply **click a highlighted word** and jump straight to another document—whether it's on the computer next door or across an ocean?"*

### From Lab Proposal to 5 Billion+ Connected Humans
- **1989:** Tim proposed a global "hypertext system" at CERN to link scientific information seamlessly.
- **1990:** He wrote the **very first web browser** (named *WorldWideWeb*, later *Nexus*), the first web server (\`info.cern.ch\`), **HTML**, and **HTTP**.
- **1991:** The first website (\`info.cern.ch\`) went live publicly, explaining how the WWW worked!
- **1993–1995 (Public Explosion):** **Mosaic** (1993) let pages display pictures alongside text; **Yahoo!** and **Amazon** launched in **1994**; **Netscape Navigator** and **Internet Explorer** (1995) brought the Web into everyday homes!
- **1995–2000 (Dot-Com Boom):** **Google** revolutionized search in **1998**; by 2000 nearly every major business rushed to build a website.
- **2000–2010 (Web 2.0):** The Web stopped being "read-only" and became interactive—powered by blogs, wikis, **Facebook**, and **YouTube** where *users* create content!
- **2010–Present (Mobile, Web3 & AI):** Smartphones made responsive design essential in the 2010s; the 2020s ushered in decentralized **Web3** and **AI-driven** experiences serving **5+ billion users (~66% of humanity)**!`,
        bodyBn: `> **১৯৮৯ সালের বিশাল সমস্যা:** কল্পনা করুন সুইজারল্যান্ডের **CERN** গবেষণাগারে বিশ্বের ১০০টি দেশের হাজার হাজার বিজ্ঞানী কাজ করছেন। সবার কম্পিউটার আলাদা, ফাইল রাখার নিয়মও আলাদা। অন্য বিজ্ঞানীর গবেষণাপত্র দেখতে হলে জটিল কমান্ড শিখে তার কম্পিউটারের ঠিকানা খুঁজে বের করতে হতো—একজন বিজ্ঞানী চলে গেলে তার কাজের হদিস আর পাওয়া যেত না!

ব্রিটিশ বিজ্ঞানী **স্যার টিম বার্নার্স-লি** (যিনি ১৯৮০ সালে হাইপারটেক্সট নিয়ে প্রাথমিক কাজ শুরু করেন এবং পরে **W3C**-এর পরিচালক হন) ভাবলেন: *"কী হতো যদি যেকোনো লেখার একটি শব্দে **ক্লিক করলেই** মুহূর্তের মধ্যে পাশের ঘরের বা পৃথিবীর অন্য প্রান্তের কম্পিউটারে থাকা ডকুমেন্ট চোখের সামনে খুলে যেত?"*

### ১৯৮৯ থেকে আজকের ৫০০ কোটি মানুষের ওয়েব
- **১৯৮৯:** CERN-এ তিনি "হাইপারটেক্সট সিস্টেম"-এর আনুষ্ঠানিক প্রস্তাব দেন।
- **১৯৯০:** তিনি তৈরি করেন পৃথিবীর **প্রথম ওয়েব ব্রাউজার** (*WorldWideWeb*), প্রথম ওয়েব সার্ভার (\`info.cern.ch\`), এবং HTTP ও HTML।
- **১৯৯১:** প্রথম ওয়েবসাইট (\`info.cern.ch\`) সবার জন্য উন্মুক্ত হয়!
- **১৯৯৩–১৯৯৫ (জনসাধারণের যুগ):** **মোজাইক** (১৯৯৩) ব্রাউজার ওয়েবে ছবি নিয়ে আসে; ১৯৯৪-এ **ইয়াহু** ও **অ্যামাজন** যাত্রা শুরু করে; ১৯৯৫-এ নেটস্কেপ ও ইন্টারনেট এক্সপ্লোরার ঘরে ঘরে ওয়েব পৌঁছে দেয়।
- **১৯৯৫–২০০০ (ডট-কম বিপ্লব):** ১৯৯৮ সালে **গুগল** সার্চ ব্যবস্থায় বিপ্লব ঘটায় এবং ২০০০ সালের মধ্যে বিশ্বজুড়ে ব্যবসার ওয়েবসাইট তৈরির জোয়ার আসে।
- **২০০০–২০১০ (ওয়েব ২.০):** ওয়েব একমুখী পাঠের বদলে ইন্টারেক্টিভ হয়ে ওঠে—ব্লগ, উইকি, **ফেসবুক** ও **ইউটিউব** ব্যবহারকারীদের নিজেরাই কন্টেন্ট তৈরির সুযোগ দেয়!
- **২০১০–বর্তমান:** স্মার্টফোন ও রেসপন্সিভ ডিজাইনের পর ২০২০-এর দশকে এসেছে ব্লকচেইন-ভিত্তিক **Web3** এবং **কৃত্রিম বুদ্ধিমত্তা (AI)**, যা আজ বিশ্বের প্রায় ৬৬% মানুষকে (৫০০ কোটির বেশি) যুক্ত করেছে!`,
      },
      {
        heading: 'Internet vs. World Wide Web: Don’t Mix Up the Highway and the Cars!',
        headingBn: 'ইন্টারনেট বনাম ওয়ার্ল্ড ওয়াইড ওয়েব: মহাসড়ক ও গাড়ির পার্থক্য!',
        bodyEn: `Almost everyone casually says *"Look it up on the Internet"* when they mean *"Look it up on the Web."* In Computer Science, mixing them up is a classic trap!

> **The Highway Analogy:**
> - **The Internet** = The **concrete highways, bridges, and traffic rules (TCP/IP)** connecting cities across the planet.
> - **The World Wide Web (WWW)** = **One fleet of passenger buses (\`HTTP/HTTPS\`)** driving on that highway to carry hypertext webpages, images, and videos!
> - **Other Vehicles on the Same Highway:** **E-mail (\`SMTP\`)**, **File Transfer (\`FTP\`)**, **Voice Calls**, and **Multiplayer Game Traffic** all use the Internet highway *without* being webpages!

### 5 Key Features That Make the WWW Work
1. **HTTP / HTTPS:** The rulebook for requesting and transferring web data safely.
2. **Hyperlinks:** Clickable words, buttons, or images linking one webpage to another anywhere on Earth.
3. **URL (Uniform Resource Locator):** The exact web address (like \`https://www.example.com\`) telling your browser where a resource lives.
4. **Web Browsers:** Software (Chrome, Firefox, Safari, Edge) that fetches and draws webpages for humans.
5. **Web Servers:** Always-on computers storing and delivering web files on request.

**Try the Lab Above:** Click the **Internet ≠ WWW** tab to inspect the Highway vs. Vehicles diagram and step through Tim Berners-Lee's 1989–2020s timeline!`,
        bodyBn: `সাধারণ মানুষ প্রায়ই "ওয়েব" আর "ইন্টারনেট" শব্দ দুটিকে একই অর্থে ব্যবহার করেন। কিন্তু কম্পিউটার বিজ্ঞানে এদের পার্থক্য জানা অত্যন্ত জরুরি:

> **মহাসড়ক বনাম গাড়ির উপমা:**
> - **ইন্টারনেট (Internet)** = সারা পৃথিবীর শহরগুলোকে যুক্ত করা **আসল মহাসড়ক, সেতু ও ফাইবার কেবল নেটওয়ার্ক**।
> - **ওয়ার্ল্ড ওয়াইড ওয়েব (WWW)** = সেই মহাসড়কের ওপর দিয়ে চলা **একটি বিশেষ সার্ভিস বা বাস** যা \`HTTP\` নিয়ম মেনে হাইপারটেক্সট পেজ, ছবি ও ভিডিও বহন করে!
> - **একই মহাসড়কে চলা অন্যান্য যানবাহন:** আপনার **ই-মেইল**, **FTP ফাইল ডাউনলোড**, **অডিও কল** এবং **অনলাইন গেম** ইন্টারনেট মহাসড়ক ব্যবহার করে, কিন্তু এগুলো ওয়েবসাইট নয়!

### ওয়ার্ল্ড ওয়াইড ওয়েবের ৫টি মূল স্তম্ভ
১. **HTTP / HTTPS:** ওয়েব ডাটা আদান-প্রদানের নিয়মকানুন।
২. **হাইপারলিঙ্ক (Hyperlinks):** ক্লিকযোগ্য লিঙ্ক যা এক পেজকে অন্য পেজের সাথে জুড়ে দেয়।
৩. **URL (ইউআরএল):** ইন্টারনেটে কোনো রিসোর্স খুঁজে পাওয়ার পূর্ণাঙ্গ ঠিকানা (যেমন: \`https://www.example.com\`)।
৪. **ওয়েব ব্রাউজার:** মানুষের দেখার উপযোগী করে পেজ প্রদর্শনকারী সফটওয়্যার (Chrome, Firefox, Safari)।
৫. **ওয়েব সার্ভার:** যে কম্পিউটার ওয়েবসাইটের ফাইল সংরক্ষণ ও সরবরাহ করে।`,
      },
    ],
    interactiveType: 'module7-internet-web',
  },

  // ========================================================
  // LESSON 35: Client–Server Architecture: The Digital Restaurant Analogy
  // ========================================================
  {
    id: 'cb-client-server-architecture',
    track: 'computer-basics',
    order: 35,
    difficulty: 'Beginner',
    estimatedMinutes: 13,
    title: {
      en: '35. Client–Server Architecture: The Digital Restaurant Analogy',
      bn: '৩৫. ক্লায়েন্ট–সার্ভার আর্কিটেকচার: ডিজিটাল রেস্তোরাঁর উপমা',
    },
    subtitle: {
      en: 'How browsers and mobile apps ask specialized servers for pages, files, emails, and database records.',
      bn: 'ব্রাউজার বা মোবাইল অ্যাপ কীভাবে সার্ভারের কাছে অনুরোধ পাঠায় এবং সার্ভার কীভাবে ফলাফল তৈরি করে।',
    },
    keyTakeaways: [
      'The Client–Server model is a network architecture where a Client requests resources/services and a Server processes the request and returns a response.',
      'Clients are devices or software used by humans (Web browsers like Chrome/Firefox/Edge, Mobile apps, Email apps).',
      'Servers are specialized computers or software systems that store, process, and deliver data (Web servers, Database servers, Mail servers, File servers).',
      'The core loop: Client ──Request──▶ Server ──Response──▶ Client.',
      'Think of a Restaurant: Browser = Customer, Request = Order, Web Server = Waiter/Kitchen, Database = Storage/Inventory, Response = Prepared Food!',
    ],
    keyTakeawaysBn: [
      'ক্লায়েন্ট–সার্ভার হলো এমন একটি নেটওয়ার্ক আর্কিটেকচার যেখানে ক্লায়েন্ট সেবা বা তথ্য অনুরোধ (Request) করে এবং সার্ভার তা প্রক্রিয়া করে উত্তর (Response) পাঠায়।',
      'ক্লায়েন্ট হলো ব্যবহারকারীর যন্ত্র বা সফটওয়্যার: ওয়েব ব্রাউজার (Chrome, Firefox, Edge), মোবাইল অ্যাপ ও ই-মেইল অ্যাপ।',
      'সার্ভার হলো শক্তিশালী কম্পিউটার বা সিস্টেম যা অনুরোধ গ্রহণ ও প্রসেস করে: ওয়েব সার্ভার, ডাটাবেস সার্ভার, মেইল সার্ভার ও ফাইল সার্ভার।',
      'মূল যোগাযোগ চক্র: ক্লায়েন্ট ──অনুরোধ (Request)──▶ সার্ভার ──উত্তর (Response)──▶ ক্লায়েন্ট।',
      'রেস্তোরাঁর উপমা: ব্রাউজার = গ্রাহক, রিকোয়েস্ট = খাবারের অর্ডার, ওয়েব সার্ভার = ওয়েটার/রান্নাঘর, ডাটাবেস = স্টোরেজ, রেসপন্স = পরিবেশন করা খাবার!',
    ],
    contentSections: [
      {
        heading: 'Why Can’t Your Phone Just Store Every Website Inside Itself?',
        headingBn: 'ক্লায়েন্ট–সার্ভার কেন দরকার? আপনার ফোনেই সব ওয়েবসাইট সেভ থাকে না কেন?',
        bodyEn: `> **First-Principles Problem:** YouTube adds millions of hours of video every month, and online shops update prices and stock every second. Your phone has maybe 128 GB of storage—it could never hold even 0.001% of the Internet! Even if it could, your copy would be outdated 1 second later.

Instead of giving everyone a giant copy of everything, computer engineers split computing into two cooperating roles: **Clients** and **Servers**.

> **The Restaurant Analogy (Slide 53):**
> - **You & Your Browser** = The **Customer** sitting at a dining table.
> - **Request** = Your **Order** (*"Can I please see the homepage of example.com?"*).
> - **Web Server** = The **Waiter & Kitchen** that takes your order and prepares the meal.
> - **Database** = The **Storage Pantry / Fridge** holding ingredients (user profiles, prices, videos).
> - **Response** = The **Prepared Meal** carried back to your table and displayed on your screen!

\`\`\`text
  Client (Browser / Mobile App)
     │
     │  1. Request ("GET https://www.example.com")
     ▼
  Server (Web Server + optional Database Server)
     │
     │  2. Response (HTML, CSS, JavaScript, Images, JSON)
     ▼
  Client displays the finished webpage!
\`\`\``,
        bodyBn: `> **মূল কারণ:** ইউটিউবে প্রতি মিনিটে শত শত ঘণ্টার ভিডিও আপলোড হয়, আর ই-কমার্স সাইটে প্রতি সেকেন্ডে পণ্যের দাম ও স্টক বদলায়। আপনার ১২৮ জিবি ফোনে পৃথিবীর সব ওয়েবসাইট রাখা অসম্ভব—আর রাখলেও এক সেকেন্ড পর তা পুরনো হয়ে যেত!

তাই প্রকৌশলীরা পুরো কাজকে দুটি সহযোগী ভূমিকায় ভাগ করেছেন: **ক্লায়েন্ট (Client)** ও **সার্ভার (Server)**।

> **রেস্তোরাঁর সহজ উপমা:**
> - **আপনি ও আপনার ব্রাউজার** = টেবিলে বসা **গ্রাহক (Customer)**।
> - **রিকোয়েস্ট (Request)** = গ্রাহকের **অর্ডার** (*"আমাকে example.com-এর হোমপেজ দিন"*)।
> - **ওয়েব সার্ভার** = **ওয়েটার ও রান্নাঘর**, যারা অর্ডার নিয়ে খাবার প্রস্তুত করে।
> - **ডাটাবেস** = রান্নাঘরের **স্টোররুম/ফ্রিজ**, যেখানে পণ্যের দাম, ইউজার ও ভিডিওর কাঁচামাল জমা থাকে।
> - **রেসপন্স (Response)** = টেবিলে পরিবেশন করা **তৈরি খাবার**, যা আপনার স্ক্রিনে ওয়েবসাইট হয়ে ভেসে ওঠে!`,
      },
      {
        heading: 'Client vs. Server: Side-by-Side Comparison & Real Examples',
        headingBn: 'ক্লায়েন্ট বনাম সার্ভার: সম্পূর্ণ তুলনা ও উদাহরণ',
        bodyEn: `### Common Types of Clients vs. Servers
- **Client Examples:** Web browsers (**Google Chrome, Mozilla Firefox, Microsoft Edge**), mobile apps (Instagram, WhatsApp), and email applications.
- **Server Examples:** **Web Server** (delivers webpages), **Database Server** (stores/queries user accounts & posts), **Mail Server** (routes emails), and **File Server** (hosts shared files).

### Step-by-Step: Opening \`https://www.example.com\`
1. Your browser acts as the **Client**.
2. The browser sends a **Request** across the Internet to the website's Web Server.
3. The **Server** receives and processes the request.
4. If dynamic data is needed, the Web Server retrieves records from a **Database**.
5. The Server sends a **Response** containing **HTML, CSS, JavaScript, images**, etc.
6. Your browser receives the response and draws the webpage on your screen!

| Feature | Client | Server |
| :--- | :--- | :--- |
| **Core Action** | **Sends requests** | **Receives & processes requests** |
| **Role** | **Requests data** and displays results to the human user | **Stores/processes data** and provides services/resources |
| **Typical Operator** | Usually used directly by a person | Runs 24/7 in data centers serving thousands of clients |
| **Example** | Chrome browser on your laptop or phone | Web Server / Database Server |

**Try the Lab Above:** Click **Show Restaurant Analogy** and hit **Play Complete Flow** to watch both Static (\`example.com\`) and Dynamic (\`youtube.com\`) requests travel from Customer to Waiter/Kitchen and Pantry!`,
        bodyBn: `### ক্লায়েন্ট ও সার্ভারের বাস্তব উদাহরণ
- **ক্লায়েন্ট (Client):** ওয়েব ব্রাউজার (**Chrome, Firefox, Edge**), মোবাইল অ্যাপ এবং ই-মেইল অ্যাপ।
- **সার্ভার (Server):** **ওয়েব সার্ভার**, **ডাটাবেস সার্ভার**, **মেইল সার্ভার** এবং **ফাইল সার্ভার**।

### উদাহরণ: \`https://www.example.com\` খোলার ৬ ধাপ
১. আপনার ব্রাউজার ক্লায়েন্ট হিসেবে কাজ শুরু করে।
২. ব্রাউজার ওয়েবসাইটের সার্ভারে একটি রিকোয়েস্ট পাঠায়।
৩. সার্ভার রিকোয়েস্টটি গ্রহণ ও প্রসেস করে।
৪. প্রয়োজন হলে সার্ভার ডাটাবেস থেকে তথ্য সংগ্রহ করে।
৫. সার্ভার HTML, CSS, JavaScript ও ছবিসহ একটি রেসপন্স পাঠায়।
৬. ব্রাউজার সেই ফাইলগুলো গ্রহণ করে স্ক্রিনে সুন্দর ওয়েবসাইট দেখায়!

| তুলনার বিষয় | ক্লায়েন্ট (Client) | সার্ভার (Server) |
| :--- | :--- | :--- |
| **মূল কাজ** | রিকোয়েস্ট (অনুরোধ) পাঠায় | রিকোয়েস্ট গ্রহণ করে |
| **ব্যবহারকারী** | সাধারণত সরাসরি মানুষ ব্যবহার করে | ব্যবহারকারীকে সেবা ও রিসোর্স সরবরাহ করে |
| **দায়িত্ব** | তথ্য চায় ও স্ক্রিনে ফলাফল দেখায় | তথ্য সংরক্ষণ, প্রসেস ও সরবরাহ করে |
| **উদাহরণ** | গুগল ক্রোম (Chrome) | ওয়েব সার্ভার / ডাটাবেস সার্ভার |`,
      },
    ],
    interactiveType: 'module7-website-journey',
  },

  // ========================================================
  // LESSON 36: Protocols, TCP/IP & IPv4 Addressing
  // ========================================================
  {
    id: 'cb-protocols-tcpip-and-ip-addresses',
    track: 'computer-basics',
    order: 36,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '36. Protocols, TCP/IP & IPv4 Addressing: The Internet’s Rulebook',
      bn: '৩৬. প্রোটোকল, TCP/IP এবং IP অ্যাড্রেস: ইন্টারনেটের নিয়মকানুন ও ঠিকানা',
    },
    subtitle: {
      en: 'Why strangers need shared rules (protocols), how TCP/IP bridges any device, and how 4-part IPv4 numbers work.',
      bn: 'কেন নেটওয়ার্কে প্রোটোকল দরকার, TCP/IP কীভাবে ভিন্ন ভিন্ন ডিভাইসকে যুক্ত করে এবং IPv4-এর ৪ অংশের রহস্য।',
    },
    keyTakeaways: [
      'A Protocol is a strict set of rules and formats determining WHAT is communicated, HOW it is sent, and WHEN it is communicated.',
      'Common network protocols include TCP/IP (standard of the Internet), along with legacy protocols like IPX/SPX and NetBEUI.',
      'TCP/IP (Transmission Control Protocol / Internet Protocol) lets totally different machines—supercomputers, laptops, and smartphones—speak the exact same language.',
      'Every device sending/receiving data on a network needs a unique numerical destination address called an IP Address.',
      'An IPv4 address has 4 numeric parts separated by dots (.), where each part is strictly a number from 0 to 255 (e.g., 192.168.1.1).',
    ],
    keyTakeawaysBn: [
      'প্রোটোকল হলো ডাটা আদান-প্রদানের সুনির্দিষ্ট নিয়ম ও ফরম্যাট—যা নির্ধারণ করে কী পাঠানো হবে, কীভাবে এবং কখন পাঠানো হবে।',
      'প্রচলিত নেটওয়ার্ক প্রোটোকলগুলোর মধ্যে রয়েছে TCP/IP (ইন্টারনেটের মূল প্রোটোকল), IPX/SPX এবং NetBEUI।',
      'TCP/IP-র কারণে একটি বিশাল সুপারকম্পিউটার, সাধারণ ল্যাপটপ কিংবা স্মার্টফোন—ভিন্ন হার্ডওয়্যার হওয়া সত্ত্বেও নির্বিঘ্নে কথা বলতে পারে।',
      'নেটওয়ার্কে সঠিক গন্তব্য চেনার জন্য প্রতিটি ডিভাইসের একটি অনন্য সংখ্যাগত ঠিকানা থাকে, যাকে IP Address বলে।',
      'IPv4 ঠিকানায় ডট (.) দিয়ে আলাদা করা ৪টি সংখ্যা থাকে, যেখানে প্রতিটি সংখ্যা ০ থেকে ২৫৫-এর মধ্যে হতে হবে (যেমন: 192.168.1.1)।',
    ],
    contentSections: [
      {
        heading: 'What Is a Protocol? (Why Rules Prevent Digital Chaos)',
        headingBn: 'প্রোটোকল কী? নিয়ম ছাড়া যোগাযোগ অসম্ভব কেন?',
        bodyEn: `> **Real-Life Analogy:** Imagine two diplomats meeting from opposite sides of the world. Before they can negotiate, they must agree on **three rules**: *which language to speak*, *who talks first*, and *how to confirm a message was understood*. Without shared rules, they just talk over each other in gibberish!

In networking, a **Protocol** is that exact shared rulebook! It defines:
1. **WHAT** is communicated (data format)
2. **HOW** it is communicated (packet structure & error checking)
3. **WHEN** it is communicated (timing & acknowledgments)

Common network protocols in computing history include **TCP/IP** (the backbone of the Internet), as well as older LAN protocols like **IPX/SPX** and **NetBEUI**.

### The Superpower of TCP/IP (Connecting Dissimilar Worlds)
- An Apple iPhone runs iOS on an ARM chip; a cloud server might run Linux on an AMD x86 chip; a supercomputer has thousands of cores. Internally, **TCP/IP software looks different on every machine—but externally on the network, it presents the exact same standardized appearance!**
- **TCP (Transmission Control Protocol)** acts like a reliable postal clerk: it chops large messages into numbered packets (\`#1, #2, #3...\`), checks if any packet got lost mid-trip, requests retransmission if one vanished, and reassembles them in exact order!
- **IP (Internet Protocol)** acts like the envelope address label—making sure every packet routes toward the right destination computer!`,
        bodyBn: `> **বাস্তব উপমা:** মনে করুন দুজন মানুষ একেবারে ভিন্ন দেশ ও ভাষা থেকে এসেছে। কথা বলার আগে তাদের ৩টি নিয়মে একমত হতে হবে: *কোন ভাষায় কথা হবে*, *কে আগে বলবে*, এবং *কথা বুঝেছে কি না তা কীভাবে জানাবে*। নিয়ম না থাকলে শুধুই বিশৃঙ্খলা হবে!

কম্পিউটার নেটওয়ার্কে এই নিয়মকানুনকে বলা হয় **প্রোটোকল (Protocol)**। এটি নির্ধারণ করে ডাটা **কীভাবে**, **কখন** এবং **কোন ফরম্যাটে** পাঠানো ও গ্রহণ করা হবে। প্রচলিত প্রোটোকলগুলোর মধ্যে **TCP/IP** সবচেয়ে গুরুত্বপূর্ণ (এছাড়া পুরনো নেটওয়ার্কে IPX/SPX ও NetBEUI ব্যবহৃত হতো)।

### TCP/IP-র জাদু: ভিন্ন ভিন্ন যন্ত্রকে এক সুতোয় গাঁথা
- আপনার হাতের স্মার্টফোন, বন্ধুর উইন্ডোজ ল্যাপটপ আর গুগলের বিশাল সুপারকম্পিউটারের ভেতরের গঠন সম্পূর্ণ আলাদা। কিন্তু যতক্ষণ সবাই **TCP/IP** মেনে চলে, নেটওয়ার্কের বাইরে থেকে সবাইকে একই নিয়মের অংশ মনে হয়—ফলে অনায়াসে ডাটা বিনিময় ঘটে!
- **TCP (Transmission Control Protocol):** বড় তথ্যকে ক্রমিক নম্বরযুক্ত ছোট প্যাকেটে ভাগ করে, পথে কোনো প্যাকেট হারালে তা আবার পাঠায় এবং গন্তব্যে পৌঁছে ঠিক ক্রমে সাজায়।
- **IP (Internet Protocol):** প্রতিটি প্যাকেটের গায়ে সঠিক গন্তব্যের ঠিকানা বসিয়ে পথ চিনিয়ে নিয়ে যায়।`,
      },
      {
        heading: 'IP Addresses (IPv4): The 4-Part Digital Postal Code',
        headingBn: 'আইপি অ্যাড্রেস (IPv4): ডিজিটাল জগতের ৪-অংশের ঠিকানা',
        bodyEn: `Just as a courier cannot deliver a package without a unique house address, a computer sending data across the Internet must label its destination with a unique **IP Address (Internet Protocol Address)**.

### The Rules of an IPv4 Address
- Consists of **4 numeric parts** separated by **periods (\`.\`)** — for example: \`192.168.1.1\` or \`93.184.216.34\`.
- Each part contains routing information identifying the network and device location.
- **Golden Rule:** Every single one of the 4 parts **must be between \`0\` and \`255\`**!
  - *Why 255?* Remember Module 3 (Lesson 14): each part is stored as **1 Byte = 8 Bits**, and the largest number 8 binary bits (\`11111111\`) can represent is \`2^8 - 1 = 255\`! That's why \`300.168.1.1\` is completely invalid!

**Try the Lab Above:** Switch to the **TCP/IP & IPv4** tab, type a message, toggle **Drop Packet #2** to watch TCP recover a lost packet automatically, and test valid vs. invalid octets in the **IPv4 Address Builder**!`,
        bodyBn: `সঠিক বাড়ির নম্বর ছাড়া কুরিয়ার যেমন পার্সেল পৌঁছাতে পারে না, তেমনি ইন্টারনেটে সঠিক কম্পিউটার চেনার জন্য প্রতিটি ডিভাইসের একটি অনন্য **IP Address** থাকে।

### IPv4 অ্যাড্রেসের নিয়মাবলি
- এতে ডট (\`.\`) দিয়ে আলাদা করা **৪টি সংখ্যাগত অংশ** থাকে—যেমন: \`192.168.1.1\` বা \`93.184.216.34\`।
- এই সংখ্যাগুলো নেটওয়ার্কে কম্পিউটারটির অবস্থান ও রুট নির্ধারণ করে।
- **বাধ্যতামূলক নিয়ম:** ৪টি অংশের প্রতিটি সংখ্যা অবশ্যই **\`0\` থেকে \`255\`-এর মধ্যে** হতে হবে!
  - *কেন ২৫৫?* প্রতিটি অংশ কম্পিউটার মেমোরিতে **১ বাইট বা ৮ বিট** জায়গা নেয়, আর ৮ বিটে সর্বোচ্চ \`11111111\` = **২৫৫** পর্যন্ত লেখা যায়! তাই \`300.168.1.1\` একটি অবৈধ IP ঠিকানা!`,
      },
    ],
    interactiveType: 'module7-tcpip-dns',
  },

  // ========================================================
  // LESSON 37: DNS (Domain Name System): The Internet’s Phonebook
  // ========================================================
  {
    id: 'cb-dns-domain-name-system',
    track: 'computer-basics',
    order: 37,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '37. DNS (Domain Name System): The Internet’s Phonebook',
      bn: '৩৭. ডিএনএস (DNS): ইন্টারনেটের বিশাল ফোনবুক ও নাম থেকে আইপি রূপান্তর',
    },
    subtitle: {
      en: 'Parts of a DNS address, the 8-step lookup journey, hierarchical tree structure, and Generic/Country/Inverse domains.',
      bn: 'ডিএনএস অ্যাড্রেসের অংশ, ৮ ধাপের লুকআপ যাত্রা, ট্রি কাঠামো এবং জেনেরিক/কান্ট্রি/ইনভার্স ডোমেইন।',
    },
    keyTakeaways: [
      'DNS (Domain Name System) translates human-friendly names (www.example.com) into machine-readable IP addresses (93.184.216.34) in milliseconds.',
      'A DNS name has two core parts separated by a dot: the individual organization name (e.g., juniv, bup, yahoo) + domain extension (e.g., .edu, .com).',
      'When your cache misses, DNS resolves in 8 steps via: Local Cache → ISP DNS Resolver → Root DNS Server → TLD Server → Authoritative DNS Server.',
      'DNS uses a 3-tier hierarchy: Root Server → Top-Level Domain (TLD) Server (.com, .in, .mil) → Authoritative Domain Server (holding exact records like cse.dtu.in).',
      '3 Types of Domains: Generic (.com, .org, .net, .edu), Country Code (.in, .us, .uk, .jp, .bd), and Inverse (.arpa for Reverse DNS IP-to-name lookups).',
    ],
    keyTakeawaysBn: [
      'ডিএনএস (DNS) মানুষের সহজে মনে রাখা নাম (যেমন: www.example.com)-কে মুহূর্তের মধ্যে কম্পিউটারের বোঝার উপযোগী সংখ্যাগত IP অ্যাড্রেসে (93.184.216.34) রূপান্তর করে।',
      'একটি ডিএনএস অ্যাড্রেসের দুটি অংশ ডট দিয়ে যুক্ত থাকে: প্রতিষ্ঠানের নাম (যেমন: juniv, bup, yahoo) এবং ডোমেইন ধরণ (.edu, .com)।',
      'ক্যাশে না থাকলে DNS যেভাবে খুঁজে বের করে: লোকাল ক্যাশ → আইএসপি রিজলভার → রুট সার্ভার → TLD সার্ভার → অথোরিটেটিভ সার্ভার।',
      'ডিএনএস-এর স্তরবিন্যাস: Root Server → Top-Level Domain (TLD) Server → Authoritative Server।',
      'ডোমেইনের ৩টি প্রকারভেদ: Generic (.com, .edu, .org), Country Code (.in, .bd, .uk, .jp) এবং Inverse (.arpa—আইপি থেকে নাম খোঁজার রিভার্স ডিএনএস)।',
    ],
    contentSections: [
      {
        heading: 'Why DNS Exists: Nobody Memorizes 50 Phone Numbers Anymore!',
        headingBn: 'ডিএনএস কেন প্রয়োজন? সংখ্যা মনে রাখা মানুষের জন্য অসম্ভব!',
        bodyEn: `> **The Phonebook Analogy:** Do you remember your best friend's 11-digit phone number by heart, or do you just tap **"Alex"** in your Contacts app and let your phone dial the numbers? Computers communicate *only* using numerical IP addresses like \`93.184.216.34\`, while humans easily remember names like \`www.example.com\` or \`juniv.edu\`.

**DNS (Domain Name System)** is the hierarchical, distributed **"Phonebook of the Internet"** that translates names into IP addresses in milliseconds!

### Parts of a DNS Address
A basic DNS address has two parts separated by a period (\`.\`):
1. **Individual / Organization Name:** Represents the institution, company, or person (e.g., \`juniv\` for Jahangirnagar University, \`bup\` for Bangladesh University of Professionals, or \`yahoo\`).
2. **Domain Extension (TLD):** Indicates the category or country of the organization (e.g., \`.edu\` for educational, \`.com\` for commercial).
- Combined examples: \`juniv.edu\`, \`yahoo.com\`, \`www.example.com\`.`,
        bodyBn: `> **ফোনবুকের উপমা:** আপনার ফোনে বন্ধুদের ১১ ডিজিটের মোবাইল নম্বর কি আপনি মুখস্থ রাখেন, নাকি কন্টাক্ট লিস্টে শুধু **"রাফি"** নামে ক্লিক করলেই কল চলে যায়? ইন্টারনেটের সমস্ত যন্ত্র কেবল \`93.184.216.34\`-এর মতো সংখ্যা চেনে, কিন্তু মানুষ মনে রাখে \`youtube.com\` বা \`juniv.edu\`!

**DNS (Domain Name System)** হলো ইন্টারনেটের বিশ্বব্যাপী বিস্তৃত **ফোনবুক**, যা চোখের পলকে নামকে IP ঠিকানায় অনুবাদ করে দেয়।

### একটি ডিএনএস ঠিকানার দুটি অংশ
১. **স্বতন্ত্র বা প্রতিষ্ঠানের নাম:** যেমন জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের জন্য \`juniv\`, বিইউপি-র জন্য \`bup\`, বা \`yahoo\`।
২. **ডোমেইন এক্সটেনশন:** প্রতিষ্ঠানটি কী ধরণের তা বোঝায়—যেমন শিক্ষাপ্রতিষ্ঠানের জন্য \`.edu\`, বাণিজ্যিক সাইটের জন্য \`.com\`। যেমন: \`juniv.edu\`, \`yahoo.com\`।`,
      },
      {
        heading: 'How DNS Works: The 8-Step Hierarchical Lookup Journey',
        headingBn: 'ডিএনএস কীভাবে কাজ করে? ৮ ধাপের পূর্ণাঙ্গ যাত্রা',
        bodyEn: `If all 5 billion internet users queried one single giant DNS server, it would melt instantly! Instead, DNS splits the phonebook into a **tree hierarchy** (\`Root → TLD → Authoritative\`) plus clever **caching**.

### The 8 Steps When You Visit \`www.example.com\`
1. **User Input:** You type \`www.example.com\` into your browser.
2. **Local Cache Check:** Your browser checks its own recent memory first. If found, it connects *instantly* without leaving your computer!
3. **DNS Resolver Query:** Cache miss! Your PC sends a query to your ISP's **DNS Resolver**.
4. **Root DNS Server:** If the resolver doesn't have it cached, it asks a **Root DNS Server**. The Root doesn't know \`example.com\`'s IP, but sees \`.com\` and points to the **.com TLD Server**.
5. **TLD Server (Top-Level Domain):** Manages extensions like \`.com\`, \`.org\`, \`.net\`, \`.edu\`, \`.gov\`, or \`.in\`. It directs the resolver to \`www.example.com\`'s **Authoritative DNS Server**.
6. **Authoritative DNS Server:** Holds the actual official DNS records (like \`dtu DNS server\` storing \`cse.dtu.in\`, \`ece.dtu.in\`). It returns the real IP (\`93.184.216.34\`)!
7. **DNS Resolver Response:** The resolver caches the answer and sends \`93.184.216.34\` back to your browser.
8. **Connect to Web Server:** Your browser connects directly to that IP and loads the website!`,
        bodyBn: `পৃথিবীর ৫০০ কোটি মানুষ যদি একটি মাত্র ডিএনএস কম্পিউটারকে প্রশ্ন করত, তবে সেটি মুহূর্তেই ক্র্যাশ করত! তাই DNS একটি **গাছের ডালপালার মতো স্তরবিন্যাস (Hierarchy)** এবং **ক্যাশিং (Caching)** ব্যবহার করে:

### ডোমেইন থেকে IP খুঁজে পাওয়ার ৮টি ধাপ
১. **ইউজার ইনপুট:** আপনি ব্রাউজারে \`www.example.com\` লিখলেন।
২. **লোকাল ক্যাশ চেক:** ব্রাউজার প্রথমে নিজের মেমোরিতে খোঁজে। সম্প্রতি খুলে থাকলে সাথে সাথেই আইপি পেয়ে যায়!
৩. **আইএসপি ডিএনএস রিজলভার:** লোকাল ক্যাশে না থাকলে আপনার ISP-র **DNS রিজলভার**-কে জিজ্ঞাসা করে।
৪. **রুট (Root) DNS সার্ভার:** রিজলভারের কাছেও না থাকলে সে সর্বোচ্চ স্তরের **Root Server**-এ যায়। রুট সার্ভার সরাসরি আইপি জানে না, তবে \`.com\` দেখে বলে দেয় কোন TLD সার্ভারে যেতে হবে।
৫. **টিএলডি (TLD) সার্ভার:** \`.com\`, \`.org\`, \`.edu\` বা \`.in\`-এর মতো এক্সটেনশন পরিচালনাকারী TLD সার্ভার রিজলভারকে মূল প্রতিষ্ঠানের **অথোরিটেটিভ সার্ভার**-এ পাঠায়।
৬. **অথোরিটেটিভ DNS সার্ভার:** এখানেই ওয়েবসাইটের আসল রেকর্ড থাকে (যেমন \`cse.dtu.in\`-এর জন্য \`dtu DNS server\`)। এটি আসল আইপি পাঠিয়ে দেয়!
৭. **রিজলভারের উত্তর:** রিজলভার আইপিটি ক্যাশ করে আপনার ব্রাউজারে ফেরত পাঠায়।
৮. **ওয়েব সার্ভারে সংযোগ:** ব্রাউজার ওই আইপি ঠিকানা ব্যবহার করে ওয়েবসাইটটি লোড করে!`,
      },
      {
        heading: 'The 3 Types of Domains: Generic, Country Code & Inverse (.arpa)',
        headingBn: 'ডোমেইনের ৩টি প্রধান প্রকারভেদ: জেনেরিক, কান্ট্রি কোড ও ইনভার্স',
        bodyEn: `DNS organizes the entire planet's domain names under Root into three primary branches:

| Domain Category | Purpose | Examples |
| :--- | :--- | :--- |
| **Generic Domains** | Broad global organization & website categories | \`.com\` (commercial), \`.org\` (organization), \`.net\` (network), \`.edu\` (education), \`.gov\` (government) |
| **Country Code Domains** | Specific countries or geographic regions | \`.bd\` (Bangladesh), \`.in\` (India), \`.au\` (Australia), \`.us\` (United States), \`.uk\` (United Kingdom), \`.jp\` (Japan) |
| **Inverse Domains** | **Reverse DNS lookup:** maps an IP address *back* to its domain name for network diagnostics & security verification! | \`.arpa\` branch (verifying whether incoming server traffic is legitimate) |

**Try the Lab Above:** Run the **DNS Lookup (8 Steps)** animation on \`www.example.com\`, \`juniv.edu\`, and \`cse.dtu.in\`, then toggle **Simulate Local Cache Hit** to see why repeat visits load dramatically faster!`,
        bodyBn: `রুট সার্ভারের নিচে ডোমেইনগুলো মূলত ৩টি প্রধান ভাগে বিভক্ত:

| ডোমেইনের ধরণ | মূল উদ্দেশ্য | উদাহরণ |
| :--- | :--- | :--- |
| **জেনেরিক ডোমেইন (Generic)** | প্রতিষ্ঠানের ধরণ অনুযায়ী বিশ্বজনীন শ্রেণীবিভাগ | \`.com\`, \`.org\`, \`.net\`, \`.edu\`, \`.gov\` |
| **কান্ট্রি কোড ডোমেইন (Country Code)** | নির্দিষ্ট দেশ বা অঞ্চলের পরিচয় বহন করে | \`.bd\` (বাংলাদেশ), \`.in\` (ভারত), \`.au\` (অস্ট্রেলিয়া), \`.us\`, \`.uk\`, \`.jp\` |
| **ইনভার্স ডোমেইন (Inverse)** | **রিভার্স ডিএনএস:** IP ঠিকানা থেকে উল্টো দিকে ডোমেইন নাম বের করে নেটওয়ার্ক ডায়াগনস্টিক ও নিরাপত্তা যাচাই করতে! | \`.arpa\` (সার্ভারের আসল পরিচয় ও বৈধতা যাচাই) |`,
      },
    ],
    interactiveType: 'module7-tcpip-dns',
  },

  // ========================================================
  // LESSON 38: Web Browsers & Common Web File Types
  // ========================================================
  {
    id: 'cb-web-browsers-and-file-types',
    track: 'computer-basics',
    order: 38,
    difficulty: 'Beginner',
    estimatedMinutes: 16,
    title: {
      en: '38. Web Browsers & The 16 Common Web File Types',
      bn: '৩৮. ওয়েব ব্রাউজার ও ওয়েব ডিজাইনের ১৬টি পরিচিত ফাইল ফরম্যাট',
    },
    subtitle: {
      en: 'How browsers turn code into visuals, the Browser Wars timeline, and why the web uses HTML, CSS, JS, JSON, PHP, SVG, WebP, AVIF & WOFF2.',
      bn: 'ব্রাউজার কীভাবে কোডকে দৃশ্যমান পেজে রূপ দেয়, ব্রাউজার যুদ্ধের ইতিহাস এবং ১৬টি ওয়েব ফাইলের কাজ।',
    },
    keyTakeaways: [
      'A Web Browser (Chrome, Firefox, Safari, Edge, Opera) acts as the bridge between humans and the WWW—fetching files via HTTP/HTTPS and rendering HTML, CSS, and JavaScript.',
      '6 Key Browser Functions: Fetching Data, Rendering Content, Navigation, Bookmarking, Security (SSL/TLS padlock), and Extensions/Add-ons.',
      'Browser Evolution: WorldWideWeb (1990) → Mosaic (1993 graphical images) → Netscape (1994) vs IE (1995) Browser Wars → Opera (1996 tabs) → Firefox (2004) → Chrome (2008) → Edge (2015) & Brave (2019).',
      'Code & Data Files: HTML (structure), CSS (design), JS (interactivity), JSON & XML (structured data), PHP (server-side scripting).',
      'Image & Media Files: SVG (math vectors that never blur), JPEG (photos), PNG (transparency), GIF (simple loops), WebP & AVIF (modern high compression), MP4/MP3 (video/audio), ICO (favicon), WOFF/WOFF2 (web fonts).',
    ],
    keyTakeawaysBn: [
      'ওয়েব ব্রাউজার (Chrome, Firefox, Safari, Edge, Opera) হলো ব্যবহারকারী ও ওয়েবের মাঝে সেতুবন্ধন—যা HTTP/HTTPS দিয়ে ফাইল এনে HTML, CSS ও JavaScript প্রদর্শন করে।',
      'ব্রাউজারের ৬টি প্রধান কাজ: ডাটা আনা (Fetching), রেন্ডারিং, নেভিগেশন, বুকমার্কিং, নিরাপত্তা (SSL/TLS তালা চিহ্ন) এবং এক্সটেনশন।',
      'ব্রাউজারের ইতিহাস: WorldWideWeb (১৯৯০) → Mosaic (১৯৯৩ ছবি যুক্ত) → নেটস্কেপ বনাম আইই (Browser Wars) → অপেরা ট্যাব → ফায়ারফক্স → গুগল ক্রোম → এজ ও ব্রেভ।',
      'কোড ও ডাটা ফাইল: HTML (কাঠামো), CSS (সাজসজ্জা), JS (গতিশীলতা), JSON ও XML (ডাটা বিনিময়), PHP (সার্ভার-সাইড প্রোগ্রামিং)।',
      'ছবি ও মিডিয়া ফাইল: SVG (ভেক্টর লোগো—কখনো ঝাপসা হয় না), JPEG (ছবি), PNG (স্বচ্ছ ব্যাকগ্রাউন্ড), GIF (অ্যানিমেশন), WebP ও AVIF (আধুনিক কম সাইজ), MP4/MP3, ICO (ট্যাব আইকন), WOFF2 (ফন্ট)।',
    ],
    contentSections: [
      {
        heading: 'What Does a Web Browser Actually Do? (And The Browser Wars Story)',
        headingBn: 'ওয়েব ব্রাউজার কীভাবে কাজ করে এবং ব্রাউজার যুদ্ধের গল্প',
        bodyEn: `> **Why Browsers Were Revolutionary:** When servers send a webpage, they don't send a giant screenshot—they send raw text files full of HTML tags, CSS rules, and JavaScript code! A **Web Browser** is the magic translator sitting on your device that fetches those files over **HTTP/HTTPS** and paints an interactive screen in milliseconds.

### 6 Essential Functions of Every Modern Browser
1. **Fetching Data:** Requests pages using URLs and HTTP/HTTPS protocols.
2. **Rendering Content:** Parses HTML, CSS, JavaScript, images, and videos into visual pages.
3. **Navigation:** Moves between pages via hyperlinks, Back/Forward buttons, and address bars.
4. **Bookmarking:** Saves favorite websites for instant one-click access.
5. **Security:** Verifies SSL/TLS encryption certificates (the HTTPS **padlock icon**!).
6. **Extensions / Add-ons:** Installs extra capabilities like ad blockers and password managers.

### Timeline of Web Browsers (1990–Present)
- **Early Browsers (1990–1993):** Tim Berners-Lee created **WorldWideWeb (Nexus)** in 1990; **Marc Andreessen** and the NCSA team released **Mosaic (1993)**, which added graphical images and made the web wildly user-friendly!
- **Mid-1990s "Browser Wars" (1994–1999):** **Netscape Navigator (1994)** surged first, until Microsoft launched **Internet Explorer (1995)**, sparking fierce competition. Meanwhile, **Opera (1996)** pioneered **tabbed browsing** and lightweight design!
- **2000s Modern Browsers:** As Netscape faded, **Mozilla Firefox (2004)** rose with tabs and security focus, followed by **Google Chrome (2008)** with lightning-fast JavaScript performance and minimal design.
- **2010s–Present:** **Safari (iOS)** and **Chrome (Android)** dominate smartphones; **Microsoft Edge (2015)** replaced Internet Explorer; privacy browsers like **Brave (2019)** block trackers by default; and modern browsers even support Web3 crypto wallets.`,
        bodyBn: `> **ব্রাউজার কেন প্রয়োজন?** সার্ভার যখন আপনার ফোনে কোনো ওয়েবসাইট পাঠায়, তখন সেটি কোনো রেডিমেড ছবি পাঠায় না—বরং HTML, CSS ও JavaScript-এর মতো টেক্সট কোড পাঠায়! **ওয়েব ব্রাউজার** হলো সেই বুদ্ধিমান অনুবাদক যা মুহূর্তের মধ্যে ওই কোড পড়ে স্ক্রিনে রঙিন ও জীবন্ত ওয়েবসাইট ফুটিয়ে তোলে।

### ব্রাউজারের ৬টি প্রধান কাজ
১. **ডাটা আনা (Fetching):** URL এবং HTTP/HTTPS ব্যবহার করে সার্ভার থেকে ফাইল চাওয়া।
২. **কন্টেন্ট রেন্ডারিং (Rendering):** HTML, CSS, JavaScript ও ছবি মিলিয়ে দৃশ্যমান পেজ তৈরি করা।
৩. **নেভিগেশন:** হাইপারলিঙ্ক ও URL-এর মাধ্যমে এক পেজ থেকে অন্য পেজে যাওয়া।
৪. **বুকমার্কিং:** প্রিয় সাইটগুলো সংরক্ষণ করে রাখা।
৫. **নিরাপত্তা (Security):** SSL/TLS এনক্রিপশন যাচাই করে নিরাপদ ব্রাউজিং নিশ্চিত করা (HTTPS তালা চিহ্ন)।
৬. **এক্সটেনশন / অ্যাড-অন:** অ্যাড-ব্লকার বা পাসওয়ার্ড ম্যানেজারের মতো বাড়তি সুবিধা যোগ করা।

### ওয়েব ব্রাউজারের ইতিহাস (১৯৯০–বর্তমান)
- **প্রথম যুগ (১৯৯০–৯৩):** ১৯৯০ সালে টিম বার্নার্স-লির *WorldWideWeb (Nexus)* এবং ১৯৯৩ সালে মার্ক অ্যান্ড্রিসেনের **Mosaic** (যা প্রথম ওয়েবে ছবি যুক্ত করে!)।
- **ব্রাউজার যুদ্ধ (১৯৯৪–৯৯):** ১৯৯৪ সালে **Netscape Navigator** এবং ১৯৯৫ সালে মাইক্রোসফটের **Internet Explorer**-এর তীব্র প্রতিযোগিতা চলে। ১৯৯৬ সালে **Opera** প্রথম একাধিক ট্যাব (Tabbed Browsing) ধারণা নিয়ে আসে।
- **আধুনিক যুগ (২০০০–বর্তমান):** ২০০৪ সালে **Mozilla Firefox** ও ২০০৮ সালে **Google Chrome** দ্রুতগতির জাভাস্ক্রিপ্ট নিয়ে আসে। বর্তমানে মোবাইলে **Safari** ও **Chrome**, ডেস্কটপে **Microsoft Edge** (২০১৫), প্রাইভেসি-কেন্দ্রিক **Brave** (২০১৯) এবং Web3 ফিচার সমৃদ্ধ ব্রাউজার রাজত্ব করছে।`,
      },
      {
        heading: 'The 16 Common Web File Types: Why Doesn’t Everything Use One Format?',
        headingBn: 'ওয়েব ডিজাইনের ১৬টি ফাইল ফরম্যাট: আলাদা আলাদা ফরম্যাট কেন লাগে?',
        bodyEn: `> **Analogy:** You wouldn't store soup in a paper envelope or build a house brick out of glass! Each web file format is engineered for a specific job—structure, styling, data, razor-sharp logos, tiny compressed photos, or crisp fonts.

| File Type | Extension | Main Purpose on the Web |
| :--- | :--- | :--- |
| **HTML** | \`.html, .htm\` | Creates the skeleton structure and content of web pages |
| **CSS** | \`.css\` | Controls styling, layout, colors, fonts, and appearance |
| **JavaScript** | \`.js\` | Adds interactivity and dynamic functionality in the browser |
| **JSON** | \`.json\` | Lightweight format to store and exchange structured data |
| **XML** | \`.xml\` | Tag-based format to store and transfer structured data |
| **PHP** | \`.php\` | Server-side scripting for dynamic web applications |
| **SVG** | \`.svg\` | Scalable vector graphics, icons, and logos (never blurs on zoom!) |
| **JPEG/JPG** | \`.jpg, .jpeg\` | Compressed photographs and complex real-world images |
| **PNG** | \`.png\` | High-quality images supporting transparent backgrounds |
| **GIF** | \`.gif\` | Simple looping animations and small graphics |
| **WebP** | \`.webp\` | Modern compressed web images with great quality |
| **AVIF** | \`.avif\` | Next-gen, ultra-highly compressed modern web images |
| **MP4** | \`.mp4\` | Standard web video playback |
| **MP3** | \`.mp3\` | Standard compressed web audio |
| **ICO** | \`.ico\` | Website favicon (tiny icon in the browser tab) |
| **WOFF/WOFF2** | \`.woff, .woff2\` | Compressed custom web typography fonts |

**Try the Lab Above:** Toggle **CSS** and **JS** off in the Live Browser Inspector to watch a modern card collapse into raw HTML, then drag the **Zoom slider from 1x to 8x** to compare mathematical \`.svg\` curves against \`.png\` pixels!`,
        bodyBn: `> **উপমা:** চিঠির খামে যেমন পানি রাখা যায় না, তেমনি এক ফরম্যাটেই ওয়েবসাইটের সব কাজ হয় না! ছবি, লেখা, অ্যানিমেশন, ফন্ট আর ডাটার জন্য আলাদা আলাদা ফরম্যাট তৈরি করা হয়েছে যাতে ওয়েবসাইট দ্রুত লোড হয় ও দেখতে নিখুঁত থাকে।

| ফাইল টাইপ | এক্সটেনশন | ওয়েবে মূল ব্যবহার |
| :--- | :--- | :--- |
| **HTML** | \`.html, .htm\` | ওয়েবপেজের মূল কাঠামো ও কন্টেন্ট তৈরি করে |
| **CSS** | \`.css\` | রঙ, ফন্ট, লেআউট ও দৃষ্টিনন্দন ডিজাইন নিয়ন্ত্রণ করে |
| **JavaScript** | \`.js\` | ব্রাউজারে ইন্টারঅ্যাক্টিভিটি ও ডায়নামিক কাজ যুক্ত করে |
| **JSON** | \`.json\` | কাঠামোবদ্ধ ডাটা সংরক্ষণ ও দ্রুত বিনিময় করে |
| **XML** | \`.xml\` | ট্যাগ-ভিত্তিক ডাটা সংরক্ষণ ও আদান-প্রদান করে |
| **PHP** | \`.php\` | সার্ভার-সাইড স্ক্রিপ্টিং ও ডায়নামিক ওয়েব অ্যাপ তৈরি করে |
| **SVG** | \`.svg\` | স্কেলেবল ভেক্টর গ্রাফিক্স (লোগো ও আইকন জুম করলেও ফাটে না) |
| **JPEG/JPG** | \`.jpg, .jpeg\` | ফটোগ্রাফ ও জটিল রঙিন ছবির জন্য |
| **PNG** | \`.png\` | স্বচ্ছ (Transparent) ব্যাকগ্রাউন্ড ও উচ্চমানের গ্রাফিক্সের জন্য |
| **GIF** | \`.gif\` | ছোট ও সাধারণ লুপিং অ্যানিমেশনের জন্য |
| **WebP** | \`.webp\` | ভালো মান বজায় রেখে কম সাইজের আধুনিক ওয়েব ইমেজ |
| **AVIF** | \`.avif\` | অত্যাধুনিক ও সর্বোচ্চ কমপ্রেডসড ওয়েব ইমেজ ফরম্যাট |
| **MP4** | \`.mp4\` | ওয়েব ভিডিও ফরম্যাট |
| **MP3** | \`.mp3\` | ওয়েব অডিও ফরম্যাট |
| **ICO** | \`.ico\` | ব্রাউজার ট্যাবের ছোট্ট আইকন (Favicon) |
| **WOFF/WOFF2** | \`.woff, .woff2\` | ওয়েবসাইটের কাস্টম ফন্ট |`,
      },
    ],
    interactiveType: 'module7-files-workflow',
  },

  // ========================================================
  // LESSON 39: How a Website Works End-to-End, HTTP vs. HTTPS & Dev Workflow
  // ========================================================
  {
    id: 'cb-how-websites-work-http-workflow',
    track: 'computer-basics',
    order: 39,
    difficulty: 'Intermediate',
    estimatedMinutes: 18,
    title: {
      en: '39. How a Website Works, HTTP vs. HTTPS & The 8-Stage Dev Workflow',
      bn: '৩৯. ওয়েবসাইটের পূর্ণাঙ্গ কার্যপ্রণালী, HTTP বনাম HTTPS ও ওয়েব ডেভেলপমেন্ট ধাপ',
    },
    subtitle: {
      en: 'YouTube end-to-end flow, Static vs Dynamic servers, HTTP vs S-HTTP/HTTPS security, and the 8-stage build cycle.',
      bn: 'ইউটিউবের উদাহরণে ওয়েবসাইট চলা, স্ট্যাটিক বনাম ডায়নামিক, HTTPS নিরাপত্তা এবং ওয়েবসাইট তৈরির ৮টি ধাপ।',
    },
    keyTakeaways: [
      'A Website consists of 4 core components: Client (Browser), Web Server, Database (for dynamic data), and Network/Internet.',
      'End-to-End Flow: User → Browser → DNS → Web Server → Database (if dynamic) → Response (HTML/CSS/JS/JSON) → Browser Renders!',
      'Static pages return pre-saved HTML/CSS/JS files; Dynamic pages run server logic & pull live records from a Database (like YouTube search or e-commerce stock).',
      'HTTP is a stateless request-response protocol connecting a User Agent (browser/spider) to an Origin Server across intermediaries (proxies, gateways, tunnels).',
      'Plain HTTP sends unencrypted text; HTTPS:// (building on early S-HTTP security ideas via SSL/TLS encryption) protects traffic from eavesdroppers.',
      '8-Stage Web Development Workflow: Planning → Designing → Front-End → Back-End → Database → Testing → Deployment → Maintenance (repeating loop!).',
    ],
    keyTakeawaysBn: [
      'একটি ওয়েবসাইটের ৪টি মূল অংশ: ক্লায়েন্ট (ব্রাউজার), ওয়েব সার্ভার, ডাটাবেস (ডায়নামিক তথ্যের জন্য) এবং নেটওয়ার্ক/ইন্টারনেট।',
      'সম্পূর্ণ প্রবাহ: ইউজার → ব্রাউজার → DNS → ওয়েব সার্ভার → ডাটাবেস → রেসপন্স → ব্রাউজারে প্রদর্শন!',
      'স্ট্যাটিক পেজ সরাসরি সেভ করা ফাইল ফেরত দেয়; ডায়নামিক পেজ সার্ভারে কোড চালিয়ে ডাটাবেস থেকে লাইভ তথ্য (যেমন ইউটিউব সার্চ বা পণ্যের স্টক) এনে দেয়।',
      'HTTP-তে ক্লায়েন্টকে বলা হয় User Agent, মূল সার্ভারকে Origin Server, এবং মাঝের ধাপগুলোকে Proxy, Gateway বা Tunnel।',
      'সাধারণ HTTP এনক্রিপ্ট করা থাকে না; HTTPS:// SSL/TLS এনক্রিপশন যোগ করে হ্যাকারদের হাত থেকে তথ্য রক্ষা করে।',
      'ওয়েব ডেভেলপমেন্টের ৮টি ধাপ: প্ল্যানিং → ডিজাইনিং → ফ্রন্ট-এন্ড → ব্যাক-এন্ড → ডাটাবেস → টেস্টিং → ডেপ্লয়মেন্ট → মেইনটেন্যান্স (চক্রাকার প্রক্রিয়া)।',
    ],
    contentSections: [
      {
        heading: 'Putting It All Together: What Happens When You Search on YouTube?',
        headingBn: 'সবকিছুর সমন্বয়: ইউটিউবে একটি ভিডিও সার্চ করলে কী ঘটে?',
        bodyEn: `Every website combines **4 core components**: **Client**, **Web Server**, **Database**, and **Network/Internet**. Here is the exact journey when you open \`youtube.com\` and search for a coding tutorial:

\`\`\`text
User ─▶ Browser ─▶ DNS ─▶ Web Server ─▶ Database ─▶ Response ─▶ Browser Renders!
\`\`\`

1. **Step 1 — User Enters URL:** You type \`https://youtube.com\` in your browser.
2. **Step 2 — DNS Finds Server IP:** DNS looks up \`youtube.com\` and returns its numerical IP address.
3. **Step 3 — Browser Sends Request:** Your browser sends an HTTP/HTTPS request across the Internet to YouTube's server asking for your search results.
4. **Step 4 — Server Processes Request:**
   - For a **Static Page**, the server simply grabs pre-written HTML, CSS, JS, and images.
   - For a **Dynamic Page** (like YouTube search or an online shopping cart!), the server application runs backend code and moves to Step 5!
5. **Step 5 — Database Interaction:** The application queries the **Database** to retrieve live video titles, thumbnails, product prices, or stock levels.
6. **Step 6 — Server Sends Response:** Server packages **HTML, CSS, JavaScript, JSON, and media** into a response back to your browser.
7. **Step 7 — Browser Displays Website:** Browser combines HTML (structure) + CSS (appearance) + JS (interactivity) and streams your video!`,
        bodyBn: `যেকোনো ওয়েবসাইটের ৪টি মূল অংশ থাকে: **ক্লায়েন্ট**, **ওয়েব সার্ভার**, **ডাটাবেস** এবং **নেটওয়ার্ক/ইন্টারনেট**। ইউটিউবে একটি ভিডিও সার্চ করলে ভেতরে যে ৭টি ধাপ ঘটে:

\`\`\`text
ইউজার ─▶ ব্রাউজার ─▶ ডিএনএস ─▶ ওয়েব সার্ভার ─▶ ডাটাবেস ─▶ রেসপন্স ─▶ ব্রাউজারে প্রদর্শন!
\`\`\`

১. **URL লেখা:** আপনি ব্রাউজারে \`youtube.com\` লিখে এন্টার চাপলেন।
২. **DNS-এর মাধ্যমে IP খোঁজা:** ডিএনএস ইউটিউব সার্ভারের আসল IP ঠিকানা খুঁজে দেয়।
৩. **সার্ভারে রিকোয়েস্ট পাঠানো:** ব্রাউজার ইন্টারনেট দিয়ে ওয়েব সার্ভারে HTTP/HTTPS অনুরোধ পাঠায়।
৪. **সার্ভারের প্রসেসিং:** **স্ট্যাটিক পেজ** হলে সার্ভার সরাসরি সেভ করা HTML/CSS ফাইল দেয়। কিন্তু **ডায়নামিক পেজ** (যেমন ইউটিউব সার্চ বা শপিং ওয়েবসাইট) হলে সার্ভার প্রোগ্রাম চালায়!
৫. **ডাটাবেস থেকে তথ্য আনা:** সার্ভার ডাটাবেস থেকে ভিডিওর তথ্য, পণ্যের দাম ও স্টক খুঁজে আনে।
৬. **রেসপন্স প্রেরণ:** সার্ভার HTML, CSS, JS এবং JSON ডাটা ব্রাউজারের দিকে ফেরত পাঠায়।
৭. **ব্রাউজারে প্রদর্শন:** ব্রাউজার সব ফাইল সমন্বয় করে স্ক্রিনে ঝকঝকে পেজ ও ভিডিও দেখায়!`,
      },
      {
        heading: 'HTTP vs. S-HTTP / HTTPS: Why Encryption Stops Wi-Fi Snoops',
        headingBn: 'HTTP বনাম S-HTTP / HTTPS: এনক্রিপশন কেন এত জরুরি?',
        bodyEn: `### Inside HTTP (Hypertext Transfer Protocol)
- **HTTP** is the request-response file transfer rulebook of the Web.
- **Official Terminology:** The client making the request (browser or search-engine spider) is called the **User Agent**; the responding server holding the website files is the **Origin Server**; and helpers in between are **Intermediaries** (proxies, gateways, and tunnels). Browsers can also interact with companion protocols like **FTP** (files) and **SMTP** (email).

### Why Plain \`http://\` Was Dangerous → Enter S-HTTP & \`https://\`
- **The Problem:** Plain \`http://\` sends requests and passwords like an unsealed **postcard**—anyone sniffing public café Wi-Fi can read every word!
- **S-HTTP & HTTPS Solution:** **S-HTTP (Secure Hypertext Transfer Protocol)** introduced the early concept of securing HTTP messages (originally designed around symmetric/private-key encryption without needing public-key certificates). Modern **HTTPS (\`https://\`)** wraps standard HTTP inside an **SSL/TLS encryption layer**, using public-key certificates to authenticate servers and encrypt all traffic so eavesdroppers only see unreadable ciphertext!`,
        bodyBn: `### HTTP-র মূল পরিভাষা
- **HTTP (Hypertext Transfer Protocol):** ওয়েবসাইটের ফাইল আদান-প্রদানের "রিকোয়েস্ট-রেসপন্স" নিয়ম।
- অনুরোধ পাঠানো ব্রাউজার বা বটকে বলে **User Agent**, মূল ওয়েবসাইট প্রদানকারী সার্ভারকে বলে **Origin Server**, এবং মাঝের নেটওয়ার্ক মাধ্যমগুলোকে বলে **Intermediaries** (Proxy, Gateway, Tunnel)। পাশাপাশি ইন্টারনেটে **FTP** ও **SMTP** প্রোটোকলও ব্যবহৃত হয়।

### সাধারণ \`http://\` ঝুঁকিপূর্ণ কেন? — S-HTTP এবং \`https://\`-এর সমাধান
- **সমস্যা:** সাধারণ \`http://\` হলো খোলা পোস্টকার্ডের মতো—পাবলিক ওয়াইফাইতে থাকা হ্যাকার সহজেই আপনার পাসওয়ার্ড ও মেসেজ পড়ে ফেলতে পারে!
- **সমাধান:** **S-HTTP** (Secure HTTP) নিরাপদ যোগাযোগের প্রাথমিক ধারণা নিয়ে আসে (যা মূলত সিমেট্রিক বা প্রাইভেট কী-র ওপর ভিত্তি করে তৈরি হয়েছিল)। আর আধুনিক **HTTPS (\`https://\`)** সাধারণ HTTP-র ওপর **SSL/TLS এনক্রিপশন স্তর** ও ডিজিটাল সার্টিফিকেট যুক্ত করে—যার ফলে হ্যাকার শুধু দুর্বোধ্য সাংকেতিক কোড ছাড়া কিছুই দেখতে পায় না!`,
      },
      {
        heading: 'The 8-Stage Basic Web Development Workflow (Building & Maintaining a Site)',
        headingBn: 'বেসিক ওয়েব ডেভেলপমেন্ট ওয়ার্কফ্লো: একটি ওয়েবসাইট তৈরির ৮টি ধাপ',
        bodyEn: `Professional websites are never built randomly—teams follow a repeatable **8-step cycle** (looping back to Maintenance forever!):

1. **Planning:** Define the website's purpose, identify target users, and decide required features.
2. **Designing:** Create UI layout, color palette, typography, page structure, and wireframes/mockups.
3. **Front-End Development:** Build the visual interactive side users touch using **HTML** (structure), **CSS** (design), and **JavaScript** (interactivity).
4. **Back-End Development:** Build server-side logic, user authentication, data processing, APIs, and DB connections (**PHP, Python, Java, Node.js**).
5. **Database Development:** Design schemas to store & query dynamic records (**MySQL, PostgreSQL, MongoDB**).
6. **Testing:** Check thoroughly for functional bugs, broken links, security holes, browser compatibility, mobile responsiveness, and speed!
7. **Deployment:** Upload to a hosting server, configure the domain name + **SSL/HTTPS**, and launch to the world.
8. **Maintenance ↺:** Continuously fix bugs, update software, improve security, monitor performance, and ship new features!

**Try Both Labs Above:** Toggle **HTTP vs HTTPS** in the Website Journey Lab to watch Eve try to spy on your traffic, then tour all 8 stages in the **8-Stage Dev Loop** tab!`,
        bodyBn: `পেশাদার ওয়েবসাইট কখনোই এলোমেলোভাবে তৈরি হয় না—ডেভেলপাররা **৮টি সুশৃঙ্খল ধাপের একটি চক্র** অনুসরণ করেন:

১. **প্ল্যানিং (Planning):** উদ্দেশ্য নির্ধারণ, টার্গেট ইউজার ও প্রয়োজনীয় ফিচার তালিকাভুক্ত করা।
২. **ডিজাইনিং (Designing):** ওয়্যারফ্রেম, মকআপ, রঙ, ফন্ট ও ইউজার ইন্টারফেস (UI) লেআউট তৈরি।
৩. **ফ্রন্ট-এন্ড ডেভেলপমেন্ট:** **HTML** (কাঠামো), **CSS** (নকশা) ও **JavaScript** (ইন্টারঅ্যাক্টিভিটি) দিয়ে ব্যবহারকারীর দেখার অংশ তৈরি।
৪. **ব্যাক-এন্ড ডেভেলপমেন্ট:** **PHP, Python, Java, Node.js** দিয়ে সার্ভার লজিক, লগইন, API এবং ডাটাবেস সংযোগ তৈরি।
৫. **ডাটাবেস ডেভেলপমেন্ট:** **MySQL, PostgreSQL বা MongoDB** দিয়ে স্থায়ীভাবে তথ্য সংরক্ষণের কাঠামো গঠন।
৬. **টেস্টিং (Testing):** বাগ, ভাঙা লিঙ্ক, নিরাপত্তা ত্রুটি, মোবাইল রেসপন্সিভনেস ও গতি পরীক্ষা করা।
৭. **ডেপ্লয়মেন্ট (Deployment):** হোস্টিং সার্ভারে আপলোড, ডোমেইন ও **SSL/HTTPS** সেটআপ করে সবার জন্য উন্মুক্ত করা।
৮. **মেইনটেন্যান্স ↺ (Maintenance):** নিয়মিত বাগ ফিক্স, সফটওয়্যার আপডেট, নিরাপত্তা জোরদার ও নতুন ফিচার যোগ করা!`,
      },
    ],
    interactiveTypes: ['module7-website-journey', 'module7-files-workflow'],
  },

  // ========================================================
  // LESSON 40: Module 7 Checkpoint: Internet & WWW Mastery Drills
  // ========================================================
  {
    id: 'cb-module7-internet-web-checkpoint',
    track: 'computer-basics',
    order: 40,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '40. Module 7 Checkpoint: Internet, Web & DNS Mastery Assessment',
      bn: '৪০. মডিউল ৭ রিভিশন: ইন্টারনেট, ওয়েব, ডিএনএস ও ওয়েবসাইট মূল্যায়ন',
    },
    subtitle: {
      en: 'Test everything from Web-101 Lecture 02 with interactive MCQs, Client/Server/Asset sorting drills, and exam Q&A.',
      bn: 'ওয়েব-১০১ লেকচার ০২-এর সমস্ত বিষয়ের ওপর MCQ কুইজ, ক্লায়েন্ট/সার্ভার/ফাইল সর্টিং ও প্রশ্নোত্তর অনুশীলন।',
    },
    keyTakeaways: [
      'Internet vs WWW: Internet = network of networks (highway); WWW = interlinked hypertext documents via HTTP/URLs (one service on it).',
      'ARPANET (1958–1969) → MILNET/ARPANET split (1984) → Public access (1995); Tim Berners-Lee invented WWW at CERN (1989–1991).',
      'Client–Server loop: Client (Browser) sends Request → Web Server + Database process → Server sends Response → Browser renders.',
      'Protocols (TCP/IP) connect dissimilar systems; IPv4 uses 4 numbers from 0–255; DNS resolves names via Cache → Resolver → Root → TLD → Authoritative.',
      'HTTPS adds SSL/TLS encryption to HTTP; websites follow an 8-stage iterative workflow from Planning to Maintenance.',
    ],
    keyTakeawaysBn: [
      'ইন্টারনেট হলো অবকাঠামো (মহাসড়ক), আর WWW হলো তার ওপর চলা একটি হাইপারটেক্সট সেবা।',
      'ARPANET (১৯৫৮–১৯৬৯) → ১৯৮৪ বিভাজন → ১৯৯৫ উন্মুক্ত; ১৯৮৯-৯১ সালে CERN-এ টিম বার্নার্স-লি WWW উদ্ভাবন করেন।',
      'ক্লায়েন্ট–সার্ভার চক্র: ক্লায়েন্ট (ব্রাউজার) অনুরোধ পাঠায় → ওয়েব সার্ভার ও ডাটাবেস প্রসেস করে → উত্তর পাঠায় → ব্রাউজার দেখায়।',
      'TCP/IP ভিন্ন যন্ত্রকে যুক্ত করে; IPv4-এ ০–২৫৫ পর্যন্ত ৪টি সংখ্যা থাকে; DNS ধাপে ধাপে নাম থেকে আইপি বের করে।',
      'HTTPS সাধারণ HTTP-তে এনক্রিপশন যোগ করে এবং ওয়েবসাইট তৈরিতে ৮টি ধাপের চক্র অনুসরণ করা হয়।',
    ],
    contentSections: [
      {
        heading: 'Module 7 Complete Recap Before You Start the Assessment',
        headingBn: 'মূল্যায়নের আগে মডিউল ৭-এর সম্পূর্ণ সারসংক্ষেপ',
        bodyEn: `Across Lessons 33 to 39, you uncovered the full story of how the global Internet and World Wide Web work together:
- **Network Foundations:** From Cold War **ARPANET** resilience to **Intranets** (staff-only) and **Extranets** (authorized partners).
- **The Web & Browsers:** How Tim Berners-Lee connected documents with hyperlinks at **CERN**, how **Mosaic, Netscape, IE, Opera, Firefox & Chrome** evolved, and why **16 specialized file formats** (\`.html\`, \`.css\`, \`.js\`, \`.json\`, \`.php\`, \`.svg\`, \`.webp\`, \`.avif\`, \`.woff2\`, etc.) exist.
- **Addressing & Resolution:** How **TCP/IP** packets survive loss, why **IPv4** uses 4 octets (\`0–255\`), and how **DNS** resolves human names through **Local Cache → Resolver → Root → TLD → Authoritative Server** (including Generic, Country Code, and Inverse \`.arpa\` domains).
- **Live Websites & Security:** How **Client → DNS → Web Server → Database → Response → Browser** powers YouTube, why **HTTPS** protects your traffic with SSL/TLS encryption, and how engineers build sites using the **8-stage Web Development Workflow**.

Complete the interactive quiz and sorting drills above to earn your Module 7 completion XP!`,
        bodyBn: `৩৩ থেকে ৩৯ নম্বর লেসনে আপনি ইন্টারনেট ও ওয়ার্ল্ড ওয়াইড ওয়েবের সম্পূর্ণ বিজ্ঞান শিখেছেন:
- **নেটওয়ার্কের ভিত্তি:** আরপানেটের জন্ম, ইন্টারনেটের ব্যাকবোন এবং **ইন্ট্রানেট বনাম এক্সট্রানেট**।
- **ওয়েব ও ব্রাউজার:** টিম বার্নার্স-লির WWW আবিষ্কার, ব্রাউজার যুদ্ধের ইতিহাস এবং ১৬টি ওয়েব ফাইল ফরম্যাটের বিশেষ ভূমিকা।
- **ঠিকানা ও DNS:** **TCP/IP** প্যাকেট, **IPv4**-এর ০–২৫৫ নিয়ম এবং **ডিএনএস**-এর ৮ ধাপের অনুবাদ প্রক্রিয়া ও ডোমেইনের ৩টি প্রকারভেদ।
- **ওয়েবসাইটের কার্যপ্রণালী ও নিরাপত্তা:** ইউটিউবের মতো ডায়নামিক সাইটের প্রবাহ, **HTTPS এনক্রিপশন** এবং ওয়েবসাইট তৈরির **৮-ধাপের ওয়ার্কফ্লো**।

উপরের কুইজ ও সর্টিং অনুশীলন সম্পন্ন করে আপনার মডিউল ৭-এর XP অর্জন করুন!`,
      },
    ],
    interactiveType: 'module7-quiz',
  },
];
