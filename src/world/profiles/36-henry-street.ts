import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, range, ringStones, type P3 } from './kit/baldwin-north-pieces.ts';
import { deepHouse } from './kit/henry-west-deep.ts';
import { flank, rear, soil } from './kit/henry-west-ground.ts';
import { H36 as H, NO_36, WING_36 as W } from './kit/henry-west-south-plan.ts';

const BRICK = '#86604f', SEAM = '#735143', BUFF = '#a58d72', DARK = '#4a3b36', STUCCO = '#bdb096', ROOF = '#8b6f5c', LINE = '#775e4d', TIMBER = '#8a7c6c';
const h = deepHouse(NO_36, H, { brick: BRICK, mortar: SEAM, relief: BUFF, trim: DARK, gutter: '#4a332c', tiles: ROOF, line: LINE, frame: DARK, sill: '#6b5a4d', base: '#7b6a5c' }), { K, X, slab, attic, c } = h, mid = K.lift(h.mid, 0.05);
rear(h.T, W.b, 6, [[1.2, 6.6, 8.0, 0.7], [2.4, 6.6, 8.0, 0.7], [1.3, 3.9, 5.4], [3.4, 3.9, 5.4]]); rear(h.T, W.shed.b, 6, [[3.1, 1.0, 2.2, 1.2]]); flank(h.T, H.end, [[0.6, 4.5, 6.1], [-1.8, 1.3, 2.9]]); flank(h.T, W.d1, [[-5.5, 6.6, 7.9], [-9.0, 6.6, 7.9], [-7.5, 3.9, 5.4], [-7.5, 1.2, 2.7]], 0.1);
const F = attic.F, s0 = attic.s(X(c));
const field = () => [...ringStones(F, s0, 2.05, 6.95, BUFF, { deep: 0.26, out: 0.03, k: 15, t0: 0 }), ...nearOnly(range(7).flatMap((j) => { const y = 7.02 + j * 0.13, r = Math.sqrt(Math.max(0, 0.95 ** 2 - (y - 6.95) ** 2)), n = Math.floor((2 * r) / 0.26); return range(n).map((i) => { const s = s0 - (n * 0.26) / 2 + i * 0.26 + (j % 2 ? 0.07 : 0); return bar(F, s, s + (j % 2 ? 0.08 : 0.17), y, y + 0.075, 0.025, '#b0957a'); }); }))];

export default {
  osm: NO_36.osm, name: '36 Henry Street', style: 'blank', wall: BRICK, roof: '#5e646b', trim: DARK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.9), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.walls([[6.75, 6.86]]), ...h.roof({ deep: 0.42 }), ...h.crest({ y0: 9.0, panel: '#8d918f', shelf: DARK, bracket: DARK }), ...field(), ...[3.0, 4.35].flatMap((d) => h.pane(mid, X(d - 0.36), X(d + 0.36), [4.5, 6.6], { rail: 0.5 })), ...h.pane(mid, X(c - 0.75), X(c + 0.75), [1.2, 3.1, 2.65], { rail: 0, lights: 2 }),
    ...h.oriel({ body: DARK, rib: '#3b2f2b', roof: '#5a453d', lights: [[0.28, 0.98], [1.1, 1.92]], y0: 4.6, frame: '#54443e' }), ...h.porch({ pier: ['#7b5748', '#69493c', '#8d7a68'], at: [1.62, 5.42], beam: DARK, eave: '#4d3c36', top: '#5c5450', floor: '#7a6c5f', step: '#7d7062', worn: '#8c7f70', steps: [0.22, 1.28], rail: '#9a8d7a', hand: TIMBER }),
    K.block4(-72.65 - 0.2, 7.12, -72.65 + 0.2, 7.95, 0, 1.45, '#7b5748', 'brick', '#69493c'), K.slab(-72.65 - 0.26, 7.06, -72.65 + 0.26, 8.0, 1.45, 1.55, '#aaa69c'), ...h.door(0.42, 1.4, 3.0, '#4a2c26', { frame: DARK, light: 0.4, panes: [[0.2, 0.4, 0.8, 0.9]] }),
    slab(1.7, h.h.face + 0.05, 5.8, 7.75, 3.98, 4.1, TIMBER), ...K.fence([[X(1.75), 5.65, 4.1], [X(1.75), 7.7, 4.1], [X(5.75), 7.7, 4.1], [X(5.75), h.h.face + 0.05, 4.1]], 1.0, TIMBER, { pitch: 0.11, width: 0.055, thick: 0.035 }),
    ...nearOnly(range(18).flatMap((i) => { const d = 2.0 + i * 0.17; return [-1, 1].map((j) => h.H('#8b7d6c', ...[7.59, 7.62].flatMap((b): P3[] => [[d - j * 0.14, b, 0.08], [d - j * 0.14 + 0.03, b, 0.08], [d + j * 0.14, b, 0.42], [d + j * 0.14 + 0.03, b, 0.42]]))); })), slab(1.94, 7.55, 5.1, 7.63, 0.42, 0.56, '#7a5a48'),
    slab(0, H.back - 0.1, W.d1, -0.35, 6.9, W.top - 0.04, BRICK), h.coat(0, W.b, W.d1, H.back, 0, W.top - 0.1, STUCCO, 'stucco', '#aca089'), h.H('#5e646b', [0, W.b - 0.25, W.top + 0.2], [W.d1 + 0.25, W.b - 0.25, W.top - 0.12], [0, -0.3, W.top + 0.2], [W.d1 + 0.25, -0.3, W.top - 0.12], [0, W.b - 0.25, W.top - 0.1], [0, -0.3, W.top - 0.1], [W.d1 + 0.25, W.b - 0.25, W.top - 0.2], [W.d1 + 0.25, -0.3, W.top - 0.2]),
    slab(0, W.shed.b - 0.1, W.shed.d1 + 0.1, W.b, W.shed.top - 0.05, W.shed.top + 0.1, '#6d4644'), ...K.stack(X(5.4), 0.4, 0.55, 0.7, 9.0, 11.5, '#8f5e4d', '#7b4f40', '#6f5342', 1), K.paving(X(0.05), 8.55, X(1.25), 11.85, '#928e87'), soil(h.T, 2.3, 7.65, 4.7, 8.5), ...K.joinery(),
  ],
} satisfies BuildingProfile;
