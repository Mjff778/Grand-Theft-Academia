import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, painted, range, stroke, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { G24 as H, NO_24 } from './kit/cecil-north-plan.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PINK = '#7f3835', SEAM = '#8d4f49', BROWN = '#4d352c', WHITE = '#cbccc9', TEAL = '#4d9187', IRON = '#26282a', TAR = '#54575a';
const h = glasgow(NO_24, { brick: PINK, mortar: SEAM, surface: 'painted-brick', frame: WHITE, sill: TEAL, shade: '#5f2827' }), { K, slab, on } = h, W = H.wall, P = H.party;
const red = h.skin(H.a0, P, W, 0, 6.2, { colour: PINK, kind: 'painted-brick', line: SEAM }, 0.02), dark = h.skin(P, H.a1, W, 0, 6.2, { colour: BROWN, kind: 'siding', line: '#38261f' });

const front = (): RoofPart[] => {
  const S = red.S, T = dark.S, f = H.floor, b = H.porch;
  K.sash(S, 98.7, 99.5, 4.15, 5.65); K.sash(S, 100.9, 101.7, 4.15, 5.65); K.sash(S, 98.9, 99.95, 1.75, 3.25);
  return [
    ...red.parts, ...dark.parts, ...h.framed(T, 104.28, 105.0, 4.15, 5.4, WHITE, { d: 0.06 }), ...h.framed(T, 104.3, 105.0, 1.85, 3.12, WHITE, { d: 0.06, sill: WHITE }), ...K.door(T, 103.03, 103.75, f, 3.2, { frame: '#8c8578', leaf: '#c89f27', light: 0.3, knob: 'r' }), ...K.door(S, 102.05, 102.82, f, 3.2, { frame: PINK, leaf: '#b7b6ae', panes: [[0.14, 0.2, 0.86, 0.94]], light: 0.3, knob: 'l' }), ...houseNumber(T.F, T.s(103.4), 2.55, 0.24, '26', IRON, 0.1),
    K.hull('#4b2f29', ...[H.a0 - 0.05, H.a1 + 0.05].flatMap((a): P3[] => [[a, W + 0.12, 6.1], [a, W + 0.3, 6.16], [a, W, 7.35], [a, W - 0.4, 7.35], [a, W - 0.4, 6.1]])), K.slates([[[H.a0, W + 0.3, 6.16], [H.a1, W + 0.3, 6.16], [H.a1, W, 7.35], [H.a0, W, 7.35]]], 0.3, '#38221d', { dir: 'ribs', width: 0.03 }), slab(H.a0 - 0.06, W - 0.4, H.a1 + 0.06, W + 0.05, 7.34, 7.42, '#2f2320'),
    slab(98.4, W, H.a1, b, f - 0.16, f, CONCRETE), slab(98.5, W, H.a1 - 0.1, b - 0.12, 0, f - 0.14, '#857f73'), ...h.awning(98.3, H.a1 + 0.1, W, b + 0.12, 3.34, 3.7, { sheet: WHITE, rib: '#a3a4a1', hem: 0.2, edge: '#3c2a26', posts: [98.5, 101.0, 103.9, H.a1 - 0.1], floor: f, post: IRON }), ...K.flight(102.45, 103.75, b, f, 7, 0.26, CONCRETE), h.foot(102.45, 103.75, b + 1.56),
    ...h.rail([[103.9, b - 0.05, f], [H.a1 - 0.05, b - 0.05, f], [H.a1 - 0.05, W, f]], 0.85, IRON, 0.14), ...h.rail([[98.45, W, f], [98.45, b - 0.05, f], [102.35, b - 0.05, f]], 0.85, IRON, 0.14), ...h.rail([[102.4, b, f], [102.4, b + 1.5, 0.2]], 0.85, IRON),
    ...[103.9, H.a1 - 0.1, 101.0].flatMap((a) => nearOnly([K.hull('#c9902f', ...range(6).flatMap((i): P3[] => { const t = i * 1.047; return [[a + 0.2 * Math.cos(t), b - 0.1 + 0.2 * Math.sin(t), 2.44], [a + 0.13 * Math.cos(t), b - 0.1 + 0.13 * Math.sin(t), 2.6]]; })), slab(a - 0.1, b - 0.2, a + 0.1, b, 2.2, 2.4, '#3a3a38')])), ...K.pipe(T, 105.4, 1.2, 6.0, '#8b8f8e'), ...dustbin(K, 101.2, b + 0.45, '#2c2e30'), ...dustbin(K, 100.5, b + 0.45, '#3f6b3a'),
  ];
};
const side = (): RoofPart[] => {
  const S = K.lift(K.west(H.a0, H.back, W), 0.03), blot = (x: number, y: number, r: number): Pt[] => range(9).map((i) => { const t = (i * 2 * Math.PI) / 9, q = r * (1 + 0.18 * Math.sin(i * 2.6)); return [S.s(x) + q * Math.cos(t), Math.max(0.02, y + q * 0.8 * Math.sin(t))]; });
  for (const b of [-7.0, -12.4, -17.6]) K.sash(S, b - 0.42, b + 0.42, 4.1, 5.6); K.sash(S, -6.9, -6.0, 1.7, 3.2); K.sash(S, -15.2, -14.5, 1.8, 3.0);
  const A = [[0, 0, 0.32, 1], [0.32, 1, 0.64, 0], [0.12, 0.35, 0.52, 0.35]] as const, Q = [[0, 0, 0, 1], [0, 1, 0.45, 0.82], [0.45, 0.82, 0.42, 0.5], [0.42, 0.5, 0, 0.42]] as const, E = [[0, 0, 0, 1], [0, 0.98, 0.5, 0.98], [0, 0.5, 0.42, 0.5], [0, 0.04, 0.52, 0.04]] as const, R = [...Q, [0.1, 0.42, 0.5, 0]] as const;
  return [
    ...nearOnly(painted(S.F, [[-8.2, 1.7, 1.0], [-7.1, 1.1, 0.8], [-9.2, 2.3, 0.7], [-14.6, 1.5, 0.9]].map(([x, y, r]) => blot(x!, y!, r!)), TEAL, 0.004)), ...([[A, -14.6], [Q, -13.0], [E, -11.55], [R, -10.1]] as const).flatMap(([l, at]) => h.tag(S, at, 0.45, 1.75, l, '#b9bab8', '#232426')),
    ...nearOnly(painted(S.F, [[0, 0, 0.3, 0.5], [0.3, 0.5, 0.5, 0.05], [0.6, 0.1, 0.7, 0.55], [0.7, 0.55, 1.05, 0.3], [1.2, 0.5, 1.3, 0], [1.3, 0, 1.6, 0.45], [1.75, 0.4, 2.1, 0.1]].flatMap(([a, y0, c, y1]) => [stroke([S.s(-9.4) + a!, 2.75 + y0!, S.s(-9.4) + c!, 2.75 + y1!, 0.06, 0.05]), stroke([S.s(-19.6) + a! * 1.3, 0.9 + y0! * 1.6, S.s(-19.6) + c! * 1.3, 0.9 + y1! * 1.6, 0.1, 0.08])]), '#c9c6bf', 0.012)),
  ];
};
const back = (): RoofPart[] => {
  const N = K.lift(K.east(H.a1, H.back, W), 0.09), B = K.lift(K.back(H.a0, H.a1, H.back), 0.03); h.rows(N, [-9.5, -13.4, -17.6], [1.7, 4.2]); h.rows(B, [99.4, 101.6, 104.2], [1.5, 4.3]);
  return [h.round([[H.a1, W], [H.a1, H.back]], 0, 7.15, { colour: BROWN, kind: 'siding', line: '#38261f' }), ...deck(K, H.a0, H.back, P, W, H.top, '#a3a39d', TAR), ...deck(K, P, H.back, H.a1, W, H.top, '#a3a39d', TAR), slab(100.0, -13.4, 100.9, -12.4, H.top, H.top + 0.3, '#74787a'), ...K.stack(P, -11.2, 0.5, 0.8, 7.1, 8.4, PINK, SEAM, '#4f2c28', 2), ...K.door(B, 102.4, 103.2, 0.1, 2.2, { frame: WHITE, leaf: '#6b6a64' })];
};

export default {
  osm: NO_24.osm, name: '24 and 26 1/2 Glasgow Street', style: 'blank', wall: PINK, roof: '#a3a39d', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(102.43, W), width: 0.75, height: 3.2, shape: 'rect' }, { wall: K.ab(103.39, W), width: 0.75, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...side(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
