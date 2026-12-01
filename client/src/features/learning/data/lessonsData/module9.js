// Module 9: Network Security Basics (Web-101 Lecture File 09)
// Lessons 47 to 50: Network Basics & Security Model, CIA vs DAD Triads & 3 Security Aspects, Passive vs Active Attacks (All 7 Threats), and Module 9 Checkpoint.

export const MODULE_9_LESSONS = [
  // ========================================================
  // LESSON 47: Computer Networks, InfoSec & The Network Security Model
  // ========================================================
  {
    id: 'cb-network-security-model-and-criteria',
    track: 'computer-basics',
    order: 47,
    difficulty: 'Beginner',
    estimatedMinutes: 14,
    title: {
      en: '47. Computer Networks, InfoSec & The Network Security Model',
      bn: '৪৭. কম্পিউটার নেটওয়ার্ক, তথ্য নিরাপত্তা ও নেটওয়ার্ক সিকিউরিটি মডেল',
    },
    subtitle: {
      en: 'Nodes & shared resources, the 7 criteria of a good network, 5 InfoSec tools, 7 value traits of information, and the Sender–Channel–Opponent model.',
      bn: 'নোড ও রিসোর্স শেয়ারিং, নেটওয়ার্কের ৭টি মানদণ্ড, ইনফোসেকের ৫টি টুলস এবং নেটওয়ার্ক নিরাপত্তা মডেল।',
    },
    keyTakeaways: [
      'A Computer Network is a set of devices (nodes) linked together to share resources like Internet access, printers, and file servers.',
      '7 Important Network Criteria (Slide 4): Delivery, Accuracy, Performance, Reliability, Security, Consistency/Timeliness, and Recovery.',
      'Information Security protects data AND the hardware/systems storing or transmitting it using 5 tools: Policy, Awareness, Training, Education, and Technology.',
      'Slide 6 Network Security Model: Sender & Recipient cooperate over a logical TCP/IP channel using a Security Transformation + Secret Information (often via a Trusted Third Party) against an Opponent.',
      '7 Critical Characteristics of Information (Slide 7): Availability, Accuracy, Authenticity, Confidentiality, Integrity, Utility, and Possession.',
    ],
    keyTakeawaysBn: [
      'কম্পিউটার নেটওয়ার্ক হলো পরস্পর যুক্ত কিছু ডিভাইস (নোড), যারা ইন্টারনেট, প্রিন্টার বা ফাইল সার্ভারের মতো রিসোর্স শেয়ার করে।',
      'একটি ভালো নেটওয়ার্কের ৭টি মানদণ্ড: ডেলিভারি, অ্যাকিউরেসি (নির্ভুলতা), পারফরম্যান্স, নির্ভরযোগ্যতা, নিরাপত্তা, সময়ানুবর্তিতা এবং পুনরুদ্ধার ক্ষমতা (Recovery)।',
      'ইনফরমেশন সিকিউরিটির ৫টি প্রয়োজনীয় হাতিয়ার: নীতিমালা (Policy), সচেতনতা (Awareness), প্রশিক্ষণ (Training), শিক্ষা (Education) ও প্রযুক্তি (Technology)।',
      'নেটওয়ার্ক সিকিউরিটি মডেল: প্রেরক ও প্রাপক একটি লজিক্যাল চ্যানেলে গোপন তথ্য ও রূপান্তরের মাধ্যমে শত্রু (Opponent) মোকাবেলা করে এবং বিশ্বস্ত তৃতীয় পক্ষ চাবি বিতরণে সাহায্য করে।',
      'তথ্যের ৭টি মূল্যবান বৈশিষ্ট্য: Availability, Accuracy, Authenticity, Confidentiality, Integrity, Utility এবং Possession।',
    ],
    contentSections: [
      {
        heading: 'What Makes a Network Work—and Why Security Requires More Than Software?',
        headingBn: 'একটি নেটওয়ার্কের ৭টি মানদণ্ড এবং নিরাপত্তার জন্য শুধু সফটওয়্যারই যথেষ্ট নয় কেন?',
        bodyEn: `> **First-Principles View (Slides 3–5):** A **Computer Network** is simply a collection of devices (**nodes** like laptops, phones, printers, servers) joined by **communication links** so everyone can share resources—most commonly the Internet, a shared printer, or a file server.

But connecting wires isn't enough! For a network to actually be useful in a hospital, bank, or school, it must meet **7 Important Criteria (Slide 4)**:
1. **Delivery:** Data must reach the *right* destination (and nobody else!).
2. **Accuracy:** Data must arrive uncorrupted—not scrambled mid-wire.
3. **Performance:** Measured by transit time and fast response speed.
4. **Reliability:** Measured by how rarely the network fails.
5. **Security:** Protecting data against unauthorized eyes, edits, and loss.
6. **Consistency / Timeliness:** Delivering packets steadily without erratic lag (vital for live video & voice!).
7. **Recovery:** How quickly the system bounces back after a crash or failure.

### Information Security: Protecting Data, Hardware & Humans
**Information Security** doesn't just guard files—it protects **information AND the critical systems/hardware** that use, store, and transmit it. Crucially, tech alone fails if an employee clicks a phishing email! That is why Slide 5 lists **5 Necessary Tools**:
- **Policy** (clear security rules) · **Awareness** (spotting traps) · **Training** (hands-on response drills) · **Education** (understanding *why*) · **Technology** (encryption, firewalls, antivirus).`,
        bodyBn: `> **মূল ধারণা:** একটি **কম্পিউটার নেটওয়ার্ক** হলো কেবল বা ওয়্যারলেস লিংকের মাধ্যমে যুক্ত কিছু যন্ত্র (**নোড**), যারা ইন্টারনেট সংযোগ, প্রিন্টার বা ফাইল সার্ভার ভাগাভাগি করে ব্যবহার করে।

### আদর্শ কম্পিউটার নেটওয়ার্কের ৭টি প্রধান মানদণ্ড (স্লাইড ৪)
১. **ডেলিভারি (Delivery):** ডাটা যেন সঠিক প্রাপকের কাছেই পৌঁছায়।
২. **নির্ভুলতা (Accuracy):** পথে যেন ডাটা নষ্ট বা বিকৃত না হয়।
৩. **পারফরম্যান্স (Performance):** দ্রুত ট্রানজিট ও রেসপন্স সময়।
৪. **নির্ভরযোগ্যতা (Reliability):** কত কম সময় নেটওয়ার্ক ডাউন হয়।
৫. **নিরাপত্তা (Security):** অনধিকার প্রবেশ, ক্ষতি ও পরিবর্তন থেকে ডাটা রক্ষা করা।
৬. **সময়ানুবর্তিতা (Consistency/Timeliness):** অডিও-ভিডিও যেন থেমে থেমে না চলে।
৭. **পুনরুদ্ধার (Recovery):** কোনো ত্রুটি বা বিপর্যয়ের পর কত দ্রুত সিস্টেম স্বাভাবিক হয়।

### ইনফরমেশন সিকিউরিটির ৫টি অপরিহার্য টুল (স্লাইড ৫)
তথ্য এবং তথ্য বহনকারী হার্ডওয়্যার/সিস্টেম রক্ষায় শুধু অ্যান্টিভাইরাস যথেষ্ট নয়—প্রয়োজন **নীতিমালা (Policy)**, **সচেতনতা (Awareness)**, **প্রশিক্ষণ (Training)**, **শিক্ষা (Education)** এবং **প্রযুক্তি (Technology)**।`,
      },
      {
        heading: 'The Network Security Model & 7 Value Traits of Information (Slides 6–7)',
        headingBn: 'নেটওয়ার্ক সিকিউরিটি মডেল এবং তথ্যের ৭টি অপরিহার্য বৈশিষ্ট্য',
        bodyEn: `### How Secure Network Communication Is Modeled (Slide 6)
Whenever **Sender** transfers a message to **Recipient** across an Internet route (say using TCP/IP):
1. Both principals must cooperate on a **logical information channel** from source to destination.
2. Sender applies a **Security-Related Transformation** (like encryption) using **Secret Information** (a key) to turn \`Message\` into a \`Secure Message\`.
3. An **Opponent** (hacker/eavesdropper) monitors or tries to attack the Information Channel.
4. A **Trusted Third Party** (arbiter or key distributor) often helps safely distribute secret information or resolve disputes!
5. Recipient applies the reverse transformation using Secret Information to recover the original \`Message\`.

### Why Information Has Value: 7 Critical Characteristics (Slide 7)
Information is a priceless asset—just like money or gold—and its value rests on 7 traits:
- **Availability** (accessible when needed) · **Accuracy** (free from mistakes) · **Authenticity** (genuine origin) · **Confidentiality** (kept private) · **Integrity** (uncorrupted & whole) · **Utility** (useful format for purpose) · **Possession** (ownership/control stays in the right hands).

**Try the Lab Above:** Toggle **Security Transform**, **Trusted 3rd Party**, and **Opponent** in the Slide 6 Simulator to see how the channel defends against interception!`,
        bodyBn: `### নেটওয়ার্ক সিকিউরিটি মডেল (স্লাইড ৬)
ইন্টারনেট বা TCP/IP-র লজিক্যাল চ্যানেলে প্রেরক থেকে প্রাপকের কাছে বার্তা পাঠাতে:
১. প্রেরক **গোপন তথ্য (Secret Key)** ব্যবহার করে সাধারণ বার্তাকে **সিকিউরিটি ট্রান্সফরমেশনের** মাধ্যমে **নিরাপদ বার্তায় (Secure Message)** রূপান্তর করেন।
২. মাঝের চ্যানেলে **প্রতিপক্ষ (Opponent)** আক্রমণের চেষ্টা করলেও আসল বার্তা বুঝতে পারে না।
৩. প্রয়োজনে একজন **বিশ্বস্ত তৃতীয় পক্ষ (Trusted Third Party)** নিরাপদে গোপন চাবি বণ্টন ও মধ্যস্থতা করেন।
৪. প্রাপক গোপন তথ্য ব্যবহার করে বিপরীত প্রক্রিয়ায় আসল বার্তা উদ্ধার করেন।

### তথ্যের ৭টি মূল্যবান বৈশিষ্ট্য (স্লাইড ৭)
টাকা বা সোনার মতোই তথ্যের মূল্য নির্ভর করে এই ৭টি গুণের ওপর: **Availability** (প্রাপ্যতা), **Accuracy** (নির্ভুলতা), **Authenticity** (প্রমাণিকতা), **Confidentiality** (গোপনীয়তা), **Integrity** (অখণ্ডতা), **Utility** (উপযোগিতা) এবং **Possession** (মালিকানা)।`,
      },
    ],
    interactiveType: 'module9-security-model',
  },

  // ========================================================
  // LESSON 48: The CIA Triad vs. DAD Triad & 3 Aspects of Security
  // ========================================================
  {
    id: 'cb-cia-vs-dad-triads',
    track: 'computer-basics',
    order: 48,
    difficulty: 'Beginner',
    estimatedMinutes: 14,
    title: {
      en: '48. The Battle of Triads: CIA Triad vs. DAD Triad & 3 Aspects of Security',
      bn: '৪৮. নিরাপত্তার লড়াই: CIA ট্রায়াড বনাম DAD ট্রায়াড এবং সিকিউরিটির ৩টি দিক',
    },
    subtitle: {
      en: 'Confidentiality, Integrity & Availability vs. Disclosure, Alteration & Denial—plus Security Attacks, Services & Mechanisms.',
      bn: 'গোপনীয়তা, অখণ্ডতা ও প্রাপ্যতা বনাম ফাঁস, পরিবর্তন ও বাধা—সাথে অ্যাটাক, সার্ভিস ও মেকানিজম।',
    },
    keyTakeaways: [
      'The CIA Triad (Confidentiality, Integrity, Availability) is the golden core of information security.',
      'Malicious hackers use the opposing DAD Triad (Disclosure, Alteration, Denial) to defeat each leg of the CIA Triad.',
      'Confidentiality vs. Disclosure: Keeping Alice→Bob hidden vs. unauthorized individuals reading secrets.',
      'Integrity vs. Alteration: Allowing only authorized edits (detecting Eve’s changes) vs. unauthorized modification.',
      'Availability vs. Denial: Ensuring legitimate users can access systems when needed vs. blocking authorized access.',
      '3 Aspects of Security (Slide 10): Security Attack (compromises security), Security Service (enhances security to counter attacks), and Security Mechanism (detects, prevents, or recovers from threats).',
    ],
    keyTakeawaysBn: [
      'তথ্য নিরাপত্তার ৩টি প্রধান স্তম্ভ হলো CIA ট্রায়াড: Confidentiality (গোপনীয়তা), Integrity (অখণ্ডতা) এবং Availability (প্রাপ্যতা)।',
      'হ্যাকারদের বিপরীত ত্রিভুজ হলো DAD ট্রায়াড: Disclosure (তথ্য ফাঁস), Alteration (তথ্য বিকৃতি) এবং Denial (সেবা বন্ধ করা)।',
      'Confidentiality বনাম Disclosure: অ্যালিস ও ববের বার্তা কেবল তারাই পড়বে, ইভ নয়।',
      'Integrity বনাম Alteration: ইভ পথে ডাটা বদলালে বব সাথে সাথে তা ধরে ফেলবে।',
      'Availability বনাম Denial: বৈধ ব্যবহারকারীরা যেন প্রয়োজনের সময় নির্বিঘ্নে সার্ভারে ঢুকতে পারে।',
      'সিকিউরিটির ৩টি দিক: অ্যাটাক (আক্রমণ), সার্ভিস (সুরক্ষা সেবা) এবং মেকানিজম (প্রতিরোধ, শনাক্তকরণ ও পুনরুদ্ধারের প্রযুক্তি)।',
    ],
    contentSections: [
      {
        heading: 'CIA Triad vs. DAD Triad: Two Opposing Triangles (Slides 8–9)',
        headingBn: 'CIA বনাম DAD ট্রায়াড: নিরাপত্তা বনাম হ্যাকিংয়ের দুই ত্রিভুজ',
        bodyEn: `> **Castle Analogy:** Guarding a digital fortress means defending **three walls at once**. If even ONE wall crumbles, the fortress fails! Security professionals guard the **CIA Triad**, while attackers build tools around the opposing **DAD Triad**.

| Defender's CIA Pillar | What It Protects | Attacker's Opposing DAD Threat | What Goes Wrong When Hit |
| :--- | :--- | :--- | :--- |
| **Confidentiality** | Messages sent by Alice to Bob cannot be read by Eve. | **Disclosure** | Unauthorized individuals gain access to secret data! |
| **Integrity** | Data can ONLY be modified legitimately; Bob detects any tampering by Eve. | **Alteration** | Data is altered through an unauthorized mechanism! |
| **Availability** | Authorized users can access systems & data whenever legitimately needed. | **Denial** | Legitimate users are locked out or blocked from using the system! |`,
        bodyBn: `> **দুর্গ রক্ষার উপমা:** একটি ডিজিটাল দুর্গকে একসাথে **৩টি দেয়াল** দিয়ে রক্ষা করতে হয়। নিরাপত্তাকর্মীরা রক্ষা করেন **CIA ট্রায়াড**, আর হ্যাকাররা আক্রমণ করে বিপরীত **DAD ট্রায়াড** দিয়ে!

| সুরক্ষার CIA স্তম্ভ | যা রক্ষা করে | হ্যাকারদের বিপরীত DAD হুমকি | আক্রান্ত হলে যা ঘটে |
| :--- | :--- | :--- | :--- |
| **Confidentiality (গোপনীয়তা)** | অ্যালিস থেকে বব-এর কাছে পাঠানো বার্তা ইভ পড়তে পারবে না। | **Disclosure (ফাঁস)** | অননুমোদিত ব্যক্তি গোপন তথ্য দেখে বা চুরি করে ফেলে! |
| **Integrity (অখণ্ডতা)** | অনুমোদন ছাড়া ডাটা বদলানো যাবে না; বদলালে বব ধরে ফেলবে। | **Alteration (বিকৃতি)** | পথে বা সার্ভারে ডাটার মান গোপনে পরিবর্তন করে দেওয়া হয়! |
| **Availability (প্রাপ্যতা)** | বৈধ ব্যবহারকারীরা প্রয়োজনমতো সিস্টেম ব্যবহার করতে পারবেন। | **Denial (বাধা)** | সার্ভার অচল করে বৈধ ব্যবহারকারীদের প্রবেশ বন্ধ করা হয়! |`,
      },
      {
        heading: 'The 3 Aspects of Security: Attack → Service → Mechanism (Slide 10)',
        headingBn: 'নিরাপত্তার ৩টি দিক: অ্যাটাক, সার্ভিস ও মেকানিজম',
        bodyEn: `How do engineers organize security defenses? They separate **what goes wrong** from **the protection goal** and **the specific tool**:
1. **Security Attack:** Any action that compromises the security of information owned by an organization (threat and attack are often used interchangeably!).
2. **Security Service:** A capability that enhances the security of data processing systems and transfers, designed to counter security attacks by deploying one or more mechanisms.
3. **Security Mechanism:** The concrete technical tool used to **detect**, **prevent**, or **recover** information systems from threats (e.g., AES encryption, digital signatures, firewalls, automated backups).

**Try the Lab Above:** Click any **Simulate DAD Attack** button on the triangle to fracture a CIA pillar, then click **Deploy Defense Mechanism** to inspect the exact Service and Mechanism that repairs it!`,
        bodyBn: `নিরাপত্তা প্রকৌশলীরা প্রতিরক্ষাকে ৩টি স্তরে ভাগ করেন:
১. **সিকিউরিটি অ্যাটাক (Security Attack):** প্রতিষ্ঠানের তথ্যের নিরাপত্তা ভঙ্গকারী যেকোনো আক্রমণ বা হুমকি।
২. **সিকিউরিটি সার্ভিস (Security Service):** ডাটা প্রসেসিং ও ট্রান্সফারের নিরাপত্তা বাড়িয়ে আক্রমণ প্রতিহত করার ব্যবস্থা।
৩. **সিকিউরিটি মেকানিজম (Security Mechanism):** হুমকি **শনাক্ত (Detect)**, **প্রতিরোধ (Prevent)** বা ক্ষতিগ্রস্ত তথ্য **পুনরুদ্ধার (Recover)** করার বাস্তব প্রযুক্তি (যেমন: এনক্রিপশন, ফায়ারওয়াল, ডিজিটাল স্বাক্ষর)।`,
      },
    ],
    interactiveType: 'module9-cia-dad',
  },

  // ========================================================
  // LESSON 49: Security Attacks Taxonomy: Passive vs. Active (All 7 Attacks)
  // ========================================================
  {
    id: 'cb-passive-vs-active-security-attacks',
    track: 'computer-basics',
    order: 49,
    difficulty: 'Intermediate',
    estimatedMinutes: 17,
    title: {
      en: '49. Security Attacks: Passive (Snooping, Traffic Analysis) vs. Active (Modification, Spoofing, Replay, Repudiation, DoS)',
      bn: '৪৯. নিরাপত্তা আক্রমণের শ্রেণিবিভাগ: প্যাসিভ (২টি) বনাম অ্যাক্টিভ (৫টি) আক্রমণ',
    },
    subtitle: {
      en: 'Classify all 7 attacks by CIA goal and system effect, plus why passive attacks are hard to detect while active attacks are hard to prevent.',
      bn: 'CIA লক্ষ্য ও সিস্টেমের প্রভাব অনুযায়ী ৭টি আক্রমণের বিশ্লেষণ ও শনাক্তকরণ বনাম প্রতিরোধের মূল রহস্য।',
    },
    keyTakeaways: [
      'Security attacks are classified two ways: (1) By Security Goal threatened (Confidentiality, Integrity, Availability) and (2) By Effect on the system (Passive vs. Active).',
      'Passive Attacks (Snooping & Traffic Analysis) threaten Confidentiality: attacker only listens without modifying data or harming the system—HARD to detect, EASY to prevent (via encryption!).',
      'Traffic Analysis proves that even encrypted data leaks metadata (sender/receiver email addresses & request-response timing patterns).',
      'Active Attacks (Modification, Masquerading/Spoofing, Replaying, Repudiation, Denial of Service) alter data or disrupt resources—EASIER to detect, HARD to prevent absolutely!',
      'Repudiation is a unique insider attack performed by either the sender (denying sending) or receiver (denying receiving).',
      'Denial of Service (DoS) attacks Availability by crashing servers with bogus floods, deleting responses, or forcing client retry storms.',
    ],
    keyTakeawaysBn: [
      'আক্রমণকে ২ ভাবে ভাগ করা যায়: (১) CIA নিরাপত্তার কোন লক্ষ্য ভাঙছে সে অনুযায়ী এবং (২) সিস্টেমের ওপর প্রভাব অনুযায়ী (প্যাসিভ বনাম অ্যাক্টিভ)।',
      'প্যাসিভ অ্যাটাক (Snooping ও Traffic Analysis): গোপনীয়তা নষ্ট করে কিন্তু ডাটা বা সিস্টেম বদলায় না—তাই শনাক্ত করা কঠিন, কিন্তু এনক্রিপশন দিয়ে প্রতিরোধ সহজ!',
      'ট্রাফিক অ্যানালাইসিস: ডাটা এনক্রিপ্টেড থাকলেও প্রেরক-প্রাপকের ঠিকানা ও লেনদেনের ধরণ দেখে হ্যাকার তথ্য অনুমান করতে পারে।',
      'অ্যাক্টিভ অ্যাটাক (Modification, Masquerading, Replaying, Repudiation, DoS): ডাটা বদলায় বা সিস্টেম অচল করে—তাই শনাক্ত করা সহজ, কিন্তু শতভাগ প্রতিরোধ করা কঠিন!',
      'রেপুডিয়েশন (Repudiation) হলো ব্যতিক্রমী অভ্যন্তরীণ আক্রমণ যেখানে প্রেরক বা প্রাপক নিজেই লেনদেনের কথা অস্বীকার করে।',
      'ডিনায়াল অফ সার্ভিস (DoS) ভুয়া রিকোয়েস্টের বন্যা বইয়ে বা উত্তর মুছে দিয়ে সার্ভারে প্রবেশাধিকার বন্ধ করে দেয়।',
    ],
    contentSections: [
      {
        heading: 'Passive vs. Active Attacks: The Spy vs. The Saboteur (Slides 23–25)',
        headingBn: 'প্যাসিভ বনাম অ্যাক্টিভ অ্যাটাক: গোপন গোয়েন্দা বনাম নাশকতাকারী',
        bodyEn: `> **Spy vs. Saboteur Analogy:** A **Passive Attacker** (like Eve/Darth silently reading Bob's messages to Alice) is an **invisible spy** with binoculars—they never touch a file or slow down the server, so **victims rarely realize they were spied on**! An **Active Attacker** is a **saboteur** cutting cables, forging bank checks, or flooding the server—**easy to notice when things break, yet hard to block 100% across every software bug**!

### Master Taxonomy Matrix (Slide 25)
| Specific Attack | Effect Category | CIA Pillar Threatened | How It Works & Real Example |
| :--- | :--- | :--- | :--- |
| **1. Snooping** | **Passive** | **Confidentiality** | Unauthorized interception/reading of files or messages in transit. *(Prevented by cryptography!)* |
| **2. Traffic Analysis** | **Passive** | **Confidentiality** | Even when data is encrypted, Eve watches email/IP addresses & request-response pairs to guess transaction secrets. |
| **3. Modification** | **Active** | **Integrity** | Attacker intercepts and alters, deletes, or delays a message (e.g., changing a bank transfer to benefit herself!). |
| **4. Masquerading (Spoofing)** | **Active** | **Integrity** | Impersonating someone else (stolen PIN) OR substituting a hacker's IP to run a **fake bank website** trapping innocent traffic! |
| **5. Replaying** | **Active** | **Integrity** | Attacker copies a legitimate payment request ("pay contractor") and resends it again later to get paid twice! |
| **6. Repudiation** | **Active** | **Integrity** | **Insider attack:** Sender denies sending a bank order, OR seller denies receiving electronic payment and demands to be paid again! |
| **7. Denial of Service (DoS)** | **Active** | **Availability** | Slows or crashes a system by flooding bogus requests, deleting server replies, or forcing client retry overloads. |`,
        bodyBn: `> **গুপ্তচর বনাম নাশকতাকারীর উপমা:** **প্যাসিভ আক্রমণকারী** (যেমন ইভ/ডার্থ) হলো দূরবীন হাতে লুকিয়ে থাকা গোয়েন্দার মতো—সে কিছু ভাঙচুর করে না, তাই ধরা পড়া কঠিন; কিন্তু এনক্রিপশন দিয়ে তাকে সহজেই অন্ধ করা যায়! অন্যদিকে **অ্যাক্টিভ আক্রমণকারী** সরাসরি ডাটা বদলায় বা সার্ভার ক্র্যাশ করায়—তাই সহজেই ধরা পড়ে, কিন্তু অসংখ্য সফটওয়্যার ও নেটওয়ার্ক দুর্বলতার কারণে সম্পূর্ণ ঠেকানো কঠিন!

### ৭টি আক্রমণের সম্পূর্ণ শ্রেণিবিভাগ ছক (স্লাইড ২৫)
| আক্রমণের নাম | ধরণ (Effect) | কোন লক্ষ্য ভাঙে? | কাজের ধরণ ও উদাহরণ |
| :--- | :--- | :--- | :--- |
| **১. Snooping** | **Passive** | **Confidentiality** | নেটওয়ার্কে পাঠানো ফাইল গোপনে পড়ে ফেলা। *(ক্রিপ্টোগ্রাফি দিয়ে প্রতিরোধযোগ্য!)* |
| **২. Traffic Analysis** | **Passive** | **Confidentiality** | এনক্রিপশন থাকলেও প্রেরক-প্রাপকের ঠিকানা ও রিকোয়েস্টের সময় দেখে লেনদেনের ধরণ অনুমান করা। |
| **৩. Modification** | **Active** | **Integrity** | ব্যাংকের ট্রান্সফার বার্তা আটকে নিজের লাভের জন্য তথ্য পরিবর্তন বা দেরি করা। |
| **৪. Masquerading (Spoofing)** | **Active** | **Integrity** | অন্যের পিন চুরি করে ছদ্মবেশ নেওয়া বা আসল ব্যাংকের মতো **ভুয়া ওয়েবসাইট** বানিয়ে তথ্য হাতিয়ে নেওয়া। |
| **৫. Replaying** | **Active** | **Integrity** | বৈধ পেমেন্ট রিকোয়েস্ট কপি করে পরে আবার পাঠিয়ে দ্বিতীয়বার টাকা আদায় করা। |
| **৬. Repudiation** | **Active** | **Integrity** | **অভ্যন্তরীণ আক্রমণ:** প্রেরক বা প্রাপক নিজেই পরবর্তীতে লেনদেনের কথা অস্বীকার করা। |
| **৭. Denial of Service (DoS)** | **Active** | **Availability** | ভুয়া রিকোয়েস্টের বন্যা বইয়ে বা উত্তর মুছে দিয়ে সার্ভার অচল করা। |`,
      },
      {
        heading: 'The Detection vs. Prevention Paradox (Slides 23–24)',
        headingBn: 'শনাক্তকরণ বনাম প্রতিরোধের বিপরীত নিয়ম',
        bodyEn: `Keep this crucial exam insight crystal clear:
- **Passive Attacks (Snooping, Traffic Analysis):**
  - *Detection:* **Hard to detect** because the system continues operating normally and no data is altered!
  - *Prevention:* **Effective measures exist**—strong encryption turns snooped data into useless noise.
- **Active Attacks (Modification, Masquerading, Replaying, Repudiation, DoS):**
  - *Detection:* **Easier to detect** because tampered messages fail checksums/signatures or servers visibly slow down.
  - *Prevention:* **Hard to prevent absolutely** due to countless potential physical, software, and network vulnerabilities—so defense relies on combining prevention, fast detection, and recovery!

**Try the Lab Above:** Click through all **7 Attack Scenarios** (from Snooping and Fake Bank Spoofing to Double-Payment Replay and DoS Floods), then toggle **System Unprotected → Defend** to watch the exact countermeasure stop each attack!`,
        bodyBn: `পরীক্ষার জন্য এই বিপরীত বৈশিষ্ট্যটি মনে রাখা অত্যন্ত জরুরি:
- **প্যাসিভ অ্যাটাক:** সিস্টেম স্বাভাবিকভাবেই চলতে থাকে বলে **শনাক্ত করা কঠিন (Hard to detect)**, কিন্তু এনক্রিপশন দিয়ে **প্রতিরোধ করা সহজ (Easy to prevent)**।
- **অ্যাক্টিভ অ্যাটাক:** ডাটা বিকৃত বা সিস্টেম ধীর হয়ে যায় বলে **শনাক্ত করা সহজ (Easier to detect)**, কিন্তু অসংখ্য সফটওয়্যার ও নেটওয়ার্ক ছিদ্র থাকার কারণে **শতভাগ প্রতিরোধ করা কঠিন (Hard to prevent absolutely)**!`,
      },
    ],
    interactiveType: 'module9-attack-lab',
  },

  // ========================================================
  // LESSON 50: Module 9 Checkpoint: Network Security Mastery Assessment
  // ========================================================
  {
    id: 'cb-module9-network-security-checkpoint',
    track: 'computer-basics',
    order: 50,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '50. Module 9 Checkpoint: Network Security & Attack Defense Assessment',
      bn: '৫০. মডিউল ৯ রিভিশন: নেটওয়ার্ক নিরাপত্তা, CIA/DAD ও আক্রমণ প্রতিরোধ মূল্যায়ন',
    },
    subtitle: {
      en: 'Verify mastery of Web-101 Lecture 09 with MCQs, the 7-Attack Triage Matrix Drill, and exam short-answer review.',
      bn: 'ওয়েব-১০১ লেকচার ০৯-এর সমস্ত বিষয়ের ওপর MCQ কুইজ, ৭টি আক্রমণের শ্রেণিবিভাগ ড্রিল ও প্রশ্নোত্তর।',
    },
    keyTakeaways: [
      'Networks must satisfy 7 criteria: Delivery, Accuracy, Performance, Reliability, Security, Consistency/Timeliness, and Recovery.',
      'Information Security combines Policy, Awareness, Training, Education & Technology to protect Availability, Accuracy, Authenticity, Confidentiality, Integrity, Utility & Possession.',
      'CIA Triad (Confidentiality, Integrity, Availability) defends against the hacker DAD Triad (Disclosure, Alteration, Denial).',
      'Security Attacks break security; Security Services counter attacks; Security Mechanisms detect, prevent, and recover.',
      'Passive attacks (Snooping, Traffic Analysis) threaten Confidentiality; Active attacks (Modification, Masquerading, Replaying, Repudiation, DoS) threaten Integrity and Availability.',
    ],
    keyTakeawaysBn: [
      'নেটওয়ার্কের ৭টি মানদণ্ড: Delivery, Accuracy, Performance, Reliability, Security, Consistency ও Recovery।',
      'ইনফরমেশন সিকিউরিটি নীতিমালা, সচেতনতা, প্রশিক্ষণ, শিক্ষা ও প্রযুক্তির সমন্বয়ে তথ্যের ৭টি বৈশিষ্ট্য রক্ষা করে।',
      'CIA ট্রায়াড (Confidentiality, Integrity, Availability) হ্যাকারদের DAD ট্রায়াড (Disclosure, Alteration, Denial) প্রতিহত করে।',
      'প্যাসিভ আক্রমণ (Snooping, Traffic Analysis) গোপনীয়তা নষ্ট করে; অ্যাক্টিভ আক্রমণ (Modification, Masquerading, Replaying, Repudiation, DoS) অখণ্ডতা ও প্রাপ্যতা নষ্ট করে।',
    ],
    contentSections: [
      {
        heading: 'Module 9 Network Security Summary Before Your Assessment',
        headingBn: 'মূল্যায়নের আগে মডিউল ৯-এর সম্পূর্ণ সারসংক্ষেপ',
        bodyEn: `Across Lessons 47 to 49, you covered all 26 slides of **Web-101 Lecture File 09 (Network Security Basic)**:
- **Network & Model:** How nodes share resources across 7 criteria, 5 InfoSec tools, 7 information traits, and the Sender–Transform–Channel–Opponent–Trusted Third Party model.
- **Triads & Aspects:** How the **CIA Triad** counters the **DAD Triad** using Security Attacks, Services, and Mechanisms.
- **All 7 Attacks:** How **Snooping** and **Traffic Analysis** (Passive) differ from **Modification, Masquerading/Spoofing, Replaying, Repudiation, and DoS** (Active) in detection, prevention, and defense!

Complete the MCQs and 7-Attack Triage Drill above to claim your Module 9 completion XP!`,
        bodyBn: `৪৭ থেকে ৪৯ নম্বর লেসনে আপনি **ওয়েব-১০১ লেকচার ০৯ (Network Security Basic)**-এর সম্পূর্ণ বিষয়বস্তু আয়ত্ত করেছেন:
- **নেটওয়ার্ক ও মডেল:** ৭টি মানদণ্ড, ৫টি ইনফোসেক টুলস, ৭টি তথ্যের বৈশিষ্ট্য ও সিকিউরিটি মডেল।
- **ট্রায়াড ও দিকসমূহ:** **CIA ট্রায়াড** বনাম **DAD ট্রায়াড** এবং Attack, Service ও Mechanism।
- **৭টি আক্রমণ:** প্যাসিভ (**Snooping, Traffic Analysis**) ও অ্যাক্টিভ (**Modification, Masquerading, Replaying, Repudiation, DoS**) আক্রমণের ধরণ ও প্রতিকার।

উপরের কুইজ ও ট্রায়াজ ড্রিল সম্পন্ন করে মডিউল ৯-এর XP অর্জন করুন!`,
      },
    ],
    interactiveType: 'module9-quiz',
  },
];
