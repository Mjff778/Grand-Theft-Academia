import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { HALL as H, NO_HALL } from './kit/spadina-knox-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PAINT = '#aaa493', SEAM = '#989282', FRAME = '#4a4742', COPING = '#8f8b7e', FLAT = '#5f5d59';
const K = houseKit(NO_HALL, { brick: PAINT, mortar: SEAM, surface: 'painted-brick', frame: FRAME, sill: '#9a9484', shade: '#6f6a5d' }), { slab, hull, on } = K;
const walls = (): RoofPart[] => {
  const W = K.back(H.a0, H.a1, H.b0), S = K.west(H.a0, H.b0, H.b1), E = K.front(H.a0, H.a1, H.b1), N = K.east(H.a1, H.b0, H.b1), L = H.link, B = H.bridge;
  for (const c of [-20.2, -17.4, -14.6, -11.8, -9.0]) for (const d of [-0.52, 0.52]) { K.sash(W, c + d - 0.3, c + d + 0.3, 5.0, 7.3, { rail: 0.3 }); if (c + d > -20.4) K.sash(W, c + d - 0.3, c + d + 0.3, 1.2, 3.2, { rail: 0.4 }); }
  for (const b of [-38.4, -30.4, -26.0, -21.6]) K.sash(N, b - 0.5, b + 0.5, 5.2, 6.9);
  const ring: AB[] = [[H.a1, H.b1], [H.a1, H.b0], [H.a0, H.b0], [H.a0, H.b1], [H.a1, H.b1]];
  return [
    K.course(ring, H.top - 0.16, H.top + 0.14, 0.06, COPING), ...deck(K, H.a0, H.b0, H.a1, H.b1, H.top, FLAT, COPING, 0.12), ...K.pipe(S, -40.6, 0.3, H.top - 0.2, '#6b8072'), ...K.pipe(S, -24.0, 0.3, H.top - 0.2, '#6b8072'),
    ...K.door(S, -36.6, -35.6, 4.15, 6.25, { frame: '#5d5a52', leaf: '#7a7568' }), slab(H.a0 - 1.25, -36.9, H.a0, -35.3, 4.0, 4.1, IRON), ...K.fence([[H.a0 - 0.05, -36.88, 4.1], [H.a0 - 1.22, -36.88, 4.1], [H.a0 - 1.22, -35.3, 4.1]], 1.0, IRON, { pitch: 0.2 }), hull(IRON, ...[H.a0 - 1.25, H.a0 - 0.2].flatMap((a): P3[] => [[a, -35.3, 4.1], [a, -35.3, 3.94], [a, -29.6, 0.16], [a, -29.6, 0]])), ...K.fence([[H.a0 - 1.22, -35.3, 4.1], [H.a0 - 1.22, -29.6, 0.12]], 1.0, IRON, { pitch: 0.24 }), ...nearOnly(range(20).map((i) => slab(H.a0 - 1.25, -35.3 + i * 0.285, H.a0 - 0.2, -35.05 + i * 0.285, 4.0 - i * 0.2, 4.04 - i * 0.2, '#4b4d4e'))),
    slab(H.a0 + 0.2, H.b0 - 1.0, H.a0 + 1.9, H.b0, 0, 0.72, '#a19d93'), ...range(3).map((i) => slab(H.a0 + 1.9 + i * 0.3, H.b0 - 1.0, H.a0 + 2.2 + i * 0.3, H.b0, 0, 0.54 - i * 0.18, '#a19d93')), ...K.door(W, H.a0 + 0.45, H.a0 + 1.4, 0.72, 2.85, { frame: '#5d5a52', leaf: '#7c8082' }), ...K.fence([[H.a0 + 0.25, H.b0 - 0.95, 0.72], [H.a0 + 1.9, H.b0 - 0.95, 0.72], [H.a0 + 2.8, H.b0 - 0.95, 0.18]], 0.9, IRON, { pitch: 0.2 }),
    ...range(7).flatMap((i) => [-10.6, -17.6].map((a) => hull('#c9cbc6', ...([[0.42, 0], [0.24, 0.42]] as const).flatMap(([r, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [a + u! * r, -14.0 - i * 3.3 + v! * r, H.top + 0.1 + y]))))), ...K.stack(-20.2, -39.4, 1.0, 1.2, H.top, H.top + 1.7, PAINT, SEAM, COPING, 0), ...[[-12.4, -38.0], [-14.2, -36.6], [-9.6, -36.2], [-17.0, -39.6]].map(([a, b]) => slab(a! - 0.4, b! - 0.35, a! + 0.4, b! + 0.35, H.top, H.top + 0.7, '#a6a8a3')),
    ...deck(K, L.a0, H.b1, L.a1, L.b1, L.top, FLAT, COPING, 0.12), ...deck(K, H.a1, B.b0, B.a1, B.b1, B.top, FLAT, COPING, 0.12), on(K.east(L.a1, H.b1, L.b1), -9.9, -6.9, 0.8, 2.5, 0.05, FRAME), on(K.east(L.a1, H.b1, L.b1), -9.8, -7.0, 0.9, 2.4, 0.07, GLASS), ...K.door(E, -13.1, -12.1, 0.1, 2.3, { frame: '#5d5a52', leaf: '#6b665b' }),
  ];
};
export default {
  osm: NO_HALL.osm, name: 'Knox Church Hall',
  style: 'blank', wall: PAINT, roof: FLAT, trim: COPING, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(H.a0 + 0.93, H.b0), width: 0.95, height: 2.85, shape: 'rect' }],
  roofParts: [...walls(), ...K.joinery()],
} satisfies BuildingProfile;
