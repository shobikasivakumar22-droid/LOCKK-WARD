(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  /**
   * Central configuration, difficulty progression, and scoring constants for Locked Ward.
   */
  LockedWard.CONFIG = Object.freeze({
    GAME_TITLE: 'LOCKED WARD',
    STORAGE_KEY: 'locked-ward-settings-v1',
    PROGRESS_KEY: 'locked-ward-progress-v1',
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    MAX_DELTA_TIME: 0.05,
    TILE_SIZE: 64,
    DUST_PARTICLE_COUNT: 36,
    DEFAULT_SETTINGS: Object.freeze({
      scanlines: true,
      flicker: true,
      flashlightIntensity: 1,
      masterVolume: 0.8,
      muted: false,
      touchControls: null,
    }),
    SCORE_VALUES: Object.freeze({
      KEY_PICKUP: 250,
      BATTERY_PICKUP: 100,
      HIDDEN_PICKUP: 300,
      INSPECT_CLUE: 150,
      SWITCH_ACTIVATE: 200,
      DOOR_UNLOCK: 300,
      GENERATOR_IGNITE: 500,
      PUZZLE_SOLVE: 500,
      DAMAGE_PENALTY: 75,
    }),
    LEVEL_RULES: Object.freeze({
      1: Object.freeze({ parTime: 90, timeLimit: null, batteryDrain: 0.9, hazardScale: 1.0, clearBonus: 500 }),
      2: Object.freeze({ parTime: 120, timeLimit: 180, batteryDrain: 1.1, hazardScale: 1.0, clearBonus: 1000 }),
      3: Object.freeze({ parTime: 150, timeLimit: 210, batteryDrain: 1.2, hazardScale: 1.05, clearBonus: 1500 }),
      4: Object.freeze({ parTime: 150, timeLimit: 150, batteryDrain: 1.3, hazardScale: 1.1, clearBonus: 2000 }),
      5: Object.freeze({ parTime: 180, timeLimit: 180, batteryDrain: 1.4, hazardScale: 1.18, clearBonus: 2500 }),
    }),
    PALETTE: Object.freeze({
      VOID: '#060808',
      FLOOR_BASE: '#0e1513',
      FLOOR_ALT: '#111a17',
      FLOOR_GRID: 'rgba(143, 179, 162, 0.055)',
      WALL_FILL: '#17221e',
      WALL_STROKE: '#293c35',
      DOOR_METAL: '#27302d',
      DOOR_LOCKED: '#b53232',
      WINDOW_LIGHT: 'rgba(155, 196, 178, 0.09)',
      CLINICAL_GLOW: '#8fb3a2',
      PLAYER_MARKER: '#cfe3d9',
      DUST: 'rgba(195, 220, 208, 0.28)',
    }),
  });

  LockedWard.GAME_STATES = Object.freeze({
    TITLE: 'TITLE',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    VICTORY: 'VICTORY',
    GAME_OVER: 'GAME_OVER',
  });
})();
