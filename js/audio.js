(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  /**
   * Procedural Web Audio API sound engine for Locked Ward.
   * Synthesizes footsteps, doors, pickups, switches, generators, damage, and UI sounds
   * with zero external audio asset dependencies.
   */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
      this.ambientNodes = null;

      this.volume = 0.8;
      this.muted = false;
      this.stepAlternate = false;
    }

    /**
     * Unlocks or initializes the Web Audio context on user interaction.
     */
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer(this.ctx);
        this._syncGain();
      }

      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    /**
     * @param {number} volume 0..1
     */
    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, volume));
      this._syncGain();
    }

    /**
     * @param {boolean} muted
     */
    setMuted(muted) {
      this.muted = Boolean(muted);
      this._syncGain();
    }

    _syncGain() {
      if (!this.masterGain || !this.ctx) return;
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    _createNoiseBuffer(ctx) {
      const length = ctx.sampleRate;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _canPlay() {
      if (this.muted || this.volume <= 0) return false;
      if (!this.ctx || this.ctx.state !== 'running') return false;
      return true;
    }

    /**
     * Starts a subtle low-volume hospital ambient hum while playing.
     */
    setAmbientActive(active) {
      if (!this.ctx || !this.masterGain) return;

      if (active && !this.ambientNodes) {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 54;
        osc2.type = 'triangle';
        osc2.frequency.value = 56.5;

        filter.type = 'lowpass';
        filter.frequency.value = 140;

        gain.gain.value = 0.035;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc1.start();
        osc2.start();
        this.ambientNodes = { osc1, osc2, gain };
      } else if (!active && this.ambientNodes) {
        const { osc1, osc2 } = this.ambientNodes;
        try {
          osc1.stop();
          osc2.stop();
        } catch {
          // Ignore already stopped oscillators
        }
        this.ambientNodes = null;
      }
    }

    /**
     * Plays a named sound event.
     * @param {string} name
     * @param {object} [meta]
     */
    play(name, meta = {}) {
      this.unlock();
      if (!this._canPlay()) return;

      switch (name) {
        case 'footstep':
          this._playFootstep(Boolean(meta.sprinting));
          break;
        case 'door_open':
          this._playDoorCreak(true);
          break;
        case 'door_close':
          this._playDoorCreak(false);
          break;
        case 'door_locked':
          this._playLockedRattle();
          break;
        case 'door_unlock':
          this._playUnlock();
          break;
        case 'key_pickup':
          this._playChime([523.25, 659.25, 783.99], 0.09, 0.16);
          break;
        case 'battery_pickup':
          this._playChime([392, 587.33], 0.08, 0.14);
          break;
        case 'hidden_pickup':
          this._playChime([440, 554.37, 880], 0.09, 0.18);
          break;
        case 'switch_on':
          this._playSwitch(true);
          break;
        case 'switch_error':
          this._playSwitch(false);
          break;
        case 'generator':
          this._playGenerator();
          break;
        case 'inspect':
          this._playTone(720, 960, 0.09, 'sine', 0.1);
          break;
        case 'medkit':
          this._playChime([440, 659.25], 0.1, 0.14);
          break;
        case 'flashlight':
          this._playTone(1700, 1100, 0.035, 'square', 0.06);
          break;
        case 'damage':
          this._playDamage();
          break;
        case 'ui_click':
          this._playTone(620, 840, 0.045, 'triangle', 0.08);
          break;
        case 'level_complete':
          this._playChime([392, 493.88, 587.33, 783.99], 0.14, 0.22);
          break;
        case 'game_over':
          this._playTone(220, 72, 0.7, 'sawtooth', 0.18);
          break;
      }
    }

    _playFootstep(sprinting) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      this.stepAlternate = !this.stepAlternate;

      // Filtered shoe-scuff noise
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = (this.stepAlternate ? 540 : 620) + (sprinting ? 180 : 0);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      const peak = sprinting ? 0.14 : 0.085;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.1);

      // Subtle low heel thump
      this._playTone(this.stepAlternate ? 92 : 84, 48, 0.065, 'sine', sprinting ? 0.11 : 0.065);
    }

    _playDoorCreak(opening) {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Latch click
      this._playTone(opening ? 480 : 320, opening ? 260 : 140, 0.06, 'triangle', 0.14);

      // Resonant creak sweep
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(opening ? 145 : 195, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(opening ? 210 : 115, now + 0.28);

      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 4.5;

      gain.gain.setValueAtTime(0.001, now + 0.03);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + 0.03);
      osc.stop(now + 0.32);
    }

    _playLockedRattle() {
      const now = this.ctx.currentTime;
      this._playToneAt(now, 155, 110, 0.07, 'square', 0.11);
      this._playToneAt(now + 0.09, 140, 95, 0.09, 'square', 0.11);
    }

    _playUnlock() {
      const now = this.ctx.currentTime;
      this._playToneAt(now, 300, 520, 0.08, 'triangle', 0.14);
      this._playToneAt(now + 0.08, 660, 880, 0.14, 'sine', 0.15);
    }

    _playSwitch(ok) {
      const now = this.ctx.currentTime;
      if (ok) {
        this._playToneAt(now, 420, 840, 0.09, 'square', 0.1);
        this._playToneAt(now + 0.07, 660, 990, 0.12, 'sine', 0.12);
      } else {
        this._playToneAt(now, 240, 120, 0.18, 'sawtooth', 0.14);
        this._playToneAt(now + 0.16, 180, 90, 0.2, 'sawtooth', 0.14);
      }
    }

    _playGenerator() {
      const now = this.ctx.currentTime;
      this._playToneAt(now, 75, 240, 0.65, 'sawtooth', 0.16);
      this._playToneAt(now + 0.25, 440, 880, 0.35, 'sine', 0.14);
    }

    _playDamage() {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      this._playTone(135, 42, 0.22, 'sawtooth', 0.22);

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.2);
    }

    _playChime(freqs, stepTime, gainVal) {
      const now = this.ctx.currentTime;
      freqs.forEach((f, idx) => {
        this._playToneAt(now + idx * stepTime, f, f * 1.02, 0.16, 'sine', gainVal);
      });
    }

    _playTone(startFreq, endFreq, duration, type, volume) {
      this._playToneAt(this.ctx.currentTime, startFreq, endFreq, duration, type, volume);
    }

    _playToneAt(startTime, startFreq, endFreq, duration, type, volume) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
  }

  LockedWard.SoundEngine = SoundEngine;
})();
