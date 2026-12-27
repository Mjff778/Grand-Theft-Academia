import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { DARK, GLASS, nearOnly, painted, range, shrub, type Pt } from './kit/baldwin-north-pieces.ts';
import { BEDS, V43 as V } from './kit/cecil-east-plan.ts';
import { villaKit } from './kit/cecil-villas.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8d5d45', SEAM = '#9f7b63', BLACK = '#24282b', STONE = '#a59a80', RENDER = '#5d6266';
const T = villaKit(V, { brick: BRICK, mortar: SEAM, frame: BLACK, wood: BLACK, eaves: BLACK, stone: STONE, band: '#855741', roof: { tiles: '#5a6064', line: '#4b5054' }, lining: '#3a3e41' }), { K, X } = T;

const door = (): RoofPart[] => {
  const S = T.face, a = X(1.45), w = 0.78, y0 = 0.85, y1 = 3.5, arch = (c: number): Pt[] => { const s = S.s(c); return [[s - 0.19, 2.86], [s + 0.19, 2.86], [s + 0.19, 3.16], [s + 0.12, 3.3], [s, 3.35], [s - 0.12, 3.3], [s - 0.19, 3.16]]; };
  return [
    K.on(S, a - w - 0.08, a + w + 0.08, y0, y1 + 0.05, 0.05, '#1b1e20'), ...([-1, 1] as const).flatMap((j) => { const c = a + j * w * 0.5; return [K.on(S, c - w * 0.47, c + w * 0.47, y0 + 0.02, y1 - 0.02, 0.08, BLACK), ...nearOnly([K.on(S, c - 0.2, c + 0.2, 1.72, 2.5, 0.09, '#8d938f'), K.on(S, c - 0.24, c + 0.24, 1.0, 1.55, 0.095, '#31363a'), K.on(S, c - 0.24, c + 0.24, 2.58, 2.76, 0.095, '#31363a')]), ...nearOnly(painted(S.F, [arch(c)], '#454b4e', 0.086))]; }),
    ...nearOnly([K.on(S, a - 0.95, a + 0.95, y1 + 0.1, y1 + 0.38, 0.055, STONE), K.on(S, a - 0.05, a - 0.02, 1.75, 2.0, 0.13, '#8c8f8c')]), ...T.steps(0.35, 2.55, 0.62, 4, '#9b9486', '#aaa395'),
  ];
};
const back = (): RoofPart[] => {
  const p = 150.2, q = 155.3, b = -22.6, S = K.lift(K.back(p, q, b), 0.09), y = 7.0;
  for (const [u, v] of [[150.7, 151.35], [151.5, 152.15], [152.3, 152.95]] as const) K.sash(S, u, v, 3.9, 6.4, { rail: 0, sill: false });
  K.sash(S, 153.5, 154.6, 4.0, 6.3, { rail: 0, sill: false }); K.sash(S, 151.0, 153.0, 0.2, 2.9, { rail: 0, sill: false, lights: 2 });
  return [K.course([[q, -19.6], [q, b], [p, b], [p, -19.6]], 0, y - 0.05, 0.08, RENDER, 'stucco'), ...deck(K, p, b, q, -19.5, y, '#6d6a64', BLACK, 0.12), ...K.fence([[p + 0.1, -19.7, y], [p + 0.1, b + 0.1, y], [q - 0.1, b + 0.1, y], [q - 0.1, -19.7, y]], 1.0, BLACK, { pitch: 0.12 })];
};
const yard = (): RoofPart[] => {
  const b = 4.9, rail = (p: number, q: number): RoofPart[] => K.fence([[p, b, 0], [q, b, 0]], 1.25, DARK, { pitch: 0.13, width: 0.028, rail: 0.05 });
  return [...rail(146.6, 148.25), ...rail(149.6, 152.9), ...rail(152.9, 156.7), ...K.stack(154.4, -6.4, 0.62, 0.9, 9.4, 12.2, '#3c4043', '#33373a', '#2b2f31', 0), ...range(5).flatMap((i) => shrub(K, 150.8 + i * 1.12, 3.55, 0.34, 1.25 + (i % 3) * 0.2, 40 + i))];
};

export default {
  osm: V.osm, name: '43 Cecil Street', style: 'blank', wall: BRICK, roof: '#5a6064', trim: BLACK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.45), V.wall), width: 1.4, height: 3.5, shape: 'rect' }],
  roofParts: [...BEDS[43].flatMap((a, i) => [K.bed(a, 2.9, '#3f5230'), ...nearOnly(shrub(K, a, 2.9, 0.5, 0.5, 300 + 43 + i))]), ...T.body({ panes: false }), ...door(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
