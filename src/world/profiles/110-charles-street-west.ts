import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { at110 as at, CHARLES_110 as P, faces, side } from './kit/bloor-block-plan.ts';
import { fineNear, gridWindow, railing, shade } from './kit/facade-pieces.ts';
import { box, type Point, ring } from './kit/sultan-block-plan.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const ASHLAR = '#cfcabd', JOINT = '#b0aa9d';
const SPLIT = '#b5ae9f', SPLIT_DARK = '#aba495';
const TEAK = '#7e4a2c', BRONZE = '#4a4139', DARK = '#33302d', METAL = '#85898a';
const GLASS = '#50616a', SKY = '#9fb4ba';
const HEDGE = '#48603a', LEAF = '#5f7444', PAVE = '#b2ada1', GRAVEL = '#8f8b83';

const BASE = 4.55, SILL = [5.35, 9.05] as const, LIGHT = 2.45, TOP = P.west.top, HIGH = P.bar.top;
const WEST = faces(at, -19.6, -5.4, -40.4, 5.3), COURT = side(at, -19.6, 5.3, 3.2, 5.3, [-10, 0]), INNER = side(at, 3.2, 5.3, 3.2, 31.4, [8, 15]);
const FRONT = faces(at, 3.2, 18.4, 31.4, 40.2), LANE = side(at, 18.4, 40.2, 18.4, -27.2), SULTAN = side(at, 18.4, -27.2, 4, -27.2), YARD = side(at, 4, -27.2, 4, -12.6, [10, -20]);
const LINK = side(at, 4, -12.6, -5.4, -12.6), YARD_W = side(at, -5.4, -12.6, -5.4, -40.4, [-12, -20]), HALL = faces(at, -13.5, 3.2, 31.6, 41), STAIR = faces(at, -10.6, -5.4, -32, -25.6);
const block = (points: Point[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: ring(at, points), y, height, colour });

const strip = (F: WallFrame, s0: number, s1: number, y: number, h: number, n: number): RoofPart[] => {
  const w = (s1 - s0) / n;
  return [
    ...Array.from({ length: n }, (_, i) => s0 + i * w).flatMap((s) => {
      const c = s + w * 0.58;
      return [F.window(s + w / 2, y, w - 0.3, h, TEAK, GLASS, { depth: 0.09, bar: 0.06 }), F.slab(c - 0.22, c - 0.12, 0, 0.17, y, h, TEAK), F.slab(c + 0.12, c + 0.22, 0, 0.17, y, h, TEAK), F.slab(c - 0.12, c + 0.12, 0, 0.14, y + h * 0.6, 0.07, TEAK)];
    }),
    F.slab(s0, s1, -0.04, 0.16, y - 0.12, 0.12, BRONZE), F.slab(s0, s1, -0.04, 0.12, y + h, 0.08, BRONZE),
  ];
};
const floors = (F: WallFrame, s0: number, s1: number, n: number): RoofPart[] => SILL.flatMap((y) => strip(F, s0, s1, y, LIGHT, n));
const rough = (F: WallFrame, s0: number, s1: number, top = BASE): RoofPart[] => [
  F.slab(s0, s1, -0.04, 0.05, 0, top, SPLIT), ...Array.from({ length: Math.floor((top - 0.2) / 0.62) }, (_, i) => F.slab(s0, s1, -0.04, 0.075, 0.2 + i * 0.62 + (i % 2) * 0.08, 0.24, SPLIT_DARK)), F.slab(s0, s1, -0.04, 0.14, top, 0.14, BRONZE),
];
const low = (F: WallFrame, s0: number, s1: number, y: number, h: number, n: number): RoofPart[] => [...gridWindow(F, (s0 + s1) / 2, y, s1 - s0, h, n, 1, TEAK, GLASS, { depth: 0.16 }), F.slab(s0 - 0.1, s1 + 0.1, -0.04, 0.26, y - 0.14, 0.14, PAVE)];
const coping = (F: WallFrame, y: number, s0 = -0.1, s1 = F.length + 0.1): RoofPart => F.slab(s0, s1, -0.4, 0.12, y - 0.08, 0.2, BRONZE);

const F = FRONT.S, R = FRONT.E, FL = F.length;
const charles: RoofPart[] = [
  ...floors(F, 4.6, FL - 0.1, 4), ...floors(R, 0.1, 7.9, 3), ...SILL.map((y) => F.slab(FL - 0.2, FL + 0.14, -0.2, 0.14, y, LIGHT, TEAK)),
  ...rough(F, 0, FL), ...rough(LANE, 0, 52.8), ...low(F, 0.5, 5.4, 0.5, 2.75, 4), ...low(F, FL - 2.2, FL - 0.1, 0.5, 3.1, 2), ...low(R, 0.1, 2.3, 0.5, 3.1, 2), F.slab(FL - 0.2, FL + 0.2, -0.2, 0.2, 0.5, 3.1, TEAK),
  ...[4.2, 5.6].flatMap((s) => [R.slab(s - 0.16, s + 0.16, 0.02, 0.1, 1.6, 1.3, DARK)]), R.slab(5, 8.6, 0.02, 0.1, 0.3, 0.5, DARK),
  block(box(-7.5, 9.4, 41.02, 42.9), 3.4, 0.38, BRONZE), block(box(3.25, 9.4, 40.22, 41.02), 3.4, 0.38, BRONZE), block(box(-7.5, 9.4, 42.82, 42.95), 3.34, 0.5, DARK), block(box(3.3, 3.75, 41.1, 42.6), 0, 3.4, ASHLAR),
  block(box(4.4, 17.6, 40.6, 42.6), 0, 0.5, LEAF), block(box(12.2, 16.8, 41, 42.4), 0.5, 0.75, HEDGE), ...[5, 6.8, 8.6, 10.4].map((a) => block(box(a, a + 1.1, 41.2, 42.2), 0.5, 0.4, HEDGE)),
];

const H = HALL.S, HL = H.length;
const pavilion: RoofPart[] = [
  ...[HALL.S, HALL.W, HALL.N].flatMap((G) => [...rough(G, 0, G.length, 4.15), G.slab(0, G.length, -0.3, 0.5, 5.62, 0.72, BRONZE), G.slab(0, G.length, -0.04, 0.06, 4.29, 1.33, DARK)]),
  ...([[0.4, 4], [6.6, 4], [12.9, 3.5]] as const).flatMap(([s, w]) => gridWindow(H, s + w / 2, 4.4, w, 1.1, 2, 1, TEAK, GLASS)), ...[4.95, 11.25].flatMap((s) => Array.from({ length: 6 }, (_, i) => H.slab(s - 0.4, s + 1.4, 0.02, 0.16, 4.4 + i * 0.19, 0.1, TEAK))),
  ...[HALL.W, HALL.N].flatMap((G) => gridWindow(G, G.length / 2, 4.4, G.length - 1.2, 1.1, Math.round(G.length / 2.2), 1, TEAK, GLASS)),
  H.slab(HL - 5.4, HL - 0.1, -0.04, 0.1, 0, 3.4, ASHLAR), ...gridWindow(H, HL - 1.9, 0.12, 2.6, 2.9, 3, 1, TEAK, GLASS, { depth: 0.18 }), ...low(H, 2, 6.4, 1, 2, 3),
  block(box(-13.4, -4.5, 42.8, 43.2), 0, 1.15, SPLIT), block(box(-13.3, -4.6, 41.2, 42.8), 0, 0.9, HEDGE), ...railing(H, 9.2, 11.1, 2.1, 0, 1, DARK, 0.9),
];

const C = COURT;
const court: RoofPart[] = [
  ...gridWindow(C, 1.7, 5.0, 3.1, 7.5, 2, 1, TEAK, GLASS), C.slab(0.15, 3.25, 0, 0.17, 8.0, 1.25, BRONZE), ...gridWindow(C, 7.2, 5.0, 0.9, 7.5, 1, 1, TEAK, GLASS), C.slab(6.75, 7.65, 0, 0.17, 8.0, 1.25, BRONZE),
  ...gridWindow(C, 17, 5.0, 10.8, 7.5, 7, 1, TEAK, GLASS), C.slab(11.6, 22.4, 0, 0.2, 8.5, 0.3, TEAK), C.slab(11.6, 22.4, -0.04, 0.22, 4.85, 0.15, BRONZE),
  ...rough(C, 0, 22.8), ...low(C, 0.6, 5.6, 0.6, 2.5, 3), ...low(C, 12.6, 22, 0.3, 3.2, 6),
  C.slab(6.6, 11.8, 0, 1.5, 3.1, 1.75, SPLIT), C.slab(6.55, 11.85, 0, 1.56, 4.85, 0.14, BRONZE), C.slab(6.6, 7.1, 0, 1.5, 0, 3.1, SPLIT), ...low(C, 7.6, 11.5, 0.25, 2.8, 3),
  ...floors(INNER, 0.5, 19.2, 6), ...floors(INNER, 21.4, 25.9, 2), ...rough(INNER, 0, INNER.length), ...low(INNER, 1, 18.6, 0.5, 3, 10),
  INNER.slab(19.5, 21.1, -0.3, 1.2, 0, 15.5, SPLIT), INNER.slab(19.4, 21.2, -0.4, 1.3, 15.5, 0.15, BRONZE),
  C.slab(2, 5.4, 1.6, 2.1, 0, 0.45, PAVE), C.slab(0.4, 6.2, 0.3, 1.5, 0, 0.5, HEDGE), C.slab(12.4, 22, 2, 2.9, 0, 0.06, GRAVEL), INNER.slab(1, 18, 0.4, 1.3, 0, 0.5, LEAF),
];

const garden = WEST.W, GL = garden.length;
const west: RoofPart[] = [
  ...floors(garden, 1.4, GL - 4.2, 11), ...gridWindow(garden, GL - 1.8, 5.0, 3.3, 7.5, 2, 1, TEAK, GLASS), garden.slab(GL - 3.45, GL - 0.15, 0, 0.17, 8.0, 1.25, BRONZE), garden.slab(GL - 0.12, GL + 0.16, -0.12, 0.16, 5.0, 7.5, TEAK),
  ...rough(garden, 0, GL), ...[3, 10, 17, 24, 31].flatMap((s) => low(garden, s, s + 5, 1.3, 1.9, 3)), ...low(garden, GL - 5.4, GL - 0.5, 0.6, 2.5, 3),
  garden.slab(0.5, GL - 7, 0.5, 1.9, 0, 1.0, HEDGE),
];

const north: RoofPart[] = [
  ...rough(SULTAN, 0, SULTAN.length), shade(SULTAN, 0.4, 6.6, 0, 3.5, '#8b8279', 0.1), shade(SULTAN, 7.3, 13.5, 0, 3.5, '#8b8279', 0.1), ...[0.4, 7.3].flatMap((s) => Array.from({ length: 11 }, (_, i) => SULTAN.slab(s, s + 6.2, 0, 0.13, 0.2 + i * 0.3, 0.06, '#7a7169'))), SULTAN.slab(6.6, 7.3, -0.04, 0.2, 0, 3.6, SPLIT),
  ...SILL.flatMap((y) => strip(SULTAN, 1, 6.4, y, 2.2, 2)),
  ...[SULTAN, YARD].flatMap((G) => [G.slab(0, G.length, -0.04, 0.08, TOP, HIGH - TOP - 0.1, DARK), ...Array.from({ length: 15 }, (_, i) => G.slab(0, G.length, 0, 0.17, TOP + 0.15 + i * 0.34, 0.14, BRONZE))]),
  ...floors(YARD_W, 0.6, 12, 4), ...rough(YARD_W, 0, 12.8), ...low(YARD_W, 1, 11.8, 0.7, 2.4, 6), ...floors(YARD_W, 20, 27, 2), ...rough(YARD_W, 19.6, YARD_W.length), ...rough(YARD, 0, YARD.length),
  ...floors(LINK, 0.5, LINK.length - 0.5, 3), ...rough(LINK, 0, LINK.length), ...gridWindow(LINK, 2.4, 0.1, 3.4, 3, 3, 1, DARK, GLASS, { depth: 0.16 }), LINK.slab(0.1, 5, 0, 2.6, 3.2, 0.25, BRONZE), LINK.slab(4.6, 4.75, 2.3, 2.5, 0, 3.2, DARK),
  ...floors(WEST.N, 1.2, 8.2, 2), ...rough(WEST.N, 0, WEST.N.length), ...low(WEST.N, 1.4, 12.6, 0.7, 2.4, 5),
  block(box(-5, -4.6, -39, -14.5), 0, 0.5, PAVE), block(box(-5.35, -5, -39, -32.5), 0, 0.45, HEDGE),
];

const lane: RoofPart[] = [
  ...rough(LANE, 52.8, LANE.length), ...[12, 20, 28, 36, 44].flatMap((s) => SILL.map((y) => LANE.window(s, y + 0.2, 0.35, 1.5, DARK, GLASS))), ...[26, 42].map((s) => LANE.slab(s, s + 3, 0.02, 0.1, 0.4, 2, DARK)), LANE.slab(54, 57.4, 0.02, 0.12, 0, 3.4, '#8b8279'),
  side(at, 11.4, -12.6, 11.4, 29.2, [15, 5]).slab(0.2, 41.8, -0.04, 0.07, TOP + 0.02, HIGH - TOP - 0.1, METAL), ...[6, 34].map((s) => side(at, 11.4, -12.6, 11.4, 29.2, [15, 5]).slab(s, s + 1, 0.03, 0.12, TOP, 2.2, '#6d7172')),
  side(at, 4, -12.6, 11.4, -12.6, [8, -20]).slab(0, 7.4, -0.04, 0.07, TOP + 0.02, HIGH - TOP - 0.1, METAL),
];

const curve = Array.from({ length: 8 }, (_, i): Point => { const q = Math.PI * (1.02 - i * 0.15); return [-0.4 + 5 * Math.cos(q), -3.6 - 5.2 * Math.sin(Math.max(0, q))]; });
const crescent = curve.slice(1).map((p, i): RoofPart => {
  const o = curve[i]!, inner = ([a, b]: Point): Point => [-0.4 + (a + 0.4) * 0.5, -3.6 + (b + 3.6) * 0.45], on = ([a, b]: Point, y: number): CrystalPoint => { const [x, z] = at(a, b); return [x, y, z]; };
  return { type: 'crystal', colour: i % 2 ? SKY : '#93a9b0', corners: [on(o, TOP), on(p, TOP), on(o, TOP + 1.5), on(p, TOP + 1.5), on(inner(o), TOP), on(inner(p), TOP), on(inner(o), TOP + 0.35), on(inner(p), TOP + 0.35)] };
});
const roofs: RoofPart[] = [
  ...crescent, ...curve.slice(1).map((p, i): RoofPart => { const o = curve[i]!, l = Math.hypot(p[0] - o[0], p[1] - o[1]), n: Point = [(-(p[1] - o[1]) / l) * 0.14, ((p[0] - o[0]) / l) * 0.14]; return block([o, p, [p[0] - n[0], p[1] - n[1]], [o[0] - n[0], o[1] - n[1]]], TOP, 1.62, PAVE); }),
  block(box(5.6, 8.4, -5, -2.6), TOP, 0.6, SKY), block(box(-12.5, -10.6, 0.8, 3.8), TOP, 3.5, SPLIT), block(box(-12.6, -10.5, 0.7, 3.9), TOP + 3.5, 0.14, BRONZE),
  block(box(4.8, 9.2, -24.4, -15.4), HIGH, 0.1, DARK), ...[0, 1, 2, 3, 4].flatMap((i) => [5.4, 7.2].map((a) => block(box(a, a + 1.3, -23.6 + i * 1.6, -22.3 + i * 1.6), HIGH + 0.1, 0.35, METAL))),
  ...[[14, -6], [15.4, 10], [13.6, 24]].map(([a, b]) => block(box(a!, a! + 1, b!, b! + 1), HIGH, 0.7, METAL)), ...[[-16, -34], [-15, -18], [8, 14], [7, 36]].map(([a, b]) => block(box(a!, a! + 0.7, b!, b! + 0.7), TOP, 0.5, METAL)),
];

const copings: RoofPart[] = [
  ...[FRONT.S, FRONT.W, WEST.W, WEST.N, COURT, INNER, LINK, YARD_W].map((G) => coping(G, TOP)), coping(R, TOP, -0.1, 8.8), ...[SULTAN, YARD].map((G) => coping(G, HIGH)), coping(LANE, HIGH, 8.8), ...(['N', 'E', 'S', 'W'] as const).map((k) => coping(STAIR[k], P.stair.top)),
  coping(side(at, 11.4, 31.4, 18.4, 31.4, [15, 20]), HIGH), coping(side(at, 11.4, -12.6, 11.4, 31.4, [15, 5]), HIGH),
];

const inside: LocalXZ[] = [at(-15, -10), at(0, 0), at(7, 15), at(10, 36)];
export default {
  osm: 'w30265255',
  name: '110 Charles Street West',
  style: 'blank', wall: ASHLAR, roof: '#6f6c67', trim: BRONZE, glass: GLASS,
  surface: 'stone', mortar: JOINT,
  roofParts: [
    ...fineNear([...charles, ...pavilion, ...court, ...west, ...north, ...lane]), ...roofs, ...copings,
    { type: 'parapet', parts: inside, height: 0.1, colour: BRONZE },
  ],
} satisfies BuildingProfile;
