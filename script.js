'use strict';

/**
 * Locked Ward - Phase 05: Core Engine Integration & Playable Ward Scene
 * Uses LockedWardEngine (engine.js) for game loop, input, scaling,
 * AABB/Circle collisions, and scene management.
 */

const { Collision, Scene, GameEngine } = window.LockedWardEngine;
const Player = window.Player;
const HospitalEnvironment = window.HospitalEnvironment;
const InteractiveManager = window.InteractiveManager;
const AtmosphereRenderer = window.AtmosphereRenderer;
const AudioManager = window.AudioManager;
const EnemyManager = window.EnemyManager;
const SaveManager = window.SaveManager;

const APP_CONFIG = {
  STORAGE_KEY: 'lockedWardSettings_v1',
  PARTICLE_COUNT: 48,
};

const LEVELS = {
  1: {
    code: 'SECTOR 01',
    name: 'Reception Ward',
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
    name: 'Patient Ward 301',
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
    name: 'Emergency Theatre',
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
    name: 'South Isolation',
    unlocked: true,
    tint: 'rgba(248, 113, 113, ',
    doorAlert: 'rgba(220, 38, 38, ',
    spawn: { x: 110, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    obstacles: [],
  },
  5: {
    code: 'SECTOR 05',
    name: 'Underground Generator',
    unlocked: true,
    tint: 'rgba(94, 234, 212, ',
    doorAlert: 'rgba(220, 38, 38, ',
    spawn: { x: 105, y: 360 },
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
    this.environment = new HospitalEnvironment(1);
    this.interactives = new InteractiveManager(1, this.environment);
    this.enemies = new EnemyManager(1);
    this.atmosphere = new AtmosphereRenderer(1280, 720);
    this.particles = createDustParticles(36, 1280, 720);

    this.player = new Player({
      x: 160,
      y: 360,
      radius: 16,
      speed: 230,
    });

    this.battery = 100;
    this.health = 100;
    this.score = 0;
    this.sectorTimer = 0;
    this.damageCooldown = 0;
    this.damageFlash = 0;
    this.hazards = [];
    this.noteOpen = false;
    this.puzzleOpen = false;
    this.extraPuzzleOpen = false;
    this.pauseOpen = false;
    this.inventoryOpen = false;
    this.levelCompleteOpen = false;
    this.gameOverOpen = false;
    this.hasMoved = false;
    this.showDebug = false;
    this.bannerTimer = 0;
    this.footstepTimer = 0;
    this.saveTimer = 0;
    this.powerSurgeTimer = 0;
    this.powerSurgeOrigin = { x: 640, y: 360 };
    this.celebrationSparks = [];
    this.inExitZone = false;
    this.exitScored = false;
  }

  enter(data = {}) {
    this.levelId = data.levelId || this.app.selectedLevel || 1;
    this.level = LEVELS[this.levelId] || LEVELS[1];
    this.environment = new HospitalEnvironment(this.levelId);
    this.interactives = new InteractiveManager(this.levelId, this.environment);
    this.enemies = new EnemyManager(this.levelId);
    this.anyEnemyAlert = false;

    const resume = data.resumeState || null;
    if (resume) {
      this.player.reset(resume.player.x, resume.player.y);
      this.player.facing = resume.player.facing || 'right';
      this.player.flashlightOn = resume.player.flashlightOn !== false;
      this.battery = typeof resume.battery === 'number' ? resume.battery : 100;
      this.health = typeof resume.health === 'number' ? resume.health : 100;
      this.score = typeof resume.score === 'number' ? resume.score : 0;
      this.sectorTimer = typeof resume.sectorTimer === 'number' ? resume.sectorTimer : 0;
      this.hasMoved = true;

      if (Array.isArray(resume.inventory)) {
        this.interactives.inventory = resume.inventory.map((i) => ({ ...i }));
      }
      if (resume.itemStates) {
        for (const item of this.interactives.items) {
          const st = resume.itemStates[item.id];
          if (st) {
            item.collected = Boolean(st.collected);
            item.searched = Boolean(st.searched);
            item.isOn = Boolean(st.isOn);
            item.unlocked = Boolean(st.unlocked);
            item.powered = Boolean(st.powered);
          }
        }
        this.interactives.powerRestored = Boolean(resume.powerRestored);
        this.interactives.syncDoors();
      }
    } else {
      this.player.reset(this.level.spawn.x, this.level.spawn.y);
      this.player.flashlightOn = true;
      this.battery = 100;
      this.health = 100;
      this.score = 0;
      this.sectorTimer = 0;
      this.hasMoved = false;
    }

    this.damageCooldown = 0;
    this.damageFlash = 0;
    this.hazards = (this.environment.data.hazards || []).map((h) => ({ ...h }));
    this.noteOpen = false;
    this.puzzleOpen = false;
    this.extraPuzzleOpen = false;
    this.pauseOpen = false;
    this.inventoryOpen = false;
    this.levelCompleteOpen = false;
    this.gameOverOpen = false;
    this.bannerTimer = resume ? 1.8 : 3.0;
    this.saveTimer = 2.0;
    this.powerSurgeTimer = 0;
    this.celebrationSparks = [];
    this.inExitZone = false;
    this.exitScored = false;

    this.app.engine.paused = false;
    this.app.closeNoteModal();
    this.app.closePowerPuzzle();
    this.app.closeExtraPuzzles();
    this.app.closePauseModal();
    this.app.closeInventoryModal();
    this.app.closeLevelCompleteModal();
    this.app.closeVictoryModal();
    this.app.closeGameOverModal();
    this.syncAllHud();
    this.persistProgress();
  }

  persistProgress() {
    if (this.levelCompleteOpen || this.health <= 0) return;
    const itemStates = {};
    for (const item of this.interactives.items) {
      itemStates[item.id] = {
        collected: item.collected,
        searched: item.searched,
        isOn: item.isOn,
        unlocked: item.unlocked,
        powered: item.powered,
      };
    }
    this.app.saveManager.saveActiveRun({
      levelId: this.levelId,
      player: {
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
        facing: this.player.facing,
        flashlightOn: this.player.flashlightOn,
      },
      battery: Math.round(this.battery),
      health: Math.round(this.health),
      score: this.score,
      sectorTimer: this.sectorTimer,
      powerRestored: this.interactives.powerRestored,
      inventory: this.interactives.inventory,
      itemStates,
    });
    this.app.updateContinueButtonUI();
  }

  syncAllHud() {
    this.app.renderInventory(this.interactives, (item) => this.handleInventoryClick(item));
    this.app.updateBatteryUI(this.battery);
    this.app.updatePowerUI(this.interactives.getPowerProgress());
    this.app.updateHealthUI(this.health);
    this.app.updateScoreUI(this.score);
    this.app.updateTimerUI(this.sectorTimer);
    this.app.updateObjectiveUI(this.getCurrentObjective());
    this.app.updateTutorialUI(this.levelId, this.getTutorialStep());
    this.app.updateHudStatus(this.player.flashlightOn);
  }

  getTutorialStep() {
    if (this.levelId !== 1) return '';
    if (!this.hasMoved) {
      return 'Use WASD or Arrow Keys to move around Reception Ward.';
    }
    const hasComp = this.interactives.items.some((i) => i.type === 'component' && i.collected);
    if (!hasComp) {
      return 'Explore Emergency Bay A (top center) and press [E] to collect the Main Fuse.';
    }
    const switchOn = this.interactives.items.some((i) => i.type === 'switch' && i.isOn);
    if (!switchOn) {
      return 'Approach the Corridor Light Switch and press [E] to activate auxiliary lighting.';
    }
    if (!this.interactives.powerRestored) {
      return 'Go to the Security Post Breaker Panel (bottom right), press [E], and align all 4 nodes.';
    }
    return 'Power restored! Walk through the Powered Exit Door on the right to complete Level 1.';
  }

  getCurrentObjective() {
    if (this.interactives.powerRestored) {
      return 'REACH POWERED EXIT AIRLOCK';
    }
    const hasAllComps = this.interactives.items
      .filter((i) => i.type === 'component')
      .every((i) => i.collected);
    if (!hasAllComps) {
      const missing = this.interactives.items.find((i) => i.type === 'component' && !i.collected);
      return missing ? `FIND ${missing.label.toUpperCase()}` : 'FIND ELECTRICAL COMPONENTS';
    }
    const allSwitchesOn = this.interactives.items
      .filter((i) => i.type === 'switch')
      .every((i) => i.isOn);
    if (!allSwitchesOn) {
      return 'ACTIVATE ALL LIGHT SWITCHES';
    }
    return 'SOLVE BREAKER PANEL';
  }

  handleInventoryClick(item) {
    if (item.kind === 'battery') {
      this.useBattery();
    } else if (item.kind === 'medkit') {
      this.useMedkit();
    } else if (item.kind === 'note' && item.title) {
      this.noteOpen = true;
      this.app.openNoteModal(item.title, item.body, () => {
        this.noteOpen = false;
      });
    } else if (item.kind === 'key') {
      this.interactives.showToast(`${item.name}: Use at matching locked door [E].`);
    }
  }

  useMedkit() {
    if (this.health >= 100) {
      this.interactives.showToast('Health is already full.');
      return;
    }
    if (this.interactives.consumeMedkit()) {
      this.health = Math.min(100, this.health + 35);
      this.interactives.showToast('Used Medical Kit (+35 HP).');
      this.syncAllHud();
    } else {
      this.interactives.showToast('No Medical Kits in inventory.');
    }
  }

  useBattery() {
    if (this.battery >= 99) {
      this.interactives.showToast('Flashlight battery is already full.');
      return;
    }
    if (this.interactives.consumeBattery()) {
      this.battery = Math.min(100, this.battery + 45);
      this.interactives.showToast('Recharged flashlight (+45% battery).');
      this.app.updateBatteryUI(this.battery);
      this.app.renderInventory(this.interactives, (item) => this.handleInventoryClick(item));
    } else {
      this.interactives.showToast('No spare batteries in inventory.');
    }
  }

  update(dt, engine) {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }
    if (this.powerSurgeTimer > 0) {
      this.powerSurgeTimer = Math.max(0, this.powerSurgeTimer - dt);
    }
    for (const sp of this.celebrationSparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
      sp.life -= dt;
    }

    if (this.levelCompleteOpen || this.gameOverOpen) {
      return;
    }

    if (this.pauseOpen) {
      if (engine.input.justPressed('escape') || engine.input.justPressed('p')) {
        this.togglePause(false);
      }
      return;
    }

    if (this.inventoryOpen) {
      if (engine.input.justPressed('escape') || engine.input.justPressed('i')) {
        this.toggleInventory(false);
      }
      return;
    }

    if (this.noteOpen) {
      if (engine.input.justPressed('escape') || engine.input.justPressed('e')) {
        this.noteOpen = false;
        this.app.closeNoteModal();
      }
      return;
    }

    if (this.puzzleOpen) {
      if (engine.input.justPressed('escape')) {
        this.puzzleOpen = false;
        this.app.closePowerPuzzle();
      }
      return;
    }

    if (this.extraPuzzleOpen) {
      if (engine.input.justPressed('escape')) {
        this.extraPuzzleOpen = false;
        this.app.closeExtraPuzzles();
      }
      return;
    }

    if (engine.input.justPressed('escape') || engine.input.justPressed('p')) {
      this.togglePause(true);
      return;
    }

    if (engine.input.justPressed('i')) {
      this.toggleInventory(true);
      return;
    }

    this.sectorTimer += dt;
    this.app.updateTimerUI(this.sectorTimer);

    this.saveTimer -= dt;
    if (this.saveTimer <= 0) {
      this.saveTimer = 2.5;
      this.persistProgress();
    }

    if (this.inExitZone && this.interactives.powerRestored && engine.input.justPressed('n')) {
      const nextId = this.levelId + 1;
      if (LEVELS[nextId] && LEVELS[nextId].unlocked) {
        this.app.selectedLevel = nextId;
        this.app.updateLevelSelectionUI();
        this.app.startGame();
      } else {
        this.app.returnToMenu();
      }
      return;
    }

    if (engine.input.justPressed('f')) {
      if (this.battery > 0) {
        this.player.flashlightOn = !this.player.flashlightOn;
        this.app.audio.playSwitch();
        this.app.updateHudStatus(this.player.flashlightOn);
      }
    }

    if (engine.input.justPressed('r')) {
      this.useBattery();
    }

    if (engine.input.justPressed('h')) {
      this.useMedkit();
    }

    if (engine.input.justPressed('e')) {
      const beforeInvCount = this.interactives.inventory.reduce((sum, i) => sum + i.count, 0);
      this.interactives.interact({
        audio: this.app.audio,
        onOpenNote: (title, body) => {
          this.noteOpen = true;
          this.app.openNoteModal(title, body, () => {
            this.noteOpen = false;
          });
        },
        onOpenPowerPuzzle: (panel) => {
          this.puzzleOpen = true;
          this.app.openPowerPuzzle(
            () => {
              this.puzzleOpen = false;
              this.interactives.restoreSectorPower();
              this.powerSurgeTimer = 1.4;
              this.powerSurgeOrigin = { x: this.player.x, y: this.player.y };
              this.app.audio.playGenerator();
              this.app.audio.playDoor();
              this.score += 500;
              this.syncAllHud();
            },
            () => {
              this.puzzleOpen = false;
            },
            this.levelId >= 2,
            panel.timedSeconds || 0
          );
        },
        onOpenCodePanel: (item) => {
          this.extraPuzzleOpen = true;
          this.app.openKeypadPuzzle(
            item,
            () => {
              this.extraPuzzleOpen = false;
              item.powered = true;
              if (item.reward) this.interactives.addToInventory(item.reward);
              this.score += 300;
              this.interactives.showToast(`${item.label} Unlocked! (+300 Score)`);
              this.syncAllHud();
            },
            () => {
              this.extraPuzzleOpen = false;
            }
          );
        },
        onOpenSequencePanel: (item) => {
          this.extraPuzzleOpen = true;
          this.app.openSequencePuzzle(
            item,
            () => {
              this.extraPuzzleOpen = false;
              item.powered = true;
              if (item.reward) this.interactives.addToInventory(item.reward);
              this.score += 350;
              this.interactives.showToast(`${item.label} Synchronized! (+350 Score)`);
              this.syncAllHud();
            },
            () => {
              this.extraPuzzleOpen = false;
            }
          );
        },
        onOpenGenerator: (item) => {
          this.extraPuzzleOpen = true;
          this.app.openGeneratorPuzzle(
            item,
            () => {
              this.extraPuzzleOpen = false;
              item.powered = true;
              if (item.reward) this.interactives.addToInventory(item.reward);
              this.score += 400;
              this.interactives.showToast(`${item.label} Running at 3600 RPM! (+400 Score)`);
              this.syncAllHud();
            },
            () => {
              this.extraPuzzleOpen = false;
            }
          );
        },
      });
      const afterInvCount = this.interactives.inventory.reduce((sum, i) => sum + i.count, 0);
      if (afterInvCount > beforeInvCount) {
        this.score += 100;
      }
      this.syncAllHud();
      this.persistProgress();
    }

    if (engine.input.justPressed('g')) {
      this.showDebug = !this.showDebug;
    }

    this.player.update(dt, engine, this.environment.solids);
    this.atmosphere.update(dt);
    if (this.player.isMoving) {
      if (!this.hasMoved) {
        this.hasMoved = true;
        this.app.updateTutorialUI(this.levelId, this.getTutorialStep());
      }
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.app.audio.playFootstep();
        this.footstepTimer = 0.34;
      }
    } else {
      this.footstepTimer = 0.05;
    }
    this.interactives.update(dt, this.player);

    // Update moving environmental hazards & check player collision
    if (this.damageCooldown > 0) this.damageCooldown = Math.max(0, this.damageCooldown - dt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt);

    for (const hz of this.hazards) {
      const dx = hz.x2 - hz.x1;
      const dy = hz.y2 - hz.y1;
      const len = Math.hypot(dx, dy) || 1;
      const step = (hz.speed * dt) / len;
      hz.t = (hz.t ?? 0) + step * hz.dir;
      if (hz.t >= 1) {
        hz.t = 1;
        hz.dir = -1;
      } else if (hz.t <= 0) {
        hz.t = 0;
        hz.dir = 1;
      }
      hz.x = hz.x1 + dx * hz.t;
      hz.y = hz.y1 + dy * hz.t;

      if (
        this.damageCooldown <= 0 &&
        Math.hypot(this.player.x - hz.x, this.player.y - hz.y) < this.player.radius + hz.radius
      ) {
        this.applyPlayerDamage(18, hz.label);
      }
    }

    // Update non-graphic enemy encounters
    this.anyEnemyAlert = this.enemies.update(dt, this.player, this.environment.solids, {
      onAlert: (enemy) => {
        this.app.audio.playAlarm();
        this.interactives.showToast(`⚠ ${enemy.name.toUpperCase()} DETECTED YOU! (F: STEALTH)`);
      },
      onHit: (enemy) => {
        if (this.damageCooldown <= 0) {
          this.applyPlayerDamage(22, enemy.name);
        }
      },
    });

    // Battery drain while flashlight is on
    if (this.player.flashlightOn) {
      this.battery = Math.max(0, this.battery - 1.6 * dt);
      if (this.battery <= 0) {
        this.player.flashlightOn = false;
        this.interactives.showToast('Flashlight battery depleted! Press R to recharge.');
        this.app.updateHudStatus(false);
      }
      this.app.updateBatteryUI(this.battery);
    }

    this.inExitZone = Collision.circleIntersectsRect(
      this.player,
      this.level.exitZone
    );
    if (this.inExitZone && this.interactives.powerRestored && !this.exitScored) {
      this.exitScored = true;
      this.score += 1000;
      this.levelCompleteOpen = true;
      this.spawnCelebrationSparks();
      this.app.audio.playTransition();
      this.app.updateScoreUI(this.score);
      this.app.saveManager.recordCompletion(this.levelId, this.score);
      this.app.updateLevelSelectionUI();
      this.app.updateContinueButtonUI();
      if (this.levelId === 5) {
        this.app.openVictoryModal(
          this.score,
          this.sectorTimer,
          this.health,
          () => this.enter({ levelId: 5 }),
          () => this.app.returnToMenu()
        );
      } else {
        this.app.openLevelCompleteModal(
          this.level,
          this.score,
          this.sectorTimer,
          this.interactives.inventory.reduce((s, i) => s + i.count, 0),
          () => {
            const nextId = this.levelId + 1;
            if (LEVELS[nextId] && LEVELS[nextId].unlocked) {
              this.app.selectedLevel = nextId;
              this.app.updateLevelSelectionUI();
              this.app.startGame();
            } else {
              this.app.returnToMenu();
            }
          },
          () => this.enter({ levelId: this.levelId }),
          () => this.app.returnToMenu()
        );
      }
    }

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 0) p.y = engine.height;
      if (p.x < 0) p.x = engine.width;
      if (p.x > engine.width) p.x = 0;
    }
  }

  applyPlayerDamage(amount, sourceLabel) {
    if (this.gameOverOpen || this.levelCompleteOpen) return;
    this.health = Math.max(0, this.health - amount);
    this.damageCooldown = 1.1;
    this.damageFlash = 0.45;
    this.app.updateHealthUI(this.health);
    this.app.audio.playAlarm();
    this.interactives.showToast(`⚠ HIT BY ${sourceLabel.toUpperCase()} (-${amount} HP)`);
    if (this.health <= 0) {
      this.gameOverOpen = true;
      this.app.saveManager.clearActiveRun();
      this.app.updateContinueButtonUI();
      this.app.openGameOverModal(
        this.level,
        sourceLabel,
        this.score,
        this.sectorTimer,
        this.interactives.getPowerProgress(),
        () => this.enter({ levelId: this.levelId }),
        () => this.app.returnToMenu()
      );
    }
  }

  spawnCelebrationSparks() {
    const colors = ['#5eead4', '#99f6e4', '#38bdf8', '#facc15', '#e2e8f0'];
    this.celebrationSparks = [];
    for (let i = 0; i < 65; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 240;
      this.celebrationSparks.push({
        x: 640,
        y: 360,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: 3 + Math.random() * 4,
        life: 1.5 + Math.random() * 1.5,
        color: colors[i % colors.length],
      });
    }
  }

  renderHazards(ctx, t) {
    for (const hz of this.hazards) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(hz.x1, hz.y1);
      ctx.lineTo(hz.x2, hz.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      const pulse = 0.65 + 0.35 * Math.sin(t * 9);
      const color = hz.kind === 'electric' ? '56, 189, 248' : '34, 197, 94';
      const g = ctx.createRadialGradient(hz.x, hz.y, 2, hz.x, hz.y, hz.radius * 1.6);
      g.addColorStop(0, `rgba(${color}, ${(0.75 * pulse).toFixed(2)})`);
      g.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hz.kind === 'electric' ? '#38bdf8' : '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  togglePause(open) {
    this.pauseOpen = open;
    if (open) {
      this.persistProgress();
      this.app.openPauseModal(
        () => this.togglePause(false),
        () => this.enter({ levelId: this.levelId }),
        () => this.app.returnToMenu()
      );
    } else {
      this.app.closePauseModal();
    }
  }

  toggleInventory(open) {
    this.inventoryOpen = open;
    if (open) {
      this.app.openInventoryModal(
        this.interactives,
        (item) => {
          this.toggleInventory(false);
          this.handleInventoryClick(item);
        },
        () => {
          this.inventoryOpen = false;
        }
      );
    } else {
      this.app.closeInventoryModal();
    }
  }

  render(ctx, engine) {
    const w = engine.width;
    const h = engine.height;
    const t = engine.elapsedTime;

    // 1. Detailed abandoned hospital rooms, floors, decals, shadows & furniture
    this.environment.renderBase(ctx, t);

    // 1b. Dynamic directional shadows cast from flashlight
    this.atmosphere.renderDynamicShadows(ctx, this.player, this.environment.solids);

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

    // 3. Interactive objects, switches, locked doors & prompts
    this.interactives.render(ctx, t);

    // 3b. Moving environmental hazards & non-graphic enemies
    this.renderHazards(ctx, t);
    this.enemies.render(ctx, t, this.player.flashlightOn);

    // 4. 2D Hospital Survivor Player Character
    this.player.render(ctx);

    // 5. Offscreen darkness mask with flashlight cone & room light cutouts
    this.atmosphere.renderDarknessMask(ctx, {
      player: this.player,
      baseDarkness: this.environment.data.darkness || 0.36,
      flashlightPower: this.app.settings.flashlightPower,
      flickerEnabled: this.app.settings.flicker,
      elapsedTime: t,
      powerRestored: this.interactives.powerRestored,
      lights: this.environment.data.lights || [],
      switches: this.interactives.items.filter((i) => i.type === 'switch'),
    });

    // 5b. Drifting fog wisps & ambient electrical sparks
    this.atmosphere.renderFogAndSparks(ctx, t);

    // 6. Localized flickering hospital lighting pools + strobe effect
    this.environment.renderLighting(ctx, t, this.app.settings.flicker);

    if (this.environment.data.strobe && !this.interactives.powerRestored && this.app.settings.flicker) {
      const strobe = Math.sin(t * 14) * Math.sin(t * 3.7);
      if (strobe > 0.78) {
        ctx.save();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
        ctx.fillRect(48, 48, 1184, 624);
        ctx.restore();
      }
    }

    // Bio-haze atmosphere in South Isolation until scrubbers are activated
    const allSwitchesOn = this.interactives.items
      .filter((i) => i.type === 'switch')
      .every((i) => i.isOn);
    if (this.environment.data.bioHaze && !allSwitchesOn) {
      const hazePulse = 0.06 + 0.03 * Math.sin(t * 1.8);
      ctx.save();
      ctx.fillStyle = `rgba(34, 197, 94, ${hazePulse.toFixed(3)})`;
      ctx.fillRect(48, 48, 1184, 624);
      ctx.restore();
    }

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
      const exitMsg = this.interactives.powerRestored
        ? 'SECTOR POWER RESTORED! PRESS [N] FOR NEXT SECTOR OR [ESC] FOR MENU'
        : 'AIRLOCK UNPOWERED — RESTORE SECTOR ELECTRICITY FIRST';
      ctx.fillText(exitMsg, w / 2, h - 68);
      ctx.restore();
    }

    // Power restoration shockwave ring
    if (this.powerSurgeTimer > 0) {
      const progress = 1 - this.powerSurgeTimer / 1.4;
      const radius = progress * 1100;
      const alpha = (1 - progress) * 0.65;
      ctx.save();
      ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 6 * (1 - progress * 0.6);
      ctx.beginPath();
      ctx.arc(this.powerSurgeOrigin.x, this.powerSurgeOrigin.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Celebration sparks on level complete
    if (this.celebrationSparks.length) {
      ctx.save();
      for (const sp of this.celebrationSparks) {
        if (sp.life <= 0) continue;
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
        ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
      }
      ctx.restore();
    }

    // Red damage vignette flash
    if (this.damageFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(220, 38, 38, ${(this.damageFlash * 0.65).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 9. Interaction Toast & Controls
    if (this.interactives.toastTimer > 0 && this.interactives.toastText) {
      const alpha = Math.min(1, this.interactives.toastTimer / 0.5);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
      ctx.font = '600 13px "Share Tech Mono", monospace';
      ctx.fillText(this.interactives.toastText, w / 2, 74);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '400 12px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(216, 222, 233, 0.55)';
    ctx.fillText('WASD: MOVE | E: INTERACT | R: BATTERY | F: TORCH | G: DEBUG', 64, h - 76);

    if (this.showDebug) {
      ctx.fillStyle = 'rgba(94, 234, 212, 0.9)';
      ctx.fillText(
        `FPS: ${Math.round(engine.fps)} | POS: (${Math.round(this.player.x)}, ${Math.round(this.player.y)}) | FACING: ${this.player.facing.toUpperCase()} | COLLISIONS: ${this.player.collisionHits}`,
        64,
        74
      );
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
      ctx.lineWidth = 1;
      for (const wall of this.environment.solids) {
        ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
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
    this.hudMuteBtn = document.getElementById('btn-hud-mute');
    this.hudTouchBtn = document.getElementById('btn-hud-touch');
    this.touchControls = document.getElementById('touch-controls');
    this.touchEnabled = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.continueBtn = document.getElementById('btn-continue');
    this.continueLabel = document.getElementById('continue-label');
    this.audio = new AudioManager();
    this.saveManager = new SaveManager();
    this.selectedLevelPill = document.getElementById('selected-level-pill');
    this.levelFeedback = document.getElementById('level-feedback');
    this.ambientScanlines = document.getElementById('ambient-scanlines');
    this.ambientGrain = document.getElementById('ambient-grain');
    this.ingameTopHud = document.getElementById('ingame-top-hud');
    this.gameplayHud = document.getElementById('gameplay-hud');
    this.healthFill = document.getElementById('health-fill');
    this.healthValue = document.getElementById('health-value');
    this.hudScore = document.getElementById('hud-score');
    this.hudTimer = document.getElementById('hud-timer');
    this.hudObjective = document.getElementById('hud-objective');
    this.hudPauseBtn = document.getElementById('btn-hud-pause');
    this.hudRestartBtn = document.getElementById('btn-hud-restart');
    this.openInvBtn = document.getElementById('btn-open-inventory');
    this.inventorySlots = document.getElementById('inventory-slots');
    this.batteryFill = document.getElementById('battery-fill');
    this.batteryPercent = document.getElementById('battery-percent');
    this.powerFill = document.getElementById('power-fill');
    this.powerPercent = document.getElementById('power-percent');

    this.pauseModal = document.getElementById('pause-modal');
    this.resumeGameBtn = document.getElementById('btn-resume-game');
    this.pauseRestartBtn = document.getElementById('btn-pause-restart');
    this.pauseMenuBtn = document.getElementById('btn-pause-menu');

    this.tutorialBanner = document.getElementById('tutorial-banner');
    this.tutorialText = document.getElementById('tutorial-text');

    this.levelCompleteModal = document.getElementById('level-complete-modal');
    this.completeTitle = document.getElementById('complete-title');
    this.completeScore = document.getElementById('complete-score');
    this.completeTime = document.getElementById('complete-time');
    this.completeItems = document.getElementById('complete-items');
    this.nextLevelBtn = document.getElementById('btn-next-level');
    this.replayLevelBtn = document.getElementById('btn-replay-level');
    this.completeMenuBtn = document.getElementById('btn-complete-menu');

    this.victoryModal = document.getElementById('victory-modal');
    this.victoryScore = document.getElementById('victory-score');
    this.victoryTotalScore = document.getElementById('victory-total-score');
    this.victoryTime = document.getElementById('victory-time');
    this.victoryRank = document.getElementById('victory-rank');
    this.victoryReplayBtn = document.getElementById('btn-victory-replay');
    this.victoryMenuBtn = document.getElementById('btn-victory-menu');

    this.gameOverModal = document.getElementById('game-over-modal');
    this.gameOverReason = document.getElementById('gameover-reason');
    this.gameOverScore = document.getElementById('gameover-score');
    this.gameOverTime = document.getElementById('gameover-time');
    this.gameOverPower = document.getElementById('gameover-power');
    this.retryLevelBtn = document.getElementById('btn-retry-level');
    this.gameOverMenuBtn = document.getElementById('btn-gameover-menu');
    this.screenFade = document.getElementById('screen-fade');

    this.inventoryModal = document.getElementById('inventory-modal');
    this.invModalGrid = document.getElementById('inv-modal-grid');
    this.invCountLabel = document.getElementById('inv-count-label');
    this.closeInvBtn = document.getElementById('btn-close-inventory');

    this.noteModal = document.getElementById('note-modal');
    this.noteModalTitle = document.getElementById('note-modal-title');
    this.noteModalBody = document.getElementById('note-modal-body');
    this.closeNoteBtn = document.getElementById('btn-close-note');
    this._onCloseNoteCallback = null;

    this.puzzleModal = document.getElementById('power-puzzle-modal');
    this.puzzleTimerWrap = document.getElementById('puzzle-timer-wrap');
    this.puzzleTimerText = document.getElementById('puzzle-timer-text');
    this.puzzleTimerFill = document.getElementById('puzzle-timer-fill');
    this.breakerBtns = document.querySelectorAll('.breaker-btn');
    this.resetPuzzleBtn = document.getElementById('btn-reset-puzzle');
    this.closePuzzleBtn = document.getElementById('btn-close-puzzle');
    this.breakerState = [false, true, false, true];
    this.hardPuzzle = false;
    this.puzzleTimerId = null;
    this._onSolvePuzzle = null;
    this._onClosePuzzle = null;
  }

  init() {
    this.engine.scenes.register('menuBackdrop', new MenuBackdropScene(this));
    this.engine.scenes.register('ward', new WardGameplayScene(this));
    this.engine.scenes.switchTo('menuBackdrop');
    this.engine.start();

    this.bindMenuEvents();
    this.applySettings();
    this.updateLevelSelectionUI();
    this.updateContinueButtonUI();
    this.updateMuteUI();
    this.updateTouchUI();

    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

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
    const clearSaveBtn = document.getElementById('btn-clear-save');

    if (this.continueBtn) {
      this.continueBtn.addEventListener('click', () => this.continueGame());
    }
    if (clearSaveBtn) {
      clearSaveBtn.addEventListener('click', () => {
        this.saveManager.resetAll();
        this.updateLevelSelectionUI();
        this.updateContinueButtonUI();
        this.audio.playSwitch();
      });
    }

    if (playBtn) playBtn.addEventListener('click', () => this.startGame());
    if (launchLevelBtn) launchLevelBtn.addEventListener('click', () => this.startGame());
    if (this.hudMenuBtn) this.hudMenuBtn.addEventListener('click', () => this.returnToMenu());
    if (this.hudMuteBtn) {
      this.hudMuteBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.updateMuteUI();
      });
    }
    if (this.hudTouchBtn) {
      this.hudTouchBtn.addEventListener('click', () => {
        this.touchEnabled = !this.touchEnabled;
        this.updateTouchUI();
      });
    }

    // Virtual Touch D-Pad & Action Buttons
    if (this.touchControls) {
      this.touchControls.querySelectorAll('[data-move]').forEach((btn) => {
        const [mx, my] = btn.getAttribute('data-move').split(',').map(Number);
        const startMove = (e) => {
          e.preventDefault();
          this.audio.unlock();
          this.engine.input.setVirtualMove(mx, my);
        };
        const stopMove = (e) => {
          e.preventDefault();
          this.engine.input.setVirtualMove(0, 0);
        };
        btn.addEventListener('pointerdown', startMove);
        btn.addEventListener('pointerup', stopMove);
        btn.addEventListener('pointerleave', stopMove);
        btn.addEventListener('pointercancel', stopMove);
      });

      this.touchControls.querySelectorAll('[data-vkey]').forEach((btn) => {
        const vkey = btn.getAttribute('data-vkey');
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.audio.unlock();
          this.engine.input.triggerVirtualKey(vkey);
        });
      });
    }
    if (this.hudPauseBtn) {
      this.hudPauseBtn.addEventListener('click', () => {
        const scene = this.engine.scenes.currentScene;
        if (scene && typeof scene.togglePause === 'function') scene.togglePause(true);
      });
    }
    if (this.hudRestartBtn) {
      this.hudRestartBtn.addEventListener('click', () => {
        const scene = this.engine.scenes.currentScene;
        if (scene && typeof scene.enter === 'function') scene.enter({ levelId: this.selectedLevel });
      });
    }
    if (this.openInvBtn) {
      this.openInvBtn.addEventListener('click', () => {
        const scene = this.engine.scenes.currentScene;
        if (scene && typeof scene.toggleInventory === 'function') scene.toggleInventory(true);
      });
    }
    if (this.closeNoteBtn) this.closeNoteBtn.addEventListener('click', () => this.closeNoteModal());
    if (this.closePuzzleBtn) this.closePuzzleBtn.addEventListener('click', () => this.closePowerPuzzle());
    if (this.resetPuzzleBtn) {
      this.resetPuzzleBtn.addEventListener('click', () => {
        this.breakerState = [false, true, false, true];
        this.renderBreakers();
      });
    }
    this.breakerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-breaker'));
        this.toggleBreaker(idx);
      });
    });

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
    const volumeInput = document.getElementById('setting-volume');
    const muteInput = document.getElementById('setting-mute');

    if (volumeInput) {
      volumeInput.value = String(Math.round(this.audio.volume * 100));
      volumeInput.addEventListener('input', () => {
        this.audio.unlock();
        this.audio.setVolume(Number(volumeInput.value) / 100);
      });
    }

    if (muteInput) {
      muteInput.checked = this.audio.muted;
      muteInput.addEventListener('change', () => {
        this.audio.unlock();
        this.audio.setMuted(muteInput.checked);
        this.updateMuteUI();
      });
    }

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
      if (event.key.toLowerCase() === 'm') {
        this.audio.unlock();
        this.audio.toggleMute();
        this.updateMuteUI();
      }
      if (event.key === 'Escape' && this.state === 'TITLE' && this.activeScreen !== 'main') {
        this.showScreen('main');
      }
    });
  }

  updateMuteUI() {
    if (this.hudMuteBtn) {
      this.hudMuteBtn.textContent = this.audio.muted ? 'AUDIO: MUTED' : 'AUDIO: ON';
    }
    const muteInput = document.getElementById('setting-mute');
    if (muteInput) muteInput.checked = this.audio.muted;
  }

  updateTouchUI() {
    if (this.hudTouchBtn) {
      this.hudTouchBtn.textContent = this.touchEnabled ? 'TOUCH: ON' : 'TOUCH: OFF';
    }
    if (this.touchControls) {
      this.touchControls.classList.toggle('is-hidden', !(this.touchEnabled && this.state === 'ACTIVE'));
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

  startGame(resumeState = null) {
    const targetLevel = resumeState ? resumeState.levelId : this.selectedLevel;
    const level = LEVELS[targetLevel];
    if (!level || !level.unlocked) return;

    this.selectedLevel = targetLevel;
    this.audio.unlock();
    this.audio.playTransition();
    this.runLoadingSequence(`ENTERING ${level.code}: ${level.name.toUpperCase()}`, 1000, () => {
      this.state = 'ACTIVE';
      if (this.screenFade) {
        this.screenFade.classList.add('is-fading');
        setTimeout(() => this.screenFade.classList.remove('is-fading'), 240);
      }
      if (this.titleOverlay) this.titleOverlay.classList.add('is-hidden');
      if (this.hudMenuBtn) this.hudMenuBtn.classList.remove('is-hidden');
      if (this.ingameTopHud) this.ingameTopHud.classList.remove('is-hidden');
      if (this.gameplayHud) this.gameplayHud.classList.remove('is-hidden');
      this.updateTouchUI();
      this.engine.scenes.switchTo('ward', { levelId: targetLevel, resumeState });
    });
  }

  continueGame() {
    const activeRun = this.saveManager.data.activeRun;
    if (!activeRun) return;
    this.startGame(activeRun);
  }

  updateContinueButtonUI() {
    if (!this.continueBtn || !this.continueLabel) return;
    const run = this.saveManager.data.activeRun;
    if (run && LEVELS[run.levelId]) {
      const mins = String(Math.floor((run.sectorTimer || 0) / 60)).padStart(2, '0');
      const secs = String(Math.floor((run.sectorTimer || 0) % 60)).padStart(2, '0');
      this.continueBtn.classList.remove('is-disabled');
      this.continueLabel.textContent = `Continue (${LEVELS[run.levelId].code} • ${mins}:${secs})`;
    } else {
      this.continueBtn.classList.add('is-disabled');
    }
  }

  returnToMenu() {
    this.state = 'TITLE';
    if (this.screenFade) {
      this.screenFade.classList.add('is-fading');
      setTimeout(() => this.screenFade.classList.remove('is-fading'), 220);
    }
    this.closeNoteModal();
    this.closePowerPuzzle();
    this.closePauseModal();
    this.closeInventoryModal();
    this.closeLevelCompleteModal();
    this.closeVictoryModal();
    this.closeGameOverModal();
    this.closeExtraPuzzles();
    if (this.tutorialBanner) this.tutorialBanner.classList.add('is-hidden');
    if (this.titleOverlay) this.titleOverlay.classList.remove('is-hidden');
    if (this.hudMenuBtn) this.hudMenuBtn.classList.add('is-hidden');
    if (this.ingameTopHud) this.ingameTopHud.classList.add('is-hidden');
    if (this.gameplayHud) this.gameplayHud.classList.add('is-hidden');
    this.updateTouchUI();
    this.showScreen('main');
    this.engine.scenes.switchTo('menuBackdrop');
    this.updateHudStatus(true);
  }

  updateHealthUI(hp) {
    const val = Math.max(0, Math.min(100, Math.round(hp)));
    if (this.healthFill) this.healthFill.style.width = `${val}%`;
    if (this.healthValue) this.healthValue.textContent = String(val);
  }

  updateScoreUI(score) {
    if (this.hudScore) this.hudScore.textContent = String(score).padStart(4, '0');
  }

  updateTimerUI(seconds) {
    if (!this.hudTimer) return;
    const total = Math.floor(seconds);
    const mins = String(Math.floor(total / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    this.hudTimer.textContent = `${mins}:${secs}`;
  }

  updateObjectiveUI(text) {
    if (this.hudObjective) this.hudObjective.textContent = text;
  }

  openPauseModal(onResume, onRestart, onMenu) {
    if (this.pauseModal) this.pauseModal.classList.remove('is-hidden');
    if (this.resumeGameBtn) this.resumeGameBtn.onclick = () => onResume();
    if (this.pauseRestartBtn) this.pauseRestartBtn.onclick = () => onRestart();
    if (this.pauseMenuBtn) this.pauseMenuBtn.onclick = () => onMenu();
  }

  closePauseModal() {
    if (this.pauseModal) this.pauseModal.classList.add('is-hidden');
  }

  openInventoryModal(interactives, onItemClick, onClose) {
    if (this.invModalGrid) {
      this.invModalGrid.innerHTML = '';
      if (!interactives.inventory.length) {
        const empty = document.createElement('p');
        empty.className = 'mono-label empty-inv';
        empty.textContent = 'NO ITEMS COLLECTED YET.';
        this.invModalGrid.appendChild(empty);
      } else {
        for (const item of interactives.inventory) {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'inv-card';
          card.innerHTML = `
            <span class="inv-card-top">
              <span>${item.icon}</span>
              <span class="mono-label">${item.count > 1 ? `x${item.count}` : ''}</span>
            </span>
            <strong class="inv-card-name">${item.name}</strong>
            <span class="inv-card-action mono-label">${item.kind === 'battery' ? 'USE / RECHARGE' : item.kind === 'note' ? 'READ LOG' : 'EQUIPPED'}</span>
          `;
          card.addEventListener('click', () => onItemClick(item));
          this.invModalGrid.appendChild(card);
        }
      }
    }
    if (this.invCountLabel) {
      const total = interactives.inventory.reduce((s, i) => s + i.count, 0);
      this.invCountLabel.textContent = `${total} ITEM${total === 1 ? '' : 'S'}`;
    }
    if (this.closeInvBtn) {
      this.closeInvBtn.onclick = () => {
        this.closeInventoryModal();
        if (onClose) onClose();
      };
    }
    if (this.inventoryModal) this.inventoryModal.classList.remove('is-hidden');
  }

  closeInventoryModal() {
    if (this.inventoryModal) this.inventoryModal.classList.add('is-hidden');
  }

  updateTutorialUI(levelId, text) {
    if (!this.tutorialBanner || !this.tutorialText) return;
    if (levelId !== 1 || !text) {
      this.tutorialBanner.classList.add('is-hidden');
      return;
    }
    this.tutorialText.textContent = text;
    this.tutorialBanner.classList.remove('is-hidden');
  }

  openLevelCompleteModal(level, score, seconds, itemCount, onNext, onReplay, onMenu) {
    if (this.tutorialBanner) this.tutorialBanner.classList.add('is-hidden');
    if (this.completeTitle) this.completeTitle.textContent = `${level.name.toUpperCase()} COMPLETE`;
    if (this.completeScore) this.completeScore.textContent = String(score).padStart(4, '0');
    if (this.completeTime) {
      const total = Math.floor(seconds);
      const mins = String(Math.floor(total / 60)).padStart(2, '0');
      const secs = String(total % 60).padStart(2, '0');
      this.completeTime.textContent = `${mins}:${secs}`;
    }
    if (this.completeItems) this.completeItems.textContent = String(itemCount);
    if (this.nextLevelBtn) this.nextLevelBtn.onclick = () => onNext();
    if (this.replayLevelBtn) this.replayLevelBtn.onclick = () => onReplay();
    if (this.completeMenuBtn) this.completeMenuBtn.onclick = () => onMenu();
    if (this.levelCompleteModal) this.levelCompleteModal.classList.remove('is-hidden');
  }

  closeLevelCompleteModal() {
    if (this.levelCompleteModal) this.levelCompleteModal.classList.add('is-hidden');
  }

  openVictoryModal(score, seconds, hp, onReplay, onMenu) {
    if (this.victoryScore) this.victoryScore.textContent = String(score).padStart(4, '0');
    if (this.victoryTotalScore) {
      const total = Object.values(this.saveManager.data.bestScores || {}).reduce((a, b) => a + b, 0);
      this.victoryTotalScore.textContent = String(total).padStart(4, '0');
    }
    if (this.victoryTime) {
      const total = Math.floor(seconds);
      const mins = String(Math.floor(total / 60)).padStart(2, '0');
      const secs = String(total % 60).padStart(2, '0');
      this.victoryTime.textContent = `${mins}:${secs}`;
    }
    if (this.victoryRank) {
      let rank = 'B';
      if (hp >= 80 && seconds <= 120) rank = 'S';
      else if (hp >= 50) rank = 'A';
      this.victoryRank.textContent = rank;
    }
    if (this.victoryReplayBtn) this.victoryReplayBtn.onclick = () => onReplay();
    if (this.victoryMenuBtn) this.victoryMenuBtn.onclick = () => onMenu();
    if (this.victoryModal) this.victoryModal.classList.remove('is-hidden');
  }

  closeVictoryModal() {
    if (this.victoryModal) this.victoryModal.classList.add('is-hidden');
  }

  openGameOverModal(level, sourceLabel, score, seconds, powerPct, onRetry, onMenu) {
    if (this.gameOverReason) {
      this.gameOverReason.textContent = `Eliminated by ${sourceLabel} in ${level.name}.`;
    }
    if (this.gameOverScore) this.gameOverScore.textContent = String(score).padStart(4, '0');
    if (this.gameOverTime) {
      const total = Math.floor(seconds);
      const mins = String(Math.floor(total / 60)).padStart(2, '0');
      const secs = String(total % 60).padStart(2, '0');
      this.gameOverTime.textContent = `${mins}:${secs}`;
    }
    if (this.gameOverPower) this.gameOverPower.textContent = `${Math.round(powerPct)}%`;
    if (this.retryLevelBtn) this.retryLevelBtn.onclick = () => onRetry();
    if (this.gameOverMenuBtn) this.gameOverMenuBtn.onclick = () => onMenu();
    if (this.gameOverModal) this.gameOverModal.classList.remove('is-hidden');
  }

  closeGameOverModal() {
    if (this.gameOverModal) this.gameOverModal.classList.add('is-hidden');
  }

  closeExtraPuzzles() {
    ['keypad-modal', 'sequence-modal', 'generator-modal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('is-hidden');
    });
  }

  openKeypadPuzzle(item, onSolve, onClose) {
    const modal = document.getElementById('keypad-modal');
    const display = document.getElementById('keypad-display');
    const hintEl = document.getElementById('keypad-hint');
    const feedback = document.getElementById('keypad-feedback');
    const closeBtn = document.getElementById('btn-close-keypad');
    if (!modal || !display) return;

    let entered = '';
    if (hintEl) hintEl.textContent = item.hint || 'Enter 4-digit access code.';
    display.textContent = '----';
    display.classList.remove('is-error', 'is-success');
    if (feedback) {
      feedback.textContent = 'AWAITING INPUT';
      feedback.classList.remove('is-error', 'is-success');
    }

    const updateDisp = () => {
      display.textContent = entered.padEnd(4, '-');
    };

    modal.querySelectorAll('.keypad-btn').forEach((btn) => {
      btn.onclick = () => {
        const k = btn.getAttribute('data-key');
        this.audio.playSwitch();
        if (k === 'CLR') {
          entered = '';
          updateDisp();
          return;
        }
        if (k === 'OK') {
          if (entered === item.code) {
            display.classList.add('is-success');
            if (feedback) {
              feedback.textContent = 'ACCESS GRANTED';
              feedback.classList.add('is-success');
            }
            this.audio.playDoor();
            setTimeout(() => {
              modal.classList.add('is-hidden');
              if (onSolve) onSolve();
            }, 350);
          } else {
            this.audio.playAlarm();
            display.classList.add('is-error');
            if (feedback) {
              feedback.textContent = 'INVALID CODE — TRY AGAIN';
              feedback.classList.add('is-error');
            }
            entered = '';
            setTimeout(() => {
              display.classList.remove('is-error');
              updateDisp();
            }, 450);
          }
          return;
        }
        if (entered.length < 4) {
          entered += k;
          updateDisp();
        }
      };
    });

    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('is-hidden');
        if (onClose) onClose();
      };
    }
    modal.classList.remove('is-hidden');
  }

  openSequencePuzzle(item, onSolve, onClose) {
    const modal = document.getElementById('sequence-modal');
    const hint = document.getElementById('sequence-hint');
    const feedback = document.getElementById('sequence-feedback');
    const closeBtn = document.getElementById('btn-close-sequence');
    if (!modal) return;

    const seq = item.sequence || [1, 3, 2, 4];
    let step = 0;

    if (hint) hint.innerHTML = `Activate switches in exact order: <strong>${seq.join(' &rarr; ')}</strong>`;
    if (feedback) {
      feedback.textContent = `STEP 0 / ${seq.length}`;
      feedback.classList.remove('is-error', 'is-success');
    }

    const btns = modal.querySelectorAll('.seq-btn');
    btns.forEach((b) => b.classList.remove('is-on', 'is-error'));

    btns.forEach((btn) => {
      btn.onclick = () => {
        const val = Number(btn.getAttribute('data-seq'));
        if (val === seq[step]) {
          this.audio.playSwitch();
          btn.classList.add('is-on');
          step += 1;
          if (feedback) feedback.textContent = `STEP ${step} / ${seq.length}`;
          if (step >= seq.length) {
            if (feedback) {
              feedback.textContent = 'PHASE SYNCHRONIZED';
              feedback.classList.add('is-success');
            }
            this.audio.playPickup();
            setTimeout(() => {
              modal.classList.add('is-hidden');
              if (onSolve) onSolve();
            }, 350);
          }
        } else {
          this.audio.playAlarm();
          btn.classList.add('is-error');
          if (feedback) {
            feedback.textContent = 'WRONG ORDER — SEQUENCE RESET';
            feedback.classList.add('is-error');
          }
          step = 0;
          setTimeout(() => {
            btns.forEach((b) => b.classList.remove('is-on', 'is-error'));
            if (feedback) {
              feedback.textContent = `STEP 0 / ${seq.length}`;
              feedback.classList.remove('is-error');
            }
          }, 450);
        }
      };
    });

    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('is-hidden');
        if (onClose) onClose();
      };
    }
    modal.classList.remove('is-hidden');
  }

  openGeneratorPuzzle(item, onSolve, onClose) {
    const modal = document.getElementById('generator-modal');
    const rpmFill = document.getElementById('gen-rpm-fill');
    const feedback = document.getElementById('gen-feedback');
    const closeBtn = document.getElementById('btn-close-gen');
    if (!modal) return;

    let step = 0;
    const btns = modal.querySelectorAll('.gen-step-btn');
    btns.forEach((b) => b.classList.remove('is-done'));
    if (rpmFill) rpmFill.style.width = '0%';
    if (feedback) {
      feedback.textContent = '0 / 3600 RPM';
      feedback.classList.remove('is-error', 'is-success');
    }

    btns.forEach((btn) => {
      btn.onclick = () => {
        const val = Number(btn.getAttribute('data-gen'));
        if (val === step + 1) {
          step += 1;
          btn.classList.add('is-done');
          const rpm = step * 1200;
          if (rpmFill) rpmFill.style.width = `${(step / 3) * 100}%`;
          if (feedback) feedback.textContent = `${rpm} / 3600 RPM`;
          this.audio.playSwitch();
          if (step >= 3) {
            if (feedback) {
              feedback.textContent = 'TURBINE ONLINE — 3600 RPM';
              feedback.classList.add('is-success');
            }
            this.audio.playGenerator();
            setTimeout(() => {
              modal.classList.add('is-hidden');
              if (onSolve) onSolve();
            }, 450);
          }
        } else {
          this.audio.playAlarm();
          step = 0;
          btns.forEach((b) => b.classList.remove('is-done'));
          if (rpmFill) rpmFill.style.width = '0%';
          if (feedback) {
            feedback.textContent = 'SEQUENCE FAULT — RESET';
            feedback.classList.add('is-error');
          }
        }
      };
    });

    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('is-hidden');
        if (onClose) onClose();
      };
    }
    modal.classList.remove('is-hidden');
  }

  updatePowerUI(percent) {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    if (this.powerFill) {
      this.powerFill.style.width = `${pct}%`;
      this.powerFill.classList.toggle('is-restored', pct >= 100);
    }
    if (this.powerPercent) {
      this.powerPercent.textContent = `${pct}%`;
    }
  }

  openPowerPuzzle(onSolve, onClose, hardMode = false, timedSeconds = 0) {
    this._onSolvePuzzle = onSolve || null;
    this._onClosePuzzle = onClose || null;
    this.hardPuzzle = Boolean(hardMode);
    this.breakerState = [false, true, false, true];
    this.renderBreakers();
    if (this.puzzleModal) this.puzzleModal.classList.remove('is-hidden');

    if (this.puzzleTimerId) {
      clearInterval(this.puzzleTimerId);
      this.puzzleTimerId = null;
    }

    if (timedSeconds > 0 && this.puzzleTimerWrap) {
      this.puzzleTimerWrap.classList.remove('is-hidden');
      const start = performance.now();
      const totalMs = timedSeconds * 1000;
      this.puzzleTimerId = setInterval(() => {
        const remMs = Math.max(0, totalMs - (performance.now() - start));
        const pct = (remMs / totalMs) * 100;
        if (this.puzzleTimerText) this.puzzleTimerText.textContent = `${(remMs / 1000).toFixed(1)}s`;
        if (this.puzzleTimerFill) this.puzzleTimerFill.style.width = `${pct.toFixed(1)}%`;

        if (remMs <= 0) {
          clearInterval(this.puzzleTimerId);
          this.puzzleTimerId = null;
          this.breakerState = [false, true, false, true];
          this.renderBreakers();
          this.openPowerPuzzle(this._onSolvePuzzle, this._onClosePuzzle, this.hardPuzzle, timedSeconds);
        }
      }, 50);
    } else if (this.puzzleTimerWrap) {
      this.puzzleTimerWrap.classList.add('is-hidden');
    }
  }

  closePowerPuzzle() {
    if (this.puzzleTimerId) {
      clearInterval(this.puzzleTimerId);
      this.puzzleTimerId = null;
    }
    if (this.puzzleModal) this.puzzleModal.classList.add('is-hidden');
    if (this._onClosePuzzle) {
      const cb = this._onClosePuzzle;
      this._onClosePuzzle = null;
      cb();
    }
  }

  toggleBreaker(idx) {
    if (Number.isNaN(idx) || idx < 0 || idx > 3) return;
    this.audio.playSwitch();
    if (this.hardPuzzle) {
      const prevIdx = (idx + 3) % 4;
      this.breakerState[prevIdx] = !this.breakerState[prevIdx];
    }
    this.breakerState[idx] = !this.breakerState[idx];
    const nextIdx = (idx + 1) % 4;
    this.breakerState[nextIdx] = !this.breakerState[nextIdx];
    this.renderBreakers();

    if (this.breakerState.every(Boolean)) {
      if (this.puzzleTimerId) {
        clearInterval(this.puzzleTimerId);
        this.puzzleTimerId = null;
      }
      const solveCb = this._onSolvePuzzle;
      this._onSolvePuzzle = null;
      this._onClosePuzzle = null;
      setTimeout(() => {
        if (this.puzzleModal) this.puzzleModal.classList.add('is-hidden');
        if (solveCb) solveCb();
      }, 280);
    }
  }

  renderBreakers() {
    this.breakerBtns.forEach((btn, idx) => {
      const isOn = Boolean(this.breakerState[idx]);
      btn.classList.toggle('is-on', isOn);
      const stateEl = btn.querySelector('.breaker-state');
      if (stateEl) stateEl.textContent = isOn ? 'ONLINE' : 'OFFLINE';
    });
  }

  updateBatteryUI(percent) {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    if (this.batteryFill) {
      this.batteryFill.style.width = `${pct}%`;
      this.batteryFill.classList.toggle('is-low', pct <= 25);
    }
    if (this.batteryPercent) {
      this.batteryPercent.textContent = `${pct}%`;
    }
  }

  renderInventory(interactives, onItemClick) {
    if (!this.inventorySlots) return;
    this.inventorySlots.innerHTML = '';

    if (!interactives.inventory.length) {
      const empty = document.createElement('span');
      empty.className = 'mono-label empty-inv';
      empty.textContent = 'INVENTORY EMPTY';
      this.inventorySlots.appendChild(empty);
      return;
    }

    for (const item of interactives.inventory) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inv-item';
      btn.textContent = item.count > 1
        ? `${item.icon} ${item.name} x${item.count}`
        : `${item.icon} ${item.name}`;
      btn.addEventListener('click', () => onItemClick(item));
      this.inventorySlots.appendChild(btn);
    }
  }

  openNoteModal(title, body, onClose) {
    this._onCloseNoteCallback = onClose || null;
    if (this.noteModalTitle) this.noteModalTitle.textContent = title;
    if (this.noteModalBody) this.noteModalBody.textContent = body;
    if (this.noteModal) this.noteModal.classList.remove('is-hidden');
  }

  closeNoteModal() {
    if (this.noteModal) this.noteModal.classList.add('is-hidden');
    if (this._onCloseNoteCallback) {
      const cb = this._onCloseNoteCallback;
      this._onCloseNoteCallback = null;
      cb();
    }
  }

  updateLevelSelectionUI() {
    const completed = this.saveManager ? this.saveManager.data.completedLevels : [];
    const bestScores = this.saveManager ? this.saveManager.data.bestScores : {};

    document.querySelectorAll('.level-card').forEach((card) => {
      const lvl = Number(card.getAttribute('data-level'));
      const isSelected = lvl === this.selectedLevel;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', String(isSelected));

      const badge = card.querySelector('.lock-badge');
      if (badge && LEVELS[lvl]?.unlocked) {
        const isCleared = completed.includes(lvl);
        badge.textContent = isCleared ? 'CLEARED' : 'UNLOCKED';
        badge.classList.toggle('is-cleared', isCleared);
      }

      let bestEl = card.querySelector('.level-best');
      const best = bestScores[lvl];
      if (best > 0) {
        if (!bestEl) {
          bestEl = document.createElement('span');
          bestEl.className = 'level-best';
          const body = card.querySelector('.level-body');
          if (body) body.appendChild(bestEl);
        }
        bestEl.textContent = `BEST: ${String(best).padStart(4, '0')}`;
      } else if (bestEl) {
        bestEl.remove();
      }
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
