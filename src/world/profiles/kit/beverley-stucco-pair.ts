import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub, WHITE } from './baldwin-north-pieces.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { TERRACE as T, type Terraced } from './beverley-east-south-plan.ts';
import { terraceKit } from './beverley-mansards.ts';
import { EARTH, yards } from './beverley-west-pieces.ts';

const TAN = '#998e7b', BANK = '#8a7e6b', CREAM = '#b9ad92', PALER = '#c5bba4', SHINGLE = '#303134', LINE = '#252628', BOARD = '#8f938c', SEAM = '#7a7e78', FLOOR = '#8d8a83', FIRE = '#6b4436';
export function stuccoHalf(house: House, h: Terraced, k: 1 | -1, number: string) {
  const K = terraceKit(house, h, { brick: TAN, mortar: TAN, frame: WHITE, sill: PALER, surface: 'stucco', shade: '#6a5f4e', tiles: SHINGLE, line: LINE, trim: CREAM, cap: '#53514c', eave: 7.4, flat: '#75726c', rim: '#8e8b84' }), { slab, F } = K, { near, mid, far } = K.bay!, party = k > 0 ? h.a0 : h.a1, end = k > 0 ? h.a1 : h.a0, X = (d: number): number => party + k * d, f = T.floor;
  const at = (d0: number, d1: number): [number, number] => [Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1))];
  const front = (): RoofPart[] => [
    ...K.mansard([0.55, 2.4, 4.35].map((d) => X(d + (k < 0 ? 0.5 : 0.4))), { tall: 0.62, string: 6.62 }), ...K.round(X(1.6), 0.56, 7.95, 9.45, 10.3, { square: true, frame: WHITE, pane: 0.38 }), ...K.round(X(4.5), 0.56, 7.95, 9.45, 10.3, { square: true, frame: WHITE, pane: 0.38 }),
    ...K.tall(F, ...at(0.77, 1.54), 4.42, 6.14, { rise: 0.05, sill: PALER, fill: PALER }), ...[[3.24, 3.69], [4.18, 4.61]].flatMap(([p, q]) => K.tall(F, ...at(p!, q!), 4.42, 6.05, { rise: 0.12, sill: PALER, fill: PALER })),
    ...K.tall(mid, ...at(3.4, 4.31), 1.04, 2.72, { rise: 0.05, sill: PALER, fill: PALER }), ...(K.sash(near, 0.24, 0.72, 1.04, 2.74, { sill: PALER }), K.sash(far, 0.24, 0.72, 1.04, 2.74, { sill: PALER }), []),
    ...K.door(F, ...at(0.9, 1.75), f, 2.82, { frame: '#5a4a3a', leaf: '#3b3a37', panes: [[0.16, 0.4, 0.84, 0.92]], light: 0.44, knob: k > 0 ? 'r' : 'l' }), ...houseNumber(F.F, F.s(X(2.0)), 1.95, 0.13, number, '#d3cfc2', 0.02), ...nearOnly([K.on(F, ...at(1.9, 2.1), 1.4, 1.65, 0.12, '#25272a')]),
  ];
  const porch = (): RoofPart[] => [
    ...K.porch({ b: -1.75, y: 3.36, high: 4.2, beam: 2.88, at: -2.1, trim: CREAM, roof: '#3e3c3a', line: '#302f2d', floor: [f, FLOOR, BANK], lining: '#b4ab98', edge: 0.16 }),
    ...[[1.3, 2.05]].flatMap(([p, q]) => { const [l, r] = at(p!, q!); return [...K.pier(l, r, -2.1, 1.65, TAN, PALER, 'stucco'), slab((l + r) / 2 - 0.05, -2.15, (l + r) / 2 + 0.05, -2.05, 1.6, 2.9, '#3a342e')]; }), K.block4(Math.min(end, end - k * 0.44), -2.32, Math.max(end, end - k * 0.44), -1.9, 0, 2.9, TAN, 'stucco', TAN), slab(...lr(at(0, 0.32), -2.42, -1.8, 0, 1.56), BANK), slab(...lr(at(0, 0.36), -2.46, -1.76, 1.56, 1.65), PALER),
    slab(...lr(at(0, 0.07), T.wall, -2.4, f, 3.0), '#8a5a35'), ...nearOnly(range(9).map((i) => slab(...lr(at(0.05, 0.09), T.wall + 0.3 + i * 0.29, T.wall + 0.33 + i * 0.29, f, 3.0), '#6b4427'))),
    slab(...lr(at(2.1, 5.28), -2.16, -2.04, f, 1.08), '#7e3f31'), ...nearOnly(range(18).map((i) => slab(...lr(at(2.2 + i * 0.175, 2.225 + i * 0.175), -2.06, -2.02, f, 1.06), '#5f2f25'))), slab(...lr(at(2.05, 5.3), -2.2, -2.0, 1.08, 1.15), PALER), ...K.flight(...at(0.34, 1.28), -1.76, f, 2, 0.32, '#7b7872'),
  ];
  return { K, X, at, front, porch, fire: () => K.fire(k, FIRE, '#8d8a82', 11.6), pediment: () => K.pediment(party + 0.05, party - 2.45, party + 2.45, 3.42, 4.45, -1.62, { tiles: '#3e3c3a', line: '#302f2d', face: BOARD, seam: SEAM, trim: CREAM }) };
}
type Half = ReturnType<typeof stuccoHalf>;
function lr([p, q]: readonly [number, number], b0: number, b1: number, y0: number, y1: number): [number, number, number, number, number, number] { return [p, b0, q, b1, y0, y1]; }
export const stuccoYard = (H: Half, k: 1 | -1, seed: number, house: House): RoofPart[] => {
  const { K, at } = H, [p, q] = at(1.98, 5.55), b = k > 0 ? 1.08 : 1.32;
  return [
    ...K.fence([[p + 0.05, b, 0.1], [q - 0.05, b, 0.1]], 0.95, IRON, { pitch: 0.13 }), ...[0.12, 0.45, 0.8].map((u, i) => shrub(K, p + (q - p) * u, 0.35 - i * 0.35, 0.5 + (i % 2) * 0.18, 0.9 + ((i + seed) % 3) * 0.25, seed + i, i === 1 ? ['#7d8f4c', '#64773d', '#4a5a30'] : undefined)).flat(),
    ...(k > 0 ? [K.paving(p, -1.75, q, 1.0, EARTH, 0.05), K.paving(at(0, 1.85)[0], -1.75, at(0, 1.85)[1], 1.0, '#918d85', 0.055)] : yards(K, house, [EARTH, '#918d85'])),
  ];
};
export const stuccoProfile = (house: House, name: string, H: Half, door: number, parts: RoofPart[]): BuildingProfile => ({
  osm: house.osm, name, style: 'blank', wall: TAN, roof: '#75726c', trim: CREAM, glass: GLASS, surface: 'stucco', mortar: TAN, doors: [{ wall: H.K.ab(H.X(door), T.wall), width: 0.9, height: 2.05, shape: 'rect' }], roofParts: [...parts, ...H.K.joinery()],
});
