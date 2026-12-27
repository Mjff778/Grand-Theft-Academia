import type { RoofPart } from '../../appearance/profile.ts';
import { ab, ATTIC, BAY, BLANKS, EAVES, FLOORS, GABLES, MIDDLE, NORTH, rect, RIDGE, SLYPE, SOUTH, STAIRS, type Floor } from './sorbara-hall-plan.ts';
import { BRICK, COPING, CREAM, CREAM_DARK, DARK, front, gableBrick, brick, GUTTER, IRON, Joinery, ledge, LEDGE, PIPE, raised, range, SHADE, shape, slab, SLATE, STONE, TAUPE, VERGE, type Front, type Pt } from './sorbara-hall-stone.ts';

export const JOINERY = new Joinery();
const J = JOINERY, parts: RoofPart[] = [], near = (...p: RoofPart[]): void => J.near(...p);

const S = front('s', SOUTH.s, SOUTH.w, SOUTH.e), C = front('n', SOUTH.n, MIDDLE.e, SOUTH.e), CW = front('n', SOUTH.n, SOUTH.w, MIDDLE.w), E = front('e', MIDDLE.e, NORTH.s, SOUTH.n), W = front('w', MIDDLE.w, NORTH.s, SOUTH.n);
const N = front('n', NORTH.n, NORTH.w, NORTH.e), NW = front('s', NORTH.s, NORTH.w, MIDDLE.w), NE = front('s', NORTH.s, MIDDLE.e, NORTH.e);

const eaves = (F: Front, x0: number, x1: number): void => {
  parts.push({ type: 'crystal', colour: SLATE, corners: [F.q(x0), F.q(x1)].flatMap((s) => [F.F.at3(s, -0.02, EAVES + 0.02), F.F.at3(s, 0.32, 11.97), F.F.at3(s, 0.32, 11.88), F.F.at3(s, -0.02, 11.88)]) });
  near(slab(F, x0, x1, 11.86, 12.02, 0.44, GUTTER, 0.3), slab(F, x0, x1, 11.7, 11.9, 0.14, CREAM_DARK));
};
const pipe = (F: Front, x: number): void => near(slab(F, x - 0.05, x + 0.05, 0.15, 11.75, 0.15, PIPE, 0.04), slab(F, x - 0.11, x + 0.11, 11.5, 11.8, 0.24, PIPE), ...[2.6, 5.6, 8.6].map((y) => slab(F, x - 0.08, x + 0.08, y, y + 0.06, 0.16, PIPE)));

const FLUE = 1.034;
function dormer(F: Front, x: number, slope = FLUE): void {
  const t = 0.12, f = raised(F, t), back = (y: number): number => -(y - EAVES) / slope - 0.15 - t;
  J.window(f, x, [12.18, 13.28], { n: 1, w: 0.86, bars: [0.5], bare: true, frame: CREAM, bar: 0.06 });
  const c = f.q(x), at = f.F.at3;
  parts.push(
    { type: 'crystal', colour: CREAM, corners: [-0.72, 0.72].flatMap((d) => [at(c + d, 0, 12.02), at(c + d, 0, 13.5), at(c + d, -0.35, 12.02), at(c + d, back(13.5), 13.5)]) },
    shape(f, x, [[-0.8, 13.44], [0.8, 13.44], [0, 14.86]], -0.1, 0.1, CREAM),
    { type: 'crystal', colour: SLATE, corners: [...[-1, 1].flatMap((k) => [at(c + k * 0.93, 0.08, 13.36), at(c + k * 0.93, back(13.36), 13.36), at(c + k * 0.6, 0.08, 13.98), at(c + k * 0.6, back(13.98), 13.98)]), at(c, 0.08, 14.98), at(c, back(14.98), 14.98)].map((p) => p) },
  );
  const rake = (k: 1 | -1): RoofPart => shape(f, x, ([[0.95, 13.34], [0.62, 13.96], [0, 15.02], [0, 14.8], [0.5, 13.94], [0.76, 13.42]] as Pt[]).map(([s, y]): Pt => [s * k, y]), 0.02, 0.17, CREAM);
  const oct = (r: number): Pt[] => range(8).map((i) => [r * Math.cos((Math.PI * i) / 4), 14.05 + r * Math.sin((Math.PI * i) / 4)]);
  near(shape(f, x, oct(0.22), 0, 0.13, CREAM_DARK), shape(f, x, oct(0.15), 0, 0.15, CREAM), ledge(f, x - 0.8, x + 0.8, 12.02, 12.16, 0.04, 0.12, CREAM), slab(f, x - 0.8, x + 0.8, 13.38, 13.47, 0.1, CREAM), rake(1), rake(-1), ...[-1, 1].map((k) => slab(f, x + k * 0.62 - 0.08, x + k * 0.62 + 0.08, 12.05, 13.4, 0.05, CREAM)));
}
const column = (F: Front, x: number, floors: readonly Floor[] = FLOORS, top = true): void => { for (const f of floors) J.window(F, x, f, { bars: f[1] - f[0] > 1.8 ? [0.36, 0.7] : [0.55] }); if (top) dormer(F, x, F === E || F === W ? 0.96 : FLUE); };

function gable(F: Front, x: number, slope = FLUE): void {
  const c = F.q(x), at = F.F.at3, h = 2.45, kneel = 12.8, apex = 15.76, back = (y: number): number => -(y - EAVES) / slope - 0.1;
  parts.push(
    shape(F, x, [[-h, 12.2], [h, 12.2], [h, kneel], [0, apex], [-h, kneel]], -0.4, 0, BRICK), brick(F, x - h, x + h, 12.2, kneel), ...gableBrick(F, x, h, kneel, apex),
    { type: 'crystal', colour: SLATE, corners: [...[-1, 1].flatMap((k) => [at(c + k * (h - 0.02), -0.35, 12.3), at(c + k * (h - 0.02), -0.35, kneel - 0.05), at(c + k * (h - 0.02), back(kneel) - 0.05, kneel - 0.05)]), at(c, -0.35, apex - 0.08), at(c, back(apex - 0.08), apex - 0.08)] },
    ...([1, -1] as const).map((k) => shape(F, x, ([[h + 0.16, kneel - 0.12], [h + 0.16, kneel + 0.1], [0, apex + 0.26], [0, apex]] as Pt[]).map(([s, y]): Pt => [s * k, y]), -0.48, 0.07, COPING)),
  );
  near(...([1, -1] as const).map((k) => shape(F, x, ([[h - 0.12, kneel - 0.3], [h + 0.16, kneel - 0.12], [h + 0.16, kneel + 0.05], [h - 0.12, kneel + 0.05]] as Pt[]).map(([s, y]): Pt => [s * k, y]), -0.4, 0.09, COPING)));
  for (const d of [-0.68, 0.68]) J.window(F, x + d, ATTIC, { w: 0.98, bars: [0.55] });
}
const weathering = (F: Front, x: number, half: number, out: number, y = BAY.top - 0.05): void => { for (const i of range(3)) parts.push(ledge(F, x - half - 0.05 + i * 0.05, x + half + 0.05 - i * 0.05, y + i * 0.19, y + 0.24 + i * 0.19, 0.08, out + 0.09 - i * 0.14, LEDGE)); };
function pairs(F: Front, x: number, lowest = 0): void {
  for (const [i, f] of FLOORS.entries()) {
    if (i < lowest) continue;
    for (const d of [-0.77, 0.77]) J.window(F, x + d, f, { bars: f[1] - f[0] > 1.8 ? [0.36, 0.7] : [0.55] });
    if (i > lowest) J.plate(F, x - 1.42, x + 1.42, FLOORS[i - 1]![1] + 0.36, f[0] - 0.12, 0.03, i === 3 ? '#a59c88' : '#b3a995');
  }
}
const bayed = (side: 'n' | 's' | 'e', line: number, F: Front, x: number, slope = FLUE): void => { gable(F, x, slope); pairs(front(side, line, x - BAY.half, x + BAY.half), x); weathering(F, x, BAY.half, BAY.out); };

for (const a of [-16.3, -5.4, -1.8, 9.05, 12.6, 23.4]) column(S, a);
for (const a of [GABLES.south[0], GABLES.south[2]]) bayed('s', SOUTH.s + BAY.out, S, a);
{
  const a = GABLES.south[1], half = 1.7, B = raised(S, BAY.out);
  gable(S, a); weathering(S, a, half, BAY.out);
  parts.push(slab(S, a - half, a + half, 0, BAY.top, BAY.out, STONE));
  J.joints(B, a - half, a + half, 0, BAY.top, 0);
  const o = { bare: true, bar: 0.1 };
  J.window(B, a, FLOORS[0]!, { ...o, n: 5, w: 2.6, bars: [0.55] }); J.window(B, a, [3.02, 5], { ...o, n: 3, w: 1.6, bars: [0.4, 0.7] });
  for (const d of [-1.05, 1.05]) J.window(B, a + d, [3.52, 5], { ...o, n: 1, w: 0.56, bars: [0.5] });
  J.window(B, a, [6.25, 7.8], { ...o, n: 5, w: 2.6, bars: [0.55] }); J.window(B, a, [8.98, 10.5], { ...o, n: 5, w: 2.6, bars: [0.55] });
  for (const y of [0.3, 6.13, 8.86]) near(ledge(B, a - half - 0.03, a + half + 0.03, y - 0.14, y + 0.06, 0.08, 0.1, STONE));
  near(ledge(B, a - 0.86, a + 0.86, 2.86, 2.98, 0.05, 0.08, STONE), ...[2.12, 5.2, 7.98].map((y) => slab(B, a - 1.45, a + 1.45, y, y + 0.09, 0.07, STONE)));
}
for (const a of [-14.05, -7.7, 0.3, 7, 14.9, 21.1]) pipe(S, a);
for (const [x0, x1] of [[SOUTH.w - 0.05, -13.4], [-8.3, 1.05], [6.15, 15.5], [20.6, SOUTH.e + 0.05]] as const) eaves(S, x0, x1);

for (const a of [12.5, 23.3]) column(C, a);
for (const a of GABLES.court) bayed('n', SOUTH.n - BAY.out, C, a);
for (const [x0, x1] of [[MIDDLE.e, 4.65], [9.75, 15.45], [20.55, SOUTH.e + 0.05]] as const) eaves(C, x0, x1);
for (const a of [4.35, 10.1, 15.1, 20.9]) pipe(C, a);
column(CW, -16.4); gable(CW, GABLES.west); pairs(CW, GABLES.west); eaves(CW, SOUTH.w - 0.05, -13.4); pipe(CW, -13.95);

for (const b of [9, -1.8, -9, -19.6]) column(E, b);
for (const b of GABLES.east) bayed('e', MIDDLE.e + BAY.out, E, b, 0.96);
for (const [x0, x1] of [[NORTH.s, -16.95], [-11.85, 1.05], [6.15, SOUTH.n]] as const) eaves(E, x0, x1);
for (const b of [0.55, -11.4]) pipe(E, b);
for (const b of [8.7, -1.8, -9, -19.1]) column(W, b);
for (const [x0, x1] of [[NORTH.s, BLANKS[1].n], [BLANKS[1].s, BLANKS[0].n], [BLANKS[0].s, SOUTH.n]] as const) eaves(W, x0, x1);
for (const b of [0.45, -11.7]) pipe(W, b);

for (const k of range(5)) column(N, -2.5 + (k - 2) * 3.6);
eaves(N, NORTH.w - 0.05, NORTH.e + 0.05); for (const a of [-7.9, 2.9]) pipe(N, a);
column(NW, -11); column(NE, 5.45); eaves(NW, NORTH.w - 0.05, MIDDLE.w); eaves(NE, MIDDLE.e, NORTH.e + 0.05);

for (const F of [E, W]) {
  const b = SLYPE.b, h = SLYPE.half, o = 0.42, y = SLYPE.clear;
  parts.push(...[-1, 1].map((k) => slab(F, b + k * h, b + k * (h + o), 0, y, 0.09, STONE)), shape(F, b, [[-h - o, y - 0.02], [h + o, y - 0.02], [h + o, 4.42], [0, 4.56], [-h - o, 4.42]], -0.05, 0.09, STONE));
  near(...[-1, 1].map((k) => slab(F, b + k * h, b + k * (h + 0.12), 0, y, 0.13, STONE)), slab(F, b - h - 0.12, b + h + 0.12, y - 0.02, y + 0.12, 0.13, STONE), ...([1, -1] as const).map((k) => shape(F, b, ([[h + o + 0.08, 4.4], [h + o + 0.08, 4.52], [0, 4.68], [0, 4.55]] as Pt[]).map(([s, v]): Pt => [s * k, v]), 0, 0.2, LEDGE)));
  J.joints(F, b - h - o, b - h, 0, y, 0.095); J.joints(F, b + h, b + h + o, 0, y, 0.095);
  const w = 0.93, G = raised(F, 0.3);
  parts.push(slab(F, b - w, b + w, 5.42, 10.95, 0.3, STONE), { type: 'crystal', colour: LEDGE, corners: ([[4.99, 0.8, 0.1], [5.44, w, 0.3]] as const).flatMap(([v, d, t]) => [-1, 1].flatMap((k) => [F.F.at3(F.q(b) + k * d, -0.05, v), F.F.at3(F.q(b) + k * d, t, v)])) });
  for (const f of [FLOORS[2]!, FLOORS[3]!]) { J.window(G, b, f, { bare: true, bars: [0.55], w: 1.1 }); near(ledge(G, b - w - 0.03, b + w + 0.03, f[0] - 0.24, f[0] - 0.06, 0.08, 0.08, STONE)); }
  near(...[5.25, 5.45].map((v, i) => slab(F, b - w + 0.06 - i * 0.09, b + w - 0.06 + i * 0.09, v, v + 0.07, 0.26 + i * 0.1, STONE)));
  weathering(F, b, w, 0.26, 10.9); dormer(F, b, 0.96);
}

parts.push({ type: 'block', outline: rect(MIDDLE.w + 0.1, SLYPE.b - SLYPE.half - 0.02, MIDDLE.e - 0.1, SLYPE.b + SLYPE.half + 0.02).map(([a, b]) => ab(a, b)), y: SLYPE.clear - 0.05, height: 0.1, colour: '#7a7284' });

function endGable(F: Front, x: number, o: { foot: number; floors: readonly Floor[]; crest: number; lettered: boolean; shield: [string, string] }): void {
  const h = 2.1, top = 13.95, half = 1.35, out = 0.78, G = raised(F, out);
  const arch = (d: number, y0: number, y: number, rise: number): Pt[] => [[-d, y0], [d, y0], [d, y], [d * 0.5, y + rise * 0.75], [0, y + rise], [-d * 0.5, y + rise * 0.75], [-d, y]];
  parts.push(shape(F, x, arch(h, 0, top - 0.25, 0.25), -0.05, 0.05, STONE), shape(F, x, arch(half, o.foot + 0.55, 13.5, 0.2), -0.05, out, STONE));
  J.joints(F, x - h, x - half, 0, top - 0.25, 0.055); J.joints(F, x + half, x + h, 0, top - 0.25, 0.055); J.joints(F, x - half, x + half, 3.3, o.foot, 0.055);
  for (const [i, [y, d, t]] of ([[0, 0.3, 0.42], [0.18, 0.16, 0.6], [0.36, 0.02, 0.8]] as const).entries()) parts.push(slab(F, x - half + d, x + half - d, o.foot + y, o.foot + y + 0.22, t, i === 1 ? STONE : LEDGE));
  near(shape(G, x, [[-half - 0.06, 13.48], [half + 0.06, 13.48], [half * 0.5, 13.72], [-half * 0.5, 13.72]], -0.2, 0.07, LEDGE));
  for (const f of o.floors) {
    J.window(G, x, f, { n: 3, w: 1.87, bars: [0.5], bare: true, bar: 0.11 });
    near(ledge(G, x - half - 0.03, x + half + 0.03, f[0] - 0.26, f[0] - 0.06, 0.08, 0.09, STONE), slab(G, x - 1.05, x + 1.05, f[1] + 0.02, f[1] + 0.1, 0.07, STONE));
  }
  J.joints(F, x - h, x + h, top + 0.02, top + 0.3, 0.02, { colour: SHADE, dir: 'ribs', pitch: 0.085, width: 0.014 });
  const ring = (r: number, n = 12): Pt[] => range(n).map((i) => [r * Math.cos((2 * Math.PI * i) / n), o.crest + r * Math.sin((2 * Math.PI * i) / n)]), [ground, charge] = o.shield;
  J.plate(F, x - 0.72, x + 0.72, o.crest - 0.68, o.crest + 0.68, 0.062, '#9f9786');
  near(shape(F, x, ring(0.52), 0, 0.12, STONE), shape(F, x, ring(0.44), 0, 0.135, '#aea696'), shape(F, x, [[-0.25, o.crest + 0.3], [0.25, o.crest + 0.3], [0.25, o.crest - 0.05], [0, o.crest - 0.36], [-0.25, o.crest - 0.05]], 0, 0.16, ground),
    shape(F, x, [[-0.05, o.crest + 0.28], [0.05, o.crest + 0.28], [0.05, o.crest - 0.3], [-0.05, o.crest - 0.3]], 0, 0.175, charge), shape(F, x, [[-0.23, o.crest + 0.02], [0.23, o.crest + 0.02], [0.23, o.crest + 0.11], [-0.23, o.crest + 0.11]], 0, 0.175, charge));
  const D = 1.0;
  parts.push(slab(F, x - D, x + D, 0, 3.02, 0.075, TAUPE));
  J.window(raised(F, 0.03), x, [0.12, 2.38], { n: 3, w: 1.92, bars: [], bare: true, frame: TAUPE, bar: 0.1, lights: [0.62, 1, 0.62], glass: '#2b3034' });
  near(...([1, -1] as const).flatMap((k) => [shape(F, x, ([[D - 0.02, 0], [D + 0.2, 0], [D + 0.2, 3.02], [D - 0.02, 2.98]] as Pt[]).map(([s, y]): Pt => [s * k, y]), 0, 0.14, STONE), shape(F, x, ([[0, 3.02], [D + 0.2, 2.9], [D + 0.2, 3.1], [0, 3.24]] as Pt[]).map(([s, y]): Pt => [s * k, y]), 0, 0.17, STONE),
      slab(F, x + k * 1.62 - 0.09, x + k * 1.62 + 0.09, 2.15, 2.8, 0.17, '#4d4a44'), slab(F, x + k * 1.62 - 0.065, x + k * 1.62 + 0.065, 2.2, 2.72, 0.2, '#d8d4c4')]),
    slab(F, x - 0.92, x + 0.92, 2.45, 2.79, 0.13, '#5a5c5c'), ...[0.7, 1.25, 1.8].map((y) => slab(F, x - 0.36, x + 0.36, y, y + 0.045, 0.18, TAUPE)), slab(F, x + 0.3, x + 0.34, 0.95, 1.25, 0.24, '#b9b6ad'), slab(F, x - 1, x + 1, 0, 0.1, 0.18, TAUPE));
  if (o.lettered) { J.plate(F, x - 0.62, x + 0.62, 2.645, 2.69, 0.136, '#d9d8d2'); J.plate(F, x - 0.78, x + 0.78, 2.54, 2.575, 0.136, '#c4c3bd'); }
}
const SE = front('e', SOUTH.e, SOUTH.n, SOUTH.s), NEAST = front('e', NORTH.e, NORTH.n, NORTH.s);
endGable(SE, SOUTH.ridge, { foot: 5.57, floors: [[6.38, 7.8], [9.15, 10.57], [11.9, 13.25]], crest: 4.45, lettered: true, shield: ['#39435c', '#96845a'] });
endGable(NEAST, NORTH.ridge, { foot: 8.35, floors: [[9.15, 10.57], [11.9, 13.25]], crest: 7.2, lettered: false, shield: ['#52617c', '#bdb9ad'] });
J.rough(SE, SOUTH.ridge - 1.05, SOUTH.ridge + 1.05, 14.35, 16.5, 0.015);

const SWEST = front('w', SOUTH.w, SOUTH.n, SOUTH.s), NWEST = front('w', NORTH.w, NORTH.n, NORTH.s);
for (const [F, x, half] of [[SE, SOUTH.ridge, 5.85], [SWEST, SOUTH.ridge, 5.85], [NEAST, NORTH.ridge, 5.8], [NWEST, NORTH.ridge, 5.8]] as const) {
  parts.push(...gableBrick(F, x, half, EAVES, RIDGE), ...([1, -1] as const).map((k) => shape(F, x, ([[half + 0.34, 11.9], [half + 0.34, 12.03], [0, RIDGE + 0.1], [0, RIDGE - 0.08]] as Pt[]).map(([s, y]): Pt => [s * k, y]), -0.3, 0.09, VERGE)));
}
{
  const ring = (r: number): Pt[] => range(12).map((i) => [r * Math.cos((Math.PI * i) / 6), 16.7 + r * Math.sin((Math.PI * i) / 6)]);
  parts.push(shape(SWEST, SOUTH.ridge, ring(0.6), -0.05, 0.05, STONE), shape(SWEST, SOUTH.ridge, ring(0.46), -0.05, 0.065, DARK)); near(...range(5).map((i) => slab(SWEST, SOUTH.ridge - 0.38, SOUTH.ridge + 0.38, 16.36 + i * 0.15, 16.42 + i * 0.15, 0.1, TAUPE)));
}

const sunk = (F: Front, x: number, half: number, y0: number, y1: number): void => { for (const k of [-1, 1]) J.plate(F, x + k * half - 0.03, x + k * half + 0.03, y0, y1, 0.024, SHADE); J.plate(F, x - half, x + half, y1 - 0.09, y1, 0.026, SHADE); };
for (const [i, t] of STAIRS.entries()) {
  const mid = (t.n + t.s) / 2, w = 1.8, x = t.e - 0.12 - w / 2, front0 = front('w', t.w, t.n, t.s);
  sunk(front0, mid, 0.95, 0.6, 11.2);
  for (const side of ['n', 's'] as const) {
    const F = front(side, side === 'n' ? t.n : t.s, t.w, t.e);
    J.plate(F, x - w / 2 - 0.12, t.e - 0.02, 1.6, 11.92, 0.055, STONE);
    for (const f of [[1.85, 3.73], [4.6, 6.46], [7.28, 9.17], [10, 11.8]] as const) { J.window(F, x, f, { n: 3, w, bars: [0.25, 0.5, 0.75], bare: true }); near(ledge(F, x - w / 2 - 0.12, t.e - 0.02, f[0] - 0.16, f[0], 0.07, 0.18, STONE)); }
  }
  const D = i === 0 ? SWEST : NWEST, b = i === 0 ? 12.5 : -22.9;
  parts.push(slab(D, b - 0.72, b + 0.72, 0, 2.55, 0.06, STONE), slab(D, b - 0.5, b + 0.5, 0.05, 2.3, 0.09, TAUPE));
  J.window(raised(D, 0.03), b, [1.15, 2.1], { n: 1, w: 0.6, bars: [], bare: true, frame: TAUPE, bar: 0.05, glass: '#2b3034' });
  near(slab(D, b - 0.8, b + 0.8, 2.55, 2.68, 0.2, LEDGE), slab(D, b + 0.36, b + 0.4, 0.95, 1.2, 0.15, '#b9b6ad'), slab(D, b + 0.95, b + 1.1, 2.1, 2.45, 0.2, IRON));
}
for (const t of BLANKS) sunk(front('w', t.w, t.n, t.s), (t.n + t.s) / 2, 1.35, 0.5, 11.6);
near(slab(front('n', BLANKS[0].n, BLANKS[0].w, MIDDLE.w), -10.1, -9.7, 1.1, 1.4, 0.05, '#6b655a'), slab(front('n', BLANKS[1].n, BLANKS[1].w, MIDDLE.w), -10.1, -9.7, 1.1, 1.4, 0.05, '#6b655a'));

export const WALLS: RoofPart[] = parts;
