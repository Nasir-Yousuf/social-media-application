/**
 * Canonical Server Catalog for Clearfeed 3D Racing Arena
 * Defines race modes, difficulties, car models, cosmetics, progression formulas, and achievements.
 * Cosmetics are strictly visual and provide zero typing or racing speed advantage.
 */

const RACE_MODES = {
  sprint_15: {
    id: 'sprint_15',
    label: 'Sprint (15s)',
    shortLabel: '15s Sprint',
    type: 'time',
    durationSec: 15,
    wordCount: 110,
    trackLengthMeters: 300,
    description: 'Type as fast as possible before the 15-second clock hits zero.',
  },
  words_50: {
    id: 'words_50',
    label: 'Short Race (50 Words)',
    shortLabel: '50 Words',
    type: 'words',
    durationSec: null,
    wordCount: 50,
    trackLengthMeters: 400,
    description: 'Quick 50-word sprint to the checkered flag.',
  },
  words_100: {
    id: 'words_100',
    label: 'Standard Race (100 Words)',
    shortLabel: '100 Words',
    type: 'words',
    durationSec: null,
    wordCount: 100,
    trackLengthMeters: 650,
    description: 'Balanced 100-word championship circuit.',
  },
  words_250: {
    id: 'words_250',
    label: 'Long Race (250 Words)',
    shortLabel: '250 Words',
    type: 'words',
    durationSec: null,
    wordCount: 250,
    trackLengthMeters: 1100,
    description: 'High-focus 250-word grand tourer stage.',
  },
  words_500: {
    id: 'words_500',
    label: 'Endurance (500 Words)',
    shortLabel: '500 Words',
    type: 'words',
    durationSec: null,
    wordCount: 500,
    trackLengthMeters: 1800,
    description: 'Ultimate 500-word typing endurance marathon.',
  },
};

const DIFFICULTY_LEVELS = {
  beginner: { id: 'beginner', label: 'Beginner', description: 'Common lowercase words with smooth flow' },
  intermediate: { id: 'intermediate', label: 'Intermediate', description: 'Everyday sentences with natural punctuation' },
  advanced: { id: 'advanced', label: 'Advanced', description: 'Rich prose, mixed case, and technical terms' },
  expert: { id: 'expert', label: 'Expert', description: 'Complex syntax, symbols, numbers, and high vocabulary' },
};

const TRACK_THEMES = ['neon_coast', 'cyber_district', 'mountain_pass'];

const CAR_MODELS = [
  {
    id: 'street_phantom',
    name: 'Street Phantom',
    tier: 'Starter',
    defaultPaint: '#ef4444',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Aggressive wide-body street coupe built for crisp launches.',
  },
  {
    id: 'cyber_cruiser',
    name: 'Cyber Cruiser',
    tier: 'Starter',
    defaultPaint: '#3b82f6',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Sleek electric sportback with balanced aero profile.',
  },
  {
    id: 'neon_gt',
    name: 'Neon GT',
    tier: 'Starter',
    defaultPaint: '#22c55e',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Lightweight track coupe with twin rear diffuser vents.',
  },
  {
    id: 'thunder_rs',
    name: 'Thunder RS',
    tier: 'Pro',
    defaultPaint: '#eab308',
    costCoins: 250,
    minLevel: 2,
    unlockedByDefault: false,
    description: 'Downforce-heavy GT racer with sculpted splitters and rear wing.',
  },
  {
    id: 'shadow_v12',
    name: 'Shadow V12',
    tier: 'Elite',
    defaultPaint: '#a855f7',
    costCoins: 500,
    minLevel: 3,
    unlockedByDefault: false,
    description: 'Mid-engine hypercar silhouette forged for championship circuits.',
  },
  {
    id: 'apex_x',
    name: 'Apex X',
    tier: 'Legendary',
    defaultPaint: '#e2e8f0',
    costCoins: 900,
    minLevel: 5,
    unlockedByDefault: false,
    description: 'Prototype cyber-le-mans wedge engineered with halo aero canopy.',
  },
];

const COSMETIC_ITEMS = [
  // Paints
  { key: 'paint:#ef4444', category: 'paint', label: 'Crimson Red', value: '#ef4444', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#3b82f6', category: 'paint', label: 'Cobalt Blue', value: '#3b82f6', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#22c55e', category: 'paint', label: 'Emerald Mint', value: '#22c55e', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#a855f7', category: 'paint', label: 'Cyber Violet', value: '#a855f7', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#06b6d4', category: 'paint', label: 'Signal Teal', value: '#06b6d4', costCoins: 100, minLevel: 1, unlockedByDefault: false },
  { key: 'paint:#eab308', category: 'paint', label: 'Solar Gold', value: '#eab308', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#ec4899', category: 'paint', label: 'Hyper Magenta', value: '#ec4899', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#f97316', category: 'paint', label: 'Sunset Orange', value: '#f97316', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#e2e8f0', category: 'paint', label: 'Titanium Silver', value: '#e2e8f0', costCoins: 200, minLevel: 3, unlockedByDefault: false },
  { key: 'paint:#0f172a', category: 'paint', label: 'Obsidian Stealth', value: '#0f172a', costCoins: 300, minLevel: 4, unlockedByDefault: false },

  // Neon underglows
  { key: 'neon:#38bdf8', category: 'neon', label: 'Ice Cyan', value: '#38bdf8', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#c084fc', category: 'neon', label: 'Ultraviolet', value: '#c084fc', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#4ade80', category: 'neon', label: 'Pulse Green', value: '#4ade80', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#f43f5e', category: 'neon', label: 'Laser Rose', value: '#f43f5e', costCoins: 120, minLevel: 2, unlockedByDefault: false },
  { key: 'neon:#fde047', category: 'neon', label: 'Volt Amber', value: '#fde047', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'neon:#fb923c', category: 'neon', label: 'Plasma Orange', value: '#fb923c', costCoins: 180, minLevel: 3, unlockedByDefault: false },

  // Decals
  { key: 'decal:none', category: 'decal', label: 'Clean Factory', value: 'none', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'decal:racing_stripes', category: 'decal', label: 'Twin Stripes', value: 'racing_stripes', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'decal:apex_chevron', category: 'decal', label: 'Apex Chevrons', value: 'apex_chevron', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'decal:cyber_grid', category: 'decal', label: 'Cyber Circuit', value: 'cyber_grid', costCoins: 220, minLevel: 3, unlockedByDefault: false },
  { key: 'decal:flame_fade', category: 'decal', label: 'Velocity Fade', value: 'flame_fade', costCoins: 300, minLevel: 4, unlockedByDefault: false },

  // Wheels
  { key: 'wheel:sport_5spoke', category: 'wheel', label: '5-Spoke Alloy', value: 'sport_5spoke', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'wheel:carbon_aero', category: 'wheel', label: 'Carbon Aero', value: 'carbon_aero', costCoins: 140, minLevel: 2, unlockedByDefault: false },
  { key: 'wheel:turbo_fan', category: 'wheel', label: 'Turbo Fan', value: 'turbo_fan', costCoins: 220, minLevel: 3, unlockedByDefault: false },
  { key: 'wheel:gold_mesh', category: 'wheel', label: 'Championship Gold', value: 'gold_mesh', costCoins: 350, minLevel: 4, unlockedByDefault: false },
];

const ACHIEVEMENT_DEFS = [
  { id: 'first_race', title: 'First Race', description: 'Complete your first multiplayer or verified race.', icon: '🏁' },
  { id: 'speed_demon', title: 'Speed Demon', description: 'Reach 80+ WPM in an official race.', icon: '🔥' },
  { id: 'cyber_master', title: 'Supersonic', description: 'Reach 100+ WPM in an official race.', icon: '⚡' },
  { id: 'perfect_accuracy', title: 'Perfect Accuracy', description: 'Finish a race with 100% accuracy.', icon: '🎯' },
  { id: 'wins_10', title: '10 Race Wins', description: 'Claim 1st place in 10 races.', icon: '🏆' },
  { id: 'races_100', title: '100 Races Completed', description: 'Finish 100 races on the circuit.', icon: '🛣️' },
  { id: 'unbeatable_streak', title: 'Unbeatable Streak', description: 'Win 5 races in a row.', icon: '👑' },
];

function computeLevelFromXp(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  // Level 1: 0 XP, Level 2: 200 XP, Level 3: 500 XP, Level 4: 900 XP ...
  let level = 1;
  let threshold = 200;
  let remaining = safeXp;
  while (remaining >= threshold && level < 99) {
    remaining -= threshold;
    level += 1;
    threshold = 150 + level * 100;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
  };
}

function getDefaultUnlockedCars() {
  return CAR_MODELS.filter((c) => c.unlockedByDefault).map((c) => c.id);
}

function getDefaultUnlockedCosmetics() {
  return COSMETIC_ITEMS.filter((c) => c.unlockedByDefault).map((c) => c.key);
}

module.exports = {
  RACE_MODES,
  DIFFICULTY_LEVELS,
  TRACK_THEMES,
  CAR_MODELS,
  COSMETIC_ITEMS,
  ACHIEVEMENT_DEFS,
  computeLevelFromXp,
  getDefaultUnlockedCars,
  getDefaultUnlockedCosmetics,
};
