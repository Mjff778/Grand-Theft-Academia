import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, at3, BLANKS, EAVES, MIDDLE, NORTH, rect, RIDGE, SLYPE, SOUTH, STAIRS, type AB } from './sorbara-hall-plan.ts';
import { BRICK, COPPER, DARK, front, gableBrick, IRON, Joinery, range, shape, SLATE, SLATE_LINE, VERGE, type Pt } from './sorbara-hall-stone.ts';
import { circle, loft } from './stonework.ts';

const L = new Joinery(), RISE = RIDGE - EAVES;
const ring = (a0: number, b0: number, a1: number, b1: number) => rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b));
const roof = (a0: number, b0: number, a1: number, b1: number, ridge: 'long' | 'short'): RoofPart => ({ type: 'gableRoof', outline: ring(a0, b0, a1, b1), y: EAVES, height: RISE, ridge, overhang: 0, colour: SLATE, gable: BRICK });
const slope = (e0: AB, e1: AB, r1: AB, r0: AB): CrystalPoint[] => [at3(...e0, EAVES), at3(...e1, EAVES), at3(...r1, RIDGE), at3(...r0, RIDGE)];
L.line([
  slope([SOUTH.w, SOUTH.s], [SOUTH.e, SOUTH.s], [SOUTH.e, SOUTH.ridge], [SOUTH.w, SOUTH.ridge]), slope([SOUTH.e, SOUTH.n], [SOUTH.w, SOUTH.n], [SOUTH.w, SOUTH.ridge], [SOUTH.e, SOUTH.ridge]),
  slope([NORTH.w, NORTH.s], [NORTH.e, NORTH.s], [NORTH.e, NORTH.ridge], [NORTH.w, NORTH.ridge]), slope([NORTH.e, NORTH.n], [NORTH.w, NORTH.n], [NORTH.w, NORTH.ridge], [NORTH.e, NORTH.ridge]),
  slope([MIDDLE.e, SOUTH.n], [MIDDLE.e, NORTH.s], [MIDDLE.ridge, NORTH.ridge], [MIDDLE.ridge, SOUTH.ridge]), slope([MIDDLE.w, NORTH.s], [MIDDLE.w, SOUTH.n], [MIDDLE.ridge, SOUTH.ridge], [MIDDLE.ridge, NORTH.ridge]),
], SLATE_LINE, 0.22, 0.03);
const cap = (p: AB, q: AB): RoofPart => {
  const [w, h] = p[1] === q[1] ? [0, 0.17] : [0.17, 0];
  return { type: 'crystal', colour: '#8d9990', corners: [p, q].flatMap(([a, b]) => [at3(a - w, b - h, RIDGE - 0.14), at3(a + w, b + h, RIDGE - 0.14), at3(a, b, RIDGE + 0.08)]) };
};

const lean: RoofPart[] = STAIRS.flatMap((t): RoofPart[] => {
  const mid = (t.n + t.s) / 2, h = (t.s - t.n) / 2, top = 14.8, F = front('w', t.w, t.n, t.s), o = 0.16, k = (top - EAVES) / h;
  const side = (d: 1 | -1): CrystalPoint[] => { const p = [at3(t.w, mid + d * h, EAVES), at3(t.e, mid + d * h, EAVES), at3(t.e, mid, top), at3(t.w, mid, top)]; return d > 0 ? p : p.reverse(); };
  return [
    { type: 'crystal', colour: COPPER, corners: [t.w + 0.06, t.e].flatMap((a) => [at3(a, mid - h - o, EAVES - o * k), at3(a, mid + h + o, EAVES - o * k), at3(a, mid - h, EAVES - o * k - 0.08), at3(a, mid + h, EAVES - o * k - 0.08), at3(a, mid, top)]) },
    shape(F, mid, [[-h, EAVES - 0.1], [h, EAVES - 0.1], [0, top - 0.04]], -0.05, 0.005, BRICK), ...gableBrick(F, mid, h, EAVES, top),
    ...([1, -1] as const).map((d) => shape(F, mid, ([[h + 0.18, EAVES - 0.22], [h + 0.18, EAVES - 0.08], [0, top + 0.12], [0, top - 0.08]] as Pt[]).map(([s, y]): Pt => [s * d, y]), -0.1, 0.1, COPPER)),
    { type: 'scoreLines', faces: [side(1), side(-1)], dir: 'ribs', pitch: 0.45, width: 0.03, out: 0.02, colour: '#7d8a81' },
  ];
});
const wings: RoofPart[] = BLANKS.flatMap((t): RoofPart[] => {
  const mid = (t.n + t.s) / 2, h = (t.s - t.n) / 2, top = 15.7, F = front('w', t.w, t.n, t.s), back = MIDDLE.w + (top - EAVES) / 0.96 + 0.1, o = 0.14, low = EAVES - (o * (top - EAVES)) / h;
  return [
    { type: 'crystal', colour: SLATE, corners: [...[-1, 1].flatMap((d) => [at3(t.w + 0.06, mid + d * (h + o), low), at3(MIDDLE.w, mid + d * (h + o), low), at3(t.w + 0.06, mid + d * h, low - 0.08), at3(MIDDLE.w, mid + d * h, low - 0.08)]), at3(t.w + 0.06, mid, top), at3(back, mid, top)] },
    shape(F, mid, [[-h, EAVES - 0.1], [h, EAVES - 0.1], [0, top - 0.04]], -0.05, 0.005, BRICK), ...gableBrick(F, mid, h, EAVES, top),
    ...([1, -1] as const).map((d) => shape(F, mid, ([[h + 0.16, EAVES - 0.28], [h + 0.16, EAVES - 0.12], [0, top + 0.12], [0, top - 0.08]] as Pt[]).map(([s, y]): Pt => [s * d, y]), -0.12, 0.1, VERGE)),
  ];
});

const down = (d: number, up = 0): number => RIDGE - (d * RISE) / (NORTH.ridge - NORTH.n) + up;
const tilted = (a0: number, a1: number, d0: number, d1: number, up: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [a0, a1].flatMap((a) => [d0, d1].flatMap((d) => [at3(a, NORTH.ridge - d, down(d) - 0.1), at3(a, NORTH.ridge - d, down(d, up))])) });
const WELL = { a0: -7.85, a1: 2.65, d0: 0.8, d1: 2.6 } as const;
const well: RoofPart[] = [tilted(WELL.a0, WELL.a1, WELL.d0, WELL.d1, 0.04, DARK), ...nearOnly([
  tilted(WELL.a0 - 0.1, WELL.a1 + 0.1, WELL.d0 - 0.12, WELL.d0, 0.12, '#9aa39c'), tilted(WELL.a0 - 0.1, WELL.a1 + 0.1, WELL.d1, WELL.d1 + 0.12, 0.12, '#9aa39c'),
  tilted(WELL.a0 - 0.12, WELL.a0, WELL.d0, WELL.d1, 0.12, '#9aa39c'), tilted(WELL.a1, WELL.a1 + 0.12, WELL.d0, WELL.d1, 0.12, '#9aa39c'), tilted(-7.3, -3, 1.2, 1.7, 0.09, '#5e6e80'), tilted(-1.6, 2.1, 1.5, 2.1, 0.09, '#6b7b8a'),
])];
const post = (a: number, b: number, y: number, h: number, r: number, colour: string): RoofPart => loft(circle(ab(a, b), r, 6), y, circle(ab(a, b), r, 6), y + h, colour);
const vents = nearOnly([
  ...([[-4.4, 5.3], [-4.4, -16.2]] as const).flatMap(([a, b]) => [post(a, b, 16.7, 0.75, 0.06, '#3c4043'), post(a, b + 0.55, 16.7, 0.75, 0.06, '#3c4043')]),
  ...([[-12, 14.9], [13.5, 15], [22.4, 15]] as const).flatMap(([a, b]) => [post(a, b, 16.4, 0.8, 0.06, '#3c4043'), post(a + 0.55, b, 16.4, 0.8, 0.06, '#3c4043')]),
  ...([[-10.4, -25.6], [4.9, -25.4]] as const).flatMap(([a, b]) => [post(a, b, 16.6, 0.8, 0.06, '#c9ccca'), post(a + 0.5, b, 16.6, 0.8, 0.06, '#c9ccca')]),
  loft(circle(ab(-6, 14.2), 0.34, 8), 16.35, circle(ab(-6, 14.2), 0.22, 8), 16.75, '#dfe1de'), post(-6, 14.2, 15.6, 0.8, 0.05, '#8b8f8e'),
]);

const O = ab(MIDDLE.ridge, SLYPE.b), TURN = (22.5 - 16.37) * (Math.PI / 180), BRONZE = '#5a5049', METAL = '#8b9a95', RIB = '#73827d', PALE = '#b3aea2';
const oct = (across: number) => circle(O, across / 2 / Math.cos(Math.PI / 8), 8, TURN);
const drum = (w0: number, y0: number, w1: number, y1: number, colour: string): RoofPart => loft(oct(w0), y0, oct(w1), y1, colour);
const panel = (i: number, half: number, y0: number, y1: number, r: number, colour: string, peak = 0): RoofPart => {
  const g = TURN + Math.PI / 8 + (i * Math.PI) / 4, [n, m] = [[Math.cos(g), Math.sin(g)], [-Math.sin(g), Math.cos(g)]] as const;
  const p = (s: number, y: number, t: number): CrystalPoint => [O[0] + n[0]! * t + m[0]! * s, y, O[1] + n[1]! * t + m[1]! * s];
  return { type: 'crystal', colour, corners: [r - 0.05, r + 0.02].flatMap((t) => [p(-half, y0, t), p(half, y0, t), p(half, y1, t), p(-half, y1, t), ...(peak ? [p(0, y1 + peak, t), p(half * 0.7, y1 + peak * 0.7, t), p(-half * 0.7, y1 + peak * 0.7, t)] : [])]) };
};
const rib = (i: number, w0: number, y0: number, w1: number, y1: number): RoofPart => { const p = oct(w0)[i]!, q = oct(w1)[i]!, d = 0.03; return { type: 'crystal', colour: RIB, corners: ([[p, y0], [q, y1]] as const).flatMap(([[x, z], y]) => [[x - d, y, z - d], [x + d, y, z - d], [x + d, y, z + d], [x - d, y, z + d]] as CrystalPoint[]) }; };
const X = freeCross();
function freeCross(): RoofPart[] {
  const bar = (b0: number, b1: number, y0: number, y1: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [-0.04, 0.04].flatMap((a) => [b0, b1].flatMap((b) => [y0, y1].map((y) => at3(MIDDLE.ridge + a, SLYPE.b + b, y)))) });
  const loop = nearOnly(range(10).map((i): RoofPart => { const p = (g: number, r: number): [number, number] => [r * Math.cos(g), 25.3 + r * Math.sin(g)], g0 = (i * Math.PI) / 5, g1 = ((i + 1) * Math.PI) / 5; return { type: 'crystal', colour: IRON, corners: [-0.025, 0.025].flatMap((a) => [p(g0, 0.2), p(g1, 0.2), p(g1, 0.26), p(g0, 0.26)].map(([b, y]) => at3(MIDDLE.ridge + a, SLYPE.b + b, y))) }; }));
  return [bar(-0.045, 0.045, 24.1, 26), bar(-0.48, 0.48, 25.255, 25.345), ...loop];
}
const FLECHE: RoofPart[] = [
  drum(1.9, 17.2, 1.8, 18.1, BRONZE), drum(1.8, 18.1, 1.74, 21.05, BRONZE), drum(2.27, 20.98, 1.62, 21.5, METAL), drum(1.62, 21.5, 0.2, 24.0, METAL), ...X,
  ...nearOnly([drum(1.9, 18.98, 1.88, 19.06, PALE), drum(1.88, 19.86, 1.86, 19.94, PALE), drum(2.1, 20.88, 2.32, 21.0, '#4a4440'), drum(0.3, 24.0, 0.3, 24.18, RIB), drum(0.14, 24.18, 0.14, 24.3, RIB),
    ...range(8).flatMap((i) => [panel(i, 0.24, 19.15, 19.55, 0.875, '#453d38', 0.17), panel(i, 0.26, 20.05, 20.82, 0.87, '#2a2725'), ...range(5).map((k) => panel(i, 0.25, 20.09 + k * 0.15, 20.15 + k * 0.15, 0.9, '#7b6e63')), rib(i, 2.27, 20.99, 1.62, 21.51), rib(i, 1.62, 21.51, 0.2, 24.0)])]),
];

export const ROOFS: RoofPart[] = [
  roof(SOUTH.w, SOUTH.n, SOUTH.e, SOUTH.s, 'long'), roof(NORTH.w, NORTH.n, NORTH.e, NORTH.s, 'long'),
  roof(MIDDLE.w, NORTH.ridge, MIDDLE.e, SOUTH.ridge, 'long'),
  ...nearOnly([cap([SOUTH.w, SOUTH.ridge], [SOUTH.e, SOUTH.ridge]), cap([NORTH.w, NORTH.ridge], [NORTH.e, NORTH.ridge]), cap([MIDDLE.ridge, NORTH.ridge], [MIDDLE.ridge, SOUTH.ridge])]),
  ...lean, ...wings, ...well, ...vents, ...FLECHE, ...L.parts(),
];
