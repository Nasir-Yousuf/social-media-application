import assert from 'assert';
import socketService from '../src/services/socket.js';
import { generatePracticePassage } from '../src/data/typing/passages.js';
import {
  ACHIEVEMENT_DEFS,
  CAR_CATALOG,
  DIFFICULTY_LEVELS,
  RACE_MODES,
  getCarModel,
  getDefaultGarage,
  getDefaultRacingProfile,
} from '../src/utils/racingStorage.js';

console.log('🏁 Running Clearfeed 3D Racing Client Utils Tests...\n');

// 1. All 5 modes produce exact expected lengths & clean ASCII prose
const expectedWordTargets = {
  sprint_15: 110,
  words_50: 50,
  words_100: 100,
  words_250: 250,
  words_500: 500,
};

for (const modeSpec of RACE_MODES) {
  for (const diffSpec of DIFFICULTY_LEVELS) {
    const res = generatePracticePassage({
      mode: modeSpec.id,
      difficulty: diffSpec.id,
      language: 'en',
    });
    assert.strictEqual(res.wordCount, expectedWordTargets[modeSpec.id]);
    assert.strictEqual(res.text.split(' ').length, expectedWordTargets[modeSpec.id]);
    assert.strictEqual(res.charCount, res.text.length);
    assert.ok(/^[\x20-\x7E]+$/.test(res.text), `Non-ASCII character in ${modeSpec.id}/${diffSpec.id}`);
    assert.ok(!res.text.includes('  '), `Double space in ${modeSpec.id}/${diffSpec.id}`);
  }
}
console.log('  PASS: All 20 (5 modes x 4 difficulties) passages pass ASCII & word count invariants');

// 2. Extensible language fallback defaults cleanly to English
const fallbackLang = generatePracticePassage({ mode: 'words_50', difficulty: 'beginner', language: 'es' });
assert.strictEqual(fallbackLang.wordCount, 50);
console.log('  PASS: Unknown language gracefully falls back to base catalog');

// 3. Default player profile starts strictly at zero (no fake starter telemetry)
const profile = getDefaultRacingProfile();
assert.strictEqual(profile.totalRaces, 0);
assert.strictEqual(profile.totalWins, 0);
assert.strictEqual(profile.highestRaceWpm, 0);
assert.strictEqual(profile.level, 1);
assert.strictEqual(profile.coins, 0);
assert.ok(ACHIEVEMENT_DEFS.length >= 6);
console.log('  PASS: Default racing profile has authentic zeroed starter telemetry');

// 4. Garage catalog & default starter unlocks
assert.strictEqual(CAR_CATALOG.length, 6);
for (const car of CAR_CATALOG) {
  assert.ok(car.image.endsWith('.webp'), `Expected .webp asset for ${car.id}, got ${car.image}`);
}
const garage = getDefaultGarage({ username: 'Test_Driver!' });
assert.strictEqual(garage.licensePlate, 'TEST_DRI');
assert.deepStrictEqual(garage.unlockedCars, ['street_phantom', 'cyber_cruiser', 'neon_gt']);
assert.strictEqual(getCarModel('apex_x').name, 'Apex X');
assert.strictEqual(getCarModel('nonexistent').id, 'street_phantom');
console.log('  PASS: Garage catalog (.webp paths, starter cars, getCarModel) verified');

// 5. SocketService client contract verification
assert.strictEqual(typeof socketService.getIsConnected, 'function');
assert.strictEqual(socketService.getIsConnected(), false);
assert.strictEqual(typeof socketService.leaveRaceMatchmaking, 'function');
assert.strictEqual(typeof socketService.leaveMatchmaking, 'function');
assert.strictEqual(typeof socketService.createRaceRoom, 'function');
assert.strictEqual(typeof socketService.joinRaceRoom, 'function');
console.log('  PASS: SocketService exposes getIsConnected, leaveRaceMatchmaking, and racing RPC helpers');
