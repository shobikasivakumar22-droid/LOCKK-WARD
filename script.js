'use strict';

/**
 * Locked Ward - Phase 01: Project Initialization
 * Core HTML5 Canvas setup, responsive scaling, and basic game loop.
 */

const GAME_CONFIG = {
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DELTA_TIME: 0.1,
  TITLE: 'LOCKED WARD',
  SUBTITLE: 'PHASE 01 — ENGINE INITIALIZED',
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

    this.state = 'INITIALIZING';
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.rafId = null;

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  /**
   * Initialize canvas dimensions, event listeners, and start the game loop.
   */
  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

    this.state = 'READY';
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  /**
   * Maintain crisp internal canvas resolution aligned with devicePixelRatio
   * while scaling to the responsive CSS container.
   */
  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.LOGICAL_WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
   * Update game state for the current frame.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    this.elapsedTime += dt;
  }

  /**
   * Render the current frame to the HTML5 Canvas.
   */
  render() {
    const ctx = this.ctx;
    const w = GAME_CONFIG.LOGICAL_WIDTH;
    const h = GAME_CONFIG.LOGICAL_HEIGHT;

    // Background fill
    ctx.fillStyle = '#0b0e12';
    ctx.fillRect(0, 0, w, h);

    // Subtle atmospheric vignette
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, w * 0.65);
    gradient.addColorStop(0, 'rgba(28, 38, 48, 0.25)');
    gradient.addColorStop(1, 'rgba(4, 6, 8, 0.85)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Subtle hospital-tile / ward floor grid
    ctx.strokeStyle = 'rgba(130, 155, 175, 0.05)';
    ctx.lineWidth = 1;
    const gridSize = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Title text
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#e5e9f0';
    ctx.font = '700 64px system-ui, -apple-system, sans-serif';
    ctx.fillText(GAME_CONFIG.TITLE, w / 2, h / 2 - 24);

    // Subtle pulsing status subtitle
    const pulse = 0.6 + 0.4 * Math.sin(this.elapsedTime * 2.5);
    ctx.fillStyle = `rgba(136, 192, 208, ${pulse.toFixed(3)})`;
    ctx.font = '500 18px monospace';
    ctx.fillText(GAME_CONFIG.SUBTITLE, w / 2, h / 2 + 34);

    // Bottom status bar
    ctx.fillStyle = 'rgba(216, 222, 233, 0.45)';
    ctx.font = '400 13px monospace';
    ctx.fillText(
      `Canvas: ${w}x${h} | State: ${this.state} | Time: ${this.elapsedTime.toFixed(1)}s`,
      w / 2,
      h - 28
    );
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
