(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES, SoundEngine, CollisionSystem, InputHandler, Renderer, Player, createHospitalEnvironment } = LockedWard;
  const { SCORE_VALUES, LEVEL_RULES } = CONFIG;

  /**
   * Core game controller managing initialization, levels, hazards, timing, and rendering.
   */
  class Game {
    constructor(canvas, hooks = {}) {
      this.canvas = canvas;
      this.hooks = hooks;
      this.audio = new SoundEngine();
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
      this.campaignScore = 0;
      this.levelStartCampaignScore = 0;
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
      const rules = LEVEL_RULES[level] || LEVEL_RULES[1];
      const wardBounds = environment.outerBounds;
      this.currentRoomName = environment.rooms[0]?.name || 'ABANDONED ENTRANCE';

      if (environment.hazards && rules.hazardScale !== 1) {
        for (const h of environment.hazards) {
          h.speed *= rules.hazardScale;
        }
      }

      return {
        level,
        rules,
        mode: GAME_STATES.TITLE,
        elapsedTime: 0,
        playTime: 0,
        timeRemaining: rules.timeLimit,
        lampIntensity: 1,
        brownoutTimer: 0,
        nextSurgeIn: 8 + Math.random() * 6,
        flickerEnabled: this.settings.flicker,
        flashlightIntensity: this.settings.flashlightIntensity,
        environment,
        wardBounds,
        player: new Player({
          x: environment.spawn.x,
          y: environment.spawn.y,
          radius: 13,
          batteryDrainScale: rules.batteryDrain,
          onSound: (name, meta) => this.audio.play(name, meta),
        }),
        aimTarget: {
          x: environment.spawn.x + 220,
          y: environment.spawn.y,
        },
        dustMotes: this._createDustMotes(wardBounds),
        fogWisps: this._createFogWisps(wardBounds),
        particles: [],
      };
    }

    _createFogWisps(bounds) {
      const wisps = [];
      for (let i = 0; i < 16; i++) {
        wisps.push({
          x: bounds.x + Math.random() * bounds.width,
          y: bounds.y + Math.random() * bounds.height,
          vx: 10 + Math.random() * 14,
          vy: (Math.random() - 0.5) * 6,
          radius: 75 + Math.random() * 95,
          alpha: 0.04 + Math.random() * 0.055,
          phase: Math.random() * Math.PI * 2,
        });
      }
      return wisps;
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
      if (level === 5) this.selectedLevel = 5;
      else if (level === 4) this.selectedLevel = 4;
      else if (level === 3) this.selectedLevel = 3;
      else if (level === 2) this.selectedLevel = 2;
      else this.selectedLevel = 1;

      if (this.state.mode === GAME_STATES.TITLE) {
        this.state = this._createInitialState(this.selectedLevel);
      }
    }

    /**
     * Transitions from title or starts the currently loaded level.
     * @param {number} [level]
     */
    start(level = this.selectedLevel, preserveCampaign = false) {
      if (!preserveCampaign && this.state.mode === GAME_STATES.TITLE) {
        this.campaignScore = 0;
        this.levelStartCampaignScore = 0;
      }
      if (this.state.level !== level || this.state.mode !== GAME_STATES.TITLE) {
        this.selectedLevel = level;
        this.state = this._createInitialState(level);
      }
      this.state.mode = GAME_STATES.PLAYING;
      this.audio.unlock();
      this.audio.setAmbientActive(true);
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onLevelChange?.(this.state.level, this.state.environment.levelName);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
      this.hooks.onHealthUpdate?.(this.state.player.health);
      this.hooks.onBatteryUpdate?.(this.state.player.battery, this.state.player.flashlightOn);
      this.hooks.onScoreUpdate?.(this.state.player.score, this.campaignScore);
      this._syncCurrentRoom(true);
      this._emitProgress();
    }

    /**
     * Continues from a saved level and campaign score stored in localStorage.
     * @param {number} level
     * @param {number} [savedCampaignScore=0]
     */
    continueRun(level, savedCampaignScore = 0) {
      this.input.reset();
      this.campaignScore = savedCampaignScore;
      this.levelStartCampaignScore = savedCampaignScore;
      this.selectedLevel = level;
      this.state = this._createInitialState(level);
      this.start(level, true);
    }

    /**
     * Restarts the active level cleanly without double-counting campaign score.
     * @param {number} [level=this.state.level]
     */
    replayLevel(level = this.state.level) {
      this.input.reset();
      if (level === this.state.level) {
        this.campaignScore = this.levelStartCampaignScore;
      } else {
        this.levelStartCampaignScore = this.campaignScore;
      }
      this.selectedLevel = level;
      this.state = this._createInitialState(level);
      this.start(level, true);
    }

    /**
     * Jumps directly to a chosen sector level with a fresh campaign baseline.
     * @param {number} level
     */
    navigateToLevel(level) {
      this.input.reset();
      this.campaignScore = 0;
      this.levelStartCampaignScore = 0;
      this.selectedLevel = level;
      this.state = this._createInitialState(level);
      this.start(level, true);
    }

    /**
     * Returns true if the player has meaningful in-level progress worth confirming before discarding.
     * @returns {boolean}
     */
    hasActiveProgress() {
      const { playTime, player } = this.state;
      return (
        playTime > 3 ||
        player.keysCollected.size > 0 ||
        player.switchesActivated > 0 ||
        player.hiddenCollected.size > 0 ||
        player.inspectedIds.size > 0
      );
    }

    togglePause() {
      if (this.state.mode === GAME_STATES.PLAYING) {
        this.state.mode = GAME_STATES.PAUSED;
        this.audio.setAmbientActive(false);
        this.input.reset();
        this.hooks.onStateChange?.(this.state.mode);
      } else if (this.state.mode === GAME_STATES.PAUSED) {
        this.state.mode = GAME_STATES.PLAYING;
        this.audio.unlock();
        this.audio.setAmbientActive(true);
        this.lastTimestamp = performance.now();
        this.hooks.onStateChange?.(this.state.mode);
      }
    }

    updateSettings(nextSettings) {
      this.settings = { ...this.settings, ...nextSettings };
      this.state.flickerEnabled = this.settings.flicker;
      this.state.flashlightIntensity = this.settings.flashlightIntensity;
      this.audio.setVolume(this.settings.masterVolume);
      this.audio.setMuted(this.settings.muted);
    }

    playUiSound(name = 'ui_click') {
      this.audio.play(name);
    }

    reset() {
      this.input.reset();
      this.audio.setAmbientActive(false);
      this.campaignScore = 0;
      this.levelStartCampaignScore = 0;
      this.state = this._createInitialState(this.selectedLevel);
      this.hooks.onStateChange?.(this.state.mode);
      this.hooks.onRoomChange?.(this.currentRoomName);
      this.hooks.onStaminaUpdate?.(this.state.player.stamina, false);
      this.hooks.onHealthUpdate?.(this.state.player.health);
      this.hooks.onBatteryUpdate?.(this.state.player.battery, true);
      this.hooks.onScoreUpdate?.(0, 0);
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

        if (this.state.mode === GAME_STATES.PLAYING) {
          this.state.nextSurgeIn -= dt;
          if (this.state.nextSurgeIn <= 0) {
            this.state.brownoutTimer = 0.28;
            this.state.nextSurgeIn = 9 + Math.random() * 7;
          }
          if (this.state.brownoutTimer > 0) {
            this.state.brownoutTimer = Math.max(0, this.state.brownoutTimer - dt);
            this.state.lampIntensity *= 0.45;
          }
          this.hooks.onBrownoutChange?.(this.state.brownoutTimer > 0);
        }
      } else {
        this.state.lampIntensity = 0.94;
        this.state.brownoutTimer = 0;
        this.hooks.onBrownoutChange?.(false);
      }

      if (this.state.mode === GAME_STATES.PLAYING) {
        this.state.playTime += dt;
        if (this.state.timeRemaining !== null) {
          this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
        }

        this._updateHazards(dt);
        this.state.player.update(
          dt,
          this.input,
          this.state.aimTarget,
          this.state.environment,
          this.collision,
          this.state.elapsedTime
        );
        this._drainPlayerParticles();
        this._emitEnvironmentParticles(dt);

        if (this.state.environment.powerRestored && this.state.environment.overloadTimer !== null) {
          this.state.environment.overloadTimer = Math.max(0, this.state.environment.overloadTimer - dt);
        }

        this._syncCurrentRoom(false);
        this.hooks.onStaminaUpdate?.(this.state.player.stamina, this.state.player.exhausted);
        this.hooks.onHealthUpdate?.(this.state.player.health);
        this.hooks.onBatteryUpdate?.(this.state.player.battery, this.state.player.flashlightOn);
        this.hooks.onScoreUpdate?.(this.state.player.score, this.campaignScore + this.state.player.score);
        this._emitProgress();
        this.input.endFrame();

        if (this.state.player.pendingPuzzleOpen) {
          this.state.player.pendingPuzzleOpen = false;
          this.input.reset();
          this.hooks.onPuzzleOpen?.({
            hiddenObjects: this.state.environment.hiddenObjects,
            hiddenCollected: this.state.player.hiddenCollected,
            interactables: this.state.environment.interactables,
            solved: this.state.environment.puzzleSolved,
          });
        }

        const overloadExpired =
          this.state.environment.powerRestored &&
          this.state.environment.overloadTimer !== null &&
          this.state.environment.overloadTimer <= 0;
        const levelTimeExpired =
          this.state.timeRemaining !== null && this.state.timeRemaining <= 0;

        if (this.state.player.isDead || overloadExpired || levelTimeExpired) {
          this.state.mode = GAME_STATES.GAME_OVER;
          this.audio.setAmbientActive(false);
          this.audio.play('game_over');
          this.input.reset();
          this.hooks.onGameOver?.({
            reason: overloadExpired || levelTimeExpired ? 'timeout' : 'damage',
            level: this.state.level,
            levelName: this.state.environment.levelName,
            roomName: this.currentRoomName,
            playTime: this.state.playTime,
            score: this.state.player.score,
            doorsUnlocked: this.state.player.doorsUnlocked,
          });
          this.hooks.onStateChange?.(this.state.mode);
        } else if (this.state.player.levelCompleted) {
          this.state.mode =
            this.state.level === 5 ? GAME_STATES.VICTORY : GAME_STATES.LEVEL_COMPLETE;
          this.audio.setAmbientActive(false);
          this.audio.play('level_complete');
          this.input.reset();
          const summary = this._computeLevelSummary();
          this.campaignScore += summary.totalScore;
          summary.campaignScore = this.campaignScore;
          this.hooks.onLevelComplete?.(summary);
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
      this._updateFogWisps(dt);
      this._updateParticles(dt);
    }

    _drainPlayerParticles() {
      const { player, particles } = this.state;
      if (!player.pendingParticles || player.pendingParticles.length === 0) return;
      while (player.pendingParticles.length > 0 && particles.length < 150) {
        particles.push(player.pendingParticles.shift());
      }
      player.pendingParticles.length = 0;
    }

    _emitEnvironmentParticles(dt) {
      const { environment, particles, elapsedTime } = this.state;
      if (particles.length >= 140) return;

      // Ambient sparks & threat embers from moving hazards
      if (environment.hazards) {
        for (const h of environment.hazards) {
          if (Math.random() < dt * (h.type === 'arc' ? 14 : 9)) {
            const a = Math.random() * Math.PI * 2;
            const spd = h.type === 'arc' ? 45 + Math.random() * 55 : 16 + Math.random() * 24;
            particles.push({
              type: h.type === 'arc' ? 'spark' : 'threat',
              x: h.x + (Math.random() - 0.5) * 10,
              y: h.y + (Math.random() - 0.5) * 10,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: h.type === 'arc' ? 1.6 : 2.2,
              color: h.color,
              life: 0.35 + Math.random() * 0.25,
              maxLife: 0.6,
            });
          }
        }
      }

      // Sparks from LIVE floor shock grids
      if (environment.shockZones) {
        for (const z of environment.shockZones) {
          const cycle = ((elapsedTime + z.phase) % z.period) / z.period;
          if (cycle >= 0.68 && Math.random() < dt * 16) {
            particles.push({
              type: 'spark',
              x: z.x + Math.random() * z.w,
              y: z.y + Math.random() * z.h,
              vx: (Math.random() - 0.5) * 50,
              vy: -18 - Math.random() * 35,
              radius: 1.5,
              color: '#7dd3fc',
              life: 0.3 + Math.random() * 0.2,
              maxLife: 0.5,
            });
          }
        }
      }
    }

    _updateFogWisps(dt) {
      const { wardBounds, fogWisps } = this.state;
      if (!fogWisps) return;

      for (const wisp of fogWisps) {
        wisp.x += wisp.vx * dt;
        wisp.y += wisp.vy * dt;
        if (wisp.x - wisp.radius > wardBounds.x + wardBounds.width) {
          wisp.x = wardBounds.x - wisp.radius;
          wisp.y = wardBounds.y + Math.random() * wardBounds.height;
        }
      }
    }

    _updateParticles(dt) {
      const { particles } = this.state;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }
    }

    /**
     * Evaluates an entered 3-digit override code for Level 3 or Level 5 Bio-Lock consoles.
     * @param {string} code
     * @returns {{ ok: boolean, reason: string }}
     */
    submitPuzzleCode(code) {
      const { player, environment } = this.state;
      if (environment.level !== 3 && environment.level !== 5) {
        return { ok: false, reason: 'NO ACTIVE BIO-LOCK' };
      }

      if (player.hiddenCollected.size < environment.hiddenObjects.length) {
        this.audio.play('switch_error');
        return {
          ok: false,
          reason: `MISSING HIDDEN ITEMS (${player.hiddenCollected.size}/${environment.hiddenObjects.length})`,
        };
      }

      if (code !== environment.puzzleCode) {
        this.audio.play('switch_error');
        return { ok: false, reason: 'INVALID OVERRIDE CODE — CHECK CLUES' };
      }

      environment.puzzleSolved = true;
      this.audio.play('door_unlock');
      player.addScore(SCORE_VALUES.PUZZLE_SOLVE);
      const consoleItem = environment.interactables.find((i) => i.type === 'puzzle-console');
      if (consoleItem) consoleItem.inspected = true;

      if (environment.level === 5) {
        environment.powerRestored = true;
        environment.overloadTimer = environment.overloadDuration;
        player.keysCollected.add('final-exit-unlocked');

        const exitDoor = environment.doors.find((d) => d.id === 'door-final-exit');
        if (exitDoor && exitDoor.state === 'locked') {
          exitDoor.state = 'open';
          exitDoor.openAngle = 1.0;
          exitDoor.angle = exitDoor.openAngle;
          player.doorsUnlocked += 1;
          player.addScore(SCORE_VALUES.DOOR_UNLOCK);
        }

        for (const h of environment.hazards) {
          h.speed *= 1.25;
        }

        player._showToast('FINAL POWER ONLINE — 50s COLLAPSE! ESCAPE EAST!', 4.5);
        this._emitProgress();
        return { ok: true, reason: 'FINAL EXIT UNLOCKED' };
      }

      player.keysCollected.add('bio-lock-solved');
      const quarantineDoor = environment.doors.find((d) => d.id === 'door-quarantine');
      if (quarantineDoor && quarantineDoor.state === 'locked') {
        quarantineDoor.state = 'open';
        quarantineDoor.openAngle = 0.95;
        quarantineDoor.angle = quarantineDoor.openAngle;
        player.doorsUnlocked += 1;
        player.addScore(SCORE_VALUES.DOOR_UNLOCK);
      }

      player._showToast('QUARANTINE EXIT UNLOCKED — PROCEED TO BIO-LIFT!', 4.2);
      this._emitProgress();
      return { ok: true, reason: 'QUARANTINE OVERRIDE ACCEPTED' };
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

    _computeLevelSummary() {
      const { level, playTime, player, environment, rules } = this.state;
      const clearBonus = rules.clearBonus;
      const healthBonus = Math.round(player.health * 10);
      const timeBonus = Math.max(0, Math.round((rules.parTime - playTime) * 15));
      const totalScore = player.score + clearBonus + healthBonus + timeBonus;

      let rank = 'C';
      if (player.damageTaken === 0 && playTime <= rules.parTime) {
        rank = 'S';
      } else if (player.health >= 70 && playTime <= rules.parTime * 1.25) {
        rank = 'A';
      } else if (player.health >= 40) {
        rank = 'B';
      }

      return {
        level,
        playTime,
        actionScore: player.score,
        clearBonus,
        healthBonus,
        timeBonus,
        totalScore,
        rank,
        keysFound: player.keysCollected.size,
        totalKeys: environment.keys.length,
        doorsUnlocked: player.doorsUnlocked,
        cluesInspected: player.inspectedIds.size,
        totalClues: environment.interactables.length,
      };
    }

    _getActiveTimerInfo() {
      const { environment, playTime, timeRemaining } = this.state;
      if (environment.powerRestored && environment.overloadTimer !== null) {
        return { value: environment.overloadTimer, isCountdown: true, isCritical: environment.overloadTimer <= 15 };
      }
      if (timeRemaining !== null) {
        return { value: timeRemaining, isCountdown: true, isCritical: timeRemaining <= 25 };
      }
      return { value: playTime, isCountdown: false, isCritical: false };
    }

    _emitProgress() {
      const { level, player, environment } = this.state;
      const timerInfo = this._getActiveTimerInfo();

      if (level === 5) {
        const hasFuse = player.keysCollected.has('key-fuse-final');
        const hasChip = player.hiddenCollected.has('hidden-override');
        const auxReady = environment.auxPowerRestored;
        const powered = environment.powerRestored;

        let objective = 'Flip 2 Breakers (NW/N) & collect Master Fuse (Security Hub) to unlock Control Vault.';
        if (auxReady && !hasChip) {
          objective = 'Find the hidden Override Chip in Containment Ruins (SW) and inspect code clues.';
        } else if (auxReady && !powered) {
          objective = 'Enter Control Vault (S-Center) and solve the Final Exit Override Console.';
        } else if (powered) {
          objective = 'FINAL COLLAPSE! Sprint East past shock grids to the Final Hospital Exit!';
        }

        const tutorial = powered
          ? 'FINAL RUN: Dodge Apex Stalkers & Shock Grids to reach the Courtyard Exit!'
          : 'FINAL ESCAPE: Combine breakers, fuse, hidden chip, and clues to restore exit power.';

        this.hooks.onProgressUpdate?.({
          level,
          objective,
          tutorial,
          timer: timerInfo.value,
          timerIsCountdown: timerInfo.isCountdown,
          timerIsCritical: timerInfo.isCritical,
          keys: [
            { label: `PWR ${player.switchesActivated}/2${hasFuse ? '+F' : ''}`, collected: auxReady, variant: 'cyan' },
            { label: 'CHIP', collected: hasChip, variant: 'crimson' },
            { label: 'EXIT GATE', collected: powered, variant: 'gold' },
          ],
          toast: player.toastTimer > 0 ? player.toastMessage : '',
        });
        return;
      }

      if (level === 4) {
        const hasFuse = player.keysCollected.has('key-fuse');
        const breakersDone = player.switchesActivated >= environment.switches.length;
        const powered = environment.powerRestored;

        let objective = 'Activate all 3 Electrical Breakers and collect the Power Fuse Core (Fuse Vault SW).';
        if (breakersDone && hasFuse && !powered) {
          objective = 'Head to the Generator Room (S-Center) and ignite the Main Generator!';
        } else if (powered) {
          objective = 'OVERLOAD ACTIVE! Race East through the shock grids to the Powered Exit Lift!';
        }

        const tutorial = powered
          ? 'TIMED ESCAPE: Watch floor shock grids (amber = charging, cyan = live)!'
          : 'TIP: Breakers can be flipped in any order. Dodge patrolling electrical arcs.';

        this.hooks.onProgressUpdate?.({
          level,
          objective,
          tutorial,
          timer: timerInfo.value,
          timerIsCountdown: timerInfo.isCountdown,
          timerIsCritical: timerInfo.isCritical,
          keys: [
            { label: `BREAKERS ${player.switchesActivated}/3`, collected: breakersDone, variant: 'cyan' },
            { label: 'FUSE CORE', collected: hasFuse, variant: 'gold' },
            { label: 'POWER', collected: powered, variant: 'crimson' },
          ],
          toast: player.toastTimer > 0 ? player.toastMessage : '',
        });
        return;
      }

      if (level === 3) {
        const switchesDone = environment.switchesSolved;
        const hiddenCount = player.hiddenCollected.size;
        const totalHidden = environment.hiddenObjects.length;
        const puzzleSolved = environment.puzzleSolved;

        let objective = 'Activate Bio-Relays in order (1.Pharmacy -> 2.Radiology -> 3.ICU) to unlock Surgical Theater.';
        if (switchesDone && hiddenCount < totalHidden) {
          objective = `Find all 3 hidden samples with your flashlight (${hiddenCount}/${totalHidden}) and inspect code clues.`;
        } else if (switchesDone && !puzzleSolved) {
          objective = 'Access the Quarantine Bio-Analyzer in Surgical Theater and enter the 3-digit code.';
        } else if (puzzleSolved) {
          objective = 'Enter Quarantine Exit (SE) and step onto the Bio-Lift to complete Level 3!';
        }

        const tutorial = 'TIP: Sweep your flashlight into dark corners to spot hidden samples & code clues.';

        this.hooks.onProgressUpdate?.({
          level,
          objective,
          tutorial,
          timer: timerInfo.value,
          timerIsCountdown: timerInfo.isCountdown,
          timerIsCritical: timerInfo.isCritical,
          keys: [
            { label: `RELAYS ${player.switchesActivated}/3`, collected: switchesDone, variant: 'gold' },
            { label: `SAMPLES ${hiddenCount}/3`, collected: hiddenCount === totalHidden, variant: 'cyan' },
            { label: 'BIO-LOCK', collected: puzzleSolved, variant: 'crimson' },
          ],
          toast: player.toastTimer > 0 ? player.toastMessage : '',
        });
        return;
      }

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
          timer: timerInfo.value,
          timerIsCountdown: timerInfo.isCountdown,
          timerIsCritical: timerInfo.isCritical,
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
        timer: timerInfo.value,
        timerIsCountdown: timerInfo.isCountdown,
        timerIsCritical: timerInfo.isCritical,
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
