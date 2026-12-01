const mongoose = require('mongoose');

const carConfigSchema = new mongoose.Schema(
  {
    selectedCarId: { type: String, default: 'street_phantom' },
    paintColor: { type: String, default: '#ef4444' },
    neonUnderglow: { type: String, default: '#38bdf8' },
    decalId: { type: String, default: 'none' },
    wheelId: { type: String, default: 'sport_5spoke' },
    licensePlate: { type: String, default: '' },
  },
  { _id: false }
);

const raceParticipantSnapshotSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    username: { type: String, required: true },
    name: { type: String, default: 'Racer' },
    avatarUrl: { type: String, default: '' },
    isReady: { type: Boolean, default: false },
    isBot: { type: Boolean, default: false },
    carConfig: { type: carConfigSchema, default: () => ({}) },
  },
  { _id: false }
);

const raceRoomSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Clearfeed Grand Prix',
    },
    visibility: {
      type: String,
      enum: ['private', 'public'],
      default: 'private',
      index: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['lobby', 'countdown', 'racing', 'finished', 'closed'],
      default: 'lobby',
      index: true,
    },
    config: {
      mode: {
        type: String,
        enum: ['sprint_15', 'words_50', 'words_100', 'words_250', 'words_500'],
        default: 'words_100',
      },
      difficulty: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'intermediate',
      },
      language: {
        type: String,
        default: 'en',
      },
      trackTheme: {
        type: String,
        enum: ['neon_coast', 'cyber_district', 'mountain_pass'],
        default: 'neon_coast',
      },
      maxPlayers: {
        type: Number,
        min: 2,
        max: 6,
        default: 6,
      },
      allowAiPractice: {
        type: Boolean,
        default: false,
      },
    },
    participants: {
      type: [raceParticipantSnapshotSchema],
      default: [],
    },
    activeSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RaceSession',
      default: null,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 2 * 60 * 60 * 1000),
    },
  },
  { timestamps: true }
);

raceRoomSchema.index({ visibility: 1, status: 1, updatedAt: -1 });
raceRoomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RaceRoom', raceRoomSchema);
