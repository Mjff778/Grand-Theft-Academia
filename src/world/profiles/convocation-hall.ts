import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { at, CENTRE, FACETS, FRONT, HALF, PAVILIONS, pavilion, polar, R_BAY, R_DRUM, R_RING, SOFFIT } from './kit/convocation-hall-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, face, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#c6aa79';
const STONE = '#ccb285';
const FRIEZE = '#ab9c81';
const CORNICE = '#e0d7c4';
const CARVING = '#d2c4a4';
const JOINT = '#9f8d69';
const PAVING = '#a39c8f';
const WOOD = '#8f5527';
const SASH = '#f1ede2', GLASS = '#3b464e';
const COPPER = '#7fae9a', COPPER_LOW = '#6f9c8a', LOUVRE = '#4d5450', CURB = '#4b4741';
const ROOF = '#9d9f9c';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const INSIDE = at(...CENTRE);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.slab(s0, s1, from, out, y0, y1 - y0, colour);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];

const PLINTH = 1.1, STRING = [3.6, 3.95] as const, FLOOR = 0.34;
const base = (F: Face, s0: number, s1: number, from = 0): RoofPart[] => [
  bar(F, s0, s1, from, PLINTH, 0.22, STONE), bar(F, s0, s1, STRING[0], STRING[1], 0.24, STONE),
  ...nearOnly([
    bar(F, s0, s1, PLINTH, PLINTH + 0.24, 0.17, STONE), bar(F, s0, s1, STRING[0] - 0.14, STRING[0], 0.15, STONE),
    ...range(4).map((i) => bar(F, s0, s1, 1.42 + i * 0.54, 1.42 + i * 0.54 + 0.45, 0.1, BRICK)),
  ]),
];

const porchWindow = (F: Face, s: number): RoofPart[] => [
  F.solid(box(s, 1.24, 5.62, 7.42), -0.05, 0.1, STONE), squareWindow(F, s, 5.72, 0.9, 1.5, 1, 2, SASH, GLASS, { out: 0.13, bar: 0.1 }),
  ...nearOnly([
    F.solid(box(s, 1.5, 5.46, 5.62), -0.05, 0.22, STONE), F.solid(box(s, 1.34, 7.3, 7.46), 0, 0.17, STONE), ...[-0.5, 0.5].map((d) => F.solid(box(s + d, 0.16, 5.22, 5.46), -0.05, 0.16, STONE)),
    ...[-0.13, 0.13].map((d) => F.solid(box(s + d, 0.03, 5.8, 7.14), 0.13, 0.19, SASH)), ...[6.1, 6.82].map((y) => F.solid(box(s, 0.72, y, y + 0.03), 0.13, 0.19, SASH)),
  ]),
];
const doors = (F: Face, s: number, w: number, leaves: number, top: number): RoofPart[] => {
  const lw = w / leaves, mid = (i: number) => s - w / 2 + (i + 0.5) * lw;
  return [
    { ...F.solid(box(s, w, FLOOR, top), -0.05, 0.13, WOOD), glass: GLASS, bands: range(leaves).map((i) => ({ from: F.at3(mid(i), 0.13, top - 0.72), to: F.at3(mid(i), 0.13, top - 0.24), width: lw * 0.52 })) },
    ...nearOnly([
      ...range(leaves).flatMap((i) => [F.solid(box(mid(i), lw * 0.56, FLOOR + 0.3, top - 0.95), 0.13, 0.17, '#a3642f')]),
      ...range(leaves - 1).map((i) => F.solid(box(s - w / 2 + (i + 1) * lw, 0.05, FLOOR, top), 0.13, 0.19, '#5f371a')),
    ]),
  ];
};
const hoodedDoor = (F: Face, s: number): RoofPart[] => {
  const spring = 3.92, w = 2.7;
  return [
    F.solid(box(s, 2.42, FLOOR, 3.5), -0.05, 0.12, STONE), ...doors(F, s, 1.9, 2, FLOOR + 2.65),
    F.solid(archOutline(s, 3.3, w, spring, 0.62, 8).slice(0, -2).concat([[s + w / 2, 3.3], [s - w / 2, 3.3]]), -0.05, 0.24, CARVING),
    ...ringStones(F, s, w, spring, CORNICE, { deep: 0.2, out: 0.62, k: 8, rise: 0.62 }),
    ...[-1, 1].map((k) => F.solid(box(s + k * 1.45, 0.62, 3.68, 3.94), -0.05, 0.62, CORNICE)),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [
        F.solid(box(s + k * 1.06, 0.2, FLOOR, 2.95), 0.1, 0.3, STONE), F.solid(box(s + k * 1.42, 0.36, 2.9, 3.7), -0.05, 0.32, STONE), F.solid(box(s + k * 1.42, 0.36, 3.3, 3.7), 0.3, 0.5, STONE),
        F.solid(box(s + k * 1.42, 0.4, 2.78, 3.02), -0.05, 0.26, CARVING),
      ]),
      F.solid(box(s, 2.3, 2.99, 3.12), 0.1, 0.3, STONE), F.solid(box(s, 2.5, 3.68, 3.8), 0.2, 0.36, CORNICE),
    ]),
  ];
};
const plainDoor = (F: Face, s: number): RoofPart[] => [
  F.solid(box(s, 1.8, FLOOR, 3.35), -0.05, 0.14, STONE), ...doors(F, s, 1.2, 1, FLOOR + 2.6), F.solid(box(s, 2.2, 3.35, 3.62), -0.05, 0.42, STONE),
  ...nearOnly([-1, 1].map((k) => F.solid(box(s + k * 0.75, 0.22, FLOOR, 3.35), 0.1, 0.26, STONE))),
];

const COLUMN_R = 23.98, HEAD = SOFFIT - 0.02;
const dodecagon = (c: LocalXZ, r: number): LocalXZ[] => circle(c, r, 12, Math.PI / 12);
const column = (deg: number): RoofPart[] => {
  const c = polar(deg, COLUMN_R), square = (w: number, turn = 0): LocalXZ[] => circle(c, w / Math.SQRT2, 4, ((-deg - 16.5) * Math.PI) / 180 + Math.PI / 4 + turn);
  const y0 = 0.98, y1 = 9.2;
  return [
    loft(square(1.74), FLOOR - 0.02, square(1.74), y0 - 0.28, STONE),
    loft(dodecagon(c, 0.59), y0 - 0.28, dodecagon(c, 0.48), 9.76, STONE),
    loft(square(1.42), 9.74, square(1.5), HEAD, CARVING),
    ...nearOnly([
      loft(dodecagon(c, 0.78), y0 - 0.28, dodecagon(c, 0.68), y0 + 0.02, STONE), loft(dodecagon(c, 0.52), y1, dodecagon(c, 0.66), 9.62, CARVING),
      loft(dodecagon(c, 0.84), y0 - 0.24, dodecagon(c, 0.84), y0 - 0.1, STONE), loft(dodecagon(c, 0.55), y1 - 0.1, dodecagon(c, 0.55), y1, CARVING),
      ...range(8).map((i) => { const y = 1.85 + i * 0.9, r = 0.592 - ((y - 0.7) / 9.06) * 0.11; return loft(dodecagon(c, r + 0.012), y, dodecagon(c, r + 0.012), y + 0.035, JOINT); }),
      ...range(4).flatMap((i) => {
        const a = ((-deg - 16.5) * Math.PI) / 180 + Math.PI / 4 + (i * Math.PI) / 2, u: LocalXZ = [Math.cos(a), Math.sin(a)], n: LocalXZ = [-u[1], u[0]];
        const q = (r: number, t: number, y: number): CrystalPoint => [c[0] + u[0] * r + n[0] * t, y, c[1] + u[1] * r + n[1] * t];
        const roll = range(8).map((k): [number, number] => [0.74 + 0.21 * Math.cos((k * Math.PI) / 4), 9.5 + 0.22 * Math.sin((k * Math.PI) / 4)]);
        const b = a + Math.PI / 4, m: LocalXZ = [c[0] + 0.7 * Math.cos(b), c[1] + 0.7 * Math.sin(b)];
        return [
          { type: 'crystal' as const, colour: CARVING, corners: [-0.13, 0.13].flatMap((t) => roll.map(([r, y]) => q(r, t, y))) },
          loft(circle(m, 0.14, 6), 9.6, circle(m, 0.16, 6), 9.86, CARVING),
        ];
      }),
    ]),
  ];
};
const sector = (r0: number, r1: number, from: number, to: number, n = 12): LocalXZ[] =>
  [...range(n + 1).map((i) => polar(from + ((to - from) * i) / n, r1)), ...range(n + 1).map((i) => polar(to + ((from - to) * i) / n, r0))];
const half = (deg: number, r: number, back = -0.05): LocalXZ[] => { const P = pavilion(deg); return [...(back < -0.1 ? [P(-r, back)] : []), ...range(13).map((i) => P(-r * Math.cos((i * Math.PI) / 12), r * Math.sin((i * Math.PI) / 12))), ...(back < -0.1 ? [P(r, back)] : [])]; };
const porch = (side: 1 | -1): RoofPart[] => {
  const walls = range(5).map((i) => face(polar(side * FACETS[side === 1 ? i + 1 : i]!, R_DRUM), polar(side * FACETS[side === 1 ? i : i + 1]!, R_DRUM), INSIDE));
  const deep = FRONT - Math.sqrt(R_DRUM ** 2 - HALF ** 2);
  const ends = ([0, 90 * side] as const).map((deg, i) => {
    const P = pavilion(deg), s = (i === 0 ? side : -side) * HALF;
    return face(P(s, -deep), P(s, 0), INSIDE);
  });
  return [
    { type: 'block', outline: sector(R_DRUM - 0.3, 25.35, 13.7 * side, 76.3 * side), y: 0, height: FLOOR, colour: PAVING },
    { type: 'block', outline: sector(24.9, 25.75, 13.8 * side, 76.2 * side), y: 0, height: 0.17, colour: PAVING },
    ...range(6).flatMap((i) => column(side * (19 + i * 10.4))),
    ...walls.flatMap((F, i) => {
      const mid = F.length / 2 + (i === 0 ? 0.3 : i === 4 ? -0.3 : 0) * side, door = i >= 1 && i <= 3;
      return [...(door ? [...base(F, 0, mid - 1.2), ...base(F, mid + 1.2, F.length), ...hoodedDoor(F, mid)] : base(F, 0, F.length)), ...porchWindow(F, mid)];
    }),
    ...ends.flatMap((F) => [...base(F, 0, 2), ...base(F, 3.8, F.length - 0.1), ...plainDoor(F, 2.9), ...porchWindow(F, 2.9)]),
    ...nearOnly(walls.flatMap((F) => [bar(F, 0, F.length, 9.35, 9.7, 0.14, FRIEZE), bar(F, 0, F.length, 9.7, SOFFIT, 0.34, FRIEZE)])),
  ];
};

const LAYERS: [y0: number, y1: number, out: number, colour: string][] = [
  [SOFFIT, 10.42, 0.07, FRIEZE], [10.42, 10.86, 0.12, FRIEZE], [10.86, 11.02, 0.2, STONE], [11.5, 11.9, 0.34, CORNICE], [11.9, 12.5, 0.72, CORNICE], [12.5, 13, 0.95, CORNICE],
];
LAYERS.splice(3, 0, [11.02, 11.5, 0.06, FRIEZE]);
const entablature: RoofPart[] = LAYERS.flatMap(([y0, y1, out, colour]) => [
  ...([1, -1] as const).map((side): RoofPart => ({ type: 'block', outline: sector(R_RING - 0.4, R_RING + out, 12 * side, 78 * side, 14), y: y0, height: y1 - y0, colour })),
  ...PAVILIONS.map((deg): RoofPart => ({ type: 'block', outline: half(deg, R_BAY + out, -0.6), y: y0, height: y1 - y0 + (y1 === 13 ? 0.02 : 0), colour })),
]);

const BROKEN = 3.1;
const shield = (F: Face, s: number): RoofPart[] => [
  F.solid([[s - 0.62, 14.5], [s, 14.15], [s + 0.62, 14.5], [s + 0.62, 15.8], [s - 0.62, 15.8]], -0.05, 0.16, CARVING),
  ...nearOnly([
    F.solid([[s - 0.4, 14.65], [s, 14.45], [s + 0.4, 14.65], [s + 0.42, 15.5], [s - 0.42, 15.5]], 0.16, 0.26, CARVING),
    ...[-1, 1].flatMap((k) => [F.solid(box(s + k * 0.74, 0.2, 14.35, 15.6), -0.05, 0.22, CARVING), F.solid(archOutline(s + k * 0.66, 15.5, 0.42, 15.68, 0.2, 4), 0.1, 0.3, CARVING), F.solid(archOutline(s + k * 0.5, 14.2, 0.34, 14.36, 0.16, 4), 0.1, 0.28, CARVING)]),
    F.solid(box(s, 1.5, 15.8, 15.95), -0.05, 0.24, CARVING),
  ]),
];
const pavilionFront = (deg: number): RoofPart[] => {
  const P = pavilion(deg), F = face(P(-HALF, 0), P(HALF, 0), INSIDE), w = 2 * HALF;
  const wrap = (from: number, to: number, depth: number, y0: number, y1: number, colour: string, back = -0.95): RoofPart => F.slab(from, to, back, depth, y0, y1 - y0, colour);
  const corners = [[-0.1, 1.02], [w - 1.02, w + 0.1]] as const;
  const B = face(P(-HALF, R_BAY), P(HALF, R_BAY), INSIDE), m = HALF, facets = range(12).map((i) => { const q = (k: number): LocalXZ => P(-R_BAY * Math.cos((k * Math.PI) / 12), R_BAY * Math.sin((k * Math.PI) / 12)); return face(q(i), q(i + 1), P(0, 0)); });
  return [
    ...[[-0.2, HALF - R_BAY], [HALF + R_BAY, w + 0.2]].flatMap(([a, b]) => base(F, a!, b!)),
    ...LAYERS.map(([y0, y1, out, colour]) => wrap(-out, w + out, out, y0, y1 + (y1 === 13 ? 0.01 : 0), colour)),
    ...nearOnly([
      ...corners.flatMap(([a, b]) => [...range(9).map((i) => wrap(a, b, 0.1, 4.1 + i * 0.655, 4.1 + i * 0.655 + 0.52, BRICK, -0.62)), ...range(4).map((i) => wrap(a, b, 0.1, 14.06 + i * 0.54, 14.06 + i * 0.54 + 0.44, BRICK, -1))]),
    ]),
    wrap(-0.14, w + 0.14, 0.14, 13.5, 13.86, CORNICE), ...shield(F, 1.95), ...shield(F, w - 1.95),
    ...nearOnly([[-0.78, BROKEN], [w - BROKEN, w + 0.78]].flatMap(([a, b]) => [wrap(a!, b!, 0.34, 16.2, 16.5, CORNICE, 0), wrap(a!, b!, 0.6, 16.5, 16.85, CORNICE, 0), wrap(a!, b!, 0.82, 16.85, 17.31, CORNICE, 0)])),
    { type: 'block', outline: half(deg, R_BAY + 0.22, -0.5), y: 0, height: PLINTH, colour: STONE }, { type: 'block', outline: half(deg, R_BAY + 0.24, -0.5), y: STRING[0], height: STRING[1] - STRING[0], colour: STONE },
    ...nearOnly(facets.flatMap((G) => base(G, -0.03, G.length + 0.03).filter((p) => p.type === 'fineRelief').flatMap((p) => p.solids.map((q): RoofPart => ({ type: 'crystal', colour: q.colour, corners: q.corners }))))),
    B.solid(box(m, 2.9, STRING[1] - 0.02, 10.05), -0.5, 0.1, STONE),
    squareWindow(B, m, 4.2, 1.85, 2.65, 2, 1, SASH, GLASS, { out: 0.16, bar: 0.14 }), squareWindow(B, m, 8.32, 1.7, 1.15, 2, 1, SASH, GLASS, { out: 0.16, bar: 0.14 }),
    B.solid(box(m, 3.3, 7.86, 8.08), -0.5, 0.42, STONE),
    ...nearOnly([
      B.solid(box(m, 3.2, STRING[0], STRING[1] + 0.02), -0.5, 0.3, STONE), ...[-1.1, 1.1].map((d) => B.solid(box(m + d, 0.42, 3.25, 3.62), -0.4, 0.22, STONE)),
      ...[-1.12, 1.12].map((d) => B.solid(box(m + d, 0.28, 4, 7.2), 0.1, 0.2, STONE)), B.solid(box(m, 2.52, 6.95, 7.25), 0.1, 0.22, STONE), ...[-1.2, 1.2].map((d) => B.solid(box(m + d, 0.36, 7.5, 7.86), 0, 0.3, STONE)), B.solid(box(m, 2.9, 7.36, 7.5), 0.1, 0.2, STONE),
      ...[-1.04, 1.04].map((d) => B.solid(box(m + d, 0.26, 8.08, 9.7), 0.1, 0.18, STONE)), B.solid(box(m, 2.34, 9.6, 9.82), 0.1, 0.22, STONE),
      B.solid(box(m, 1.75, 6.02, 6.16), 0.16, 0.24, SASH), ...[-0.46, 0.46].flatMap((d) => [-0.12, 0.12].map((e) => B.solid(box(m + d + e, 0.035, 4.3, 6.75), 0.16, 0.22, SASH))), ...[4.85, 5.42, 6.46].map((y) => B.solid(box(m, 1.7, y, y + 0.035), 0.16, 0.22, SASH)),
      ...[-0.42, 0.42].map((d) => B.solid(box(m + d, 0.035, 8.45, 9.35), 0.16, 0.22, SASH)), B.solid(box(m, 1.5, 8.88, 8.915), 0.16, 0.22, SASH),
    ]),
    { type: 'block', outline: half(deg, 3.3, -0.5), y: 12.9, height: 1.3, colour: BRICK },
    { type: 'block', outline: half(deg, 3.5, -0.5), y: 14.14, height: 0.4, colour: CORNICE },
    { type: 'block', outline: half(deg, 3.1, -0.5), y: 14.5, height: 0.06, colour: ROOF },
  ];
};

const oval = (s: number, y: number, rx: number, ry: number, n = 12): Pt[] => range(n).map((i) => [s + rx * Math.cos(((i + 0.5) * 2 * Math.PI) / n), y + ry * Math.sin(((i + 0.5) * 2 * Math.PI) / n)]);
const cartouche = (F: Face, s: number): RoofPart[] => {
  const y = 14.98;
  return [
    F.solid([[s - 0.92, 14.3], [s + 0.92, 14.3], [s + 1, 15], [s + 0.92, 15.72], [s - 0.92, 15.72], [s - 1, 15]], -0.05, 0.12, CARVING),
    { ...F.solid(oval(s, y, 0.46, 0.56), 0.05, 0.16, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.16, y - 0.52), to: F.at3(s, 0.16, y + 0.52), width: 0.84 }] },
    ...nearOnly([
      ...range(12).map((i) => { const a = oval(s, y, 0.45, 0.55), b = oval(s, y, 0.62, 0.72), j = (i + 1) % 12; return F.solid([a[i]!, a[j]!, b[j]!, b[i]!], 0.1, 0.27, CARVING); }),
      F.solid(box(s, 0.05, y - 0.5, y + 0.5), 0.16, 0.24, SASH), F.solid(box(s, 0.86, y - 0.025, y + 0.025), 0.16, 0.24, SASH),
      ...[-1, 1].flatMap((k) => [F.solid(oval(s + k * 0.76, 15.5, 0.2, 0.22, 8), 0.05, 0.24, CARVING), F.solid(oval(s + k * 0.8, 14.5, 0.2, 0.2, 8), 0.05, 0.24, CARVING)]), F.solid(oval(s, 15.72, 0.3, 0.16, 8), 0.05, 0.26, CARVING),
    ]),
  ];
};
const drum: RoofPart[] = ([1, -1] as const).flatMap((side) => [
  ...range(5).flatMap((i) => {
    const F = face(polar(side * FACETS[side === 1 ? i + 1 : i]!, R_DRUM), polar(side * FACETS[side === 1 ? i : i + 1]!, R_DRUM), INSIDE);
    return cartouche(F, F.length / 2 + (i === 0 ? 0.3 : i === 4 ? -0.3 : 0) * side);
  }),
  ...FACETS.slice(1, -1).flatMap((d) => {
    const strip = (half: number, r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [polar(side * (d - half), R_DRUM - 0.2), polar(side * (d - half), r), polar(side * d, r), polar(side * (d + half), r), polar(side * (d + half), R_DRUM - 0.2)], y: y0, height: y1 - y0, colour });
    return nearOnly([strip(1.45, R_DRUM + 0.14, 13, 16.2, BRICK), strip(1.75, R_DRUM + 0.4, 16.2, 16.5, CORNICE), strip(1.75, R_DRUM + 0.64, 16.5, 16.85, CORNICE), strip(1.75, R_DRUM + 0.86, 16.85, 17.305, CORNICE)]);
  }),
]);
const DRUM_PART = at(...CENTRE);

const round = (r: number, n = 32): LocalXZ[] => circle(at(...CENTRE), r, n);
const CURVE: [r: number, y: number][] = [[15.75, 20], [13.5, 21.75], [10.8, 23.35], [8.1, 24.45], [5.7, 25.1]];
const turned = (pts: readonly (readonly [r: number, y: number])[], colour: string): RoofPart[] => range(4).map((k) => ({
  type: 'crystal', colour,
  corners: [...pts.flatMap(([r, y]) => range(13).map((i): CrystalPoint => { const q = ((k * 12 + i) * Math.PI) / 24, c = at(...CENTRE); return [c[0] + r * Math.cos(q), y, c[1] + r * Math.sin(q)]; })),
    ...[pts[0]!, pts.at(-1)!].map(([, y]): CrystalPoint => { const c = at(...CENTRE); return [c[0], y, c[1]]; })],
}));
const eighth = (r: number): LocalXZ[] => circle(at(...CENTRE), r, 8, Math.PI / 8);
const oculus: RoofPart[] = [
  loft(round(6.15, 24), 24.6, round(6.15, 24), 25.25, COPPER_LOW), loft(eighth(5.75), 25.2, eighth(5.55), 25.6, CURB),
  ...range(8).map((i): RoofPart => {
    const foot = eighth(5.5), head = eighth(0.6), j = (i + 1) % 8, c = at(...CENTRE), p = (q: LocalXZ, y: number): CrystalPoint => [q[0], y, q[1]];
    const mix = (a: LocalXZ, b: LocalXZ, k: number): LocalXZ => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    return {
      type: 'crystal', colour: CURB, glass: '#6f8796',
      corners: [p(foot[i]!, 25.6), p(foot[j]!, 25.6), p(head[i]!, 26.85), p(head[j]!, 26.85), p(c, 25.5)],
      bands: range(3).map((k) => ({ from: p(mix(foot[i]!, foot[j]!, (k + 0.5) / 3), 25.6), to: p(mix(head[i]!, head[j]!, (k + 0.5) / 3), 26.85), width: 1.22 })),
    };
  }),
  ...nearOnly(range(8).map((i) => { const f = circle(at(...CENTRE), 5.62, 8, Math.PI / 8)[i]!, h = eighth(0.5)[i]!, e = circle(f, 0.08, 4), g = circle(h, 0.08, 4); return loft(e, 25.62, g, 27, CURB); })),
  loft(eighth(0.75), 26.7, eighth(0.75), 27, CURB), loft(eighth(0.55), 27, [at(...CENTRE)], 27.5, CURB),
];
const dome: RoofPart[] = [
  ...turned([[16.7, 17.2], [16.7, 18.55]], LOUVRE), ...turned([[17.05, 18.5], [16.98, 18.75], [16.05, 19.7]], COPPER), ...turned([[16.15, 19.66], [15.95, 20]], COPPER_LOW),
  ...turned(CURVE, COPPER),
  ...nearOnly(range(80).flatMap((k) => {
    const q = (k * Math.PI) / 40, c = at(...CENTRE), u: LocalXZ = [Math.cos(q), Math.sin(q)];
    const p = (r: number, t: number, y: number): CrystalPoint => [c[0] + u[0] * r - u[1] * t, y, c[1] + u[1] * r + u[0] * t];
    const seams = k % 2 === 0 ? CURVE.slice(1) : CURVE.slice(1, 3);
    return [
      ...seams.map(([r, y], i): RoofPart => ({ type: 'crystal', colour: COPPER_LOW, corners: [-0.035, 0.035].flatMap((t) => [p(CURVE[i]![0], t, CURVE[i]![1] - 0.02), p(CURVE[i]![0], t, CURVE[i]![1] + 0.07), p(r, t, y + 0.07), p(r, t, y - 0.02)]) })),
      { type: 'crystal' as const, colour: '#3b413e', corners: [-0.05, 0.05].flatMap((t) => [p(16.6, t, 17.3), p(16.82, t, 17.3), p(16.82, t, 18.5), p(16.6, t, 18.5)]) },
    ];
  })),
];

const backs: RoofPart[] = ([[[1.7, 27.9], [0, 22.3], 1], [[0, 22.3], [-4.2, 21.8], 1], [[-4.2, 21.8], [-6.8, 20.9], 0], [[-6.8, 20.9], [-10.3, 21.9], 0], [[-10.7, -14], [-12.4, -19.6], 1]] as [LocalXZ, LocalXZ, number][]).flatMap(([a, b, windows]) => {
  const F = face(a, b, INSIDE), m = F.length / 2;
  return [
    ...base(F, 0, F.length), ...LAYERS.map(([y0, y1, out, colour]) => bar(F, 0, F.length, y0, y1, out * 0.6, colour)), bar(F, 0, F.length, 13.5, 13.86, 0.14, CORNICE),
    ...(windows ? [...porchWindow(F, m), F.solid(box(m, 1.4, 8.1, 9.5), -0.05, 0.1, STONE), squareWindow(F, m, 8.2, 1, 1.2, 1, 2, SASH, GLASS, { out: 0.13, bar: 0.1 })] : []),
  ];
});

const rooflight = (o: LocalXZ[], y: number): RoofPart[] => {
  const c: LocalXZ = [o.reduce((n, p) => n + p[0], 0) / 4, o.reduce((n, p) => n + p[1], 0) / 4], top = o.map((p): LocalXZ => [c[0] + (p[0] - c[0]) * 0.7, c[1] + (p[1] - c[1]) * 0.7]);
  return [loft(o, y, o, y + 0.35, '#b9bcba'), loft(o, y + 0.35, top, y + 0.75, '#dfe4e4')];
};
const roofs: RoofPart[] = [
  ...PAVILIONS.flatMap((deg) => { const P = pavilion(deg); return rooflight([P(-2.1, -4), P(2.1, -4), P(2.1, -1.6), P(-2.1, -1.6)], 17.28); }),
  ...[22, 68, -22, -68, 113, -113].flatMap((d) => rooflight([polar(d - 3.6, 17.6), polar(d + 3.6, 17.6), polar(d + 3.6, 19), polar(d - 3.6, 19)], 17.28)),
  { type: 'block', outline: [at(-20.3, 0.3), at(-18.8, 0.3), at(-18.8, 2.7), at(-20.3, 2.7)], y: 17.2, height: 5.6, colour: '#9c8560' }, { type: 'block', outline: [at(-20.45, 0.15), at(-18.65, 0.15), at(-18.65, 2.85), at(-20.45, 2.85)], y: 22.5, height: 0.5, colour: FRIEZE },
];

export default {
  osm: 'w330718925',
  name: 'Convocation Hall',
  style: 'blank', wall: BRICK, roof: ROOF, trim: SASH, glass: GLASS,
  surface: 'brick', mortar: '#b39c70',
  roofParts: [
    ...porch(1), ...porch(-1), ...entablature, ...PAVILIONS.flatMap(pavilionFront),
    { type: 'cornice', parts: [DRUM_PART], height: 1.1, overhang: 0.2, colour: CORNICE }, { type: 'cornice', parts: [DRUM_PART], height: 0.8, overhang: 0.46, colour: CORNICE }, { type: 'cornice', parts: [DRUM_PART], height: 0.45, overhang: 0.68, colour: CORNICE },
    ...drum, ...backs, ...dome, ...oculus, ...roofs,
  ],
} satisfies BuildingProfile;
