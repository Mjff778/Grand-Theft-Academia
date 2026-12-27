import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { BAY_27, BLOCKS_27 as B, H27 as H, NO_27, PORCH_27 as P } from './kit/henry-east-plan.ts';
import { terraceHouse } from './kit/henry-east-terrace.ts';
import { rear, stepsBack } from './kit/henry-west-ground.ts';

const PAINT = '#8f2c33', SEAM = '#7d262d', WHITE = '#bfc1c1', GREEN = '#2f6450', STONE = '#8f8c85';
const h = terraceHouse(NO_27, H, BAY_27, { brick: PAINT, mortar: SEAM, relief: '#80272e', kind: 'painted-brick', trim: '#a9adae', gutter: '#46342e', tiles: '#4d564c', line: '#414940', frame: '#9ea2a2', sill: WHITE, base: PAINT }), { K, X, wall, slab, W } = { ...h, W: H.wall }, y = H.floor, F = h.frontOf(1.6, 2.85, P.b - 0.1), s0 = Math.min(F.s(X(1.62)), F.s(X(2.8)));
rear(h.T, B[0]!.b, H.end, [[1.1, 4.0, 5.5], [3.0, 4.0, 5.5], [3.0, 1.1, 2.6]]);

export default {
  osm: NO_27.osm, name: '27 Henry Street', style: 'blank', wall: PAINT, roof: '#4d564c', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.0), width: 0.95, height: 2.7, shape: 'rect' }],
  roofParts: [
    ...h.front({ up: [[0.81, 0.92], [3.13, 0.76], [4.2, 0.72]], sill: 4.6, y0: 1.2, y1: 3.32, wide: 0.88, slim: 0.4 }), ...h.roof({ ends: [false, false], attic: 1.22, deep: 0.34, over: 0.2 }), ...h.skirt({ y0: 3.62, y1: 4.1, low: 0.36, high: 0.16, colour: WHITE, lip: '#46342e', cap: '#4b4a49' }),
    slab(P.d0, W, P.d1, P.b, 0, y, STONE), ...K.flight(...h.span(0.1, 1.5), P.b, y, 2, 0.32, STONE, '#a19e96'), ...[0.15, 1.56, 2.84].map((d) => slab(d - 0.075, P.b - 0.2, d + 0.075, P.b - 0.05, y, 3.08, WHITE)), ...h.awning(P.d0 - 0.03, P.d1 + 0.05, P.b, 3.05, 3.46, 3.8, WHITE, '#989b9b', '#4a3a34'), slab(P.d0 - 0.04, P.b - 0.02, P.d1 + 0.06, P.b + 0.02, 3.02, 3.07, GREEN),
    slab(1.62, P.b - 0.17, 2.78, P.b - 0.07, 1.26, 1.33, GREEN), slab(1.62, P.b - 0.17, 2.78, P.b - 0.07, 0.5, 0.57, GREEN), ...range(8).map((i) => F.F.solid([[s0 + i * 0.149 + 0.02, 0.56], [s0 + i * 0.149 + 0.13, 0.56], [s0 + i * 0.149 + 0.13, 0.72], [s0 + i * 0.149 + 0.105, 0.8], [s0 + i * 0.149 + 0.105, 1.03], [s0 + i * 0.149 + 0.13, 1.11], [s0 + i * 0.149 + 0.13, 1.27], [s0 + i * 0.149 + 0.02, 1.27], [s0 + i * 0.149 + 0.02, 1.11], [s0 + i * 0.149 + 0.045, 1.03], [s0 + i * 0.149 + 0.045, 0.8], [s0 + i * 0.149 + 0.02, 0.72]].slice(0) as [number, number][], -0.02, 0.02, WHITE)),
    ...houseNumber(K.front(...h.span(1.45, 1.67), P.b - 0.05).F, 0.11, 2.05, 0.13, '27', '#4c5a55', 0.01),
    ...h.door(0.46, 1.5, 3.0, '#a7abab', { frame: WHITE, light: 0.5, panes: [[0.14, 0.42, 0.86, 0.94], [0.14, 0.08, 0.86, 0.36]] }), ...nearOnly([K.on(wall, X(1.75), X(1.95), 1.75, 2.1, 0.12, '#8d9294'), slab(1.7, P.b - 0.55, 2.7, P.b - 0.25, y, y + 0.5, '#5c5147')]),
    slab(3.1, BAY_27.b + 0.05, 4.22, BAY_27.b + 0.3, 0.82, 1.06, GREEN), K.slab(X(2.95), 6.0, X(4.7), 7.4, 0, 0.05, STONE),
    ...stepsBack(h.T, B, H.back, [{ deck: '#4d564c', rim: '#8f8c86', coat: { colour: '#8c4a44', mortar: '#7a3f3a' } }]), ...K.stack(X(4.62), 1.0, 0.5, 0.65, 8.8, 11.3, '#6f5a4b', '#5f4c3f', '#6b5a4b', 1), ...K.pipe(wall, X(2.05), 4.1, 6.55, '#4b3a34', 0.25), ...K.pipe(wall, X(4.78), 0.2, 6.55, '#4b3a34', 0.25), K.paving(X(0.05), 6.95, X(1.55), 11.85, '#96938b'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
