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
      interactables,
      exitZone,
    };
  }

  /**
   * Dispatches environment builder by level number.
   * @param {number} [level=1]
   */
  function createHospitalEnvironment(level = 1) {
    return level === 2 ? createLevel2Environment() : createLevel1Environment();
  }

  LockedWard.createHospitalEnvironment = createHospitalEnvironment;
})();
