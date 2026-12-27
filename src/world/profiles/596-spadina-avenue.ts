import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { cellar } from './kit/spadina-harbord-arches.ts';
import { greenLook, GREEN_BRICK as BRICK, TILES } from './kit/spadina-harbord-green-pair.ts';
import { NO_596, T596 as T } from './kit/spadina-harbord-plan.ts';
import { twinKit } from './kit/spadina-harbord-twins.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const h = twinKit(NO_596, T, greenLook), { K, X } = h, { slab, on, hull } = K, f = T.front;
const own = (): RoofPart[] => {
  const p = h.porch({ floor: '#8a857a', lining: '#4a3a33', door: [0.62, 1.62], top: 3.5, frame: '#38271f', leaf: '#432f26', panes: [[0.18, 0.55, 0.82, 0.9]], light: 0.25, sash: [2.0, 2.45, 1.9, 3.1] }), a = X(T.end), S = h.side;
  for (const b of [-3.4, -6.4, -14.2]) K.sash(S, b - 0.4, b + 0.4, 7.15 - 2.0, 6.75); for (const d of [1.4, 4.6]) K.sash(h.back, X(d) - 0.45, X(d) + 0.45, 4.9, 6.5);
  const small = (b: number): RoofPart[] => { const x = a + 0.75, V = K.west(x, b - 0.5, b + 0.5); K.sash(V, b - 0.32, b + 0.32, 9.5, 10.45, { frame: '#cfcec8', sill: false }); return [hull('#c4c3bd', ...[-0.5, 0.5].flatMap((d): [number, number, number][] => [[x, b + d, 9.1], [x, b + d, 10.5], [x + 1.6, b + d, 10.5], [x + 0.4, b + d, 9.1]]), [x, b, 11.0], [x + 2.0, b, 11.0]), ...([-1, 1] as const).flatMap((j) => K.slope([[x - 0.2, b + j * 0.68, 10.42], [x - 0.2, b, 11.1], [x + 2.1, b, 11.1], [x + 1.6, b + j * 0.68, 10.42]], TILES, greenLook.line, 0.07))]; };
  return [
    ...p.parts, ...houseNumber(p.B.F, p.B.s(X(1.81)), 2.75, 0.13, '596', '#3a2c25', 0.03), ...cellar(h.W, X(3.7), X(5.0), 0.3, 1.0, '#4a3f38', '#33383a', '#3a2620', 7), ...nearOnly([on(h.W, X(4.7), X(5.05), 1.15, 1.45, 0.12, '#d8d5cc'), on(h.W, X(4.75), X(5.0), 1.23, 1.37, 0.125, '#a8322c')]), ...K.pipe(h.W, X(6.1), 0.2, 4.45, '#33463d', 0.7),
    ...small(-7.4), ...small(-9.7), ...K.stack(a + 0.4, -10.9, 0.55, 0.9, 8.2, 12.0, BRICK, greenLook.mortar, '#4a342b', 2),
  ];
};
const yard = (): RoofPart[] => {
  const b = T.back, t = -12.6, r = 3.9, wood = '#a5875c';
  K.sash(K.back(-14.1, -10.6, -22.7), -13.4, -12.4, 1.2, 2.5);
  return [
    ...deck(K, -14.1, -22.7, -10.6, b - 0.05, 3.5, '#5f5a52', '#4a4540'), ...K.fence([[-14.0, b, 3.6], [-14.0, -22.6, 3.6], [-10.7, -22.6, 3.6], [-10.7, b, 3.6]], 1.0, '#7a6d59', { pitch: 0.15, width: 0.04 }), hull('#33463d', ...[-13.9, -10.8].flatMap((a): [number, number, number][] => [[a, b, 6.9], [a, b - 1.4, 6.2], [a, b, 6.84], [a, b - 1.4, 6.14]])), ...K.door(h.back, -12.0, -11.1, 3.6, 5.7, { frame: '#4a3a33', leaf: '#5a463d' }),
    ...K.door(K.back(-14.1, -10.6, -22.7), -12.0, -11.1, 0.1, 2.2, { frame: '#4a3a33', leaf: '#5a463d' }), K.paving(-10.5, f + 1.65, -8.1, 4.95, CONCRETE), slab(-13.7, 3.3, -11.5, 4.5, 0, 0.11, '#8f8a80'), slab(t - 0.9, r - 0.38, t + 0.9, r + 0.38, 0.7, 0.76, wood), ...[-0.72, 0.72].map((d) => slab(t - 0.9, r + d - 0.14, t + 0.9, r + d + 0.14, 0.42, 0.47, wood)), ...nearOnly([-0.65, 0.65].flatMap((d) => [slab(t + d - 0.04, r - 0.75, t + d + 0.04, r + 0.75, 0.34, 0.42, wood), hull(wood, ...[t + d - 0.03, t + d + 0.03].flatMap((a): [number, number, number][] => [[a, r - 0.5, 0], [a, r - 0.4, 0], [a, r + 0.2, 0.7], [a, r + 0.1, 0.7]])), hull(wood, ...[t + d - 0.03, t + d + 0.03].flatMap((a): [number, number, number][] => [[a, r + 0.5, 0], [a, r + 0.4, 0], [a, r - 0.2, 0.7], [a, r - 0.1, 0.7]]))])),
    ...shrub(K, -11.3, 1.95, 0.45, 0.6, 5961),
  ];
};

export default {
  osm: NO_596.osm, name: '596 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: greenLook.wood, glass: GLASS, surface: 'brick', mortar: greenLook.mortar,
  doors: [{ wall: K.ab(X(1.12), T.arch.b), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...h.walls({ rail: 2.45 }), ...h.oriel(), ...h.attic({ open: 10.55 }), ...h.roof({ gutter: '#33463d', rear: { from: -10.8, deck: { d: 3.4, b0: -16.0, y: 10.95 } } }), ...own(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
