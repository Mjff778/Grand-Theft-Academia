import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { DARK, GLASS, nearOnly, painted, range, shrub, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { NO_117, T117, TERRACE as T } from './kit/huron-baldwin-plan.ts';
import { chainLink } from './kit/huron-baldwin-yard.ts';
import { FIRE, OLD_BRICK, OLD_SEAM, STONE, terraceKit } from './kit/huron-baldwin-terrace.ts';

const BRICK = '#64423a', SEAM = '#80675c', FACE = '#83553e', FACE_SEAM = '#9c7560', BROWN = '#46312a', W = '#cbc9c1', ROOF = { tiles: '#646a5d', line: '#54594e' }, LINTEL = '#cfcdc5';
const H = terraceKit(T117, { brick: BRICK, mortar: SEAM, frame: '#6a5a48', sill: STONE }, ROOF, W), { K } = H, { slab, on, hull } = K, P = T.porch, A = 16.75, wall = K.lift(K.front(11.33, A, T.wall), 0.13), side = K.lift(K.east(A, T.back, T.wall), 0.02);

const front = (): RoofPart[] => {
  K.sash(wall, 11.62, 12.44, 5.02, 6.65, { frame: W }); K.sash(wall, 14.21, 15.67, 1.67, 3.3, { frame: DARK, lights: 2 });
  const stone = (p: number, q: number, y: number): RoofPart => on(wall, p - 0.14, q + 0.14, y + 0.02, y + 0.28, 0.03, STONE), s = wall.s(16.2);
  return [
    K.course([[11.33, T.wall], [A, T.wall]], 0, 6.95, 0.08, FACE, 'brick', FACE_SEAM), ...H.oriel({ path: [[13.68, T.wall], [14.1, -2.2], [14.97, -2.2], [15.39, T.wall]], y0: 4.96, y1: 6.78, lights: [5.25, 6.32], half: 0.3, side: 0.18, colour: '#5c4c40' }), stone(14.21, 15.67, 3.3), stone(11.72, 12.62, 3.18),
    ...K.door(wall, 11.72, 12.62, P.floor, 3.18, { frame: BROWN, leaf: '#33302e', panes: [[0.16, 0.4, 0.84, 0.94]] }), ...nearOnly([...range(8).map((i) => on(wall, 14.27 + i * 0.187, 14.3 + i * 0.187, 1.7, 3.28, 0.15, '#3b3936', 0.12)), on(wall, 14.21, 15.67, 2.45, 2.49, 0.15, '#3b3936', 0.12), on(wall, 13.1, 13.5, 2.15, 2.35, 0.1, '#b9b7ae')]),
    ...nearOnly(painted(K.lift(wall, -0.045).F, [[[s - 0.32, 1.2], [s + 0.36, 1.3], [s + 0.34, 3.0], [s + 0.1, 3.3], [s - 0.3, 2.9]]], '#6d3a5c', 0.004)), ...H.number(13.25, 2.52, '117', 0.13),
  ];
};
const porch = (): RoofPart[] => [
  ...H.porch({ piers: [16.34], brick: { colour: '#84563f', kind: 'brick', mortar: '#9c7560' }, beam: W, gutter: BROWN, roof: ROOF, steps: '#7f7a70', worn: '#a29c90', rail: '#5d463b', under: '#8a8579', right: 0.3 }), ...H.lattice(13.1, 15.95, '#7b7468'), ...H.glazed(K.lift(K.east(16.68, T.wall, P.b), 0.02), '#54443d'),
  ...K.fence([[13.1, P.b - 0.12, P.floor], [15.98, P.b - 0.12, P.floor]], 0.92, W, { pitch: 0.1, width: 0.05, thick: 0.03, posts: false }), slab(13.08, P.b - 0.18, 16.0, P.b - 0.06, P.floor + 0.88, P.floor + 0.97, BROWN), slab(13.08, P.b - 0.17, 16.0, P.b - 0.07, P.floor + 0.07, P.floor + 0.16, BROWN),
];
const lane = (): RoofPart[] => {
  const w = (b: number, half: number, y0: number, y1: number, lights?: number): void => K.sash(side, b - half, b + half, y0, y1, { lights }), O: readonly AB[] = [[A, -8.0], [A + 0.55, -8.45], [A + 0.55, -10.25], [A, -10.7]], ring = (y: number, g = 0): P3[] => O.map(([a, b], i): P3 => [a - (a > A ? g : 0), b + (i < 2 ? -g : g), y]);
  w(-8.7, 0.46, 2.5, 4.55); w(-10.0, 0.46, 2.5, 4.55); w(-12.2, 0.46, 3.0, 4.36); w(-14.35, 0.5, 2.64, 4.17); w(-12.0, 0.4, 6.4, 7.35); w(-16.4, 0.42, 5.45, 7.2); w(-7.7, 0.4, 8.5, 9.8);
  const mid = K.lift(K.side(O[1]!, O[2]!), 0.03), near = K.lift({ F: K.side(O[0]!, O[1]!).F, s: (x) => x }, 0.03), far = K.lift({ F: K.side(O[2]!, O[3]!).F, s: (x) => x }, 0.03), trim = '#4b3f38';
  K.sash(mid, -9.3, -8.52, 5.45, 6.85, { frame: trim, sill: false }); K.sash(mid, -10.18, -9.4, 5.45, 6.85, { frame: trim, sill: false }); K.sash(near, 0.14, 0.56, 5.45, 6.85, { frame: trim, sill: false }); K.sash(far, 0.14, 0.56, 5.45, 6.85, { frame: trim, sill: false });
  const cellar = [-4.2, -7.4, -9.75, -14.3].flatMap((b, i) => [on(side, b - 0.42, b + 0.42, 0.12, 0.84, 0.08, '#2c2a28'), on(side, b - 0.56, b + 0.56, 0.84, 1.28, 0.1, LINTEL), ...nearOnly(painted(side.F, scrawl(side.s(b) - 0.45, side.s(b) + 0.45, 0.93, 1.2, 4 + (i % 2), 0.05, 30 + i * 7), '#262829', 0.11))]);
  return [
    hull(trim, ...ring(5.35), ...ring(7.05)), hull(WHITE, ...ring(5.38), ...ring(4.72, 0.02), ...ring(4.5, 0.2)), K.course(O, 5.3, 5.42, 0.07, trim), K.course(O, 6.95, 7.2, 0.16, trim), hull(ROOF.tiles, ...ring(7.2), [A, -8.6, 7.5], [A, -10.1, 7.5]), ...nearOnly(range(7).map((i) => on(mid, -8.62 - i * 0.24, -8.63 - i * 0.24, 4.75, 5.3, 0.005, '#8f8f8b'))), ...cellar, ...mural(),
    ...K.pipe(side, -3.0, 0.2, 6.9, BROWN), ...K.pipe(side, -17.35, 0.2, 7.2, BROWN), ...nearOnly([on(side, -4.45, -4.4, 1.6, 5.4, 0.06, '#8d8f8f'), on(side, -4.7, -4.25, 1.5, 1.85, 0.16, '#7a7c7d'), on(side, -5.6, -5.45, 3.9, 4.1, 0.1, '#c0bfb9'), on(side, -15.6, -15.3, 3.7, 3.95, 0.14, '#a9abab'), on(side, -17.5, -2.95, 0, 0.12, 0.05, '#a7a49b')]),
    ...nearOnly([...painted(side.F, scrawl(side.s(-5.2), side.s(-7.6), 1.45, 2.1, 5, 0.05, 61), '#a9a7a2', 0.06), ...painted(side.F, scrawl(side.s(-8.4), side.s(-10.2), 1.35, 1.95, 4, 0.05, 74), '#a9a7a2', 0.06), ...painted(side.F, scrawl(side.s(-4.9), side.s(-6.0), 0.45, 1.3, 3, 0.04, 83), '#4a6f9c', 0.06)]),
  ];
};
const mural = (): RoofPart[] => {
  const F = K.lift(side, 0.05).F, x = (b: number): number => side.s(b), s0 = x(-10.45), s1 = x(-13.65), s2 = x(-17.2), v: Pt[] = [[x(-11.55), 0.78], [x(-13.2), 0.78], [x(-12.38), 2.12]], flat = (p: readonly Pt[], c: string, t: number): RoofPart[] => painted(F, [p], c, t), rect = (p: number, q: number, y0: number, y1: number): Pt[] => [[p, y0], [q, y0], [q, y1], [p, y1]];
  const from = x(-12.75), bow = ['#a8708c', '#b5ac79', '#79967a', '#5f7fa6', '#6a5f94'];
  return [
    ...flat(rect(s0, s1, 0.14, 2.27), '#222325', 0.004), ...flat(rect(s1, s2, 1.45, 2.27), '#222325', 0.004), ...flat(rect(s1, s2, 0.14, 1.45), '#686a6e', 0.004),
    ...bow.flatMap((c, i) => flat([[from + i * 0.03, 1.56 - i * 0.06], [s2, 1.42 - i * 0.075], [s2, 1.5 - i * 0.075], [from + i * 0.03, 1.62 - i * 0.06]].map(([p, y]): Pt => [p!, y! + 0.3]), c, 0.008)),
    ...nearOnly([...flat(v, '#4e5257', 0.01), ...painted(F, v.map((p, i) => stroke([...p, ...v[(i + 1) % 3]!, 0.05, 0.05])), '#c5c7c6', 0.014), ...painted(F, [stroke([s0, 1.2, x(-12.0), 1.52, 0.05, 0.05])], '#c5c7c6', 0.014)]),
  ];
};
const back = (): RoofPart[] => {
  const L = { a0: 14.05, a1: 16.7, b: -19.45 }, y = 3.2, e = 0.3, h = 4.35, E = K.lift(K.east(L.a1, L.b, T.back), 0.05), B = K.lift(K.back(L.a0, L.a1, L.b), 0.05), low: P3[] = [[L.a0 - e, T.back, y], [L.a0 - e, L.b - e, y], [L.a1 + e, L.b - e, y], [L.a1 + e, T.back, y]], top: P3[] = [[L.a0 + 0.8, T.back, h], [L.a1 - 0.8, T.back, h]], ring: readonly AB[] = [[L.a1, T.back], [L.a1, L.b], [L.a0, L.b], [L.a0, T.back]];
  K.sash(E, -19.0, -18.2, 1.75, 2.75, { frame: '#4b2f28', sill: '#4b2f28', lights: 2 });
  return [
    ...H.roofs({ gutter: BROWN, back: { colour: OLD_BRICK, kind: 'brick', mortar: OLD_SEAM }, deck: '#4b4d50', at: [[13.35, 0.78, 5.4, 6.95], [15.4, 0.78, 5.4, 6.95], [12.5, 0.8, 1.7, 3.2]], frame: W }), ...H.box(11.6, 13.7, 10.3, '#55585a', '#474a4c', [12.0, 13.2]),
    K.course(ring, 0, y - 0.08, 0.03, '#626b5e', 'shingle', '#4f574c'), hull('#5c5f60', ...low, ...top, ...low.map(([a, b, v]): P3 => [a, b, v - 0.1])), K.slates([[low[0]!, low[1]!, top[0]!], [low[1]!, low[2]!, top[1]!, top[0]!], [low[2]!, low[3]!, top[1]!]], 0.2, '#4a4d4e'), K.course(ring, y - 0.2, y - 0.02, e + 0.02, BROWN),
    slab(14.4, -20.0, 15.5, -19.4, 0, 0.2, '#98958c'), ...K.door(B, 14.5, 15.4, 0.2, 2.5, { frame: W, leaf: '#b5b8b6', panes: [[0.14, 0.35, 0.86, 0.94]] }),
  ];
};
const yard = (): RoofPart[] => {
  const F = K.east(16.8, -27.4, -19.6).F;
  return [
    ...K.boards([16.8, -19.6], [16.8, -27.4], 1.85, '#7d766a', '#57524a'), ...nearOnly(painted(F, scrawl(0.5, 7.2, 0.35, 1.6, 7, 0.13, 113), '#2c2e31', 0.05)), K.bed(16.3, -21.6), K.bed(16.3, -25.4),
    K.paving(11.75, 1.3, 12.85, 6.7, '#a09c93'), ...[[15.8, 6.2], [13.9, 6.2], [16.1, 3.2]].map(([a, b]) => K.bed(a!, b!)), ...chainLink(K, [[13.0, 7, 0], [16.7, 7, 0], [16.7, 0.7, 0]]), ...nearOnly([slab(15.2, 0.45, 15.95, 1.2, 0, 0.85, '#8d908d'), hull('#3f6b46', ...([[0.25, 0.02], [0.31, 0.95]] as const).flatMap(([w, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P3 => [13.7 + i! * w, 1.0 + j! * w, y])))]), ...shrub(K, 14.8, 5.9, 0.6, 0.8, 14), ...shrub(K, 15.9, 4.2, 0.55, 0.7, 17)];
};

export default {
  osm: NO_117.osm, name: '117 Huron Street', style: 'blank', wall: BRICK, roof: ROOF.tiles, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(12.17, T.wall), width: 0.75, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...lane(), ...back(), ...H.fire(11.33), ...H.fire(A - 0.14, 1), ...H.dormer({ a0: 13.09, a1: 14.66, win: [13.34, 14.41], face: WHITE, frame: W, side: '#6b6f68', tiles: { tiles: '#4f4b47', line: '#403d3a' }, mark: '#4f4b47' }), ...K.stack(16.5, -5.2, 0.5, 0.95, 8.8, 11.9, FIRE, SEAM, '#5c4238', 0), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
