(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { GAME_STATES, Game } = LockedWard;

  /**
   * Application entry point for Locked Ward.
   */
  function bootstrap() {
    const canvas = document.getElementById('game-canvas');
    const hud = document.getElementById('hud');
    const hudStatus = document.getElementById('hud-status');
    const hudFps = document.getElementById('hud-fps');
    const titleScreen = document.getElementById('title-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const startButton = document.getElementById('btn-start');
    const pauseButton = document.getElementById('btn-pause');
    const resumeButton = document.getElementById('btn-resume');
    const restartButton = document.getElementById('btn-restart');

    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Missing #game-canvas element.');
    }

    let isEntering = false;

    const syncUi = (mode) => {
      if (mode === GAME_STATES.TITLE) {
        isEntering = false;
        titleScreen?.classList.remove('is-entering');
      }

      titleScreen?.classList.toggle('hidden', mode !== GAME_STATES.TITLE);
      pauseScreen?.classList.toggle('hidden', mode !== GAME_STATES.PAUSED);
      hud?.classList.toggle('hidden', mode === GAME_STATES.TITLE);

      if (hudStatus) {
        hudStatus.textContent = mode === GAME_STATES.PAUSED ? 'PAUSED' : 'ONLINE';
      }
    };

    const game = new Game(canvas, {
      onStateChange: syncUi,
      onFpsUpdate: (fps) => {
        if (hudFps) {
          hudFps.textContent = `${fps} FPS`;
        }
      },
    });

    const enterWard = () => {
      if (isEntering || game.state.mode !== GAME_STATES.TITLE) return;
      isEntering = true;
      titleScreen?.classList.add('is-entering');
      window.setTimeout(() => {
        game.start();
      }, 360);
    };

    startButton?.addEventListener('click', enterWard);
    pauseButton?.addEventListener('click', () => game.togglePause());
    resumeButton?.addEventListener('click', () => game.togglePause());
    restartButton?.addEventListener('click', () => game.reset());

    window.addEventListener('keydown', (event) => {
      if (event.code === 'Enter' && !event.repeat && game.state.mode === GAME_STATES.TITLE) {
        event.preventDefault();
        enterWard();
      }
    });

    game.init();
  }

  window.addEventListener('DOMContentLoaded', bootstrap);
})();
