(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});
  const { CONFIG } = LockedWard;

  const RANK_PRIORITY = { S: 4, A: 3, B: 2, C: 1 };

  const DEFAULT_PROGRESS = Object.freeze({
    unlockedLevel: 1,
    currentLevel: 1,
    savedCampaignScore: 0,
    bestCampaignScore: 0,
    totalEscapes: 0,
    cleared: {},
    bestScores: {},
    bestRanks: {},
  });

  /**
   * Manages persistent browser localStorage progression for Locked Ward.
   */
  class ProgressStorage {
    constructor(storageKey = CONFIG.PROGRESS_KEY) {
      this.storageKey = storageKey;
      this.data = this.load();
    }

    /**
     * Loads saved progress from localStorage with safe fallback.
     * @returns {object}
     */
    load() {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (!raw) return this._cloneDefaults();
        const parsed = JSON.parse(raw);

        const unlockedLevel = Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1));
        const currentLevel = Math.max(1, Math.min(unlockedLevel, Number(parsed.currentLevel) || 1));

        return {
          unlockedLevel,
          currentLevel,
          savedCampaignScore: Math.max(0, Number(parsed.savedCampaignScore) || 0),
          bestCampaignScore: Math.max(0, Number(parsed.bestCampaignScore) || 0),
          totalEscapes: Math.max(0, Number(parsed.totalEscapes) || 0),
          cleared: parsed.cleared && typeof parsed.cleared === 'object' ? { ...parsed.cleared } : {},
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
          bestRanks: parsed.bestRanks && typeof parsed.bestRanks === 'object' ? { ...parsed.bestRanks } : {},
        };
      } catch {
        return this._cloneDefaults();
      }
    }

    _cloneDefaults() {
      return {
        ...DEFAULT_PROGRESS,
        cleared: {},
        bestScores: {},
        bestRanks: {},
      };
    }

    save() {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.data));
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }

    /**
     * @param {number} level
     * @returns {boolean}
     */
    isUnlocked(level) {
      return level >= 1 && level <= this.data.unlockedLevel;
    }

    /**
     * @param {number} level
     */
    setCurrentLevel(level) {
      if (!this.isUnlocked(level)) return;
      this.data.currentLevel = level;
      this.save();
    }

    /**
     * Records a level completion, unlocks the next sector, and updates best scores/ranks.
     * @param {object} summary
     * @returns {{ isNewRecord: boolean, unlockedNext: boolean }}
     */
    recordLevelClear(summary) {
      const lvl = summary.level;
      const key = String(lvl);
      const prevBest = this.data.bestScores[key] || 0;
      const isNewRecord = summary.totalScore > prevBest;

      this.data.cleared[key] = true;
      this.data.bestScores[key] = Math.max(prevBest, summary.totalScore);

      const prevRank = this.data.bestRanks[key];
      if (!prevRank || (RANK_PRIORITY[summary.rank] || 0) > (RANK_PRIORITY[prevRank] || 0)) {
        this.data.bestRanks[key] = summary.rank;
      }

      const prevUnlocked = this.data.unlockedLevel;
      if (lvl < 5) {
        this.data.unlockedLevel = Math.max(this.data.unlockedLevel, lvl + 1);
        this.data.currentLevel = lvl + 1;
        this.data.savedCampaignScore = summary.campaignScore;
      } else {
        this.data.totalEscapes += 1;
        this.data.bestCampaignScore = Math.max(this.data.bestCampaignScore, summary.campaignScore);
        this.data.currentLevel = 5;
        this.data.savedCampaignScore = 0;
      }

      this.save();
      return {
        isNewRecord,
        unlockedNext: this.data.unlockedLevel > prevUnlocked,
      };
    }

    /**
     * Returns whether the player has saved progression to continue from.
     * @returns {boolean}
     */
    canContinue() {
      return this.data.unlockedLevel > 1 || this.data.savedCampaignScore > 0;
    }

    /**
     * Resets all saved progress back to Level 1.
     */
    resetAll() {
      this.data = this._cloneDefaults();
      this.save();
    }
  }

  LockedWard.ProgressStorage = ProgressStorage;
})();
