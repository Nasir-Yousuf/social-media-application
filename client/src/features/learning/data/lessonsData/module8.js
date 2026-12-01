// Module 8: Overview of Cryptography (Web-101 Lecture File 08)
// Lessons 41 to 46: Secret Writing & Pipeline, Traditional Ciphers (Substitution & Transposition), Modern Stream & Block Ciphers, Symmetric vs Asymmetric & 3-Pass Protocol, Real Cryptosystems (RSA/DES/3DES/IDEA/AES), and Module 8 Checkpoint.

export const MODULE_8_LESSONS = [
  // ========================================================
  // LESSON 41: What Is Cryptography? Secret Writing, Pipeline & 4 Security Needs
  // ========================================================
  {
    id: 'cb-crypto-foundations-and-pipeline',
    track: 'computer-basics',
    order: 41,
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    title: {
      en: '41. What Is Cryptography? Secret Writing, Ciphertext & The 4 Security Needs',
      bn: '৪১. ক্রিপ্টোগ্রাফি কী? গোপন লিখন, সাইফারটেক্সট ও নিরাপত্তার ৪টি মূল স্তম্ভ',
    },
    subtitle: {
      en: 'From Greek "kryptos" to HTTPS banking: plaintext, ciphertext, encryption/decryption keys, cryptanalysis, and why everyday life depends on cryptography.',
      bn: 'গ্রিক শব্দ "kryptos" থেকে অনলাইন ব্যাংকিং: প্লেইনটেক্সট, সাইফারটেক্সট, কী, ক্রিপ্ট্যানালাইসিস ও বাস্তব গুরুত্ব।',
    },
    keyTakeaways: [
      'Cryptography comes from the Greek word "kryptos" meaning "secret writing"—the study of secure communication over an un-trusted channel.',
      'Plaintext (Cleartext) is the original readable message; Ciphertext (Encoded/Encrypted text) is the scrambled output sent across the channel.',
      'Every cryptographic process has 3 basic parts: Message (Plaintext + Ciphertext), Cryptographic Algorithm (Encryption + Decryption inverse pair), and Key (Encryption Key + Decryption Key).',
      '4 Security Needs: Confidentiality (only intended reader), Integrity (detect unauthorized edits), Non-repudiation (cannot deny sending), Authentication (verify identity).',
      'Cryptanalysis is the science of breaking codes (to discover weaknesses and build stronger codes!); Cryptology = Cryptography + Cryptanalysis.',
      'Cryptography makes online banking, e-commerce, email privacy, digital signatures, and paid satellite TV ("unscramblers") safer than physical paper!',
    ],
    keyTakeawaysBn: [
      'ক্রিপ্টোগ্রাফি শব্দটি গ্রিক "kryptos" (গোপন লিখন) থেকে এসেছে—যা অনিরাপদ বা অবিশ্বস্ত মাধ্যমে নিরাপদে তথ্য পাঠানোর বিজ্ঞান।',
      'প্লেইনটেক্সট (Plaintext) হলো আসল পড়ার যোগ্য বার্তা; সাইফারটেক্সট (Ciphertext) হলো এনক্রিপ্ট করা দুর্বোধ্য সাংকেতিক বার্তা।',
      'যেকোনো ক্রিপ্টোগ্রাফিক ব্যবস্থার ৩টি মূল অংশ: মেসেজ, অ্যালগরিদম (এনক্রিপশন ও ডিক্রিপশন—একে অপরের বিপরীত) এবং কী (Key)।',
      'ক্রিপ্টোগ্রাফির ৪টি নিরাপত্তা লক্ষ্য: গোপনীয়তা (Confidentiality), অখণ্ডতা (Integrity), অস্বীকৃতি রোধ (Non-repudiation) এবং পরিচয় যাচাই (Authentication)।',
      'ক্রিপ্ট্যানালাইসিস হলো কোড ভাঙার কৌশল—যাতে নিজস্ব সিস্টেমের দুর্বলতা খুঁজে আরও শক্তিশালী কোড তৈরি করা যায়।',
      'ই-কমার্স, অনলাইন ব্যাংকিং, ই-মেইল, ডিজিটাল স্বাক্ষর এবং স্যাটেলাইট টিভির মতো দৈনন্দিন নিরাপত্তা ক্রিপ্টোগ্রাফির ওপর নির্ভরশীল।',
    ],
    contentSections: [
      {
        heading: 'Why Does Cryptography Exist? (The Radio Broadcast Problem)',
        headingBn: 'ক্রিপ্টোগ্রাফি কেন প্রয়োজন? খোলা রেডিও বা অবিশ্বস্ত চ্যানেলের সমস্যা!',
        bodyEn: `> **First-Principles Problem (Slide 41):** Communicating over the Internet without encryption is like **shouting your credit card PIN over a public FM radio broadcast**! Anyone tuning in on campus Wi-Fi, an ISP router, or a satellite dish can copy every packet flying through the air.

Over 2,000 years ago, generals faced the same nightmare: if a messenger carrying battle orders got captured by enemy scouts, the whole army was doomed. So humans invented **Cryptography**—from the Greek word **\`kryptos\`**, meaning **"secret writing"** (note: it means *secret writing*, where everyone can see the scrambled ink exists, not *hidden writing* like invisible ink!).

### The General Idea (Slide 14 Worked Example)
Suppose **Alice** wants to send **\`"Happy Valentine's Day"\`** to **Bob** across an untrusted channel where **Eve** is listening:
1. **Plaintext / Cleartext:** \`"Happy Valentine's Day"\` — the original human-readable message.
2. **Encrypt (Sender Side):** Alice applies an **Encryption Algorithm** + **Encryption Key** (for instance, shifting every letter 1 step backward in the alphabet):
   - \`H→G\`, \`a→z\`, \`p→o\`, \`p→o\`, \`y→x\`...
3. **Ciphertext (Encoded / Encrypted Text):** \`"Gzoox Uzkdmshmd'r Czx"\` — total gibberish to **Eve** on the network!
4. **Decrypt (Receiver Side):** Bob runs the inverse **Decryption Algorithm** + **Decryption Key** (shifting 1 step forward) and recovers \`"Happy Valentine's Day"\`!`,
        bodyBn: `> **মূল সমস্যা:** এনক্রিপশন ছাড়া ইন্টারনেটে তথ্য পাঠানো অনেকটা **খোলা রেডিও স্টেশনে নিজের এটিএম পিন মাইক দিয়ে ঘোষণা করার মতো!** পাবলিক ওয়াইফাই বা রাউটারে বসে থাকা যেকোনো হ্যাকার সেই ডাটা পড়ে ফেলতে পারে।

হাজার বছর ধরে মানুষ গোপন তথ্য সুরক্ষিত রাখতে **ক্রিপ্টোগ্রাফি (Cryptography)** উদ্ভাবন করেছে। গ্রিক শব্দ **\`kryptos\`** থেকে এর উৎপত্তি, যার অর্থ **"গোপন লিখন" (Secret Writing)**।

### মূল প্রক্রিয়া: প্লেইনটেক্সট → সাইফারটেক্সট → প্লেইনটেক্সট
ধরুন **অ্যালিস** অসুরক্ষিত নেটওয়ার্ক দিয়ে **বব**-কে \`"Happy Valentine's Day"\` পাঠাতে চায়:
১. **প্লেইনটেক্সট (Plaintext):** মূল পড়ার যোগ্য বার্তা—\`"Happy Valentine's Day"\`।
২. **এনক্রিপশন (Encrypt):** অ্যালিস একটি অ্যালগরিদম ও এনক্রিপশন কী ব্যবহার করে প্রতিটি অক্ষর ১ ঘর পেছনে সরিয়ে দেয়।
৩. **সাইফারটেক্সট (Ciphertext):** তৈরি হয় দুর্বোধ্য সংকেত—\`"Gzoox Uzkdmshmd'r Czx"\`। মাঝপথে **ইভ (Eve)** এটি ধরলেও কিচ্ছু বুঝতে পারে না!
৪. **ডিক্রিপশন (Decrypt):** বব বিপরীত ডিক্রিপশন অ্যালগরিদম ও কী ব্যবহার করে আবার আসল প্লেইনটেক্সট উদ্ধার করে!`,
      },
      {
        heading: 'The 3 Basic Components, Key Terminology & 4 Security Needs',
        headingBn: 'ক্রিপ্টোগ্রাফির ৩টি অংশ, মূল পরিভাষা এবং ৪টি নিরাপত্তা লক্ষ্য',
        bodyEn: `### The 3 Basic Parts of Every Cryptographic System (Slide 17)
1. **Message:** Exists in two states—**Plaintext** (before encryption / after decryption) and **Ciphertext** (during transmission).
2. **Cryptographic Algorithm (Cipher):** The mathematical formula or rulebook—split into an **Encryption Algorithm** (sender) and **Decryption Algorithm** (receiver), which are exact **inverses** of each other!
3. **Key:** A mathematical value, formula, or parameter controlling how the cipher transforms text (**Encryption Key** on sender side; **Decryption Key** on receiver side). **Golden Rule:** As the **key size** increases, cracking the cipher becomes exponentially harder!

### 4 Security Needs Provided by Cryptography (Slide 15)
| Security Need | What It Guarantees in Plain English | Everyday Example |
| :--- | :--- | :--- |
| **1. Confidentiality** | Unintended outsiders cannot understand the secret message. | Only your bank reads your password—not café Wi-Fi snoops! |
| **2. Integrity** | Data cannot be silently altered in storage or transit without detection. | Nobody can edit a \`$100\` transfer into \`$10,000\` unnoticed. |
| **3. Non-repudiation** | The sender/creator cannot later deny having sent or created the message. | A digitally signed contract proves you definitely approved it. |
| **4. Authentication** | Sender and receiver can prove each other's true identity. | Proving you are logging into the real bank server, not a fake clone. |

### Cryptography vs. Cryptanalysis vs. Cryptology (Slides 19 & 44)
- **Cryptography:** The science and art of *creating* secret codes.
- **Cryptanalysis:** The science and art of *breaking* secrecy (recovering plaintext without the key, substituting parts of messages, or forging signatures). **Why study it?** Not to attack others—but to expose weak spots in our own systems so we design stronger codes!
- **Cryptology:** The overarching field combining **both** Cryptography and Cryptanalysis.`,
        bodyBn: `### ক্রিপ্টোগ্রাফিক সিস্টেমের ৩টি মৌলিক অংশ
১. **মেসেজ (Message):** দুটি রূপে থাকে—**প্লেইনটেক্সট** ও **সাইফারটেক্সট**।
২. **অ্যালগরিদম / সাইফার (Algorithm):** গাণিতিক নিয়ম—এনক্রিপশন অ্যালগরিদম ও ডিক্রিপশন অ্যালগরিদম (একে অপরের ঠিক বিপরীত)।
৩. **কী (Key):** সেই গোপন গাণিতিক মান বা প্রক্রিয়া যা ছাড়া সংকেত খোলা যায় না। **মূল নিয়ম:** কী-র আকার (Key Size) যত বড় হয়, কোড ভাঙা তত কঠিন হয়!

### আধুনিক ক্রিপ্টোগ্রাফির ৪টি নিরাপত্তা চাহিদা
| নিরাপত্তা লক্ষ্য | সহজ অর্থ | বাস্তব উদাহরণ |
| :--- | :--- | :--- |
| **১. গোপনীয়তা (Confidentiality)** | অননুমোদিত কেউ তথ্যটি পড়তে পারবে না। | পাবলিক ওয়াইফাইতে আপনার চ্যাট বা পাসওয়ার্ড গোপন থাকা। |
| **২. অখণ্ডতা (Integrity)** | পথে কেউ ডাটা পরিবর্তন করলে তা ধরা পড়ে যাবে। | \`১০০ টাকা\` ট্রান্সফার বদলে \`১০,০০০ টাকা\` করা সম্ভব হবে না। |
| **৩. অস্বীকৃতি রোধ (Non-repudiation)** | প্রেরক পরবর্তীতে বার্তা পাঠানোর কথা অস্বীকার করতে পারবে না। | ডিজিটাল স্বাক্ষরযুক্ত চুক্তি প্রেরকের সম্মতি প্রমাণ করে। |
| **৪. পরিচয় যাচাই (Authentication)** | প্রেরক ও প্রাপক একে অপরের আসল পরিচয় নিশ্চিত হতে পারে। | আপনি আসল ব্যাংকের সাইটেই লগইন করছেন তা নিশ্চিত হওয়া। |

### ক্রিপ্টোগ্রাফি বনাম ক্রিপ্ট্যানালাইসিস বনাম ক্রিপ্টোলজি
- **ক্রিপ্টোগ্রাফি:** গোপন কোড *তৈরি করার* বিজ্ঞান।
- **ক্রিপ্ট্যানালাইসিস:** গোপন কোড *ভাঙার* বিজ্ঞান—সিস্টেমের দুর্বলতা খুঁজে আরও শক্তিশালী নিরাপত্তা তৈরির জন্য এটি শেখা হয়।
- **ক্রিপ্টোলজি (Cryptology):** ক্রিপ্টোগ্রাফি ও ক্রিপ্ট্যানালাইসিস উভয়ের সমন্বিত বিজ্ঞান।`,
      },
      {
        heading: 'Why Cryptography Matters Everywhere (Plus Its Real Trade-Offs)',
        headingBn: 'দৈনন্দিন জীবনে ক্রিপ্টোগ্রাফির গুরুত্ব ও সীমাবদ্ধতা',
        bodyEn: `### How Cryptography Protects Your Real World (Slides 41–42)
- **E-Commerce & Banking:** Believe it or not, paying online with strong encryption is often *safer* than handing a physical card receipt to a stranger at a restaurant—stealing encrypted network packets takes huge effort compared to glancing at a paper slip!
- **Email & Digital Documents:** In real life, someone could alter a paper will *after* you ink-signed it. Electronic **digital signatures** are mathematically tied to the exact document contents—changing even 1 comma invalidates the signature!
- **Satellite TV & Phones:** Satellite signals rain down on everyone's roof dish! Companies encrypt broadcasts so only paying subscribers with hardware **"unscramblers" (receivers)** can decode the video.

### Merits & Demerits (Slide 40)
- **Merits:** Keeps secrets strictly private; unreadable without the key; flexible with any symbols/rules; lets messages pass through untrusted places safely.
- **Demerits:** Requires extra **CPU processing time** (stronger encryption = more computation); **if you lose the encryption key, your data becomes permanently unrecoverable**; and bad actors can also abuse strong encryption to hide illegal activity.

**Try the Lab Above:** Type any message or click **Slide 14: "Happy Valentine's Day"**, watch Alice encrypt character-by-character using Slide 16's \`a=00..z=25\` table, see what **Eve** intercepts, and slide Bob's **Decryption Key** to see what happens when keys don't match!`,
        bodyBn: `### বাস্তব জীবনে ক্রিপ্টোগ্রাফির অবদান
- **ই-কমার্স ও অনলাইন ব্যাংকিং:** এনক্রিপ্টেড নেটওয়ার্কে ক্রেডিট কার্ড ব্যবহার করা অনেক সময় রেস্তোরাঁয় কাগজের রসিদ দেওয়ার চেয়েও নিরাপদ!
- **ই-মেইল ও ডিজিটাল স্বাক্ষর:** কাগজের চুক্তিতে স্বাক্ষরের পরও কেউ লেখা বদলাতে পারে, কিন্তু ডিজিটাল স্বাক্ষর পুরো ডকুমেন্টের সাথে গাণিতিকভাবে বাঁধা—একটি কমা বদলালেও স্বাক্ষর বাতিল হয়ে যায়!
- **স্যাটেলাইট টিভি ও মোবাইল ফোন:** স্যাটেলাইট সিগন্যাল সবার ছাদেই পড়ে, কিন্তু কেবল টাকা পরিশোধ করা গ্রাহকদের রিসিভারে থাকা ডিক্রিপশন চিপ ("unscrambler") ছবিটি খুলে দেখাতে পারে।

### সুবিধা ও অসুবিধা
- **সুবিধা:** গোপনীয়তা রক্ষা করে, কী ছাড়া কেউ পড়তে পারে না।
- **অসুবিধা:** এনক্রিপশনে প্রসেসরের বেশি সময় ও শক্তি লাগে; **মূল কী হারিয়ে গেলে তথ্য চিরতরে অউদ্ধারযোগ্য হয়ে যায়**; এবং অপরাধীরাও কখনো কখনো গোপন যোগাযোগে এর অপব্যবহার করে।`,
      },
    ],
    interactiveType: 'module8-cipher-pipeline',
  },

  // ========================================================
  // LESSON 42: Traditional Symmetric Ciphers: Substitution vs. Transposition
  // ========================================================
  {
    id: 'cb-traditional-ciphers-substitution-transposition',
    track: 'computer-basics',
    order: 42,
    difficulty: 'Beginner',
    estimatedMinutes: 14,
    title: {
      en: '42. Traditional Ciphers: Substitution (Swap Letters) vs. Transposition (Shuffle Positions)',
      bn: '৪২. ঐতিহ্যবাহী সাইফার: সাবস্টিটিউশন (অক্ষর বদল) বনাম ট্রান্সপজিশন (অবস্থান বদল)',
    },
    subtitle: {
      en: 'Julius Caesar shifts, monoalphabetic vs polyalphabetic ciphers, keyless & columnar transposition, and how cryptanalysts crack them.',
      bn: 'সিজার সাইফার, মনোআলফাবেটিক বনাম পলিআলফাবেটিক, কলামনার ট্রান্সপজিশন এবং ফ্রিকোয়েন্সি অ্যানালাইসিস।',
    },
    keyTakeaways: [
      'Traditional (Conventional) cryptography operates on characters using the human brain or manual mechanical rules.',
      'Information can be scrambled in 2 classic ways (Slide 4 Q9 & Slide 45): (1) Substitution and (2) Transposition.',
      'Substitution Ciphers replace one symbol with another (e.g., A→D, T→Z, 3→7, 2→6; "go back" shifted +1 right → "hp cbdl", -1 left → "fn azbj").',
      'Substitution categories: Monoalphabetic (same letter always maps to same ciphertext symbol) vs. Polyalphabetic (mapping changes per position).',
      'Transposition Ciphers NEVER replace symbols—they change character locations (e.g., "hello" → "elhol", "Happy Valentine\'s Day" → "Pyaph Tniv\'saelne Yda").',
      '3 Transposition types: Keyless Transposition, Keyed Transposition, and Keyed Columnar Transposition.',
    ],
    keyTakeawaysBn: [
      'ঐতিহ্যবাহী ক্রিপ্টোগ্রাফি মূলত অক্ষর-ভিত্তিক (Character-oriented) এবং মানুষের মস্তিষ্ক বা সাধারণ নিয়মে তৈরি।',
      'তথ্য গোপন করার ২টি প্রাচীন উপায়: (১) সাবস্টিটিউশন (Substitution) এবং (২) ট্রান্সপজিশন (Transposition)।',
      'সাবস্টিটিউশন সাইফারে একটি প্রতীকের বদলে অন্য প্রতীক বসানো হয় (যেমন: "go back" ১ ঘর ডানে সরালে "hp cbdl", ১ ঘর বামে সরালে "fn azbj")।',
      'সাবস্টিটিউশন ২ প্রকার: মনোআলফাবেটিক (এক অক্ষরের জন্য সর্বদা একই সংকেত) ও পলিআলফাবেটিক (অবস্থানভেদে সংকেত বদলায়)।',
      'ট্রান্সপজিশন সাইফারে অক্ষর একই থাকে, শুধু তাদের অবস্থান অদলবদল করা হয় (যেমন: "hello" হয়ে যায় "elhol")।',
      'ট্রান্সপজিশন ৩ প্রকার: কি-বিহীন (Keyless), কি-যুক্ত (Keyed) এবং কলামনার ট্রান্সপজিশন।',
    ],
    contentSections: [
      {
        heading: 'Two Classic Ways to Hide a Message (Substitution vs. Transposition)',
        headingBn: 'বার্তা গোপন করার দুটি প্রাচীন জাদু: প্রতিস্থাপন বনাম স্থানান্তর',
        bodyEn: `Before electronic computers existed, spies, emperors (like **Julius Caesar**), and armies scrambled text with pencil and paper using just **two fundamental tricks**:

> **Kitchen Analogy:**
> - **Substitution Cipher** = Replacing every ingredient with a disguised one (*replace apples with oranges, sugar with honey*—the recipe slots stay in place, only the symbols change!).
> - **Transposition Cipher** = Keeping the exact same ingredients, just tossing them into a blender so their positions scramble (*"hello"* becomes *"elhol"*—every letter \`h, e, l, l, o\` is still there, just reordered!).

### 1. Substitution Ciphers (Replacing Symbols)
- Swaps each character or digit with a replacement symbol: e.g. \`A → D\`, \`T → Z\`, \`3 → 7\`, \`2 → 6\`.
- **Slide 4 Worked Examples:**
  - Shift **\`"go back"\` 1 character RIGHT (+1):** \`g→h\`, \`o→p\`, \`b→c\`, \`a→b\`, \`c→d\`, \`k→l\` = **\`"hp cbdl"\`**!
  - Shift **\`"go back"\` 1 character LEFT (-1):** \`g→f\`, \`o→n\`, \`b→a\`, \`a→z\` *(wraps around!)*, \`c→b\`, \`k→j\` = **\`"fn azbj"\`**!
- **Two Subtypes:**
  - **Monoalphabetic Cipher:** One fixed rule across the whole message (if \`e\` maps to \`X\`, *every* \`e\` becomes \`X\`).
  - **Polyalphabetic Cipher:** Uses multiple shifting rules depending on position, hiding repeated letter patterns!`,
        bodyBn: `কম্পিউটার আবিষ্কারের আগে সম্রাট **জুলিয়াস সিজার** এবং গুপ্তচরেরা কাগজ-কলমে মূলত **২টি কৌশলে** লেখা গোপন করতেন:

> **সহজ উপমা:**
> - **সাবস্টিটিউশন (প্রতিস্থাপন):** ক্লাসের প্রতিটি ছাত্রের নামের বদলে একটি গোপন কোড নাম রাখা (যেমন: A-র বদলে D, 3-এর বদলে 7)।
> - **ট্রান্সপজিশন (স্থানান্তর):** ছাত্ররা নিজেরাই থাকে, শুধু তাদের বসার বেঞ্চের জায়গা এলোমেলো করে দেওয়া (যেমন: \`"hello"\` অক্ষরগুলো জায়গা বদলে হয়ে যায় \`"elhol"\`)!

### ১. সাবস্টিটিউশন সাইফার (Substitution Cipher)
- **স্লাইড ৪-এর উদাহরণ:** \`"go back"\` শব্দটিকে—
  - ১ অক্ষর ডানে (+1) সরালে হয়: **\`"hp cbdl"\`**
  - ১ অক্ষর বামে (-1) সরালে হয়: **\`"fn azbj"\`**
- **২টি প্রকারভেদ:** **মনোআলফাবেটিক** (পুরো বার্তায় এক অক্ষরের বদলে সবসময় একই সংকেত বসে) এবং **পলিআলফাবেটিক** (অবস্থান অনুযায়ী সংকেত বদলায়)।`,
      },
      {
        heading: '2. Transposition Ciphers & Why Traditional Ciphers Fell to Cryptanalysis',
        headingBn: '২. ট্রান্সপজিশন সাইফার এবং কেন প্রাচীন কোড সহজে ভেঙে যেত',
        bodyEn: `### Transposition Ciphers (Rearranging Positions)
In a transposition cipher, a symbol from position 1 may jump to position 9, while position 8 jumps to position 1!
- **Slide 45 Example:** \`"hello"\` → **\`"elhol"\`**
- **Slide 14 Example:** \`"Happy Valentine's Day"\` → **\`"Pyaph Tniv'saelne Yda"\`**
- **Three Varieties of Transposition Ciphers:**
  1. **Keyless Transposition:** Fixed rearrangement pattern (e.g., writing text diagonally on a rail fence or reversing pairs).
  2. **Keyed Transposition:** Uses a secret permutation key deciding which position moves where (e.g., \`[2, 3, 1, 5, 4]\`).
  3. **Keyed Columnar Transposition:** Writes plaintext row-by-row into a grid, then reads columns out in an order dictated by a secret numeric key!

### Why Did Cryptanalysis Break Monoalphabetic Ciphers?
In English, letters don't appear equally—\`E\`, \`T\`, \`A\`, and \`O\` appear far more often than \`Z\` or \`Q\`! If \`E\` always encrypts to \`Q\`, then \`Q\` becomes the tallest bar in a cryptanalyst's frequency chart, letting codebreakers crack a simple monoalphabetic cipher in minutes!

**Try the Lab Above:** Switch between **1. Substitution** (test \`"go back"\` with +1 / -1 shifts and watch the live Frequency Bar Chart reveal letter leaks!) and **2. Transposition** (watch \`"hello"\` shuffle tiles and inspect the Columnar Grid!).`,
        bodyBn: `### ২. ট্রান্সপজিশন সাইফার (স্থানান্তর)
এখানে অক্ষরের রূপ বদলায় না—শুধু অবস্থান বদলায়! যেমন \`"hello"\` হয়ে যায় **\`"elhol"\`** এবং \`"Happy Valentine's Day"\` হয়ে যায় **\`"Pyaph Tniv'saelne Yda"\`**!
- **৩টি ধরণ:** ১. কি-বিহীন (Keyless), ২. কি-যুক্ত (Keyed) এবং ৩. **কলামনার ট্রান্সপজিশন (Columnar Transposition)**—যেখানে টেবিলের সারিতে লেখা ভরে গোপন ক্রম অনুসারে কলাম ধরে পড়া হয়।

### ক্রিপ্ট্যানালাইসিসে কেন মনোআলফাবেটিক সাইফার হেরে যায়?
ইংরেজিতে \`E\`, \`T\`, \`A\` অক্ষরগুলো বারবার আসে। মনোআলফাবেটিক কোডে \`E\`-এর বদলে সবসময় একই সংকেত বসলে ফ্রিকোয়েন্সি চার্ট গুণেই কোড ভেঙে ফেলা যায়!`,
      },
    ],
    interactiveType: 'module8-classical-ciphers',
  },

  // ========================================================
  // LESSON 43: Modern Bit-Oriented Ciphers: Stream (XOR) & Block Ciphers
  // ========================================================
  {
    id: 'cb-modern-stream-and-block-ciphers',
    track: 'computer-basics',
    order: 43,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '43. Modern Bit-Oriented Ciphers: Stream Ciphers (XOR) & Block Ciphers (Padding)',
      bn: '৪৩. আধুনিক বিট-ভিত্তিক সাইফার: স্ট্রিম সাইফার (XOR) ও ব্লক সাইফার (Padding)',
    },
    subtitle: {
      en: 'Why modern computers encrypt binary bitstreams instead of alphabet letters, XOR stream math, and 64–512 bit block padding.',
      bn: 'অক্ষরের বদলে বাইনারি বিট এনক্রিপশন কেন দরকার, স্ট্রিম সাইফারে XOR-এর জাদু ও ব্লক সাইফারে প্যাডিং।',
    },
    keyTakeaways: [
      'Traditional ciphers were character-oriented, but modern computers encrypt numbers, images, audio, and video—so everything is converted into a stream of binary bits (0s and 1s).',
      'Mixing a much larger collection of bits dramatically boosts security compared to swapping 26 alphabet letters.',
      'Stream Ciphers encrypt and decrypt 1 bit (or 1 character) at a time using XOR (Exclusive-OR) with a Keystream.',
      'XOR is its own exact inverse: (Plaintext ⊕ Keystream) = Ciphertext, and (Ciphertext ⊕ Keystream) = original Plaintext!',
      'Block Ciphers encrypt/decrypt an entire n-bit block together (commonly n = 64, 128, 256, or 512 bits) using the same secret key.',
      'If a message is not an exact multiple of n bits, Padding must be appended to fill the final block (e.g., "self" → "selfXend").',
    ],
    keyTakeawaysBn: [
      'আধুনিক যুগে আমরা কেবল টেক্সট নয়—ছবি, অডিও, ভিডিও এবং সংখ্যা পাঠাই; তাই সব ডাটাকে বাইনারি বিটের (০ ও ১) স্ট্রিমে রূপান্তর করে এনক্রিপ্ট করা হয়।',
      'বিটের বিশাল সমষ্টিকে মিশিয়ে ফেলায় ২৬ অক্ষরের তুলনায় নিরাপত্তা বহুগুণ বেড়ে যায়।',
      'স্ট্রিম সাইফার (Stream Cipher) একবারে মাত্র ১টি বিট বা ১টি অক্ষর নিয়ে কী-স্ট্রিমের সাথে XOR অপারেশন চালায়।',
      'XOR নিজেই নিজের বিপরীত: প্লেইনটেক্সট ⊕ কী-স্ট্রিম = সাইফারটেক্সট, আর সাইফারটেক্সট ⊕ একই কী-স্ট্রিম = আসল প্লেইনটেক্সট!',
      'ব্লক সাইফার (Block Cipher) পুরো n-বিটের একটি দল (সাধারণত ৬৪, ১২৮, ২৫৬ বা ৫১২ বিট) একসাথে এনক্রিপ্ট করে।',
      'শেষ ব্লকটি পুরোপুরি পূর্ণ না হলে বাড়তি ডাটা বা প্যাডিং (Padding) যোগ করে ব্লকের মাপ সমান করা হয়।',
    ],
    contentSections: [
      {
        heading: 'From Letters to Bits: Why Modern Computers Need Bit-Oriented Ciphers',
        headingBn: 'অক্ষর থেকে বিট: আধুনিক কম্পিউটার কেন বিট-ভিত্তিক সাইফার ব্যবহার করে?',
        bodyEn: `> **The Multimedia Problem (Slide 46):** Caesar shifted letters \`A–Z\`. Great for a Latin poem—completely useless if you want to encrypt a **selfie PNG, an MP3 song, a bank balance integer, or a 4K MP4 video**! Inside computer memory, *all* of those are simply streams of **\`0\`s and \`1\`s (bits)**.

Converting media into a giant bitstream doesn't just make every file type encryptable—**mixing a huge collection of bits also makes the cipher vastly harder to crack**! Modern symmetric cryptography splits into two bit-level families: **Stream Ciphers** and **Block Ciphers**.`,
        bodyBn: `> **মাল্টিমিডিয়া সমস্যা:** প্রাচীন সাইফার শুধু \`A–Z\` বর্ণমালা নিয়ে কাজ করত। কিন্তু আজকের দিনে আপনি একটি **ছবি, এমপিথ্রি গান, ব্যাংকের হিসাব কিংবা ভিডিও কল** এনক্রিপ্ট করতে চাইলে অক্ষর বদলে কাজ হবে না! কম্পিউটারের ভেতরে সবকিছুই কেবল **\`0\` এবং \`1\`-এর বিটস্ট্রিম**। তাই আধুনিক সাইফার সরাসরি বিটের ওপর কাজ করে, যা নিরাপত্তাও অনেক বাড়িয়ে দেয়।`,
      },
      {
        heading: '1. Stream Ciphers: Encrypting 1 Bit at a Time with XOR (Slide 47)',
        headingBn: '১. স্ট্রিম সাইফার: XOR দিয়ে প্রতিবারে ১ বিট এনক্রিপশন ও ডিক্রিপশন',
        bodyEn: `A **Stream Cipher** encrypts and decrypts **a single bit (or character) at a time**, combining each plaintext bit with a matching keystream bit using the **Exclusive-OR (\`XOR\` / \`⊕\`)** gate:
- **XOR Rule:** Same bits (\`0⊕0\` or \`1⊕1\`) → **\`0\`** · Different bits (\`0⊕1\` or \`1⊕0\`) → **\`1\`**.
- **Magic Property:** Applying XOR *twice* with the exact same key cancels out completely, restoring your original bit!

### Worked Slide 47 Example (Periodic Keystream \`'10'\` Repeating)
\`\`\`text
Encryption (Plaintext ⊕ Keystream):
  Plaintext  : 10011011110100001
  Keystream  : 10101010101010101   (periodic '10' repeating)
  Ciphertext : 00110001011110100

Decryption (Ciphertext ⊕ SAME Keystream):
  Ciphertext : 00110001011110100
  Keystream  : 10101010101010101
  Recovered  : 10011011110100001   (100% Exact Match!)
\`\`\``,
        bodyBn: `**স্ট্রিম সাইফার** একবারে মাত্র **একটি বিট** নিয়ে কী-স্ট্রিমের সাথে **XOR (\`⊕\`)** করে:
- **XOR নিয়ম:** দুটি বিট এক হলে \`0\`, ভিন্ন হলে \`1\`। সবচেয়ে মজার হলো, সাইফারটেক্সটের সাথে *একই* কী-স্ট্রিম দিয়ে আবার XOR করলেই আসল বিট ফিরে আসে!

\`\`\`text
এনক্রিপশন:
  Plaintext  : 10011011110100001
  Keystream  : 10101010101010101
  Ciphertext : 00110001011110100

ডিক্রিপশন (আবার একই কী-স্ট্রিম দিয়ে XOR):
  Ciphertext : 00110001011110100
  Keystream  : 10101010101010101
  Plaintext  : 10011011110100001
\`\`\``,
      },
      {
        heading: '2. Block Ciphers: Fixed n-Bit Chunks & The Padding Rule (Slide 48)',
        headingBn: '২. ব্লক সাইফার: নির্দিষ্ট ব্লকে ভাগ করা এবং প্যাডিংয়ের নিয়ম',
        bodyEn: `A **Block Cipher** encrypts an entire **\`n\`-bit chunk** together at once using the same secret key. Common block sizes are **\`64\`, \`128\`, \`256\`, or \`512\` bits**.
- **What if the message isn't an exact multiple of \`n\`?** **Padding** must be added to fill the last block completely!

### Worked Slide 48 Example (8-Character Blocks + Padding + Block Reversal)
\`\`\`text
Original Plaintext : The only thing we have to fear is fear itself
Modified Plaintext : Theonlythingwehavetofearisfearitself
8-Char Blocks      : [Theonlyt] [hingweha] [vetofear] [isfearit] [selfXend]  <-- 'Xend' padded!
Reverse Each Block : [tylnoehT] [ahewgnih] [raefotev] [tiraefsi] [dneXfles]
Final Ciphertext   : tylnoehTahewgnihraefotevtiraefsidneXfles
\`\`\`

**Try the Lab Above:** Animate Slide 47's **Stream XOR** bit-by-bit (then flip to **Decrypt mode** to verify XOR restores the exact bits!), and switch to **Block & Padding** to inspect Slide 48's \`selfXend\` padding live!`,
        bodyBn: `**ব্লক সাইফার** পুরো ডাটাকে সমান মাপের **\`n\`-বিট ব্লকে** (যেমন **৬৪, ১২৮, ২৫৬ বা ৫১২ বিট**) ভাগ করে একসাথে এনক্রিপ্ট করে। শেষ ব্লকটি ছোট হলে **প্যাডিং (Padding)** যোগ করে মাপ ঠিক করা হয়:

\`\`\`text
মূল বার্তা      : The only thing we have to fear is fear itself
স্পেস বাদ দিয়ে : Theonlythingwehavetofearisfearitself
৮ অক্ষরের ব্লক : [Theonlyt] [hingweha] [vetofear] [isfearit] [selfXend]  <-- শেষে 'Xend' প্যাডিং!
উল্টে দিয়ে     : [tylnoehT] [ahewgnih] [raefotev] [tiraefsi] [dneXfles]
চূড়ান্ত কোড   : tylnoehTahewgnihraefotevtiraefsidneXfles
\`\`\``,
      },
    ],
    interactiveType: 'module8-stream-block',
  },

  // ========================================================
  // LESSON 44: Symmetric-Key vs. Asymmetric-Key & Three-Pass Protocol
  // ========================================================
  {
    id: 'cb-symmetric-vs-asymmetric-cryptography',
    track: 'computer-basics',
    order: 44,
    difficulty: 'Intermediate',
    estimatedMinutes: 18,
    title: {
      en: '44. Symmetric vs. Asymmetric Cryptography & The Three-Pass Protocol',
      bn: '৪৪. সিমেট্রিক বনাম অ্যাসিমেট্রিক ক্রিপ্টোগ্রাফি এবং থ্রি-পাস প্রোটোকল',
    },
    subtitle: {
      en: 'Shared secret key (EK = DK) & the n(n−1)/2 key crisis vs. open-padlock public/private keys (EK ≠ DK), digital signatures & 3-pass exchange.',
      bn: 'একই চাবির সমস্যা ও n(n-1)/2 সূত্র বনাম পাবলিক/প্রাইভেট তালা, ডিজিটাল স্বাক্ষর ও চাবি-বিহীন থ্রি-পাস প্রোটোকল।',
    },
    keyTakeaways: [
      'Symmetric-Key (Secret-Key) uses the SAME key for encryption & decryption (EK = DK) and relies on "sharing secrecy".',
      'Key Distribution Problem: Symmetric keys must be shared via face-to-face meeting, trusted third party (e.g., David), or encrypted envelope; a group of n users needs n(n−1)/2 shared keys!',
      'Asymmetric-Key (Public-Key, mid-1970s) uses TWO mathematically related keys (EK ≠ DK): an open Public Key and a secret Private Key ("personal secrecy").',
      'Confidentiality Mode (Slide 31): Sender encrypts with Receiver’s Public Key → ONLY Receiver’s Private Key decrypts.',
      'Authenticity / Signature Mode (Slide 32): Sender encrypts/signs with Sender’s Private Key → anyone verifies with Sender’s Public Key (proving Authenticity + Non-repudiation!).',
      'Three-Pass Protocol (Slide 36): Sends a locked box back and forth adding/removing padlocks so ZERO keys ever travel over the network.',
    ],
    keyTakeawaysBn: [
      'সিমেট্রিক-কী ক্রিপ্টোগ্রাফিতে এনক্রিপশন ও ডিক্রিপশনে একই গোপন চাবি (EK = DK) ব্যবহৃত হয় ("শেয়ার্ড সিক্রেসি")।',
      'চাবি বিতরণের সংকট: n জন মানুষের মধ্যে নিরাপদে কথা বলতে n(n-1)/2 টি চাবি লাগে এবং চাবি গোপনে পৌঁছে দেওয়া কঠিন।',
      'অ্যাসিমেট্রিক-কী (১৯৭০-এর দশক) ব্যবস্থায় ২টি চাবি থাকে (EK ≠ DK): সবার জন্য উন্মুক্ত পাবলিক কী এবং কেবল মালিকের প্রাইভেট কী।',
      'গোপনীয়তা মোড: প্রেরক প্রাপকের পাবলিক কী দিয়ে লক করে → কেবল প্রাপকের প্রাইভেট কী দিয়ে খোলা যায়।',
      'পরিচয় যাচাই / ডিজিটাল স্বাক্ষর মোড: প্রেরক নিজের প্রাইভেট কী দিয়ে সাইন করে → সবাই প্রেরকের পাবলিক কী দিয়ে সত্যতা যাচাই করে।',
      'থ্রি-পাস প্রোটোকল: নেটওয়ার্ক দিয়ে কোনো চাবি না পাঠিয়েই দুটি তালা লাগানো-খোলার মাধ্যমে নিরাপদ তথ্য বিনিময় সম্ভব!',
    ],
    contentSections: [
      {
        heading: 'Symmetric-Key Cryptography: The Shared Padlock & The n(n−1)/2 Crisis',
        headingBn: 'সিমেট্রিক-কী ক্রিপ্টোগ্রাফি: এক চাবির উপমা ও চাবি বিতরণের সংকট',
        bodyEn: `For over **2,000 years** (used by **Julius Caesar**, **German U-Boat commanders**, and modern **DES/AES**), cryptography relied on **Symmetric-Key (Single-Key)** systems where **\`EK = DK\`**: the exact same **Shared Secret Key** encrypts and decrypts.

> **Postal Analogy (Slide 24):** Alice puts her secret letter in a box, snaps a padlock shut using **her key**, and mails the box to Bob. Bob unlocks it with an **identical duplicate copy of Alice's key** and locks his reply with the same padlock!

### Why Symmetric Key Is Fast—Yet Creates Two Headaches (Slides 26 & 43)
- **Merits:** Simple, compact keys, easy to build in hardware, and **much faster** than asymmetric cryptography.
- **Demerit #1 (Key Delivery Trap):** Before Alice and Bob can exchange encrypted secrets online, *how do they safely hand Bob a copy of the key* without Eve stealing it?! They must either meet **face-to-face**, rely on a **trusted third party** (say David), or wrap it inside an older encrypted channel!
- **Demerit #2 (The \`n(n − 1) / 2\` Key Explosion):** If a business has 10 vendors, it needs **10 separate keys**; across a community of **\`n\`** people where everyone talks privately to everyone else, you need **\`n(n − 1) / 2\` keys** (for 10 people = **45 keys**; for 1,000 people = **499,500 keys**!). Plus, symmetric cryptography **cannot** provide digital signatures or non-repudiation because *both* sides hold the exact same key!`,
        bodyBn: `২,০০০ বছরেরও বেশি সময় ধরে (**জুলিয়াস সিজার** থেকে শুরু করে দ্বিতীয় বিশ্বযুদ্ধ ও আধুনিক **DES/AES**) সিমেট্রিক-কী পদ্ধতি ব্যবহৃত হচ্ছে, যেখানে এনক্রিপশন ও ডিক্রিপশনে **একই গোপন চাবি (\`EK = DK\`)** লাগে।

> **পোস্টাল উপমা:** অ্যালিস একটি বাক্সে চিঠি ভরে তালা লাগিয়ে ববকে পাঠায়। ববের কাছে আগে থেকেই সেই তালার হুবহু **একটি ডুপ্লিকেট চাবি** থাকতে হবে যাতে সে বাক্স খুলতে পারে!

### সুবিধা বনাম বড় দুটি অসুবিধা
- **সুবিধা:** অত্যন্ত দ্রুতগতির, সহজ এবং ছোট কী-তে কাজ করে।
- **অসুবিধা ১ (চাবি পাঠানো):** অনলাইনে কথা বলার আগে নিরাপদে ববের হাতে চাবিটি পৌঁছানো কঠিন (মুখোমুখি দেখা বা বিশ্বস্ত তৃতীয় পক্ষ ডেভিডের সাহায্য লাগে)।
- **অসুবিধা ২ (চাবির বিস্ফোরণ):** \`n\` জন মানুষের জন্য **\`n(n − 1) / 2\`** টি আলাদা চাবি লাগে (১০ জনে ৪৫টি, ১০০ জনে ৪,৯৫০টি!)। এছাড়া দুজনের কাছেই একই চাবি থাকায় এটি **ডিজিটাল স্বাক্ষর** সমর্থন করে না!`,
      },
      {
        heading: 'Asymmetric-Key Breakthrough: Open Padlocks & Two Powerful Modes',
        headingBn: 'অ্যাসিমেট্রিক-কী বিপ্লব: উন্মুক্ত তালা ও ব্যবহারের ২টি শক্তিশালী মোড',
        bodyEn: `In the **mid-1970s**, mathematicians solved the key-distribution nightmare with **Asymmetric-Key (Public-Key) Cryptography** (**\`EK ≠ DK\`**), based on **personal secrecy**! Every person owns **2 mathematically linked keys**:
1. **Public Key (Open Padlock):** Shared freely with the entire world!
2. **Private Key (Secret Key):** Kept strictly secret by its owner alone!

> **Open Padlock Analogy (Slide 29):** Bob mails his **open (unlocked) padlock** to Alice through regular mail while keeping his **unlocking key safely in his pocket**. Alice puts her secret in a box, snaps **Bob's open padlock** shut (anyone can snap an open padlock shut!), and sends it back. Now ONLY Bob's secret Private Key can unlock it!

### Two Ways to Use Public-Private Key Pairs (Slides 30–32)
1. **Mode 1 — Message Confidentiality (Rassel → Ellen):**
   - Rassel locks the message with **Ellen's Public Key**.
   - Even if Eve intercepts it and knows Ellen's public key, she **cannot unlock it**! Only **Ellen's Private Key** can decrypt!
2. **Mode 2 — Authenticity & Digital Signatures (Vendor ↔ Rassel):**
   - Sender encrypts/signs using **Sender's OWN Private Key**.
   - **Anyone** can decrypt/verify with **Sender's Public Key**—proving 100% that *only* the true Private Key holder could have created it! (Delivers **Authentication** + **Non-repudiation**!).

### Bonus Clever Trick: The Three-Pass Protocol (Slide 36)
What if you want to send secrets across an insecure channel with **ZERO keys sent over the network**?
- **Pass 1:** Alice puts secret in a box locked with **Alice's padlock** → sends to Bob.
- **Pass 2:** Bob adds **Bob's padlock** alongside Alice's → sends back to Alice.
- **Pass 3:** Alice removes **Alice's padlock** → sends back to Bob. Now Bob removes **Bob's padlock** and opens the box!`,
        bodyBn: `১৯৭০-এর দশকের মাঝামাঝি গণিতবিদেরা চাবি পাঠানোর সমস্যার সমাধান করেন **অ্যাসিমেট্রিক বা পাবলিক-কী ক্রিপ্টোগ্রাফি (\`EK ≠ DK\`)** উদ্ভাবনের মাধ্যমে। এখানে প্রত্যেকের ২টি চাবি থাকে: **পাবলিক কী** (সবাইকে দেওয়া যায়) ও **প্রাইভেট কী** (কেবল মালিকের গোপন)।

> **খোলা তালার উপমা:** বব তার **খোলা তালাটি (Public Key)** ডাকযোগে অ্যালিসকে পাঠিয়ে দেয়, আর তালার চাবিটা নিজের পকেটে রাখে। অ্যালিস বাক্সে চিঠি ভরে ববের তালাটি চাপ দিয়ে আটকে ফেরত পাঠায়—এখন কেবল ববের পকেটের **প্রাইভেট কী** দিয়েই তা খোলা যাবে!

### অ্যাসিমেট্রিক কী ব্যবহারের ২টি পদ্ধতি
১. **গোপনীয়তা (Confidentiality):** প্রেরক **প্রাপকের পাবলিক কী** দিয়ে লক করে → কেবল **প্রাপকের প্রাইভেট কী** দিয়ে খোলা যায়।
২. **পরিচয় যাচাই ও ডিজিটাল স্বাক্ষর (Authenticity):** প্রেরক **নিজের প্রাইভেট কী** দিয়ে স্বাক্ষর করে → যে কেউ **প্রেরকের পাবলিক কী** দিয়ে নিশ্চিত হয় যে বার্তাটি সত্যিই প্রেরকের কাছ থেকেই এসেছে!

### থ্রি-পাস প্রোটোকল (কোনো চাবি ছাড়াই আদান-প্রদান)
অ্যালিস নিজের তালা লাগিয়ে বাক্স ববকে পাঠায় → বব তার ওপর নিজের আরেকটি তালা লাগিয়ে ফেরত পাঠায় → অ্যালিস নিজের তালা খুলে ববকে পাঠায় → বব নিজের তালা খুলে বার্তা পড়ে!`,
      },
      {
        heading: 'Master Exam Comparison: Symmetric vs. Asymmetric Cryptography (Slides 33–35)',
        headingBn: 'পরীক্ষার পূর্ণাঙ্গ তুলনা ছক: সিমেট্রিক বনাম অ্যাসিমেট্রিক ক্রিপ্টোগ্রাফি',
        bodyEn: `| Comparison Point | Symmetric-Key Cryptography | Asymmetric-Key Cryptography |
| :--- | :--- | :--- |
| **Invention Era** | 2,000+ years ago (primitive forms) | Mid-1970s |
| **Keys Used** | **1** shared secret key (\`EK = DK\`) | **2** keys: 1 public, 1 private (\`EK ≠ DK\`) |
| **Secrecy Model** | Based on **sharing secrecy** | Based on **personal secrecy** |
| **Key Length** | Shorter keys (e.g., 128–256 bits) | Longer keys (e.g., 1024–2048+ bits) |
| **Key Distribution** | Difficult (must protect shared key) | Easy (public key is openly shared) |
| **Keys for \`n\` People** | \`n(n − 1) / 2\` shared secrets | Only \`n\` personal key pairs |
| **Digital Signature & Non-repudiation** | **No** (both hold same key) | **Yes** |
| **Data Nature & Algorithm** | Symbols/characters/bits via substitution & permutation | Numbers via mathematical functions |
| **Speed** | **Faster** (easy hardware speed) | **Slower** (heavy math computation) |

**Try the Lab Above:** Slide the **Community Size (\`n\`)** to watch \`n(n−1)/2\` explode, switch between **Confidentiality** vs. **Digital Signature** padlocks, and step through the **Three-Pass Protocol**!`,
        bodyBn: `| তুলনার বিষয় | সিমেট্রিক-কী ক্রিপ্টোগ্রাফি | অ্যাসিমেট্রিক-কী ক্রিপ্টোগ্রাফি |
| :--- | :--- | :--- |
| **আবিষ্কারের সময়** | ২,০০০+ বছর আগে | ১৯৭০-এর দশকের মাঝামাঝি |
| **চাবির সংখ্যা** | **১টি** শেয়ার্ড গোপন চাবি | **২টি** (১টি পাবলিক + ১টি প্রাইভেট) |
| **গোপনীয়তার ভিত্তি** | **শেয়ার্ড সিক্রেসি** | **ব্যক্তিগত সিক্রেসি** |
| **চাবির দৈর্ঘ্য** | তুলনামূলক ছোট চাবি | বড় চাবি |
| **চাবি বিতরণ** | কঠিন | সহজ (পাবলিক কী উন্মুক্ত) |
| **\`n\` জনের জন্য চাবি** | \`n(n − 1) / 2\` টি শেয়ার্ড চাবি | মাত্র \`n\` জোড়া চাবি |
| **ডিজিটাল স্বাক্ষর ও অস্বীকৃতি রোধ** | **না** | **হ্যাঁ** |
| **কাজের গতি** | **অনেক দ্রুত** | **তুলনামূলক ধীর** |`,
      },
    ],
    interactiveType: 'module8-padlock-exchange',
  },

  // ========================================================
  // LESSON 45: Common Cryptosystems: RSA, DES, 3DES, IDEA, AES & Hybrid Crypto
  // ========================================================
  {
    id: 'cb-common-cryptosystems-rsa-des-3des-aes',
    track: 'computer-basics',
    order: 45,
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    title: {
      en: '45. Real Cryptosystems: RSA, DES, 3DES (E-D-E), IDEA, AES & Hybrid Encryption',
      bn: '৪৫. বাস্তব ক্রিপ্টোসিস্টেম: RSA, DES, 3DES, IDEA, AES ও হাইব্রিড এনক্রিপশন',
    },
    subtitle: {
      en: 'How real algorithms work in Windows, PGP, and banking, why 56-bit DES evolved into 168-bit 3DES & AES, and why symmetric + asymmetric coexist.',
      bn: '৫৬-বিট DES থেকে ১৬৮-বিট 3DES ও AES-এর বিবর্তন, RSA কী সাইজ এবং কেন বাস্তবে দুটি পদ্ধতিই একসাথে চলে।',
    },
    keyTakeaways: [
      'RSA (1978, MIT — Ron Rivest, Adi Shamir, Len Adleman) is the most famous public-key (asymmetric) algorithm; embedded in Windows, browsers, and TLS.',
      'RSA Key Sizes (Slide 37): 512-bit keys are weak/insecure, 768-bit were stronger (though vulnerable to top agencies), and 1024-bit+ (today 2048-bit+) provide strong protection. Other public-key systems: Rabin, ElGamal, ECC.',
      'DES (1974, IBM) was the first widely used commercial symmetric-key algorithm (56-bit effective key).',
      '3DES (Triple DES) hardens DES using three 56-bit keys (168-bit total): Encrypt (K1) → Decrypt (K2) → Encrypt (K3).',
      'IDEA (1991, Switzerland) uses a 128-bit key on 64-bit blocks and powered classic PGP email privacy; AES (Advanced Encryption Standard) is today\'s high-speed symmetric standard.',
      'Why both coexist (Slide 39): Asymmetric RSA/ECC handles authentication, digital signatures & secret-key exchange; fast Symmetric AES encrypts large bulk messages!',
    ],
    keyTakeawaysBn: [
      'RSA (১৯৭৮, এমআইটি—রিভেস্ট, শামির ও অ্যাডলম্যান) সবচেয়ে জনপ্রিয় অ্যাসিমেট্রিক/পাবলিক-কী অ্যালগরিদম; এর পাশাপাশি Rabin, ElGamal ও ECC রয়েছে।',
      'RSA কী সাইজ: ৫১২-বিট দুর্বল, ৭৬৮-বিট তুলনামূলক শক্তিশালী এবং ১০২৪-বিট বা তার বড় চাবি অত্যন্ত নিরাপদ।',
      'DES (১৯৭৪, আইবিএম) ছিল বাণিজ্যিকভাবে ব্যাপকভাবে ব্যবহৃত প্রথম সিমেট্রিক-কী অ্যালগরিদম।',
      '3DES (ট্রিপল ডিইএস) তিনটি ৫৬-বিট কী (মোট ১৬৮-বিট) ব্যবহার করে: প্রথম কী দিয়ে এনক্রিপ্ট → দ্বিতীয় দিয়ে ডিক্রিপ্ট → তৃতীয় দিয়ে আবার এনক্রিপ্ট!',
      'IDEA (১৯৯১, সুইজারল্যান্ড) ১২৮-বিট কী-তে ৬৪-বিট ব্লক এনক্রিপ্ট করত (পুরনো PGP-তে ব্যবহৃত); আর AES হলো আধুনিক দ্রুতগতির সিমেট্রিক স্ট্যান্ডার্ড।',
      'স্লাইড ৩৯-এর মূল শিক্ষা: অ্যাসিমেট্রিক ও সিমেট্রিক একে অপরের পরিপূরক—হাইব্রিড পদ্ধতিতে RSA চাবি বিনিময় করে এবং দ্রুতগতির AES বড় ডাটা এনক্রিপ্ট করে!',
    ],
    contentSections: [
      {
        heading: 'Famous Symmetric & Asymmetric Cryptosystems You Should Know (Slides 37–38)',
        headingBn: 'ইতিহাসের বিখ্যাত সিমেট্রিক ও অ্যাসিমেট্রিক অ্যালগরিদমসমূহ',
        bodyEn: `| Cryptosystem | Type & Year | Creators / Origin | Key Details & Real-World Role |
| :--- | :--- | :--- | :--- |
| **DES** | Symmetric (1974) | **IBM** | First commercially widespread symmetric cipher (56-bit effective key; eventually outgrown by faster CPUs). |
| **3DES (Triple DES)** | Symmetric | Hardened DES | Applies **3 × 56-bit keys (168-bit total)** in an **Encrypt → Decrypt → Encrypt (E-D-E)** pipeline on each block! |
| **IDEA** | Symmetric (1991) | **Switzerland** | **128-bit key** encrypting **64-bit blocks**; famously used in classic **PGP (Pretty Good Privacy)** software. |
| **AES** | Symmetric (Modern) | NIST Standard | Modern blazing-fast Advanced Encryption Standard securing Wi-Fi, SSDs, and HTTPS today. |
| **RSA** | Asymmetric (1978) | **Rivest, Shamir & Adleman (MIT)** | Most common public-key cipher (used in Windows, browsers). **512-bit** = weak; **768-bit** = stronger; **1024-bit+** = far safer! *(Other public-key algorithms: **Rabin, ElGamal, Elliptic Curve ECC**).* |`,
        bodyBn: `| অ্যালগরিদম | ধরণ ও সাল | উদ্ভাবক / উৎস | মূল বৈশিষ্ট্য ও ব্যবহার |
| :--- | :--- | :--- | :--- |
| **DES** | সিমেট্রিক (১৯৭৪) | **আইবিএম (IBM)** | প্রথম বাণিজ্যিকভাবে বহুল ব্যবহৃত প্রাইভেট-কী অ্যালগরিদম। |
| **3DES** | সিমেট্রিক | শক্তিশালী DES | তিনটি ৫৬-বিট কী (**মোট ১৬৮-বিট**) দিয়ে প্রতি ব্লকে **এনক্রিপ্ট → ডিক্রিপ্ট → এনক্রিপ্ট** চালায়। |
| **IDEA** | সিমেট্রিক (১৯৯১) | **সুইজারল্যান্ড** | ১২৮-বিট কী ও ৬৪-বিট ব্লক; জনপ্রিয় **PGP** ই-মেইল নিরাপত্তায় ব্যবহৃত হতো। |
| **AES** | সিমেট্রিক (আধুনিক) | আধুনিক স্ট্যান্ডার্ড | অত্যন্ত দ্রুত ও সুরক্ষিত; ওয়াইফাই, হার্ডডিস্ক ও HTTPS-এ ব্যবহৃত হয়। |
| **RSA** | অ্যাসিমেট্রিক (১৯৭৮) | **রিভেস্ট, শামির, অ্যাডলম্যান (MIT)** | সবচেয়ে পরিচিত পাবলিক-কী অ্যালগরিদম (৫১২-বিট দুর্বল, ৭৬৮ ও ১০২৪+ বিট অনেক নিরাপদ)। এছাড়া Rabin, ElGamal ও ECC রয়েছে। |`,
      },
      {
        heading: 'The Big Misconception: Why Asymmetric Did NOT Kill Symmetric (Slide 39)',
        headingBn: 'একটি বড় ভুল ধারণা: অ্যাসিমেট্রিক কি সিমেট্রিককে বাতিল করে দিয়েছে?',
        bodyEn: `> **Key Insight (Slide 39):** Beginners often assume: *"Asymmetric public-key crypto is newer and solves key distribution—so why don't we throw away symmetric crypto?"* Because **asymmetric math is hundreds of times slower**! Encrypting a 2-hour HD movie with RSA would stall your laptop!

Instead, the Internet runs **both in parallel as a dream team (Hybrid Encryption)**:
1. **Asymmetric (RSA / ECC) goes first:** Authenticates the website, checks digital signatures, and safely delivers a tiny **session key**.
2. **Symmetric (AES) takes over:** Uses that shared session key to encrypt gigabytes of web pages, chats, and video at hardware speed!

**Try the Lab Above:** Click **Run Hybrid Handshake** to see RSA and AES team up, then switch to **3DES (E-D-E) & Key Sizes** to step through Triple DES and compare all 5 cryptosystems!`,
        bodyBn: `> **গুরুত্বপূর্ণ সত্য (স্লাইড ৩৯):** অনেকেই মনে করেন নতুন অ্যাসিমেট্রিক পদ্ধতি আসায় পুরনো সিমেট্রিক পদ্ধতির আর দরকার নেই। কিন্তু অ্যাসিমেট্রিক অ্যালগরিদমের বড় অংকের হিসাব করতে **অনেক বেশি সময় লাগে**! তাই বিশাল ফাইল বা ভিডিও এনক্রিপ্ট করতে এখনো সিমেট্রিক অপরিহার্য।

বাস্তব দুনিয়ায় দুটি পদ্ধতিই **হাইব্রিড (Hybrid)** হিসেবে একসাথে কাজ করে:
১. **অ্যাসিমেট্রিক (RSA/ECC):** প্রথমে পরিচয় যাচাই, ডিজিটাল স্বাক্ষর এবং নিরাপদে একটি ছোট **সেশন কী** বিনিময় করে।
২. **সিমেট্রিক (AES):** সেই চাবি ব্যবহার করে চোখের পলকে পুরো ওয়েবসাইট, চ্যাট ও ভিডিও এনক্রিপ্ট করে!`,
      },
    ],
    interactiveType: 'module8-cryptosystems',
  },

  // ========================================================
  // LESSON 46: Module 8 Checkpoint: Overview of Cryptography Assessment
  // ========================================================
  {
    id: 'cb-module8-cryptography-checkpoint',
    track: 'computer-basics',
    order: 46,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '46. Module 8 Checkpoint: Cryptography & Cipher Mastery Assessment',
      bn: '৪৬. মডিউল ৮ রিভিশন: ক্রিপ্টোগ্রাফি, সাইফার ও অ্যালগরিদম মূল্যায়ন',
    },
    subtitle: {
      en: 'Test all 49 slides of Web-101 Lecture 08 with interactive MCQs, cipher classification drills, and short-answer exam prep.',
      bn: 'ওয়েব-১০১ লেকচার ০৮-এর সমস্ত বিষয়ের ওপর MCQ কুইজ, সাইফার শ্রেণিবিভাগ অনুশীলন ও পরীক্ষার প্রশ্নোত্তর।',
    },
    keyTakeaways: [
      'Cryptography ("kryptos" = secret writing) protects Confidentiality, Integrity, Non-repudiation & Authentication across untrusted channels.',
      'Traditional ciphers use Substitution (symbol replacement, mono/polyalphabetic) and Transposition (position shuffling, keyless/keyed/columnar).',
      'Modern bit-oriented ciphers encrypt 0s and 1s via Stream Ciphers (XOR bit-by-bit) or Block Ciphers (64–512 bit blocks + padding).',
      'Symmetric (1 shared secret key, faster, n(n−1)/2 keys, DES/3DES/IDEA/AES) complements Asymmetric (public+private keys, n pairs, signatures, RSA/Rabin/ElGamal/ECC).',
      'Three-Pass Protocol exchanges secrets using double padlocks without sending any keys over the network.',
    ],
    keyTakeawaysBn: [
      'ক্রিপ্টোগ্রাফি (গ্রিক kryptos = গোপন লিখন) ৪টি নিরাপত্তা চাহিদা পূরণ করে: গোপনীয়তা, অখণ্ডতা, অস্বীকৃতি রোধ ও পরিচয় যাচাই।',
      'ঐতিহ্যবাহী সাইফার ২ প্রকার: সাবস্টিটিউশন (প্রতীক বদল) ও ট্রান্সপজিশন (অবস্থান বদল)।',
      'আধুনিক বিট-ভিত্তিক সাইফার: স্ট্রিম সাইফার (XOR দিয়ে ১ বিট করে) এবং ব্লক সাইফার (৬৪–৫১২ বিট ব্লক ও প্যাডিং)।',
      'সিমেট্রিক (১ চাবি, দ্রুত, n(n-1)/2 সূত্র, DES/3DES/IDEA/AES) এবং অ্যাসিমেট্রিক (২ চাবি, ডিজিটাল স্বাক্ষর, RSA/ECC) একসাথে কাজ করে।',
      'থ্রি-পাস প্রোটোকলে কোনো চাবি না পাঠিয়েই তালা লাগানো ও খোলার মাধ্যমে তথ্য বিনিময় হয়।',
    ],
    contentSections: [
      {
        heading: 'Module 8 Cryptography Summary Before Your Assessment',
        headingBn: 'মূল্যায়নের আগে মডিউল ৮-এর সংক্ষিপ্ত পুনরাবৃত্তি',
        bodyEn: `You have mastered all core concepts from **Web-101 Lecture File 08 (Overview of Cryptography)**:
- **Terminology & Pipeline:** Plaintext → Encryption Algorithm + Key → Ciphertext → Decryption Algorithm + Key → Plaintext, plus Cryptanalysis & Cryptology.
- **Classical vs. Modern Ciphers:** Shifting & replacing characters (\`"go back"\` → \`"hp cbdl"\` / \`"fn azbj"\`), shuffling positions (\`"hello"\` → \`"elhol"\`), bitwise **Stream XOR**, and **Block Padding** (\`"selfXend"\`).
- **Cryptosystems & Key Protocols:** Symmetric postal box & \`n(n−1)/2\` scaling vs. Asymmetric open padlocks (Confidentiality + Digital Signatures), **Three-Pass Protocol**, and how **RSA + AES/3DES/IDEA** work together in real software.

Complete the quiz and drills above to unlock your Module 8 completion XP!`,
        bodyBn: `আপনি **ওয়েব-১০১ লেকচার ফাইল ০৮ (Overview of Cryptography)**-এর সবকটি বিষয় সম্পন্ন করেছেন:
- **মৌলিক প্রক্রিয়া:** প্লেইনটেক্সট → এনক্রিপশন → সাইফারটেক্সট → ডিক্রিপশন, ক্রিপ্ট্যানালাইসিস ও ক্রিপ্টোলজি।
- **প্রাচীন ও আধুনিক সাইফার:** সাবস্টিটিউশন, ট্রান্সপজিশন, বিট-ভিত্তিক **Stream XOR** এবং **Block Padding**।
- **ক্রিপ্টোসিস্টেম:** সিমেট্রিক (\`n(n-1)/2\`), অ্যাসিমেট্রিক (পাবলিক ও প্রাইভেট তালা + ডিজিটাল স্বাক্ষর), থ্রি-পাস প্রোটোকল এবং **RSA, DES, 3DES, IDEA, AES**-এর বাস্তব সমন্বয়।

উপরের কুইজ ও অনুশীলন শেষ করে মডিউল ৮-এর XP অর্জন করুন!`,
      },
    ],
    interactiveType: 'module8-quiz',
  },
];
