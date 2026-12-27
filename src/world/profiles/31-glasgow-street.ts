import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { G31 as H, NO_31 } from './kit/cecil-north-plan.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PINK = '#9c4854', DEEP = '#8f424d', PURPLE = '#6f6590', SEAM = '#635a80', DARK_PURPLE = '#5f5283', LILAC = '#aaa3c0', BLACK = '#34373b', WHITE = '#cbccc9', SHINGLE = '#54453b', ROWS = '#43362e', BOARDS = '#94683f', CREAM = '#a7a497', RED = '#9a3f33', DECK = '#54575a';
const h = glasgow(NO_31, { brick: PURPLE, mortar: SEAM, surface: 'painted-brick', frame: WHITE, sill: WHITE, shade: '#4a3d73' }), { K, slab, on, hull } = h, W = H.wall, M = H.party;

const pink = (): RoofPart[] => {
  const { S, parts } = h.skin(M, H.a1, W, 0, 4.3, { colour: PINK, kind: 'stucco', line: DEEP }, 0.08), up = K.lift(K.front(M, H.a1, W), 0.25), R = H.porch, f = R.floor, b = R.b;
  K.sash(up, -118.75, -117.95, 4.72, 5.85, { sill: WHITE }); K.sash(up, -116.15, -115.35, 4.72, 5.85, { sill: WHITE }); K.sash(S, -116.2, -115.4, 1.7, 3.3, { rail: 0.3 }); K.sash(S, -115.75, -115.15, 0.2, 0.75, { rail: 0, lights: 2, sill: false });
  const step = (i: number): RoofPart => slab(-119.35, b + 0.2 * i, -118.15, b + 0.2 * (i + 1), 0, f - (f / 7) * (i + 1), BOARDS);
  return [
    ...parts, h.round([[H.a1, W], [H.a1, H.back]], 0, 6.65, { colour: PINK, kind: 'stucco', line: DEEP }, 0.03), K.course([[-116.36, W], [-115.24, W]], 3.36, 3.5, 0.13, DEEP),
    hull(PINK, ...[M, H.a1].flatMap((a): P3[] => [[a, W + 0.24, 4.35], [a, W + 0.1, 6.2], [a, W - 0.3, 4.35], [a, W - 0.3, 6.2]])), slab(M - 0.02, W - 0.1, H.a1 + 0.2, W + 0.42, 4.28, 4.42, BLACK), slab(M - 0.02, W - 0.1, H.a1 + 0.12, W + 0.3, 4.14, 4.28, '#2b2e32'), slab(M - 0.02, W - 0.1, H.a1 + 0.16, W + 0.34, 6.55, 6.82, BLACK), slab(M - 0.02, W - 0.1, H.a1 + 0.1, W + 0.2, 6.2, 6.56, '#3c4045'), ...[-118.35, -115.75].map((a) => slab(a - 0.6, W, a + 0.6, W + 0.36, 5.92, 6.08, BLACK)), slab(H.a1 - 0.02, H.back, H.a1 + 0.14, W, 6.55, 6.8, BLACK),
    ...K.door(S, -118.3, -117.45, f, 3.35, { frame: '#5b2f2b', leaf: '#4a2b28', light: 0.3, knob: 'r' }), slab(R.a0, W, R.a1, b, f - 0.1, f, BOARDS), slab(R.a0 + 0.05, W, R.a1 - 0.05, b - 0.05, 0, f - 0.08, '#5a4530'), slab(R.a0, b - 0.06, -118.15, b, 0.02, f, BOARDS), slab(-118.15, b - 0.06, R.a1, b, 0.02, f + 0.9, BOARDS), slab(R.a1 - 0.06, W, R.a1, b, 0.02, f + 0.9, BOARDS),
    ...nearOnly(range(9).map((i) => slab(-118.05 + i * 0.15, b - 0.03, -118.018 + i * 0.15, b + 0.01, 0.05, f + 0.88, '#6d4b2c'))), ...[R.a0 + 0.06, -118.2, R.a1 - 0.06].map((a) => slab(a - 0.05, b - 0.12, a + 0.05, b - 0.02, f, 3.32, '#7a5836')), slab(R.a0 - 0.02, W, R.a1 + 0.08, b + 0.12, 3.3, 3.78, RED), slab(R.a0 - 0.08, W, R.a1 + 0.14, b + 0.18, 3.78, 3.86, BLACK), ...range(6).map(step), slab(-119.35, b + 1.18, -118.15, b + 1.5, 0, 0.03, '#8f8c84'),
    ...houseNumber(K.lift(K.front(-117, -116.5, W), 0.05).F, 0.2, 2.6, 0.2, '31', WHITE, 0.05), ...K.pipe(S, -113.95, 0.2, 4.0, PINK), ...K.fence([[-118.1, b, f], [-118.1, b + 1.2, 0.2]], 0.85, BOARDS, { pitch: 0.3, thick: 0.03 }),
  ];
};
const purple = (): RoofPart[] => {
  const { S, parts } = h.skin(H.a0, M, W, 0, 4.2, { colour: PURPLE, kind: 'painted-brick', line: SEAM }, 0.08), f = 0.9, b = W + 1.0;
  const lid = (c: number): RoofPart[] => { const F = K.lift(K.front(c - 1, c + 1, W + 0.42), 0.02); K.sash(F, c - 0.42, c + 0.42, 4.62, 5.85, { sill: false }); return [slab(c - 0.6, W - 0.6, c + 0.6, W + 0.42, 4.42, 6.05, LILAC), slab(c - 0.72, W - 0.6, c + 0.72, W + 0.58, 6.05, 6.2, PURPLE), slab(c - 0.78, W - 0.6, c + 0.78, W + 0.64, 6.2, 6.27, LILAC), ...nearOnly([-1, 1].flatMap((j) => [slab(c + j * 0.55 - 0.05, W + 0.4, c + j * 0.55 + 0.05, W + 0.54, 5.7, 6.05, PURPLE), on(F, c + j * 0.52 - 0.05, c + j * 0.52 + 0.05, 4.5, 5.7, 0.05, PURPLE)]))]; };
  return [
    ...parts, h.round([[H.a0, H.back], [H.a0, W]], 0, 6.6, { colour: PURPLE, kind: 'painted-brick', line: SEAM }, 0.03), ...h.framed(S, -122.95, -122.1, 1.85, 3.45, WHITE, { d: 0.08, sill: WHITE }), ...K.door(S, -120.7, -119.8, f, 3.45, { frame: WHITE, leaf: '#b5b6b3', panes: [[0.14, 0.4, 0.86, 0.94]], light: 0.45, knob: 'r' }),
    ...[3.62, 2.95].map((y) => on(S, H.a0, -121.2, y, y + 0.09, 0.05, DARK_PURPLE)), on(S, -123.2, -121.85, 3.55, 3.78, 0.06, DARK_PURPLE), ...h.mansard(H.a0 - 0.05, M, [[W + 0.36, 4.36], [W + 0.02, 6.35]], W - 0.4, SHINGLE, ROWS, 0.13), slab(H.a0 - 0.1, W - 0.1, M, W + 0.4, 4.16, 4.36, CREAM), K.gutter(H.a0 - 0.1, M, W + 0.4, 4.36, CREAM), slab(H.a0 - 0.1, W - 0.3, M, W + 0.22, 6.35, 6.62, CREAM), slab(H.a0 - 0.12, W - 0.3, M, W + 0.27, 6.62, 6.8, BLACK), ...[-122.85, -120.55].flatMap(lid),
    slab(-121.0, W, -119.75, b, 0, f, '#5b5148'), ...K.flight(-121.0, -119.95, b, f, 5, 0.27, '#6b6056'), h.foot(-121.0, -119.95, b + 1.08), ...K.fence([[-121.0, b, f], [-121.0, b + 1.1, 0.2]], 0.85, '#3a2d26', { pitch: 0.3, thick: 0.03 }), ...K.fence([[-119.98, b, f], [-119.98, b + 1.1, 0.2]], 0.85, '#3a2d26', { pitch: 0.3, thick: 0.03 }), ...houseNumber(S.F, S.s(-121.25), 2.35, 0.2, '33', WHITE, 0.02),
    ...([[-122.2, -3.75, 0.55, 0.95, 331], [-123.6, -3.7, 0.6, 0.85, 332], [-124.8, -3.8, 0.55, 1.1, 333]] as const).flatMap(([a, v, r, y, n]) => [...shrub(K, a, v, r, y, n), ...nearOnly(range(12).map((i) => { const t = i * 2.4, q = r * (0.5 + 0.45 * ((i * 7) % 5) / 4), x = a + q * Math.cos(t), z = v + q * Math.sin(t), u = y * (0.55 + 0.45 * ((i * 3) % 4) / 3); return hull('#d08a2c', [x - 0.07, z, u], [x + 0.07, z, u], [x, z - 0.07, u], [x, z + 0.07, u], [x, z, u + 0.09]); }))]), ...dustbin(K, -123.7, -2.75), ...dustbin(K, -122.9, -2.75),
  ];
};
const back = (): RoofPart[] => {
  const B = K.lift(K.back(H.a0, H.a1, H.back), 0.03), L = K.lift(K.back(-122.9, -115.6, -14.8), 0.03), E = K.lift(K.east(H.a1, H.back, W), 0.05); h.rows(B, [-123.8, -121.4, -117.6, -114.8], [4.2], 0.42, 1.4); h.rows(L, [-121.4, -117.2], [1.2], 0.42, 1.3); K.sash(E, -9.4, -8.6, 4.5, 5.8);
  return [...deck(K, M, H.back, H.a1, W - 0.1, 6.7, DECK, BLACK), ...deck(K, H.a0, H.back, M, W - 0.1, 6.7, '#a9a9a4', BLACK), ...deck(K, -122.9, -14.8, -115.6, H.back, 3.4, DECK, '#6b6d6e'), slab(-123.2, -9.6, -122.3, -8.7, 6.7, 7.0, '#74787a'), slab(-117.2, -9.4, -116.3, -8.5, 6.7, 7.0, '#74787a'), ...K.door(L, -119.7, -118.8, 0.1, 2.2, { frame: WHITE, leaf: '#6b6a64' })];
};

export default {
  osm: NO_31.osm, name: '31 and 33 Glasgow Street', style: 'blank', wall: PURPLE, roof: DECK, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-117.87, W), width: 0.85, height: 3.3, shape: 'rect' }, { wall: K.ab(-120.25, W), width: 0.85, height: 3.4, shape: 'rect' }],
  roofParts: [...pink(), ...purple(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
