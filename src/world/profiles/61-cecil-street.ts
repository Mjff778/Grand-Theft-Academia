import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { dentils } from './kit/baldwin-north-end.ts';
import { pairHouse } from './kit/cecil-south-bays.ts';
import { H61 as H, NO_61 } from './kit/cecil-south-plan.ts';

const INK = '#434955', SEAM = '#3a3f4a', TRIM = '#3a3f49', BRICK = '#5c463b', MORTAR = '#4c3b33', TILES = '#6d6a64', LINE = '#5a5852', CEDAR = '#ab8b68', PIER = '#64493d', PIER_SEAM = '#8b7c70', SLAB = '#97938a';
const h = pairHouse(NO_61, H, { paint: INK, seam: SEAM, relief: '#2f333c', brick: BRICK, mortar: MORTAR, trim: TRIM, panel: '#4c525e', edge: '#25282f', scales: '#454c5a', tiles: TILES, line: LINE, stone: '#3a3d43', frame: '#565b66', sill: TRIM, gutter: '#25272c', lining: '#33373f' }), { K, T, X, slab } = h;
const P = { a0: 28.85, a1: 35.45, b: 2.9, floor: H.floor, beam: 3.85, roof: 4.5 };

const porch = (): RoofPart[] => {
  const F = K.front(P.a0, P.a1, P.b), pier = (p: number, q: number, y: number): RoofPart[] => [K.block4(p, P.b - 0.72, q, P.b, 0, y, PIER, 'brick', PIER_SEAM)], rail = { pitch: 0.12, width: 0.02 };
  return [
    K.slab(P.a0 + 0.05, H.wall - 0.02, P.a1, P.b - 0.04, P.floor - 0.16, P.floor, SLAB), K.slab(P.a0 + 0.1, -0.9, 33.3, P.b - 0.12, 0, P.floor - 0.14, '#4a4a48'), K.slab(33.3, H.wall, P.a1, P.b - 0.05, 0, P.floor - 0.1, SLAB),
    ...pier(29.22, 30.0, P.beam), ...pier(34.74, 35.45, P.beam), ...pier(32.52, 33.3, 2.12), K.slab(32.47, P.b - 0.77, 33.35, P.b + 0.05, 2.12, 2.24, '#4a4641'), K.slab(32.84, P.b - 0.42, 32.96, P.b - 0.3, 2.24, P.beam, CEDAR),
    K.slab(P.a0 + 0.2, P.b - 0.6, P.a1 + 0.05, P.b - 0.04, P.beam, 4.36, TRIM), K.slab(P.a0 + 0.2, H.wall, P.a0 + 0.55, P.b - 0.5, P.beam, 4.36, TRIM), K.slab(P.a0 + 0.2, H.wall, P.a1, P.b - 0.1, 4.32, 4.4, '#33373f'), K.slab(P.a0 - 0.1, H.wall, P.a1 + 0.1, P.b + 0.2, 4.4, P.roof, '#24272c'), ...dentils(F, P.a0 + 0.2, P.a1, 4.27, 4.37, '#3b3f48', 0.14, 0.04),
    ...K.fence([[P.a0 + 0.1, H.wall + 0.3, P.roof], [P.a0 + 0.1, P.b, P.roof], [P.a1 - 0.03, P.b, P.roof], [P.a1 - 0.03, 1.2, P.roof]], 1.4, CEDAR, { pitch: 0.17, width: 0.125, rail: 0.09, foot: 0.1, thick: 0.045 }), ...range(5).map((i) => { const a = P.a0 + 0.14 + (i * (P.a1 - P.a0 - 0.25)) / 4; return K.slab(a - 0.05, P.b - 0.05, a + 0.05, P.b + 0.05, P.roof, P.roof + 1.42, CEDAR); }),
    ...K.fence([[30.05, P.b - 0.1, P.floor], [32.5, P.b - 0.1, P.floor]], 0.95, IRON, rail), ...nearOnly([K.slates([[[30.0, P.b - 0.1, 0.1], [32.5, P.b - 0.1, 0.1], [32.5, P.b - 0.1, P.floor - 0.15], [30.0, P.b - 0.1, P.floor - 0.15]]], 0.12, '#b9b8b2', { dir: 'ribs', width: 0.035, out: 0.03 })]),
    ...K.flight(33.35, 35.05, P.b, P.floor, 6, 0.28, SLAB), ...[33.42, 34.98].flatMap((a) => K.fence([[a, P.b, P.floor], [a, P.b + 1.38, 0.18]], 0.9, IRON, rail)),
  ];
};
const back = (): RoofPart[] => {
  const w = H.wing, B = T.backOf(w.d0, w.d1, w.b), n = 7, y = (t: number): number => 7.75 + 3.25 * (1 - t) ** 1.7, d = (t: number): number => w.d0 + (w.d1 - w.d0) * t, S = B.F, at = (t: number): number => B.s(X(d(t)));
  const q: P3[] = [[w.d0, w.b + 0.2, 9.9], [w.d0, H.back + 2.4, 9.9], [w.d1 + 0.15, H.back, 7.6], [w.d1 + 0.15, w.b + 0.2, 7.6]];
  return [
    ...T.slopeOf(q, '#77746d', LINE), h.H(BRICK, ...[w.d0, w.d0 + 0.2].flatMap((v): P3[] => [[v, w.b + 0.1, 7.5], [v, H.back + 0.3, 7.5], [v, w.b + 0.1, 9.85], [v, H.back + 0.3, 9.85]])),
    ...range(n).flatMap((i) => { const u = i / n, v = (i + 1) / n, box: Pt[] = [[at(u), 7.5], [at(v), 7.5], [at(v), y(v)], [at(u), y(u)]]; return [S.solid(box, -0.28, 0.02, BRICK), S.solid([[at(u), y(u)], [at(v), y(v)], [at(v), y(v) + 0.1], [at(u), y(u) + 0.1]], -0.32, 0.07, '#7f7a70')]; }),
    ...K.door(B, X(2.55), X(3.4), 4.3, 6.5, { frame: '#8e8b84', leaf: '#54524d', panes: [[0.15, 0.45, 0.85, 0.92]] }), slab(2.2, w.b - 1.0, 3.8, w.b, 4.18, 4.28, IRON), ...K.fence([[X(2.22), w.b, 4.28], [X(2.22), w.b - 0.98, 4.28], [X(3.78), w.b - 0.98, 4.28], [X(3.78), w.b, 4.28]], 0.95, IRON, { pitch: 0.13 }),
  ];
};

export default {
  osm: NO_61.osm, name: '61 Cecil Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: TRIM, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: h.doorAt, width: 1.0, height: 3.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ low: [2.05, 3.8], high: [5.25, 7.35] }), ...h.crest({ attic: [8.62, 9.7] }), ...h.roof({ party: true }), ...h.dormer({ d0: 0.12, d1: 1.55, w0: 0.5, w1: 1.1, y0: 9.0, y1: 10.75, b: -1.9, face: INK, side: INK, lid: '#25282f', over: 0.2 }), ...h.rear({ wing: false, shed: '#b2b2ad', roof: '#77776f', rim: '#bcbcb6', stack: [5.7, -4.2, 13.2] }),
    ...h.door('#2a2d33', { panes: [[0.3, 0.2, 0.7, 0.9]], frame: '#565b66' }), ...porch(), ...back(),
    K.paving(33.3, 4.35, 35.1, 7.6, CONCRETE), ...[30.2, 31.0, 31.8].flatMap((a, i) => dustbin(K, a, 3.6, i ? '#2b2f31' : '#26364a')), ...K.fence([[29.6, 7.45, 0.02], [33.2, 7.45, 0.02]], 1.0, IRON), ...K.fence([[29.6, 7.45, 0.02], [29.6, 3.1, 0.02]], 1.0, IRON),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
