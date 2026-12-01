const express = require('express');
const router = express.Router();
const typingController = require('../controllers/typingController');
const raceController = require('../controllers/raceController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');
const { contentCreationLimiter } = require('../middleware/rateLimiter');

// Submit typing score (registered or guest)
router.post(['/submit', '/results'], optionalAuth, typingController.submitResult);
router.get('/leaderboard', optionalAuth, typingController.getLeaderboard);
router.get('/contest', optionalAuth, typingController.getWeeklyContest);
router.get('/profile/:username', optionalAuth, typingController.getProfile);

// 3D Multiplayer Racing & Garage Endpoints (registered BEFORE wildcard '/:id' routes)
router.get('/racing/profile', requireAuth, raceController.getMyRacingProfile);
router.put('/racing/garage', requireAuth, raceController.updateGarage);
router.post('/racing/garage/unlock', requireAuth, raceController.unlockGarageItem);
router.get('/racing/history', requireAuth, raceController.getRacingHistory);
router.get('/racing/leaderboard', optionalAuth, raceController.getRacingLeaderboard);

router.get('/rooms', optionalAuth, raceController.listPublicRooms);
router.post('/rooms', requireAuth, contentCreationLimiter, raceController.createRoomHttp);
router.get('/rooms/:code', optionalAuth, raceController.getRoomPreviewHttp);
router.post('/rooms/:code/invite', requireAuth, contentCreationLimiter, raceController.inviteFriendToRoom);
router.get('/users/online', requireAuth, raceController.getOnlineDirectoryUsers);

// Admin Leaderboard Moderation
router.delete('/leaderboard/:id', requireAuth, requireAdmin, typingController.removeLeaderboardEntry);
router.delete('/leaderboard/user/:userId', requireAuth, requireAdmin, typingController.removeUserFromLeaderboard);

// Typing Challenges / 1v1 Duels (supports /typing/challenges, /api/typing/challenges, /api/challenges, /challenges)
router.post(['/challenges', '/api/typing/challenges', '/typing/challenges', '/'], optionalAuth, typingController.createChallenge);
router.get(['/challenges', '/api/typing/challenges', '/typing/challenges', '/'], optionalAuth, typingController.getChallenges);
router.get(['/challenges/:id', '/api/typing/challenges/:id', '/typing/challenges/:id', '/:id'], optionalAuth, typingController.getChallengeById);
router.post(['/challenges/:id/complete', '/api/typing/challenges/:id/complete', '/typing/challenges/:id/complete', '/:id/complete'], optionalAuth, typingController.completeChallenge);
router.post(['/challenges/:id/decline', '/api/typing/challenges/:id/decline', '/typing/challenges/:id/decline', '/:id/decline'], optionalAuth, typingController.declineChallenge);

module.exports = router;

