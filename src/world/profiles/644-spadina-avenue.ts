import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { cellar, timberRails } from './kit/spadina-harbord-arches.ts';
import { NO_644, T644 as T } from './kit/spadina-harbord-corner-plan.ts';
import { twinKit } from './kit/spadina-harbord-twins.ts';
import { backWall, SEAM, SLATES, WHITE_BRICK, whiteLook } from './kit/spadina-harbord-white-pair.ts';
import { hedge } from './kit/spadina-harbord-yards.ts';
import { pickets } from './kit/spadina-willcocks-bays.ts';

const h = twinKit(NO_644, T, whiteLook), { K, X } = h, { slab, hull } = K, f = T.front, WOOD = '#77756b', WORN = '#8e8c81';
const own = (): RoofPart[] => {
  const p = h.porch({ floor: '#8b8d88', lining: '#9b9c94', door: [0.6, 1.55], top: 3.85, frame: '#232425', leaf: '#2f3132', panes: [[0.2, 0.55, 0.8, 0.92]], light: 0.4, sash: [1.95, 2.55, 2.2, 3.5] }), S = h.side, x0 = X(h.d1), x1 = X(h.d0);
  for (const b of [-3.2, -8.0, -12.6, -17.4]) { K.sash(S, b - 0.45, b + 0.45, 5.6, 7.4); if (b < -4) K.sash(S, b - 0.45, b + 0.45, 1.9, 3.8); }
  return [
    ...nearOnly([K.on(K.front(0, 14.4, f), 6.6, 7.8, 7.3, 7.75, 0.05, '#8d8f87'), ...range(9).map((i) => K.on(K.front(0, 14.4, f), 6.66 + i * 0.125, 6.71 + i * 0.125, 7.34, 7.71, 0.07, '#a3a59c'))]),
    ...p.parts, ...cellar(h.wall, 1.6, 2.75, 0.4, 1.05, '#c4c5bf', '#33383a', false), ...K.flight(x0 + 0.05, x1 - 0.05, f, T.floor, 7, 0.29, WOOD, WORN), slab(x0, f, x1, f + 0.05, 0, T.floor, WOOD), ...timberRails(K, [x0, x1], f, f + 1.75, T.floor, WOOD), ...K.pipe(S, -0.5, 0.2, 8.6, '#5a5c5b'),
    ...K.stack(X(T.end) + 0.18, -5.6, 0.6, 0.9, 0, 12.2, WHITE_BRICK, SEAM, '#8b8c86', 1), hull(whiteLook.wood, ...[X(T.end) - 0.16, X(T.end) + 0.1].flatMap((a): P3[] => [[a, -7.6, 9.1], [a, -3.6, 9.1], [a, -5.6, 10.8]])), ...([1, -1] as const).flatMap((j) => K.slope([[X(T.end) - 0.3, -5.6 + j * 2.15, 9.05], [X(T.end) - 0.3, -5.6, 10.95], [X(T.end) + 1.9, -5.6, 10.95], [X(T.end) + 0.2, -5.6 + j * 2.15, 9.05]], SLATES, whiteLook.line, 0.1)),
    ...K.stack(X(T.end) + 0.5, -14.6, 0.6, 0.9, 8.8, 12.4, WHITE_BRICK, SEAM, '#8b8c86', 1),
  ];
};
const rear = (): RoofPart[] => {
  const b = T.back, B = h.back, iron = '#2c2e2f', levels = [3.4, 6.5, 9.4] as const, run = (a0: number, y0: number, a1: number, y1: number, v: number): RoofPart[] => [hull(iron, ...[v, v - 0.8].flatMap((z): P3[] => [[a0, z, y0], [a1, z, y1], [a0, z, y0 - 0.12], [a1, z, y1 - 0.12]])), ...K.fence([[a0, v - 0.8, y0], [a1, v - 0.8, y1]], 0.95, iron, { pitch: 0.2 })];
  K.sash(B, 5.0, 5.9, 5.2, 6.9); K.sash(B, 5.0, 5.9, 1.9, 3.6); K.sash(B, 4.4, 5.1, 9.6, 10.9); K.sash(B, 1.2, 2.1, 1.7, 3.4);
  return [
    ...levels.flatMap((y, i) => { const a = i === 1 ? 1.1 : 3.1; return [slab(a, b - 0.95, a + 1.35, b - 0.03, y - 0.1, y, iron), ...K.fence([[a, b - 0.1, y], [a, b - 0.92, y], [a + 1.35, b - 0.92, y], [a + 1.35, b - 0.1, y]], 0.95, iron, { pitch: 0.2 }), slab(a + 0.05, b - 0.9, a + 0.12, b, y - 0.7, y - 0.1, iron), ...K.door(B, a + 0.2, a + 1.1, y, y + 2.05, { frame: '#6d6e69', leaf: '#8b8c86' })]; }),
    ...run(3.1, 9.4, 2.45, 6.5, b - 0.1), ...run(2.45, 6.5, 3.1, 3.4, b - 0.12), ...run(3.1, 3.4, 0.9, 0.15, b - 0.12), ...backWall(h, T),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(4.6, 1.8, 6.5, 3.95, CONCRETE), slab(1.2, 1.0, 3.6, 1.8, 0, 0.11, '#5a5140'), ...hedge(K, 0.6, 0.95, 3.9, 0.95, 0.5, 6441, ['#5b6f34', '#6b7f3e', '#4a5c2a'], 0.55), ...shrub(K, 4.1, 1.3, 0.35, 0.7, 6442), slab(-1.6, 0.4, -0.6, 1.4, 0, 0.11, '#5a5140'), ...pickets(K, [[-2.6, 0.9], [0.0, 0.9]], 1.6, IRON, { pitch: 0.14 }),
];

export default {
  osm: NO_644.osm, name: '644 Spadina Avenue',
  style: 'blank', wall: WHITE_BRICK, roof: SLATES, trim: whiteLook.wood, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.08), T.arch.b), width: 0.9, height: 3.7, shape: 'rect' }],
  roofParts: [...h.walls({ posts: [-0.38, 0.38], rail: undefined, impost: '#868e90' }), ...h.oriel(), ...h.attic({ open: 11.0, screens: '#3a3c3a', finial: '#4b5250' }), ...h.roof({ gutter: '#686a62' }), ...own(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
