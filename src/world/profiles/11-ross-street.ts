import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, ringStones, roundWindow, shrub, type Side } from './kit/baldwin-north-pieces.ts';
import { H11 as H, NO_11 } from './kit/ross-street-plan.ts';
import { cutRoof } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#6f5446', SEAM = '#5f473b', WHITE = '#cfcdc6', GREEN = '#4f6152', GREEN_LINE = '#425245', COPPER = '#93aba0', COPPER_LINE = '#7f968c', STONE = '#a09686';
const K = houseKit(NO_11, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#3a2b24' }), { slab, hull, course } = K, w = H.wall, F = K.lift(K.front(H.a0, H.a1, w), 0.09), R = H.wing;

const front = (): RoofPart[] => {
  const o = H.bow, S = range(4).map((i): Side => K.lift({ F: K.side(o[i]!, o[i + 1]!).F, s: (x) => x }, 0.04)), s = F.s(-80.95);
  K.sash(F, -83.95, -83.25, 4.0, 5.4); K.sash(F, -83.15, -82.45, 4.0, 5.4); K.sash(F, -81.0, -80.25, 4.35, 5.4);
  for (const c of S) { const L = c.F.length; K.sash(c, 0.08, L - 0.08, 1.25, 2.95, { rail: 0, sill: false }); }
  return [
    course([[H.a0, H.back], [H.a0, w], [H.a1, w], [H.a1, H.back]], 0, 5.85, 0.08, BRICK, 'brick', SEAM), ...nearOnly([course([[H.a0, w], [H.a1, w]], 3.55, 3.68, 0.1, '#7d6253')]),
    K.prism([...o, [-81.85, w - 0.05], [-84.55, w - 0.05]], 0.85, 3.1, WHITE), course(o, 0.78, 0.95, 0.1, WHITE), ...nearOnly(S.flatMap((c) => { const L = c.F.length; return [1.68, 2.1, 2.52].map((y) => K.on(c, 0.1, L - 0.1, y - 0.015, y + 0.015, 0.1, WHITE)); })),
    hull(COPPER, [-84.85, w, 3.78], [-80.15, w, 3.78], [-84.95, -9.95, 3.18], [-80.05, -9.95, 3.18], [-84.95, w, 3.1], [-80.05, w, 3.1], [-84.95, -9.95, 3.1], [-80.05, -9.95, 3.1]), K.slates([[[-84.95, -9.95, 3.18], [-80.05, -9.95, 3.18], [-80.15, w, 3.78], [-84.85, w, 3.78]]], 0.42, COPPER_LINE, { dir: 'ribs', width: 0.03, out: 0.03 }), slab(-84.97, -9.98, -80.03, -9.9, 3.02, 3.14, '#8aa095'),
    ...roundWindow(F.F, s, H.floor, 1.05, 2.45, '#4a3a30', '#3a2c25', { out: 0.05, bar: 0.09, k: 8 }), K.on(F, -81.36, -80.54, H.floor + 0.02, 2.1, 0.09, '#5b4032'), ...nearOnly([K.on(F, -81.12, -80.78, 1.5, 2.0, 0.1, GLASS), ...ringStones(F.F, s, 1.08, H.floor + 2.45 - 0.525, STONE, { deep: 0.2, out: 0.06, k: 9, t0: 0 })]), slab(-81.7, w, -80.2, -10.35, 0, H.floor, '#8d8a81'), slab(-81.7, -10.4, -80.2, -10.05, 0, H.floor / 2, '#979489'),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.back, w), 0.09), W = K.lift(K.west(H.a0, H.back, w), 0.09), B = K.lift(K.back(R.a0, R.a1, R.b), 0.09), c = (R.a0 + R.a1) / 2;
  for (const S of [E, W]) for (const b of [-13.6, -18.4]) { K.sash(S, b - 0.4, b + 0.4, 4.0, 5.4); K.sash(S, b - 0.4, b + 0.4, 1.2, 2.7); } for (const [y0, y1] of [[3.9, 5.2], [1.1, 2.6]] as const) K.sash(B, c - 0.6, c + 0.6, y0, y1, { lights: 2 });
  return [
    ...cutRoof(K, H.roof, GREEN, GREEN_LINE, GREEN), course([[-86.15, -22.15], [-86.15, -10.85], [-78.8, -10.85], [-78.8, -22.15]], 5.82, 6.02, 0.06, '#2f3331'), slab(-86.1, -22.1, -78.85, -10.9, 5.84, 5.92, '#b1bcd6'), ...K.stack(H.a1 - 0.4, -16.6, 0.5, 0.8, 6.4, 9.2, '#6f5446', '#5f473b', '#6d6a63', 1),
    course([[R.a1, H.back], [R.a1, R.b], [R.a0, R.b], [R.a0, H.back]], 0, R.eave - 0.05, 0.08, BRICK, 'brick', SEAM), ...K.pitched('b', c, R.a0 - 0.3, R.a1 + 0.3, R.b - 0.3, -20.6, R.ridge, R.eave, GREEN, GREEN_LINE, { thick: 0.12 }), hull(BRICK, [R.a0, R.b, R.eave - 0.05], [R.a1, R.b, R.eave - 0.05], [c, R.b, R.ridge - 0.16], [R.a0, R.b + 0.3, R.eave - 0.05], [R.a1, R.b + 0.3, R.eave - 0.05], [c, R.b + 0.3, R.ridge - 0.16]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-81.6, -10.0, -80.3, -4.0, CONCRETE), ...[-82.6, -83.7, -84.8].flatMap((a, i) => shrub(K, a, -9.2, 0.75, 1.0 + (i % 2) * 0.15, 1101 + i)), ...shrub(K, -79.55, -9.6, 0.55, 1.7, 1105, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...[-7.6, -6.4, -5.2].flatMap((b, i) => shrub(K, -82.45, b, 0.62, 1.35, 1106 + i, ['#4c5a35', '#59683f', '#3f4b2c'])), ...[-7.6, -6.4, -5.2].flatMap((b, i) => shrub(K, -79.5, b, 0.6, 1.35, 1110 + i, ['#4c5a35', '#59683f', '#3f4b2c'])),
];
export default {
  osm: NO_11.osm, name: '11 Ross Street', style: 'blank', wall: BRICK, roof: GREEN, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-80.95, w), width: 1.05, height: 2.75, shape: 'rect' }],
  roofParts: [...front(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
