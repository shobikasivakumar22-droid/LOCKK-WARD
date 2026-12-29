(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  const SOLID_RECT_PROPS = new Set([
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
    'mri-scanner',
    'cryo-tank',
    'generator',
    'transformer',
    'coolant-tank',
  ]);

  const SOLID_CIRCLE_PROPS = new Map([
    ['chair', 13],
    ['iv-stand', 10],
    ['wheelchair', 15],
    ['extinguisher', 8],
  ]);

  /**
   * 2D collision engine supporting outer bounds, axis-aligned walls/obstacles,
   * circular props, and oriented door-leaf capsules with smooth sliding.
   */
  class CollisionSystem {
    /**
     * Collects all active static and dynamic colliders from the hospital environment.
     * @param {object} environment
     * @returns {{ boxes: Array<object>, circles: Array<object>, capsules: Array<object> }}
     */
    collectEnvironmentColliders(environment) {
      const boxes = [...environment.walls];
      const circles = [];
      const capsules = [];

      for (const door of environment.doors) {
        if (door.state === 'locked' || door.state === 'closed') {
          if (door.orientation === 'h') {
            boxes.push({ x: door.x, y: door.y - 5, w: door.length, h: 10 });
          } else {
            boxes.push({ x: door.x - 5, y: door.y, w: 10, h: door.length });
          }
        } else {
          // Physical collision against open/ajar swinging door leaf
          const baseAngle = door.orientation === 'h' ? 0 : Math.PI * 0.5;
          const leafAngle = baseAngle + (door.angle ?? 0);
          capsules.push({
            ax: door.x,
            ay: door.y,
            bx: door.x + Math.cos(leafAngle) * door.length,
            by: door.y + Math.sin(leafAngle) * door.length,
            radius: 4,
          });
        }
      }

      for (const prop of environment.props) {
        if (SOLID_RECT_PROPS.has(prop.type) && prop.w && prop.h) {
          boxes.push({ x: prop.x, y: prop.y, w: prop.w, h: prop.h });
        } else if (prop.type === 'waiting-row' && prop.count > 0) {
          boxes.push({
            x: prop.x,
            y: prop.y,
            w: (prop.count - 1) * 32 + 24,
            h: 24,
          });
        } else if (SOLID_CIRCLE_PROPS.has(prop.type)) {
          circles.push({
            x: prop.x,
            y: prop.y,
            r: prop.r ?? SOLID_CIRCLE_PROPS.get(prop.type),
          });
        }
      }

      return { boxes, circles, capsules };
    }

    /**
     * Moves a circular entity smoothly with sub-stepping, iterative push-out,
     * and tangent velocity projection so it slides cleanly without clipping.
     * @param {{ x: number, y: number, vx: number, vy: number, radius: number }} entity
     * @param {number} dt
     * @param {object} environment
     * @returns {{ collided: boolean }}
     */
    moveAndSlide(entity, dt, environment) {
      const colliders = this.collectEnvironmentColliders(environment);
      const totalDx = entity.vx * dt;
      const totalDy = entity.vy * dt;
      const moveDist = Math.hypot(totalDx, totalDy);

      const maxStep = Math.max(4, entity.radius * 0.45);
      const steps = Math.max(1, Math.ceil(moveDist / maxStep));
      const stepDx = totalDx / steps;
      const stepDy = totalDy / steps;

      let collided = false;

      for (let s = 0; s < steps; s++) {
        entity.x += stepDx;
        entity.y += stepDy;

        for (let iter = 0; iter < 3; iter++) {
          let stepHit = false;

          if (this._clampToBounds(entity, environment.outerBounds)) {
            stepHit = true;
          }

          for (const box of colliders.boxes) {
            if (this._resolveCircleBox(entity, box)) {
              stepHit = true;
            }
          }

          for (const circle of colliders.circles) {
            if (this._resolveCircleCircle(entity, circle)) {
              stepHit = true;
            }
          }

          for (const capsule of colliders.capsules) {
            if (this._resolveCircleCapsule(entity, capsule)) {
              stepHit = true;
            }
          }

          if (stepHit) {
            collided = true;
          } else {
            break;
          }
        }
      }

      return { collided };
    }

    /**
     * Checks if a circular entity currently overlaps a specific box.
     * @param {{ x: number, y: number, radius: number }} entity
     * @param {{ x: number, y: number, w: number, h: number }} box
     * @param {number} [padding=0]
     * @returns {boolean}
     */
    overlapsBox(entity, box, padding = 0) {
      const closestX = Math.max(box.x, Math.min(entity.x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(entity.y, box.y + box.h));
      const r = entity.radius + padding;
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      return dx * dx + dy * dy < r * r;
    }

    _projectVelocity(entity, nx, ny) {
      const vn = entity.vx * nx + entity.vy * ny;
      if (vn < 0) {
        entity.vx -= vn * nx;
        entity.vy -= vn * ny;
      }
    }

    _clampToBounds(entity, bounds) {
      let hit = false;
      const minX = bounds.x + entity.radius;
      const maxX = bounds.x + bounds.width - entity.radius;
      const minY = bounds.y + entity.radius;
      const maxY = bounds.y + bounds.height - entity.radius;

      if (entity.x < minX) {
        entity.x = minX;
        this._projectVelocity(entity, 1, 0);
        hit = true;
      } else if (entity.x > maxX) {
        entity.x = maxX;
        this._projectVelocity(entity, -1, 0);
        hit = true;
      }

      if (entity.y < minY) {
        entity.y = minY;
        this._projectVelocity(entity, 0, 1);
        hit = true;
      } else if (entity.y > maxY) {
        entity.y = maxY;
        this._projectVelocity(entity, 0, -1);
        hit = true;
      }

      return hit;
    }

    _resolveCircleBox(entity, box) {
      const closestX = Math.max(box.x, Math.min(entity.x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(entity.y, box.y + box.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq >= entity.radius * entity.radius) {
        return false;
      }

      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = entity.radius - dist;
        entity.x += nx * overlap;
        entity.y += ny * overlap;
        this._projectVelocity(entity, nx, ny);
        return true;
      }

      // Fallback when center lies inside the rectangle
      const leftPen = entity.x - box.x;
      const rightPen = box.x + box.w - entity.x;
      const topPen = entity.y - box.y;
      const bottomPen = box.y + box.h - entity.y;
      const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

      if (minPen === leftPen) {
        entity.x = box.x - entity.radius;
        this._projectVelocity(entity, -1, 0);
      } else if (minPen === rightPen) {
        entity.x = box.x + box.w + entity.radius;
        this._projectVelocity(entity, 1, 0);
      } else if (minPen === topPen) {
        entity.y = box.y - entity.radius;
        this._projectVelocity(entity, 0, -1);
      } else {
        entity.y = box.y + box.h + entity.radius;
        this._projectVelocity(entity, 0, 1);
      }

      return true;
    }

    _resolveCircleCircle(entity, obstacle) {
      const dx = entity.x - obstacle.x;
      const dy = entity.y - obstacle.y;
      const minDist = entity.radius + obstacle.r;
      const distSq = dx * dx + dy * dy;

      if (distSq >= minDist * minDist) {
        return false;
      }

      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;
      entity.x += nx * overlap;
      entity.y += ny * overlap;
      this._projectVelocity(entity, nx, ny);
      return true;
    }

    _resolveCircleCapsule(entity, capsule) {
      const abx = capsule.bx - capsule.ax;
      const aby = capsule.by - capsule.ay;
      const abLenSq = abx * abx + aby * aby || 1;
      const t = Math.max(
        0,
        Math.min(1, ((entity.x - capsule.ax) * abx + (entity.y - capsule.ay) * aby) / abLenSq)
      );

      const closestX = capsule.ax + abx * t;
      const closestY = capsule.ay + aby * t;
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const minDist = entity.radius + capsule.radius;
      const distSq = dx * dx + dy * dy;

      if (distSq >= minDist * minDist) {
        return false;
      }

      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;
      entity.x += nx * overlap;
      entity.y += ny * overlap;
      this._projectVelocity(entity, nx, ny);
      return true;
    }
  }

  LockedWard.CollisionSystem = CollisionSystem;
})();
