'use strict';

/**
 * Locked Ward - Phase 18: Non-Graphic Horror Enemy Encounters
 * Implements predictable patrol/alert AI, stealth via flashlight toggle,
 * wall collision resolution, clear warning indicators, and balanced scaling.
 */

const SECTOR_ENEMIES = {
  1: [], // Level 1 remains safe for tutorial & exploration
  2: [
    {
      id: 'e2-watcher-1',
      name: 'Ward Phantom',
      x: 620,
      y: 160,
      speed: 82,
      chaseSpeed: 112,
      detectRadius: 175,
      waypoints: [
        { x: 470, y: 160 },
        { x: 770, y: 160 },
        { x: 770, y: 560 },
        { x: 470, y: 560 },
      ],
    },
  ],
  3: [
    {
      id: 'e3-watcher-1',
      name: 'Theatre Stalker',
      x: 620,
      y: 350,
      speed: 96,
      chaseSpeed: 126,
      detectRadius: 185,
      waypoints: [
        { x: 450, y: 120 },
        { x: 780, y: 120 },
        { x: 780, y: 580 },
        { x: 450, y: 580 },
      ],
    },
  ],
  4: [
    {
      id: 'e4-watcher-1',
      name: 'Lab Shade',
      x: 615,
      y: 260,
      speed: 98,
      chaseSpeed: 128,
      detectRadius: 180,
      waypoints: [
        { x: 430, y: 240 },
        { x: 615, y: 240 },
        { x: 615, y: 460 },
        { x: 790, y: 460 },
      ],
    },
    {
      id: 'e4-watcher-2',
      name: 'Core Sentinel',
      x: 1050,
      y: 240,
      speed: 100,
      chaseSpeed: 130,
      detectRadius: 175,
      waypoints: [
        { x: 920, y: 220 },
        { x: 1100, y: 220 },
        { x: 1100, y: 490 },
        { x: 920, y: 490 },
      ],
    },
  ],
  5: [
    {
      id: 'e5-watcher-1',
      name: 'Turbine Wraith',
      x: 600,
      y: 360,
      speed: 108,
      chaseSpeed: 138,
      detectRadius: 190,
      waypoints: [
        { x: 440, y: 260 },
        { x: 790, y: 260 },
        { x: 790, y: 450 },
        { x: 440, y: 450 },
      ],
    },
    {
      id: 'e5-watcher-2',
      name: 'Grid Sentinel',
      x: 1040,
      y: 240,
      speed: 110,
      chaseSpeed: 140,
      detectRadius: 185,
      waypoints: [
        { x: 910, y: 210 },
        { x: 1110, y: 210 },
        { x: 1110, y: 490 },
        { x: 910, y: 490 },
      ],
    },
  ],
};

class EnemyManager {
  /**
   * @param {number} levelId
   */
  constructor(levelId) {
    this.levelId = levelId;
    this.enemies = (SECTOR_ENEMIES[levelId] || []).map((cfg) => ({
      ...cfg,
      radius: 17,
      waypointIdx: 0,
      state: 'PATROL', // 'PATROL' | 'ALERT' | 'STAGGER'
      staggerTimer: 0,
      alertSounded: false,
    }));
  }

  /**
   * Update enemy patrol/chase AI and check player contact.
   * @param {number} dt
   * @param {object} player
   * @param {Array} solids
   * @param {{ onHit?: (enemy: object) => void, onAlert?: (enemy: object) => void }} callbacks
   */
  update(dt, player, solids, callbacks = {}) {
    const { Collision } = window.LockedWardEngine;
    let anyAlert = false;

    for (const enemy of this.enemies) {
      if (enemy.staggerTimer > 0) {
        enemy.staggerTimer = Math.max(0, enemy.staggerTimer - dt);
        if (enemy.staggerTimer <= 0) {
          enemy.state = 'PATROL';
        }
        continue;
      }

      const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
      // Turning off flashlight shrinks detection radius for stealth
      const effectiveDetect = player.flashlightOn
        ? enemy.detectRadius
        : enemy.detectRadius * 0.65;

      if (distToPlayer <= effectiveDetect) {
        if (enemy.state !== 'ALERT') {
          enemy.state = 'ALERT';
          if (!enemy.alertSounded && callbacks.onAlert) {
            enemy.alertSounded = true;
            callbacks.onAlert(enemy);
          }
        }
      } else if (enemy.state === 'ALERT' && distToPlayer > enemy.detectRadius * 1.45) {
        enemy.state = 'PATROL';
        enemy.alertSounded = false;
      }

      if (enemy.state === 'ALERT') {
        anyAlert = true;
      }

      let targetX = enemy.x;
      let targetY = enemy.y;
      let moveSpeed = enemy.speed;

      if (enemy.state === 'ALERT') {
        targetX = player.x;
        targetY = player.y;
        moveSpeed = enemy.chaseSpeed;
      } else if (enemy.waypoints && enemy.waypoints.length) {
        const wp = enemy.waypoints[enemy.waypointIdx];
        targetX = wp.x;
        targetY = wp.y;
        if (Math.hypot(targetX - enemy.x, targetY - enemy.y) < 12) {
          enemy.waypointIdx = (enemy.waypointIdx + 1) % enemy.waypoints.length;
        }
      }

      const dx = targetX - enemy.x;
      const dy = targetY - enemy.y;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        const vx = (dx / len) * moveSpeed * dt;
        const vy = (dy / len) * moveSpeed * dt;
        Collision.moveCircleWithCollisions(enemy, vx, vy, solids);
      }

      if (distToPlayer < player.radius + enemy.radius) {
        enemy.state = 'STAGGER';
        enemy.staggerTimer = 1.3;
        if (callbacks.onHit) {
          callbacks.onHit(enemy);
        }
      }
    }

    return anyAlert;
  }

  /**
   * Render non-graphic shadow entities and clear warning indicators.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   * @param {boolean} playerFlashlightOn
   */
  render(ctx, elapsedTime, playerFlashlightOn) {
    for (const enemy of this.enemies) {
      const isAlert = enemy.state === 'ALERT';
      const isStagger = enemy.state === 'STAGGER';
      const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * (isAlert ? 10 : 4));
      const detectR = playerFlashlightOn
        ? enemy.detectRadius
        : enemy.detectRadius * 0.65;

      ctx.save();

      // Detection / warning perimeter ring
      ctx.strokeStyle = isAlert
        ? `rgba(239, 68, 68, ${(0.28 * pulse).toFixed(2)})`
        : 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = isAlert ? 2 : 1;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, detectR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shadowy aura
      const aura = ctx.createRadialGradient(
        enemy.x,
        enemy.y,
        4,
        enemy.x,
        enemy.y,
        enemy.radius * 2.1
      );
      aura.addColorStop(
        0,
        isAlert ? 'rgba(153, 27, 27, 0.55)' : 'rgba(15, 23, 42, 0.65)'
      );
      aura.addColorStop(1, 'rgba(2, 4, 6, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Non-graphic shadow silhouette body
      ctx.globalAlpha = isStagger ? 0.45 : 0.92;
      ctx.fillStyle = '#090d12';
      ctx.strokeStyle = isAlert ? '#ef4444' : '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing eyes
      ctx.fillStyle = isAlert ? '#ef4444' : '#5eead4';
      ctx.fillRect(enemy.x - 6, enemy.y - 4, 4, 4);
      ctx.fillRect(enemy.x + 2, enemy.y - 4, 4, 4);

      // Clear [!] warning indicator above alerted enemy
      if (isAlert) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ef4444';
        ctx.font = '700 16px "Share Tech Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('! ALERT !', enemy.x, enemy.y - enemy.radius - 10);
      }

      ctx.restore();
    }
  }
}

window.EnemyManager = EnemyManager;
