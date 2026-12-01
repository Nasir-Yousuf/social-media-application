const mongoose = require('mongoose');

const typingProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    testsCompleted: {
      type: Number,
      default: 0,
    },
    bestWpm: {
      type: Number,
      default: 0,
      index: true,
    },
    avgWpm: {
      type: Number,
      default: 0,
    },
    bestAccuracy: {
      type: Number,
      default: 0,
    },
    highestCombo: {
      type: Number,
      default: 0,
    },
    totalWordsTyped: {
      type: Number,
      default: 0,
    },
    currentRank: {
      type: String,
      default: 'Novice',
    },
    xp: {
      type: Number,
      default: 0,
    },
    badges: {
      type: [String],
      default: ['⌨️ Keyboard Initiate'],
    },
    personalBests: {
      type: Map,
      of: {
        wpm: Number,
        rawWpm: Number,
        accuracy: Number,
        mode: String,
        duration: Number,
        date: { type: Date, default: Date.now },
      },
      default: () => new Map(),
    },
    recentScores: [
      {
        wpm: Number,
        accuracy: Number,
        mode: String,
        duration: Number,
        date: { type: Date, default: Date.now },
      },
    ],
    // 3D Multiplayer Racing Stats & Progression
    totalRaces: {
      type: Number,
      default: 0,
    },
    totalWins: {
      type: Number,
      default: 0,
    },
    totalPodiums: {
      type: Number,
      default: 0,
    },
    avgRaceWpm: {
      type: Number,
      default: 0,
    },
    highestRaceWpm: {
      type: Number,
      default: 0,
      index: true,
    },
    avgRaceAccuracy: {
      type: Number,
      default: 0,
    },
    bestRaceTimeMs: {
      type: Number,
      default: null,
    },
    totalDistanceMeters: {
      type: Number,
      default: 0,
    },
    currentWinStreak: {
      type: Number,
      default: 0,
    },
    bestWinStreak: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    coins: {
      type: Number,
      default: 0,
    },
    racePersonalBests: {
      type: Map,
      of: {
        wpm: Number,
        accuracy: Number,
        completionTimeMs: Number,
        difficulty: String,
        date: { type: Date, default: Date.now },
      },
      default: () => new Map(),
    },
    achievements: [
      {
        _id: false,
        id: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        icon: { type: String, default: '🏆' },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    garage: {
      selectedCarId: { type: String, default: 'street_phantom' },
      paintColor: { type: String, default: '#ef4444' },
      neonUnderglow: { type: String, default: '#38bdf8' },
      decalId: { type: String, default: 'none' },
      wheelId: { type: String, default: 'sport_5spoke' },
      licensePlate: { type: String, default: '' },
      unlockedCars: {
        type: [String],
        default: ['street_phantom', 'cyber_cruiser', 'neon_gt'],
      },
      unlockedCosmetics: {
        type: [String],
        default: [
          'paint:#ef4444',
          'paint:#3b82f6',
          'paint:#22c55e',
          'paint:#a855f7',
          'neon:#38bdf8',
          'neon:#c084fc',
          'neon:#4ade80',
          'decal:none',
          'decal:racing_stripes',
          'wheel:sport_5spoke',
        ],
      },
    },
  },
  { timestamps: true }
);

// Compound index for instant leaderboard querying by typing speed
typingProfileSchema.index({ bestWpm: -1, bestAccuracy: -1, updatedAt: -1 });
typingProfileSchema.index({ highestRaceWpm: -1, totalWins: -1, updatedAt: -1 });

module.exports = mongoose.model('TypingProfile', typingProfileSchema);
