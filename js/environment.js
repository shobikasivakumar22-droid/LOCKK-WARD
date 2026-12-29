(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  /**
   * Builds Level 1 ("Abandoned Entrance") environment data.
   */
  function createLevel1Environment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'entrance',
        name: 'ABANDONED ENTRANCE',
        x: 48,
        y: 288,
        w: 220,
        h: 148,
        floorColor: '#102424',
        tileAltColor: '#142d2d',
        accentColor: '#00f5b8',
        stripeColor: 'rgba(0, 245, 184, 0.16)',
      },
      {
        id: 'corridor',
        name: 'MAIN CORRIDOR',
        x: 268,
        y: 288,
        w: 964,
        h: 148,
        floorColor: '#122220',
        tileAltColor: '#162926',
        accentColor: '#1ea896',
        stripeColor: 'rgba(30, 168, 150, 0.2)',
      },
      {
        id: 'ward-4a',
        name: 'PATIENT WARD 4A',
        x: 48,
        y: 56,
        w: 390,
        h: 232,
        floorColor: '#102229',
        tileAltColor: '#142a33',
        accentColor: '#38bdf8',
      },
      {
        id: 'nurse-station',
        name: 'NURSE STATION',
        x: 438,
        y: 56,
        w: 400,
        h: 232,
        floorColor: '#211c13',
        tileAltColor: '#292217',
        accentColor: '#f59e0b',
      },
      {
        id: 'med-lab',
        name: 'MED LAB',
        x: 838,
        y: 56,
        w: 394,
        h: 232,
        floorColor: '#14192b',
        tileAltColor: '#192036',
        accentColor: '#6366f1',
      },
      {
        id: 'supply-prep',
        name: 'SUPPLY / PREP',
        x: 48,
        y: 436,
        w: 390,
        h: 236,
        floorColor: '#182117',
        tileAltColor: '#1d281c',
        accentColor: '#84cc16',
      },
      {
        id: 'waiting-lobby',
        name: 'ISOLATION LOBBY',
        x: 438,
        y: 436,
        w: 400,
        h: 236,
        floorColor: '#21151c',
        tileAltColor: '#281a22',
        accentColor: '#ec4899',
      },
      {
        id: 'locked-exit',
        name: 'EXIT AIRLOCK',
        x: 838,
        y: 436,
        w: 394,
        h: 236,
        floorColor: '#1d1216',
        tileAltColor: '#24161b',
        accentColor: '#ef4444',
      },
    ];

    const t = 14;
    const walls = [
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      { x: 431, y: 56, w: t, h: 110 },
      { x: 431, y: 218, w: t, h: 70 },
      { x: 831, y: 56, w: t, h: 232 },

      { x: 431, y: 436, w: t, h: 236 },
      { x: 831, y: 436, w: t, h: 100 },
      { x: 831, y: 590, w: t, h: 82 },

      { x: 48, y: 281, w: 132, h: t },
      { x: 248, y: 281, w: 344, h: t },
      { x: 664, y: 281, w: 324, h: t },
      { x: 1056, y: 281, w: 176, h: t },

      { x: 48, y: 429, w: 162, h: t },
      { x: 278, y: 429, w: 294, h: t },
      { x: 644, y: 429, w: 344, h: t },
      { x: 1056, y: 429, w: 176, h: t },
    ];

    const doors = [
      {
        id: 'door-entrance-main',
        x: 42,
        y: 318,
        length: 88,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'sealed-outside',
        lockMessage: 'ENTRANCE SHUTTER WELDED SHUT FROM OUTSIDE',
        angle: 0,
        color: '#1b3538',
        frameColor: '#00f5b8',
      },
      { id: 'door-ward-4a', x: 180, y: 283, length: 68, orientation: 'h', state: 'ajar', angle: -0.85, color: '#2b4f5e', frameColor: '#4c7b8c' },
      { id: 'door-nurse', x: 592, y: 283, length: 72, orientation: 'h', state: 'open', angle: -1.15, color: '#5c4625', frameColor: '#8c6b3b' },
      {
        id: 'door-lab',
        x: 988,
        y: 283,
        length: 68,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'key-lab',
        requiredKeyName: 'LAB KEYCARD',
        lockColor: '#00f5b8',
        lockMessage: 'MED LAB LOCKED — REQUIRES LAB KEYCARD',
        angle: 0,
        color: '#252f59',
        frameColor: '#00f5b8',
      },
      { id: 'door-supply', x: 210, y: 431, length: 68, orientation: 'h', state: 'open', angle: 1.05, color: '#3a4a2a', frameColor: '#67824b' },
      { id: 'door-lobby', x: 572, y: 431, length: 72, orientation: 'h', state: 'ajar', angle: 0.85, color: '#542d42', frameColor: '#8a4c6e' },
      {
        id: 'door-exit-entry',
        x: 988,
        y: 431,
        length: 68,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'key-exit',
        requiredKeyName: 'EXIT OVERRIDE KEY',
        lockColor: '#fbbf24',
        lockMessage: 'EXIT AIRLOCK SEALED — REQUIRES EXIT OVERRIDE KEY',
        angle: 0,
        color: '#451d23',
        frameColor: '#fbbf24',
      },
      { id: 'door-ward-nurse', x: 433, y: 166, length: 52, orientation: 'v', state: 'ajar', angle: 0.95, color: '#344c54', frameColor: '#5e8491' },
      {
        id: 'door-lobby-exit',
        x: 833,
        y: 536,
        length: 54,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'key-exit',
        requiredKeyName: 'EXIT OVERRIDE KEY',
        lockColor: '#fbbf24',
        lockMessage: 'SECURITY PARTITION — REQUIRES EXIT OVERRIDE KEY',
        angle: 0,
        color: '#451d23',
        frameColor: '#fbbf24',
      },
      {
        id: 'door-bulkhead',
        x: 1228,
        y: 318,
        length: 88,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'bulkhead-sealed',
        lockMessage: 'EAST CORRIDOR BULKHEAD WELDED — USE EXIT AIRLOCK',
        angle: 0,
        color: '#3b1c22',
        frameColor: '#ef4444',
      },
    ];

    const props = [
      { type: 'desk', x: 64, y: 298, w: 56, h: 24, fill: '#183033', stroke: '#2c6b6b' },
      { type: 'cart', x: 184, y: 386, w: 54, h: 30, fill: '#472529', stroke: '#9c4b54' },

      { type: 'bed', x: 82, y: 86, w: 108, h: 52, sheetColor: '#256b7a', pillowColor: '#7dc7d6' },
      { type: 'bed', x: 82, y: 174, w: 108, h: 52, sheetColor: '#1f5a66', pillowColor: '#6fb4c2' },
      { type: 'monitor', x: 204, y: 94, w: 24, h: 24, screenColor: '#22d3ee' },
      { type: 'iv-stand', x: 206, y: 186, r: 10, bagColor: '#38bdf8' },
      { type: 'cabinet', x: 320, y: 82, w: 86, h: 34, fill: '#1b3540', stroke: '#3a6678' },

      { type: 'desk', x: 510, y: 118, w: 220, h: 46, fill: '#3d2f1d', stroke: '#8c6b3b' },
      { type: 'desk', x: 510, y: 118, w: 42, h: 102, fill: '#3d2f1d', stroke: '#8c6b3b' },
      { type: 'monitor', x: 586, y: 126, w: 28, h: 22, screenColor: '#fbbf24' },
      { type: 'monitor', x: 660, y: 126, w: 28, h: 22, screenColor: '#34d399' },
      { type: 'chair', x: 598, y: 186, r: 13, color: '#9a5b25' },
      { type: 'chair', x: 676, y: 186, r: 13, color: '#9a5b25' },
      { type: 'cabinet', x: 760, y: 80, w: 54, h: 90, fill: '#2e2418', stroke: '#6e5637' },

      { type: 'op-table', x: 970, y: 132, w: 122, h: 56, padColor: '#2d3b66', lampHalo: '#818cf8' },
      { type: 'lab-bench', x: 862, y: 78, w: 170, h: 34, fill: '#1f2847', stroke: '#4f5d96', vials: ['#22d3ee', '#a855f7', '#34d399'] },
      { type: 'cabinet', x: 1152, y: 86, w: 56, h: 120, fill: '#1d2542', stroke: '#4d5b91' },

      { type: 'wheelchair', x: 342, y: 348, angle: 0.3, color: '#2ea89c' },
      { type: 'cart', x: 778, y: 312, w: 66, h: 34, fill: '#6b2229', stroke: '#c94a55' },
      { type: 'extinguisher', x: 406, y: 300, r: 8 },
      { type: 'extinguisher', x: 856, y: 412, r: 8 },

      { type: 'rack', x: 78, y: 468, w: 118, h: 38, fill: '#263322', stroke: '#5d7a46', crates: ['#84cc16', '#f59e0b', '#ef4444'] },
      { type: 'rack', x: 78, y: 598, w: 158, h: 40, fill: '#263322', stroke: '#5d7a46', crates: ['#22d3ee', '#84cc16', '#f59e0b'] },
      { type: 'bed', x: 282, y: 520, w: 102, h: 48, sheetColor: '#364d2b', pillowColor: '#769c5b' },

      { type: 'waiting-row', x: 472, y: 598, count: 4, color: '#9d3668' },
      { type: 'waiting-row', x: 676, y: 598, count: 3, color: '#287a82' },
      { type: 'table', x: 582, y: 524, w: 86, h: 42, fill: '#33202b', stroke: '#73445e' },
      { type: 'cooler', x: 464, y: 462, w: 28, h: 28, glow: '#38bdf8' },

      { type: 'breaker', x: 1172, y: 472, w: 38, h: 86 },
      { type: 'rack', x: 866, y: 598, w: 120, h: 40, fill: '#2b181d', stroke: '#8f3947', crates: ['#ef4444', '#f59e0b'] },
      { type: 'hazard-pad', x: 1066, y: 516, w: 96, h: 96 },
    ];

    const decorations = [
      { type: 'welcome-mat', x: 54, y: 326, w: 40, h: 72 },
      { type: 'stain', x: 148, y: 248, rx: 28, ry: 18, color: 'rgba(130, 20, 26, 0.38)' },
      { type: 'stain', x: 632, y: 360, rx: 46, ry: 24, color: 'rgba(18, 46, 44, 0.45)' },
      { type: 'stain', x: 1038, y: 196, rx: 32, ry: 20, color: 'rgba(140, 24, 34, 0.42)' },
      { type: 'stain', x: 962, y: 512, rx: 36, ry: 22, color: 'rgba(128, 20, 28, 0.35)' },
      { type: 'papers', x: 548, y: 212, count: 4 },
      { type: 'papers', x: 626, y: 536, count: 3 },
      { type: 'papers', x: 356, y: 388, count: 3 },
      { type: 'vent', x: 266, y: 328, w: 40, h: 24 },
      { type: 'vent', x: 904, y: 364, w: 40, h: 24 },
      { type: 'cross', x: 628, y: 362, size: 32 },
    ];

    const windows = [
      { x: 136, y: 44, w: 120, h: 12, dir: 'down' },
      { x: 968, y: 44, w: 128, h: 12, dir: 'down' },
      { x: 540, y: 670, w: 136, h: 12, dir: 'up' },
    ];

    const lights = [
      { x: 126, y: 362, radius: 155, color: 'rgba(0, 245, 184, 0.2)', flicker: false },
      { x: 212, y: 150, radius: 150, color: 'rgba(56, 189, 248, 0.22)', flicker: false },
      { x: 610, y: 145, radius: 185, color: 'rgba(245, 158, 11, 0.26)', flicker: true },
      { x: 1046, y: 158, radius: 180, color: 'rgba(99, 102, 241, 0.26)', flicker: false },
      { x: 380, y: 362, radius: 190, color: 'rgba(45, 212, 191, 0.2)', flicker: true },
      { x: 760, y: 362, radius: 175, color: 'rgba(45, 212, 191, 0.17)', flicker: false },
      { x: 1155, y: 362, radius: 165, color: 'rgba(239, 68, 68, 0.28)', flicker: true },
      { x: 215, y: 545, radius: 150, color: 'rgba(132, 204, 22, 0.18)', flicker: false },
      { x: 590, y: 535, radius: 165, color: 'rgba(236, 72, 153, 0.18)', flicker: false },
      { x: 1114, y: 564, radius: 185, color: 'rgba(239, 68, 68, 0.3)', flicker: true },
    ];

    const keys = [
      { id: 'key-lab', name: 'LAB KEYCARD', room: 'NURSE STATION', x: 638, y: 196, color: '#00f5b8', collected: false },
      { id: 'key-exit', name: 'EXIT OVERRIDE KEY', room: 'MED LAB', x: 1122, y: 160, color: '#fbbf24', collected: false },
    ];

    const interactables = [
      {
        id: 'note-entrance',
        type: 'note',
        label: 'ENTRANCE LOCKDOWN NOTICE',
        x: 120,
        y: 312,
        color: '#00f5b8',
        inspected: false,
        message: 'NOTICE: Entrance shutters sealed. Lab Keycard left at Nurse Station; Exit Key secured in Med Lab.',
      },
      {
        id: 'note-ward',
        type: 'note',
        label: 'PATIENT CHART #409',
        x: 264,
        y: 132,
        color: '#38bdf8',
        inspected: false,
        message: 'CHART #409: Night nurse locked Med Lab before evacuating. Check the Nurse Station desk for the keycard.',
      },
      {
        id: 'terminal-nurse',
        type: 'terminal',
        label: 'SECURITY TERMINAL',
        x: 552,
        y: 208,
        color: '#fbbf24',
        inspected: false,
        message: 'TERMINAL LOG: Exit Airlock requires physical Override Key stored inside Med Lab.',
      },
      {
        id: 'med-kit-supply',
        type: 'medkit',
        label: 'ADRENALINE SUPPLY KIT',
        x: 162,
        y: 538,
        color: '#84cc16',
        inspected: false,
        message: 'ADRENALINE INJECTOR USED: Health & sprint stamina restored.',
      },
    ];

    const batteries = [
      { id: 'l1-bat-1', x: 248, y: 224, charge: 45, collected: false },
      { id: 'l1-bat-2', x: 736, y: 512, charge: 45, collected: false },
    ];

    const exitZone = {
      x: 1114,
      y: 564,
      radius: 36,
      label: 'EXTRACTION LIFT',
      requiredKey: 'key-exit',
    };

    return {
      level: 1,
      levelName: 'LEVEL 1: ABANDONED ENTRANCE',
      darknessAlpha: 0.72,
      spawn: { x: 116, y: 362 },
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
      emergencyLights: [],
      hazards: [],
      keys,
      batteries,
      interactables,
      exitZone,
    };
  }

  /**
   * Builds Level 2 ("Dark Corridor") environment data:
   * blackout corridors, sweeping emergency lights, moving hazards, extra obstacles, and 3-key progression.
   */
  function createLevel2Environment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'lift-landing',
        name: 'ELEVATOR LANDING',
        x: 48,
        y: 56,
        w: 272,
        h: 174,
        floorColor: '#0c181a',
        tileAltColor: '#102022',
        accentColor: '#00f5b8',
      },
      {
        id: 'north-corridor',
        name: 'NORTH BLACKOUT HALL',
        x: 320,
        y: 56,
        w: 560,
        h: 174,
        floorColor: '#0b1417',
        tileAltColor: '#0f1b1f',
        accentColor: '#ef4444',
        stripeColor: 'rgba(239, 68, 68, 0.16)',
      },
      {
        id: 'surgical-annex',
        name: 'SURGICAL ANNEX',
        x: 880,
        y: 56,
        w: 352,
        h: 174,
        floorColor: '#101526',
        tileAltColor: '#151c33',
        accentColor: '#38bdf8',
      },
      {
        id: 'west-corridor',
        name: 'WEST SPINE CORRIDOR',
        x: 48,
        y: 230,
        w: 272,
        h: 246,
        floorColor: '#101718',
        tileAltColor: '#151e20',
        accentColor: '#f59e0b',
        stripeColor: 'rgba(245, 158, 11, 0.15)',
      },
      {
        id: 'central-crossroads',
        name: 'QUARANTINE MAZE',
        x: 320,
        y: 230,
        w: 560,
        h: 246,
        floorColor: '#0d1416',
        tileAltColor: '#121b1e',
        accentColor: '#fb7185',
      },
      {
        id: 'east-corridor',
        name: 'EAST BLACKOUT CORRIDOR',
        x: 880,
        y: 230,
        w: 352,
        h: 246,
        floorColor: '#12131a',
        tileAltColor: '#171922',
        accentColor: '#f97316',
        stripeColor: 'rgba(249, 115, 22, 0.16)',
      },
      {
        id: 'generator-alcove',
        name: 'GENERATOR ALCOVE',
        x: 48,
        y: 476,
        w: 272,
        h: 196,
        floorColor: '#141c13',
        tileAltColor: '#192418',
        accentColor: '#84cc16',
      },
      {
        id: 'morgue-vault',
        name: 'MORGUE VAULT',
        x: 320,
        y: 476,
        w: 560,
        h: 196,
        floorColor: '#17111a',
        tileAltColor: '#1e1622',
        accentColor: '#c084fc',
      },
      {
        id: 'evac-stairwell',
        name: 'EVACUATION STAIRWELL',
        x: 880,
        y: 476,
        w: 352,
        h: 196,
        floorColor: '#1a1014',
        tileAltColor: '#22151a',
        accentColor: '#fbbf24',
      },
    ];

    const t = 14;
    const walls = [
      // Outer perimeter
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      // Horizontal divider y = 223 (between top row and middle row)
      { x: 48, y: 223, w: 92, h: t },
      { x: 212, y: 223, w: 348, h: t },
      { x: 636, y: 223, w: 596, h: t },

      // Horizontal divider y = 469 (between middle row and bottom row)
      { x: 48, y: 469, w: 92, h: t },
      { x: 212, y: 469, w: 348, h: t },
      { x: 636, y: 469, w: 384, h: t },
      { x: 1092, y: 469, w: 140, h: t },

      // Vertical divider x = 313
      { x: 313, y: 56, w: t, h: 56 },
      { x: 313, y: 182, w: t, h: 136 },
      { x: 313, y: 392, w: t, h: 280 },

      // Vertical divider x = 873
      { x: 873, y: 56, w: t, h: 56 },
      { x: 873, y: 182, w: t, h: 136 },
      { x: 873, y: 392, w: t, h: 280 },

      // Interior Quarantine Maze divider walls (central corridor chokepoints)
      { x: 454, y: 310, w: 18, h: 98 },
      { x: 702, y: 298, w: 18, h: 112 },
    ];

    const doors = [
      { id: 'l2-door-lift-north', x: 315, y: 112, length: 70, orientation: 'v', state: 'open', angle: 1.05, color: '#1b3b3d', frameColor: '#2dd4bf' },
      { id: 'l2-door-lift-west', x: 140, y: 225, length: 72, orientation: 'h', state: 'ajar', angle: 0.85, color: '#1b3b3d', frameColor: '#2dd4bf' },
      { id: 'l2-door-north-center', x: 560, y: 225, length: 76, orientation: 'h', state: 'open', angle: -1.1, color: '#3b242a', frameColor: '#fb7185' },
      { id: 'l2-door-west-center', x: 315, y: 318, length: 74, orientation: 'v', state: 'ajar', angle: 0.85, color: '#45351d', frameColor: '#f59e0b' },
      { id: 'l2-door-center-east', x: 875, y: 318, length: 74, orientation: 'v', state: 'open', angle: 1.1, color: '#3d2a1b', frameColor: '#f97316' },
      { id: 'l2-door-west-gen', x: 140, y: 471, length: 72, orientation: 'h', state: 'ajar', angle: 0.88, color: '#2b3d22', frameColor: '#84cc16' },
      {
        id: 'door-surgical',
        x: 875,
        y: 112,
        length: 70,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'key-surge',
        requiredKeyName: 'SURGICAL KEYCARD',
        lockColor: '#00f5b8',
        lockMessage: 'SURGICAL ANNEX LOCKED — REQUIRES SURGICAL KEYCARD',
        angle: 0,
        color: '#1b264a',
        frameColor: '#00f5b8',
      },
      {
        id: 'door-morgue',
        x: 560,
        y: 471,
        length: 76,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'key-sec',
        requiredKeyName: 'WARDEN KEY',
        lockColor: '#ff2a55',
        lockMessage: 'MORGUE VAULT SEALED — REQUIRES WARDEN KEY',
        angle: 0,
        color: '#3b1c2d',
        frameColor: '#ff2a55',
      },
      {
        id: 'door-evac',
        x: 1020,
        y: 471,
        length: 72,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'key-evac',
        requiredKeyName: 'EVACUATION KEY',
        lockColor: '#fbbf24',
        lockMessage: 'EVACUATION STAIRWELL LOCKED — REQUIRES EVACUATION KEY',
        angle: 0,
        color: '#422918',
        frameColor: '#fbbf24',
      },
    ];

    const props = [
      // Elevator Landing
      { type: 'breaker', x: 64, y: 74, w: 34, h: 68 },
      { type: 'cart', x: 222, y: 76, w: 58, h: 30, fill: '#243a3d', stroke: '#4c8287' },

      // North Blackout Hall obstacles
      { type: 'desk', x: 474, y: 124, w: 48, h: 44, fill: '#2b1e23', stroke: '#7a4552' },
      { type: 'bed', x: 676, y: 128, w: 96, h: 42, sheetColor: '#45242c', pillowColor: '#915462' },
      { type: 'extinguisher', x: 342, y: 204, r: 8 },

      // Surgical Annex (NE)
      { type: 'op-table', x: 1002, y: 118, w: 108, h: 48, padColor: '#25335e', lampHalo: '#38bdf8' },
      { type: 'cabinet', x: 1166, y: 76, w: 46, h: 102, fill: '#17213d', stroke: '#4c65a6' },
      { type: 'iv-stand', x: 964, y: 142, r: 10, bagColor: '#22d3ee' },

      // West Spine Corridor obstacles
      { type: 'cart', x: 76, y: 298, w: 56, h: 32, fill: '#572722', stroke: '#c45b4f' },
      { type: 'rack', x: 76, y: 408, w: 92, h: 34, fill: '#242d26', stroke: '#5c7560', crates: ['#f59e0b', '#ef4444'] },
      { type: 'wheelchair', x: 128, y: 362, angle: -0.45, color: '#38bdf8' },

      // Quarantine Maze obstacles
      { type: 'table', x: 556, y: 336, w: 72, h: 38, fill: '#24222b', stroke: '#625c78' },
      { type: 'chair', x: 530, y: 356, r: 12, color: '#7c3aed' },
      { type: 'chair', x: 652, y: 356, r: 12, color: '#7c3aed' },
      { type: 'extinguisher', x: 848, y: 256, r: 8 },

      // East Blackout Corridor obstacles
      { type: 'bed', x: 1068, y: 266, w: 98, h: 44, sheetColor: '#402c1b', pillowColor: '#996a42' },
      { type: 'rack', x: 1058, y: 396, w: 128, h: 38, fill: '#2d201a', stroke: '#9c6644', crates: ['#f97316', '#ef4444', '#fbbf24'] },

      // Generator Alcove (SW)
      { type: 'breaker', x: 72, y: 508, w: 46, h: 126 },
      { type: 'rack', x: 196, y: 604, w: 98, h: 40, fill: '#1f2b1b', stroke: '#5a8048', crates: ['#84cc16', '#22d3ee'] },

      // Morgue Vault (S-Center)
      { type: 'op-table', x: 382, y: 534, w: 104, h: 48, padColor: '#2e213b', lampHalo: '#c084fc' },
      { type: 'op-table', x: 696, y: 534, w: 104, h: 48, padColor: '#2e213b', lampHalo: '#c084fc' },
      { type: 'cabinet', x: 536, y: 616, w: 124, h: 38, fill: '#261b30', stroke: '#785299' },

      // Evacuation Stairwell (SE)
      { type: 'hazard-pad', x: 1076, y: 530, w: 96, h: 96 },
      { type: 'breaker', x: 1184, y: 496, w: 32, h: 74 },
    ];

    const decorations = [
      { type: 'stain', x: 420, y: 186, rx: 32, ry: 18, color: 'rgba(138, 18, 28, 0.44)' },
      { type: 'stain', x: 590, y: 416, rx: 40, ry: 22, color: 'rgba(130, 18, 28, 0.42)' },
      { type: 'stain', x: 1020, y: 356, rx: 36, ry: 20, color: 'rgba(128, 24, 32, 0.38)' },
      { type: 'papers', x: 158, y: 138, count: 3 },
      { type: 'papers', x: 604, y: 298, count: 4 },
      { type: 'vent', x: 404, y: 92, w: 38, h: 22 },
      { type: 'vent', x: 984, y: 352, w: 38, h: 22 },
      { type: 'cross', x: 176, y: 142, size: 28 },
    ];

    const windows = [
      { x: 1030, y: 44, w: 110, h: 12, dir: 'down' },
      { x: 540, y: 670, w: 120, h: 12, dir: 'up' },
    ];

    const lights = [
      { x: 132, y: 142, radius: 135, color: 'rgba(0, 245, 184, 0.16)', flicker: false },
      { x: 1054, y: 142, radius: 155, color: 'rgba(56, 189, 248, 0.2)', flicker: false },
      { x: 174, y: 572, radius: 145, color: 'rgba(132, 204, 22, 0.18)', flicker: true },
      { x: 596, y: 572, radius: 175, color: 'rgba(192, 132, 252, 0.2)', flicker: false },
      { x: 1124, y: 578, radius: 175, color: 'rgba(251, 191, 36, 0.24)', flicker: true },
    ];

    // Sweeping red/amber emergency lights rotating through dark corridors
    const emergencyLights = [
      { x: 598, y: 142, radius: 220, color: '#ef4444', speed: 2.1, phase: 0 },
      { x: 598, y: 354, radius: 235, color: '#ff2a55', speed: -2.4, phase: 1.4 },
      { x: 1056, y: 354, radius: 215, color: '#f59e0b', speed: 2.7, phase: 2.2 },
    ];

    // Moving hazards: Ward Stalkers & Sweeping Voltage Arcs
    const hazards = [
      {
        id: 'stalker-north',
        type: 'stalker',
        label: 'WARD STALKER',
        x: 420,
        y: 88,
        radius: 15,
        speed: 118,
        damage: 34,
        color: '#ff2a55',
        waypointIndex: 1,
        waypoints: [
          { x: 372, y: 88 },
          { x: 828, y: 88 },
          { x: 828, y: 194 },
          { x: 372, y: 194 },
        ],
      },
      {
        id: 'stalker-maze',
        type: 'stalker',
        label: 'WARD STALKER',
        x: 780,
        y: 268,
        radius: 15,
        speed: 132,
        damage: 34,
        color: '#ff2a55',
        waypointIndex: 2,
        waypoints: [
          { x: 376, y: 268 },
          { x: 824, y: 268 },
          { x: 824, y: 434 },
          { x: 376, y: 434 },
        ],
      },
      {
        id: 'arc-west',
        type: 'arc',
        label: 'HIGH-VOLTAGE ARC',
        x: 248,
        y: 300,
        radius: 13,
        speed: 120,
        damage: 25,
        color: '#38bdf8',
        waypointIndex: 1,
        waypoints: [
          { x: 248, y: 262 },
          { x: 248, y: 444 },
        ],
      },
      {
        id: 'arc-east',
        type: 'arc',
        label: 'HIGH-VOLTAGE ARC',
        x: 944,
        y: 420,
        radius: 13,
        speed: 138,
        damage: 25,
        color: '#fbbf24',
        waypointIndex: 0,
        waypoints: [
          { x: 944, y: 262 },
          { x: 944, y: 444 },
        ],
      },
    ];

    const keys = [
      { id: 'key-surge', name: 'SURGICAL KEYCARD', room: 'GENERATOR ALCOVE', x: 178, y: 544, color: '#00f5b8', collected: false },
      { id: 'key-sec', name: 'WARDEN KEY', room: 'SURGICAL ANNEX', x: 1134, y: 196, color: '#ff2a55', collected: false },
      { id: 'key-evac', name: 'EVACUATION KEY', room: 'MORGUE VAULT', x: 598, y: 556, color: '#fbbf24', collected: false },
    ];

    const interactables = [
      {
        id: 'l2-note-lift',
        type: 'note',
        label: 'BLACKOUT ADVISORY',
        x: 118,
        y: 84,
        color: '#00f5b8',
        inspected: false,
        message: 'ADVISORY: Grid offline. Watch for Stalkers & Arcs! Surgical Keycard dropped in Generator Alcove (SW).',
      },
      {
        id: 'l2-medkit-surgical',
        type: 'medkit',
        label: 'TRAUMA MEDKIT',
        x: 926,
        y: 192,
        color: '#84cc16',
        inspected: false,
        message: 'TRAUMA MEDKIT APPLIED: +45 Health & full sprint stamina restored.',
      },
      {
        id: 'l2-terminal-morgue',
        type: 'terminal',
        label: 'MORGUE LOG TERMINAL',
        x: 526,
        y: 506,
        color: '#c084fc',
        inspected: false,
        message: 'LOG #88: Evacuation Stairwell (SE) unlocks only with the Golden Evacuation Key.',
      },
      {
        id: 'l2-aux-gen',
        type: 'aux-generator',
        label: 'BACKUP GENERATOR',
        x: 142,
        y: 594,
        color: '#22d3ee',
        inspected: false,
        message: 'BACKUP GENERATOR ONLINE: Emergency lighting boosted & flashlight recharged!',
      },
      {
        id: 'l2-medkit-east',
        type: 'medkit',
        label: 'EMERGENCY STIM-PACK',
        x: 1196,
        y: 354,
        color: '#84cc16',
        inspected: false,
        message: 'STIM-PACK APPLIED: +45 Health & full sprint stamina restored.',
      },
    ];

    const batteries = [
      { id: 'l2-bat-1', x: 188, y: 362, charge: 45, collected: false },
      { id: 'l2-bat-2', x: 1126, y: 98, charge: 45, collected: false },
      { id: 'l2-bat-3', x: 420, y: 624, charge: 45, collected: false },
    ];

    const exitZone = {
      x: 1124,
      y: 578,
      radius: 36,
      label: 'EVACUATION STAIRWELL',
      requiredKey: 'key-evac',
    };

    return {
      level: 2,
      levelName: 'LEVEL 2: DARK CORRIDOR',
      darknessAlpha: 0.88,
      spawn: { x: 148, y: 146 },
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
      emergencyLights,
      hazards,
      keys,
      batteries,
      interactables,
      exitZone,
    };
  }

  /**
   * Builds Level 3 ("Medical Ward") environment data:
   * unique medical suites, hidden objects, ordered switch puzzle, clues, and bio-lock keypad.
   */
  function createLevel3Environment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'triage',
        name: 'TRIAGE ADMISSIONS',
        x: 48,
        y: 268,
        w: 222,
        h: 186,
        floorColor: '#0e2223',
        tileAltColor: '#122b2c',
        accentColor: '#2dd4bf',
        stripeColor: 'rgba(45, 212, 191, 0.16)',
      },
      {
        id: 'concourse',
        name: 'MEDICAL CONCOURSE',
        x: 270,
        y: 268,
        w: 962,
        h: 186,
        floorColor: '#101f24',
        tileAltColor: '#14272d',
        accentColor: '#38bdf8',
        stripeColor: 'rgba(56, 189, 248, 0.18)',
      },
      {
        id: 'pharmacy',
        name: 'PHARMACY',
        x: 48,
        y: 56,
        w: 372,
        h: 212,
        floorColor: '#0c221b',
        tileAltColor: '#102b22',
        accentColor: '#10b981',
      },
      {
        id: 'radiology',
        name: 'RADIOLOGY / MRI',
        x: 420,
        y: 56,
        w: 400,
        h: 212,
        floorColor: '#0e1a2b',
        tileAltColor: '#132238',
        accentColor: '#38bdf8',
      },
      {
        id: 'icu',
        name: 'ICU ISOLATION',
        x: 820,
        y: 56,
        w: 412,
        h: 212,
        floorColor: '#131829',
        tileAltColor: '#181f36',
        accentColor: '#a78bfa',
      },
      {
        id: 'blood-bank',
        name: 'BLOOD BANK',
        x: 48,
        y: 454,
        w: 372,
        h: 218,
        floorColor: '#221118',
        tileAltColor: '#2b151e',
        accentColor: '#fb7185',
      },
      {
        id: 'surgical-theater',
        name: 'SURGICAL THEATER',
        x: 420,
        y: 454,
        w: 400,
        h: 218,
        floorColor: '#102429',
        tileAltColor: '#142d33',
        accentColor: '#22d3ee',
      },
      {
        id: 'quarantine-exit',
        name: 'QUARANTINE EXIT',
        x: 820,
        y: 454,
        w: 412,
        h: 218,
        floorColor: '#1a1521',
        tileAltColor: '#211a2b',
        accentColor: '#00f5b8',
      },
    ];

    const t = 14;
    const walls = [
      // Outer perimeter
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      // Triage / Concourse divider at x = 263 (doorway y: 324..400)
      { x: 263, y: 268, w: t, h: 56 },
      { x: 263, y: 400, w: t, h: 54 },

      // Top room vertical dividers
      { x: 413, y: 56, w: t, h: 212 },
      { x: 813, y: 56, w: t, h: 212 },

      // Bottom room vertical dividers
      { x: 413, y: 454, w: t, h: 218 },
      { x: 813, y: 454, w: t, h: 218 },

      // North concourse wall (doorways: Pharmacy 200..274, Radiology 584..658, ICU 988..1062)
      { x: 48, y: 261, w: 152, h: t },
      { x: 274, y: 261, w: 310, h: t },
      { x: 658, y: 261, w: 330, h: t },
      { x: 1062, y: 261, w: 170, h: t },

      // South concourse wall (doorways: Blood Bank 200..274, Surgical Theater 584..658, Quarantine Exit 988..1062)
      { x: 48, y: 447, w: 152, h: t },
      { x: 274, y: 447, w: 310, h: t },
      { x: 658, y: 447, w: 330, h: t },
      { x: 1062, y: 447, w: 170, h: t },
    ];

    const doors = [
      { id: 'l3-door-triage', x: 265, y: 324, length: 76, orientation: 'v', state: 'open', angle: 1.05, color: '#1b4040', frameColor: '#2dd4bf' },
      { id: 'l3-door-pharmacy', x: 200, y: 263, length: 74, orientation: 'h', state: 'open', angle: -1.1, color: '#184234', frameColor: '#10b981' },
      { id: 'l3-door-radiology', x: 584, y: 263, length: 74, orientation: 'h', state: 'ajar', angle: -0.88, color: '#1d3659', frameColor: '#38bdf8' },
      { id: 'l3-door-icu', x: 988, y: 263, length: 74, orientation: 'h', state: 'open', angle: -1.1, color: '#2b2d59', frameColor: '#a78bfa' },
      { id: 'l3-door-blood', x: 200, y: 449, length: 74, orientation: 'h', state: 'ajar', angle: 0.88, color: '#4d1d2b', frameColor: '#fb7185' },
      {
        id: 'door-theater',
        x: 584,
        y: 449,
        length: 74,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'power-switches-solved',
        lockColor: '#fbbf24',
        lockMessage: 'SURGICAL THEATER POWER OFFLINE — ACTIVATE SWITCHES (1.PHARMACY -> 2.RADIOLOGY -> 3.ICU)',
        angle: 0,
        color: '#1b3e47',
        frameColor: '#fbbf24',
      },
      {
        id: 'door-quarantine',
        x: 988,
        y: 449,
        length: 74,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'bio-lock-solved',
        lockColor: '#00f5b8',
        lockMessage: 'QUARANTINE BIO-LOCK — SOLVE ANALYZER CONSOLE INSIDE SURGICAL THEATER',
        angle: 0,
        color: '#251c36',
        frameColor: '#00f5b8',
      },
    ];

    const props = [
      // Triage Admissions
      { type: 'desk', x: 74, y: 290, w: 96, h: 34, fill: '#183638', stroke: '#2dd4bf' },
      { type: 'ecg-monitor', x: 186, y: 292, w: 30, h: 24, traceColor: '#2dd4bf' },
      { type: 'waiting-row', x: 76, y: 404, count: 3, color: '#1b5452' },

      // Pharmacy (NW)
      { type: 'lab-bench', x: 74, y: 80, w: 168, h: 34, fill: '#133328', stroke: '#10b981', vials: ['#34d399', '#22d3ee', '#fbbf24', '#a78bfa'] },
      { type: 'rack', x: 74, y: 164, w: 112, h: 36, fill: '#122e24', stroke: '#34d399', crates: ['#10b981', '#38bdf8', '#f59e0b'] },
      { type: 'cabinet', x: 332, y: 78, w: 58, h: 98, fill: '#133026', stroke: '#34d399' },

      // Radiology / MRI (N-Center)
      { type: 'mri-scanner', x: 556, y: 118, w: 126, h: 78 },
      { type: 'xray-lightbox', x: 444, y: 66, w: 86, h: 18 },
      { type: 'desk', x: 718, y: 86, w: 68, h: 42, fill: '#172945', stroke: '#38bdf8' },

      // ICU Isolation (NE)
      { type: 'bed', x: 856, y: 86, w: 108, h: 50, sheetColor: '#2a3769', pillowColor: '#93c5fd' },
      { type: 'ecg-monitor', x: 978, y: 92, w: 28, h: 24, traceColor: '#34d399' },
      { type: 'bed', x: 856, y: 172, w: 108, h: 50, sheetColor: '#2a3769', pillowColor: '#93c5fd' },
      { type: 'ecg-monitor', x: 978, y: 178, w: 28, h: 24, traceColor: '#fb7185' },
      { type: 'iv-stand', x: 1026, y: 112, r: 10, bagColor: '#a78bfa' },
      { type: 'cabinet', x: 1148, y: 80, w: 56, h: 116, fill: '#1f2342', stroke: '#a78bfa' },

      // Medical Concourse props
      { type: 'cart', x: 484, y: 312, w: 62, h: 32, fill: '#183640', stroke: '#38bdf8' },
      { type: 'wheelchair', x: 858, y: 392, angle: 0.2, color: '#22d3ee' },
      { type: 'extinguisher', x: 300, y: 284, r: 8 },
      { type: 'extinguisher', x: 1198, y: 426, r: 8 },

      // Blood Bank (SW)
      { type: 'cryo-tank', x: 74, y: 484, w: 104, h: 52 },
      { type: 'cryo-tank', x: 74, y: 586, w: 104, h: 52 },
      { type: 'lab-bench', x: 256, y: 598, w: 130, h: 36, fill: '#381824', stroke: '#fb7185', vials: ['#fb7185', '#ef4444', '#38bdf8'] },

      // Surgical Theater (S-Center)
      { type: 'op-table', x: 566, y: 536, w: 120, h: 56, padColor: '#1d4954', lampHalo: '#22d3ee' },
      { type: 'surgical-lamp', x: 626, y: 564, r: 34 },
      { type: 'cabinet', x: 444, y: 484, w: 46, h: 110, fill: '#17333b', stroke: '#22d3ee' },

      // Quarantine Exit (SE)
      { type: 'hazard-pad', x: 1018, y: 530, w: 104, h: 104 },
      { type: 'breaker', x: 1178, y: 488, w: 34, h: 86 },
    ];

    const decorations = [
      { type: 'cross', x: 620, y: 360, size: 36 },
      { type: 'cross', x: 158, y: 362, size: 26 },
      { type: 'vent', x: 384, y: 332, w: 42, h: 24 },
      { type: 'vent', x: 924, y: 332, w: 42, h: 24 },
      { type: 'papers', x: 162, y: 326, count: 3 },
      { type: 'papers', x: 716, y: 156, count: 3 },
      { type: 'stain', x: 298, y: 526, rx: 30, ry: 18, color: 'rgba(148, 22, 46, 0.36)' },
      { type: 'stain', x: 682, y: 618, rx: 34, ry: 20, color: 'rgba(18, 92, 98, 0.34)' },
    ];

    const windows = [
      { x: 560, y: 44, w: 120, h: 12, dir: 'down' },
      { x: 140, y: 670, w: 110, h: 12, dir: 'up' },
    ];

    const lights = [
      { x: 154, y: 362, radius: 150, color: 'rgba(45, 212, 191, 0.22)', flicker: false },
      { x: 210, y: 150, radius: 170, color: 'rgba(16, 185, 129, 0.22)', flicker: false },
      { x: 620, y: 154, radius: 185, color: 'rgba(56, 189, 248, 0.24)', flicker: false },
      { x: 1026, y: 154, radius: 175, color: 'rgba(167, 139, 250, 0.22)', flicker: true },
      { x: 520, y: 360, radius: 195, color: 'rgba(56, 189, 248, 0.18)', flicker: false },
      { x: 960, y: 360, radius: 195, color: 'rgba(45, 212, 191, 0.18)', flicker: true },
      { x: 210, y: 560, radius: 170, color: 'rgba(251, 113, 133, 0.22)', flicker: false },
      { x: 626, y: 564, radius: 195, color: 'rgba(34, 211, 238, 0.28)', flicker: false },
      { x: 1070, y: 580, radius: 185, color: 'rgba(0, 245, 184, 0.26)', flicker: false },
    ];

    const emergencyLights = [
      { x: 720, y: 360, radius: 190, color: '#38bdf8', speed: 1.8, phase: 0 },
    ];

    // Moderate hazmat patrol drones keeping the central medical concourse tense
    const hazards = [
      {
        id: 'med-drone-1',
        type: 'arc',
        label: 'STERILIZER ARC',
        x: 420,
        y: 388,
        radius: 13,
        speed: 108,
        damage: 25,
        color: '#22d3ee',
        waypointIndex: 1,
        waypoints: [
          { x: 350, y: 396 },
          { x: 780, y: 396 },
        ],
      },
      {
        id: 'med-stalker-1',
        type: 'stalker',
        label: 'QUARANTINE STALKER',
        x: 1120,
        y: 320,
        radius: 15,
        speed: 105,
        damage: 30,
        color: '#fb7185',
        waypointIndex: 1,
        waypoints: [
          { x: 820, y: 316 },
          { x: 1164, y: 316 },
          { x: 1164, y: 404 },
          { x: 820, y: 404 },
        ],
      },
    ];

    // Ordered 3-Switch Bio-Power Puzzle
    const switches = [
      { id: 'switch-pharmacy', order: 1, label: 'RELAY 1 · PHARMACY', x: 288, y: 104, color: '#10b981', active: false },
      { id: 'switch-radiology', order: 2, label: 'RELAY 2 · RADIOLOGY', x: 774, y: 192, color: '#fbbf24', active: false },
      { id: 'switch-icu', order: 3, label: 'RELAY 3 · ICU', x: 1088, y: 102, color: '#a78bfa', active: false },
    ];

    // 3 Hidden Medical Objects revealed by flashlight / proximity
    const hiddenObjects = [
      { id: 'hidden-vial', name: 'ANTIVIRAL VIAL', room: 'PHARMACY', x: 94, y: 222, color: '#10b981', collected: false },
      { id: 'hidden-badge', name: 'SURGEON BADGE', room: 'ICU ISOLATION', x: 1184, y: 224, color: '#a78bfa', collected: false },
      { id: 'hidden-plasma', name: 'CRYO PLASMA', room: 'BLOOD BANK', x: 192, y: 560, color: '#fb7185', collected: false },
    ];

    // Clues & interactive medical objects + Bio-Analyzer Puzzle Console
    const interactables = [
      {
        id: 'l3-clue-triage',
        type: 'note',
        label: 'POWER RESTART PROTOCOL',
        x: 132,
        y: 336,
        color: '#2dd4bf',
        inspected: false,
        clueDigit: null,
        message: 'PROTOCOL: Flip Bio-Relays in order: 1) PHARMACY -> 2) RADIOLOGY -> 3) ICU to power Surgical Theater.',
      },
      {
        id: 'l3-clue-pharmacy',
        type: 'note',
        label: 'DISPENSARY CODE SHEET',
        x: 282,
        y: 196,
        color: '#10b981',
        inspected: false,
        clueDigit: 'DIGIT 1 (PHARMACY): 4',
        message: 'RX LOG: Bio-Lock First Digit = 4. Antiviral Vial was dropped behind the Pharmacy racks.',
      },
      {
        id: 'l3-clue-radiology',
        type: 'terminal',
        label: 'X-RAY CODE LIGHTBOX',
        x: 486,
        y: 106,
        color: '#38bdf8',
        inspected: false,
        clueDigit: 'DIGIT 2 (RADIOLOGY): 0',
        message: 'MRI FILM #02: Bio-Lock Second Digit = 0. Flip Relay 2 after Pharmacy.',
      },
      {
        id: 'l3-clue-blood',
        type: 'note',
        label: 'PATHOLOGY SPECIMEN LOG',
        x: 318,
        y: 554,
        color: '#fb7185',
        inspected: false,
        clueDigit: 'DIGIT 3 (BLOOD BANK): 9',
        message: 'SPECIMEN #09: Bio-Lock Third Digit = 9. Cryo Plasma stored beside the Blood Bank cryo tanks.',
      },
      {
        id: 'l3-medkit-blood',
        type: 'medkit',
        label: 'BLOOD BANK MEDKIT',
        x: 214,
        y: 626,
        color: '#84cc16',
        inspected: false,
        clueDigit: null,
        message: 'MEDICAL KIT APPLIED: +45 Health & full sprint stamina restored.',
      },
      {
        id: 'l3-puzzle-console',
        type: 'puzzle-console',
        label: 'QUARANTINE BIO-ANALYZER',
        x: 752,
        y: 560,
        color: '#22d3ee',
        inspected: false,
        clueDigit: null,
        message: 'BIO-ANALYZER READY: Enter 3-digit Quarantine Override Code (409) with all 3 samples.',
      },
    ];

    const batteries = [
      { id: 'l3-bat-1', x: 366, y: 224, charge: 45, collected: false },
      { id: 'l3-bat-2', x: 1094, y: 224, charge: 45, collected: false },
      { id: 'l3-bat-3', x: 764, y: 624, charge: 45, collected: false },
    ];

    const exitZone = {
      x: 1070,
      y: 582,
      radius: 38,
      label: 'QUARANTINE BIO-LIFT',
      requiredKey: 'bio-lock-solved',
    };

    return {
      level: 3,
      levelName: 'LEVEL 3: MEDICAL WARD',
      darknessAlpha: 0.78,
      spawn: { x: 116, y: 362 },
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
      emergencyLights,
      hazards,
      keys: [],
      batteries,
      switches,
      hiddenObjects,
      puzzleCode: '409',
      puzzleSolved: false,
      switchesSolved: false,
      interactables,
      exitZone,
    };
  }

  /**
   * Builds Level 4 ("Power Basement") environment data:
   * generator room, electrical breakers, glowing conduits, shock grids, and timed meltdown escape.
   */
  function createLevel4Environment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'basement-entry',
        name: 'BASEMENT DESCENT',
        x: 48,
        y: 268,
        w: 228,
        h: 186,
        floorColor: '#121a1e',
        tileAltColor: '#162026',
        accentColor: '#38bdf8',
      },
      {
        id: 'turbine-tunnel',
        name: 'TURBINE TUNNEL',
        x: 276,
        y: 268,
        w: 644,
        h: 186,
        floorColor: '#10181f',
        tileAltColor: '#141f28',
        accentColor: '#fbbf24',
        stripeColor: 'rgba(251, 191, 36, 0.16)',
      },
      {
        id: 'coolant-pumps',
        name: 'COOLANT PUMPS',
        x: 48,
        y: 56,
        w: 412,
        h: 212,
        floorColor: '#0c1c26',
        tileAltColor: '#102430',
        accentColor: '#22d3ee',
      },
      {
        id: 'transformer-bay',
        name: 'TRANSFORMER BAY',
        x: 460,
        y: 56,
        w: 460,
        h: 212,
        floorColor: '#1c1810',
        tileAltColor: '#241e14',
        accentColor: '#f59e0b',
      },
      {
        id: 'fuse-vault',
        name: 'FUSE VAULT',
        x: 48,
        y: 454,
        w: 412,
        h: 218,
        floorColor: '#1a1510',
        tileAltColor: '#221b14',
        accentColor: '#f97316',
      },
      {
        id: 'generator-room',
        name: 'GENERATOR ROOM',
        x: 460,
        y: 454,
        w: 460,
        h: 218,
        floorColor: '#121c18',
        tileAltColor: '#17241f',
        accentColor: '#00f5b8',
      },
      {
        id: 'powered-exit',
        name: 'POWERED EXIT LIFT',
        x: 920,
        y: 56,
        w: 312,
        h: 616,
        floorColor: '#16111c',
        tileAltColor: '#1d1624',
        accentColor: '#ef4444',
      },
    ];

    const t = 14;
    const walls = [
      // Outer perimeter
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      // Basement Entry / Turbine Tunnel divider at x = 269 (doorway y: 324..400)
      { x: 269, y: 268, w: t, h: 56 },
      { x: 269, y: 400, w: t, h: 54 },

      // Top & bottom room dividers at x = 453
      { x: 453, y: 56, w: t, h: 212 },
      { x: 453, y: 454, w: t, h: 218 },

      // East Wing divider at x = 913 (doorway y: 324..400)
      { x: 913, y: 56, w: t, h: 268 },
      { x: 913, y: 400, w: t, h: 272 },

      // North tunnel wall (doorways: Coolant 204..278, Transformer 640..714)
      { x: 48, y: 261, w: 156, h: t },
      { x: 278, y: 261, w: 362, h: t },
      { x: 714, y: 261, w: 199, h: t },

      // South tunnel wall (doorways: Fuse Vault 204..278, Generator Room 640..714)
      { x: 48, y: 447, w: 156, h: t },
      { x: 278, y: 447, w: 362, h: t },
      { x: 714, y: 447, w: 199, h: t },

      // Industrial concrete pillars inside Turbine Tunnel
      { x: 444, y: 342, w: 38, h: 38 },
      { x: 696, y: 342, w: 38, h: 38 },

      // East Wing interior electrical baffle creating S-turn to Powered Exit Lift
      { x: 927, y: 224, w: 186, h: t },
      { x: 1030, y: 448, w: 202, h: t },
    ];

    const doors = [
      { id: 'l4-door-entry', x: 271, y: 324, length: 76, orientation: 'v', state: 'open', angle: 1.05, color: '#1b3540', frameColor: '#38bdf8' },
      { id: 'l4-door-coolant', x: 204, y: 263, length: 74, orientation: 'h', state: 'ajar', angle: -0.88, color: '#183f4d', frameColor: '#22d3ee' },
      { id: 'l4-door-transformer', x: 640, y: 263, length: 74, orientation: 'h', state: 'open', angle: -1.1, color: '#45341b', frameColor: '#f59e0b' },
      { id: 'l4-door-fuse', x: 204, y: 449, length: 74, orientation: 'h', state: 'ajar', angle: 0.88, color: '#472d18', frameColor: '#f97316' },
      { id: 'l4-door-generator', x: 640, y: 449, length: 74, orientation: 'h', state: 'open', angle: 1.1, color: '#184234', frameColor: '#00f5b8' },
      {
        id: 'door-basement-exit',
        x: 915,
        y: 324,
        length: 76,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'generator-powered',
        lockColor: '#fbbf24',
        lockMessage: 'BLAST DOOR UNPOWERED — ACTIVATE 3 BREAKERS + FUSE & IGNITE GENERATOR',
        angle: 0,
        color: '#3d1c24',
        frameColor: '#fbbf24',
      },
    ];

    const props = [
      // Basement Descent
      { type: 'rack', x: 68, y: 286, w: 96, h: 36, fill: '#1c2830', stroke: '#38bdf8', crates: ['#38bdf8', '#fbbf24'] },
      { type: 'cart', x: 162, y: 404, w: 66, h: 32, fill: '#2c2720', stroke: '#94a3b8' },

      // Coolant Pumps (NW)
      { type: 'coolant-tank', x: 76, y: 84, w: 92, h: 48 },
      { type: 'coolant-tank', x: 76, y: 158, w: 92, h: 48 },
      { type: 'breaker', x: 392, y: 84, w: 36, h: 86 },

      // Transformer Bay (N-Center)
      { type: 'transformer', x: 500, y: 92, w: 64, h: 64 },
      { type: 'transformer', x: 778, y: 92, w: 64, h: 64 },
      { type: 'rack', x: 598, y: 78, w: 128, h: 36, fill: '#2b2316', stroke: '#f59e0b', crates: ['#fbbf24', '#ef4444'] },

      // Fuse Vault (SW)
      { type: 'rack', x: 78, y: 486, w: 112, h: 40, fill: '#2b2116', stroke: '#f97316', crates: ['#f97316', '#fbbf24', '#38bdf8'] },
      { type: 'rack', x: 78, y: 598, w: 146, h: 40, fill: '#2b2116', stroke: '#f97316', crates: ['#ef4444', '#f97316'] },
      { type: 'table', x: 298, y: 534, w: 96, h: 44, fill: '#292018', stroke: '#8c6b3b' },

      // Generator Room (S-Center)
      { type: 'generator', x: 616, y: 536, w: 140, h: 78 },
      { type: 'breaker', x: 486, y: 530, w: 38, h: 92 },
      { type: 'extinguisher', x: 882, y: 478, r: 8 },

      // East Powered Exit Wing
      { type: 'transformer', x: 960, y: 98, w: 58, h: 58 },
      { type: 'rack', x: 1146, y: 98, w: 56, h: 98, fill: '#261c2e', stroke: '#a78bfa', crates: ['#a78bfa', '#38bdf8'] },
      { type: 'hazard-pad', x: 1054, y: 526, w: 104, h: 104 },
    ];

    const decorations = [
      { type: 'vent', x: 344, y: 348, w: 44, h: 24 },
      { type: 'vent', x: 564, y: 300, w: 44, h: 24 },
      { type: 'vent', x: 808, y: 382, w: 44, h: 24 },
      { type: 'stain', x: 242, y: 174, rx: 32, ry: 20, color: 'rgba(20, 82, 98, 0.36)' },
      { type: 'stain', x: 794, y: 592, rx: 38, ry: 20, color: 'rgba(130, 32, 22, 0.34)' },
      { type: 'papers', x: 320, y: 492, count: 3 },
      { type: 'cross', x: 158, y: 360, size: 26 },
    ];

    const windows = [];

    const lights = [
      { x: 142, y: 362, radius: 140, color: 'rgba(56, 189, 248, 0.18)', flicker: true },
      { x: 256, y: 154, radius: 165, color: 'rgba(34, 211, 238, 0.2)', flicker: false },
      { x: 686, y: 154, radius: 175, color: 'rgba(245, 158, 11, 0.22)', flicker: true },
      { x: 256, y: 560, radius: 160, color: 'rgba(249, 115, 22, 0.2)', flicker: false },
      { x: 686, y: 575, radius: 210, color: 'rgba(0, 245, 184, 0.24)', flicker: false },
      { x: 1106, y: 578, radius: 190, color: 'rgba(239, 68, 68, 0.28)', flicker: true },
    ];

    const emergencyLights = [
      { x: 576, y: 360, radius: 220, color: '#f59e0b', speed: 2.3, phase: 0.4 },
      { x: 1080, y: 340, radius: 220, color: '#ef4444', speed: -2.9, phase: 1.5 },
    ];

    // Floor power conduits linking switches & generator to the Powered Exit Lift
    const conduits = [
      {
        switchId: 'switch-coolant',
        color: '#22d3ee',
        points: [
          { x: 312, y: 132 },
          { x: 312, y: 320 },
          { x: 686, y: 320 },
          { x: 686, y: 536 },
        ],
      },
      {
        switchId: 'switch-transformer',
        color: '#fbbf24',
        points: [
          { x: 680, y: 196 },
          { x: 680, y: 360 },
          { x: 686, y: 536 },
        ],
      },
      {
        switchId: 'switch-fuse',
        color: '#f97316',
        points: [
          { x: 344, y: 616 },
          { x: 344, y: 404 },
          { x: 686, y: 404 },
          { x: 686, y: 536 },
        ],
      },
      {
        requiresPower: true,
        color: '#00f5b8',
        points: [
          { x: 756, y: 575 },
          { x: 836, y: 575 },
          { x: 836, y: 362 },
          { x: 1106, y: 362 },
          { x: 1106, y: 526 },
        ],
      },
    ];

    // Cycling floor shock grids (telegraph amber, then fire live electric arcs)
    const shockZones = [
      { x: 526, y: 310, w: 68, h: 48, period: 3.4, phase: 0.0, damage: 20 },
      { x: 960, y: 266, w: 72, h: 52, period: 3.0, phase: 1.1, damage: 22 },
      { x: 954, y: 474, w: 68, h: 58, period: 2.8, phase: 2.0, damage: 22 },
    ];

    // Moving electrical hazards
    const hazards = [
      {
        id: 'l4-arc-coolant',
        type: 'arc',
        label: 'COOLANT ARC',
        x: 240,
        y: 120,
        radius: 13,
        speed: 116,
        damage: 25,
        color: '#22d3ee',
        waypointIndex: 1,
        waypoints: [
          { x: 208, y: 92 },
          { x: 208, y: 222 },
          { x: 344, y: 222 },
          { x: 344, y: 92 },
        ],
      },
      {
        id: 'l4-arc-transformer',
        type: 'arc',
        label: 'HIGH-VOLTAGE ARC',
        x: 640,
        y: 162,
        radius: 14,
        speed: 138,
        damage: 25,
        color: '#fbbf24',
        waypointIndex: 1,
        waypoints: [
          { x: 500, y: 196 },
          { x: 860, y: 196 },
        ],
      },
      {
        id: 'l4-stalker-tunnel',
        type: 'stalker',
        label: 'BLACKOUT STALKER',
        x: 780,
        y: 300,
        radius: 15,
        speed: 128,
        damage: 32,
        color: '#ff2a55',
        waypointIndex: 2,
        waypoints: [
          { x: 334, y: 298 },
          { x: 860, y: 298 },
          { x: 860, y: 416 },
          { x: 334, y: 416 },
        ],
      },
      {
        id: 'l4-arc-exit',
        type: 'arc',
        label: 'SURGE ARC',
        x: 1140,
        y: 340,
        radius: 14,
        speed: 142,
        damage: 28,
        color: '#ef4444',
        waypointIndex: 1,
        waypoints: [
          { x: 1168, y: 256 },
          { x: 1168, y: 416 },
        ],
      },
    ];

    // 3 Electrical Breaker Switches (any order)
    const switches = [
      { id: 'switch-coolant', order: 1, anyOrder: true, label: 'BREAKER A · COOLANT', x: 312, y: 132, color: '#22d3ee', active: false },
      { id: 'switch-transformer', order: 2, anyOrder: true, label: 'BREAKER B · TRANSFORMER', x: 680, y: 196, color: '#fbbf24', active: false },
      { id: 'switch-fuse', order: 3, anyOrder: true, label: 'BREAKER C · AUXILIARY', x: 344, y: 616, color: '#f97316', active: false },
    ];

    // Collectible Power Fuse Core inside Fuse Vault
    const keys = [
      { id: 'key-fuse', name: 'POWER FUSE CORE', room: 'FUSE VAULT', x: 242, y: 544, color: '#fbbf24', collected: false },
    ];

    const interactables = [
      {
        id: 'l4-memo-entry',
        type: 'note',
        label: 'BASEMENT POWER MEMO',
        x: 158,
        y: 308,
        color: '#38bdf8',
        inspected: false,
        message: 'ENGINEER LOG: Flip all 3 Breakers + grab the Fuse Core (SW), then ignite the Generator (S-Center) and run East!',
      },
      {
        id: 'l4-medkit-fuse',
        type: 'medkit',
        label: 'EMERGENCY MEDKIT',
        x: 416,
        y: 626,
        color: '#84cc16',
        inspected: false,
        message: 'MEDKIT APPLIED: +45 Health & full sprint stamina restored.',
      },
      {
        id: 'l4-generator-console',
        type: 'generator-console',
        label: 'MAIN GENERATOR IGNITION',
        x: 564,
        y: 576,
        color: '#00f5b8',
        inspected: false,
        message: 'MAIN GENERATOR ONLINE — 45s OVERLOAD! REACH THE EAST EXIT LIFT!',
      },
    ];

    const batteries = [
      { id: 'l4-bat-1', x: 224, y: 184, charge: 45, collected: false },
      { id: 'l4-bat-2', x: 864, y: 106, charge: 45, collected: false },
      { id: 'l4-bat-3', x: 844, y: 584, charge: 45, collected: false },
    ];

    const exitZone = {
      x: 1106,
      y: 578,
      radius: 38,
      label: 'POWERED EXIT LIFT',
      requiredKey: 'generator-powered',
    };

    return {
      level: 4,
      levelName: 'LEVEL 4: POWER BASEMENT',
      darknessAlpha: 0.9,
      spawn: { x: 116, y: 362 },
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
      emergencyLights,
      conduits,
      shockZones,
      hazards,
      keys,
      batteries,
      switches,
      hiddenObjects: [],
      powerRestored: false,
      overloadDuration: 45,
      overloadTimer: null,
      interactables,
      exitZone,
    };
  }

  /**
   * Builds Level 5 ("Final Escape") environment data:
   * combines keys, switches, hidden override chip, clues, keypad puzzle,
   * power restoration, moving hazards, shock grids, and final hospital escape.
   */
  function createLevel5Environment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'l5-stairwell',
        name: 'COLLAPSING STAIRWELL',
        x: 48,
        y: 268,
        w: 204,
        h: 186,
        floorColor: '#12181d',
        tileAltColor: '#161e24',
        accentColor: '#38bdf8',
      },
      {
        id: 'l5-spine',
        name: 'MAIN LOCKDOWN SPINE',
        x: 252,
        y: 268,
        w: 678,
        h: 186,
        floorColor: '#14131a',
        tileAltColor: '#1a1821',
        accentColor: '#ff2a55',
        stripeColor: 'rgba(255, 42, 85, 0.16)',
      },
      {
        id: 'l5-substation',
        name: 'WEST SUBSTATION',
        x: 48,
        y: 56,
        w: 402,
        h: 212,
        floorColor: '#0e1d26',
        tileAltColor: '#122530',
        accentColor: '#22d3ee',
      },
      {
        id: 'l5-security',
        name: 'SECURITY HUB',
        x: 450,
        y: 56,
        w: 480,
        h: 212,
        floorColor: '#1c1812',
        tileAltColor: '#241e16',
        accentColor: '#fbbf24',
      },
      {
        id: 'l5-containment',
        name: 'CONTAINMENT RUINS',
        x: 48,
        y: 454,
        w: 402,
        h: 218,
        floorColor: '#1f121a',
        tileAltColor: '#281721',
        accentColor: '#fb7185',
      },
      {
        id: 'l5-control',
        name: 'CONTROL VAULT',
        x: 450,
        y: 454,
        w: 480,
        h: 218,
        floorColor: '#10211d',
        tileAltColor: '#142a25',
        accentColor: '#00f5b8',
      },
      {
        id: 'l5-courtyard',
        name: 'FINAL HOSPITAL EXIT',
        x: 930,
        y: 56,
        w: 302,
        h: 616,
        floorColor: '#0d191e',
        tileAltColor: '#112128',
        accentColor: '#00f5b8',
      },
    ];

    const t = 14;
    const walls = [
      // Outer perimeter
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      // Stairwell / Main Spine divider at x = 245 (doorway y: 324..400)
      { x: 245, y: 268, w: t, h: 56 },
      { x: 245, y: 400, w: t, h: 54 },

      // Top & bottom vertical dividers at x = 443
      { x: 443, y: 56, w: t, h: 212 },
      { x: 443, y: 454, w: t, h: 218 },

      // East Wing Exit divider at x = 923 (doorway y: 324..400)
      { x: 923, y: 56, w: t, h: 268 },
      { x: 923, y: 400, w: t, h: 272 },

      // North Spine wall (doorways: Substation 184..258, Security Hub 644..718)
      { x: 48, y: 261, w: 136, h: t },
      { x: 258, y: 261, w: 386, h: t },
      { x: 718, y: 261, w: 205, h: t },

      // South Spine wall (doorways: Containment 184..258, Control Vault 644..718)
      { x: 48, y: 447, w: 136, h: t },
      { x: 258, y: 447, w: 386, h: t },
      { x: 718, y: 447, w: 205, h: t },

      // Main Lockdown Spine structural pillars
      { x: 424, y: 342, w: 38, h: 38 },
      { x: 742, y: 300, w: 26, h: 58 },

      // East Wing final S-curve barriers
      { x: 937, y: 230, w: 168, h: t },
      { x: 1044, y: 448, w: 188, h: t },
    ];

    const doors = [
      { id: 'l5-door-entry', x: 247, y: 324, length: 76, orientation: 'v', state: 'open', angle: 1.05, color: '#1b3540', frameColor: '#38bdf8' },
      { id: 'l5-door-substation', x: 184, y: 263, length: 74, orientation: 'h', state: 'ajar', angle: -0.88, color: '#183f4d', frameColor: '#22d3ee' },
      { id: 'l5-door-security', x: 644, y: 263, length: 74, orientation: 'h', state: 'open', angle: -1.1, color: '#45341b', frameColor: '#fbbf24' },
      { id: 'l5-door-containment', x: 184, y: 449, length: 74, orientation: 'h', state: 'ajar', angle: 0.88, color: '#471e2b', frameColor: '#fb7185' },
      {
        id: 'door-l5-control',
        x: 644,
        y: 449,
        length: 74,
        orientation: 'h',
        state: 'locked',
        requiredKey: 'l5-aux-power',
        lockColor: '#fbbf24',
        lockMessage: 'CONTROL VAULT UNPOWERED — FLIP 2 BREAKERS & COLLECT MASTER FUSE',
        angle: 0,
        color: '#173830',
        frameColor: '#fbbf24',
      },
      {
        id: 'door-final-exit',
        x: 925,
        y: 324,
        length: 76,
        orientation: 'v',
        state: 'locked',
        requiredKey: 'final-exit-unlocked',
        lockColor: '#00f5b8',
        lockMessage: 'FINAL EXIT SEALED — SOLVE OVERRIDE CONSOLE IN CONTROL VAULT',
        angle: 0,
        color: '#1d363b',
        frameColor: '#00f5b8',
      },
    ];

    const props = [
      // Collapsing Stairwell
      { type: 'breaker', x: 66, y: 286, w: 34, h: 74 },
      { type: 'cart', x: 146, y: 404, w: 62, h: 32, fill: '#2c2329', stroke: '#94a3b8' },

      // West Substation (NW)
      { type: 'coolant-tank', x: 74, y: 84, w: 92, h: 48 },
      { type: 'transformer', x: 350, y: 84, w: 64, h: 64 },
      { type: 'rack', x: 74, y: 176, w: 108, h: 36, fill: '#142936', stroke: '#22d3ee', crates: ['#22d3ee', '#38bdf8'] },

      // Security Hub (N-Center)
      { type: 'desk', x: 520, y: 102, w: 168, h: 42, fill: '#332818', stroke: '#fbbf24' },
      { type: 'monitor', x: 560, y: 112, w: 28, h: 22, screenColor: '#fbbf24' },
      { type: 'monitor', x: 624, y: 112, w: 28, h: 22, screenColor: '#00f5b8' },
      { type: 'chair', x: 604, y: 170, r: 12, color: '#a16207' },
      { type: 'transformer', x: 826, y: 84, w: 64, h: 64 },

      // Main Lockdown Spine obstacles
      { type: 'bed', x: 558, y: 318, w: 92, h: 40, sheetColor: '#4a1d28', pillowColor: '#9c4e61' },
      { type: 'rack', x: 786, y: 388, w: 84, h: 36, fill: '#291c22', stroke: '#fb7185', crates: ['#ef4444', '#fbbf24'] },
      { type: 'wheelchair', x: 344, y: 394, angle: -0.35, color: '#38bdf8' },
      { type: 'extinguisher', x: 286, y: 284, r: 8 },

      // Containment Ruins (SW)
      { type: 'cryo-tank', x: 74, y: 486, w: 104, h: 52 },
      { type: 'op-table', x: 274, y: 534, w: 112, h: 52, padColor: '#3b1e2e', lampHalo: '#fb7185' },
      { type: 'rack', x: 166, y: 604, w: 106, h: 36, fill: '#2b1822', stroke: '#fb7185', crates: ['#fb7185', '#ef4444'] },

      // Control Vault (S-Center)
      { type: 'generator', x: 616, y: 536, w: 144, h: 78 },
      { type: 'ecg-monitor', x: 516, y: 492, w: 32, h: 26, traceColor: '#00f5b8' },
      { type: 'cabinet', x: 826, y: 494, w: 62, h: 114, fill: '#17302a', stroke: '#00f5b8' },

      // Final Hospital Exit Courtyard (East)
      { type: 'transformer', x: 966, y: 98, w: 58, h: 58 },
      { type: 'rack', x: 1152, y: 98, w: 54, h: 98, fill: '#182b33', stroke: '#00f5b8', crates: ['#00f5b8', '#38bdf8'] },
      { type: 'hazard-pad', x: 1082, y: 524, w: 106, h: 106 },
    ];

    const decorations = [
      { type: 'cross', x: 148, y: 360, size: 28 },
      { type: 'cross', x: 1135, y: 577, size: 34 },
      { type: 'vent', x: 332, y: 320, w: 42, h: 24 },
      { type: 'vent', x: 612, y: 396, w: 42, h: 24 },
      { type: 'stain', x: 486, y: 376, rx: 38, ry: 20, color: 'rgba(138, 18, 28, 0.4)' },
      { type: 'stain', x: 224, y: 546, rx: 30, ry: 18, color: 'rgba(138, 18, 28, 0.36)' },
      { type: 'papers', x: 564, y: 196, count: 4 },
    ];

    const windows = [
      { x: 1040, y: 44, w: 120, h: 12, dir: 'down' },
      { x: 1040, y: 670, w: 120, h: 12, dir: 'up' },
    ];

    const lights = [
      { x: 138, y: 360, radius: 140, color: 'rgba(56, 189, 248, 0.2)', flicker: true },
      { x: 244, y: 152, radius: 170, color: 'rgba(34, 211, 238, 0.22)', flicker: false },
      { x: 686, y: 154, radius: 185, color: 'rgba(251, 191, 36, 0.22)', flicker: true },
      { x: 244, y: 560, radius: 170, color: 'rgba(251, 113, 133, 0.22)', flicker: false },
      { x: 686, y: 575, radius: 210, color: 'rgba(0, 245, 184, 0.26)', flicker: false },
      { x: 1135, y: 577, radius: 210, color: 'rgba(0, 245, 184, 0.32)', flicker: false },
    ];

    const emergencyLights = [
      { x: 516, y: 360, radius: 230, color: '#ff2a55', speed: 2.5, phase: 0.2 },
      { x: 1094, y: 340, radius: 235, color: '#00f5b8', speed: -2.8, phase: 1.7 },
    ];

    const conduits = [
      {
        switchId: 'switch-l5-1',
        color: '#22d3ee',
        points: [
          { x: 274, y: 146 },
          { x: 274, y: 320 },
          { x: 688, y: 320 },
          { x: 688, y: 536 },
        ],
      },
      {
        switchId: 'switch-l5-2',
        color: '#fbbf24',
        points: [
          { x: 774, y: 196 },
          { x: 774, y: 360 },
          { x: 688, y: 360 },
          { x: 688, y: 536 },
        ],
      },
      {
        requiresPower: true,
        color: '#00f5b8',
        points: [
          { x: 760, y: 575 },
          { x: 846, y: 575 },
          { x: 846, y: 362 },
          { x: 1135, y: 362 },
          { x: 1135, y: 524 },
        ],
      },
    ];

    const shockZones = [
      { x: 356, y: 294, w: 60, h: 48, period: 3.2, phase: 0.2, damage: 22 },
      { x: 974, y: 266, w: 72, h: 54, period: 2.8, phase: 1.0, damage: 24 },
      { x: 960, y: 474, w: 70, h: 58, period: 2.7, phase: 1.9, damage: 24 },
    ];

    const hazards = [
      {
        id: 'l5-arc-sub',
        type: 'arc',
        label: 'SUBSTATION ARC',
        x: 214,
        y: 198,
        radius: 13,
        speed: 122,
        damage: 25,
        color: '#22d3ee',
        waypointIndex: 1,
        waypoints: [
          { x: 214, y: 92 },
          { x: 214, y: 220 },
          { x: 318, y: 220 },
          { x: 318, y: 92 },
        ],
      },
      {
        id: 'l5-arc-sec',
        type: 'arc',
        label: 'SECURITY ARC',
        x: 560,
        y: 196,
        radius: 14,
        speed: 140,
        damage: 25,
        color: '#fbbf24',
        waypointIndex: 1,
        waypoints: [
          { x: 488, y: 206 },
          { x: 880, y: 206 },
        ],
      },
      {
        id: 'l5-stalker-spine',
        type: 'stalker',
        label: 'APEX STALKER',
        x: 840,
        y: 296,
        radius: 16,
        speed: 138,
        damage: 34,
        color: '#ff2a55',
        waypointIndex: 2,
        waypoints: [
          { x: 318, y: 292 },
          { x: 882, y: 292 },
          { x: 882, y: 422 },
          { x: 318, y: 422 },
        ],
      },
      {
        id: 'l5-stalker-exit',
        type: 'stalker',
        label: 'COURTYARD STALKER',
        x: 1170,
        y: 340,
        radius: 15,
        speed: 144,
        damage: 32,
        color: '#ff2a55',
        waypointIndex: 1,
        waypoints: [
          { x: 1176, y: 258 },
          { x: 1176, y: 416 },
        ],
      },
    ];

    const switches = [
      { id: 'switch-l5-1', order: 1, anyOrder: true, label: 'BREAKER 1 · SUBSTATION', x: 274, y: 146, color: '#22d3ee', active: false },
      { id: 'switch-l5-2', order: 2, anyOrder: true, label: 'BREAKER 2 · SECURITY HUB', x: 774, y: 196, color: '#fbbf24', active: false },
    ];

    const keys = [
      { id: 'key-fuse-final', name: 'MASTER POWER FUSE', room: 'SECURITY HUB', x: 858, y: 184, color: '#fbbf24', collected: false },
    ];

    const hiddenObjects = [
      { id: 'hidden-override', name: 'OVERRIDE CHIP', room: 'CONTAINMENT RUINS', x: 102, y: 620, color: '#fb7185', collected: false },
    ];

    const interactables = [
      {
        id: 'l5-clue-sub',
        type: 'note',
        label: 'SUBSTATION OVERRIDE SHEET',
        x: 208,
        y: 110,
        color: '#22d3ee',
        inspected: false,
        clueDigit: 'DIGIT 1 (SUBSTATION): 7',
        message: 'POWER SHEET: Final Exit Code Digit 1 = 7. Flip Breaker 1 & Breaker 2 + grab Fuse in Security Hub.',
      },
      {
        id: 'l5-clue-sec',
        type: 'terminal',
        label: 'SECURITY OVERRIDE TERMINAL',
        x: 500,
        y: 126,
        color: '#fbbf24',
        inspected: false,
        clueDigit: 'DIGIT 2 (SECURITY): 1',
        message: 'SECURITY LOG: Final Exit Code Digit 2 = 1. Master Power Fuse stored near the East Transformer.',
      },
      {
        id: 'l5-clue-containment',
        type: 'note',
        label: 'EVACUATION MEMO #05',
        x: 230,
        y: 502,
        color: '#fb7185',
        inspected: false,
        clueDigit: 'DIGIT 3 (CONTAINMENT): 5',
        message: 'EVAC MEMO: Final Exit Code Digit 3 = 5. Override Chip dropped in the dark SW corner!',
      },
      {
        id: 'l5-medkit-sw',
        type: 'medkit',
        label: 'TRAUMA MEDKIT',
        x: 410,
        y: 624,
        color: '#84cc16',
        inspected: false,
        clueDigit: null,
        message: 'TRAUMA MEDKIT APPLIED: +45 Health & full sprint stamina restored.',
      },
      {
        id: 'l5-medkit-exit',
        type: 'medkit',
        label: 'COURTYARD STIM-PACK',
        x: 966,
        y: 598,
        color: '#84cc16',
        inspected: false,
        clueDigit: null,
        message: 'STIM-PACK APPLIED: +45 Health & full sprint stamina restored.',
      },
      {
        id: 'l5-exit-console',
        type: 'puzzle-console',
        label: 'FINAL EXIT OVERRIDE CONSOLE',
        x: 564,
        y: 576,
        color: '#00f5b8',
        inspected: false,
        clueDigit: null,
        message: 'FINAL OVERRIDE READY: Enter 3-digit Evacuation Code (715) with the Override Chip.',
      },
    ];

    const batteries = [
      { id: 'l5-bat-1', x: 148, y: 146, charge: 45, collected: false },
      { id: 'l5-bat-2', x: 378, y: 496, charge: 45, collected: false },
      { id: 'l5-bat-3', x: 796, y: 628, charge: 45, collected: false },
    ];

    const exitZone = {
      x: 1135,
      y: 577,
      radius: 40,
      label: 'FINAL HOSPITAL EXIT',
      requiredKey: 'final-exit-unlocked',
    };

    return {
      level: 5,
      levelName: 'LEVEL 5: FINAL ESCAPE',
      darknessAlpha: 0.86,
      spawn: { x: 114, y: 362 },
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
      emergencyLights,
      conduits,
      shockZones,
      hazards,
      keys,
      batteries,
      switches,
      hiddenObjects,
      puzzleCode: '715',
      puzzleSolved: false,
      auxPowerRestored: false,
      powerRestored: false,
      overloadDuration: 50,
      overloadTimer: null,
      interactables,
      exitZone,
    };
  }

  /**
   * Dispatches environment builder by level number.
   * @param {number} [level=1]
   */
  function createHospitalEnvironment(level = 1) {
    if (level === 2) return createLevel2Environment();
    if (level === 3) return createLevel3Environment();
    if (level === 4) return createLevel4Environment();
    if (level === 5) return createLevel5Environment();
    return createLevel1Environment();
  }

  LockedWard.createHospitalEnvironment = createHospitalEnvironment;
})();
