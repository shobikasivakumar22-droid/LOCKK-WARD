(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG, GAME_STATES, ProgressStorage, Game } = LockedWard;

  const PANEL_META = {
    'panel-levels': { eyebrow: 'DEPLOYMENT TERMINAL', title: 'SELECT SECTOR' },
    'panel-instruction': { eyebrow: 'SURVIVAL BRIEFING', title: 'INSTRUCTION' },
    'panel-settings': { eyebrow: 'SYSTEM CALIBRATION', title: 'SETTINGS' },
    'panel-credits': { eyebrow: 'PERSONNEL ARCHIVE', title: 'CREDITS' },
  };

  const SECTOR_PREVIEWS = {
    1: {
      badge: 'SECTOR 01 · ABANDONED ENTRANCE',
      threat: 'THREAT: LOW',
      desc: 'Explore the sealed Reception wing, recover keycards, and unlock the Extraction Airlock.',
      tags: ['KEYCARDS', 'FLASHLIGHT', 'TUTORIAL'],
    },
    2: {
      badge: 'SECTOR 02 · DARK CORRIDOR',
      threat: 'THREAT: ELEVATED',
      desc: 'Slip past crimson Stalkers & voltage arcs across blackout hallways and rotating emergency sirens.',
      tags: ['STALKERS', 'BACKUP POWER', '3 KEYS'],
    },
    3: {
      badge: 'SECTOR 03 · MEDICAL WARD',
      threat: 'THREAT: HIGH',
      desc: 'Flip bio-relays in order, sweep dark corners for hidden samples, and crack the 3-digit Bio-Lock.',
      tags: ['ORDERED RELAYS', 'HIDDEN SAMPLES', 'KEYPAD'],
    },
    4: {
      badge: 'SECTOR 04 · POWER BASEMENT',
      threat: 'THREAT: SEVERE',
      desc: 'Flip 3 breakers, recover the Fuse Core, ignite the generator, and outrun the 45s overload.',
      tags: ['GENERATOR', 'SHOCK GRIDS', '45s ESCAPE'],
    },
    5: {
      badge: 'SECTOR 05 · FINAL ESCAPE',
      threat: 'THREAT: CRITICAL',
      desc: 'Combine substations, Master Fuse, hidden Override Chip, and final cipher to breach St. Jude Exit.',
      tags: ['APEX STALKERS', 'FINAL CIPHER', '50s COLLAPSE'],
    },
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
    const dangerPulseEl = document.getElementById('fx-danger-pulse');
    const levelTransitionEl = document.getElementById('fx-level-transition');
    const transitionEyebrow = document.getElementById('transition-eyebrow');
    const transitionTitle = document.getElementById('transition-title');
    const hud = document.getElementById('hud');
    const hudLevelTag = document.getElementById('hud-level-tag');
    const hudStatus = document.getElementById('hud-status');
    const hudScore = document.getElementById('hud-score');
    const hudTimerPill = document.getElementById('hud-timer-pill');
    const hudTimerLabel = document.getElementById('hud-timer-label');
    const hudTimer = document.getElementById('hud-timer');
    const hudFps = document.getElementById('hud-fps');
    const hudHealthFill = document.getElementById('hud-health-fill');
    const hudHealthText = document.getElementById('hud-health-text');
    const hudBatteryFill = document.getElementById('hud-battery-fill');
    const hudBatteryText = document.getElementById('hud-battery-text');
    const hudStaminaFill = document.getElementById('hud-stamina-fill');
    const hudStaminaText = document.getElementById('hud-stamina-text');
    const hudControlsChip = document.getElementById('hud-controls-chip');
    const missionHud = document.getElementById('mission-hud');
    const hudObjective = document.getElementById('hud-objective');
    const hudTutorial = document.getElementById('hud-tutorial');
    const hudToast = document.getElementById('hud-toast');
    const keyBadges = [
      document.getElementById('key-badge-1'),
      document.getElementById('key-badge-2'),
      document.getElementById('key-badge-3'),
    ];

    const introScreen = document.getElementById('intro-screen');
    const introStatusText = document.getElementById('intro-status-text');
    const introProgressPct = document.getElementById('intro-progress-pct');
    const introProgressFill = document.getElementById('intro-progress-fill');
    const introLoaderBox = introScreen?.querySelector('.intro-loader-box');
    const skipIntroButton = document.getElementById('btn-skip-intro');

    const titleScreen = document.getElementById('title-screen');
    const sectorPreviewCard = document.getElementById('sector-preview-card');
    const sectorPreviewBadge = document.getElementById('sector-preview-badge');
    const sectorPreviewThreat = document.getElementById('sector-preview-threat');
    const sectorPreviewDesc = document.getElementById('sector-preview-desc');
    const sectorPreviewTags = document.getElementById('sector-preview-tags');
    const pauseScreen = document.getElementById('pause-screen');
    const completeScreen = document.getElementById('level-complete-screen');
    const victoryScreen = document.getElementById('final-victory-screen');
    const gameOverScreen = document.getElementById('game-over-screen');

    const completeEyebrow = document.getElementById('complete-eyebrow');
    const completeTitle = document.getElementById('complete-title');
    const completeSubtitle = document.getElementById('complete-subtitle');
    const completeRecord = document.getElementById('complete-record');
    const completeBreakdown = document.getElementById('complete-breakdown');

    const victoryRecord = document.getElementById('victory-record');
    const victoryCampaign = document.getElementById('victory-campaign');
    const victoryRank = document.getElementById('victory-rank');
    const victoryScore = document.getElementById('victory-score');
    const victoryTime = document.getElementById('victory-time');
    const victoryBreakdown = document.getElementById('victory-breakdown');

    const gameOverEyebrow = document.getElementById('gameover-eyebrow');
    const gameOverTitle = document.getElementById('gameover-title');
    const gameOverSubtitle = document.getElementById('gameover-subtitle');
    const lossSector = document.getElementById('loss-sector');
    const lossTime = document.getElementById('loss-time');
    const lossScore = document.getElementById('loss-score');

    const statScore = document.getElementById('stat-score');
    const statRank = document.getElementById('stat-rank');
    const statTime = document.getElementById('stat-time');
    const statCampaign = document.getElementById('stat-campaign');

    const levelSelectLead = document.getElementById('level-select-lead');
    const levelSelectGrid = document.getElementById('level-select-grid');
    const levelSelectSealedNote = document.getElementById('level-select-sealed-note');
    const saveStatusLine = document.getElementById('save-status-line');
    const continueButton = document.getElementById('btn-continue');
    const continueLabel = document.getElementById('btn-continue-label');
    const playButton = document.getElementById('btn-play');
    const resetProgressButton = document.getElementById('btn-reset-progress');
    const muteButton = document.getElementById('btn-mute');
    const iconAudioOn = document.getElementById('icon-audio-on');
    const iconAudioOff = document.getElementById('icon-audio-off');
    const pauseButton = document.getElementById('btn-pause');
    const resumeButton = document.getElementById('btn-resume');
    const restartLevelButton = document.getElementById('btn-restart-level');
    const pauseLevelsButton = document.getElementById('btn-pause-levels');
    const mainMenuButton = document.getElementById('btn-main-menu');
    const pauseLevelsDrawer = document.getElementById('pause-levels-drawer');
    const pauseNavPills = document.querySelectorAll('[data-nav-level]');
    const pauseConfirmBox = document.getElementById('pause-confirm');
    const pauseConfirmText = document.getElementById('pause-confirm-text');
    const confirmYesButton = document.getElementById('btn-confirm-yes');
    const confirmNoButton = document.getElementById('btn-confirm-no');
    const nextLevelButton = document.getElementById('btn-next-level');
    const replayButton = document.getElementById('btn-replay');
    const completeMenuButton = document.getElementById('btn-complete-menu');
    const victoryNewRunButton = document.getElementById('btn-victory-newrun');
    const victoryReplayButton = document.getElementById('btn-victory-replay');
    const victoryMenuButton = document.getElementById('btn-victory-menu');
    const retryButton = document.getElementById('btn-retry');
    const gameOverMenuButton = document.getElementById('btn-gameover-menu');

    const menuModal = document.getElementById('menu-modal');
    const menuModalEyebrow = document.getElementById('menu-modal-eyebrow');
    const menuModalTitle = document.getElementById('menu-modal-title');
    const closePanelButton = document.getElementById('btn-close-panel');
    const panelButtons = document.querySelectorAll('[data-panel]');
    const panelBodies = document.querySelectorAll('.panel-body');

    // Bio-Analyzer / Override Puzzle Modal
    const puzzleModal = document.getElementById('puzzle-modal');
    const closePuzzleButton = document.getElementById('btn-close-puzzle');
    const puzzleSamplesList = document.getElementById('puzzle-samples-list');
    const puzzleCluesLog = document.getElementById('puzzle-clues-log');
    const keypadDisplay = document.getElementById('keypad-display');
    const keypadStatus = document.getElementById('keypad-status');
    const keypadDigitButtons = document.querySelectorAll('[data-digit]');
    const keypadClearButton = document.getElementById('btn-keypad-clear');
    const keypadSubmitButton = document.getElementById('btn-keypad-submit');

    const scanlinesToggle = document.getElementById('setting-scanlines');
    const flickerToggle = document.getElementById('setting-flicker');
    const flashlightSlider = document.getElementById('setting-flashlight');
    const flashlightValue = document.getElementById('setting-flashlight-value');
    const volumeSlider = document.getElementById('setting-volume');
    const volumeValue = document.getElementById('setting-volume-value');
    const muteToggle = document.getElementById('setting-mute');
    const touchToggle = document.getElementById('setting-touch');
    const resetSettingsButton = document.getElementById('btn-reset-settings');

    const touchControlsEl = document.getElementById('touch-controls');
    const touchJoystick = document.getElementById('touch-joystick');
    const touchKnob = document.getElementById('touch-joystick-knob');
    const touchInteractBtn = document.getElementById('touch-interact');
    const touchSprintBtn = document.getElementById('touch-sprint');
    const touchLightBtn = document.getElementById('touch-light');

    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Missing #game-canvas element.');
    }

    let isIntroActive = Boolean(introScreen && !introScreen.classList.contains('hidden'));
    let introRafId = null;
    let introFinishing = false;
    let isEntering = false;
    let isTransitioning = false;
    let activePanelId = null;
    let isPuzzleOpen = false;
    let pendingConfirmAction = null;
    let keypadCode = '';
    let completedLevel = 1;
    let resetConfirmTimer = null;
    let settings = loadSettings();
    const progressStore = new ProgressStorage();
    let activeRoomName = 'ABANDONED ENTRANCE';

    const isTouchCapable = () =>
      window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;

    const shouldShowTouchControls = () =>
      settings.touchControls === null ? isTouchCapable() : Boolean(settings.touchControls);

    const renderSectorPreview = (level) => {
      const info = SECTOR_PREVIEWS[level] || SECTOR_PREVIEWS[1];
      if (sectorPreviewCard) sectorPreviewCard.setAttribute('data-theme', String(level));
      if (sectorPreviewBadge) sectorPreviewBadge.textContent = info.badge;
      if (sectorPreviewThreat) sectorPreviewThreat.textContent = info.threat;
      if (sectorPreviewDesc) sectorPreviewDesc.textContent = info.desc;
      if (sectorPreviewTags) {
        sectorPreviewTags.textContent = '';
        info.tags.forEach((label) => {
          const chip = document.createElement('span');
          chip.className = 'sector-preview-tag';
          chip.textContent = label;
          sectorPreviewTags.appendChild(chip);
        });
      }
    };

    const resetJoystickVisual = () => {
      if (touchKnob) {
        touchKnob.style.transform = 'translate(0px, 0px)';
      }
      touchSprintBtn?.classList.remove('is-active');
    };
    const clearPauseSubmenus = () => {
      pendingConfirmAction = null;
      pauseConfirmBox?.classList.add('hidden');
      pauseLevelsDrawer?.classList.add('hidden');
      pauseLevelsButton?.setAttribute('aria-expanded', 'false');
    };

    const requestPauseAction = (promptText, actionFn) => {
      if (!game.hasActiveProgress()) {
        clearPauseSubmenus();
        actionFn();
        return;
      }
      pendingConfirmAction = actionFn;
      if (pauseConfirmText) pauseConfirmText.textContent = promptText;
      pauseConfirmBox?.classList.remove('hidden');
    };

    const syncProgressPills = () => {
      const data = progressStore.data;

      pauseNavPills.forEach((pill) => {
        const lvl = Number(pill.getAttribute('data-nav-level'));
        const unlocked = progressStore.isUnlocked(lvl);
        const cleared = Boolean(data.cleared[String(lvl)]);

        pill.classList.toggle('is-locked', !unlocked);
        pill.classList.toggle('is-cleared', cleared);
        pill.disabled = !unlocked;
      });

      const showContinue = progressStore.canContinue();
      continueButton?.classList.toggle('hidden', !showContinue);
      if (continueLabel) {
        continueLabel.textContent = `Continue · Level ${data.currentLevel}`;
      }
      if (saveStatusLine) {
        const clearedCount = Object.keys(data.cleared).length;
        saveStatusLine.textContent =
          data.totalEscapes > 0
            ? `UNLOCKED: ${data.unlockedLevel}/5 · ESCAPES: ${data.totalEscapes} · BEST CAMPAIGN: ${data.bestCampaignScore}`
            : `UNLOCKED: LEVEL ${data.unlockedLevel}/5 · CLEARED: ${clearedCount}/5${data.savedCampaignScore ? ` · RUN SCORE: ${data.savedCampaignScore}` : ''}`;
      }
    };

    const renderKeypadDisplay = () => {
      if (!keypadDisplay) return;
      const chars = [keypadCode[0] || '_', keypadCode[1] || '_', keypadCode[2] || '_'];
      keypadDisplay.textContent = chars.join(' ');
    };

    const closePuzzleModal = () => {
      if (!isPuzzleOpen) return;
      isPuzzleOpen = false;
      puzzleModal?.classList.add('hidden');
      if (game.state.mode === GAME_STATES.PAUSED) {
        game.togglePause();
      }
    };

    const openPuzzleModal = ({ hiddenObjects, hiddenCollected, interactables, solved }) => {
      if (isPuzzleOpen) return;
      isPuzzleOpen = true;
      keypadCode = '';
      renderKeypadDisplay();

      if (puzzleSamplesList) {
        puzzleSamplesList.innerHTML = '';
        for (const obj of hiddenObjects || []) {
          const chip = document.createElement('span');
          chip.className = 'sample-chip';
          if (hiddenCollected.has(obj.id)) {
            chip.classList.add('is-ready');
          }
          chip.textContent = obj.name;
          puzzleSamplesList.appendChild(chip);
        }
      }

      if (puzzleCluesLog) {
        const discovered = interactables
          .filter((item) => item.clueDigit && item.inspected)
          .map((item) => item.clueDigit);
        puzzleCluesLog.textContent =
          discovered.length > 0
            ? `DISCOVERED CLUES: ${discovered.join(' · ')}`
            : 'NO CODE CLUES INSPECTED YET — CHECK ROOM NOTES & TERMINALS.';
      }

      if (keypadStatus) {
        keypadStatus.classList.remove('is-error');
        keypadStatus.textContent = solved
          ? 'QUARANTINE OVERRIDE ALREADY UNLOCKED'
          : 'ENTER 3-DIGIT MEDICAL OVERRIDE CODE';
      }

      if (game.state.mode === GAME_STATES.PLAYING) {
        game.togglePause();
      }
      puzzleModal?.classList.remove('hidden');
    };

    const closePanel = () => {
      activePanelId = null;
      menuModal?.classList.add('hidden');
      panelBodies.forEach((panel) => panel.classList.add('hidden'));
      if (game.state.mode === GAME_STATES.TITLE) {
        renderSectorPreview(game.selectedLevel);
      }
    };

    const renderLevelSelectModal = () => {
      if (!levelSelectGrid) return;
      const data = progressStore.data;
      const allFiveCompleted = [1, 2, 3, 4, 5].every((lvl) => Boolean(data.cleared[String(lvl)]));
      const clearedCount = [1, 2, 3, 4, 5].filter((lvl) => Boolean(data.cleared[String(lvl)])).length;

      const visibleLevels = allFiveCompleted
        ? [1, 2, 3, 4, 5]
        : [1, 2, 3, 4, 5].filter((lvl) => Boolean(data.cleared[String(lvl)]) || lvl === data.unlockedLevel);

      if (levelSelectLead) {
        levelSelectLead.textContent = allFiveCompleted
          ? 'All 5 sectors completed! Choose any of the 5 sectors below to play or replay.'
          : clearedCount > 0
            ? `${clearedCount}/5 sectors completed. Choose any completed sector to replay, or deploy to Sector 0${data.unlockedLevel}.`
            : '0/5 sectors completed. Deploy to Sector 01 to begin unlocking replayable sectors.';
      }

      levelSelectGrid.textContent = '';

      for (const lvl of visibleLevels) {
        const info = SECTOR_PREVIEWS[lvl] || SECTOR_PREVIEWS[1];
        const isCleared = Boolean(data.cleared[String(lvl)]);
        const bestScore = data.bestScores[String(lvl)] || 0;
        const bestRank = data.bestRanks[String(lvl)];

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'sector-card';
        card.setAttribute('data-theme', String(lvl));
        card.setAttribute('data-select-level', String(lvl));

        const main = document.createElement('div');
        main.className = 'sector-card-main';

        const top = document.createElement('div');
        top.className = 'sector-card-top';

        const title = document.createElement('span');
        title.className = 'sector-card-title';
        title.textContent = info.badge;

        const status = document.createElement('span');
        status.className = `sector-card-status${isCleared ? ' is-replay' : ''}`;
        status.textContent = isCleared ? 'COMPLETED · REPLAY' : 'NEXT SECTOR · PLAY';

        top.appendChild(title);
        top.appendChild(status);

        const desc = document.createElement('p');
        desc.className = 'sector-card-desc';
        desc.textContent = info.desc;

        main.appendChild(top);
        main.appendChild(desc);

        const meta = document.createElement('div');
        meta.className = 'sector-card-meta';

        const action = document.createElement('span');
        action.className = 'sector-card-action';
        action.textContent = isCleared ? 'REPLAY →' : 'DEPLOY →';
        meta.appendChild(action);

        if (bestScore > 0) {
          const scoreEl = document.createElement('span');
          scoreEl.className = 'sector-card-score';
          scoreEl.textContent = `BEST ${bestScore}${bestRank ? ` · ${bestRank}` : ''}`;
          meta.appendChild(scoreEl);
        }

        card.appendChild(main);
        card.appendChild(meta);

        card.addEventListener('mouseenter', () => renderSectorPreview(lvl));
        card.addEventListener('focus', () => renderSectorPreview(lvl));
        card.addEventListener('click', () => {
          game.playUiSound();
          game.setSelectedLevel(lvl);
          progressStore.setCurrentLevel(lvl);
          syncProgressPills();
          renderSectorPreview(lvl);
          closePanel();
          enterWard(false);
        });

        levelSelectGrid.appendChild(card);
      }

      if (levelSelectSealedNote) {
        const remaining = 5 - visibleLevels.length;
        levelSelectSealedNote.classList.toggle('is-complete', allFiveCompleted);
        levelSelectSealedNote.textContent = allFiveCompleted
          ? 'ALL 5 SECTORS COMPLETED — FULL 5-LEVEL SELECTION UNLOCKED.'
          : remaining > 0
            ? `${remaining} SECTOR${remaining > 1 ? 'S' : ''} SEALED — COMPLETE ALL 5 LEVELS TO UNLOCK FULL 5-LEVEL SELECTION.`
            : 'FINAL SECTOR UNLOCKED — CLEAR SECTOR 05 TO COMPLETE ALL 5 LEVELS.';
      }
    };

    const openPanel = (panelId) => {
      const meta = PANEL_META[panelId];
      if (!meta) return;

      if (panelId === 'panel-levels') {
        renderLevelSelectModal();
      }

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
        syncProgressPills();
      } else {
        closePanel();
      }

      if (mode !== GAME_STATES.PAUSED && isPuzzleOpen) {
        isPuzzleOpen = false;
        puzzleModal?.classList.add('hidden');
      }

      if (mode !== GAME_STATES.PAUSED) {
        clearPauseSubmenus();
      } else {
        pauseNavPills.forEach((pill) => {
          pill.classList.toggle('is-selected', Number(pill.getAttribute('data-nav-level')) === game.state.level);
        });
      }

      if (mode === GAME_STATES.PLAYING && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      titleScreen?.classList.toggle('hidden', mode !== GAME_STATES.TITLE);
      pauseScreen?.classList.toggle('hidden', mode !== GAME_STATES.PAUSED || isPuzzleOpen);
      completeScreen?.classList.toggle('hidden', mode !== GAME_STATES.LEVEL_COMPLETE);
      victoryScreen?.classList.toggle('hidden', mode !== GAME_STATES.VICTORY);
      gameOverScreen?.classList.toggle('hidden', mode !== GAME_STATES.GAME_OVER);

      const showHud = mode === GAME_STATES.PLAYING || mode === GAME_STATES.PAUSED;
      hud?.classList.toggle('hidden', !showHud);
      missionHud?.classList.toggle('hidden', mode !== GAME_STATES.PLAYING);
      hudControlsChip?.classList.toggle('hidden', mode !== GAME_STATES.PLAYING || shouldShowTouchControls());
      touchControlsEl?.classList.toggle('hidden', mode !== GAME_STATES.PLAYING || !shouldShowTouchControls());

      if (mode !== GAME_STATES.PLAYING) {
        resetJoystickVisual();
        hudToast?.classList.add('hidden');
        hudTimerPill?.classList.add('hidden');
        dangerPulseEl?.classList.remove('is-active');
        gameShell?.classList.remove('is-brownout');
      }

      if (hudStatus) {
        hudStatus.textContent = mode === GAME_STATES.PAUSED ? 'PAUSED' : activeRoomName;
      }
    };

    const game = new Game(canvas, {
      onStateChange: syncUi,
      onLevelChange: (level, levelName) => {
        if (hudLevelTag) {
          hudLevelTag.textContent = levelName.replace(': ', ' · ');
        }
        renderSectorPreview(level);
      },
      onRoomChange: (roomName) => {
        activeRoomName = roomName;
        if (hudStatus && game.state.mode === GAME_STATES.PLAYING) {
          hudStatus.textContent = roomName;
        }
      },
      onHealthUpdate: (health) => {
        const pct = Math.round(health);
        if (hudHealthFill) {
          hudHealthFill.style.width = `${pct}%`;
        }
        if (hudHealthText) {
          hudHealthText.textContent = `${pct}%`;
        }
        dangerPulseEl?.classList.toggle('is-active', health > 0 && health <= 35);
      },
      onBrownoutChange: (active) => {
        gameShell?.classList.toggle('is-brownout', Boolean(active));
      },
      onBatteryUpdate: (battery, flashlightOn) => {
        const pct = Math.round(battery);
        if (hudBatteryFill) {
          hudBatteryFill.style.width = `${pct}%`;
          hudBatteryFill.classList.toggle('is-low', battery <= 20);
          hudBatteryFill.classList.toggle('is-off', !flashlightOn);
        }
        if (hudBatteryText) {
          hudBatteryText.textContent = flashlightOn ? `${pct}%` : 'OFF';
        }
      },
      onStaminaUpdate: (stamina, exhausted) => {
        const pct = Math.round(stamina);
        if (hudStaminaFill) {
          hudStaminaFill.style.width = `${pct}%`;
          hudStaminaFill.classList.toggle('is-exhausted', exhausted);
        }
        if (hudStaminaText) {
          hudStaminaText.textContent = `${pct}%`;
        }
      },
      onScoreUpdate: (levelScore) => {
        if (hudScore) {
          hudScore.textContent = String(levelScore).padStart(4, '0');
        }
      },
      onProgressUpdate: ({ objective, tutorial, timer, timerIsCountdown, timerIsCritical, keys, toast }) => {
        if (hudObjective) hudObjective.textContent = objective;
        if (hudTutorial) hudTutorial.textContent = tutorial;

        if (hudTimerPill && hudTimer) {
          const hasTimer = typeof timer === 'number';
          hudTimerPill.classList.toggle('hidden', !hasTimer);
          if (hasTimer) {
            hudTimer.textContent = formatTime(timerIsCountdown ? Math.ceil(timer) : Math.floor(timer));
            hudTimerPill.classList.toggle('is-elapsed', !timerIsCountdown);
            hudTimerPill.classList.toggle('is-critical', Boolean(timerIsCritical));
            if (hudTimerLabel) {
              hudTimerLabel.textContent = timerIsCountdown ? 'LIMIT' : 'TIME';
            }
          }
        }

        keyBadges.forEach((badge, idx) => {
          if (!badge) return;
          const info = keys[idx];
          if (!info) {
            badge.classList.add('hidden');
            return;
          }
          badge.classList.remove('hidden', 'key-badge--cyan', 'key-badge--gold', 'key-badge--crimson');
          badge.classList.add(`key-badge--${info.variant}`);
          badge.textContent = info.label;
          badge.classList.toggle('is-collected', info.collected);
        });

        if (hudToast) {
          hudToast.classList.toggle('hidden', !toast);
          if (toast) hudToast.textContent = toast;
        }
      },
      onPuzzleOpen: openPuzzleModal,
      onGameOver: (info) => {
        const isTimeout = info?.reason === 'timeout';
        const isSurgeLevel = game.state.level >= 4 && game.state.environment.powerRestored;
        if (gameOverEyebrow) {
          gameOverEyebrow.textContent = isTimeout
            ? isSurgeLevel
              ? 'BASEMENT OVERLOAD // TIMER EXPIRED'
              : 'SECTOR LOCKDOWN // TIME EXPIRED'
            : 'VITAL SIGNS LOST // FLATLINE';
        }
        if (gameOverTitle) {
          gameOverTitle.textContent = isTimeout
            ? isSurgeLevel
              ? 'CORE MELTDOWN'
              : 'LOCKDOWN SEALED'
            : 'CAUGHT IN THE DARK';
        }
        if (gameOverSubtitle) {
          gameOverSubtitle.textContent = isTimeout
            ? isSurgeLevel
              ? 'The power surge collapsed before you reached the exit. Sprint east immediately after restoring power!'
              : 'Emergency containment shutters sealed the sector before you could escape. Move faster next attempt!'
            : 'The corridors claimed another survivor. Time your movements around patrolling stalkers and voltage arcs.';
        }
        if (lossSector) lossSector.textContent = `LVL ${info?.level ?? game.state.level}`;
        if (lossTime) lossTime.textContent = formatTime(info?.playTime ?? 0);
        if (lossScore) lossScore.textContent = String(info?.score ?? 0);
      },
      onLevelComplete: (summary) => {
        completedLevel = summary.level;
        const { isNewRecord } = progressStore.recordLevelClear(summary);
        syncProgressPills();

        const renderBreakdown = (container) => {
          if (!container) return;
          container.innerHTML = '';
          const chips = [
            `ACTIONS +${summary.actionScore}`,
            `CLEAR +${summary.clearBonus}`,
            `HEALTH +${summary.healthBonus}`,
            `SPEED +${summary.timeBonus}`,
          ];
          for (const text of chips) {
            const span = document.createElement('span');
            span.className = 'breakdown-chip';
            span.textContent = text;
            container.appendChild(span);
          }
        };

        if (summary.level === 5) {
          victoryRecord?.classList.toggle('hidden', !isNewRecord);
          if (victoryCampaign) victoryCampaign.textContent = String(summary.campaignScore);
          if (victoryRank) victoryRank.textContent = summary.rank;
          if (victoryScore) victoryScore.textContent = String(summary.totalScore);
          if (victoryTime) victoryTime.textContent = formatTime(summary.playTime);
          renderBreakdown(victoryBreakdown);
          return;
        }

        const isLevel4 = summary.level === 4;
        const isLevel3 = summary.level === 3;
        const isLevel2 = summary.level === 2;

        if (completeEyebrow) {
          completeEyebrow.textContent = isLevel4
            ? 'SECTOR 07 // LEVEL 4 CLEARED'
            : isLevel3
              ? 'SECTOR 06 // LEVEL 3 CLEARED'
              : isLevel2
                ? 'SECTOR 05 // LEVEL 2 CLEARED'
                : 'SECTOR 04 // LEVEL 1 CLEARED';
        }
        if (completeTitle) {
          completeTitle.textContent = isLevel4
            ? 'POWER BASEMENT CONQUERED'
            : isLevel3
              ? 'MEDICAL WARD ESCAPED'
              : isLevel2
                ? 'DARK CORRIDOR SURVIVED'
                : 'ABANDONED ENTRANCE ESCAPED';
        }
        if (completeSubtitle) {
          completeSubtitle.textContent = isLevel4
            ? 'You restored backup power, outran the turbine overload, and escaped the Power Basement!'
            : isLevel3
              ? 'You restored the medical relays, recovered all hidden samples, and unlocked the Quarantine Bio-Lift!'
              : isLevel2
                ? 'You outmaneuvered the stalkers and high-voltage arcs to reach the Evacuation Stairwell.'
                : 'You bypassed the emergency lockdown and reached the Exit Airlock extraction lift.';
        }

        if (nextLevelButton) {
          nextLevelButton.classList.remove('hidden');
          nextLevelButton.textContent = isLevel4
            ? 'Next: Level 5'
            : isLevel3
              ? 'Next: Level 4'
              : isLevel2
                ? 'Next: Level 3'
                : 'Next: Level 2';
        }

        completeRecord?.classList.toggle('hidden', !isNewRecord);
        if (statScore) statScore.textContent = String(summary.totalScore);
        if (statRank) statRank.textContent = summary.rank;
        if (statTime) statTime.textContent = formatTime(summary.playTime);
        if (statCampaign) statCampaign.textContent = String(summary.campaignScore);
        renderBreakdown(completeBreakdown);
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
      if (muteToggle instanceof HTMLInputElement) {
        muteToggle.checked = Boolean(settings.muted);
      }
      if (touchToggle instanceof HTMLInputElement) {
        touchToggle.checked = shouldShowTouchControls();
      }
      touchControlsEl?.classList.toggle(
        'hidden',
        game.state.mode !== GAME_STATES.PLAYING || !shouldShowTouchControls()
      );
      hudControlsChip?.classList.toggle(
        'hidden',
        game.state.mode !== GAME_STATES.PLAYING || shouldShowTouchControls()
      );
      muteButton?.classList.toggle('is-muted', Boolean(settings.muted));
      muteButton?.setAttribute('aria-pressed', String(Boolean(settings.muted)));
      iconAudioOn?.classList.toggle('hidden', Boolean(settings.muted));
      iconAudioOff?.classList.toggle('hidden', !settings.muted);
    };

    const toggleMute = () => {
      applySettings({ ...settings, muted: !settings.muted });
      if (!settings.muted) {
        game.playUiSound('ui_click');
      }
    };

    const LEVEL_TITLES = {
      1: 'LEVEL 1: ABANDONED ENTRANCE',
      2: 'LEVEL 2: DARK CORRIDOR',
      3: 'LEVEL 3: MEDICAL WARD',
      4: 'LEVEL 4: POWER BASEMENT',
      5: 'LEVEL 5: FINAL ESCAPE',
    };

    const playSectorTransition = (level, onMidpoint) => {
      if (isTransitioning) return;
      if (!levelTransitionEl) {
        onMidpoint();
        return;
      }
      isTransitioning = true;
      if (transitionEyebrow) transitionEyebrow.textContent = `ENTERING SECTOR 0${level + 3}`;
      if (transitionTitle) transitionTitle.textContent = LEVEL_TITLES[level] || LEVEL_TITLES[1];

      levelTransitionEl.classList.remove('hidden');
      window.requestAnimationFrame(() => {
        levelTransitionEl.classList.add('is-visible');
      });

      window.setTimeout(() => {
        onMidpoint();
        window.setTimeout(() => {
          levelTransitionEl.classList.remove('is-visible');
          window.setTimeout(() => {
            levelTransitionEl.classList.add('hidden');
            isTransitioning = false;
          }, 320);
        }, 420);
      }, 260);
    };

    const enterWard = (useContinue = false) => {
      if (isEntering || activePanelId || game.state.mode !== GAME_STATES.TITLE) return;
      isEntering = true;
      titleScreen?.classList.add('is-entering');
      if (useContinue) {
        const targetLvl = progressStore.data.currentLevel;
        const savedScore = progressStore.data.savedCampaignScore;
        playSectorTransition(targetLvl, () => game.continueRun(targetLvl, savedScore));
      } else {
        progressStore.setCurrentLevel(game.selectedLevel);
        playSectorTransition(game.selectedLevel, () => game.start());
      }
    };

    const submitKeypad = () => {
      const result = game.submitPuzzleCode(keypadCode);
      if (result.ok) {
        closePuzzleModal();
      } else {
        keypadCode = '';
        renderKeypadDisplay();
        if (keypadStatus) {
          keypadStatus.classList.add('is-error');
          keypadStatus.textContent = result.reason;
        }
      }
    };

    titleScreen?.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || game.state.mode !== GAME_STATES.TITLE) return;
      const rect = titleScreen.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      titleScreen.style.setProperty('--spot-x', `${(nx * 100).toFixed(1)}%`);
      titleScreen.style.setProperty('--spot-y', `${(ny * 100).toFixed(1)}%`);
      titleScreen.style.setProperty('--parallax-x', `${((0.5 - nx) * 18).toFixed(1)}px`);
      titleScreen.style.setProperty('--parallax-y', `${((0.5 - ny) * 12).toFixed(1)}px`);
    });

    titleScreen?.addEventListener('pointerleave', () => {
      titleScreen.style.setProperty('--spot-x', '52%');
      titleScreen.style.setProperty('--spot-y', '48%');
      titleScreen.style.setProperty('--parallax-x', '0px');
      titleScreen.style.setProperty('--parallax-y', '0px');
    });

    continueButton?.addEventListener('click', () => {
      game.playUiSound();
      enterWard(true);
    });

    playButton?.addEventListener('click', () => {
      game.playUiSound();
      openPanel('panel-levels');
    });
    muteButton?.addEventListener('click', toggleMute);
    pauseButton?.addEventListener('click', () => {
      game.playUiSound();
      game.togglePause();
    });
    resumeButton?.addEventListener('click', () => {
      game.playUiSound();
      clearPauseSubmenus();
      game.togglePause();
    });
    restartLevelButton?.addEventListener('click', () => {
      game.playUiSound();
      requestPauseAction(`Restart Level ${game.state.level} and reset current progress?`, () => {
        playSectorTransition(game.state.level, () => game.replayLevel(game.state.level));
      });
    });
    pauseLevelsButton?.addEventListener('click', () => {
      game.playUiSound();
      pauseConfirmBox?.classList.add('hidden');
      pendingConfirmAction = null;
      const willOpen = pauseLevelsDrawer?.classList.contains('hidden');
      pauseLevelsDrawer?.classList.toggle('hidden');
      pauseLevelsButton.setAttribute('aria-expanded', String(Boolean(willOpen)));
    });
    pauseNavPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const targetLvl = Number(pill.getAttribute('data-nav-level'));
        if (!targetLvl || !progressStore.isUnlocked(targetLvl)) return;
        game.playUiSound();
        if (targetLvl === game.state.level) {
          requestPauseAction(`Restart Level ${targetLvl}?`, () => {
            playSectorTransition(targetLvl, () => game.navigateToLevel(targetLvl));
          });
        } else {
          requestPauseAction(`Leave Level ${game.state.level} and jump to Level ${targetLvl}?`, () => {
            progressStore.setCurrentLevel(targetLvl);
            playSectorTransition(targetLvl, () => game.navigateToLevel(targetLvl));
          });
        }
      });
    });
    mainMenuButton?.addEventListener('click', () => {
      game.playUiSound();
      requestPauseAction('Return to Main Menu? Current level progress will be lost.', () => {
        game.reset();
      });
    });
    confirmYesButton?.addEventListener('click', () => {
      game.playUiSound();
      const action = pendingConfirmAction;
      clearPauseSubmenus();
      action?.();
    });
    confirmNoButton?.addEventListener('click', () => {
      game.playUiSound();
      clearPauseSubmenus();
    });
    nextLevelButton?.addEventListener('click', () => {
      game.playUiSound();
      const nextLvl = completedLevel + 1;
      playSectorTransition(nextLvl, () => game.replayLevel(nextLvl));
    });
    replayButton?.addEventListener('click', () => {
      game.playUiSound();
      playSectorTransition(game.state.level, () => game.replayLevel());
    });
    completeMenuButton?.addEventListener('click', () => {
      game.playUiSound();
      game.reset();
    });
    victoryNewRunButton?.addEventListener('click', () => {
      game.playUiSound();
      progressStore.setCurrentLevel(1);
      playSectorTransition(1, () => game.navigateToLevel(1));
    });
    victoryReplayButton?.addEventListener('click', () => {
      game.playUiSound();
      playSectorTransition(5, () => game.replayLevel(5));
    });
    victoryMenuButton?.addEventListener('click', () => {
      game.playUiSound();
      game.reset();
    });
    retryButton?.addEventListener('click', () => {
      game.playUiSound();
      playSectorTransition(game.state.level, () => game.replayLevel());
    });
    gameOverMenuButton?.addEventListener('click', () => {
      game.playUiSound();
      game.reset();
    });

    // Keypad puzzle modal events
    closePuzzleButton?.addEventListener('click', closePuzzleModal);
    puzzleModal?.addEventListener('click', (event) => {
      if (event.target === puzzleModal) closePuzzleModal();
    });

    keypadDigitButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        game.playUiSound();
        const digit = btn.getAttribute('data-digit');
        if (!digit || keypadCode.length >= 3) return;
        keypadCode += digit;
        renderKeypadDisplay();
      });
    });

    keypadClearButton?.addEventListener('click', () => {
      game.playUiSound();
      keypadCode = '';
      renderKeypadDisplay();
    });

    keypadSubmitButton?.addEventListener('click', submitKeypad);

    panelButtons.forEach((button) => {
      button.addEventListener('click', () => {
        game.playUiSound();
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
        applySettings({
          ...settings,
          masterVolume: Number(volumeSlider.value) / 100,
          muted: Number(volumeSlider.value) === 0,
        });
      }
    });

    muteToggle?.addEventListener('change', () => {
      if (muteToggle instanceof HTMLInputElement) {
        applySettings({ ...settings, muted: muteToggle.checked });
        if (!muteToggle.checked) {
          game.playUiSound();
        }
      }
    });

    touchToggle?.addEventListener('change', () => {
      if (touchToggle instanceof HTMLInputElement) {
        applySettings({ ...settings, touchControls: touchToggle.checked });
      }
    });

    resetProgressButton?.addEventListener('click', () => {
      game.playUiSound();
      if (resetProgressButton.dataset.confirming !== 'true') {
        resetProgressButton.dataset.confirming = 'true';
        resetProgressButton.textContent = 'Confirm Clear?';
        window.clearTimeout(resetConfirmTimer);
        resetConfirmTimer = window.setTimeout(() => {
          resetProgressButton.dataset.confirming = 'false';
          resetProgressButton.textContent = 'Clear Saved Progress';
        }, 3000);
        return;
      }

      window.clearTimeout(resetConfirmTimer);
      resetProgressButton.dataset.confirming = 'false';
      resetProgressButton.textContent = 'Clear Saved Progress';
      progressStore.resetAll();
      game.setSelectedLevel(1);
      syncProgressPills();
      renderSectorPreview(1);
      if (game.state.mode !== GAME_STATES.TITLE) {
        game.reset();
      }
    });

    resetSettingsButton?.addEventListener('click', () => {
      applySettings({ ...CONFIG.DEFAULT_SETTINGS });
      game.playUiSound();
    });

    // Multi-touch virtual joystick & action buttons
    if (touchJoystick) {
      let activeJoyPointerId = null;

      const updateJoystick = (clientX, clientY) => {
        const rect = touchJoystick.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxRadius = rect.width * 0.36;

        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }

        if (touchKnob) {
          touchKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        }

        game.input.setVirtualMove(dx / maxRadius, dy / maxRadius);
      };

      const releaseJoystick = (event) => {
        if (event.pointerId !== activeJoyPointerId) return;
        activeJoyPointerId = null;
        game.input.setVirtualMove(0, 0);
        resetJoystickVisual();
      };

      touchJoystick.addEventListener('pointerdown', (event) => {
        if (activeJoyPointerId !== null) return;
        event.preventDefault();
        activeJoyPointerId = event.pointerId;
        touchJoystick.setPointerCapture?.(event.pointerId);
        updateJoystick(event.clientX, event.clientY);
      });

      touchJoystick.addEventListener('pointermove', (event) => {
        if (event.pointerId !== activeJoyPointerId) return;
        event.preventDefault();
        updateJoystick(event.clientX, event.clientY);
      });

      touchJoystick.addEventListener('pointerup', releaseJoystick);
      touchJoystick.addEventListener('pointercancel', releaseJoystick);
    }

    touchInteractBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      touchInteractBtn.classList.add('is-active');
      game.input.triggerPress('KeyE');
    });
    touchInteractBtn?.addEventListener('pointerup', () => touchInteractBtn.classList.remove('is-active'));
    touchInteractBtn?.addEventListener('pointercancel', () => touchInteractBtn.classList.remove('is-active'));

    touchLightBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      touchLightBtn.classList.add('is-active');
      game.input.triggerPress('KeyF');
    });
    touchLightBtn?.addEventListener('pointerup', () => touchLightBtn.classList.remove('is-active'));
    touchLightBtn?.addEventListener('pointercancel', () => touchLightBtn.classList.remove('is-active'));

    touchSprintBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      touchSprintBtn.classList.add('is-active');
      game.input.setVirtualSprint(true);
    });
    const stopTouchSprint = () => {
      touchSprintBtn?.classList.remove('is-active');
      game.input.setVirtualSprint(false);
    };
    touchSprintBtn?.addEventListener('pointerup', stopTouchSprint);
    touchSprintBtn?.addEventListener('pointercancel', stopTouchSprint);

    const finishBootIntro = (skipped = false) => {
      if (!introScreen || introFinishing) return;
      introFinishing = true;

      if (introRafId !== null) {
        cancelAnimationFrame(introRafId);
        introRafId = null;
      }

      if (introProgressFill) introProgressFill.style.width = '100%';
      if (introProgressPct) introProgressPct.textContent = '100%';
      introLoaderBox?.setAttribute('aria-valuenow', '100');
      if (introStatusText) introStatusText.textContent = 'ACCESS GRANTED // ENTERING WARD';

      if (skipped) {
        game.playUiSound();
      }

      introScreen.classList.add('is-unlocking');
      window.setTimeout(() => {
        introScreen.classList.remove('is-unlocking');
        introScreen.classList.add('is-exiting');
        window.setTimeout(() => {
          introScreen.classList.add('hidden');
          isIntroActive = false;
        }, 620);
      }, skipped ? 90 : 220);
    };

    const startBootIntro = () => {
      if (!introScreen) {
        isIntroActive = false;
        return;
      }
      const durationMs = 3000;
      const startTime = performance.now();

      const step = (now) => {
        if (introFinishing) return;
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-out curve with realistic micro-pauses
        const eased = 1 - Math.pow(1 - t, 2.1);
        const pct = Math.min(100, Math.round(eased * 100));

        if (introProgressFill) introProgressFill.style.width = `${pct}%`;
        if (introProgressPct) introProgressPct.textContent = `${pct}%`;
        introLoaderBox?.setAttribute('aria-valuenow', String(pct));

        if (introStatusText) {
          if (pct < 24) {
            introStatusText.textContent = 'BREACHING QUARANTINE SEAL...';
          } else if (pct < 50) {
            introStatusText.textContent = 'CHARGING TACTICAL OPTICS...';
          } else if (pct < 76) {
            introStatusText.textContent = 'SYNCING VITALS & AUDIO SYNTH...';
          } else if (pct < 96) {
            introStatusText.textContent = 'DECRYPTING SECTOR 04 TERMINAL...';
          } else {
            introStatusText.textContent = 'ACCESS GRANTED // ENTERING WARD';
          }
        }

        if (t >= 1) {
          finishBootIntro(false);
          return;
        }
        introRafId = window.requestAnimationFrame(step);
      };

      introRafId = window.requestAnimationFrame(step);
    };

    skipIntroButton?.addEventListener('click', () => finishBootIntro(true));

    window.addEventListener(
      'keydown',
      (event) => {
        if (isIntroActive) {
          if (event.code === 'Enter' || event.code === 'Space' || event.code === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            finishBootIntro(true);
          }
          return;
        }

        if (event.code === 'KeyM' && !event.repeat && !isPuzzleOpen) {
          toggleMute();
          return;
        }
        if (isPuzzleOpen) {
          if (event.code === 'Escape') {
            event.stopPropagation();
            event.preventDefault();
            closePuzzleModal();
          } else if (/^Digit\d$/.test(event.code) && keypadCode.length < 3) {
            keypadCode += event.code.slice(-1);
            renderKeypadDisplay();
          } else if (event.code === 'Backspace') {
            keypadCode = keypadCode.slice(0, -1);
            renderKeypadDisplay();
          } else if (event.code === 'Enter') {
            event.preventDefault();
            submitKeypad();
          }
          return;
        }

        if (event.code === 'Escape' && activePanelId) {
          event.stopPropagation();
          event.preventDefault();
          closePanel();
          return;
        }

        if (
          event.code === 'Escape' &&
          game.state.mode === GAME_STATES.PAUSED &&
          (pendingConfirmAction || !pauseLevelsDrawer?.classList.contains('hidden'))
        ) {
          event.stopPropagation();
          event.preventDefault();
          clearPauseSubmenus();
          return;
        }

        if (
          event.code === 'Enter' &&
          !event.repeat &&
          !activePanelId &&
          game.state.mode === GAME_STATES.TITLE &&
          !(
            document.activeElement instanceof HTMLButtonElement &&
            document.activeElement.hasAttribute('data-panel')
          )
        ) {
          event.preventDefault();
          if (document.activeElement === continueButton) {
            enterWard(true);
          } else {
            openPanel('panel-levels');
          }
        }
      },
      { capture: true }
    );

    applySettings(settings);
    game.setSelectedLevel(progressStore.data.currentLevel);
    syncProgressPills();
    renderSectorPreview(progressStore.data.currentLevel);
    game.init();
    startBootIntro();
  }

  window.addEventListener('DOMContentLoaded', bootstrap);
})();
