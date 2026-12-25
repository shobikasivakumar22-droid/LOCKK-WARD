'use strict';

/**
 * Locked Ward - Phase 06: 2D Player Character
 * Original Canvas 2D hospital survivor artwork with 4-directional facing,
 * walking stride/bob/arm-swing animations, idle breathing, and wall collisions.
 */

class Player {
  /**
   * @param {{ x?: number, y?: number, radius?: number, speed?: number }} [options]
   */
  constructor(options = {}) {
    this.x = options.x ?? 160;
    this.y = options.y ?? 360;
    this.radius = options.radius ?? 16;
    this.speed = options.speed ?? 230;

    this.facing = 'right'; // 'up' | 'down' | 'left' | 'right'
    this.aimAngle = 0;
    this.isMoving = false;
    this.moveBlend = 0;
    this.walkTime = 0;
    this.idleTime = 0;
    this.flashlightOn = true;
    this.collisionHits = 0;
  }

  /**
   * Reset player position and animation state.
   * @param {number} x
   * @param {number} y
   */
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.facing = 'right';
    this.aimAngle = 0;
    this.isMoving = false;
    this.moveBlend = 0;
    this.walkTime = 0;
    this.idleTime = 0;
    this.collisionHits = 0;
  }

  /**
   * Update 4-directional movement, collision resolution, and animation timers.
   * @param {number} dt
   * @param {import('./engine').GameEngine} engine
   * @param {Array<{ x: number, y: number, w: number, h: number }>} solids
   */
  update(dt, engine, solids) {
    const { Collision } = window.LockedWardEngine;
    const move = engine.input.getMoveVector();

    this.isMoving = move.x !== 0 || move.y !== 0;
    const targetBlend = this.isMoving ? 1 : 0;
    this.moveBlend += (targetBlend - this.moveBlend) * Math.min(1, dt * 14);

    if (this.isMoving) {
      this.walkTime += dt;
      if (Math.abs(move.x) >= Math.abs(move.y)) {
        this.facing = move.x > 0 ? 'right' : 'left';
      } else {
        this.facing = move.y > 0 ? 'down' : 'up';
      }
    } else {
      this.idleTime += dt;
    }

    const dx = move.x * this.speed * dt;
    const dy = move.y * this.speed * dt;
    this.collisionHits = Collision.moveCircleWithCollisions(this, dx, dy, solids);

    // Update flashlight aim angle (pointer if active, otherwise facing direction)
    if (engine.input.pointer.active) {
      this.aimAngle = Math.atan2(
        engine.input.pointer.y - this.y,
        engine.input.pointer.x - this.x
      );
    } else {
      const dirAngles = {
        right: 0,
        down: Math.PI / 2,
        left: Math.PI,
        up: -Math.PI / 2,
      };
      this.aimAngle = dirAngles[this.facing];
    }
  }

  /**
   * Render the 2D hospital survivor character with directional sprite detail
   * and walking/idle animations.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const stride = Math.sin(this.walkTime * 13) * this.moveBlend;
    const walkBob = Math.abs(Math.sin(this.walkTime * 13)) * -2.8 * this.moveBlend;
    const idleBob = Math.sin(this.idleTime * 2.4) * 1.0 * (1 - this.moveBlend);
    const bob = walkBob + idleBob;
    const armSwing = stride * 5.4;
    const footSwing = stride * 7.0;
    const lean = stride * 0.04;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 15 - this.moveBlend * 1.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Apply vertical walk bob / idle breathing & subtle stride tilt
    ctx.translate(0, bob);
    ctx.rotate(lean);

    if (this.facing === 'up') {
      this._renderVertical(ctx, -1, footSwing, armSwing);
    } else if (this.facing === 'down') {
      this._renderVertical(ctx, 1, footSwing, armSwing);
    } else {
      const dir = this.facing === 'right' ? 1 : -1;
      this._renderHorizontal(ctx, dir, footSwing, armSwing);
    }

    ctx.restore();
  }

  /**
   * Draw front ('down', dir=1) or back ('up', dir=-1) view.
   */
  _renderVertical(ctx, dir, footSwing, armSwing) {
    // Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, 8 + footSwing * 0.55, 6, 8);
    ctx.fillRect(2, 8 - footSwing * 0.55, 6, 8);

    // Hospital coat / scrubs torso
    ctx.fillStyle = '#1e353b';
    ctx.strokeStyle = '#3b646d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-11, -7, 22, 18, 5);
    ctx.fill();
    ctx.stroke();

    // Satchel strap across chest/back
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(9, 9);
    ctx.stroke();

    // Left arm (swings naturally)
    ctx.fillStyle = '#26434a';
    ctx.beginPath();
    ctx.roundRect(-15, -4 - armSwing * 0.4, 5, 13, 2);
    ctx.fill();

    // Right arm holding flashlight
    ctx.fillStyle = '#26434a';
    ctx.beginPath();
    ctx.roundRect(10, -4 + armSwing * 0.25, 5, 13, 2);
    ctx.fill();

    // Handheld flashlight
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, dir === 1 ? 6 : -9, 5, 6);
    if (this.flashlightOn) {
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(10.5, dir === 1 ? 11 : -10, 4, 2);
    }

    // Head
    ctx.fillStyle = '#d6c7b8';
    ctx.beginPath();
    ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair / Hood
    ctx.fillStyle = '#181c22';
    ctx.beginPath();
    if (dir === 1) {
      // Front view: hair cap on top + subtle eyes
      ctx.arc(0, -14.5, 8.8, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3.5, -13, 2, 2.2);
      ctx.fillRect(1.5, -13, 2, 2.2);
    } else {
      // Back view: full hair covering back of head
      ctx.arc(0, -13, 8.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Draw side profile ('right', dir=1 or 'left', dir=-1).
   */
  _renderHorizontal(ctx, dir, footSwing, armSwing) {
    ctx.save();
    ctx.scale(dir, 1);

    // Back leg
    ctx.fillStyle = '#0b111d';
    ctx.fillRect(-4 - footSwing * 0.6, 8, 6, 8);

    // Front leg
    ctx.fillStyle = '#131c2e';
    ctx.fillRect(-1 + footSwing * 0.6, 8, 6, 8);

    // Coat / Scrubs torso
    ctx.fillStyle = '#1e353b';
    ctx.strokeStyle = '#3b646d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 18, 5);
    ctx.fill();
    ctx.stroke();

    // Backpack / Medical pouch on back
    ctx.fillStyle = '#334155';
    ctx.fillRect(-12, -4, 4, 11);

    // Front arm extended slightly with flashlight
    ctx.fillStyle = '#26434a';
    ctx.beginPath();
    ctx.roundRect(1, -3 + armSwing * 0.2, 11, 5, 2);
    ctx.fill();

    // Flashlight barrel
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, -3 + armSwing * 0.2, 7, 4.5);
    if (this.flashlightOn) {
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(16.5, -2.5 + armSwing * 0.2, 2.5, 3.5);
    }

    // Head (profile)
    ctx.fillStyle = '#d6c7b8';
    ctx.beginPath();
    ctx.arc(1, -13, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#181c22';
    ctx.beginPath();
    ctx.arc(-0.5, -14, 8.4, Math.PI * 0.72, Math.PI * 2.05);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4.5, -13.5, 2, 2.2);

    ctx.restore();
  }
}

window.Player = Player;
