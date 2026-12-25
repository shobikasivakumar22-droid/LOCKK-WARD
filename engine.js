'use strict';

/**
 * Locked Ward - Core HTML5 Canvas Game Engine (Phase 05)
 * Provides InputManager, Collision helpers, SceneManager, and GameEngine.
 */

class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {GameEngine} engine
   */
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.keysReleased = new Set();
    this.virtualMove = { x: 0, y: 0 };

    this.pointer = {
      x: engine.width * 0.5,
      y: engine.height * 0.5,
      active: false,
      down: false,
    };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }

  _onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (!this.keysDown.has(key)) {
      this.keysPressed.add(key);
    }
    this.keysDown.add(key);
  }

  _onKeyUp(event) {
    const key = event.key.toLowerCase();
    this.keysDown.delete(key);
    this.keysReleased.add(key);
  }

  _onBlur() {
    this.keysDown.clear();
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.virtualMove.x = 0;
    this.virtualMove.y = 0;
    this.pointer.down = false;
  }

  /**
   * Trigger a single-frame virtual key press (for touch action buttons).
   * @param {string} key
   */
  triggerVirtualKey(key) {
    const k = key.toLowerCase();
    this.keysPressed.add(k);
  }

  /**
   * Set virtual D-Pad / joystick movement axis (-1..1).
   * @param {number} x
   * @param {number} y
   */
  setVirtualMove(x, y) {
    this.virtualMove.x = x;
    this.virtualMove.y = y;
  }

  _onPointerMove(event) {
    const pos = this.engine.screenToLogical(event.clientX, event.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.active = true;
  }

  _onPointerDown(event) {
    this._onPointerMove(event);
    this.pointer.down = true;
  }

  _onPointerUp() {
    this.pointer.down = false;
  }

  isDown(key) {
    return this.keysDown.has(key.toLowerCase());
  }

  justPressed(key) {
    return this.keysPressed.has(key.toLowerCase());
  }

  justReleased(key) {
    return this.keysReleased.has(key.toLowerCase());
  }

  /**
   * Returns a normalized 2D movement vector from WASD / Arrow keys.
   * @returns {{ x: number, y: number }}
   */
  getMoveVector() {
    let x = this.virtualMove.x;
    let y = this.virtualMove.y;

    if (this.isDown('a') || this.isDown('arrowleft')) x -= 1;
    if (this.isDown('d') || this.isDown('arrowright')) x += 1;
    if (this.isDown('w') || this.isDown('arrowup')) y -= 1;
    if (this.isDown('s') || this.isDown('arrowdown')) y += 1;

    x = Math.max(-1, Math.min(1, x));
    y = Math.max(-1, Math.min(1, y));

    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
    }

    return { x, y };
  }

  endFrame() {
    this.keysPressed.clear();
    this.keysReleased.clear();
  }
}

/**
 * Collision detection & resolution primitives (AABB & Circle-vs-AABB).
 */
const Collision = {
  /**
   * @param {{ x: number, y: number, w: number, h: number }} a
   * @param {{ x: number, y: number, w: number, h: number }} b
   */
  rectIntersectsRect(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  },

  /**
   * @param {number} px
   * @param {number} py
   * @param {{ x: number, y: number, w: number, h: number }} rect
   */
  pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.w &&
      py >= rect.y &&
      py <= rect.y + rect.h
    );
  },

  /**
   * @param {{ x: number, y: number, radius: number }} circle
   * @param {{ x: number, y: number, w: number, h: number }} rect
   */
  circleIntersectsRect(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    return dx * dx + dy * dy < circle.radius * circle.radius;
  },

  /**
   * Push a circle entity out of an AABB wall if overlapping.
   * @param {{ x: number, y: number, radius: number }} circle
   * @param {{ x: number, y: number, w: number, h: number }} rect
   * @returns {boolean} true if a collision occurred
   */
  resolveCircleRect(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.radius * circle.radius) {
      return false;
    }

    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = circle.radius - dist;
      circle.x += (dx / dist) * overlap;
      circle.y += (dy / dist) * overlap;
    } else {
      // Circle center is inside rect; push out along shortest axis
      const leftPen = circle.x - rect.x;
      const rightPen = rect.x + rect.w - circle.x;
      const topPen = circle.y - rect.y;
      const bottomPen = rect.y + rect.h - circle.y;
      const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

      if (minPen === leftPen) circle.x = rect.x - circle.radius;
      else if (minPen === rightPen) circle.x = rect.x + rect.w + circle.radius;
      else if (minPen === topPen) circle.y = rect.y - circle.radius;
      else circle.y = rect.y + rect.h + circle.radius;
    }

    return true;
  },

  /**
   * Move a circular entity by (dx, dy) and resolve against all solid rects.
   * @param {{ x: number, y: number, radius: number }} entity
   * @param {number} dx
   * @param {number} dy
   * @param {Array<{ x: number, y: number, w: number, h: number }>} solids
   * @returns {number} number of solid collisions resolved
   */
  moveCircleWithCollisions(entity, dx, dy, solids) {
    let hits = 0;

    entity.x += dx;
    for (const rect of solids) {
      if (this.resolveCircleRect(entity, rect)) hits += 1;
    }

    entity.y += dy;
    for (const rect of solids) {
      if (this.resolveCircleRect(entity, rect)) hits += 1;
    }

    return hits;
  },
};

/**
 * Base Scene interface.
 */
class Scene {
  enter(_data) {}
  exit() {}
  update(_dt, _engine) {}
  render(_ctx, _engine) {}
}

/**
 * Manages scene registration, transitions, and active scene delegation.
 */
class SceneManager {
  /**
   * @param {GameEngine} engine
   */
  constructor(engine) {
    this.engine = engine;
    this.scenes = new Map();
    this.currentScene = null;
    this.currentName = '';
  }

  /**
   * @param {string} name
   * @param {Scene} scene
   */
  register(name, scene) {
    this.scenes.set(name, scene);
  }

  /**
   * @param {string} name
   * @param {object} [data]
   */
  switchTo(name, data = {}) {
    const next = this.scenes.get(name);
    if (!next) {
      throw new Error(`Scene "${name}" is not registered.`);
    }

    if (this.currentScene) {
      this.currentScene.exit();
    }

    this.currentScene = next;
    this.currentName = name;
    this.currentScene.enter(data);
  }

  update(dt) {
    if (this.currentScene) {
      this.currentScene.update(dt, this.engine);
    }
  }

  render(ctx) {
    if (this.currentScene) {
      this.currentScene.render(ctx, this.engine);
    }
  }
}

/**
 * Core HTML5 Canvas Game Engine with fixed logical resolution, DPR scaling,
 * clamped delta-time loop, FPS telemetry, input, and scene management.
 */
class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ width?: number, height?: number, maxDelta?: number }} [options]
   */
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    if (!this.ctx) {
      throw new Error('2D rendering context is not supported in this browser.');
    }

    this.width = options.width || 1280;
    this.height = options.height || 720;
    this.maxDelta = options.maxDelta || 0.05;
    this.dpr = 1;

    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.fps = 60;

    this.input = new InputManager(this.canvas, this);
    this.scenes = new SceneManager(this);

    this._onResize = this.resize.bind(this);
    this._loop = this._loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    this.input.attach();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
    this.input.detach();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Convert viewport client coordinates into logical canvas coordinates.
   * @param {number} clientX
   * @param {number} clientY
   * @returns {{ x: number, y: number }}
   */
  screenToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return { x: this.width * 0.5, y: this.height * 0.5 };
    }

    const x = ((clientX - rect.left) / rect.width) * this.width;
    const y = ((clientY - rect.top) / rect.height) * this.height;
    return {
      x: Math.max(0, Math.min(this.width, x)),
      y: Math.max(0, Math.min(this.height, y)),
    };
  }

  _loop(timestamp) {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDelta);
    this.lastTimestamp = timestamp;

    if (rawDt > 0.001) {
      const instantFps = 1 / rawDt;
      this.fps = this.fps * 0.9 + instantFps * 0.1;
    }

    if (!this.paused) {
      this.elapsedTime += dt;
      this.scenes.update(dt);
    }

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.scenes.render(this.ctx);

    this.input.endFrame();
    this.rafId = requestAnimationFrame(this._loop);
  }
}

window.LockedWardEngine = {
  InputManager,
  Collision,
  Scene,
  SceneManager,
  GameEngine,
};
