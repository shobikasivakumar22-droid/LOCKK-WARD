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
   * 2D player controller handling directional movement, walk animation state, and hospital collisions.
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
      this.sprintSpeed = 275;
      this.facingAngle = 0;
      this.moveAngle = 0;
      this.isMoving = false;
      this.isSprinting = false;
      this.walkCycle = 0;
      this.stepTimer = 0;
      this.footsteps = [];
    }

    /**
     * Advances movement, animation cycle, footsteps, and collision resolution.
     * @param {number} dt
     * @param {object} input
     * @param {{ x: number, y: number }} aimTarget
     * @param {object} environment
     */
    update(dt, input, aimTarget, environment) {
      let moveX = 0;
      let moveY = 0;

      if (input.isDown('KeyW') || input.isDown('ArrowUp')) moveY -= 1;
      if (input.isDown('KeyS') || input.isDown('ArrowDown')) moveY += 1;
      if (input.isDown('KeyA') || input.isDown('ArrowLeft')) moveX -= 1;
      if (input.isDown('KeyD') || input.isDown('ArrowRight')) moveX += 1;

      const inputLen = Math.hypot(moveX, moveY);
      this.isMoving = inputLen > 0;
      this.isSprinting = this.isMoving && (input.isDown('ShiftLeft') || input.isDown('ShiftRight'));

      const targetSpeed = this.isSprinting ? this.sprintSpeed : this.walkSpeed;
      const targetVx = inputLen > 0 ? (moveX / inputLen) * targetSpeed : 0;
      const targetVy = inputLen > 0 ? (moveY / inputLen) * targetSpeed : 0;

      // Smooth acceleration and crisp stopping
      const blend = 1 - Math.exp(-18 * dt);
      this.vx += (targetVx - this.vx) * blend;
      this.vy += (targetVy - this.vy) * blend;

      const speed = Math.hypot(this.vx, this.vy);
      if (speed < 4 && !this.isMoving) {
        this.vx = 0;
        this.vy = 0;
      }

      const colliders = this._collectColliders(environment);

      // Axis-separated movement for smooth wall sliding
      this.x += this.vx * dt;
      this._resolveCollisions(colliders, environment.outerBounds);

      this.y += this.vy * dt;
      this._resolveCollisions(colliders, environment.outerBounds);

      if (this.isMoving) {
        this.moveAngle = Math.atan2(moveY, moveX);
      }

      // Face toward mouse pointer when active, otherwise face movement direction
      if (input.pointer.active) {
        this.facingAngle = Math.atan2(aimTarget.y - this.y, aimTarget.x - this.x);
      } else if (this.isMoving) {
        this.facingAngle = this.moveAngle;
      }

      // Advance walk animation proportional to ground speed
      const actualSpeed = Math.hypot(this.vx, this.vy);
      if (actualSpeed > 10) {
        const rate = this.isSprinting ? 14.5 : 10.5;
        this.walkCycle += (actualSpeed / this.walkSpeed) * rate * dt;

        this.stepTimer += dt * (this.isSprinting ? 1.45 : 1);
        if (this.stepTimer >= 0.28) {
          this.stepTimer = 0;
          this._spawnFootstep();
        }
      } else {
        // Settle stride smoothly toward neutral stance when standing still
        this.walkCycle *= Math.max(0, 1 - 10 * dt);
        this.stepTimer = 0.14;
      }

      this._updateFootsteps(dt);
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
        if (door.state !== 'locked') continue;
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

    _resolveCollisions(boxes, bounds) {
      // Clamp to outer hospital bounds
      const minX = bounds.x + this.radius;
      const maxX = bounds.x + bounds.width - this.radius;
      const minY = bounds.y + this.radius;
      const maxY = bounds.y + bounds.height - this.radius;

      if (this.x < minX) this.x = minX;
      if (this.x > maxX) this.x = maxX;
      if (this.y < minY) this.y = minY;
      if (this.y > maxY) this.y = maxY;

      // Circle vs AABB push-out
      for (const box of boxes) {
        const closestX = Math.max(box.x, Math.min(this.x, box.x + box.w));
        const closestY = Math.max(box.y, Math.min(this.y, box.y + box.h));
        const dx = this.x - closestX;
        const dy = this.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < this.radius * this.radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = this.radius - dist;
            this.x += (dx / dist) * overlap;
            this.y += (dy / dist) * overlap;
          } else {
            // Fallback push along shallowest axis if center is inside box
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
    }
  }

  LockedWard.Player = Player;
})();
