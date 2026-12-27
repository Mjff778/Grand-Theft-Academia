import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { pairKit } from './kit/beverley-west-pairs.ts';
import { EARTH, LAWN, yards } from './kit/beverley-west-pieces.ts';
import { H226 as H, NO_226 } from './kit/beverley-west-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights, doubleDoor } from './kit/ross-gables.ts';

const BRICK = '#8a4a30', SEAM = '#78402b', TAUPE = '#6e6555', TILES = '#5f4c43', LINE = '#4f3f38', STONE = '#7d7466', WOOD = '#857a68', WORN = '#968b78', BLACK = '#232427';
const T = pairKit(NO_226, H, { brick: BRICK, mortar: SEAM, frame: TAUPE, sill: STONE, shade: '#4a2a21', tiles: TILES, line: LINE, flat: '#6b5148', trim: '#5e5546', lining: '#7a705f', deep: 0.28 }), { K } = T, f = H.floor;

const awning = (at: (u: number, v: number, y: number) => P3, w: number, y0: number, h: number, out: number): RoofPart => K.hull(BLACK, ...[0, 0.5, 0.86, 1].flatMap((v) => { const r = Math.sqrt(1 - v * v); return range(7).map((i) => { const t = (i * Math.PI) / 6; return at((w / 2) * Math.cos(t) * (0.35 + 0.65 * r), out * v, y0 + 0.16 + h * r * Math.sin(t)); }); }), ...[[-1, 0], [1, 0], [-0.62, 0.9], [0.62, 0.9]].map(([u, v]) => at((w / 2) * u!, out * v!, y0)));
const front = (): RoofPart[] => {
  const [b0, b1, b2, b3] = H.bay as readonly [AB, AB, AB, AB];
  const over = (l: AB, r: AB) => { const n = Math.hypot(r[0] - l[0], r[1] - l[1]), x = (r[0] - l[0]) / n, z = (r[1] - l[1]) / n, ca = (l[0] + r[0]) / 2, cb = (l[1] + r[1]) / 2; return (u: number, v: number, y: number): P3 => [ca + x * u - z * v, cb + z * u + x * v, y]; };
  K.sash(T.F, 92.55, 93.45, 4.95, 7.1);
  return [
    ...bayLights(K, H.bay, [[1.5, 3.5], [4.85, 7.2]], { half: 0.5, side: 0.27, frame: TAUPE, arch: [TAUPE, '#70392b'] }, 0.02), ...K.arched(T.M, H.c, 8.5, 0.82, 1.6, { ring: '#70392b' }), ...T.roof(), ...T.brackets([[1.3, 7.5, 8.75, H.bay[1]![1], -0.45], [1.95, 7.2, 8.3, -1.7, -0.5]], '#5e5546'),
    ...doubleDoor(K, T.F, 92.3, 93.6, f, 3.35, 0, TAUPE, '#4a352b'), awning((u, v, y) => [92.95 + u, H.wall + v, y], 1.8, 3.2, 0.75, 0.95), awning(over(b1, b2), 1.35, 3.2, 0.5, 0.5), awning(over(b0, b1), 0.95, 3.2, 0.42, 0.4), awning(over(b2, b3), 0.95, 3.2, 0.42, 0.4),
    ...nearOnly([K.on(T.F, 91.98, 92.16, 2.35, 2.65, 0.03, '#b9b7b0'), K.on(T.F, 91.98, 92.16, 1.9, 2.1, 0.03, '#9a8a58')]), K.course(T.whole, 0, 0.75, 0.05, '#776d60', 'rough-stone', '#665d52'), ...nearOnly([K.course(T.whole, 4.2, 4.32, 0.05, '#7a4131')]),
  ];
};
const steps = (): RoofPart[] => {
  const urn = (a: number, b: number, y: number): RoofPart[] => [K.hull('#8f8b82', ...([[0.13, 0], [0.07, 0.16], [0.2, 0.42], [0.22, 0.5]] as const).flatMap(([r, h]) => range(6).map((i): P3 => [a + r * Math.cos(i * 1.047), b + r * Math.sin(i * 1.047), y + h]))), ...nearOnly(range(6).map((i) => K.slab(a - 0.16 + (i % 3) * 0.12, b - 0.12 + Math.floor(i / 3) * 0.14, a - 0.06 + (i % 3) * 0.12, b + Math.floor(i / 3) * 0.14, y + 0.48, y + 0.62, i % 2 ? '#4c4a86' : '#4c5f35')))];
  return [
    K.slab(92.0, H.wall, 95.65, 1.0, 0, f, WOOD), ...K.flight(92.25, 95.35, 1.0, f, 6, 0.31, WOOD, WORN), ...[92.2, 95.4].flatMap((a) => K.fence([[a, 1.0, f], [a, 2.55, f / 6]], 0.9, WOOD, { pitch: 0.14, width: 0.05, thick: 0.035 })), ...spindles(K, 95.45, 95.62, 0.94, f + 0.1, f + 0.9, WOOD),
    ...K.fence([[93.9, H.wall + 0.1, f], [93.9, -0.6, f]], 0.9, WOOD, { pitch: 0.14, width: 0.05, thick: 0.035 }), ...urn(92.35, -1.6, f), ...urn(94.0, -0.35, f), K.paving(92.7, 2.9, 95.1, 5.8, CONCRETE),
  ];
};
const yard = (): RoofPart[] => [K.block4(87.6, 1.15, 91.5, 1.5, 0, 0.55, '#7f6a60', 'rough-stone', '#6d5a51'), K.slab(87.55, 1.1, 91.55, 1.55, 0.55, 0.63, '#8b776c'), K.slab(88.0, 0.2, 91.4, 0.95, 0.05, 0.95, '#3f5230'), ...range(5).flatMap((i) => shrub(K, 88.3 + i * 0.7, 0.55, 0.5, 1.1, 2260 + i))];
export default {
  osm: NO_226.osm, name: '226 Beverley Street', style: 'blank', wall: BRICK, roof: '#6b5148', trim: TAUPE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(92.95, H.wall), width: 1.2, height: 3.3, shape: 'rect' }],
  roofParts: [...front(), ...steps(), ...yard(), ...T.rear(87.8, 93.85, -20.3, 8.4, { rim: '#6e5c50', rows: [[4.8, 6.6], [1.6, 3.4]], side: [-5.2, -9.8] }), ...K.stack(87.95, -8.4, 0.5, 0.9, 8.2, 11.9, BRICK, SEAM, '#6a5f54', 2), ...yards(K, NO_226, [LAWN, false, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
