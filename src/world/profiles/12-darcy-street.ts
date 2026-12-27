import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, letters, nearOnly, painted, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { wing } from './kit/darcy-mansards.ts';
import { H12 as H, NO_12 } from './kit/darcy-mccaul-plan.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { flaking, fret, westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights, doubleDoor } from './kit/ross-gables.ts';

const BRICK = '#8d4c36', SEAM = '#7c4331', BUFF = '#b9a479', WHITE = '#c9c7c0', STONE = '#8d857a', FRAME = '#4d3b36', TILES = { tiles: '#454b4f', line: '#383d41' }, IRON = '#2b2c2d', WORN = '#a68f80', GREY = { tiles: '#5f6669', line: '#4f5558' };
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, G = H.gable, P = H.porch, y = H.floor;
const T = westHouse(NO_12, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE }, H.S, [H.a0, H.a1]), { K, slab, hull, skin } = T, A = T.face(H.face), F = T.face(H.wall), E = T.right(H.a1, 0.1);

const front = (): RoofPart[] => {
  const D = K.lift(F, 0), c = F.s(-12.95), fan = range(9).map((i): Pt => [c + 0.6 * Math.cos((i * Math.PI) / 8), 2.42 + 0.52 * Math.sin((i * Math.PI) / 8)]);
  return [
    skin([[H.a0, H.back], [H.a0, H.face], [H.step, H.face], [H.step, H.wall], [H.a1, H.wall], [H.a1, H.back]], 0, 6.25, COAT), K.course([[H.a0, H.face], [H.step, H.face]], 0, 0.55, 0.11, STONE, 'rough-stone'),
    ...[-16.62, -15.55].flatMap((a) => T.arched(A, a, 4.0, 0.58, 1.75, { ring: BUFF, sill: STONE, frame: FRAME })), ...T.arched(A, G.a, 6.65, 0.44, 0.85, { ring: BUFF, sill: STONE, frame: FRAME }), ...low(K, F, -13.42, -12.52, 3.95, 5.65, { frame: FRAME, ring: BUFF, sill: false }),
    ...[[-17.35, 4.7], [-17.35, 5.4], [-14.8, 4.7], [-14.8, 5.4], [-13.75, 4.6], [-13.75, 5.2], [-12.2, 4.6], [-12.2, 5.2], [-11.7, 5.0], [-11.7, 5.6]].flatMap(([a, v], i) => nearOnly([K.on(i < 4 ? A : F, a! - (i % 2 ? 0.1 : 0.16), a! + (i % 2 ? 0.1 : 0.16), v!, v! + 0.3, 0.015, BUFF)])), ...flaking(A, -17.8, -14.3, 5.0, 6.3, 6, 12, WORN), ...flaking(F, -14.0, -11.6, 4.0, 6.1, 6, 13, WORN),
    skin(H.bay, 0, 3.3, COAT), K.course(H.bay, 0, 0.5, 0.1, STONE, 'rough-stone'), ...bayLights(K, H.bay, [[0.75, 2.62]], { half: 0.5, side: 0.24, frame: FRAME, sill: STONE, arch: [FRAME, BUFF] }, 0.1), K.course(H.bay, 3.2, 3.52, 0.2, WHITE), K.course(H.bay, 3.5, 3.62, 0.3, WHITE), hull('#5a5e60', ...[[-17.75, H.face], [-17.05, -3.5], [-15.1, -3.5], [-14.4, H.face]].flatMap(([a, b]): P3[] => [[a!, b!, 3.58]]), [-17.3, H.face, 3.85], [-14.8, H.face, 3.85]), K.on(T.face(-3.75, 0.1), -15.95, -15.35, 0.8, 1.15, 0.3, '#c4c4bf'),
    ...doubleDoor(K, D, -13.55, -12.35, y, 2.36, 0, WHITE, '#4f342b'), ...painted(D.F, [range(9).map((i): Pt => [c + 0.7 * Math.cos((i * Math.PI) / 8), 2.36 + 0.64 * Math.sin((i * Math.PI) / 8)])], WHITE, 0.03), ...painted(D.F, [fan], '#39332f', 0.045), ...nearOnly(range(4).map((i) => { const t = ((i + 1) * Math.PI) / 5; return D.F.solid([[c - 0.012, 2.42], [c + 0.012, 2.42], [c + 0.56 * Math.cos(t) + 0.012, 2.42 + 0.48 * Math.sin(t)], [c + 0.56 * Math.cos(t) - 0.012, 2.42 + 0.48 * Math.sin(t)]], 0.04, 0.06, WHITE); })),
  ];
};
const roofs = (): RoofPart[] => [
  ...T.slopes(H.a0, H.a1, H.wall, TILES, WHITE, WHITE, [H.a0, G.a + G.half, H.face]), ...T.crest(G, H.face, TILES, { board: WHITE, deep: 0.2, over: 0.4, fill: COAT, ledge: false }), ...fret(K, G, H.face + 0.44, { board: WHITE, hole: '#6f5a50', n: 6, deep: 0.34 }), hull('#56706a', [G.a - 0.09, H.face + 0.4, G.y - 0.1], [G.a + 0.09, H.face + 0.4, G.y - 0.1], [G.a, H.face + 0.5, G.y - 0.1], [G.a, H.face + 0.3, G.y - 0.1], [G.a, H.face + 0.4, G.y + 0.75]), slab(G.a - 0.14, H.face + 0.36, G.a + 0.14, H.face + 0.44, G.y + 0.28, G.y + 0.36, '#56706a'),
  ...T.end(H.a0, -1, H.back, H.wall, COAT), ...T.end(H.a1, 1, H.back, H.wall, COAT), ...T.rake(H.a1, 1, '#6a4236', 0.12), ...T.rake(H.a0, -1, '#6a4236', 0.12), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.2, COAT), ...K.stack(-17.55, -9.3, 0.6, 0.6, 7.6, 10.4, '#96472f', SEAM, STONE, 1), slab(H.a1 - 0.2, H.wall - 0.1, H.a1 + 0.12, H.wall + 0.3, 5.7, 6.7, STONE), ...K.pipe(F, -11.95, 3.7, 6.0, WHITE, 0.3), ...K.pipe(A, -17.8, 0.3, 6.0, WHITE, 0.3), K.on(E, -8.2, -7.9, 4.3, 4.55, 0.12, '#6d7a78'),
];
const porch = (): RoofPart[] => {
  const f = P.b - 0.02, S = K.lift(K.front(P.a0, P.a1, P.b), 0.02), c = S.s(-13.47);
  return [
    ...canopy(K, P.a0, P.a1, H.wall, f, P.beam, P.top, WHITE, WHITE, '#6a6d6e'), ...[-15.2, -11.78].map((a) => K.block4(a - 0.27, P.b - 0.62, a + 0.27, P.b - 0.08, 0, P.beam + 0.02, BRICK, 'brick', SEAM)), slab(-15.3, H.wall, -11.55, P.b, 0, y, '#a09c93'), slab(-13.6, P.b - 0.05, -12.2, P.b + 0.3, 0, 0.1, '#a09c93'),
    S.F.slab(S.s(-14.88), S.s(-12.06), 0.0, 0.1, 2.62, 0.66, '#cfcec9'), ...letters(S.F, c, 2.99, 0.2, 'ENG SUEY SUN', '#9c3a35', 0.115, 2.5, 0.2), ...letters(S.F, c, 2.72, 0.16, 'ASSOCIATION OF ONTARIO', '#5a4a48', 0.115, 2.6, 0.15),
    ...K.fence([[-14.15, H.face + 0.2, P.top], [P.a0 + 0.1, P.b, P.top], [P.a1 - 0.05, P.b, P.top], [P.a1 - 0.05, H.wall + 0.1, P.top]], 0.92, IRON, { pitch: 0.17 }), ...K.fence([[-14.95, P.b - 0.1, y], [-13.65, P.b - 0.1, y]], 0.95, IRON, { pitch: 0.14 }), K.on(T.face(P.b - 0.35, 0), -12.12, -12.05, 0.2, 3.2, 0.06, WHITE), ...dustbin(K, -14.75, -3.6, '#2f5a3e'), ...dustbin(K, -14.1, -4.1),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.rear, L = H.low; K.sash(T.rearFace(R.b), -14.8, -13.8, 3.9, 5.1, { sill: STONE }); T.lights(T.right(R.a1, 0.1), [[-18.0, 1.1, 2.6, 0.42]]);
  return [...wing(T, R, H.back + 0.1, COAT, GREY, WHITE), ...T.rear(L.a0, L.a1, L.b, L.top, COAT, { deck: '#6f7678', rim: '#8f8b83', from: R.b, at: [-15.8, -13.2], rows: [[1.2, 2.4]] })];
};
const yard = (): RoofPart[] => [slab(-17.9, -2.05, -14.3, 1.88, 0, 0.1, '#7c8f3e'), slab(-14.35, -2.0, -14.2, 1.85, 0, 0.24, '#6f5c47'), K.paving(-13.8, -1.9, -12.1, 1.8, '#9a968d', 0.12)];
export default {
  osm: NO_12.osm, name: "12 D'Arcy Street", style: 'blank', wall: BRICK, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-12.95, H.wall), width: 1.2, height: 2.4, shape: 'rect' }], roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
