import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, stroke, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, porchPost } from './kit/baldwin-south-pieces.ts';
import { G32 as H, NO_32 } from './kit/cecil-north-plan.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#8c2e2f', SEAM = '#7b2829', MAROON = '#5f2d2b', JOINT = '#6f3f3b', CREAM = '#c6c1ae', ROWS = '#a7a290', BLUE = '#50698a', WHITE = '#cbccc9', BROWN = '#3f2c27', IRON = '#26282a', DECK = '#7a4a3c';
const h = glasgow(NO_32, { brick: MAROON, mortar: JOINT, frame: WHITE, sill: '#4a2a28', shade: '#3f1f1e' }), { K, slab } = h, W = H.wall, P = H.party;
const left = h.skin(H.a0, P, W, 0, 4.2, { colour: RED, kind: 'painted-brick', line: SEAM }), right = h.skin(P, H.a1, W, 0, 4.2, { colour: MAROON, kind: 'brick', line: JOINT }, 0.03);

const front = (): RoofPart[] => {
  const S = left.S, T = right.S, f = H.floor, b = H.porch, line = [[-5.6, H.eave], [-6.05, 5.1], [-6.4, 6.85]] as const, lids = { cheek: CREAM, trim: CREAM, lid: '#a9a593' };
  return [
    ...left.parts, ...right.parts, ...h.framed(S, 114.42, 115.62, 1.65, 3.35, BROWN, { rail: 0.4, sill: BROWN }), ...K.door(S, 116.62, 117.4, f, 3.35, { frame: WHITE, leaf: '#a3a6a4', panes: [[0.12, 0.08, 0.88, 0.5], [0.12, 0.55, 0.88, 0.95]], light: 0.45, knob: 'l' }), ...houseNumber(S.F, S.s(116.42), 2.5, 0.17, '32', IRON, 0.02),
    ...K.door(T, 118.0, 118.78, f + 0.1, 3.35, { frame: WHITE, leaf: '#55585a', panes: [[0.12, 0.08, 0.88, 0.95]], light: 0.45, knob: 'r' }), ...houseNumber(T.F, T.s(119.15), 2.4, 0.17, '34', '#b89a5c', 0.02), ...h.framed(T, 119.85, 121.15, 1.6, 3.35, WHITE, { lights: 2, rail: 0.72, sill: '#4a2a28' }),
    ...h.mansard(H.a0 - 0.05, H.a1 + 0.05, line, -6.75, CREAM, ROWS, 0.14), slab(H.a0 - 0.08, -6.9, H.a1 + 0.08, -6.32, 6.83, 6.95, '#8f8b7d'), ...h.eaves(H.a0 - 0.05, H.a1 + 0.05, W, -5.56, H.eave, CREAM), ...h.dormer(115.02, 0.36, -5.98, -6.6, 4.62, 5.95, 6.28, { ...lids, frame: BROWN }), ...h.dormer(117.78, 0.56, -5.98, -6.6, 4.62, 5.95, 6.32, { ...lids, frame: WHITE, lights: 2 }), ...h.dormer(120.6, 0.38, -5.98, -6.6, 4.62, 5.95, 6.28, { ...lids, frame: WHITE }),
    slab(115.65, W, 117.75, b, 0, f, DECK), slab(117.75, W, 119.95, b - 0.15, 0, f + 0.1, '#7b8084'), K.hull(CREAM, [115.35, W, 3.95], [119.95, W, 3.95], [115.35, b + 0.2, 3.35], [119.95, b + 0.2, 3.35], [115.35, W, 3.4], [119.95, W, 3.4], [115.35, b + 0.2, 3.2], [119.95, b + 0.2, 3.2]), slab(115.33, b + 0.12, 119.97, b + 0.24, 3.16, 3.42, WHITE),
    ...porchPost(K, 115.78, b - 0.1, f, f + 1.0, 3.22, BLUE, 0.09), ...porchPost(K, 117.62, b - 0.1, f, f + 1.0, 3.22, BLUE, 0.09), slab(119.75, b - 0.2, 119.85, b - 0.1, f, 3.22, IRON), ...K.fence([[116.75, b - 0.1, f], [117.6, b - 0.1, f]], 0.9, BLUE, { pitch: 0.13, width: 0.04, thick: 0.035 }), slab(117.6, W + 0.1, 117.68, b - 0.1, f, 2.1, BLUE), slab(116.68, b - 0.16, 116.8, b - 0.04, f, 1.85, BLUE),
    ...K.flight(115.68, 116.72, b, f, 4, 0.27, DECK, '#8a5848'), h.foot(115.68, 116.72, b + 0.81), ...K.fence([[116.72, b, f], [116.72, b + 0.85, 0.15]], 0.85, BLUE, { pitch: 0.13, width: 0.04, thick: 0.035 }), ...K.flight(118.0, 119.2, b - 0.15, f + 0.1, 5, 0.27, '#7b8084', '#8f9498'), h.foot(118.0, 119.2, b + 0.93), ...h.rail([[119.3, b - 0.2, f + 0.1], [119.9, b - 0.2, f + 0.1], [119.9, W, f + 0.1]], 0.85, IRON), ...h.rail([[119.25, b - 0.15, f + 0.1], [119.25, b + 1.0, 0.2]], 0.85, IRON),
    ...dustbin(K, 113.4, -5.1, '#3f6b3a'), ...dustbin(K, 114.1, -5.1), ...dustbin(K, 114.8, -5.1), ...dustbin(K, 121.6, -5.1, '#2c2e30'), ...K.pipe(T, 122.7, 0.2, 4.1, '#7f4b45'), ...K.pipe(S, 112.95, 0.2, 4.1, '#8a3a38'), K.on(T, 120.2, 120.9, 0.12, 0.55, 0.03, GLASS),
  ];
};
const sides = (): RoofPart[] => {
  const N = K.lift(K.east(H.a1, H.back, W), 0.09), S = K.lift(K.west(H.a0, H.back, W), 0.03), B = K.lift(K.back(114.05, 121.85, -19.65), 0.09), boards = { colour: CREAM, kind: 'siding' as const, line: '#a39e8c' };
  K.sash(N, -12.9, -12.2, 1.9, 2.7, { sill: WHITE }); K.sash(N, -12.6, -12.0, 4.8, 5.8, { sill: WHITE }); h.rows(S, [-9.0, -12.4], [1.7, 4.6]); h.rows(B, [115.8, 120.0], [1.4, 3.8], 0.42, 1.25, WHITE);
  const marks = [[0, 0.1, 0.2, 1.4], [0.2, 1.4, 0.7, 0.5], [0.7, 0.5, 0.6, 1.5], [0.9, 0.2, 1.3, 1.4], [1.3, 1.4, 1.7, 0.4], [1.0, 0.7, 1.7, 0.8], [2.0, 1.4, 2.1, 0.2], [2.1, 0.2, 2.8, 0.5], [2.8, 0.5, 2.3, 1.1], [3.1, 0.1, 3.3, 1.3], [3.3, 1.3, 3.9, 1.1], [3.9, 1.1, 3.4, 0.6], [3.4, 0.6, 4.1, 0.1]] as const, s = N.s(-6.7);
  return [
    h.round([[H.a1, W - 0.02], [H.a1, H.back]], 0, 6.65, boards), K.hull(CREAM, ...[H.a1 - 0.05, H.a1 + 0.07].flatMap((a): P3[] => [[a, W, 0.6], [a, -5.62, H.eave], [a, -6.05, 5.1], [a, -6.4, 6.8], [a, -6.8, 6.8], [a, -6.8, 0.6]])), h.round([[121.85, H.back], [121.85, -19.65], [114.05, -19.65], [114.05, H.back]], 0, 5.55, boards), ...nearOnly([...painted(N.F, marks.map(([a, y0, c, y1]) => stroke([s + a, 0.6 + y0, s + c, 0.6 + y1, 0.13, 0.1])), '#232426', 0.006), ...painted(N.F, marks.slice(0, 7).map(([a, y0, c, y1]) => stroke([s + 4.4 + a * 0.7, 1.2 + y0 * 0.7, s + 4.4 + c * 0.7, 1.2 + y1 * 0.7, 0.09, 0.07])), '#4d7a5c', 0.006)]),
    ...deck(K, H.a0, H.back, P, -6.6, H.flat, '#4f5256', '#6b6d6e'), ...deck(K, P, H.back, H.a1, -6.6, H.flat, '#8f9290', '#6b6d6e'), ...deck(K, 114.05, -19.65, 121.85, H.back, 5.6, '#4f5256', '#6b6d6e'), ...K.stack(P, -10.6, 0.5, 0.8, 6.6, 7.9, MAROON, JOINT, '#4a2a28', 2), slab(119.5, -11.4, 120.3, -10.6, H.flat, H.flat + 0.3, '#74787a'),
  ];
};

export default {
  osm: NO_32.osm, name: '32 and 34 Glasgow Street', style: 'blank', wall: MAROON, roof: '#4f5256', trim: CREAM, glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [{ wall: K.ab(117.0, W), width: 0.75, height: 3.3, shape: 'rect' }, { wall: K.ab(118.39, W), width: 0.75, height: 3.3, shape: 'rect' }],
  roofParts: [...front(), ...sides(), ...K.joinery()],
} satisfies BuildingProfile;
