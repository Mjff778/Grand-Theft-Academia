import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, flat, gabledRoof, lid, pier, skylight, tall } from './kit/baldwin-north-end.ts';
import { BAY_70, H70 as T, NO_70 } from './kit/baldwin-north-end-plan.ts';
import { dormer } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, CONCRETE, GLASS, nearOnly, painted, range, roundWindow, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';

const OCHRE = '#8f6b3f', SEAM = '#735734', STONE = '#b3ae9f', CREAM = '#aeaa9c', TILES = '#484c50', LINE = '#34383b', SIDE = '#5b463a', BOARD = '#a5a396', RED = '#6d3733', P = T.porch, f = P.floor, G = T.gable;
const h = halfHouse(NO_70, 0, 1, { brick: OCHRE, mortar: SEAM, frame: CREAM, sill: STONE, surface: 'painted-brick', shade: '#4a3722' }), { K, slab, H } = h, wall = h.frontOf(T.a0, T.a1, T.wall), bay = bayOf(h, BAY_70);

const front = (): RoofPart[] => {
  const pair = (p: number, q: number): RoofPart[] => tall(h, wall, p, q, 4.5, 6.72, { transom: 6.16, rail: 5.32, frame: CREAM, plate: CREAM, lintel: STONE }), low = (S: Side, p: number, q: number): RoofPart[] => tall(h, S, p, q, 1.32, 3.36, { transom: 2.84, frame: CREAM, plate: CREAM }), F = wall.F, c = wall.s(G.a);
  K.sash(wall, 186.88, 187.66, 4.5, 6.16);
  return [
    ...pair(183.46, 184.12), ...pair(184.68, 185.38), ...low(bay.mid, 184.12, 185.22), ...low(bay.near, ...about(bay.near, 0.17)), ...low(bay.far, ...about(bay.far, 0.2)), h.on(wall, 186.8, 187.74, 4.42, 6.26, 0.02, CREAM), ...roundWindow(F, c, 7.92, 0.86, 1.5, CREAM, GLASS, { out: 0.05, bar: 0.09, k: 8 }), bar(F, c - 0.56, c + 0.56, 7.76, 7.92, 0.13, STONE),
    ...nearOnly([bar(F, c - 0.38, c + 0.38, 8.36, 8.43, 0.09, CREAM), bar(F, c - 0.02, c + 0.02, 7.98, 8.38, 0.08, CREAM)]), K.course(bay.path, 0, 0.6, 0.05, '#7d6448', 'painted-brick', '#645035'),
    K.course([[T.a0, T.back], [T.a0, -5.4], [T.a0, T.wall]], 0, 7.4, 0.02, SIDE, 'brick', '#75655a'), K.course([[T.a1, T.wall], [T.a1, -5.4], [T.a1, T.back]], 0, 7.4, 0.02, SIDE, 'brick', '#75655a'), ...K.pipe(wall, 182.42, 3.95, 7.35, WHITE, 0.2),
  ];
};
const peeling = (): RoofPart[] => {
  let q = 7001; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; }, shapes: Pt[][] = [], clear = [[183.3, 184.28, 4.3, 7.15], [184.55, 185.55, 4.3, 7.15], [186.7, 187.85, 4.3, 6.4], [183.7, 185.1, 7.7, 9.6]] as const;
  const add = (n: number, a0: number, a1: number, y0: number, y1: number, size: number): void => { for (let i = 0; i < n; i++) { const a = a0 + rnd() * (a1 - a0), y = Math.round((y0 + rnd() * (y1 - y0)) / 0.075) * 0.075, w = size * (0.35 + rnd()), s = wall.s(a); if (clear.some(([p, r, u, v]) => a + w > p && a - w < r && y > u && y < v)) continue; shapes.push([[s - w, y], [s + w * 0.9, y + 0.01], [s + w, y + 0.055], [s - w * 0.8, y + 0.06]]); } };
  add(34, 182.5, 188.0, 4.2, 4.5, 0.12); add(20, 183.4, 185.5, 7.2, 7.7, 0.09); add(16, 182.5, 188.0, 4.6, 7.0, 0.06); add(12, 185.2, 185.9, 7.7, 8.6, 0.07);
  return nearOnly(painted(wall.F, shapes, '#7a4c33', 0.02));
};
const roofs = (): RoofPart[] => {
  const S = T.roof, W = T.wing, off = { ...G, d: G.a };
  return [
    ...gabledRoof(h, { S, end: T.a1, from: T.a0, G: off, b: T.wall, y0: 7.35, wall: [182.8, 186.05], over: 0.42, board: BOARD, deep: 0.42, tiles: TILES, line: LINE, gutter: '#b9b8b0', free: { over: 0.16, b0: T.back, b1: T.wall, y0: 7.35, colour: SIDE, kind: 'brick', mortar: '#75655a' } }), ...K.stack(182.56, 0.25, 0.52, 0.7, 8.9, 11.6, '#6c4638', '#8d7365', '#544a43', 1),
    ...skylight(h, S, 'front', 186.55, 187.35, 9.3, 9.95, '#a9aaa8'), ...skylight(h, S, 'back', 183.1, 183.8, 9.0, 9.7, '#8b8d8c'), ...skylight(h, S, 'back', 186.9, 187.6, 9.0, 9.7, '#8b8d8c'), ...dormer(K, 184.7, 186.1, -5.4, -3.0, 8.4, 9.9, 10.5, { side: '#8b8d8c', tiles: TILES, line: LINE, trim: WHITE, back: true }),
    ...flat(h, W.a0, W.b, W.a1, T.back, W.top, '#7d6f60', '#8d8a82'), ...K.fence([[W.a0 + 0.1, T.back, W.top + 0.1], [W.a0 + 0.1, W.b + 0.1, W.top + 0.1], [W.a1 - 0.1, W.b + 0.1, W.top + 0.1], [W.a1 - 0.1, T.back, W.top + 0.1]], 1.0, '#7a6a55', { pitch: 0.16, width: 0.05, thick: 0.03, rail: 0.07 }),
  ];
};
const porch = (): RoofPart[] => {
  const b = 5.0, full = (a: number): RoofPart[] => [...pier(h, a, b, 0.5, 3.27, OCHRE, SEAM, '#b5b3aa', 'painted-brick', 0.09)], F = wall.F, c = wall.s(187.07);
  return [
    ...lid(h, { d0: 182.1, d1: 188.9, edge: P.b + 0.15, wall: T.wall, low: 3.7, high: 4.3, hip0: 0.75, hip1: 0.9, tiles: '#45484a', line: '#323537', trim: CREAM, fascia: 0.2, gutter: '#b1b0a8' }), slab(182.4, b - 0.14, 188.65, b + 0.14, 3.27, 3.52, CREAM), slab(182.4, T.wall, 182.62, b, 3.27, 3.52, CREAM), slab(188.42, T.wall, 188.65, b, 3.27, 3.52, CREAM),
    ...[182.66, 186.46, 188.4].flatMap(full), K.block4(182.9, b - 0.15, 186.22, b + 0.15, 0, 1.62, OCHRE, 'painted-brick', SEAM), slab(182.88, b - 0.2, 186.24, b + 0.2, 1.62, 1.74, '#a29d91'), K.block4(182.44, T.wall + 0.02, 182.74, b - 0.24, 0, 1.62, OCHRE, 'painted-brick', SEAM), slab(182.4, T.wall, 182.78, b - 0.2, 1.62, 1.74, '#a29d91'),
    slab(182.45, T.wall - 0.05, 188.62, 5.1, 0, f - 0.04, '#7d6448'), slab(182.45, T.wall - 0.05, 188.62, 5.12, f - 0.04, f, '#8e8a81'), ...K.flight(186.76, 188.1, 5.12, f, 6, 0.27, CONCRETE), ...K.fence([[188.42, 4.7, f], [188.42, T.wall + 0.1, f]], 0.95, '#b1b0a8', { pitch: 0.14, width: 0.045, thick: 0.03, rail: 0.07 }),
    ...[186.72, 188.16].flatMap((a) => [H('#b1b0a8', ...[-0.035, 0.035].flatMap((t): P3[] => [[a + t, 5.2, f + 0.8], [a + t, 6.75, 0.85], [a + t, 5.2, f + 0.92], [a + t, 6.75, 0.97]])), slab(a - 0.045, 6.68, a + 0.045, 6.77, 0, 1.0, '#b1b0a8')]),
    ...K.door(wall, 186.62, 187.52, f, 3.3, { frame: CREAM, leaf: '#aba590', light: 0.56, knob: 'l' }), ...nearOnly([...[-0.17, 0.17].map((u) => F.solid([[c + u - 0.09, 2.05], [c + u + 0.09, 2.05], ...range(5).map((i): Pt => [c + u + 0.09 * Math.cos((i * Math.PI) / 4), 2.4 + 0.09 * Math.sin((i * Math.PI) / 4)])], 0, 0.092, GLASS)), bar(F, c - 0.3, c + 0.3, 1.35, 1.42, 0.11, '#7d6a3f')]), ...houseNumber(F, wall.s(186.46), 2.2, 0.13, '70', '#cfcec6', 0.03, 0.18),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, N = h.backOf(W.a0, W.a1, W.b), Q = { frame: WHITE, sill: '#9d988c' };
  K.sash(N, 183.8, 184.8, 4.2, 5.8, Q); K.sash(N, 186.2, 187.2, 4.2, 5.8, Q); K.sash(N, 183.8, 185.2, 1.1, 2.6, { ...Q, rail: 0, lights: 2 }); K.sash(K.back(184.7, 186.1, -5.4), 185.0, 185.8, 8.75, 9.7, Q);
  return [...K.door(N, 186.2, 187.1, 0.02, 2.1, { frame: WHITE, leaf: '#6b6a66' }), K.course([[W.a1, T.back], [W.a1, W.b]], 0, W.top - 0.15, 0.02, RED, 'painted-brick', '#542a27')];
};
const yard = (): RoofPart[] => {
  const wood = '#7f776a', line = '#5c564c', S = K.front(181.5, 182.27, 3.4);
  return [
    K.paving(186.8, 6.4, 188.05, 9.35, '#8f8b82'), ...K.fence([[182.3, 5.4, 0.02], [182.3, 8.6, 0.02], [186.5, 8.6, 0.02]], 0.95, wood, { pitch: 0.17, width: 0.09, thick: 0.03, rail: 0.07 }), ...K.boards([181.5, 3.4], [182.27, 3.4], 1.85, wood, line), ...nearOnly([bar(S.F, 0.2, 0.52, 1.15, 1.45, 0.05, '#b9b8b0', 0), bar(S.F, 0.22, 0.5, 1.5, 1.72, 0.05, '#b9b8b0', 0), bar(S.F, 0.27, 0.45, 1.56, 1.66, 0.055, '#33302f', 0)]), K.bed(184.4, 6.5, '#4f4a38'),
  ];
};

export default {
  osm: NO_70.osm, name: '70 Baldwin Street',
  style: 'blank', wall: OCHRE, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(187.07, T.wall), width: 0.8, height: 3.1, shape: 'rect' }],
  roofParts: [...front(), ...peeling(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
