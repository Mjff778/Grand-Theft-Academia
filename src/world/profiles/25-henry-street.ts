import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { BAY_25, BLOCKS_25 as B, H25 as H, NO_25, PORCH_25 as P } from './kit/henry-east-plan.ts';
import { terraceHouse } from './kit/henry-east-terrace.ts';
import { flank, rear, stepsBack } from './kit/henry-west-ground.ts';

const PAINT = '#743d35', SEAM = '#65342d', WHITE = '#c1c2c1', STONE = '#918e87', OAK = '#9a7443', DARK = '#6f522e';
const h = terraceHouse(NO_25, H, BAY_25, { brick: PAINT, mortar: SEAM, relief: '#69372f', kind: 'painted-brick', trim: '#b4b7b7', gutter: '#46342e', tiles: '#4b534c', line: '#3f4640', frame: WHITE, sill: WHITE, base: PAINT }), { K, X, wall, slab } = h, W = H.wall, y = H.floor, e = P.b;
rear(h.T, B[0]!.b, H.end, [[1.5, 4.1, 5.6], [3.3, 4.1, 5.6], [3.3, 1.1, 2.6]]); flank(h.T, H.end, [[1.6, 4.5, 6.0], [-2.4, 1.2, 2.8]]); flank(h.T, 4.3, [[-7.4, 4.1, 5.6]], 0.1);
const chair = (d: number) => nearOnly([slab(d - 0.21, 5.2, d + 0.21, 5.6, y + 0.42, y + 0.46, OAK), slab(d - 0.21, 5.14, d + 0.21, 5.18, y + 0.62, y + 0.84, OAK), ...[-0.19, 0.19].flatMap((u) => [slab(d + u - 0.012, 5.15, d + u + 0.012, 5.18, y, y + 0.84, '#5a5c5d'), slab(d + u - 0.012, 5.56, d + u + 0.012, 5.59, y, y + 0.42, '#5a5c5d')])]);
const post = (d: number) => [slab(d - 0.1, e - 0.16, d - 0.075, e - 0.135, y, 3.2, IRON), slab(d + 0.075, e - 0.16, d + 0.1, e - 0.135, y, 3.2, IRON), ...nearOnly(range(9).map((i) => slab(d - 0.08, e - 0.155, d + 0.08, e - 0.14, y + 0.25 + i * 0.29, y + 0.27 + i * 0.29, IRON)))];

export default {
  osm: NO_25.osm, name: '25 Henry Street', style: 'blank', wall: PAINT, roof: '#4b534c', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.7), width: 0.95, height: 2.2, shape: 'rect' }],
  roofParts: [
    ...h.front({ up: [[1.63, 0.94], [3.88, 0.68], [5.03, 0.74]], sill: 4.62, y0: 1.15, y1: 3.3, wide: 0.86, slim: 0.42 }), ...h.roof({ attic: 1.36, deep: 0.34, over: 0.2 }), ...h.skirt({ y0: 3.72, y1: 4.2, low: 0.4, high: 0.2, colour: WHITE, lip: '#46342e', cap: '#a3a5a5' }),
    slab(0.3, W, 4.55, e, 0, y, STONE), ...K.flight(...h.span(1.3, 2.6), e, y, 3, 0.3, STONE, '#a4a199'), ...h.awning(P.d0, P.d1, e, 3.18, 3.6, 3.82, WHITE, '#a0a2a2', '#4a3a34'), ...post(0.52), ...post(4.15),
    ...K.fence([[X(0.4), e - 0.12, y], [X(1.24), e - 0.12, y], [X(1.24), e + 0.6, 0.12]], 0.85, IRON, { pitch: 0.12, width: 0.018, thick: 0.03 }), ...K.fence([[X(4.45), e - 0.12, y], [X(2.66), e - 0.12, y], [X(2.66), e + 0.6, 0.12]], 0.85, IRON, { pitch: 0.12, width: 0.018, thick: 0.03 }), ...chair(2.72), ...chair(3.3),
    ...h.door(1.22, 2.18, 2.62, OAK, { frame: DARK, panes: [[0.12, 0.45, 0.26, 0.9], [0.74, 0.45, 0.88, 0.9]] }), ...nearOnly([...[0.65, 1.1, 1.55, 2.0].map((v) => K.on(wall, X(1.56), X(1.84), v, v + 0.34, 0.09, '#a98350')), K.on(wall, X(2.2), X(2.42), y, 3.3, 0.03, '#a39684'), K.on(wall, X(1.05), X(1.2), y, 3.3, 0.03, '#a39684'), K.on(wall, X(2.6), X(2.76), 2.2, 2.5, 0.1, '#8d9294')]),
    K.slab(X(2.9), 7.25, X(6.3), 7.45, 0, 0.5, '#99968e'),
    ...stepsBack(h.T, B, H.back, [{ deck: '#4b534c', rim: '#8f8c86', coat: { colour: '#80483f', mortar: '#6e3d35' } }]), ...K.pipe(wall, X(2.75), 4.1, 6.55, '#5a332d', 0.25), ...K.pipe(wall, X(6.3), 0.2, 6.55, '#4b3a34', 0.25), K.paving(X(1.1), 7.05, X(2.6), 11.85, '#96938b'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
