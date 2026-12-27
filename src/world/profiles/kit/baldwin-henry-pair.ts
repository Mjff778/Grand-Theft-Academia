import type { RoofPart } from '../../appearance/profile.ts';
import { bayOf, about, flat, tall } from './baldwin-north-end.ts';
import { halfHouse, type Half } from './baldwin-north-halves.ts';
import { bar, GLASS, nearOnly, painted, range, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { DUO as D } from './baldwin-henry-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { panes, type Light } from './shop-walls.ts';

export const BRICK = '#6c4c3f', SEAM = '#877063', SLATE = '#43474a', CREAM = '#b8b59f', WHITE = '#c6c6c1', GREY = '#4b5358';
const LINE = '#33373a', STONE = '#9d9686', BAY: readonly [AB, AB, AB, AB] = [[0.45, D.wall], [1.12, 1.2], [2.3, 1.2], [2.95, D.wall]];
export const pairHouse = (house: House, k: 1 | -1): Half => halfHouse(house, D.party, k, { brick: BRICK, mortar: SEAM, frame: CREAM, sill: STONE });
export interface Own { number: string; door: string; light: string }

export function duo(h: Half, own: Own): RoofPart[] {
  const { K, X, slab, H } = h, P = D.porch, f = P.floor, wall = h.frontOf(0, D.end, D.wall), F = wall.F, bay = bayOf(h, BAY), S = { front: [D.wall + 0.35, D.eave - 0.05], back: [D.mid - 0.2, D.loft.top - 0.4], ridge: [D.ridge.b, D.ridge.y] } as const;
  const front = (): RoofPart[] => {
    K.sash(wall, X(3.8), X(4.62), 4.95, 6.3, { rail: 0.5 });
    return [
      K.hull(WHITE, ...[4.35, 7.35].flatMap((y) => [...BAY, [2.95, 0.4] as const, [0.45, 0.4] as const].map(([d, b]): P3 => [X(d), b, y]))), ...tall(h, bay.mid, X(1.22), X(2.2), 5.1, 6.85, { transom: 6.84, rail: 5.95, frame: CREAM }), ...tall(h, bay.near, ...about(bay.near, 0.28), 5.1, 6.85, { transom: 6.84, rail: 5.95, frame: CREAM }), ...tall(h, bay.far, ...about(bay.far, 0.28), 5.1, 6.85, { transom: 6.84, rail: 5.95, frame: CREAM }),
      ...nearOnly([bar(bay.mid.F, 0.08, bay.mid.F.length - 0.08, 4.5, 4.92, 0.03, '#b4b4af'), bar(bay.near.F, 0.08, bay.near.F.length - 0.08, 4.5, 4.92, 0.03, '#b4b4af'), bar(bay.far.F, 0.08, bay.far.F.length - 0.08, 4.5, 4.92, 0.03, '#b4b4af')]),
      ...tripleLow(), ...K.door(wall, X(3.92), X(4.82), f, 3.3, { frame: CREAM, leaf: own.door, light: 0.3, panes: [[0.2, 0.55, 0.48, 0.72], [0.52, 0.55, 0.8, 0.72], [0.2, 0.75, 0.48, 0.92], [0.52, 0.75, 0.8, 0.92]], knob: 'l' }), ...houseNumber(F, wall.s(X(3.62)), 2.6, 0.15, own.number, '#cfcec6', 0.03, 0.18), ...nearOnly([bar(F, wall.s(X(3.62)) - 0.06, wall.s(X(3.62)) + 0.06, 2.95, 3.12, 0.12, own.light)]),
      slab(0, D.wall, D.end, D.wall + 0.05, 4.32, 4.42, WHITE),
    ];
  };
  const tripleLow = (): RoofPart[] => [bar(F, wall.s(X(1.95)) - 1.05, wall.s(X(1.95)) + 1.05, 1.95, 3.6, 0.07, CREAM), panes(F, ([[1.26, 0.5], [1.95, 0.8], [2.64, 0.5]] as const).flatMap(([d, w]): Light[] => [[wall.s(X(d)), w, 2.07, 3.0], [wall.s(X(d)), w, 3.08, 3.5]]), CREAM, GLASS, [1], 0.1)];
  const roofs = (): RoofPart[] => {
    const at = (y: number): number => S.front[0] + ((y - S.front[1]) / (S.ridge[1] - S.front[1])) * (S.ridge[0] - S.front[0]), c = 2.5, y0 = 7.75, top = 9.85, v = 0.12;
    return [
      ...h.roof(S, D.end, SLATE, LINE, { free: { b0: D.mid, b1: D.wall, y0: D.eave - 0.05, over: 0.2 } }), K.gutter(...h.span(0, D.end + 0.2), D.wall + 0.36, D.eave, WHITE), slab(0, D.wall, D.end + 0.2, D.wall + 0.34, D.eave - 0.26, D.eave - 0.16, WHITE),
      H(SLATE, ...[v, at(top) - 0.1].flatMap((b): P3[] => [[0.68, b, y0], [4.25, b, y0], [0.68, b, top], [4.25, b, top]])), slab(0.5, at(top) - 0.5, 4.45, v + 0.42, top, top + 0.24, WHITE), H(SLATE, ...[v + 0.36, D.ridge.b + 0.2].flatMap((b): P3[] => [[0.95, b, top + 0.22], [4.05, b, top + 0.22], [c, b, 11.05]])),
      ...([-1, 1] as const).map((j) => H(WHITE, ...[v + 0.36, v + 0.44].flatMap((b): P3[] => [[c + j * 1.62, b, top + 0.2], [c, b, 11.05], [c + j * 1.62, b, top + 0.34], [c, b, 11.2]]))), ...dormerWindow(v),
      ...flat(h, 0, D.loft.b, D.loft.d, D.mid, D.loft.top, '#6d5c50', '#8c8a84'), ...flat(h, 0, D.back, D.end, D.loft.b, D.rear, '#6d5c50', '#8c8a84'), ...K.stack(X(4.9), -4.6, 0.6, 0.9, 8.2, 11.6, BRICK, SEAM, '#5a4a42', 2), slab(1.6, D.ridge.b - 0.35, 1.85, D.ridge.b - 0.1, 11.0, 11.55, '#b6b7b4'), slab(3.1, D.ridge.b - 0.35, 3.35, D.ridge.b - 0.1, 11.0, 11.55, '#b6b7b4'),
    ];
  };
  const dormerWindow = (v: number): RoofPart[] => { const W = h.frontOf(0.68, 4.25, v), c = W.s(X(2.5)); return [bar(W.F, c - 1.15, c + 1.15, 7.93, 9.45, 0.07, CREAM), panes(W.F, [-0.73, 0, 0.73].flatMap((d): Light[] => [[c + d, 0.64, 8.03, 8.66], [c + d, 0.64, 8.72, 9.35]]), CREAM, GLASS, [1], 0.1)]; };
  const porch = (): RoofPart[] => {
    const e = P.b, lattice = h.frontOf(0.25, 3.25, e - 0.12).F, L = lattice.length, post = (d: number, r: number, y1: number, own: boolean): RoofPart[] => [K.block4(X(d) - r, e - 0.42, X(d) + r, e, 0, y1, '#7d4a3a', 'brick', '#94695a'), K.slab(X(d) - r - 0.05, e - 0.47, X(d) + r + 0.05, e + 0.05, y1, y1 + 0.1, GREY), ...(own ? [K.slab(X(d) - 0.07, e - 0.28, X(d) + 0.07, e - 0.14, y1 + 0.1, 3.6, WHITE)] : [])];
    return [
      slab(0, D.wall, 4.75, e, f - 0.14, f, GREY), slab(0, e - 0.1, 3.3, e + 0.03, f - 0.24, f - 0.02, '#3d4549'), lattice.slab(0, L, -0.09, 0, 0.02, f - 0.24, '#596166'), ...nearOnly(painted(lattice, range(Math.floor(L / 0.24)).flatMap((i): Pt[][] => [[[i * 0.24, 0.05], [i * 0.24 + 0.05, 0.05], [i * 0.24 + 0.75 > L ? L : i * 0.24 + 0.75, 0.75], [i * 0.24 + 0.7 > L ? L : i * 0.24 + 0.7, 0.75]]]).filter((q) => q[2]![0] < L), '#3a4145', 0.015)),
      ...(h.k > 0 ? [] : post(0, 0.24, 2.45, true)), ...post(4.68, 0.22, 2.4, true),
      H(SLATE, ...[[0, e + 0.2, P.low], [5.0, e + 0.2, P.low], [5.0, D.wall, P.high], [0, D.wall, P.high], [0, e + 0.2, P.low - 0.06], [5.0, e + 0.2, P.low - 0.06], [0, D.wall, P.low - 0.06], [5.0, D.wall, P.low - 0.06]] as P3[]), slab(0, e + 0.1, 5.0, e + 0.22, P.low - 0.22, P.low - 0.02, WHITE), slab(4.9, D.wall, 5.0, e + 0.1, P.low - 0.22, P.low - 0.05, WHITE), slab(0, D.wall, 4.9, e + 0.1, P.low - 0.12, P.low - 0.07, '#a9b0c0'),
      ...K.fence([[X(0.25), e - 0.1, f], [X(3.28), e - 0.1, f]], 0.95, GREY, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }), ...K.fence([[X(4.72), e - 0.4, f], [X(4.72), D.wall + 0.1, f]], 0.95, GREY, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }),
      ...K.flight(...h.span(3.36, 4.44), e, f, 7, 0.27, '#7d6f5e', '#8d7f6c'), ...[3.32, 4.48].flatMap((d) => [H(GREY, ...[-0.03, 0.03].flatMap((t): P3[] => [[d + t, e, f + 0.85], [d + t, e + 1.7, 0.85], [d + t, e, f + 0.95], [d + t, e + 1.7, 0.95]])), H(GREY, ...[-0.02, 0.02].flatMap((t): P3[] => [[d + t, e, f + 0.1], [d + t, e + 1.7, 0.1], [d + t, e, f + 0.18], [d + t, e + 1.7, 0.18]])), slab(d - 0.04, e + 1.66, d + 0.04, e + 1.74, 0, 1.0, GREY), ...nearOnly(range(9).map((i) => slab(d - 0.015, e + 0.15 + i * 0.17, d + 0.015, e + 0.18 + i * 0.17, f * (1 - (0.15 + i * 0.17) / 1.7) + 0.1, f * (1 - (0.15 + i * 0.17) / 1.7) + 0.88, GREY)))]),
    ];
  };
  const rear = (): RoofPart[] => {
    const N = h.backOf(0, D.end, D.back), O = h.outside(D.end, D.back, D.wall);
    for (const [y0, y1] of [[1.4, 2.9], [4.5, 6.0]] as const) { K.sash(N, X(0.8), X(1.7), y0, y1); K.sash(N, X(3.4), X(4.3), y0, y1); }
    for (const [b, y0, y1] of [[-2.2, 4.9, 6.3], [-7, 4.6, 6.2], [-11, 4.6, 6.2], [-4.6, 1.8, 3.4], [-9.5, 1.8, 3.4], [-3.0, 8.0, 9.2]] as const) K.sash(O, b, b + 0.85, y0, y1);
    return [...K.door(N, X(2.1), X(2.95), 0.05, 2.1, { frame: CREAM, leaf: '#5a5f60' }), ...K.pipe(O, D.wall - 0.15, 0.2, D.eave - 0.2, WHITE)];
  };
  const yard = (): RoofPart[] => [slab(3.3, 5.0, 4.6, 8.55, 0, 0.12, '#8f8b82'), ...K.fence([[X(0), 8.6, 0.02], [X(3.25), 8.6, 0.02]], 0.95, '#26282a', { pitch: 0.14 }), ...K.fence([[X(4.65), 8.6, 0.02], [X(D.end), 8.6, 0.02]], 0.95, '#26282a', { pitch: 0.14 }), K.bed(X(1.45), 6.9, '#565038')];
  return [...front(), ...roofs(), ...porch(), ...rear(), ...yard()];
}
export const profileOf = (h: Half, osm: string, name: string, parts: RoofPart[]) => ({ osm, name, style: 'blank' as const, wall: BRICK, roof: SLATE, trim: CREAM, glass: GLASS, surface: 'brick' as const, mortar: SEAM, doors: [{ wall: h.K.ab(h.X(4.37), D.wall), width: 0.8, height: 3.2, shape: 'rect' as const }], roofParts: [...parts, ...h.K.joinery()] });
