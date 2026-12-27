import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { surround } from './kit/baldwin-north-gables.ts';
import { GLASS, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { wing } from './kit/darcy-mansards.ts';
import { H10 as H, NO_10 } from './kit/darcy-mccaul-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { sticks } from './kit/ross-gables.ts';

const ORANGE = '#b9763f', WHITE = '#d0cfc9', SHADE = '#a56835', TILES = { tiles: '#5a5e60', line: '#494d4f' }, BROWN = { tiles: '#7d7264', line: '#6a6054' }, TWIG = ['#7a6c55', '#6d604b', '#857760'] as const;
const COAT = { colour: ORANGE, kind: 'stucco' as const, mortar: ORANGE }, P = H.porch, c = (H.a0 + H.a1) / 2, half = (H.a1 - H.a0) / 2 + 0.28, foot = H.eave + 0.02;
const T = westHouse(NO_10, { brick: ORANGE, mortar: ORANGE, frame: WHITE, sill: WHITE, surface: 'stucco' }, { front: [H.wall, H.eave], ridge: [-12.8, H.ridge], back: [H.back, H.eave] }, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall);

const front = (): RoofPart[] => {
  const G = { a: c, half, foot, y: H.ridge }, b = H.wall + 0.34;
  for (const [p, q] of [[-9.0, -8.2], [-6.25, -5.45]] as const) K.sash(F, p, q, 4.0, 5.65, { sill: WHITE });
  K.sash(F, -9.0, -8.1, 1.0, 2.5, { sill: WHITE });
  return [
    skin([[H.a1, H.back], [H.a0, H.back]], 0, H.eave, COAT), skin([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back]], 0, H.eave, COAT), ...[H.wall + 0.08, H.back - 0.08].map((d, i) => hull(ORANGE, ...[d, d + (i ? 0.2 : -0.2)].flatMap((v): P3[] => [[H.a0 - 0.08, v, H.eave - 0.02], [H.a1 + 0.08, v, H.eave - 0.02], [c, v, H.ridge - 0.12]]))),
    ...[[-9.0, -8.2], [-6.25, -5.45]].map(([p, q]) => surround(F, p!, q!, 4.0, 5.65, 0.14, WHITE)), surround(F, -9.0, -8.1, 1.0, 2.5, 0.12, WHITE),
    ...K.pitched('b', c, c - half, c + half, H.back - 0.25, b, H.ridge, foot, TILES.tiles, TILES.line, { thick: 0.13 }), ...K.barge(c - half, c + half, foot, [c, H.ridge], b + 0.04, WHITE, 0.24), ...sticks(K, G, b, [[0, H.ridge - 1.02, 1.12, H.ridge - 1.02, 0.1], [0, H.ridge - 1.05, 0, H.ridge - 0.2, 0.1]], WHITE, 0.0, 0.04), slab(H.a0 - 0.28, H.back, H.a0 - 0.05, b, H.eave - 0.12, H.eave, WHITE), slab(H.a1 + 0.05, H.back, H.a1 + 0.28, b, H.eave - 0.12, H.eave, WHITE),
    ...T.door(F, -6.42, -5.45, H.floor, 2.45, { frame: WHITE, leaf: '#4a4d50', panes: [[0.16, 0.2, 0.84, 0.92]] }), ...houseNumber(F.F, F.s(-6.85), 2.05, 0.18, '10', '#3a3a3a', 0.02), K.on(F, -7.05, -6.7, 1.45, 1.7, 0.1, '#33363a'),
  ];
};
const porch = (): RoofPart[] => [
  ...pent(K, P.a0 - 0.1, P.a1 + 0.1, H.wall, P.b, P.low, P.high, TILES, WHITE, [0.7, 0.7]), slab(P.a0 + 0.1, H.wall, P.a1 - 0.1, P.b, 0, H.floor, '#94908a'), slab(P.a0 + 0.1, P.b - 0.28, P.a1 - 0.1, P.b - 0.05, P.low - 0.32, P.low - 0.12, ORANGE), ...[-10.35, -7.6, -4.95].map((a) => slab(a - 0.2, P.b - 0.42, a + 0.2, P.b - 0.02, H.floor, P.low - 0.3, ORANGE)),
  slab(-10.15, P.b - 0.2, -7.8, P.b - 0.08, H.floor, 1.15, SHADE), slab(-6.5, P.b - 0.05, -5.3, P.b + 0.3, 0, 0.18, '#94908a'),
];
const hedge = (a0: number, b0: number, a1: number, b1: number, h: number, seed: number): RoofPart[] => {
  const n = Math.max(3, Math.round((a1 - a0 + b1 - b0) / 0.09)); let v = seed; const rnd = (): number => { v = (v * 48271) % 2147483647; return v / 2147483647; };
  return [hull(TWIG[1], ...[[0.12, 0], [0, h * 0.5], [0.1, h * 0.92]].flatMap(([d, y]): P3[] => [[a0 + d!, b0 + d!, y!], [a1 - d!, b0 + d!, y!], [a1 - d!, b1 - d!, y!], [a0 + d!, b1 - d!, y!]])), ...nearOnly(range(n).map((i) => { const a = a0 + rnd() * (a1 - a0), b = b0 + rnd() * (b1 - b0), y = h * 0.8 + rnd() * h * 0.12, u = (rnd() - 0.5) * 0.25, w = (rnd() - 0.5) * 0.25; return hull(TWIG[i % 3]!, [a - 0.03, b, y - 0.1], [a + 0.03, b, y - 0.1], [a, b + 0.03, y - 0.1], [a + u, b + w, y + 0.24]); }))];
};
const yard = (): RoofPart[] => [slab(-9.9, -7.6, -4.7, 1.88, 0, 0.1, '#6b6248'), K.paving(-9.75, -7.4, -8.85, 1.8, '#8c847a', 0.14), ...hedge(-8.55, 0.75, -4.75, 1.7, 1.25, 1010), ...hedge(-8.55, -4.2, -7.8, 0.8, 1.2, 1011), ...hedge(-5.4, -4.2, -4.75, 0.8, 1.15, 1012)];
const behind = (): RoofPart[] => {
  const R = H.rear, L = H.low;
  for (const y of [1.1, 3.0]) K.sash(T.rearFace(R.b), -7.8, -6.9, y, y + 1.3, { sill: WHITE });
  return [...wing(T, R, H.back + 0.1, COAT, BROWN, WHITE), ...T.rear(L.a0, L.a1, L.b, L.top, { colour: '#8d8b85', kind: 'siding', mortar: '#7a7873' }, { deck: '#4a4e50', rim: '#75726c', from: R.b, at: [-7.0], rows: [[1.0, 2.1]] })];
};
export default {
  osm: NO_10.osm, name: "10 D'Arcy Street", style: 'blank', wall: ORANGE, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'stucco', mortar: ORANGE,
  doors: [{ wall: K.ab(-5.93, H.wall), width: 0.95, height: 2.45, shape: 'rect' }], roofParts: [...front(), ...porch(), ...yard(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
