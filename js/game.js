(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES, CollisionSystem, InputHandler, Renderer, Player, createHospitalEnvironment } = LockedWard;

  /**
   * Core game controller managing initialization, levels, hazards, timing, and rendering.
   */
  class Game {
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
      this.selectedLevel = 1;
      this.currentRoomName = 'ABANDONED ENTRANCE';
      this.settings = { ...CONFIG.DEFAULT_SETTINGS };

      this.state = this._createInitialState(this.selectedLevel);
      this._onResize = () => this.renderer.resize();
      this._loop = this._tick.bind(this);
    }

    /**
     * Creates the initial world state for the specified level.
     * @param {number} [level=1]
     * @returns {object}
     */
    _createInitialState(level = 1) {
      const environment = createHospitalEnvironment(level);
      const wardBounds = environment.outerBounds;
      this.currentRoomName = environment.rooms[0]?.name || 'ABANDONED ENTRANCE';

      return {
        level,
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
          x: environment.spawn.x + 220,
          y: environment.spawn.y,
        },
        dustMotes: this._createDustMotes(wardBounds),
      };
    }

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
     * Selects the level to launch from the main menu.
     * @param {number} level
     */
    setSelectedLevel(level) {
      this.selectedLevel = level === 2 ? 2 : 1;
      if (this.state.mode === GAME_STATES.TITLE) {
        this.state = this._createInitialState(this.selectedLevel);
      }
    }

    /**
     * Transitions from title or starts the currently loaded level.
     * @param {number} [level]
     */
    start(level = this.selectedLevel) {
      if (this.state.level !== level || this.state.mode !== GAME_STATES.TITLE) {
        this.selectedLevel = level;
        this.state = this._createInitialState(level);
      }
      this.state.mode = GAME_STATES.PLAYING;
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onLevelChange?.(this.state.level, this.state.environment.levelName);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
      this.hooks.onHealthUpdate?.(this.state.player.health);
      this._syncCurrentRoom(true);
      this._emitProgress();
    }

    /**
     * Restarts the active level immediately.
     * @param {number} [level=this.state.level]
     */
    replayLevel(level = this.state.level) {
      this.input.reset();
      this.selectedLevel = level;
      this.state = this._createInitialState(level);
      this.start(level);
    }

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

    updateSettings(nextSettings) {
      this.settings = { ...this.settings, ...nextSettings };
      this.state.flickerEnabled = this.settings.flicker;
      this.state.flashlightIntensity = this.settings.flashlightIntensity;
    }

    reset() {
      this.input.reset();
      this.state = this._createInitialState(this.selectedLevel);
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onRoomChange?.(this.currentRoomName);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, false);
      this.hooks.onHealthUpdate?.(this.state.player.health);
    }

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

    _update(dt) {
      this.state.elapsedTime += dt;

      if (this.state.flickerEnabled) {
        const flickerWave = Math.sin(this.state.elapsedTime * 11) * Math.sin(this.state.elapsedTime * 3.7);
        this.state.lampIntensity = flickerWave > 0.88 ? 0.45 : 0.92 + Math.sin(this.state.elapsedTime * 2) * 0.08;
      } else {
        this.state.lampIntensity = 0.94;
      }

      if (this.state.mode === GAME_STATES.PLAYING) {
        this.state.playTime += dt;
        this._updateHazards(dt);
        this.state.player.update(
          dt,
          this.input,
          this.state.aimTarget,
          this.state.environment,
          this.collision
        );
        this._syncCurrentRoom(false);
        this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
        this.hooks.onHealthUpdate?.(this.state.player.health);
        this._emitProgress();
        this.input.endFrame();

        if (this.state.player.isDead) {
          this.state.mode = GAME_STATES.GAME_OVER;
          this.input.reset();
          this.hooks.onStateChange?.(this.state.mode);
        } else if (this.state.player.levelCompleted) {
          this.state.mode = GAME_STATES.LEVEL_COMPLETE;
          this.input.reset();
          this.hooks.onLevelComplete?.({
            level: this.state.level,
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

    _updateHazards(dt) {
      const hazards = this.state.environment.hazards;
      if (!hazards || hazards.length === 0) return;

      for (const hazard of hazards) {
        const target = hazard.waypoints[hazard.waypointIndex];
        const dx = target.x - hazard.x;
        const dy = target.y - hazard.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 3) {
          hazard.waypointIndex = (hazard.waypointIndex + 1) % hazard.waypoints.length;
          continue;
        }

        const step = Math.min(dist, hazard.speed * dt);
        hazard.x += (dx / dist) * step;
        hazard.y += (dy / dist) * step;
        hazard.angle = Math.atan2(dy, dx);
      }
    }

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
      const { level, player, environment } = this.state;

      if (level === 2) {
        const hasSurge = player.keysCollected.has('key-surge');
        const hasSec = player.keysCollected.has('key-sec');
        const hasEvac = player.keysCollected.has('key-evac');
        const evacDoor = environment.doors.find((d) => d.id === 'door-evac');
        const evacUnlocked = evacDoor && evacDoor.state !== 'locked';

        let objective = 'Navigate the dark corridors to Generator Alcove (SW) for the Surgical Keycard.';
        if (hasSurge && !hasSec) {
          objective = 'Unlock Surgical Annex (NE) and retrieve the Crimson Warden Key.';
        } else if (hasSec && !hasEvac) {
          objective = 'Unlock Morgue Vault (S-Center) and take the Golden Evacuation Key.';
        } else if (hasEvac && !evacUnlocked) {
          objective = 'Unlock the Evacuation Stairwell (SE) while avoiding corridors hazards.';
        } else if (evacUnlocked) {
          objective = 'Step onto the Evacuation Stairwell exit zone to clear Level 2.';
        }

        const tutorial = 'WARNING: Red Stalkers & Voltage Arcs patrol these halls. Use rooms for cover.';

        this.hooks.onProgressUpdate?.({
          level,
          objective,
          tutorial,
          keys: [
            { label: 'SURGICAL', collected: hasSurge, variant: 'cyan' },
            { label: 'WARDEN', collected: hasSec, variant: 'crimson' },
            { label: 'EVAC KEY', collected: hasEvac, variant: 'gold' },
          ],
          toast: player.toastTimer > 0 ? player.toastMessage : '',
        });
        return;
      }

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
        level,
        objective,
        tutorial,
        keys: [
          { label: 'LAB CARD', collected: hasLabKey, variant: 'cyan' },
          { label: 'EXIT KEY', collected: hasExitKey, variant: 'gold' },
        ],
        toast: player.toastTimer > 0 ? player.toastMessage : '',
      });
    }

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
