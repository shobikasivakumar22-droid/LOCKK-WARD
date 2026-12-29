(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, CollisionSystem } = LockedWard;
  const { SCORE_VALUES } = CONFIG;

  /**
   * Rotates an angle toward a target angle along the shortest arc.
   * @param {number} current
   * @param {number} target
   * @param {number} factor
   * @returns {number}
   */
  function lerpAngle(current, target, factor) {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * factor;
  }

  /**
   * 2D player controller handling smooth WASD/Arrow movement, boundaries,
   * directional animations, stamina, keys, interactive objects, and level exit.
   */
  class Player {
    /**
     * @param {{ x: number, y: number, radius?: number }} options
     */
    constructor(options) {
      this.x = options.x;
      this.y = options.y;
      this.radius = options.radius ?? 13;

      this.vx = 0;
      this.vy = 0;
      this.walkSpeed = 195;
      this.sprintSpeed = 280;

      this.maxStamina = 100;
      this.stamina = 100;
      this.exhausted = false;
      this.staminaRegenDelay = 0;

      this.maxBattery = 100;
      this.battery = 100;
      this.flashlightOn = true;
      this.batteriesCollected = 0;

      this.maxHealth = 100;
      this.health = 100;
      this.damageTaken = 0;
      this.invulnTimer = 0;
      this.damageFlashTimer = 0;
      this.isDead = false;

      this.score = 0;
      this.batteryDrainScale = options.batteryDrainScale ?? 1;
      this.onSound = options.onSound || null;

      this.facingAngle = 0;
      this.moveAngle = 0;
      this.isMoving = false;
      this.isSprinting = false;
      this.hitBoundary = false;

      // Directional animation parameters
      this.walkCycle = 0;
      this.strideSign = 1;
      this.lateralLean = 0;
      this.forwardLean = 0;
      this.stepTimer = 0;
      this.footsteps = [];

      // Level progression & interaction state
      this.keysCollected = new Set();
      this.hiddenCollected = new Set();
      this.inspectedIds = new Set();
      this.doorsUnlocked = 0;
      this.switchesActivated = 0;
      this.hasMoved = false;
      this.hasAimed = false;
      this.levelCompleted = false;
      this.pendingPuzzleOpen = false;

      this.nearbyDoor = null;
      this.nearbyInteractable = null;
      this.nearbySwitch = null;
      this.nearbyTarget = null;
      this.fxRipples = [];
      this.interactionPrompt = '';
      this.alertTimer = 0;
      this.alertText = '';
      this.toastMessage = '';
      this.toastTimer = 0;

      this._fallbackCollision = new CollisionSystem();
    }

    /**
     * Advances movement, boundary collisions, directional animation, and Level 1 interactions.
     * @param {number} dt
     * @param {object} input
     * @param {{ x: number, y: number }} aimTarget
     * @param {object} environment
     * @param {CollisionSystem} [collisionSystem]
     */
    update(dt, input, aimTarget, environment, collisionSystem = this._fallbackCollision, elapsedTime = 0) {
      const move = input.getMovementVector();
      this.isMoving = move.active;
      if (move.active) this.hasMoved = true;
      if (input.pointer.active) this.hasAimed = true;

      if (input.consumePress('KeyF')) {
        this.flashlightOn = !this.flashlightOn;
        this._emitSound('flashlight');
        this._showToast(this.flashlightOn ? 'FLASHLIGHT ON' : 'FLASHLIGHT OFF (CONSERVING BATTERY)', 1.8);
      }

      if (this.flashlightOn && this.battery > 0) {
        this.battery = Math.max(0, this.battery - 1.15 * this.batteryDrainScale * dt);
      }

      // Sprint stamina management with exhaustion hysteresis
      const wantsSprint = this.isMoving && input.isSprinting();
      if (wantsSprint && !this.exhausted && this.stamina > 0) {
        this.isSprinting = true;
        this.stamina = Math.max(0, this.stamina - 34 * dt);
        this.staminaRegenDelay = 0.65;
        if (this.stamina === 0) {
          this.exhausted = true;
          this.isSprinting = false;
        }
      } else {
        this.isSprinting = false;
        if (this.staminaRegenDelay > 0) {
          this.staminaRegenDelay = Math.max(0, this.staminaRegenDelay - dt);
        } else {
          this.stamina = Math.min(this.maxStamina, this.stamina + 24 * dt);
          if (this.exhausted && this.stamina >= 22) {
            this.exhausted = false;
          }
        }
      }

      const targetSpeed = this.isSprinting ? this.sprintSpeed : this.walkSpeed;
      const targetVx = move.active ? move.x * targetSpeed : 0;
      const targetVy = move.active ? move.y * targetSpeed : 0;

      const accelRate = move.active ? 18 : 22;
      const blend = 1 - Math.exp(-accelRate * dt);
      this.vx += (targetVx - this.vx) * blend;
      this.vy += (targetVy - this.vy) * blend;

      if (!move.active && Math.hypot(this.vx, this.vy) < 4) {
        this.vx = 0;
        this.vy = 0;
      }

      const result = collisionSystem.moveAndSlide(this, dt, environment);
      this.hitBoundary = result.collided;

      if (move.active) {
        this.moveAngle = Math.atan2(move.y, move.x);
      }

      const targetAngle = input.pointer.active
        ? Math.atan2(aimTarget.y - this.y, aimTarget.x - this.x)
        : move.active
          ? this.moveAngle
          : this.facingAngle;

      const turnFactor = 1 - Math.exp(-20 * dt);
      this.facingAngle = lerpAngle(this.facingAngle, targetAngle, turnFactor);

      const actualSpeed = Math.hypot(this.vx, this.vy);
      if (actualSpeed > 12) {
        const moveHeading = Math.atan2(this.vy, this.vx);
        const relAngle = moveHeading - this.facingAngle;
        const forwardComponent = Math.cos(relAngle);
        const strafeComponent = Math.sin(relAngle);

        this.strideSign = forwardComponent >= -0.2 ? 1 : -1;
        this.lateralLean += (strafeComponent * 0.14 - this.lateralLean) * (1 - Math.exp(-14 * dt));
        this.forwardLean += ((this.isSprinting ? 2.2 : 1.0) - this.forwardLean) * (1 - Math.exp(-12 * dt));

        const rate = this.isSprinting ? 14.5 : 10.5;
        this.walkCycle += (actualSpeed / this.walkSpeed) * rate * dt * this.strideSign;

        this.stepTimer += dt * (this.isSprinting ? 1.45 : 1);
        if (this.stepTimer >= 0.27) {
          this.stepTimer = 0;
          this._spawnFootstep();
        }
      } else {
        this.walkCycle *= Math.max(0, 1 - 12 * dt);
        this.lateralLean *= Math.max(0, 1 - 14 * dt);
        this.forwardLean *= Math.max(0, 1 - 12 * dt);
        this.stepTimer = 0.14;
      }

      this._updateFootsteps(dt);
      this._updateRipples(dt);
      this._collectNearbyKeys(environment);
      this._collectNearbyBatteries(environment);
      this._collectNearbyHidden(environment);
      this._updateNearbyTargets(environment);

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }
      if (this.damageFlashTimer > 0) {
        this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      }

      if (this.alertTimer > 0) {
        this.alertTimer = Math.max(0, this.alertTimer - dt);
      }
      if (this.toastTimer > 0) {
        this.toastTimer = Math.max(0, this.toastTimer - dt);
      }

      this._checkHazards(environment);
      this._checkShockZones(environment, elapsedTime);

      if (input.consumePress('KeyE') || input.consumePress('Space')) {
        this._handleInteract(collisionSystem, environment);
      }

      // Check extraction zone arrival inside Exit Airlock
      if (environment.exitZone) {
        const distToExit = Math.hypot(
          this.x - environment.exitZone.x,
          this.y - environment.exitZone.y
        );
        if (distToExit <= environment.exitZone.radius) {
          this.levelCompleted = true;
        }
      }
    }

    _collectNearbyKeys(environment) {
      for (const key of environment.keys) {
        if (key.collected) continue;
        if (Math.hypot(this.x - key.x, this.y - key.y) <= 28) {
          key.collected = true;
          this.keysCollected.add(key.id);
          this.addScore(SCORE_VALUES.KEY_PICKUP);
          this._emitSound('key_pickup');
          this._spawnRipple(key.x, key.y, key.color);
          this._showToast(`ACQUIRED: ${key.name} (+${SCORE_VALUES.KEY_PICKUP})`);
          this._checkAuxPowerUnlock(environment);
        }
      }
    }

    _collectNearbyBatteries(environment) {
      if (!environment.batteries) return;
      for (const bat of environment.batteries) {
        if (bat.collected) continue;
        if (Math.hypot(this.x - bat.x, this.y - bat.y) <= 28) {
          bat.collected = true;
          this.batteriesCollected += 1;
          this.battery = Math.min(this.maxBattery, this.battery + bat.charge);
          this.addScore(SCORE_VALUES.BATTERY_PICKUP);
          this._emitSound('battery_pickup');
          this._spawnRipple(bat.x, bat.y, '#84cc16');
          this._showToast(`BATTERY COLLECTED (+${bat.charge}% BAT, +${SCORE_VALUES.BATTERY_PICKUP})`, 2.6);
        }
      }
    }

    _collectNearbyHidden(environment) {
      if (!environment.hiddenObjects) return;
      for (const obj of environment.hiddenObjects) {
        if (obj.collected) continue;
        if (Math.hypot(this.x - obj.x, this.y - obj.y) <= 28) {
          obj.collected = true;
          this.hiddenCollected.add(obj.id);
          this.addScore(SCORE_VALUES.HIDDEN_PICKUP);
          this._emitSound('hidden_pickup');
          this._spawnRipple(obj.x, obj.y, obj.color);
          this._showToast(`HIDDEN SAMPLE: ${obj.name} (${this.hiddenCollected.size}/${environment.hiddenObjects.length}) +${SCORE_VALUES.HIDDEN_PICKUP}`);
        }
      }
    }

    _updateNearbyTargets(environment) {
      let closestDoor = null;
      let closestDoorDist = 54;

      for (const door of environment.doors) {
        const cx = door.orientation === 'h' ? door.x + door.length * 0.5 : door.x;
        const cy = door.orientation === 'h' ? door.y : door.y + door.length * 0.5;
        const dist = Math.hypot(this.x - cx, this.y - cy);
        if (dist < closestDoorDist) {
          closestDoorDist = dist;
          closestDoor = door;
        }
      }

      let closestItem = null;
      let closestItemDist = 50;

      for (const item of environment.interactables) {
        const dist = Math.hypot(this.x - item.x, this.y - item.y);
        if (dist < closestItemDist) {
          closestItemDist = dist;
          closestItem = item;
        }
      }

      let closestSwitch = null;
      let closestSwitchDist = 48;

      if (environment.switches) {
        for (const sw of environment.switches) {
          const dist = Math.hypot(this.x - sw.x, this.y - sw.y);
          if (dist < closestSwitchDist) {
            closestSwitchDist = dist;
            closestSwitch = sw;
          }
        }
      }

      this.nearbyDoor = null;
      this.nearbyInteractable = null;
      this.nearbySwitch = null;
      this.nearbyTarget = null;

      if (closestSwitch && closestSwitchDist <= closestItemDist && closestSwitchDist <= closestDoorDist) {
        this.nearbySwitch = closestSwitch;
        this.interactionPrompt = closestSwitch.active
          ? `${closestSwitch.label} — ONLINE`
          : `[E / SPACE] ACTIVATE ${closestSwitch.label}`;
        this.nearbyTarget = {
          x: closestSwitch.x,
          y: closestSwitch.y,
          radius: 17,
          color: closestSwitch.active ? '#00f5b8' : closestSwitch.color,
          tag: closestSwitch.active ? 'ONLINE' : '[E] SWITCH',
        };
        return;
      }

      if (closestItem && closestItemDist <= closestDoorDist) {
        this.nearbyInteractable = closestItem;
        if (closestItem.type === 'puzzle-console') {
          this.interactionPrompt = `[E / SPACE] ACCESS ${closestItem.label}`;
        } else if (closestItem.type === 'generator-console') {
          this.interactionPrompt = environment.powerRestored
            ? 'GENERATOR ONLINE — REACH EAST EXIT LIFT!'
            : `[E / SPACE] IGNITE ${closestItem.label}`;
        } else if (closestItem.type === 'aux-generator') {
          this.interactionPrompt = closestItem.inspected
            ? 'BACKUP GENERATOR ONLINE'
            : `[E / SPACE] START ${closestItem.label}`;
        } else {
          const verb = closestItem.type === 'medkit' ? 'USE' : 'INSPECT';
          this.interactionPrompt = `[E / SPACE] ${verb} ${closestItem.label}`;
        }
        this.nearbyTarget = {
          x: closestItem.x,
          y: closestItem.y,
          radius: 18,
          color: closestItem.color || '#00f5b8',
          tag: closestItem.type === 'medkit' ? '[E] HEAL' : '[E] INTERACT',
        };
        return;
      }

      if (closestDoor) {
        this.nearbyDoor = closestDoor;
        const dx = closestDoor.orientation === 'h' ? closestDoor.x + closestDoor.length * 0.5 : closestDoor.x;
        const dy = closestDoor.orientation === 'h' ? closestDoor.y : closestDoor.y + closestDoor.length * 0.5;
        let tag = '[E] DOOR';
        let color = '#00f5b8';

        if (closestDoor.state === 'locked') {
          if (closestDoor.requiredKey && this.keysCollected.has(closestDoor.requiredKey)) {
            this.interactionPrompt = `[E / SPACE] UNLOCK (${closestDoor.requiredKeyName || 'KEY'})`;
            tag = '[E] UNLOCK';
            color = '#fbbf24';
          } else {
            this.interactionPrompt = closestDoor.lockMessage || 'LOCKED DOOR — CLEARANCE REQUIRED';
            tag = 'LOCKED';
            color = '#ff2a55';
          }
        } else if (closestDoor.state === 'closed') {
          this.interactionPrompt = '[E / SPACE] OPEN DOOR';
          tag = '[E] OPEN';
        } else {
          this.interactionPrompt = '[E / SPACE] CLOSE DOOR';
          tag = '[E] CLOSE';
        }

        this.nearbyTarget = { x: dx, y: dy, radius: 22, color, tag };
        return;
      }

      // Highlight nearby keys/batteries within approach range before auto-pickup
      for (const key of environment.keys) {
        if (!key.collected && Math.hypot(this.x - key.x, this.y - key.y) <= 72) {
          this.nearbyTarget = { x: key.x, y: key.y, radius: 18, color: key.color, tag: key.name };
          this.interactionPrompt = `APPROACHING ${key.name}`;
          return;
        }
      }
      if (environment.batteries) {
        for (const bat of environment.batteries) {
          if (!bat.collected && Math.hypot(this.x - bat.x, this.y - bat.y) <= 72) {
            this.nearbyTarget = { x: bat.x, y: bat.y, radius: 16, color: '#84cc16', tag: 'BATTERY' };
            this.interactionPrompt = 'APPROACHING FLASHLIGHT BATTERY';
            return;
          }
        }
      }

      this.interactionPrompt = '';
    }

    _handleInteract(collisionSystem, environment) {
      if (this.nearbySwitch) {
        this._activateSwitch(this.nearbySwitch, environment);
        return;
      }

      if (this.nearbyInteractable) {
        const item = this.nearbyInteractable;
        if (item.type === 'puzzle-console') {
          this.pendingPuzzleOpen = true;
          return;
        }
        if (item.type === 'generator-console') {
          this._igniteGenerator(item, environment);
          return;
        }
        if (item.type === 'aux-generator') {
          if (!item.inspected) {
            item.inspected = true;
            this.inspectedIds.add(item.id);
            this.battery = this.maxBattery;
            environment.darknessAlpha = Math.max(0.66, (environment.darknessAlpha ?? 0.88) - 0.18);
            this.addScore(SCORE_VALUES.GENERATOR_IGNITE);
            this._emitSound('generator');
            this._spawnRipple(item.x, item.y, '#22d3ee');
          }
          this._showToast(item.message, 4.0);
          return;
        }
        const firstInspect = !this.inspectedIds.has(item.id);
        if (item.type === 'medkit' && !item.inspected) {
          this.health = Math.min(this.maxHealth, this.health + 45);
          this.stamina = this.maxStamina;
          this.exhausted = false;
          this._emitSound('medkit');
          this._spawnRipple(item.x, item.y, '#84cc16');
        } else {
          this._emitSound('inspect');
          this._spawnRipple(item.x, item.y, item.color || '#00f5b8');
        }
        if (firstInspect) {
          this.addScore(SCORE_VALUES.INSPECT_CLUE);
        }
        item.inspected = true;
        this.inspectedIds.add(item.id);
        this._showToast(item.message, 4.5);
        return;
      }

      this._interactWithDoor(collisionSystem);
    }

    _activateSwitch(sw, environment) {
      if (sw.active) {
        this._showToast(`${sw.label} ALREADY ONLINE`, 2.0);
        return;
      }

      if (sw.anyOrder) {
        sw.active = true;
        this.switchesActivated += 1;
        this.addScore(SCORE_VALUES.SWITCH_ACTIVATE);
        this._emitSound('switch_on');
        this._spawnRipple(sw.x, sw.y, '#00f5b8');
        if (this.switchesActivated === environment.switches.length) {
          const nextMsg =
            environment.level === 5
              ? 'ALL BREAKERS ONLINE — ENSURE MASTER FUSE IS COLLECTED!'
              : 'ALL 3 BREAKERS ONLINE — IGNITE GENERATOR WITH FUSE CORE!';
          this._showToast(nextMsg, 3.8);
        } else {
          this._showToast(`${sw.label} ONLINE (${this.switchesActivated}/${environment.switches.length})`, 2.6);
        }
        this._checkAuxPowerUnlock(environment);
        return;
      }

      const expectedOrder = this.switchesActivated + 1;
      if (sw.order === expectedOrder) {
        sw.active = true;
        this.switchesActivated += 1;
        this.addScore(SCORE_VALUES.SWITCH_ACTIVATE);
        this._emitSound('switch_on');
        this._spawnRipple(sw.x, sw.y, '#00f5b8');

        if (this.switchesActivated === environment.switches.length) {
          environment.switchesSolved = true;
          this.keysCollected.add('power-switches-solved');
          const theaterDoor = environment.doors.find((d) => d.id === 'door-theater');
          if (theaterDoor && theaterDoor.state === 'locked') {
            theaterDoor.state = 'open';
            theaterDoor.openAngle = -0.95;
            theaterDoor.angle = theaterDoor.openAngle;
            this.doorsUnlocked += 1;
            this.addScore(SCORE_VALUES.DOOR_UNLOCK);
            this._emitSound('door_unlock');
          }
          this._showToast('ALL BIO-RELAYS ONLINE — SURGICAL THEATER UNLOCKED!', 4.2);
        } else {
          this._showToast(`${sw.label} ACTIVATED (${this.switchesActivated}/3)`, 2.8);
        }
      } else {
        for (const s of environment.switches) {
          s.active = false;
        }
        this.switchesActivated = 0;
        this._emitSound('switch_error');
        this.alertText = 'RELAY SEQUENCE ERROR — RESET (1.PHARMACY -> 2.RADIOLOGY -> 3.ICU)';
        this.alertTimer = 2.4;
      }
    }

    _interactWithDoor(collisionSystem) {
      const door = this.nearbyDoor;
      if (!door) return;

      if (door.state === 'locked') {
        if (door.requiredKey && this.keysCollected.has(door.requiredKey)) {
          door.state = 'open';
          door.openAngle = door.orientation === 'h' ? -0.95 : 0.95;
          door.angle = door.openAngle;
          this.doorsUnlocked += 1;
          this.addScore(SCORE_VALUES.DOOR_UNLOCK);
          this._emitSound('door_unlock');
          this._spawnRipple(door.x, door.y, '#fbbf24');
          this._showToast(`DOOR UNLOCKED WITH ${door.requiredKeyName} (+${SCORE_VALUES.DOOR_UNLOCK})`, 3.0);
          return;
        }

        this._emitSound('door_locked');
        this.alertText = door.lockMessage || 'ACCESS DENIED — DOOR LOCKED';
        this.alertTimer = 1.6;
        return;
      }

      if (door.openAngle === undefined) {
        door.openAngle = door.angle || (door.orientation === 'h' ? -1.05 : 1.05);
      }

      if (door.state === 'closed') {
        door.state = 'open';
        door.angle = door.openAngle;
        this._emitSound('door_open');
      } else {
        const box =
          door.orientation === 'h'
            ? { x: door.x, y: door.y - 6, w: door.length, h: 12 }
            : { x: door.x - 6, y: door.y, w: 12, h: door.length };
        if (collisionSystem.overlapsBox(this, box, 4)) {
          this._emitSound('door_locked');
          this.alertText = 'STEP CLEAR OF DOORWAY';
          this.alertTimer = 1.0;
          return;
        }
        door.state = 'closed';
        door.angle = 0;
        this._emitSound('door_close');
      }
    }

    _checkAuxPowerUnlock(environment) {
      if (environment.level !== 5 || environment.auxPowerRestored) return;
      if (
        this.switchesActivated >= environment.switches.length &&
        this.keysCollected.has('key-fuse-final')
      ) {
        environment.auxPowerRestored = true;
        this.keysCollected.add('l5-aux-power');
        const controlDoor = environment.doors.find((d) => d.id === 'door-l5-control');
        if (controlDoor && controlDoor.state === 'locked') {
          controlDoor.state = 'open';
          controlDoor.openAngle = 0.95;
          controlDoor.angle = controlDoor.openAngle;
          this.doorsUnlocked += 1;
          this.addScore(SCORE_VALUES.DOOR_UNLOCK);
          this._emitSound('door_unlock');
          this._spawnRipple(controlDoor.x, controlDoor.y, '#00f5b8');
        }
        this._showToast('AUX POWER RESTORED — CONTROL VAULT (S-CENTER) UNLOCKED!', 4.2);
      }
    }

    _igniteGenerator(item, environment) {
      if (environment.powerRestored) {
        this._showToast('GENERATOR OVERLOADING — REACH EAST EXIT LIFT!', 2.2);
        return;
      }

      const allBreakers = this.switchesActivated >= environment.switches.length;
      const hasFuse = this.keysCollected.has('key-fuse');

      if (!allBreakers || !hasFuse) {
        this._emitSound('door_locked');
        this.alertText = `NEED 3 BREAKERS (${this.switchesActivated}/${environment.switches.length}) & POWER FUSE CORE`;
        this.alertTimer = 2.0;
        return;
      }

      environment.powerRestored = true;
      environment.overloadTimer = environment.overloadDuration;
      item.inspected = true;
      this.inspectedIds.add(item.id);
      this.keysCollected.add('generator-powered');
      this.addScore(SCORE_VALUES.GENERATOR_IGNITE);

      const exitDoor = environment.doors.find((d) => d.id === 'door-basement-exit');
      if (exitDoor && exitDoor.state === 'locked') {
        exitDoor.state = 'open';
        exitDoor.openAngle = 1.0;
        exitDoor.angle = exitDoor.openAngle;
        this.doorsUnlocked += 1;
        this.addScore(SCORE_VALUES.DOOR_UNLOCK);
      }

      // Boost hazard speeds slightly during overload sprint
      for (const h of environment.hazards) {
        h.speed *= 1.25;
      }

      this._spawnRipple(item.x, item.y, '#00f5b8');
      this._emitSound('generator');
      this._showToast(item.message, 4.5);
    }

    _applyDamage(amount, label) {
      this.health = Math.max(0, this.health - amount);
      this.damageTaken += amount;
      this.score = Math.max(0, this.score - SCORE_VALUES.DAMAGE_PENALTY);
      this.invulnTimer = 1.15;
      this.damageFlashTimer = 0.44;
      this._emitSound('damage');
      this.alertText = `${label} (-${amount} HP)`;
      this.alertTimer = 1.3;
      if (this.health === 0) {
        this.isDead = true;
      }
    }

    _checkShockZones(environment, elapsedTime) {
      if (!environment.shockZones || environment.shockZones.length === 0) return;

      for (const zone of environment.shockZones) {
        const cycle = ((elapsedTime + zone.phase) % zone.period) / zone.period;
        if (cycle < 0.68) continue;

        const closestX = Math.max(zone.x, Math.min(this.x, zone.x + zone.w));
        const closestY = Math.max(zone.y, Math.min(this.y, zone.y + zone.h));
        const dx = this.x - closestX;
        const dy = this.y - closestY;
        if (dx * dx + dy * dy < this.radius * this.radius && this.invulnTimer <= 0) {
          this._applyDamage(zone.damage, 'ELECTRICAL SHOCK');
          break;
        }
      }
    }

    _checkHazards(environment) {
      if (!environment.hazards || environment.hazards.length === 0) return;

      for (const hazard of environment.hazards) {
        const dx = this.x - hazard.x;
        const dy = this.y - hazard.y;
        const hitDist = this.radius + hazard.radius - 2;
        if (dx * dx + dy * dy < hitDist * hitDist && this.invulnTimer <= 0) {
          const dist = Math.hypot(dx, dy) || 1;
          this.vx = (dx / dist) * 260;
          this.vy = (dy / dist) * 260;
          this._applyDamage(hazard.damage, `${hazard.label} HIT`);
          break;
        }
      }
    }

    /**
     * Adds points to the player's current level score.
     * @param {number} points
     */
    addScore(points) {
      this.score = Math.max(0, this.score + points);
    }

    _spawnRipple(x, y, color = '#00f5b8') {
      this.fxRipples.push({
        x,
        y,
        radius: 10,
        maxRadius: 46,
        color,
        alpha: 0.95,
      });

      this.pendingParticles = this.pendingParticles || [];
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const speed = 28 + Math.random() * 44;
        this.pendingParticles.push({
          type: 'ember',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 8,
          radius: 1.8 + Math.random() * 1.6,
          color,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
        });
      }
    }

    _updateRipples(dt) {
      for (let i = this.fxRipples.length - 1; i >= 0; i--) {
        const r = this.fxRipples[i];
        r.radius += 95 * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.fxRipples.splice(i, 1);
        }
      }
    }

    _showToast(message, duration = 3.5) {
      this.toastMessage = message;
      this.toastTimer = duration;
    }

    _spawnFootstep() {
      const side = Math.sin(this.walkCycle) >= 0 ? 1 : -1;
      const perpAngle = this.facingAngle + Math.PI * 0.5;
      this.footsteps.push({
        x: this.x - Math.cos(this.facingAngle) * 5 + Math.cos(perpAngle) * side * 4.5,
        y: this.y - Math.sin(this.facingAngle) * 5 + Math.sin(perpAngle) * side * 4.5,
        radius: 2.5,
        alpha: 0.34,
      });

      this._emitSound('footstep', { sprinting: this.isSprinting });

      if (this.footsteps.length > 18) {
        this.footsteps.shift();
      }
    }

    _emitSound(name, meta) {
      this.onSound?.(name, meta);
    }

    _updateFootsteps(dt) {
      for (let i = this.footsteps.length - 1; i >= 0; i--) {
        const puff = this.footsteps[i];
        puff.radius += 7 * dt;
        puff.alpha -= 0.42 * dt;
        if (puff.alpha <= 0) {
          this.footsteps.splice(i, 1);
        }
      }
    }
  }

  LockedWard.Player = Player;
})();
