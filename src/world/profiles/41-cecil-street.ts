import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { DARK, GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { BEDS, V41 as V } from './kit/cecil-east-plan.ts';
import { villaKit } from './kit/cecil-villas.ts';

const BRICK = '#8a5a43', SEAM = '#9c7860', WOOD = '#77654f', BROWN = '#3d2c25', STONE = '#a0967f';
const T = villaKit(V, { brick: BRICK, mortar: SEAM, frame: BROWN, wood: WOOD, eaves: '#4c4038', stone: STONE, band: '#82543f', roof: { tiles: '#59625a', line: '#49524b' }, lining: '#5b4c3c' }), { K, X } = T;

const door = (): RoofPart[] => {
  const S = T.face, a = X(1.5), b = V.wall;
  return [
    K.on(S, a - 0.85, a + 0.85, 0.85, 3.55, 0.05, BROWN), K.on(S, a - 0.78, a + 0.78, 2.85, 3.48, 0.07, '#4e5550'), K.on(S, a - 0.5, a + 0.5, 0.87, 2.78, 0.09, '#4a372c'), ...nearOnly([K.on(S, a - 0.32, a + 0.32, 1.7, 2.6, 0.1, GLASS), ...[-1, 1].map((j) => K.on(S, a + j * 0.66 - 0.1, a + j * 0.66 + 0.1, 0.95, 2.76, 0.07, '#565b56'))]),
    T.block(0.4, b, 2.65, b + 0.95, 3.66, 3.84, '#4c4038'), T.block(0.34, b, 2.71, b + 1.01, 3.84, 3.9, '#3b332d'), ...[0.52, 2.5].flatMap((d) => [T.block(d - 0.05, b, d + 0.05, b + 0.1, 2.35, 3.68, WOOD), K.hull(WOOD, [X(d - 0.05), b + 0.08, 2.75], [X(d + 0.05), b + 0.08, 2.75], [X(d - 0.05), b + 0.08, 2.95], [X(d + 0.05), b + 0.08, 2.95], [X(d - 0.05), b + 0.85, 3.6], [X(d + 0.05), b + 0.85, 3.6], [X(d - 0.05), b + 0.7, 3.67], [X(d + 0.05), b + 0.7, 3.67])]),
    ...T.steps(0.5, 2.55, 0.85, 4, '#9b9486', '#aaa395'), ...nearOnly([K.on(S, X(2.62), X(2.72), 1.75, 2.0, 0.05, '#c4c2ba')]),
  ];
};
const back = (): RoofPart[] => {
  const S = K.lift(K.back(139.3, 145.0, -22.7), 0.02); for (const a of [140.6, 143.4]) for (const [y0, y1] of [[1.2, 2.9], [4.3, 5.8]] as const) K.sash(S, a - 0.45, a + 0.45, y0, y1);
  return [...T.room(0.35, 6.05, -22.7, 6.6, '#5d5e5e', '#4c4038'), ...K.stack(138.2, -6.6, 0.66, 1.0, 9.0, 12.9, BRICK, SEAM, '#8d5a45', 2)];
};
const yard = (): RoofPart[] => {
  const b = 4.9, iron = (p: number, q: number): RoofPart[] => [...K.fence([[p, b, 0], [q, b, 0]], 1.3, DARK, { pitch: 0.14, width: 0.026, rail: 0.05 }), ...nearOnly([K.slab(p, b - 0.02, q, b + 0.02, 1.0, 1.04, DARK)])];
  return [...iron(136.0, 139.7), ...iron(139.7, 142.9), ...iron(144.5, 146.3), ...shrub(K, 142.0, -0.3, 0.55, 4.6, 7), ...shrub(K, 141.3, 0.25, 0.5, 3.7, 9), K.slab(143.4, -0.7, 144.6, 0.6, 0, 0.1, '#8f8778')];
};

export default {
  osm: V.osm, name: '41 Cecil Street', style: 'blank', wall: BRICK, roof: '#59625a', trim: WOOD, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.5), V.wall), width: 1.4, height: 3.5, shape: 'rect' }],
  roofParts: [...BEDS[41].flatMap((a, i) => [K.bed(a, 2.9, '#3f5230'), ...nearOnly(shrub(K, a, 2.9, 0.5, 0.5, 300 + 41 + i))]), ...T.body({ dormers: '#8a7a64', panes: false }), ...door(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
