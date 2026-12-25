'use strict';

/**
 * Locked Ward - Phase 20: localStorage Save & Continue System
 * Persists unlocked levels, completed levels, best scores, and mid-sector
 * player progress (position, health, battery, inventory, and object states).
 */

const SAVE_STORAGE_KEY = 'lockedWardSave_v1';

class SaveManager {
  constructor() {
    this.data = this.load();
  }

  _defaultData() {
    return {
      unlockedLevels: [1, 2, 3, 4, 5],
      completedLevels: [],
      bestScores: {},
      activeRun: null,
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return this._defaultData();
      const parsed = JSON.parse(raw);
      return {
        ...this._defaultData(),
        ...parsed,
        unlockedLevels: Array.isArray(parsed.unlockedLevels) ? parsed.unlockedLevels : [1, 2, 3, 4, 5],
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      };
    } catch {
      return this._defaultData();
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  unlockLevel(levelId) {
    if (!this.data.unlockedLevels.includes(levelId)) {
      this.data.unlockedLevels.push(levelId);
      this.save();
    }
  }

  recordCompletion(levelId, score) {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
    }
    const prevBest = this.data.bestScores[levelId] || 0;
    if (score > prevBest) {
      this.data.bestScores[levelId] = score;
    }
    this.unlockLevel(levelId + 1);
    this.data.activeRun = null;
    this.save();
  }

  saveActiveRun(runState) {
    this.data.activeRun = runState;
    this.save();
  }

  clearActiveRun() {
    this.data.activeRun = null;
    this.save();
  }

  resetAll() {
    this.data = this._defaultData();
    this.save();
  }
}

window.SaveManager = SaveManager;
