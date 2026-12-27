import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { mainRoof } from './kit/baldwin-north-gables.ts';
import { bar, CONCRETE, GLASS, houseKit, nearOnly, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { H100 as H, NO_100, ROOF_W } from './kit/baldwin-north-east-plan.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const BRICK = '#6c4035', MORTAR = '#8d776d', PATCH = '#5a3430', BROWN = '#4a3d37', SEAM = '#352c28', TRIM = '#b9b7ae', SASH = '#40302a', STONE = '#8b8379', TILES = '#444b41', LINE = '#323934', GUTTER = '#40352f', CREAM = '#b5ae9b';
const K = houseKit(NO_100, { brick: BRICK, mortar: MORTAR, frame: SASH, sill: STONE, shade: '#35241f' }), { on, sash, hull, slab, front, back, west, east } = K, { gable: G, room: R, wing: W, shed: D } = H;
const wall = front(H.a0, H.a1, H.b1), face = front(R.a0, R.a1, R.b), side = west(H.a0, H.b0, H.b1), annex = west(H.a0, W.b, H.b0), m = (G.y - G.foot) / G.half;

const street = (): RoofPart[] => {
  const pane = (S: Side, p: number, q: number, y0: number, y1: number, rail: number): RoofPart[] => {
    sash(S, p, q, y0, y1, { rail: 0, sill: false }); const s0 = S.s(p), s1 = S.s(q);
    return nearOnly([bar(S.F, s0 + 0.03, s1 - 0.03, rail - 0.03, rail + 0.03, 0.09, SASH, 0), bar(S.F, (s0 + s1) / 2 - 0.025, (s0 + s1) / 2 + 0.025, y0 + 0.05, rail, 0.09, SASH, 0)]);
  };
  const fan = face.s(95.43), roof: P3[] = [[H.a0 - 0.1, R.b + 0.36, 3.42], [98.0, R.b + 0.36, 3.42], [98.0, H.b1, 4.36], [H.a0 + 0.95, H.b1, 4.36]], hip: P3[] = [[H.a0 - 0.1, H.b1, 3.42], [H.a0 - 0.1, R.b + 0.36, 3.42], [H.a0 + 0.95, H.b1, 4.36]];
  return [
    ...pane(wall, 93.23, 94.15, 4.4, 6.12, 5.02), ...pane(wall, 95.82, 96.69, 4.4, 6.12, 5.02), on(wall, 93.13, 94.25, 6.12, 6.28, 0.05, SASH), on(wall, 95.72, 96.79, 6.12, 6.28, 0.05, SASH),
    K.course([[R.a0, H.b1], [R.a0, R.b], [R.a1, R.b], [R.a1, H.b1]], 0.29, 3.3, 0.02, BROWN, 'siding', SEAM), K.course([[R.a0, H.b1], [R.a0, R.b], [R.a1, R.b], [R.a1, H.b1]], 0, 0.29, 0.05, CONCRETE),
    ...pane(face, 93.28, 94.75, 1.66, 2.8, 2.11), ...pane(face, 96.1, 97.0, 1.66, 2.8, 2.11), ...K.door(face, 94.93, 95.86, 0.58, 2.72, { frame: '#5a4a42', leaf: WHITE, knob: 'l' }),
    ...nearOnly([...range(5).map((i) => { const t = (Math.PI * (i + 0.5)) / 5; return face.F.solid([[fan, 2.37], [fan + 0.26 * Math.cos(t - 0.24), 2.37 + 0.24 * Math.sin(t - 0.24)], [fan + 0.26 * Math.cos(t + 0.24), 2.37 + 0.24 * Math.sin(t + 0.24)]], 0.05, 0.095, GLASS); }), ...[[95.08, 95.38], [95.46, 95.76]].flatMap(([p, q]) => [on(face, p!, q!, 0.8, 1.35, 0.088, '#c2c1ba'), on(face, p!, q!, 1.5, 2.15, 0.088, '#c2c1ba')]), on(face, 93.95, 94.3, 1.33, 1.56, 0.16, '#6f6a63'), on(face, 94.02, 94.23, 1.56, 1.6, 0.13, '#57534d')]),
    hull(TILES, ...roof, ...hip, [98.0, H.b1, 3.42]), K.slates([roof, hip], 0.17, LINE), K.gutter(H.a0 - 0.1, 98.0, R.b + 0.36, 3.42, GUTTER), slab(H.a0 - 0.08, H.b1, 98.0, R.b + 0.34, 3.26, 3.34, GUTTER), hull(GUTTER, ...[H.b1, R.b + 0.36].flatMap((b): P3[] => [[H.a0 - 0.2, b, 3.42], [H.a0 - 0.1, b, 3.42], [H.a0 - 0.2, b, 3.32], [H.a0 - 0.1, b, 3.3]])),
    ...K.flight(95.0, 96.05, R.b, 0.58, 3, 0.3, CONCRETE), ...houseNumber(face.F, face.s(93.15), 2.6, 0.13, '100', '#9d988c', 0.035),
  ];
};
const roofs = (): RoofPart[] => {
  const reach = (y: number): [number, number] => { const h = Math.max(0, (G.y - 0.15 - y) / m); return [Math.max(H.a0, G.a - h), Math.min(H.a1, G.a + h)]; }, n = 14, y0 = 6.02, y1 = G.y - 0.32, b = G.b, foot = (a: number): number => G.y - m * Math.abs(a - G.a), r = 98.12;
  const plane = (p: number, d0: number, d1: number): P3[] => [[p, d0, foot(p)], [p, d1, foot(p)], [G.a, d1, G.y], [G.a, d0, G.y]], board = (p: number): RoofPart => hull(TRIM, ...[b + 0.05, b - 0.01].flatMap((v): P3[] => [[p, v, foot(p) + 0.01], [G.a, v, G.y + 0.02], [p, v, foot(p) - 0.27], [G.a, v, G.y - 0.36]]));
  const infill = (v0: number, v1: number): RoofPart => hull(BRICK, ...[v0, v1].flatMap((v): P3[] => [[H.a0, v, y0], [H.a1, v, y0], [H.a0, v, foot(H.a0) - 0.1], [H.a1, v, foot(H.a1) - 0.1], [G.a, v, G.y - 0.12]]));
  const wm = (W.y - W.eave) / (W.ridge - H.a0 + 0.25), wing: P3[][] = [[[H.a0 - 0.25, W.b - 0.2, W.eave], [H.a0 - 0.25, H.b0, W.eave], [W.ridge, H.b0, W.y], [W.ridge, W.b - 0.2, W.y]], [[W.a1 + 0.25, W.b - 0.2, W.eave - 0.1], [W.a1 + 0.25, H.b0, W.eave - 0.1], [W.ridge, H.b0, W.y], [W.ridge, W.b - 0.2, W.y]]];
  return [
    ...K.slope(plane(G.a - G.half, H.b0 - 0.3, b), TILES, LINE, 0.18), ...K.slope(plane(r, H.b0 - 0.3, b), TILES, LINE, 0.18), ...mainRoof(K, G.a + 0.3, H.a1, { front: [1.9, 7.19], back: [H.b0 - 0.3, 6.56], ridge: ROOF_W.ridge }, TILES, LINE),
    board(G.a - G.half - 0.02), board(r), slab(G.a - 0.05, b - 0.05, G.a + 0.05, b + 0.05, G.y - 0.75, G.y - 0.3, TRIM), slab(G.a - G.half, b - 0.35, G.a - G.half + 0.2, b + 0.04, 5.86, 6.1, TRIM), slab(97.98, b - 0.35, r, b + 0.04, 6.2, 6.4, TRIM),
    infill(H.b1 - 0.03, H.b1 - 0.22), ...K.rows([H.a0, H.b1], [H.a1, H.b1], y0, y1, n, reach), infill(H.b0 + 0.03, H.b0 + 0.22), ...K.rows([H.a1, H.b0], [H.a0, H.b0], y0, y1, n, reach),
    hull(GUTTER, ...[H.b0 - 0.3, b - 0.1].flatMap((v): P3[] => [[G.a - G.half - 0.12, v, 6.24], [G.a - G.half, v, 6.24], [G.a - G.half - 0.1, v, 6.11], [G.a - G.half, v, 6.11]])),
    ...wing.flatMap((q) => K.slope(q, TILES, LINE, 0.15)), hull(BRICK, ...[W.b + 0.03, W.b + 0.2].flatMap((v): P3[] => [[H.a0, v, 5.5], [W.a1, v, 5.5], [W.ridge, v, W.y - 0.14]])), ...K.rows([W.a1, W.b], [H.a0, W.b], 5.5, W.y - 0.2, 8, (y) => { const h = Math.max(0, (W.y - 0.14 - y) / wm); return [Math.max(H.a0, W.ridge - h), Math.min(W.a1, W.ridge + h * 0.97)]; }),
    hull(GUTTER, ...[W.b - 0.2, H.b0].flatMap((v): P3[] => [[H.a0 - 0.37, v, W.eave + 0.02], [H.a0 - 0.25, v, W.eave + 0.02], [H.a0 - 0.35, v, W.eave - 0.11], [H.a0 - 0.25, v, W.eave - 0.11]])), ...([[H.a0 - 0.27, W.eave], [W.a1 + 0.27, W.eave - 0.1]] as const).map(([p, y]) => hull(TRIM, ...[W.b - 0.24, W.b - 0.18].flatMap((v): P3[] => [[p, v, y + 0.01], [W.ridge, v, W.y + 0.01], [p, v, y - 0.16], [W.ridge, v, W.y - 0.2]]))),
    ...K.slope([[H.a0 - 0.15, D.b - 0.2, D.top + 0.06], [W.a1 + 0.15, D.b - 0.2, D.top + 0.06], [W.a1 + 0.15, W.b, D.wall], [H.a0 - 0.15, W.b, D.wall]], '#5b5d59', '#45474a', 0.1), ...[H.a0, W.a1].map((p) => { const t = p === H.a0 ? 0.03 : -0.03; return hull(CREAM, ...[p + t, p + t * 6].flatMap((a): P3[] => [[a, D.b, 2.5], [a, W.b, 2.5], [a, D.b, D.top], [a, W.b, D.wall - 0.1]])); }),
    K.course([[W.a1, W.b], [W.a1, D.b], [H.a0, D.b], [H.a0, W.b]], 0.15, 2.6, 0.02, CREAM, 'siding', '#90897a'), K.course([[W.a1, W.b], [W.a1, D.b], [H.a0, D.b], [H.a0, W.b]], 0, 0.15, 0.05, CONCRETE),
  ];
};
const huron = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { sash(S, p, q, y0, y1, { rail: 0.38 }); return nearOnly([on(S, (p + q) / 2 - 0.025, (p + q) / 2 + 0.025, y0 + 0.04, y0 + (y1 - y0) * 0.38, 0.09, SASH, 0)]); };
  const arc = annex.s(-6.92), patch = (p: number, q: number, y0: number, y1: number): RoofPart => K.course([[H.a0, p], [H.a0, q]], y0, y1, 0.02, PATCH, 'brick', '#46302c');
  const slabs = (b: number): RoofPart[] => nearOnly(range(4).map((i) => slab(H.a0 - 1.2 - i * 0.5, b - 0.42 + (i % 2) * 0.05, H.a0 - 0.76 - i * 0.5, b + 0.42, 0, 0.05, '#98938a')));
  return [
    ...[[-5.8, -4.77], [-0.51, 0.56]].flatMap(([p, q]) => lit(side, p!, q!, 4.26, 6.02)), ...[[-13.17, -12.15], [-8.88, -7.82]].flatMap(([p, q]) => lit(annex, p!, q!, 3.7, 5.4)), ...[[-12.77, -11.59], [-8.8, -7.54]].flatMap(([p, q]) => lit(annex, p!, q!, 1.12, 2.65)),
    patch(-6.25, -3.1, 0.1, 2.4), patch(-1.3, 1.25, 1.2, 1.9), patch(-1.0, 0.85, 1.0, 1.2), patch(-0.75, 0.95, 1.9, 2.15), ...slabs(-2.53), ...slabs(-6.9),
    ...K.door(side, -2.98, -2.08, 0.2, 2.76, { frame: '#3b2d28', leaf: '#2f2826', light: 0.5, panes: [[0.2, 0.42, 0.8, 0.92]], knob: 'r' }), ...K.door(annex, -7.42, -6.42, 0.2, 2.34, { frame: '#8f8a80', leaf: WHITE, knob: 'l' }), on(side, -3.1, -1.96, 2.78, 2.96, 0.05, STONE),
    ...nearOnly([annex.F.solid([[arc - 0.28, 1.72], [arc + 0.28, 1.72], ...range(7).map((i): [number, number] => [arc + 0.28 * Math.cos((i * Math.PI) / 6), 1.72 + 0.26 * Math.sin((i * Math.PI) / 6)])], 0.05, 0.095, GLASS), on(side, -4.4, -4.05, 1.3, 1.75, 0.16, '#7f8482'), on(side, -4.25, -4.2, 0.2, 3.4, 0.05, '#8a8d8b'), on(side, -3.6, -3.35, 1.2, 1.6, 0.13, '#8b8f8d'), on(side, -3.5, -3.46, 1.6, 4.0, 0.04, '#77706a')]),
    ...K.pipe(side, -6.32, 0.2, 5.6, GUTTER, 0.24), ...K.pipe(side, 1.92, 3.5, 6.0, GUTTER), slab(H.a0 - 0.75, -3.1, H.a0 + 0.05, -1.96, 0, 0.16, CONCRETE), slab(H.a0 - 0.75, -7.5, H.a0 + 0.05, -6.32, 0, 0.16, CONCRETE),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(H.a0, W.a1, D.b), Q = west(H.a0, D.b, W.b), U = back(H.a0, W.a1, W.b), E = east(W.a1, W.b, H.b0), white = { frame: WHITE, sill: false } as const;
  sash(Q, -16.0, -15.24, 1.41, 2.4, white); sash(U, 94.0, 94.9, 4.0, 5.4); sash(E, -10.6, -9.7, 3.7, 5.2); sash(E, -12.8, -11.9, 1.1, 2.5); sash(N, 95.0, 96.0, 1.1, 2.1, { ...white, rail: 0, lights: 2 });
  return K.door(N, 93.2, 94.1, 0.05, 2.1, { frame: WHITE, leaf: '#8a857a' });
};
const yard = (): RoofPart[] => [
  K.paving(93.1, 4.2, 97.2, 9.35, '#918c82', 0.105), slab(94.3, 3.8, 96.6, 4.3, 0, 0.1, '#918c82'), ...nearOnly([slab(93.1, 6.7, 97.2, 6.73, 0.1, 0.11, '#6d685f'), slab(95.3, 4.2, 95.33, 9.35, 0.1, 0.11, '#6d685f')]),
  ...dustbin(K, 96.7, 3.95, '#26364a'), ...dustbin(K, 97.35, 3.95, '#2c2f31'), ...dustbin(K, 97.35, 4.75, '#26364a'), ...nearOnly([-13, -10.4, -4.6, 0.4, 3.0, 5.6].map((b) => slab(90.3, b - 0.05, 90.4, b + 0.05, 0, 0.95, '#8a7a63'))), ...wireFence(K, [[97.85, 9.2], [97.85, 5.0]], 1.05, '#385a47'), ...shrub(K, 92.75, 5.0, 0.35, 0.7, 301),
];

export default {
  osm: NO_100.osm, name: '100 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: TRIM, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(95.4, R.b), width: 0.8, height: 2.6, shape: 'rect' }, { wall: K.ab(H.a0, -2.53), width: 0.8, height: 2.6, shape: 'rect' }, { wall: K.ab(H.a0, -6.92), width: 0.9, height: 2.2, shape: 'rect' }],
  roofParts: [...street(), ...roofs(), ...huron(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
