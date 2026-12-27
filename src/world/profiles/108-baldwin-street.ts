import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, painted, range, ringStones, shrub, stroke, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { H108, NO_108 } from './kit/baldwin-north-plan.ts';
import { crown, dormer, endWall, gable, mainRoof, type Slopes } from './kit/baldwin-north-gables.ts';

const PAINT = '#8c8976', SEAM = '#4f5046', TILES = '#7c6955', LINE = '#5c4d3f', RED = '#6f4331', TIMBER = '#8a6842';
const K = houseKit(NO_108, { brick: PAINT, mortar: '#6d6d61', frame: WHITE, sill: '#cbcac3', surface: 'painted-brick', shade: SEAM });
const { front, back, west, east, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, bay: B, gable: G, porch: P, wing: W } = H108, bay = front(B.a0, B.a1, B.b), wall = front(B.a1, a1, b1);
const main: Slopes = { front: [b1 + 0.3, H108.eave + 0.05], back: [b0 - 0.25, H108.back], ridge: [H108.ridge.b, H108.ridge.y] }, F = bay.F, c = bay.s(45.92);

const face = (): RoofPart[] => {
  const w = 1.26, y0 = 5.3, h = 1.98, spring = y0 + h - w / 2, line = [[a0, b1], [B.a0, b1], [B.a0, B.b], [B.a1, B.b], [B.a1, b1], [a1, b1]] as const;
  sash(bay, 45.5, 46.33, 8.36, 9.88, { rail: 0.48 }); sash(wall, 48.02, 48.84, 5.25, 7.16);
  sash(bay, 45.38, 46.56, 1.84, 3.16, { rail: 0 }); sash(bay, 45.42, 46.52, 3.3, 3.84, { rail: 0, sill: false, tint: '#1d2024' });
  return [
    ...K.arched(bay, 45.92, y0, w, h, { ring: '#7d7d70', sill: '#cbcac3' }), ...nearOnly([F.solid([[c - w / 2 + 0.06, spring], [c + w / 2 - 0.06, spring], ...range(7).reverse().map((i) => { const q = (Math.PI * i) / 6; return [c - (w / 2 - 0.06) * Math.cos(q), spring + (w / 2 - 0.06) * Math.sin(q)] as const; }).reverse()], 0.04, 0.07, WHITE), on(bay, 45.3, 46.54, spring - 0.24, spring - 0.14, 0.1, WHITE, 0)]),
    ...nearOnly([0.32, 0.42].flatMap((g) => ringStones(F, c, w + 2 * g, spring, SEAM, { deep: 0.035, out: 0.04, k: 10, t0: 0 }))), ...nearOnly([on(bay, 44.95, 46.9, 5.11, 5.29, 0.15, '#cbcac3'), on(bay, 45.1, 46.72, 8.18, 8.36, 0.15, '#cbcac3'), on(wall, 47.86, 49.12, 5.07, 5.25, 0.15, '#cbcac3')]),
    ...crown(bay, 45.5, 46.33, 9.88, 0.07, WHITE, '#7d7d70', { shade: SEAM }), ...crown(wall, 48.02, 48.84, 7.16, 0.07, WHITE, '#7d7d70', { shade: SEAM }), ...nearOnly([5.0, 6.52, 6.64].map((y) => course(line, y, y + 0.045, 0.03, SEAM))),
    ...K.door(wall, 48.1, 49.12, P.floor, 3.9, { frame: '#c3c3bc', leaf: '#b9bab4', light: 0.62, panes: [[0.12, 0.3, 0.88, 0.64], [0.12, 0.67, 0.88, 0.95]], knob: 'l' }), ...nearOnly([on(wall, 47.62, 47.78, 2.3, 2.6, 0.12, '#a59a7c')]),
    ...K.pipe(front(a0, B.a0, b1), 44.27, 0.2, 8.6, WHITE, 0.2), ...K.pipe(wall, 47.52, 4.6, 8.6, WHITE, 0.2),
  ];
};
const roofs = (): RoofPart[] => {
  const top = G.y, cope = (p: readonly [number, number], q: readonly [number, number]): RoofPart => hull('#8f8c7c', ...[a1 + 0.03, a1 - 0.36].flatMap((a): P3[] => [[a, p[0], p[1] - 0.05], [a, q[0], q[1] - 0.05], [a, p[0], p[1] + 0.06], [a, q[0], q[1] + 0.06]])), R = main.ridge, up = 0.24;
  const D = back(44.5, 45.9, -7.15); sash(front(48.0, 49.1, 2.62), 48.18, 48.94, 9.12, 10.24, { sill: false }); sash(D, 44.85, 45.55, 9.25, 10.2, { sill: false });
  return [
    ...mainRoof(K, a0 - 0.1, a1 - 0.3, main, TILES, LINE), ...endWall(K, a0, -1, b0, b1, H108.eave - 0.12, main), ...endWall(K, a1, 1, b0, b1 + 0.02, 8.8, { front: [b1 + 0.3, H108.eave + 0.45], back: [b0, H108.back + 0.45], ridge: [R[0], R[1] + 0.35] }),
    ...gable(K, G, B.b, B.top - 0.02, [B.a0, B.a1], main, TILES, LINE), ...K.barge(G.a - G.half - 0.03, G.a + G.half + 0.03, G.foot - 0.03, [G.a, top + 0.01], B.b + 0.4, WHITE, 0.46, 0.06), ...K.barge(G.a - G.half + 0.12, G.a + G.half - 0.12, G.foot - 0.2, [G.a, top - 0.4], B.b + 0.37, '#c3c2bb', 0.24, 0.06),
    ...range(5).map((i) => slab(a1 - 0.36 - 0, b1 - 0.02, a1 + 0.02, b1 + 0.08 + i * 0.07, 8.0 + i * 0.2, 8.2 + i * 0.2 + (i === 4 ? 0.42 : 0), PAINT)), cope([b1 + 0.38, main.front[1] + 0.37], [R[0], R[1] + up]), cope([R[0], R[1] + up], [b0 - 0.1, H108.back + 0.3]), hull(PAINT, ...[a1 - 0.33, a1 - 0.03].flatMap((a): P3[] => [[a, b1 + 0.3, H108.eave], [a, b1 + 0.34, main.front[1] + 0.35], [a, R[0], R[1] + up - 0.02], [a, b0, H108.back + 0.3], [a, b0, H108.back - 0.1]])),
    ...dormer(K, 47.98, 49.12, 2.62, -0.6, 8.9, 10.36, 11.2, { side: '#5d5247', tiles: TILES, line: LINE, trim: WHITE, face: '#cfcec8', feet: 0.02 }), ...dormer(K, 44.5, 45.9, -7.15, -4.4, 8.6, 10.35, 10.95, { side: '#8c8d84', tiles: TILES, line: LINE, trim: WHITE, back: true }),
    K.gutter(a0 - 0.05, B.a0 - 0.02, b1 + 0.3, H108.eave + 0.08, WHITE), K.gutter(B.a1 + 0.1, a1 - 0.36, b1 + 0.3, H108.eave + 0.08, WHITE), slab(B.a1, b1, a1 - 0.36, b1 + 0.28, H108.eave - 0.2, H108.eave - 0.02, '#c6c5be'), slab(a0, b1, B.a0, b1 + 0.28, H108.eave - 0.2, H108.eave - 0.02, '#c6c5be'),
    ...K.stack(44.42, -0.85, 0.52, 0.52, 10.6, 13.7, '#a19c8b', '#8a8676', '#a19c8b', 1),
...K.slope([[a0 - 0.12, W.b - 0.15, W.low], [a0 - 0.12, b0 + 0.3, W.low], [49.7, b0 + 0.3, W.high], [49.7, W.b - 0.15, W.high]], TILES, LINE), hull(PAINT, ...[W.b, W.b + 0.2].flatMap((b): P3[] => [[a0, b, 8.0], [49.62, b, 8.0], [a0, b, W.low - 0.12], [49.62, b, W.high - 0.14]])),
    ...K.rows([49.62, W.b], [a0, W.b], 8.0, 9.6, 5, (y) => [a0 + ((y - W.low) / (W.high - W.low)) * (49.6 - a0) + 0.2 > a0 ? Math.max(a0, a0 + ((y - W.low) / (W.high - W.low)) * (49.6 - a0) + 0.2) : a0, 49.62]), course([[49.62, b0], [49.62, W.b]], 8.0, W.high - 0.06, 0.005, PAINT, 'painted-brick', '#6d6d61'),
  ];
};
const porch = (): RoofPart[] => {
  const { a0: p, a1: q, b, floor: f } = P, y = 3.86, eave = 4.3, S = front(p, q, b), roof: P3[] = [[p - 0.1, b1 - 0.05, 4.62], [q + 0.1, b1 - 0.05, 4.62], [q + 0.1, b + 0.18, eave], [p - 0.1, b + 0.18, eave]];
  const pier = (a: number, w: number): RoofPart[] => [K.block4(a - w, b - 2 * w, a + w, b, 0, 1.96, RED, 'brick', '#a08a7c'), slab(a - w - 0.05, b - 2 * w - 0.05, a + w + 0.05, b + 0.05, 1.96, 2.07, '#b9b5a9'), hull(WHITE, ...([[w * 0.8, 2.07], [w * 0.62, y]] as const).flatMap(([r, h]) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]): P3 => [a + u!, b - w + v!, h])))];
  return [
    hull('#3c3a37', ...roof, ...roof.map(([a, v, h]): P3 => [a, v, h - 0.07])), slab(p - 0.02, b - 0.46, q + 0.02, b - 0.02, y, eave - 0.02, '#c9c8c1'), slab(p - 0.02, b1, p + 0.3, b, y, eave - 0.02, '#c9c8c1'), slab(q - 0.3, b1, q + 0.02, b, y, eave - 0.02, '#c9c8c1'), slab(p, b1, q, b, eave - 0.1, eave - 0.05, '#aeb09f'), K.gutter(p - 0.1, q + 0.1, b + 0.18, eave - 0.02, WHITE), slab(p - 0.08, b1, q + 0.08, b + 0.16, eave - 0.14, eave - 0.06, WHITE),
    ...pier(44.97, 0.24), ...pier(47.74, 0.24), ...pier(49.42, 0.25), slab(p + 0.05, b1 - 0.05, q - 0.03, b - 0.02, 0, f - 0.05, '#5b5348'), slab(p + 0.03, b1 - 0.05, q - 0.02, b, f - 0.05, f, '#8f8778'),
    ...K.fence([[45.22, b - 0.2, f], [47.5, b - 0.2, f]], 0.92, TIMBER, { pitch: 0.13, width: 0.035, thick: 0.035, posts: false }), ...K.fence([[p + 0.1, B.b, f], [p + 0.1, b - 0.45, f]], 0.92, TIMBER, { pitch: 0.13, width: 0.035, thick: 0.035, posts: false }),
    on(S, 45.21, 47.5, f - 0.18, f, 0.02, TIMBER, -0.05), on(S, 45.21, 47.5, 0.02, f - 0.18, 0, '#4a4036', -0.04), ...nearOnly(painted(S.F, range(18).flatMap((i) => { const s = S.s(45.24) + i * 0.125, h = f - 0.2; return [stroke([s, 0.04, Math.min(s + h, S.s(47.48)), 0.04 + Math.min(h, S.s(47.48) - s), 0.025, 0.025]), stroke([s, h, Math.min(s + h - 0.04, S.s(47.48)), h - Math.min(h - 0.04, S.s(47.48) - s), 0.025, 0.025])]; }), TIMBER, 0.008)),
    ...K.flight(48.02, 49.14, b, f, 5, 0.29, '#8d877a', '#99948a'), ...K.fence([[48.0, b + 0.02, f], [48.0, b + 1.1, 0.18]], 0.85, '#8d877a', { pitch: 0.6, width: 0.05, thick: 0.04 }), ...K.pipe(front(p, q, b), p + 0.02, 0.1, eave - 0.2, WHITE),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(a0, 49.62, W.b), S = west(a0, W.b, b1), E = east(49.62, W.b, b0);
  for (const y of [1.2, 4.6]) { sash(N, 47.4, 48.3, y, y + 1.5); sash(S, -10.6, -9.8, y, y + 1.5); sash(S, -3.4, -2.6, y, y + 1.6); }
  sash(N, 45.2, 46.0, 4.6, 6.1); sash(N, 47.9, 48.6, 7.3, 8.5); sash(E, -10.8, -10.1, 4.6, 5.9);
  return [...K.door(N, 45.1, 46.0, 0.3, 2.4, { frame: WHITE, leaf: '#6d6f66' }), slab(44.9, W.b - 1.0, 46.2, W.b, 0, 0.3, CONCRETE), ...K.pipe(N, a0 + 0.3, 0.2, 8.0, WHITE)];
};
const yard = (): RoofPart[] => [K.paving(48.0, 6.6, 49.2, 9.35, '#98948b'), ...([[45.2, 6.2, 0.7, 1.35], [46.5, 6.3, 0.8, 1.5], [45.6, 7.5, 0.75, 1.1], [47.0, 7.5, 0.7, 1.15], [46.2, 8.5, 0.6, 0.8]] as const).flatMap(([a, b, r, h], i) => shrub(K, a, b, r, h, 81 + i, ['#4f6b33', '#62803f', '#3e552a']))];

export default {
  osm: NO_108.osm, name: '108 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#6d6d61',
  doors: [{ wall: K.ab(48.61, b1), width: 0.8, height: 3.3, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
