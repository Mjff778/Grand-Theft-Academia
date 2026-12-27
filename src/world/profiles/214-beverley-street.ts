import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { WALK, yards } from './kit/beverley-west-pieces.ts';
import { H214 as H, NO_214 } from './kit/beverley-west-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { peak, sideGable, verge } from './kit/spadina-crescent-pieces.ts';

const RED = '#a34f3b', SEAM = '#8f4433', SCALE = '#b2523b', GREEN = '#2f5a4a', CLOTH = '#28594a', TILES = '#7d8781', LINE = '#6b7570', STONE = '#8a6d61', WHITE = '#cbcac5';
const K = houseKit(NO_214, { brick: RED, mortar: SEAM, frame: GREEN, sill: false, surface: 'painted-brick', shade: '#6a3024' }), { slab, hull } = K, { a0, a1, wall: w, back, c, ridge, floor: f } = H, half = 4.1, foot = 7.2;
const F = K.lift(K.front(a0, a1, w), 0.05), U = K.lift(K.front(a0, a1, w), 0.12);

const front = (): RoofPart[] => {
  const T = { at: c, half, foot, y: ridge }, m = (ridge - foot) / half, up = (a: number): number => ridge - 0.2 - m * Math.abs(a - c);
  for (const a of [33.75, 34.65, 35.55]) K.sash(U, a - 0.42, a + 0.42, 5.05, 6.75, { frame: WHITE }); K.sash(U, 33.35, 34.9, 8.3, 9.5, { rail: 0, lights: 2, frame: WHITE }); K.sash(U, 34.98, 35.75, 8.3, 9.5, { frame: WHITE }); K.sash(F, 33.15, 34.8, 1.62, 2.75, { lights: 2, frame: WHITE });
  return [
    ...K.pitched('b', c, c - half, c + half, back - 0.35, 2.35, ridge, foot, TILES, LINE, { thick: 0.15, pitch: 0.2 }), ...verge(K, c, half + 0.03, foot, ridge, 2.42, w, GREEN, 0.42, '#3a5d50'), hull(RED, ...[w - 0.03, w - 0.3].flatMap((b): P3[] => [[a0, b, 7.2], [a1, b, 7.2], [a0, b, up(a0)], [a1, b, up(a1)], [c, b, up(c)]])), hull(RED, ...[back + 0.02, back + 0.25].flatMap((b): P3[] => [[a0, b, 7.2], [a1, b, 7.2], [a0, b, up(a0)], [a1, b, up(a1)], [c, b, up(c)]])),
    ...peak(K, [a0, w], [a1, w], T, 7.2, SCALE, 'fishscale', '#94412e', 0.06), K.course([[a0 - 0.02, w], [a1 + 0.02, w]], 4.2, 7.1, 0.07, SCALE, 'fishscale', '#94412e'), hull(SCALE, ...[a0 - 0.06, a1 + 0.06].flatMap((a): P3[] => [[a, w, 4.15], [a, w + 0.24, 4.15], [a, w + 0.05, 4.95], [a, w, 4.95]])),
    K.course([[a0 - 0.05, w], [a1 + 0.05, w]], 3.86, 4.16, 0.2, GREEN), ...nearOnly([K.course([[a0 - 0.05, w], [a1 + 0.05, w]], 3.74, 3.88, 0.1, '#28503f')]), K.course([[a0, w], [a1, w]], 7.05, 7.25, 0.14, GREEN),
    K.on(U, 33.1, 36.2, 4.9, 6.9, 0, GREEN), K.on(U, 33.0, 36.3, 4.82, 4.95, 0.14, GREEN), K.on(U, 33.15, 35.9, 8.15, 9.65, 0, GREEN), K.on(U, 33.05, 36.0, 9.6, 9.76, 0.12, GREEN),
    ...crown(F, 32.55, 35.45, 2.6, 1.0, RED, '#8a3f2f', { out: 0.02, deep: 0.26 }), K.course([[a0 - 0.02, w], [a1 + 0.02, w]], 1.38, 1.58, 0.14, STONE, 'rough-stone', '#74594e'), K.course([[a0, w], [a1, w]], 0, 0.5, 0.08, STONE, 'rough-stone', '#74594e'),
    hull(CLOTH, ...[33.0, 34.95].flatMap((a): P3[] => [[a, w, 2.62], [a, w, 3.4], [a, w + 0.85, 2.62], [a, w + 0.8, 2.85], [a, w + 0.5, 3.2]])), ...K.pipe(F, 31.05, 0.1, 6.9, '#6d6a62', 0.1),
  ];
};
const entry = (): RoofPart[] => {
  const p = 36.38, q = 37.85, mid = (p + q) / 2, r = (q - p) / 2, b1 = 3.75, arc = range(7).map((i): readonly [number, number] => [mid + r * Math.cos((i * Math.PI) / 6), 3.05 + 0.8 * Math.sin((i * Math.PI) / 6)]), N = K.lift(K.front(p, q, b1), 0.04);
  return [
    hull(CLOTH, ...arc.flatMap(([a, y]): P3[] => [[a, w, y], [a, b1 - 0.55, y], [mid + (a - mid) * 0.99, b1 - 0.2, 3.05 + (y - 3.05) * 0.9]]), ...arc.map(([a, y]): P3 => [mid + (a - mid) * 0.97, b1, 3.05 + (y - 3.05) * 0.62])), slab(p, w, p + 0.07, b1, 2.72, 3.06, CLOTH), slab(q - 0.07, w, q, b1, 2.72, 3.06, CLOTH), slab(p, b1 - 0.08, q, b1, 2.72, 3.06, CLOTH), ...houseNumber(N.F, N.s(mid), 2.8, 0.24, '214', '#c9ccc6', 0.02),
    ...K.door(F, 36.62, 37.6, f, 2.7, { frame: WHITE, leaf: '#4d3a30', panes: [[0.22, 0.5, 0.78, 0.92]], knob: 'l' }), slab(36.45, w, 37.8, 2.95, 0, f, CONCRETE), ...K.flight(36.45, 37.8, 2.95, f, 4, 0.3, CONCRETE, '#a39e94'), ...[36.2, 37.8].flatMap((a) => [K.block4(a, w + 0.05, a + 0.24, 3.9, 0, 1.05, RED, 'painted-brick', SEAM), slab(a - 0.03, w + 0.05, a + 0.27, 3.95, 1.05, 1.13, STONE)]), K.paving(36.5, 3.85, 37.8, 6.7, CONCRETE),
  ];
};
const rest = (): RoofPart[] => {
  const N = K.lift(K.east(a1, back, w), 0.03), S = K.lift(K.west(a0, back, w), 0.03), B = K.lift(K.back(a0, a1, back), 0.03), G = H.side;
  for (const s of [N, S]) { K.sash(s, -8.75, -7.85, 8.0, 9.4, { frame: WHITE }); for (const b of [-2.6, -7.2, -9.6, -12.8]) for (const y of [1.7, 4.8]) K.sash(s, b - 0.4, b + 0.4, y, y + 1.6, { frame: WHITE }); }
  for (const a of [32.6, 36.4]) for (const y of [4.8, 1.7]) { if (y > 2 || a > 36) K.sash(B, a - 0.45, a + 0.45, y, y + 1.5, { frame: WHITE }); } K.sash(B, c - 0.5, c + 0.5, 8.2, 9.6, { frame: WHITE });
  return [
    ...sideGable(K, 1, { a: a1, b0: G.b0, b1: G.b1, eave: 7.3, ridge: G.ridge, in: c }, TILES, LINE, GREEN, RED, SEAM, 'painted-brick'), ...sideGable(K, -1, { a: a0, b0: G.b0, b1: G.b1, eave: 7.3, ridge: G.ridge, in: c }, TILES, LINE, GREEN, RED, SEAM, 'painted-brick'),
    ...K.stack(31.4, -1.6, 0.55, 0.75, 7.4, 10.6, '#7d4031', '#6b3629', '#7d4031', 1), ...K.stack(31.5, -12.6, 0.55, 0.75, 7.4, 11.2, '#7d4031', '#6b3629', '#7d4031', 1), ...deck(K, 31.3, -17.6, 35.2, back, 2.6, '#6a6259', '#77705f', 0.08), ...K.door(B, 33.0, 33.9, 2.7, 4.7, { frame: WHITE, leaf: '#b5b3ab' }), ...K.fence([[31.35, back, 2.7], [31.35, -17.55, 2.7], [35.15, -17.55, 2.7], [35.15, back, 2.7]], 0.95, '#6f6552', { pitch: 0.15, width: 0.045 }),
    ...[31.5, 32.4, 33.3, 34.2].flatMap((a, i) => dustbin(K, a, 2.35, ['#2f3033', '#2f3033', '#26364a', '#26364a'][i])), K.paving(31.0, w + 0.1, 36.1, 2.75, CONCRETE),
  ];
};
export default {
  osm: NO_214.osm, name: '214 Beverley Street', style: 'blank', wall: RED, roof: '#7d8781', trim: GREEN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(37.1, w), width: 1.0, height: 2.7, shape: 'rect' }], roofParts: [...front(), ...entry(), ...rest(), ...yards(K, NO_214, [WALK, false, false]), ...K.joinery()],
} satisfies BuildingProfile;
