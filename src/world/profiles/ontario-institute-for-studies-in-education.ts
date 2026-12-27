import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const TOWER: LocalXZ = [15, 30];
const CORE: LocalXZ = [10, -5];
const SOUTH_POD: LocalXZ = [24, 52.5];
const EAST_POD: LocalXZ = [28, 20];
const WEST_POD: LocalXZ = [-0.6, 23];
const WING: LocalXZ = [-30, -20];
const LIFTED = [SOUTH_POD, EAST_POD, WEST_POD];
const PODIUM = [...LIFTED, WING];

const PRECAST = '#cbc6bb';
const FRAME = '#d6d1c6';
const SLABS = '#b3a68d';
const GLASS = '#3b4650';

const FIRST = 6.35;
const FLOOR = 3.75;
const MODULE = 3.3;
const PIER = 1.6;
const HOOD_WIDTH = 2.4;

type XZ = readonly [number, number];
function bays(part: LocalXZ, a: XZ, b: XZ): RoofPart[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mid: LocalXZ = [+((a[0] + b[0]) / 2).toFixed(2), +((a[1] + b[1]) / 2).toFixed(2)];
  let n = Math.floor((length - 0.4 - HOOD_WIDTH) / MODULE) + 1;
  if (n % 2 === 1) n -= 1;
  if (n < 2) return [];
  const pairs = n / 2;
  let piers = pairs + 1;
  if ((piers - 1) * 2 * MODULE + PIER > length) piers = pairs - 1;
  const out: RoofPart[] = [{
    type: 'windowHoods', parts: [part], walls: [mid], colour: FRAME, glass: GLASS,
    width: HOOD_WIDTH, height: 3, depth: 0.55, bottomDepth: 0.12, opening: 1.8, sill: 0.45,
    spacing: MODULE, margin: +((length - HOOD_WIDTH - (n - 1) * MODULE) / 2 - 0.01).toFixed(3),
    firstSill: FIRST, floorHeight: FLOOR, rows: 11,
  }];
  if (piers > 0) {
    out.push({
      type: 'wallRibs', parts: [part], walls: [mid], colour: PRECAST,
      width: PIER, depth: 0.7, spacing: 2 * MODULE, margin: +((length - PIER - (piers - 1) * 2 * MODULE) / 2 - 0.01).toFixed(3),
    });
  }
  return out;
}

const FACES: [LocalXZ, XZ, XZ][] = [
  [TOWER, [-4, -51.9], [8.4, -12]],
  [TOWER, [19.3, -1.3], [33.3, 45]],
  [TOWER, [33.3, 45], [12.6, 52]],
  [TOWER, [9.9, 51.2], [-7.2, -6.2]],
  [TOWER, [-7.2, -6.2], [-14.8, -4.9]],
  [TOWER, [-14.8, -4.9], [-27, -44.6]],
  [TOWER, [-27, -44.6], [-4, -51.9]],
  [CORE, [-0.3, -9.2], [15.3, -14]],
  [CORE, [15.3, -14], [19.2, -1.6]],
];

export default {
  osm: 'w10725629',
  name: 'Ontario Institute for Studies in Education',
  wall: PRECAST,
  roof: '#8f8c86',
  trim: '#5b5f62',
  glass: GLASS,
  style: 'blank',
  facades: [
    { parts: [TOWER, CORE], window: { shape: 'rect', width: 2.6, height: 4.3, spacing: MODULE, margin: 1 }, firstSill: 0.6, floorHeight: 6, rows: 1 },
    { parts: [SOUTH_POD], walls: [[23.7, 54.6]], window: { shape: 'rect', width: 0.4, height: 12.7, spacing: 7.15, margin: 3 }, firstSill: 0.1, floorHeight: 14, rows: 1 },
    { parts: [EAST_POD], walls: [[29.4, 17.2]], window: { shape: 'rect', width: 0.4, height: 12.7, spacing: 2 * MODULE, margin: 2 }, firstSill: 0.1, floorHeight: 14, rows: 1 },
    { parts: [WEST_POD], walls: [[-0.5, 29.6]], window: { shape: 'rect', width: 0.4, height: 12.7, spacing: 2 * MODULE, margin: 2 }, firstSill: 0.1, floorHeight: 14, rows: 1 },
  ],
  doors: [
    { wall: [22.9, 48.5], width: 3.6, height: 3.2, shape: 'rect' },
  ],
  wallColours: [{ parts: PODIUM, colour: SLABS }],
  roofParts: [
    ...FACES.flatMap(([part, a, b]) => bays(part, a, b)),
    { type: 'cornice', parts: [TOWER], height: 1.9, overhang: 0.55, colour: FRAME },
    { type: 'cornice', parts: [CORE], height: 0.6, overhang: 0.25, colour: FRAME },
    { type: 'wallRibs', parts: LIFTED, width: 0.18, depth: 0.04, spacing: 0.5, from: 0.05, colour: SLABS },
    { type: 'wallRibs', parts: [WING], width: 0.18, depth: 0.04, spacing: 0.5, from: 0.3, colour: SLABS },
    { type: 'parapet', parts: PODIUM, height: 0.8, depth: 0.35, colour: SLABS },
    { type: 'colonnade', from: [8.9, 57.6], to: [37.99, 48.69], count: 7, radius: 0.55, y: 0, height: 6.1, colour: SLABS },
    { type: 'colonnade', from: [20.81, -8.03], to: [35.31, 39.82], count: 8, radius: 0.55, y: 0, height: 6.1, colour: SLABS },
    { type: 'colonnade', from: [6.55, 50.11], to: [-7.7, 2.21], count: 9, radius: 0.55, y: 0, height: 6.1, colour: SLABS },
  ],
} satisfies BuildingProfile;
