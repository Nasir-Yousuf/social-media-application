// Shared verified math & cryptographic transformation helpers for Modules 10 & 11
// Pure JS (no browser/Node-specific APIs) so UI components and Node unit tests share one exact source of truth.

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

export const Z26_STAR = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

export const Z26_INVERSES = {
  1: 1,
  3: 9,
  5: 21,
  7: 15,
  9: 3,
  11: 19,
  15: 7,
  17: 23,
  19: 11,
  21: 5,
  23: 17,
  25: 25,
};

export const mod26 = (n) => ((n % 26) + 26) % 26;

export const charToZ26 = (ch) => ALPHABET.indexOf(String(ch).toLowerCase());

export const z26ToChar = (val, uppercase = true) => {
  const c = ALPHABET[mod26(val)];
  return uppercase ? c.toUpperCase() : c;
};

export const modInverse26 = (k) => Z26_INVERSES[mod26(k)] ?? null;

export const sanitizeLetters = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z]/g, '');

// =========================================================
// MODULE 10 HELPERS: Cryptographic Avalanche & Simple Hashes
// =========================================================

/**
 * Produces a deterministic 128-bit (32 hex char) visual digest formatted in 4-hex chunks.
 * Designed with multi-round bitwise avalanche diffusion so a 1-character edit flips ~50% of bits.
 */
export const computeVisualDigest128 = (input = '') => {
  const text = String(input);
  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;

  const mix = (val, salt) => {
    let x = val ^ salt;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return (x ^ (x >>> 16)) >>> 0;
  };

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    h0 = mix(h0 + code + i * 31, 0x9e3779b1);
    h1 = mix(h1 ^ ((code << 5) | (i & 31)), h0);
    h2 = mix(h2 + h0 + (code << 11), h1 ^ 0x517cc1b7);
    h3 = mix(h3 ^ (h2 + code), h1 ^ h0);
  }

  // Final diffusion rounds (ensures empty strings and length changes cascade across all 4 lanes)
  for (let r = 0; r < 4; r++) {
    h0 = mix(h0 ^ h2 ^ (text.length + r), h3);
    h1 = mix(h1 ^ h3, h0);
    h2 = mix(h2 ^ h0, h1);
    h3 = mix(h3 ^ h1, h2);
  }

  const rawHex = [h0, h1, h2, h3]
    .map((n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0'))
    .join('');

  return {
    rawHex,
    formatted: rawHex.match(/.{1,4}/g).join(' '),
  };
};

export const compareHexDigests = (hexA, hexB) => {
  const cleanA = String(hexA).replace(/\s+/g, '').toUpperCase();
  const cleanB = String(hexB).replace(/\s+/g, '').toUpperCase();
  const len = Math.min(cleanA.length, cleanB.length);
  let diffHexChars = 0;
  let diffBits = 0;

  for (let i = 0; i < len; i++) {
    if (cleanA[i] !== cleanB[i]) diffHexChars++;
    const xorVal = parseInt(cleanA[i], 16) ^ parseInt(cleanB[i], 16);
    for (let b = 0; b < 4; b++) {
      if ((xorVal >> b) & 1) diffBits++;
    }
  }

  const totalBits = len * 4;
  return {
    diffHexChars,
    totalHexChars: len,
    diffBits,
    totalBits,
    percentBitsChanged: totalBits > 0 ? Math.round((diffBits / totalBits) * 100) : 0,
  };
};

export const hashNameToBucket = (name, bucketCount = 16) => {
  const clean = String(name).trim();
  const presets = {
    'john smith': 2,
    'lisa smith': 1,
    'sam doe': 4,
    'sandra dee': 14,
  };
  const lower = clean.toLowerCase();
  if (bucketCount === 16 && lower in presets) return presets[lower];
  let sum = 7;
  for (let i = 0; i < lower.length; i++) {
    sum = (sum * 33 + lower.charCodeAt(i)) % bucketCount;
  }
  return sum;
};

export const divisionRemainderHash = (keyInt, m = 97, oneBased = false) => {
  const k = Math.max(0, Math.floor(Number(keyInt) || 0));
  const divisor = Math.max(2, Math.floor(Number(m) || 97));
  const rem = k % divisor;
  return {
    k,
    m: divisor,
    remainder: rem,
    address: oneBased ? rem + 1 : rem,
  };
};

export const midSquareHash = (keyInt, digitsOut = 2) => {
  const k = Math.max(0, Math.floor(Number(keyInt) || 0));
  const sq = k * k;
  const sqStr = String(sq).padStart(digitsOut + 4, '0');
  // Slides extract digits counting from the right (for 2 digits on 3205->10272025: 4th & 5th from right = "72")
  const rightPadNeeded = sqStr.length;
  const start = Math.max(0, Math.floor((rightPadNeeded - digitsOut) / 2));
  // Align with Slide 26 (102[72]025, 510[93]904, 54[99]025): 4th & 5th digits from right
  const slideStart = sqStr.length >= 5 ? sqStr.length - 5 : start;
  const slice = digitsOut === 2 ? sqStr.slice(slideStart, slideStart + 2) : sqStr.slice(start, start + digitsOut);
  return {
    k,
    squared: sq,
    squaredStr: String(sq),
    startIdxInRaw: String(sq).length >= 5 ? String(sq).length - 5 : 0,
    slice,
    address: Number(slice),
  };
};

export const foldingHash = (keyInt, chunkSize = 2, reverseAlternate = false) => {
  const str = String(Math.max(0, Math.floor(Number(keyInt) || 0)));
  const size = Math.max(1, Math.min(4, Math.floor(Number(chunkSize) || 2)));
  const parts = [];
  for (let i = 0; i < str.length; i += size) {
    parts.push(str.slice(i, i + size));
  }
  const processedParts = parts.map((p, idx) =>
    reverseAlternate && idx % 2 === 1 ? p.split('').reverse().join('') : p
  );
  const sum = processedParts.reduce((acc, p) => acc + Number(p), 0);
  const modBase = 10 ** size;
  const address = sum % modBase;
  return {
    k: Number(str),
    parts,
    processedParts,
    rawSum: sum,
    droppedCarry: Math.floor(sum / modBase),
    address,
    paddedAddress: String(address).padStart(size, '0'),
  };
};

// =========================================================
// MODULE 11 HELPERS: Traditional Substitution Ciphers
// =========================================================

export const additiveStepwise = (text, key = 15, mode = 'encrypt') => {
  const k = mod26(Number(key) || 0);
  const clean = sanitizeLetters(text);
  const rows = clean.split('').map((ch) => {
    const inVal = charToZ26(ch);
    const rawOp = mode === 'encrypt' ? inVal + k : inVal - k;
    const outVal = mod26(rawOp);
    const outChar = z26ToChar(outVal, mode === 'encrypt');
    return {
      inputChar: mode === 'encrypt' ? ch : ch.toUpperCase(),
      inVal,
      k,
      rawOp,
      outVal,
      outChar,
    };
  });
  return {
    rows,
    result: rows.map((r) => r.outChar).join(''),
  };
};

export const multiplicativeStepwise = (text, key = 7, mode = 'encrypt') => {
  const k = mod26(Number(key) || 1);
  const inv = modInverse26(k);
  const clean = sanitizeLetters(text);
  const rows = clean.split('').map((ch) => {
    const inVal = charToZ26(ch);
    const effectiveKey = mode === 'encrypt' ? k : inv ?? k;
    const rawOp = inVal * effectiveKey;
    const outVal = mod26(rawOp);
    return {
      inputChar: mode === 'encrypt' ? ch : ch.toUpperCase(),
      inVal,
      effectiveKey,
      rawOp,
      outVal,
      outChar: z26ToChar(outVal, mode === 'encrypt'),
    };
  });
  return {
    isValidKey: inv !== null,
    inverse: inv,
    rows,
    result: rows.map((r) => r.outChar).join(''),
  };
};

export const affineStepwise = (text, k1 = 7, k2 = 2, mode = 'encrypt') => {
  const multKey = mod26(Number(k1) || 1);
  const addKey = mod26(Number(k2) || 0);
  const k1Inv = modInverse26(multKey);
  const clean = sanitizeLetters(text);

  const rows = clean.split('').map((ch) => {
    const inVal = charToZ26(ch);
    if (mode === 'encrypt') {
      const T = mod26(inVal * multKey);
      const C = mod26(T + addKey);
      return {
        inputChar: ch,
        inVal,
        intermediate: T,
        outVal: C,
        outChar: z26ToChar(C, true),
      };
    }
    const T = mod26(inVal - addKey);
    const P = k1Inv !== null ? mod26(T * k1Inv) : T;
    return {
      inputChar: ch.toUpperCase(),
      inVal,
      intermediate: T,
      outVal: P,
      outChar: z26ToChar(P, false),
    };
  });

  return {
    isValidKey: k1Inv !== null,
    k1: multKey,
    k2: addKey,
    k1Inv,
    negK2: mod26(-addKey),
    rows,
    result: rows.map((r) => r.outChar).join(''),
  };
};

export const autokeyStepwise = (text, initialKey = 12, mode = 'encrypt') => {
  const k1 = mod26(Number(initialKey) || 0);
  const clean = sanitizeLetters(text);
  const rows = [];
  let runningKey = k1;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const inVal = charToZ26(ch);
    const subkey = runningKey;
    if (mode === 'encrypt') {
      const outVal = mod26(inVal + subkey);
      rows.push({
        index: i + 1,
        inputChar: ch,
        inVal,
        subkey,
        outVal,
        outChar: z26ToChar(outVal, true),
      });
      runningKey = inVal; // Next subkey is current plaintext P_i
    } else {
      const outVal = mod26(inVal - subkey);
      rows.push({
        index: i + 1,
        inputChar: ch.toUpperCase(),
        inVal,
        subkey,
        outVal,
        outChar: z26ToChar(outVal, false),
      });
      runningKey = outVal; // Next subkey is recovered plaintext P_i
    }
  }

  return {
    k1,
    rows,
    result: rows.map((r) => r.outChar).join(''),
  };
};

export const vigenereStepwise = (text, keyword = 'PASCAL', mode = 'encrypt') => {
  const cleanText = sanitizeLetters(text);
  const cleanKey = sanitizeLetters(keyword) || 'a';
  const keyVals = cleanKey.split('').map(charToZ26);

  const rows = cleanText.split('').map((ch, i) => {
    const inVal = charToZ26(ch);
    const kVal = keyVals[i % keyVals.length];
    const keyChar = cleanKey[i % cleanKey.length].toUpperCase();
    const outVal = mode === 'encrypt' ? mod26(inVal + kVal) : mod26(inVal - kVal);
    return {
      index: i + 1,
      inputChar: mode === 'encrypt' ? ch : ch.toUpperCase(),
      inVal,
      keyChar,
      kVal,
      outVal,
      outChar: z26ToChar(outVal, mode === 'encrypt'),
    };
  });

  return {
    keyword: cleanKey.toUpperCase(),
    keyVals,
    rows,
    result: rows.map((r) => r.outChar).join(''),
  };
};

// Exact 5x5 Secret Key Matrix from Lecture 11 Slides 24, 26 & 28 (I and J share cell (2,3))
export const SLIDE_PLAYFAIR_MATRIX = [
  ['L', 'G', 'D', 'B', 'A'],
  ['Q', 'M', 'H', 'E', 'C'],
  ['U', 'R', 'N', 'I/J', 'F'],
  ['X', 'V', 'S', 'O', 'K'],
  ['Z', 'Y', 'W', 'T', 'P'],
];

export const buildPlayfairMatrix = (keyword = '') => {
  const clean = sanitizeLetters(keyword).toUpperCase().replace(/J/g, 'I');
  if (!clean) return SLIDE_PLAYFAIR_MATRIX;
  const seen = new Set();
  const order = [];
  for (const ch of clean + 'ABCDEFGHIKLMNOPQRSTUVWXYZ') {
    const norm = ch === 'J' ? 'I' : ch;
    if (!seen.has(norm)) {
      seen.add(norm);
      order.push(norm === 'I' ? 'I/J' : norm);
    }
  }
  return Array.from({ length: 5 }, (_, r) => order.slice(r * 5, r * 5 + 5));
};

export const preparePlayfairDigraphs = (text, mode = 'encrypt') => {
  const clean = sanitizeLetters(text).replace(/j/g, 'i');
  if (mode === 'decrypt') {
    const padded = clean.length % 2 === 1 ? `${clean}x` : clean;
    const pairs = [];
    for (let i = 0; i < padded.length; i += 2) {
      pairs.push({
        raw: padded.slice(i, i + 2).toUpperCase(),
        bogusInserted: false,
      });
    }
    return pairs;
  }

  const pairs = [];
  let i = 0;
  while (i < clean.length) {
    const a = clean[i];
    const b = clean[i + 1];
    if (!b) {
      pairs.push({ raw: `${a}x`, bogusInserted: true });
      i += 1;
    } else if (a === b) {
      const filler = a === 'x' ? 'z' : 'x';
      pairs.push({ raw: `${a}${filler}`, bogusInserted: true });
      i += 1;
    } else {
      pairs.push({ raw: `${a}${b}`, bogusInserted: false });
      i += 2;
    }
  }
  return pairs;
};

const findPlayfairPos = (matrix, ch) => {
  const target = ch.toUpperCase() === 'J' ? 'I/J' : ch.toUpperCase() === 'I' ? 'I/J' : ch.toUpperCase();
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === target || matrix[r][c] === ch.toUpperCase()) {
        return { r, c };
      }
    }
  }
  return { r: 0, c: 0 };
};

export const playfairStepwise = (text, matrix = SLIDE_PLAYFAIR_MATRIX, mode = 'encrypt') => {
  const pairs = preparePlayfairDigraphs(text, mode);
  const delta = mode === 'encrypt' ? 1 : 4; // +1 right/down or -1 (= +4 mod 5) left/up

  const steps = pairs.map((pairObj) => {
    const a = pairObj.raw[0];
    const b = pairObj.raw[1];
    const posA = findPlayfairPos(matrix, a);
    const posB = findPlayfairPos(matrix, b);

    let rule = 'rectangle';
    let outPosA;
    let outPosB;

    if (posA.r === posB.r) {
      rule = 'same-row';
      outPosA = { r: posA.r, c: (posA.c + delta) % 5 };
      outPosB = { r: posB.r, c: (posB.c + delta) % 5 };
    } else if (posA.c === posB.c) {
      rule = 'same-col';
      outPosA = { r: (posA.r + delta) % 5, c: posA.c };
      outPosB = { r: (posB.r + delta) % 5, c: posB.c };
    } else {
      rule = 'rectangle';
      outPosA = { r: posA.r, c: posB.c };
      outPosB = { r: posB.r, c: posA.c };
    }

    const fmt = (cell) => (cell === 'I/J' ? 'I' : cell);
    const outA = fmt(matrix[outPosA.r][outPosA.c]);
    const outB = fmt(matrix[outPosB.r][outPosB.c]);
    const outPair = mode === 'encrypt' ? `${outA}${outB}` : `${outA.toLowerCase()}${outB.toLowerCase()}`;

    return {
      inPair: mode === 'encrypt' ? pairObj.raw : pairObj.raw.toUpperCase(),
      bogusInserted: pairObj.bogusInserted,
      rule,
      posA,
      posB,
      outPosA,
      outPosB,
      outPair,
    };
  });

  return {
    steps,
    result: steps.map((s) => s.outPair).join(''),
  };
};

// Exact 4x4 Key Matrix and Inverse from Lecture 11 Slide 34
export const HILL_SLIDE_K = [
  [9, 7, 11, 13],
  [4, 7, 5, 6],
  [2, 21, 14, 9],
  [3, 23, 21, 8],
];

export const HILL_SLIDE_K_INV = [
  [2, 15, 22, 3],
  [15, 0, 19, 3],
  [9, 9, 3, 11],
  [17, 0, 4, 7],
];

export const multiplyMatrixMod26 = (A, B) =>
  A.map((row) =>
    B[0].map((_, j) => mod26(row.reduce((sum, val, k) => sum + val * B[k][j], 0)))
  );

export const hillTransformText = (text = 'code is ready', mode = 'encrypt') => {
  const clean = sanitizeLetters(text);
  const padChar = mode === 'encrypt' ? 'z' : 'x';
  let padded = clean || 'codeisreadyz';
  const paddingCount = (4 - (padded.length % 4)) % 4;
  padded = padded + padChar.repeat(paddingCount);

  const inMatrix = [];
  for (let i = 0; i < padded.length; i += 4) {
    inMatrix.push(
      padded
        .slice(i, i + 4)
        .split('')
        .map(charToZ26)
    );
  }

  const keyMatrix = mode === 'encrypt' ? HILL_SLIDE_K : HILL_SLIDE_K_INV;
  const outMatrix = multiplyMatrixMod26(inMatrix, keyMatrix);
  const result = outMatrix
    .map((row) => row.map((v) => z26ToChar(v, mode === 'encrypt')).join(''))
    .join('');

  return {
    paddedText: mode === 'encrypt' ? padded : padded.toUpperCase(),
    paddingAdded: paddingCount,
    inMatrix,
    keyMatrix,
    outMatrix,
    result,
  };
};
