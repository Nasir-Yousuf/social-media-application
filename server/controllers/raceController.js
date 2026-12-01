const mongoose = require('mongoose');
const User = require('../models/User');
const TypingProfile = require('../models/TypingProfile');
const RaceSession = require('../models/RaceSession');
const Notification = require('../models/Notification');
const { raceRoomManager } = require('../services/raceRoomManager');
const { getIO, getOnlineUserIds, broadcastNotification } = require('../sockets/socketManager');
const {
  RACE_MODES,
  DIFFICULTY_LEVELS,
  CAR_MODELS,
  COSMETIC_ITEMS,
  ACHIEVEMENT_DEFS,
  computeLevelFromXp,
  getDefaultUnlockedCars,
  getDefaultUnlockedCosmetics,
} = require('../utils/racingCatalog');

const EXCLUDED_USERS = [
  'amina_dev',
  'tariq_codes',
  'elena_r',
  'dchen_fullstack',
  'sofia_ux',
  'dr_vance',
  'seed_user_1',
  'seed_user_2',
  'seed_user_3',
  'seed_user_4',
  'seed_user_5',
];

async function ensureTypingProfile(userId, username = '') {
  let profile = await TypingProfile.findOne({ user: userId });
  if (!profile) {
    profile = new TypingProfile({
      user: userId,
      level: 1,
      coins: 0,
      xp: 0,
      garage: {
        selectedCarId: 'street_phantom',
        paintColor: '#ef4444',
        neonUnderglow: '#38bdf8',
        decalId: 'none',
        wheelId: 'sport_5spoke',
        licensePlate: (username || 'RACER').toUpperCase().slice(0, 8),
        unlockedCars: getDefaultUnlockedCars(),
        unlockedCosmetics: getDefaultUnlockedCosmetics(),
      },
    });
    await profile.save();
  } else {
    let dirty = false;
    if (!profile.garage) {
      profile.garage = {
        selectedCarId: 'street_phantom',
        paintColor: '#ef4444',
        neonUnderglow: '#38bdf8',
        decalId: 'none',
        wheelId: 'sport_5spoke',
        licensePlate: (username || 'RACER').toUpperCase().slice(0, 8),
        unlockedCars: getDefaultUnlockedCars(),
        unlockedCosmetics: getDefaultUnlockedCosmetics(),
      };
      dirty = true;
    } else {
      if (!Array.isArray(profile.garage.unlockedCars) || profile.garage.unlockedCars.length === 0) {
        profile.garage.unlockedCars = getDefaultUnlockedCars();
        dirty = true;
      }
      if (!Array.isArray(profile.garage.unlockedCosmetics) || profile.garage.unlockedCosmetics.length === 0) {
        profile.garage.unlockedCosmetics = getDefaultUnlockedCosmetics();
        dirty = true;
      }
      if (!profile.garage.licensePlate && username) {
        profile.garage.licensePlate = username.toUpperCase().slice(0, 8);
        dirty = true;
      }
    }
    if (dirty) await profile.save();
  }
  return profile;
}

function serializeRacingProfile(profile, userDoc = null) {
  const xp = profile?.xp || 0;
  const levelInfo = computeLevelFromXp(xp);
  const totalRaces = profile?.totalRaces || 0;
  const totalWins = profile?.totalWins || 0;
  const winPercentage = totalRaces > 0 ? Math.round((totalWins / totalRaces) * 1000) / 10 : 0;

  return {
    totalRaces,
    totalWins,
    totalPodiums: profile?.totalPodiums || 0,
    winPercentage,
    avgRaceWpm: profile?.avgRaceWpm || 0,
    highestRaceWpm: profile?.highestRaceWpm || 0,
    avgRaceAccuracy: profile?.avgRaceAccuracy || 0,
    bestRaceTimeMs: profile?.bestRaceTimeMs || null,
    totalDistanceMeters: profile?.totalDistanceMeters || 0,
    currentWinStreak: profile?.currentWinStreak || 0,
    bestWinStreak: profile?.bestWinStreak || 0,
    level: levelInfo.level,
    xp,
    currentLevelXp: levelInfo.currentLevelXp,
    nextLevelXp: levelInfo.nextLevelXp,
    coins: profile?.coins || 0,
    achievements: profile?.achievements || [],
    achievementDefs: ACHIEVEMENT_DEFS,
    racePersonalBests: profile?.racePersonalBests
      ? Object.fromEntries(
          profile.racePersonalBests instanceof Map
            ? profile.racePersonalBests.entries()
            : Object.entries(profile.racePersonalBests)
        )
      : {},
    garage: {
      selectedCarId: profile?.garage?.selectedCarId || 'street_phantom',
      paintColor: profile?.garage?.paintColor || '#ef4444',
      neonUnderglow: profile?.garage?.neonUnderglow || '#38bdf8',
      decalId: profile?.garage?.decalId || 'none',
      wheelId: profile?.garage?.wheelId || 'sport_5spoke',
      licensePlate:
        profile?.garage?.licensePlate ||
        (userDoc?.username ? userDoc.username.toUpperCase().slice(0, 8) : 'RACER'),
      unlockedCars: profile?.garage?.unlockedCars || getDefaultUnlockedCars(),
      unlockedCosmetics: profile?.garage?.unlockedCosmetics || getDefaultUnlockedCosmetics(),
    },
  };
}

exports.getMyRacingProfile = async (req, res) => {
  try {
    const profile = await ensureTypingProfile(req.user._id, req.user.username);
    return res.status(200).json({
      profile: serializeRacingProfile(profile, req.user),
      catalog: {
        cars: CAR_MODELS,
        cosmetics: COSMETIC_ITEMS,
        modes: Object.values(RACE_MODES),
        difficulties: Object.values(DIFFICULTY_LEVELS),
        achievements: ACHIEVEMENT_DEFS,
      },
    });
  } catch (err) {
    console.error('getMyRacingProfile error:', err);
    return res.status(500).json({ message: 'Failed to load racing profile.' });
  }
};

exports.updateGarage = async (req, res) => {
  try {
    const profile = await ensureTypingProfile(req.user._id, req.user.username);
    const {
      selectedCarId,
      paintColor,
      neonUnderglow,
      decalId,
      wheelId,
      licensePlate,
    } = req.body || {};

    const unlockedCars = new Set([
      ...getDefaultUnlockedCars(),
      ...(profile.garage?.unlockedCars || []),
    ]);
    const unlockedCosmetics = new Set([
      ...getDefaultUnlockedCosmetics(),
      ...(profile.garage?.unlockedCosmetics || []),
    ]);

    if (selectedCarId !== undefined) {
      const carExists = CAR_MODELS.some((c) => c.id === selectedCarId);
      if (!carExists) {
        return res.status(400).json({ message: 'Invalid car model selected.' });
      }
      if (!unlockedCars.has(selectedCarId)) {
        return res.status(403).json({ message: 'This car must be unlocked in the Garage first.' });
      }
      profile.garage.selectedCarId = selectedCarId;
    }

    if (paintColor !== undefined) {
      const key = `paint:${paintColor}`;
      if (!unlockedCosmetics.has(key)) {
        return res.status(403).json({ message: 'Paint color is locked. Unlock it first.' });
      }
      profile.garage.paintColor = paintColor;
    }

    if (neonUnderglow !== undefined) {
      const key = `neon:${neonUnderglow}`;
      if (!unlockedCosmetics.has(key)) {
        return res.status(403).json({ message: 'Neon underglow is locked. Unlock it first.' });
      }
      profile.garage.neonUnderglow = neonUnderglow;
    }

    if (decalId !== undefined) {
      const key = `decal:${decalId}`;
      if (!unlockedCosmetics.has(key)) {
        return res.status(403).json({ message: 'Decal is locked. Unlock it first.' });
      }
      profile.garage.decalId = decalId;
    }

    if (wheelId !== undefined) {
      const key = `wheel:${wheelId}`;
      if (!unlockedCosmetics.has(key)) {
        return res.status(403).json({ message: 'Wheel style is locked. Unlock it first.' });
      }
      profile.garage.wheelId = wheelId;
    }

    if (licensePlate !== undefined) {
      const cleanPlate = String(licensePlate)
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 8);
      if (cleanPlate) {
        profile.garage.licensePlate = cleanPlate;
      }
    }

    await profile.save();
    return res.status(200).json({
      success: true,
      garage: serializeRacingProfile(profile, req.user).garage,
    });
  } catch (err) {
    console.error('updateGarage error:', err);
    return res.status(500).json({ message: 'Failed to save garage customization.' });
  }
};

exports.unlockGarageItem = async (req, res) => {
  try {
    const { type, id } = req.body || {};
    const profile = await ensureTypingProfile(req.user._id, req.user.username);
    const levelInfo = computeLevelFromXp(profile.xp || 0);
    const currentLevel = levelInfo.level;

    if (type === 'car') {
      const car = CAR_MODELS.find((c) => c.id === id);
      if (!car) return res.status(404).json({ message: 'Car model not found.' });

      const unlockedCars = new Set([
        ...getDefaultUnlockedCars(),
        ...(profile.garage?.unlockedCars || []),
      ]);
      if (unlockedCars.has(car.id)) {
        return res.status(200).json({
          success: true,
          message: 'Car already unlocked.',
          profile: serializeRacingProfile(profile, req.user),
        });
      }

      if (currentLevel < car.minLevel) {
        return res.status(400).json({ message: `Reach Level ${car.minLevel} to unlock ${car.name}.` });
      }
      if ((profile.coins || 0) < car.costCoins) {
        return res.status(400).json({ message: `Need ${car.costCoins} coins to unlock ${car.name}.` });
      }

      const updatedProfile = await TypingProfile.findOneAndUpdate(
        {
          _id: profile._id,
          coins: { $gte: car.costCoins },
        },
        {
          $inc: { coins: -car.costCoins },
          $addToSet: { 'garage.unlockedCars': car.id },
          $set: { 'garage.selectedCarId': car.id },
        },
        { returnDocument: 'after' }
      );
      if (!updatedProfile) {
        return res.status(400).json({ message: `Need ${car.costCoins} coins to unlock ${car.name}.` });
      }

      return res.status(200).json({
        success: true,
        message: `Unlocked ${car.name}!`,
        profile: serializeRacingProfile(updatedProfile, req.user),
      });
    }

    if (type === 'cosmetic') {
      const item = COSMETIC_ITEMS.find((c) => c.key === id);
      if (!item) return res.status(404).json({ message: 'Cosmetic item not found.' });

      const unlockedCosmetics = new Set([
        ...getDefaultUnlockedCosmetics(),
        ...(profile.garage?.unlockedCosmetics || []),
      ]);
      if (unlockedCosmetics.has(item.key)) {
        return res.status(200).json({
          success: true,
          message: 'Cosmetic already unlocked.',
          profile: serializeRacingProfile(profile, req.user),
        });
      }

      if (currentLevel < item.minLevel) {
        return res.status(400).json({ message: `Reach Level ${item.minLevel} to unlock ${item.label}.` });
      }
      if ((profile.coins || 0) < item.costCoins) {
        return res.status(400).json({ message: `Need ${item.costCoins} coins to unlock ${item.label}.` });
      }

      const updatedProfile = await TypingProfile.findOneAndUpdate(
        {
          _id: profile._id,
          coins: { $gte: item.costCoins },
        },
        {
          $inc: { coins: -item.costCoins },
          $addToSet: { 'garage.unlockedCosmetics': item.key },
        },
        { returnDocument: 'after' }
      );
      if (!updatedProfile) {
        return res.status(400).json({ message: `Need ${item.costCoins} coins to unlock ${item.label}.` });
      }

      return res.status(200).json({
        success: true,
        message: `Unlocked ${item.label}!`,
        profile: serializeRacingProfile(updatedProfile, req.user),
      });
    }

    return res.status(400).json({ message: 'Invalid unlock type.' });
  } catch (err) {
    console.error('unlockGarageItem error:', err);
    return res.status(500).json({ message: 'Failed to unlock item.' });
  }
};

exports.getRacingHistory = async (req, res) => {
  try {
    const sessions = await RaceSession.find({ 'results.user': req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.status(200).json({ sessions });
  } catch (err) {
    console.error('getRacingHistory error:', err);
    return res.status(500).json({ message: 'Failed to load race history.' });
  }
};

exports.getRacingLeaderboard = async (req, res) => {
  try {
    const { sortBy = 'wpm' } = req.query;
    const sortSpec =
      sortBy === 'wins'
        ? { totalWins: -1, highestRaceWpm: -1, updatedAt: -1 }
        : { highestRaceWpm: -1, totalWins: -1, updatedAt: -1 };

    const profiles = await TypingProfile.find({
      $or: [{ highestRaceWpm: { $gt: 0 } }, { totalRaces: { $gt: 0 } }],
    })
      .populate('user', 'name username avatarUrl role isApproved')
      .sort(sortSpec)
      .limit(100)
      .lean();

    const leaderboard = profiles
      .filter(
        (p) =>
          p.user &&
          p.user.isApproved !== false &&
          !EXCLUDED_USERS.includes(p.user.username?.toLowerCase())
      )
      .map((p, idx) => ({
        _id: p._id,
        rank: idx + 1,
        highestRaceWpm: p.highestRaceWpm || 0,
        avgRaceWpm: p.avgRaceWpm || 0,
        avgRaceAccuracy: p.avgRaceAccuracy || 0,
        totalRaces: p.totalRaces || 0,
        totalWins: p.totalWins || 0,
        winPercentage:
          p.totalRaces > 0 ? Math.round(((p.totalWins || 0) / p.totalRaces) * 1000) / 10 : 0,
        bestWinStreak: p.bestWinStreak || 0,
        level: computeLevelFromXp(p.xp || 0).level,
        carId: p.garage?.selectedCarId || 'street_phantom',
        user: {
          _id: p.user._id,
          name: p.user.name,
          username: p.user.username,
          avatarUrl: p.user.avatarUrl,
        },
      }));

    return res.status(200).json({ leaderboard });
  } catch (err) {
    console.error('getRacingLeaderboard error:', err);
    return res.status(500).json({ message: 'Failed to load racing leaderboard.' });
  }
};

exports.createRoomHttp = async (req, res) => {
  try {
    const { name, visibility = 'private', config = {}, carConfig = null } = req.body || {};
    const room = await raceRoomManager.createRoom({
      hostUser: req.user,
      socketId: null,
      name,
      visibility,
      config,
      carConfig,
    });
    const formatted = raceRoomManager.formatRoomState(room, { includePassage: false });
    return res.status(201).json({
      room: formatted,
      invitePath: `/typing?room=${room.code}`,
    });
  } catch (err) {
    console.error('createRoomHttp error:', err);
    return res.status(400).json({ message: err.message || 'Could not create racing room.' });
  }
};

exports.listPublicRooms = async (req, res) => {
  try {
    const publicRooms = raceRoomManager.getActivePublicRooms();
    const myRoom = req.user ? raceRoomManager.getRoomByUser(req.user._id) : null;
    return res.status(200).json({
      rooms: publicRooms,
      myActiveRoom: myRoom ? raceRoomManager.formatRoomState(myRoom, { includePassage: false }) : null,
    });
  } catch (err) {
    console.error('listPublicRooms error:', err);
    return res.status(500).json({ message: 'Failed to fetch active rooms.' });
  }
};

exports.getRoomPreviewHttp = async (req, res) => {
  try {
    const { code } = req.params;
    const room = await raceRoomManager.getRoomPreview(code);
    if (!room) {
      return res.status(404).json({ message: 'Room not found or invitation has expired.' });
    }
    return res.status(200).json({ room });
  } catch (err) {
    console.error('getRoomPreviewHttp error:', err);
    return res.status(500).json({ message: 'Failed to look up room.' });
  }
};

exports.inviteFriendToRoom = async (req, res) => {
  try {
    const cleanCode = String(req.params.code || '').trim().toUpperCase();
    const room = await raceRoomManager.restoreRoomFromDbIfNeeded(cleanCode);
    if (!room || room.status === 'closed') {
      return res.status(404).json({ message: 'Racing room not found or expired.' });
    }

    const senderId = req.user._id.toString();
    if (!room.participants.has(senderId)) {
      return res.status(403).json({ message: 'You must be inside the room to invite friends.' });
    }

    const { targetUserId, targetUsername } = req.body || {};
    let targetUser = null;
    if (targetUserId && mongoose.Types.ObjectId.isValid(targetUserId)) {
      targetUser = await User.findById(targetUserId).select('_id name username avatarUrl isApproved');
    } else if (targetUsername) {
      targetUser = await User.findOne({ username: String(targetUsername).toLowerCase().trim() })
        .select('_id name username avatarUrl isApproved');
    }

    if (!targetUser || targetUser.isApproved === false) {
      return res.status(404).json({ message: 'Clearfeed member not found.' });
    }

    if (targetUser._id.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot invite yourself.' });
    }

    const notif = await Notification.create({
      recipient: targetUser._id,
      sender: req.user._id,
      type: 'race_room_invite',
      raceRoomCode: room.code,
      raceRoomMeta: {
        roomName: room.name,
        mode: room.config.mode,
        difficulty: room.config.difficulty,
      },
    });

    try {
      await broadcastNotification(targetUser._id, notif);
    } catch (_) {}

    try {
      const io = getIO();
      if (io) {
        io.to(`user:${targetUser._id.toString()}`).emit('race:invited', {
          roomCode: room.code,
          roomName: room.name,
          mode: room.config.mode,
          difficulty: room.config.difficulty,
          inviter: {
            _id: req.user._id,
            name: req.user.name,
            username: req.user.username,
            avatarUrl: req.user.avatarUrl,
          },
        });
      }
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Room invitation sent to @${targetUser.username}!`,
    });
  } catch (err) {
    console.error('inviteFriendToRoom error:', err);
    return res.status(500).json({ message: 'Failed to send room invitation.' });
  }
};

exports.getOnlineDirectoryUsers = async (req, res) => {
  try {
    const onlineSet = new Set(getOnlineUserIds());
    const currentId = req.user._id;

    const users = await User.find({
      _id: { $ne: currentId },
      isApproved: true,
      role: { $ne: 'ai' },
      username: { $nin: [...EXCLUDED_USERS, 'guest'] },
    })
      .select('_id name username avatarUrl')
      .limit(100)
      .lean();

    const userIds = users.map((u) => u._id);
    const profiles = await TypingProfile.find({ user: { $in: userIds } })
      .select('user highestRaceWpm bestWpm garage.selectedCarId')
      .lean();
    const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

    const racers = users
      .map((u) => {
        const uid = u._id.toString();
        const prof = profileMap.get(uid);
        return {
          _id: uid,
          name: u.name,
          username: u.username,
          avatarUrl: u.avatarUrl,
          isOnline: onlineSet.has(uid),
          bestWpm: prof?.highestRaceWpm || prof?.bestWpm || 0,
          selectedCarId: prof?.garage?.selectedCarId || 'street_phantom',
        };
      })
      .sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || b.bestWpm - a.bestWpm);

    return res.status(200).json({ users: racers });
  } catch (err) {
    console.error('getOnlineDirectoryUsers error:', err);
    return res.status(500).json({ message: 'Failed to load online racers.' });
  }
};

exports.serializeRacingProfile = serializeRacingProfile;
exports.ensureTypingProfile = ensureTypingProfile;
