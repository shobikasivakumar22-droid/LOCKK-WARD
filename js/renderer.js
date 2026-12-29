(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES } = LockedWard;

  /**
   * Handles HiDPI Canvas 2D setup and renders the Locked Ward scene.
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

      this._drawFloor(state.wardBounds);
      this._drawWardStructure(state.wardBounds, state.elapsedTime);
      this._drawProps(state.wardBounds);
      this._drawPlayerAnchor(state.player, state.aimTarget, state.elapsedTime);
      this._drawDustMotes(state.dustMotes);
      this._drawLighting(state);
      this._drawVignette();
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
      const spread = 0.34;

      const beamGrad = ctx.createRadialGradient(player.x, player.y, 12, player.x, player.y, beamLength);
      beamGrad.addColorStop(0, 'rgba(220, 240, 228, 0.22)');
      beamGrad.addColorStop(0.55, 'rgba(143, 179, 162, 0.09)');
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
