(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES, CollisionSystem, InputHandler, Renderer, Player, createHospitalEnvironment } = LockedWard;

  /**
   * Core game controller managing initialization, state, loop timing, and rendering.
   */
  class Game {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{
     *   onStateChange?: (mode: string) => void,
     *   onFpsUpdate?: (fps: number) => void,
     * }} [hooks]
     */
    constructor(canvas, hooks = {}) {
      this.canvas = canvas;
      this.hooks = hooks;
      this.renderer = new Renderer(canvas);
      this.collision = new CollisionSystem();
      this.input = new InputHandler(canvas, {
        onPauseToggle: () => this.togglePause(),
        shouldCaptureKeys: () => this.state.mode === GAME_STATES.PLAYING,
      });

      this.rafId = null;
      this.lastTimestamp = 0;
      this.fpsAccumulator = 0;
      this.frameCount = 0;
      this.currentRoomName = 'ABANDONED ENTRANCE';
      this.settings = { ...CONFIG.DEFAULT_SETTINGS };

      this.state = this._createInitialState();
      this._onResize = () => this.renderer.resize();
      this._loop = this._tick.bind(this);
    }

    /**
     * Creates the initial Locked Ward world state.
     * @returns {object}
     */
    _createInitialState() {
      const environment = createHospitalEnvironment();
      const wardBounds = environment.outerBounds;

      return {
        mode: GAME_STATES.TITLE,
        elapsedTime: 0,
        playTime: 0,
        lampIntensity: 1,
        flickerEnabled: this.settings.flicker,
        flashlightIntensity: this.settings.flashlightIntensity,
        environment,
        wardBounds,
        player: new Player({
          x: environment.spawn.x,
          y: environment.spawn.y,
          radius: 13,
        }),
        aimTarget: {
          x: 340,
          y: 362,
        },
        dustMotes: this._createDustMotes(wardBounds),
      };
    }

    /**
     * @param {{ x: number, y: number, width: number, height: number }} bounds
     * @returns {Array<object>}
     */
    _createDustMotes(bounds) {
      const motes = [];
      for (let i = 0; i < CONFIG.DUST_PARTICLE_COUNT; i++) {
        motes.push({
          x: bounds.x + Math.random() * bounds.width,
          y: bounds.y + Math.random() * bounds.height,
          vx: (Math.random() - 0.5) * 14,
          vy: -4 - Math.random() * 10,
          radius: 0.9 + Math.random() * 1.4,
          alpha: 0.15 + Math.random() * 0.45,
        });
      }
      return motes;
    }

    /**
     * Initializes listeners, performs the initial render, and starts the loop.
     */
    init() {
      window.addEventListener('resize', this._onResize);
      this.hooks.onStateChange?.(this.state.mode);
      this.renderer.render(this.state);

      if (this.rafId === null) {
        this.lastTimestamp = performance.now();
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    /**
     * Transitions from the title screen into active gameplay.
     */
    start() {
      this.state.mode = GAME_STATES.PLAYING;
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
      this._syncCurrentRoom(true);
      this._emitProgress();
    }

    /**
     * Restarts Level 1 directly into active play.
     */
    replayLevel() {
      this.input.reset();
      this.currentRoomName = 'ABANDONED ENTRANCE';
      this.state = this._createInitialState();
      this.start();
    }

    /**
     * Toggles between PLAYING and PAUSED states.
     */
    togglePause() {
      if (this.state.mode === GAME_STATES.PLAYING) {
        this.state.mode = GAME_STATES.PAUSED;
        this.input.reset();
        this.hooks.onStateChange?.(this.state.mode);
      } else if (this.state.mode === GAME_STATES.PAUSED) {
        this.state.mode = GAME_STATES.PLAYING;
        this.lastTimestamp = performance.now();
        this.hooks.onStateChange?.(this.state.mode);
      }
    }

    /**
     * Applies updated user settings to active state.
     * @param {{ scanlines: boolean, flicker: boolean, flashlightIntensity: number, masterVolume: number }} nextSettings
     */
    updateSettings(nextSettings) {
      this.settings = { ...this.settings, ...nextSettings };
      this.state.flickerEnabled = this.settings.flicker;
      this.state.flashlightIntensity = this.settings.flashlightIntensity;
    }

    /**
     * Resets world state and returns to the title screen.
     */
    reset() {
      this.input.reset();
      this.currentRoomName = 'ABANDONED ENTRANCE';
      this.state = this._createInitialState();
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onRoomChange?.(this.currentRoomName);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, false);
    }

    /**
     * @param {number} timestamp
     */
    _tick(timestamp) {
      const rawDelta = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDelta, 0), CONFIG.MAX_DELTA_TIME);

      this._updateFps(dt);

      if (this.state.mode !== GAME_STATES.PAUSED) {
        this._update(dt);
      }

      this.renderer.render(this.state);
      this.rafId = requestAnimationFrame(this._loop);
    }

    /**
     * @param {number} dt
     */
    _updateFps(dt) {
      this.fpsAccumulator += dt;
      this.frameCount += 1;

      if (this.fpsAccumulator >= 0.5) {
        const fps = Math.round(this.frameCount / this.fpsAccumulator);
        this.hooks.onFpsUpdate?.(fps);
        this.fpsAccumulator = 0;
        this.frameCount = 0;
      }
    }

    /**
     * Advances ambient ward simulation and pointer tracking.
     * @param {number} dt
     */
    _update(dt) {
      this.state.elapsedTime += dt;

      // Subtle fluorescent flicker (respects reduced-flicker setting)
      if (this.state.flickerEnabled) {
        const flickerWave = Math.sin(this.state.elapsedTime * 11) * Math.sin(this.state.elapsedTime * 3.7);
        this.state.lampIntensity = flickerWave > 0.88 ? 0.45 : 0.92 + Math.sin(this.state.elapsedTime * 2) * 0.08;
      } else {
        this.state.lampIntensity = 0.94;
      }

      if (this.state.mode === GAME_STATES.PLAYING) {
        this.state.playTime += dt;
        this.state.player.update(
          dt,
          this.input,
          this.state.aimTarget,
          this.state.environment,
          this.collision
        );
        this._syncCurrentRoom(false);
        this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
        this._emitProgress();
        this.input.endFrame();

        if (this.state.player.levelCompleted) {
          this.state.mode = GAME_STATES.LEVEL_COMPLETE;
          this.input.reset();
          this.hooks.onLevelComplete?.({
            playTime: this.state.playTime,
            keysFound: this.state.player.keysCollected.size,
            totalKeys: this.state.environment.keys.length,
            doorsUnlocked: this.state.player.doorsUnlocked,
            cluesInspected: this.state.player.inspectedIds.size,
            totalClues: this.state.environment.interactables.length,
          });
          this.hooks.onStateChange?.(this.state.mode);
        }
      }

      // Aim flashlight/parallax toward pointer, or follow player facing / title sweep when pointer is inactive
      if (this.input.pointer.active) {
        this.state.aimTarget.x = this.input.pointer.x;
        this.state.aimTarget.y = this.input.pointer.y;
      } else if (this.state.mode === GAME_STATES.PLAYING) {
        const angle = this.state.player.facingAngle;
        this.state.aimTarget.x = this.state.player.x + Math.cos(angle) * 220;
        this.state.aimTarget.y = this.state.player.y + Math.sin(angle) * 220;
      } else if (this.state.mode === GAME_STATES.TITLE) {
        const sweepAngle = Math.sin(this.state.elapsedTime * 0.6) * 0.7;
        this.state.aimTarget.x = this.state.player.x + Math.cos(sweepAngle) * 220;
        this.state.aimTarget.y = this.state.player.y + Math.sin(sweepAngle) * 220;
      }

      this._updateDustMotes(dt);
    }

    /**
     * Detects which hospital room contains the player and notifies the HUD when it changes.
     * @param {boolean} force
     */
    _syncCurrentRoom(force) {
      const { player, environment } = this.state;
      let detected = this.currentRoomName;

      for (const room of environment.rooms) {
        if (
          player.x >= room.x &&
          player.x <= room.x + room.w &&
          player.y >= room.y &&
          player.y <= room.y + room.h
        ) {
          detected = room.name;
          break;
        }
      }

      if (force || detected !== this.currentRoomName) {
        this.currentRoomName = detected;
        this.hooks.onRoomChange?.(detected);
      }
    }

    _emitProgress() {
      const { player, environment } = this.state;
      const hasLabKey = player.keysCollected.has('key-lab');
      const hasExitKey = player.keysCollected.has('key-exit');
      const exitDoor = environment.doors.find((d) => d.id === 'door-exit-entry');
      const exitUnlocked = exitDoor && exitDoor.state !== 'locked';

      let objective = 'Search the Nurse Station (North) for the Lab Keycard.';
      if (hasLabKey && !hasExitKey) {
        objective = 'Unlock Med Lab (North-East) and retrieve the Exit Override Key.';
      } else if (hasExitKey && !exitUnlocked) {
        objective = 'Unlock the Exit Airlock (South-East) using the Exit Override Key.';
      } else if (exitUnlocked) {
        objective = 'Step onto the Extraction Lift inside the Exit Airlock to escape.';
      }

      let tutorial = 'Use WASD or Arrow Keys to move · Hold Shift to sprint.';
      if (player.hasMoved && !player.hasAimed) {
        tutorial = 'Move your Mouse to aim the flashlight beam around dark corners.';
      } else if (player.hasMoved && player.inspectedIds.size === 0 && !hasLabKey) {
        tutorial = 'Press E or Space near glowing notices, terminals, and doors to interact.';
      } else if (hasLabKey || hasExitKey) {
        tutorial = 'Approach matching locked doors and press E or Space to unlock them.';
      }

      this.hooks.onProgressUpdate?.({
        objective,
        tutorial,
        hasLabKey,
        hasExitKey,
        toast: player.toastTimer > 0 ? player.toastMessage : '',
      });
    }

    /**
     * @param {number} dt
     */
    _updateDustMotes(dt) {
      const { wardBounds, dustMotes } = this.state;

      for (const mote of dustMotes) {
        mote.x += mote.vx * dt;
        mote.y += mote.vy * dt;

        if (mote.y < wardBounds.y) {
          mote.y = wardBounds.y + wardBounds.height;
          mote.x = wardBounds.x + Math.random() * wardBounds.width;
        }
        if (mote.x < wardBounds.x) {
          mote.x = wardBounds.x + wardBounds.width;
        } else if (mote.x > wardBounds.x + wardBounds.width) {
          mote.x = wardBounds.x;
        }
      }
    }

    /**
     * Stops the animation loop and cleans up listeners.
     */
    destroy() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener('resize', this._onResize);
      this.input.destroy();
    }
  }

  LockedWard.Game = Game;
})();
