import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { frieze, houseNumber, porchPost } from './baldwin-south-pieces.ts';
import { eastHouse, low } from './henry-east-south-pieces.ts';
import { PAIR as P } from './henry-east-south-plan.ts';
import type { Skin } from './huron-gabled.ts';

const PAINT = '#973031', SEAM = '#842a2b', WHITE = '#cdccc7', TILES = { tiles: '#54555a', line: '#46474b' }, STONE = '#a5a29a', GREEN = '#3f5e4c';
export const LOOK = { paint: PAINT, seam: SEAM, white: WHITE, tiles: TILES.tiles } as const;
export function pairHouse(house: House, k: 1 | -1, o: { number: string; door: string; siding: Skin }) {
  const T = eastHouse(house, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, P.S), { K, slab, skin } = T, BRICK: Skin = { colour: PAINT, kind: 'painted-brick', mortar: SEAM }, X = (d: number): number => P.party + k * d, F = T.face(P.wall), B = T.face(P.face), G = k < 0 ? P.gable9 : P.gable7, Q = P.porch, y = P.floor;
  const a0 = k < 0 ? P.a0 : P.party, a1 = k < 0 ? P.party : P.a1, [l, r] = k < 0 ? P.bay9 : P.bay7, out = k < 0 ? P.a0 : P.a1, w = k < 0 ? P.wing.a0 : P.wing.a1, q0 = k < 0 ? Q.a0 : P.party, q1 = k < 0 ? P.party : Q.a1, f = Q.b - 0.15;
  const side = (a: number, b0: number, b1: number, top: number, s: Skin): RoofPart => skin(k < 0 ? [[a, b0], [a, b1]] : [[a, b1], [a, b0]], 0, top, s), door: [number, number] = k < 0 ? [155.68, 156.6] : [157.05, 157.95], open: [number, number, number] = k < 0 ? [P.a0, G.a + G.half, 4.4] : [G.a - G.half, P.a1, 4.4];
  const front = (): RoofPart[] => [
    skin([[a0, P.wall], [a1, P.wall]], 0, 6.05, BRICK), skin([[l, P.wall], [l, P.face], [r, P.face], [r, P.wall]], 0, 5.9, BRICK), ...T.slopes(a0, a1, P.wall, TILES, WHITE, GREEN, open), ...T.crest(G, P.face, TILES, { board: WHITE, deep: 0.3, over: 0.36, fill: BRICK, ledge: false }),
    ...nearOnly([[5.95, 6.1], [3.2, 3.32], [2.95, 3.05]].map(([u, v]) => K.course([[l, P.face], [r, P.face]], u!, v!, 0.1, '#852c2d'))), ...T.twin(B, G.a - 0.82, G.a + 0.82, 3.85, 5.65, 0.26, WHITE, STONE), ...low(K, F, k < 0 ? 155.62 : 157.05, k < 0 ? 156.52 : 157.95, 3.9, 5.62, { frame: WHITE, ring: '#852c2d', sill: STONE }), ...low(K, B, G.a - 0.52, G.a + 0.52, 0.95, 2.72, { frame: WHITE, ring: '#852c2d', sill: STONE }),
    ...T.door(F, ...door, y, 2.6, { frame: WHITE, leaf: o.door, panes: [[0.2, 0.42, 0.8, 0.9]], knob: k < 0 ? 'l' : 'r' }), side(out, P.back, P.wall, 6.0, BRICK), ...T.end(out, k, P.back, P.wall, BRICK), ...K.pipe(F, k < 0 ? 155.42 : 158.28, 0.2, 5.95, GREEN, 0.3),
  ];
  const porch = (): RoofPart[] => {
    const S = K.lift(K.front(100, 200, Q.b), -0.12);
    return [
      slab(q0, P.wall, q1, Q.b, 0, y, '#87847d'), ...T.flight(k < 0 ? 155.3 : 157.0, k < 0 ? 156.55 : 158.25, Q.b, y, 2, 0.32, '#8f8c85'), slab(q0, P.wall, q1, Q.b + 0.12, 3.12, 3.24, '#3e3f42'), slab(q0, Q.b - 0.16, q1, Q.b, 2.98, 3.12, WHITE), slab(k < 0 ? q0 : q1 - 0.12, P.wall, k < 0 ? q0 + 0.12 : q1, Q.b, 2.98, 3.12, WHITE), slab(q0 + 0.05, P.wall, q1 - 0.05, Q.b - 0.1, 3.06, 3.12, '#a9aeb8'),
      ...(k < 0 ? [155.02, 156.72] : [158.52]).flatMap((a) => porchPost(K, a, f, y, y + 0.9, 3.0, WHITE)), ...frieze(S, k < 0 ? 155.1 : 156.82, k < 0 ? 156.64 : 158.44, 2.6, 2.96, WHITE, { pitch: 0.11, bracket: 0.3 }), ...nearOnly([slab(k < 0 ? 154.6 : 158.65, f - 0.05, k < 0 ? 154.95 : 159.05, f + 0.05, y, y + 0.8, GREEN)]),
      ...houseNumber(K.front(100, 200, f + 0.065).F, (k < 0 ? 155.02 : 158.52) - 100, 1.05, 0.13, o.number, '#2e3032', 0.012),
    ];
  };
  const behind = (): RoofPart[] => {
    const W = P.wing, S = K.lift(k < 0 ? K.west(w, -20, 10) : K.east(w, -20, 10), 0.1), e = w + k * 0.28, m = P.party, z = W.eave - 0.12, slope: P3[] = [[e, W.b - 0.28, z], [m, W.b - 0.28, W.ridge], [m, 0.2, W.ridge], [e, 0.2, z]];
    T.lights(S, [[-4.0, 3.8, 5.1, 0.4], [-6.8, 3.8, 5.1, 0.4], [-5.2, 1.1, 2.6, 0.45]]); T.lights(T.rearFace(W.b), []); K.sash(T.rearFace(W.b), X(1.6), X(2.5), 3.8, 5.1); T.lights(T[k < 0 ? 'left' : 'right'](out), [[1.6, 3.9, 5.5, 0.4]]);
    return [
      ...K.slope(slope, TILES.tiles, TILES.line, 0.13), side(w, W.b, P.back, W.eave - 0.05, o.siding), skin(k < 0 ? [[m, W.b], [w, W.b]] : [[w, W.b], [m, W.b]], 0, W.eave - 0.05, o.siding), K.hull(o.siding.colour, ...[W.b - 0.07, W.b + 0.3].flatMap((b): P3[] => [[w, b, W.eave - 0.2], [m, b, W.eave - 0.2], [m, b, W.ridge - 0.16]])),
      K.hull(WHITE, ...[W.b - 0.32, W.b - 0.27].flatMap((b): P3[] => [[e, b, z], [m, b, W.ridge], [e, b, z - 0.2], [m, b, W.ridge - 0.22]])), ...T.shed(Math.min(m, w) + 0.05, Math.max(m, w) - 0.05, P.low.b, W.b, 2.3, 2.95, o.siding, TILES, WHITE),
    ];
  };
  return { ...T, X, F, B, G, front, porch, behind, doorAt: K.ab((door[0] + door[1]) / 2, P.wall) };
}
