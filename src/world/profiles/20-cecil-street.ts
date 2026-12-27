import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, letters, nearOnly, painted, range, type Face, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { mansardKit } from './kit/cecil-mansards.ts';
import { M20 as H, NO_20, WING_20 as R } from './kit/cecil-mansards-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#955440', SEAM = '#824939', BUFF = '#b3a58c', STONE = '#a19b8f', WHITE = '#cbc9c3', GREEN = '#48583d', LINE = '#39482f', BROWN = '#5b4236', STEP = '#9f9b92', RAIL = '#5a4238';
const T = mansardKit(NO_20, H, { brick: BRICK, mortar: SEAM, buff: BUFF, stone: STONE, frame: WHITE, tiles: GREEN, line: LINE, trim: WHITE, crown: BROWN, gutter: WHITE, soffit: '#b4b3b0', bracket: BROWN, flat: '#5e4f4a', dormer: WHITE }), { K, N, slab, hull } = T, c = H.c, F0 = 0.42;

const leaf = (o: { colour: string; panel: string; lights?: boolean }) => (F: Face, s0: number, s1: number): RoofPart[] => {
  const side = o.lights ? 0.2 : 0, p = s0 + side, q = s1 - side, m = (p + q) / 2, w = (q - p) / 2;
  return [bar(F, s0, s1, F0 + 0.02, 2.46, 0.06, o.colour), ...nearOnly([...[-1, 1].flatMap((j) => [[0.58, 1.2], [1.3, 1.95], [2.03, 2.32]].map(([u, v]) => bar(F, m + j * w * 0.46 - w * 0.34, m + j * w * 0.46 + w * 0.34, u!, v!, 0.075, o.panel))), ...(o.lights ? [bar(F, s0 + 0.03, p - 0.03, 1.1, 2.36, 0.07, '#3a332f'), bar(F, q + 0.03, s1 - 0.03, 1.1, 2.36, 0.07, '#3a332f'), bar(F, p - 0.02, p + 0.02, F0, 2.46, 0.08, '#4a3a30'), bar(F, q - 0.02, q + 0.02, F0, 2.46, 0.08, '#4a3a30')] : []), bar(F, m + w * 0.78, m + w * 0.9, 1.38, 1.46, 0.13, '#8c8a86')])];
};
const sign = (a0: number, a1: number, ground: string, edge: string, big: string, small: string, ink: string, ink2: string): RoofPart[] => {
  const F = K.lift(N, 0.02).F, p = N.s(a0), q = N.s(a1), m = (p + q) / 2, y = 3.66;
  return [bar(F, p, q, y, 4.62, 0.15, edge), ...painted(F, [[[p + 0.05, y + 0.05], [q - 0.05, y + 0.05], [q - 0.05, 4.57], [p + 0.05, 4.57]]], ground, 0.16), ...letters(F, m, 4.08, 0.34, big, ink, 0.172, q - p - 0.3, 0.2), ...letters(F, m, 3.8, 0.17, small, ink2, 0.172, q - p - 0.3, 0.16)];
};
const front = (): RoofPart[] => [
  ...T.walls({ square: true }), ...T.roof({ square: true }), ...T.gable({ boards: WHITE, hood: BROWN }), ...T.portal(c - 1.2, { frame: '#6e3338', leaf: leaf({ colour: '#74363b', panel: '#7e3e43' }), lunette: '#b5b1a6' }), ...T.portal(c + 1.2, { frame: '#54443a', leaf: leaf({ colour: '#5d4b3f', panel: '#665448', lights: true }) }), ...T.chimneys([-1, 1], [-29.2, -33.7], { head: 11.4, colour: '#8c8781' }), ...T.sideLights(-1, [-31.5, -34.95], { square: true }), ...T.sideLights(1, [-31.5], { square: true }),
  ...houseNumber(N.F, N.s(c - 1.2), 2.72, 0.24, '22', '#8f6f55', 0.07), ...houseNumber(N.F, N.s(c + 1.2), 2.72, 0.26, '20', '#cfccc4', 0.07), ...sign(-57.55, -55.3, '#c9bd8a', '#8d8468', 'BRIGHT MOON', 'READING SOCIETY', '#a4412f', '#3f6a4a'), ...sign(-55.0, -52.9, '#26282a', '#3a3a38', 'PHOENIX', 'FAMILY HALL', '#c2a14f', '#c9c4b2'),
];
const steps = (): RoofPart[] => {
  const { a0, a1 } = R.steps, tone = ['#3b4a3d', '#4a4e52', '#2f4363', '#2f4363', '#5d6444'];
  return [
    slab(a0, H.w, a1, -24.3, 0, F0, STEP), slab(a0, H.w, a1, -23.85, 0, F0 - 0.14, STEP), slab(a0, H.w, a1, -23.4, 0, F0 - 0.28, STEP), ...nearOnly([[-24.3, F0], [-23.85, F0 - 0.14], [-23.4, F0 - 0.28]].map(([b, y]) => slab(a0, b! - 0.04, a1, b! + 0.012, y! - 0.05, y! + 0.004, '#89857c'))),
    ...[-55.15, -52.45].flatMap((a) => K.fence([[a, -25.9, F0], [a, -24.3, F0], [a, -23.4, 0.12]], 0.9, RAIL, { pitch: 0.13 })), K.paving(-57.0, -23.3, -52.8, -16.9, '#8a5f50'),
    ...range(4).flatMap((i) => { const a = -51.6 + i * 0.75; return [slab(a - 0.3, -24.2, a + 0.3, -23.55, 0.06, i ? 0.98 : 0.8, tone[i]!), ...nearOnly([slab(a - 0.33, -24.24, a + 0.33, -23.51, i ? 0.98 : 0.8, i ? 1.05 : 0.87, tone[i]!)])]; }),
  ];
};
const behind = (): RoofPart[] => {
  const B = K.lift(K.back(R.a0, R.a1, R.b), 0.02), E = K.lift(K.east(R.a1, R.b, H.back), 0.02), S = K.lift(K.front(H.a1, R.a1, H.back + 0.1), 0.02), W = K.lift(K.west(R.a0, R.b, H.back), 0.02), y = R.top, d = R.shed, r = R.room, wood = '#7f7464', white = { frame: WHITE, leaf: '#c4c2bb' }, up = [[-48.65, -49.4], [-53.65, -54.15], [-56.35, -57.0], [-58.6, -59.5], [-61.45, -62.1]] as const;
  for (const [p, q] of up) K.sash(B, p, q, 4.4, 6.15); for (const [p, q, u] of [[-57.3, -58.2, 1.2], [-61.3, -62.0, 1.0]] as const) K.sash(B, p, q, u, 2.9); for (const [u, v] of [[1.0, 2.55], [4.3, 5.9]] as const) { K.sash(S, -48.1, -47.35, u, v); K.sash(E, -37.6, -38.4, u, v); K.sash(E, -40.2, -41.0, u, v); K.sash(W, -39.5, -38.7, u, v); }
  const RB = K.lift(K.back(r.a0, r.a1, r.b), 0.02), DB = K.lift(K.back(d.a0, d.a1, d.b), 0.09), H2 = K.lift(K.back(H.a0, H.a1, H.back), 0.03); K.sash(RB, -53.9, -54.8, 1.4, 2.35);
  return [
    ...nearOnly(up.map(([p, q]) => K.on(B, Math.min(p, q) - 0.1, Math.max(p, q) + 0.1, 6.17, 6.36, 0.03, BUFF))), ...deck(K, R.a0, R.b, R.a1, H.back, y, '#5d5350', '#4c4440', 0.14), ...[R.a0, R.a1 - 0.28].map((a) => slab(a, R.b, a + 0.28, R.b + 1.6, y, y + 0.55, BRICK)),
    ...K.fence([[R.a0 + 0.35, H.back - 0.2, y], [R.a0 + 0.35, R.b + 0.2, y], [-56.0, R.b + 0.2, y], [-56.0, H.back - 0.2, y]], 1.45, wood, { pitch: 0.16, width: 0.06, thick: 0.05 }), K.course([[H.a1, H.back], [H.a0, H.back]], y, 11.0, 0.04, BRICK, 'brick', SEAM), slab(H.a0, H.back - 0.12, H.a1, H.back + 0.05, 10.96, 11.2, '#5a4a43'), ...K.door(H2, -59.2, -60.1, y + 0.05, y + 2.1, white),
    ...K.door(B, -50.15, -51.0, 3.8, 5.9, { frame: '#5a4a40', leaf: '#6b3a32' }), slab(-52.5, -43.6, -49.9, R.b, 3.62, 3.76, wood), ...K.fence([[-52.45, R.b - 0.05, 3.76], [-52.45, -43.55, 3.76], [-49.95, -43.55, 3.76], [-49.95, R.b - 0.05, 3.76]], 1.05, wood, { pitch: 0.17, width: 0.05, thick: 0.04 }),
    K.course([[d.a1, R.b], [d.a1, d.b], [d.a0, d.b], [d.a0, R.b]], 0, d.top, 0.07, '#5e2f2b', 'siding'), ...K.slope([[d.a0 - 0.2, d.b - 0.25, 2.78], [d.a1 + 0.2, d.b - 0.25, 2.78], [d.a1 + 0.2, R.b, 3.55], [d.a0 - 0.2, R.b, 3.55]], '#6c5f54', '#5a4f46', 0.12), slab(d.a0 - 0.2, d.b - 0.28, d.a1 + 0.2, d.b - 0.2, 2.55, 2.82, WHITE), ...K.door(DB, -50.35, -51.3, 0.05, 2.15, { frame: '#5e6b5c', leaf: '#74826f' }), ...deck(K, r.a0, r.b, r.a1, R.b, r.top, '#5d5350', '#c0bdb4', 0.1),
    ...K.slope([[-62.9, -43.75, 3.1], [-56.7, -43.75, 3.1], [-56.7, R.b, 3.5], [-62.9, R.b, 3.5]], '#3d3b3a', '#343231', 0.1), ...[-62.7, -59.9, -56.9].map((a) => slab(a - 0.05, -43.68, a + 0.05, -43.58, 0, 3.06, '#4a4641')), ...K.door(B, -58.5, -59.45, 0.12, 2.4, white), slab(-63.0, -43.7, -56.9, R.b, 0, 0.11, '#8f8b83'), ...nearOnly([hull('#8c8a86', ...[[-46.6, -37.2], [-46.6, -37.8]].flatMap(([a, b]): P3[] => [[a!, b!, 2.9], [a! - 0.3, b!, 2.9], [a!, b!, 3.5], [a! - 0.3, b!, 3.5]]))]),
  ];
};
export default {
  osm: NO_20.osm, name: '20 and 22 Cecil Street', style: 'blank', wall: BRICK, roof: '#5e4f4a', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [-1.2, 1.2].map((d) => ({ wall: K.ab(c + d, H.w), width: 1.1, height: 2.4, shape: 'rect' as const })), roofParts: [...front(), ...steps(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
