import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { rod } from './kit/baldwin-south-east.ts';
import { HURON_ROW as R, NO_109 } from './kit/huron-beverley-darcy-plan.ts';
import { rowHouse } from './kit/huron-row.ts';
import { number } from './kit/spadina-bloor-signs.ts';

const BOARD = '#adb1b2', GROOVE = '#8f9495', GREEN = '#55685a', TILES = '#79837a';
const h = rowHouse(NO_109, R.party[1], R.party[2], { brick: BOARD, mortar: GROOVE, frame: WHITE, sill: '#c3c2bb' }, { tiles: TILES, line: '#667067', board: '#3d3836', gutter: '#393533', soffit: '#77736c' }), { K, F, a0, a1 } = h, c = 13.5;

const door = (): RoofPart[] => [
  ...K.slope([[c - 0.78, R.front + 0.78, 2.42], [c + 0.72, R.front + 0.78, 2.42], [c + 0.72, R.front, 2.92], [c - 0.62, R.front, 2.92]], GREEN, '#46574b', 0.06), K.slab(c - 0.76, R.front + 0.7, c + 0.7, R.front + 0.78, 2.24, 2.4, '#b9b8b1'), K.hull('#b9b8b1', [c + 0.66, R.front, 2.24], [c + 0.71, R.front, 2.24], [c + 0.66, R.front + 0.76, 2.24], [c + 0.71, R.front + 0.76, 2.24], [c + 0.66, R.front + 0.76, 2.36], [c + 0.71, R.front + 0.76, 2.36], [c + 0.66, R.front, 2.86], [c + 0.71, R.front, 2.86]),
  ...K.door(F, 13.05, 13.95, 0.2, 2.2, { frame: '#b7b6af', leaf: '#c0bfb9' }), ...number(K.lift(F, 0.78).F, F.s(c) - 0.15, 2.27, 0.12, '109', '#33373a', 0.012), K.slab(12.9, R.front - 0.02, 14.1, R.front + 0.6, 0, 0.18, '#96928a'), K.paving(12.95, R.front + 0.6, 14.05, 89.2, '#a19d93'),
];
K.sash(F, 13.7, 14.4, 3.65, 5.05, { rail: 0, lights: 1 }); K.sash(F, 15.6, 16.75, 3.65, 5.1, { rail: 0, lights: 2 }); K.sash(F, 14.95, 16.5, 1.0, 2.42, { rail: 0, lights: 2 });
K.sash(h.B, 13.3, 14.0, 0.9, 2.1); K.sash(K.back(R.wing.a109, a1, R.wing.b109), 14.6, 15.6, 3.4, 4.6); K.sash(K.back(R.wing.a109, a1, R.wing.b109), 15.9, 16.8, 0.9, 2.2);

export default {
  osm: NO_109.osm, name: '109 Huron Street',
  style: 'blank', wall: BOARD, roof: TILES, trim: WHITE, glass: GLASS,
  doors: [{ wall: K.ab(c, R.front), width: 0.9, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...h.roof(), ...h.grooves([a0, R.front], [a1, R.front], 0.05, 5.6, 0.3, GROOVE, 0.012), ...door(), ...h.wing(R.wing.a109, a1, R.wing.b109, '#48494a', '#6e6b66'), ...K.pipe(F, 14.75, 0.1, 5.5, '#c3c2bb'), ...nearOnly([K.on(F, 14.25, 14.45, 1.5, 1.8, 0.14, '#8b9092')]),
    ...shrub(K, 15.2, 86.6, 0.8, 1.3, 7), ...shrub(K, 16.3, 87.2, 0.75, 1.4, 8), ...shrub(K, 15.2, 87.6, 0.55, 1.15, 9), ...K.boards([12.78, 87.4], [12.78, 85.4], 1.25, '#8d8577', '#6b6459'), rod(K, 12.75, 87.4, 12.81, 87.5, 0, 1.4, '#7b7467'),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
