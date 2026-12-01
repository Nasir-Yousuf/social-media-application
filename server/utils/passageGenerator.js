/**
 * Curated, Extensible Passage Generator for Clearfeed 3D Typing Arena
 * Supports 5 race modes (sprint_15, words_50, words_100, words_250, words_500)
 * and 4 difficulty tiers (beginner, intermediate, advanced, expert).
 * Extensible by ISO language code (default: 'en').
 */

const BEGINNER_WORDS = [
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
  'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy',
  'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'car', 'run',
  'fast', 'road', 'line', 'race', 'time', 'turn', 'move', 'wind', 'blue', 'star',
  'dark', 'glow', 'lamp', 'city', 'high', 'jump', 'open', 'play', 'hand', 'word',
  'keep', 'look', 'make', 'more', 'most', 'much', 'must', 'name', 'near', 'need',
  'next', 'nice', 'note', 'only', 'over', 'part', 'pass', 'plan', 'port', 'pure',
  'rain', 'real', 'ride', 'ring', 'rise', 'rock', 'roll', 'room', 'safe', 'same',
  'save', 'seat', 'send', 'ship', 'show', 'side', 'sign', 'slow', 'snow', 'soft',
  'some', 'song', 'soon', 'sort', 'spot', 'step', 'stop', 'sure', 'take', 'talk',
  'team', 'tell', 'test', 'text', 'that', 'them', 'then', 'they', 'this', 'tree',
  'true', 'type', 'unit', 'very', 'view', 'wait', 'walk', 'wall', 'want', 'warm',
  'wave', 'week', 'well', 'west', 'what', 'when', 'will', 'with', 'work', 'year',
];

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
  'Night falls over the harbor bridge as engines hum in quiet anticipation of the green light.',
  'Small improvements every single session compound into remarkable speed over a few short weeks.',
  'Watch the horizon markers pass by while maintaining crisp accuracy on every space and letter.',
  'A smooth start off the line sets the pace for the entire championship sprint.',
  'Friends gather in the lobby to test their reflexes on the same shared passage.',
];

const ADVANCED_SENTENCES = [
  'Aerodynamic downforce stabilizes the chassis at 240 km/h, transforming subtle steering inputs into razor-sharp apex precision.',
  'Distributed real-time engines synchronize state snapshots across continents while interpolating local motion at 60 frames per second.',
  'When precision falters under pressure, tactical composure allows seasoned competitors to recover cadence without sacrificing tempo.',
  'Modern web graphics pipelines combine instanced geometry, dynamic lighting, and low-latency WebSockets inside a single browser tab.',
  'The coastal overpass curves steeply above the bay, framing neon billboards against the indigo twilight sky.',
  'Server-authoritative validation inspects every character offset sequentially, preventing client-side tampering from distorting the podium.',
  'Maintaining 98.5% accuracy over 250 words demands rhythmic breathing, relaxed wrists, and disciplined error correction.',
  'Telemetry curves reveal how micro-pauses between unfamiliar consonant clusters quietly erode sustained typing velocity.',
  'Championship circuits reward endurance and adaptability just as heavily as raw burst acceleration off the grid.',
  'Through dense fog and shimmering rain, twin LED taillights carve bright crimson arcs along the downhill straight.',
  'Balanced typography and high-contrast letterforms reduce visual fatigue during intense 500-word endurance marathons.',
  'From 1980s arcade cabinets to browser-based 3D arenas, competitive typing turns everyday keyboards into precision instruments.',
];

const EXPERT_SENTENCES = [
  'Asynchronous state reconciliation requires deterministic sequence checkpoints: client deltas (fromIndex, chunk) are verified strictly against authoritative passage slices [0..N].',
  'At 135+ WPM, cognitive chunking shifts from individual graphemes to multi-word syntactic patterns; punctuation marks (semicolons, colons, parentheses) act as rhythmic anchors.',
  'const syncVelocity = (chars, ms) => Math.min(260, Math.round((chars / 5) / Math.max(ms / 60000, 0.016))); // Authoritative telemetry bound',
  'Optimizing WebGL draw calls via InstancedMesh and memoized BufferGeometry prevents frame drops on mobile GPUs while rendering 60 FPS shadows.',
  'Notice how uncommon digraphs ("qx", "zy", "ph", "kn") or mixed-case tokens ("WebGL2", "Socket.IO", "O(log n)") disrupt motor-program pipelines unless practiced deliberately.',
  'Under high-stakes finals, the difference between 1st (#1) and 2nd (#2) often narrows to 140 milliseconds and 0.4% accuracy across 1,450 keystrokes.',
  'High-throughput event loops decouple rendering ticks (16.6ms) from network broadcasts (100ms), ensuring zero React state thrashing during rapid keystroke bursts.',
  'Whether navigating complex JSON payloads, SQL joins ("SELECT id, wpm FROM sessions WHERE rank = 1;"), or dense prose, deliberate precision yields effortless velocity.',
  'Entropy-rich room codes ("K7M9PQ") avoid ambiguous glyphs (0/O, 1/I/L) while providing 32^6 = 1,073,741,824 combinations against brute-force enumeration.',
];

const PASSAGE_REGISTRY = {
  en: {
    beginner: { type: 'words', pool: BEGINNER_WORDS },
    intermediate: { type: 'sentences', pool: INTERMEDIATE_SENTENCES },
    advanced: { type: 'sentences', pool: ADVANCED_SENTENCES },
    expert: { type: 'sentences', pool: EXPERT_SENTENCES },
  },
};

function normalizeAsciiText(str) {
  return String(str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function shuffleCopy(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getModeTarget(mode) {
  switch (mode) {
    case 'sprint_15':
      return { mode: 'sprint_15', type: 'time', durationSec: 15, targetWordCount: 110 };
    case 'words_50':
      return { mode: 'words_50', type: 'words', durationSec: null, targetWordCount: 50 };
    case 'words_100':
      return { mode: 'words_100', type: 'words', durationSec: null, targetWordCount: 100 };
    case 'words_250':
      return { mode: 'words_250', type: 'words', durationSec: null, targetWordCount: 250 };
    case 'words_500':
      return { mode: 'words_500', type: 'words', durationSec: null, targetWordCount: 500 };
    default:
      return { mode: 'words_100', type: 'words', durationSec: null, targetWordCount: 100 };
  }
}

/**
 * Generate a clean, keyboard-typable passage for a race session.
 */
function generateRacePassage({
  mode = 'words_100',
  difficulty = 'intermediate',
  language = 'en',
} = {}) {
  const langKey = PASSAGE_REGISTRY[language] ? language : 'en';
  const diffKey = PASSAGE_REGISTRY[langKey][difficulty] ? difficulty : 'intermediate';
  const spec = PASSAGE_REGISTRY[langKey][diffKey];
  const target = getModeTarget(mode);

  const words = [];

  if (spec.type === 'words') {
    while (words.length < target.targetWordCount) {
      const batch = shuffleCopy(spec.pool);
      for (const w of batch) {
        if (words.length >= target.targetWordCount) break;
        // Avoid immediate back-to-back duplicate word
        if (words.length > 0 && words[words.length - 1] === w) continue;
        words.push(w);
      }
    }
  } else {
    while (words.length < target.targetWordCount) {
      const sentences = shuffleCopy(spec.pool);
      for (const sentence of sentences) {
        const cleanTokens = normalizeAsciiText(sentence).split(' ').filter(Boolean);
        for (const token of cleanTokens) {
          if (words.length >= target.targetWordCount) break;
          words.push(token);
        }
        if (words.length >= target.targetWordCount) break;
      }
    }
  }

  const text = words.join(' ');
  return {
    id: `${langKey}_${diffKey}_${target.mode}_${Date.now().toString(36)}`,
    language: langKey,
    difficulty: diffKey,
    mode: target.mode,
    type: target.type,
    durationSec: target.durationSec,
    wordCount: words.length,
    charCount: text.length,
    words,
    text,
  };
}

module.exports = {
  generateRacePassage,
  getModeTarget,
  PASSAGE_REGISTRY,
};
