'use strict';

/**
 * Locked Ward - Phase 02: Horror Visual Identity & Atmospheric Canvas
 * Renders a dark abandoned hospital corridor with flickering fluorescent light,
 * drifting dust motes, and an interactive flashlight beam.
 */

const GAME_CONFIG = {
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DELTA_TIME: 0.1,
  PARTICLE_COUNT: 48,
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

    this.state = 'TITLE'; // 'TITLE' | 'ACTIVE'
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.rafId = null;

    // Interactive flashlight coordinates in logical space
    this.pointer = {
      x: GAME_CONFIG.LOGICAL_WIDTH * 0.5,
      y: GAME_CONFIG.LOGICAL_HEIGHT * 0.5,
      active: false,
    };

    this.particles = this.createDustParticles(GAME_CONFIG.PARTICLE_COUNT);

    this.titleOverlay = document.getElementById('title-overlay');
    this.enterBtn = document.getElementById('enter-ward-btn');
    this.hudStatus = document.getElementById('hud-status');
    this.hudClock = document.getElementById('hud-clock');

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.loop = this.loop.bind(this);
  }

  /**
   * Initialize canvas, UI listeners, and start the animation loop.
   */
  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerMove);
    window.addEventListener('keydown', this.handleKeyDown);

    if (this.enterBtn) {
      this.enterBtn.addEventListener('click', () => this.setState('ACTIVE'));
    }

    this.updateHudStatus();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  /**
   * Transition between TITLE overlay and ACTIVE observation mode.
   * @param {'TITLE' | 'ACTIVE'} nextState
   */
  setState(nextState) {
    this.state = nextState;
    if (this.titleOverlay) {
      this.titleOverlay.classList.toggle('is-hidden', nextState === 'ACTIVE');
    }
    this.updateHudStatus();
  }

  updateHudStatus() {
    if (!this.hudStatus) return;
    this.hudStatus.textContent =
      this.state === 'ACTIVE'
        ? 'STATE: EXPLORING WING 04'
        : 'STATE: STANDBY // LOCKED';
  }

  /**
   * Create drifting dust / spore particles for hospital atmosphere.
   * @param {number} count
   */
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

  /**
   * Maintain crisp internal canvas resolution aligned with devicePixelRatio.
   */
  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.LOGICAL_WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Convert viewport pointer coordinates to logical canvas coordinates.
   * @param {PointerEvent} event
   */
  handlePointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    this.pointer.x = ((event.clientX - rect.left) / rect.width) * GAME_CONFIG.LOGICAL_WIDTH;
    this.pointer.y = ((event.clientY - rect.top) / rect.height) * GAME_CONFIG.LOGICAL_HEIGHT;
    this.pointer.active = true;
  }

  /**
   * Toggle title overlay with Escape.
   * @param {KeyboardEvent} event
   */
  handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.setState(this.state === 'ACTIVE' ? 'TITLE' : 'ACTIVE');
    }
  }

  /**
   * Main animation frame loop.
   * @param {number} timestamp
   */
  loop(timestamp) {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), GAME_CONFIG.MAX_DELTA_TIME);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  }

  /**
   * Update particles, ambient clock, and pointer drift.
   * @param {number} dt
   */
  update(dt) {
    this.elapsedTime += dt;

    // Gentle idle flashlight sway before user moves pointer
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

  /**
   * Render the abandoned hospital corridor scene.
   */
  render() {
    const ctx = this.ctx;
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    const h = GAME_CONFIG.LOGICAL_HEIGHT;

    // Base darkness
    ctx.fillStyle = '#05080a';
    ctx.fillRect(0, 0, w, h);

    // Subtle corridor perspective geometry
    this.renderCorridorPerspective(ctx, w, h);

    // Flickering overhead fluorescent light
    const flickerNoise =
      Math.sin(this.elapsedTime * 19) * Math.sin(this.elapsedTime * 7.3) > 0.72
        ? 0.35
        : 1;
    const overhead = ctx.createRadialGradient(w * 0.5, h * 0.16, 10, w * 0.5, h * 0.35, 520);
    overhead.addColorStop(0, `rgba(110, 231, 216, ${(0.11 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(0.45, `rgba(38, 66, 70, ${(0.07 * flickerNoise).toFixed(3)})`);
    overhead.addColorStop(1, 'rgba(5, 8, 10, 0)');
    ctx.fillStyle = overhead;
    ctx.fillRect(0, 0, w, h);

    // Interactive flashlight beam
    const beam = ctx.createRadialGradient(
      this.pointer.x,
      this.pointer.y,
      12,
      this.pointer.x,
      this.pointer.y,
      280
    );
    beam.addColorStop(0, 'rgba(218, 240, 236, 0.20)');
    beam.addColorStop(0.35, 'rgba(94, 234, 212, 0.08)');
    beam.addColorStop(1, 'rgba(5, 8, 10, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    // Drifting dust motes
    for (const p of this.particles) {
      const dist = Math.hypot(p.x - this.pointer.x, p.y - this.pointer.y);
      const lightBoost = Math.max(0, 1 - dist / 300) * 0.55;
      ctx.fillStyle = `rgba(205, 232, 228, ${Math.min(0.85, p.alpha * 0.35 + lightBoost).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle crimson emergency indicator at far end of corridor
    const pulse = 0.35 + 0.35 * Math.sin(this.elapsedTime * 2.4);
    const doorLight = ctx.createRadialGradient(w * 0.5, h * 0.39, 2, w * 0.5, h * 0.39, 95);
    doorLight.addColorStop(0, `rgba(220, 38, 38, ${pulse.toFixed(3)})`);
    doorLight.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = doorLight;
    ctx.fillRect(w * 0.5 - 100, h * 0.39 - 100, 200, 200);
  }

  /**
   * Draw subtle hospital corridor walls, tiled floor lines, and distant locked ward door.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} w
   * @param {number} h
   */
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

    // Corridor corner perspective lines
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

    // Tiled floor horizontal depth lines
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

    // Distant locked double door silhouette
    ctx.fillStyle = '#070b0d';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.strokeRect(doorX, doorY, doorW, doorH);

    // Center seam & reinforced glass portholes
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
