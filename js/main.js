(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES, Game } = LockedWard;

  const PANEL_META = {
    'panel-instruction': { eyebrow: 'SURVIVAL BRIEFING', title: 'INSTRUCTION' },
    'panel-settings': { eyebrow: 'SYSTEM CALIBRATION', title: 'SETTINGS' },
    'panel-credits': { eyebrow: 'PERSONNEL ARCHIVE', title: 'CREDITS' },
  };

  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!raw) return { ...CONFIG.DEFAULT_SETTINGS };
      return { ...CONFIG.DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...CONFIG.DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = String(Math.floor(total / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  /**
   * Application entry point for Locked Ward.
   */
  function bootstrap() {
    const gameShell = document.getElementById('game-shell');
    const canvas = document.getElementById('game-canvas');
    const scanlinesEl = document.getElementById('fx-scanlines');
    const hud = document.getElementById('hud');
    const hudStatus = document.getElementById('hud-status');
    const hudFps = document.getElementById('hud-fps');
    const hudStaminaFill = document.getElementById('hud-stamina-fill');
    const missionHud = document.getElementById('mission-hud');
    const hudObjective = document.getElementById('hud-objective');
    const hudTutorial = document.getElementById('hud-tutorial');
    const hudToast = document.getElementById('hud-toast');
    const keyBadgeLab = document.getElementById('key-badge-lab');
    const keyBadgeExit = document.getElementById('key-badge-exit');

    const titleScreen = document.getElementById('title-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const completeScreen = document.getElementById('level-complete-screen');

    const statTime = document.getElementById('stat-time');
    const statKeys = document.getElementById('stat-keys');
    const statDoors = document.getElementById('stat-doors');
    const statClues = document.getElementById('stat-clues');

    const playButton = document.getElementById('btn-play');
    const pauseButton = document.getElementById('btn-pause');
    const resumeButton = document.getElementById('btn-resume');
    const restartButton = document.getElementById('btn-restart');
    const replayButton = document.getElementById('btn-replay');
    const completeMenuButton = document.getElementById('btn-complete-menu');

    const menuModal = document.getElementById('menu-modal');
    const menuModalEyebrow = document.getElementById('menu-modal-eyebrow');
    const menuModalTitle = document.getElementById('menu-modal-title');
    const closePanelButton = document.getElementById('btn-close-panel');
    const panelButtons = document.querySelectorAll('[data-panel]');
    const panelBodies = document.querySelectorAll('.panel-body');

    const scanlinesToggle = document.getElementById('setting-scanlines');
    const flickerToggle = document.getElementById('setting-flicker');
    const flashlightSlider = document.getElementById('setting-flashlight');
    const flashlightValue = document.getElementById('setting-flashlight-value');
    const volumeSlider = document.getElementById('setting-volume');
    const volumeValue = document.getElementById('setting-volume-value');
    const resetSettingsButton = document.getElementById('btn-reset-settings');

    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Missing #game-canvas element.');
    }

    let isEntering = false;
    let activePanelId = null;
    let settings = loadSettings();
    let activeRoomName = 'ABANDONED ENTRANCE';

    const closePanel = () => {
      activePanelId = null;
      menuModal?.classList.add('hidden');
      panelBodies.forEach((panel) => panel.classList.add('hidden'));
    };

    const openPanel = (panelId) => {
      const meta = PANEL_META[panelId];
      if (!meta) return;

      activePanelId = panelId;
      if (menuModalEyebrow) menuModalEyebrow.textContent = meta.eyebrow;
      if (menuModalTitle) menuModalTitle.textContent = meta.title;

      panelBodies.forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== panelId);
      });
      menuModal?.classList.remove('hidden');
    };

    const syncUi = (mode) => {
      if (mode === GAME_STATES.TITLE) {
        isEntering = false;
        titleScreen?.classList.remove('is-entering');
      } else {
        closePanel();
      }

      titleScreen?.classList.toggle('hidden', mode !== GAME_STATES.TITLE);
      pauseScreen?.classList.toggle('hidden', mode !== GAME_STATES.PAUSED);
      completeScreen?.classList.toggle('hidden', mode !== GAME_STATES.LEVEL_COMPLETE);
      hud?.classList.toggle('hidden', mode === GAME_STATES.TITLE || mode === GAME_STATES.LEVEL_COMPLETE);
      missionHud?.classList.toggle('hidden', mode !== GAME_STATES.PLAYING);

      if (mode !== GAME_STATES.PLAYING) {
        hudToast?.classList.add('hidden');
      }

      if (hudStatus) {
        hudStatus.textContent = mode === GAME_STATES.PAUSED ? 'PAUSED' : activeRoomName;
      }
    };

    const game = new Game(canvas, {
      onStateChange: syncUi,
      onRoomChange: (roomName) => {
        activeRoomName = roomName;
        if (hudStatus && game.state.mode === GAME_STATES.PLAYING) {
          hudStatus.textContent = roomName;
        }
      },
      onStaminaUpdate: (stamina, exhausted) => {
        if (!hudStaminaFill) return;
        hudStaminaFill.style.width = `${Math.round(stamina)}%`;
        hudStaminaFill.classList.toggle('is-exhausted', exhausted);
      },
      onProgressUpdate: ({ objective, tutorial, hasLabKey, hasExitKey, toast }) => {
        if (hudObjective) hudObjective.textContent = objective;
        if (hudTutorial) hudTutorial.textContent = tutorial;
        keyBadgeLab?.classList.toggle('is-collected', hasLabKey);
        keyBadgeExit?.classList.toggle('is-collected', hasExitKey);
        if (hudToast) {
          hudToast.classList.toggle('hidden', !toast);
          if (toast) hudToast.textContent = toast;
        }
      },
      onLevelComplete: (summary) => {
        if (statTime) statTime.textContent = formatTime(summary.playTime);
        if (statKeys) statKeys.textContent = `${summary.keysFound} / ${summary.totalKeys}`;
        if (statDoors) statDoors.textContent = String(summary.doorsUnlocked);
        if (statClues) statClues.textContent = `${summary.cluesInspected} / ${summary.totalClues}`;
      },
      onFpsUpdate: (fps) => {
        if (hudFps) {
          hudFps.textContent = `${fps} FPS`;
        }
      },
    });

    const applySettings = (nextSettings) => {
      settings = { ...nextSettings };
      saveSettings(settings);
      game.updateSettings(settings);

      scanlinesEl?.classList.toggle('hidden', !settings.scanlines);
      gameShell?.classList.toggle('no-flicker', !settings.flicker);

      if (scanlinesToggle instanceof HTMLInputElement) {
        scanlinesToggle.checked = settings.scanlines;
      }
      if (flickerToggle instanceof HTMLInputElement) {
        flickerToggle.checked = settings.flicker;
      }
      if (flashlightSlider instanceof HTMLInputElement) {
        flashlightSlider.value = String(Math.round(settings.flashlightIntensity * 100));
      }
      if (flashlightValue) {
        flashlightValue.textContent = `${Math.round(settings.flashlightIntensity * 100)}%`;
      }
      if (volumeSlider instanceof HTMLInputElement) {
        volumeSlider.value = String(Math.round(settings.masterVolume * 100));
      }
      if (volumeValue) {
        volumeValue.textContent = `${Math.round(settings.masterVolume * 100)}%`;
      }
    };

    const enterWard = () => {
      if (isEntering || activePanelId || game.state.mode !== GAME_STATES.TITLE) return;
      isEntering = true;
      titleScreen?.classList.add('is-entering');
      window.setTimeout(() => {
        game.start();
      }, 360);
    };

    playButton?.addEventListener('click', enterWard);
    pauseButton?.addEventListener('click', () => game.togglePause());
    resumeButton?.addEventListener('click', () => game.togglePause());
    restartButton?.addEventListener('click', () => game.reset());
    replayButton?.addEventListener('click', () => game.replayLevel());
    completeMenuButton?.addEventListener('click', () => game.reset());

    panelButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const panelId = button.getAttribute('data-panel');
        if (panelId) openPanel(panelId);
      });
    });

    closePanelButton?.addEventListener('click', closePanel);
    menuModal?.addEventListener('click', (event) => {
      if (event.target === menuModal) {
        closePanel();
      }
    });

    scanlinesToggle?.addEventListener('change', () => {
      if (scanlinesToggle instanceof HTMLInputElement) {
        applySettings({ ...settings, scanlines: scanlinesToggle.checked });
      }
    });

    flickerToggle?.addEventListener('change', () => {
      if (flickerToggle instanceof HTMLInputElement) {
        applySettings({ ...settings, flicker: flickerToggle.checked });
      }
    });

    flashlightSlider?.addEventListener('input', () => {
      if (flashlightSlider instanceof HTMLInputElement) {
        applySettings({ ...settings, flashlightIntensity: Number(flashlightSlider.value) / 100 });
      }
    });

    volumeSlider?.addEventListener('input', () => {
      if (volumeSlider instanceof HTMLInputElement) {
        applySettings({ ...settings, masterVolume: Number(volumeSlider.value) / 100 });
      }
    });

    resetSettingsButton?.addEventListener('click', () => {
      applySettings({ ...CONFIG.DEFAULT_SETTINGS });
    });

    window.addEventListener('keydown', (event) => {
      if (event.code === 'Escape' && activePanelId) {
        closePanel();
        return;
      }

      if (
        event.code === 'Enter' &&
        !event.repeat &&
        !activePanelId &&
        game.state.mode === GAME_STATES.TITLE &&
        !(document.activeElement instanceof HTMLButtonElement && document.activeElement.hasAttribute('data-panel'))
      ) {
        event.preventDefault();
        enterWard();
      }
    });

    applySettings(settings);
    game.init();
  }

  window.addEventListener('DOMContentLoaded', bootstrap);
})();
