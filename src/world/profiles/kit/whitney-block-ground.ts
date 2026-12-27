import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { loft, type Face } from './stonework.ts';
import { ab, CENTRE, HALF, NORTH, RANGE, rect, SILL, SOUTH, TREAD, treads, WEST, type AB } from './whitney-block-plan.ts';
import { arcLine, bar, CARVED, DARK, DRESS, frieze, GLASS, hood, PANEL, quatrefoil, range, STONE, wall } from './whitney-block-stone.ts';

const STEP = '#a9a294', GRANITE = '#cfcdc8', IRON = '#2b2e30';
const plan = (pts: readonly AB[]): LocalXZ[] => pts.map(([a, b]) => ab(a, b));
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(rect(a0, b0, a1, b1)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
type ABY = readonly [a: number, b: number, y: number];
const hull = (colour: string, ...pts: ABY[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; }) });
const rail = (F: Face, s0: number, s1: number, y0: number, y1: number, r = 0.03, t = 0.1): RoofPart => F.solid([[s0, y0 - r], [s1, y1 - r], [s1, y1 + r], [s0, y0 + r]], t - r, t + r, IRON);

const portal = (F: Face, gabled: boolean, leaf = DARK): RoofPart[] => {
  const out = 0.95, half = 1.6, w = 2.95, spring = 4.45, rise = 2.1, top = 7.35;
  const line = arcLine(0, half, spring, rise);
  return [
    ...[-1, 1].map((d) => bar(F, d < 0 ? -w : half, d < 0 ? -half : w, 0, spring, out, STONE)),
    ...[-1, 1].map((d) => bar(F, d < 0 ? -w : half, d < 0 ? -half : w, spring, top, out, STONE)),
    ...range(line.length - 1).map((i) => { const a = line[i]!, b = line[i + 1]!; return F.solid([a, b, [b[0], top], [a[0], top]], -0.1, out, STONE); }),
    ...(gabled ? [F.solid([[-w, top], [w, top], [w, 7.9], [1.6, 7.9], [0, 9], [-1.6, 7.9], [-w, 7.9]], -0.1, out, STONE), ...[-1, 1].flatMap((d) => [F.solid([[d * 1.7, 7.85], [d * 1.7, 8.1], [0, 9.25], [0, 9]], -0.1, out + 0.14, DRESS), bar(F, d < 0 ? -w - 0.1 : 1.65, d < 0 ? -1.65 : w + 0.1, 7.85, 8.05, out + 0.14)])]
      : [bar(F, -w - 0.1, w + 0.1, top, top + 0.22, out + 0.16), bar(F, -2, 2, top + 0.2, 8.05, out - 0.05, STONE), bar(F, -2.12, 2.12, 8.05, 8.25, out + 0.1)]),
    { ...bar(F, -1.18, 1.18, SILL, 4.35, 0.14, leaf), glass: GLASS, bands: [-0.55, 0.55].map((s) => ({ from: F.at3(s, 0.14, SILL + 0.32), to: F.at3(s, 0.14, 4.12), width: 0.72 })) },
    { ...F.solid(arcLine(0, 1.18, 4.4, 1.8), -0.1, 0.12, DARK), glass: GLASS, bands: [{ from: F.at3(0, 0.12, 4.52), to: F.at3(0, 0.12, 5.7), width: 1.9 }] },
    ...nearOnly([
      ...[[1.18, 0.35, 1.82], [1.32, 0.55, 1.93], [1.46, 0.76, 2.04]].flatMap(([h, t, r]) => [...hood(F, 0, h!, 4.45, r!, 0.14, t!, { arc: true }), ...[-1, 1].flatMap((d) => [
        bar(F, d * (h! + 0.07) - 0.06, d * (h! + 0.07) + 0.06, SILL + 0.3, 4.3, t!), bar(F, d * (h! + 0.07) - 0.1, d * (h! + 0.07) + 0.1, 4.24, 4.46, t! + 0.05), bar(F, d * (h! + 0.07) - 0.1, d * (h! + 0.07) + 0.1, SILL, SILL + 0.32, t! + 0.05)])]),
      ...hood(F, 0, 1.62, 4.45, 2.12, 0.2, out + 0.14, { arc: true }), ...[-1, 1].map((d) => F.solid([[d * 1.6, 4.1], [d * 2, 4.1], [d * 2, 4.5], [d * 1.6, 4.5]], out - 0.05, out + 0.24, CARVED)),
      ...[-0.38, 0.38].map((s) => bar(F, s - 0.04, s + 0.04, 4.45, 5.55, 0.24)), ...[-0.74, 0, 0.74].flatMap((s) => hood(F, s, 0.3, 5.0 + (s ? -0.1 : 0.2), 0.32, 0.07, 0.24)), bar(F, -1.2, 1.2, 4.33, 4.47, 0.24, DARK),
      ...[-0.55, 0.55].map((s) => bar(F, s - 0.34, s + 0.34, SILL + 1.02, SILL + 1.07, 0.24, '#c9ccca')), bar(F, -0.03, 0.03, SILL, 4.35, 0.19, '#0f1112'),
      ...[-1, 1].flatMap((d) => [bar(F, d * 2.28 - 0.5, d * 2.28 + 0.5, 5.7, 7.05, out + 0.03, PANEL), ...hood(F, d * 2.28, 0.42, 6.35, 0.5, 0.12, out + 0.1), ...quatrefoil(F, d * 2.28, 6.42, 0.3, out + 0.1),
        ...range(7).map((i) => F.solid([[d * 2.86 - 0.06, SILL + 1 + i * 0.62], [d * 2.86, SILL + 0.92 + i * 0.62], [d * 2.86 + 0.06, SILL + 1 + i * 0.62], [d * 2.86, SILL + 1.08 + i * 0.62]], out - 0.02, out + 0.08, CARVED)),
        bar(F, d < 0 ? -w - 0.12 : 1.62, d < 0 ? -1.62 : w + 0.12, 0, 0.5, out + 0.14), bar(F, d < 0 ? -w - 0.08 : 1.62, d < 0 ? -1.62 : w + 0.08, 2.35, 2.6, out + 0.1)]),
      ...(gabled ? quatrefoil(F, 0, 8.25, 0.4, out + 0.1) : []),
    ]),
    ...frieze(F, -1.1, 1.1, top - 0.62 + (gabled ? 0.75 : 0.68), 0.5, 'foil'),
  ];
};

const S = CENTRE.south, N = CENTRE.north, F0 = RANGE.first, LAST = treads.at(-1)!.reach;
const southSteps = (): RoofPart[] => {
  const e = SOUTH.landing, W = wall('e', 0, 0, 1).F;
  return [
    box(-SOUTH.half, S, SOUTH.half, e, 0, SILL, STEP), ...treads.map(({ reach, y }) => box(-SOUTH.half, e + reach - TREAD, SOUTH.half, e + reach, 0, y, STEP)),
    ...[-1, 1].flatMap((d) => {
      const i = d * SOUTH.half, o = d * (SOUTH.half + 0.62), foot = e + LAST;
      return [
        hull(STONE, ...[i, o].flatMap((a): ABY[] => [[a, S + 0.9, 0], [a, S + 0.9, 2.95], [a, e - 0.2, 2.95], [a, foot - 0.1, 0.85], [a, foot - 0.1, 0]])),
        ...nearOnly([hull(DRESS, ...[i - d * 0.07, o + d * 0.07].flatMap((a): ABY[] => [[a, e - 0.2, 2.95], [a, e - 0.2, 3.12], [a, foot - 0.1, 0.85], [a, foot - 0.1, 1.02]])), box(Math.min(i, o) - 0.07, S + 0.9, Math.max(i, o) + 0.07, e - 0.2, 2.95, 3.12, DRESS)]),
        box(Math.min(i, o) - 0.12, foot - 0.12, Math.max(i, o) + 0.12, foot + 0.75, 0, 1.05, STONE), ...lamp(d * (SOUTH.half + 0.31), foot + 0.32, 1.05),
      ];
    }),
    ...nearOnly([rail(W, -(e + 0.1), -(e + LAST), SILL + 0.95, 1.02), ...[0.15, LAST / 2, LAST - 0.1].map((r) => box(-0.03, e + r - 0.03, 0.03, e + r + 0.03, 0.1, SILL + 0.95 - ((SILL - 0.1) * r) / LAST, IRON))]),
  ];
};
function lamp(a: number, b: number, y: number): RoofPart[] {
  const ring = (da: number, db: number, r: number) => range(8).map((i) => ab(a + da + r * Math.cos((i * Math.PI) / 4), b + db + r * Math.sin((i * Math.PI) / 4)));
  const globe = (da: number, db: number, h: number): RoofPart[] => [...[[0.09, 0, 0.19, 0.09], [0.19, 0.09, 0.22, 0.21], [0.22, 0.21, 0.19, 0.33], [0.19, 0.33, 0.09, 0.42]].map(([r0, y0, r1, y1]) => loft(ring(da, db, r0!), h + y0!, ring(da, db, r1!), h + y1!, '#dcdcd4')), loft(ring(da, db, 0.05), h - 0.32, ring(da, db, 0.1), h, IRON)];
  return [
    loft(ring(0, 0, 0.2), y, ring(0, 0, 0.12), y + 0.5, IRON), loft(ring(0, 0, 0.08), y + 0.5, ring(0, 0, 0.07), y + 2.75, IRON),
    ...nearOnly([box(a - 0.6, b - 0.05, a + 0.6, b + 0.05, y + 2.4, y + 2.5, IRON), box(a - 0.05, b - 0.6, a + 0.05, b + 0.6, y + 2.4, y + 2.5, IRON), ...[[0.56, 0], [-0.56, 0], [0, 0.56], [0, -0.56]].flatMap(([p, q]) => globe(p!, q!, y + 2.8)), ...globe(0, 0, y + 3.1)]),
  ];
}
const northSteps = (): RoofPart[] => {
  const { half: h, inner, outer, wall: w } = NORTH, end = h + LAST;
  return [
    box(-h, outer, h, N, 0, SILL, STEP), ...[-1, 1].flatMap((d) => treads.map(({ reach, y }) => box(d < 0 ? -h - reach : h + reach - TREAD, outer, d < 0 ? -h - reach + TREAD : h + reach, inner, 0, y, STEP))),
    hull(STONE, ...[w, outer].flatMap((b): ABY[] => [[-end - 0.3, b, 0], [-end - 0.3, b, 0.95], [-h - 0.2, b, 3], [h + 0.2, b, 3], [end + 0.3, b, 0.95], [end + 0.3, b, 0]])),
    ...[-1, 1].map((d) => hull(STONE, ...[inner, N - 0.02].flatMap((b): ABY[] => [[d * h, b, 0], [d * h, b, SILL + 0.12], [d * end, b, 0.2], [d * end, b, 0]]))),
    ...nearOnly([
      box(-h - 0.2, w - 0.08, h + 0.2, outer + 0.06, 3, 3.16, DRESS), ...[-1, 1].map((d) => hull(DRESS, ...[w - 0.08, outer + 0.06].flatMap((b): ABY[] => [[d * (h + 0.2), b, 3], [d * (h + 0.2), b, 3.16], [d * (end + 0.35), b, 0.95], [d * (end + 0.35), b, 1.11]]))),
      ...[1.0, 2.0].map((y) => { const s = Math.min(end, h + ((3 - y) / 2.05) * LAST); return box(-s, w - 0.015, s, w, y, y + 0.03, CARVED); }),
    ]),
  ];
};
const westSteps = (): RoofPart[] => {
  const { half: h, landing: e, ramp: r } = WEST, foot = e - LAST, n = F0 - h, s = F0 + h, lowEnd = n - 1.4;
  return [
    box(e, n, -HALF, s, 0, SILL, STEP), ...treads.map(({ reach, y }) => box(e - reach, n, e - reach + TREAD, s, 0, y, STEP)),
    ...[-1, 1].map((d) => { const b = F0 + d * h, o = b + d * 0.55, from = d < 0 ? e - 0.05 : -HALF - 0.95; return hull(STONE, ...[b, o].flatMap((q): ABY[] => [[from, q, 0], [from, q, 2.95], [e - 0.1, q, 2.95], [foot + 0.05, q + (q === o ? d * 0.5 : d * 0.1), 0.9], [foot + 0.05, q + (q === o ? d * 0.5 : d * 0.1), 0]])); }),
    hull(STEP, ...[r.inner, -HALF].flatMap((a): ABY[] => [[a, n, 0], [a, n, SILL], [a, n - 0.5, SILL], [a, r.turn, r.half], [a, r.turn, 0]])),
    box(r.outer, r.north, -HALF, r.turn, 0, r.half, STEP), hull(STEP, ...[r.outer, r.inner - 0.2].flatMap((a): ABY[] => [[a, r.turn, 0], [a, r.turn, r.half], [a, lowEnd - 1, 0.02], [a, lowEnd - 1, 0]])),
    hull(GRANITE, ...[r.outer - 0.2, r.outer].flatMap((a): ABY[] => [[a, r.north - 0.2, 0], [a, r.north - 0.2, r.half + 0.95], [a, r.turn, r.half + 0.95], [a, lowEnd - 1, 0.55], [a, lowEnd - 1, 0]])),
    box(r.outer - 0.2, r.north - 0.2, -HALF - 0.5, r.north, 0, r.half + 0.95, GRANITE),
    hull(GRANITE, ...[r.inner - 0.2, r.inner].flatMap((a): ABY[] => [[a, r.turn, 0], [a, r.turn, r.half + 0.5], [a, n - 0.7, SILL + 0.5], [a, n - 0.7, 0]])),
    ...nearOnly([...[-1.05, 1.05].map((b) => rail(wall('s', F0 + b, 0, 1).F, e - 0.1, foot, SILL + 0.95, 1.02)), ...[-1.05, 1.05].flatMap((b) => [0.15, LAST - 0.1].map((q) => box(e - q - 0.03, F0 + b + 0.07, e - q + 0.03, F0 + b + 0.13, 0.1, SILL + 0.95 - ((SILL - 0.1) * q) / LAST, IRON)))]),
    ...[-1, 1].flatMap((d) => cannon(-38.9, F0 + d * 3.75)),
  ];
};
function cannon(a: number, b: number): RoofPart[] {
  const disc = (p: number, y: number, r: number): ABY[] => range(8).map((i) => [p, b + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4)]);
  const tube = (p0: number, r0: number, p1: number, r1: number, y = 1.02): RoofPart => hull(IRON, ...disc(p0, y, r0), ...disc(p1, y, r1));
  return [
    box(a - 1.1, b - 0.6, a + 1.3, b + 0.6, 0, 0.16, STEP), tube(a + 1.25, 0.27, a - 0.2, 0.24), tube(a - 0.2, 0.22, a - 1.5, 0.15),
    ...[-0.36, 0.36].map((d) => hull(IRON, ...[d - 0.06, d + 0.06].flatMap((q): ABY[] => [[a - 0.55, b + q, 0.16], [a + 1.2, b + q, 0.16], [a - 0.35, b + q, 1.02], [a + 0.3, b + q, 1.02], [a + 1.1, b + q, 0.55]]))),
    ...nearOnly([tube(a - 1.42, 0.2, a - 1.52, 0.19), tube(a + 1.25, 0.12, a + 1.45, 0.09), tube(a + 0.35, 0.28, a + 0.45, 0.28), ...[-0.5, 0.9].flatMap((p) => [-0.47, 0.47].map((q) => box(a + p - 0.17, b + q - 0.05, a + p + 0.17, b + q + 0.05, 0.16, 0.5, IRON)))]),
  ];
}
export const doors = (): RoofPart[] => [
  ...portal(wall('s', S, 0, 17).F, false, '#4a4138'), ...portal(wall('n', N, 0, 17).F, false), ...portal(wall('w', -HALF, F0, 17.3).F, true), ...southSteps(), ...northSteps(), ...westSteps(),
];
