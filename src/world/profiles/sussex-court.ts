import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';


const C = 0.957;
const S = 0.29;
const an = (e: number, s: number): LocalXZ => [+(e * C + s * S).toFixed(2), +(-e * S + s * C).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];
const at3 = (e: number, y: number, s: number): CrystalPoint => { const [x, z] = an(e, s); return [x, +y.toFixed(2), z]; };

const BLOCK = an(-10, 0);
const STACK = an(-0.3, 5.6);

const N_WEST = an(-14.2, -6.55);
const N_MID = an(-0.3, -6.48);
const N_EAST = an(13.0, -6.24);
const REC_W = an(-6.7, -5.64);
const REC_E = an(6.1, -5.47);
const EAST = an(17.93, 0.7);
const SOUTH = an(0.7, 7.64);
const WEST = an(-19.88, 1.1);

const BRICK = '#8f5546';
const STONE = '#c3bdb0';
const SAGE = '#93a191';
const METAL = '#52575a';
const IRON = '#1e1f20';
const SOFFIT = '#c9c6bd';
const WHITE = '#e3e0d7';

const GF_SILL = 2.0;
const BELT = [4.55, 4.9] as const;
const FLOOR = 3.05;
const FLOORS = [4.95, 8.0, 11.05, 14.1];
const UP_SILL = 5.6;
const TOP = 18.3;
const SASH = { shape: 'rect', width: 0.85, height: 1.65 } as const;
const GF = { shape: 'rect', width: 0.9, height: 1.9 } as const;
const BASEMENT = { shape: 'rect', width: 0.9, height: 0.85 } as const;

const bar = (e0: number, s0: number, e1: number, s1: number, w: number): LocalXZ[] => {
  const l = Math.hypot(e1 - e0, s1 - s0);
  const ne = (-(s1 - s0) / l) * (w / 2);
  const ns = ((e1 - e0) / l) * (w / 2);
  return [an(e0 + ne, s0 + ns), an(e1 + ne, s1 + ns), an(e1 - ne, s1 - ns), an(e0 - ne, s0 - ns)];
};
const railing = (pts: [number, number][], y: number): RoofPart[] => {
  const out: RoofPart[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [e0, s0] = pts[i]!;
    const [e1, s1] = pts[i + 1]!;
    out.push({ type: 'block', outline: bar(e0, s0, e1, s1, 0.05), height: 0.05, y: y + 0.95, colour: IRON });
    out.push({ type: 'block', outline: bar(e0, s0, e1, s1, 0.04), height: 0.04, y: y + 0.08, colour: IRON });
    const n = Math.max(1, Math.round(Math.hypot(e1 - e0, s1 - s0) / 0.2));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      const e = e0 + (e1 - e0) * t;
      const s = s0 + (s1 - s0) * t;
      out.push({ type: 'block', outline: box(e - 0.022, e + 0.022, s - 0.022, s + 0.022), height: 0.95, y, colour: IRON });
    }
  }
  return out;
};
const frontBalcony = (e0: number, e1: number, s0: number, d: number, y: number): RoofPart[] => [
  { type: 'block', outline: box(e0, e1, s0 - d, s0), height: 0.25, y: y - 0.25, colour: SOFFIT },
  ...railing([[e0 + 0.03, s0], [e0 + 0.03, s0 - d + 0.03], [e1 - 0.03, s0 - d + 0.03], [e1 - 0.03, s0]], y),
];
const eastBalcony = (s0: number, s1: number, e0: number, d: number, y: number): RoofPart[] => [
  { type: 'block', outline: box(e0, e0 + d, s0, s1), height: 0.2, y: y - 0.2, colour: SOFFIT },
  ...railing([[e0, s0 + 0.03], [e0 + d - 0.03, s0 + 0.03], [e0 + d - 0.03, s1 - 0.03], [e0, s1 - 0.03]], y),
];

const OR_WALL = 1.8;
const OR_FRONT = 1.0;
const OR_DEPTH = 0.85;
const OR_FOOT = 4.3;
const OR_UNDER = 4.9;
const OR_TOP = FLOORS[3]!;
const oriel = (c: number, s0: number): RoofPart[] => {
  const f = s0 - OR_DEPTH;
  const sides: [number, number][] = [[c - OR_WALL, s0], [c - OR_FRONT, f], [c + OR_FRONT, f], [c + OR_WALL, s0]];
  const bands: { from: CrystalPoint; to: CrystalPoint; width: number }[] = [];
  for (let r = 0; r < 3; r++) {
    const y0 = UP_SILL + r * FLOOR;
    const y1 = y0 + SASH.height;
    for (const e of [c - 0.48, c + 0.48]) bands.push({ from: at3(e, y0, f), to: at3(e, y1, f), width: 0.78 });
    for (const sign of [-1, 1]) {
      const e = c + sign * (OR_WALL + OR_FRONT) / 2;
      const s = (s0 + f) / 2;
      bands.push({ from: at3(e, y0, s), to: at3(e, y1, s), width: 0.55 });
    }
  }
  return [
    {
      type: 'crystal',
      corners: [
        at3(c - OR_WALL, OR_FOOT, s0), at3(c + OR_WALL, OR_FOOT, s0), at3(c - OR_FRONT, OR_UNDER, f), at3(c + OR_FRONT, OR_UNDER, f),
        at3(c - OR_WALL, OR_TOP, s0), at3(c + OR_WALL, OR_TOP, s0), at3(c - OR_FRONT, OR_TOP, f), at3(c + OR_FRONT, OR_TOP, f),
      ],
      bands,
      colour: SAGE,
    },
    {
      type: 'crystal',
      corners: [
        at3(c - OR_WALL - 0.1, OR_TOP - 0.2, s0), at3(c + OR_WALL + 0.1, OR_TOP - 0.2, s0), at3(c - OR_FRONT - 0.05, OR_TOP - 0.2, f - 0.1), at3(c + OR_FRONT + 0.05, OR_TOP - 0.2, f - 0.1),
        at3(c - OR_WALL - 0.1, OR_TOP, s0), at3(c + OR_WALL + 0.1, OR_TOP, s0), at3(c - OR_FRONT - 0.05, OR_TOP, f - 0.1), at3(c + OR_FRONT + 0.05, OR_TOP, f - 0.1),
      ],
      colour: '#a3b0a1',
    },
    ...railing(sides.map(([e, s], i) => [e + (i === 0 ? 0.05 : i === 3 ? -0.05 : 0), s + (i === 1 || i === 2 ? 0.05 : 0)]), OR_TOP),
  ];
};

const ORIELS = { west: -16.19, mid: -0.33, east: 15.2 };

export default {
  osm: 'w23434099',
  name: 'Sussex Court',
  wall: BRICK,
  roof: '#86837e',
  trim: WHITE,
  glass: '#2c3236',
  surface: 'brick',
  style: 'blank',
  facades: [
    ...[N_WEST, N_EAST].flatMap((w) => {
      const pairs = w === N_WEST ? ([[5.3, 0], [2.6, 3]] as const) : ([[4.65, 0], [2.05, 3]] as const);
      return pairs.flatMap(([spacing, margin], i) => [
        { walls: [w], window: { ...GF, spacing, margin }, firstSill: GF_SILL, floorHeight: FLOOR, rows: 1, add: i > 0 },
        { walls: [w], window: { ...BASEMENT, spacing, margin }, firstSill: 0.35, floorHeight: FLOOR, rows: 1, add: true },
        { walls: [w], window: { ...SASH, spacing, margin }, firstSill: UP_SILL, floorHeight: FLOOR, rows: 4, add: true },
      ]);
    }),
    { walls: [REC_W, REC_E], window: { ...GF, spacing: 1.6, margin: 0.3 }, firstSill: GF_SILL, floorHeight: FLOOR, rows: 1 },
    { walls: [REC_W, REC_E], window: { ...BASEMENT, spacing: 1.6, margin: 0.3 }, firstSill: 0.35, floorHeight: FLOOR, rows: 1, add: true },
    { walls: [REC_W, REC_E], window: { shape: 'rect', width: 0.85, height: 2.2, spacing: 1.6, margin: 0.3 }, firstSill: FLOORS[0]! + 0.05, floorHeight: FLOOR, rows: 4, add: true },
    { walls: [N_MID], window: { shape: 'rect', width: 0.55, height: 1.0, spacing: 7.0, margin: 0 }, firstSill: UP_SILL + 1.0, floorHeight: FLOOR, rows: 4 },
    ...([[8.8, 0], [4.6, 3]] as const).flatMap(([spacing, margin], i) => [
      { walls: [EAST], window: { ...GF, spacing, margin }, firstSill: GF_SILL, floorHeight: FLOOR, rows: 1, add: i > 0 },
      { walls: [EAST], window: { ...BASEMENT, spacing, margin }, firstSill: 0.35, floorHeight: FLOOR, rows: 1, add: true },
      { walls: [EAST], window: { ...SASH, spacing, margin }, firstSill: UP_SILL, floorHeight: FLOOR, rows: 4, add: true },
    ]),
    { walls: [EAST], window: { shape: 'rect', width: 0.9, height: 2.2, spacing: 100, margin: 0 }, firstSill: FLOORS[0]! + 0.05, floorHeight: FLOOR, rows: 4, add: true },
    { walls: [SOUTH], window: { ...SASH, spacing: 3.0, margin: 1.2 }, firstSill: GF_SILL, floorHeight: FLOOR, rows: 1 },
    { walls: [SOUTH], window: { ...SASH, spacing: 3.0, margin: 1.2 }, firstSill: UP_SILL, floorHeight: FLOOR, rows: 4, add: true },
    { walls: [WEST], window: { ...SASH, spacing: 4.5, margin: 1.5 }, firstSill: GF_SILL, floorHeight: FLOOR, rows: 1 },
    { walls: [WEST], window: { ...SASH, spacing: 4.5, margin: 1.5 }, firstSill: UP_SILL, floorHeight: FLOOR, rows: 4, add: true },
  ],
  doors: [
    { wall: an(ORIELS.mid, -6.48), width: 1.8, height: 3.2, shape: 'rect' },
    { wall: an(17.93, 0.68), width: 1.6, height: 3.0, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallBands', parts: [BLOCK], sides: ['n', 'e', 'w'], bands: [[BELT[0], BELT[1]]], depth: 0.08, colour: STONE },
    { type: 'block', outline: box(-3.0, -1.23, -6.88, -6.47), height: BELT[1], y: 0, colour: STONE },
    { type: 'block', outline: box(0.57, 2.4, -6.88, -6.47), height: BELT[1], y: 0, colour: STONE },
    { type: 'block', outline: box(-1.23, 0.57, -6.88, -6.47), height: BELT[1] - 3.3, y: 3.3, colour: STONE },
    ...oriel(ORIELS.west, -6.53),
    ...oriel(ORIELS.mid, -6.48),
    ...oriel(ORIELS.east, -6.25),
    ...FLOORS.flatMap((y) => [...frontBalcony(-8.9, -4.45, -5.62, 1.15, y), ...frontBalcony(3.8, 8.4, -5.47, 1.25, y)]),
    ...FLOORS.flatMap((y) => eastBalcony(-0.25, 1.65, 17.93, 0.6, y)),
    { type: 'wallFlare', parts: [BLOCK], from: 17.15, to: TOP, out: 0.3, colour: METAL },
    { type: 'parapet', parts: [BLOCK], height: 0.35, depth: 0.3, colour: METAL },
    { type: 'cornice', parts: [STACK], height: 0.35, overhang: 0.12, colour: STONE },
    { type: 'block', outline: box(-3.2, 1.6, -2.2, 2.0), height: 2.6, y: TOP, colour: '#a39f99' },
    { type: 'block', outline: box(-10.5, -8.3, 0.5, 2.7), height: 1.4, y: TOP, colour: '#a39f99' },
    ...FLOORS.flatMap((y) => [
      { type: 'block', outline: box(-11.2, -7.6, 7.64, 8.7), height: 0.08, y: y - 0.08, colour: IRON } as RoofPart,
      ...railing([[-11.2, 7.67], [-11.2, 8.67], [-7.6, 8.67], [-7.6, 7.67]], y),
    ]),
  ],
} satisfies BuildingProfile;
