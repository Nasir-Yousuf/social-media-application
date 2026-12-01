// Module 10: Digital Signatures & Cryptographic Hash Functions (Web-101 Lecture File 10)
// Lessons 51 to 55: Digital Signature Foundations & 10-Step Process, Hash Functions & Avalanche Effect, Hash Properties/MD5/SHA/Password Hashing/Simple Hash Methods, MAC vs Hash Authentication, and Module 10 Checkpoint.

export const MODULE_10_LESSONS = [
  // ========================================================
  // LESSON 51: Digital Signature Foundations, 10-Step Pipeline & Comparison
  // ========================================================
  {
    id: 'cb-digital-signature-foundations',
    track: 'computer-basics',
    order: 51,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '51. Digital Signatures: Proving Authorship, Integrity & Stopping Replay',
      bn: '৫১. ডিজিটাল স্বাক্ষর: প্রেরকের প্রমাণ, অখণ্ডতা ও কপি রোধের কৌশল',
    },
    subtitle: {
      en: 'Proposed by Whitfield Diffie (1976): 10-step signing & verification flow, ink vs. digital signatures, 3 services & cryptosystem key difference.',
      bn: '১৯৭৬ সালে হুইটফিল্ড ডিফির ধারণা: ডিজিটাল স্বাক্ষরের ১০ ধাপ, কাগজ বনাম ডিজিটাল স্বাক্ষর এবং ক্রিপ্টোসিস্টেমের সাথে মূল পার্থক্য।',
    },
    keyTakeaways: [
      'First proposed in 1976 by Whitfield Diffie (Stanford University), a digital signature is a digital code attached to an electronic message that uniquely proves who sent it and guarantees it has not changed.',
      'Signing steps (Slides 4–5): Sender hashes message M into message digest h, encrypts digest h using SENDER’s PRIVATE key to make signature S, attaches S to M, and optionally encrypts [M || S] with RECEIVER’s PUBLIC key.',
      'Verification steps: Receiver decrypts S using SENDER’s PUBLIC key to recover digest h\', computes digest h from received message M, and accepts ONLY if h === h\'.',
      'Digital signatures guarantee 3 security services: (1) Sender Authentication (main purpose), (2) Message Integrity, and (3) Non-repudiation — they do NOT provide Confidentiality on their own!',
      'Unlike a handwritten signature (one-to-many, written right on paper), a digital signature is a separate artifact with a one-to-one bond to each exact message—plus it requires a Timestamp to stop Eve replaying copied messages!',
      'Key rule (Slide 10): Cryptosystems use the RECEIVER’s key pair (Confidentiality); Digital Signatures use the SENDER’s key pair (Authenticity).',
    ],
    keyTakeawaysBn: [
      '১৯৭৬ সালে স্ট্যানফোর্ড বিশ্ববিদ্যালয়ের হুইটফিল্ড ডিফি প্রথম ডিজিটাল স্বাক্ষরের ধারণা দেন—যা অনলাইন বার্তার প্রেরকের পরিচয় ও তথ্যের অখণ্ডতা প্রমাণ করে।',
      'প্রক্রিয়া: প্রেরক মেসেজকে হ্যাশ করে ডাইজেস্ট তৈরি করে নিজ প্রাইভেট কী দিয়ে এনক্রিপ্ট করে স্বাক্ষর S বানান; প্রাপক প্রেরকের পাবলিক কী দিয়ে সেটি যাচাই করেন।',
      'ডিজিটাল স্বাক্ষর ৩টি নিরাপত্তা দেয়: (১) প্রেরকের পরিচয় যাচাই (Authentication), (২) তথ্যের অখণ্ডতা (Integrity), ও (৩) অস্বীকৃতি রোধ (Non-repudiation)—তবে এটি গোপনীয়তা (Confidentiality) দেয় না।',
      'কাগজের স্বাক্ষরের মতো এক স্বাক্ষর সব কাগজে চলে না; ডিজিটাল স্বাক্ষর প্রতিটি মেসেজের জন্য আলাদা (one-to-one) এবং রি-প্লে অ্যাটাক থামাতে টাইমস্ট্যাম্প (Timestamp) জরুরি।',
      'পার্থক্য: ক্রিপ্টোসিস্টেমে প্রাপকের (Receiver) কী-জোড়া ব্যবহৃত হয় গোপনীয়তার জন্য, আর ডিজিটাল স্বাক্ষরে প্রেরকের (Sender) কী-জোড়া ব্যবহৃত হয় প্রমাণীকরণের জন্য।',
    ],
    contentSections: [
      {
        heading: 'First Principles: Why Paper Ink Fails on the Internet',
        headingBn: 'মূল সমস্যা: ইন্টারনেটে কাগজের কলমের স্বাক্ষর কাজ করে না কেন?',
        bodyEn: `> **The Digital Photocopy Paradox:** Imagine Alice signs a check \`"Pay Eve $50"\` with a pen and sends it by mail. A thief cannot simply copy that ink smudge onto a brand-new check without leaving traces of scanner pixels or forged paper texture. **On a computer, a Copy (\`Ctrl+C\`) is 100% identical to the Original down to the very last bit!** If Alice pasted an image of her handwritten signature onto an email, anyone could drag-and-drop that image onto \`"Transfer $5,000,000 to Eve"\`!

In **1976**, **Whitfield Diffie** of Stanford University proposed a genius solution: **the Digital Signature** — a mathematical code generated uniquely from *both* the sender’s secret private key **and** the exact contents of that specific message! Change a single comma inside the message, and the signature shatters immediately.

### The 10-Step Signing & Verification Pipeline (Slides 4–5)
1. **Sender creates Message \`M\`.**
2. **Hash it:** Sender passes \`M\` through a Cryptographic Hash Function to produce a tiny fingerprint called a **Message Digest (\`h\`)**.
3. **Sign the Digest:** Sender encrypts \`h\` using the **Sender’s PRIVATE Key** → this encrypted digest is the **Digital Signature (\`S\`)**!
4. **Attach \`S\` to \`M\`:** Together \`[M || S]\` is the **Digitally Signed Message**.
5. **Optional Secrecy Envelope (Steps 5–6 highlight!):** Because a signature alone does *not* hide the message text, the sender can wrap \`[M || S]\` using the **Recipient’s PUBLIC Key** before sending.
6. **Recipient unwraps envelope** using **Recipient’s PRIVATE Key** (if Steps 5–6 were used).
7. **Detach** \`M\` and \`S\`.
8. **Re-hash received \`M\`** using the exact same hash function → \`h\`.
9. **Decrypt \`S\`** using the **Sender’s PUBLIC Key** → recovers original digest \`h'\`.
10. **Compare \`h\` and \`h'\`:** If equal, message is **authentic & intact**! If different by even 1 bit, **reject immediately**!`,
        bodyBn: `> **ডিজিটাল কপির সংকট:** কাগজের চেকের ওপর কলমের স্বাক্ষর জাল বা স্ক্যান করা হলে আসল কাগজের সাথে পার্থক্য ধরা পড়ে। কিন্তু কম্পিউটারে \`Ctrl+C\` আর \`Ctrl+V\` করলে কপি আর আসল ফাইল বিট-বাই-বিট হুবহু এক হয়! তাই কেউ যদি শুধু নিজের হাতের স্বাক্ষরের ছবি ই-মেইলে লাগিয়ে পাঠায়, হ্যাকার সেটি কেটে \`"ইভকে ৫ লাখ টাকা দাও"\` ফাইলে বসিয়ে দিতে পারবে।

১৯৭৬ সালে **হুইটফিল্ড ডিফি** এর সমাধান হিসেবে **ডিজিটাল স্বাক্ষর (Digital Signature)** প্রস্তাব করেন—যা প্রেরকের প্রাইভেট কী এবং মেসেজের নিজস্ব তথ্যের ওপর ভিত্তি করে তৈরি এক অবিচ্ছেদ্য গাণিতিক কোড।

### ডিজিটাল স্বাক্ষর তৈরি ও যাচাইয়ের ১০টি ধাপ (Slides 4–5)
- **প্রেরক প্রান্ত (Alice):** (১) মেসেজ \`M\` লিখেন → (২) হ্যাশ ফাংশন দিয়ে মেসেজ ডাইজেস্ট \`h\` বানান → (৩) নিজের **Private Key** দিয়ে \`h\`-কে এনক্রিপ্ট করে স্বাক্ষর \`S\` তৈরি করেন → (৪) \`M\`-এর সাথে \`S\` যুক্ত করেন → (৫) বাড়তি গোপনীয়তার জন্য চাইলে প্রাপকের **Public Key** দিয়ে পুরো প্যাকেট এনক্রিপ্ট করে পাঠান।
- **প্রাপক প্রান্ত (Bob):** (৬) নিজ **Private Key** দিয়ে খাম খুলেন → (৭) \`M\` ও \`S\` আলাদা করেন → (৮) পাওয়া \`M\` থেকে নিজে নতুন হ্যাশ \`h\` বের করেন → (৯) অ্যালিসের **Public Key** দিয়ে \`S\` ডিক্রিপ্ট করে মূল ডাইজেস্ট \`h'\` পান → (১০) **যদি \`h === h'\` হয়**, তবে বার্তাটি বৈধ, নতুবা বাতিল!`,
      },
      {
        heading: 'Written Signature vs. Digital Signature & Cryptosystem Contrast',
        headingBn: 'কাগজের স্বাক্ষর বনাম ডিজিটাল স্বাক্ষর ও ক্রিপ্টোসিস্টেমের পার্থক্য',
        bodyEn: `### Conventional (Ink) vs. Digital Signature (Slides 6–7)
| Key Point | Conventional Written Signature | Digital Signature |
| :--- | :--- | :--- |
| **Inclusion** | Written directly *inside* the document (check/contract). | Sent as a **separate** mathematical document/code beside the message. |
| **Verification** | Visually compare ink strokes against signature on file. | Run mathematical verification algorithm on \`Message + Signature\`. |
| **Relationship** | **One-to-many** (same pen signature signs 100 different papers). | **One-to-one** (signature for Msg #1 CANNOT verify Msg #2!). |
| **Duplicity & Replay** | Photocopy differs visibly from wet ink on paper. | Exact copy looks identical unless a **Timestamp** blocks Eve from replaying \`"Pay Eve"\` twice! |

### 3 Services Provided & Crucial Difference vs. Cryptosystem (Slides 8–10)
A Digital Signature delivers **3 vital security services**:
1. **Message Authentication (Main Function):** Proves the document genuinely originated from the claimed sender.
2. **Message Integrity:** Modifying even 1 character breaks the digest match, invalidating the signature.
3. **Non-repudiation:** Only Alice owns Alice’s private key—so she cannot later lie in court claiming *"I never sent that order!"*

> **N.B. Exam Trap Alert (Slides 9–10):**
> - **Digital Signature DOES NOT provide Confidentiality!** Anyone with Alice’s public key can verify \`S\`, and plaintext \`M\` stays readable unless you also encrypt it (Steps 5–6).
> - **Asymmetric Cryptosystem** uses the **RECEIVER’s** keys (Confidentiality, NOT sender authenticity).
> - **Digital Signature** uses the **SENDER’s** keys (Authenticity + Integrity + Non-repudiation, NOT confidentiality).`,
        bodyBn: `### সাধারণ স্বাক্ষর বনাম ডিজিটাল স্বাক্ষরের ৪টি পার্থক্য (Slides 6–7)
| বৈশিষ্ট্য | কাগজের সাধারণ স্বাক্ষর | ডিজিটাল স্বাক্ষর |
| :--- | :--- | :--- |
| **সংযুক্তি (Inclusion)** | কাগজের ভেতরেই স্বাক্ষরটি থাকে। | মেসেজ এবং স্বাক্ষর দুটি আলাদা ডকুমেন্ট হিসেবে পাঠানো হয়। |
| **যাচাই (Verification)** | ফাইলে থাকা পুরনো স্বাক্ষরের সাথে চোখে মিলিয়ে দেখা হয়। | মেসেজ + স্বাক্ষরের ওপর গাণিতিক অ্যালগরিদম চালিয়ে যাচাই হয়। |
| **সম্পর্ক (Relationship)** | **One-to-many:** একই স্বাক্ষর দিয়ে শত শত ডকুমেন্ট সই করা যায়। | **One-to-one:** প্রথম মেসেজের স্বাক্ষর দ্বিতীয় মেসেজে কাজ করে না! |
| **নকল ও রি-প্লে (Duplicity)** | আসল কাগজ আর ফটোকপি আলাদা করা যায়। | ডিজিটাল কপি হুবহু এক; তাই **টাইমস্ট্যাম্প (Timestamp)** না থাকলে ইভ মেসেজটি বারবার রি-প্লে করে টাকা হাতিয়ে নিতে পারে। |

> **গুরুত্বপূর্ণ পার্থক্য (Slide 10):** অ্যাসিমেট্রিক **ক্রিপ্টোসিস্টেম প্রাপকের (Receiver)** পাবলিক ও প্রাইভেট কী ব্যবহার করে **গোপনীয়তা (Confidentiality)** দেয়; আর **ডিজিটাল স্বাক্ষর প্রেরকের (Sender)** প্রাইভেট ও পাবলিক কী ব্যবহার করে **পরিচয় যাচাই, অখণ্ডতা ও অস্বীকৃতি রোধ** নিশ্চিত করে—এটি একা গোপনীয়তা দেয় না!`,
      },
    ],
    interactiveType: 'module10-signature-studio',
  },

  // ========================================================
  // LESSON 52: Hash Functions, Hash Tables & Avalanche Effect
  // ========================================================
  {
    id: 'cb-cryptographic-hash-avalanche',
    track: 'computer-basics',
    order: 52,
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    title: {
      en: '52. Hash Functions, Hash Tables & The Cryptographic Avalanche Effect',
      bn: '৫২. হ্যাশ ফাংশন, হ্যাশ টেবিল ও অ্যাভালাঞ্চ ইফেক্ট (Avalanche Effect)',
    },
    subtitle: {
      en: 'Squeezing any n-bit message into an m-bit fingerprint (n > m), Slide 12 Hash Maps, Slide 14 single-letter cascade & Slide 15 puzzle commitment.',
      bn: 'যেকোনো বড় মেসেজকে নির্দিষ্ট ছোট ফিঙ্গারপ্রিন্টে রূপান্তর, হ্যাশ ম্যাপে দ্রুত সার্চ এবং ১ অক্ষর বদলেই পুরো ডাইজেস্ট বদলে যাওয়া।',
    },
    keyTakeaways: [
      'A Hash Function takes a variable-length input (n bits) and compresses it into a tiny fixed-length output (m bits, where n > m), known as a hash value, hash code, hash sum, checksum, or message digest.',
      'In data structures, a Hash Table (Hash Map) uses a hash function to map keys (like names) directly to bucket/slot numbers for super-fast constant-time lookups, deduplication, and even DNA sequence comparison.',
      'A Cryptographic Hash Function enforces the Avalanche Effect: changing even ONE character ("over" → "ouer" → "oevr" → "oer") scrambles the entire fixed-length digest drastically.',
      'Hash functions act as sealed commitment envelopes (Slide 15): Alice can publish Hash(solution) today without revealing the answer, and prove days later she had solved it all along!',
    ],
    keyTakeawaysBn: [
      'হ্যাশ ফাংশন যেকোনো পরিবর্তনশীল দৈর্ঘ্যের (n-বিট) ইনপুটকে সংকুচিত করে নির্দিষ্ট ছোট দৈর্ঘ্যের (m-বিট, যেখানে n > m) আউটপুটে পরিণত করে—যাকে হ্যাশ ভ্যালু, হ্যাশ সাম, চেকসাম বা মেসেজ ডাইজেস্ট বলে।',
      'হ্যাশ টেবিল (Hash Map) নাম বা চাবিগুলোকে বাকেট নম্বরে রূপান্তর করে, ফলে বিশাল ডাটাবেজ বা ডিএনএ সিকোয়েন্স থেকেও প্রায় তাৎক্ষণিক (Constant time) তথ্য খুঁজে পাওয়া যায়।',
      'ক্রিপ্টোগ্রাফিক হ্যাশে অ্যাভালাঞ্চ ইফেক্ট কাজ করে—মেসেজের মাত্র একটি অক্ষর বদলালে ("over" বনাম "ouer") আউটপুট ডাইজেস্ট সম্পূর্ণ ওলট-পালট হয়ে যায়।',
      'Slide 15-এর গল্প: সমাধান গোপন রেখেই শুধু তার হ্যাশ ভ্যালু প্রকাশ করে আপনি ভবিষ্যতে প্রমাণ করতে পারবেন যে উত্তরটি আগে থেকেই আপনার জানা ছিল!',
    ],
    contentSections: [
      {
        heading: 'From Variable Mountains to Fixed Digital Fingerprints',
        headingBn: 'বিশাল ডাটা থেকে নির্দিষ্ট মাপের ডিজিটাল ফিঙ্গারপ্রিন্ট',
        bodyEn: `> **Why Do We Hash Instead of Comparing Whole Files?** Suppose you download a 4 GB Linux ISO file, or Alice wants to digitally sign a 500-page PDF using slow public-key math. Comparing 32 billion bits or running RSA exponents on every single byte would take ages! Instead, a **Hash Function** acts like a digital blender/fingerprint machine: whether you feed in **3 letters (\`"Fox"\`)** or **3 billion letters**, it outputs a **fixed-size bit string** (\`m\` bits from an \`n\`-bit input, where \`n > m\`).

The output goes by several interchangeable names in computer science (Slide 12): **Hash Value**, **Hash Code**, **Hash Sum**, **Checksum**, or simply **Hash** (and in cryptography, **Message Digest**).

### Two Worlds Where Hashing Shines (Slides 12 & 16)
1. **Hash Tables / Hash Maps (Speed):** Scanning a phonebook of 10 million variable-length names linearly takes longer for longer lists. A **Hash Table** passes each key (e.g., \`John Smith → 02\`, \`Lisa Smith → 01\`, \`Sam Doe → 04\`, \`Sandra Dee → 14\`) through a hash function to jump directly to its storage **bucket/slot** in **constant time**! Great for database indexing, duplicate record hunting, and finding matching stretches in **DNA sequences**.
2. **Cryptographic Hash Functions (Security):** Engineered so any **accidental** typo or **intentional** hacker modification produces a wildly different digest—making it practically impossible for another text to accidentally match your fingerprint.`,
        bodyBn: `> **কেন সম্পূর্ণ ফাইলের বদলে হ্যাশ ব্যবহার করা হয়?** ধরুন আপনি ৪ গিগাবাইটের একটি ফাইল ডাউনলোড করেছেন অথবা ৫০০ পাতার পিডিএফে ডিজিটাল স্বাক্ষর করবেন। প্রতি বিট মিলিয়ে দেখা বা ধীরগতির পাবলিক-কী অঙ্ক চালানো প্রচণ্ড সময়সাপেক্ষ! **হ্যাশ ফাংশন** যেকোনো দৈর্ঘ্যের ইনপুট (\`n\` বিট) থেকে একটি **নির্দিষ্ট ক্ষুদ্র দৈর্ঘ্যের ডিজিটাল ফিঙ্গারপ্রিন্ট** (\`m\` বিট, যেখানে \`n > m\`) তৈরি করে।

কম্পিউটার বিজ্ঞানে এই ফলাফলকে **Hash Value, Hash Code, Hash Sum, Checksum** বা **Message Digest** বলা হয়।

### হ্যাশ ফাংশনের দুটি প্রধান জগৎ (Slides 12 & 16)
১. **হ্যাশ টেবিল / হ্যাশ ম্যাপ (গতির জন্য):** লম্বা তালিকায় কারো নাম খুঁজে বের করার চেয়ে, নামটিকে হ্যাশ করে সরাসরি বাকেট নম্বর (\`John Smith → 02\`, \`Lisa Smith → 01\`, \`Sam Doe → 04\`) বের করলে মুহূর্তেই (\`Constant Time\`) তথ্য পাওয়া যায়—ডাটাবেজ সার্চ, ডুপ্লিকেট ফাইল খোঁজা ও ডিএনএ বিশ্লেষণে এটি ব্যবহৃত হয়।
২. **ক্রিপ্টোগ্রাফিক হ্যাশ (নিরাপত্তার জন্য):** এমনভাবে নকশা করা হয় যাতে ফাইলের বিন্দুমাত্র পরিবর্তন হলে পুরো ডাইজেস্ট সম্পূর্ণ বদলে যায়।`,
      },
      {
        heading: 'The Avalanche Effect & Alice’s Sealed Math Puzzle (Slides 14–15)',
        headingBn: 'অ্যাভালাঞ্চ ইফেক্ট এবং অ্যালিসের গণিত ধাঁধার গল্প',
        bodyEn: `### Slide 14 Avalanche Effect: Look What 1 Letter Does!
Compare the digests when changing just 1 or 2 letters inside \`"over"\`:
- \`"Fox"\` → completely different short input digest
- \`"The red fox jumps over the blue dog"\` → \`0086 46BB FB7D ...\`
- \`"The red fox jumps ouer the blue dog"\` (1 letter replaced) → \`8FD8 7558 7851 ...\` (**~50% of all bits flip!**)
- \`"The red fox jumps oevr the blue dog"\` (2 adjacent letters swapped) → \`FCD3 7FDB 5AF2 ...\`
- \`"The red fox jumps oer the blue dog"\` (1 letter deleted) → \`8ACA D682 D588 ...\`

Even a tiny snow pellet triggers a mountain **avalanche** inside the compression rounds—two nearly identical inputs show **zero visual resemblance** in their digests!

### Slide 15 Story: Proving You Solved It Without Spoiling It!
Suppose **Alice** cracks a brutal math Olympiad puzzle and brags to **Bob**. Bob says, *"Prove you actually solved it—don't spoil the answer yet because I want to try too!"*
1. Alice writes down her secret solution string and computes \`digest = Hash(solution)\`.
2. She hands **ONLY \`digest\`** to Bob today (because hashes are one-way, Bob cannot reverse-engineer her answer from the hex digits!).
3. Days later, when Bob finally solves it, Alice reveals her original text. Bob hashes it himself: **exact match!** Proving beyond doubt that Alice wasn’t bluffing back on Day 1!

**Try the Lab Above:** Edit single letters in **Avalanche Comparator**, drop names into **Slide 12’s 16-Slot Hash Table**, and play **Alice’s Proof Game** live!`,
        bodyBn: `### স্লাইড ১৪-এর অ্যাভালাঞ্চ ইফেক্ট (Avalanche Effect)
পাহাড়ের চূড়ায় ছোট একটি তুষারখণ্ড যেমন বিশাল তুষারধস (Avalanche) নামাতে পারে, ক্রিপ্টোগ্রাফিক হ্যাশেও \`"The red fox jumps over the blue dog"\` বাক্যের \`over\` শব্দটি বদলে \`ouer\`, \`oevr\` বা \`oer\` করলে **আউটপুট হ্যাশের প্রায় অর্ধেক বিট সম্পূর্ণ এলোমেলো হয়ে বদলে যায়!** ফলে দুটি প্রায় একই রকম মেসেজের হ্যাশ দেখে কেউ কোনো মিল খুঁজে পায় না।

### স্লাইড ১৫-এর গল্প: উত্তর না বলেই সমাধান জানার প্রমাণ!
অ্যালিস একটি কঠিন গণিত সমাধান করে ববকে বলে। বব নিজেও চেষ্টা করতে চায়, কিন্তু অ্যালিস ভাঁওতা দিচ্ছে কি না তা-ও যাচাই করতে চায়। অ্যালিস উত্তরটি গোপন রেখে কেবল তার **হ্যাশ ডাইজেস্ট** ববকে দেয়। কয়েকদিন পর বব সমাধান করলে অ্যালিস মূল উত্তরটি দেখায়—বব সেটিকে হ্যাশ করে প্রথম দিনের ডাইজেস্টের সাথে মিলিয়ে নিশ্চিত হয় যে অ্যালিস প্রথম দিনেই সমাধান করেছিল!`,
      },
    ],
    interactiveType: 'module10-hash-avalanche',
  },

  // ========================================================
  // LESSON 53: Properties, MD5/SHA, Password Login & Simple Hash Methods
  // ========================================================
  {
    id: 'cb-hash-properties-algorithms-apps',
    track: 'computer-basics',
    order: 53,
    difficulty: 'Intermediate',
    estimatedMinutes: 17,
    title: {
      en: '53. Cryptographic Hash Properties, MD5/SHA, Password Vaults & Simple Hash Math',
      bn: '৫৩. হ্যাশ ফাংশনের শর্তাবলি, MD5/SHA, পাসওয়ার্ড সংরক্ষণ ও সহজ হ্যাশ গণিত',
    },
    subtitle: {
      en: 'Pre-image, Second Pre-image & Collision Resistance (Birthday Attack), Merkle–Damgård MD5/SHA, Slide 19 login flow & Division/Mid-Square/Folding.',
      bn: 'প্রি-ইমেজ ও কলিশন প্রতিরোধ (Birthday Attack), MD5 বনাম SHA-1, পাসওয়ার্ড হ্যাশিং এবং Division, Mid-Square ও Folding পদ্ধতি।',
    },
    keyTakeaways: [
      'MD5 (Ron Rivest; evolved from MD2 & MD4) chops input into 512-bit blocks to create a 128-bit digest; NIST’s SHA-1 (based on MD5) outputs 160 bits (followed by SHA-224, SHA-256, SHA-384, SHA-512). Both use Merkle–Damgård construction.',
      'Slide 19 Password Safety: Servers NEVER store plaintext passwords; they store h(P_A). On login, they compute h(Pass) and verify h(Pass) === h(P_A). Even if the file leaks, one-wayness hides the real password.',
      '3 Core Security Properties (Slides 22–23): Pre-image Resistance (one-way: given h, hard to find m), Second Pre-image Resistance (given m1, hard to find m2 ≠ m1 with same hash), Collision Resistance (hard to find ANY pair m1 ≠ m2 with same hash).',
      'Strong Collision Resistance requires a digest at least 2× as long as pre-image bit strength to survive a Birthday Attack (plus determinism, referential transparency, destructiveness & avalanche).',
      'Classic Table Hashing Methods (Slides 24–27): Division-Remainder (k mod m, using prime m=97), Mid-Square (middle digits of k²), and Folding (splitting & adding digits while ignoring carry).',
    ],
    keyTakeawaysBn: [
      'রন রিভেস্টের MD5 (৫১২-বিট ব্লক → ১২৮-বিট ডাইজেস্ট) এবং NIST-এর SHA-1 (১৬০-বিট, পরবর্তীতে SHA-256/384/512) উভয়ই Merkle–Damgård কাঠামোতে নির্মিত।',
      'Slide 19 পাসওয়ার্ড নিরাপত্তা: সার্ভার কখনো আসল পাসওয়ার্ড সেভ করে না, শুধু হ্যাশ h(P_A) জমা রাখে। লগইনের সময় h(Pass) মিলিয়ে দেখা হয়—ডাটাবেজ চুরি হলেও আসল পাসওয়ার্ড বের করা অসম্ভব।',
      '৩টি বড় প্রতিরোধ ক্ষমতা: (১) Pre-image resistance (ডাইজেস্ট থেকে ইনপুট বের না করা), (২) Second pre-image resistance (একই হ্যাশওয়ালা বিকল্প মেসেজ না পাওয়া), (৩) Collision resistance (যেকোনো দুটি ভিন্ন মেসেজের হ্যাশ এক না হওয়া—Birthday Attack রুখতে দ্বিগুণ বিট দৈর্ঘ্য লাগে)।',
      'টেবিল হ্যাশিংয়ের ৩টি পদ্ধতি (Slides 24–27): Division-Remainder (মৌলিক সংখ্যা m দিয়ে ভাগশেষ), Mid-Square (বর্গের মাঝের অঙ্ক নেওয়া) এবং Folding (খণ্ডে ভাগ করে ক্যারি বাদ দিয়ে যোগ)।',
    ],
    contentSections: [
      {
        heading: 'MD5, SHA Family & Secure Password Login Flow (Slides 17–21)',
        headingBn: 'MD5, SHA পরিবার এবং নিরাপদ পাসওয়ার্ড ভেরিফিকেশন',
        bodyEn: `### Standard Hash Algorithms (Slide 17)
- **MD5 (Message Digest 5):** Designed by **Ron Rivest** (following MD2 and MD4; MD5 was stronger than MD2/MD4). Splits messages into **512-bit blocks** and produces a **128-bit digest**.
- **SHA (Secure Hash Algorithm):** Developed by **NIST** (National Institute of Standards and Technology), largely based on MD5’s design:
  - **SHA-1** returns a **160-bit** digest.
  - Newer variants (**SHA-224, SHA-256, SHA-384, SHA-512**) extend digest length for modern security!
- **Shared Blueprint:** Both MD5 and SHA-1 are built with the **Merkle–Damgård construction** (chaining compression blocks sequentially).

> **Modern Practice Context:** Because collisions were later broken on MD5 (128-bit) and SHA-1 (160-bit), real production web apps today rely on **SHA-256 / SHA-512** (or salted password KDFs like Argon2/bcrypt), while MD5/SHA-1 remain essential foundations to recognize!

### Cryptographic Hash Applications & Password Verification (Slides 18–20)
Hashes power 5 pillars: **File/Message Integrity checks**, **Key Fingerprints**, **Authentication**, **Digital Signatures**, and **Password Verification**:
\`\`\`text
Setup     : Server saves [ User: Alice | Digest: h(P_A) ]   <-- NO plaintext password!
Login     : Alice sends (Alice, Pass) ──▶ Server runs h(Pass)
Verdict   : Compare h(Pass) === h(P_A) ? ──▶ YES: Grant Access! | NO: Deny Access!
\`\`\``,
        bodyBn: `### বহুল প্রচলিত হ্যাশ অ্যালগরিদম: MD5 ও SHA (Slide 17)
- **MD5 (Message Digest 5):** রন রিভেস্টের তৈরি (MD2 ও MD4-এর উন্নত সংস্করণ)। মেসেজকে **৫১২-বিট ব্লকে** ভাগ করে **১২৮-বিট ডাইজেস্ট** তৈরি করে।
- **SHA (Secure Hash Algorithm):** যুক্তরাষ্ট্রের **NIST** কর্তৃক প্রণীত। **SHA-1** দেয় **১৬০-বিট** ডাইজেস্ট; পরবর্তীতে আরও বড় সংস্করণ **SHA-224, SHA-256, SHA-384 এবং SHA-512** তৈরি হয়।
- **একই ভিত্তি:** MD5 ও SHA-1 উভয়ই **Merkle–Damgård construction** অনুসরণ করে। *(আধুনিক ওয়েবে কলিশন আক্রমণ এড়াতে MD5/SHA-1-এর বদলে SHA-256/512 ব্যবহৃত হয়।)*

### পাসওয়ার্ড লগইনে হ্যাশ যেভাবে জীবন বাঁচায় (Slide 19)
একটি ওয়েবসাইটের পাসওয়ার্ড টেবিল চুরি হলে হ্যাকার যেন ইউজারের আসল পাসওয়ার্ড না পায়, তাই ডাটাবেজে \`P_A\` না রেখে শুধু তার ওয়ান-ওয়ে হ্যাশ \`h(P_A)\` রাখা হয়। লগইনের সময় আপনি যে পাসওয়ার্ড (\`Pass\`) টাইপ করেন, সার্ভার সেটিকে হ্যাশ করে \`h(Pass)\` বানায় এবং \`h(P_A)\`-এর সাথে মিলিয়ে দেখে—মিললে **Grant**, না মিললে **Deny**!`,
      },
      {
        heading: 'Desirable Hash Properties & 3 Simple Hash Methods (Slides 22–27)',
        headingBn: 'হ্যাশ ফাংশনের আদর্শ গুণাবলি ও ৩টি সহজ হ্যাশ গণনা পদ্ধতি',
        bodyEn: `### Desirable Cryptographic Hash Properties (Slides 22–23)
1. **Fixed length & Fast forward computation** for any variable-size message.
2. **Pre-Image Resistance (One-Wayness):** Given digest \`h\`, infeasible to reverse-find any message \`m\` where \`hash(m) = h\`. Stops *pre-image attacks*.
3. **Second Pre-Image Resistance:** Given message \`m1\`, infeasible to find a different \`m2 ≠ m1\` with \`hash(m1) = hash(m2)\`. Prevents silently swapping signed messages.
4. **Collision Resistance (Strong Collision Resistance):** Infeasible to find **ANY two differing messages** \`(m1 ≠ m2)\` having the exact same digest. Because of the **Birthday Paradox / Birthday Attack**, a hash must be **at least 2× as long** as required for pre-image resistance!
5. **Determinism & Referential Transparency:** Identical input characters ALWAYS yield the exact same output digest; **destructive** (original data cannot be unpacked from hash) and behaves pseudo-randomly.

### 3 Classic Simple Hash Formulas (Slides 24–27 Worked Examples)
Suppose 68 employees have 4-digit IDs \`3205\`, \`7148\`, \`2345\` needing 2-digit addresses (\`00–99\`):
- **Method 1 — Division-Remainder:** Pick largest prime below max (\`m = 97\`): \`H(k) = k mod m\` (or \`+ 1\` for \`01–97\`):
  - \`H(3205) = 3205 mod 97 = 04\` (or \`05\` if 1-based), \`H(7148) = 67\`, \`H(2345) = 17\`.
- **Method 2 — Mid-Square:** Square \`k\`, drop digits from both ends to grab the middle 2 digits (4th & 5th from right):
  - \`3205² = 102[72]025 → 72\`, \`7148² = 510[93]904 → 93\`, \`2345² = 54[99]025 → 99\`.
- **Method 3 — Folding:** Split \`k\` into chunks and sum, dropping any leading carry (or reverse second chunk for *reverse folding*):
  - \`3205 → 32 + 05 = 37\` (reverse fold: \`32 + 50 = 82\`)
  - \`7148 → 71 + 48 = 119 → 19\` (leading \`1\` carry ignored!)
  - \`2345 → 23 + 45 = 68\` *(Note: Slide 27 printed \`77\` due to a \`23+54\` typo in the slide—our interactive lab verifies the exact math too!)*`,
        bodyBn: `### ক্রিপ্টোগ্রাফিক হ্যাশ ফাংশনের আদর্শ বৈশিষ্ট্যসমূহ (Slides 22–23)
- **Pre-image resistance (One-way):** শুধু ডাইজেস্ট \`h\` জেনে আসল মেসেজ \`m\` খুঁজে বের করা অসম্ভব।
- **Second pre-image resistance:** একটি মেসেজ \`m1\` দেওয়া থাকলে একই হ্যাশ দেয় এমন অন্য কোনো মেসেজ \`m2\` বের করা অসম্ভব।
- **Collision resistance & Birthday Attack:** সম্পূর্ণ ভিন্ন দুটি মেসেজ \`m1\` ও \`m2\` যেন একই হ্যাশে গিয়ে ধাক্কা না খায়। **Birthday Attack** ঠেকাতে হ্যাশের বিট দৈর্ঘ্য প্রি-ইমেজ শক্তির অন্তত **দ্বিগুণ** হতে হয়!
- **Deterministic ও Destructive:** একই ইনপুট প্রতিবার হুবহু একই আউটপুট দেবে; আর একবার হ্যাশ হয়ে গেলে সেখান থেকে আসল তথ্য ফিরিয়ে আনা যায় না।

### ৩টি জনপ্রিয় গাণিতিক হ্যাশ পদ্ধতি (ID: 3205, 7148, 2345)
১. **Division-Remainder Method:** ৬৮ জন কর্মীর ২-অঙ্কের ঠিকানার জন্য ৯৯-এর নিকটতম মৌলিক সংখ্যা **\`m = 97\`** দিয়ে ভাগশেষ নিই—\`H(3205) = 3205 mod 97 = 04\` (১-ভিত্তিক হলে \`04+1=05\`), \`H(7148) = 67\`, \`H(2345) = 17\`।
২. **Mid-Square Method:** সংখ্যাকে বর্গ করে দুই পাশ বাদ দিয়ে মাঝের অঙ্ক (ডান থেকে ৪র্থ ও ৫ম) নিই—\`3205² = 102[72]025 → 72\`, \`7148² = 510[93]904 → 93\`, \`2345² = 54[99]025 → 99\`।
৩. **Folding Method:** সংখ্যাটিকে খণ্ডে ভাগ করে যোগ করি এবং অতিরিক্ত ক্যারি বাদ দিই—\`32+05=37\`, \`71+48=119 → 19\` (সামনের \`1\` বাদ), \`23+45=68\` (বা উল্টিয়ে Reverse Fold-এ \`32+50=82\`)। *(স্লাইড ২৭-এ মুদ্রণ ত্রুটিতে \`23+45=77\` ছাপা হয়েছিল—ল্যাবে আসল হিসাব মিলিয়ে দেখুন!)*`,
      },
    ],
    interactiveType: 'module10-hash-methods',
  },

  // ========================================================
  // LESSON 54: MAC vs Hash Code & 3 Hash Authentication Schemes
  // ========================================================
  {
    id: 'cb-mac-vs-hash-and-auth',
    track: 'computer-basics',
    order: 54,
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    title: {
      en: '54. MAC vs. Hash Code: Authenticating Messages & The 3 Hash-Auth Schemes',
      bn: '৫৪. MAC বনাম হ্যাশ কোড: বার্তা প্রমাণীকরণের ৩টি শক্তিশালী কৌশল',
    },
    subtitle: {
      en: 'Why plain hashes aren’t MACs (Slide 11), shared-key MAC_M = F(K_AB, M) with sequence protection, and Slide 31’s H(K||M||K) without encryption.',
      bn: 'সাধারণ হ্যাশ ও MAC-এর পার্থক্য, গোপন কী দিয়ে ট্যাগ তৈরি এবং এনক্রিপশন ছাড়াই Keyed-Hash MAC ব্যবহারের কৌশল।',
    },
    keyTakeaways: [
      'A plain Hash Function takes NO secret key—so an attacker who intercepts and modifies a message can easily recompute and attach a new matching hash!',
      'A Message Authentication Code (MAC, also called a Tag) feeds BOTH a shared secret key K_AB and the message M into a MAC algorithm: MAC_M = F(K_AB, M).',
      'Matching MAC proves 3 things (Slide 29): (1) Message wasn’t altered, (2) Message came from genuine key-holder, and (3) Sequence numbers (used in X.25, HDLC, TCP) weren’t reordered or tampered with.',
      'Crucial Distinction (Slide 11): Because BOTH sender and receiver share the SAME secret key K_AB, MAC ensures Integrity + Authentication—but does NOT provide Non-repudiation (Digital Signature does!).',
      'Slide 31’s 3 Hash-Authentication Methods: (a) Encrypt digest with symmetric key K, (b) Encrypt digest with sender’s private key PR_a (Digital Signature), or (c) Keyed-Hash MAC computing H(K || M || K) with NO encryption step!',
    ],
    keyTakeawaysBn: [
      'সাধারণ হ্যাশ ফাংশনে কোনো গোপন কী (Secret Key) থাকে না—ফলে হ্যাকার মেসেজ বদলে নতুন হ্যাশ বসিয়ে দিলেও প্রাপক বুঝতে পারবে না!',
      'ম্যাসেজ অথেনটিকেশন কোড (MAC বা Tag) মেসেজ M এবং দুই পক্ষের শেয়ার করা গোপন কী K_AB একসাথে মিশিয়ে ট্যাগ তৈরি করে: MAC_M = F(K_AB, M)।',
      'সঠিক MAC ৩টি নিশ্চয়তা দেয় (Slide 29): তথ্য বদলায়নি, প্রেরক আসল এবং TCP/HDLC/X.25-এর মতো সিকোয়েন্স নম্বর ঠিক আছে।',
      'MAC বনাম ডিজিটাল স্বাক্ষর (Slide 11): MAC-এ দুজনেই একই গোপন কী জানে বলে এটি Non-repudiation (আদালতে অস্বীকৃতি রোধ) দেয় না; যা কেবল ডিজিটাল স্বাক্ষরই দিতে পারে।',
      'হ্যাশ দিয়ে প্রমাণের ৩ উপায় (Slide 31): (a) সিমেট্রিক কী দিয়ে হ্যাশ এনক্রিপ্ট, (b) প্রেরকের প্রাইভেট কী PR_a দিয়ে এনক্রিপ্ট, অথবা (c) কোনো এনক্রিপশন ছাড়াই Keyed-Hash MAC অর্থাৎ H(K || M || K) গণনা করা!',
    ],
    contentSections: [
      {
        heading: 'Slide 11 Question: Is a Message Digest the Same as a MAC?',
        headingBn: 'স্লাইড ১১-এর প্রশ্ন: মেসেজ ডাইজেস্ট আর MAC কি এক জিনিস?',
        bodyEn: `> **Why Plain Unkeyed Hashes Fail Against Smart Attackers:** Imagine you write \`"Pay Bob $10"\`, hash it with SHA-256, and send \`["Pay Bob $10" || hash]\` over Wi-Fi. **Eve intercepts it!** She changes the text to \`"Pay Eve $9,000"\` — and because anyone on Earth can run SHA-256 without a secret key, **Eve simply computes the NEW SHA-256 digest and attaches it!** Bob checks \`H(received)\` vs attached hash, sees a match, and gets scammed!

**Lesson:** A **Message Digest (plain Hash)** only catches *accidental* noise unless the digest itself is protected by a key. That is why **Message Authentication Code (MAC)** exists!

### How a MAC (Tag) Works (Slides 28–29)
1. **Alice & Bob pre-share a secret key \`K_AB\`.**
2. Alice computes \`MAC_M = F(K_AB, M)\` — appending the short **MAC / tag** to \`M\`.
3. Even if Eve alters \`M\` or reorders packets, **Eve does NOT know \`K_AB\`**, so she cannot forge the matching MAC!
4. When matched, Bob knows **3 guarantees (Slide 29)**:
   - Message content was **not altered** in transit.
   - Message came **exclusively from someone holding \`K_AB\`** (alleged sender).
   - **Sequence numbers** (as in **X.25, HDLC, and TCP**) were preserved in proper order!

### MAC vs. Digital Signature in Court (Slide 11)
| Security Property | Plain Hash \`H(M)\` | MAC \`F(K_AB, M)\` | Digital Signature \`E(PR_A, H(M))\` |
| :--- | :---: | :---: | :---: |
| **Detects Accidental Error** | Yes | Yes | Yes |
| **Stops Attacker Tampering** | **No** (no key!) | Yes (requires \`K_AB\`) | Yes (requires \`PR_A\`) |
| **Shared Key Beforehand?** | N/A | **Yes** (\`K_AB\` shared) | No (only public key shared) |
| **Non-Repudiation (Court Proof)** | No | **No** (Bob also has \`K_AB\`!) | **Yes** (only Alice holds \`PR_A\`) |`,
        bodyBn: `> **কী-ছাড়া হ্যাশের বিপদ:** আপনি যদি চাবি ছাড়াই শুধু \`["Pay Bob $10" || H(M)]\` পাঠান, তবে মাঝপথে ইভ মেসেজটি বদলে \`"Pay Eve $9,000"\` লিখে নিজেই নতুন \`H(M')\` বসিয়ে দিতে পারবে! কারণ হ্যাশ অ্যালগরিদম সবার জন্য উন্মুক্ত।

তাই মেসেজ ও প্রেরককে সত্যিই যাচাই করতে হলে **গোপন কী** জড়াতে হয়—যার নাম **Message Authentication Code (MAC)** বা **Tag**!

### MAC যেভাবে কাজ করে ও Non-Repudiation পার্থক্য (Slides 28–29)
- অ্যালিস ও বব আগে থেকেই একটি গোপন কী \`K_AB\` শেয়ার করে। অ্যালিস \`MAC_M = F(K_AB, M)\` তৈরি করে পাঠায়। ইভের কাছে \`K_AB\` না থাকায় সে মেসেজ বা **TCP/HDLC/X.25 সিকোয়েন্স নম্বর** বদলে নতুন MAC বানাতে পারে না!
- তবে **সতর্কতা (Slide 11):** যেহেতু অ্যালিস ও বব **উভয়ের কাছেই** একই কী \`K_AB\` আছে, তাই বব চাইলে নিজে ভুয়া মেসেজ বানিয়ে বলতে পারে অ্যালিস পাঠিয়েছে! এ কারণে MAC **Integrity ও Authentication** দিলেও **Non-repudiation (আদালতে অকাট্য প্রমাণ)** দিতে পারে না—সেটি একমাত্র **ডিজিটাল স্বাক্ষরই** দেয়।`,
      },
      {
        heading: '3 Ways to Authenticate Messages Using a Hash Function (Slides 30–31)',
        headingBn: 'হ্যাশ ফাংশন দিয়ে বার্তা প্রমাণীকরণের ৩টি পদ্ধতি (Slide 31)',
        bodyEn: `Instead of inventing a brand-new MAC cipher from scratch, Slide 31 shows **three clean architectures** that turn a hash function (padded to multiples of blocks like \`1024\` bits including message bit length) into full authentication:

\`\`\`text
(a) Symmetric Encrypted Hash : Encrypt H(M) with shared secret K     ──▶ [ M || E(K, H(M)) ]
(b) Public-Key Signature     : Encrypt H(M) with Sender private PR_a ──▶ [ M || E(PR_a, H(M)) ]  (+ Non-repudiation!)
(c) Keyed-Hash MAC (H(KMK))  : Compute H(K || M || K) directly       ──▶ [ M || H(K || M || K) ]  (NO encryption needed!)
\`\`\`

Look at **Method (c) — Keyed-Hash MAC**:
- Alice concatenates shared secret key \`K\` around message \`M\` and computes \`MD_M = H(K || M || K)\` (written \`H(KMK)\` on Slide 31), then sends \`[M || MD_M]\` — **the secret key \`K\` itself NEVER travels across the network!**
- Because Bob also stores \`K\`, he recomputes \`H(K || M || K)\` cleanly with **zero slow encryption/decryption math**! (This exact principle inspired modern **HMAC** used inside HTTPS and API tokens!)

**Try the Lab Above:** Switch between Unkeyed Hash, **(a) Symmetric Hash**, **(b) Public-Key Signature**, and **(c) Keyed Hash \`H(KMK)\`** with Eve’s attack ON to watch which ones catch Eve red-handed!`,
        bodyBn: `স্লাইড ৩১-এ হ্যাশ কোড ব্যবহার করে মেসেজ যাচাই করার **৩টি দারুণ উপায়** দেখানো হয়েছে:
১. **(a) সিমেট্রিক এনক্রিপ্টেড হ্যাশ:** শুধু হ্যাশ ডাইজেস্টটিকে শেয়ার করা কী \`K\` দিয়ে এনক্রিপ্ট করে পাঠানো—\`E(K, H(M))\`।
২. **(b) পাবলিক-কী স্বাক্ষর:** হ্যাশটিকে প্রেরকের প্রাইভেট কী \`PR_a\` দিয়ে এনক্রিপ্ট করা—এটিই ডিজিটাল স্বাক্ষর ও পূর্ণ Non-repudiation দেয়।
৩. **(c) Keyed-Hash MAC (এনক্রিপশন ছাড়াই!):** গোপন কী \`K\`-কে মেসেজের সাথে জুড়ে সরাসরি হ্যাশ বের করা: \`MD_M = H(K || M || K)\`। কী \`K\` কখনো নেটওয়ার্কে পাঠানো হয় না; অথচ কেবল \`K\`-এর মালিকরাই সঠিক ট্যাগ তৈরি ও যাচাই করতে পারে! (আধুনিক **HMAC**-এর মূল ধারণা এটিই!)`,
      },
    ],
    interactiveType: 'module10-mac-comparator',
  },

  // ========================================================
  // LESSON 55: Module 10 Mastery Assessment
  // ========================================================
  {
    id: 'cb-module10-hash-signature-checkpoint',
    track: 'computer-basics',
    order: 55,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '55. Module 10 Checkpoint: Digital Signatures, Hashing & MAC Mastery',
      bn: '৫৫. মডিউল ১০ মূল্যায়ন: ডিজিটাল স্বাক্ষর, হ্যাশ ও MAC যাচাই পরীক্ষা',
    },
    subtitle: {
      en: '10 technical MCQs, 4-role mechanism sorting drill, and short-answer exam flashcards covering Lecture File 10.',
      bn: 'লেকচার ১০-এর ওপর ভিত্তি করে ১০টি প্রশ্ন, ভূমিকা নির্ণয় অনুশীলন এবং পরীক্ষার সংক্ষিপ্ত প্রশ্নোত্তর রিভিশন।',
    },
    keyTakeaways: [
      'Digital Signature = Encrypted Message Digest (signed with Sender Private Key → verified with Sender Public Key); proves Auth, Integrity & Non-repudiation (NOT Confidentiality).',
      'Avalanche Effect guarantees even a 1-character change scrambles ~50% of digest bits; Strong Collision Resistance needs 2× bit length against Birthday Attacks.',
      'Password files store h(P_A) so leaked files remain one-way; simple table hashes include Division-Remainder, Mid-Square, and Folding.',
      'MAC = F(K_AB, M) and Keyed-Hash = H(K || M || K) provide Integrity & Auth with shared keys, while Digital Signatures add court-proof Non-repudiation.',
    ],
    keyTakeawaysBn: [
      'ডিজিটাল স্বাক্ষর = প্রেরকের প্রাইভেট কী দিয়ে এনক্রিপ্ট করা মেসেজ ডাইজেস্ট—যা পরিচয় যাচাই, অখণ্ডতা ও অস্বীকৃতি রোধ দেয়।',
      'অ্যাভালাঞ্চ ইফেক্ট, প্রি-ইমেজ ও কলিশন প্রতিরোধ (Birthday Attack) একটি নিরাপদ হ্যাশের প্রাণ।',
      'সার্ভার শুধু h(P_A) সংরক্ষণ করে এবং সহজ টেবিল হ্যাশিংয়ে Division, Mid-Square ও Folding পদ্ধতি ব্যবহৃত হয়।',
      'Keyed-Hash H(K || M || K) এনক্রিপশন ছাড়াই MAC তৈরি করে; আর Non-repudiation চাইলে ডিজিটাল স্বাক্ষর বাধ্যতামূলক।',
    ],
    contentSections: [
      {
        heading: 'Module 10 Rapid Exam Cheat-Sheet',
        headingBn: 'মডিউল ১০ দ্রুত রিভিশন শিট',
        bodyEn: `Review these high-yield exam contrasts before taking the checkpoint below:
- **1976 Whitfield Diffie:** Proposed Digital Signatures. Sign digest \`h\` with **Sender’s Private Key**; verify with **Sender’s Public Key**. Add **Timestamp** to block Replay; add **Receiver Public Key wrap (Steps 5–6)** for Confidentiality.
- **MD5 vs. SHA-1:** MD5 = \`512\`-bit blocks → \`128\`-bit digest (Ron Rivest). SHA-1 = \`160\`-bit digest (NIST, SHA-224/256/384/512 siblings). Both use **Merkle–Damgård**.
- **3 Simple Hash Methods (\`k = 3205\`):** Division \`3205 mod 97 = 04\` (or \`05\`); Mid-Square \`3205² = 102[72]025 → 72\`; Folding \`32 + 05 = 37\` (or Reverse \`32 + 50 = 82\`).
- **Hash vs. MAC vs. Signature:** Unkeyed \`H(M)\` = error check only. \`MAC\` / \`H(K||M||K)\` = Integrity + Auth (shared key, no Non-repudiation). Signature = Integrity + Auth + **Non-repudiation**.`,
        bodyBn: `পরীক্ষা শুরুর আগে মূল বিষয়গুলো আরেকবার ঝালিয়ে নিন:
- **হুইটফিল্ড ডিফি (১৯৭৬):** প্রেরকের প্রাইভেট কী দিয়ে ডাইজেস্ট এনক্রিপ্ট = ডিজিটাল স্বাক্ষর। রি-প্লে ঠেকাতে **Timestamp** এবং গোপনীয়তার জন্য প্রাপকের **Public Key** আবরণ লাগে।
- **MD5 বনাম SHA-1:** MD5 = ১২৮-বিট; SHA-1 = ১৬০-বিট (উভয়েই Merkle–Damgård)।
- **সহজ হ্যাশ (\`k = 3205\`):** Division = \`04\`, Mid-Square = \`72\`, Folding = \`37\` (Reverse = \`82\`)।
- **পার্থক্য:** সাধারণ হ্যাশ = কেবল আঙুলের ছাপ; MAC / H(KMK) = অখণ্ডতা ও প্রমাণীকরণ; ডিজিটাল স্বাক্ষর = এর সাথে **Non-repudiation**!`,
      },
    ],
    interactiveType: 'module10-quiz',
  },
];
