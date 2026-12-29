(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG } = LockedWard;

  const GAME_CONTROL_CODES = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space',
  ]);

  /**
   * Tracks keyboard and pointer input mapped to logical canvas coordinates.
   */
  class InputHandler {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{
     *   onPauseToggle?: () => void,
     *   shouldCaptureKeys?: () => boolean,
     * }} [callbacks]
     */
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.callbacks = callbacks;
      this.keys = new Set();
      this.justPressed = new Set();
      this.pointer = {
        x: CONFIG.CANVAS_WIDTH * 0.5,
        y: CONFIG.CANVAS_HEIGHT * 0.5,
        active: false,
      };

      this._onKeyDown = this._handleKeyDown.bind(this);
      this._onKeyUp = this._handleKeyUp.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerLeave = this._handlePointerLeave.bind(this);
      this._onBlur = this.reset.bind(this);

      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);
      window.addEventListener('pointermove', this._onPointerMove);
      document.addEventListener('pointerleave', this._onPointerLeave);
    }

    /**
     * @param {KeyboardEvent} event
     */
    _handleKeyDown(event) {
      const code = event.code;

      if (this.callbacks.shouldCaptureKeys?.() && GAME_CONTROL_CODES.has(code)) {
        event.preventDefault();
      }

      if ((code === 'Escape' || code === 'KeyP') && !event.repeat) {
        this.callbacks.onPauseToggle?.();
        return;
      }

      if (!event.repeat) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    }

    /**
     * @param {KeyboardEvent} event
     */
    _handleKeyUp(event) {
      this.keys.delete(event.code);
    }

    /**
     * @param {PointerEvent} event
     */
    _handlePointerMove(event) {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const rawX = ((event.clientX - rect.left) / rect.width) * CONFIG.CANVAS_WIDTH;
      const rawY = ((event.clientY - rect.top) / rect.height) * CONFIG.CANVAS_HEIGHT;

      this.pointer.x = Math.max(0, Math.min(CONFIG.CANVAS_WIDTH, rawX));
      this.pointer.y = Math.max(0, Math.min(CONFIG.CANVAS_HEIGHT, rawY));
      this.pointer.active = true;
    }

    _handlePointerLeave() {
      this.pointer.active = false;
    }

    /**
     * @param {string} code
     * @returns {boolean}
     */
    isDown(code) {
      return this.keys.has(code);
    }

    /**
     * Returns true once per physical key press for responsive one-shot actions.
     * @param {string} code
     * @returns {boolean}
     */
    consumePress(code) {
      if (!this.justPressed.has(code)) return false;
      this.justPressed.delete(code);
      return true;
    }

    /**
     * Returns normalized movement input vector from WASD and Arrow keys.
     * @returns {{ x: number, y: number, active: boolean }}
     */
    getMovementVector() {
      let x = 0;
      let y = 0;

      if (this.isDown('KeyW') || this.isDown('ArrowUp')) y -= 1;
      if (this.isDown('KeyS') || this.isDown('ArrowDown')) y += 1;
      if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
      if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;

      const len = Math.hypot(x, y);
      if (len === 0) {
        return { x: 0, y: 0, active: false };
      }

      return { x: x / len, y: y / len, active: true };
    }

    /**
     * @returns {boolean}
     */
    isSprinting() {
      return this.isDown('ShiftLeft') || this.isDown('ShiftRight');
    }

    /**
     * Clears transient single-frame presses at the end of a tick.
     */
    endFrame() {
      this.justPressed.clear();
    }

    /**
     * Clears held key states when focus leaves the window.
     */
    reset() {
      this.keys.clear();
      this.justPressed.clear();
    }

    /**
     * Detaches all registered event listeners.
     */
    destroy() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      window.removeEventListener('pointermove', this._onPointerMove);
      document.removeEventListener('pointerleave', this._onPointerLeave);
    }
  }

  LockedWard.InputHandler = InputHandler;
})();
