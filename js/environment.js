(() => {
  const LockedWard = (window.LockedWard = window.LockedWard || {});

  /**
   * Builds the Sector 04 abandoned hospital 2D environment data:
   * rooms, central corridor, walls, doors, furniture, decorations, and light fixtures.
   */
  function createHospitalEnvironment() {
    const outerBounds = { x: 48, y: 56, width: 1184, height: 616 };

    const rooms = [
      {
        id: 'corridor',
        name: 'MAIN CORRIDOR',
        x: 48,
        y: 288,
        w: 1184,
        h: 148,
        floorColor: '#122220',
        tileAltColor: '#162926',
        accentColor: '#1ea896',
        stripeColor: 'rgba(30, 168, 150, 0.22)',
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

    const t = 14; // Wall thickness

    // Walls with explicit doorway openings connecting rooms to the main corridor
    const walls = [
      // Outer perimeter
      { x: 48 - t, y: 56 - t, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 672, w: 1184 + t * 2, h: t },
      { x: 48 - t, y: 56, w: t, h: 616 },
      { x: 1232, y: 56, w: t, h: 616 },

      // Top room vertical dividers
      { x: 431, y: 56, w: t, h: 110 },
      { x: 431, y: 218, w: t, h: 70 },
      { x: 831, y: 56, w: t, h: 232 },

      // Bottom room vertical dividers
      { x: 431, y: 436, w: t, h: 236 },
      { x: 831, y: 436, w: t, h: 100 },
      { x: 831, y: 590, w: t, h: 82 },

      // North corridor wall (with doorways into Ward 4A, Nurse Station, Med Lab)
      { x: 48, y: 281, w: 132, h: t },
      { x: 248, y: 281, w: 344, h: t },
      { x: 664, y: 281, w: 324, h: t },
      { x: 1056, y: 281, w: 176, h: t },

      // South corridor wall (with doorways into Supply, Lobby, Exit Airlock)
      { x: 48, y: 429, w: 162, h: t },
      { x: 278, y: 429, w: 294, h: t },
      { x: 644, y: 429, w: 344, h: t },
      { x: 1056, y: 429, w: 176, h: t },
    ];

    const doors = [
      { id: 'door-ward-4a', x: 180, y: 283, length: 68, orientation: 'h', state: 'ajar', angle: -0.85, color: '#2b4f5e', frameColor: '#4c7b8c' },
      { id: 'door-nurse', x: 592, y: 283, length: 72, orientation: 'h', state: 'open', angle: -1.15, color: '#5c4625', frameColor: '#8c6b3b' },
      { id: 'door-lab', x: 988, y: 283, length: 68, orientation: 'h', state: 'ajar', angle: -0.82, color: '#333b63', frameColor: '#5d68a6' },
      { id: 'door-supply', x: 210, y: 431, length: 68, orientation: 'h', state: 'open', angle: 1.05, color: '#3a4a2a', frameColor: '#67824b' },
      { id: 'door-lobby', x: 572, y: 431, length: 72, orientation: 'h', state: 'ajar', angle: 0.85, color: '#542d42', frameColor: '#8a4c6e' },
      { id: 'door-exit-entry', x: 988, y: 431, length: 68, orientation: 'h', state: 'locked', angle: 0, color: '#451d23', frameColor: '#b53232' },
      { id: 'door-ward-nurse', x: 433, y: 166, length: 52, orientation: 'v', state: 'ajar', angle: 0.95, color: '#344c54', frameColor: '#5e8491' },
      { id: 'door-lobby-exit', x: 833, y: 536, length: 54, orientation: 'v', state: 'locked', angle: 0, color: '#451d23', frameColor: '#b53232' },
      // Main exterior containment bulkhead on east corridor end
      { id: 'door-bulkhead', x: 1228, y: 318, length: 88, orientation: 'v', state: 'locked', angle: 0, color: '#3b1c22', frameColor: '#ef4444' },
    ];

    const props = [
      // Ward 4A: hospital beds, monitors, IV stand
      { type: 'bed', x: 82, y: 86, w: 108, h: 52, sheetColor: '#256b7a', pillowColor: '#7dc7d6' },
      { type: 'bed', x: 82, y: 174, w: 108, h: 52, sheetColor: '#1f5a66', pillowColor: '#6fb4c2' },
      { type: 'monitor', x: 204, y: 94, w: 24, h: 24, screenColor: '#22d3ee' },
      { type: 'iv-stand', x: 206, y: 186, r: 10, bagColor: '#38bdf8' },
      { type: 'cabinet', x: 320, y: 82, w: 86, h: 34, fill: '#1b3540', stroke: '#3a6678' },

      // Nurse Station: curved reception desk, glowing terminal, rolling chairs, carts
      { type: 'desk', x: 510, y: 118, w: 220, h: 46, fill: '#3d2f1d', stroke: '#8c6b3b' },
      { type: 'desk', x: 510, y: 118, w: 42, h: 102, fill: '#3d2f1d', stroke: '#8c6b3b' },
      { type: 'monitor', x: 586, y: 126, w: 28, h: 22, screenColor: '#fbbf24' },
      { type: 'monitor', x: 660, y: 126, w: 28, h: 22, screenColor: '#34d399' },
      { type: 'chair', x: 598, y: 186, r: 13, color: '#9a5b25' },
      { type: 'chair', x: 676, y: 186, r: 13, color: '#9a5b25' },
      { type: 'cabinet', x: 760, y: 80, w: 54, h: 90, fill: '#2e2418', stroke: '#6e5637' },

      // Med Lab: operating table, bio-vial benches, sterilizer cabinet
      { type: 'op-table', x: 985, y: 132, w: 122, h: 56, padColor: '#2d3b66', lampHalo: '#818cf8' },
      { type: 'lab-bench', x: 862, y: 78, w: 170, h: 34, fill: '#1f2847', stroke: '#4f5d96', vials: ['#22d3ee', '#a855f7', '#34d399'] },
      { type: 'cabinet', x: 1152, y: 86, w: 56, h: 120, fill: '#1d2542', stroke: '#4d5b91' },

      // Corridor props: abandoned wheelchair, crash cart, fire extinguisher
      { type: 'wheelchair', x: 126, y: 348, angle: 0.3, color: '#2ea89c' },
      { type: 'cart', x: 778, y: 312, w: 66, h: 34, fill: '#6b2229', stroke: '#c94a55' },
      { type: 'extinguisher', x: 406, y: 300, r: 8 },
      { type: 'extinguisher', x: 856, y: 412, r: 8 },

      // Supply / Prep: storage shelves, biohazard crates, tipped gurney
      { type: 'rack', x: 78, y: 468, w: 118, h: 38, fill: '#263322', stroke: '#5d7a46', crates: ['#84cc16', '#f59e0b', '#ef4444'] },
      { type: 'rack', x: 78, y: 598, w: 158, h: 40, fill: '#263322', stroke: '#5d7a46', crates: ['#22d3ee', '#84cc16', '#f59e0b'] },
      { type: 'bed', x: 282, y: 520, w: 102, h: 48, sheetColor: '#364d2b', pillowColor: '#769c5b' },

      // Isolation Lobby: waiting chairs, coffee table, glowing water cooler
      { type: 'waiting-row', x: 472, y: 598, count: 4, color: '#9d3668' },
      { type: 'waiting-row', x: 676, y: 598, count: 3, color: '#287a82' },
      { type: 'table', x: 582, y: 524, w: 86, h: 42, fill: '#33202b', stroke: '#73445e' },
      { type: 'cooler', x: 464, y: 462, w: 28, h: 28, glow: '#38bdf8' },

      // Exit Airlock: breaker panel, biohazard crates, hazard zone
      { type: 'breaker', x: 1172, y: 472, w: 38, h: 86 },
      { type: 'rack', x: 866, y: 598, w: 120, h: 40, fill: '#2b181d', stroke: '#8f3947', crates: ['#ef4444', '#f59e0b'] },
      { type: 'hazard-pad', x: 1066, y: 516, w: 96, h: 96 },
    ];

    const decorations = [
      // Stains (blood/water/chemical spills)
      { type: 'stain', x: 148, y: 248, rx: 28, ry: 18, color: 'rgba(130, 20, 26, 0.38)' },
      { type: 'stain', x: 632, y: 360, rx: 46, ry: 24, color: 'rgba(18, 46, 44, 0.45)' },
      { type: 'stain', x: 1038, y: 196, rx: 32, ry: 20, color: 'rgba(140, 24, 34, 0.42)' },
      { type: 'stain', x: 962, y: 512, rx: 36, ry: 22, color: 'rgba(128, 20, 28, 0.35)' },
      // Scattered papers / medical charts
      { type: 'papers', x: 548, y: 212, count: 4 },
      { type: 'papers', x: 626, y: 536, count: 3 },
      { type: 'papers', x: 356, y: 366, count: 3 },
      // Floor vents
      { type: 'vent', x: 328, y: 328, w: 40, h: 24 },
      { type: 'vent', x: 904, y: 364, w: 40, h: 24 },
      // Red medical cross emblem in main corridor
      { type: 'cross', x: 628, y: 362, size: 32 },
    ];

    const windows = [
      { x: 136, y: 44, w: 120, h: 12, dir: 'down' },
      { x: 968, y: 44, w: 128, h: 12, dir: 'down' },
      { x: 540, y: 670, w: 136, h: 12, dir: 'up' },
    ];

    const lights = [
      { x: 212, y: 150, radius: 150, color: 'rgba(56, 189, 248, 0.22)', flicker: false },
      { x: 610, y: 145, radius: 185, color: 'rgba(245, 158, 11, 0.26)', flicker: true },
      { x: 1046, y: 158, radius: 180, color: 'rgba(99, 102, 241, 0.26)', flicker: false },
      { x: 310, y: 362, radius: 190, color: 'rgba(45, 212, 191, 0.2)', flicker: true },
      { x: 760, y: 362, radius: 175, color: 'rgba(45, 212, 191, 0.17)', flicker: false },
      { x: 1155, y: 362, radius: 165, color: 'rgba(239, 68, 68, 0.28)', flicker: true },
      { x: 215, y: 545, radius: 150, color: 'rgba(132, 204, 22, 0.18)', flicker: false },
      { x: 590, y: 535, radius: 165, color: 'rgba(236, 72, 153, 0.18)', flicker: false },
      { x: 1085, y: 545, radius: 185, color: 'rgba(239, 68, 68, 0.28)', flicker: true },
    ];

    return {
      outerBounds,
      rooms,
      walls,
      doors,
      props,
      decorations,
      windows,
      lights,
    };
  }

  LockedWard.createHospitalEnvironment = createHospitalEnvironment;
})();
