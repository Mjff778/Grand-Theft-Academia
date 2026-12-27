import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const N = wallFrame([18.2, -12.2], [-21.0, -1.2], [0, 0]);

const BRICK = '#8c4535';
const STONE = '#c9bfad';
const FRAME = '#3e4e4e';
const GLASS = '#2c3438';
const SILL = '#7a3a2c';

const r2 = (n: number) => +n.toFixed(2);

function arch(F: WallFrame, s: number, w: number, y: number): RoofPart[] {
  const r = w / 2, k = 7, out: RoofPart[] = [];
  const pt = (rad: number, a: number, t: number): CrystalPoint => F.at3(r2(s - rad * Math.cos(a)), t, r2(y + rad * Math.sin(a)));
  for (let i = 0; i < k; i++) {
    const a0 = (Math.PI * i) / k, a1 = (Math.PI * (i + 1)) / k;
    out.push({ type: 'crystal', colour: SILL, corners: [0, 0.07].flatMap((t) => [pt(r, a0, t), pt(r, a1, t), pt(r + 0.24, a1, t), pt(r + 0.24, a0, t)]) });
  }
  out.push({ type: 'crystal', colour: FRAME, corners: [-0.02, 0.04].flatMap((t) => Array.from({ length: 9 }, (_, i) => pt(r, (Math.PI * i) / 8, t))) });
  out.push({ type: 'crystal', colour: GLASS, corners: [0.04, 0.05].flatMap((t) => Array.from({ length: 9 }, (_, i) => pt(r - 0.1, (Math.PI * i) / 8, t))) });
  return out;
}

const win = (s: number, y: number, w: number, h: number): RoofPart[] =>
  [N.window(s, y, w, h, FRAME, GLASS, { bar: 0.07 }), N.slab(s - w / 2 - 0.06, s + w / 2 + 0.06, -0.02, 0.09, y - 0.1, 0.1, SILL)];

function bay(s: number): RoofPart[] {
  const outer = 1.4, front = 0.85, out = 0.6;
  const ring = (y: number, grow = 0): CrystalPoint[] =>
    [N.at3(s - outer - grow, 0, y), N.at3(s + outer + grow, 0, y), N.at3(s + front + grow, out + grow, y), N.at3(s - front - grow, out + grow, y)];
  const side = (outer - front) / 2, mid = (outer + front) / 2, sideW = r2(Math.hypot(side, out) - 0.2);
  const glassOn = (y0: number, y1: number) => [
    { from: N.at3(s, out, y0), to: N.at3(s, out, y1), width: r2(2 * front - 0.2) },
    ...[-1, 1].map((d) => ({ from: N.at3(s + d * mid, out / 2, y0), to: N.at3(s + d * mid, out / 2, y1), width: sideW })),
  ];
  return [
    { type: 'crystal', colour: BRICK, glass: GLASS, corners: [...ring(0), ...ring(6.7)], bands: [...glassOn(1.6, 3.05), ...glassOn(4.2, 5.75)] },
    { type: 'crystal', colour: STONE, corners: [...ring(1.25, 0.04), ...ring(1.55, 0.04)] },
    { type: 'crystal', colour: STONE, corners: [...ring(6.7, 0.05), ...ring(6.9, 0.05)] },
  ];
}

function entrance(s: number): RoofPart[] {
  return [
    N.slab(s - 0.95, s + 0.95, -0.03, 0.03, 0.15, 2.55, FRAME),
    N.window(s - 0.3, 0.3, 0.95, 2.3, FRAME, GLASS, { bar: 0.1 }),
    N.window(s + 0.55, 0.3, 0.55, 2.3, FRAME, GLASS, { bar: 0.08 }),
    ...arch(N, s, 1.9, 2.7),
    ...N.steps(s, 2.3, 0.15, 1, 0.5, STONE),
  ];
}

const BAYS = [2.24, 9.32, 16.8, 23.9, 31.38, 38.46];
const ENTRANCES = [5.78, 20.35, 34.92];
const PAIRS = [13.06, 27.64];
const TOP_SILL = 7.1, FIRST_SILL = 4.2, GROUND_SILL = 1.6;

const front: RoofPart[] = [
  ...BAYS.flatMap((s) => [...bay(s), ...win(s, TOP_SILL, 1.2, 1.4)]),
  ...ENTRANCES.flatMap((s) => [...entrance(s), ...[-0.75, 0.75].flatMap((d) => [...win(s + d, FIRST_SILL, 0.7, 1.5), ...win(s + d, TOP_SILL, 0.7, 1.4)])]),
  ...PAIRS.flatMap((s) => [-0.75, 0.75].flatMap((d) => [...win(s + d, GROUND_SILL, 0.75, 1.45), ...win(s + d, FIRST_SILL, 0.75, 1.5), ...win(s + d, TOP_SILL, 0.75, 1.4)])),
];

const gaps = [...BAYS.map((s) => [s - 1.45, s + 1.45]), ...ENTRANCES.map((s) => [s - 1.2, s + 1.2])].sort((a, b) => a[0]! - b[0]!);
let from = 0;
for (const [g0, g1] of gaps) {
  if (g0! > from + 0.05) front.push(N.slab(from, g0!, -0.02, 0.05, 1.25, 0.3, STONE));
  from = Math.max(from, g1!);
}
if (N.length > from + 0.05) front.push(N.slab(from, N.length, -0.02, 0.05, 1.25, 0.3, STONE));

const profile: BuildingProfile = {
  osm: 'w34121864',
  name: '5-9 Inkerman Street',
  wall: BRICK,
  roof: '#5b5c60',
  trim: '#e8e6e0',
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#b5a796',
  facades: [
    { walls: [[2.9, 8.2]], window: { shape: 'rect', width: 1.1, height: 1.4, spacing: 3.4, margin: 1.5 }, firstSill: 1.6, floorHeight: 2.75, rows: 3 },
    { walls: [[-18.8, 6.2]], window: { shape: 'rect', width: 0.8, height: 1.4, spacing: 5.0, margin: 3.0 }, firstSill: 1.6, floorHeight: 2.75, rows: 3 },
  ],
  roofParts: [
    ...front,
    { type: 'wallBands', walls: [[20.3, -4.8], [2.9, 8.2], [-18.8, 6.2]], bands: [[1.25, 1.55]], depth: 0.05, colour: STONE },
    { type: 'wallBands', sides: ['n', 'e', 's', 'w'], bands: [[6.85, 7.05]], depth: 0.05, colour: STONE },
    { type: 'gableRoof', outline: [[-16.7, 13.7], [-21.0, -1.2], [18.2, -12.2], [22.4, 2.7]], height: 3.1, shape: 'hipped', ridge: 'long', overhang: 0.5, y: 9.2 },
  ],
};

export default profile;
