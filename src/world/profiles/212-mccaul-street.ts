import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { bayEaves } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { NO_212, SIX as H, sixBay, TERRACE, type Terraced } from './kit/mccaul-west-plan.ts';
import { fret, longPorch, westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights } from './kit/ross-gables.ts';

const WHITE = '#cfcdc7', STONE = '#a59f94', OLD = { colour: '#784437', kind: 'brick' as const, mortar: '#663a2f' }, ORANGE = { colour: '#985235', kind: 'brick' as const, mortar: '#8d4728' }, RED = { colour: '#833d33', kind: 'painted-brick' as const, mortar: '#71352c' };
const BUFF = { colour: '#96694f', kind: 'brick' as const, mortar: '#835943' }, END = { colour: '#855340', kind: 'brick' as const, mortar: '#724636' }, LIME = { colour: '#b9b6ae', kind: 'painted-brick' as const, mortar: '#a6a39b' }, MAROON = { colour: '#6d3a34', kind: 'siding' as const, mortar: '#5f322d' }, TIMBER = '#a87b4f', LINE = '#8f673f', CREAM = '#c4b98f', DARK = { tiles: '#45484a', line: '#383b3d' };
const COATS = [OLD, OLD, ORANGE, RED, RED, RED] as const, TILES = [{ tiles: '#4b4d4c', line: '#3f4140' }, { tiles: '#55483f', line: '#483d35' }, { tiles: '#565c57', line: '#494e4a' }, { tiles: '#5a4a40', line: '#4c3e36' }, { tiles: '#494b4d', line: '#3d3f41' }, { tiles: '#535a56', line: '#464c49' }] as const;
const T = westHouse(NO_212, { brick: OLD.colour, mortar: OLD.mortar, frame: WHITE, sill: WHITE }, H.S, [82, 117.3]), { K, slab, skin } = T, F = T.face(H.wall), P = H.porch, L = 82.0, R = 117.3;
const gable = (h: Terraced): { a: number; half: number; foot: number; y: number } => ({ a: h.bay, half: H.half, foot: H.foot, y: H.y });

const fronts = (): RoofPart[] => TERRACE.flatMap((h, i) => {
  const c = COATS[i]!, G = gable(h), q = sixBay(h), ground = i === 2 ? LIME : c, [p, r] = h.over;
  return [
    skin([[h.a0, H.wall], [h.a1, H.wall]], 0, 4.2, ground), skin([[h.a0, H.wall], [h.a1, H.wall]], 4.2, 7.45, c), skin(q, 0, 4.2, ground), skin(q, 4.2, 6.9, c), ...bayLights(K, q, [[4.86, 6.55], [1.5, 3.42]], { half: 0.55, side: 0.29, frame: WHITE, sill: WHITE, arch: [WHITE, ground.mortar] }, 0.1), ...bayEaves(K, q, 6.88, H.wall, 7.24, i % 2 ? '#4a4c4d' : WHITE, TILES[i]!.tiles, 0.2),
    ...low(K, F, p + 0.05, r - 0.05, 4.86, 6.4, { frame: WHITE, ring: c.mortar, sill: WHITE }), ...T.crest(G, H.wall, TILES[i]!, { board: WHITE, deep: 0.24, over: 0.5, fill: c, ledge: false }), ...fret(K, G, H.wall + 0.46, { board: WHITE, hole: c.mortar }), ...T.arched(F, h.bay, 7.5, 0.62, 1.22, { ring: WHITE, sill: WHITE, frame: WHITE }),
    ...T.slopes(h.a0, h.a1, H.wall, TILES[i]!, WHITE, WHITE, [G.a - G.half + 0.08, G.a + G.half - 0.08, H.wall]),
  ];
});
const doors = (): RoofPart[] => TERRACE.flatMap((h, i) => {
  const [p, q] = h.door, y = h.floor, leaf = ['#c6c3ba', '#b9a988', '#2b2c2d', '#c3c0b7', '#2c2724', '#c2bcab'][i]!;
  return [...T.door(F, p, q, y, 3.35, { frame: WHITE, leaf, light: 0.55, panes: i === 1 ? [[0.12, 0.1, 0.88, 0.94]] : i === 0 || i === 3 ? [] : [[0.2, 0.5, 0.8, 0.9]], knob: i % 2 ? 'l' : 'r' }), ...nearOnly(i === 0 || i === 3 ? range(6).map((j) => K.on(F, p + (j % 2 ? 0.56 : 0.14) * (q - p), p + (j % 2 ? 0.86 : 0.44) * (q - p), y + 0.2 + Math.floor(j / 2) * 0.58, y + 0.64 + Math.floor(j / 2) * 0.58, 0.105, '#aeaba2')) : []), ...houseNumber(F.F, F.s((p + q) / 2), 3.44, 0.13, h.no, '#d6d3ca', 0.03)];
});
const roofs = (): RoofPart[] => {
  const e = 0.12;
  return [
    skin([[L, H.back], [L, H.wall]], 0, 7.4, BUFF), ...T.end(L, -1, H.back, H.wall, BUFF), ...T.rake(L - e + 0.1, -1, WHITE), skin([[R, H.wall], [R, H.back]], 0, 7.4, END), ...T.end(R, 1, H.back, H.wall, END), ...T.rake(R, 1, WHITE), skin([[R, H.back], [L, H.back]], 0, 7.4, OLD),
    ...K.stack(94.3, -5.4, 0.6, 0.9, 9.9, 11.6, '#7f4a3a', '#6c3e30', STONE, 2), ...K.stack(111.5, -5.2, 0.55, 0.8, 9.9, 11.7, '#86452f', '#733a28', '#3f4143', 1), ...K.stack(105.7, -7.4, 0.55, 0.8, 9.8, 11.4, '#7f4a3a', '#6c3e30', STONE, 1), ...T.skylight(98.0, 98.7, -8.8, -7.9), ...T.skylight(103.4, 104.1, -8.8, -7.9), ...T.skylight(112.4, 113.1, -9.2, -8.3), ...T.vents([[85.6, -8.4], [91.4, -8.2], [101.5, -8.6], [108.2, -8.4], [115.4, -8.7]]),
  ];
};
const porch = (): RoofPart[] => {
  const f = P.b - 0.12, at = (a: number): number => TERRACE.find((h) => a <= h.a1)?.floor ?? 0, cols = [82.75, 85.9, 88.2, 94.35, 97.55, 99.75, 101.95, 105.4, 107.8, 111.15, 113.5, 116.75], ends = [L, ...TERRACE.map((h) => h.a1)], W = '#8b6644';
  return [
    ...longPorch(K, P.a0, P.a1, H.wall, P.b, P.low, P.high, DARK, WHITE, cols.map((a) => [a, at(a)] as const), { hip: [0, 0.5], r: 0.14 }), slab(P.a0, P.b - 0.1, 88.3, P.b + 0.02, P.low - 0.34, P.low - 0.1, '#a08a66'), slab(82.15, H.wall, 117.2, P.b - 0.1, P.low - 0.14, P.low - 0.1, LINING),
    ...TERRACE.map((h, i) => slab(ends[i]! + 0.02, H.wall, ends[i + 1]! - 0.02, P.b, 0, h.floor, i === 1 ? '#9c7a54' : '#8d8a83')), ...TERRACE.flatMap((h, i) => { const n = Math.max(2, Math.round(h.floor / 0.19)); return T.flight(h.door[0] - 0.05, h.door[1] + 0.1, P.b, h.floor, n, 0.29, i === 1 ? '#a88458' : '#97938b'); }),
    ...[89.4, 91.6].map((a) => slab(a - 0.07, f - 0.07, a + 0.07, f + 0.07, 1.1, P.low - 0.3, TIMBER)), ...spindles(K, 88.6, 92.2, f, 1.18, 2.1, TIMBER), ...[92.24, 93.66].flatMap((a) => [slab(a - 0.05, f, a + 0.05, f + 0.1, 0, 2.15, TIMBER), slab(a - 0.05, 2.85, a + 0.05, 2.95, 0, 1.15, TIMBER), K.hull(TIMBER, ...[a - 0.03, a + 0.03].flatMap((v): [number, number, number][] => [[v, f, 2.0], [v, f, 2.1], [v, 2.9, 1.0], [v, 2.9, 1.1]]))]),
    ...spindles(K, 94.6, 98.1, f, 0.5, 1.4, W), ...spindles(K, 86.05, 86.55, f, 1.0, 1.9, WHITE), ...spindles(K, 107.25, 107.7, f, 0.52, 1.4, W), ...K.boards([112.85, f], [117.1, f], 1.5, TIMBER, LINE), slab(93.75, H.wall, 93.85, P.b - 0.2, 0, 2.2, '#8b6a47'),
  ];
};
const behind = (): RoofPart[] => TERRACE.flatMap((h, i) => {
  const r = h.rear, skins = [OLD, MAROON, OLD, MAROON, OLD, MAROON] as const, c = (r.a0 + r.a1) / 2, z = h.shed;
  return [
    ...T.lean(r.a0, r.a1, r.b, H.back, r.low + 0.05, r.low + 0.95, r.high, skins[i]!, TILES[(i + 2) % 6]!, WHITE, { at: [c - 0.9, c + 0.9], rows: z ? [[3.9, 5.3]] : [[3.9, 5.3], [1.0, 2.5]], frame: WHITE }), ...(z ? T.shed(z.a0, z.a1, z.b, r.b, 2.75, 3.3, i % 2 ? OLD : { colour: '#a39d90', kind: 'siding', mortar: '#928c80' }, TILES[(i + 1) % 6]!, WHITE) : []),
    ...(z ? T.door(T.rearFace(z.b), c - 0.42, c + 0.42, 0.05, 2.1, { frame: WHITE, leaf: '#77746c' }) : []),
  ];
});
const yard = (): RoofPart[] => [
  slab(82.1, P.b, 117.3, 3.6, 0, 0.085, '#7d7668'),
  ...K.boards([82.0, 3.55], [86.5, 3.55], 1.15, TIMBER, LINE), ...K.boards([82.0, 1.5], [82.0, 3.55], 1.15, TIMBER, LINE), ...K.boards([88.0, 3.55], [89.4, 3.55], 1.15, CREAM, '#aca17a'), ...K.boards([101.4, 3.55], [105.4, 3.55], 1.25, TIMBER, LINE), ...K.boards([96.2, 3.55], [98.1, 3.55], 0.7, '#8b6644', '#775638'),
  ...wireFence(K, [[105.6, 3.55], [105.85, 3.55]], 1.1), ...wireFence(K, [[107.4, 3.55], [111.35, 3.55]], 1.1), ...wireFence(K, [[112.8, 3.55], [117.2, 3.55]], 1.1), ...[[86.55, 87.9], [92.3, 93.7], [98.2, 99.4], [99.95, 101.2], [105.9, 107.2], [111.4, 112.7]].map(([p, q]) => K.paving(p!, 1.6, q!, 3.55, '#928e86')),
  ...[[89.8, 1], [90.5, 0], [94.7, 1], [95.4, 1], [113.3, 2], [114.0, 2], [114.8, 0], [115.6, 0]].flatMap(([a, k]) => dustbin(K, a!, 2.9, ['#26364a', '#2a2d30', '#2c4032'][k!])), ...[90.4, 91.4].flatMap((a) => [slab(a - 0.38, 1.7, a + 0.38, 2.4, 0.08, 0.85, '#a9aaa4'), ...nearOnly([slab(a - 0.33, 2.4, a + 0.33, 2.42, 0.18, 0.75, '#3a3d3f')])]),
  slab(107.5, 1.7, 111.2, 3.45, 0, 0.09, '#5f5443'), ...shrub(K, 109.3, 2.55, 0.95, 2.4, 2201, ['#46542f', '#526237', '#3a4727']), ...shrub(K, 109.35, 2.6, 0.75, 4.1, 2202, ['#46542f', '#526237', '#3a4727']),
];
export default {
  osm: NO_212.osm, name: '212-222 McCaul Street', style: 'blank', wall: OLD.colour, roof: '#4b4d4c', trim: WHITE, glass: GLASS, surface: 'brick', mortar: OLD.mortar,
  doors: TERRACE.map((h) => ({ wall: K.ab((h.door[0] + h.door[1]) / 2, H.wall), width: 1.0, height: 3.3, shape: 'rect' as const })), roofParts: [...fronts(), ...doors(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
