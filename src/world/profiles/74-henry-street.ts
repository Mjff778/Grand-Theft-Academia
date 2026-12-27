import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { henryHouse, type HenryLook } from './kit/henry-west-bays.ts';
import { firstCrest, firstDormer } from './kit/henry-west-first.ts';
import { H74 as H, NO_74, WING_74 as W } from './kit/henry-west-plan.ts';

const BRICK = '#8a6350', SEAM = '#7a5746', DARK = '#453832', TAN = '#a8794a', DECK = '#7d4f40', FENCE = '#b08a5a', STONE = '#8b8175';
const look: HenryLook = { brick: BRICK, mortar: SEAM, relief: '#774c3b', trim: DARK, lining: '#5a4c44', gutter: '#3c3835', tiles: '#505255', line: '#414346', frame: '#4a3a33', sill: STONE, base: '#7d6a5c' };
const h = henryHouse(NO_74, H, look), { K, X, slab } = h, c = h.c, deep = 2.5;
const high = [5.12, 7.28, 6.86] as const, low = [1.5, 3.68, 3.2] as const, leaded = { stained: true, rail: 0 };

const back = () => {
  h.rear(W.b, [[1.2, 7.5, 9.0, 1.1], [3.4, 7.5, 9.0, 1.1], [1.2, 4.5, 6.2], [3.4, 4.5, 6.2], [1.2, 1.3, 3.0]]); h.side(W.end, [[-10.4, 4.7, 6.4], [-7.0, 4.7, 6.4], [-8.6, 7.7, 8.9], [-10.8, 1.5, 3.1]], 0.09); h.side(H.end, [[-1.6, 4.9, 6.6], [1.4, 1.6, 3.4]]);
  return [
    ...h.flat(0, W.b, W.end, -2.6, W.top, '#8e8f8f', '#a3a4a3'), h.coat(0, W.b, W.end, -4.2, 7.1, W.top - 0.05, '#8d9091', 'siding', '#7e8182'),
    ...K.door(K.lift(h.backOf(0, W.end, W.b), 0.03), X(2.9), X(3.8), 0.8, 2.9, { frame: DARK, leaf: '#5d4b40' }), slab(1.9, -15.6, 4.4, W.b, 0, 0.72, '#7b6a58'), ...K.fence([[X(1.9), W.b, 0.72], [X(1.9), -15.6, 0.72], [X(4.4), -15.6, 0.72]], 0.95, '#7b6a58', { pitch: 0.2, width: 0.04 }),
  ];
};

export default {
  osm: NO_74.osm, name: '74 Henry Street', style: 'blank', wall: BRICK, roof: look.tiles, trim: DARK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.95), width: 1.1, height: 3.9, shape: 'rect' }],
  roofParts: [
    ...h.walls([[4.2, 4.28], [4.55, 4.62], [7.6, 7.68]]), ...h.pane(h.mid, X(c - 0.5), X(c + 0.5), high, leaded), ...h.pane(h.mid, X(c - 0.5), X(c + 0.5), low, leaded), ...[h.near, h.far].flatMap((F) => [...h.slant(F, 0.58, high, { stained: true }), ...h.slant(F, 0.58, low, { stained: true })]), ...h.pane(h.entry, X(0.42), X(1.32), [5.12, 7.1, 6.72], leaded), ...h.bricks(h.mid, X(c - 0.65), X(c + 0.65), 4.68, 4.95),
    K.on(h.mid, X(c - 0.45), X(c + 0.42), 4.32, 4.52, 0.016, '#a99a83'), K.on(h.mid, X(c - 0.2), X(c + 0.55), 4.46, 4.66, 0.018, '#a99a83'),
    ...h.roof({ deep: 0.36 }), ...firstCrest(h, DARK, '#2f2825'), ...h.pane(h.attic, X(c - 0.45), X(c + 0.45), [8.4, 10.1]), ...firstDormer(h, { face: '#5b4a41', side: '#4c4540', trim: DARK, edge: '#3a302b', frame: '#77605a', tiles: look.tiles, line: look.line }), ...K.stack(X(H.end - 0.3), 1.6, 0.6, 0.95, 9.2, 12.1, BRICK, SEAM, '#6f5a4d', 2),
    ...h.door(0.3, 1.62, 3.95, TAN, { frame: '#5a4034', light: 0.62 }), ...houseNumber(h.entry.F, h.entry.s(X(0.96)), 3.52, 0.2, '74', '#c9c3b2', 0.09),
    ...h.steps(0.12, 1.66, deep, 5, 0.29, DECK, '#8b5c4b'), slab(1.6, H.wall, 2.25, H.wall + 1.7, 0, H.floor, DECK), ...h.banister(1.72, deep, 5, 0.29, '#94594a', { pitch: 1.5, width: 0.05, from: H.wall + 1.6 }), ...K.fence([[X(1.72), H.wall + 1.7, H.floor], [X(2.25), H.wall + 1.7, H.floor]], 0.88, '#94594a', { pitch: 0.6, width: 0.05 }),
    ...K.boards(H.k > 0 ? [X(0.03), 3.85] : [X(0.03), 3.85], [X(0.03), 6.25], 2.75, FENCE, '#8f6d44'), ...back(), ...K.pipe(h.entry, X(1.85), 0.3, 7.9, '#3c3835', 0.2),
    K.paving(X(0.3), 7.5, X(1.35), 11.85, '#8f8b83'), ...shrub(K, X(3.2), 7.0, 1.0, 1.1, 741), ...shrub(K, X(4.6), 7.4, 0.9, 1.0, 742), ...shrub(K, X(2.4), 8.4, 0.7, 0.7, 743),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
