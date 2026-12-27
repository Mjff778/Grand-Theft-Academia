import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { columnPorch, cottageHalf, middle, vent } from './kit/baldwin-north-cottages.ts';
import { COTTAGES_B as T, NO_92 } from './kit/baldwin-north-east-plan.ts';
import { spruce } from './kit/baldwin-north-garden.ts';
import { GLASS, nearOnly, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#623733', SEAM = '#4b2b29', TILES = '#5b4842', LINE = '#43342f', GUTTER = '#3b2b28', BEIGE = '#a39c8a', DARK = '#33302f';
const c = cottageHalf(NO_92, T, 1, { brick: RED, seam: SEAM, tiles: TILES, line: LINE, board: '#bcbbb3', gutter: GUTTER, frame: DARK }, { reach: 5.2, free: { over: 0.15 }, scrolls: true }), { K, X, block, mid, on } = c;

const face = (): RoofPart[] => {
  const S = block, p = 116.33, q = 117.35; K.sash(S, p, q, 4.42, 5.88, { rail: 0.3, sill: false });
  return [
    ...c.base(RED, SEAM, '#8a867d', 0.65), K.course(c.line([c.step, T.mid], [c.step, T.block], [c.end, T.block]), 3.61, 6.2, 0.02, BEIGE, 'siding', '#7f7969'), K.course(c.line([c.step, T.mid], [c.step, T.block], [c.end, T.block]), 3.56, 3.66, 0.05, '#8d8778'), on(S, p - 0.05, q + 0.05, 4.37, 5.93, 0.02, DARK),
    ...c.headed(S, 115.76, 116.56, 1.34, 3.02, { fill: WHITE, rail: 0.33 }), ...c.headed(S, 117.07, 117.91, 1.34, 3.02, { fill: WHITE, rail: 0.33 }), ...c.headed(mid, 113.72, 114.57, 4.44, 6.21, { fill: WHITE, ring: '#5a3331', rail: 0.3, rise: 0.13 }), ...nearOnly([on(mid, 114.12, 114.17, 4.46, 4.94, 0.095, DARK, 0), on(mid, 113.28, 113.32, 3.85, 6.7, 0.05, '#a8a7a0')]),
    ...K.pipe(c.cheek, 2.25, 3.85, 6.1, GUTTER, 0.2),
  ];
};
const door = (): RoofPart[] => [
  ...K.door(mid, 113.78, 114.68, T.floor, 3.04, { frame: '#24352e', leaf: '#2c4238', light: 0.48, panes: [[0.12, 0.36, 0.45, 0.94], [0.55, 0.36, 0.88, 0.94]], knob: 'l' }), ...columnPorch(c, { pier: '#6b3a35', seam: '#50302d', reach: 2.6, roof: '#46494b' }), ...middle(c, '#6b3a35', '#50302d'), ...K.flight(113.55, 114.95, 4.78, T.floor, 3, 0.3, '#98948a'),
  ...houseNumber(K.front(115.2, 115.7, 4.65).F, 0.24, 2.5, 0.13, '92', '#2b2a29', 0.012, 0.2), ...nearOnly([on(mid, 114.95, 115.15, 1.9, 2.2, 0.14, '#7b7f7e')]),
];
const yard = (): RoofPart[] => [
  K.paving(113.9, 5.0, 114.9, 9.35, '#928e85'), K.bed(117.6, 5.6), ...spruce(K, 116.82, 3.35, 2.1, 4.2, 12.4, 341), ...wireFence(K, [[115.1, 8.3], [118.8, 8.3], [118.8, 5.0]], 1.05), ...wireFence(K, [[118.8, 5.0], [118.8, 2.7]], 1.05, '#3f6b52'), ...wireFence(K, [[112.5, 8.3], [113.75, 8.3]], 1.05), ...dustbin(K, 115.75, 4.05, '#26364a'), ...dustbin(K, 118.1, 3.3, '#2c2f31'), ...shrub(K, 117.7, 5.7, 0.35, 0.45, 342),
];

export default {
  osm: NO_92.osm, name: '92 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.0), T.mid), width: 0.8, height: 2.9, shape: 'rect' }],
  roofParts: [...face(), ...c.roofs(), ...vent(c.h, T.mid, 113.27, '#5a3331'), ...door(), ...c.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
