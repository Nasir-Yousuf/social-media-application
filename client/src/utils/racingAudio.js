// Synthesizer Web Audio Engine for Clearfeed 3D Multiplayer Typing Race
// Zero external audio asset dependencies, explicit user-gesture initialization, independent controls.

const STORAGE_MUTED = 'clearfeed_racing_muted';
const STORAGE_ENGINE_MUTED = 'clearfeed_racing_engine_muted';
const STORAGE_SFX_MUTED = 'clearfeed_racing_sfx_muted';
const STORAGE_VOLUME = 'clearfeed_racing_volume';

class RacingAudioEngine {
  constructor() {
    this.ctx = null;
    this.hasUserGesture = false;
    this.isMuted = this.readBool(STORAGE_MUTED, false);
    this.engineMuted = this.readBool(STORAGE_ENGINE_MUTED, false);
    this.sfxMuted = this.readBool(STORAGE_SFX_MUTED, false);
    this.masterVolume = this.readVolume();
    this.engineGain = null;
    this.engineOsc = null;
    this.engineSub = null;
    this.engineHarmonic = null;
    this.engineFilter = null;
    this.isEngineRunning = false;
    this.currentBaseFreq = 52;
    this.lastGear = 1;
  }

  readBool(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val === 'true';
    } catch {
      return fallback;
    }
  }

  readVolume() {
    try {
      const raw = Number(localStorage.getItem(STORAGE_VOLUME));
      if (!Number.isNaN(raw) && raw >= 0 && raw <= 1) return raw;
    } catch {}
    return 0.75;
  }

  unlockFromGesture() {
    this.hasUserGesture = true;
    this.init();
  }

  init() {
    if (!this.hasUserGesture) return;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  getSettings() {
    return {
      isMuted: this.isMuted,
      engineMuted: this.engineMuted,
      sfxMuted: this.sfxMuted,
      masterVolume: this.masterVolume,
    };
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    try {
      localStorage.setItem(STORAGE_MUTED, this.isMuted ? 'true' : 'false');
    } catch {}
    if (this.isMuted) {
      this.stopEngine();
    }
  }

  setEngineMuted(muted) {
    this.engineMuted = Boolean(muted);
    try {
      localStorage.setItem(STORAGE_ENGINE_MUTED, this.engineMuted ? 'true' : 'false');
    } catch {}
    if (this.engineMuted) {
      this.stopEngine();
    }
  }

  setSfxMuted(muted) {
    this.sfxMuted = Boolean(muted);
    try {
      localStorage.setItem(STORAGE_SFX_MUTED, this.sfxMuted ? 'true' : 'false');
    } catch {}
  }

  setMasterVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    try {
      localStorage.setItem(STORAGE_VOLUME, String(this.masterVolume));
    } catch {}
    if (this.engineGain && this.ctx && this.isEngineRunning) {
      try {
        this.engineGain.gain.setTargetAtTime(0.08 * this.masterVolume, this.ctx.currentTime, 0.08);
      } catch {}
    }
  }

  getMuted() {
    return this.isMuted;
  }

  canPlaySfx() {
    return !this.isMuted && !this.sfxMuted && this.masterVolume > 0 && this.hasUserGesture;
  }

  canPlayEngine() {
    return !this.isMuted && !this.engineMuted && this.masterVolume > 0 && this.hasUserGesture;
  }

  scale(gain) {
    return Math.max(0.0001, gain * this.masterVolume);
  }

  playKey(isCorrect = true) {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (isCorrect) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 0.03);
        gain.gain.setValueAtTime(this.scale(0.07), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(155, now);
        osc.frequency.linearRampToValueAtTime(85, now + 0.08);
        gain.gain.setValueAtTime(this.scale(0.11), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      }

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch (_) {}
  }

  playCountdown(count) {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const isGo = count <= 0;
      const freq = isGo ? 987.77 : 493.88;
      const duration = isGo ? 0.42 : 0.18;

      osc.type = isGo ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (isGo) {
        osc.frequency.exponentialRampToValueAtTime(1380, now + duration);
      }

      gain.gain.setValueAtTime(this.scale(0.2), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (_) {}
  }

  playRaceStart() {
    this.playCountdown(0);
  }

  playNitro() {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const whistle = this.ctx.createOscillator();
      const whistleGain = this.ctx.createGain();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(520, now);
      whistle.frequency.exponentialRampToValueAtTime(1950, now + 0.32);
      whistleGain.gain.setValueAtTime(this.scale(0.14), now);
      whistleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      whistle.connect(whistleGain);
      whistleGain.connect(this.ctx.destination);
      whistle.start(now);
      whistle.stop(now + 0.38);
    } catch (_) {}
  }

  playOvertake() {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.34);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(500, now + 0.34);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.scale(0.16), now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } catch (_) {}
  }

  playFinishLine() {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.24);
      gain.gain.setValueAtTime(this.scale(0.18), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch (_) {}
  }

  playVictory() {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = now + idx * 0.095;
        const dur = 0.28;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(this.scale(0.16), startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + dur + 0.05);
      });
    } catch (_) {}
  }

  playAchievement() {
    if (!this.canPlaySfx()) return;
    this.init();
    if (!this.ctx) return;

    try {
      const notes = [659.25, 783.99, 987.77, 1318.51];
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + idx * 0.075;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(this.scale(0.15), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    } catch (_) {}
  }

  revThrottle() {
    if (!this.canPlayEngine() || !this.isEngineRunning || !this.engineOsc || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const surgeFreq = this.currentBaseFreq + 26;
      this.engineOsc.frequency.setValueAtTime(surgeFreq, now);
      this.engineOsc.frequency.setTargetAtTime(this.currentBaseFreq, now + 0.04, 0.08);
    } catch (_) {}
  }

  startEngine(speedKmH = 0) {
    if (!this.canPlayEngine()) return;
    this.init();
    if (!this.ctx) return;

    if (this.isEngineRunning) {
      this.updateEnginePitch(speedKmH);
      return;
    }

    try {
      const now = this.ctx.currentTime;
      this.engineOsc = this.ctx.createOscillator();
      this.engineSub = this.ctx.createOscillator();
      this.engineHarmonic = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineFilter = this.ctx.createBiquadFilter();

      this.engineOsc.type = 'sawtooth';
      this.engineSub.type = 'triangle';
      this.engineHarmonic.type = 'sawtooth';

      const baseFreq = 46 + Math.min(220, (speedKmH || 20) * 0.9);
      this.currentBaseFreq = baseFreq;

      this.engineOsc.frequency.setValueAtTime(baseFreq, now);
      this.engineSub.frequency.setValueAtTime(baseFreq * 0.5, now);
      this.engineHarmonic.frequency.setValueAtTime(baseFreq * 1.5, now);

      this.engineGain.gain.setValueAtTime(this.scale(0.075), now);

      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.setValueAtTime(460, now);
      this.engineFilter.Q.setValueAtTime(2.0, now);

      this.engineOsc.connect(this.engineFilter);
      this.engineSub.connect(this.engineFilter);
      this.engineHarmonic.connect(this.engineFilter);

      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      this.engineOsc.start(now);
      this.engineSub.start(now);
      this.engineHarmonic.start(now);
      this.isEngineRunning = true;
    } catch (_) {}
  }

  updateEnginePitch(speedKmH = 0, isNitro = false) {
    if (!this.isEngineRunning || !this.engineOsc || !this.ctx || !this.canPlayEngine()) return;
    try {
      const now = this.ctx.currentTime;
      const safeSpeed = Math.max(0, Number(speedKmH) || 0);
      const targetFreq = 46 + Math.min(240, safeSpeed * 1.05) + (isNitro ? 65 : 0);
      this.currentBaseFreq = targetFreq;

      this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      if (this.engineSub) {
        this.engineSub.frequency.setTargetAtTime(targetFreq * 0.5, now, 0.08);
      }
      if (this.engineHarmonic) {
        this.engineHarmonic.frequency.setTargetAtTime(targetFreq * 1.5, now, 0.08);
      }
      if (this.engineFilter) {
        const filterCutoff = 420 + Math.min(1650, safeSpeed * 8) + (isNitro ? 500 : 0);
        this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.1);
      }
      if (this.engineGain) {
        const baseVol = 0.065 + Math.min(0.055, safeSpeed * 0.00035) + (isNitro ? 0.03 : 0);
        this.engineGain.gain.setTargetAtTime(this.scale(baseVol), now, 0.1);
      }
    } catch (_) {}
  }

  stopEngine() {
    if (!this.isEngineRunning) return;
    try {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
      }
      setTimeout(() => {
        try {
          if (this.engineOsc) this.engineOsc.stop();
          if (this.engineSub) this.engineSub.stop();
          if (this.engineHarmonic) this.engineHarmonic.stop();
        } catch (_) {}
        this.engineOsc = null;
        this.engineSub = null;
        this.engineHarmonic = null;
        this.engineGain = null;
        this.engineFilter = null;
        this.isEngineRunning = false;
      }, 65);
    } catch (_) {
      this.isEngineRunning = false;
    }
  }
}

export const racingAudio = new RacingAudioEngine();
export default racingAudio;
