(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES } = LockedWard;

  /**
   * Handles HiDPI Canvas 2D setup and renders both the homepage corridor and the 2D hospital environment.
   */
  class Renderer {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) {
        throw new Error('Failed to acquire 2D canvas rendering context.');
      }

      this.ctx = context;
      this.dpr = 1;

      // Offscreen lighting buffer for dynamic flashlight & wall-cast shadows
      this.lightCanvas = document.createElement('canvas');
      this.lightCanvas.width = CONFIG.CANVAS_WIDTH;
      this.lightCanvas.height = CONFIG.CANVAS_HEIGHT;
      this.lightCtx = this.lightCanvas.getContext('2d');

      this.resize();
    }

    /**
     * Synchronizes backing store dimensions with device pixel ratio.
     */
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = CONFIG.CANVAS_WIDTH * this.dpr;
      this.canvas.height = CONFIG.CANVAS_HEIGHT * this.dpr;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    /**
     * Draws a full frame from the current game state.
     * @param {object} state
     */
    render(state) {
      const { ctx } = this;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (state.mode === GAME_STATES.TITLE) {
        this._renderTitleCorridor(state);
        return;
      }

      this._renderHospitalEnvironment(state);
    }

    /**
     * Renders the detailed 2D abandoned hospital floor plan, props, lighting, and shadows.
     * @param {object} state
     */
    _renderHospitalEnvironment(state) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const env = state.environment;

      this._drawLevelBackdrop(env, state.elapsedTime);
      this._drawRooms(env.rooms);
      this._drawMedicalIllustrations(env, state.elapsedTime);
      this._drawDecorations(env.decorations, state.elapsedTime);
      this._drawAnimatedFloorShadows(env, state.elapsedTime);
      this._drawConduits(env.conduits, env.switches, env.powerRestored, state.elapsedTime);
      this._drawShockZones(env.shockZones, state.elapsedTime);
      this._drawExitZone(env.exitZone, state.player.keysCollected, state.elapsedTime);
      this._drawWindowMoonlight(env.windows);
      this._drawProps(env.props, state.elapsedTime);
      this._drawInteractables(env.interactables, state.elapsedTime);
      this._drawSwitches(env.switches, state.elapsedTime);
      this._drawHiddenObjects(env.hiddenObjects, state.player, state.aimTarget, state.elapsedTime);
      this._drawKeys(env.keys, state.elapsedTime);
      this._drawBatteries(env.batteries, state.elapsedTime);
      this._drawNeonWallStrips(env.rooms, state.elapsedTime);
      this._drawObjectGlows(env, state.elapsedTime);
      this._drawAmbientLights(env.lights, state.elapsedTime, state.flickerEnabled, state.lampIntensity);
      this._drawEmergencyLights(env.emergencyLights, state.elapsedTime);
      this._drawDarknessAndShadows(state, env);
      this._drawWalls(env.walls);
      this._drawDoors(env.doors, state.elapsedTime);
      this._drawHazards(env.hazards, state.elapsedTime);
      this._drawRipples(state.player.fxRipples);
      this._drawParticles(state.particles);
      this._drawProximityFeedback(state.player.nearbyTarget, state.elapsedTime);
      this._drawPlayerFootsteps(state.player.footsteps);
      this._drawPlayerSprite(state.player, state.elapsedTime);
      this._drawAtmosphericFog(state.fogWisps, state.elapsedTime);
      this._drawDustMotes(state.dustMotes);
      this._drawVignette();
      this._drawDamageFlash(state.player.damageFlashTimer);
      this._drawInteractionPrompt(state.player);
    }

    _drawLevelBackdrop(env, elapsedTime) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;

      const themeMap = {
        1: { top: '#051214', bottom: '#030809', grid: 'rgba(0, 245, 184, 0.055)', glow: 'rgba(0, 245, 184, 0.14)' },
        2: { top: '#11060b', bottom: '#040407', grid: 'rgba(255, 42, 85, 0.05)', glow: 'rgba(255, 42, 85, 0.14)' },
        3: { top: '#06131c', bottom: '#040910', grid: 'rgba(56, 189, 248, 0.06)', glow: 'rgba(56, 189, 248, 0.16)' },
        4: { top: '#141006', bottom: '#050709', grid: 'rgba(251, 191, 36, 0.055)', glow: 'rgba(251, 191, 36, 0.15)' },
        5: { top: '#120710', bottom: '#041012', grid: 'rgba(0, 245, 184, 0.06)', glow: 'rgba(255, 42, 85, 0.15)' },
      };
      const theme = themeMap[env.level] || themeMap[1];

      const bgGrad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      bgGrad.addColorStop(0, theme.top);
      bgGrad.addColorStop(1, theme.bottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle architectural blueprint grid outside walls
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_WIDTH; x += 48) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
      }
      for (let y = 0; y <= CANVAS_HEIGHT; y += 48) {
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
      }
      ctx.stroke();

      // Animated rain streaks outside exterior windows on Levels 1, 3, and 5
      if (env.windows && env.windows.length > 0) {
        ctx.strokeStyle = theme.glow;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < 18; i++) {
          const rx = ((i * 73 + elapsedTime * 65) % CANVAS_WIDTH);
          const ry = ((i * 41 + elapsedTime * 210) % CANVAS_HEIGHT);
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 12);
        }
        ctx.stroke();
      }
    }

    _drawMedicalIllustrations(env, elapsedTime) {
      const { ctx } = this;

      for (const room of env.rooms) {
        const cx = room.x + room.w * 0.5;
        const cy = room.y + room.h * 0.5;
        const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 2.6 + room.x);

        ctx.save();

        if (room.id.includes('lab') || room.id.includes('pharmacy') || room.id.includes('surgical')) {
          // Animated glowing DNA double-helix medical illustration
          const hx = room.x + room.w - 42;
          const hy = room.y + 34;
          ctx.globalAlpha = 0.42;
          for (let i = 0; i < 7; i++) {
            const yOff = i * 9;
            const wave = Math.sin(elapsedTime * 2.8 + i * 0.8) * 11;
            ctx.strokeStyle = i % 2 === 0 ? '#22d3ee' : '#a78bfa';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(hx - wave, hy + yOff);
            ctx.lineTo(hx + wave, hy + yOff);
            ctx.stroke();

            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(hx - wave, hy + yOff, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#c084fc';
            ctx.beginPath();
            ctx.arc(hx + wave, hy + yOff, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (room.id.includes('ward') || room.id.includes('icu') || room.id.includes('triage')) {
          // Glowing medical heart & ECG pulse illustration
          const ix = room.x + room.w - 48;
          const iy = room.y + 42;
          ctx.globalAlpha = 0.38 * pulse;
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ix, iy + 8);
          ctx.bezierCurveTo(ix - 14, iy - 4, ix - 10, iy - 16, ix, iy - 6);
          ctx.bezierCurveTo(ix + 10, iy - 16, ix + 14, iy - 4, ix, iy + 8);
          ctx.stroke();

          ctx.strokeStyle = '#2dd4bf';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ix - 18, iy + 16);
          ctx.lineTo(ix - 6, iy + 16);
          ctx.lineTo(ix - 2, iy + 9);
          ctx.lineTo(ix + 3, iy + 21);
          ctx.lineTo(ix + 7, iy + 16);
          ctx.lineTo(ix + 18, iy + 16);
          ctx.stroke();
        } else if (room.id.includes('blood') || room.id.includes('morgue') || room.id.includes('containment')) {
          // Biohazard / Blood emblem floor illustration
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI * 2) / 3 - Math.PI * 0.5;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 11, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (room.id.includes('coolant') || room.id.includes('transformer') || room.id.includes('generator') || room.id.includes('substation')) {
          // High-voltage lightning bolt schematic decal
          const lx = room.x + room.w - 34;
          const ly = room.y + 32;
          ctx.globalAlpha = 0.4 * pulse;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(lx + 4, ly - 14);
          ctx.lineTo(lx - 8, ly + 2);
          ctx.lineTo(lx, ly + 2);
          ctx.lineTo(lx - 4, ly + 16);
          ctx.lineTo(lx + 10, ly - 2);
          ctx.lineTo(lx + 2, ly - 2);
          ctx.closePath();
          ctx.fill();
        } else if (room.id.includes('exit') || room.id.includes('stairwell') || room.id.includes('courtyard')) {
          // Animated glowing exit chevrons pointing toward exitZone
          if (env.exitZone) {
            ctx.globalAlpha = 0.42 * pulse;
            ctx.strokeStyle = '#00f5b8';
            ctx.lineWidth = 2.5;
            for (let c = 0; c < 3; c++) {
              const offset = ((elapsedTime * 24 + c * 14) % 42) - 21;
              const ay = env.exitZone.y - 54 + offset;
              ctx.beginPath();
              ctx.moveTo(env.exitZone.x - 10, ay - 6);
              ctx.lineTo(env.exitZone.x, ay + 4);
              ctx.lineTo(env.exitZone.x + 10, ay - 6);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      }
    }

    _drawNeonWallStrips(rooms, elapsedTime) {
      const { ctx } = this;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const room of rooms) {
        const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 2.2 + room.y * 0.02);
        ctx.strokeStyle = room.accentColor;
        ctx.globalAlpha = 0.32 * pulse;
        ctx.lineWidth = 2;

        // Corner neon accent L-strips
        const len = 26;
        ctx.beginPath();
        ctx.moveTo(room.x + 8, room.y + 8 + len);
        ctx.lineTo(room.x + 8, room.y + 8);
        ctx.lineTo(room.x + 8 + len, room.y + 8);

        ctx.moveTo(room.x + room.w - 8 - len, room.y + room.h - 8);
        ctx.lineTo(room.x + room.w - 8, room.y + room.h - 8);
        ctx.lineTo(room.x + room.w - 8, room.y + room.h - 8 - len);
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawRooms(rooms) {
      const { ctx } = this;
      const tile = 32;

      for (const room of rooms) {
        ctx.fillStyle = room.floorColor;
        ctx.fillRect(room.x, room.y, room.w, room.h);

        // Checkerboard clinical tiles clipped to room
        ctx.save();
        ctx.beginPath();
        ctx.rect(room.x, room.y, room.w, room.h);
        ctx.clip();

        ctx.fillStyle = room.tileAltColor;
        const cols = Math.ceil(room.w / tile);
        const rows = Math.ceil(room.h / tile);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if ((r + c) % 2 === 0) {
              ctx.fillRect(room.x + c * tile, room.y + r * tile, tile, tile);
            }
          }
        }

        // Grout grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = room.x; x <= room.x + room.w; x += tile) {
          ctx.moveTo(x, room.y);
          ctx.lineTo(x, room.y + room.h);
        }
        for (let y = room.y; y <= room.y + room.h; y += tile) {
          ctx.moveTo(room.x, y);
          ctx.lineTo(room.x + room.w, y);
        }
        ctx.stroke();

        // Corridor hospital guidance stripe
        if (room.stripeColor) {
          ctx.fillStyle = room.stripeColor;
          ctx.fillRect(room.x, room.y + room.h * 0.5 - 8, room.w, 16);
        }

        // Subtle stenciled room label on floor
        ctx.fillStyle = room.accentColor;
        ctx.globalAlpha = 0.28;
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(room.name, room.x + 16, room.y + room.h - 14);
        ctx.globalAlpha = 1;

        ctx.restore();
      }
    }

    _drawDecorations(decorations, elapsedTime = 0) {
      const { ctx } = this;

      for (const item of decorations) {
        if (item.type === 'welcome-mat') {
          ctx.fillStyle = '#153835';
          ctx.strokeStyle = 'rgba(0, 245, 184, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.fillRect(item.x, item.y, item.w, item.h);
          ctx.strokeRect(item.x, item.y, item.w, item.h);
        } else if (item.type === 'stain') {
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.ellipse(item.x, item.y, item.rx, item.ry, 0.25, 0, Math.PI * 2);
          ctx.fill();

          // Subtle animated concentric drip ripple
          const ripplePhase = (elapsedTime * 0.45 + item.x * 0.01) % 1;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.globalAlpha = 1 - ripplePhase;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(item.x, item.y, item.rx * ripplePhase * 0.75, item.ry * ripplePhase * 0.75, 0.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else if (item.type === 'papers') {
          for (let i = 0; i < item.count; i++) {
            ctx.save();
            ctx.translate(item.x + i * 14, item.y + (i % 2) * 9);
            ctx.rotate((i - 1) * 0.32);
            ctx.fillStyle = 'rgba(218, 226, 220, 0.58)';
            ctx.fillRect(-6, -8, 12, 16);
            ctx.fillStyle = 'rgba(70, 90, 88, 0.55)';
            ctx.fillRect(-4, -5, 8, 2);
            ctx.fillRect(-4, -1, 6, 2);
            ctx.restore();
          }
        } else if (item.type === 'vent') {
          ctx.fillStyle = '#0d1414';
          ctx.strokeStyle = 'rgba(130, 165, 160, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.fillRect(item.x, item.y, item.w, item.h);
          ctx.strokeRect(item.x, item.y, item.w, item.h);
          ctx.beginPath();
          for (let sx = item.x + 6; sx < item.x + item.w - 4; sx += 6) {
            ctx.moveTo(sx, item.y + 4);
            ctx.lineTo(sx, item.y + item.h - 4);
          }
          ctx.stroke();

          // Soft rising animated steam mist from vent
          const steamPhase = (elapsedTime * 0.6 + item.x * 0.02) % 1;
          ctx.fillStyle = `rgba(180, 232, 224, ${(1 - steamPhase) * 0.14})`;
          ctx.beginPath();
          ctx.arc(item.x + item.w * 0.5, item.y + item.h * 0.5 - steamPhase * 18, 6 + steamPhase * 12, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.type === 'cross') {
          const s = item.size;
          const arm = s * 0.34;
          ctx.fillStyle = 'rgba(215, 58, 73, 0.34)';
          ctx.fillRect(item.x - arm * 0.5, item.y - s * 0.5, arm, s);
          ctx.fillRect(item.x - s * 0.5, item.y - arm * 0.5, s, arm);
        }
      }
    }

    _drawWindowMoonlight(windows) {
      const { ctx } = this;

      for (const win of windows) {
        ctx.fillStyle = '#38bdf8';
        ctx.globalAlpha = 0.45;
        ctx.fillRect(win.x, win.y, win.w, win.h);
        ctx.globalAlpha = 1;

        const isDown = win.dir === 'down';
        const startY = isDown ? win.y + win.h : win.y;
        const endY = isDown ? startY + 135 : startY - 135;

        const grad = ctx.createLinearGradient(0, startY, 0, endY);
        grad.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(win.x, startY);
        ctx.lineTo(win.x + win.w, startY);
        ctx.lineTo(win.x + win.w + 26, endY);
        ctx.lineTo(win.x - 14, endY);
        ctx.closePath();
        ctx.fill();
      }
    }

    _drawProps(props, elapsedTime) {
      const { ctx } = this;

      for (const prop of props) {
        // Soft drop shadow for rectangular furniture
        if (prop.w && prop.h && prop.type !== 'hazard-pad') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
          ctx.fillRect(prop.x + 4, prop.y + 5, prop.w, prop.h);
        }

        switch (prop.type) {
          case 'bed': {
            ctx.fillStyle = '#2a373b';
            ctx.strokeStyle = '#577078';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            // Blanket sheet
            ctx.fillStyle = prop.sheetColor;
            ctx.fillRect(prop.x + 28, prop.y + 4, prop.w - 32, prop.h - 8);

            // Pillow
            ctx.fillStyle = prop.pillowColor;
            ctx.fillRect(prop.x + 6, prop.y + 9, 18, prop.h - 18);
            break;
          }

          case 'op-table': {
            ctx.fillStyle = '#252d4a';
            ctx.strokeStyle = '#6366f1';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            ctx.fillStyle = prop.padColor;
            ctx.fillRect(prop.x + 8, prop.y + 7, prop.w - 16, prop.h - 14);

            // Overhead surgical lamp halo
            const cx = prop.x + prop.w * 0.5;
            const cy = prop.y + prop.h * 0.5;
            ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
            ctx.beginPath();
            ctx.arc(cx, cy, 22, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }

          case 'monitor': {
            ctx.fillStyle = '#182024';
            ctx.strokeStyle = '#475961';
            ctx.lineWidth = 1.5;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            const pulse = 0.72 + 0.28 * Math.sin(elapsedTime * 5 + prop.x);
            ctx.fillStyle = prop.screenColor;
            ctx.globalAlpha = pulse;
            ctx.fillRect(prop.x + 3, prop.y + 3, prop.w - 6, prop.h - 8);
            ctx.globalAlpha = 1;
            break;
          }

          case 'iv-stand': {
            ctx.strokeStyle = '#7ea3b0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, prop.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = prop.bagColor;
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
            break;
          }

          case 'desk':
          case 'cabinet':
          case 'table':
          case 'cart': {
            ctx.fillStyle = prop.fill;
            ctx.strokeStyle = prop.stroke;
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
            break;
          }

          case 'lab-bench': {
            ctx.fillStyle = prop.fill;
            ctx.strokeStyle = prop.stroke;
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            // Colorful chemical vials
            prop.vials.forEach((color, idx) => {
              const vx = prop.x + 22 + idx * 36;
              const vy = prop.y + prop.h * 0.5;
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
              ctx.fill();
            });
            break;
          }

          case 'rack': {
            ctx.fillStyle = prop.fill;
            ctx.strokeStyle = prop.stroke;
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            prop.crates.forEach((color, idx) => {
              const cx = prop.x + 10 + idx * 34;
              ctx.fillStyle = color;
              ctx.globalAlpha = 0.78;
              ctx.fillRect(cx, prop.y + 7, 24, prop.h - 14);
              ctx.globalAlpha = 1;
            });
            break;
          }

          case 'chair': {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
            ctx.beginPath();
            ctx.arc(prop.x + 3, prop.y + 4, prop.r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = prop.color;
            ctx.strokeStyle = '#d69e5c';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, prop.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          }

          case 'waiting-row': {
            for (let i = 0; i < prop.count; i++) {
              const sx = prop.x + i * 32;
              ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
              ctx.fillRect(sx + 3, prop.y + 4, 24, 24);
              ctx.fillStyle = prop.color;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
              ctx.lineWidth = 1.5;
              ctx.fillRect(sx, prop.y, 24, 24);
              ctx.strokeRect(sx, prop.y, 24, 24);
            }
            break;
          }

          case 'cooler': {
            ctx.fillStyle = '#1b2b36';
            ctx.strokeStyle = prop.glow;
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
            ctx.fillStyle = prop.glow;
            ctx.beginPath();
            ctx.arc(prop.x + prop.w * 0.5, prop.y + prop.h * 0.5, 6, 0, Math.PI * 2);
            ctx.fill();
            break;
          }

          case 'breaker': {
            ctx.fillStyle = '#292226';
            ctx.strokeStyle = '#6b4f56';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            const ledOn = Math.sin(elapsedTime * 4) > -0.2;
            ctx.fillStyle = ledOn ? '#ef4444' : '#7f1d1d';
            ctx.fillRect(prop.x + 10, prop.y + 14, 7, 7);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(prop.x + 10, prop.y + 30, 7, 7);
            break;
          }

          case 'hazard-pad': {
            ctx.save();
            ctx.beginPath();
            ctx.rect(prop.x, prop.y, prop.w, prop.h);
            ctx.clip();
            ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
            ctx.lineWidth = 8;
            for (let d = -prop.h; d < prop.w + prop.h; d += 22) {
              ctx.beginPath();
              ctx.moveTo(prop.x + d, prop.y);
              ctx.lineTo(prop.x + d - prop.h, prop.y + prop.h);
              ctx.stroke();
            }
            ctx.restore();
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
            break;
          }

          case 'wheelchair': {
            ctx.save();
            ctx.translate(prop.x, prop.y);
            ctx.rotate(prop.angle);
            ctx.fillStyle = prop.color;
            ctx.fillRect(-13, -13, 26, 26);
            ctx.strokeStyle = '#94c9c3';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-16, -13);
            ctx.lineTo(-16, 13);
            ctx.moveTo(16, -13);
            ctx.lineTo(16, 13);
            ctx.stroke();
            ctx.restore();
            break;
          }

          case 'extinguisher': {
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, prop.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fca5a5';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            break;
          }

          case 'mri-scanner': {
            // Sliding patient bed + cylindrical MRI gantry ring
            ctx.fillStyle = '#182b47';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x + 8, prop.y + 18, prop.w - 16, prop.h - 36);
            ctx.strokeRect(prop.x + 8, prop.y + 18, prop.w - 16, prop.h - 36);

            ctx.fillStyle = '#1f365c';
            ctx.fillRect(prop.x + 30, prop.y, 58, prop.h);
            ctx.strokeRect(prop.x + 30, prop.y, 58, prop.h);

            const mriPulse = 0.5 + 0.5 * Math.sin(elapsedTime * 3.5);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.45 + 0.45 * mriPulse})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(prop.x + 59, prop.y + prop.h * 0.5, 22, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }

          case 'xray-lightbox': {
            ctx.fillStyle = '#0f2438';
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 1.5;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
            // Glowing film panels with subtle rib/spine lines & animated scanline
            ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
            ctx.fillRect(prop.x + 8, prop.y + 4, 30, prop.h - 8);
            ctx.fillRect(prop.x + 46, prop.y + 4, 30, prop.h - 8);
            ctx.strokeStyle = 'rgba(12, 36, 56, 0.75)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let rx = prop.x + 12; rx <= prop.x + 34; rx += 5) {
              ctx.moveTo(rx, prop.y + 6);
              ctx.lineTo(rx, prop.y + prop.h - 6);
            }
            ctx.stroke();

            const scanX = prop.x + 8 + ((elapsedTime * 36) % (prop.w - 16));
            ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
            ctx.fillRect(scanX, prop.y + 2, 2, prop.h - 4);
            break;
          }

          case 'ecg-monitor': {
            ctx.fillStyle = '#121d24';
            ctx.strokeStyle = prop.traceColor;
            ctx.lineWidth = 1.5;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            // Animated ECG heartbeat pulse trace
            const midY = prop.y + prop.h * 0.5;
            const spike = Math.sin(elapsedTime * 6 + prop.x) > 0.72 ? -5 : 0;
            ctx.strokeStyle = prop.traceColor;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(prop.x + 4, midY);
            ctx.lineTo(prop.x + 10, midY);
            ctx.lineTo(prop.x + 14, midY + spike);
            ctx.lineTo(prop.x + 18, midY - spike * 0.6);
            ctx.lineTo(prop.x + prop.w - 4, midY);
            ctx.stroke();
            break;
          }

          case 'cryo-tank': {
            ctx.fillStyle = '#241422';
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
            // Glowing blood/plasma canisters
            for (let i = 0; i < 4; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#38bdf8';
              ctx.beginPath();
              ctx.arc(prop.x + 18 + i * 22, prop.y + prop.h * 0.5, 6, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }

          case 'surgical-lamp': {
            const halo = ctx.createRadialGradient(prop.x, prop.y, 4, prop.x, prop.y, prop.r * 2);
            halo.addColorStop(0, 'rgba(165, 243, 252, 0.28)');
            halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, prop.r * 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(prop.x, prop.y, prop.r, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }

          case 'coolant-tank': {
            ctx.fillStyle = '#112936';
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            // Pressurized glowing coolant pipes
            ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
            ctx.fillRect(prop.x + 10, prop.y + 8, prop.w - 20, 10);
            ctx.fillRect(prop.x + 10, prop.y + prop.h - 18, prop.w - 20, 10);
            break;
          }

          case 'transformer': {
            ctx.fillStyle = '#292014';
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            const cx = prop.x + prop.w * 0.5;
            const cy = prop.y + prop.h * 0.5;
            const coilPulse = 0.55 + 0.45 * Math.sin(elapsedTime * 5 + prop.x);
            ctx.strokeStyle = `rgba(251, 191, 36, ${coilPulse})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, 16, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.arc(cx, cy, 5, 0, Math.PI * 2);
            ctx.fill();
            break;
          }

          case 'generator': {
            ctx.fillStyle = '#162421';
            ctx.strokeStyle = '#00f5b8';
            ctx.lineWidth = 2.5;
            ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
            ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);

            const gx = prop.x + prop.w * 0.5;
            const gy = prop.y + prop.h * 0.5;
            const spin = elapsedTime * 4.5;

            // Turbine rotor ring & spinning blades
            ctx.strokeStyle = 'rgba(0, 245, 184, 0.55)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(gx, gy, 26, 0, Math.PI * 2);
            ctx.stroke();

            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(spin);
            ctx.strokeStyle = '#6ee7b7';
            ctx.lineWidth = 3;
            for (let b = 0; b < 4; b++) {
              const a = (b * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
              ctx.stroke();
            }
            ctx.restore();

            ctx.fillStyle = '#00f5b8';
            ctx.beginPath();
            ctx.arc(gx, gy, 7, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
        }
      }
    }

    _drawAnimatedFloorShadows(env, elapsedTime) {
      const { ctx } = this;

      // Swaying barred-window shadow slats
      if (env.windows && env.windows.length > 0) {
        const sway = Math.sin(elapsedTime * 0.7) * 14;
        ctx.save();
        ctx.fillStyle = 'rgba(2, 4, 6, 0.34)';
        for (const win of env.windows) {
          const isDown = win.dir === 'down';
          const y0 = isDown ? win.y + win.h : win.y;
          const y1 = isDown ? y0 + 135 : y0 - 135;
          for (let x = win.x + 18; x < win.x + win.w - 10; x += 28) {
            ctx.beginPath();
            ctx.moveTo(x - 4, y0);
            ctx.lineTo(x + 4, y0);
            ctx.lineTo(x + 8 + sway, y1);
            ctx.lineTo(x - 2 + sway, y1);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Slowly rotating ceiling fan shadow blades in central corridor/rooms
      ctx.save();
      ctx.translate(CONFIG.CANVAS_WIDTH * 0.5, CONFIG.CANVAS_HEIGHT * 0.5);
      ctx.rotate(elapsedTime * 0.45);
      ctx.fillStyle = 'rgba(2, 4, 6, 0.16)';
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.fillRect(-6, 16, 12, 160);
      }
      ctx.restore();
    }

    _drawObjectGlows(env, elapsedTime) {
      const { ctx } = this;
      const targets = [];

      for (const k of env.keys || []) {
        if (!k.collected) targets.push({ x: k.x, y: k.y, color: k.color, r: 34 });
      }
      for (const b of env.batteries || []) {
        if (!b.collected) targets.push({ x: b.x, y: b.y, color: '#84cc16', r: 30 });
      }
      for (const sw of env.switches || []) {
        targets.push({ x: sw.x, y: sw.y, color: sw.active ? '#00f5b8' : sw.color, r: 32 });
      }
      for (const item of env.interactables || []) {
        if (item.type === 'puzzle-console' || item.type === 'generator-console' || item.type === 'aux-generator') {
          targets.push({ x: item.x, y: item.y, color: item.color || '#00f5b8', r: 38 });
        }
      }

      if (targets.length === 0) return;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.72 + 0.28 * Math.sin(elapsedTime * 3.8);
      for (const t of targets) {
        const grad = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, t.r);
        grad.addColorStop(0, t.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = 0.26 * pulse;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawAmbientLights(lights, elapsedTime, flickerEnabled, lampIntensity = 1) {
      const { ctx } = this;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (let i = 0; i < lights.length; i++) {
        const light = lights[i];
        let intensity = lampIntensity;
        if (flickerEnabled && light.flicker) {
          const wave = Math.sin(elapsedTime * (8 + i) + i) * Math.cos(elapsedTime * 3.1);
          intensity *= wave > 0.78 ? 0.38 : 0.92 + Math.sin(elapsedTime * 2.5 + i) * 0.08;
        }

        const grad = ctx.createRadialGradient(light.x, light.y, 8, light.x, light.y, light.radius);
        grad.addColorStop(0, light.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.globalAlpha = Math.max(0.15, intensity);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    /**
     * Renders rotating dual-beam crimson/amber emergency lights in dark corridors.
     */
    _drawEmergencyLights(emergencyLights, elapsedTime) {
      if (!emergencyLights || emergencyLights.length === 0) return;
      const { ctx } = this;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const siren of emergencyLights) {
        const angle = elapsedTime * siren.speed + siren.phase;
        const spread = 0.38;

        for (let dir = 0; dir < 2; dir++) {
          const beamAngle = angle + dir * Math.PI;
          const grad = ctx.createRadialGradient(siren.x, siren.y, 4, siren.x, siren.y, siren.radius);
          grad.addColorStop(0, siren.color);
          grad.addColorStop(0.3, 'rgba(239, 68, 68, 0.25)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.globalAlpha = 0.42;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(siren.x, siren.y);
          ctx.arc(siren.x, siren.y, siren.radius, beamAngle - spread, beamAngle + spread);
          ctx.closePath();
          ctx.fill();
        }

        // Center siren bulb
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = siren.color;
        ctx.beginPath();
        ctx.arc(siren.x, siren.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    /**
     * Renders moving Ward Stalkers and High-Voltage Arcs so they remain readable in dark corridors.
     */
    _drawHazards(hazards, elapsedTime) {
      if (!hazards || hazards.length === 0) return;
      const { ctx } = this;

      for (const hazard of hazards) {
        ctx.save();
        ctx.translate(hazard.x, hazard.y);

        if (hazard.type === 'stalker') {
          const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 6 + hazard.x);

          // Writhing shadow tendrils behind the stalker
          ctx.strokeStyle = 'rgba(10, 6, 10, 0.85)';
          ctx.lineWidth = 3;
          for (let t = 0; t < 4; t++) {
            const baseA = (hazard.angle ?? 0) + Math.PI + (t - 1.5) * 0.45;
            const wave = Math.sin(elapsedTime * 8 + t * 1.4) * 5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(
              Math.cos(baseA) * 14 + wave,
              Math.sin(baseA) * 14 - wave,
              Math.cos(baseA) * 26,
              Math.sin(baseA) * 26
            );
            ctx.stroke();
          }

          // Threat aura
          const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, hazard.radius + 22);
          aura.addColorStop(0, 'rgba(255, 42, 85, 0.42)');
          aura.addColorStop(1, 'rgba(255, 42, 85, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, hazard.radius + 22, 0, Math.PI * 2);
          ctx.fill();

          // Dark jagged body silhouette
          ctx.fillStyle = '#0c080b';
          ctx.strokeStyle = `rgba(255, 42, 85, ${0.5 + 0.4 * pulse})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, hazard.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Glowing twin crimson eyes oriented toward travel heading
          ctx.rotate(hazard.angle ?? 0);
          ctx.fillStyle = '#ff2a55';
          ctx.beginPath();
          ctx.arc(6, -4.5, 2.5, 0, Math.PI * 2);
          ctx.arc(6, 4.5, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // High-Voltage Arc node
          const jitter = Math.sin(elapsedTime * 28 + hazard.y) * 2.5;
          const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, hazard.radius + 20);
          aura.addColorStop(0, hazard.color);
          aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, hazard.radius + 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Electric core & crackling bolts
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = hazard.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            const a = elapsedTime * 7 + (i * Math.PI) / 2;
            ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
            ctx.lineTo(Math.cos(a + 0.3) * (hazard.radius + jitter), Math.sin(a + 0.3) * (hazard.radius + jitter));
          }
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    /**
     * Renders ambient darkness, flashlight cutout, and real-time wall-cast shadows.
     * @param {object} state
     * @param {object} env
     */
    _drawDarknessAndShadows(state, env) {
      const lctx = this.lightCtx;
      if (!lctx) return;

      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const { player, aimTarget } = state;
      const baseDarkness = env.powerRestored ? 0.46 : (env.darknessAlpha ?? 0.72);
      const darknessAlpha = state.brownoutTimer > 0 ? Math.min(0.95, baseDarkness + 0.12) : baseDarkness;

      lctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      lctx.globalCompositeOperation = 'source-over';
      lctx.fillStyle = `rgba(3, 5, 8, ${darknessAlpha})`;
      lctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Punch out proximity aura, flashlight cone, and room lamp pools
      lctx.globalCompositeOperation = 'destination-out';

      const aura = lctx.createRadialGradient(player.x, player.y, 16, player.x, player.y, 138);
      aura.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lctx.fillStyle = aura;
      lctx.beginPath();
      lctx.arc(player.x, player.y, 138, 0, Math.PI * 2);
      lctx.fill();

      const angle = Math.atan2(aimTarget.y - player.y, aimTarget.x - player.x);
      const batteryFactor = player.battery <= 0 ? 0.35 : player.battery < 20 ? 0.65 + Math.sin(state.elapsedTime * 18) * 0.15 : 1;
      const beamScale = (state.flashlightIntensity ?? 1) * batteryFactor;
      const beamLength = Math.round(440 * Math.min(1.25, 0.85 + beamScale * 0.15));
      const spread = 0.36;

      if (player.flashlightOn !== false) {
        const cone = lctx.createRadialGradient(player.x, player.y, 12, player.x, player.y, beamLength);
        cone.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, 0.95 * beamScale)})`);
        cone.addColorStop(0.65, `rgba(0, 0, 0, ${Math.min(0.88, 0.6 * beamScale)})`);
        cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lctx.fillStyle = cone;
        lctx.beginPath();
        lctx.moveTo(player.x, player.y);
        lctx.arc(player.x, player.y, beamLength, angle - spread, angle + spread);
        lctx.closePath();
        lctx.fill();
      }

      // Subtle visibility around active room lights & emergency sirens
      for (const light of env.lights) {
        const pool = lctx.createRadialGradient(light.x, light.y, 6, light.x, light.y, light.radius * 0.72);
        pool.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
        pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lctx.fillStyle = pool;
        lctx.beginPath();
        lctx.arc(light.x, light.y, light.radius * 0.72, 0, Math.PI * 2);
        lctx.fill();
      }

      if (env.emergencyLights) {
        for (const siren of env.emergencyLights) {
          const pool = lctx.createRadialGradient(siren.x, siren.y, 4, siren.x, siren.y, siren.radius * 0.45);
          pool.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
          pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
          lctx.fillStyle = pool;
          lctx.beginPath();
          lctx.arc(siren.x, siren.y, siren.radius * 0.45, 0, Math.PI * 2);
          lctx.fill();
        }
      }

      // Cast shadows behind walls and closed/locked doors relative to player position
      lctx.globalCompositeOperation = 'source-over';
      lctx.fillStyle = `rgba(3, 5, 8, ${darknessAlpha})`;
      const shadowBoxes = [...env.walls];
      for (const door of env.doors) {
        if (door.state === 'locked' || door.state === 'closed') {
          shadowBoxes.push(
            door.orientation === 'h'
              ? { x: door.x, y: door.y - 4, w: door.length, h: 8 }
              : { x: door.x - 4, y: door.y, w: 8, h: door.length }
          );
        }
      }
      this._drawWallShadows(lctx, player, shadowBoxes, 700);

      // Composite lighting mask onto main canvas
      this.ctx.drawImage(this.lightCanvas, 0, 0);
    }

    /**
     * Projects shadow hulls from back-facing wall edges away from the light origin.
     */
    _drawWallShadows(lctx, origin, walls, shadowDist) {
      for (const wall of walls) {
        const cx = wall.x + wall.w * 0.5;
        const cy = wall.y + wall.h * 0.5;
        if (Math.hypot(cx - origin.x, cy - origin.y) > 640) continue;

        const edges = [
          { ax: wall.x, ay: wall.y, bx: wall.x + wall.w, by: wall.y, nx: 0, ny: -1 },
          { ax: wall.x + wall.w, ay: wall.y, bx: wall.x + wall.w, by: wall.y + wall.h, nx: 1, ny: 0 },
          { ax: wall.x + wall.w, ay: wall.y + wall.h, bx: wall.x, by: wall.y + wall.h, nx: 0, ny: 1 },
          { ax: wall.x, ay: wall.y + wall.h, bx: wall.x, by: wall.y, nx: -1, ny: 0 },
        ];

        for (const e of edges) {
          const mx = (e.ax + e.bx) * 0.5;
          const my = (e.ay + e.by) * 0.5;
          const dot = (mx - origin.x) * e.nx + (my - origin.y) * e.ny;
          if (dot <= 0) continue;

          const daLen = Math.hypot(e.ax - origin.x, e.ay - origin.y) || 1;
          const dbLen = Math.hypot(e.bx - origin.x, e.by - origin.y) || 1;
          const extAx = e.ax + ((e.ax - origin.x) / daLen) * shadowDist;
          const extAy = e.ay + ((e.ay - origin.y) / daLen) * shadowDist;
          const extBx = e.bx + ((e.bx - origin.x) / dbLen) * shadowDist;
          const extBy = e.by + ((e.by - origin.y) / dbLen) * shadowDist;

          lctx.beginPath();
          lctx.moveTo(e.ax, e.ay);
          lctx.lineTo(e.bx, e.by);
          lctx.lineTo(extBx, extBy);
          lctx.lineTo(extAx, extAy);
          lctx.closePath();
          lctx.fill();
        }
      }
    }

    _drawWalls(walls) {
      const { ctx } = this;

      for (const wall of walls) {
        // Wall drop shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(wall.x + 3, wall.y + 4, wall.w, wall.h);

        // Main concrete wall fill
        ctx.fillStyle = '#182423';
        ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

        // Crisp clinical top trim
        ctx.strokeStyle = '#385450';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
      }
    }

    _drawDoors(doors, elapsedTime) {
      const { ctx } = this;

      for (const door of doors) {
        ctx.save();
        ctx.translate(door.x, door.y);

        const isHorizontal = door.orientation === 'h';
        const baseAngle = isHorizontal ? 0 : Math.PI * 0.5;
        const leafAngle = baseAngle + door.angle;

        // Door frame hinge markers
        ctx.fillStyle = door.frameColor;
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        const endX = Math.cos(baseAngle) * door.length;
        const endY = Math.sin(baseAngle) * door.length;
        ctx.beginPath();
        ctx.arc(endX, endY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Door leaf shadow + panel
        ctx.rotate(leafAngle);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.fillRect(2, -1, door.length, 8);

        ctx.fillStyle = door.color;
        ctx.strokeStyle = door.frameColor;
        ctx.lineWidth = 1.5;
        ctx.fillRect(0, -4, door.length, 8);
        ctx.strokeRect(0, -4, door.length, 8);

        // Pulsing lock LED for sealed doors
        if (door.state === 'locked') {
          const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 4);
          ctx.fillStyle = door.lockColor || '#ff2a55';
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(door.length * 0.5, 0, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.restore();
      }
    }

    _drawConduits(conduits, switches, powerRestored, elapsedTime) {
      if (!conduits || conduits.length === 0) return;
      const { ctx } = this;

      for (const conduit of conduits) {
        let powered = Boolean(powerRestored);
        if (conduit.switchId && switches) {
          const sw = switches.find((s) => s.id === conduit.switchId);
          powered = Boolean(sw && sw.active);
        } else if (conduit.requiresPower) {
          powered = Boolean(powerRestored);
        }

        ctx.save();
        ctx.beginPath();
        conduit.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });

        ctx.lineWidth = powered ? 4 : 3;
        ctx.strokeStyle = powered ? conduit.color : 'rgba(100, 116, 139, 0.25)';
        ctx.globalAlpha = powered ? 0.65 : 1;
        ctx.stroke();

        if (powered) {
          ctx.setLineDash([10, 12]);
          ctx.lineDashOffset = -elapsedTime * 68;
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.85;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawShockZones(shockZones, elapsedTime) {
      if (!shockZones || shockZones.length === 0) return;
      const { ctx } = this;

      for (const zone of shockZones) {
        const cycle = ((elapsedTime + zone.phase) % zone.period) / zone.period;
        const isCharging = cycle >= 0.45 && cycle < 0.68;
        const isLive = cycle >= 0.68;

        ctx.save();
        ctx.fillStyle = isLive
          ? 'rgba(56, 189, 248, 0.26)'
          : isCharging
            ? 'rgba(251, 191, 36, 0.18)'
            : 'rgba(15, 23, 30, 0.65)';
        ctx.strokeStyle = isLive ? '#38bdf8' : isCharging ? '#fbbf24' : 'rgba(100, 116, 139, 0.4)';
        ctx.lineWidth = isLive ? 2 : 1.5;
        ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
        ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);

        // Metal floor grate bars
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        for (let gx = zone.x + 10; gx < zone.x + zone.w; gx += 12) {
          ctx.beginPath();
          ctx.moveTo(gx, zone.y + 4);
          ctx.lineTo(gx, zone.y + zone.h - 4);
          ctx.stroke();
        }

        if (isLive) {
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2;
          ctx.beginPath();
          const midY = zone.y + zone.h * 0.5;
          ctx.moveTo(zone.x + 4, midY);
          for (let sx = zone.x + 14; sx < zone.x + zone.w - 4; sx += 12) {
            const jitter = Math.sin(elapsedTime * 42 + sx) * 9;
            ctx.lineTo(sx, midY + jitter);
          }
          ctx.lineTo(zone.x + zone.w - 4, midY);
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    _drawBatteries(batteries, elapsedTime) {
      if (!batteries || batteries.length === 0) return;
      const { ctx } = this;

      for (const bat of batteries) {
        if (bat.collected) continue;
        const bob = Math.sin(elapsedTime * 3.8 + bat.x) * 2;
        const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 4.8 + bat.y);

        ctx.save();
        ctx.translate(bat.x, bat.y + bob);

        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        glow.addColorStop(0, '#84cc16');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = 0.34 * pulse;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        // Battery casing + cap
        ctx.fillStyle = '#182b14';
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-6, -8, 12, 16);
        ctx.strokeRect(-6, -8, 12, 16);
        ctx.fillStyle = '#bef264';
        ctx.fillRect(-3, -11, 6, 3);
        // Charge bars
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(-3.5, 2, 7, 3.5);
        ctx.fillRect(-3.5, -3.5, 7, 3.5);

        ctx.restore();
      }
    }

    _drawKeys(keys, elapsedTime) {
      const { ctx } = this;

      for (const key of keys) {
        if (key.collected) continue;
        const bob = Math.sin(elapsedTime * 3.4 + key.x) * 2.5;
        const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 4.5);

        ctx.save();
        ctx.translate(key.x, key.y + bob);

        // Ambient beacon ring
        const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
        glow.addColorStop(0, key.color);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = 0.32 * pulse;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = key.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 12 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();

        // Keycard / key emblem
        ctx.fillStyle = key.color;
        if (key.id === 'key-lab') {
          ctx.fillRect(-7, -5, 14, 10);
          ctx.fillStyle = '#071214';
          ctx.fillRect(-5, -2, 10, 2.5);
        } else {
          ctx.beginPath();
          ctx.arc(-4, 0, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(0, -1.6, 9, 3.2);
          ctx.fillRect(6, 1.5, 2.5, 3);
        }

        ctx.restore();
      }
    }

    _drawInteractables(interactables, elapsedTime) {
      const { ctx } = this;

      for (const item of interactables) {
        const pulse = item.inspected ? 0.35 : 0.7 + 0.3 * Math.sin(elapsedTime * 3.2 + item.x);
        ctx.save();
        ctx.translate(item.x, item.y);

        ctx.strokeStyle = item.color;
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (item.type === 'note') {
          ctx.fillStyle = '#d9e7e0';
          ctx.fillRect(-5, -6.5, 10, 13);
          ctx.fillStyle = item.color;
          ctx.fillRect(-3, -4, 6, 2);
          ctx.fillStyle = '#385252';
          ctx.fillRect(-3, 0, 6, 1.5);
          ctx.fillRect(-3, 3, 4, 1.5);
        } else if (item.type === 'terminal') {
          ctx.fillStyle = '#152026';
          ctx.strokeStyle = item.color;
          ctx.fillRect(-7, -6, 14, 12);
          ctx.strokeRect(-7, -6, 14, 12);
          ctx.fillStyle = item.color;
          ctx.fillRect(-4, -3, 8, 5);
        } else if (item.type === 'medkit') {
          ctx.fillStyle = item.inspected ? '#263822' : '#3b6626';
          ctx.strokeStyle = item.color;
          ctx.fillRect(-7, -6, 14, 12);
          ctx.strokeRect(-7, -6, 14, 12);
          ctx.fillStyle = '#ecfccb';
          ctx.fillRect(-1.5, -4, 3, 8);
          ctx.fillRect(-4, -1.5, 8, 3);
        } else if (item.type === 'puzzle-console' || item.type === 'generator-console' || item.type === 'aux-generator') {
          ctx.fillStyle = '#12262e';
          ctx.strokeStyle = item.color || '#22d3ee';
          ctx.lineWidth = 2;
          ctx.fillRect(-10, -8, 20, 16);
          ctx.strokeRect(-10, -8, 20, 16);
          ctx.fillStyle = item.inspected ? '#00f5b8' : '#fbbf24';
          ctx.fillRect(-6, -4, 12, 8);
        }

        ctx.restore();
      }
    }

    _drawSwitches(switches, elapsedTime) {
      if (!switches || switches.length === 0) return;
      const { ctx } = this;

      for (const sw of switches) {
        const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 4 + sw.order);
        const ledColor = sw.active ? '#00f5b8' : sw.color;

        ctx.save();
        ctx.translate(sw.x, sw.y);

        ctx.fillStyle = '#141e22';
        ctx.strokeStyle = ledColor;
        ctx.lineWidth = 2;
        ctx.fillRect(-10, -10, 20, 20);
        ctx.strokeRect(-10, -10, 20, 20);

        ctx.fillStyle = ledColor;
        ctx.globalAlpha = sw.active ? 1 : pulse;
        ctx.beginPath();
        ctx.arc(0, 0, sw.active ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#e6f4ee';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`S${sw.order}`, 0, -14);

        ctx.restore();
      }
    }

    _drawHiddenObjects(hiddenObjects, player, aimTarget, elapsedTime) {
      if (!hiddenObjects || hiddenObjects.length === 0) return;
      const { ctx } = this;
      const aimAngle = Math.atan2(aimTarget.y - player.y, aimTarget.x - player.x);

      for (const obj of hiddenObjects) {
        if (obj.collected) continue;

        const dx = obj.x - player.x;
        const dy = obj.y - player.y;
        const dist = Math.hypot(dx, dy);
        const objAngle = Math.atan2(dy, dx);
        let angleDiff = Math.abs(((objAngle - aimAngle + Math.PI) % (Math.PI * 2)) - Math.PI);
        if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

        const illuminated =
          dist < 115 || (player.flashlightOn !== false && dist < 380 && angleDiff < 0.36);
        const visibility = illuminated ? 1 : 0.24 + 0.1 * Math.sin(elapsedTime * 3 + obj.x);

        ctx.save();
        ctx.translate(obj.x, obj.y);
        ctx.globalAlpha = visibility;

        if (illuminated) {
          const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
          halo.addColorStop(0, obj.color);
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = obj.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = obj.color;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }

    _drawExitZone(exitZone, keysCollected, elapsedTime) {
      if (!exitZone) return;
      const { ctx } = this;
      const unlocked = keysCollected.has(exitZone.requiredKey || 'key-exit');
      const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 3.5);
      const color = unlocked ? '#00f5b8' : '#ef4444';

      ctx.save();
      ctx.translate(exitZone.x, exitZone.y);

      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45 + 0.35 * pulse;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, exitZone.radius - 4 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = unlocked ? 'rgba(0, 245, 184, 0.16)' : 'rgba(239, 68, 68, 0.12)';
      ctx.beginPath();
      ctx.arc(0, 0, exitZone.radius - 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = color;
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(unlocked ? 'EXIT OPEN' : 'LOCKED', 0, 0);

      ctx.restore();
    }

    /**
     * Renders an animated 1-point perspective abandoned hospital corridor for the homepage.
     * @param {object} state
     */
    _renderTitleCorridor(state) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const t = state.elapsedTime;

      const normX = (state.aimTarget.x / CANVAS_WIDTH - 0.5) * 2;
      const normY = (state.aimTarget.y / CANVAS_HEIGHT - 0.5) * 2;
      const vpX = CANVAS_WIDTH * 0.5 - normX * 26;
      const vpY = CANVAS_HEIGHT * 0.46 - normY * 14;

      const farW = 210;
      const farH = 135;
      const farLeft = vpX - farW * 0.5;
      const farRight = vpX + farW * 0.5;
      const farTop = vpY - farH * 0.5;
      const farBottom = vpY + farH * 0.5;

      ctx.fillStyle = '#040606';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const ceilingGrad = ctx.createLinearGradient(0, 0, 0, farTop);
      ceilingGrad.addColorStop(0, '#0a100e');
      ceilingGrad.addColorStop(1, '#040606');
      ctx.fillStyle = ceilingGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(CANVAS_WIDTH, 0);
      ctx.lineTo(farRight, farTop);
      ctx.lineTo(farLeft, farTop);
      ctx.closePath();
      ctx.fill();

      const floorGrad = ctx.createLinearGradient(0, farBottom, 0, CANVAS_HEIGHT);
      floorGrad.addColorStop(0, '#050807');
      floorGrad.addColorStop(0.45, '#0c1311');
      floorGrad.addColorStop(1, '#131d1a');
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.moveTo(farLeft, farBottom);
      ctx.lineTo(farRight, farBottom);
      ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.lineTo(0, CANVAS_HEIGHT);
      ctx.closePath();
      ctx.fill();

      const drawWall = (xOuterTop, xOuterBottom, xInner, isLeft) => {
        const wallGrad = ctx.createLinearGradient(isLeft ? 0 : CANVAS_WIDTH, 0, xInner, 0);
        wallGrad.addColorStop(0, '#141f1b');
        wallGrad.addColorStop(0.65, '#0b1210');
        wallGrad.addColorStop(1, '#040606');
        ctx.fillStyle = wallGrad;
        ctx.beginPath();
        ctx.moveTo(xOuterTop, 0);
        ctx.lineTo(xInner, farTop);
        ctx.lineTo(xInner, farBottom);
        ctx.lineTo(xOuterBottom, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();
      };

      drawWall(0, 0, farLeft, true);
      drawWall(CANVAS_WIDTH, CANVAS_WIDTH, farRight, false);

      this._drawCorridorGrid(vpX, vpY, farLeft, farRight, farTop, farBottom);
      this._drawCorridorDetails(vpX, vpY, farLeft, farRight, farTop, farBottom, t, state.lampIntensity);
      this._drawFarEndDoor(farLeft, farTop, farW, farH, t, state.lampIntensity);
      this._drawCorridorSilhouettes(farLeft, farRight, farBottom, t);
      this._drawCorridorLights(vpX, farTop, farBottom, t, state.lampIntensity, state.flickerEnabled);
      this._drawDustMotes(state.dustMotes);

      const beamScale = state.flashlightIntensity ?? 1;
      const beam = ctx.createRadialGradient(
        state.aimTarget.x,
        state.aimTarget.y,
        15,
        state.aimTarget.x,
        state.aimTarget.y,
        290
      );
      beam.addColorStop(0, `rgba(183, 235, 212, ${Math.min(0.26, 0.12 * beamScale)})`);
      beam.addColorStop(0.5, `rgba(120, 168, 148, ${Math.min(0.12, 0.045 * beamScale)})`);
      beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    _drawCorridorGrid(vpX, vpY, farLeft, farRight, farTop, farBottom) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;

      ctx.strokeStyle = 'rgba(143, 179, 162, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();

      const floorCols = 8;
      for (let i = 1; i < floorCols; i++) {
        const ratio = i / floorCols;
        const farX = farLeft + (farRight - farLeft) * ratio;
        const nearX = CANVAS_WIDTH * ratio;
        ctx.moveTo(farX, farBottom);
        ctx.lineTo(nearX, CANVAS_HEIGHT);
      }

      const depthSteps = [0.08, 0.18, 0.32, 0.5, 0.72, 0.92];
      for (const s of depthSteps) {
        const yFloor = farBottom + (CANVAS_HEIGHT - farBottom) * s;
        const leftFloor = farLeft * (1 - s);
        const rightFloor = farRight + (CANVAS_WIDTH - farRight) * s;
        ctx.moveTo(leftFloor, yFloor);
        ctx.lineTo(rightFloor, yFloor);

        const yCeil = farTop * (1 - s);
        ctx.moveTo(leftFloor, yCeil);
        ctx.lineTo(rightFloor, yCeil);
      }

      ctx.moveTo(0, CANVAS_HEIGHT * 0.56);
      ctx.lineTo(farLeft, vpY + 12);
      ctx.moveTo(CANVAS_WIDTH, CANVAS_HEIGHT * 0.56);
      ctx.lineTo(farRight, vpY + 12);

      ctx.stroke();
    }

    _drawCorridorDetails(vpX, vpY, farLeft, farRight, farTop, farBottom, t, lampIntensity) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const lerp = (a, b, p) => a + (b - a) * p;

      const drawWallDoor = (isLeft, nearP, farP, ajar = false) => {
        const xOuter = isLeft ? 0 : CANVAS_WIDTH;
        const xInner = isLeft ? farLeft : farRight;

        const x1 = lerp(xOuter, xInner, nearP);
        const x2 = lerp(xOuter, xInner, farP);
        const top1 = lerp(68, farTop + 14, nearP);
        const top2 = lerp(68, farTop + 14, farP);
        const bot1 = lerp(CANVAS_HEIGHT, farBottom, nearP);
        const bot2 = lerp(CANVAS_HEIGHT, farBottom, farP);

        ctx.fillStyle = ajar ? '#030404' : '#0b110f';
        ctx.strokeStyle = 'rgba(72, 98, 88, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, top1);
        ctx.lineTo(x2, top2);
        ctx.lineTo(x2, bot2);
        ctx.lineTo(x1, bot1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const paneTop1 = lerp(top1, bot1, 0.16);
        const paneTop2 = lerp(top2, bot2, 0.16);
        const paneBot1 = lerp(top1, bot1, 0.34);
        const paneBot2 = lerp(top2, bot2, 0.34);
        const px1 = lerp(x1, x2, 0.25);
        const px2 = lerp(x1, x2, 0.75);

        ctx.fillStyle = ajar ? 'rgba(130, 32, 32, 0.16)' : 'rgba(115, 165, 145, 0.08)';
        ctx.beginPath();
        ctx.moveTo(px1, lerp(paneTop1, paneTop2, 0.25));
        ctx.lineTo(px2, lerp(paneTop1, paneTop2, 0.75));
        ctx.lineTo(px2, lerp(paneBot1, paneBot2, 0.75));
        ctx.lineTo(px1, lerp(paneBot1, paneBot2, 0.25));
        ctx.closePath();
        ctx.fill();
      };

      drawWallDoor(true, 0.18, 0.38, false);
      drawWallDoor(true, 0.56, 0.72, true);
      drawWallDoor(false, 0.2, 0.4, true);
      drawWallDoor(false, 0.58, 0.74, false);

      const sway = Math.sin(t * 1.4) * 8;
      ctx.strokeStyle = 'rgba(42, 56, 51, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vpX - 95, 58);
      ctx.quadraticCurveTo(vpX - 90 + sway * 0.5, 125, vpX - 84 + sway, 178);
      ctx.moveTo(vpX + 135, 32);
      ctx.quadraticCurveTo(vpX + 132 - sway * 0.4, 85, vpX + 128 - sway * 0.7, 124);
      ctx.stroke();

      if (lampIntensity < 0.6) {
        ctx.fillStyle = 'rgba(210, 245, 232, 0.85)';
        ctx.beginPath();
        ctx.arc(vpX - 84 + sway, 178, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawFarEndDoor(farLeft, farTop, farW, farH, t, lampIntensity) {
      const { ctx } = this;

      ctx.fillStyle = '#050807';
      ctx.fillRect(farLeft, farTop, farW, farH);
      ctx.strokeStyle = 'rgba(65, 88, 79, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(farLeft, farTop, farW, farH);

      const doorW = 84;
      const doorH = 104;
      const doorX = farLeft + (farW - doorW) * 0.5;
      const doorY = farTop + (farH - doorH);

      ctx.fillStyle = '#0e1513';
      ctx.fillRect(doorX, doorY, doorW, doorH);
      ctx.strokeStyle = 'rgba(92, 122, 110, 0.38)';
      ctx.strokeRect(doorX, doorY, doorW, doorH);
      ctx.beginPath();
      ctx.moveTo(doorX + doorW * 0.5, doorY);
      ctx.lineTo(doorX + doorW * 0.5, doorY + doorH);
      ctx.stroke();

      const beaconPulse = 0.55 + 0.45 * Math.sin(t * 2.8);
      const beaconX = doorX + doorW * 0.5;
      const beaconY = doorY - 12;

      const redGlow = ctx.createRadialGradient(beaconX, beaconY, 2, beaconX, beaconY, 175);
      redGlow.addColorStop(0, `rgba(215, 42, 42, ${0.42 * beaconPulse})`);
      redGlow.addColorStop(0.45, `rgba(148, 22, 22, ${0.14 * beaconPulse})`);
      redGlow.addColorStop(1, 'rgba(148, 22, 22, 0)');
      ctx.fillStyle = redGlow;
      ctx.fillRect(farLeft - 140, farTop - 120, farW + 280, farH + 260);

      ctx.fillStyle = `rgba(235, 65, 65, ${0.7 + 0.3 * beaconPulse})`;
      ctx.fillRect(beaconX - 10, beaconY - 3, 20, 6);

      if (lampIntensity < 0.65) {
        ctx.fillStyle = 'rgba(2, 3, 3, 0.92)';
        ctx.beginPath();
        ctx.ellipse(beaconX, doorY + doorH - 42, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(beaconX - 14, doorY + doorH - 30, 28, 30);
      }
    }

    _drawCorridorSilhouettes(farLeft, farRight, farBottom, t) {
      const { ctx } = this;
      const bob = Math.sin(t * 0.8) * 1.2;

      const wx = farLeft - 95;
      const wy = farBottom + 95;
      ctx.save();
      ctx.strokeStyle = 'rgba(18, 28, 24, 0.95)';
      ctx.fillStyle = 'rgba(10, 16, 14, 0.95)';
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(wx - 18, wy - 68);
      ctx.lineTo(wx - 14, wy - 20);
      ctx.lineTo(wx + 24, wy - 20);
      ctx.lineTo(wx + 28, wy + 12);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(wx - 6, wy - 6, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(wx + 26, wy + 12, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const ix = farRight + 108;
      const iy = farBottom + 72 + bob;
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 30, 26, 0.92)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ix, iy - 95);
      ctx.lineTo(ix - 4, iy + 24);
      ctx.moveTo(ix - 18, iy + 28);
      ctx.lineTo(ix + 14, iy + 22);
      ctx.moveTo(ix - 14, iy - 94);
      ctx.lineTo(ix + 14, iy - 94);
      ctx.stroke();
      ctx.restore();
    }

    _drawCorridorLights(vpX, farTop, farBottom, t, lampIntensity, flickerEnabled = true) {
      const { ctx } = this;
      const fixtures = [
        { y: farTop - 22, w: 68, h: 7, floorY: farBottom + 28, radius: 130, phase: 1.2 },
        { y: farTop * 0.56, w: 128, h: 10, floorY: farBottom + 110, radius: 220, phase: 3.7 },
        { y: farTop * 0.2, w: 210, h: 13, floorY: farBottom + 235, radius: 320, phase: 0.4 },
      ];

      fixtures.forEach((f, idx) => {
        let flicker = 0.9;
        if (flickerEnabled) {
          const localWave = Math.sin(t * (7.5 + idx * 3.2) + f.phase) * Math.cos(t * 2.9 + f.phase);
          flicker = idx === 1 ? lampIntensity : localWave > 0.84 ? 0.28 : 0.88;
        }

        ctx.fillStyle = `rgba(190, 238, 218, ${0.72 * flicker})`;
        ctx.fillRect(vpX - f.w * 0.5, f.y, f.w, f.h);

        const cone = ctx.createRadialGradient(vpX, f.y + 10, 12, vpX, f.floorY, f.radius);
        cone.addColorStop(0, `rgba(165, 216, 194, ${0.2 * flicker})`);
        cone.addColorStop(0.55, `rgba(120, 170, 150, ${0.07 * flicker})`);
        cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cone;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      });
    }

    /**
     * Renders fading footstep dust puffs behind the walking player.
     * @param {Array<{ x: number, y: number, radius: number, alpha: number }>} footsteps
     */
    _drawPlayerFootsteps(footsteps) {
      if (!footsteps || footsteps.length === 0) return;
      const { ctx } = this;

      ctx.fillStyle = 'rgba(180, 224, 210, 0.45)';
      for (const puff of footsteps) {
        ctx.globalAlpha = Math.max(0, puff.alpha);
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /**
     * Renders the 2D top-down hospital survivor sprite with walking animation and flashlight.
     * @param {object} player
     * @param {number} elapsedTime
     */
    _drawPlayerSprite(player, elapsedTime) {
      const { ctx } = this;
      const angle = player.facingAngle ?? 0;
      const walk = player.walkCycle ?? 0;
      const moving = Boolean(player.isMoving);

      const stride = moving ? Math.sin(walk) * (player.isSprinting ? 9 : 7.5) : 0;
      const armSwing = moving ? -Math.sin(walk) * (player.isSprinting ? 6.4 : 5.2) : 0;
      const torsoSway = (moving ? Math.sin(walk) * 0.09 : 0) + (player.lateralLean ?? 0);
      const forwardLean = player.forwardLean ?? 0;
      const breathe = moving ? Math.abs(Math.sin(walk)) * 0.045 : Math.sin(elapsedTime * 2.4) * 0.025;

      ctx.save();
      ctx.translate(player.x, player.y);

      if (player.invulnTimer > 0 && Math.floor(elapsedTime * 14) % 2 === 0) {
        ctx.globalAlpha = 0.48;
      }

      // Ground contact shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(2, 4, 14, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(angle);
      ctx.translate(forwardLean, 0);
      ctx.scale(1 + breathe, 1 - breathe * 0.5);

      // Animated boots / feet
      const drawBoot = (xOffset, yOffset) => {
        ctx.fillStyle = '#11191c';
        ctx.strokeStyle = '#334a4d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(xOffset, yOffset, 5.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      drawBoot(stride, -5.8);
      drawBoot(-stride, 5.8);

      // Torso & arms group with subtle shoulder twist
      ctx.save();
      ctx.rotate(torsoSway);

      // Left arm (swings opposite to left foot)
      ctx.fillStyle = '#25615d';
      ctx.strokeStyle = '#47a69e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-2 + armSwing, -13, 10, 4.5, 2.2);
      ctx.fill();
      ctx.stroke();

      // Left hand
      ctx.fillStyle = '#d8c2b4';
      ctx.beginPath();
      ctx.arc(8 + armSwing, -10.8, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Right arm (extended forward holding tactical flashlight)
      ctx.fillStyle = '#25615d';
      ctx.strokeStyle = '#47a69e';
      ctx.beginPath();
      ctx.roundRect(1, 7.5, 12, 4.6, 2.2);
      ctx.fill();
      ctx.stroke();

      // Right hand
      ctx.fillStyle = '#d8c2b4';
      ctx.beginPath();
      ctx.arc(12.5, 9.8, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Tactical flashlight + glowing lens
      ctx.fillStyle = '#222b30';
      ctx.fillRect(11, 7.8, 8.5, 3.8);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(18.5, 8.1, 2, 3.2);

      // Survival backpack with small medic patch
      ctx.fillStyle = '#182428';
      ctx.strokeStyle = '#385258';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-12, -7.5, 7, 15, 2.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-10.5, -2, 2.5, 4);

      // Shoulders / clinical scrub coat
      ctx.fillStyle = '#2d756f';
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 7.8, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Collar / ID badge accent
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(2, -3.5, 3, 7);

      ctx.restore();

      // Head & directional face/hair silhouette
      ctx.fillStyle = '#d8c2b4';
      ctx.beginPath();
      ctx.arc(2.5, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();

      // Hair / hood covering back & crown of head for crisp top-down orientation
      ctx.fillStyle = '#171f24';
      ctx.strokeStyle = '#476369';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0.5, 0, 6.7, Math.PI * 0.42, Math.PI * 1.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle brow/rim highlight for clear silhouette in dark rooms
      ctx.strokeStyle = 'rgba(0, 245, 184, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(1.5, 0, 7.2, -0.75, 0.75);
      ctx.stroke();

      ctx.restore();
    }

    /**
     * @param {Array<{ x: number, y: number, radius: number, alpha: number }>} motes
     */
    _drawParticles(particles) {
      if (!particles || particles.length === 0) return;
      const { ctx } = this;

      ctx.save();
      for (const p of particles) {
        const ratio = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;

        if (p.type === 'spark') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * (0.6 + 0.4 * ratio), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawAtmosphericFog(fogWisps, elapsedTime) {
      if (!fogWisps || fogWisps.length === 0) return;
      const { ctx } = this;

      ctx.save();
      for (const wisp of fogWisps) {
        const wave = 0.7 + 0.3 * Math.sin(elapsedTime * 0.8 + wisp.phase);
        const grad = ctx.createRadialGradient(wisp.x, wisp.y, 4, wisp.x, wisp.y, wisp.radius);
        grad.addColorStop(0, `rgba(148, 196, 186, ${wisp.alpha * wave})`);
        grad.addColorStop(1, 'rgba(148, 196, 186, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wisp.x, wisp.y, wisp.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawDustMotes(motes) {
      const { ctx } = this;
      ctx.fillStyle = CONFIG.PALETTE.DUST;

      for (const mote of motes) {
        ctx.globalAlpha = mote.alpha;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }

    _drawVignette() {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const cx = CANVAS_WIDTH * 0.5;
      const cy = CANVAS_HEIGHT * 0.5;

      const vignette = ctx.createRadialGradient(cx, cy, CANVAS_HEIGHT * 0.28, cx, cy, CANVAS_WIDTH * 0.68);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(2, 4, 6, 0.82)');

      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    _drawDamageFlash(damageFlashTimer) {
      if (!damageFlashTimer || damageFlashTimer <= 0) return;
      const { ctx } = this;
      const alpha = Math.min(0.45, damageFlashTimer * 0.9);
      ctx.fillStyle = `rgba(220, 38, 38, ${alpha})`;
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }

    _drawRipples(ripples) {
      if (!ripples || ripples.length === 0) return;
      const { ctx } = this;

      for (const r of ripples) {
        ctx.save();
        ctx.globalAlpha = r.alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawProximityFeedback(target, elapsedTime) {
      if (!target) return;
      const { ctx } = this;
      const pulse = 1 + Math.sin(elapsedTime * 7) * 0.12;
      const r = target.radius * pulse;
      const bracket = 6;

      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.strokeStyle = target.color;
      ctx.lineWidth = 2;

      // Animated corner targeting brackets around the approached object
      const corners = [
        [-r, -r, 1, 1],
        [r, -r, -1, 1],
        [r, r, -1, -1],
        [-r, r, 1, -1],
      ];
      ctx.beginPath();
      for (const [cx, cy, sx, sy] of corners) {
        ctx.moveTo(cx, cy + sy * bracket);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * bracket, cy);
      }
      ctx.stroke();

      // Floating action tag directly above target
      if (target.tag) {
        ctx.font = 'bold 10px "Courier New", monospace';
        const w = ctx.measureText(target.tag).width + 12;
        const y = -r - 14;
        ctx.fillStyle = 'rgba(4, 9, 11, 0.88)';
        ctx.fillRect(-w * 0.5, y - 8, w, 16);
        ctx.strokeStyle = target.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(-w * 0.5, y - 8, w, 16);
        ctx.fillStyle = '#f1f5f9';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(target.tag, 0, y);
      }

      ctx.restore();
    }

    /**
     * Renders nearby door prompts and boundary alerts cleanly on the bottom HUD strip.
     * @param {object} player
     */
    _drawInteractionPrompt(player) {
      const text = player.alertTimer > 0 ? player.alertText : player.interactionPrompt;
      if (!text) return;

      const { ctx } = this;
      const isAlert = player.alertTimer > 0 || text.startsWith('LOCKED');
      const cx = CONFIG.CANVAS_WIDTH * 0.5;
      const y = CONFIG.CANVAS_HEIGHT - 28;

      ctx.save();
      ctx.font = 'bold 12px "Courier New", monospace';
      const textWidth = ctx.measureText(text).width;
      const boxW = textWidth + 28;
      const boxH = 26;

      ctx.fillStyle = 'rgba(5, 10, 12, 0.86)';
      ctx.strokeStyle = isAlert ? 'rgba(255, 42, 85, 0.78)' : 'rgba(0, 245, 184, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - boxW * 0.5, y - boxH * 0.5, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isAlert ? '#ff8aa1' : '#b7ebd4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, y);
      ctx.restore();
    }
  }

  LockedWard.Renderer = Renderer;
})();
