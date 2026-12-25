'use strict';

/**
 * Locked Ward - Phase 05: Core Engine Integration & Playable Ward Scene
 * Uses LockedWardEngine (engine.js) for game loop, input, scaling,
 * AABB/Circle collisions, and scene management.
 */

const { Collision, Scene, GameEngine } = window.LockedWardEngine;
const Player = window.Player;

const APP_CONFIG = {
  STORAGE_KEY: 'lockedWardSettings_v1',
  PARTICLE_COUNT: 48,
};

const LEVELS = {
  1: {
    code: 'SECTOR 01',
    name: 'Admission Lobby',
    unlocked: true,
    tint: 'rgba(110, 231, 216, ',
    doorAlert: 'rgba(220, 38, 38, ',
    spawn: { x: 160, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    obstacles: [
      { x: 340, y: 170, w: 180, h: 48, label: 'RECEPTION' },
      { x: 340, y: 490, w: 180, h: 48, label: 'WAITING BENCH' },
      { x: 670, y: 270, w: 72, h: 180, label: 'TRIAGE PILLAR' },
      { x: 920, y: 150, w: 120, h: 52, label: 'ARCHIVE DESK' },
      { x: 920, y: 520, w: 120, h: 52, label: 'GURNEY' },
    ],
  },
  2: {
    code: 'SECTOR 02',
    name: 'Intensive Care Unit',
    unlocked: true,
    tint: 'rgba(56, 189, 248, ',
    doorAlert: 'rgba(239, 68, 68, ',
    spawn: { x: 150, y: 600 },
    exitZone: { x: 1160, y: 90, w: 72, h: 96 },
    obstacles: [
      { x: 260, y: 140, w: 110, h: 64, label: 'ICU BED 01' },
      { x: 260, y: 320, w: 110, h: 64, label: 'ICU BED 02' },
      { x: 540, y: 210, w: 48, h: 300, label: 'PARTITION' },
      { x: 760, y: 150, w: 120, h: 64, label: 'MONITOR RACK' },
      { x: 760, y: 460, w: 120, h: 64, label: 'ICU BED 03' },
      { x: 980, y: 310, w: 96, h: 96, label: 'NURSES STATION' },
    ],
  },
  3: {
    code: 'SECTOR 03',
    name: 'Isolation Wing 04',
    unlocked: true,
    tint: 'rgba(94, 234, 212, ',
    doorAlert: 'rgba(239, 68, 68, ',
    spawn: { x: 130, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    obstacles: [
      { x: 300, y: 50, w: 44, h: 240, label: 'CELL WALL' },
      { x: 300, y: 430, w: 44, h: 240, label: 'CELL WALL' },
      { x: 560, y: 220, w: 44, h: 280, label: 'BARRICADE' },
      { x: 820, y: 50, w: 44, h: 230, label: 'CELL WALL' },
      { x: 820, y: 440, w: 44, h: 230, label: 'CELL WALL' },
      { x: 1000, y: 310, w: 64, h: 100, label: 'LOCKED CART' },
    ],
  },
  4: {
    code: 'SECTOR 04',
    name: 'Operating Theatre B',
    unlocked: false,
    tint: 'rgba(248, 113, 113, ',
    doorAlert: 'rgba(220, 38, 38, ',
    spawn: { x: 150, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    obstacles: [],
  },
  5: {
    code: 'SECTOR 05',
    name: 'Sub-Basement Morgue',
    unlocked: false,
    tint: 'rgba(148, 163, 184, ',
    doorAlert: 'rgba(185, 28, 28, ',
    spawn: { x: 150, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    obstacles: [],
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

function createDustParticles(count, width, height) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 14,
      vy: -4 - Math.random() * 10,
      alpha: 0.15 + Math.random() * 0.45,
    });
  }
  return list;
}

/**
 * Atmospheric corridor backdrop rendered behind the Loading & Main Menu screens.
 */
class MenuBackdropScene extends Scene {
  constructor(app) {
    super();
    this.app = app;
    this.particles = createDustParticles(APP_CONFIG.PARTICLE_COUNT, 1280, 720);
  }

  update(dt, engine) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -10) {
        p.y = engine.height + 10;
        p.x = Math.random() * engine.width;
      }
      if (p.x < -10) p.x = engine.width + 10;
      if (p.x > engine.width + 10) p.x = -10;
    }
  }

  render(ctx, engine) {
    const w = engine.width;
    const h = engine.height;
    const t = engine.elapsedTime;
    const level = LEVELS[this.app.selectedLevel];

    ctx.fillStyle = '#05080a';
    ctx.fillRect(0, 0, w, h);

    this.renderCorridorPerspective(ctx, w, h);

    const flickerNoise =
      this.app.settings.flicker && Math.sin(t * 19) * Math.sin(t * 7.3) > 0.72
        ? 0.35
        : 1;
    const overhead = ctx.createRadialGradient(w * 0.5, h * 0.16, 10, w * 0.5, h * 0.35, 520);
    overhead.addColorStop(0, `${level.tint}${(0.12 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(0.45, `rgba(38, 66, 70, ${(0.07 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(1, 'rgba(5, 8, 10, 0)');
    ctx.fillStyle = overhead;
    ctx.fillRect(0, 0, w, h);

    const swayX = engine.input.pointer.active
      ? engine.input.pointer.x
      : w * 0.5 + Math.sin(t * 0.55) * 140;
    const swayY = engine.input.pointer.active
      ? engine.input.pointer.y
      : h * 0.52 + Math.cos(t * 0.4) * 55;

    const beam = ctx.createRadialGradient(swayX, swayY, 12, swayX, swayY, 260);
    beam.addColorStop(0, 'rgba(218, 240, 236, 0.18)');
    beam.addColorStop(0.35, 'rgba(94, 234, 212, 0.08)');
    beam.addColorStop(1, 'rgba(5, 8, 10, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    for (const p of this.particles) {
      const dist = Math.hypot(p.x - swayX, p.y - swayY);
      const lightBoost = Math.max(0, 1 - dist / 300) * 0.55;
      ctx.fillStyle = `rgba(205, 232, 228, ${Math.min(0.85, p.alpha * 0.35 + lightBoost).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const pulse = 0.35 + 0.35 * Math.sin(t * 2.4);
    const doorLight = ctx.createRadialGradient(w * 0.5, h * 0.39, 2, w * 0.5, h * 0.39, 95);
    doorLight.addColorStop(0, `${level.doorAlert}${pulse.toFixed(3)})`);
    doorLight.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = doorLight;
    ctx.fillRect(w * 0.5 - 100, h * 0.39 - 100, 200, 200);
  }

  renderCorridorPerspective(ctx, w, h) {
    const vanishX = w * 0.5;
    const vanishY = h * 0.44;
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

/**
 * Playable top-down Hospital Sector scene with wall/obstacle collisions,
 * keyboard movement, flashlight aiming, and debug telemetry.
 */
class WardGameplayScene extends Scene {
  constructor(app) {
    super();
    this.app = app;
    this.levelId = 1;
    this.level = LEVELS[1];
    this.walls = [];
    this.particles = createDustParticles(36, 1280, 720);

    this.player = new Player({
      x: 160,
      y: 360,
      radius: 16,
      speed: 230,
    });

    this.showDebug = false;
    this.bannerTimer = 0;
    this.inExitZone = false;
  }

  enter(data = {}) {
    this.levelId = data.levelId || this.app.selectedLevel || 1;
    this.level = LEVELS[this.levelId] || LEVELS[1];

    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.player.flashlightOn = true;
    this.bannerTimer = 3.0;
    this.inExitZone = false;

    // Outer perimeter walls (48px thick) + sector obstacles
    const w = 1280;
    const h = 720;
    const t = 48;
    this.walls = [
      { x: 0, y: 0, w, h: t, label: 'NORTH WALL', kind: 'wall' },
      { x: 0, y: h - t, w, h: t, label: 'SOUTH WALL', kind: 'wall' },
      { x: 0, y: 0, w: t, h, label: 'WEST WALL', kind: 'wall' },
      { x: w - t, y: 0, w: t, h, label: 'EAST WALL', kind: 'wall' },
      ...this.level.obstacles,
    ];

    this.app.updateHudStatus(this.player.flashlightOn);
  }

  update(dt, engine) {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }

    if (engine.input.justPressed('escape')) {
      this.app.returnToMenu();
      return;
    }

    if (engine.input.justPressed('f')) {
      this.player.flashlightOn = !this.player.flashlightOn;
      this.app.updateHudStatus(this.player.flashlightOn);
    }

    if (engine.input.justPressed('g')) {
      this.showDebug = !this.showDebug;
    }

    this.player.update(dt, engine, this.walls);

    this.inExitZone = Collision.circleIntersectsRect(
      this.player,
      this.level.exitZone
    );

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 0) p.y = engine.height;
      if (p.x < 0) p.x = engine.width;
      if (p.x > engine.width) p.x = 0;
    }
  }

  render(ctx, engine) {
    const w = engine.width;
    const h = engine.height;
    const t = engine.elapsedTime;

    // 1. Tiled hospital floor
    ctx.fillStyle = '#070b0e';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(120, 160, 160, 0.06)';
    ctx.lineWidth = 1;
    const tile = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += tile) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += tile) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // 2. Exit / Airlock Zone
    const ez = this.level.exitZone;
    const exitPulse = 0.25 + 0.2 * Math.sin(t * 3);
    ctx.fillStyle = this.inExitZone
      ? 'rgba(94, 234, 212, 0.28)'
      : `rgba(220, 38, 38, ${exitPulse.toFixed(3)})`;
    ctx.fillRect(ez.x, ez.y, ez.w, ez.h);
    ctx.strokeStyle = this.inExitZone ? '#5eead4' : '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(ez.x, ez.y, ez.w, ez.h);

    ctx.save();
    ctx.fillStyle = this.inExitZone ? '#99f6e4' : '#fca5a5';
    ctx.font = '600 11px "Share Tech Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', ez.x + ez.w / 2, ez.y + ez.h / 2 + 4);
    ctx.restore();

    // 3. Solid walls & detailed 2D hospital objects
    for (const wall of this.walls) {
      this.renderHospitalObject(ctx, wall);
    }

    // 4. 2D Hospital Survivor Player Character
    this.player.render(ctx);

    // 5. Darkness & directional flashlight cone
    if (this.player.flashlightOn) {
      const power = this.app.settings.flashlightPower;
      const reach = 340 * (0.85 + power * 0.2);
      const spread = 0.44;
      const flicker =
        this.app.settings.flicker && Math.sin(t * 23) * Math.sin(t * 9.1) > 0.84
          ? 0.65
          : 1;

      const grad = ctx.createRadialGradient(
        this.player.x,
        this.player.y,
        14,
        this.player.x,
        this.player.y,
        reach
      );
      grad.addColorStop(0, `rgba(220, 245, 240, ${(0.28 * power * flicker).toFixed(3)})`);
      grad.addColorStop(0.5, `${this.level.tint}${(0.12 * power * flicker).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(5, 8, 10, 0)');

      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(this.player.x, this.player.y);
      ctx.arc(
        this.player.x,
        this.player.y,
        reach,
        this.player.aimAngle - spread,
        this.player.aimAngle + spread
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 6. Drifting dust
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(205, 232, 228, ${(p.alpha * 0.45).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Sector Entry Banner
    if (this.bannerTimer > 0) {
      const alpha = Math.min(1, this.bannerTimer / 0.8);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(94, 234, 212, ${(0.85 * alpha).toFixed(3)})`;
      ctx.font = '500 14px "Share Tech Mono", monospace';
      ctx.fillText(`ENTERING ${this.level.code}`, w / 2, 82);

      ctx.fillStyle = `rgba(237, 242, 239, ${(0.95 * alpha).toFixed(3)})`;
      ctx.font = '700 30px "Cinzel", Georgia, serif';
      ctx.fillText(this.level.name.toUpperCase(), w / 2, 118);
      ctx.restore();
    }

    // 8. Exit Zone prompt
    if (this.inExitZone) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#99f6e4';
      ctx.font = '600 14px "Share Tech Mono", monospace';
      ctx.fillText('AIRLOCK REACHED — PRESS ESC FOR SECTOR MENU', w / 2, h - 68);
      ctx.restore();
    }

    // 9. Engine Controls & Debug Telemetry (toggle with G)
    ctx.save();
    ctx.font = '400 12px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(216, 222, 233, 0.55)';
    ctx.fillText('WASD/ARROWS: MOVE | MOUSE: AIM | F: FLASHLIGHT | G: DEBUG', 64, h - 64);

    if (this.showDebug) {
      ctx.fillStyle = 'rgba(94, 234, 212, 0.9)';
      ctx.fillText(
        `FPS: ${Math.round(engine.fps)} | POS: (${Math.round(this.player.x)}, ${Math.round(this.player.y)}) | FACING: ${this.player.facing.toUpperCase()} | COLLISIONS: ${this.player.collisionHits}`,
        64,
        74
      );
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
      ctx.lineWidth = 1;
      for (const wall of this.walls) {
        ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
      }
    }
    ctx.restore();
  }

  /**
   * Render detailed 2D hospital furniture/walls for each solid object.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ x: number, y: number, w: number, h: number, label?: string, kind?: string }} obj
   */
  renderHospitalObject(ctx, obj) {
    ctx.save();
    if (obj.kind === 'wall' || (obj.label && obj.label.includes('WALL'))) {
      ctx.fillStyle = '#0b1216';
      ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
    } else if (obj.label && (obj.label.includes('BED') || obj.label.includes('GURNEY'))) {
      // Hospital bed / gurney with mattress & pillow
      ctx.fillStyle = '#142026';
      ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(obj.x + 6, obj.y + 6, obj.w - 12, obj.h - 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(obj.x + 10, obj.y + 10, 20, obj.h - 20);
    } else {
      // Desks, stations, pillars, barricades
      ctx.fillStyle = '#0f181d';
      ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
      if (obj.label) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
        ctx.font = '500 10px "Share Tech Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(obj.label, obj.x + obj.w / 2, obj.y + obj.h / 2 + 3);
      }
    }
    ctx.restore();
  }
}

/**
 * Application controller tying UI overlays, loading sequence, settings,
 * and LockedWardEngine together.
 */
class LockedWardApp {
  constructor(canvas) {
    this.engine = new GameEngine(canvas, {
      width: 1280,
      height: 720,
      maxDelta: 0.05,
    });

    this.state = 'LOADING';
    this.activeScreen = 'main';
    this.selectedLevel = 1;
    this.settings = this.loadSettings();
    this.loadingTimerId = null;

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
  }

  init() {
    this.engine.scenes.register('menuBackdrop', new MenuBackdropScene(this));
    this.engine.scenes.register('ward', new WardGameplayScene(this));
    this.engine.scenes.switchTo('menuBackdrop');
    this.engine.start();

    this.bindMenuEvents();
    this.applySettings();
    this.updateLevelSelectionUI();

    setInterval(() => this.updateClock(), 1000);

    this.runLoadingSequence('INITIALIZING OBSERVATION FEED', 1200, () => {
      this.returnToMenu();
    });
  }

  updateClock() {
    if (!this.hudClock) return;
    const totalSeconds = Math.floor(this.engine.elapsedTime) + 3 * 3600 + 14 * 60 + 9;
    const hrs = String(Math.floor(totalSeconds / 3600) % 24).padStart(2, '0');
    const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    this.hudClock.textContent = `${hrs}:${mins}:${secs}`;
  }

  runLoadingSequence(title, durationMs, onComplete) {
    if (this.loadingTimerId) {
      clearInterval(this.loadingTimerId);
    }

    this.state = 'LOADING';
    this.updateHudStatus(true);

    if (this.titleOverlay) this.titleOverlay.classList.add('is-hidden');
    if (this.loadingScreen) this.loadingScreen.classList.remove('is-hidden');
    if (this.loadingTitle) this.loadingTitle.textContent = title;

    const startTime = performance.now();
    this.loadingTimerId = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const pct = Math.round(progress * 100);

      if (this.loadingBarFill) this.loadingBarFill.style.width = `${pct}%`;
      if (this.loadingBarWrap) this.loadingBarWrap.setAttribute('aria-valuenow', String(pct));
      if (this.loadingPercent) this.loadingPercent.textContent = `${pct}%`;
      if (this.loadingMessage) {
        const idx = Math.min(BOOT_MESSAGES.length - 1, Math.floor(progress * BOOT_MESSAGES.length));
        this.loadingMessage.textContent = BOOT_MESSAGES[idx];
      }

      if (progress >= 1) {
        clearInterval(this.loadingTimerId);
        this.loadingTimerId = null;
        if (this.loadingScreen) this.loadingScreen.classList.add('is-hidden');
        onComplete();
      }
    }, 30);
  }

  bindMenuEvents() {
    const playBtn = document.getElementById('btn-play');
    const launchLevelBtn = document.getElementById('btn-launch-level');
    const resetSettingsBtn = document.getElementById('btn-reset-settings');

    if (playBtn) playBtn.addEventListener('click', () => this.startGame());
    if (launchLevelBtn) launchLevelBtn.addEventListener('click', () => this.startGame());
    if (this.hudMenuBtn) this.hudMenuBtn.addEventListener('click', () => this.returnToMenu());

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

    document.querySelectorAll('.level-card').forEach((card) => {
      card.addEventListener('click', () => {
        const lvl = Number(card.getAttribute('data-level'));
        const level = LEVELS[lvl];
        if (!level) return;

        if (!level.unlocked) {
          card.classList.remove('is-shake');
          void card.offsetWidth;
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

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.state === 'TITLE' && this.activeScreen !== 'main') {
        this.showScreen('main');
      }
    });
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

    this.runLoadingSequence(`ENTERING ${level.code}: ${level.name.toUpperCase()}`, 1000, () => {
      this.state = 'ACTIVE';
      if (this.titleOverlay) this.titleOverlay.classList.add('is-hidden');
      if (this.hudMenuBtn) this.hudMenuBtn.classList.remove('is-hidden');
      this.engine.scenes.switchTo('ward', { levelId: this.selectedLevel });
    });
  }

  returnToMenu() {
    this.state = 'TITLE';
    if (this.titleOverlay) this.titleOverlay.classList.remove('is-hidden');
    if (this.hudMenuBtn) this.hudMenuBtn.classList.add('is-hidden');
    this.showScreen('main');
    this.engine.scenes.switchTo('menuBackdrop');
    this.updateHudStatus(true);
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

  updateHudStatus(flashlightOn = true) {
    if (!this.hudStatus) return;
    const level = LEVELS[this.selectedLevel];
    if (this.state === 'LOADING') {
      this.hudStatus.textContent = 'STATE: LOADING FEED...';
    } else if (this.state === 'ACTIVE') {
      this.hudStatus.textContent = `STATE: ${level.code} // FLASHLIGHT ${flashlightOn ? 'ON' : 'OFF'}`;
    } else {
      this.hudStatus.textContent = `STATE: MAIN MENU // ${level.code}`;
    }
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveAndApplySettings() {
    try {
      localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(this.settings));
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
}

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Could not find #gameCanvas element.');
    return;
  }

  const app = new LockedWardApp(canvas);
  app.init();
  window.lockedWardApp = app;
});
