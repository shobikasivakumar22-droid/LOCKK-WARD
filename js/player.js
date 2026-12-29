(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  const SOLID_PROP_TYPES = new Set([
    'bed',
    'op-table',
    'desk',
    'cabinet',
    'table',
    'cart',
    'lab-bench',
    'rack',
    'cooler',
    'breaker',
  ]);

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
   * directional animations, stamina, and responsive door controls.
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

      // Interaction & prompt feedback
      this.nearbyDoor = null;
      this.interactionPrompt = '';
      this.alertTimer = 0;
      this.alertText = '';
    }

    /**
     * Advances movement, boundary collisions, directional animation, and controls.
     * @param {number} dt
     * @param {object} input
     * @param {{ x: number, y: number }} aimTarget
     * @param {object} environment
     */
    update(dt, input, aimTarget, environment) {
      const move = input.getMovementVector();
      this.isMoving = move.active;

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

      // Responsive acceleration & crisp braking
      const accelRate = move.active ? 18 : 22;
      const blend = 1 - Math.exp(-accelRate * dt);
      this.vx += (targetVx - this.vx) * blend;
      this.vy += (targetVy - this.vy) * blend;

      if (!move.active && Math.hypot(this.vx, this.vy) < 4) {
        this.vx = 0;
        this.vy = 0;
      }

      const colliders = this._collectColliders(environment);
      this.hitBoundary = false;

      // Axis-separated movement against hospital boundaries and colliders
      this.x += this.vx * dt;
      if (this._resolveCollisions(colliders, environment.outerBounds)) {
        this.vx = 0;
        this.hitBoundary = true;
      }

      this.y += this.vy * dt;
      if (this._resolveCollisions(colliders, environment.outerBounds)) {
        this.vy = 0;
        this.hitBoundary = true;
      }

      if (move.active) {
        this.moveAngle = Math.atan2(move.y, move.x);
      }

      // Smoothly rotate facing toward pointer or keyboard movement direction
      const targetAngle = input.pointer.active
        ? Math.atan2(aimTarget.y - this.y, aimTarget.x - this.x)
        : move.active
          ? this.moveAngle
          : this.facingAngle;

      const turnFactor = 1 - Math.exp(-20 * dt);
      this.facingAngle = lerpAngle(this.facingAngle, targetAngle, turnFactor);

      // Compute directional walk cycle, forward/backward stride sign, and lateral lean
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
      this._updateNearbyDoor(environment);

      if (this.alertTimer > 0) {
        this.alertTimer = Math.max(0, this.alertTimer - dt);
      }

      if (input.consumePress('KeyE') || input.consumePress('Space')) {
        this._interactWithDoor();
      }
    }

    _updateNearbyDoor(environment) {
      let closest = null;
      let closestDist = 54;

      for (const door of environment.doors) {
        const cx = door.orientation === 'h' ? door.x + door.length * 0.5 : door.x;
        const cy = door.orientation === 'h' ? door.y : door.y + door.length * 0.5;
        const dist = Math.hypot(this.x - cx, this.y - cy);
        if (dist < closestDist) {
          closestDist = dist;
          closest = door;
        }
      }

      this.nearbyDoor = closest;
      if (!closest) {
        this.interactionPrompt = '';
      } else if (closest.state === 'locked') {
        this.interactionPrompt = 'LOCKED DOOR — CLEARANCE REQUIRED';
      } else if (closest.state === 'closed') {
        this.interactionPrompt = '[E / SPACE] OPEN DOOR';
      } else {
        this.interactionPrompt = '[E / SPACE] CLOSE DOOR';
      }
    }

    _interactWithDoor() {
      const door = this.nearbyDoor;
      if (!door) return;

      if (door.state === 'locked') {
        this.alertText = 'ACCESS DENIED — DOOR LOCKED';
        this.alertTimer = 1.4;
        return;
      }

      if (door.openAngle === undefined) {
        door.openAngle = door.angle || (door.orientation === 'h' ? -1.05 : 1.05);
      }

      if (door.state === 'closed') {
        door.state = 'open';
        door.angle = door.openAngle;
      } else {
        // Avoid closing a door directly on top of the player
        const box =
          door.orientation === 'h'
            ? { x: door.x, y: door.y - 6, w: door.length, h: 12 }
            : { x: door.x - 6, y: door.y, w: 12, h: door.length };
        const closestX = Math.max(box.x, Math.min(this.x, box.x + box.w));
        const closestY = Math.max(box.y, Math.min(this.y, box.y + box.h));
        if (Math.hypot(this.x - closestX, this.y - closestY) < this.radius + 4) {
          this.alertText = 'STEP CLEAR OF DOORWAY';
          this.alertTimer = 1.0;
          return;
        }
        door.state = 'closed';
        door.angle = 0;
      }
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

      if (this.footsteps.length > 18) {
        this.footsteps.shift();
      }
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

    _collectColliders(environment) {
      const boxes = [...environment.walls];

      for (const door of environment.doors) {
        if (door.state !== 'locked' && door.state !== 'closed') continue;
        if (door.orientation === 'h') {
          boxes.push({ x: door.x, y: door.y - 5, w: door.length, h: 10 });
        } else {
          boxes.push({ x: door.x - 5, y: door.y, w: 10, h: door.length });
        }
      }

      for (const prop of environment.props) {
        if (SOLID_PROP_TYPES.has(prop.type) && prop.w && prop.h) {
          boxes.push({ x: prop.x, y: prop.y, w: prop.w, h: prop.h });
        }
      }

      return boxes;
    }

    /**
     * Resolves outer boundary clamping and solid AABB collisions.
     * @returns {boolean} True if any boundary or obstacle stopped movement.
     */
    _resolveCollisions(boxes, bounds) {
      let collided = false;

      const minX = bounds.x + this.radius;
      const maxX = bounds.x + bounds.width - this.radius;
      const minY = bounds.y + this.radius;
      const maxY = bounds.y + bounds.height - this.radius;

      if (this.x < minX) {
        this.x = minX;
        collided = true;
      } else if (this.x > maxX) {
        this.x = maxX;
        collided = true;
      }

      if (this.y < minY) {
        this.y = minY;
        collided = true;
      } else if (this.y > maxY) {
        this.y = maxY;
        collided = true;
      }

      for (const box of boxes) {
        const closestX = Math.max(box.x, Math.min(this.x, box.x + box.w));
        const closestY = Math.max(box.y, Math.min(this.y, box.y + box.h));
        const dx = this.x - closestX;
        const dy = this.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < this.radius * this.radius) {
          collided = true;
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = this.radius - dist;
            this.x += (dx / dist) * overlap;
            this.y += (dy / dist) * overlap;
          } else {
            const leftPen = this.x - box.x;
            const rightPen = box.x + box.w - this.x;
            const topPen = this.y - box.y;
            const bottomPen = box.y + box.h - this.y;
            const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
            if (minPen === leftPen) this.x = box.x - this.radius;
            else if (minPen === rightPen) this.x = box.x + box.w + this.radius;
            else if (minPen === topPen) this.y = box.y - this.radius;
            else this.y = box.y + box.h + this.radius;
          }
        }
      }

      return collided;
    }
  }

  LockedWard.Player = Player;
})();
