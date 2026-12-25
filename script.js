'use strict';

/**
 * Locked Ward - Phase 04: Animated Loading Screen & Level Selection
 * Handles initial boot & sector loading sequences, 5 hospital sectors with
 * locked/unlocked states, persistent settings, and atmospheric canvas rendering.
 */

const GAME_CONFIG = {
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DELTA_TIME: 0.1,
  PARTICLE_COUNT: 48,
  STORAGE_KEY: 'lockedWardSettings_v1',
};

const LEVELS = {
  1: {
    code: 'SECTOR 01',
    name: 'Admission Lobby',
    unlocked: true,
    tint: 'rgba(110, 231, 216, ',
    doorAlert: 'rgba(220, 38, 38, ',
  },
  2: {
    code: 'SECTOR 02',
    name: 'Intensive Care Unit',
    unlocked: true,
    tint: 'rgba(56, 189, 248, ',
    doorAlert: 'rgba(239, 68, 68, ',
  },
  3: {
    code: 'SECTOR 03',
    name: 'Isolation Wing 04',
    unlocked: true,
    tint: 'rgba(94, 234, 212, ',
    doorAlert: 'rgba(239, 68, 68, ',
  },
  4: {
    code: 'SECTOR 04',
    name: 'Operating Theatre B',
    unlocked: false,
    tint: 'rgba(248, 113, 113, ',
    doorAlert: 'rgba(220, 38, 38, ',
  },
  5: {
    code: 'SECTOR 05',
    name: 'Sub-Basement Morgue',
    unlocked: false,
    tint: 'rgba(148, 163, 184, ',
    doorAlert: 'rgba(185, 28, 28, ',
  },
};

const BOOT_MESSAGES = [
  'Synchronizing St. Jude security terminal...',
  'Checking Wing 04 containment seals...',
  'Calibrating handheld flashlight optics...',
  'Establishing CAM-04 observation feed...',
];

const DEFAULT_SETTINGS = {
  scanlines: true,
  grain: true,
  flicker: true,
  flashlightPower: 1,
};

class LockedWardGame {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    if (!this.ctx) {
      throw new Error('2D rendering context is not supported in this browser.');
    }

    this.state = 'LOADING'; // 'LOADING' | 'TITLE' | 'ACTIVE'
    this.activeScreen = 'main';
    this.selectedLevel = 1;
    this.settings = this.loadSettings();

    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.bannerTimer = 0;
    this.rafId = null;
    this.loadingTimerId = null;

    this.flashlightOn = true;
    this.keys = new Set();
    this.cameraOffset = { x: 0, y: 0 };

    this.pointer = {
      x: GAME_CONFIG.LOGICAL_WIDTH * 0.5,
      y: GAME_CONFIG.LOGICAL_HEIGHT * 0.5,
      active: false,
    };

    this.particles = this.createDustParticles(GAME_CONFIG.PARTICLE_COUNT);

    // DOM Elements
    this.loadingScreen = document.getElementById('loading-screen');
    this.loadingTitle = document.getElementById('loading-title');
    this.loadingMessage = document.getElementById('loading-message');
    this.loadingBarFill = document.getElementById('loading-bar-fill');
    this.loadingPercent = document.getElementById('loading-percent');
    this.loadingBarWrap = document.querySelector('.loading-bar-wrap');

    this.titleOverlay = document.getElementById('title-overlay');
    this.hudStatus = document.getElementById('hud-status');
    this.hudClock = document.getElementById('hud-clock');
    this.hudMenuBtn = document.getElementById('btn-hud-menu');
    this.selectedLevelPill = document.getElementById('selected-level-pill');
    this.levelFeedback = document.getElementById('level-feedback');

    this.ambientScanlines = document.getElementById('ambient-scanlines');
    this.ambientGrain = document.getElementById('ambient-grain');

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.loop = this.loop.bind(this);
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerMove);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    this.bindMenuEvents();
    this.applySettings();
    this.updateLevelSelectionUI();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);

    // Run initial boot loading sequence
    this.runLoadingSequence('INITIALIZING OBSERVATION FEED', 1300, () => {
      this.setState('TITLE');
    });
  }

  /**
   * Animate the loading screen progress bar & clinical status messages.
   * @param {string} title
   * @param {number} durationMs
   * @param {Function} onComplete
   */
  runLoadingSequence(title, durationMs, onComplete) {
    if (this.loadingTimerId) {
      clearInterval(this.loadingTimerId);
    }

    this.state = 'LOADING';
    this.updateHudStatus();

    if (this.titleOverlay) {
      this.titleOverlay.classList.add('is-hidden');
    }
    if (this.loadingScreen) {
      this.loadingScreen.classList.remove('is-hidden');
    }
    if (this.loadingTitle) {
      this.loadingTitle.textContent = title;
    }

    const startTime = performance.now();
    this.loadingTimerId = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const pct = Math.round(progress * 100);

      if (this.loadingBarFill) {
        this.loadingBarFill.style.width = `${pct}%`;
      }
      if (this.loadingBarWrap) {
        this.loadingBarWrap.setAttribute('aria-valuenow', String(pct));
      }
      if (this.loadingPercent) {
        this.loadingPercent.textContent = `${pct}%`;
      }
      if (this.loadingMessage) {
        const msgIndex = Math.min(
          BOOT_MESSAGES.length - 1,
          Math.floor(progress * BOOT_MESSAGES.length)
        );
        this.loadingMessage.textContent = BOOT_MESSAGES[msgIndex];
      }

      if (progress >= 1) {
        clearInterval(this.loadingTimerId);
        this.loadingTimerId = null;
        if (this.loadingScreen) {
          this.loadingScreen.classList.add('is-hidden');
        }
        onComplete();
      }
    }, 30);
  }

  bindMenuEvents() {
    const playBtn = document.getElementById('btn-play');
    const launchLevelBtn = document.getElementById('btn-launch-level');
    const resetSettingsBtn = document.getElementById('btn-reset-settings');

    if (playBtn) {
      playBtn.addEventListener('click', () => this.startGame());
    }
    if (launchLevelBtn) {
      launchLevelBtn.addEventListener('click', () => this.startGame());
    }
    if (this.hudMenuBtn) {
      this.hudMenuBtn.addEventListener('click', () => this.setState('TITLE'));
    }

    document.querySelectorAll('[data-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        if (target) this.showScreen(target);
      });
    });

    document.querySelectorAll('[data-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-back') || 'main';
        this.showScreen(target);
      });
    });

    // Level selection cards (unlocked vs locked handling)
    document.querySelectorAll('.level-card').forEach((card) => {
      card.addEventListener('click', () => {
        const lvl = Number(card.getAttribute('data-level'));
        const level = LEVELS[lvl];
        if (!level) return;

        if (!level.unlocked) {
          card.classList.remove('is-shake');
          void card.offsetWidth; // trigger CSS animation reflow
          card.classList.add('is-shake');
          if (this.levelFeedback) {
            this.levelFeedback.textContent = `ACCESS DENIED: ${level.code} IS LOCKED`;
            this.levelFeedback.classList.add('is-error');
          }
          return;
        }

        this.selectedLevel = lvl;
        if (this.levelFeedback) {
          this.levelFeedback.textContent = `READY: ${level.code} — ${level.name.toUpperCase()}`;
          this.levelFeedback.classList.remove('is-error');
        }
        this.updateLevelSelectionUI();
      });
    });

    const scanlinesInput = document.getElementById('setting-scanlines');
    const grainInput = document.getElementById('setting-grain');
    const flickerInput = document.getElementById('setting-flicker');
    const flashlightSelect = document.getElementById('setting-flashlight');

    if (scanlinesInput) {
      scanlinesInput.checked = this.settings.scanlines;
      scanlinesInput.addEventListener('change', () => {
        this.settings.scanlines = scanlinesInput.checked;
        this.saveAndApplySettings();
      });
    }

    if (grainInput) {
      grainInput.checked = this.settings.grain;
      grainInput.addEventListener('change', () => {
        this.settings.grain = grainInput.checked;
        this.saveAndApplySettings();
      });
    }

    if (flickerInput) {
      flickerInput.checked = this.settings.flicker;
      flickerInput.addEventListener('change', () => {
        this.settings.flicker = flickerInput.checked;
        this.saveAndApplySettings();
      });
    }

    if (flashlightSelect) {
      flashlightSelect.value = String(this.settings.flashlightPower);
      flashlightSelect.addEventListener('change', () => {
        this.settings.flashlightPower = Number(flashlightSelect.value) || 1;
        this.saveAndApplySettings();
      });
    }

    if (resetSettingsBtn) {
      resetSettingsBtn.addEventListener('click', () => {
        this.settings = { ...DEFAULT_SETTINGS };
        if (scanlinesInput) scanlinesInput.checked = this.settings.scanlines;
        if (grainInput) grainInput.checked = this.settings.grain;
        if (flickerInput) flickerInput.checked = this.settings.flicker;
        if (flashlightSelect) flashlightSelect.value = String(this.settings.flashlightPower);
        this.saveAndApplySettings();
      });
    }
  }

  showScreen(screenName) {
    this.activeScreen = screenName;
    document.querySelectorAll('.menu-screen').forEach((screen) => {
      const isMatch = screen.getAttribute('data-screen') === screenName;
      screen.classList.toggle('is-active', isMatch);
      screen.setAttribute('aria-hidden', String(!isMatch));
    });
  }

  startGame() {
    const level = LEVELS[this.selectedLevel];
    if (!level || !level.unlocked) return;

    this.runLoadingSequence(`ENTERING ${level.code}: ${level.name.toUpperCase()}`, 1100, () => {
      this.bannerTimer = 3.2;
      this.setState('ACTIVE');
    });
  }

  setState(nextState) {
    this.state = nextState;
    if (this.titleOverlay) {
      this.titleOverlay.classList.toggle('is-hidden', nextState !== 'TITLE');
    }
    if (this.hudMenuBtn) {
      this.hudMenuBtn.classList.toggle('is-hidden', nextState !== 'ACTIVE');
    }
    if (nextState === 'TITLE') {
      this.showScreen('main');
    }
    this.updateHudStatus();
  }

  updateLevelSelectionUI() {
    document.querySelectorAll('.level-card').forEach((card) => {
      const lvl = Number(card.getAttribute('data-level'));
      const isSelected = lvl === this.selectedLevel;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', String(isSelected));
    });

    const level = LEVELS[this.selectedLevel];
    if (this.selectedLevelPill && level) {
      this.selectedLevelPill.textContent = `ACTIVE SECTOR: ${level.code} — ${level.name.toUpperCase()}`;
    }
  }

  updateHudStatus() {
    if (!this.hudStatus) return;
    const level = LEVELS[this.selectedLevel];
    if (this.state === 'LOADING') {
      this.hudStatus.textContent = 'STATE: LOADING FEED...';
    } else if (this.state === 'ACTIVE') {
      this.hudStatus.textContent = `STATE: ${level.code} // FLASHLIGHT ${this.flashlightOn ? 'ON' : 'OFF'}`;
    } else {
      this.hudStatus.textContent = `STATE: MAIN MENU // ${level.code}`;
    }
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveAndApplySettings() {
    try {
      localStorage.setItem(GAME_CONFIG.STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
    this.applySettings();
  }

  applySettings() {
    if (this.ambientScanlines) {
      this.ambientScanlines.classList.toggle('is-disabled', !this.settings.scanlines);
    }
    if (this.ambientGrain) {
      this.ambientGrain.classList.toggle('is-disabled', !this.settings.grain);
    }
    document.body.classList.toggle('no-flicker', !this.settings.flicker);
  }

  createDustParticles(count) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      list.push({
        x: Math.random() * GAME_CONFIG.LOGICAL_WIDTH,
        y: Math.random() * GAME_CONFIG.LOGICAL_HEIGHT,
        radius: 0.8 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 10,
        alpha: 0.15 + Math.random() * 0.45,
      });
    }
    return list;
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.LOGICAL_WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  handlePointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    this.pointer.x = ((event.clientX - rect.left) / rect.width) * GAME_CONFIG.LOGICAL_WIDTH;
    this.pointer.y = ((event.clientY - rect.top) / rect.height) * GAME_CONFIG.LOGICAL_HEIGHT;
    this.pointer.active = true;
  }

  handleKeyDown(event) {
    this.keys.add(event.key.toLowerCase());

    if (event.key === 'Escape') {
      if (this.state === 'ACTIVE') {
        this.setState('TITLE');
      } else if (this.state === 'TITLE' && this.activeScreen !== 'main') {
        this.showScreen('main');
      }
      return;
    }

    if (this.state === 'ACTIVE' && event.key.toLowerCase() === 'f') {
      this.flashlightOn = !this.flashlightOn;
      this.updateHudStatus();
    }
  }

  handleKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  loop(timestamp) {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), GAME_CONFIG.MAX_DELTA_TIME);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.elapsedTime += dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }

    let targetX = 0;
    let targetY = 0;
    if (this.state === 'ACTIVE') {
      if (this.keys.has('a') || this.keys.has('arrowleft')) targetX += 26;
      if (this.keys.has('d') || this.keys.has('arrowright')) targetX -= 26;
      if (this.keys.has('w') || this.keys.has('arrowup')) targetY += 14;
      if (this.keys.has('s') || this.keys.has('arrowdown')) targetY -= 14;
    }
    this.cameraOffset.x += (targetX - this.cameraOffset.x) * Math.min(1, dt * 6);
    this.cameraOffset.y += (targetY - this.cameraOffset.y) * Math.min(1, dt * 6);

    if (!this.pointer.active) {
      this.pointer.x =
        GAME_CONFIG.LOGICAL_WIDTH * 0.5 + Math.sin(this.elapsedTime * 0.55) * 140;
      this.pointer.y =
        GAME_CONFIG.LOGICAL_HEIGHT * 0.52 + Math.cos(this.elapsedTime * 0.4) * 55;
    }

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.y < -10) {
        p.y = GAME_CONFIG.LOGICAL_HEIGHT + 10;
        p.x = Math.random() * GAME_CONFIG.LOGICAL_WIDTH;
      }
      if (p.x < -10) p.x = GAME_CONFIG.LOGICAL_WIDTH + 10;
      if (p.x > GAME_CONFIG.LOGICAL_WIDTH + 10) p.x = -10;
    }

    if (this.hudClock) {
      const totalSeconds = Math.floor(this.elapsedTime) + 3 * 3600 + 14 * 60 + 9;
      const hrs = String(Math.floor(totalSeconds / 3600) % 24).padStart(2, '0');
      const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
      const secs = String(totalSeconds % 60).padStart(2, '0');
      this.hudClock.textContent = `${hrs}:${mins}:${secs}`;
    }
  }

  render() {
    const ctx = this.ctx;
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    const h = GAME_CONFIG.LOGICAL_HEIGHT;
    const level = LEVELS[this.selectedLevel];

    ctx.fillStyle = '#05080a';
    ctx.fillRect(0, 0, w, h);

    this.renderCorridorPerspective(ctx, w, h);

    const flickerNoise =
      this.settings.flicker &&
      Math.sin(this.elapsedTime * 19) * Math.sin(this.elapsedTime * 7.3) > 0.72
        ? 0.35
        : 1;
    const overhead = ctx.createRadialGradient(
      w * 0.5 + this.cameraOffset.x * 0.4,
      h * 0.16 + this.cameraOffset.y * 0.4,
      10,
      w * 0.5 + this.cameraOffset.x * 0.4,
      h * 0.35 + this.cameraOffset.y * 0.4,
      520
    );
    overhead.addColorStop(0, `${level.tint}${(0.12 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(0.45, `rgba(38, 66, 70, ${(0.07 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(1, 'rgba(5, 8, 10, 0)');
    ctx.fillStyle = overhead;
    ctx.fillRect(0, 0, w, h);

    if (this.flashlightOn) {
      const power = this.settings.flashlightPower;
      const radius = 260 * (0.85 + power * 0.2);
      const beam = ctx.createRadialGradient(
        this.pointer.x,
        this.pointer.y,
        12,
        this.pointer.x,
        this.pointer.y,
        radius
      );
      beam.addColorStop(0, `rgba(218, 240, 236, ${Math.min(0.32, 0.20 * power).toFixed(3)})`);
      beam.addColorStop(0.35, `rgba(94, 234, 212, ${Math.min(0.14, 0.08 * power).toFixed(3)})`);
      beam.addColorStop(1, 'rgba(5, 8, 10, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);
    }

    for (const p of this.particles) {
      const dist = Math.hypot(p.x - this.pointer.x, p.y - this.pointer.y);
      const lightBoost = this.flashlightOn ? Math.max(0, 1 - dist / 300) * 0.55 : 0;
      ctx.fillStyle = `rgba(205, 232, 228, ${Math.min(0.85, p.alpha * 0.35 + lightBoost).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const pulse = 0.35 + 0.35 * Math.sin(this.elapsedTime * 2.4);
    const doorX = w * 0.5 + this.cameraOffset.x;
    const doorY = h * 0.39 + this.cameraOffset.y;
    const doorLight = ctx.createRadialGradient(doorX, doorY, 2, doorX, doorY, 95);
    doorLight.addColorStop(0, `${level.doorAlert}${pulse.toFixed(3)})`);
    doorLight.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = doorLight;
    ctx.fillRect(doorX - 100, doorY - 100, 200, 200);

    if (this.state === 'ACTIVE' && this.bannerTimer > 0) {
      const alpha = Math.min(1, this.bannerTimer / 0.8);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(94, 234, 212, ${(0.85 * alpha).toFixed(3)})`;
      ctx.font = '500 14px "Share Tech Mono", monospace';
      ctx.fillText(`ENTERING ${level.code}`, w / 2, 74);

      ctx.fillStyle = `rgba(237, 242, 239, ${(0.95 * alpha).toFixed(3)})`;
      ctx.font = '700 32px "Cinzel", Georgia, serif';
      ctx.fillText(level.name.toUpperCase(), w / 2, 112);
      ctx.restore();
    }
  }

  renderCorridorPerspective(ctx, w, h) {
    const vanishX = w * 0.5 + this.cameraOffset.x;
    const vanishY = h * 0.44 + this.cameraOffset.y;
    const doorW = 112;
    const doorH = 190;
    const doorX = vanishX - doorW / 2;
    const doorY = vanishY - doorH / 2 + 12;

    ctx.save();
    ctx.strokeStyle = 'rgba(130, 165, 165, 0.08)';
    ctx.lineWidth = 1.2;

    const corners = [
      [0, 0, doorX, doorY],
      [w, 0, doorX + doorW, doorY],
      [0, h, doorX, doorY + doorH],
      [w, h, doorX + doorW, doorY + doorH],
    ];
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of corners) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(110, 150, 150, 0.06)';
    ctx.beginPath();
    for (let i = 1; i <= 7; i += 1) {
      const t = (i / 7) ** 1.65;
      const y = doorY + doorH + (h - (doorY + doorH)) * t;
      const leftX = doorX * (1 - t);
      const rightX = doorX + doorW + (w - (doorX + doorW)) * t;
      ctx.moveTo(leftX, y);
      ctx.lineTo(rightX, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#070b0d';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.strokeRect(doorX, doorY, doorW, doorH);

    ctx.beginPath();
    ctx.moveTo(vanishX, doorY);
    ctx.lineTo(vanishX, doorY + doorH);
    ctx.stroke();

    ctx.fillStyle = 'rgba(14, 24, 28, 0.9)';
    ctx.fillRect(doorX + 16, doorY + 26, 26, 44);
    ctx.fillRect(vanishX + 14, doorY + 26, 26, 44);
    ctx.restore();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Could not find #gameCanvas element.');
    return;
  }

  const game = new LockedWardGame(canvas);
  game.init();
  window.lockedWardGame = game;
});
