import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { fineNear, gridWindow, railing, shade } from '../profiles/kit/facade-pieces.ts';
import { atCorner as at, C55, CAFE, frameWall, glassStrip, joined, planWall, type PlanWall, type Strip } from '../profiles/kit/charles-corner-plan.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const BRICK = '#8e6450', COPING = '#6d4c3d', SLATE = '#3a3d43', PANE = '#566471', STONE = '#b3aea4', IRON = '#26282a';
const FLOOR = 2.6, GLASS = { floor: FLOOR, height: 2.0, metal: SLATE, glass: PANE };
const TOP = C55.main.top;
const E = planWall(at, 'e', C55.bay, -12.4, 16), SE = planWall(at, 'e', 9.7, 3.2, 16.5), FIN = planWall(at, 'e', 13.6, -4.9, -3.5), NE = planWall(at, 'e', 8.6, -16.7, -12.4);
const N = planWall(at, 'n', C55.north, -0.9, 8.6), S = planWall(at, 's', C55.south, -8.1, 9.7);
const NW = frameWall(wallFrame(at(...C55.fold), at(...C55.west), at(0, 0)));
const W1 = planWall(at, 'w', -11.2, -6.4, -1.4), W2 = planWall(at, 'w', -12.7, -1.4, 1.2), W3 = planWall(at, 'w', -13.8, 1.2, 4.2), W4 = planWall(at, 'w', -8.1, 4.2, 16.5);
const WS = planWall(at, 's', 4.2, -13.8, -8.1);
const slope = (w: PlanWall, c0: number, c1: number, out: number, y: number, rise: number, splay: number): RoofPart => {
  const s0 = Math.min(w.s(c0), w.s(c1)), s1 = Math.max(w.s(c0), w.s(c1));
  return { type: 'crystal', colour: '#4c5964', corners: [w.F.at3(s0, -0.05, y), w.F.at3(s0 + splay, out, y), w.F.at3(s1 - splay, out, y), w.F.at3(s1, -0.05, y), w.F.at3(s0 + splay, -0.05, y + rise), w.F.at3(s1 - splay, -0.05, y + rise)] };
};
const strips: Strip = joined([
  glassStrip(SE, 12.8, 10.1, 4.6, 48, { ...GLASS, sill: 5.2, out: 0.9, splay: 0.5, sides: true }), glassStrip(SE, 8, 5.9, 4.6, 48, { ...GLASS, sill: 5.2 }),
  glassStrip(SE, 12.8, 5.9, 48, 87.6, { ...GLASS, sill: 49.4, out: 0.9, splay: 0.5, sides: true, lights: 5, fine: 0 }),
  glassStrip(E, 3, -3.4, 4.4, 86.4, { ...GLASS, sill: 5.2, out: 1.3, splay: 1.0, sides: true, lights: 4 }),
  glassStrip(E, -5.1, -7.3, 4.6, 61, { ...GLASS, sill: 5.2 }), glassStrip(E, -8.3, -10.1, 4.6, 61, { ...GLASS, sill: 5.2 }),
  glassStrip(NE, -12.6, -13.9, 4.2, 89.6, { ...GLASS, sill: 5.2, lights: 1 }),
  glassStrip(N, 3.7, -0.9, 5.9, 71.8, { ...GLASS, sill: 6.5, lights: 4 }), glassStrip(NW, 0, 1.8, 5.9, 71.8, { ...GLASS, sill: 6.5 }),
  glassStrip(NW, 4.2, 7, 5.9, 42, { ...GLASS, sill: 6.5 }), glassStrip(NW, 4, 7.2, 42, 71.8, { ...GLASS, sill: 43.0, out: 0.9, splay: 0.3, sides: true, lights: 3, fine: 0 }),
  glassStrip(NW, 12.3, 14.2, 5.9, 71.8, { ...GLASS, sill: 6.5 }),
  glassStrip(W1, -2.9, -1.5, 5.9, 71.8, { ...GLASS, sill: 6.5, lights: 1 }), glassStrip(W2, -1.2, 1.1, 10.8, 91, { ...GLASS, sill: 11.6, fine: 2 }),
  glassStrip(W3, 1.25, 4.15, 10.8, 91.8, { ...GLASS, sill: 11.6, fine: 2 }), glassStrip(WS, -13.7, -10, 10.8, 91.8, { ...GLASS, sill: 11.6, lights: 3, fine: 2 }),
  glassStrip(W4, 8.2, 12.1, 4.6, 89.6, { ...GLASS, sill: 5.2, lights: 3 }),
  glassStrip(S, -5.7, -4.6, 4.6, 89.6, { ...GLASS, sill: 5.2, lights: 1 }), glassStrip(S, -4.4, 7.2, 4.6, 86.4, { ...GLASS, sill: 5.2, out: 1.2, splay: 1.3, sides: true, lights: 7 }),
]);
const tower55: RoofPart[] = [
  ...strips.far, slope(E, 3, -3.4, 1.3, 86.4, 2.6, 1.0), slope(S, -4.4, 7.2, 1.2, 86.4, 2.6, 1.3), slope(SE, 12.8, 5.9, 0.9, 87.6, 1.8, 0.5),
  ...([[E, -12.4, -4.9], [E, -3.5, 3.2], [SE, 3.2, 16.5], [FIN, -4.9, -3.5], [NE, -16.7, -12.4], [N, 2.8, 8.6], [S, -8.1, 9.7], [W4, 8.2, 16.5]] as const).map(([w, a, b]) => w.slab(a, b, -0.35, 0.08, TOP - 0.05, TOP + 0.3, COPING)),
  ...([[N, -0.9, 2.7], [NW, 0, NW.F.length], [W1, -6.4, -1.4]] as const).map(([w, a, b]) => w.slab(a, b, -0.35, 0.08, C55.low.top - 0.05, C55.low.top + 0.3, COPING)),
  ...fineNear([
    ...strips.near,
    ...gridWindow(E.F, E.s(-7.9), 0.1, 5.5, 3.7, 5, 1, IRON, '#4a5660'), E.slab(-10.7, -5.1, -0.02, 0.24, 3.8, 4.4, SLATE), E.slab(-9.2, -6.6, 0.05, 0.17, 2.5, 2.62, IRON),
    ...[-7.3, -8.5].flatMap((b) => [0.9, 1.4, 1.9].map((y) => E.slab(b - 0.4, b + 0.4, 0.06, 0.13, y, y + 0.16, '#8d949a'))),
    ...gridWindow(NE.F, NE.s(-13.4), 0.55, 1.5, 2.9, 2, 1, IRON, PANE), ...[0, 1, 2].map((k) => NE.slab(-15.6, -12.5, 0.02, 2.6 - k * 0.4, k * 0.17, (k + 1) * 0.17, STONE)),
    E.slab(3.4, 16, 0.02, 1.5, 0, 0.16, STONE), E.slab(3.6, 15.7, 0.02, 1.1, 0.16, 0.32, STONE), ...railing(E.F, E.s(15.7), E.s(9.6), 1.05, 0.32, 0.95, IRON, 0.55), ...railing(E.F, E.s(7.2), E.s(3.7), 1.05, 0.32, 0.95, IRON, 0.55),
    E.slab(3.15, 16.05, -2, 0.14, 4.42, 4.62, IRON), ...gridWindow(planWall(at, 's', 16, 9.7, 11.6).F, 0.95, 0.4, 1.7, 3.6, 2, 2, IRON, PANE),
    FIN.slab(-3.75, -3.58, 0.08, 0.25, 2.1, 3.1, '#e9e6e0'), ...[2.2, 2.5, 2.8].map((y, i) => FIN.slab(-3.77, -3.56, 0.06, 0.27, y, y + 0.14, i === 1 ? '#2f4f8f' : '#b5322c')),
    shade(S.F, S.s(-4.2), S.s(7), 0.05, 4.5, '#37302c'), S.slab(-4.4, 7.2, 0, 1.2, 4.35, 4.6, '#8c8880'), S.slab(-1.2, 1.2, 0.04, 0.14, 0.05, 2.5, '#5a4a40'), S.slab(2.2, 6.8, 0.9, 1.2, 0, 1.15, BRICK), S.slab(2.1, 6.9, 0.85, 1.25, 1.15, 1.27, STONE),
    NW.slab(8.6, 9.7, -0.02, 0.1, 0.05, 2.3, '#4a3d36'), N.slab(5.3, 6.2, -0.02, 0.08, 2.4, 2.75, '#2b3a44'), N.slab(6.9, 7.3, -0.02, 0.07, 1.3, 2.1, '#d8d6d0'),
    W4.slab(12.6, 15.4, -0.02, 0.08, 0.05, 2.9, '#6b665e'),
  ], 3),
];

const RUST = '#9a6046', BLACK = '#232425', ZINC = '#7f8486', WARM = '#5d6468';
const [tip, corner, west] = CAFE.wedge.points as [readonly [number, number], readonly [number, number], readonly [number, number]];
const up = ([a, b]: readonly [number, number], y: number, da = 0, db = 0) => { const p = at(a + da, b + db); return [p[0], y, p[1]] as const; };
const ce = planWall(at, 'e', 4.9, -11.4, 8.6), cw = planWall(at, 'w', -6.4, -3.8, 8.6), cs = planWall(at, 's', 8.6, -6.4, 4.9), cn = planWall(at, 'n', -11.4, 3.3, 4.9);
const CD = wallFrame(at(-2.7, -6.8), at(-6.4, -3.8), at(0, 2));
const seam = (a: number): RoofPart => {
  const north = -6.8 - (a + 2.7), y = (b: number) => 11.5 + (b + 6.8) * 0.6;
  return { type: 'crystal', colour: '#6f7476', corners: [a - 0.04, a + 0.04].flatMap((x) => [up([x, north + 0.1], y(north + 0.1) + 0.02), up([x, -6.8], y(-6.8) + 0.02), up([x, north + 0.1], y(north + 0.1) + 0.12), up([x, -6.8], y(-6.8) + 0.12)]) };
};
const pylonN = planWall(at, 'n', -20.5, -2.3, 1.4), pylonE = planWall(at, 'e', 1.4, -20.5, -19.9);
const cafe: RoofPart[] = [
  { type: 'crystal', colour: RUST, corners: [up(tip, 7.5), up(corner, 7.5), up(west, 7.5), up(tip, 7.8), up(corner, 11.4), up(west, 11.4)] },
  { type: 'crystal', colour: ZINC, corners: [up(tip, 7.8, 0.1, -0.2), up(corner, 11.4, 0.1, 0.1), up(west, 11.4, -0.2, 0.1), up(tip, 7.98, 0.1, -0.2), up(corner, 11.58, 0.1, 0.1), up(west, 11.58, -0.2, 0.1)] },
  ...fineNear([
    ...[-1.5, -0.3, 0.9, 2.1].map(seam),
    ...gridWindow(cw.F, cw.F.length / 2, 0.35, 11.9, 3.5, 7, 2, BLACK, WARM), ...gridWindow(CD, CD.length / 2, 0.35, 4.3, 3.5, 3, 2, BLACK, WARM), ...gridWindow(cs.F, cs.F.length / 2, 0.35, 10.6, 3.5, 6, 2, BLACK, WARM),
    ...[cw.F, CD, cs.F, cn.F].map((F) => F.slab(-0.05, F.length + 0.05, -0.3, 0.14, 4.05, 0.8, BLACK)), ce.F.slab(-0.05, ce.F.length + 0.05, -0.3, 0.14, 4.62, 0.23, BLACK), cw.slab(1.4, 2.6, 0.06, 0.18, 0.05, 2.4, '#3b3e40'),
    ...[0.4, 3.4].map((b) => cw.slab(b - 0.35, b + 0.35, 0.5, 1.0, 0, 0.6, '#a3302a')), ...[0.4, 3.4].map((b) => cw.slab(b - 0.3, b + 0.3, 0.55, 0.95, 0.6, 1.0, '#56713e')),
    cs.slab(-3.5, -1.2, -5, -2.9, 4.7, 5.9, '#8d9191'), cs.slab(1.2, 2.8, -3.4, -2, 4.7, 5.6, '#8d9191'),
    ...[pylonN, planWall(at, 's', -19.9, -2.3, 1.4)].map((w) => w.slab(-2.35, 1.45, -0.3, 0.06, 5.15, 5.3, '#7d4d39')), pylonE.slab(-20.5, -19.9, -0.02, 0.06, 3.6, 5.0, BLACK),
  ]),
];

const entries: StreetEntry[] = [
  {
    osm: 'w108249736', archetype: 'shop-row', front: at(C55.bay, 9), note: '55 Charles Street West',
    wall: BRICK, roof: '#7d766f', trim: COPING, glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#a08270', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 4.35, frame: IRON, riser: { height: 0.45 }, mullions: { count: 2 } },
    shops: [
      { from: 0.1, to: 12.7, signHeight: 0.95, sign: { text: 'SUBWHERE', colour: '#1f2122', textColour: '#f2c230', weight: 'bold' }, mullions: { count: 8 }, door: { at: 7.6, width: 1.2, height: 2.5 } },
      { from: 13.0, to: 16.3, height: 4.1, signHeight: 0.7, sign: { text: 'SOLE SURVIVOR', colour: '#1f2122', textColour: '#e6e3dc', font: 'serif' }, mullions: { count: 1 }, door: { at: 2.4, width: 1.0, height: 2.4 } },
      { from: 16.4, to: 19.4, height: 4.1, signHeight: 0.7, sign: { text: 'SHORT BACK & SIDES', colour: '#1f2122', textColour: '#e0503f', font: 'serif' }, mullions: { count: 1 }, door: { at: 0.8, width: 1.0, height: 2.4 } },
    ],
    parts: tower55,
  },
  {
    osm: 'w60782171', archetype: 'shop-row', front: at(4.9, 0), note: '1110 Bay Street, cafe',
    wall: RUST, roof: '#4c4c4b', trim: BLACK, glass: WARM, material: 'brick',
    bands: [{ material: 'brick', mortar: '#b08a74', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 4.6, frame: BLACK, riser: { height: 0.5, material: 'stone', colour: '#98958d' }, mullions: { count: 2 } },
    shops: [
      { from: 0.2, to: 19.7, signHeight: 1.1, sign: { text: 'WONKY CARROT', colour: BLACK, textColour: '#f2f0ea', weight: 'bold' }, mullions: { count: 12 }, door: { at: 15.8, width: 1.2, height: 2.5 } },
      { from: 0.15, to: 3.55, wall: at(-0.5, -20.5), height: 5.0, signHeight: 1.4, sign: { text: '24 HR PARKING', colour: BLACK, textColour: '#f2f0ea', weight: 'bold' }, fill: RUST, frame: RUST, riser: { height: 0.5, colour: RUST }, mullions: { count: 1, colour: RUST } },
    ],
    parts: cafe,
  },
];

export default entries;
