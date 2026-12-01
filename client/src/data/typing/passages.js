// Client-side curated passage generator for Offline / Unauthenticated Solo Practice fallback
// Mirrors server/utils/passageGenerator.js and keeps language extensibility intact.

import { WORDS_TOP_200 } from './wordsTop200.js';

const INTERMEDIATE_SENTENCES = [
  'The midnight highway stretches along the coast as streetlamps reflect across the wet asphalt.',
  'Steady rhythm matters far more than frantic bursts when climbing through the middle gears.',
  'Every accurate keystroke pushes your car smoother down the straightaway toward the checkered flag.',
  'Great typists read one word ahead so their fingers glide seamlessly from phrase to phrase.',
  'City lights blur past the windshield while drivers battle closely for the inside racing lane.',
  'Keep your eyes relaxed on the upcoming line instead of glancing down at your hands.',
  'Consistency across a hundred words always beats a reckless sprint followed by costly mistakes.',
  'Fresh telemetry updates live across the grid as challengers trade positions before the final turn.',
  'Practice builds calm muscle memory that holds steady even under countdown pressure.',
  'Clean shifts and sharp focus turn tight corners into effortless momentum on the open track.',
];

const ADVANCED_SENTENCES = [
  'Aerodynamic downforce stabilizes the chassis at 240 km/h, transforming subtle steering inputs into razor-sharp apex precision.',
  'Distributed real-time engines synchronize state snapshots across continents while interpolating local motion at 60 frames per second.',
  'When precision falters under pressure, tactical composure allows seasoned competitors to recover cadence without sacrificing tempo.',
  'Modern web graphics pipelines combine instanced geometry, dynamic lighting, and low-latency WebSockets inside a single browser tab.',
  'The coastal overpass curves steeply above the bay, framing neon billboards against the indigo twilight sky.',
  'Maintaining 98.5% accuracy over 250 words demands rhythmic breathing, relaxed wrists, and disciplined error correction.',
];

const EXPERT_SENTENCES = [
  'Asynchronous state reconciliation requires deterministic sequence checkpoints: client deltas (fromIndex, chunk) are verified strictly against authoritative passage slices [0..N].',
  'At 135+ WPM, cognitive chunking shifts from individual graphemes to multi-word syntactic patterns; punctuation marks (semicolons, colons, parentheses) act as rhythmic anchors.',
  'const syncVelocity = (chars, ms) => Math.min(260, Math.round((chars / 5) / Math.max(ms / 60000, 0.016)));',
  'Optimizing WebGL draw calls via InstancedMesh and memoized BufferGeometry prevents frame drops on mobile GPUs while rendering 60 FPS shadows.',
  'Notice how uncommon digraphs ("qx", "zy", "ph", "kn") or mixed-case tokens ("WebGL2", "Socket.IO", "O(log n)") disrupt motor-program pipelines unless practiced deliberately.',
];

const PASSAGE_POOLS = {
  en: {
    beginner: { type: 'words', pool: WORDS_TOP_200.map((w) => w.toLowerCase()) },
    intermediate: { type: 'sentences', pool: INTERMEDIATE_SENTENCES },
    advanced: { type: 'sentences', pool: ADVANCED_SENTENCES },
    expert: { type: 'sentences', pool: EXPERT_SENTENCES },
  },
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generatePracticePassage({
  mode = 'words_100',
  difficulty = 'intermediate',
  language = 'en',
} = {}) {
  const modeTargets = {
    sprint_15: { type: 'time', durationSec: 15, wordCount: 110 },
    words_50: { type: 'words', durationSec: null, wordCount: 50 },
    words_100: { type: 'words', durationSec: null, wordCount: 100 },
    words_250: { type: 'words', durationSec: null, wordCount: 250 },
    words_500: { type: 'words', durationSec: null, wordCount: 500 },
  };

  const target = modeTargets[mode] || modeTargets.words_100;
  const langPack = PASSAGE_POOLS[language] || PASSAGE_POOLS.en;
  const spec = langPack[difficulty] || langPack.intermediate;

  const words = [];
  if (spec.type === 'words') {
    while (words.length < target.wordCount) {
      for (const w of shuffle(spec.pool)) {
        if (words.length >= target.wordCount) break;
        if (words.length > 0 && words[words.length - 1] === w) continue;
        words.push(w);
      }
    }
  } else {
    while (words.length < target.wordCount) {
      for (const sentence of shuffle(spec.pool)) {
        const tokens = sentence.split(/\s+/).filter(Boolean);
        for (const t of tokens) {
          if (words.length >= target.wordCount) break;
          words.push(t);
        }
        if (words.length >= target.wordCount) break;
      }
    }
  }

  const text = words.join(' ');
  return {
    id: `local_${language}_${difficulty}_${mode}_${Date.now().toString(36)}`,
    language,
    difficulty,
    mode,
    type: target.type,
    durationSec: target.durationSec,
    wordCount: words.length,
    charCount: text.length,
    words,
    text,
  };
}
