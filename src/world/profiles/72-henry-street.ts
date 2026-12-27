import type { BuildingProfile } from '../appearance/profile.ts';
import { cedar } from './kit/baldwin-north-garden.ts';
import { carved, cuts } from './kit/baldwin-north-gables.ts';
import { GLASS, IRON, nearOnly, type P3, range, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { henryHouse, type HenryLook } from './kit/henry-west-bays.ts';
import { H72 as H, NO_72, WING_72 as W } from './kit/henry-west-plan.ts';
import { pickets } from './kit/spadina-willcocks-bays.ts';

const PAINT = '#959aa2', SEAM = '#888d96', WHITE = '#d3d4d3', INK = '#25272b', STONE = '#8f9298', CLAD = '#a3adb8';
const look: HenryLook = { brick: PAINT, mortar: SEAM, relief: '#858d99', kind: 'painted-brick', trim: WHITE, gutter: WHITE, tiles: '#54575b', line: '#44474b', frame: WHITE, sill: WHITE, base: '#868e9a' };
const h = henryHouse(NO_72, H, look), { K, X, H: hull, slab, hung, u } = h, c = h.c, F = hung.F, s = u(1, 0), G = { a: X(c), half: H.gable.half, y: H.gable.y, foot: H.gable.foot };
const high = [5.02, 6.88] as const, low = [1.55, 3.42] as const, arch = { rise: 0.16, fill: WHITE };

const crest = () => [
  ...carved(F, s, G, 0.2, [[0, 1.4], [0.28, 1.45], [0.55, 1.66], [0.78, 2.02], [0.9, 2.5], [0.84, 3.0]], -0.05, 0.02, WHITE), ...carved(F, s, G, 0.2, [[0.84, 3.0], [1.1, 3.12], [1.35, 3.3], [1.76, 3.36]], -0.05, 0.02, WHITE),
  ...cuts(F, s, G.y, [[0.1, 0.72, 0.1, 1.28, 0.05, 0.05], [0.34, 1.1, 0.5, 1.45, 0.05, 0.03], [0.62, 1.55, 0.85, 1.95, 0.05, 0.03], [0.95, 2.1, 1.1, 2.6, 0.05, 0.03], [1.22, 2.6, 1.4, 2.95, 0.05, 0.03]], '#a9adb2', 0.03),
  ...h.bracket(0.98, 7.05, 1.68, 8.12, 0.3, WHITE), ...h.holes([[1.08, 7.62, 0.06], [1.2, 7.86, 0.07], [1.42, 8.0, 0.06]], '#5d636c'), ...h.spindles(1.0, 1.5, 8.08, 8.3, WHITE, 3),
];
const awning = () => {
  const c0 = 1.15, w = 0.62, y0 = 3.42, tall = 0.88, out = 0.72, at = (t: number, v: number, g = 0): P3 => { const r = Math.cos(v), q = Math.sin(v); return [c0 - (w + g) * Math.cos(t) * r, H.wall + 0.05 + (out + g) * Math.sin(t) * r, y0 + (tall + g) * q]; };
  const ring = (g: number, v: number) => range(9).map((i) => at((i * Math.PI) / 8, v, g));
  return [hull(INK, ...[0, 0.45, 0.9, 1.3].flatMap((v) => ring(0, v)), ...ring(0, 0).map(([d, b, y]): P3 => [d, b, y - 0.14])), ...nearOnly([...range(7).flatMap((i) => range(3).map((j) => { const t = ((i + 1) * Math.PI) / 8, e = 0.035; return hull('#c9cac8', at(t - e, j * 0.45, 0.012), at(t + e, j * 0.45, 0.012), at(t - e, (j + 1) * 0.45, 0.012), at(t + e, (j + 1) * 0.45, 0.012), at(t, j * 0.45, -0.04)); })), ...range(8).map((i) => { const p = at((i * Math.PI) / 8, 0, 0.012), q = at(((i + 1) * Math.PI) / 8, 0, 0.012); return hull('#c9cac8', p, q, [p[0], p[1], p[2] - 0.03], [q[0], q[1], q[2] - 0.03], at(((i + 0.5) * Math.PI) / 8, 0, -0.04)); })])];
};
const back = () => {
  h.rear(W.b, [[1.3, 4.6, 6.2], [3.9, 4.6, 6.2]]); h.rear(W.shed, [[1.2, 1.2, 2.4, 1.0], [2.6, 1.2, 2.4, 1.0]]); h.side(W.d1, [[-10.4, 4.7, 6.3], [-7.2, 4.7, 6.3], [-9, 1.5, 3.1]]); h.side(H.end, [[-2.6, 4.9, 6.5], [1.2, 7.9, 9.4, 0.6], [1.8, 1.6, 3.3, 0.7]]);
  return [
    ...h.flat(W.d0, W.b, W.d1, -4.3, W.top, '#4f4744', WHITE, 0.2), h.coat(W.d0, W.b, W.d1, W.b + 0.6, 3.1, W.top - 0.1, CLAD, 'siding', '#929ca8'), ...h.flat(W.d0, W.shed, W.d1, W.b, W.low, '#a9aaa8', WHITE, 0.08), h.coat(W.d0, W.shed, W.d1, W.b, 0, W.low - 0.1, CLAD, 'siding', '#929ca8'),
    ...K.fence([[X(W.d0 + 0.1), W.b, W.low], [X(W.d0 + 0.1), W.shed + 0.1, W.low], [X(W.d1 - 0.1), W.shed + 0.1, W.low], [X(W.d1 - 0.1), W.b, W.low]], 0.9, WHITE, { pitch: 0.2, width: 0.04 }), ...K.door(K.lift(h.backOf(0, H.end, W.shed), 0.09), X(4.0), X(4.9), 0.1, 2.2, { frame: WHITE, leaf: '#5b626b', panes: [[0.15, 0.4, 0.85, 0.92]] }),
  ];
};
const bench = () => { const a0 = X(4.9), a1 = X(3.1), b = 8.1; return [...[0, 0.14, 0.28].map((t) => K.slab(a0, b + t, a1, b + t + 0.1, 0.43, 0.47, WHITE)), ...[0.6, 0.76].map((y) => K.slab(a0, b - 0.07, a1, b - 0.03, y, y + 0.1, WHITE)), ...[a0 + 0.12, a1 - 0.12].flatMap((a) => [K.slab(a - 0.03, b - 0.08, a + 0.03, b - 0.02, 0, 0.86, IRON), K.slab(a - 0.03, b + 0.32, a + 0.03, b + 0.38, 0, 0.44, IRON)])]; };

export default {
  osm: NO_72.osm, name: '72 Henry Street', style: 'blank', wall: PAINT, roof: look.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.15), width: 1.0, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...h.walls([[4.1, 4.18], [7.3, 7.38]]), ...h.pane(h.mid, X(c - 0.48), X(c + 0.48), high, arch), ...h.pane(h.mid, X(c - 0.48), X(c + 0.48), low, arch), ...[h.near, h.far].flatMap((q) => [...h.slant(q, 0.52, high, arch), ...h.slant(q, 0.52, low, arch)]), ...h.pane(h.entry, X(0.72), X(1.58), [5.0, 6.8], arch),
    ...h.roof({ ends: [true, true], deep: 0.34 }), ...crest(), ...K.arched(h.attic, X(c), 8.32, 0.72, 1.2, { frame: WHITE, ring: PAINT, sill: WHITE }), ...awning(),
    ...h.door(0.64, 1.66, 3.32, INK, { frame: WHITE, panes: [[0.32, 0.42, 0.68, 0.88]], light: 0.28 }), K.on(h.entry, X(0.52), X(0.26), 2.56, 2.76, 0.04, '#dcdcd8'), ...houseNumber(h.entry.F, h.entry.s(X(0.39)), 2.6, 0.12, '72', '#2b2d30', 0.045), K.on(h.entry, X(0.5), X(0.28), 2.12, 2.42, 0.12, INK),
    K.on(h.entry, X(1.98), X(1.82), 2.55, 2.95, 0.18, INK), ...h.steps(0.55, 1.75, 0.95, 5, 0.28, STONE, '#a5a8ac'), ...[0.6, 1.7].flatMap((d) => h.banister(d, 0.95, 5, 0.28, IRON)), ...back(), ...K.pipe(h.entry, X(0.12), 0.3, 7.6, WHITE, 0.2),
    K.paving(X(0.6), 6.7, X(1.7), 11.85, '#8d8983'), K.paving(X(2.4), 7.5, X(6.0), 10.4, '#93796a', 0.105), ...bench(), ...pickets(K, [[X(1.85), 11.95], [X(4.6), 11.95]], 0.95, IRON), ...pickets(K, [[X(0.35), 11.95], [X(0.35), 7.4]], 0.95, IRON), ...cedar(K, X(3.0), 10.9, 0.55, 2.3, 721), ...cedar(K, X(2.05), 5.2, 0.2, 1.7, 722), ...shrub(K, X(3.9), 11.1, 0.6, 0.8, 723), ...shrub(K, X(5.8), 6.6, 0.6, 0.9, 724),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
