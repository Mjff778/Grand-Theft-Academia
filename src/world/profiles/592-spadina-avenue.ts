import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { lit } from './kit/spadina-crescent-pieces.ts';
import { bayKit, pickets, stoop, stoopRails } from './kit/spadina-willcocks-bays.ts';
import { H592 as H, NO_592, PORCH_592 as P, TAIL_592 as T, WALL } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#87452f', SEAM = '#744535', TEAL = '#3f5f5a', STONE = '#96866c', TILES = '#7a7468', LINE = '#625d52', HOOD = '#a8a79f';
const h = bayKit(NO_592, H, { brick: BRICK, mortar: SEAM, frame: '#587a78', sill: '#7f7360', shade: '#4a2a20', tiles: TILES, line: LINE, trim: TEAL, lintel: STONE, base: '#6b665d', panel: '#6b3828', soffit: '#2c423f', slats: '#a9aa9d' }, {
  low: [1.75, 4.0, 3.45], high: [5.4, 7.45, 6.95], over: [27.55, 28.4, 5.3, 7.25, 6.75], attic: [30.55, 31.2, 8.75, 9.9], rail: 7.95, collar: 10.25, collarFill: '#9a9c90', stained: true,
}), { K } = h, { slab, on } = K, N = K.east(H.a1, H.wing!.b, WALL), S = H.roof;

const north = (): RoofPart[] => {
  const F = N.F, frame = '#587a78', b0 = -7.35, b1 = -5.25, c = -6.05, y1 = 11.6;
  const tall = (b: number, y0: number, top: number, t: number): RoofPart[] => [...lit(K, N, b - 0.42, b + 0.42, y0, top, t, frame, { sill: '#7f7360', stained: true, rail: y0 + (t - y0) * 0.5 }), on(N, b - 0.56, b + 0.56, top + 0.03, top + 0.35, 0.05, STONE), ...h.sunk(N, b - 0.42, b + 0.42, y0 - 0.5)];
  const niche = (y: number, blind: boolean): RoofPart[] => { const G = K.lift(N, 0.12); return [...K.arched(G, c, y, 0.5, 0.95, { ring: STONE, sill: '#7f7360', frame: blind ? BRICK : frame })]; };
  const scallops: Pt[][] = ([-1, 1] as const).flatMap((k) => range(5).map((i): Pt[] => { const s = N.s(S.ridge[0]) + k * (0.12 + i * 0.26), y = 11.42 - (0.12 + i * 0.26) * 0.86; return [[s - 0.12, y], [s + 0.12, y], [s + 0.08, y - 0.24], [s, y - 0.31], [s - 0.08, y - 0.24]]; }));
  for (const b of [-5.02, -6.92]) K.sash(N, b - 0.24, b + 0.24, 8.95, 10.1, { frame, sill: '#7f7360', lintel: STONE });
  return [
    ...[-3.65, -8.1, -12.45].flatMap((b) => [...tall(b, 1.75, 4.0, 3.45), ...tall(b, 5.4, 7.45, 6.9)]), K.block4(H.a1 - 0.2, b0, H.a1 + 0.12, b1, 0, 8.6, BRICK, 'brick', SEAM), slab(H.a1, b0 + 0.02, H.a1 + 0.1, b1 - 0.02, 0, 8.62, BRICK), ...[-6.3, -5.6].map((b) => on(N, b - 0.1, b + 0.1, 8.6, 10.6, 0.09, BRICK)), ...niche(2.05, false), ...niche(6.85, true),
    ...nearOnly(painted(K.lift(N, 0.12).F, [[[N.s(c) - 0.35, 4.15], [N.s(c) + 0.35, 4.15], [N.s(c), 4.5]]], '#6b3828', 0.02)), K.course([[H.a1, WALL], [H.a1, H.wing!.b]], 0, 0.55, 0.05, '#6b665d'), K.course([[H.a1, b1], [H.a1, WALL]], 4.42, 4.49, 0.035, '#6b3828'), K.course([[H.a1, H.wing!.b], [H.a1, b0]], 4.42, 4.49, 0.035, '#6b3828'),
    F.solid([[N.s(S.ridge[0]) - 1.3, y1 - 1.2], [N.s(S.ridge[0]) + 1.3, y1 - 1.2], [N.s(S.ridge[0]), y1]], 0.1, 0.2, TEAL), ...nearOnly(painted(F, scallops, '#a9aa9d', 0.215)),
    ...K.stack(H.a1 - 0.25, S.ridge[0] - 0.15, 0.62, 1.0, 11.2, 13.4, BRICK, SEAM, '#6b3828', 3),
    ...K.pipe(N, -1.75, 0.2, 7.6, '#33302d', 0.2),
  ];
};
const entrance = (): RoofPart[] => [
  ...K.door(h.W, 27.45, 28.55, H.floor, 3.75, { frame: '#587a78', leaf: '#8e2f27', panes: [[0.18, 0.5, 0.82, 0.92]], light: 0.45, knob: 'l' }), slab(26.55, WALL - 0.02, 28.95, WALL + 0.95, 4.12, 4.2, HOOD), slab(26.6, WALL, 28.9, WALL + 0.88, 4.02, 4.13, TEAL), ...([26.65, 28.72] as const).map((a) => slab(a, WALL, a + 0.09, WALL + 0.7, 3.75, 4.04, TEAL)),
  ...stoop(K, 26.95, 28.7, H.floor, 1.05, 5, '#8f8b80', '#a5a196', 0.3), ...stoopRails(K, [27.0, 28.65], H.floor, 1.05, 5, IRON, 0.3), ...K.pipe(h.W, 26.75, 0.2, 7.7, '#33302d', 0.3),
];
const rear = (): RoofPart[] => {
  const R = K.back(T.a0, T.a1, T.b), E = K.east(T.a1, T.b, H.wing!.b), roof: P3[] = [[T.a1, P.b0, P.top], [T.a1, P.b1, P.top], [P.a + 0.2, P.b1, P.eave], [P.a + 0.2, P.b0, P.eave]];
  h.behind(T.a0, T.a1, T.b, [30.4], [[4.6, 6.2], [1.4, 3.0]]); K.sash(E, -17.6, -16.8, 4.7, 6.3); K.sash(E, -18.6, -17.7, 1.3, 2.8);
  return [
    ...h.rear(), ...h.wing(T.a0, T.a1, T.b, H.wing!.b + 0.1, T.eave, T.ridge), ...K.slope(roof, '#6f7274', '#5b5e60', 0.1), slab(T.a1, P.b0, P.a, P.b1, 0, P.floor, '#8f8b80'), ...[P.b0 + 0.1, (P.b0 + P.b1) / 2, P.b1 - 0.1].map((b) => slab(P.a - 0.12, b - 0.06, P.a, b + 0.06, P.floor, P.eave + 0.05, TEAL)), slab(P.a - 0.13, P.b0, P.a + 0.02, P.b1, P.eave - 0.12, P.eave + 0.06, TEAL),
    ...K.door(E, -16.4, -15.5, P.floor, 2.8, { frame: TEAL, leaf: '#4b6b67', panes: [[0.15, 0.5, 0.85, 0.92]] }), ...K.door(R, 27.5, 28.4, 1.0, 3.1, { frame: TEAL, leaf: '#8e2f27' }), slab(27.1, T.b - 1.1, 28.8, T.b, 0.92, 1.0, IRON), ...K.fence([[27.15, T.b - 0.05, 1.0], [27.15, T.b - 1.05, 1.0], [28.75, T.b - 1.05, 1.0]], 0.95, IRON), ...[27.2, 28.7].map((a) => slab(a - 0.04, T.b - 1.05, a + 0.04, T.b - 0.97, 0, 0.95, IRON)),
    ...range(4).map((i) => slab(28.8 + i * 0.27, T.b - 1.05, 29.07 + i * 0.27, T.b - 0.15, 0, 0.8 - i * 0.2, '#5a5c5d')), ...K.stack(T.a0 + 0.4, T.b + 1.2, 0.5, 0.6, 7.2, 9.3, BRICK, SEAM, '#6b3828', 1),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(27.0, 1.4, 28.6, 6.65, CONCRETE), slab(27.0, 0.75, 28.6, 1.5, 0, 0.04, CONCRETE), K.bed(31.5, 4.1), K.bed(34.35, 3.8), K.bed(34.45, -3.95), K.bed(34.45, -10.15), K.bed(34.45, -16.8), ...shrub(K, 31.4, 3.9, 0.8, 1.6, 5921, ['#5c6b34', '#6b7a3e', '#48562a']), ...shrub(K, 34.3, 3.7, 0.9, 1.3, 5922), ...shrub(K, 34.5, -3.9, 0.7, 0.9, 5923), ...shrub(K, 34.4, -10.1, 0.75, 1.2, 5924, ['#5c6b34', '#6b7a3e', '#48562a']),
  ...pickets(K, [[28.8, 6.1], [35.6, 6.1]], 0.9, IRON, { kerb: '#8b877c' }), ...pickets(K, [[35.6, 6.1], [35.6, -19.0]], 0.9, IRON), ...[28.8, 32.2, 35.6].map((a) => slab(a - 0.06, 6.04, a + 0.06, 6.16, 0, 1.3, IRON)),
];

export default {
  osm: NO_592.osm, name: '592 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: TEAL, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(28.0, WALL), width: 1.0, height: 3.4, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...north(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
