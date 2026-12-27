import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { BAY, BLOCK, BOX, HOUSE, PORCH, REAR, side, type AB } from './phelan-house-plan.ts';
import { bar, BASE, BRICK, course, CREAM, DARK, DARK_WOOD, disc, fence, forward, GLASS, hull, IRON, MEMBRANE, METAL, MORTAR, pierced, pipe, prism, range, RED_STONE, ROOF as TILES, ROOF_LINE, SASH, SASHES, SHADE, SIDING, slab, slates, SOFFIT, STONE, WOOD, type Pt } from './phelan-house-pieces.ts';
import { bracket } from './phelan-house-roofs.ts';
import { ringStones, type Face } from './stonework.ts';

type P = readonly [a: number, b: number, y: number];
const W = side([0, 0], [0, HOUSE.b1]).F, N = side([PORCH.a1, 0], [0, 0]), NN = side([HOUSE.step, 0], [0, 0]), NE = side([HOUSE.a1, -HOUSE.out], [HOUSE.step, -HOUSE.out]);
const E = side([HOUSE.a1, HOUSE.b1], [HOUSE.a1, -HOUSE.out]), S = side([0, HOUSE.b1], [HOUSE.a1, HOUSE.b1]);
const dentils = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour = BRICK, pitch = 0.2): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, 0, y0), F.at3(s1, 0, y0), F.at3(s1, 0, y1), F.at3(s0, 0, y1)]], dir: 'ribs', pitch, width: pitch / 2, out, colour });
const ROUND: readonly (readonly AB[])[] = [
  [[0, 1.89], ...BAY, [BLOCK.a0, BLOCK.b1], [BLOCK.a1, BLOCK.b1], [BLOCK.a1, REAR.b1]], [[REAR.a1, HOUSE.b1], [HOUSE.a1, HOUSE.b1], [HOUSE.a1, BOX.b1]],
  [[HOUSE.a1, BOX.b0], [HOUSE.a1, -HOUSE.out], [HOUSE.step, -HOUSE.out], [HOUSE.step, 0], [0, 0], [0, 0.63]],
];
const foot = (): RoofPart[] => [
  ...ROUND.flatMap((path) => [
    course(path, 0, 1.08, 0.05, BRICK, 'brick', MORTAR), course(path, 1.48, 1.62, 0.085, STONE),
    course(path, 1.27, 1.31, 0.05, SHADE), course(path, 1.36, 1.4, 0.065, SHADE),
  ]),
  course([[0, 1.95], [0, HOUSE.b1]], 0, 0.62, 0.075, BASE), course([[0.1, 9.12], BAY[1]!, BAY[2]!], 0, 0.62, 0.075, BASE), course([[0.42, 0], [0, 0], [0, 0.63]], 0, 0.62, 0.09, BASE),
  { type: 'scoreLines', faces: [[W.at3(2.0, 0, 0), W.at3(9.0, 0, 0), W.at3(9.0, 0, 0.6), W.at3(2.0, 0, 0.6)]], dir: 'ribs', pitch: 0.92, width: 0.015, out: 0.08, colour: SHADE },
  { type: 'scoreLines', faces: [[W.at3(2.0, 0, 0.2), W.at3(9.0, 0, 0.2), W.at3(9.0, 0, 0.4), W.at3(2.0, 0, 0.4)]], dir: 'courses', pitch: 9, start: 0.31, width: 0.015, out: 0.08, colour: SHADE },
];

const strings = (): RoofPart[] => {
  const front: AB[] = [[3.3, 0], [0, 0], [0, HOUSE.b1]], bay = oriel(0.05), top: AB[] = [[0, 0], [0, 4.3], ...bay.slice(1, 3), [0, 6.86], [0, HOUSE.b1]];
  return [
    course(front, 5.04, 5.2, 0.06, STONE), course(front, 4.66, 4.73, 0.045, SHADE), course([[HOUSE.a1, -HOUSE.out], [HOUSE.step, -HOUSE.out]], 4.9, 5.04, 0.06, STONE),
    dentils(W, 0, HOUSE.b1, 4.94, 5.04, 0.055), dentils(N.F, 0, PORCH.a1, 4.94, 5.04, 0.055), dentils(NE.F, 0, NE.F.length, 4.8, 4.9, 0.055),
    course(top, 7.18, 7.66, 0.05, CREAM), course([[HOUSE.step, 0], [0, 0]], 7.18, 7.6, 0.05, CREAM), course([[HOUSE.a1, 0.3], [HOUSE.a1, -HOUSE.out], [HOUSE.step, -HOUSE.out]], 7.18, 7.6, 0.05, CREAM), course([[0, HOUSE.b1], [HOUSE.a1, HOUSE.b1], [HOUSE.a1, HOUSE.b1 - 0.35]], 7.18, 7.6, 0.05, CREAM),
    ...[W].map((F): RoofPart => ({ type: 'scoreLines', faces: [[F.at3(0, 0, 7.2), F.at3(4.2, 0, 7.2), F.at3(4.2, 0, 7.6), F.at3(0, 0, 7.6)], [F.at3(6.95, 0, 7.2), F.at3(9.05, 0, 7.2), F.at3(9.05, 0, 7.6), F.at3(6.95, 0, 7.6)]], dir: 'ribs', pitch: 0.42, width: 0.014, out: 0.06, colour: '#a59d8c' })),
    ...nearOnly([course([[0, 0], [0, HOUSE.b1]], 7.12, 7.18, 0.07, DARK_WOOD), ...[0.17, 2.07, 3.99, 7.04, 8.9].map((b) => bracket([0, b], [-1, 0], 7.66, 0.42))]),
    ledge([-0.02, HOUSE.b1 + 0.02]), slab(-0.45, 0.02, -0.06, HOUSE.b1 - 0.02, 7.64, 7.66, SOFFIT), hull(CREAM, ...oriel(0.4).flatMap(([a, b]): P[] => [[a, b, 7.66], [a, b, 7.8]])), hull(DARK_WOOD, ...oriel(0.43).flatMap(([a, b]): P[] => [[a, b, 7.8], [a, b, 7.84]]), ...oriel(0).map(([a, b]): P => [Math.min(a + 0.2, 0.05), b, 8.08])),
  ];
};
const ledge = ([l, r]: readonly [number, number]): RoofPart => hull(CREAM, ...[l, r].flatMap((b): P[] => [[0.02, b, 7.66], [-0.47, b, 7.66], [-0.47, b, 7.8], [0.02, b, 7.8]]));
const oriel = (g: number): AB[] => [[0, 4.3 - g], [-0.6 - g, 4.96 - g * 0.6], [-0.6 - g, 6.2 + g * 0.6], [0, 6.86 + g]];

const west = (): RoofPart[] => {
  const o = oriel(0), mid = side(o[1]!, o[2]!).F, l = side(o[0]!, o[1]!).F, r = side(o[2]!, o[3]!).F, at = (g: number, y: number): P[] => oriel(g).map(([a, b]) => [a, b, y]);
  SASHES.add(W, 0.78, 1.86, 5.24, 7.08, { sill: false, leaded: true, rail: 0.48 });
  SASHES.add(mid, 0.2, 1.04, 5.2, 7.06, { sill: false, leaded: true }); for (const [F, k] of [[l, 0.05], [r, -0.05]] as const) SASHES.add(F, F.length / 2 - 0.27 + k, F.length / 2 + 0.27 + k, 5.2, 7.06, { sill: false, leaded: true });
  for (const s of [4.08, 7.09]) SASHES.add(W, s - 0.42, s + 0.42, 1.66, 2.68, { sill: false, rail: 0 });
  SASHES.add(W, 5.03, 5.94, 0.14, 0.64, { sill: false, rail: 0 });
  const c = 5.58, h = 0.62, spring = 3.17, arc: Pt[] = range(9).map((i) => [c - h * Math.cos((Math.PI * i) / 8), spring + h * Math.sin((Math.PI * i) / 8)]), oval = (x: number, y: number, k = 12): Pt[] => range(k).map((i) => [7.83 + x * Math.cos((2 * Math.PI * i) / k), 6.17 + y * Math.sin((2 * Math.PI * i) / k)]);
  const ov = oval(0.43, 0.72), oi = oval(0.34, 0.62);
  return [
    hull(WOOD, ...at(0, 5.0), ...at(0, 7.2)), hull(DARK_WOOD, ...at(0.1, 5.06), ...at(0.06, 5.18)), hull(CREAM, ...at(0.1, 4.92), ...at(0.1, 5.07)), hull(SOFFIT, ...at(0.02, 4.92), [0, 4.55, 4.74], [0, 6.6, 4.74], [-0.42, 5.3, 4.76], [-0.42, 5.86, 4.76], [-0.05, 5.4, 4.66], [-0.05, 5.76, 4.66]),
    ...nearOnly([...[4.4, 6.76].map((b) => bracket([0, b], [-1, 0], 4.92, 0.2, 0.42)), ...o.slice(1, 3).map(([a, b]) => prism([[a - 0.05, b - 0.05], [a + 0.05, b - 0.05], [a + 0.05, b + 0.05], [a - 0.05, b + 0.05]], 5.18, 7.18, WOOD)), ...[0.08, 1.16].map((s) => bar(mid, s - 0.03, s + 0.03, 5.2, 7.14, 0.05, DARK_WOOD))]),
    { ...W.solid([...arc, [c + h, 1.64], [c - h, 1.64]], -0.05, 0.04, SASH), glass: GLASS, bands: [{ from: W.at3(c, 0.04, 1.72), to: W.at3(c, 0.04, spring + h), width: 2 * h - 0.13 }] },
    ...nearOnly([
      ...ringStones(W, c, 2 * h - 0.14, spring, SASH, { deep: 0.07, out: 0.115, k: 8, t0: 0 }), bar(W, c - h, c + h, 3.04, 3.14, 0.13, SASH, 0), bar(W, c - h, c + h, 2.38, 2.44, 0.115, SASH, 0), ...[-1, 1].map((k) => bar(W, c + k * (h - 0.035) - 0.035, c + k * (h - 0.035) + 0.035, 1.64, spring, 0.115, SASH, 0)), bar(W, c - h, c + h, 1.64, 1.72, 0.13, SASH, 0),
      ...ringStones(W, c, 2 * h, spring, DARK, { deep: 0.05, out: 0.03, k: 8 }), ...ringStones(W, c, 2 * h + 0.1, spring, BRICK, { deep: 0.3, out: 0.06, k: 10 }), ...ringStones(W, c, 2 * h + 0.7, spring, SHADE, { deep: 0.09, out: 0.09, k: 14 }),
    ]),
    W.solid([[c - 0.12, 3.78], [c + 0.12, 3.78], [c + 0.19, 4.56], [c - 0.19, 4.56]], -0.05, 0.16, RED_STONE), bar(W, c - 0.24, c + 0.24, 4.56, 4.68, 0.24, RED_STONE),
    ...([[3.27, 4.92], [6.24, 7.92]] as const).flatMap(([p, q]) => [bar(W, p, q, 2.73, 3.02, 0.07, STONE), dentils(W, p, q, 3.04, 3.12, 0.08, BRICK, 0.13), ...nearOnly([bar(W, p - 0.03, q + 0.03, 3.12, 3.16, 0.1, SHADE), ...[[p + 0.02, p + 0.36], [q - 0.4, q - 0.04]].flatMap(([u, v]) => [bar(W, u!, v!, 1.62, 2.6, 0.05, BRICK), bar(W, u! - 0.03, v! + 0.03, 2.6, 2.73, 0.09, SHADE), bar(W, u! + 0.12, v! - 0.12, 1.85, 2.45, 0.055, SHADE)])])]),
    dentils(W, 3.32, 7.92, 1.14, 1.27, 0.09, BRICK, 0.2),
    ...nearOnly([W.solid([[4.98, 0.68], [5.99, 0.68], [6.12, 1.08], [4.85, 1.08]], 0, 0.085, BRICK), ...range(5).map((i) => bar(W, 5.12 + i * 0.18, 5.145 + i * 0.18, 0.14, 0.64, 0.12, '#a7a49b', 0.06))]),
    W.solid(ov, -0.05, 0.05, SHADE), { ...W.solid(oi, -0.05, 0.07, SASH), glass: GLASS, bands: [{ from: W.at3(7.83, 0.07, 5.55), to: W.at3(7.83, 0.07, 6.8), width: 0.44 }] },
    ...nearOnly([...ov.map((p, i) => W.solid([p, ov[(i + 1) % 12]!, oi[(i + 1) % 12]!, oi[i]!], 0, 0.1, BRICK)), ...([[7.77, 7.89, 6.8, 7.12], [7.77, 7.89, 5.24, 5.54], [7.3, 7.5, 6.1, 6.24], [8.16, 8.36, 6.1, 6.24]] as const).map(([p, q, u, v]) => bar(W, p, q, u, v, 0.12, STONE)), bar(W, 7.815, 7.845, 5.58, 6.76, 0.13, SASH, 0), bar(W, 7.52, 8.14, 6.155, 6.185, 0.13, SASH, 0)]),
    dentils(W, 0.36, 0.52, 5.4, 7.0, 0.02, SHADE, 0.14),
    ...nearOnly([
      bar(W, 0.86, 1.62, 5.27, 5.62, 0.3, '#b9b7b0'), ...range(4).map((i) => bar(W, 0.92, 1.56, 5.33 + i * 0.07, 5.35 + i * 0.07, 0.31, '#8d8b86')),
      W.solid(disc(2.95, 0.98, 0.25, 12), 0.05, 0.24, '#33363a'), W.solid(disc(2.95, 0.98, 0.15, 10), 0.2, 0.26, '#5a5e62'), bar(W, 7.0, 8.9, 0.5, 0.57, 0.16, '#7a3f33', 0.08), bar(W, 7.55, 7.62, 0, 0.32, 0.18, '#7a3f33', 0.08),
      bar(W, 1.03, 1.49, 3.29, 3.42, 0.045, '#1d1c1a'), bar(W, 1.08, 1.255, 3.335, 3.375, 0.052, '#c2a45a'), bar(W, 1.29, 1.44, 3.335, 3.375, 0.052, '#c2a45a'),
      bar(W, 0.1, 0.54, 0.78, 1.03, 0.13, '#b39a5f'), bar(W, 0.2, 0.44, 0.93, 0.955, 0.138, '#4a4030'), bar(W, 0.2, 0.44, 0.86, 0.885, 0.138, '#4a4030'),
    ]),
    ...pipe(W, 8.92, 0.6, 7.2, SHADE, 0),
  ];
};

const porch = (): RoofPart[] => {
  const { a1, b1, wall: t, floor, clear, front, side: arches, sill } = PORCH, L = N.F.length, back = side([a1, 0], [a1, b1]).F, south = side([0, b1], [a1, b1]).F;
  const F = W, g = 0.6, pent = (o: number, y: number): P[] => [[3.25, -o, y], [-o, -o, y], [-o, 2.93, y], [0.02, 2.93, y], [0.02, 0.02, y], [3.25, 0.02, y]];
  const wing = (y0: number, y1: number, out: number, colour: string): RoofPart[] => [hull(colour, [3.25, 0.02, y0], [3.25, -out, y0], [-out, -out, y0], [0.02, 0.02, y0], [3.25, 0.02, y1], [3.25, -out, y1], [-out, -out, y1], [0.02, 0.02, y1]), hull(colour, [0.02, 0.02, y0], [-out, -out, y0], [-out, 2.93, y0], [0.02, 2.93, y0], [0.02, 0.02, y1], [-out, -out, y1], [-out, 2.93, y1], [0.02, 2.93, y1])];
  const cap = (G: Face, p: number, q: number): RoofPart[] => nearOnly([bar(G, p, q, 1.62, 3.38, 0.04, BRICK), bar(G, p + 0.13, q - 0.13, 1.95, 3.15, 0.045, SHADE), bar(G, p - 0.02, q + 0.02, 3.38, 3.44, 0.07, SHADE), bar(G, p - 0.05, q + 0.05, 3.44, 3.52, 0.11, BRICK)]);
  SASHES.add(forward(back, 0.05), 0.97, 1.63, 1.9, 2.72, { sill: false, rail: 0 });
  return [
    ...pierced(F, b1, [front], 0, clear, t), ...pierced(N.F, L, [...arches].reverse().map((q) => ({ ...q, at: L - q.at })), sill, clear, t),
    ...lining([[t, t], [a1, t]], [0, a1], arches, 1), ...lining([[t, t], [t, b1]], [0, b1], [front], 0),
    slab(0.05, 0.05, a1, b1, clear - 0.04, clear + 0.06, '#b5a9b2'),
    course([[3.1, 0], [0, 0], [0, 2.5]], 3.45, 3.66, 0.02, BRICK, 'brick', MORTAR),
    course([[3.12, 0], [0, 0], [0, 2.55]], 3.62, 3.91, 0.05, RED_STONE), course([[3.12, 0], [0, 0], [0, 2.6]], 3.95, 4.06, 0.07, SHADE), ...cap(F, 0, 0.46), ...cap(F, 2.2, 2.65), ...cap(N.F, L - 0.24, L), ...cap(N.F, 0.02, 0.44),
    ...wing(4.18, 4.2, g - 0.1, SOFFIT), ...wing(4.2, 4.3, g - 0.06, CREAM), ...wing(4.29, 4.42, g, METAL), hull(METAL, ...pent(g, 4.42).slice(0, 3), [3.25, 0.0, 4.72], [0, 0, 4.72], [0.02, 0.02, 4.42]), hull(METAL, [-g, -g, 4.42], [-g, 2.93, 4.42], [0, 2.93, 4.42], [0, -0.02, 4.72], [0, 2.93, 4.72], [0, 0, 4.42]),
    ...nearOnly(range(7).map((i) => bracket([0, 0.13 + i * 0.39], [-1, 0], 4.21, 0.22, 0.46))),
    bar(back, 0.68, 1.92, floor, 3.1, 0.05, WOOD), bar(back, 0.8, 1.8, floor, 2.86, 0.07, '#7d5230'), ...nearOnly([...[0.92, 1.34].map((s) => bar(back, s, s + 0.34, floor + 0.18, 1.72, 0.09, '#6b4427')), bar(back, 1.7, 1.745, 1.72, 1.98, 0.13, '#a08a52'), bar(back, 0.8, 1.8, 2.9, 3.02, 0.06, GLASS)]),
    ...nearOnly([bar(south, 0.4, 2.9, 1.5, 1.62, 0.04, SHADE)]),
  ];
};
function lining([p, q]: readonly [AB, AB], [from, to]: readonly [number, number], arches: readonly { at: number; r: number; spring: number }[], dir: 0 | 1): RoofPart[] {
  const F = side(p, q).F, off = PORCH.wall, out: RoofPart[] = [], sill = dir ? PORCH.sill : 0;
  const box = (s0: number, s1: number, y0: number, y1: number): void => { if (s1 - s0 > 0.03) out.push(bar(F, Math.max(from, s0) - off, s1 - off, y0, y1, 0.01, BRICK, -0.06)); };
  if (sill) box(off, to, 0, sill);
  const { r, spring } = arches[0]!, rows = 5, levels = [sill, ...range(rows + 1).map((i) => spring + (r * i) / rows)];
  for (const [i, y0] of levels.slice(0, -1).entries()) {
    const h = y0 <= spring ? r : Math.sqrt(Math.max(0, r * r - (y0 - spring) ** 2));
    let s = off; for (const { at } of arches) { box(s, at - h, y0, levels[i + 1]!); s = at + h; }
    box(s, to, y0, levels[i + 1]!);
  }
  box(off, to, spring + r, PORCH.clear);
  return nearOnly(out);
}

const north = (): RoofPart[] => {
  const F = NN.F, s = (a: number): number => NN.s(a), win = (a0: number, a1: number, y0: number, y1: number, o: Parameters<typeof SASHES.add>[5] = {}): void => SASHES.add(F, s(a1), s(a0), y0, y1, o);
  win(6.27, 6.99, 4.62, 6.98); win(7.36, 8.06, 3.66, 6.04); win(9.97, 10.68, 3.62, 5.48); win(11.36, 12.1, 5.58, 6.88); win(12.85, 13.31, 5.58, 6.3); win(11.94, 12.88, 1.8, 3.56, { sill: false }); win(10.04, 10.9, 1.7, 2.26, { sill: false, rail: 0 });
  for (const [p, q] of [[3.72, 4.5], [5.64, 6.48], [7.8, 8.62]] as const) SASHES.add(forward(F, 0.05), s(q), s(p), 0.1, 0.58, { sill: false, rail: 0 });
  SASHES.add(NE.F, NE.s(16.0), NE.s(15.38), 5.16, 5.66, { rail: 0, sill: false });
  const c = s(6.11), r = 0.62, y = 2.34, arc: Pt[] = range(9).map((i) => [c - r * Math.cos((Math.PI * i) / 8), y + r * Math.sin((Math.PI * i) / 8)]);
  return [
    { ...F.solid([...arc, [c + r, 2.18], [c - r, 2.18]], -0.05, 0.04, SASH), glass: GLASS, bands: [{ from: F.at3(c, 0.04, 2.25), to: F.at3(c, 0.04, y + r), width: 2 * r - 0.13 }] },
    ...nearOnly([...ringStones(F, c, 2 * r - 0.14, y, SASH, { deep: 0.07, out: 0.11, k: 8, t0: 0 }), bar(F, c - r, c + r, 2.17, 2.26, 0.12, SASH, 0), ...ringStones(F, c, 2 * r, y, DARK, { deep: 0.05, out: 0.03, k: 8 }), ...ringStones(F, c, 2 * r + 0.1, y, BRICK, { deep: 0.17, out: 0.05, k: 8 }), ...ringStones(F, c, 2 * r + 0.44, y, SHADE, { deep: 0.05, out: 0.07, k: 8 }), bar(F, c - 0.98, c + 0.98, 1.97, 2.17, 0.12, STONE), bar(F, c - 0.9, c + 0.9, 1.84, 1.89, 0.07, SHADE)]),
  ];
};

const south = (): RoofPart[] => {
  const F = S.F, unit = (c: number): RoofPart[] => nearOnly([bar(F, c - 0.36, c + 0.36, 5.5, 6.1, 0.38, '#cdcbc4'), F.solid(disc(c - 0.06, 5.8, 0.21, 10), 0.3, 0.4, '#77787a')]);
  SASHES.add(F, 1.85, 3.1, 5.3, 7.08, { sill: false }); SASHES.add(F, 6.65, 7.65, 5.4, 7.08); SASHES.add(F, 8.35, 9.6, 5.3, 7.08, { sill: false }); SASHES.add(F, 13.4, 14.4, 5.3, 7.08);
  SASHES.add(F, 13.3, 14.2, 1.78, 3.4, { sill: false });
  const e = (b: number): number => E.s(b);
  SASHES.add(E.F, e(1.75), e(0.85), 5.2, 6.95); SASHES.add(E.F, e(5.0), e(4.05), 5.2, 6.95); SASHES.add(E.F, e(4.2), e(3.2), 1.78, 3.2, { sill: false });
  return [...unit(2.35), ...unit(9.05), ...nearOnly([bar(E.F, e(3.95), e(3.1), 2.0, 2.62, 0.45, '#c9c8c2'), E.F.solid(disc(e(3.55), 2.31, 0.23, 10), 0.4, 0.47, '#8a8b8c'), bar(E.F, e(3.9), e(3.15), 1.94, 2.0, 0.42, IRON)])];
};

const block = (): RoofPart[] => {
  const w = side(BAY[0]!, BAY[1]!).F, c = side(BAY[1]!, BAY[2]!).F, s = side([BLOCK.a0, BLOCK.b1], [BLOCK.a1, BLOCK.b1]), T = BLOCK.top, bay: AB[] = [[0.1, HOUSE.b1 + 0.02], BAY[1]!, BAY[2]!, BAY[3]!], rest: AB[] = [BAY[3]!, [BLOCK.a0, BLOCK.b1], [BLOCK.a1, BLOCK.b1], [BLOCK.a1, HOUSE.b1 + 0.02]], whole = [...bay.slice(0, 3), ...rest];
  SASHES.add(w, 0.26, 1.3, 1.74, 3.7, { sill: false }); SASHES.add(c, 0.42, 1.5, 1.74, 3.7, { sill: false }); SASHES.add(s.F, s.s(6.5), s.s(7.7), 1.75, 3.24, { sill: false, rail: 0, bars: [2, 2] });
  return [
    course(whole, 3.78, 4.24, 0.05, CREAM), course(whole, 4.18, 4.26, 0.22, CREAM), course(whole, 4.24, 4.5, 0.27, DARK_WOOD), course(bay, 4.5, 4.66, 0.2, METAL, undefined, undefined, { depth: 0.4 }), course(rest, 4.5, 4.8, 0.25, METAL, undefined, undefined, { depth: 0.45 }), course([[BLOCK.a0, HOUSE.b1 + 0.02], BAY[3]!], 4.5, 4.8, 0, METAL, undefined, undefined, { depth: 0.2 }),
    slab(BLOCK.a0 + 0.1, HOUSE.b1 - 0.02, BLOCK.a1 - 0.1, BLOCK.b1 - 0.1, 3.2, 4.56, MEMBRANE), prism([[0.15, HOUSE.b1], [0.15, 10.9], [0.85, 13.1], [1.4, 13.1], [1.4, HOUSE.b1]], 4.3, 4.56, MEMBRANE),
    hull(DARK_WOOD, ...[9.03, 9.09].flatMap((b): P[] => [[-0.17, b, 4.18], [0.15, b, 4.18], [-0.17, b, 4.66], [0.15, b, 4.66]])),
    bar(s.F, s.s(6.5), s.s(7.7), 3.26, 3.78, 0.06, '#a8a698'), ...nearOnly([bar(s.F, s.s(6.42), s.s(7.78), 1.62, 1.75, 0.13, SASH), ...[7.4, 8.1].map((a) => prism([[a, 11.8], [a + 0.16, 11.8], [a + 0.16, 11.96], [a, 11.96]], 4.5, 5.0, '#b9bab6'))]),
  ];
};

const rear = (): RoofPart[] => {
  const { a1, b1, floor } = REAR, a0 = BLOCK.a1, e = side([a1, b1], [a1, HOUSE.b1]), s = side([a0, b1], [a1, b1]), F = e.F, x = (b: number): number => e.s(b), deck = 3.62, mid = 10.75, low = 2.72, reach = a1 + 0.42, eave = b1 + 0.35;
  SASHES.add(F, x(10.2), x(9.2), 1.35, 2.42, { sill: false, rail: 0, lights: 2 }); SASHES.add(F, x(12.95), x(11.85), 1.35, 2.42, { sill: false, rail: 0, lights: 2 }); SASHES.add(forward(F, 0.075), x(11.22), x(10.68), 1.9, 2.68, { sill: false, rail: 0, bars: [3, 3] });
  SASHES.add(s.F, 0.45, 2.45, 1.35, 2.42, { sill: false, rail: 0, lights: 3 });
  const B = side([BOX.a1, BOX.b1], [BOX.a1, BOX.b0]).F, m = 1.2, wood = '#5b544b', lean: P[] = [[a0 + 0.02, mid, deck], [reach, mid, deck], [reach, eave, low], [a0 + 0.02, eave, low]], hood: P[] = [[HOUSE.a1, BOX.b0 - 0.12, 3.42], [HOUSE.a1, BOX.b1 + 0.12, 3.42], [BOX.a1 + 0.25, BOX.b1 + 0.12, 2.52], [BOX.a1 + 0.25, BOX.b0 - 0.12, 2.52]];
  const down = (q: readonly P[], t: number): P[] => q.map(([a, b, y]): P => [a, b, y - t]);
  return [
    course([[a0, b1], [a1, b1], [a1, HOUSE.b1]], 0.0, REAR.top, 0.04, SIDING, 'siding'),
    hull(SIDING, ...[a0, a1 + 0.04].flatMap((a): P[] => [[a, HOUSE.b1, 2.6], [a, b1, 2.6], [a, b1, 2.72], [a, mid, 3.45], [a, HOUSE.b1, 3.45]])),
    hull(CREAM, ...lean.map(([a, b, y]): P => [a, b, y - 0.05]), ...down(lean, 0.2)), hull(TILES, ...lean, ...down(lean, 0.06)), slates([lean], 0.24, ROOF_LINE), slab(a0 + 0.02, HOUSE.b1 + 0.02, reach, mid + 0.02, deck - 0.18, deck - 0.02, CREAM), slab(a0 + 0.02, HOUSE.b1 + 0.02, reach - 0.04, mid, deck - 0.03, deck + 0.02, '#8d8a80'),
    ...rail2([[a0 + 0.3, mid - 0.05, deck], [reach - 0.08, mid - 0.05, deck], [reach - 0.08, HOUSE.b1 + 0.08, deck]]),
    bar(S.F, 10.9, 11.9, deck, 5.8, 0.05, SASH), bar(S.F, 11.0, 11.8, deck, 5.7, 0.07, '#a7a294'), ...nearOnly([bar(S.F, 11.12, 11.68, 4.6, 5.5, 0.08, GLASS)]),
    bar(F, x(11.45), x(10.45), floor, 2.88, 0.07, SASH), bar(F, x(11.38), x(10.52), floor, 2.8, 0.09, '#c9c5ba'),
    ...nearOnly([...([[9.2, 10.2], [11.85, 12.95]] as const).flatMap(([p, q]) => [bar(F, x(q) - 0.06, x(p) + 0.06, 1.27, 1.36, 0.08, SASH), bar(F, x(q) - 0.06, x(p) + 0.06, 2.41, 2.49, 0.08, SASH)]), bar(s.F, 0.35, 2.55, 1.24, 1.36, 0.1, SASH), bar(F, x(11.32), x(11.0), 0.95, 1.7, 0.1, SASH), bar(F, x(10.9), x(10.58), 0.95, 1.7, 0.1, SASH), F.solid(disc(x(10.6), 1.72, 0.04, 8), 0.08, 0.16, IRON)]),
    hull(TILES, ...hood, ...down(hood, 0.09)), slates([hood], 0.22, ROOF_LINE), hull(BRICK, [HOUSE.a1, BOX.b0, 2.4], [HOUSE.a1, BOX.b1, 2.4], [BOX.a1, BOX.b0, 2.4], [BOX.a1, BOX.b1, 2.4], [HOUSE.a1, BOX.b0, 3.32], [HOUSE.a1, BOX.b1, 3.32]), hull(METAL, ...hood.slice(2).flatMap(([a, b, y]): P[] => [[a, b, y], [a + 0.08, b, y], [a, b, y - 0.12], [a + 0.08, b, y - 0.12]])),
    bar(B, m - 0.55, m + 0.55, 0.02, 2.28, 0.04, wood), ...nearOnly([...[-0.24, 0.24].flatMap((d) => [bar(B, m + d - 0.18, m + d + 0.18, 0.95, 2.1, 0.03 + 0.03, '#4c463f'), bar(B, m + d - 0.18, m + d + 0.18, 0.2, 0.8, 0.06, '#4c463f')]), bar(B, m + 0.4, m + 0.45, 1.0, 1.14, 0.1, '#a9aaa6'), bar(B, m - 0.7, m + 0.7, 2.28, 2.36, 0.05, SHADE)]),
  ];
};
const rail2 = (path: readonly P[]): RoofPart[] => fence(path, 0.95, IRON, { pitch: 0.13, width: 0.018, foot: 0.1, thick: 0.02 });

export const walls = (): RoofPart[] => [...foot(), ...strings(), ...west(), ...porch(), ...north(), ...south(), ...block(), ...rear()];
