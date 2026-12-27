import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { deepHouse } from './kit/henry-west-deep.ts';
import { flank, rear, soil } from './kit/henry-west-ground.ts';
import { H38 as H, NO_38, WING_38 as W } from './kit/henry-west-south-plan.ts';

const SAGE = '#7b8574', SEAM = '#6d7766', CREAM = '#b9b5a4', STUCCO = '#bdb096', ROOF = '#7d7f82', LINE = '#696b6f', RAIL = '#aba395';
const h = deepHouse(NO_38, H, { brick: SAGE, mortar: SEAM, relief: '#6f7968', kind: 'painted-brick', trim: '#a9ad9c', gutter: '#6a4b41', tiles: ROOF, line: LINE, frame: CREAM, sill: CREAM, base: '#707968' }), { K, X, slab, mid, H: hull } = h;
rear(h.T, W.b, 6, [[1.3, 6.9, 8.0, 0.7], [1.6, 4.0, 5.5], [3.6, 4.0, 5.5]]); rear(h.T, W.shed.b, 6, [[3.4, 1.0, 2.2, 1.2]]); flank(h.T, H.end, [[0.6, 4.5, 6.1], [-1.8, 1.3, 2.9]]); flank(h.T, W.d1, [[-5.5, 4.0, 5.4], [-9.0, 4.0, 5.4], [-7.5, 1.2, 2.7]], 0.1);
const back = (y: number): number => H.ridge.b - ((H.ridge.y - y) / (H.ridge.y - 7.0)) * (H.ridge.b - H.back);

export default {
  osm: NO_38.osm, name: '38 Henry Street', style: 'blank', wall: '#7a594b', roof: ROOF, trim: CREAM, glass: GLASS, surface: 'brick', mortar: '#684a3e',
  doors: [{ wall: h.doorAt(0.9), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.walls(), ...h.roof({ deep: 0.3 }), ...h.crest({ y0: 8.95, panel: '#4f5853', shelf: '#b7b7a6', bracket: SAGE, bars: '#3e4642' }), ...[2.95, 4.25].flatMap((d) => h.pane(mid, X(d - 0.31), X(d + 0.31), [4.5, 6.55, 6.12], { rail: 0 })), ...[2.95, 4.35].flatMap((d) => h.pane(mid, X(d - 0.36), X(d + 0.36), [1.2, 3.1, 2.7], { rail: 0, stained: true })),
    ...h.oriel({ body: CREAM, rib: '#989584', roof: '#5f463f', lights: [[0.32, 1.9]], y0: 4.9, rail: 0.28, frame: CREAM }), ...h.porch({ pier: [SAGE, SEAM, '#8f9a8e'], at: [1.8, 5.42], beam: CREAM, eave: '#a8a593', top: '#a09c93', floor: '#7c8574', step: '#848c7b', worn: '#929a89', steps: [0.22, 1.46], rail: RAIL, hand: '#bdbcb6' }), ...h.screen('#c0bcb2'),
    ...h.door(0.42, 1.4, 3.0, '#a0552f', { frame: CREAM, light: 0.4 }),
    hull(STUCCO, ...[W.b + 0.02, H.back].flatMap((b): P3[] => [[0, b, W.low - 0.15], [W.d1, b, W.low - 0.15], [0, b, W.high - 0.12], [W.d1, b, W.low - 0.12]])), ...h.slopeOf([[0, W.b - 0.25, W.high], [W.d1 + 0.25, W.b - 0.25, W.low - 0.15], [W.d1 + 0.25, H.back + 0.1, W.low - 0.15], [0, back(W.high), W.high]], ROOF, LINE), h.coat(0, W.b, W.d1, H.back, 0, W.low - 0.1, STUCCO, 'stucco', '#aca089'),
    slab(0, W.shed.b - 0.1, W.shed.d1 + 0.1, W.b, W.shed.top - 0.05, W.shed.top + 0.1, '#6e6e6c'), ...K.stack(X(5.25), 0.2, 0.55, 0.7, 9.0, 11.3, '#8f5e4d', '#7b4f40', '#6f5342', 1),
    K.paving(X(0.15), 8.55, X(1.45), 11.85, '#928e87'), soil(h.T, 4.4, 7.65, 5.6, 8.7), ...dustbin(K, X(5.05), 8.2, '#5f6965'), K.on(h.entry, X(1.55), X(1.75), 2.0, 2.25, 0.05, '#3a3d3e'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
