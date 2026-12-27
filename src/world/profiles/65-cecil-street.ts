import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, range } from './kit/baldwin-north-pieces.ts';
import { coat, wireFence } from './kit/baldwin-south-pieces.ts';
import { H65 as H, NO_65, TERRACE } from './kit/cecil-south-plan.ts';
import { balusters, canopy, outhouse, pillar, rowHouse } from './kit/cecil-south-row.ts';

const BRICK = '#835045', SEAM = '#73463c', RED = '#5f3536', WHITE = '#c9cac5', BROWN = '#4a3a33', TILES = '#5f6163', LINE = '#4d4f51', CREAM = '#b5ab90', WEATHERED = '#8f8b83', PORCH = H.porch;
const h = rowHouse(NO_65, { brick: BRICK, mortar: SEAM, frame: BROWN, sill: WHITE, shade: '#4d2c25' }, [H.a0, H.a1], H, { tiles: TILES, line: LINE }), { K, slab } = h, F = K.lift(h.wall, 0.02);

const front = (): RoofPart[] => {
  K.sash(F, 42.15, 43.15, 4.45, 6.35, { frame: BROWN }); K.sash(F, 44.55, 45.25, 4.55, 6.35, { frame: '#77716a' }); K.sash(F, 41.7, 43.35, 1.35, 3.2, { lights: 3, rail: 0, frame: BROWN, sill: '#54423a' });
  return [
    ...h.slopes({ trim: '#8f8a80', gutter: '#6b665f', eaves: [[H.a0, H.a1]] }), K.on(F, 42.04, 43.26, 4.4, 6.46, 0.02, WHITE), coat(K, [H.a0, TERRACE.wall], [H.a1, TERRACE.wall], 0, 3.7, RED, '#523031', 'painted-brick', 0.04),
    ...K.door(F, 44.42, 45.28, PORCH.floor, 3.3, { frame: BROWN, leaf: '#322b29', panes: [[0.16, 0.45, 0.84, 0.93]], light: 0.5, knob: 'l' }), ...K.pipe(F, 41.55, 3.8, 6.4, '#4a4442', 0.25),
  ];
};
const porch = (): RoofPart[] => {
  const pier = ['#7a4438', '#6a3b31', WHITE] as const, b = PORCH.b - 0.12, top = 3.75;
  return [
    ...canopy(K, 41.2, 45.7, TERRACE.wall, PORCH.b, 3.28, 3.62, CREAM, '#a29a85', '#55575a'), ...[41.38, 43.9].flatMap((a) => pillar(K, a, b, 1.55, 3.3, WHITE, pier)), slab(41.15, TERRACE.wall, 45.5, PORCH.b + 0.02, 0, PORCH.floor, CONCRETE), ...K.flight(44.3, 45.5, PORCH.b + 0.02, PORCH.floor, 3, 0.3, CONCRETE), ...balusters(K, 41.6, 43.7, b, 0.55, 1.35, WHITE, WHITE),
    ...([[[41.02, TERRACE.wall + 0.1], [41.02, PORCH.b + 0.05]], [[41.02, PORCH.b + 0.05], [45.72, PORCH.b + 0.05]], [[45.72, PORCH.b + 0.05], [45.72, TERRACE.wall + 0.1]]] as const).flatMap(([p, q]) => { const S = K.side(p, q), L = S.F.length; return [S.F.solid([[0, top], [L, top], [L, 5.12], [0, 5.12]], -0.03, 0, WEATHERED), ...K.fence([[p[0], p[1], top], [q[0], q[1], top]], 1.44, '#a29e95', { pitch: 0.16, width: 0.13, thick: 0.03, rail: 0.07 })]; }),
    ...range(3).map((i) => slab(41.05 + i * 2.28, PORCH.b - 0.04, 41.15 + i * 2.28, PORCH.b + 0.04, top, 5.2, WEATHERED)),
  ];
};
const back = (): RoofPart[] => [
  ...h.behind(H.wing, { deck: '#6b6d6f', rim: '#75706a', at: [43.0, 44.5], rows: [[3.9, 5.3]], wide: 0.4, frame: '#a3a39e' }), ...h.behind({ a0: 43.6, a1: 45.35, b: -16.6, top: 2.9 }, { deck: '#6b6d6f', rim: '#8d8f8e', from: H.wing.b, coat: { colour: '#9b988e', kind: 'siding', mortar: '#8a877e' } }), ...K.door(K.lift(K.back(43.6, 45.35, -16.6), 0.09), 44.0, 44.85, 0.1, 2.2, { frame: '#a3a39e', leaf: '#5f5d58' }), ...h.light('back', 43.0, 43.7, 7.6, 8.7),
  ...outhouse(K, H.shed.a0, H.shed.b0, H.shed.a1, H.shed.b1, H.shed.top, H.shed.ridge, { tiles: '#7b7b79', line: '#686867' }, '#8a8a86', '#a3a39e'), ...K.door(K.back(H.shed.a0, H.shed.a1, H.shed.b0), 41.1, 44.0, 0, 2.15, { frame: '#8a8a86', leaf: '#b0afa8' }),
];
const yard = (): RoofPart[] => [K.paving(44.35, 4.1, 45.55, 7.6, CONCRETE), ...wireFence(K, [[41.6, 7.6], [44.25, 7.6]], 0.95), ...wireFence(K, [[44.25, 7.6], [44.25, 3.5]], 0.95)];

export default {
  osm: NO_65.osm, name: '65 Cecil Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(44.85, TERRACE.wall), width: 0.9, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
