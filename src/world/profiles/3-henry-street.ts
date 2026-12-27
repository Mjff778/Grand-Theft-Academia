import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { ribbed } from './kit/henry-east-south-pieces.ts';
import { H3 as H, NO_3 } from './kit/henry-east-south-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights } from './kit/ross-gables.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PAINT = '#7f3531', SEAM = '#6e2e2a', WHITE = '#cac8c1', BROWN = '#5a463a', PALE = '#a69c8c', TILES = '#5f4d42', LINE = '#4f4037', STONE = '#97938a', IRON = '#2a2b2d';
const T = glasgow(NO_3, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }), { K, slab, hull } = T, BRICK = { colour: PAINT, kind: 'painted-brick' as const, line: SEAM }, SIDING = { colour: '#a89c86', kind: 'siding' as const, line: '#968b76' }, F = K.lift(K.front(100, 200, H.wall), 0.1), P = H.porch, y = H.floor, f = P.b - 0.25;

const front = (): RoofPart[] => {
  const door = K.lift(F, 0.02), wall = (a: number, k: 1 | -1): RoofPart[] => {
    const p = a - 0.02 * k, q = a - 0.32 * k, top: (readonly [number, number])[] = [[4.95, 7.0], [4.95, 8.0], [4.45, 9.85], [3.4, 9.85], [3.4, 7.0]];
    return [hull(PAINT, ...[p, q].flatMap((v): P3[] => top.map(([b, h]): P3 => [v, b, h]))), hull('#8f8c85', ...[p + 0.05 * k, q - 0.05 * k].flatMap((v): P3[] => [[v, 5.0, 8.0], [v, 5.02, 8.08], [v, 4.48, 9.85], [v, 4.5, 9.95], [v, 3.4, 9.85], [v, 3.4, 9.95]])), slab(Math.min(p, q), 4.9, Math.max(p, q), 5.12, 7.0, 7.35, PAINT), slab(Math.min(p, q), 4.9, Math.max(p, q), 5.03, 6.7, 7.0, PAINT)];
  };
  return [
    T.round([[H.a0, H.wall], [H.a1, H.wall]], 0, 7.35, BRICK), ...H.oriels.flatMap((o): RoofPart[] => { const base = o.map(([a, b]): AB => [a, b]), m = (o[1]![0] + o[2]![0]) / 2; return [K.prism([...base, [o[3]![0], 4.4], [o[0]![0], 4.4]], 4.25, 6.95, BROWN), hull(BROWN, ...base.map(([a, b]): P3 => [a, b, 4.27]), [m - 0.7, H.wall, 3.95], [m + 0.7, H.wall, 3.95]), K.course(o, 4.25, 4.4, 0.05, '#4c3b31'), K.course(o, 6.78, 6.98, 0.08, WHITE), ...bayLights(K, o, [[4.5, 6.05]], { half: 0.46, side: 0.2, frame: WHITE, sill: false }, 0.03), ...nearOnly([0.3, 0.6].map((d) => K.course(o, 6.1 + d * 0.8, 6.115 + d * 0.8, 0.012, '#4c3b31')))]; }),
    ...T.mansard(H.a0, H.a1, [[H.wall + 0.22, H.foot], [H.curb, H.top]], 3.0, TILES, LINE), ...T.eaves(H.a0, H.a1, H.wall, H.wall + 0.28, H.foot + 0.03, WHITE), slab(H.a0, 3.4, H.a1, H.curb + 0.08, H.top - 0.02, H.flat + 0.05, BROWN), ...H.dormers.flatMap((c) => T.dormer(c, 0.55, 4.95, 3.6, 7.5, 9.35, 9.75, { cheek: PALE, trim: WHITE, lid: '#6b6a68', frame: WHITE, over: 0.1 })), ...wall(H.a0, -1), ...wall(H.a1, 1),
    K.on(door, 170.12, 171.5, y, 2.9, 0.04, WHITE), ...K.door(door, 170.2, 171.12, y, 2.8, { frame: WHITE, leaf: '#6a4a35', light: 0.38, out: 0.06 }), ...nearOnly([K.on(door, 171.2, 171.42, y + 0.7, 2.75, 0.06, GLASS), ...[[0.95, 1.55], [1.7, 2.3]].flatMap(([u, v]) => [170.34, 170.7].map((a) => K.on(door, a, a + 0.28, u!, v! - 0.1, 0.105, '#573c2b')))]),
    K.prism([...H.bay, [H.bay[3]![0], 4.4], [H.bay[0]![0], 4.4]], 0, 2.85, WHITE), T.round(H.bay, 0, 0.6, BRICK, 0.05), ...bayLights(K, H.bay, [[0.72, 2.6]], { half: 0.58, side: 0.28, frame: WHITE, sill: false }, 0.03),
  ];
};
const porch = (): RoofPart[] => [
  slab(P.a0 + 0.05, H.wall, P.a1 - 0.05, P.b, 0, y, '#86837c'), ...K.flight(170.2, 171.65, P.b, y, 2, 0.32, STONE), ...ribbed(K, P.a0, P.a1, H.wall, P.b, 2.82, 3.24, WHITE, '#b1afa8', '#4f4139'), hull(TILES, ...[P.a0 - 0.05, P.a1 + 0.05].flatMap((a): P3[] => [[a, P.b + 0.14, 3.24], [a, P.b + 0.14, 3.32], [a, H.wall, 3.24], [a, H.wall, 4.05]])), K.slates([[[P.a0 - 0.05, P.b + 0.14, 3.32], [P.a1 + 0.05, P.b + 0.14, 3.32], [P.a1 + 0.05, H.wall, 4.05], [P.a0 - 0.05, H.wall, 4.05]]], 0.18, LINE),
  ...([P.a0 - 0.08, P.a1 + 0.02] as const).map((a) => hull(WHITE, ...[a, a + 0.06].flatMap((v): P3[] => [[v, P.b + 0.1, 3.2], [v, H.wall, 3.2], [v, P.b + 0.1, 3.3], [v, H.wall, 4.03]]))), ...[170.0, 172.35, 175.65].flatMap((a) => pillar(K, a, f, 1.12, 2.84, WHITE, [PAINT, SEAM, '#a19d94'], 0.13, 0.42)), ...spindles(K, 172.6, 175.4, f, y + 0.08, y + 0.85, '#8c867c'), ...houseNumber(F.F, 71.75, 1.75, 0.17, '3', '#dcd9d1', 0.03),
];
const behind = (): RoofPart[] => {
  const R = H.rear, B = K.lift(K.back(100, 200, R.b), 0.09), W = K.lift(K.back(100, 200, H.back), 0.09), E = K.lift(K.east(R.a1, -30, 20), 0.13), S = K.lift(K.east(H.a1, -30, 20), 0.13); T.rows(B, [170.7, 172.6], [3.8, 1.0], 0.42, 1.45); T.rows(W, [171.0, 174.8], [6.9], 0.42, 1.4); T.rows(W, [174.9], [4.0, 1.1], 0.42, 1.5); T.rows(E, [-7.0, -10.0], [3.8], 0.4, 1.4); T.rows(S, [1.0, -2.6], [4.4, 1.2], 0.4, 1.5);
  return [
    T.round([[H.a1, H.wall], [H.a1, H.back]], 0, H.flat - 0.05, BRICK), T.round([[H.a0, H.back], [H.a0, H.wall]], 0, H.flat - 0.05, { colour: '#4a3f39', kind: 'siding', line: '#3f3530' }), T.round([[H.a1, H.back], [H.a0, H.back]], 0, H.flat - 0.05, SIDING), ...deck(K, H.a0, H.back, H.a1, 3.9, H.flat, '#7b7b7d', '#6e6a65'), ...deck(K, R.a0, R.b, R.a1, H.back, R.top, '#7b7b7d', '#8b8375'), T.round([[R.a1, H.back], [R.a1, R.b], [R.a0, R.b], [R.a0, H.back]], 0, R.top - 0.05, SIDING),
    ...K.slope([[R.a0 - 0.1, H.low.b - 0.15, 2.45], [R.a1 + 0.1, H.low.b - 0.15, 2.45], [R.a1 + 0.1, R.b + 0.05, 3.05], [R.a0 - 0.1, R.b + 0.05, 3.05]], '#6d6b68', '#5d5b58', 0.1), hull(SIDING.colour, ...[R.a0 - 0.05, R.a1 + 0.05].flatMap((v): P3[] => [[v, H.low.b + 0.05, 2.3], [v, R.b, 2.3], [v, H.low.b + 0.05, 2.38], [v, R.b, 2.95]])), T.round([[R.a1, R.b + 0.4], [R.a1, H.low.b], [R.a0, H.low.b], [R.a0, R.b + 0.4]], 0, 2.4, SIDING), ...K.stack(H.a1 - 0.5, -1.5, 0.55, 0.8, 9.2, 11.0, '#7f4a3c', '#6d3f33', '#6d6a63', 1),
  ];
};
const yard = (): RoofPart[] => [K.paving(170.2, 7.9, 171.6, 11.9, '#97938b'), slab(172.2, 7.45, 176.1, 9.0, 0, 0.11, '#635642'), ...wireFence(K, [[169.4, 11.6], [170.15, 11.6]], 1.05), ...wireFence(K, [[171.65, 11.6], [176.4, 11.6], [176.4, 7.6]], 1.05), ...nearOnly(wireFence(K, [[171.65, 11.6], [171.7, 10.6]], 1.0)), ...dustbin(K, 172.9, 8.4), ...dustbin(K, 173.6, 8.4, '#33373a'), ...shrub(K, 175.2, 8.3, 0.5, 0.8, 301), slab(171.62, 11.55, 171.68, 11.65, 0, 1.15, IRON)];
export default {
  osm: NO_3.osm, name: '3 Henry Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(170.66, H.wall), width: 0.95, height: 2.35, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
