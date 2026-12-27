import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { H102, NO_102 } from './kit/baldwin-north-plan.ts';
import { carved, crown, cuts, dots, gable, mainRoof, surround, type Slopes } from './kit/baldwin-north-gables.ts';

const PAINT = '#8d8777', SEAM = '#787162', GREEN = '#273c3a', DEEP = '#0f1c1b', TILES = '#5d6261', LINE = '#44494a', BROWN = '#37291f', DARK = '#332824', SIDING = '#a9a79c', WOOD = '#625a4d', GRAIN = '#3d372e', WALK = '#96928a';
const K = houseKit(NO_102, { brick: PAINT, mortar: SEAM, frame: BROWN, sill: BROWN, surface: 'painted-brick', shade: SEAM });
const { front, back, west, east, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, gable: G, room: R, wing: W, shed: D } = H102, wall = front(a0, a1, b1), S = front(R.a, R.a1, R.b), FLOOR = 0.22;
const main: Slopes = { front: [b1 + 0.34, H102.eave + 0.02], back: [b0 - 0.2, 6.9], ridge: [H102.ridge.b, H102.ridge.y] };

const face = (): RoofPart[] => {
  const parts: RoofPart[] = [];
  for (const [p, q] of [[62.96, 63.64], [65.36, 66.04]] as const) { sash(wall, p, q, 4.42, 6.0, { rail: 0.5, lights: 2 }); parts.push(...crown(wall, p - 0.05, q + 0.05, 6.0, 0.1, BROWN, PAINT, { shade: SEAM }), ...nearOnly([on(wall, p - 0.14, q + 0.14, 4.2, 4.42, 0.12, BROWN)])); }
  sash(wall, 64.24, 64.68, 6.9, 7.58, { frame: WHITE, rail: 0.45, sill: false }); parts.push(surround(wall, 64.24, 64.68, 6.9, 7.58, 0.09, BROWN), ...crown(wall, 64.15, 64.77, 7.58, 0.28, BROWN, false, { out: 0.03 }), ...crown(wall, 64.24, 64.68, 7.56, 0.2, '#c9c9c4', false, { out: 0.06 }), ...nearOnly([on(wall, 64.04, 64.88, 6.74, 6.9, 0.12, BROWN)]));
  const cornice = (p: number, q: number): RoofPart[] => [hull(GREEN, ...[[b1, 6.5], [b1 + 0.14, 6.5], [b1 + 0.34, 6.78], [b1, 6.78]].flatMap(([b, y]): P3[] => [[p, b!, y!], [q, b!, y!]])), hull(DARK, ...[[b1, 6.76], [b1 + 0.38, 6.76], [b1 + 0.38, 6.95], [b1, 6.95]].flatMap(([b, y]): P3[] => [[p, b!, y!], [q, b!, y!]]))];
  return [...parts, ...cornice(a0, 63.72), ...cornice(65.2, a1 + 0.02), ...K.pipe(wall, a1 - 0.14, 0.2, 6.5, DARK), ...nearOnly([on(wall, 64.18, 64.22, 3.9, 6.2, 0.05, '#7f8583'), on(wall, 64.1, 64.32, 6.1, 6.32, 0.14, '#8b8d88'), on(wall, a0 + 0.05, a0 + 0.12, 3.9, 6.5, 0.08, '#8f9594')])];
};
const boards = (): RoofPart[] => {
  const T = K.lift(wall, 0.36), c = T.s(G.a), F = T.F, m = (G.y - G.foot) / G.half, edge: Pt[] = [[0, 1.2], [0.05, 1.24], [0.2, 1.3], [0.34, 1.42], [0.46, 1.6], [0.58, 1.72], [0.66, 1.95], [0.69, 2.2], [0.72, 2.45], [0.75, 2.46], [1.1, 2.46], [G.half - 0.02, 2.46]], rake = (d: number): readonly [number, number, number, number, number, number] => [0, d, G.half - 0.15 - d * 0.35, d + m * (G.half - 0.15 - d * 0.35), 0.025, 0.025];
  return [
    ...K.barge(G.a - G.half - 0.02, G.a + G.half + 0.02, G.foot - 0.02, [G.a, G.y + 0.01], b1 + 0.42, GREEN, 0.18, 0.1), ...carved(F, c, G, 0.12, edge, -0.03, 0.01, GREEN), F.solid([[c - 0.05, G.y - 1.26], [c + 0.05, G.y - 1.26], [c + 0.09, G.y - 0.2], [c - 0.09, G.y - 0.2]], 0, 0.06, GREEN),
    ...cuts(F, c, G.y, [rake(0.28), rake(0.42), [0.13, 0.78, 0.2, 0.86, 0.02, 0.07], [0.2, 0.86, 0.13, 0.98, 0.07, 0.03], [0.24, 0.96, 0.29, 1.02, 0.03, 0.02], [0.48, 1.42, 0.55, 1.54, 0.02, 0.05], [0.13, 1.1, 0.29, 1.1, 0.012, 0.012], [0.21, 1.02, 0.21, 1.18, 0.012, 0.012], [0.02, 0.72, 0.02, 1.2, 0.012, 0.012]], DEEP, 0.016), ...dots(F, c, G.y, [[0.17, 1.06, 0.024], [0.25, 1.06, 0.024], [0.17, 1.14, 0.024], [0.25, 1.14, 0.024], [0.6, 1.62, 0.035]], DEEP, 0.018),
  ];
};
const roofs = (): RoofPart[] => {
  const c = (W.a0 + W.a1) / 2;
  return [
    ...mainRoof(K, a0, a1, main, TILES, LINE, [G.a - G.half, G.a + G.half, b1 - 0.1]), ...gable(K, G, b1, H102.eave - 0.15, [a0, a1], main, TILES, LINE, 0.36, 0.13), ...boards(), ...K.stack(67.2, 0.9, 0.5, 0.5, 8.4, 10.95, '#8a5a40', '#a08672', '#7c4f38', 1),
    ...([a0, a1] as const).map((a, i) => { const [p, q] = i ? [a - 0.16, a - 0.01] : [a + 0.01, a + 0.16]; return hull('#77756c', ...[p, q].flatMap((v): P3[] => [[v, b1, 6.7], [v, b1 + 0.3, 6.85], [v, H102.ridge.b, 9.5], [v, b0, 6.75], [v, b0, 6.6]])); }),
    ...K.pitched('b', c, W.a0 - 0.18, W.a1 + 0.18, W.b - 0.2, b0 + 0.5, W.ridge, W.eave + 0.02, TILES, LINE, { thick: 0.14, pitch: 0.19 }), hull(PAINT, ...[W.b, W.b + 0.15].flatMap((v): P3[] => [[W.a0, v, W.eave - 0.1], [W.a1, v, W.eave - 0.1], [c, v, W.ridge - 0.16]])), hull(TILES, ...[D.a0 - 0.08, D.a1 + 0.08].flatMap((a): P3[] => [[a, D.b - 0.12, D.top], [a, W.b, D.top], [a, W.b, D.top + 0.45], [a, D.b - 0.12, D.top + 0.07]])),
  ];
};
const room = (): RoofPart[] => {
  const y0 = 0.98, y1 = 2.68, p = 64.6, q = 66.76, inner = front(R.open, R.a, b1), w = west(R.a0, 3.75, R.b), roof: P3[] = [[R.a0 - 0.05, b1 - 0.02, 3.98], [R.a1 + 0.08, b1 - 0.02, 3.98], [R.a1 + 0.08, R.b + 0.1, 3.76], [R.a0 - 0.05, R.b + 0.1, 3.76]], E = east(R.a1, 3.75, R.b);
  sash(S, p, p + 0.56, y0, y1, { rail: 0, sill: false }); sash(S, p + 0.62, q - 0.62, y0 + 0.44, y1, { rail: 0, sill: false }); sash(S, p + 0.62, q - 0.62, y0, y0 + 0.38, { rail: 0, lights: 2, sill: false }); sash(S, q - 0.56, q, y0, y1, { rail: 0, sill: false });
  return [
    surround(S, p, q, y0, y1, 0.08, BROWN, 0.02), on(S, p - 0.12, q + 0.12, y0 - 0.22, y0, 0.13, BROWN), slab(R.a0, b1 - 0.2, R.a1, R.b, 3.26, 3.6, PAINT), hull('#3a3532', ...roof, ...roof.map(([a, b]): P3 => [a, b, 3.6])), K.gutter(R.a0 - 0.05, R.a1 + 0.08, R.b + 0.1, 3.72, DARK), ...nearOnly([on(front(R.a0, R.a1, R.b), R.a0, R.a1, 3.24, 3.28, 0.02, SEAM), on(front(R.a0 - 0.05, R.a1 + 0.08, R.b + 0.1), R.a0 - 0.05, R.a1 + 0.08, 3.74, 3.78, 0.02, '#b7b5ad')]),
    course([[R.a0, 3.7], [R.a0, R.b - 0.03]], 0.05, 3.55, 0.03, SIDING, 'siding'), ...K.pipe(E, R.b - 0.12, 0.1, 3.5, DARK), sideDoor(),
    slab(R.open - 0.02, b1 - 0.1, R.a + 0.02, R.b + 0.05, 0, FLOOR, CONCRETE), slab(R.open, R.b, R.a, R.b + 0.4, 0, FLOOR / 2, CONCRETE), slab(R.open, b1, R.a, R.b, 3.2, 3.27, '#aca99d'),
    ...K.door(inner, 63.0, 63.98, FLOOR, 2.98, { frame: '#bfbdb3', leaf: '#c4c3ba', light: 0.56, knob: 'r' }), ...nearOnly([...range(4).map((i) => { const s = inner.s(63.49), t = (Math.PI * (i + 0.5)) / 4; return inner.F.solid([[s, 1.92], [s + 0.24 * Math.cos(t - 0.3), 1.92 + 0.22 * Math.sin(t - 0.3)], [s + 0.24 * Math.cos(t + 0.3), 1.92 + 0.22 * Math.sin(t + 0.3)]], 0.05, 0.1, GLASS); }), on(inner, 63.32, 63.66, 2.46, 2.66, 0.12, '#4b201c')]),
  ];
};
const sideDoor = (): RoofPart => { const I = K.west(R.a, b1, R.b); return on(I, 4.5, 4.8, 1.25, 1.7, 0.14, '#9a9c97'); };
const rear = (): RoofPart[] => {
  const N = back(W.a0, W.a1, W.b), w = west(W.a0, W.b, b0), E = east(W.a1, W.b, b0), M = back(D.a0, D.a1, D.b);
  for (const b of [-13, -9.6]) { sash(w, b - 0.4, b + 0.4, 3.9, 5.2, { frame: WHITE }); sash(E, b - 0.4, b + 0.4, 3.9, 5.2, { frame: WHITE }); sash(E, b - 0.4, b + 0.4, 1.1, 2.5, { frame: WHITE }); } sash(N, 64.2, 65.1, 4.0, 5.3, { frame: WHITE }); sash(N, 62.7, 63.5, 1.1, 2.4, { frame: WHITE }); sash(w, -11.6, -10.8, 1.1, 2.4, { frame: WHITE });
  return K.door(M, 64.5, 65.4, 0.02, 2.05, { frame: WHITE, leaf: '#7a7365' });
};
const yard = (): RoofPart[] => {
  const F = front(R.a0, R.a1, R.b).F;
  return [K.paving(61.95, 6.0, 66.7, 8.9, WALK), ...K.boards([62.9, 9.1], [66.6, 9.1], 1.15, WOOD, GRAIN), ...K.boards([66.7, 9.05], [66.7, 5.7], 1.15, WOOD, GRAIN),
    ...nearOnly(painted(F, [stroke([0.12, 0.5, 0.36, 0.56, 0.2, 0.14]), stroke([0.2, 0.72, 0.4, 0.7, 0.1, 0.06])], '#8c4a3c', 0.012)),
    ...([[64.9, 6.0, '#2f4a78'], [65.6, 6.0, '#2b2d30'], [66.25, 6.05, '#2b2d30']] as const).flatMap(([a, b, c]) => [hull(c, ...[[0.2, 0.06], [0.27, 0.92]].flatMap(([r, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [a + u! * r!, b + v! * r!, y!]))), slab(a - 0.3, b - 0.29, a + 0.3, b + 0.32, 0.92, 1.0, c)])];
};

export default {
  osm: NO_102.osm, name: '102 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: GREEN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(63.49, b1), width: 0.8, height: 2.8, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...room(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
