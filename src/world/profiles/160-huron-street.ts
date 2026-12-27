import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, shrub, type Side } from './kit/baldwin-north-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { H160 as H, NO_160 } from './kit/huron-college-plan.ts';
import { cornice, peak } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BUFF = '#9e8265', SEAM = '#8a7257', STONE = '#a39a8c', ROCK = '#6b4a3f', ROCK_LINE = '#5a3e35', BLACK = '#25272a', RUST = '#7a4f43', RUST_LINE = '#683f35', TILES = '#5a5d60', LINE = '#494c4f';
const K = houseKit(NO_160, { brick: BUFF, mortar: SEAM, frame: BLACK, sill: STONE, surface: 'brick', shade: '#3f3226' }), { slab, course } = K, FLOORS = [[2.45, 4.1], [5.3, 6.9], [8.05, 9.65], [10.55, 12.05]] as const, [L, R] = H.bays, line = [[H.a0, H.wall], ...L!, ...R!, [H.a1, H.wall]] as const;

const front = (): RoofPart[] => {
  const F = K.lift(K.front(H.a0, H.a1, H.wall), 0.08), pane = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { K.sash(S, p, q, y0, y1, { sill: false }); return [K.on(S, p - 0.12, q + 0.12, y1 + 0.02, y1 + 0.27, 0.05, STONE)]; };
  return [
    course(line, 0, H.base, 0.12, ROCK, 'rough-stone', ROCK_LINE), course(line, H.base, 12.45, 0.075, BUFF, 'brick', SEAM), course(line, H.base, H.base + 0.17, 0.19, BLACK), ...FLOORS.flatMap(([y0]) => [course(L!, y0 - 0.2, y0 - 0.02, 0.13, STONE), course(R!, y0 - 0.2, y0 - 0.02, 0.13, STONE)]), ...nearOnly([course(line, 5.0, 5.12, 0.1, STONE), course(line, 10.0, 10.12, 0.1, STONE)]),
    ...[L!, R!].flatMap((q) => { const { near, mid, far } = canted(K, q, 0.08), c = (q[1]![0] + q[2]![0]) / 2, n = near.F.length / 2, f = far.F.length / 2; for (const S of [mid]) K.sash(S, c - 0.55, c + 0.55, 0.5, 1.2, { rail: 0, lights: 2, sill: false }); return FLOORS.flatMap(([y0, y1]) => [...pane(mid, c - 0.6, c + 0.6, y0, y1), ...pane(near, n - 0.3, n + 0.3, y0, y1), ...pane(far, f - 0.3, f + 0.3, y0, y1)]); }),
    ...FLOORS.slice(1).flatMap(([y0, y1], i) => [...pane(F, 66.6, 67.5, i ? y0 : 5.55, y1), K.on(F, 66.45, 67.65, (i ? y0 : 5.55) - 0.18, (i ? y0 : 5.55) - 0.02, 0.09, STONE)]),
    slab(66.2, H.wall, 67.95, H.wall + 0.16, H.floor, 4.05, STONE), ...K.door(F, 66.5, 67.65, H.floor, 3.65, { frame: BLACK, leaf: '#2f2c2b', panes: [[0.2, 0.42, 0.8, 0.9]], light: 0.5, knob: 'r', out: 0.12 }), K.on(F, 66.15, 68.0, 4.4, 5.15, 0.1, '#33363a'), ...nearOnly([K.on(F, 66.3, 67.85, 4.72, 4.84, 0.115, '#b9b2a0')]),
    slab(66.0, H.wall, 68.15, -7.35, 0, H.floor, '#8f8a80'), ...K.flight(66.2, 67.95, -7.35, H.floor, 3, 0.3, '#98938a'), ...[66.12, 68.03].flatMap((a) => K.fence([[a, -7.4, H.floor], [a, -6.5, 0.2]], 0.9, IRON, { pitch: 0.4 })),
  ];
};
const sides = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.back, H.wall), 0.08), W = K.lift(K.west(H.a0, H.back, H.wall), 0.08), at = [-12.6, -17.4, -22.4, -27.4, -32.4, -37.4, -42.4];
  for (const [y0, y1] of FLOORS) for (const b of at) { K.sash(E, b - 0.45, b + 0.45, y0, y1); K.sash(W, b - 0.45, b + 0.45, y0, y1); }
  const balcony = (a: number, k: 1 | -1, b: number, y: number): RoofPart[] => { const p = a + k * 0.08, q = a + k * 1.0, l = Math.min(p, q), r = Math.max(p, q); return [slab(l, b - 1.2, r, b + 1.2, y - 0.12, y, BLACK), ...K.fence([[p, b - 1.17, y], [q - k * 0.03, b - 1.17, y], [q - k * 0.03, b + 1.17, y], [p, b + 1.17, y]], 1.0, IRON, { pitch: 0.15 })]; };
  return [
    course([[H.a1, H.wall], [H.a1, H.back]], 0, 12.7, 0.075, BUFF, 'brick', SEAM), course([[H.a0, H.back], [H.a0, H.wall]], 0, 12.7, 0.075, BUFF, 'brick', SEAM), course([[H.a1, H.wall], [H.a1, -14.5]], 0, H.base, 0.12, ROCK, 'rough-stone', ROCK_LINE), course([[H.a0, -14.5], [H.a0, H.wall]], 0, H.base, 0.12, ROCK, 'rough-stone', ROCK_LINE),
    ...cornice(K, [[H.a0, -14.5], ...line, [H.a1, -14.5]], 12.35, 13.3, 0.55, BLACK), ...FLOORS.slice(1).flatMap(([y]) => [...balcony(H.a0, -1, -19.9, y - 0.35), ...balcony(H.a1, 1, -19.9, y - 0.35)]),
  ];
};
const top = (): RoofPart[] => {
  const P = H.loft, F = K.lift(K.front(P.a0, P.a1, P.b1), 0.06), W = K.lift(K.west(P.a0, P.b0, P.b1), 0.06);
  for (const a of [68.3, 71.4]) K.sash(F, a - 1.1, a + 1.1, 13.25, 15.0, { lights: 3, rail: 0, sill: false }); for (const b of [-23.4, -28.2, -33.0, -37.8, -42.0]) K.sash(W, b - 1.0, b + 1.0, 13.3, 14.9, { lights: 2, rail: 0, sill: false });
  return [
    ...deck(K, H.a0, H.back, H.a1, H.wall, H.top, '#75777a', BLACK, 0.3), course([[P.a1, P.b1], [P.a1, P.b0], [P.a0, P.b0], [P.a0, P.b1], [P.a1 - 0.01, P.b1]], H.top, P.top - 0.05, 0.05, '#5c5f63', 'siding', '#4b4e52'), ...deck(K, P.a0, P.b0, P.a1, P.b1, P.top, '#8b8e90', '#6d7073', 0.12),
    slab(P.a0, P.b1, P.a1, -12.8, H.top + 0.02, H.top + 0.08, '#94826a'), ...K.fence([[P.a0, P.b1, 13.08], [P.a0, -12.8, 13.08], [P.a1, -12.8, 13.08]], 1.05, IRON, { pitch: 0.16 }), slab(63.2, -26.5, 65.0, -24.6, H.top, 14.1, '#8f9395'), slab(63.4, -37.0, 64.9, -35.2, H.top, 13.9, '#8f9395'),
  ];
};
const lane = (): RoofPart[] => {
  const Q = H.rear, c = (Q.b0 + Q.b1) / 2, B = K.lift(K.back(Q.a0, Q.a1, Q.b0), 0.09), E = K.lift(K.east(Q.a1, Q.b0, Q.b1), 0.09), t = (Q.ridge - Q.eave) / (Q.b1 - c + 0.3), G = [68.1, 74.05].map((a) => ({ at: a, half: 2.1, foot: Q.eave, y: 11.1 }));
  for (const a of [66.8, 69.4, 72.8, 75.4]) for (const y of [3.4, 6.2]) K.sash(B, a - 0.45, a + 0.45, y, y + 1.5); for (const b of [-53.6, -49.0]) for (const y of [0.9, 3.4, 6.2]) K.sash(E, b - 0.45, b + 0.45, y, y + 1.5);
  return [
    course([[Q.a1, Q.b1], [Q.a1, Q.b0], [Q.a0, Q.b0], [Q.a0, Q.b1]], 0, Q.eave - 0.05, 0.08, RUST, 'brick', RUST_LINE), ...K.pitched('a', c, Q.b0 - 0.3, Q.b1 + 0.1, Q.a0 - 0.2, Q.a1 + 0.2, Q.ridge, Q.eave - 0.1, TILES, LINE, { thick: 0.16 }),
    ...peak(K, [Q.a1, Q.b1], [Q.a1, Q.b0], { at: c, half: Q.b1 - c + 0.2, foot: Q.eave, y: Q.ridge }, Q.eave - 0.05, RUST, 'brick', RUST_LINE, 0.03), ...G.flatMap((g) => {
      const back = c + 0.1, e = Q.b0 - 0.35, y0 = g.foot; return [...([-1, 1] as const).flatMap((k) => K.slope([[g.at + k * g.half, e, y0], [g.at, e, g.y], [g.at, back, g.y], [g.at + k * g.half, Math.min(back, Q.b0 - 0.3 + 0.2 / t), y0]], TILES, LINE, 0.12)), K.hull(RUST, [g.at - g.half + 0.12, Q.b0 - 0.07, y0 - 0.1], [g.at + g.half - 0.12, Q.b0 - 0.07, y0 - 0.1], [g.at, Q.b0 - 0.07, g.y - 0.18], [g.at - g.half + 0.12, Q.b0 + 0.6, y0 - 0.1], [g.at + g.half - 0.12, Q.b0 + 0.6, y0 - 0.1], [g.at, c, g.y - 0.18])];
    }), ...[67.4, 74.0].map((a) => K.on(B, a - 1.25, a + 1.25, 0.05, 2.4, 0.02, '#8d8b85')),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(61.8, -7.2, 65.6, -5.1, '#7d7468'), K.paving(68.5, -7.2, 72.9, -5.1, '#7d7468'), K.paving(65.7, -6.4, 68.4, -3.6, CONCRETE), ...range(4).flatMap((i) => shrub(K, 62.5 + i * 0.9, -5.7, 0.34, 1.1, 1600 + i, ['#35502d', '#426037', '#2a4125'])), ...range(3).flatMap((i) => shrub(K, 69.3 + i * 0.95, -5.7, 0.34, 1.1, 1605 + i, ['#35502d', '#426037', '#2a4125'])),
  slab(72.3, -4.75, 72.4, -4.65, 0, 2.0, BLACK), slab(72.0, -4.78, 72.95, -4.62, 1.1, 2.0, '#5d6f80'), ...[65.75, 68.4].flatMap((a) => [slab(a - 0.2, -6.9, a + 0.2, -6.5, 0, 0.5, '#4a4d50'), ...shrub(K, a, -6.7, 0.25, 0.9, Math.round(a * 10))]),
];

export default {
  osm: NO_160.osm, name: '160 Huron Street', style: 'blank', wall: BUFF, roof: '#75777a', trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(67.08, H.wall), width: 1.15, height: 3.65, shape: 'rect' }],
  roofParts: [...front(), ...sides(), ...top(), ...lane(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
