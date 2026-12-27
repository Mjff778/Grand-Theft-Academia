import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { arch, twinRoofs } from './kit/baldwin-north-arch.ts';
import { about, bayOf, flat, lid, pier, square, TRIM, wing } from './kit/baldwin-north-end.ts';
import { BAY_76, NO_76, PAIR_78 as T } from './kit/baldwin-north-end-plan.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, CONCRETE, GLASS, IRON, nearOnly, range, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#864435', SEAM = '#69362b', TILES = '#5c6468', LINE = '#454c50', CREAM = '#b3ac98', SLATE = '#48504f', SIDE = '#4c3c33', P = T.porch, f = P.floor[1];
const h = halfHouse(NO_76, T.party, 1, { brick: RED, mortar: SEAM, frame: CREAM, sill: CREAM, surface: 'painted-brick', shade: '#3a221c' }), { K, X, slab, H } = h, wall = h.frontOf(0, T.end[1], T.wall), bay = bayOf(h, BAY_76);

const front = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => h.headed(S, p, q, y0, y1, { fill: CREAM, plate: CREAM, ring: '#7a4236', rail: 0.5, rise: 0.14, d: 0.06 }), D = { a0: 2.0, a1: 3.32, b: 1.5 };
  K.sash(h.frontOf(D.a0, D.a1, D.b), X(2.28), X(3.04), 7.92, 8.88, { frame: WHITE, sill: TRIM });
  return [
    ...lit(wall, X(0.4), X(1.16), 4.42, 6.14), ...lit(wall, X(2.92), X(3.74), 4.42, 6.14), ...lit(bay.mid, X(2.64), X(3.48), 1.34, 3.02), ...lit(bay.near, ...about(bay.near, 0.17), 1.34, 3.02), ...lit(bay.far, ...about(bay.far, 0.2), 1.34, 3.02),
    H(SLATE, ...[D.b, -1.2].flatMap((b): P3[] => [[D.a0, b, 7.5], [D.a1, b, 7.5], [D.a0, b, 9.05], [D.a1, b, 9.05]])), slab(D.a0 - 0.3, -1.8, D.a1 + 0.3, D.b + 0.35, 9.05, 9.24, TRIM), slab(D.a0 - 0.26, -1.8, D.a1 + 0.26, D.b + 0.3, 9.24, 9.3, '#4c5356'), h.on(h.frontOf(D.a0, D.a1, D.b), X(2.2), X(3.12), 7.84, 8.96, 0.02, WHITE), h.K.slates([[[X(D.a0), D.b - 0.004, 7.6], [X(D.a1), D.b - 0.004, 7.6], [X(D.a1), D.b - 0.004, 9.0], [X(D.a0), D.b - 0.004, 9.0]]], 0.18, '#363d3c'),
    K.course(bay.path, 0, 0.6, 0.05, '#5e4a42', 'painted-brick', '#46352f'), ...K.pipe(wall, X(5.1), 4.15, 6.65, WHITE, 0.2),
  ];
};
const door = (): RoofPart[] => {
  const F = wall.F, c = wall.s(X(0.96)), r = 0.42, y = 2.86, half = (q: number, y0: number): Pt[] => [[c + q, y0], ...range(9).map((i): Pt => [c + q * Math.cos((i * Math.PI) / 8), y + q * Math.sin((i * Math.PI) / 8)]), [c - q, y0]];
  return [
    F.solid(half(r + 0.13, f), -0.02, 0.05, CREAM), F.solid(half(r - 0.02, y), 0, 0.07, '#7b745e'), ...nearOnly(range(5).map((i) => { const t = ((i + 1) * Math.PI) / 6, u = [Math.cos(t), Math.sin(t)] as const, w = 0.012; return F.solid([[c + u[0] * 0.14 - u[1] * w, y + u[1] * 0.14 + u[0] * w], [c + u[0] * 0.14 + u[1] * w, y + u[1] * 0.14 - u[0] * w], [c + u[0] * 0.4 + u[1] * w, y + u[1] * 0.4 - u[0] * w], [c + u[0] * 0.4 - u[1] * w, y + u[1] * 0.4 + u[0] * w]], 0.05, 0.085, CREAM); })),
    ...K.door(wall, X(0.55), X(1.37), f, y, { frame: CREAM, leaf: '#26352c', knob: 'r' }), bar(F, c - r - 0.1, c + r + 0.1, y - 0.04, y + 0.05, 0.1, CREAM), ...nearOnly([...[[0.16, 0.46], [0.54, 0.84]].flatMap(([p, q]) => [[0.2, 0.85], [1.0, 1.95]].map(([u, v]) => bar(F, c - r + p! * 2 * r, c - r + q! * 2 * r, f + u!, f + v!, 0.095, '#1f2c25'))), h.on(wall, X(1.52), X(1.78), 1.55, 1.72, 0.12, CREAM)]),
  ];
};
const porch = (): RoofPart[] => {
  const b = 5.02, w = 5.5, iron = { pitch: 0.12, width: 0.016, thick: 0.02 };
  return [
    ...lid(h, { d0: 0, d1: w, edge: P.b, wall: T.wall, low: 3.78, high: 4.14, hip1: 0.5, tiles: '#5a5f62', line: '#45494b', trim: TRIM, fascia: 0.18, gutter: '#b9b8b0' }), slab(0, b - 0.09, w - 0.2, b + 0.09, 3.38, 3.6, TRIM), slab(w - 0.38, T.wall, w - 0.2, b, 3.38, 3.6, TRIM),
    ...pier(h, 0, b, 0.54, 2.42, '#584339', '#7c695e', '#8f877a'), H('#bcbbb4', ...([[0.24, 2.42], [0.17, 3.24]] as const).flatMap(([r, y]): P3[] => [[-r, b - r, y], [r, b - r, y], [r, b + r, y], [-r, b + r, y]])), slab(-0.25, b - 0.25, 0.25, b + 0.25, 3.24, 3.38, '#bcbbb4'),
    ...[1.95, 4.98].flatMap((d) => [...square(h, d, b, 0.95, 3.38, 0.085, '#bcbbb4'), slab(d - 0.15, b - 0.15, d + 0.15, b + 0.15, 0, 0.95, '#98938a')]), ...K.fence([[X(2.05), b, f], [X(4.88), b, f]], 1.12, IRON, iron), ...K.fence([[X(5.1), b, f], [X(5.1), T.wall + 0.1, f]], 1.12, IRON, iron),
    slab(0, T.wall - 0.05, 5.2, 5.1, 0, f - 0.04, '#6b5a51'), slab(0, T.wall - 0.05, 5.22, 5.13, f - 0.04, f, '#8e8a81'), ...K.flight(...h.span(0.36, 1.78), 5.13, f, 3, 0.3, CONCRETE), ...[0.34, 1.8].flatMap((d) => K.fence([[X(d), 5.05, f], [X(d), 5.95, 0.05]], 0.95, IRON, iron)), ...wing(h, 0, T.wall, 4.7, f, 2.35, 1.25, '#b9b8b0'),
  ];
};
const rear = (): RoofPart[] => {
  const B = T.block, L = T.low, N = h.backOf(B.d0, B.d1, B.b0), Q = h.backOf(B.d0, L.d1, L.b), q = { frame: WHITE, sill: '#9d988c' };
  for (const [y0, y1] of [[4.0, 5.5], [7.2, 8.7]] as const) { K.sash(N, X(0.9), X(1.9), y0, y1, q); K.sash(N, X(3.0), X(4.0), y0, y1, q); } K.sash(Q, X(0.7), X(1.9), 1.1, 2.4, { ...q, rail: 0, lights: 2 });
  return [...flat(h, B.d0, B.b0, B.d1, B.b1, B.top, '#4d5052', '#b0afa7'), ...flat(h, B.d0, L.b, L.d1, B.b0, L.top, '#55585a', '#8d8a82'), ...K.door(Q, X(3.1), X(4.0), 0.02, 2.1, { frame: WHITE, leaf: '#6b6a66' }), K.course(h.line([B.d1, T.side], [B.d1, B.b0]), 0, B.top - 0.12, 0.02, SIDE, 'brick', '#66544a'), K.course(h.line([B.d1, B.b0], [B.d0, B.b0]), L.top, B.top - 0.12, 0.02, '#8b8d8c', 'siding', '#707271')];
};
const yard = (): RoofPart[] => [
  K.paving(X(0.45), 6.0, X(1.75), 9.35, '#8f8b82'), ...wireFence(K, [[X(1.95), 9.0], [X(5.2), 9.0], [X(5.4), 5.6]], 1.05), ...wireFence(K, [[X(1.95), 9.0], [X(1.95), 6.2]], 1.05), ...[0, 1, 2].flatMap((i) => dustbin(K, X(2.5 + i * 0.72), 5.75, ['#1f2224', '#1f2224', '#26364a'][i])), K.bed(X(4.75), 6.3),
];

export default {
  osm: NO_76.osm, name: '76 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.96), T.wall), width: 0.75, height: 2.8, shape: 'rect' }],
  roofParts: [...front(), ...twinRoofs(h, { tiles: TILES, line: LINE, gutter: '#b9b8b0', side: SIDE, seam: '#66544a' }), ...arch(h), ...K.stack(X(5.05), -0.35, 0.5, 0.62, 8.6, 11.0, '#66503f', '#87776a', '#4b423b', 1), ...door(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
