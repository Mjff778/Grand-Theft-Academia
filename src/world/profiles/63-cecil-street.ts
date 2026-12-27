import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, CONCRETE, GLASS, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { gable } from './kit/baldwin-north-gables.ts';
import { houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { H63 as H, NO_63, TERRACE } from './kit/cecil-south-plan.ts';
import { canted, outhouse, pent, rowHouse } from './kit/cecil-south-row.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';

const PAINT = '#8f5647', SEAM = '#804d40', WHITE = '#cfd0cc', TILES = '#66676a', LINE = '#535457', SHELL = '#c4c4bf', DARK = '#2c2f33';
const h = rowHouse(NO_63, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#5e372d' }, [H.a0, H.a1], H, { tiles: TILES, line: LINE }), { K, slab, S } = h, G = H.gable, R = H.room;

const front = (): RoofPart[] => {
  const F = K.lift(K.front(H.a0, H.step, H.front), 0.02), over = H.front + 0.32;
  K.sash(F, 36.98, 37.92, 4.65, 6.45); K.sash(h.wall, 39.72, 40.5, 4.65, 6.5);
  return [
    ...h.slopes({ trim: WHITE, gutter: WHITE, eaves: [[G.a + G.half + 0.05, H.a1]], open: [G.a - G.half, G.a + G.half, S.front[0] - 0.42], ends: [[H.a0, -1]] }), ...gable(K, G, H.front, 6.3, [H.a0, H.step], S, TILES, LINE, 0.32), ...verge(K, G.a, G.half + 0.05, G.foot, G.y, over + 0.05, H.front, WHITE, 0.42),
    K.on(F, 36.86, 38.04, 4.55, 6.56, 0.02, WHITE), K.on(h.wall, 39.62, 40.6, 4.55, 6.6, 0.02, WHITE), ...K.pipe(h.wall, 41.3, 3.7, 6.5, WHITE, 0.25), ...K.pipe(F, 35.68, 0.3, 6.2, '#5a4036', 0.2),
  ];
};
const bay = (): RoofPart[] => {
  const { near, mid } = canted(K, H.bay), [p, q, r, s] = H.bay as readonly [P3 | readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]], l = near.F.length / 2, e = 0.24;
  K.sash(mid, 36.75, 37.7, 1.28, 3.2); K.sash(near, l - 0.27, l + 0.27, 1.28, 3.2);
  return [
    K.on(mid, 36.66, 37.79, 1.2, 3.3, 0.02, WHITE), K.on(near, l - 0.35, l + 0.35, 1.2, 3.3, 0.02, WHITE), K.course(H.bay, 0, 0.55, 0.04, '#7a4435', 'painted-brick', '#6d3d30'),
    K.hull(TILES, [p[0] - e, H.front, 3.72], [q[0] - e * 0.5, q[1] + e, 3.72], [r[0] + e * 0.5, r[1] + e, 3.72], [s[0] + e, H.front, 3.72], [36.3, H.front - 0.05, 4.4], [38.5, H.front - 0.05, 4.4]), K.hull(WHITE, ...[3.58, 3.71].flatMap((y): P3[] => [[p[0] - e + 0.03, H.front, y], [q[0] - e * 0.5, q[1] + e - 0.03, y], [r[0] + e * 0.5, r[1] + e - 0.03, y], [s[0] + e - 0.03, H.front, y]])),
    slab(35.9, H.front, 38.95, H.front + 0.1, 4.3, 4.52, '#33353a'),
  ];
};
const room = (): RoofPart[] => {
  const F = K.lift(K.front(R.a0, R.a1, R.b), 0.04), W = K.lift(K.west(R.a0, H.front, R.b), 0.04), E = K.lift(K.east(R.a1, TERRACE.wall, R.b), 0.04);
  K.sash(F, 38.4, 39.12, 1.55, 3.1, { sill: SHELL }); K.sash(E, 2.2, 3.4, 1.6, 3.05, { lights: 2 }); K.sash(W, 3.25, 3.85, 1.6, 3.05);
  return [
    K.course([[R.a0, H.front], [R.a0, R.b], [R.a1, R.b], [R.a1, TERRACE.wall]], 0, R.top - 0.02, 0.04, SHELL, 'siding', '#b2b2ad'), ...pent(K, R.a0 - 0.12, R.a1 + 0.16, TERRACE.wall + 0.02, R.b, 3.52, 4.42, { tiles: TILES, line: LINE }, WHITE),
    ...K.door(F, 39.2, 40.08, 0.5, 3.12, { frame: WHITE, leaf: DARK, panes: [[0.1, 0.06, 0.9, 0.46], [0.1, 0.5, 0.9, 0.95]], light: 0.52, knob: 'l' }), ...houseNumber(F.F, F.s(40.42), 2.72, 0.24, '63', '#26282a', 0.012), bar(F.F, F.s(37.83), F.s(37.93), 0.2, 3.4, 0.09, '#5a4036'),
    ...K.flight(39.1, 40.2, R.b + 0.05, 0.5, 3, 0.3, CONCRETE), slab(40.45, R.b - 0.1, 40.95, R.b + 0.25, 0, 0.95, PAINT), slab(40.4, R.b - 0.15, 41.0, R.b + 0.3, 0.95, 1.02, WHITE),
  ];
};
const back = (): RoofPart[] => [
  ...h.behind(H.wing, { deck: '#6b6d6f', rim: '#8d8f8e', at: [37.9, 39.7], rows: [[3.9, 5.3]], frame: '#aeb0ac' }), ...h.behind({ a0: 37.4, a1: 40.7, b: -16.0, top: 2.9 }, { deck: '#6b6d6f', rim: '#8d8f8e', from: H.wing.b, coat: { colour: '#a7a59d', kind: 'siding', mortar: '#96948d' }, at: [38.3], rows: [[1.3, 2.4]] }),
  ...K.door(K.lift(K.back(37.4, 40.7, -16.0), 0.09), 39.4, 40.3, 0.1, 2.2, { frame: '#aeb0ac', leaf: '#6b6a64' }), ...outhouse(K, H.shed.a0, H.shed.b0, H.shed.a1, H.shed.b1, H.shed.top, H.shed.ridge, { tiles: '#4b5f52', line: '#3d4e43' }, '#8d877a', '#9c998f'),
  ...K.door(K.lift(K.back(H.shed.a0, H.shed.a1, H.shed.b0), 0.07), 36.2, 39.0, 0, 2.15, { frame: '#8f8b80', leaf: '#a5a399' }), K.course([[H.shed.a1, H.shed.b1], [H.shed.a1, H.shed.b0], [H.shed.a0, H.shed.b0], [H.shed.a0, H.shed.b1], [H.shed.a1, H.shed.b1]], 0, H.shed.top, 0.07, '#8d877a', 'siding', '#7b766a'),
];
const yard = (): RoofPart[] => [K.bed(37.0, 5.4, '#5f6142'), K.paving(39.1, 4.9, 40.2, 7.6, CONCRETE), ...shrub(K, 37.0, 5.35, 0.55, 0.6, 631), ...wireFence(K, [[35.7, 7.6], [39.0, 7.6]], 0.95), ...wireFence(K, [[40.3, 7.6], [41.4, 7.6], [41.4, 4.3]], 0.95), ...wireFence(K, [[35.7, 7.6], [35.7, 3.0]], 0.95)];

export default {
  osm: NO_63.osm, name: '63 Cecil Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(39.64, R.b), width: 0.9, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...bay(), ...room(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
