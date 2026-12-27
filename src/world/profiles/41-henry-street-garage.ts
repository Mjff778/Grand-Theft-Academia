import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { CARPORT as C, G41 as G } from './kit/henry-east-plan.ts';

const BLOCK = '#a89c89', ROOF = '#6a6b6c', LINE = '#595a5b', BROWN = '#673b2a', BLACK = '#2b2d30', CREAM = '#aaa595';
const g = garageKit(G, { brick: BLOCK, mortar: '#978b78', frame: CREAM, sill: false, surface: 'painted-brick' }), { K, F, L } = g, { a0, a1, b0, b1, top, ridge } = G, m = L / 2, rise = (ridge - 0.14 - top) / m;
const board = (y0: number, y1: number, colour: string) => { const at = (y: number): number => (y - top) / rise; return F.solid([[at(y0), y0], [L - at(y0), y0], [L - at(y1), y1], [at(y1), y1]] as Pt[], -0.05, 0.03, colour); };
const c = (C.a0 + C.a1) / 2, lane = K.back(C.a0, C.a1, C.b0), w = lane.F.length, slope = (C.ridge - C.top - 0.3) / (w / 2);

export default {
  osm: G.osm, name: 'Garage behind 41 Henry Street', style: 'blank', wall: BLOCK, roof: ROOF, trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: '#978b78',
  roofParts: [
    ...K.pitched('b', (a0 + a1) / 2, a0 - 0.15, a1 + 0.15, b0 - 0.25, b1 + 0.2, ridge, top + 0.02, ROOF, LINE, { thick: 0.1 }), K.hull(BLOCK, ...[b1, b1 - 0.15].flatMap((v): P3[] => [[a0, v, top - 0.05], [a1, v, top - 0.05], [(a0 + a1) / 2, v, ridge - 0.12]])),
    ...(['#a7688c', '#a9a062', '#8fa697', '#a5b5b5'] as const).map((colour, i) => board(top + i * 0.2, top + i * 0.2 + 0.185, colour)), board(top + 0.8, ridge - 0.17, '#b1b8b4'), ...K.barge(a0 - 0.15, a1 + 0.15, top + 0.02, [(a0 + a1) / 2, ridge], b0 - 0.27, '#84513a', 0.16), ...g.door(0.95, L - 0.95, 2.1, BROWN, '#4f2c1f', CREAM, 4, 6),
    ...nearOnly([[1.5, 1.2, 0.6], [2.5, 1.22, 0.6], [3.5, 1.15, 0.55], [4.3, 1.4, 0.5]].map(([s, y, r]) => F.solid(range(8).map((i): Pt => [s! + 0.35 * r! * 1.5 * Math.cos(i * 0.785), y! + 0.3 * r! * Math.sin(i * 0.785)]), 0.05, 0.058, '#7f918c'))), ...g.yard('#6b6358', CREAM),
    ...[C.a0 + 0.1, C.a1 - 0.1].flatMap((a, j) => [...[C.b0 + 0.2, C.b0 + 3.1, C.b1 - 0.2].map((b) => K.slab(a - 0.08, b - 0.08, a + 0.08, b + 0.08, 0, C.top, BLACK)), K.slab(a - 0.07, C.b0, a + 0.07, C.b1, C.top, C.top + 0.2, BLACK), ...[C.b0 + 0.2, C.b0 + 3.1].map((b) => { const k = j ? -1 : 1; return K.hull(BLACK, ...[b - 0.04, b + 0.04].flatMap((v): P3[] => [[a, v, C.top - 0.7], [a, v, C.top - 0.58], [a + k * 0.62, v, C.top], [a + k * 0.5, v, C.top]])); })]),
    ...[C.b0 + 0.02, C.b1 - 0.12].map((b) => K.slab(C.a0 - 0.1, b, C.a1 + 0.1, b + 0.1, C.top, C.top + 0.22, CREAM)), ...K.pitched('b', c, C.a0 - 0.2, C.a1 + 0.2, C.b0 - 0.3, C.b1 + 0.25, C.ridge, C.top + 0.24, ROOF, LINE, { thick: 0.09 }), ...K.barge(C.a0 - 0.2, C.a1 + 0.2, C.top + 0.24, [c, C.ridge], C.b0 - 0.32, CREAM, 0.17),
    lane.F.solid([[0.15, C.top + 0.22], [w - 0.15, C.top + 0.22], [w / 2, C.ridge - 0.13]], -0.08, -0.05, '#45484c'), ...nearOnly([...range(8).map((i) => lane.F.solid([[0.3 + i * 0.09 / slope, C.top + 0.25 + i * 0.09], [w - 0.3 - i * 0.09 / slope, C.top + 0.25 + i * 0.09], [w - 0.3 - i * 0.09 / slope, C.top + 0.28 + i * 0.09], [0.3 + i * 0.09 / slope, C.top + 0.28 + i * 0.09]], -0.05, -0.03, BLACK)), ...range(29).map((i) => { const s = 0.4 + (i * (w - 0.8)) / 28, y = C.top + 0.22 + Math.min(s, w - s) * slope; return lane.F.solid([[s - 0.015, C.top + 0.23], [s + 0.015, C.top + 0.23], [s + 0.015, y], [s - 0.015, y]], -0.05, -0.025, BLACK); })]),
    ...K.boards([C.a0, C.b1 + 0.1], [C.a1, C.b1 + 0.1], 1.7, '#75624e', '#62513f'), K.slab(C.a0 - 0.15, C.b0 - 0.1, C.a1, C.b1, 0, 0.11, '#7f746a'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
