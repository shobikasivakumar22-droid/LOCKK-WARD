'use strict';

/**
 * Locked Ward - Phase 16: Horror Atmosphere & Cinematic Effects
 * Provides offscreen darkness mask with flashlight cutout, drifting fog wisps,
 * dynamic directional shadows, dust/spark particles, and flickering lights.
 * Carefully tuned so gameplay objects, walls, and hazards remain clearly visible.
 */

class AtmosphereRenderer {
  /**
   * @param {number} width
   * @param {number} height
   */
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;

    // Offscreen canvas for smooth darkness + light cutout compositing
    this.darkCanvas = document.createElement('canvas');
    this.darkCanvas.width = width;
    this.darkCanvas.height = height;
    this.darkCtx = this.darkCanvas.getContext('2d');

    this.fogClouds = this._createFogClouds(9);
    this.sparks = this._createSparks(22);
  }

  _createFogClouds(count) {
    const clouds = [];
    for (let i = 0; i < count; i += 1) {
      clouds.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        rx: 140 + Math.random() * 140,
        ry: 70 + Math.random() * 70,
        vx: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 10),
        vy: (Math.random() - 0.5) * 4,
        alpha: 0.035 + Math.random() * 0.035,
      });
    }
    return clouds;
  }

  _createSparks(count) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      list.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: -14 - Math.random() * 18,
        vx: (Math.random() - 0.5) * 16,
        size: 1 + Math.random() * 1.5,
        life: Math.random() * 3,
      });
    }
    return list;
  }

  update(dt) {
    for (const f of this.fogClouds) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < -f.rx) f.x = this.width + f.rx;
      if (f.x > this.width + f.rx) f.x = -f.rx;
      if (f.y < -f.ry) f.y = this.height + f.ry;
      if (f.y > this.height + f.ry) f.y = -f.ry;
    }

    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life += dt;
      if (s.y < 48) {
        s.y = this.height - 48;
        s.x = 48 + Math.random() * (this.width - 96);
      }
    }
  }

  /**
   * Draw subtle directional shadows cast behind nearby furniture/obstacles.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ x: number, y: number }} player
   * @param {Array} solids
   */
  renderDynamicShadows(ctx, player, solids) {
    if (!player.flashlightOn) return;

    ctx.save();
    ctx.fillStyle = 'rgba(2, 4, 6, 0.34)';
    for (const obj of solids) {
      if (obj.kind === 'wall') continue;
      const cx = obj.x + obj.w / 2;
      const cy = obj.y + obj.h / 2;
      const dx = cx - player.x;
      const dy = cy - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 340 || dist < 10) continue;

      const ox = (dx / dist) * 18;
      const oy = (dy / dist) * 18;
      ctx.fillRect(obj.x + ox, obj.y + oy, obj.w, obj.h);
    }
    ctx.restore();
  }

  /**
   * Render drifting low-opacity fog wisps and floating sparks.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   */
  renderFogAndSparks(ctx, elapsedTime) {
    ctx.save();
    for (const f of this.fogClouds) {
      const grad = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
      grad.addColorStop(0, `rgba(148, 175, 178, ${f.alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(148, 175, 178, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of this.sparks) {
      const blink = 0.25 + 0.35 * Math.sin(elapsedTime * 6 + s.life * 4);
      ctx.fillStyle = `rgba(153, 246, 228, ${blink.toFixed(3)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.restore();
  }

  /**
   * Render offscreen darkness mask with smooth cutouts for player aura,
   * directional flashlight cone, and active room lights.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{
   *   player: object,
   *   baseDarkness: number,
   *   flashlightPower: number,
   *   flickerEnabled: boolean,
   *   elapsedTime: number,
   *   powerRestored: boolean,
   *   lights: Array,
   *   switches: Array,
   * }} opts
   */
  renderDarknessMask(ctx, opts) {
    const dCtx = this.darkCtx;
    if (!dCtx) return;

    const {
      player,
      baseDarkness,
      flashlightPower,
      flickerEnabled,
      elapsedTime,
      powerRestored,
      lights,
      switches,
    } = opts;

    // Keep visibility playable even at max darkness
    const effectiveDarkness = powerRestored
      ? 0.14
      : Math.min(0.68, Math.max(0.32, baseDarkness));

    dCtx.clearRect(0, 0, this.width, this.height);
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.fillStyle = `rgba(2, 4, 7, ${effectiveDarkness.toFixed(3)})`;
    dCtx.fillRect(0, 0, this.width, this.height);

    dCtx.globalCompositeOperation = 'destination-out';

    // 1. Personal close-range aura so player & immediate walls stay visible
    const aura = dCtx.createRadialGradient(
      player.x,
      player.y,
      12,
      player.x,
      player.y,
      88
    );
    aura.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    dCtx.fillStyle = aura;
    dCtx.beginPath();
    dCtx.arc(player.x, player.y, 88, 0, Math.PI * 2);
    dCtx.fill();

    // 2. Directional flashlight cone cutout
    if (player.flashlightOn) {
      const reach = 350 * (0.85 + flashlightPower * 0.2);
      const spread = 0.46;
      const flicker =
        flickerEnabled && Math.sin(elapsedTime * 23) * Math.sin(elapsedTime * 9.1) > 0.86
          ? 0.72
          : 1;

      const cone = dCtx.createRadialGradient(
        player.x,
        player.y,
        16,
        player.x,
        player.y,
        reach
      );
      cone.addColorStop(0, `rgba(0, 0, 0, ${(0.98 * flicker).toFixed(3)})`);
      cone.addColorStop(0.6, `rgba(0, 0, 0, ${(0.75 * flicker).toFixed(3)})`);
      cone.addColorStop(1, 'rgba(0, 0, 0, 0)');

      dCtx.fillStyle = cone;
      dCtx.beginPath();
      dCtx.moveTo(player.x, player.y);
      dCtx.arc(
        player.x,
        player.y,
        reach,
        player.aimAngle - spread,
        player.aimAngle + spread
      );
      dCtx.closePath();
      dCtx.fill();
    }

    // 3. Cutouts for active room lights & flipped switches
    for (const l of lights) {
      const lg = dCtx.createRadialGradient(l.x, l.y, 8, l.x, l.y, l.radius);
      lg.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      dCtx.fillStyle = lg;
      dCtx.beginPath();
      dCtx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
      dCtx.fill();
    }

    for (const sw of switches) {
      if (sw.isOn && sw.light) {
        const sg = dCtx.createRadialGradient(
          sw.light.x,
          sw.light.y,
          12,
          sw.light.x,
          sw.light.y,
          sw.light.radius
        );
        sg.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        dCtx.fillStyle = sg;
        dCtx.beginPath();
        dCtx.arc(sw.light.x, sw.light.y, sw.light.radius, 0, Math.PI * 2);
        dCtx.fill();
      }
    }

    dCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.darkCanvas, 0, 0);
  }
}

window.AtmosphereRenderer = AtmosphereRenderer;
