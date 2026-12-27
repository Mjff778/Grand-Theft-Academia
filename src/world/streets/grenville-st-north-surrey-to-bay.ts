import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { fineNear, shade } from '../profiles/kit/facade-pieces.ts';
import { glazing, quad, type Field } from '../profiles/kit/glass-walls.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { nearOnly } from '../profiles/kit/near-only.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { at, PLAN, TOP } from '../profiles/kit/womens-college-plan.ts';

const STONE = '#a19b94';
const METAL = '#b3b7b7';
const FRAME = '#59625f';
const GLASS = '#8ba3a4';
const CLEAR = '#465659';
const LOUVRE = '#3b4043';
const CANOPY = '#9b9e9f';
const SOFFIT = '#6c6f70';
const PINK = '#8e1f45', PINK_PALE = '#b24a75', STEEL = '#3f3a3e';
const WHITE = '#e6e8e8';
const CONCRETE = '#a7a49c';
const ETCHED = '#748a8c';
const SEDUM = '#7d7350';

const { west, mid, east, north, inner, south, atrium, atriumSouth, tower, wing, box, foot, core } = PLAN;
const INSIDE = at(1, 0);
interface Face { F: WallFrame; u: (v: number) => number }
const face = (a0: number, b0: number, a1: number, b1: number, inside = INSIDE): Face => {
  const along = a0 === a1 ? [b0, b1] : [a0, a1], d = along[1]! > along[0]! ? 1 : -1;
  return { F: wallFrame(at(a0, b0), at(a1, b1), inside), u: (v) => (v - along[0]!) * d };
};
const GROSVENOR = face(east, north, west, north), LANE = face(east, south, east, north), GRENVILLE = face(mid, south, east, south);
const IN_BLOCK = at(-20, -20), IN_SLAB = at(20, 10);
const BLOCK_W = face(west, north, west, inner, IN_BLOCK), BLOCK_S = face(west, inner, mid, inner, IN_BLOCK), SLAB_W = face(mid, core[3], mid, south, IN_SLAB);
const HALL_W = face(atrium, inner, atrium, tower[2]), CORE_W = face(core[0], core[2], core[0], core[3], IN_SLAB), CORE_S = face(core[0], core[3], core[1], core[3], at(4, 0)), CORE_N = face(core[1], core[2], core[0], core[2], at(4, 0)), CORE_E = face(core[1], core[3], core[1], core[2], at(4, 0));
const WING_W = face(wing[0], tower[3], wing[0], box[2]), WING_S = face(box[1], wing[1], mid, wing[1]);
const BOX_W = face(box[0], box[2], box[0], box[3], at(-30, 35)), BOX_S = face(box[0], box[3], box[1], box[3], at(-30, 35)), BOX_N = face(wing[0], box[2], box[0], box[2], at(-30, 35)), BOX_E = face(box[1], box[3], box[1], foot[1], at(-30, 35));
const FOOT_W = face(foot[0], box[2], foot[0], foot[1], at(-30, 35)), FOOT_S = face(foot[0], foot[1], box[1], foot[1], at(-30, 35));

const BAND = 1.6, STEP = 4.45, FIRST = 12.4;
const sill = (k: number): number => FIRST + k * STEP;
const CURTAIN = { y0: 25.9, y1: 39.2 };
const span = (f: Face, p: number, q: number, y0: number, y1: number): Field => { const s = [f.u(p), f.u(q)].sort((m, n) => m - n); return { s0: s[0]!, s1: s[1]!, y0, y1 }; };
const mixed = (seed: number) => (c: number, r: number): boolean => ((c * 7 + r * 11 + seed * 5 + Math.floor(c / 3) * 4) % 9) < 4;
const ribbon = (f: Face, p: number, q: number, y: number, seed: number, h = BAND): RoofPart[] =>
  glazing(f.F, span(f, p, q, y, y + h), Math.max(1, Math.round(Math.abs(q - p) / 1.45)), 1, FRAME, GLASS, { second: CLEAR, dark: mixed(seed), bar: 0.07 });
const curtain = (f: Face, p: number, q: number, y0: number = CURTAIN.y0, y1: number = CURTAIN.y1, pane = 2.9): RoofPart[] =>
  glazing(f.F, span(f, p, q, y0, y1), Math.max(1, Math.round(Math.abs(q - p) / pane)), Math.round((y1 - y0) / 2.22), FRAME, GLASS, { second: '#6f8a8e', dark: (_, r) => r % 2 === 1, bar: 0.1 });
const glassWall = (f: Face, p: number, q: number, y0: number, y1: number, rows: number, seed = 1): RoofPart[] =>
  glazing(f.F, span(f, p, q, y0, y1), Math.max(1, Math.round(Math.abs(q - p) / 1.6)), rows, FRAME, '#7d9697', { second: '#516467', dark: (c, r) => r % 3 === 2 || mixed(seed)(c, r), bar: 0.07 });
const louvre = (f: Face, p: number, q: number, y0: number, y1: number): RoofPart[] => {
  const s = span(f, p, q, y0, y1), n = Math.max(1, Math.round((s.s1 - s.s0) / 3));
  return [shade(f.F, s.s0, s.s1, y0, y1, LOUVRE, 0.1), ...Array.from({ length: n - 1 }, (_, i) => s.s0 + ((i + 1) * (s.s1 - s.s0)) / n).map((x) => f.F.slab(x - 0.05, x + 0.05, 0, 0.16, y0, y1 - y0, METAL))];
};
const slab = (f: Face, p: number, q: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart => { const s = span(f, p, q, y0, y1); return f.F.slab(s.s0, s.s1, t0, t1, y0, y1 - y0, colour); };

const womens = (f: Face, s: number, y: number, size: number, colour: string, opts: { t?: number; deep?: number } = {}): RoofPart[] => {
  const { t = 0.1, deep = 0.25 } = opts, h = 0.1 * size;
  const stroke = (x0: number, y0: number, x1: number, y1: number): RoofPart => {
    const l = Math.hypot(x1 - x0, y1 - y0), du = ((x1 - x0) / l) * h, dv = ((y1 - y0) / l) * h;
    return { type: 'crystal', colour, corners: [t, t + deep].flatMap((o) => [[x0 - dv, y0 + du], [x1 - dv, y1 + du], [x1 + dv, y1 - du], [x0 + dv, y0 - du]].map(([p, q]) => f.F.at3(p!, o, q!))) };
  };
  const W = 1.1 * size, omen = s + W + 0.2 * size, after = omen + textWidth('OMEN', size) + 0.18 * size;
  return [
    ...([[0, 1, 0.25, 0], [0.25, 0, 0.55, 0.85], [0.55, 0.85, 0.85, 0], [0.85, 0, 1.1, 1]] as const).map(([a, b, c, d]) => stroke(s + a * size, y + b * size, s + c * size, y + d * size)),
    ...lettering(f.F, omen, y, size, 'OMEN', colour, { bold: 0.2, t, deep }),
    stroke(after + 0.05 * size, y + 1.0 * size, after, y + 0.72 * size),
    ...lettering(f.F, after + 0.22 * size, y, size, 'S', colour, { bold: 0.2, t, deep }),
  ];
};

const grosvenor: RoofPart[] = [
  ...[0, 1, 2].flatMap((k) => ribbon(GROSVENOR, west, 38.4, sill(k), k)),
  ...curtain(GROSVENOR, west, 38.2),
  ...([[-31.6, -21.6], [-14.5, -7.6], [-4.2, 2], [7, 19.5], [31.8, 36.8]] as const).flatMap(([p, q]) => louvre(GROSVENOR, p, q, 41.4, 43.6)),
  ...([[6.9, 12.4], [-1.2, 4.6], [-10, -4], [-19.5, -13.5]] as const).flatMap(([p, q], i) => glassWall(GROSVENOR, p, q, 2.2, 9.2, 5, i + 1)),
  ...([[34.7, 37.8], [24.9, 31.2], [14.9, 21.4], [-29.4, -23.1]] as const).flatMap(([p, q], i) => glassWall(GROSVENOR, p, q, 7.1, 9.1, 1, i)),
  ...([[24.9, 31.2], [14.9, 21.4], [-29.5, -23.1]] as const).flatMap(([p, q], i) => glassWall(GROSVENOR, p, q, 2.2, 4.75, 2, i)),
  shade(GROSVENOR.F, GROSVENOR.u(37.8), GROSVENOR.u(34.5), 0.05, 3.7, '#383d3f'), ...glazing(GROSVENOR.F, span(GROSVENOR, 34.7, 37.6, 0.1, 2.9), 3, 1, '#b5b9b8', CLEAR, { out: 0.14 }),
  ...glassWall(GROSVENOR, west, -33.0, 0.2, 9.2, 5), ...glazing(GROSVENOR.F, span(GROSVENOR, -36.2, -33.1, 0.1, 2.9), 3, 1, '#b5b9b8', CLEAR, { out: 0.18 }),
  slab(GROSVENOR, 12.8, east, 0, 2.95, 5.55, 6.5, CANOPY), slab(GROSVENOR, 12.9, east - 0.1, 0, 2.85, 5.5, 5.56, SOFFIT),
  slab(GROSVENOR, west, -21.2, 0, 2.95, 5.55, 6.5, CANOPY), slab(GROSVENOR, west, -21.3, 0, 2.85, 5.5, 5.56, SOFFIT),
];

const lane: RoofPart[] = [
  ...[0, 1, 2, 3, 4].flatMap((k) => ribbon(LANE, -32, south, sill(k), k + 3)),
  ...glazing(LANE.F, span(LANE, -31, south, 34.9, 39.2), 25, 2, FRAME, GLASS, { second: CLEAR, dark: mixed(5), bar: 0.09 }),
  ...louvre(LANE, 10, 37, 39.6, 42.2), ...louvre(LANE, 22, 37, 45.2, 47.6), ...louvre(LANE, -28, -12, 41, 43.4),
  ...womens(LANE, LANE.u(40.6), 42.9, 1.9, WHITE),
  ...ribbon(LANE, -30, 10, 7.6, 9, 1.5), ...[-24, -8, 14, 30].map((b) => shade(LANE.F, LANE.u(b + 1.1), LANE.u(b), 0.05, 2.3, '#8d8c87')),
];

const grenville: RoofPart[] = [
  ...[0, 1, 2].flatMap((k) => [...ribbon(GRENVILLE, mid, 16.2, sill(k), k), ...ribbon(GRENVILLE, k === 2 ? 31.4 : 30.4, east, sill(k), k + 4)]),
  ...ribbon(GRENVILLE, 30.4, 38.6, 7.9, 2), ...curtain(GRENVILLE, mid, 16.2), ...glazing(GRENVILLE.F, span(GRENVILLE, 35.5, east, 34.9, 39.2), 3, 2, FRAME, GLASS, { second: CLEAR, dark: mixed(5), bar: 0.09 }),
  ...louvre(GRENVILLE, 4.5, 16.5, 41.2, 43.6), ...louvre(GRENVILLE, 28.3, 34.8, 40.4, 43), ...louvre(GRENVILLE, 29.4, 32.4, 44.4, 47.4),
  ...glassWall(GRENVILLE, 4.1, 8.2, 7.3, 11, 3), ...glassWall(GRENVILLE, 10.9, 16.2, 7.3, 11, 3, 2), ...glassWall(GRENVILLE, 4.5, 8.3, 0.2, 4.6, 4, 3), ...glassWall(GRENVILLE, 10.9, 16.2, 2.9, 4.9, 2, 4),
  shade(GRENVILLE.F, GRENVILLE.u(9.6), GRENVILLE.u(17.2), 2.25, 2.7, '#7b7a6e', 0.12), shade(GRENVILLE.F, GRENVILLE.u(9.7), GRENVILLE.u(12.9), 0.05, 2.25), shade(GRENVILLE.F, GRENVILLE.u(14), GRENVILLE.u(17), 0.05, 2.25),
  ...[17.9, 19.6, 30.6].map((a) => shade(GRENVILLE.F, GRENVILLE.u(a), GRENVILLE.u(a + 1), 0.05, 2.35, '#8d8c87')),
  shade(GRENVILLE.F, GRENVILLE.u(32.6), GRENVILLE.u(38.2), 0.05, 4.3, '#4a4a48'), slab(GRENVILLE, 33.4, 36.2, 0, 0.1, 4.45, 5.0, '#c9b35a'), ...louvre(GRENVILLE, 27.6, 29.2, 5.1, 5.9),
];

const forecourt: RoofPart[] = [
  ...curtain(BLOCK_W, north, -26.3), ...[0, 1, 2].flatMap((k) => ribbon(BLOCK_W, north, -26.3, sill(k), k)), ...glassWall(BLOCK_W, north, -26.3, 6.7, 9.2, 2), ...glassWall(BLOCK_W, north, -27.5, 0.2, 4.8, 3),
  ...glassWall(BLOCK_W, -9.3, inner, 0.3, 25.9, 11, 4), ...curtain(BLOCK_W, -9.3, inner, CURTAIN.y0, CURTAIN.y1, 1.95),
  slab(BLOCK_W, north, -8.5, 0, 2.3, 5.55, 6.5, CANOPY), slab(BLOCK_W, north, -8.6, 0, 2.2, 5.5, 5.56, SOFFIT),
  ...curtain(BLOCK_S, west, 1.5, 25.9, 38.2), ...louvre(BLOCK_S, -24, 1.4, 38.3, 40.8), ...ribbon(BLOCK_S, -28, -8, sill(2), 1), ...ribbon(BLOCK_S, -28, 1.4, sill(1) + 0.1, 2),
  ...glassWall(HALL_W, inner, tower[2], 7.0, 15.6, 5, 2), ...glassWall(HALL_W, inner, tower[2], 3.7, 5.9, 2), ...glazing(HALL_W.F, span(HALL_W, -4.6, 8.6, 0.1, 2.9), 8, 1, '#b5b9b8', CLEAR, { out: 0.16 }), slab(HALL_W, -4.8, 8.8, 0, 0.3, 2.9, 3.6, '#8f9493'),
  slab(CORE_W, core[2], core[3], -0.1, 0.09, 39, TOP.core, STONE), ...glazing(CORE_W.F, span(CORE_W, -0.9, 3.5, 25.2, 39.5), 2, 6, FRAME, GLASS, { second: '#6f8a8e', dark: (c, r) => (c + r) % 3 === 0 }), ...[CORE_N, CORE_S, CORE_E].map((f): RoofPart => f.F.slab(0, f.F.length, -0.05, 0.07, 45.6, TOP.core - 45.6, STONE)),
  ...curtain(SLAB_W, 10.2, south, 25.9, 38.5), ...louvre(SLAB_W, 10.4, 37.7, 38.7, 41.2), ...ribbon(SLAB_W, 14, south, sill(2), 2), ...ribbon(SLAB_W, 14.5, south, sill(1), 5), ...curtain(SLAB_W, core[3], 10.1, 16.2, 49.4, 1.7), ...ribbon(SLAB_W, 39.4, south, sill(0), 1),
  ...womens(SLAB_W, SLAB_W.u(23.6), 45.6, 2.0, WHITE),
];

const PINK_PALE_ROWS = (_: number, r: number): boolean => r >= 5;
const pink = (f: Face, p: number, q: number, cols: number): RoofPart[] => glazing(f.F, span(f, p, q, TOP.boxFoot + 0.1, TOP.box - 0.05), cols, 7, STEEL, PINK, { second: PINK_PALE, dark: PINK_PALE_ROWS, out: 0.14, bar: 0.09 });
const wings: RoofPart[] = [
  ...glassWall(WING_W, tower[3], box[2], 0.9, 12.3, 8), slab(WING_W, tower[3], box[2], 0, 0.2, 0, 0.9, CONCRETE),
  ...glassWall(WING_S, box[1], -4, 2.3, 12.3, 8, 3), slab(WING_S, box[1], -4, 0, 0.45, 0, 2.3, CONCRETE),
  ...glassWall(WING_S, -4, mid, 6.2, 12.3, 5, 2), ...glazing(WING_S.F, span(WING_S, -3.7, mid - 0.2, 1.5, 5.1), 4, 2, '#8e9493', CLEAR), slab(WING_S, -3.8, -3.2, 0, 2.9, 0, 2.7, CONCRETE),
  ...[0, 1, 2, 3, 4, 5, 6].map((k) => slab(WING_S, -3.2, mid - 0.1, 0, 2.9 - k * 0.28, 0, 0.2 * (k + 1), k === 6 ? CONCRETE : '#c79a35')),
  ...pink(BOX_W, box[2], box[3], 5), ...pink(BOX_S, box[0], box[1], 4), ...pink(BOX_N, wing[0] - 0.1, box[0], 4), ...pink(BOX_E, box[3], foot[1], 1),
  { type: 'block', outline: quad(at, box[0] - 0.16, box[1] + 0.1, box[2] - 0.1, box[3] + 0.16), y: TOP.box - 0.05, height: 0.18, colour: STEEL },
  ...glassWall(FOOT_W, box[2], foot[1], 0.9, 5.15, 3), ...glassWall(FOOT_S, foot[0], box[1], 1.9, 5.15, 2), slab(FOOT_W, box[2], foot[1], 0, 0.2, 0, 0.9, CONCRETE), slab(FOOT_S, foot[0], box[1], 0, 0.2, 0, 1.9, CONCRETE),
];
const etched: RoofPart[] = [
  ...womens(WING_W, WING_W.u(21.2), 1.4, 1.7, ETCHED, { t: 0.14, deep: 0.05 }),
  ...lettering(FOOT_S.F, 0.9, 2.5, 1.55, 'COLLEGE', ETCHED, { t: 0.14, deep: 0.05, bold: 0.13 }), ...lettering(WING_S.F, 1.2, 2.9, 1.75, 'HOSPITAL', ETCHED, { t: 0.14, deep: 0.05, bold: 0.13 }),
];

const roofs: RoofPart[] = [
  { type: 'block', outline: quad(at, -24, -3.5, -26.5, -17.5), y: TOP.block, height: 0.15, colour: SEDUM },
  { type: 'block', outline: quad(at, -24.8, -1, 16.8, 37.4), y: TOP.wing, height: 0.15, colour: SEDUM },
  { type: 'block', outline: quad(at, -27.5, 1.4, -3.6, 8.2), y: TOP.atrium, height: 0.15, colour: SEDUM },
  ...[-24.4, -20, -15.6, -11.2, -6.8, -2.4].map((a): RoofPart => ({ type: 'block', outline: quad(at, a - 0.8, a + 0.8, -2.6, 7.4), y: TOP.atrium, height: 0.7, colour: '#6f8588' })),
  ...[18.5, 25.5, 32.5].map((a): RoofPart => ({ type: 'block', outline: quad(at, a - 2.8, a + 2.8, -29.5, -23.5), y: TOP.yard, height: 3.6, colour: '#8f9290' })),
  { type: 'block', outline: quad(at, 17, 34, -19, -13), y: TOP.yard, height: 1.8, colour: '#a9acab' },
  ...[-3.5, 2.2, 8].map((b): RoofPart => ({ type: 'crystal', colour: '#aeb3b3', corners: [[-34.8, 11.2], [-44.5, TOP.canopy]].flatMap(([a, y]) => [b - 0.07, b + 0.07].flatMap((v) => [0, 0.14].map((d) => { const p = at(a!, v); return [p[0], y! + d, p[1]] as const; }))) })),
];

const entries: StreetEntry[] = [
  {
    osm: 'w61760233', archetype: 'tower', front: at(32, south), note: "76 Grenville Street, Women's College Hospital",
    wall: STONE, roof: '#c4c4bf', trim: METAL, glass: CLEAR, material: 'stone',
    bands: [
      { to: CURTAIN.y1, material: 'stone', colour: STONE, mortar: '#86817b', window: 'none' },
      { material: 'panel', colour: METAL, mortar: '#8f9494', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    parts: [...fineNear([...grosvenor, ...lane, ...grenville, ...forecourt, ...wings]), ...nearOnly(etched), ...roofs],
  },
];

export default entries;
