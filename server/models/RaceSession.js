const mongoose = require('mongoose');

const raceResultParticipantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    username: { type: String, required: true },
    name: { type: String, default: 'Racer' },
    avatarUrl: { type: String, default: '' },
    isBot: { type: Boolean, default: false },
    rank: { type: Number, required: true, min: 1 },
    wpm: { type: Number, required: true, min: 0, max: 350 },
    rawWpm: { type: Number, default: 0, min: 0, max: 400 },
    accuracy: { type: Number, required: true, min: 0, max: 100 },
    verifiedChars: { type: Number, default: 0 },
    errorCount: { type: Number, default: 0 },
    completionTimeMs: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
    coinsEarned: { type: Number, default: 0 },
    carConfig: {
      selectedCarId: { type: String, default: 'street_phantom' },
      paintColor: { type: String, default: '#ef4444' },
      decalId: { type: String, default: 'none' },
    },
  },
  { _id: false }
);

const raceSessionSchema = new mongoose.Schema(
  {
    roomCode: {
      type: String,
      required: true,
      uppercase: true,
      index: true,
    },
    roomType: {
      type: String,
      enum: ['private', 'public', 'practice'],
      default: 'private',
    },
    mode: {
      type: String,
      enum: ['sprint_15', 'words_50', 'words_100', 'words_250', 'words_500'],
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      required: true,
      index: true,
    },
    language: {
      type: String,
      default: 'en',
    },
    trackTheme: {
      type: String,
      default: 'neon_coast',
    },
    passageWordCount: {
      type: Number,
      required: true,
    },
    passageCharCount: {
      type: Number,
      required: true,
    },
    durationMs: {
      type: Number,
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      required: true,
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    results: {
      type: [raceResultParticipantSchema],
      default: [],
    },
  },
  { timestamps: true }
);

raceSessionSchema.index({ 'results.user': 1, createdAt: -1 });
raceSessionSchema.index({ mode: 1, difficulty: 1, createdAt: -1 });

module.exports = mongoose.model('RaceSession', raceSessionSchema);
