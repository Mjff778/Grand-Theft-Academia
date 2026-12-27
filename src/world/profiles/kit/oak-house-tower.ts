import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { panes, type Light } from './shop-walls.ts';
import { NO_700, OAK } from './spadina-bloor-plan.ts';

export const BRICK = '#5d484a', MORTAR = '#7a6158', CREAM = '#c9c6bd', PANE = '#3a4652', BLACK = '#23282d', BRONZE = '#6b635b';
export const K = houseKit(NO_700, { brick: BRICK, mortar: MORTAR, frame: CREAM, sill: false });
const { slab } = K, { south: S, core: C, slot: G, north: N, lines: L } = OAK;
const bands = (top: number, from: number): (readonly [y0: number, y1: number, mid: number])[] => [
  ...L.slice(from, -1).map((y, i) => [y + 0.45, L[from + i + 1]! - 0.5, y + 3.12] as const), [L.at(-1)! + 0.45, L.at(-1)! + 5.75, L.at(-1)! + 3.12] as const, [L.at(-1)! + 6.6, Math.min(L.at(-1)! + 11.9, top - 1.1), L.at(-1)! + 9.3] as const,
];
function windows(W: Side, places: readonly (readonly number[])[], rows: ReturnType<typeof bands>, fins: boolean, width = 1.2): RoofPart[] {
  const list: Light[] = [], blades: RoofPart[] = [], sills: Pt[][] = [];
  rows.forEach(([y0, y1, mid], i) => { for (const p of places[i % places.length]!) {
    const s = W.s(p); list.push([s, width, y0, y1]);
    if (mid < y1) sills.push([[s - width / 2 + 0.06, mid - 0.3], [s + width / 2 - 0.06, mid - 0.3], [s + width / 2 - 0.06, mid + 0.3], [s - width / 2 + 0.06, mid + 0.3]]);
    if (fins) blades.push(bar(W.F, s - width / 2 - 0.2, s - width / 2, y0 - 0.3, y1 + 0.3, 0.34, CREAM));
  } });
  return [panes(W.F, list, CREAM, PANE, [1], 0.04), ...painted(W.F, sills, '#a9a69e', 0.075), ...nearOnly(blades)];
}
const lined = (path: readonly AB[], ys: readonly number[]): RoofPart[] => ys.flatMap((y) => [K.course(path, y - 0.32, y - 0.12, 0.1, CREAM), K.course(path, y + 0.08, y + 0.28, 0.1, CREAM)]);
export function tower(): RoofPart[] {
  const round: AB[] = [[S.a1, S.b0], [S.a0, S.b0], [S.a0, S.b1], [S.a1, S.b1]], ring: AB[] = [[N.a0, S.b1 - 1.7], [N.a0, N.b1], [N.a1, N.b1], [N.a1, N.b0], [N.a0, N.b0]];
  const sE = K.front(S.a0, S.a1, S.b1), nE = K.front(N.a0, N.a1, N.b1), sW = K.back(S.a0, S.a1, S.b0), nW = K.back(N.a0, N.a1, N.b0), south = K.west(S.a0, S.b0, S.b1), north = K.east(N.a1, N.b0, N.b1);
  const eS = [[187.4, 190.45, 193.5], [186.7, 189.75, 192.85]], eN = [[202.8, 205.9, 209, 212.1], [202.1, 205.2, 208.3, 211.4]], sS = [[-11.5, -14.6, -17.8, -20.9, -23.9, -27, -30.1, -33.1], [-10.8, -14.1, -17.3, -20.5, -23.6, -26.7, -29.8, -32.6]];
  const rowsS = bands(S.top, 0), rowsN: typeof rowsS = [[15.1, 18.1, 99], ...bands(N.top, 0)];
  return [
    K.course(round, OAK.soffit, S.top + 0.3, 0, BRICK, 'brick', MORTAR, { depth: 1.45 }), slab(S.a0 + 0.05, S.b0 + 0.05, S.a1, S.b1 - 0.05, OAK.soffit - 0.12, OAK.soffit + 0.02, '#b9b5ac'),
    ...lined(round, L), ...lined(ring, L), K.course(ring, 14.75, 15.0, 0.08, CREAM),
    ...windows(sE, eS, rowsS, true), ...windows(nE, [eN[1]!, eN[0]!], rowsN, true), ...windows(sW, [[187, 190.6, 194.2], [186.4, 190, 193.6]], rowsS, true), ...windows(nW, [[202.6, 205.6, 208.6, 211.6], [203.2, 206.2, 209.2, 212.2]], rowsN, true),
    ...windows(south, sS, rowsS, false, 1.25), ...windows(north, [sS[1]!, sS[0]!], rowsN, false, 1.25),
    ...storey(), ...slotGlass(), ...roofs(),
  ];
}
function storey(): RoofPart[] {
  const y0 = 13.2, y1 = OAK.soffit - 0.1;
  return ([[K.west(C.a0, C.b0, C.b1), C.b0, C.b1], [K.front(C.a0, S.a1, C.b1), C.a0, S.a1], [K.back(C.a0, S.a1, C.b0), C.a0, S.a1]] as const).flatMap(([W, p, q]) => {
    const len = Math.abs(q - p), n = Math.round(len / 1.5);
    return [bar(W.F, 0, len, y0, y1, 0.03, BLACK), panes(W.F, range(n).map((i): Light => [((i + 0.5) * len) / n, len / n - 0.06, y0 + 1.5, y1 - 0.15]), BRONZE, PANE, [1], 0.05), ...nearOnly(range(n * 2).map((i) => bar(W.F, ((i + 0.5) * len) / n / 2 - 0.05, ((i + 0.5) * len) / n / 2 + 0.05, y0, y1, 0.4, BRONZE)))];
  });
}
function slotGlass(): RoofPart[] {
  return ([K.front(G.a0, G.a1, G.b1), K.back(G.a0, G.a1, G.b0)]).flatMap(({ F }, side) => {
    const len = F.length, ys = [side ? 13.3 : OAK.soffit, ...L.slice(1), G.top];
    return [bar(F, 0, len, 13.2, G.top, 0.03, '#39424b'), panes(F, ys.slice(1).flatMap((y, i): Light[] => [0.27, 0.77].map((u) => [u * len, len * 0.46, ys[i]! + 0.25, y - 0.1])), '#59646d', PANE, [1], 0.05)];
  });
}
function roofs(): RoofPart[] {
  const y = S.top, z = N.top, edge = (a0: number, b0: number, a1: number, b1: number, y0: number): RoofPart => K.course([[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]], y0 - 0.15, y0 + 0.65, 0.04, '#d3d0c8', undefined, undefined, { depth: 0.45 });
  return [
    edge(S.a0, S.b0, S.a1, S.b1, y + 0.1), edge(N.a0, N.b0, N.a1, N.b1, z), slab(N.a0 + 0.4, N.b0 + 0.4, N.a1 - 0.4, N.b1 - 0.4, z - 0.05, z + 0.08, '#85703f'),
    slab(188, -26.5, N.a0 + 0.2, -12.5, y - 0.1, z, '#b9b4aa'), slab(188.35, -26.15, N.a0 + 0.5, -12.85, z, z + 0.08, '#85703f'), slab(187.95, -26.55, 188.35, -12.45, z, z + 0.65, '#d3d0c8'), slab(188, -26.55, N.a0, -26.15, z, z + 0.65, '#d3d0c8'), slab(188, -12.85, N.a0, -12.45, z, z + 0.65, '#d3d0c8'),
    slab(184.5, -26, 187.7, -14, y - 0.1, y + 3.1, '#7f9097'), slab(184.4, -26.1, 187.8, -13.9, y + 3.1, y + 3.3, '#c9c9c4'),
    ...nearOnly([...([[203, -30], [203, -17], [203, -6], [193, -19]] as const).map(([a, b]) => slab(a - 0.5, b - 0.5, a + 0.5, b + 0.5, z, z + 0.7, '#cfccc4')), slab(190, -33, 196, -29, y, y + 1.6, '#a7a7a2'), slab(190, -11, 196.5, -7.5, y, y + 1.4, '#a7a7a2')]),
  ];
}
