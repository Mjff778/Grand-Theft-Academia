import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { H162 as H, NO_162 } from './kit/huron-college-plan.ts';
import { cornice } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BUFF = '#a08264', SEAM = '#8c7256', STONE = '#a69d8e', RED = '#7d3036', DARK = '#332d2a', PALE = '#c9c6bd', BOARD = '#8b6243', PLAIN = '#b0a797';
const K = houseKit(NO_162, { brick: BUFF, mortar: SEAM, frame: RED, sill: STONE, surface: 'brick', shade: '#3f3226' }), { slab, course } = K, P = H.porch, FLOOR = P.floor, CUT = P.a1;

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, H.bay, 0.08), F = K.lift(K.front(H.a0, H.a1, H.wall), 0.08), n = near.F.length / 2, f = far.F.length / 2, c = 84.7;
  const stoned = (S: Side, p: number, q: number, y0: number, y1: number, o: { rail?: number; lights?: number } = {}): RoofPart[] => { K.sash(S, p, q, y0, y1, o); return [K.on(S, p - 0.14, q + 0.14, y1 + 0.02, y1 + 0.3, 0.05, STONE)]; };
  return [
    K.block4(H.a0, P.b - 0.1, CUT + 0.1, H.wall, P.y, H.top, BUFF, 'brick', SEAM), course([[H.a0, H.wall], ...H.bay.slice(0, 1)], P.y, H.top, 0.075, BUFF, 'brick', SEAM), course(H.bay, 0, H.balcony, 0.075, BUFF, 'brick', SEAM), course([[86.45, H.wall], [H.a1, H.wall]], 0, H.top, 0.075, BUFF, 'brick', SEAM), course([[83.0, H.wall], [86.45, H.wall]], H.balcony, H.top, 0.075, BUFF, 'brick', SEAM),
    ...([[3.0, 4.6], [5.9, 7.55]] as const).flatMap(([y0, y1]) => [...stoned(mid, c - 0.55, c + 0.55, y0, y1), ...stoned(near, n - 0.28, n + 0.28, y0, y1), ...stoned(far, f - 0.28, f + 0.28, y0, y1), course(H.bay, y0 - 0.18, y0 - 0.02, 0.11, STONE)]), ...stoned(mid, c - 0.3, c + 0.65, 0.85, 1.95, { rail: 0, lights: 2 }), ...stoned(F, 82.0, 82.7, 6.4, 7.1, { rail: 0 }), ...stoned(F, 82.0, 82.7, 9.45, 10.1, { rail: 0 }),
    ...K.door(near, n - 0.42, n + 0.42, 0.1, 2.05, { frame: RED, leaf: '#6f252b', panes: [[0.2, 0.3, 0.8, 0.9]], knob: 'l' }), ...houseNumber(F.F, F.s(86.95), 2.4, 0.24, '162', '#5a4a3c', 0.02), slab(83.0, H.wall - 0.06, 83.12, H.wall + 0.12, 0, P.y, STONE),
  ];
};
const top = (): RoofPart[] => {
  const F = K.lift(K.front(H.a0, H.a1, H.wall), 0.08), y = H.balcony, [, l, r] = H.bay, edge = [[82.85, H.wall + 0.1], [l![0] - 0.12, l![1] + 0.22], [r![0] + 0.12, r![1] + 0.22], [86.6, H.wall + 0.1]] as const;
  K.sash(F, 83.9, 85.5, y + 0.08, 10.1, { lights: 2, rail: 0, sill: false, frame: PALE });
  return [
    K.prism([...edge], y - 0.02, y + 0.06, STONE), course(H.bay, y - 0.28, y, 0.2, STONE), ...K.fence(edge.map(([a, b]) => [a, b - 0.06, y + 0.05] as const), 1.0, IRON, { pitch: 0.13 }), K.hull('#7d3036', ...[83.4, 86.1].flatMap((a): P3[] => [[a, H.wall + 0.05, 10.2], [a, H.wall + 0.45, 10.08], [a, H.wall + 0.8, 9.72], [a, H.wall + 0.8, 9.55], [a, H.wall + 0.05, 9.55]])),
    ...cornice(K, [[H.a0, H.front.b], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.front.b]], H.top - 0.35, H.top + 0.32, 0.75, DARK), ...course4(H.top + 0.3, H.front.top), ...deck(K, H.a0, H.back, H.a1, H.front.b - 0.3, H.top, '#6f7275', '#8b8883', 0.2), slab(H.a0 + 0.3, H.front.b, H.a1 - 0.3, H.wall - 0.3, H.top, H.top + 0.05, '#66696c'),
    slab(84.2, -26.4, 86.4, -23.8, H.top, 12.4, '#8e8a84'), slab(83.0, -33.0, 84.0, -32.0, H.top, 11.3, '#8f9395'), ...K.stack(87.2, -16.6, 0.6, 1.0, H.top, 13.6, '#8f6a50', '#7b5a43', '#6d6a63', 2),
  ];
};
function course4(y0: number, y1: number): RoofPart[] {
  const t = 0.28, { a0, a1, wall, front: { b } } = H, wallOf = (p: number, q: number, r: number, s: number): RoofPart => K.block4(p, q, r, s, y0 - 0.3, y1, BUFF, 'brick', SEAM);
  return [wallOf(a0, wall - t, a1, wall), wallOf(a0, b, a0 + t, wall - t), wallOf(a1 - t, b, a1, wall - t), wallOf(a0 + t, b, a1 - t, b + t), slab(a0 - 0.05, wall - t - 0.05, a1 + 0.05, wall + 0.05, y1, y1 + 0.07, STONE), ...[a0, a1 - t].map((a) => slab(a - 0.05, b - 0.05, a + t + 0.05, wall - t, y1, y1 + 0.07, STONE))];
}
const corner = (): RoofPart[] => {
  const D = K.lift(K.front(H.a0, CUT, P.b), 0.05), S = K.lift(K.west(CUT, P.b, H.wall), 0.0), b = P.b + 1.25;
  return [
    slab(H.a0, H.wall - 0.28, H.a0 + 0.28, H.wall, 0, P.y, '#6d3f3a'), slab(H.a0 - 0.32, P.b - 0.1, CUT + 0.12, H.wall + 0.34, P.y - 0.14, P.y + 0.06, PALE), slab(H.a0 - 0.02, P.b, CUT, H.wall + 0.02, P.y - 0.45, P.y - 0.14, '#6d3f3a'),
    slab(H.a0, P.b, CUT, b, 0, FLOOR, '#928d83'), ...K.flight(H.a0 + 0.3, CUT - 0.1, b, FLOOR, 10, 0.26, '#5a5856', '#9b968c'), ...K.door(D, 82.05, 82.85, FLOOR, 4.35, { frame: BOARD, leaf: '#5b3f2e', panes: [[0.16, 0.3, 0.84, 0.92]], light: 0.0, knob: 'r' }), ...nearOnly([K.on(S, P.b + 0.05, H.wall - 0.1, 0.4, 4.3, 0.05, BOARD)]),
    K.block4(H.a0 - 0.02, P.b, H.a0 + 0.24, b + 1.1, 0, FLOOR + 0.25, '#8f7f6d', 'rough-stone', '#7b6c5c'), slab(H.a0 - 0.06, P.b, H.a0 + 0.28, b + 1.14, FLOOR + 0.25, FLOOR + 0.33, STONE), ...K.fence([[H.a0 + 0.12, b + 1.1, 1.3], [H.a0 + 0.12, b + 2.5, 0.3]], 0.9, IRON, { pitch: 0.14 }),
  ];
};
const sides = (): RoofPart[] => {
  const W = K.lift(K.west(H.a0, H.back, P.b), 0.08), E = K.lift(K.east(H.a1, H.back, H.wall), 0.08), B = K.lift(K.back(H.a0, H.a1, H.back), 0.08), out: RoofPart[] = [];
  for (const [y0, y1] of [[2.9, 4.4], [5.8, 7.4], [8.6, 10.0]] as const) { for (const b of [-15.4, -18.4, -22.6, -26.2, -29.8, -33.4, -36.4]) { K.sash(W, b - 0.42, b + 0.42, y0, y1); if (b < -20) K.sash(E, b - 0.42, b + 0.42, y0, y1); } for (const a of [83.4, 86.1]) K.sash(B, a - 0.5, a + 0.5, y0, y1); }
  for (const b of [-15.6, -23.0, -30.0]) K.sash(W, b - 0.5, b + 0.5, 0.45, 1.25, { rail: 0, lights: 2 });
  out.push(course([[H.a0, H.front.b], [H.a0, P.b]], 0, H.top, 0.075, BUFF, 'brick', SEAM), course([[H.a0, H.back], [H.a0, H.front.b]], 0, H.top, 0.075, PLAIN, 'painted-brick', '#a0988a'), course([[H.a1, H.back], [H.a0, H.back]], 0, H.top, 0.075, PLAIN, 'painted-brick', '#a0988a'), course([[H.a1, H.wall], [H.a1, H.back]], 0, H.top, 0.075, BUFF, 'brick', SEAM), course([[H.a0, H.front.b], [H.a0, P.b]], 0, 1.6, 0.1, '#8f7f6d', 'rough-stone', '#7b6c5c'));
  return out;
};
const yard = (): RoofPart[] => [K.paving(81.9, -8.4, 83.2, -4.0, '#998078'), slab(83.25, -8.0, 84.0, -4.2, 0, 0.05, CONCRETE), ...shrub(K, 85.2, -7.6, 0.8, 1.2, 1621, ['#35502d', '#426037', '#2a4125']), ...shrub(K, 86.7, -7.7, 0.7, 1.0, 1622), ...shrub(K, 84.7, -6.2, 0.6, 0.6, 1623, ['#7a5a4c', '#6b6a42', '#5a4a38'])];

export default {
  osm: NO_162.osm, name: '162 Huron Street', style: 'blank', wall: BUFF, roof: '#6f7275', trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(82.45, P.b), width: 0.9, height: 4.35, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...corner(), ...sides(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
