import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, forward, GLASS, houseKit, IRON, nearOnly, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { rect } from './kit/baldwin-north-plan.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';
import { H568 as H, NO_568 } from './kit/spadina-crescent-plan.ts';

const BRICK = '#7f4639', SEAM = '#8f7d70', SOFT = '#8a4a3c', STONE = '#8d8570', TILES = '#625b51', LINE = '#4c463e', EAVES = '#232426', FRAME = '#8a8478';
const K = houseKit(NO_568, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4c2a23' }), { hull, slab } = K, C = H.corner;
const E = K.front(C[1][0], H.party, 0), Q = K.side(C[0], C[1]), S = K.west(H.south, H.entry.b1, C[0][1]), W = K.west(H.wing.a, H.wing.b0, H.wing.b1), q = Q.F.length / 2, street = [[H.south, H.entry.b1], [...C[0]], [...C[1]], [H.party, 0]] as [number, number][];
const wingPath = [[H.wing.a, H.wing.b0], [H.wing.a, H.wing.b1]] as [number, number][];

const walls = (): RoofPart[] => {
  const on = K.on, bay = { F: Q.F, s: (x: number): number => x }, brickHead = (T: typeof E, a: number, b: number, y: number): RoofPart[] => { const s0 = Math.min(T.s(a), T.s(b)) - 0.1, s1 = Math.max(T.s(a), T.s(b)) + 0.1, n = 9; return nearOnly(range(n).map((i) => T.F.solid([[s0 + ((s1 - s0) * i) / n + 0.01, y + 0.02], [s0 + ((s1 - s0) * (i + 1)) / n - 0.01, y + 0.02], [s0 + ((s1 - s0) * (i + 1)) / n - 0.01, y + 0.26], [s0 + ((s1 - s0) * i) / n + 0.01, y + 0.26]], -0.03, 0.025, SOFT))); };
  const low = (T: typeof E, a: number, b: number, y0 = 1.9, y1 = 3.9): RoofPart[] => { K.sash(T, a, b, y0, y1, { rail: 0.3 }); return [on(T, a - 0.14, b + 0.14, y1 + 0.03, y1 + 0.3, 0.05, STONE)]; }, up = (T: typeof E, a: number, b: number, y0 = 5.32, y1 = 7.05): RoofPart[] => { K.sash(T, a, b, y0, y1, { rail: 0.3 }); return brickHead(T, a, b, y1); };
  const cells: RoofPart[] = ([[E, 1.3, 2.35], [S, -3.35, -2.35]] as const).flatMap(([T, a, b]) => [on(T, a - 0.05, b + 0.05, 0.14, 0.86, 0.1, '#3a3632'), on(T, a, b, 0.2, 0.8, 0.12, GLASS)]);
  return [
    ...low(E, -1.35, -0.45), ...low(E, 1.25, 2.45), ...up(E, -1.35, -0.45), ...up(E, 1.27, 2.43), ...low(bay, q - 0.55, q + 0.55), ...up(bay, q - 0.5, q + 0.5), ...low(S, -3.25, -2.45, 2.75, 3.88), ...up(S, -3.4, -2.5), ...up(K.west(H.south, H.wing.b1, H.entry.b1), -6.2, -5.35, 5.4, 7.1),
    ...low(W, -10.75, -9.15, 1.75, 3.85), ...up(W, -10.6, -9.35, 5.35, 7.05), on(W, -10.5, -9.5, 0.18, 0.82, 0.1, '#3a3632'), on(W, -10.42, -9.58, 0.24, 0.76, 0.12, GLASS),
    Q.F.solid([[q - 0.5, 1.95], [q + 0.5, 1.95], [q + 0.5, 2.55], [q - 0.5, 2.55]], 0, 0.1, '#a9a9a4'), Q.F.solid([[q - 0.2, 1.98], [q + 0.38, 1.98], [q + 0.38, 2.38], [q - 0.2, 2.38]], 0, 0.38, '#9d9a90'),
    K.course(street, 0, H.base, 0.09, '#8b8370', 'rough-stone', '#5f594b'), K.course(wingPath, 0, H.base * 0.55, 0.06, '#8b8370', 'rough-stone', '#5f594b'), ...cells, ...[street, wingPath].flatMap((p) => [K.course(p, H.string, H.string + 0.1, 0.06, '#5d342b'), K.course(p, 7.35, 7.44, 0.05, '#5d342b'), K.course(p, H.base + 0.02, H.base + 0.32, 0.05, SOFT, 'brick', SEAM)]),
    on(E, -2.0, -1.84, H.base, 8.1, 0.05, BRICK), ...K.pipe(E, 2.78, 0.2, 8.0, EAVES, 0.35), ...K.pipe(S, -1.85, 0.2, 8.0, '#4a322b', 0.35), ...K.pipe(W, -7.15, 4.6, 8.0, '#4a322b', 0.2), ...nearOnly([on(E, -3.9, 2.9, 4.06, 4.09, 0.05, '#8d8a80'), Q.F.solid([[2 * q - 0.3, 4.2], [2 * q - 0.12, 4.2], [2 * q - 0.12, 4.36], [2 * q - 0.3, 4.36]], 0, 0.2, '#b9b8b2')]),
  ];
};
const roofs = (): RoofPart[] => {
  const R = H.roof, g = 0.02, eave = [[H.south - 0.42, H.entry.b1 - 2.45], [H.south - 0.42, C[0][1] + 0.18], [C[1][0] - 0.18, 0.42], [H.party + 0.03, 0.42]] as const;
  const dormer = (at: number, side: 'e' | 's'): RoofPart[] => {
    const w = 0.86, y0 = 7.9, y1 = 9.55, top = 10.55, T = side === 'e' ? K.front(at - 1.3, at + 1.3, 0.03) : K.west(H.south - 0.03, at - 1.3, at + 1.3), F = T.F, s = T.s(at), over = 0.32, deep = 3.0, P = (p: Pt, t: number): P3 => { const [u, y] = p, v = side === 'e' ? 0.03 + t : H.south - 0.03 - t, x = at + (u - s) * (T.s(at + 1) > T.s(at) ? 1 : -1); return side === 'e' ? [x, v, y] : [v, x, y]; };
    const roof = ([-1, 1] as const).flatMap((j) => { const f: P3[] = [P([s + j * (w + over), y1 - 0.22], 0.3), P([s, top], 0.3), P([s, top], -deep), P([s + j * (w + over), y1 - 0.22], -deep)]; return [hull(TILES, ...f, ...f.map(([a, b, y]): P3 => [a, b, y - 0.1])), K.slates([f], 0.2, LINE), hull(EAVES, ...([0.34, 0.28] as const).flatMap((t) => [P([s + j * (w + over), y1 - 0.22], t), P([s, top + 0.02], t), P([s + j * (w + over), y1 - 0.45], t), P([s, top - 0.25], t)]))]; });
    return [
      hull(BRICK, ...([0, -deep] as const).flatMap((t) => [P([s - w, y0], t), P([s + w, y0], t), P([s - w, y1], t), P([s + w, y1], t), P([s, top - 0.15], t)])), { type: 'wallCourse', path: [F.at(s - w, 0.02), F.at(s + w, 0.02)], y: y0, height: y1 - y0 - 0.05, depth: 0.2, colour: BRICK, surface: 'brick', mortar: SEAM }, ...roof,
      ...K.arched({ F: forward(F, 0.02), s: T.s }, at, 8.35, 0.95, 1.35, { ring: SOFT, sill: STONE, frame: '#a19d92' }),
    ];
  };
  const c = (H.wing.b0 + H.wing.b1) / 2, G = { at: c, half: H.wing.half, foot: 8.2, y: H.wing.peak };
  return [
    hull(TILES, ...eave.flatMap(([a, b]): P3[] => [[a, b, 8.2], [a, b, 8.08]]), [H.south - 0.42, H.back - 0.3, 8.2], [H.party + 0.03, H.back - 0.3, 8.2], [R.deck[0], R.deck[1], R.y1], [R.deck[2], R.deck[1], R.y1], [R.deck[2], R.deck[3], R.y1], [R.deck[0], R.deck[3], R.y1]),
    K.slates([[[C[1][0] - 0.18, 0.42, 8.2], [H.party, 0.42, 8.2], [H.party, R.deck[3], R.y1], [R.deck[0], R.deck[3], R.y1]], [[H.south - 0.42, C[0][1] + 0.18, 8.2], [C[1][0] - 0.18, 0.42, 8.2], [R.deck[0], R.deck[3], R.y1]], [[H.south - 0.42, H.back - 0.3, 8.2], [H.south - 0.42, C[0][1] + 0.18, 8.2], [R.deck[0], R.deck[3], R.y1], [R.deck[0], R.deck[1], R.y1]]], 0.2, LINE), slab(R.deck[0] + 0.1, R.deck[1] + 0.1, R.deck[2] - 0.05, R.deck[3] - 0.1, R.y1 - 0.02, R.y1 + 0.05, '#4a4c4e'),
    K.course([[H.south, H.entry.b1], ...C.map(([a, b]): [number, number] => [a, b]), [H.party, 0]], 7.78, 8.14, 0.16, EAVES), K.course([[H.south, H.entry.b1], ...C.map(([a, b]): [number, number] => [a, b]), [H.party, 0]], 8.02, 8.2, 0.44, EAVES), K.course([[H.south, H.wing.b1], [H.south, H.entry.b1]], 8.02, 8.2, 0.44, EAVES),
    ...dormer(1.87, 'e'), ...dormer(-3.65, 's'),
    ...K.pitched('a', c, c - G.half - g, c + G.half + g, H.wing.a - 0.35, 0, G.y, G.foot, TILES, LINE, { thick: 0.16, pitch: 0.2 }), ...peak(K, [H.wing.a, H.wing.b0], [H.wing.a, H.wing.b1], G, 8.05, BRICK, 'brick', SEAM),
    ...([-1, 1] as const).map((j) => hull(EAVES, ...[H.wing.a - 0.4, H.wing.a - 0.33].flatMap((a): P3[] => [[a, c + j * G.half, G.foot + 0.02], [a, c, G.y + 0.03], [a, c + j * G.half, G.foot - 0.24], [a, c, G.y - 0.26]]))), ...K.arched(K.lift(W, 0.02), c, 8.45, 0.95, 1.35, { ring: SOFT, sill: STONE, frame: '#a19d92' }),
    ...K.stack(2.6, -6.6, 0.55, 0.8, 10.9, 12.5, '#8a7a5f', '#6f6350', '#77705f', 0),
  ];
};
const porch = (): RoofPart[] => {
  const { b0, b1, top, floor } = H.entry, a = H.wing.a, x = H.south, jamb = (y0: number, y1: number, r0: number, r1: number): RoofPart => hull(BRICK, ...[[y0, r0], [y1, r1]].flatMap(([y, r]): P3[] => [[a, b1, y!], [x, b1, y!], [a, b1 - r!, y!], [x, b1 - r!, y!]]));
  const curve = [[floor, 0.32], [2.0, 0.34], [2.6, 0.42], [3.1, 0.62], [3.5, 0.9]] as const, D = K.west(x, b0, b1), n = 7, rise = floor / n, cheek = (c0: number, c1: number, reach: number): RoofPart[] => [K.course(rect(a - 0.75, c0, a - 0.02, c1), 0, 1.75, 0, BRICK, 'brick', SEAM, { depth: 0.12 }), slab(a - 0.75, c0, a, c1, 0, 1.75, BRICK), hull('#74402f', ...[c0, c1].flatMap((b): P3[] => [[a - 0.7, b, 0], [a - reach, b, 0], [a - reach, b, 0.72], [a - reach + 0.35, b, 0.72], [a - 0.7, b, 1.75]]))];
  return [
    slab(a, b0, x, b1, 0, floor, STONE), slab(a - 0.25, b0 - 0.05, x, b1 + 0.05, top - 0.42, top, STONE), slab(a - 0.45, b0 - 0.2, x + 0.05, b1 + 0.2, top, top + 0.1, '#3d3b39'), hull('#3a3937', ...[b0 - 0.2, b1 + 0.2].flatMap((b): P3[] => [[a - 0.45, b, top + 0.08], [x, b, top + 0.08], [x, b, top + 0.34]])),
    ...curve.slice(1).map(([y1, r1], i) => jamb(curve[i]![0], y1, curve[i]![1], r1)), slab(a, b1 - 0.9, x, b1, 3.5, top - 0.4, BRICK), ...[b0 + 0.12, b1 - 0.5].map((b) => hull(STONE, ...[b, b + 0.34].flatMap((v): P3[] => [[a - 0.04, v, top - 0.4], [a - 0.3, v, top - 0.4], [a - 0.24, v, top - 0.66], [a - 0.04, v, top - 0.82]]))),
    ...K.door(D, -6.35, -5.35, floor, 3.45, { frame: '#6d665a', leaf: '#7d7364', light: 0.45, panes: [[0.2, 0.48, 0.8, 0.94]], knob: 'l' }), ...nearOnly([K.on(D, -6.9, -6.42, floor, 3.3, 0.08, '#7b6f5e')]),
    ...range(n - 1).map((i) => slab(a - 0.3 * (i + 1), b0 + 0.28, a + 0.12, b1 - 0.62, 0, floor - rise * (i + 1), STONE)), ...cheek(b0 - 0.12, b0 + 0.28, 2.3), ...cheek(b1 - 0.62, b1 - 0.22, 2.3), ...nearOnly([hull(IRON, ...[b0 + 0.33, b0 + 0.37].flatMap((b): P3[] => [[a, b, 2.0], [a - 1.9, b, 0.95], [a, b, 2.05], [a - 1.9, b, 1.0]]))]),
    slab(-9.25, -6.55, -8.6, -5.3, 0, 0.1, CONCRETE), K.paving(-10.9, -6.6, -9.4, -5.0, CONCRETE),
  ];
};
const rear = (): void => { const B = K.back(H.south, H.party, H.back); for (const [a, b] of [[-4.6, -3.6], [-1.2, -0.2], [1.2, 2.2]] as const) { K.sash(B, a, b, 1.9, 3.7); K.sash(B, a, b, 5.3, 7.0); } };
rear();

export default {
  osm: NO_568.osm, name: '568 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(H.south, -5.85), width: 0.8, height: 3.2, shape: 'rect' }],
  roofParts: [...walls(), ...roofs(), ...porch(), ...K.joinery()],
} satisfies BuildingProfile;
