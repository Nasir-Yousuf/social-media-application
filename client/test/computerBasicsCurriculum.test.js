import assert from 'assert';
import fs from 'fs';
import {
  COMPUTER_BASICS_LESSONS,
  COMPUTER_BASICS_MODULES,
  COMPUTER_BASICS_TRACK,
  getComputerBasicsModuleForLesson,
} from '../src/features/learning/data/computerBasicsCurriculum.js';
import { TRACKS, LESSONS } from '../src/features/learning/data/learningCurriculum.js';
import {
  computeVisualDigest128,
  divisionRemainderHash,
  midSquareHash,
  foldingHash,
  additiveStepwise,
  multiplicativeStepwise,
  affineStepwise,
  autokeyStepwise,
  vigenereStepwise,
  playfairStepwise,
  hillTransformText,
  SLIDE_PLAYFAIR_MATRIX,
} from '../src/features/learning/utils/cipherAndHashLab.js';

const REGISTERED_SIMULATOR_KEYS = new Set([
  'lesson1-suite',
  'lesson2-suite',
  'architecture-diagram-simulation',
  'lesson4-suite',
  'lesson5-suite',
  'lesson6-suite',
  'lesson7-suite',
  'module1-revision-quiz',
  'lesson9-suite',
  'lesson10-suite',
  'lesson11-suite',
  'lesson12-suite',
  'lesson13-suite',
  'lesson14-suite',
  'lesson15-suite',
  'lesson16-suite',
  'lesson17-suite',
  'lesson18-suite',
  'lesson19-suite',
  'lesson20-suite',
  'lesson21-suite',
  'lesson22-suite',
  'lesson23-suite',
  'lesson24-suite',
  'lesson25-suite',
  'lesson26-suite',
  'lesson27-suite',
  'lesson28-suite',
  'lesson29-suite',
  'lesson30-suite',
  'lesson31-suite',
  'comprehensive-quiz-and-drills',
  'module7-internet-web',
  'module7-tcpip-dns',
  'module7-website-journey',
  'module7-files-workflow',
  'module7-quiz',
  'module8-cipher-pipeline',
  'module8-classical-ciphers',
  'module8-stream-block',
  'module8-padlock-exchange',
  'module8-cryptosystems',
  'module8-quiz',
  'module9-security-model',
  'module9-cia-dad',
  'module9-attack-lab',
  'module9-quiz',
  'module10-signature-studio',
  'module10-hash-avalanche',
  'module10-hash-methods',
  'module10-mac-comparator',
  'module10-quiz',
  'module11-additive-lab',
  'module11-multiplicative-affine',
  'module11-autokey-vigenere',
  'module11-playfair-grid',
  'module11-otp-hill',
  'module11-quiz',
]);

console.log('Running Computer Basics Curriculum Integrity & Crypto Math Tests...\n');

// 1. Module aggregation & dynamic counts match
assert.ok(COMPUTER_BASICS_MODULES.length >= 11, 'Expected at least 11 modules');
assert.strictEqual(COMPUTER_BASICS_LESSONS.length, 61, 'Expected 61 total lessons across Modules 1-11');
assert.strictEqual(COMPUTER_BASICS_TRACK.totalLessons, COMPUTER_BASICS_LESSONS.length);

const cbTrack = TRACKS.find((t) => t.id === 'computer-basics');
assert.ok(cbTrack, 'computer-basics track must exist in TRACKS');
assert.strictEqual(cbTrack.totalLessons, COMPUTER_BASICS_LESSONS.length);
assert.strictEqual(
  LESSONS.filter((l) => l.track === 'computer-basics').length,
  COMPUTER_BASICS_LESSONS.length
);

// 2. Every lesson has unique ID, contiguous order 1..N, bilingual content, and registered simulator keys
const seenIds = new Set();
COMPUTER_BASICS_LESSONS.forEach((lesson, idx) => {
  assert.ok(lesson.id && !seenIds.has(lesson.id), `Duplicate or missing lesson id at index ${idx}`);
  seenIds.add(lesson.id);

  assert.strictEqual(lesson.track, 'computer-basics', `Unexpected track on ${lesson.id}`);
  assert.strictEqual(lesson.order, idx + 1, `Expected order ${idx + 1} on ${lesson.id}, got ${lesson.order}`);
  assert.ok(lesson.title?.en && lesson.title?.bn, `Missing bilingual title on ${lesson.id}`);
  assert.ok(lesson.subtitle?.en && lesson.subtitle?.bn, `Missing bilingual subtitle on ${lesson.id}`);
  assert.ok(Array.isArray(lesson.keyTakeaways) && lesson.keyTakeaways.length > 0, `Missing keyTakeaways on ${lesson.id}`);
  assert.ok(Array.isArray(lesson.keyTakeawaysBn) && lesson.keyTakeawaysBn.length > 0, `Missing keyTakeawaysBn on ${lesson.id}`);
  assert.ok(Array.isArray(lesson.contentSections) && lesson.contentSections.length > 0, `Missing contentSections on ${lesson.id}`);

  lesson.contentSections.forEach((sec, sIdx) => {
    assert.ok(sec.heading && sec.headingBn, `Missing bilingual section heading on ${lesson.id}[${sIdx}]`);
    assert.ok(sec.bodyEn && sec.bodyBn, `Missing bilingual section body on ${lesson.id}[${sIdx}]`);
  });

  const simKeys = Array.isArray(lesson.interactiveTypes)
    ? lesson.interactiveTypes
    : lesson.interactiveType
      ? [lesson.interactiveType]
      : [];
  assert.ok(simKeys.length > 0, `Expected at least one interactive simulator on ${lesson.id}`);
  simKeys.forEach((key) => {
    assert.ok(REGISTERED_SIMULATOR_KEYS.has(key), `Unregistered simulator key "${key}" on ${lesson.id}`);
  });

  const mod = getComputerBasicsModuleForLesson(lesson.id);
  assert.ok(mod, `getComputerBasicsModuleForLesson failed for ${lesson.id}`);
});

// 3. Ensure Modules 1-6 and Modules 8-11 assign distinct interactive simulations per lesson (zero recycled animations!)
const mod1To6SimKeys = COMPUTER_BASICS_LESSONS.filter((l) => l.order <= 32).map(
  (l) => l.interactiveType
);
assert.strictEqual(
  new Set(mod1To6SimKeys).size,
  mod1To6SimKeys.length,
  'Each lesson in Modules 1-6 must have its own unique interactive simulator/quiz'
);

const mod8To11SimKeys = COMPUTER_BASICS_LESSONS.filter((l) => l.order >= 41).map(
  (l) => l.interactiveType
);
assert.strictEqual(
  new Set(mod8To11SimKeys).size,
  mod8To11SimKeys.length,
  'Each lesson in Modules 8-11 must have its own unique interactive simulator/quiz'
);

// 4. Verify Lecture 10 & Lecture 11 Math Helpers against exact worked textbook/slide examples
assert.notStrictEqual(
  computeVisualDigest128('The red fox jumps over the blue dog').rawHex,
  computeVisualDigest128('The red fox jumps ouer the blue dog').rawHex,
  '1-char change must produce drastically different avalanche digest'
);

assert.strictEqual(divisionRemainderHash(3205, 97, false).address, 4);
assert.strictEqual(divisionRemainderHash(3205, 97, true).address, 5);
assert.strictEqual(divisionRemainderHash(7148, 97, false).address, 67);
assert.strictEqual(divisionRemainderHash(2345, 97, false).address, 17);

assert.strictEqual(midSquareHash(3205).slice, '72');
assert.strictEqual(midSquareHash(7148).slice, '93');
assert.strictEqual(midSquareHash(2345).slice, '99');

assert.strictEqual(foldingHash(3205, 2, false).address, 37);
assert.strictEqual(foldingHash(3205, 2, true).address, 82);
assert.strictEqual(foldingHash(7148, 2, false).address, 19);

assert.strictEqual(additiveStepwise('hello', 15, 'encrypt').result, 'WTAAD');
assert.strictEqual(additiveStepwise('WTAAD', 15, 'decrypt').result, 'hello');
assert.strictEqual(additiveStepwise('Meet me after the lunch', 3, 'encrypt').result, 'PHHWPHDIWHUWKHOXQFK');

assert.strictEqual(multiplicativeStepwise('hello', 7, 'encrypt').result, 'XCZZU');
assert.strictEqual(multiplicativeStepwise('XCZZU', 7, 'decrypt').result, 'hello');
assert.strictEqual(multiplicativeStepwise('hello', 2, 'encrypt').isValidKey, false);

assert.strictEqual(affineStepwise('hello', 7, 2, 'encrypt').result, 'ZEBBW');
assert.strictEqual(affineStepwise('ZEBBW', 7, 2, 'decrypt').result, 'hello');

assert.strictEqual(autokeyStepwise('Attack is today', 12, 'encrypt').result, 'MTMTCMSALHRDY');
assert.strictEqual(autokeyStepwise('MTMTCMSALHRDY', 12, 'decrypt').result, 'attackistoday');

assert.strictEqual(vigenereStepwise('She is listening', 'PASCAL', 'encrypt').result, 'HHWKSWXSLGNTCG');
assert.strictEqual(vigenereStepwise('HHWKSWXSLGNTCG', 'PASCAL', 'decrypt').result, 'sheislistening');

assert.strictEqual(playfairStepwise('hello', SLIDE_PLAYFAIR_MATRIX, 'encrypt').result, 'ECQZBX');
assert.strictEqual(playfairStepwise('ECQZBX', SLIDE_PLAYFAIR_MATRIX, 'decrypt').result, 'helxlo');

const hillEnc = hillTransformText('code is ready', 'encrypt');
assert.strictEqual(hillEnc.paddedText, 'codeisreadyz');
assert.strictEqual(hillEnc.result, 'OHKNIHGHFISS');
assert.strictEqual(hillTransformText(hillEnc.result, 'decrypt').result, 'codeisreadyz');

// 5. Cross-check that every key in REGISTERED_SIMULATOR_KEYS actually exists inside LessonContent.jsx SIMULATOR_REGISTRY
const lessonContentSrc = fs.readFileSync(
  new URL('../src/features/learning/components/computer-basics/LessonContent.jsx', import.meta.url),
  'utf8'
);
for (const key of REGISTERED_SIMULATOR_KEYS) {
  assert.ok(
    lessonContentSrc.includes(`'${key}':`),
    `Simulator key "${key}" is missing from SIMULATOR_REGISTRY in LessonContent.jsx`
  );
}

console.log(
  `  PASS: Verified ${COMPUTER_BASICS_MODULES.length} modules, ${COMPUTER_BASICS_LESSONS.length} bilingual lessons, unique simulators (Modules 8-11), and all Lecture 10/11 math!`
);
