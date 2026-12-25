'use strict';

/**
 * Locked Ward - Phase 09: Power Restoration Mechanic & Interactive Objects
 * Supports electrical components, light switches, power breaker puzzles,
 * powered doors, keys, locked doors, batteries, notes, and cabinets.
 */

const SECTOR_INTERACTABLES = {
  1: [
    {
      id: 's1-note-1',
      type: 'note',
      x: 205,
      y: 142,
      label: 'Reception Note',
      title: 'TRIAGE SHIFT LOG — 02:40 AM',
      body: 'Main power collapsed across Wing 01. To restore electricity and open the Powered Airlock: (1) Find the Main Fuse in Emergency Bay A, (2) Flip the Corridor Light Switch, and (3) Align the breakers at the Security Post Electrical Panel. Security Keypad Code: 1968.',
    },
    {
      id: 's1-keypad-1',
      type: 'codePanel',
      x: 980,
      y: 250,
      label: 'Records Keypad',
      code: '1968',
      hint: 'St. Jude founding year (see Reception Note: 1968).',
      reward: { id: 'item-battery', name: 'Battery', kind: 'battery', icon: '🔋' },
    },
    {
      id: 's1-fuse-1',
      type: 'component',
      x: 745,
      y: 115,
      label: 'Main Fuse (60A)',
      componentId: 'comp-fuse-1',
    },
    {
      id: 's1-cabinet-1',
      type: 'cabinet',
      x: 1045,
      y: 118,
      w: 130,
      h: 44,
      label: 'Archive Cabinet',
      reward: { id: 'key-ward', name: 'Ward Keycard', kind: 'key', icon: '🔑' },
    },
    {
      id: 's1-battery-1',
      type: 'battery',
      x: 165,
      y: 530,
      label: 'Lithium Battery',
    },
    {
      id: 's1-switch-1',
      type: 'switch',
      x: 492,
      y: 286,
      label: 'Corridor Light Switch',
      light: { x: 760, y: 360, radius: 240, color: '110, 231, 216' },
    },
    {
      id: 's1-panel-1',
      type: 'panel',
      x: 1050,
      y: 560,
      label: 'Sector 01 Breaker Panel',
      requiredComponent: 'comp-fuse-1',
      requiredComponentName: 'Main Fuse (60A)',
    },
    {
      id: 's1-door-1',
      type: 'poweredDoor',
      x: 1138,
      y: 300,
      w: 18,
      h: 120,
      label: 'Powered Airlock Door',
    },
  ],
  2: [
    {
      id: 's2-note-1',
      type: 'note',
      x: 620,
      y: 328,
      label: 'Patient Chart 301',
      title: 'PATIENT WARD 301 — SECURITY LOG',
      body: 'Live electrical cables and toxic vents are active in the central hall. Grab the Ward 301-A Key in Ward 301-B, unlock Ward 301-A for the Copper Relay & Storage Key, then unlock Equipment Storage for the Backup Capacitor and Breaker Panel. Med-Supply Keypad: 3014.',
    },
    {
      id: 's2-keypad-1',
      type: 'codePanel',
      x: 740,
      y: 328,
      label: 'Nurses Keypad',
      code: '3014',
      hint: 'Check Patient Chart 301 (Code: 3014).',
      reward: { id: 'item-medkit', name: 'Medical Kit', kind: 'medkit', icon: '🩹' },
    },
    {
      id: 's2-key-301a',
      type: 'key',
      x: 315,
      y: 615,
      label: 'Ward 301-A Key',
      keyId: 'key-301a',
    },
    {
      id: 's2-door-301a',
      type: 'lockedDoor',
      x: 408,
      y: 218,
      w: 20,
      h: 110,
      label: 'Ward 301-A Door',
      requiredKey: 'key-301a',
      requiredKeyName: 'Ward 301-A Key',
    },
    {
      id: 's2-fuse-1',
      type: 'component',
      x: 274,
      y: 134,
      label: 'Copper Relay',
      componentId: 'comp-relay-2',
    },
    {
      id: 's2-medkit-1',
      type: 'medkit',
      x: 140,
      y: 230,
      label: 'Medical Kit',
    },
    {
      id: 's2-key-storage',
      type: 'key',
      x: 115,
      y: 80,
      label: 'Storage Key',
      keyId: 'key-storage',
    },
    {
      id: 's2-door-storage',
      type: 'lockedDoor',
      x: 828,
      y: 450,
      w: 20,
      h: 100,
      label: 'Storage Room Door',
      requiredKey: 'key-storage',
      requiredKeyName: 'Storage Key',
    },
    {
      id: 's2-cap-2',
      type: 'component',
      x: 1110,
      y: 420,
      label: 'Backup Capacitor',
      componentId: 'comp-cap-2',
    },
    {
      id: 's2-cabinet-1',
      type: 'cabinet',
      x: 1000,
      y: 483,
      w: 120,
      h: 46,
      label: 'Supply Rack',
      reward: { id: 'item-battery', name: 'Battery', kind: 'battery', icon: '🔋' },
    },
    {
      id: 's2-battery-1',
      type: 'battery',
      x: 160,
      y: 560,
      label: 'Lithium Battery',
    },
    {
      id: 's2-battery-2',
      type: 'battery',
      x: 890,
      y: 250,
      label: 'Lithium Battery',
    },
    {
      id: 's2-switch-1',
      type: 'switch',
      x: 428,
      y: 495,
      label: 'Ward 301 Overhead Switch',
      light: { x: 610, y: 360, radius: 260, color: '56, 189, 248' },
    },
    {
      id: 's2-panel-1',
      type: 'panel',
      x: 1140,
      y: 620,
      label: 'Ward 301 Breaker Panel',
      requiredComponents: ['comp-relay-2', 'comp-cap-2'],
      requiredComponentName: 'Relay & Capacitor',
    },
    {
      id: 's2-door-1',
      type: 'poweredDoor',
      x: 1138,
      y: 88,
      w: 18,
      h: 100,
      label: 'Trauma Powered Door',
    },
  ],
  3: [
    {
      id: 's3-note-1',
      type: 'note',
      x: 490,
      y: 350,
      label: 'Surgical Log',
      title: 'EMERGENCY THEATRE — OVERRIDE',
      body: 'The Generator Control door is locked. Find the Scrub Key in Trauma Isolation, unlock Scrub & Prep Bay for the Generator Keycard & Voltage Coil, grab the Surgical Fuse in the Operating Theatre, flip BOTH switches, and solve the 15s timed Breaker Panel!',
    },
    {
      id: 's3-key-scrub',
      type: 'key',
      x: 310,
      y: 610,
      label: 'Scrub Bay Key',
      keyId: 'key-scrub',
    },
    {
      id: 's3-door-scrub',
      type: 'lockedDoor',
      x: 150,
      y: 268,
      w: 110,
      h: 20,
      label: 'Scrub Bay Door',
      requiredKey: 'key-scrub',
      requiredKeyName: 'Scrub Bay Key',
    },
    {
      id: 's3-key-gen',
      type: 'key',
      x: 110,
      y: 195,
      label: 'Generator Keycard',
      keyId: 'key-gen',
    },
    {
      id: 's3-coil-3',
      type: 'component',
      x: 280,
      y: 115,
      label: 'Voltage Coil',
      componentId: 'comp-coil-3',
    },
    {
      id: 's3-fuse-3',
      type: 'component',
      x: 690,
      y: 175,
      label: 'Surgical Fuse',
      componentId: 'comp-fuse-3',
    },
    {
      id: 's3-medkit-3',
      type: 'medkit',
      x: 140,
      y: 510,
      label: 'Medical Kit',
    },
    {
      id: 's3-door-gen',
      type: 'lockedDoor',
      x: 848,
      y: 310,
      w: 20,
      h: 100,
      label: 'Generator Door',
      requiredKey: 'key-gen',
      requiredKeyName: 'Generator Keycard',
    },
    {
      id: 's3-cabinet-1',
      type: 'cabinet',
      x: 1005,
      y: 543,
      w: 90,
      h: 46,
      label: 'Biohazard Cabinet',
      reward: { id: 'item-battery', name: 'Battery', kind: 'battery', icon: '🔋' },
    },
    {
      id: 's3-battery-1',
      type: 'battery',
      x: 455,
      y: 590,
      label: 'Lithium Battery',
    },
    {
      id: 's3-battery-2',
      type: 'battery',
      x: 920,
      y: 105,
      label: 'Lithium Battery',
    },
    {
      id: 's3-switch-1',
      type: 'switch',
      x: 408,
      y: 230,
      label: 'Scrub Light Switch',
      light: { x: 590, y: 310, radius: 240, color: '94, 234, 212' },
    },
    {
      id: 's3-switch-2',
      type: 'switch',
      x: 868,
      y: 440,
      label: 'Generator Aux Switch',
      light: { x: 1040, y: 360, radius: 250, color: '56, 189, 248' },
    },
    {
      id: 's3-seq-1',
      type: 'sequencePanel',
      x: 595,
      y: 590,
      label: 'Life Support Sequencer',
      sequence: [1, 3, 2, 4],
      reward: { id: 'item-medkit', name: 'Medical Kit', kind: 'medkit', icon: '🩹' },
    },
    {
      id: 's3-panel-1',
      type: 'panel',
      x: 1040,
      y: 360,
      label: 'Theatre Breaker Panel',
      requiredComponents: ['comp-coil-3', 'comp-fuse-3'],
      requiredComponentName: 'Coil & Surgical Fuse',
      requiresAllSwitches: true,
      timedSeconds: 15,
    },
    {
      id: 's3-door-1',
      type: 'poweredDoor',
      x: 1138,
      y: 300,
      w: 18,
      h: 120,
      label: 'Theatre Powered Exit',
    },
  ],
  4: [
    {
      id: 's4-note-1',
      type: 'note',
      x: 240,
      y: 350,
      label: 'Quarantine Memo',
      title: 'SOUTH ISOLATION — LOCKDOWN PROTOCOL',
      body: 'Bio-spores have flooded the lab. Grab the Cell Block Key in Cell Block S-2, unlock Cell Block S-1 for the Core Keycard & Isolation Transformer, recover the Thermal Fuse from the Lab Archive, activate BOTH Air Scrubbers, and solve the 12s Core Breaker!',
    },
    {
      id: 's4-key-cell',
      type: 'key',
      x: 280,
      y: 615,
      label: 'Cell Block Key',
      keyId: 'key-cell-4',
    },
    {
      id: 's4-door-cell',
      type: 'lockedDoor',
      x: 160,
      y: 268,
      w: 96,
      h: 20,
      label: 'Cell Block S-1 Door',
      requiredKey: 'key-cell-4',
      requiredKeyName: 'Cell Block Key',
    },
    {
      id: 's4-key-core',
      type: 'key',
      x: 115,
      y: 195,
      label: 'Core Keycard',
      keyId: 'key-core-4',
    },
    {
      id: 's4-trans-4',
      type: 'component',
      x: 270,
      y: 110,
      label: 'Isolation Transformer',
      componentId: 'comp-trans-4',
    },
    {
      id: 's4-cabinet-lab',
      type: 'cabinet',
      x: 465,
      y: 123,
      w: 90,
      h: 46,
      label: 'Lab Archive',
      reward: { id: 'comp-fuse-4', name: 'Thermal Fuse', kind: 'component', icon: '⚡' },
    },
    {
      id: 's4-medkit-4',
      type: 'medkit',
      x: 115,
      y: 510,
      label: 'Medical Kit',
    },
    {
      id: 's4-battery-1',
      type: 'battery',
      x: 785,
      y: 100,
      label: 'Lithium Battery',
    },
    {
      id: 's4-battery-2',
      type: 'battery',
      x: 785,
      y: 600,
      label: 'Lithium Battery',
    },
    {
      id: 's4-switch-1',
      type: 'switch',
      x: 388,
      y: 230,
      label: 'North Scrubber Switch',
      light: { x: 610, y: 210, radius: 240, color: '94, 234, 212' },
    },
    {
      id: 's4-switch-2',
      type: 'switch',
      x: 660,
      y: 590,
      label: 'South Scrubber Switch',
      light: { x: 660, y: 540, radius: 240, color: '56, 189, 248' },
    },
    {
      id: 's4-door-core',
      type: 'lockedDoor',
      x: 848,
      y: 310,
      w: 20,
      h: 100,
      label: 'Core Security Door',
      requiredKey: 'key-core-4',
      requiredKeyName: 'Core Keycard',
    },
    {
      id: 's4-cabinet-haz',
      type: 'cabinet',
      x: 1015,
      y: 557,
      w: 110,
      h: 54,
      label: 'Hazmat Locker',
      reward: { id: 'item-medkit', name: 'Medical Kit', kind: 'medkit', icon: '🩹' },
    },
    {
      id: 's4-seq-1',
      type: 'sequencePanel',
      x: 1015,
      y: 215,
      label: 'Reactor Phase Sequencer',
      sequence: [2, 4, 1, 3],
      reward: { id: 'item-battery', name: 'Battery', kind: 'battery', icon: '🔋' },
    },
    {
      id: 's4-panel-1',
      type: 'panel',
      x: 1040,
      y: 360,
      label: 'Containment Breaker Panel',
      requiredComponents: ['comp-trans-4', 'comp-fuse-4'],
      requiredComponentName: 'Transformer & Thermal Fuse',
      requiresAllSwitches: true,
      timedSeconds: 12,
    },
    {
      id: 's4-door-1',
      type: 'poweredDoor',
      x: 1138,
      y: 300,
      w: 18,
      h: 120,
      label: 'South Isolation Exit',
    },
  ],
  5: [
    {
      id: 's5-note-1',
      type: 'note',
      x: 240,
      y: 350,
      label: "Chief Engineer's Note",
      title: 'FINAL GRID RESTORATION',
      body: 'To power the Surface Elevator: (1) Grab the Vault Key in Coolant Tunnel, (2) Recover High-Voltage Core, Turbine Rotor (Turbine Locker), and Master Capacitor (Vault), (3) Flip BOTH Grid Switches, and (4) Solve the 10s Master Grid Breaker!',
    },
    {
      id: 's5-key-vault',
      type: 'key',
      x: 112,
      y: 195,
      label: 'Vault Key',
      keyId: 'key-vault-5',
    },
    {
      id: 's5-hv-core',
      type: 'component',
      x: 295,
      y: 105,
      label: 'High-Voltage Core',
      componentId: 'comp-hv-5',
    },
    {
      id: 's5-door-vault',
      type: 'lockedDoor',
      x: 160,
      y: 432,
      w: 96,
      h: 20,
      label: 'Vault Security Door',
      requiredKey: 'key-vault-5',
      requiredKeyName: 'Vault Key',
    },
    {
      id: 's5-cap-5',
      type: 'component',
      x: 280,
      y: 590,
      label: 'Master Capacitor',
      componentId: 'comp-cap-5',
    },
    {
      id: 's5-key-grid',
      type: 'key',
      x: 790,
      y: 360,
      label: 'Chief Engineer Keycard',
      keyId: 'key-grid-5',
    },
    {
      id: 's5-cabinet-turbine',
      type: 'cabinet',
      x: 463,
      y: 119,
      w: 86,
      h: 46,
      label: 'Turbine Locker',
      reward: { id: 'comp-rotor-5', name: 'Turbine Rotor', kind: 'component', icon: '⚡' },
    },
    {
      id: 's5-cabinet-fuel',
      type: 'cabinet',
      x: 151,
      y: 599,
      w: 110,
      h: 46,
      label: 'Fuel Rack',
      reward: { id: 'item-medkit', name: 'Medical Kit', kind: 'medkit', icon: '🩹' },
    },
    {
      id: 's5-medkit-5',
      type: 'medkit',
      x: 420,
      y: 600,
      label: 'Medical Kit',
    },
    {
      id: 's5-battery-1',
      type: 'battery',
      x: 785,
      y: 170,
      label: 'Lithium Battery',
    },
    {
      id: 's5-battery-2',
      type: 'battery',
      x: 785,
      y: 540,
      label: 'Lithium Battery',
    },
    {
      id: 's5-switch-1',
      type: 'switch',
      x: 388,
      y: 230,
      label: 'Coolant Pump Switch',
      light: { x: 580, y: 240, radius: 240, color: '94, 234, 212' },
    },
    {
      id: 's5-switch-2',
      type: 'switch',
      x: 660,
      y: 410,
      label: 'Turbine Ignition Switch',
      light: { x: 640, y: 500, radius: 240, color: '56, 189, 248' },
    },
    {
      id: 's5-door-grid',
      type: 'lockedDoor',
      x: 848,
      y: 310,
      w: 20,
      h: 100,
      label: 'Grid Security Door',
      requiredKey: 'key-grid-5',
      requiredKeyName: 'Chief Engineer Keycard',
    },
    {
      id: 's5-gen-1',
      type: 'generator',
      x: 1010,
      y: 205,
      label: 'Auxiliary Generator',
      reward: { id: 'item-battery', name: 'Battery', kind: 'battery', icon: '🔋' },
    },
    {
      id: 's5-panel-1',
      type: 'panel',
      x: 1010,
      y: 568,
      label: 'Master Grid Breaker',
      requiredComponents: ['comp-hv-5', 'comp-cap-5', 'comp-rotor-5'],
      requiredComponentName: 'HV Core, Rotor & Capacitor',
      requiresAllSwitches: true,
      timedSeconds: 10,
    },
    {
      id: 's5-door-1',
      type: 'poweredDoor',
      x: 1138,
      y: 300,
      w: 18,
      h: 120,
      label: 'Surface Elevator Door',
    },
  ],
};

class InteractiveManager {
  /**
   * @param {number} levelId
   * @param {import('./environment').HospitalEnvironment} environment
   */
  constructor(levelId, environment) {
    this.levelId = levelId;
    this.environment = environment;
    this.items = (SECTOR_INTERACTABLES[levelId] || SECTOR_INTERACTABLES[1]).map(
      (item) => ({
        ...item,
        collected: false,
        searched: false,
        isOn: false,
        unlocked: false,
        powered: false,
      })
    );

    this.inventory = [];
    this.nearest = null;
    this.toastText = '';
    this.toastTimer = 0;

    this.powerRestored = false;
    this.syncDoors();
  }

  /**
   * Calculate sector power restoration progress (0 - 100%).
   * Milestones: Component collected (33%), Switch ON (33%), Panel Solved (34%).
   */
  getPowerProgress() {
    const comps = this.items.filter((i) => i.type === 'component');
    const switches = this.items.filter((i) => i.type === 'switch');
    const panelDone = this.items.some((i) => i.type === 'panel' && i.powered);

    const hasCompInInv = (id) => this.hasItem(id);
    const collectedComps = comps.filter((i) => i.collected).length;
    const cabinetComps = this.items.filter(
      (i) => i.type === 'cabinet' && i.reward && i.reward.kind === 'component' && hasCompInInv(i.reward.id)
    ).length;
    const totalComps = comps.length + this.items.filter((i) => i.type === 'cabinet' && i.reward && i.reward.kind === 'component').length;

    const compPct = totalComps
      ? ((collectedComps + cabinetComps) / totalComps) * 33
      : 33;
    const switchPct = switches.length
      ? (switches.filter((i) => i.isOn).length / switches.length) * 33
      : 33;
    const panelPct = panelDone ? 34 : 0;

    return Math.round(compPct + switchPct + panelPct);
  }

  restoreSectorPower() {
    this.powerRestored = true;
    for (const item of this.items) {
      if (item.type === 'panel') item.powered = true;
      if (item.type === 'switch') item.isOn = true;
      if (item.type === 'poweredDoor') item.unlocked = true;
    }
    this.syncDoors();
    this.showToast('SECTOR ELECTRICITY RESTORED (100%) — POWERED DOORS OPEN!');
  }

  syncDoors() {
    this.environment.solids = this.environment.solids.filter(
      (s) => s.kind !== 'lockedDoor' && s.kind !== 'poweredDoor'
    );
    for (const item of this.items) {
      if ((item.type === 'lockedDoor' || item.type === 'poweredDoor') && !item.unlocked) {
        this.environment.solids.push({
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
          kind: item.type,
          label: item.label,
        });
      }
    }
  }

  addToInventory(entry) {
    const existing = this.inventory.find((i) => i.id === entry.id);
    if (existing) {
      existing.count += 1;
    } else {
      this.inventory.push({ ...entry, count: 1 });
    }
  }

  hasItem(id) {
    return this.inventory.some((i) => i.id === id && i.count > 0);
  }

  consumeBattery() {
    const idx = this.inventory.findIndex((i) => i.kind === 'battery' && i.count > 0);
    if (idx === -1) return false;
    this.inventory[idx].count -= 1;
    if (this.inventory[idx].count <= 0) {
      this.inventory.splice(idx, 1);
    }
    return true;
  }

  consumeMedkit() {
    const idx = this.inventory.findIndex((i) => i.kind === 'medkit' && i.count > 0);
    if (idx === -1) return false;
    this.inventory[idx].count -= 1;
    if (this.inventory[idx].count <= 0) {
      this.inventory.splice(idx, 1);
    }
    return true;
  }

  hasPanelRequirements(panel) {
    if (Array.isArray(panel.requiredComponents)) {
      return panel.requiredComponents.every((id) => this.hasItem(id));
    }
    if (panel.requiredComponent) {
      return this.hasItem(panel.requiredComponent);
    }
    return true;
  }

  showToast(message) {
    this.toastText = message;
    this.toastTimer = 3.0;
  }

  getItemCenter(item) {
    if (item.w && item.h) {
      return { x: item.x + item.w / 2, y: item.y + item.h / 2 };
    }
    return { x: item.x, y: item.y };
  }

  update(dt, player) {
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
    }

    let best = null;
    let bestDist = 76;

    for (const item of this.items) {
      if (item.collected) continue;
      if ((item.type === 'lockedDoor' || item.type === 'poweredDoor') && item.unlocked) {
        continue;
      }

      const c = this.getItemCenter(item);
      const dist = Math.hypot(player.x - c.x, player.y - c.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    }

    this.nearest = best;
  }

  getPromptText() {
    const item = this.nearest;
    if (!item) return '';

    switch (item.type) {
      case 'component':
        return `[E] Collect ${item.label}`;
      case 'key':
        return `[E] Pick up ${item.label}`;
      case 'medkit':
        return `[E] Pick up ${item.label}`;
      case 'battery':
        return `[E] Pick up ${item.label}`;
      case 'note':
        return `[E] Read ${item.label}`;
      case 'cabinet':
        return item.searched ? `${item.label} (Empty)` : `[E] Search ${item.label}`;
      case 'switch':
        return `[E] Toggle ${item.label} (${item.isOn ? 'ON' : 'OFF'})`;
      case 'panel':
        if (item.powered) return `${item.label} (ONLINE)`;
        return this.hasPanelRequirements(item)
          ? `[E] Open ${item.label}`
          : `NEEDS ${item.requiredComponentName}`;
      case 'codePanel':
        return item.powered ? `${item.label} (UNLOCKED)` : `[E] Enter Code (${item.label})`;
      case 'sequencePanel':
        return item.powered ? `${item.label} (SYNCED)` : `[E] Align Sequence (${item.label})`;
      case 'generator':
        return item.powered ? `${item.label} (RUNNING)` : `[E] Start ${item.label}`;
      case 'poweredDoor':
        return this.powerRestored
          ? `${item.label} (OPEN)`
          : `UNPOWERED — Restore Sector Electricity`;
      case 'lockedDoor':
        return this.hasItem(item.requiredKey)
          ? `[E] Unlock ${item.label}`
          : `LOCKED — Needs ${item.requiredKeyName}`;
      default:
        return '[E] Interact';
    }
  }

  /**
   * @param {{
   *   onOpenNote?: (title: string, body: string) => void,
   *   onOpenPowerPuzzle?: (panel: object) => void,
   * }} callbacks
   */
  interact(callbacks = {}) {
    const item = this.nearest;
    if (!item) return;

    switch (item.type) {
      case 'component': {
        item.collected = true;
        this.addToInventory({
          id: item.componentId,
          name: item.label,
          kind: 'component',
          icon: '⚡',
        });
        if (callbacks.audio) callbacks.audio.playPickup();
        this.showToast(`Collected ${item.label}! Bring it to the Breaker Panel.`);
        break;
      }
      case 'battery': {
        item.collected = true;
        this.addToInventory({
          id: 'item-battery',
          name: 'Battery',
          kind: 'battery',
          icon: '🔋',
        });
        if (callbacks.audio) callbacks.audio.playPickup();
        this.showToast('Collected Lithium Battery (Press R to recharge)');
        break;
      }
      case 'key': {
        item.collected = true;
        this.addToInventory({
          id: item.keyId || item.id,
          name: item.label,
          kind: 'key',
          icon: '🔑',
        });
        if (callbacks.audio) callbacks.audio.playPickup();
        this.showToast(`Collected ${item.label}`);
        break;
      }
      case 'medkit': {
        item.collected = true;
        this.addToInventory({
          id: 'item-medkit',
          name: 'Medical Kit',
          kind: 'medkit',
          icon: '🩹',
        });
        if (callbacks.audio) callbacks.audio.playPickup();
        this.showToast('Collected Medical Kit (Press H to heal +35 HP)');
        break;
      }
      case 'note': {
        this.addToInventory({
          id: item.id,
          name: item.label,
          kind: 'note',
          icon: '📄',
          title: item.title,
          body: item.body,
        });
        if (callbacks.audio) callbacks.audio.playPickup();
        if (callbacks.onOpenNote) {
          callbacks.onOpenNote(item.title, item.body);
        }
        break;
      }
      case 'cabinet': {
        if (item.searched) {
          this.showToast(`${item.label} is already empty.`);
          return;
        }
        item.searched = true;
        if (callbacks.audio) callbacks.audio.playDoor();
        if (item.reward) {
          this.addToInventory(item.reward);
          this.showToast(`Found ${item.reward.name} inside ${item.label}!`);
        } else {
          this.showToast(`${item.label} was empty.`);
        }
        break;
      }
      case 'switch': {
        item.isOn = !item.isOn;
        if (callbacks.audio) callbacks.audio.playSwitch();
        this.showToast(`${item.label}: ${item.isOn ? 'ON' : 'OFF'}`);
        break;
      }
      case 'panel': {
        if (item.powered) {
          this.showToast(`${item.label} is already online.`);
          return;
        }
        if (!this.hasPanelRequirements(item)) {
          if (callbacks.audio) callbacks.audio.playAlarm();
          this.showToast(`Missing ${item.requiredComponentName}! Search the sector first.`);
          return;
        }
        if (item.requiresAllSwitches && !this.items.filter((i) => i.type === 'switch').every((i) => i.isOn)) {
          if (callbacks.audio) callbacks.audio.playAlarm();
          this.showToast('Activate ALL sector light switches before overriding this panel!');
          return;
        }
        if (callbacks.audio) callbacks.audio.playSwitch();
        if (callbacks.onOpenPowerPuzzle) {
          callbacks.onOpenPowerPuzzle(item);
        }
        break;
      }
      case 'codePanel': {
        if (item.powered) {
          this.showToast(`${item.label} already unlocked.`);
          return;
        }
        if (callbacks.onOpenCodePanel) callbacks.onOpenCodePanel(item);
        break;
      }
      case 'sequencePanel': {
        if (item.powered) {
          this.showToast(`${item.label} already synchronized.`);
          return;
        }
        if (callbacks.onOpenSequencePanel) callbacks.onOpenSequencePanel(item);
        break;
      }
      case 'generator': {
        if (item.powered) {
          this.showToast(`${item.label} is already running.`);
          return;
        }
        if (callbacks.onOpenGenerator) callbacks.onOpenGenerator(item);
        break;
      }
      case 'poweredDoor': {
        if (callbacks.audio) callbacks.audio.playAlarm();
        this.showToast('Powered Door requires 100% sector electricity.');
        break;
      }
      case 'lockedDoor': {
        if (this.hasItem(item.requiredKey)) {
          item.unlocked = true;
          this.syncDoors();
          if (callbacks.audio) callbacks.audio.playDoor();
          this.showToast(`Unlocked ${item.label}!`);
        } else {
          if (callbacks.audio) callbacks.audio.playAlarm();
          this.showToast(`Locked! Requires ${item.requiredKeyName}.`);
        }
        break;
      }
      default:
        break;
    }
  }

  render(ctx, elapsedTime) {
    // Active switch lights
    for (const item of this.items) {
      if (item.type === 'switch' && item.isOn && item.light) {
        const g = ctx.createRadialGradient(
          item.light.x,
          item.light.y,
          10,
          item.light.x,
          item.light.y,
          item.light.radius
        );
        g.addColorStop(0, `rgba(${item.light.color}, 0.25)`);
        g.addColorStop(1, `rgba(${item.light.color}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(
          item.light.x - item.light.radius,
          item.light.y - item.light.radius,
          item.light.radius * 2,
          item.light.radius * 2
        );
      }
    }

    // Restored hospital overhead glow when power is 100%
    if (this.powerRestored) {
      ctx.fillStyle = 'rgba(110, 231, 216, 0.06)';
      ctx.fillRect(48, 48, 1184, 624);
    }

    for (const item of this.items) {
      if (item.collected) continue;
      if ((item.type === 'lockedDoor' || item.type === 'poweredDoor') && item.unlocked) {
        continue;
      }

      const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 4);
      ctx.save();

      switch (item.type) {
        case 'component': {
          // Glowing electrical fuse / coil pickup
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(item.x, item.y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.font = '700 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚡', item.x, item.y + 5);
          break;
        }
        case 'key': {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(item.x, item.y, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.font = '700 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔑', item.x, item.y + 4);
          break;
        }
        case 'medkit': {
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.fillRect(item.x - 11, item.y - 9, 22, 18);
          ctx.strokeRect(item.x - 11, item.y - 9, 22, 18);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(item.x - 2, item.y - 6, 4, 12);
          ctx.fillRect(item.x - 6, item.y - 2, 12, 4);
          break;
        }
        case 'battery': {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = `rgba(94, 234, 212, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.fillRect(item.x - 8, item.y - 12, 16, 24);
          ctx.strokeRect(item.x - 8, item.y - 12, 16, 24);
          ctx.fillStyle = '#5eead4';
          ctx.fillRect(item.x - 4, item.y - 15, 8, 3);
          ctx.fillRect(item.x - 5, item.y - 5, 10, 10);
          break;
        }
        case 'note': {
          ctx.fillStyle = '#e2e8f0';
          ctx.strokeStyle = `rgba(94, 234, 212, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.fillRect(item.x - 10, item.y - 12, 20, 24);
          ctx.strokeRect(item.x - 10, item.y - 12, 20, 24);
          ctx.fillStyle = '#475569';
          ctx.fillRect(item.x - 6, item.y - 6, 12, 2);
          ctx.fillRect(item.x - 6, item.y - 1, 10, 2);
          ctx.fillRect(item.x - 6, item.y + 4, 12, 2);
          break;
        }
        case 'switch': {
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = item.isOn ? '#5eead4' : '#94a3b8';
          ctx.lineWidth = 1.5;
          ctx.fillRect(item.x - 8, item.y - 8, 16, 16);
          ctx.strokeRect(item.x - 8, item.y - 8, 16, 16);
          ctx.fillStyle = item.isOn ? '#5eead4' : '#ef4444';
          ctx.beginPath();
          ctx.arc(item.x, item.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'codePanel':
        case 'sequencePanel':
        case 'generator': {
          ctx.fillStyle = '#111922';
          ctx.strokeStyle = item.powered ? '#22c55e' : '#38bdf8';
          ctx.lineWidth = 2;
          ctx.fillRect(item.x - 14, item.y - 12, 28, 24);
          ctx.strokeRect(item.x - 14, item.y - 12, 28, 24);
          ctx.fillStyle = item.powered ? '#4ade80' : '#38bdf8';
          ctx.font = '700 11px "Share Tech Mono", monospace';
          ctx.textAlign = 'center';
          const tag = item.type === 'codePanel' ? 'PIN' : item.type === 'sequencePanel' ? 'SEQ' : 'GEN';
          ctx.fillText(tag, item.x, item.y + 4);
          break;
        }
        case 'panel': {
          ctx.fillStyle = '#162028';
          ctx.strokeStyle = item.powered ? '#5eead4' : '#f59e0b';
          ctx.lineWidth = 2;
          ctx.fillRect(item.x - 18, item.y - 14, 36, 28);
          ctx.strokeRect(item.x - 18, item.y - 14, 36, 28);
          ctx.fillStyle = item.powered ? '#5eead4' : '#ef4444';
          ctx.fillRect(item.x - 8, item.y - 4, 6, 6);
          ctx.fillStyle = item.powered ? '#5eead4' : '#f59e0b';
          ctx.fillRect(item.x + 2, item.y - 4, 6, 6);
          break;
        }
        case 'cabinet': {
          if (!item.searched) {
            ctx.strokeStyle = `rgba(94, 234, 212, ${(pulse * 0.8).toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(item.x - 2, item.y - 2, item.w + 4, item.h + 4);
          }
          break;
        }
        case 'poweredDoor':
        case 'lockedDoor': {
          ctx.fillStyle = '#291215';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.fillRect(item.x, item.y, item.w, item.h);
          ctx.strokeRect(item.x, item.y, item.w, item.h);
          // Caution stripes
          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          for (let sy = item.y + 6; sy < item.y + item.h - 10; sy += 18) {
            ctx.fillRect(item.x + 3, sy, item.w - 6, 8);
          }
          break;
        }
        default:
          break;
      }
      ctx.restore();
    }

    if (this.nearest) {
      const c = this.getItemCenter(this.nearest);
      const text = this.getPromptText();
      ctx.save();
      ctx.font = '600 12px "Share Tech Mono", monospace';
      const padX = 10;
      const boxW = ctx.measureText(text).width + padX * 2;
      const boxX = Math.max(56, Math.min(1224 - boxW, c.x - boxW / 2));
      const boxY = Math.max(54, c.y - 42);

      ctx.fillStyle = 'rgba(5, 10, 14, 0.9)';
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(boxX, boxY, boxW, 24);
      ctx.strokeRect(boxX, boxY, boxW, 24);

      ctx.fillStyle = '#e2e8e4';
      ctx.textAlign = 'center';
      ctx.fillText(text, boxX + boxW / 2, boxY + 16);
      ctx.restore();
    }
  }
}

window.InteractiveManager = InteractiveManager;
