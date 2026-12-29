(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG } = LockedWard;

  /**
   * Tracks keyboard and pointer input mapped to logical canvas coordinates.
   */
  class InputHandler {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{ onPauseToggle?: () => void }} [callbacks]
     */
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.callbacks = callbacks;
      this.keys = new Set();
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
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    }

    /**
     * @param {KeyboardEvent} event
     */
    _handleKeyDown(event) {
      const code = event.code;

      if ((code === 'Escape' || code === 'KeyP') && !event.repeat) {
        this.callbacks.onPauseToggle?.();
        return;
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

      this.pointer.x = ((event.clientX - rect.left) / rect.width) * CONFIG.CANVAS_WIDTH;
      this.pointer.y = ((event.clientY - rect.top) / rect.height) * CONFIG.CANVAS_HEIGHT;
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
     * Clears held key states when focus leaves the window.
     */
    reset() {
      this.keys.clear();
    }

    /**
     * Detaches all registered event listeners.
     */
    destroy() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    }
  }

  LockedWard.InputHandler = InputHandler;
})();
