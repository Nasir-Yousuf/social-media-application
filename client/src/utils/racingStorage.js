// Client Catalog, Authentic Local Fallbacks, and MongoDB Sync Helpers for 3D Multiplayer Racing

export const CAR_CATALOG = [
  {
    id: 'street_phantom',
    name: 'Street Phantom',
    tier: 'Starter',
    color: '#ef4444',
    accentColor: '#f87171',
    image: '/racing/street_phantom.webp',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Aggressive wide-body street coupe built for crisp launches.',
  },
  {
    id: 'cyber_cruiser',
    name: 'Cyber Cruiser',
    tier: 'Starter',
    color: '#3b82f6',
    accentColor: '#60a5fa',
    image: '/racing/cyber_cruiser.webp',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Sleek electric sportback with balanced aero profile.',
  },
  {
    id: 'neon_gt',
    name: 'Neon GT',
    tier: 'Starter',
    color: '#22c55e',
    accentColor: '#4ade80',
    image: '/racing/neon_gt.webp',
    costCoins: 0,
    minLevel: 1,
    unlockedByDefault: true,
    description: 'Lightweight track coupe with twin rear diffuser vents.',
  },
  {
    id: 'thunder_rs',
    name: 'Thunder RS',
    tier: 'Pro',
    color: '#eab308',
    accentColor: '#fde047',
    image: '/racing/thunder_rs.webp',
    costCoins: 250,
    minLevel: 2,
    unlockedByDefault: false,
    description: 'Downforce-heavy GT racer with sculpted splitters and rear wing.',
  },
  {
    id: 'shadow_v12',
    name: 'Shadow V12',
    tier: 'Elite',
    color: '#a855f7',
    accentColor: '#c084fc',
    image: '/racing/shadow_v12.webp',
    costCoins: 500,
    minLevel: 3,
    unlockedByDefault: false,
    description: 'Mid-engine hypercar silhouette forged for championship circuits.',
  },
  {
    id: 'apex_x',
    name: 'Apex X',
    tier: 'Legendary',
    color: '#e2e8f0',
    accentColor: '#38bdf8',
    image: '/racing/apex_x.webp',
    costCoins: 900,
    minLevel: 5,
    unlockedByDefault: false,
    description: 'Prototype cyber-le-mans wedge engineered with halo aero canopy.',
  },
];

export const getCarModel = (carId) =>
  CAR_CATALOG.find((c) => c.id === carId) || CAR_CATALOG[0];

export const RACE_MODES = [
  { id: 'sprint_15', label: 'Sprint (15s)', shortLabel: '15s Sprint', type: 'time', durationSec: 15, wordCount: 110, trackLengthMeters: 300 },
  { id: 'words_50', label: 'Short Race (50 Words)', shortLabel: '50 Words', type: 'words', durationSec: null, wordCount: 50, trackLengthMeters: 400 },
  { id: 'words_100', label: 'Standard Race (100 Words)', shortLabel: '100 Words', type: 'words', durationSec: null, wordCount: 100, trackLengthMeters: 650 },
  { id: 'words_250', label: 'Long Race (250 Words)', shortLabel: '250 Words', type: 'words', durationSec: null, wordCount: 250, trackLengthMeters: 1100 },
  { id: 'words_500', label: 'Endurance (500 Words)', shortLabel: '500 Words', type: 'words', durationSec: null, wordCount: 500, trackLengthMeters: 1800 },
];

export const DIFFICULTY_LEVELS = [
  { id: 'beginner', label: 'Beginner', description: 'Common lowercase words' },
  { id: 'intermediate', label: 'Intermediate', description: 'Natural prose & punctuation' },
  { id: 'advanced', label: 'Advanced', description: 'Technical prose & mixed case' },
  { id: 'expert', label: 'Expert', description: 'Complex syntax, numbers & symbols' },
];

export const TRACK_CIRCUITS = [
  { id: 'neon_coast', name: 'Neon Coast', desc: 'Coastal highway under dusk city lights', bgImage: '/racing/track_neon_coast.webp' },
  { id: 'cyber_district', name: 'Cyber District', desc: 'High-contrast downtown boulevard', bgImage: '/racing/track_neon_coast.webp' },
  { id: 'mountain_pass', name: 'Sunset Pass', desc: 'Alpine twilight expressway', bgImage: '/racing/track_neon_coast.webp' },
];

export const PAINT_PRESETS = [
  { key: 'paint:#ef4444', label: 'Crimson Red', value: '#ef4444', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#3b82f6', label: 'Cobalt Blue', value: '#3b82f6', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#22c55e', label: 'Emerald Mint', value: '#22c55e', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#a855f7', label: 'Cyber Violet', value: '#a855f7', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'paint:#06b6d4', label: 'Signal Teal', value: '#06b6d4', costCoins: 100, minLevel: 1, unlockedByDefault: false },
  { key: 'paint:#eab308', label: 'Solar Gold', value: '#eab308', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#ec4899', label: 'Hyper Magenta', value: '#ec4899', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#f97316', label: 'Sunset Orange', value: '#f97316', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'paint:#e2e8f0', label: 'Titanium Silver', value: '#e2e8f0', costCoins: 200, minLevel: 3, unlockedByDefault: false },
  { key: 'paint:#0f172a', label: 'Obsidian Stealth', value: '#0f172a', costCoins: 300, minLevel: 4, unlockedByDefault: false },
];

export const NEON_PRESETS = [
  { key: 'neon:#38bdf8', label: 'Ice Cyan', value: '#38bdf8', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#c084fc', label: 'Ultraviolet', value: '#c084fc', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#4ade80', label: 'Pulse Green', value: '#4ade80', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'neon:#f43f5e', label: 'Laser Rose', value: '#f43f5e', costCoins: 120, minLevel: 2, unlockedByDefault: false },
  { key: 'neon:#fde047', label: 'Volt Amber', value: '#fde047', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'neon:#fb923c', label: 'Plasma Orange', value: '#fb923c', costCoins: 180, minLevel: 3, unlockedByDefault: false },
];

export const DECAL_PRESETS = [
  { key: 'decal:none', label: 'Clean Factory', value: 'none', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'decal:racing_stripes', label: 'Twin Stripes', value: 'racing_stripes', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'decal:apex_chevron', label: 'Apex Chevrons', value: 'apex_chevron', costCoins: 150, minLevel: 2, unlockedByDefault: false },
  { key: 'decal:cyber_grid', label: 'Cyber Circuit', value: 'cyber_grid', costCoins: 220, minLevel: 3, unlockedByDefault: false },
  { key: 'decal:flame_fade', label: 'Velocity Fade', value: 'flame_fade', costCoins: 300, minLevel: 4, unlockedByDefault: false },
];

export const WHEEL_PRESETS = [
  { key: 'wheel:sport_5spoke', label: '5-Spoke Alloy', value: 'sport_5spoke', costCoins: 0, minLevel: 1, unlockedByDefault: true },
  { key: 'wheel:carbon_aero', label: 'Carbon Aero', value: 'carbon_aero', costCoins: 140, minLevel: 2, unlockedByDefault: false },
  { key: 'wheel:turbo_fan', label: 'Turbo Fan', value: 'turbo_fan', costCoins: 220, minLevel: 3, unlockedByDefault: false },
  { key: 'wheel:gold_mesh', label: 'Championship Gold', value: 'gold_mesh', costCoins: 350, minLevel: 4, unlockedByDefault: false },
];

export const ACHIEVEMENT_DEFS = [
  { id: 'first_race', title: 'First Race', description: 'Complete your first multiplayer or verified race.', icon: '🏁' },
  { id: 'speed_demon', title: 'Speed Demon', description: 'Reach 80+ WPM in an official race.', icon: '🔥' },
  { id: 'cyber_master', title: 'Supersonic', description: 'Reach 100+ WPM in an official race.', icon: '⚡' },
  { id: 'perfect_accuracy', title: 'Perfect Accuracy', description: 'Finish a race with 100% accuracy.', icon: '🎯' },
  { id: 'wins_10', title: '10 Race Wins', description: 'Claim 1st place in 10 races.', icon: '🏆' },
  { id: 'races_100', title: '100 Races Completed', description: 'Finish 100 races on the circuit.', icon: '🛣️' },
  { id: 'unbeatable_streak', title: 'Unbeatable Streak', description: 'Win 5 races in a row.', icon: '👑' },
];

const STORAGE_RACING_PROFILE = 'clearfeed_racing_profile_v2';
const STORAGE_RACING_GARAGE = 'clearfeed_racing_garage_v2';
const STORAGE_GRAPHICS_PREF = 'clearfeed_racing_2d_fallback';

export const getGraphicsPreference = () => {
  try {
    return localStorage.getItem(STORAGE_GRAPHICS_PREF) === 'true';
  } catch {
    return false;
  }
};

export const setGraphicsPreference = (prefer2D) => {
  try {
    localStorage.setItem(STORAGE_GRAPHICS_PREF, prefer2D ? 'true' : 'false');
  } catch {}
};

export const getDefaultRacingProfile = () => ({
  totalRaces: 0,
  totalWins: 0,
  totalPodiums: 0,
  winPercentage: 0,
  avgRaceWpm: 0,
  highestRaceWpm: 0,
  avgRaceAccuracy: 0,
  bestRaceTimeMs: null,
  totalDistanceMeters: 0,
  currentWinStreak: 0,
  bestWinStreak: 0,
  level: 1,
  xp: 0,
  currentLevelXp: 0,
  nextLevelXp: 200,
  coins: 0,
  achievements: [],
  achievementDefs: ACHIEVEMENT_DEFS,
  racePersonalBests: {},
});

export const getDefaultGarage = (currentUser) => {
  const username = currentUser?.username
    ? currentUser.username.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 8)
    : 'RACER';
  return {
    selectedCarId: 'street_phantom',
    paintColor: '#ef4444',
    neonUnderglow: '#38bdf8',
    decalId: 'none',
    wheelId: 'sport_5spoke',
    licensePlate: username || 'RACER',
    unlockedCars: CAR_CATALOG.filter((c) => c.unlockedByDefault).map((c) => c.id),
    unlockedCosmetics: [
      ...PAINT_PRESETS.filter((p) => p.unlockedByDefault).map((p) => p.key),
      ...NEON_PRESETS.filter((n) => n.unlockedByDefault).map((n) => n.key),
      ...DECAL_PRESETS.filter((d) => d.unlockedByDefault).map((d) => d.key),
      ...WHEEL_PRESETS.filter((w) => w.unlockedByDefault).map((w) => w.key),
    ],
  };
};

export const getRacingProfile = (currentUser) => {
  const base = getDefaultRacingProfile();
  try {
    const key = currentUser?._id ? `${STORAGE_RACING_PROFILE}_${currentUser._id}` : STORAGE_RACING_PROFILE;
    const raw = localStorage.getItem(key);
    if (raw) {
      return { ...base, ...JSON.parse(raw) };
    }
  } catch (_) {}
  return base;
};

export const saveRacingProfileLocally = (profile, currentUser) => {
  try {
    const key = currentUser?._id ? `${STORAGE_RACING_PROFILE}_${currentUser._id}` : STORAGE_RACING_PROFILE;
    localStorage.setItem(key, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent('clearfeed:racingStatsUpdated', { detail: profile }));
  } catch (_) {}
};

export const getPlayerGarage = (currentUser) => {
  const base = getDefaultGarage(currentUser);
  try {
    const key = currentUser?._id ? `${STORAGE_RACING_GARAGE}_${currentUser._id}` : STORAGE_RACING_GARAGE;
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...base, ...parsed };
    }
  } catch (_) {}
  return base;
};

export const savePlayerGarage = (updates, currentUser = null) => {
  try {
    const current = getPlayerGarage(currentUser);
    const merged = { ...current, ...updates };
    const key = currentUser?._id ? `${STORAGE_RACING_GARAGE}_${currentUser._id}` : STORAGE_RACING_GARAGE;
    localStorage.setItem(key, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent('clearfeed:racingGarageUpdated', { detail: merged }));
    return merged;
  } catch (err) {
    console.warn('Failed to save garage settings:', err);
    return null;
  }
};
