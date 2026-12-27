import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bayHalf, GREEN, steps } from './kit/baldwin-north-bays.ts';
import { BAY_88, NO_88, TALL as T } from './kit/baldwin-north-east-plan.ts';
import { cedar } from './kit/baldwin-north-garden.ts';
import { GLASS, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const PLUM = '#543036', SEAM = '#40252c', TILES = '#464848', LINE = '#33373a', BOARDS = '#5d443d', DARK = '#33302f';
const h = bayHalf(NO_88, 1, BAY_88, { wall: PLUM, seam: SEAM, tiles: TILES, line: LINE, board: '#aeada4', sash: DARK, plate: WHITE, ring: '#4a2a33' }), { K, X, wall, on } = h;

const face = (): RoofPart[] => [
  ...h.front({ rail: 0.35, edge: GREEN, foot: '#8b877f' }), ...h.headed(wall, 125.78, 126.67, 4.68, 6.42, { fill: WHITE, ring: '#4a2a33', rail: 0.33, rise: 0.14 }), ...h.headed(wall, 128.66, 129.55, 4.68, 6.42, { fill: WHITE, ring: '#4a2a33', rail: 0.33, rise: 0.14 }),
  ...K.pipe(wall, 130.98, 0.2, 6.9, GREEN), ...nearOnly([on(wall, 127.08, 127.12, 2.4, 6.4, 0.05, '#77706f')]),
  K.course([[X(h.end), T.front], [X(h.end), T.back]], 0.4, 5.92, 0.02, BOARDS, 'siding', '#40302b'), ...([[T.roof.front, 1.7], [T.roof.back, -8.12]] as const).map(([[, y], b]) => K.hull('#bcbbb3', ...[X(h.end) + 0.17, X(h.end) + 0.22].flatMap((a): [number, number, number][] => [[a, b, y + 0.01], [a, T.roof.ridge[0], T.roof.ridge[1] + 0.02], [a, b, y - 0.18], [a, T.roof.ridge[0], T.roof.ridge[1] - 0.2]]))),
];
const door = (): RoofPart[] => [
  ...K.door(wall, 125.78, 126.67, T.porch.floor, 3.03, { frame: '#a9a8a0', leaf: '#5a4640', light: 0.36, panes: [[0.16, 0.12, 0.84, 0.94]], knob: 'l' }), ...h.porch({ reach: 2.12, post: 'square', trim: GREEN }), ...steps(h.h), ...nearOnly([on(wall, 126.95, 127.2, 1.9, 2.25, 0.16, '#8a8d8b')]),
  ...houseNumber(K.front(126.9, 127.4, T.porch.b + 0.09).F, 0.23, 2.05, 0.11, '88', '#2b2a29', 0.012, 0.2),
];
const yard = (): RoofPart[] => [
  K.paving(124.6, 4.0, 126.0, 9.35, '#96928a'), K.bed(130.3, 5.3), ...cedar(K, 129.95, 3.25, 0.5, 2.35, 361), ...wireFence(K, [[126.3, 7.25], [131.35, 7.25], [131.35, 1.6]], 1.05), ...dustbin(K, 126.7, 4.6, '#26364a'), ...dustbin(K, 127.25, 4.55, '#26364a'), ...dustbin(K, 128.0, 4.45, '#2f5135'),
  ...K.boards([131.12, 1.0], [131.84, 1.0], 1.85, GREEN, '#22382f'),
];

export default {
  osm: NO_88.osm, name: '88 Baldwin Street',
  style: 'blank', wall: PLUM, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.97), T.front), width: 0.8, height: 2.9, shape: 'rect' }],
  roofParts: [...face(), ...h.roofs('#33302e', { colour: BOARDS, kind: 'siding', mortar: '#40302b' }), ...door(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
