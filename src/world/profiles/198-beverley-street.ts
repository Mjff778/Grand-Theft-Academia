import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { gable, turned } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { foliage, hipped, ledge, row, scrolled, voussoirs } from './kit/beverley-south-pieces.ts';
import { H198 as H, NO_198 } from './kit/beverley-south-plan.ts';
import { EARTH, yards } from './kit/beverley-west-pieces.ts';
import { archway } from './kit/ross-gables.ts';
import { lit, peak } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#88523f', SEAM = '#784937', RUBBLE = '#84705f', JOINT = '#6d5c4e', PALE = '#978372', GREEN = '#33423f', TILES = '#4b4c50', LINE = '#3e3f43', CONE = '#8a5447', CONE_LINE = '#6f4238', COPPER = '#5f8c78', CLAY = '#8c5540', SCALE = '#925445';
const K = houseKit(NO_198, { brick: BRICK, mortar: SEAM, frame: GREEN, sill: PALE, shade: '#54291d' }), { slab, hull } = K, { a0, a1, wall: w, back, roof: R, cross: X, turret: T, gable: G, way: Y, floor: f } = H;
const F = K.lift(K.front(a0, a1, w), 0.03), N = K.lift(K.east(a1, back, w), 0.03), S = K.lift(K.west(a0, back, w), 0.03), mid = -64.8;
const ring = (r: number): AB[] => range(13).map((i) => { const t = ((i * 30 - 185) * Math.PI) / 180; return [T.a + r * Math.sin(t), T.b + r * Math.cos(t)]; });

const roof = (): RoofPart[] => [
  ...hipped(K, { a0: R.a0, a1: R.a1, b0: R.b0, b1: R.b1, y: R.y, ridge: { a: R.a, b0: R.r0, b1: R.r1, y: R.top } }, TILES, LINE, GREEN, '#4a5854', 0.18), ...K.pitched('a', X.b, X.b - X.half, X.b + X.half, a0 - 0.35, a1 + 0.35, X.y, X.foot, TILES, LINE, { thick: 0.14, pitch: 0.2 }),
  ...([[a0, -1], [a1, 1]] as const).flatMap(([a, k]) => [...peak(K, k > 0 ? [a, X.b + X.half] : [a, X.b - X.half], k > 0 ? [a, X.b - X.half] : [a, X.b + X.half], { at: X.b, half: X.half, foot: X.foot, y: X.y }, H.eave - 0.05, BRICK, 'brick', SEAM, 0.01), ...([-1, 1] as const).map((j) => hull(GREEN, ...[a + k * 0.35, a + k * 0.41].flatMap((v): P3[] => [[v, X.b + j * X.half, X.foot], [v, X.b, X.y], [v, X.b + j * X.half, X.foot - 0.22], [v, X.b, X.y - 0.25]])))]),
  ...gable(K, G, w, H.eave + 0.2, [mid - 0.2, a1], { front: [-4.0, 7.95], back: [-12, 7.95], ridge: [X.b, X.y] }, TILES, LINE, 0.62, 0.16), hull(SCALE, ...[1.62, w - 0.1].flatMap((b): P3[] => [[-64.7, b, 8.12], [-60.1, b, 8.12], [G.a, b, G.y - 0.2]])), ...peak(K, [-65.0, 1.62], [-59.8, 1.62], { at: G.a, half: G.half, foot: G.foot, y: G.y }, 8.14, SCALE, 'fishscale', '#83402f', 0.01),
  ...K.barge(G.a - G.half, G.a + G.half, G.foot + 0.03, [G.a, G.y + 0.04], w + 0.68, GREEN, 0.3, 0.1), ...K.barge(G.a - G.half + 0.1, G.a + G.half - 0.1, G.foot - 0.22, [G.a, G.y - 0.36], w + 0.56, '#445551', 0.12, 0.08),
  ...nearOnly([[-3.4, -63.9], [-6.0, -63.4]].map(([b, a]) => slab(a!, b!, a! + 0.4, b! + 0.4, 9.4, 11.6, '#9b9c9a'))), hull('#c3c7ca', [-69.6, -6.4, 10.25], [-67.9, -6.4, 10.25], [-69.6, -4.9, 8.7], [-67.9, -4.9, 8.7], [-69.6, -6.4, 10.1], [-67.9, -4.9, 8.5]), ...K.stack(a1 - 0.45, -11.4, 0.6, 0.8, 7.9, 13.2, '#844f3e', '#714235', '#844f3e', 2),
];
const turret = (): RoofPart[] => {
  const q = ring(T.r), Q = (i: number): Side => K.lift({ F: K.side(q[i]!, q[i + 1]!).F, s: (x) => x }, 0.03), band = (y0: number, y1: number, out: number, colour = PALE): RoofPart => K.course(q, y0, y1, out, colour), cone = (r0: number, y0: number, r1: number, y1: number, colour: string): RoofPart => hull(colour, ...[[r0, y0], [r1, y1]].flatMap(([r, y]) => ring(r!).slice(0, 12).map(([a, b]): P3 => [a, b, y!])));
  for (const i of [3, 4, 6, 7]) { const s = Q(i), m = s.F.length / 2; K.sash(s, m - 0.27, m + 0.27, 8.35, 9.6, { sill: false }); K.sash(s, m - 0.27, m + 0.27, 5.02, 6.3, { sill: false, rail: 0 }); K.sash(s, m - 0.27, m + 0.27, 6.62, 7.08, { sill: false, rail: 0 }); }
  const C = [[1.9, 10.2], [1.42, 11.3], [0.24, 14.5]] as const;
  return [
    K.course(q, T.foot, T.top, 0, BRICK, 'brick', SEAM, { depth: 0.3 }), hull('#6b3a2a', ...ring(T.r - 0.25).slice(0, 12).flatMap(([a, b]): P3[] => [[a, b, T.foot], [a, b, T.top]])), band(7.12, 7.28, 0.07), band(6.32, 6.48, 0.07), band(4.72, 4.9, 0.08), band(4.06, 4.24, 0.12), band(8.08, 8.2, 0.05, CLAY),
    ...turned(K, T.a, T.b, [[3.42, 0.5], [3.62, 1.0], [3.86, 1.3], [4.08, 1.42]], CLAY, 14), ...range(5).flatMap((i) => { const s = K.lift({ F: K.side(ring(1.36)[i + 3]!, ring(1.36)[i + 4]!).F, s: (x) => x }, 0); return foliage(s.F, s.F.length / 2, 3.8, s.F.length, 0.28, '#b56a45', '#6f3a24', 0.05, () => true, 30 + i); }),
    ...turned(K, T.a, T.b, [[9.66, 1.36], [9.78, 1.42], [9.96, 1.5], [10.08, 1.82], [10.2, 1.88]], GREEN, 14), ...cone2(),
  ];
  function cone2(): RoofPart[] {
    const quads = C.slice(1).flatMap(([r1, y1], i) => { const [r0, y0] = C[i]!, lo = ring(r0), hi = ring(r1); return range(12).map((j): P3[] => [[...lo[j]!, y0], [...lo[j + 1]!, y0], [...hi[j + 1]!, y1], [...hi[j]!, y1]]); });
    return [...C.slice(1).map(([r1, y1], i) => cone(C[i]![0], C[i]![1], r1, y1, CONE)), K.slates(quads, 0.17, CONE_LINE), ...turned(K, T.a, T.b, [[14.45, 0.27], [14.62, 0.2], [15.4, 0.1], [15.48, 0.16], [15.6, 0.05], [16.3, 0.015]], COPPER, 8)];
  }
};
const base = (): RoofPart[] => {
  const E = K.lift(K.front(a0, a1, w), 0.1), arches = [{ c: -68.7, r: 0.86 }, { c: -66.35, r: 0.86 }] as const, spring = 2.05, wide = (p: number, q: number, y0: number, y1: number, out = 0.1): RoofPart => K.block4(p, w - 0.36, q, w + out, y0, y1, RUBBLE, 'rough-stone', JOINT), D = K.lift(K.front(Y.a0, Y.a1, Y.b), 0.03);
  K.sash(F, -64.05, -63.2, 0.06, 0.5, { rail: 0, sill: false, tint: '#8d8466' }); K.sash(F, -62.7, -61.85, 0.06, 0.5, { rail: 0, sill: false, tint: '#8d8466' });
  return [
    wide(a0 - 0.06, -69.56, 0, spring), wide(-69.56, -67.84, 0, 1.25), slab(-69.6, w - 0.36, -67.8, w + 0.16, 1.2, 1.32, PALE), wide(-67.84, -67.21, 0, spring), wide(-65.49, mid, 0, spring), ...[[a0 - 0.1, -69.5], [-67.9, -67.15], [-65.55, mid + 0.05]].map(([p, q]) => slab(p!, w - 0.36, q!, w + 0.19, spring - 0.16, spring + 0.04, PALE)),
    ...arches.flatMap(({ c, r }) => [...archway(E.F, E.s(c) - r, E.s(c) + r, spring, spring + r + 0.05, BRICK, -0.46, -0.07), ...voussoirs(E.F, E.s(c), r * 2, spring, r, [RUBBLE, BRICK], 0.46, 0.03, 11)]), K.block4(a0, w - 0.36, Y.a1 + 0.05, w + 0.02, spring + 0.86, Y.clear + 0.05, BRICK, 'brick', SEAM), ...[[a0, -69.56], [-67.84, -67.21], [-65.49, Y.a1 + 0.05]].map(([p, q]) => K.block4(p!, w - 0.36, q!, w + 0.02, spring, spring + 0.9, BRICK, 'brick', SEAM)),
    K.course([[mid, w], [a1, w], [a1, -4]], 0, 1.12, 0.09, RUBBLE, 'rough-stone', JOINT), K.course([[mid, w], [a1, w]], 1.1, 1.24, 0.15, PALE), K.course([[mid, w], [a1, w]], 0.62, 0.76, 0.14, PALE), K.course([[a0, -4], [a0, w]], 0, 1.12, 0.09, RUBBLE, 'rough-stone', JOINT), ...range(7).map((i) => { const t = i % 2 ? 0.4 : 0.62; return K.course([[a1 - t, w], [a1, w], [a1, w - 0.4]], 1.26 + i * 0.4, 1.62 + i * 0.4, 0.05, RUBBLE, 'rough-stone', JOINT); }), ...[1.3, 2.1].map((y) => K.on(E, mid, mid + 0.3, y, y + 0.3, -0.03, RUBBLE)),
    slab(Y.a0, Y.b, Y.a1, w + 0.05, 0, f, '#7f776d'), slab(Y.a0, Y.b, Y.a1, w, Y.clear - 0.05, Y.clear, '#77736a'), slab(Y.a0, Y.b - 0.03, Y.a1, Y.b + 0.02, f, Y.clear, '#7c3f2e'), slab(Y.a0, Y.b, Y.a0 + 0.04, w, f, Y.clear, '#7c3f2e'), slab(Y.a1 - 0.04, Y.b, Y.a1, w, f, Y.clear, '#7c3f2e'), ...K.door(D, -66.85, -65.8, f, 3.1, { frame: '#2f3a38', leaf: '#26302f', panes: [[0.18, 0.42, 0.82, 0.93]], light: 0.42, knob: 'r' }), K.on(D, -69.3, -67.6, 1.5, 2.95, 0.04, GREEN), ...nearOnly([K.on(D, -69.2, -67.7, 1.6, 2.85, 0.06, GLASS)]),
  ];
};
const upper = (): RoofPart[] => {
  const U = K.lift(K.front(a0, a1, 1.62), 0.05), M = [[mid, w], [a1, w]] as const, L = [[-67.75, w], [mid, w]] as const, whole = [[-67.75, w], [a1, w]] as const;
  for (const [p, q] of [[-63.92, -63.3], [-62.2, -61.58]] as const) { K.sash(F, p + 0.02, q, 1.3, 2.9, { sill: false, frame: GREEN }); K.sash(F, p + 0.02, q, 2.98, 3.5, { sill: false, rail: 0 }); }
  K.sash(F, -63.25, -62.25, 2.98, 3.5, { sill: false, rail: 0 }); K.sash(F, -63.25, -62.25, 1.3, 2.9, { sill: false, rail: 0, lights: 2, tint: '#a8a596' }); for (const c of [-63.3, -61.5]) K.sash(U, G.a + (c < -62.4 ? -0.68 : 0.06), G.a + (c < -62.4 ? -0.06 : 0.68), 8.32, 9.12, { sill: false });
  return [
    K.on(F, -64.0, -61.5, 1.24, 3.55, 0.02, GREEN), ...[-63.27, -62.23].map((a) => K.on(F, a - 0.05, a + 0.05, 1.3, 3.5, 0.13, GREEN)), K.on(F, -63.95, -61.55, 2.9, 3.0, 0.14, GREEN), K.on(F, -64.3, -61.2, 3.56, 3.86, 0.07, PALE), ...houseNumber(F.F, F.s(-64.42), 2.5, 0.15, '198', '#3b3a36', 0.02),
    ...[[-64.15, -62.95], [-62.05, -60.85]].flatMap(([p, q]) => [...lit(K, F, p!, q!, 4.98, 6.3, 5.4, GREEN), ...lit(K, F, p!, q!, 6.6, 7.05, 6.62, GREEN)]),
    K.course(whole, 6.33, 6.5, 0.07, PALE), K.course(whole, 7.12, 7.28, 0.06, PALE), K.course(whole, 4.74, 4.92, 0.08, PALE), K.course(whole, 4.08, 4.26, 0.08, PALE), ...row(F.F, F.s(mid + 0.1), F.s(a1), 3.82, 4.08, 0.31, 0.17, 0.09, CLAY),
    ...ledge(K, L, 7.45, 7.8, 0.3, GREEN), ...ledge(K, M, 7.5, 8.05, 0.42, GREEN), ...row(F.F, F.s(mid), F.s(a1), 7.42, 7.66, 0.22, 0.1, 0.26, '#2a3634'), K.on(U, G.a - 0.82, G.a + 0.82, 8.24, 9.3, 0.0, GREEN), ...nearOnly([K.on(U, G.a - 0.95, G.a + 0.95, 9.28, 9.42, 0.14, GREEN), ...[-0.76, 0, 0.76].map((d) => K.on(U, G.a + d - 0.05, G.a + d + 0.05, 8.26, 9.28, 0.09, '#445551'))]),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(a0, H.wing.a1, H.wing.b), 0.03), M = K.lift(K.back(a0, a1, back), 0.03);
  for (const q of [N, S]) for (const b of [-3.0, -6.6, -9.4, -13.0]) for (const y of [2.0, 5.0]) K.sash(q, b - 0.42, b + 0.42, y, y + 1.6); for (const q of [N, S]) K.sash(q, X.b - 0.4, X.b + 0.4, 8.9, 10.3);
  for (const a of [-68.8, -64.6]) K.sash(B, a - 0.5, a + 0.5, 3.3, 4.8); for (const a of [-68.6, -65.4, -62.2]) K.sash(M, a - 0.45, a + 0.45, 5.95, 7.35);
  return [
    slab(a0 - 0.05, H.wing.b - 0.1, H.wing.a1 + 0.05, back, H.wing.top - 0.03, H.wing.top + 0.12, '#55565a'), ...K.door(B, -67.2, -66.3, 0.3, 2.4, { frame: '#4a5552', leaf: '#5f4a3d' }), slab(-67.6, H.wing.b - 1.1, -65.9, H.wing.b, 0, 0.3, CONCRETE), slab(-67.6, H.wing.b - 1.4, -65.9, H.wing.b - 1.1, 0, 0.15, CONCRETE),
    ...K.flight(-67.18, -65.52, w + 0.12, f, 5, 0.32, '#8f867b', '#a0978b'), ...K.fence([[-65.42, w + 0.2, f], [-65.42, 2.9, 0.15]], 0.9, '#26282a', { pitch: 2 }), K.paving(-67.3, 2.6, -65.3, 7.25, '#8b776a', 0.112), K.paving(-70.3, 1.4, -67.4, 7.2, EARTH, 0.108), K.paving(-65.2, 1.4, -60.4, 7.2, '#5f5a3c', 0.108),
    ...scrolled(K, [[-70.4, 7.25, 0.1], [-67.35, 7.25, 0.1]], 0.95), ...scrolled(K, [[-65.25, 7.25, 0.1], [-60.3, 7.25, 0.1]], 1.0), ...scrolled(K, [[-65.25, 7.2, 0.1], [-65.25, 5.0, 0.1]], 1.0), ...scrolled(K, [[-60.3, 7.2, 0.1], [-60.3, 1.9, 0.1]], 0.95), ...dustbin(K, -70.9, 0.6), ...[[-69.6, 2.4, 0.5, 0.8], [-68.4, 2.6, 0.55, 1.1], [-64.0, 2.4, 0.35, 0.45], [-61.6, 2.3, 0.4, 0.5]].flatMap(([a, b, r, h], i) => shrub(K, a!, b!, r!, h!, 1980 + i, ['#6b6a45', '#5a5c3a', '#7c7450'])),
  ];
};
export default {
  osm: NO_198.osm, name: '198 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: GREEN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-66.33, Y.b), width: 1.05, height: 2.3, shape: 'rect' }], roofParts: [...roof(), ...turret(), ...base(), ...upper(), ...rest(), ...yards(K, NO_198, [false, false, false]), ...K.joinery()],
} satisfies BuildingProfile;
