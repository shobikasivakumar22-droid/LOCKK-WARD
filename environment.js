'use strict';

/**
 * Locked Ward - Phase 07: Detailed Abandoned Hospital Environment
 * Provides room zones (corridors, reception, patient rooms, emergency rooms),
 * medical equipment, furniture, doors, decorative decals, and localized lighting.
 */

const SECTOR_ENVIRONMENTS = {
  1: {
    code: 'SECTOR 01',
    name: 'Reception Ward',
    tint: 'rgba(110, 231, 216, ',
    doorAlert: 'rgba(220, 38, 38, ',
    spawn: { x: 140, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    rooms: [
      { x: 48, y: 48, w: 420, h: 250, label: 'RECEPTION & TRIAGE', floor: '#0a1216' },
      { x: 48, y: 422, w: 420, h: 250, label: 'WAITING ROOM', floor: '#091014' },
      { x: 48, y: 298, w: 1184, h: 124, label: 'MAIN CORRIDOR', floor: '#070c0f' },
      { x: 540, y: 48, w: 340, h: 250, label: 'EMERGENCY BAY A', floor: '#0b1317' },
      { x: 540, y: 422, w: 340, h: 250, label: 'PATIENT ROOM 102', floor: '#091115' },
      { x: 940, y: 48, w: 292, h: 250, label: 'RECORDS OFFICE', floor: '#0a1115' },
      { x: 940, y: 422, w: 292, h: 250, label: 'SECURITY POST', floor: '#090f13' },
    ],
    solids: [
      // Room partitions with wide doorways (96px+)
      { x: 468, y: 48, w: 24, h: 160, kind: 'wall' },
      { x: 468, y: 422, w: 24, h: 160, kind: 'wall' },
      { x: 250, y: 278, w: 218, h: 20, kind: 'wall' },
      { x: 250, y: 422, w: 218, h: 20, kind: 'wall' },
      { x: 540, y: 278, w: 130, h: 20, kind: 'wall' },
      { x: 770, y: 278, w: 170, h: 20, kind: 'wall' },
      { x: 540, y: 422, w: 130, h: 20, kind: 'wall' },
      { x: 770, y: 422, w: 170, h: 20, kind: 'wall' },
      { x: 920, y: 48, w: 20, h: 160, kind: 'wall' },
      { x: 920, y: 512, w: 20, h: 160, kind: 'wall' },

      // Doors (ajar / partially open)
      { x: 670, y: 278, w: 12, h: 52, kind: 'door', angle: -0.3 },
      { x: 670, y: 390, w: 12, h: 52, kind: 'door', angle: 0.2 },

      // Reception & Waiting Room furniture
      { x: 110, y: 120, w: 190, h: 44, kind: 'reception', label: 'RECEPTION' },
      { x: 110, y: 510, w: 110, h: 36, kind: 'chair', label: 'CHAIRS' },
      { x: 260, y: 570, w: 110, h: 36, kind: 'chair', label: 'CHAIRS' },

      // Emergency Bay A equipment
      { x: 580, y: 92, w: 108, h: 54, kind: 'bed', label: 'TRAUMA BED' },
      { x: 720, y: 92, w: 46, h: 46, kind: 'equipment', label: 'ECG' },
      { x: 800, y: 92, w: 72, h: 38, kind: 'cabinet', label: 'MED CABINET' },

      // Patient Room 102
      { x: 580, y: 560, w: 108, h: 54, kind: 'bed', label: 'PATIENT BED' },
      { x: 720, y: 566, w: 44, h: 44, kind: 'equipment', label: 'IV / O2' },

      // Records & Security
      { x: 980, y: 96, w: 130, h: 44, kind: 'cabinet', label: 'ARCHIVE' },
      { x: 980, y: 560, w: 140, h: 46, kind: 'reception', label: 'SECURITY' },

      // Exit Airlock Alcove Walls
      { x: 1138, y: 280, w: 94, h: 20, kind: 'wall' },
      { x: 1138, y: 420, w: 94, h: 20, kind: 'wall' },
    ],
    decals: [
      { x: 200, y: 345, r: 22, kind: 'blood' },
      { x: 640, y: 190, r: 16, kind: 'blood' },
      { x: 350, y: 330, w: 18, h: 12, kind: 'paper' },
      { x: 420, y: 380, w: 16, h: 12, kind: 'paper' },
      { x: 840, y: 350, w: 28, h: 20, kind: 'crack' },
      { x: 1040, y: 360, r: 18, kind: 'blood' },
    ],
    lights: [
      { x: 210, y: 180, radius: 190, color: '94, 234, 212', flicker: false },
      { x: 680, y: 160, radius: 200, color: '110, 231, 216', flicker: true },
      { x: 460, y: 360, radius: 170, color: '148, 163, 184', flicker: true },
      { x: 1185, y: 360, radius: 140, color: '239, 68, 68', flicker: false },
    ],
  },
  2: {
    code: 'SECTOR 02',
    name: 'Patient Ward 301',
    tint: 'rgba(56, 189, 248, ',
    doorAlert: 'rgba(239, 68, 68, ',
    darkness: 0.62,
    spawn: { x: 130, y: 600 },
    exitZone: { x: 1160, y: 90, w: 72, h: 96 },
    rooms: [
      { x: 48, y: 48, w: 360, h: 280, label: 'WARD 301-A (LOCKED)', floor: '#091116' },
      { x: 48, y: 392, w: 360, h: 280, label: 'WARD 301-B', floor: '#081014' },
      { x: 408, y: 48, w: 420, h: 624, label: 'CENTRAL NURSES STATION', floor: '#070d11' },
      { x: 828, y: 48, w: 404, h: 300, label: 'EMERGENCY TRAUMA', floor: '#0a1217' },
      { x: 828, y: 348, w: 404, h: 324, label: 'EQUIPMENT STORAGE (LOCKED)', floor: '#080e12' },
    ],
    solids: [
      // Ward 301-A walls (doorway at y: 218..328)
      { x: 408, y: 48, w: 20, h: 170, kind: 'wall' },
      { x: 48, y: 328, w: 360, h: 20, kind: 'wall' },
      // Ward 301-B walls
      { x: 408, y: 348, w: 20, h: 120, kind: 'wall' },
      // Equipment Storage walls (doorway at y: 450..550)
      { x: 828, y: 210, w: 20, h: 240, kind: 'wall' },
      { x: 828, y: 550, w: 20, h: 122, kind: 'wall' },

      { x: 100, y: 110, w: 116, h: 56, kind: 'bed', label: 'WARD BED 301-A' },
      { x: 250, y: 110, w: 48, h: 48, kind: 'equipment', label: 'ECG' },
      { x: 100, y: 450, w: 116, h: 56, kind: 'bed', label: 'WARD BED 301-B' },
      { x: 250, y: 450, w: 48, h: 48, kind: 'equipment', label: 'VENTILATOR' },

      { x: 540, y: 280, w: 160, h: 96, kind: 'reception', label: 'NURSES DESK' },
      { x: 940, y: 120, w: 116, h: 56, kind: 'bed', label: 'GURNEY' },
      { x: 940, y: 460, w: 120, h: 46, kind: 'cabinet', label: 'SUPPLY RACK' },
      { x: 1090, y: 520, w: 60, h: 60, kind: 'equipment', label: 'O2 TANKS' },

      // Exit Airlock Alcove Walls
      { x: 1138, y: 68, w: 94, h: 20, kind: 'wall' },
      { x: 1138, y: 188, w: 94, h: 20, kind: 'wall' },
    ],
    hazards: [
      {
        id: 'h2-arc-1',
        kind: 'electric',
        x: 490,
        y: 120,
        x1: 470,
        y1: 120,
        x2: 770,
        y2: 120,
        speed: 145,
        radius: 18,
        dir: 1,
        label: 'LIVE WIRE',
      },
      {
        id: 'h2-steam-1',
        kind: 'toxic',
        x: 750,
        y: 590,
        x1: 470,
        y1: 590,
        x2: 770,
        y2: 450,
        speed: 115,
        radius: 22,
        dir: 1,
        label: 'TOXIC VENT',
      },
    ],
    decals: [
      { x: 320, y: 260, r: 20, kind: 'blood' },
      { x: 620, y: 480, r: 26, kind: 'blood' },
      { x: 500, y: 160, w: 20, h: 14, kind: 'paper' },
      { x: 740, y: 520, w: 26, h: 18, kind: 'crack' },
    ],
    lights: [
      { x: 260, y: 140, radius: 180, color: '56, 189, 248', flicker: true },
      { x: 620, y: 320, radius: 220, color: '94, 234, 212', flicker: false },
      { x: 1185, y: 138, radius: 150, color: '239, 68, 68', flicker: false },
    ],
  },
  3: {
    code: 'SECTOR 03',
    name: 'Emergency Theatre',
    tint: 'rgba(94, 234, 212, ',
    doorAlert: 'rgba(239, 68, 68, ',
    darkness: 0.68,
    strobe: true,
    spawn: { x: 115, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    rooms: [
      { x: 48, y: 48, w: 340, h: 240, label: 'SCRUB & PREP BAY', floor: '#090e12' },
      { x: 48, y: 432, w: 340, h: 240, label: 'TRAUMA ISOLATION', floor: '#090e12' },
      { x: 388, y: 48, w: 460, h: 624, label: 'OPERATING THEATRE', floor: '#0a1015' },
      { x: 848, y: 48, w: 384, h: 624, label: 'GENERATOR CONTROL', floor: '#081014' },
    ],
    solids: [
      // Scrub & Trauma partitions (doorways at x: 150..260)
      { x: 48, y: 268, w: 102, h: 20, kind: 'wall' },
      { x: 260, y: 268, w: 128, h: 20, kind: 'wall' },
      { x: 48, y: 432, w: 102, h: 20, kind: 'wall' },
      { x: 260, y: 432, w: 128, h: 20, kind: 'wall' },
      { x: 388, y: 48, w: 20, h: 150, kind: 'wall' },
      { x: 388, y: 522, w: 20, h: 150, kind: 'wall' },

      // Generator Control walls (doorway at y: 310..410)
      { x: 848, y: 48, w: 20, h: 262, kind: 'wall' },
      { x: 848, y: 410, w: 20, h: 262, kind: 'wall' },

      { x: 110, y: 96, w: 100, h: 50, kind: 'bed', label: 'PREP TABLE' },
      { x: 110, y: 564, w: 100, h: 50, kind: 'bed', label: 'TRAUMA BED' },
      { x: 520, y: 150, w: 140, h: 62, kind: 'bed', label: 'SURGICAL TABLE' },
      { x: 540, y: 490, w: 120, h: 56, kind: 'equipment', label: 'LIFE SUPPORT' },
      { x: 960, y: 140, w: 110, h: 52, kind: 'equipment', label: 'TURBINE A' },
      { x: 960, y: 520, w: 90, h: 46, kind: 'cabinet', label: 'BIOHAZARD' },

      // Exit Airlock Alcove Walls
      { x: 1138, y: 280, w: 94, h: 20, kind: 'wall' },
      { x: 1138, y: 420, w: 94, h: 20, kind: 'wall' },
    ],
    hazards: [
      {
        id: 'h3-arc-1',
        kind: 'electric',
        x: 470,
        y: 265,
        x1: 450,
        y1: 265,
        x2: 790,
        y2: 265,
        speed: 175,
        radius: 19,
        dir: 1,
        label: 'SURGICAL ARC',
      },
      {
        id: 'h3-steam-1',
        kind: 'toxic',
        x: 780,
        y: 440,
        x1: 450,
        y1: 440,
        x2: 790,
        y2: 440,
        speed: 155,
        radius: 22,
        dir: -1,
        label: 'STERILIZER GAS',
      },
      {
        id: 'h3-arc-2',
        kind: 'electric',
        x: 920,
        y: 240,
        x1: 920,
        y1: 220,
        x2: 920,
        y2: 500,
        speed: 165,
        radius: 18,
        dir: 1,
        label: 'GENERATOR ARC',
      },
    ],
    decals: [
      { x: 310, y: 360, r: 26, kind: 'blood' },
      { x: 600, y: 240, r: 22, kind: 'blood' },
      { x: 640, y: 380, w: 32, h: 20, kind: 'crack' },
      { x: 920, y: 320, w: 18, h: 12, kind: 'paper' },
    ],
    lights: [
      { x: 220, y: 360, radius: 170, color: '94, 234, 212', flicker: true },
      { x: 590, y: 180, radius: 190, color: '248, 113, 113', flicker: true },
      { x: 1185, y: 360, radius: 150, color: '239, 68, 68', flicker: false },
    ],
  },
  4: {
    code: 'SECTOR 04',
    name: 'South Isolation',
    tint: 'rgba(248, 113, 113, ',
    doorAlert: 'rgba(220, 38, 38, ',
    darkness: 0.72,
    strobe: true,
    bioHaze: true,
    spawn: { x: 110, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    rooms: [
      { x: 48, y: 48, w: 320, h: 240, label: 'CELL BLOCK S-1', floor: '#0a0d11' },
      { x: 48, y: 432, w: 320, h: 240, label: 'CELL BLOCK S-2', floor: '#090c10' },
      { x: 368, y: 48, w: 480, h: 624, label: 'QUARANTINE LAB', floor: '#080c10' },
      { x: 848, y: 48, w: 384, h: 624, label: 'CONTAINMENT CORE', floor: '#070a0e' },
    ],
    solids: [
      // Restricted pathways & cell block partitions
      { x: 48, y: 268, w: 112, h: 20, kind: 'wall' },
      { x: 256, y: 268, w: 112, h: 20, kind: 'wall' },
      { x: 48, y: 432, w: 112, h: 20, kind: 'wall' },
      { x: 256, y: 432, w: 112, h: 20, kind: 'wall' },
      { x: 368, y: 48, w: 20, h: 150, kind: 'wall' },
      { x: 368, y: 522, w: 20, h: 150, kind: 'wall' },

      // Lab interior maze partitions (restricted choke points)
      { x: 540, y: 160, w: 22, h: 190, kind: 'wall' },
      { x: 540, y: 420, w: 22, h: 160, kind: 'wall' },
      { x: 690, y: 110, w: 22, h: 210, kind: 'wall' },

      // Containment Core wall (doorway at y: 310..410)
      { x: 848, y: 48, w: 20, h: 262, kind: 'wall' },
      { x: 848, y: 410, w: 20, h: 262, kind: 'wall' },

      { x: 96, y: 94, w: 96, h: 48, kind: 'bed', label: 'CELL COT S-1' },
      { x: 96, y: 574, w: 96, h: 48, kind: 'bed', label: 'CELL COT S-2' },
      { x: 420, y: 100, w: 90, h: 46, kind: 'cabinet', label: 'LAB ARCHIVE' },
      { x: 600, y: 520, w: 120, h: 52, kind: 'equipment', label: 'SCRUBBER UNIT' },
      { x: 960, y: 130, w: 110, h: 54, kind: 'equipment', label: 'REACTOR A' },
      { x: 960, y: 530, w: 110, h: 54, kind: 'cabinet', label: 'HAZMAT LOCKER' },

      // Exit Airlock Alcove Walls
      { x: 1138, y: 280, w: 94, h: 20, kind: 'wall' },
      { x: 1138, y: 420, w: 94, h: 20, kind: 'wall' },
    ],
    hazards: [
      {
        id: 'h4-spore-1',
        kind: 'toxic',
        x: 455,
        y: 220,
        x1: 455,
        y1: 180,
        x2: 455,
        y2: 540,
        speed: 145,
        radius: 21,
        dir: 1,
        label: 'BIO-SPORE CLOUD',
      },
      {
        id: 'h4-arc-1',
        kind: 'electric',
        x: 625,
        y: 370,
        x1: 600,
        y1: 370,
        x2: 800,
        y2: 370,
        speed: 165,
        radius: 18,
        dir: 1,
        label: 'HIGH-VOLT CONDUIT',
      },
      {
        id: 'h4-vent-1',
        kind: 'toxic',
        x: 920,
        y: 240,
        x1: 920,
        y1: 210,
        x2: 920,
        y2: 510,
        speed: 155,
        radius: 20,
        dir: -1,
        label: 'QUARANTINE VENT',
      },
    ],
    decals: [
      { x: 290, y: 360, r: 26, kind: 'blood' },
      { x: 630, y: 260, r: 22, kind: 'blood' },
      { x: 770, y: 490, r: 20, kind: 'blood' },
      { x: 480, y: 360, w: 28, h: 18, kind: 'crack' },
    ],
    lights: [
      { x: 210, y: 360, radius: 160, color: '248, 113, 113', flicker: true },
      { x: 620, y: 210, radius: 180, color: '245, 158, 11', flicker: true },
      { x: 1185, y: 360, radius: 150, color: '239, 68, 68', flicker: false },
    ],
  },
  5: {
    code: 'SECTOR 05',
    name: 'Underground Generator',
    tint: 'rgba(94, 234, 212, ',
    doorAlert: 'rgba(220, 38, 38, ',
    darkness: 0.76,
    strobe: true,
    spawn: { x: 105, y: 360 },
    exitZone: { x: 1170, y: 300, w: 62, h: 120 },
    rooms: [
      { x: 48, y: 48, w: 320, h: 240, label: 'COOLANT TUNNEL', floor: '#080c10' },
      { x: 48, y: 432, w: 320, h: 240, label: 'FUEL & BATTERY VAULT', floor: '#090c0f' },
      { x: 368, y: 48, w: 480, h: 624, label: 'MAIN TURBINE HALL', floor: '#070b0e' },
      { x: 848, y: 48, w: 384, h: 624, label: 'MASTER GRID ROOM', floor: '#060a0d' },
    ],
    solids: [
      // Coolant & Vault partitions
      { x: 48, y: 268, w: 112, h: 20, kind: 'wall' },
      { x: 256, y: 268, w: 112, h: 20, kind: 'wall' },
      { x: 48, y: 432, w: 112, h: 20, kind: 'wall' },
      { x: 256, y: 432, w: 112, h: 20, kind: 'wall' },
      { x: 368, y: 48, w: 20, h: 140, kind: 'wall' },
      { x: 368, y: 532, w: 20, h: 140, kind: 'wall' },

      // Coolant maze pipes
      { x: 170, y: 120, w: 20, h: 148, kind: 'wall' },

      // Turbine Hall heavy pillars & turbines
      { x: 520, y: 150, w: 110, h: 72, kind: 'equipment', label: 'TURBINE 01' },
      { x: 520, y: 498, w: 110, h: 72, kind: 'equipment', label: 'TURBINE 02' },
      { x: 700, y: 290, w: 56, h: 140, kind: 'wall' },

      // Master Grid Room wall (doorway at y: 310..410)
      { x: 848, y: 48, w: 20, h: 262, kind: 'wall' },
      { x: 848, y: 410, w: 20, h: 262, kind: 'wall' },

      { x: 96, y: 92, w: 48, h: 48, kind: 'equipment', label: 'COOLANT' },
      { x: 96, y: 576, w: 110, h: 46, kind: 'cabinet', label: 'FUEL RACK' },
      { x: 420, y: 96, w: 86, h: 46, kind: 'cabinet', label: 'TURBINE LOCKER' },
      { x: 950, y: 120, w: 120, h: 56, kind: 'equipment', label: 'MAIN BUS' },
      { x: 950, y: 540, w: 120, h: 56, kind: 'reception', label: 'GRID CONSOLE' },

      // Exit Airlock Alcove Walls
      { x: 1138, y: 280, w: 94, h: 20, kind: 'wall' },
      { x: 1138, y: 420, w: 94, h: 20, kind: 'wall' },
    ],
    hazards: [
      {
        id: 'h5-arc-1',
        kind: 'electric',
        x: 455,
        y: 230,
        x1: 455,
        y1: 210,
        x2: 455,
        y2: 510,
        speed: 175,
        radius: 19,
        dir: 1,
        label: 'TURBINE ARC',
      },
      {
        id: 'h5-steam-1',
        kind: 'toxic',
        x: 650,
        y: 110,
        x1: 500,
        y1: 110,
        x2: 790,
        y2: 110,
        speed: 165,
        radius: 21,
        dir: 1,
        label: 'STEAM RUPTURE',
      },
      {
        id: 'h5-arc-2',
        kind: 'electric',
        x: 790,
        y: 600,
        x1: 500,
        y1: 600,
        x2: 790,
        y2: 600,
        speed: 185,
        radius: 19,
        dir: -1,
        label: 'HIGH-VOLT SURGE',
      },
      {
        id: 'h5-arc-3',
        kind: 'electric',
        x: 920,
        y: 250,
        x1: 920,
        y1: 200,
        x2: 920,
        y2: 520,
        speed: 180,
        radius: 18,
        dir: 1,
        label: 'GRID DISCHARGE',
      },
    ],
    decals: [
      { x: 260, y: 360, r: 24, kind: 'blood' },
      { x: 640, y: 360, w: 36, h: 22, kind: 'crack' },
      { x: 1010, y: 360, r: 22, kind: 'blood' },
    ],
    lights: [
      { x: 200, y: 360, radius: 150, color: '245, 158, 11', flicker: true },
      { x: 580, y: 360, radius: 170, color: '239, 68, 68', flicker: true },
      { x: 1185, y: 360, radius: 160, color: '239, 68, 68', flicker: false },
    ],
  },
};

class HospitalEnvironment {
  /**
   * @param {number} levelId
   */
  constructor(levelId = 1) {
    this.levelId = levelId;
    this.data = SECTOR_ENVIRONMENTS[levelId] || SECTOR_ENVIRONMENTS[1];
    this.solids = [];
    this.buildSolids();
  }

  buildSolids() {
    const w = 1280;
    const h = 720;
    const t = 48;
    this.solids = [
      { x: 0, y: 0, w, h: t, kind: 'wall', label: 'NORTH WALL' },
      { x: 0, y: h - t, w, h: t, kind: 'wall', label: 'SOUTH WALL' },
      { x: 0, y: 0, w: t, h, kind: 'wall', label: 'WEST WALL' },
      { x: w - t, y: 0, w: t, h, kind: 'wall', label: 'EAST WALL' },
      ...this.data.solids,
    ];
  }

  /**
   * Render floor zones, tile grid, decals, drop shadows, and all solid objects.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   */
  renderBase(ctx, elapsedTime) {
    const w = 1280;
    const h = 720;

    // 1. Base floor
    ctx.fillStyle = '#060a0d';
    ctx.fillRect(0, 0, w, h);

    // 2. Room zones & labels
    for (const room of this.data.rooms) {
      ctx.fillStyle = room.floor;
      ctx.fillRect(room.x, room.y, room.w, room.h);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.05)';
      ctx.lineWidth = 1;
      ctx.strokeRect(room.x, room.y, room.w, room.h);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.font = '500 11px "Share Tech Mono", monospace';
      ctx.fillText(room.label, room.x + 12, room.y + 20);
    }

    // 3. Hospital floor tile grid
    ctx.strokeStyle = 'rgba(120, 160, 160, 0.055)';
    ctx.lineWidth = 1;
    const tile = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += tile) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += tile) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // 4. Decorative floor decals (bloodstains, scattered charts, cracks)
    this.renderDecals(ctx);

    // 5. Soft drop shadows under furniture & walls
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (const obj of this.solids) {
      if (obj.kind !== 'wall') {
        ctx.fillRect(obj.x + 6, obj.y + 8, obj.w, obj.h);
      }
    }

    // 6. Solid hospital walls, doors, equipment, and furniture
    for (const obj of this.solids) {
      this.renderObject(ctx, obj, elapsedTime);
    }
  }

  renderDecals(ctx) {
    for (const d of this.data.decals) {
      ctx.save();
      if (d.kind === 'blood') {
        const g = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r);
        g.addColorStop(0, 'rgba(127, 29, 29, 0.45)');
        g.addColorStop(0.6, 'rgba(69, 10, 10, 0.25)');
        g.addColorStop(1, 'rgba(69, 10, 10, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'paper') {
        ctx.fillStyle = 'rgba(203, 213, 225, 0.22)';
        ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.strokeRect(d.x, d.y, d.w, d.h);
      } else if (d.kind === 'crack') {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.w * 0.45, d.y + d.h * 0.5);
        ctx.lineTo(d.x + d.w, d.y + d.h * 0.25);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  renderObject(ctx, obj, elapsedTime) {
    ctx.save();
    switch (obj.kind) {
      case 'wall': {
        ctx.fillStyle = '#0c1317';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        break;
      }
      case 'door': {
        ctx.translate(obj.x, obj.y);
        ctx.rotate(obj.angle || 0);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, obj.w, obj.h);
        ctx.strokeStyle = '#64748b';
        ctx.strokeRect(0, 0, obj.w, obj.h);
        // Brass handle
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(obj.w - 4, obj.h * 0.5 - 2, 4, 4);
        break;
      }
      case 'bed': {
        ctx.fillStyle = '#162329';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        // Mattress & stained sheet
        ctx.fillStyle = '#1e2d34';
        ctx.fillRect(obj.x + 6, obj.y + 6, obj.w - 12, obj.h - 12);
        // Pillow
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(obj.x + 10, obj.y + 10, 20, obj.h - 20);
        break;
      }
      case 'equipment': {
        ctx.fillStyle = '#111c22';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        // Glowing ECG/monitor screen
        const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 5);
        ctx.fillStyle = `rgba(94, 234, 212, ${pulse.toFixed(2)})`;
        ctx.fillRect(obj.x + 8, obj.y + 8, obj.w - 16, 10);
        break;
      }
      case 'reception': {
        ctx.fillStyle = '#131d23';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = '#3b525c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        // Terminal monitor on desk
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(obj.x + 14, obj.y + 10, 24, 16);
        ctx.fillStyle = 'rgba(94, 234, 212, 0.45)';
        ctx.fillRect(obj.x + 17, obj.y + 13, 18, 10);
        break;
      }
      case 'cabinet': {
        ctx.fillStyle = '#10181d';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.w * 0.5, obj.y);
        ctx.lineTo(obj.x + obj.w * 0.5, obj.y + obj.h);
        ctx.stroke();
        break;
      }
      case 'chair': {
        ctx.fillStyle = '#172026';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = '#334155';
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        break;
      }
      default: {
        ctx.fillStyle = '#0f181d';
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
      }
    }
    ctx.restore();
  }

  /**
   * Render ambient hospital lighting pools & atmospheric flickering fixtures.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   * @param {boolean} allowFlicker
   */
  renderLighting(ctx, elapsedTime, allowFlicker) {
    for (const light of this.data.lights) {
      let intensity = 0.16;
      if (light.flicker && allowFlicker) {
        const wave = Math.sin(elapsedTime * 17 + light.x) * Math.sin(elapsedTime * 6.3);
        intensity = wave > 0.65 ? 0.05 : 0.18;
      }

      const grad = ctx.createRadialGradient(
        light.x,
        light.y,
        6,
        light.x,
        light.y,
        light.radius
      );
      grad.addColorStop(0, `rgba(${light.color}, ${intensity.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${light.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(
        light.x - light.radius,
        light.y - light.radius,
        light.radius * 2,
        light.radius * 2
      );
    }
  }
}

window.SECTOR_ENVIRONMENTS = SECTOR_ENVIRONMENTS;
window.HospitalEnvironment = HospitalEnvironment;
