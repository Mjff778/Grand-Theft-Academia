import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { crown, endWall, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { bar, GLASS, houseKit, LINING, nearOnly, range, shrub, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { BOARD_WHITE as WHITE, half, HEDGE, lattice, PANES, stair } from './beverley-cecil-baldwin-pieces.ts';
import { LONG, ORIEL, type LongPair } from './beverley-cecil-baldwin-plan.ts';
import { yards } from './beverley-west-pieces.ts';
import { canted, pent, pillar } from './cecil-south-row.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface LongLook { brick: string; seam: string; shingle: string; row: string; frame: string; paint: string; skirt: string; lath: string; number: string; door: string; balcony: boolean; posts: string }
const TILES = '#4a4d52', LINE = '#3a3d41', STONE = '#948d7e', PIER = '#7d4a3a', OLD = '#7d7264';
export function longHalf(house: House, L: LongPair, k: 1 | -1, o: LongLook) {
  const K = houseKit(house, { brick: o.brick, mortar: o.seam, frame: o.frame, sill: STONE, shade: '#3c2a22' }), h = half(K, L.party, k), { X, span, slab, hull } = h, w = L.wall, e = L.end, P = L.porch, f = P.floor, F = h.front(0, e, w, 0.09), ring = h.ring(ORIEL, w), { near, mid, far } = canted(K, ring, 0.09), S: Slopes = { front: [w + 0.6, L.eave], ridge: [LONG.ridge.b, LONG.ridge.y], back: [LONG.fall.b - 0.1, LONG.fall.y - 0.05] };
  const roof = (): RoofPart[] => {
    const [p, q] = span(0, e + 0.4), [b, y] = S.front, c = 3.05, v = w - 0.52, r = 1.95, top = 9.8, out = 0.36, back = S.ridge[0] + 1.2, H = (d0: number, d1: number, b0: number, z: number): P3[] => [[d0, b0, z], [d1, b0, z]];
    return [
      ...mainRoof(K, p, q, S, TILES, LINE), ...endWall(K, X(e), k, LONG.fall.b, w, L.eave - 0.15, S, { out: 0.02 }), slab(0, w - 0.05, e + 0.4, b - 0.05, y - 0.44, y - 0.34, LINING), slab(0, b - 0.07, e + 0.4, b + 0.01, y - 0.4, y - 0.02, WHITE), K.gutter(p, q, b, y + 0.02, WHITE), ...[S.front, S.back].map((u) => hull(WHITE, ...[e + 0.38, e + 0.44].flatMap((d): P3[] => [[d, u[0], u[1] + 0.02], [d, S.ridge[0], S.ridge[1] + 0.02], [d, u[0], u[1] - 0.2], [d, S.ridge[0], S.ridge[1] - 0.22]]))),
      hull(o.shingle, ...H(c - r, c + r, v, 7.7), ...H(c - r, c + r, back - 1, 7.7), ...H(c - r + 0.12, c + r - 0.12, v - 0.06, top), ...H(c - r + 0.12, c + r - 0.12, back - 1, top)), ...nearOnly(range(7).map((i) => slab(c - r + 0.02, v - 0.1, c + r - 0.02, v + 0.012, 8.0 + i * 0.25, 8.015 + i * 0.25, o.row))),
      slab(c - r - out, back - 0.6, c + r + out, v + out, top - 0.02, top + 0.05, LINING), slab(c - r - out - 0.03, back - 0.6, c + r + out + 0.03, v + out + 0.03, top + 0.04, top + 0.22, WHITE), hull(TILES, ...H(c - r - out, c + r + out, v + out, top + 0.22), ...H(c - r - out, c + r + out, back - 1.6, top + 0.22), ...H(c - 0.6, c + 0.6, v - 0.55, top + 0.78), ...H(c - 0.6, c + 0.6, back - 1.6, top + 0.78)),
      hull(o.shingle, ...[v + 0.1, back - 1.4].flatMap((d): P3[] => [[c - 1.45, d, top + 0.22], [c + 1.45, d, top + 0.22], [c, d, top + 0.92]])), ...[-1, 1].flatMap((j) => K.slope([[X(c + j * 1.72), v + 0.36, top + 0.2], [X(c), v + 0.36, top + 1.04], [X(c), back - 1.6, top + 1.04], [X(c + j * 1.72), back - 1.6, top + 0.2]], TILES, LINE, 0.07)), ...K.barge(...span(c - 1.72, c + 1.72), top + 0.2, [X(c), top + 1.04], v + 0.4, WHITE, 0.13),
      ...(() => { const V = h.front(c - r, c + r, v, 0.02); K.sash(K.lift(V, 0.05), X(c - 1.2), X(c + 1.2), 8.1, 9.6, { lights: 3, rail: 0.28, sill: false }); return [K.on(V, X(c - 1.34), X(c + 1.34), 7.98, 9.74, 0.02, WHITE, -0.12), K.on(V, X(c - 1.42), X(c + 1.42), 7.92, 8.02, 0.1, WHITE, -0.1)]; })(),
    ];
  };
  const front = (): RoofPart[] => {
    const u0 = w + 0.95, small = k > 0 ? [4.45, 5.3] : [4.42, 5.28];
    K.sash(F, X(small[0]!), X(small[1]!), 4.85, 6.25, { rail: 0.32 }); K.sash(mid, X(1.36), X(2.3), 5.0, 6.52, { rail: 0.3, sill: false }); for (const W of [near, far]) { const m = W.F.length / 2; K.sash(W, m - 0.36, m + 0.36, 5.0, 6.52, { rail: 0.3, sill: false }); } K.sash(K.lift(F, 0.07), X(1.1), X(3.3), f + 0.55, f + 2.05, { lights: 3, rail: 0.35 });
    return [
      hull(WHITE, ...[4.15, 6.8].flatMap((y) => [...ORIEL.map(([d, b]): P3 => [d, w + b, y]), [3.2, w - 0.3, y] as P3, [0.55, w - 0.3, y] as P3])), K.course(ring, 4.84, 4.95, 0.08, WHITE), K.course(ring, 6.62, 6.76, 0.04, '#b9b8b1'), ...nearOnly([mid, near, far].map((W) => bar(W.F, 0.1, W.F.length - 0.1, 4.26, 4.76, -0.06, '#b7b6b0', -0.1))), slab(1.2, u0 - 0.05, 2.45, u0 + 0.01, 4.12, 4.18, '#a9a89f'),
      ...crown(F, X(small[0]!), X(small[1]!), 6.25, 0.08, o.frame, '#6f4b3e', { deep: 0.22, shade: '#3c2a22' }),
      K.on(F, X(1.02), X(3.38), f + 0.48, f + 2.52, 0.0, o.frame, -0.1), ...range(3).map((i) => K.on(F, X(1.16 + i * 0.74), X(1.16 + i * 0.74 + 0.6), f + 2.12, f + 2.44, 0.04, GLASS, -0.05)), ...K.door(F, X(4.42), X(5.42), f, f + 2.3, { frame: o.frame, leaf: o.door, light: 0.0, panes: o.balcony ? PANES.top : PANES.four, knob: k > 0 ? 'l' : 'r' }), ...houseNumber(F.F, F.s(X(4.0)), f + 1.6, 0.17, o.number, '#24201d', 0.02), ...nearOnly([K.on(F, X(4.0) - 0.05, X(4.0) + 0.05, f + 1.95, f + 2.12, 0.1, '#d8c79a', -0.05)]),
      ...K.pipe(F, X(e - 0.08), P.high + 0.1, 6.6, WHITE, 0.4), K.course([[span(0, e)[0], w], [span(0, e)[1], w]], 0, 0.8, 0.04, '#6a5f56', 'rough-stone'),
    ];
  };
  const porch = (): RoofPart[] => {
    const b = P.b, s0 = 4.18, s1 = 5.18, g = 0.27, V = h.front(0, e, b), y1 = L.porch.low, pier = (d0: number, d1: number, y: number): RoofPart[] => [K.block4(...([span(d0, d1)[0], b - 0.46, span(d0, d1)[1], b] as const), 0, y, PIER, 'brick', '#9a7060'), slab(d0 - (d0 ? 0.07 : 0), b - 0.53, d1 + 0.07, b + 0.07, y, y + 0.14, '#9b9484')], rail = (p: number, q: number): RoofPart[] => K.fence([[X(p), b - 0.14, f], [X(q), b - 0.14, f]], 0.94, o.paint, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 });
    const pierTop = o.balcony ? 1.95 : 2.5;
    return [
      slab(0, w, e + 0.05, b, f - 0.1, f, '#5e6468'), slab(0, b - 0.1, s0, b + 0.02, f - 0.32, f - 0.02, o.paint), ...lattice(V, X(g), X(s0), 0.03, f - 0.3, o.skirt, o.lath), slab(e - 0.03, w, e + 0.05, b - 0.46, 0, f - 0.08, o.skirt), ...pier(0, g, pierTop), ...pier(e - 0.32, e + 0.16, pierTop), ...rail(g, s0 - 0.04), ...K.fence([[X(e), b - 0.46, f], [X(e), w + 0.1, f]], 0.94, o.paint, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }),
      ...stair(K, ...([span(s0, s1)[0], span(s0, s1)[1], b, f, 7, 0.24] as const), { step: '#4c5357', worn: o.balcony ? '#85786a' : '#5f676b', rail: o.paint }),
      ...(o.balcony ? balcony() : [...pent(K, ...span(0, e + 0.4), w, b, y1, P.high, { tiles: '#3c3e41', line: '#303235' }, WHITE), slab(0, b - 0.3, 0.08, b - 0.16, pierTop + 0.14, y1 - 0.3, o.posts), slab(e - 0.16, b - 0.3, e, b - 0.14, pierTop + 0.14, y1 - 0.3, o.posts)]),
      ...shrub(K, X(3.6), b + 0.45, 0.28, 0.4, 2390 + k + Number(o.number), HEDGE),
    ];
  };
  const balcony = (): RoofPart[] => {
    const b = P.b, r = e + 0.4, y = P.low, edge = P.edge, z = y + 0.08, post = (d: number): RoofPart[] => [slab(d - 0.05, edge - 0.32, d + 0.05, edge - 0.22, z, z + 1.12, OLD), hull(OLD, ...[d - 0.03, d + 0.03].flatMap((u): P3[] => [[u, edge - 0.24, z + 0.55], [u, edge - 0.24, z + 0.68], [u, edge + 0.04, z], [u, edge - 0.06, z]]))];
    return [
      slab(0, b - 0.42, r - 0.3, b - 0.1, 3.3, 3.66, WHITE), slab(r - 0.6, w, r - 0.3, b - 0.2, 3.3, 3.66, WHITE), slab(0, w, r - 0.4, b - 0.3, 3.58, 3.64, LINING), slab(0, w, r - 0.08, edge - 0.12, 3.64, 3.78, WHITE), slab(0, w, r, edge, 3.78, y, '#aeada6'), slab(0, w, r - 0.1, edge - 0.08, y, z, '#5b554c'),
      ...pillar(K, X(0.13 * k * k), b - 0.24, 2.09, 3.32, WHITE, undefined, 0.115), ...pillar(K, X(e - 0.08), b - 0.24, 2.09, 3.32, WHITE, undefined, 0.115), ...K.fence([[X(0), edge - 0.27, z], [X(r - 0.3), edge - 0.27, z], [X(r - 0.3), w + 0.1, z]], 1.05, OLD, { pitch: 0.15, width: 0.05, thick: 0.03, rail: 0.09 }), ...[1.2, 2.9, 4.4, r - 0.3].flatMap(post),
    ];
  };
  const back = (o2: { whole: boolean }): RoofPart[] => {
    const y = LONG.rear, B = K.lift(K.back(...span(0, o2.whole ? e : L.notch!.d), L.back), 0.09), rows = [[1.3, 2.9], [4.4, 6.0], [7.5, 9.0]] as const;
    for (const d of [1.2, 3.4]) for (const [y0, y1] of rows) K.sash(B, X(d - 0.45), X(d + 0.45), y0, y1);
    const [p, q] = span(0, e), [m, n] = span(0, L.notch!.d);
    return o2.whole ? [...deck(K, ...([span(0, LONG.lean)[0], L.back, span(0, LONG.lean)[1]] as const), LONG.fall.b, y, '#53565a', '#6d6a64', 0.1)] : [...deck(K, p, L.notch!.b, q, LONG.fall.b, y, '#a6a8a7', '#6d6a64', 0.1), ...deck(K, m, L.back, n, L.notch!.b, y, '#a6a8a7', '#6d6a64', 0.1)];
  };
  const profile = (name: string, parts: RoofPart[], pads: readonly string[]): BuildingProfile => ({
    osm: house.osm, name, style: 'blank', wall: o.brick, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: o.seam, doors: [{ wall: K.ab(X(4.92), w), width: 0.95, height: 3.2, shape: 'rect' }], roofParts: [...roof(), ...front(), ...porch(), ...parts, ...yards(K, house, pads), ...K.joinery()],
  });
  return { ...h, K, back, profile };
}
export const FIRST: Omit<LongLook, 'number' | 'door'> = { brick: '#654a3e', seam: '#7a6256', shingle: '#3f4246', row: '#33363a', frame: '#c3c2ba', paint: '#454b52', skirt: '#2f3338', lath: '#555c65', balcony: true, posts: WHITE };
export const SECOND: Omit<LongLook, 'number' | 'door'> = { brick: '#6f4c3e', seam: '#84695c', shingle: '#657580', row: '#55636d', frame: '#c4bd9d', paint: '#2e3336', skirt: '#23272a', lath: '#3c4245', balcony: false, posts: WHITE };
