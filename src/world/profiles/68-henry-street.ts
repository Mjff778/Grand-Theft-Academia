import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, type P3, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { henryHouse } from './kit/henry-west-bays.ts';
import { H68 as H, NO_68, WING_68 as W } from './kit/henry-west-plan.ts';
import { SECOND, SECOND_BRICK as BRICK, SECOND_SEAM as SEAM, secondBay } from './kit/henry-west-second.ts';

const DARK = '#5c5651', FRAME = '#77706a', PALE = '#a69d8c', RED = '#8a3a40', WOOD = '#a98a62', RAIL = '#7b6a5a';
const h = henryHouse(NO_68, H, { ...SECOND, trim: DARK, lining: '#6e6761', gutter: '#a7a49d', frame: FRAME }), { K, X, slab } = h;

const balcony = () => {
  const b = 6.15, y = 3.6;
  return [
    slab(0.08, H.wall, 2.2, b, y - 0.12, y, '#5f5b57'), slab(0.02, H.wall, 2.24, b + 0.05, y - 0.04, y + 0.03, '#8d8a85'), slab(0.1, b - 0.14, 0.24, b, 0, y - 0.12, WOOD), h.H(WOOD, ...[0.12, 0.22].flatMap((d): P3[] => [[d, b - 0.14, 2.9], [d, b - 0.7, y - 0.12], [d, b - 0.55, y - 0.12], [d, b - 0.14, 3.05]])),
    h.H(WOOD, ...[b - 0.12, b - 0.02].flatMap((v): P3[] => [[0.24, v, 2.9], [0.8, v, y - 0.12], [0.65, v, y - 0.12], [0.24, v, 3.05]])), ...K.fence([[X(0.12), H.wall, y], [X(0.12), b - 0.06, y], [X(2.16), b - 0.06, y], [X(2.16), H.wall + 0.9, y]], 0.98, RAIL, { pitch: 0.13, width: 0.035 }),
  ];
};
const back = () => {
  h.rear(W.b, [[1.3, 4.6, 6.2, 1.1], [3.2, 4.6, 6.2, 1.1], [5.2, 4.6, 6.2], [5.4, 1.2, 2.9]], 0.03); h.side(W.end, [[-8, 4.4, 6.0]]); h.side(H.end, [[-0.8, 4.4, 6.0, 0.7], [1.2, 1.4, 3.0, 0.7]]);
  const y = W.top, D = K.lift(h.backOf(1.6, 4.6, -5.6), 0.03);
  return [
    ...h.flat(0, W.b, W.end, H.back, y, '#77756f', '#8e8a83'), ...K.fence([[X(0.15), H.back, y], [X(0.15), W.b + 0.1, y], [X(W.end - 0.15), W.b + 0.1, y], [X(W.end - 0.15), H.back, y]], 1.05, WOOD, { pitch: 0.12, width: 0.07 }), ...h.flat(W.shed.d0, W.shed.b, W.shed.d1, W.b, W.shed.top, '#565a5d', '#6d7072', 0.05),
    slab(1.6, -5.6, 4.6, -1.2, 7.0, 9.75, '#85878a'), slab(1.45, -5.8, 4.75, -0.9, 9.75, 9.9, '#77797b'), ...K.door(D, X(2.1), X(3.0), 7.7, 9.5, { frame: '#b9b9b4', leaf: '#6f7274', panes: [[0.12, 0.1, 0.88, 0.94]] }), K.on(D, X(3.3), X(4.2), 8.2, 9.4, 0.04, GLASS),
  ];
};

export default {
  osm: NO_68.osm, name: '68 Henry Street', style: 'blank', wall: BRICK, roof: SECOND.tiles, trim: DARK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.12), width: 1.1, height: 3.1, shape: 'rect' }],
  roofParts: [
    ...secondBay(h, FRAME, { stained: true }), ...h.roof({ deep: 0.4 }), ...h.pane(h.entry, X(0.68), X(1.52), [3.72, 6.35, 5.85], { rail: 0.35, frame: PALE }), ...balcony(), ...back(),
    ...h.door(0.68, 1.56, 3.16, RED, { frame: PALE, panes: [[0.2, 0.62, 0.38, 0.76], [0.41, 0.62, 0.59, 0.76], [0.62, 0.62, 0.8, 0.76], [0.2, 0.79, 0.38, 0.93], [0.41, 0.79, 0.59, 0.93], [0.62, 0.79, 0.8, 0.93]], light: 0.62 }), ...([[0.5, 0.7], [1.54, 1.74]] as const).flatMap(([p, q]) => [K.on(h.entry, X(p), X(q), H.floor, 3.16, 0.05, PALE), K.on(h.entry, X(p + 0.05), X(q - 0.05), 1.2, 2.45, 0.06, GLASS)]), ...houseNumber(h.entry.F, h.entry.s(X(1.12)), 2.74, 0.2, '68', '#c9c3b2', 0.08),
    ...K.stack(X(H.end - 0.32), 1.1, 0.55, 0.85, 8.6, 10.9, '#92806a', '#7f6f5b', '#6f6456', 0), slab(H.end - 0.44, 1.0, H.end - 0.2, 1.24, 10.85, 11.4, '#8d6a55'),
    ...h.steps(0.42, 1.85, 0.55, 2, 0.34, '#8f8b84', '#9c988f'), ...K.pipe(h.entry, X(2.2), 0.3, 6.7, '#4b4541', 0.2), K.paving(X(0.55), 5.6, X(1.7), 11.85, '#969087'), K.bed(X(3.7), 8.15), ...shrub(K, X(2.5), 7.1, 0.5, 0.5, 681, ['#59603a', '#6b7044', '#464d2e']), ...shrub(K, X(4.6), 7.0, 0.6, 0.45, 682, ['#59603a', '#6b7044', '#464d2e']), ...shrub(K, X(5.2), 9.6, 0.9, 0.5, 683),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
