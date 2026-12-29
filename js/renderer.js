(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES } = LockedWard;

  /**
   * Handles HiDPI Canvas 2D setup and renders both the homepage hospital scene and ward gameplay.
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

      this._drawFloor(state.wardBounds);
      this._drawWardStructure(state.wardBounds, state.elapsedTime);
      this._drawProps(state.wardBounds);
      this._drawPlayerAnchor(state.player, state.aimTarget, state.elapsedTime);
      this._drawDustMotes(state.dustMotes);
      this._drawLighting(state);
      this._drawVignette();
    }

    /**
     * Renders an animated 1-point perspective abandoned hospital corridor for the homepage.
     * @param {object} state
     */
    _renderTitleCorridor(state) {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const t = state.elapsedTime;

      // Subtle camera parallax driven by pointer position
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

      // Base darkness
      ctx.fillStyle = '#040606';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Ceiling plane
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

      // Floor plane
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

      // Left & right hospital walls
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

      // Perspective floor grid & tile seams
      this._drawCorridorGrid(vpX, vpY, farLeft, farRight, farTop, farBottom);

      // Receding corridor doors & wall wainscoting
      this._drawCorridorDetails(vpX, vpY, farLeft, farRight, farTop, farBottom, t, state.lampIntensity);

      // Far end lockdown door & eerie red emergency light
      this._drawFarEndDoor(farLeft, farTop, farW, farH, t, state.lampIntensity);

      // Abandoned hospital props (wheelchair & overturned gurney silhouettes)
      this._drawCorridorSilhouettes(farLeft, farRight, farBottom, t);

      // Flickering ceiling fluorescent fixtures & floor reflections
      this._drawCorridorLights(vpX, farTop, farBottom, t, state.lampIntensity, state.flickerEnabled);

      // Drifting ash/dust motes across the hallway
      this._drawDustMotes(state.dustMotes);

      // Subtle flashlight inspection beam following pointer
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

      // Perspective longitudinal tile lines on floor
      const floorCols = 8;
      for (let i = 1; i < floorCols; i++) {
        const ratio = i / floorCols;
        const farX = farLeft + (farRight - farLeft) * ratio;
        const nearX = CANVAS_WIDTH * ratio;
        ctx.moveTo(farX, farBottom);
        ctx.lineTo(nearX, CANVAS_HEIGHT);
      }

      // Horizontal floor & ceiling depth ribs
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

      // Wall wainscot chair-rail lines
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

      // Helper to draw a perspective doorway on either wall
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

        // Small barred transom/observation pane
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

      // Dangling broken ceiling wires swaying gently
      const sway = Math.sin(t * 1.4) * 8;
      ctx.strokeStyle = 'rgba(42, 56, 51, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vpX - 95, 58);
      ctx.quadraticCurveTo(vpX - 90 + sway * 0.5, 125, vpX - 84 + sway, 178);
      ctx.moveTo(vpX + 135, 32);
      ctx.quadraticCurveTo(vpX + 132 - sway * 0.4, 85, vpX + 128 - sway * 0.7, 124);
      ctx.stroke();

      // Rare spark flash on dangling wire during power dip
      if (lampIntensity < 0.6) {
        ctx.fillStyle = 'rgba(210, 245, 232, 0.85)';
        ctx.beginPath();
        ctx.arc(vpX - 84 + sway, 178, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawFarEndDoor(farLeft, farTop, farW, farH, t, lampIntensity) {
      const { ctx } = this;

      // Dark bulkhead wall at end of corridor
      ctx.fillStyle = '#050807';
      ctx.fillRect(farLeft, farTop, farW, farH);
      ctx.strokeStyle = 'rgba(65, 88, 79, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(farLeft, farTop, farW, farH);

      // Double steel ward doors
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

      // Pulsing crimson lockdown beacon above the double doors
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

      // Faint ominous shadow silhouette that briefly appears during low-power flicker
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

      // Abandoned wheelchair silhouette on the left mid-ground
      const wx = farLeft - 95;
      const wy = farBottom + 95;
      ctx.save();
      ctx.strokeStyle = 'rgba(18, 28, 24, 0.95)';
      ctx.fillStyle = 'rgba(10, 16, 14, 0.95)';
      ctx.lineWidth = 4;

      // Backrest & seat
      ctx.beginPath();
      ctx.moveTo(wx - 18, wy - 68);
      ctx.lineTo(wx - 14, wy - 20);
      ctx.lineTo(wx + 24, wy - 20);
      ctx.lineTo(wx + 28, wy + 12);
      ctx.stroke();

      // Wheelchair wheel
      ctx.beginPath();
      ctx.arc(wx - 6, wy - 6, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(wx + 26, wy + 12, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Abandoned IV stand / gurney frame silhouette on right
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

        // Tube fixture glow
        ctx.fillStyle = `rgba(190, 238, 218, ${0.72 * flicker})`;
        ctx.fillRect(vpX - f.w * 0.5, f.y, f.w, f.h);

        // Downward volumetric light cone
        const cone = ctx.createRadialGradient(vpX, f.y + 10, 12, vpX, f.floorY, f.radius);
        cone.addColorStop(0, `rgba(165, 216, 194, ${0.2 * flicker})`);
        cone.addColorStop(0.55, `rgba(120, 170, 150, ${0.07 * flicker})`);
        cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cone;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      });
    }

    /**
     * @param {{ x: number, y: number, width: number, height: number }} bounds
     */
    _drawFloor(bounds) {
      const { ctx } = this;
      const { PALETTE, CANVAS_WIDTH, CANVAS_HEIGHT, TILE_SIZE } = CONFIG;

      ctx.fillStyle = PALETTE.VOID;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.fillStyle = PALETTE.FLOOR_BASE;
      ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

      // Subtle checkerboard clinical tiles
      const cols = Math.floor(bounds.width / TILE_SIZE);
      const rows = Math.floor(bounds.height / TILE_SIZE);
      ctx.fillStyle = PALETTE.FLOOR_ALT;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if ((row + col) % 2 === 0) {
            ctx.fillRect(
              bounds.x + col * TILE_SIZE,
              bounds.y + row * TILE_SIZE,
              TILE_SIZE,
              TILE_SIZE
            );
          }
        }
      }

      // Tile grout lines
      ctx.strokeStyle = PALETTE.FLOOR_GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = bounds.x; x <= bounds.x + bounds.width; x += TILE_SIZE) {
        ctx.moveTo(x, bounds.y);
        ctx.lineTo(x, bounds.y + bounds.height);
      }
      for (let y = bounds.y; y <= bounds.y + bounds.height; y += TILE_SIZE) {
        ctx.moveTo(bounds.x, y);
        ctx.lineTo(bounds.x + bounds.width, y);
      }
      ctx.stroke();
    }

    /**
     * @param {{ x: number, y: number, width: number, height: number }} bounds
     * @param {number} elapsedTime
     */
    _drawWardStructure(bounds, elapsedTime) {
      const { ctx } = this;
      const { PALETTE } = CONFIG;
      const wallThickness = 22;

      // Outer containment walls
      ctx.fillStyle = PALETTE.WALL_FILL;
      ctx.strokeStyle = PALETTE.WALL_STROKE;
      ctx.lineWidth = 2;

      const walls = [
        { x: bounds.x - wallThickness, y: bounds.y - wallThickness, w: bounds.width + wallThickness * 2, h: wallThickness },
        { x: bounds.x - wallThickness, y: bounds.y + bounds.height, w: bounds.width + wallThickness * 2, h: wallThickness },
        { x: bounds.x - wallThickness, y: bounds.y, w: wallThickness, h: bounds.height },
        { x: bounds.x + bounds.width, y: bounds.y, w: wallThickness, h: bounds.height },
      ];

      for (const wall of walls) {
        ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
        ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
      }

      // Locked steel door on the east wall
      const doorWidth = 24;
      const doorHeight = 112;
      const doorX = bounds.x + bounds.width - 1;
      const doorY = bounds.y + bounds.height * 0.5 - doorHeight * 0.5;

      ctx.fillStyle = PALETTE.DOOR_METAL;
      ctx.fillRect(doorX, doorY, doorWidth, doorHeight);
      ctx.strokeStyle = '#3b4b45';
      ctx.strokeRect(doorX, doorY, doorWidth, doorHeight);

      // Pulsing lock indicator LED
      const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 3.5);
      ctx.fillStyle = PALETTE.DOOR_LOCKED;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(doorX + 12, doorY + 18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Barred observation window along the top wall casting faint light shafts
      const windowX = bounds.x + 180;
      const windowW = 190;
      ctx.fillStyle = '#253932';
      ctx.fillRect(windowX, bounds.y - 16, windowW, 12);

      const shaftGradient = ctx.createLinearGradient(0, bounds.y, 0, bounds.y + 240);
      shaftGradient.addColorStop(0, PALETTE.WINDOW_LIGHT);
      shaftGradient.addColorStop(1, 'rgba(155, 196, 178, 0)');
      ctx.fillStyle = shaftGradient;
      ctx.beginPath();
      ctx.moveTo(windowX, bounds.y);
      ctx.lineTo(windowX + windowW, bounds.y);
      ctx.lineTo(windowX + windowW + 48, bounds.y + 240);
      ctx.lineTo(windowX - 24, bounds.y + 240);
      ctx.closePath();
      ctx.fill();
    }

    /**
     * Draws static placeholder ward furniture to establish scale and mood.
     * @param {{ x: number, y: number, width: number, height: number }} bounds
     */
    _drawProps(bounds) {
      const { ctx } = this;
      const gurneyX = bounds.x + 96;
      const gurneyY = bounds.y + 92;

      // Clinical bed / gurney silhouette
      ctx.fillStyle = '#18221e';
      ctx.strokeStyle = '#2c3d37';
      ctx.lineWidth = 2;
      ctx.fillRect(gurneyX, gurneyY, 132, 62);
      ctx.strokeRect(gurneyX, gurneyY, 132, 62);

      // Pillow
      ctx.fillStyle = '#25332e';
      ctx.fillRect(gurneyX + 10, gurneyY + 11, 28, 40);

      // Supply cabinet in bottom-left corner
      const cabX = bounds.x + 42;
      const cabY = bounds.y + bounds.height - 96;
      ctx.fillStyle = '#192420';
      ctx.fillRect(cabX, cabY, 78, 54);
      ctx.strokeRect(cabX, cabY, 78, 54);
    }

    /**
     * Renders the initialized subject anchor and orientation reticle.
     * @param {{ x: number, y: number, radius: number }} player
     * @param {{ x: number, y: number }} aimTarget
     * @param {number} elapsedTime
     */
    _drawPlayerAnchor(player, aimTarget, elapsedTime) {
      const { ctx } = this;
      const angle = Math.atan2(aimTarget.y - player.y, aimTarget.x - player.x);
      const ringRadius = player.radius + 7 + Math.sin(elapsedTime * 2.4) * 1.5;

      ctx.save();
      ctx.translate(player.x, player.y);

      // Subtle spawn ring
      ctx.strokeStyle = 'rgba(143, 179, 162, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Subject marker body
      ctx.rotate(angle);
      ctx.fillStyle = CONFIG.PALETTE.PLAYER_MARKER;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
      ctx.fill();

      // Facing indicator
      ctx.fillStyle = CONFIG.PALETTE.CLINICAL_GLOW;
      ctx.beginPath();
      ctx.moveTo(player.radius + 8, 0);
      ctx.lineTo(player.radius - 2, -5);
      ctx.lineTo(player.radius - 2, 5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    /**
     * @param {Array<{ x: number, y: number, radius: number, alpha: number }>} motes
     */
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

    /**
     * Renders flickering overhead ward lamp and directional flashlight cone.
     * @param {object} state
     */
    _drawLighting(state) {
      const { ctx } = this;
      const { player, aimTarget, lampIntensity, mode } = state;

      // Overhead fluorescent pool near center
      const centerX = CONFIG.CANVAS_WIDTH * 0.5;
      const centerY = CONFIG.CANVAS_HEIGHT * 0.5;
      const overhead = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, 340);
      overhead.addColorStop(0, `rgba(170, 212, 194, ${0.14 * lampIntensity})`);
      overhead.addColorStop(1, 'rgba(170, 212, 194, 0)');
      ctx.fillStyle = overhead;
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

      // Directional flashlight cone from player anchor toward aim target
      const angle = Math.atan2(aimTarget.y - player.y, aimTarget.x - player.x);
      const beamLength = mode === GAME_STATES.PLAYING ? 440 : 320;
      const beamScale = state.flashlightIntensity ?? 1;
      const spread = 0.34;

      const beamGrad = ctx.createRadialGradient(player.x, player.y, 12, player.x, player.y, beamLength);
      beamGrad.addColorStop(0, `rgba(220, 240, 228, ${Math.min(0.4, 0.22 * beamScale)})`);
      beamGrad.addColorStop(0.55, `rgba(143, 179, 162, ${Math.min(0.2, 0.09 * beamScale)})`);
      beamGrad.addColorStop(1, 'rgba(143, 179, 162, 0)');

      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.arc(player.x, player.y, beamLength, angle - spread, angle + spread);
      ctx.closePath();
      ctx.fill();
    }

    _drawVignette() {
      const { ctx } = this;
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = CONFIG;
      const cx = CANVAS_WIDTH * 0.5;
      const cy = CANVAS_HEIGHT * 0.5;

      const vignette = ctx.createRadialGradient(cx, cy, CANVAS_HEIGHT * 0.28, cx, cy, CANVAS_WIDTH * 0.68);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(3, 5, 5, 0.84)');

      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }

  LockedWard.Renderer = Renderer;
})();
