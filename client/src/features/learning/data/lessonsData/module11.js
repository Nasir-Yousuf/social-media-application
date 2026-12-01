// Module 11: Traditional Substitution Ciphers (Web-101 Lecture File 11)
// Lessons 56 to 61: Monoalphabetic Additive & Caesar, Multiplicative (Z26*) & Affine, Polyalphabetic Autokey & Vigenere, Playfair 5x5 Matrix, One-Time Pad (Vernam) & Hill Matrix Cipher, and Module 11 Checkpoint.

export const MODULE_11_LESSONS = [
  // ========================================================
  // LESSON 56: Monoalphabetic Foundations — Z26, Additive & Caesar Cipher
  // ========================================================
  {
    id: 'cb-monoalphabetic-additive-caesar',
    track: 'computer-basics',
    order: 56,
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    title: {
      en: '56. Monoalphabetic Ciphers: Z₂₆ Clock Math, Additive & Caesar Ciphers',
      bn: '৫৬. মনো-অ্যালফাবেটিক সাইফার: Z₂₆ ঘড়ি গণিত, অ্যাডিটিভ এবং সিজার সাইফার',
    },
    subtitle: {
      en: '1-to-1 symbol mapping, Z26 arithmetic (a=00..z=25), Caesar’s k=3 shift, "hello" → "WTAAD" (k=15), and negative modulo wraparound.',
      bn: '১-থেকে-১ অক্ষর পরিবর্তন, Z26 (a=00..z=25) অঙ্ক, জুলিয়াস সিজারের k=3 কৌশল এবং নেগেটিভ মডুলো র‍্যাপ-অ্যারাউন্ড।',
    },
    keyTakeaways: [
      'Traditional symmetric-key ciphers fall into two families: Substitution (replaces symbols with other symbols) and Transposition (reorders positions without changing symbols, e.g., "hello" → "elhol").',
      'In Monoalphabetic Substitution, every occurrence of a plaintext letter maps 1-to-1 to the EXACT same ciphertext symbol (e.g., "hello" → "KHOOR", where both "l"s turn into "O").',
      'To do cipher math, plaintext (a–z) and ciphertext (A–Z) are mapped to Z₂₆ = {00, 01, ..., 25}; Additive Cipher uses C = (P + k) mod 26 and P = (C − k) mod 26.',
      'Historically called Shift Cipher or Caesar Cipher because Julius Caesar shifted plaintext letters 3 positions down the alphabet (k = 3: "Meet me after the lunch" → "PHHW PH DIWHU WKH OXQFK").',
      'Worked Slide 8–9 example: encrypting "hello" with k = 15 produces "WTAAD"; during decryption, negative numbers wrap back into Z₂₆ (e.g., 00 − 15 = -15 ≡ 11 mod 26 → "l").',
    ],
    keyTakeawaysBn: [
      'ঐতিহ্যবাহী সিমেট্রিক সাইফার দুই প্রকার: সাবস্টিটিউশন (অক্ষর বদলানো) এবং ট্রান্সপজিশন (অক্ষরগুলোর স্থান পাল্টানো, যেমন "hello" → "elhol")।',
      'মনো-অ্যালফাবেটিক সাইফারে সম্পর্ক সবসময় ১-থেকে-১: যেমন "hello" এনক্রিপ্ট হয়ে "KHOOR" হলে দুটি "l"-ই সবসময় "O" হয়ে যায়।',
      'গাণিতিক হিসাবের জন্য প্রতিটি অক্ষরকে Z₂₆ (a=00 থেকে z=25) সংখ্যায় রূপান্তর করা হয়; অ্যাডিটিভ সূত্র: এনক্রিপশন C = (P + k) mod 26 এবং ডিক্রিপশন P = (C - k) mod 26।',
      'ইতিহাসে জুলিয়াস সিজার সৈন্যদের কাছে বার্তা পাঠাতে key = 3 (সিজার সাইফার) ব্যবহার করতেন, যেমন "Meet me after the lunch" → "PHHW PH DIWHU WKH OXQFK"।',
      'স্লাইড ৮-৯ উদাহরণ: k = 15 দিয়ে "hello" হয় "WTAAD"; ডিক্রিপশনে ঋণাত্মক মান এলে ২৬ যোগ করে Z₂₆-এ আনা হয় (যেমন -15 mod 26 = 11 → "l")।',
    ],
    contentSections: [
      {
        heading: 'From Battlefield Ink to Modulo-26 Clock Arithmetic',
        headingBn: 'যুদ্ধের ময়দানে সিজারের সংকেত ও ২৬ ঘণ্টার ঘড়ি গণিত',
        bodyEn: `> **Why Did Generals Need Letter Math?** Before computers existed, Roman commander **Julius Caesar** had to send secret troop orders by horse courier. If enemy scouts captured the parchment, readable Latin meant total defeat. Caesar needed a fast trick his generals could compute in their heads: **shift every letter 3 places forward** (\`a → D\`, \`b → E\`, \`z → C\`)!

Inside traditional symmetric ciphers (Slide 3), we divide schemes into:
1. **Substitution Ciphers:** Replace symbols with *different* symbols (\`A → D\`, or \`3 → 7\`). Divided into **Monoalphabetic** (1-to-1 fixed mapping) and **Polyalphabetic** (1-to-many changing mapping).
2. **Transposition Ciphers:** Keep the *exact same* symbols, only shuffling positions (\`"hello" → "elhol"\`) via Keyless, Keyed, or Keyed Columnar methods.

### Turning Letters Into Math via \`Z₂₆\` (Slides 6–7)
Convention in Lecture 11:
- **Plaintext** uses lowercase letters \`a–z\`, numbered \`00–25\`.
- **Ciphertext** uses uppercase letters \`A–Z\`, numbered \`00–25\`.
- **Secret Key \`k\`** is also an integer in \`Z₂₆\` (\`0..25\`).

\`\`\`text
Encryption :  C = (P + k) mod 26      ("shift k letters down")
Decryption :  P = (C - k) mod 26      ("shift k letters up")
\`\`\``,
        bodyBn: `> **মূল গল্প:** কম্পিউটার আবিষ্কারের বহু আগে রোমান সম্রাট **জুলিয়াস সিজার** সেনাপতিদের কাছে গোপন আদেশ পাঠাতেন। শত্রুর হাতে চিঠি পড়লেও যেন তারা বুঝতে না পারে, সেজন্য তিনি প্রতিটি অক্ষরকে বর্ণমালায় **৩ ঘর সামনে** সরিয়ে দিতেন—এটিই ইতিহাসের বিখ্যাত **Caesar Cipher**!

### অক্ষরকে সংখ্যার ঘড়িতে আনা: Z₂₆ সিস্টেম (Slides 6–7)
গাণিতিকভাবে সাইফার চালানোর জন্য প্লেইনটেক্সট (\`a–z\`) এবং সাইফারটেক্সট (\`A–Z\`) উভয়কে \`00\` থেকে \`25\` পর্যন্ত পূর্ণসংখ্যা ধরা হয়। এখানে:
- **এনক্রিপশন (Encryption):** \`C = (P + k) mod 26\`
- **ডিক্রিপশন (Decryption):** \`P = (C - k) mod 26\`

যেমন **সিজার সাইফারে (\`k = 3\`)** \`"Meet me after the lunch"\` এনক্রিপ্ট করলে হয় \`"PHHW PH DIWHU WKH OXQFK"\`।`,
      },
      {
        heading: 'Worked Additive Trace ("hello" ↔ "WTAAD") & The 1-to-1 Weakness',
        headingBn: 'হাতে-কলমে হিসাব ("hello" ↔ "WTAAD") এবং দুর্বলতা',
        bodyEn: `### Worked Example: Key \`k = 15\` (Slides 8–9)
Encrypting \`"hello"\` letter by letter:
- \`h (07)\`: \`(07 + 15) mod 26 = 22 → W\`
- \`e (04)\`: \`(04 + 15) mod 26 = 19 → T\`
- \`l (11)\`: \`(11 + 15) mod 26 = 26 mod 26 = 00 → A\`
- \`l (11)\`: \`(11 + 15) mod 26 = 00 → A\`
- \`o (14)\`: \`(14 + 15) mod 26 = 29 mod 26 = 03 → D\`
Result: **\`"WTAAD"\`**!

Now watch what happens during **Decryption** when subtracting \`15\` from \`A (00)\`:
\`P = (00 - 15) mod 26 = -15 mod 26\` → wrap around the 26-hour clock by adding \`26\`: \`-15 + 26 = 11 → 'l'\`!

> **The Fatal Clue in Monoalphabetic Ciphers (Slides 4 & 8):** Look closely at \`"KHOOR"\` and \`"WTAAD"\`: both **\`l\`** letters turned into identical **\`OO\`** and **\`AA\`**! Because a monoalphabetic key only has \`26\` possible shifts AND preserves double letters + English letter frequencies (\`e, t, a\`), Eve can crack it in seconds!`,
        bodyBn: `### স্লাইড ৮-৯ এর সম্পূর্ণ উদাহরণ (Key \`k = 15\`)
\`"hello"\` এনক্রিপ্ট করলে: \`h(07)+15 = 22(W)\`, \`e(04)+15 = 19(T)\`, \`l(11)+15 = 26 mod 26 = 00(A)\`, \`o(14)+15 = 29 mod 26 = 03(D)\` → ফলাফল **\`"WTAAD"\`**।
ডিক্রিপ্ট করার সময় \`A(00)\` থেকে \`15\` বিয়োগ করলে \`-15\` আসে—মডুলো ২৬ ঘড়িতে ঋণাত্মক হলে \`+26\` যোগ করে \`-15 + 26 = 11\` (\`l\`) ফিরে পাওয়া যায়!

**কেন এটি দুর্বল?** লক্ষ্য করুন \`"hello"\`-র দুটি \`l\` সবসময় একই অক্ষর \`A\` (বা \`KHOOR\`-এ \`O\`) হয়েছে! যেকোনো মানুষ ২৬টি চাবি গুনে বা ডাবল অক্ষর দেখে সহজেই এটি ভেঙে ফেলতে পারে।`,
      },
    ],
    interactiveType: 'module11-additive-lab',
  },

  // ========================================================
  // LESSON 57: Multiplicative (Z26*) & Affine Ciphers
  // ========================================================
  {
    id: 'cb-multiplicative-and-affine-ciphers',
    track: 'computer-basics',
    order: 57,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '57. Multiplicative (Z₂₆*) & Affine Ciphers: Modular Inverses & 312 Key Pairs',
      bn: '৫৭. মাল্টিপ্লিকেটিভ (Z₂₆*) ও অ্যাফাইন সাইফার: মডুলার ইনভার্স এবং ৩১২টি চাবি',
    },
    subtitle: {
      en: 'Why only 12 keys work in Z₂₆* (Euler’s Totient φ(26)), "hello" → "XCZZU" (k=7), and 2-stage Affine (k₁, k₂) "hello" → "ZEBBW".',
      bn: 'কেন শুধু ১২টি চাবি কাজ করে, ইউলারের টোশেন্ট φ(26), "hello" থেকে "XCZZU" এবং দুই ধাপের অ্যাফাইন সাইফার ("ZEBBW")।',
    },
    keyTakeaways: [
      'A Multiplicative Cipher multiplies plaintext P by key k modulo 26: C = (P × k) mod 26, and decrypts via the modular multiplicative inverse: P = (C × k⁻¹) mod 26.',
      'Not every number works! Because division fails if letters collide, key k MUST come from Z₂₆* — only 12 numbers coprime to 26 (given by Euler’s Totient function): {1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25}.',
      'Worked Slide 12–13 example: encrypting "hello" with k = 7 gives "XCZZU"; decrypting uses 7⁻¹ = 15 (since 7 × 15 = 105 ≡ 1 mod 26) to recover "hello".',
      'The Affine Cipher combines Multiplicative (k₁ ∈ Z₂₆*, 12 keys) and Additive (k₂ ∈ Z₂₆, 26 keys), expanding the key domain to 12 × 26 = 312 possible pairs.',
      'Affine Formulas (Slides 15–17): C = (P × k₁ + k₂) mod 26, and decrypting undoes k₂ FIRST, then k₁⁻¹: P = ((C − k₂) × k₁⁻¹) mod 26 ("hello" with (7, 2) → "ZEBBW").',
    ],
    keyTakeawaysBn: [
      'মাল্টিপ্লিকেটিভ সাইফারে গুণন ও মডুলো হয়: C = (P × k) mod 26, আর ডিক্রিপশনে গুণনাত্মক বিপরীত বা ইনভার্স লাগে: P = (C × k⁻¹) mod 26।',
      'Z₂₆* এর ১২টি চাবি: সব সংখ্যা দিয়ে ভাগ বা ইনভার্স করা যায় না! কেবল ২৬-এর সাথে সহ-মৌলিক ১২টি সংখ্যা (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25) ইনভার্সযোগ্য (Euler Totient φ(26))।',
      'স্লাইড ১২ উদাহরণ: k = 7 দিয়ে "hello" হয় "XCZZU"; ডিক্রিপ্ট করতে 7⁻¹ = 15 দিয়ে গুণ করলে আবার "hello" ফিরে আসে।',
      'অ্যাফাইন সাইফার (Affine): মাল্টিপ্লিকেটিভ (k₁, ১২টি) + অ্যাডিটিভ (k₂, ২৬টি) একসাথে ব্যবহার করে মোট **12 × 26 = 312** টি চাবির সমন্বয় তৈরি করে।',
      'অ্যাফাইন সূত্র: C = (P × k₁ + k₂) mod 26, এবং ডিক্রিপশনে উল্টো ক্রমে P = ((C - k₂) × k₁⁻¹) mod 26 ("hello" কী (7, 2) → "ZEBBW")।',
    ],
    contentSections: [
      {
        heading: 'The Multiplicative Cipher & Why Even Keys Break Decryption (Slides 11–13)',
        headingBn: 'মাল্টিপ্লিকেটিভ সাইফার ও Z₂₆*-এর ১২টি চাবির রহস্য',
        bodyEn: `> **Why Can’t You Just Pick \`k = 2\` or \`k = 13\`?** Try multiplying in modulo 26 with \`k = 2\`:
> - Letter \`a (00)\` → \`00 × 2 mod 26 = 00 (A)\`
> - Letter \`n (13)\` → \`13 × 2 mod 26 = 26 mod 26 = 00 (A)\`!!
> Both \`a\` and \`n\` turned into the exact same \`A\`! When Bob receives \`A\`, decryption is **permanently impossible**!

To guarantee every plaintext letter produces a distinct ciphertext letter, key \`k\` must belong to **\`Z₂₆*\`** (found via **Euler’s Phi / Totient function \`φ(26)\`**) — numbers sharing NO common factor with \`26\` (neither divisible by \`2\` nor \`13\`):
- **The 12 Valid Keys in \`Z₂₆*\`:** \`1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\`

### Encryption & Decryption Formulas (Slide 11)
- **Encrypt:** \`C = (P × k) mod 26\`
- **Decrypt:** \`P = (C × k⁻¹) mod 26\` (multiply by the **multiplicative inverse** \`k⁻¹\` where \`k × k⁻¹ ≡ 1 mod 26\`).

**Worked Slide 12–13 Example (\`k = 7\`, so \`k⁻¹ = 15\` since \`7 × 15 = 105 = 4×26 + 1\`):**
\`"hello"\` → \`h(07×7=49→23=X)\`, \`e(04×7=02=C)\`, \`l(11×7=77→25=Z)\`, \`o(14×7=98→20=U)\` → **\`"XCZZU"\`**!
Decrypting \`X (23)\`: \`(23 × 15) mod 26 = 345 mod 26 = 07 → h\`! *(Note: Slide 13 accidentally misprinted \`05\` instead of \`07\` on that line—our interactive lab verifies exact \`07 → h\`!)*`,
        bodyBn: `> **জোড় সংখ্যা দিয়ে গুণ করলে কী সমস্যা হয়?** ধরুন আপনি কী নিলেন \`k = 2\`। তাহলে \`a (00) × 2 = 00 (A)\` এবং \`n (13) × 2 = 26 mod 26 = 00 (A)\`—দুটি ভিন্ন অক্ষরই \`A\` হয়ে গেল! প্রাপক আর কখনোই বুঝতে পারবে না আসল অক্ষর \`a\` ছিল নাকি \`n\`।

তাই ২৬-এর সাথে সহ-মৌলিক (Coprime) কেবল **১২টি সংখ্যা (\`Z₂₆*\`)** চাবি হতে পারে: \`1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\`। যেমন \`7\`-এর বিপরীত (inverse) হলো \`15\`, কারণ \`7 × 15 = 105 ≡ 1 mod 26\`। \`k = 7\` দিলে \`"hello"\` হয়ে যায় **\`"XCZZU"\`**!`,
      },
      {
        heading: 'The Affine Cipher: Combining Multiplication + Addition (Slides 14–17)',
        headingBn: 'অ্যাফাইন সাইফার: দুই তালা একসাথে (স্লাইড ১৪–১৭)',
        bodyEn: `An **Affine Cipher** chains two monoalphabetic locks sequentially using a key pair **\`(k₁, k₂)\`**:
- **\`k₁ ∈ Z₂₆*\`** (\`12\` choices for multiplication)
- **\`k₂ ∈ Z₂₆\`** (\`26\` choices for addition)
- **Total Key Space:** \`12 × 26 = 312\` key pairs!

\`\`\`text
Encrypt (2 stages) : T = (P × k₁) mod 26    ──▶   C = (T + k₂) mod 26
                     Formula: C = (P × k₁ + k₂) mod 26

Decrypt (Reverse!) : T = (C - k₂) mod 26    ──▶   P = (T × k₁⁻¹) mod 26
                     Formula: P = ((C - k₂) × k₁⁻¹) mod 26
\`\`\`

### Worked Slide 16–17 Example: \`"hello"\` with \`(k₁ = 7, k₂ = 2)\`
- \`h (07)\`: \`(7 × 7 + 2) mod 26 = 51 mod 26 = 25 → Z\`
- \`e (04)\`: \`(4 × 7 + 2) mod 26 = 30 mod 26 = 04 → E\`
- \`l (11)\`: \`(11 × 7 + 2) mod 26 = 79 mod 26 = 01 → B\`
- \`o (14)\`: \`(14 × 7 + 2) mod 26 = 100 mod 26 = 22 → W\`
Ciphertext: **\`"ZEBBW"\`**! Even stronger than Caesar alone—yet notice both \`l\`s STILL map to \`B\`, meaning we still need **Polyalphabetic Ciphers** next!`,
        bodyBn: `**অ্যাফাইন সাইফার** মূলত মাল্টিপ্লিকেটিভ এবং অ্যাডিটিভ সাইফারের সম্মিলিত রূপ! এতে চাবি থাকে এক জোড়া—\`k₁\` (\`Z₂₆*\`-এর ১২টির একটি) এবং \`k₂\` (\`Z₂₆\`-এর ২৬টির একটি), ফলে মোট চাবির সংখ্যা বেড়ে হয় **\`12 × 26 = 312\`**।

- **এনক্রিপশন:** প্রথমে \`k₁\` দিয়ে গুণ, তারপর \`k₂\` যোগ: \`C = (P × k₁ + k₂) mod 26\`।
- **ডিক্রিপশন:** জুতো পরে মোজা খোলার মতো আগে শেষ কাজটি উল্টাতে হয়—অর্থাৎ আগে \`k₂\` বিয়োগ করে তারপর \`k₁⁻¹\` দিয়ে গুণ: \`P = ((C - k₂) × k₁⁻¹) mod 26\`। *(স্লাইড ১৬-তে \`(7, 2)\` দিয়ে \`"hello"\` হয় **\`"ZEBBW"\`**!)*`,
      },
    ],
    interactiveType: 'module11-multiplicative-affine',
  },

  // ========================================================
  // LESSON 58: Polyalphabetic Ciphers — Autokey & Vigenere
  // ========================================================
  {
    id: 'cb-polyalphabetic-autokey-vigenere',
    track: 'computer-basics',
    order: 58,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '58. Polyalphabetic Ciphers: Hiding Letter Frequencies with Autokey & Vigenère',
      bn: '৫৮. পলি-অ্যালফাবেটিক সাইফার: অটো-কী এবং ভিজেনের সাইফারের মাধ্যমে ফ্রিকোয়েন্সি লুকানো',
    },
    subtitle: {
      en: '1-to-many substitution ("hello" → "ABNZF"), Autokey keystreams (k₁, P₁, P₂...) & Blaise de Vigenère’s repeating keyword ("PASCAL").',
      bn: '১-থেকে-বহু পরিবর্তন, অটো-কী প্রবাহ ("Attack is today" → "MTMTCMSALHRDY") ও ব্লেইজ ডি ভিজেনেরের কী-ওয়ার্ড পুনরাবৃত্তি।',
    },
    keyTakeaways: [
      'In Polyalphabetic Substitution, each occurrence of a plaintext letter can encrypt into a DIFFERENT ciphertext letter (one-to-many relationship, e.g., "hello" → "ABNZF": first l → N, second l → Z!).',
      'Advantage (Slides 5 & 18): Flattens underlying language letter frequencies so Eve CANNOT crack the ciphertext with single-letter frequency analysis.',
      'Autokey Cipher (Slides 19–23): Alice & Bob share ONLY the 1st subkey k₁; every subsequent subkey comes automatically from previous plaintext values: k = (k₁, P₁, P₂, ...).',
      'Autokey Example (Slides 20–23): "Attack is today" with k₁ = 12 → "MTMTCMSALHRDY" (the three "a"s encrypt into M, T, and D!). Decryption recovers P₁ first so P₁ can unlock C₂!',
      'Vigenère Cipher (Blaise de Vigenère, Slides 29–31): Repeats an m-character keyword (1 ≤ m ≤ 26) across the message, e.g., "She is listening" + "PASCAL" (15,0,18,2,0,11) → "HHWKSWXSLGNTCG".',
    ],
    keyTakeawaysBn: [
      'পলি-অ্যালফাবেটিক সাইফারে একই অক্ষর অবস্থানের ওপর ভিত্তি করে প্রতিবার ভিন্ন সংকেতে রূপান্তরিত হয় (one-to-many), যেমন "hello" → "ABNZF" (প্রথম l হলো N, দ্বিতীয়টি Z)।',
      'প্রধান সুবিধা: এটি ভাষার অক্ষরের ব্যবহার-হার (Letter Frequency) লুকিয়ে ফেলে, তাই ইভ একক অক্ষরের পরিসংখ্যান দিয়ে কোড ভাঙতে পারে না।',
      'অটো-কী সাইফার (Slides 19–23): শুরুতে একটি গোপন কী k₁ থাকে, এরপর প্লেইনটেক্সটের প্রতিটি অক্ষর নিজেই পরের অক্ষরের সাব-কী হয়। যেমন "Attack is today" (k₁=12) → "MTMTCMSALHRDY"।',
      'ভিজেনের সাইফার (Slides 29–31): ফরাসি গণিতবিদ ব্লেইজ ডি ভিজেনেরের তৈরি পদ্ধতিতে 1 ≤ m ≤ 26 দৈর্ঘ্যের একটি কী-ওয়ার্ড (যেমন "PASCAL") বারবার বসিয়ে এনক্রিপ্ট করা হয় ("She is listening" → "HHWKSWXSLGNTCG")।',
    ],
    contentSections: [
      {
        heading: 'Breaking Monoalphabetic Clues with One-to-Many Keys & Autokey (Slides 18–23)',
        headingBn: 'অক্ষরের সংখ্যা-বিশ্লেষণ ব্যর্থ করা এবং অটো-কী সাইফার',
        bodyEn: `> **Why Did Monoalphabetic Ciphers Die?** In English, \`e\` makes up ~13% of any normal paragraph. Even if Caesar shifts \`e\` to \`H\`, Eve simply counts whichever letter appears most often in ciphertext and shouts *"Aha, \`H\` is \`e\`!"* To defeat frequency spies, **Polyalphabetic Ciphers** replace each letter position with a *different* shift key (**one-to-many mapping**: in \`"hello" → "ABNZF"\`, the first \`l\` becomes \`N\`, while the second \`l\` becomes \`Z\`!).

### 1. The Autokey Cipher (Automatic Subkey Stream)
In **Autokey**, Alice and Bob only need to agree on a **single initial subkey \`k₁\`** ahead of time. Then the plaintext itself feeds the remaining subkeys dynamically: \`k = (k₁, P₁, P₂, P₃, ...)\`!
\`\`\`text
Encrypt: Cᵢ = (Pᵢ + kᵢ) mod 26     |     Decrypt: Pᵢ = (Cᵢ - kᵢ) mod 26
\`\`\`

**Slide 21 Trace (\`"Attack is today"\`, \`k₁ = 12\`):**
\`\`\`text
Plaintext :  a   t   t   a   c   k   i   s   t   o   d   a   y
P Values  : 00  19  19  00  02  10  08  18  19  14  03  00  24
KeyStream :[12] 00  19  19  00  02  10  08  18  19  14  03  00
Ciphertext:  M   T   M   T   C   M   S   A   L   H   R   D   Y
\`\`\`
Notice all three **\`a\`** characters encrypted to **\`M\`**, **\`T\`**, and **\`D\`**! When Bob decrypts \`M\`, he gets \`00 (a)\`, which *immediately* tells him \`k₂ = 00\` so he can unlock the second character!`,
        bodyBn: `> **কেন পলি-অ্যালফাবেটিক দরকার?** ইংরেজিতে \`e\` বা \`t\` সবচেয়ে বেশি ব্যবহৃত হয়। মনো-অ্যালফাবেটিক কোডে \`e\` সবসময় একই অক্ষরে পরিণত হওয়ায় হ্যাকার অক্ষরের সংখ্যা গুনেই (\`Frequency Analysis\`) কোড ভেঙে ফেলে। পলি-অ্যালফাবেটিক কোডে একই অক্ষর প্রতিবার নতুন অক্ষরে রূপ নেওয়ায় সেই সুযোগ বন্ধ হয়!

### ১. অটো-কী সাইফার (Autokey Cipher — Slides 19–23)
এখানে অ্যালিস ও বব শুধু প্রথম সাব-কী \`k₁\` (যেমন \`12\`) ঠিক করে। তারপর মেসেজের প্রথম অক্ষর \`P₁\` হয়ে যায় দ্বিতীয় সাব-কী \`k₂\`, দ্বিতীয় অক্ষর \`P₂\` হয় \`k₃\`—এভাবে চলতে থাকে! স্লাইড ২১-এ \`"Attack is today"\` (\`k₁=12\`) হয়ে যায় **\`"MTMTCMSALHRDY"\`**—লক্ষ্য করুন তিনটি \`a\` যথাক্রমে **\`M\`, \`T\` ও \`D\`** হয়েছে!`,
      },
      {
        heading: 'Blaise de Vigenère’s Repeating Keyword Cipher (Slides 29–31)',
        headingBn: 'ব্লেইজ ডি ভিজেনেরের কী-ওয়ার্ড সাইফার (Slides 29–31)',
        bodyEn: `Designed by French mathematician **Blaise de Vigenère**, the **Vigenère Cipher** tiles a secret keyword of length \`m\` (\`1 ≤ m ≤ 26\`) repeatedly beneath the plaintext!

### Slide 30–31 Worked Trace: \`"She is listening"\` with Keyword \`"PASCAL"\`
- Keyword \`"PASCAL"\` converts to numeric shifts: \`(15, 00, 18, 02, 00, 11)\`.
- Repeating it across \`"sheislistening"\` yields:
\`\`\`text
Plaintext :  s   h   e   i   s   l  |  i   s   t   e   n   i  |  n   g
Keystream :  P   A   S   C   A   L  |  P   A   S   C   A   L  |  P   A
C Values  : 07  07  22  10  18  22  | 23  18  11  06  13  19  | 02  06
Ciphertext:  H   H   W   K   S   W  |  X   S   L   G   N   T  |  C   G
\`\`\`
Notice \`s\` encrypts to \`S\` in position 5 (shift \`A=0\`), yet \`s\` encrypts to \`S\` or different letters depending on its keyword alignment—and decrypting simply subtracts the repeating keyword \`Pᵢ = (Cᵢ - kᵢ) mod 26\`!`,
        bodyBn: `ফরাসি গণিতবিদ **ব্লেইজ ডি ভিজেনের** ডিজাইন করা **Vigenère সাইফারে** \`m\` দৈর্ঘ্যের একটি গোপন শব্দ (যেমন \`"PASCAL"\` = \`15, 00, 18, 02, 00, 11\`) পুরো মেসেজের নিচে বারবার বসানো হয়।

স্লাইড ৩০-এর উদাহরণে \`"She is listening"\`-কে \`"PASCAL"\` দিয়ে এনক্রিপ্ট করলে পাওয়া যায় **\`"HHWKSWXSLGNTCG"\`**! আবার প্রতিটি অক্ষর থেকে \`PASCAL\`-এর মান বিয়োগ করলেই মূল বাক্য \`"she is listening"\` ফিরে আসে।`,
      },
    ],
    interactiveType: 'module11-autokey-vigenere',
  },

  // ========================================================
  // LESSON 59: The Playfair 5x5 Digraph Cipher
  // ========================================================
  {
    id: 'cb-playfair-digraph-cipher',
    track: 'computer-basics',
    order: 59,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    title: {
      en: '59. The Playfair Cipher: Encrypting 2-Letter Pairs on a 5×5 Matrix',
      bn: '৫৯. প্লেফেয়ার সাইফার: ৫×৫ ম্যাট্রিক্সে দুই অক্ষরের জোড়া এনক্রিপশন',
    },
    subtitle: {
      en: 'Charles Wheatstone (1854) & WWI British Army cipher: I/J sharing, bogus "x" insertion ("hello" → "he lx lo"), and 3 grid rules ("ECQZBX").',
      bn: '১৮৫৪ সালের চার্লস হুইটস্টোনের উদ্ভাবন ও প্রথম বিশ্বযুদ্ধে ব্যবহৃত প্লেফেয়ার সাইফার: I/J এক ঘর, ডুপ্লিকেটে \'x\' বসানো ও ৩টি গ্রিড নিয়ম।',
    },
    keyTakeaways: [
      'Invented by Charles Wheatstone in 1854 and named after his friend Baron Playfair; famously used by the British Army during World War I.',
      'The secret key is a 5 × 5 matrix containing 25 letters (26 letters minus 1 by merging I and J into a single shared square).',
      'Preprocessing rules: Split plaintext into 2-letter pairs (digraphs); if a pair has identical letters, insert a bogus filler ("x") to split them; if total length is odd afterward, append an extra bogus letter at the end.',
      '3 Encryption Rules (Slide 25): (1) Same Row → next right (wrap); (2) Same Column → next below (wrap); (3) Rectangle → own row, OTHER letter’s column.',
      'Decryption reverses Row (shift left) and Column (shift up), while Rectangle corners stay identical! Worked Slide 26 example: "hello" → "he lx lo" → "ECQZBX".',
    ],
    keyTakeawaysBn: [
      '১৮৫৪ সালে চার্লস হুইটস্টোন এটি উদ্ভাবন করেন এবং বন্ধু ব্যারন প্লেফেয়ারের নামে নামকরণ করা হয়; প্রথম বিশ্বযুদ্ধে ব্রিটিশ সেনাবাহিনী এটি ব্যবহার করেছিল।',
      'গোপন চাবিটি হলো ২৫ ঘরের একটি ৫×৫ ম্যাট্রিক্স, যেখানে বর্ণমালার ২৬টি অক্ষর আটানোর জন্য **I এবং J**-কে একই ঘরে রাখা হয়।',
      'শর্ত: অক্ষরগুলোকে ২টি করে জোড়ায় ভাগ করতে হয়। এক জোড়ায় দুটি অক্ষর মিলে গেলে মাঝখানে বাড়তি \'x\' বসাতে হয় (যেমন "hello" → "he ll o" → "he lx lo") এবং শেষে বিজোড় সংখ্যা থাকলে আরেকটি \'x\' যোগ হয়।',
      '৩টি নিয়ম: (১) একই সারিতে (Row) → ডানে (ডিক্রিপ্টে বামে); (২) একই কলামে (Col) → নিচে (ডিক্রিপ্টে উপরে); (৩) ভিন্ন রো ও কলাম (Rectangle) → নিজের রো কিন্তু অন্য অক্ষরের কলাম!',
    ],
    contentSections: [
      {
        heading: 'World War I Trench Cryptography: Why Digraph Pairs Beat Single Letters',
        headingBn: 'প্রথম বিশ্বযুদ্ধের গোপন সংকেত ও কেন ২ অক্ষরের জোড়া শক্তিশালী',
        bodyEn: `> **Why Encrypt Two Letters Together?** Cracking 26 single-letter frequencies is easy—cracking \`26 × 26 = 676\` two-letter pair (**digraph**) frequencies by hand in a 1914 battlefield trench is way harder! That is why **Charles Wheatstone** (1854, named for his promoter **Baron Playfair**) created the **Playfair Cipher**, famously deployed by the **British Army in World War I**.

### Building the 5×5 Key Matrix & Prepping Pairs (Slides 24 & 26)
- Put 25 letters into a **5 × 5 grid** (**\`I\` and \`J\` share one orange box**!). Any scramble creates a different key.
- Group plaintext into pairs of 2: take \`"hello"\` → \`"he" | "ll" | "o"\`.
- **Duplicate Rule:** \`"ll"\` has identical letters! Insert a bogus filler **\`x\`** to separate them → \`"he" | "lx" | "lo"\`. (Notice length became even—if still odd, add another bogus letter at the end!)`,
        bodyBn: `> **জোড়া অক্ষরের শক্তি:** একটি-একটি করে ২৬টি অক্ষরের ফ্রিকোয়েন্সি আন্দাজ করা সহজ, কিন্তু **২ অক্ষরের জোড়া (Digraph)** এনক্রিপ্ট করলে সম্ভাব্য জোড়া দাঁড়ায় প্রায় ৬৭৬টি! ১৮৫৪ সালে পদার্থবিজ্ঞানী **চার্লস হুইটস্টোন** এই পদ্ধতি তৈরি করেন এবং বন্ধু ব্যারন প্লেফেয়ারের নামে এর নাম দেন; প্রথম বিশ্বযুদ্ধে ব্রিটিশ সেনাবাহিনী মাঠে এই সাইফার ব্যবহার করত।

### ৫×৫ ম্যাট্রিক্স ও জোড়া তৈরির নিয়ম
২৫ ঘরের ছকে ২৬ অক্ষর বসানোর জন্য **I ও J একসাথে থাকে**। \`"hello"\`-কে জোড়া বানালে দ্বিতীয় জোড়ায় দুটি \`l\` পাশাপাশি পড়ে যাওয়ায় মাঝখানে একটি বাড়তি (Bogus) \`x\` বসিয়ে জোড়া তৈরি হয়: **\`he | lx | lo\`**।`,
      },
      {
        heading: 'The 3 Playfair Geometric Rules & Slide 26 Trace ("hello" → "ECQZBX")',
        headingBn: 'প্লেফেয়ারের ৩টি জ্যামিতিক নিয়ম এবং "hello" → "ECQZBX" প্রমাণ',
        bodyEn: `Using Lecture 11 Slide 24–28’s key matrix:
\`\`\`text
  L   G   D   B   A
  Q   M   H   E   C
  U   R   N  I/J  F
  X   V   S   O   K
  Z   Y   W   T   P
\`\`\`

Trace \`"he | lx | lo"\` with the **3 Encryption Rules (Slide 25)**:
1. **Same Row → Right Shift (wrap to start):** \`h\`(row 1, col 2) & \`e\`(row 1, col 3) are in the **same row**! Move right: \`H → E\`, \`E → C\` ⇒ **\`EC\`**.
2. **Same Column → Down Shift (wrap to top):** \`l\`(row 0, col 0) & \`x\`(row 3, col 0) share **column 0**! Move down: \`L → Q\`, \`X → Z\` ⇒ **\`QZ\`**.
3. **Rectangle Corners → Same Row, Other Letter’s Column:** \`l\`(row 0, col 0) & \`o\`(row 3, col 3) form a box! Keep own row + take partner’s column: \`(0,3)=B\`, \`(3,0)=X\` ⇒ **\`BX\`**.

Result: \`"hello"\` → **\`"ECQZBX"\`**! Notice the two \`l\`s encrypted into **\`Q\`** and **\`B\`** (polyalphabetic!). Decryption simply moves **left** in Same Row and **up** in Same Column while keeping Rectangle swaps identical!`,
        bodyBn: `স্লাইড ২৪–২৮-এর নির্দিষ্ট ৫×৫ ছকে **\`"he | lx | lo"\`** কীভাবে **\`"ECQZBX"\`** হয় তা দেখুন:
- **\`he\` (একই Row):** রো ২-এ \`H\`-এর ডানে \`E\` এবং \`E\`-এর ডানে \`C\` → **\`EC\`**।
- **\`lx\` (একই Column):** প্রথম কলামে \`L\`-এর নিচে \`Q\` এবং \`X\`-এর নিচে \`Z\` → **\`QZ\`**।
- **\`lo\` (ভিন্ন রো ও কলাম / Rectangle):** \`L\`-এর রো + \`O\`-র কলাম = \`B\`, এবং \`O\`-র রো + \`L\`-এর কলাম = \`X\` → **\`BX\`**।

মিলিয়ে ফলাফল: **\`"ECQZBX"\`**! লক্ষ্য করুন দুটি \`l\` বদলে গিয়ে হয়েছে **\`Q\`** এবং **\`B\`**!`,
      },
    ],
    interactiveType: 'module11-playfair-grid',
  },

  // ========================================================
  // LESSON 60: One-Time Pad (Vernam) & Hill Cipher
  // ========================================================
  {
    id: 'cb-otp-and-hill-matrix-cipher',
    track: 'computer-basics',
    order: 60,
    difficulty: 'Advanced',
    estimatedMinutes: 17,
    title: {
      en: '60. Unbreakable One-Time Pad (Vernam) & Block Matrices: The Hill Cipher',
      bn: '৬০. অজেয় ওয়ান-টাইম প্যাড (Vernam) এবং ম্যাট্রিক্স-ভিত্তিক হিল সাইফার',
    },
    subtitle: {
      en: 'Perfect secrecy with truly random equal-length pads (Slide 32) vs. Lester S. Hill’s m×m invertible block matrix cipher (Slides 33–34).',
      bn: 'নিখুঁত গোপনীয়তা কিন্তু কী বিতরণের পাহাড়সম বাধা (One-Time Pad) বনাম লেস্টার হিলের m×m ম্যাট্রিক্স গুণন সাইফার।',
    },
    keyTakeaways: [
      'One-Time Pad (invented by Vernam, Slide 32): Every character is encrypted using a completely random key in Z₂₆ with key length = plaintext length, used ONCE and discarded.',
      'Because cipher output bears ZERO statistical relationship to plaintext, Ciphertext-Only Attack (and every statistical attack when keys aren’t reused) is mathematically IMPOSSIBLE!',
      'Why isn’t OTP used everywhere? Two commercial barriers (Slide 32): generating vast quantities of truly random keys is hard, AND sharing a brand-new equal-length key for every single message creates a mammoth key-distribution problem.',
      'Hill Cipher (invented by Lester S. Hill, Slides 33–34): Divides plaintext into equal blocks of size m and encrypts each block via an m × m square key matrix K so every character in a block influences every ciphertext character in that block!',
      'Essential Condition: Key matrix K MUST possess a modular multiplicative inverse K⁻¹ so the receiver can decrypt!',
    ],
    keyTakeawaysBn: [
      'ওয়ান-টাইম প্যাড (Vernam Cipher — Slide 32): মেসেজের সমান দৈর্ঘ্যের সম্পূর্ণ এলোমেলো (Random) কী দিয়ে প্রতিটি অক্ষর একবারই এনক্রিপ্ট করে কী ধ্বংস করা হয়—এতে Ciphertext-Only Attack গাণিতিকভাবে অসম্ভব!',
      'বাণিজ্যিক অসুবিধা (Slide 32): বিশাল পরিমাণ নিখুঁত র‍্যান্ডম কী তৈরি করা কঠিন এবং প্রতিটি মেসেজের আগে সমান লম্বা নতুন চাবি নিরাপদে পাঠানো প্রায় অসম্ভব (Key Distribution Problem)।',
      'হিল সাইফার (Lester S. Hill — Slides 33–34): মেসেজকে m অক্ষরের সমান ব্লকে ভাগ করে একটি m × m বর্গ ম্যাট্রিক্স K দিয়ে গুণ (mod 26) করা হয়, যাতে ব্লকের সব অক্ষর একে অপরকে প্রভাবিত করে।',
      'বাধ্যতামূলক শর্ত: ডিক্রিপ্ট করার জন্য কী ম্যাট্রিক্স K-এর অবশ্যই মডুলার ইনভার্স ম্যাট্রিক্স K⁻¹ থাকতে হবে!',
    ],
    contentSections: [
      {
        heading: 'The One-Time Pad (Vernam Cipher): Mathematically Unbreakable, Commercially Impossible?',
        headingBn: 'ওয়ান-টাইম প্যাড: তাত্ত্বিকভাবে অভেদ্য কিন্তু বাস্তবে অচল কেন?',
        bodyEn: `> **Can Any Cipher Achieve True Perfect Secrecy?** Yes! If an additive cipher repeats a key, it leaks patterns. So **Gilbert Vernam** invented the **One-Time Pad (Slide 32)**: generate a pad of **100% truly random shifts** (\`04, 02, 21, ...\`) **exact same length as your message**, use it **once**, and **burn it immediately**!

Why can *no* supercomputer crack a One-Time Pad ciphertext like \`"UQZ"\`?
Suppose Eve intercepts 3 random-looking letters \`"UQZ"\`. If she tries every key pad, she discovers valid pads that decode \`"UQZ"\` to \`"CAT"\`, valid pads that decode it to \`"DOG"\`, \`"YES"\`, \`"RUN"\`—every 3-letter English word is **equally likely**! The ciphertext bears zero statistical relationship to plaintext, making **Ciphertext-Only Attack mathematically impossible**.

### Why Doesn’t Every App Use It? (Slide 32)
1. **Randomness Bottleneck:** Generating gigabytes of true unpredictable random keys commercially is extraordinarily difficult.
2. **Mammoth Key-Distribution Problem:** If you need to send a 10 MB video securely to a friend, you must *already* have a safe courier method to hand them a 10 MB random key beforehand—so if you had that safe courier, why not just hand them the video?!`,
        bodyBn: `> **তাত্ত্বিকভাবে অজেয় কোড:** একই চাবি বারবার ব্যবহার না করে যদি প্লেইনটেক্সটের সমান লম্বা সম্পূর্ণ **র‍্যান্ডম (Random)** একটি সংখ্যা-শ্রেণি (\`04, 02, 21...\`) দিয়ে একবারই এনক্রিপ্ট করে চাবিটি ফেলে দেওয়া হয় (**One-Time Pad / Vernam**), তবে দুনিয়ার কোনো সুপারকম্পিউটারও সেটি ভাঙতে পারবে না! কারণ যেকোনো ৩ অক্ষরের সাইফারটেক্সট \`"UQZ"\` সঠিক ভিন্ন প্যাডে \`"CAT"\`-ও হতে পারে আবার \`"DOG"\`-ও হতে পারে!

**বাণিজ্যিক সীমাবদ্ধতা (Slide 32):** এত বিপুল র‍্যান্ডম কী তৈরি করা কঠিন এবং প্রতিটি নতুন মেসেজের আগেই প্রাপকের কাছে মেসেজের সমান লম্বা গোপন কী পৌঁছে দেওয়ার সমস্যাটি বিশাল।`,
      },
      {
        heading: 'The Hill Cipher: Linear Algebra Mixing Inside Multi-Letter Blocks (Slides 33–34)',
        headingBn: 'হিল সাইফার: m×m ম্যাট্রিক্স গুণনের জাদু (Slides 33–34)',
        bodyEn: `Invented by **Lester S. Hill**, the **Hill Cipher** solves single-letter leakage by multiplying **equal-size blocks of \`m\` characters** against an **invertible \`m × m\` key matrix \`K\`** modulo \`26\`:
- Every plaintext letter inside the block participates in computing **every** ciphertext letter in that block (\`C₁ = P₁k₁₁ + P₂k₂₁ + ... + Pₘkₘ₁ mod 26\`).
- **Golden Condition (Slide 33):** Key matrix \`K\` **MUST have a modular multiplicative inverse \`K⁻¹\`** so Bob can recover \`P = C × K⁻¹ mod 26\`!

### Slide 34 Worked Example: \`"code is ready"\`
1. **Prepare Blocks:** \`"codeisready"\` has \`11\` letters. Add 1 bogus **\`z\`** at the end → \`"codeisreadyz"\` (3 blocks × 4 chars = **\`3 × 4\` matrix \`P\`**).
2. **Key Matrix \`K\`:** Must be a **\`4 × 4\`** square matrix matching block length \`4\`.
3. **Multiply \`P × K mod 26\`:** Decrypts cleanly via \`K⁻¹\` right back to \`"codeisreadyz"\`! *(Note: Slide 34 computed exact \`OHKN\` for row 1; for rows 2–3, exact matrix multiplication \`P × K mod 26\` gives **\`OHKNIHGHFISS\`**, which decrypts with \`K⁻¹\` cleanly back to \`codeisreadyz\`—Slide 34 printed classic textbook erratum \`OHKNIHGKLISS\`.)*

**Try the Lab Above:** Click any cell inside the 3×4 **Hill Output Matrix** to watch the live dot product \`mod 26\`, flip to **Decrypt via \`K⁻¹\`**, and test our **One-Time Pad Collision Proof**!`,
        bodyBn: `গণিতবিদ **লেস্টার এস. হিল** দেখান যে একটি-একটি অক্ষর এনক্রিপ্ট না করে মেসেজকে \`m\` অক্ষরের ব্লকে ভাগ করে একটি **ইনভার্সযোগ্য \`m × m\` ম্যাট্রিক্স \`K\`** দিয়ে গুণ করলে একটি ব্লকের প্রতিটি অক্ষর অন্য সব অক্ষরকে প্রভাবিত করে!

**স্লাইড ৩৪ উদাহরণ (\`"code is ready"\`):** ১১টি অক্ষরকে ৪-অক্ষরের ব্লকে নিতে শেষে একটি বাড়তি \`z\` যোগ করে পাওয়া যায় \`"codeisreadyz"\` (**৩×৪ ম্যাট্রিক্স \`P\`**), যা ৪×৪ চাবি ম্যাট্রিক্স **\`K\`** দিয়ে গুণ (mod 26) করলে আসল গাণিতিক ফল আসে **\`OHKNIHGHFISS\`** এবং **\`K⁻¹\`** দিয়ে আবার \`codeisreadyz\` ফিরে পাওয়া যায়! *(ওপরের ল্যাবে যেকোনো ম্যাট্রিক্স সেলে ক্লিক করে ধাপ-বাই-ধাপ গুণফল দেখুন!)*`,
      },
    ],
    interactiveType: 'module11-otp-hill',
  },

  // ========================================================
  // LESSON 61: Module 11 Mastery Assessment
  // ========================================================
  {
    id: 'cb-module11-classical-ciphers-checkpoint',
    track: 'computer-basics',
    order: 61,
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    title: {
      en: '61. Module 11 Checkpoint: Classical Substitution Ciphers Mastery',
      bn: '৬১. মডিউল ১১ মূল্যায়ন: ঐতিহ্যবাহী সাবস্টিটিউশন সাইফার পরীক্ষা',
    },
    subtitle: {
      en: '10 calculation & concept MCQs, Mono vs. Poly classifier drill, and worked formula flashcards for Lecture File 11.',
      bn: 'লেকচার ১১-এর সবগুলো সাইফার (অ্যাডিটিভ, অ্যাফাইন, অটো-কী, প্লেফেয়ার, ভিজেনের, ওটিপি ও হিল)-এর ওপর পূর্ণাঙ্গ মূল্যায়ন।',
    },
    keyTakeaways: [
      'Monoalphabetic ciphers (Additive, Caesar, Multiplicative, Affine) map each letter 1-to-1 regardless of position and leak language frequency.',
      'Affine combines Multiplicative (12 keys in Z₂₆*) + Additive (26 keys in Z₂₆) for 312 pairs and decrypts additive FIRST, then inverse multiplicative.',
      'Polyalphabetic ciphers (Autokey, Playfair, Vigenère, OTP, Hill) map characters 1-to-many or block-wide to defeat single-letter frequency analysis.',
      'Playfair splits duplicate digraphs with bogus "x" on a 5×5 I/J grid; OTP proves theoretical Perfect Secrecy; Hill multiplies blocks by an invertible m × m matrix K.',
    ],
    keyTakeawaysBn: [
      'মনো-অ্যালফাবেটিক (Additive, Caesar, Multiplicative, Affine) ১-থেকে-১ নিয়মে চলে।',
      'অ্যাফাইন সাইফারে ১২ × ২৬ = ৩১২টি কী পেয়ার থাকে।',
      'পলি-অ্যালফাবেটিক (Autokey, Playfair, Vigenère, OTP, Hill) একই অক্ষরের ফ্রিকোয়েন্সি আড়াল করতে পারে।',
      'প্লেফেয়ারে ৫×৫ (I/J একসাথে) ছক, ওটিপি-তে এককালীন র‍্যান্ডম কী এবং হিল-এ ইনভার্সযোগ্য m×m ম্যাট্রিক্স ব্যবহৃত হয়।',
    ],
    contentSections: [
      {
        heading: 'Master Comparison Table: All 8 Substitution Ciphers in Lecture 11',
        headingBn: 'লেকচার ১১-এর ৮টি সাবস্টিটিউশন সাইফারের মাস্টার তালিকা',
        bodyEn: `| Cipher | Family | Key Mechanism | Slide Worked Output (\`"hello"\` or Sample) |
| :--- | :--- | :--- | :--- |
| **Additive / Shift / Caesar** | Monoalphabetic | \`k ∈ Z₂₆\` (\`k=3\` Caesar) | \`"hello"\` (\`k=15\`) → **\`WTAAD\`** |
| **Multiplicative** | Monoalphabetic | \`k ∈ Z₂₆*\` (\`12\` keys via \`φ(26)\`) | \`"hello"\` (\`k=7\`) → **\`XCZZU\`** |
| **Affine** | Monoalphabetic | \`(k₁, k₂)\` → \`312\` pairs | \`"hello"\` \`(7, 2)\` → **\`ZEBBW\`** |
| **Autokey** | Polyalphabetic | \`k = (k₁, P₁, P₂, ...)\` | \`"Attack is today"\` (\`k₁=12\`) → **\`MTMTCMSALHRDY\`** |
| **Playfair (1854)** | Polyalphabetic | \`5 × 5\` Grid (\`I/J\` combined) | \`"hello"\` → \`he lx lo\` → **\`ECQZBX\`** |
| **Vigenère** | Polyalphabetic | Repeating keyword (\`1 ≤ m ≤ 26\`) | \`"She is listening"\` + \`PASCAL\` → **\`HHWKSWXSLGNTCG\`** |
| **One-Time Pad (Vernam)** | Polyalphabetic | Equal-length random pad (used once) | Unbreakable ciphertext-only; massive distribution cost |
| **Hill Cipher** | Polyalphabetic | Invertible \`m × m\` matrix \`K\` | \`"code is ready"\` + \`z\` → **\`OHKNIHGHFISS\`** |`,
        bodyBn: `সব সাইফারের ফর্মুলা ও কাজ এক নজরে দেখে নিয়ে নিচের পরীক্ষায় অংশ নিন:
- **Additive / Caesar:** \`C = (P + k) mod 26\` (\`"hello"\`, \`k=15\` → \`WTAAD\`)
- **Multiplicative:** \`k ∈ Z₂₆*\` (\`12\` চাবি, \`"hello"\`, \`k=7\` → \`XCZZU\`)
- **Affine:** \`C = (P·k₁ + k₂) mod 26\` (\`312\` চাবি, \`(7,2)\` → \`ZEBBW\`)
- **Autokey:** \`k = (k₁, P₁, P₂...)\` (\`"Attack is today"\`, \`k₁=12\` → \`MTMTCMSALHRDY\`)
- **Playfair:** ৫×৫ ছক + \`I/J\` একত্রে + ডুপ্লিকেটে \`x\` (\`"hello"\` → \`ECQZBX\`)
- **Vigenère:** পুনরাবৃত্ত কী-ওয়ার্ড (\`PASCAL\` দিয়ে \`"She is listening"\` → \`HHWKSWXSLGNTCG\`)
- **One-Time Pad:** র‍্যান্ডম কী একবার ব্যবহার, তাত্ত্বিকভাবে অভেদ্য
- **Hill Cipher:** ইনভার্সযোগ্য \`m×m\` ম্যাট্রিক্স \`K\` গুণন`,
      },
    ],
    interactiveType: 'module11-quiz',
  },
];
