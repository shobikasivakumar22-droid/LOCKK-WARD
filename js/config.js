(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  /**
   * Central configuration and constants for Locked Ward.
   */
  LockedWard.CONFIG = Object.freeze({
    GAME_TITLE: 'LOCKED WARD',
    STORAGE_KEY: 'locked-ward-settings-v1',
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
    GAME_OVER: 'GAME_OVER',
  });
})();
