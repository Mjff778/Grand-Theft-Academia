import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { Slopes } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { spandrel } from './kit/cecil-north-bays.ts';
import { H173 as H, NO_173 } from './kit/huron-college-plan.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { peak, verge } from './kit/spadina-crescent-pieces.ts';

const STONE = '#b3a78f', JOINT = '#978b74', CAST = '#b5a78f', FRAME = '#a79a85', TILES = '#4c4f54', LINE = '#3d4045', BROWN = '#8d7d68', BRICK: Skin = { colour: '#8d8881', kind: 'brick', mortar: '#a09b94' }, FACE: Skin = { colour: STONE, kind: 'rough-stone', mortar: JOINT }, FLOOR = H.floor;
const S: Slopes = { front: H.slope.front, back: [H.back, 7.0], ridge: [H.slope.b, H.slope.y] }, T = gabledKit(NO_173, { brick: STONE, mortar: JOINT, frame: FRAME, sill: CAST, shade: '#5c5445' }, S), { K } = T, { slab, hull } = K, F = K.lift(K.front(H.a0, H.a1, H.wall), 0.1), roof = { tiles: TILES, line: LINE };

const front = (): RoofPart[] => {
  const D = H.dormer, W = K.lift(K.front(H.a0, H.a1, H.wall + 0.1), 0.05), c = (D.a0 + D.a1) / 2, half = (D.a1 - D.a0) / 2 + 0.28, e = H.wall + 0.45, foot = D.eave - 0.12, m = (D.y - foot) / half;
  for (const [p, q, y0, y1] of [[-127.72, -126.0, 5.3, 6.72], [-124.6, -122.98, 5.3, 6.72], [-127.72, -126.0, 2.05, 3.8]] as const) K.sash(F, p, q, y0, y1, { lights: 2, rail: 0 });
  K.sash(W, -127.08, -126.42, 8.05, 9.2, { rail: 0 }); K.sash(W, -123.95, -123.35, 8.05, 9.15, { rail: 0 }); K.sash(F, -127.3, -126.35, 0.35, 0.9, { rail: 0 });
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 7.7, FACE, 0.09), T.skin([[H.a0, H.back], [H.a0, H.wall]], 0, 7.6, BRICK), T.skin([[H.a1, H.wall], [H.a1, H.back]], 0, 7.6, BRICK),
    ...([[-127.72, -126.0, 6.72], [-124.6, -122.98, 6.72], [-127.72, -126.0, 3.8]] as const).map(([p, q, y]) => K.on(F, p - 0.12, q + 0.12, y + 0.02, y + 0.24, 0.05, CAST)), ...nearOnly([K.course([[H.a0, H.wall], [H.a1, H.wall]], 4.3, 4.42, 0.13, CAST), ...[-126.86, -123.8].map((a) => K.on(F, a - 0.09, a + 0.09, 6.74, 7.05, 0.08, CAST))]), K.course([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.95, 0.12, '#a99d86', 'rough-stone', JOINT),
    ...T.crest(H.gable, H.wall + 0.1, roof, { board: BROWN, deep: 0.24, over: 0.32, fill: FACE, ledge: false }),
    hull(STONE, ...[H.wall + 0.08, H.slope.b - 0.4].flatMap((b): P3[] => [[D.a0, b, 7.5], [D.a1, b, 7.5], [D.a0, b, foot], [D.a1, b, foot], [c, b, D.y - 0.14]])), T.skin([[D.a0, H.wall], [D.a1, H.wall]], 7.65, foot + 0.02, FACE, 0.12), ...peak(K, [D.a0, H.wall + 0.1], [D.a1, H.wall + 0.1], { at: c, half, foot, y: D.y }, foot, STONE, 'rough-stone', JOINT, 0.03),
    ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * half, e, foot], [c, e, D.y], [c, H.slope.b - 0.6, D.y], [c + k * half, H.slope.b - 0.6, foot]], TILES, LINE, 0.1)), ...verge(K, c, half + 0.02, foot, D.y, e + 0.05, H.wall + 0.1, BROWN, Math.min(0.2, m), '#8f857a'),
  ];
};
const top = (): RoofPart[] => {
  const [e, y] = H.slope.front, { b, y: up } = H.slope, G = H.gable, D = H.dormer, eaves = [[H.a0 - 0.1, G.a - G.half], [G.a + G.half, D.a0 - 0.2], [D.a1 + 0.2, H.a1 + 0.1]] as const;
  const E = K.lift(K.east(H.a1, H.back, H.wall), 0.09), W = K.lift(K.west(H.a0, H.back, H.wall), 0.09), B = K.lift(K.back(H.a0, H.a1, H.back), 0.09);
  T.lights(W, [[-21.6, 8.1, 9.2, 0.4], [-22.6, 5.2, 6.6, 0.4], [-27.2, 5.2, 6.6, 0.4], [-27.2, 8.1, 9.2, 0.4], [-24.4, 2.0, 3.4, 0.45]]); T.lights(E, [[-23.4, 5.2, 6.6, 0.4], [-29.0, 5.2, 6.6, 0.4], [-29.0, 8.1, 9.2, 0.4]]); for (const a of [-126.6, -123.2]) for (const v of [4.6, 7.4]) K.sash(B, a - 0.7, a + 0.7, v, v + 1.6, { lights: 2 });
  return [
    ...K.slope([[H.a0 - 0.1, e, y], [H.a1 + 0.1, e, y], [H.a1 + 0.1, b, up], [H.a0 - 0.1, b, up]], TILES, LINE, 0.16), ...eaves.flatMap(([p, q]) => (q - p < 0.1 ? [] : [slab(p, H.wall, q, e - 0.02, y - 0.28, y - 0.08, BROWN), K.gutter(p, q, e, y + 0.02, BROWN)])),
    ...T.rear(H.a0, H.a1, H.back, H.top, BRICK, { deck: '#5f6266', rim: '#77736c', from: b + 0.1 }), ...([[H.a0, -1], [H.a1, 1]] as const).map(([a, k]) => hull(BRICK.colour, ...[a + k * 0.08, a - k * 0.12].flatMap((v): P3[] => [[v, H.wall + 0.06, 7.4], [v, b, 7.4], [v, b, up - 0.12], [v, H.wall + 0.06, 7.55]]))),
    slab(-125.4, -26.4, -124.2, -25.2, 9.98, 10.3, '#8f9496'), ...T.shed(-127.4, -122.0, -38.2, H.back, 2.7, 3.3, BRICK, { tiles: '#8b8f92', line: '#70757a' }, '#5c5f62'),
  ];
};
const portico = (): RoofPart[] => {
  const P = H.porch, c = (P.a0 + P.a1) / 2, half = 1.72, e = P.b + 0.25, foot = 3.92, y = 4.98, M = K.front(P.a0, P.a1, P.b + 0.02), G = { at: c, half, foot, y };
  return [
    ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * half, e, foot], [c, e, y], [c, H.wall, y], [c + k * half, H.wall, foot]], TILES, LINE, 0.09)), ...verge(K, c, half + 0.02, foot, y, e + 0.05, P.b, BROWN, 0.2, '#a39886'), ...peak(K, [P.a0, P.b], [P.a1, P.b], G, foot + 0.22, STONE, 'stucco', STONE, 0.02),
    ...spandrel(M, P.a0 + 0.3, P.a1 - 0.3, 3.45, 4.16, [P.a0 + 0.02, P.a1 - 0.02], CAST, '#c1b49c', { rise: 0.6, t0: -0.26 }), ...[P.a0 + 0.02, P.a1 - 0.3].flatMap((a) => [slab(a, P.b - 0.26, a + 0.28, P.b + 0.02, FLOOR, 3.5, CAST), slab(a - 0.05, P.b - 0.31, a + 0.33, P.b + 0.07, FLOOR, FLOOR + 0.16, '#c1b49c'), slab(a - 0.05, P.b - 0.31, a + 0.33, P.b + 0.07, 3.36, 3.48, '#c1b49c'), slab(a, H.wall, a + 0.2, P.b - 0.2, 3.5, 4.0, CAST)]),
    slab(P.a0 - 0.04, H.wall, P.a1 + 0.04, P.b + 0.08, 0, FLOOR, '#a6978a'), ...K.flight(-124.8, -123.1, P.b + 0.08, FLOOR, 6, 0.28, '#998880', '#aa9c94'), ...[-124.86, -123.04].flatMap((a) => K.fence([[a, P.b + 0.05, FLOOR], [a, P.b + 1.45, 0.22]], 0.95, IRON, { pitch: 0.12 })),
    ...K.door(F, -124.6, -123.55, FLOOR, 3.45, { frame: FRAME, leaf: '#b0a48f', panes: [[0.2, 0.3, 0.8, 0.92]], knob: 'r' }), slab(-123.55, H.wall, -123.2, H.wall + 0.15, FLOOR, 3.45, FRAME), ...nearOnly([K.on(F, -123.48, -123.27, FLOOR + 0.2, 3.3, 0.06, GLASS)]),
    ...K.fence([[-128.1, H.wall + 0.15, 0.1], [-128.1, -17.45, 0.1], [-125.5, -17.45, 0.1]], 1.0, IRON, { pitch: 0.12 }), K.paving(-128.1, -18.4, -125.5, -17.5, '#a9a59c'),
    ...[-125.5, -122.2].flatMap((a) => [slab(a - 0.16, P.b + 0.35, a + 0.16, P.b + 0.67, 0, 0.45, '#b9b2a4'), ...shrub(K, a, P.b + 0.51, 0.22, 0.85, Math.round(-a * 10))]),
  ];
};
const yard = (): RoofPart[] => [K.paving(-125.0, -15.4, -122.7, -9.6, '#b4b2ab'), ...range(3).flatMap((i) => shrub(K, -127.6 + 0.9 * i, -13.6, 0.5, 0.7 + 0.15 * i, 1730 + i)), K.paving(-125.3, -15.4, -125.1, -9.6, CONCRETE, 0.15)];

export default {
  osm: NO_173.osm, name: '173 Huron Street', style: 'blank', wall: STONE, roof: TILES, trim: CAST, glass: GLASS, surface: 'rough-stone', mortar: JOINT,
  doors: [{ wall: K.ab(-124.07, H.wall), width: 1.05, height: 3.45, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...portico(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
