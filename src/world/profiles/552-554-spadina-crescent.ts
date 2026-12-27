import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, dentils } from './kit/baldwin-north-end.ts';
import { gable, turned } from './kit/baldwin-north-gables.ts';
import { bar, GLASS, houseKit, IRON, nearOnly, range, ringStones, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { cutRoof, fan, FLAT, lit, sideGable, verge } from './kit/spadina-crescent-pieces.ts';
import { BAY_552 as BAY, NO_552, PORCH_552 as P2, PORCH_554 as P4, T552 as T } from './kit/spadina-crescent-plan.ts';

const BRICK = '#8b4632', SEAM = '#7d5343', SOFT = '#96503a', ROCK = '#71665a', JOINT = '#4e463d', BLUE = '#5f6a76', TRIM = '#7f8a94', TILES = '#4c4d50', LINE = '#3a3b3e', WOOD = '#3b3431', DARK = '#2c2a29', RED = '#7a4334';
const look = { brick: BRICK, mortar: SEAM, frame: DARK, sill: false as const, shade: '#3d231b' }, K = houseKit(NO_552, look), Kg = houseKit(NO_552, { ...look, brick: BLUE, mortar: '#4a535d', surface: 'fishscale', frame: TRIM }), { slab, hull } = K, free = (S: Side): Side => ({ F: S.F, s: (x) => x });
const near = free(K.side(BAY[0]!, BAY[1]!)), mid = K.side(BAY[1]!, BAY[2]!), far = free(K.side(BAY[2]!, BAY[3]!)), L = K.front(T.a0, T.party, T.left), R = K.front(T.party, T.a1, T.right), rock = (path: readonly AB[], y0: number, y1: number, out = 0.02): RoofPart => K.course(path, y0, y1, out, ROCK, 'rough-stone', JOINT);
const over = (P: typeof P2, b: number, y: number): RoofPart[] => [slab(P.a0 - 0.04, P.b - 0.04, P.a1 + 0.04, b - 0.02, y, T.eave - 0.1, BRICK), K.course([[P.a0 - 0.02, b], [P.a1 + 0.02, b]], y, T.eave - 0.05, 0, BRICK, 'brick', SEAM, { depth: 0.2 })];

const south = (): RoofPart[] => {
  const g = T.gable, w: [number, number] = [-6.3, 0.42], face = 0.6, y0 = 7.92, S = { front: [T.roof.eaves[3], T.roof.y0], ridge: [T.roof.deck[3], T.roof.y1], back: [T.roof.deck[1], T.roof.y1 - 1] } as const, GF = Kg.front(w[0], w[1], face), string = [[T.a0, 0], [BAY[0]![0], 0], ...BAY.slice(1), [T.party, 0]] as AB[];
  for (const [p, q] of [[-4.5, -3.92], [-1.98, -1.4]] as const) Kg.sash(GF, p, q, 8.75, 9.7, { frame: '#4a525b' });
  return [
    rock([[T.a0, 0], [P2.a0, 0]], 0, 3.72), rock([...BAY], 0, 3.72), K.course(BAY, 3.6, 3.78, 0.08, ROCK, 'rough-stone', JOINT), K.course([[P2.a0 - 0.1, 0], [P2.a1 + 0.1, 0]], 3.2, 3.62, 0.05, '#776b5f'), K.course(BAY, 1.05, 1.2, 0.09, '#776b5f'), ...over(P2, 0, 3.3), K.course(string, 4.95, 5.08, 0.07, '#6e5a4d'),
    ...lit(K, mid, -2.95, -1.25, 1.3, 3.5, 2.95, '#9a988f', { t: '#776b5f' }), ...[near, far].flatMap((s) => [...lit(K, s, ...about(s, 0.24), 1.3, 3.0, 2.6, DARK), ...lit(K, s, ...about(s, 0.24), 5.2, 6.75, 6.2, DARK)]),
    ...fan(mid, -1.95, 5.2, 1.65, 6.3, 0.72, { frame: DARK, ring: SOFT, deep: 0.36 }), bar(mid.F, mid.s(-2.85), mid.s(-1.05), 6.24, 6.38, 0.12, '#6e5a4d'), ...K.arched(L, -5.1, 5.15, 0.72, 1.75, { ring: SOFT, sill: '#6e5a4d', frame: DARK }),
    ...K.door(K.front(P2.a0, P2.a1, P2.b), P2.a0 + 0.08, P2.a1 - 0.08, T.floor, 3.15, { frame: WOOD, leaf: '#4a3027', light: 0.45, panes: [[0.2, 0.45, 0.8, 0.9]], knob: 'r' }), slab(P2.a0, P2.b, P2.a1, 0.02, 0, T.floor, RED), ...K.flight(P2.a0 + 0.02, P2.a1 - 0.02, 0.02, T.floor, 6, 0.28, RED, '#8a5446'),
    hull(BLUE, ...[-3.4, face - 0.03].flatMap((b): P3[] => w.flatMap((a): P3[] => [[a, b, y0], [a, b, 8.98]]))), slab(w[0] - 0.05, -0.1, w[1] + 0.05, face + 0.07, y0 - 0.17, y0, TRIM), ...dentils(GF, w[0], w[1], y0 - 0.26, y0 - 0.17, TRIM, 0.13, 0.03), ...nearOnly(range(12).map((i) => slab(-6.2 + i * 0.57, 0, -6.06 + i * 0.57, face - 0.04, y0 - 0.42, y0 - 0.17, TRIM))),
    ...gable(Kg, { a: g.a, half: g.half, y: g.y, foot: g.foot }, face, y0, w, S, TILES, LINE, 0.36), ...verge(K, g.a, g.half + 0.05, g.foot, g.y, face + 0.42, face, TRIM, 0.4, '#6c7680'), ...([-1, 1] as const).map((k) => slab(g.a + k * (g.half - 0.1) - 0.2, face - 0.1, g.a + k * (g.half - 0.1) + 0.2, face + 0.42, g.foot - 0.38, g.foot - 0.06, TRIM)), ...w.map((a) => slab(a - 0.05, face - 0.12, a + 0.05, face + 0.04, y0, 8.95, TRIM)),
    ...fan(GF, g.a, 8.75, 1.22, 9.7, 0.61, { frame: TRIM, ring: TRIM, deep: 0.18 }),
  ];
};
const north = (): RoofPart[] => {
  const b = T.right, c = (P4.a0 + P4.a1) / 2, s = R.s(c), w = P4.a1 - P4.a0, spring = 2.62, oriel: AB[] = [[1.5, b], [2.15, 0.12], [3.95, 0.12], [4.6, b]], at = (y: number, g: number): P3[] => oriel.map(([a, v], i): P3 => [a + (i < 2 ? -g : g), i % 3 ? v + g : v - 0.1, y]), O = [free(K.side(oriel[0]!, oriel[1]!)), K.side(oriel[1]!, oriel[2]!), free(K.side(oriel[2]!, oriel[3]!))] as const;
  const t = T.turret, m: AB = [(t.a0 + t.a1) / 2, (t.b0 + t.b1) / 2], U = K.front(t.a0, t.a1, t.b1), ring = (r: number, y: number): P3[] => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]): P3 => [m[0] + i * r, m[1] + j * r, y]), bell = [[2.02, 10.22], [2.0, 10.34], [1.42, 10.68], [0.92, 11.12], [0.5, 11.62], [0.2, 12.15]] as const;
  for (const [p, q] of [[2.25, 3.0], [3.28, 4.03]] as const) K.sash(U, p, q, 8.4, 9.6, { frame: '#6a5f55', rail: 0.5 });
  O.forEach((S, i) => { if (i === 1) K.sash(S, 2.32, 3.78, 5.0, 6.6, { frame: WOOD, rail: 0.68 }); else K.sash(S, ...about(S, 0.26), 5.0, 6.6, { frame: WOOD, rail: 0.5 }); });
  const jambs: RoofPart[] = ([[P4.a0, 1], [P4.a1, -1]] as const).flatMap(([a, k]) => range(4).map((i) => { const x = (u: number): number => a + k * (w / 2) * (1 - Math.cos(u)), z = (u: number): number => spring + (w / 2) * Math.sin(u), u0 = (i * Math.PI) / 8, u1 = ((i + 1) * Math.PI) / 8, top = spring + w / 2 + 0.03; return hull(BRICK, ...[b - 0.28, b - 0.01].flatMap((v): P3[] => [[x(u0), v, z(u0)], [x(u1), v, z(u1)], [x(u0), v, top], [x(u1), v, top]])); }));
  return [
    ...([[T.party, 0.7, 2.62, 0], [2.5, P4.a0, 2.62, 0], [P4.a1, T.a1, 2.62, 0], [0.7, 2.5, 1.12, 0]] as const).map(([a0, a1, y]) => rock([[a0, b], [a1, b]], 0, y)), K.course([[0.62, b], [2.58, b]], 0.98, 1.13, 0.08, '#776b5f'), K.course([[T.a1, b], [T.a1, -3.2]], 0, 2.62, 0.02, ROCK, 'rough-stone', JOINT),
    ...fan(R, 1.6, 1.13, 1.74, 2.5, 0.85, { frame: '#4a2f26', ring: SOFT, deep: 0.55 }), ...nearOnly([...ringStones(R.F, R.s(1.6), 2.88, 2.55, '#5d2f24', { deep: 0.07, out: 0.075, k: 12, t0: 0 }), ...ringStones(R.F, s, w + 1.1, spring, '#5d2f24', { deep: 0.07, out: 0.075, k: 12, t0: 0 })]), ...ringStones(R.F, s, w, spring, SOFT, { deep: 0.52, out: 0.03, k: 11, t0: -0.02 }), ...jambs, ...over(P4, b, spring + w / 2),
    ...K.door(K.front(P4.a0, P4.a1, P4.b), c - 0.55, c + 0.55, T.floor, 3.15, { frame: WOOD, leaf: '#3a2620', light: 0.4, panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }), slab(P4.a0, P4.b, P4.a1, b + 0.02, 0, T.floor, RED), ...K.flight(P4.a0 + 0.05, P4.a1 - 0.05, b + 0.02, T.floor, 6, 0.29, RED, '#96594a'), hull(ROCK, ...[5.42, 5.78].flatMap((a): P3[] => [[a, b, 0], [a, 0.85, 0], [a, 0.85, 0.45], [a, b, 1.35]])),
    ...nearOnly([P4.a0 + 0.12, P4.a1 - 0.08].flatMap((a): RoofPart[] => [hull(IRON, ...[a - 0.02, a + 0.02].flatMap((v): P3[] => [[v, b, T.floor + 0.88], [v, 0.85, 0.98], [v, b, T.floor + 0.93], [v, 0.85, 1.03]])), slab(a - 0.02, 0.8, a + 0.02, 0.85, 0, 1.0, IRON)])), K.course([[T.party, b], [T.a1, b]], 4.62, 4.75, 0.06, '#6e4a3c'),
    hull(WOOD, ...at(4.42, 0.02), ...at(6.85, 0.02)), hull(WOOD, ...at(4.82, 0.07), ...at(4.95, 0.07)), hull(WOOD, ...at(6.75, 0.12), ...at(6.95, 0.12)), hull('#2f2a28', ...at(4.42, -0.02), ...at(4.2, -0.3)),
    ...nearOnly(([[2.3, 3.8]] as const).map(([p, q]) => K.on(O[1], p, q, 4.52, 4.78, 0.05, '#4a413c'))),
    K.block4(t.a0, t.b0, t.a1, t.b1, t.y0 - 0.3, t.y1 - 0.25, '#4a4a4b', 'shingle', '#333436'), hull('#4a4a4b', ...([[0, 7.75], [0.18, 7.95]] as const).flatMap(([g, y], i): P3[] => [[t.a0 - 0.18 + g, t.b1 + 0.22 - g, y + i * 0.35], [t.a1 + 0.18 - g, t.b1 + 0.22 - g, y + i * 0.35], [t.a0 - 0.18 + g, t.b1 - 1, y + i * 0.35], [t.a1 + 0.18 - g, t.b1 - 1, y + i * 0.35]])), hull(DARK, ...ring(1.99, 10.12), ...ring(1.99, 10.24)),
    ...bell.slice(1).map(([r, y], i) => hull(TILES, ...ring(bell[i]![0], bell[i]![1]), ...ring(r, y))), ...turned(K, m[0], m[1], [[12.1, 0.26], [12.35, 0.3], [12.42, 0.16], [12.62, 0.2], [12.75, 0.1], [12.95, 0.12], [13.05, 0.02]], RED), K.gutter(t.a1, T.a1 + 0.3, T.roof.eaves[3], T.roof.y0 + 0.02, DARK), ...K.pipe(R, T.a1 - 0.12, 0.3, 8.5, DARK, 0.35), ...K.pipe(R, T.party + 0.14, 0.3, 8.5, DARK, 0.35),
  ];
};
const roofs = (): RoofPart[] => {
  const C = T.roof, W = T.side, g = T.wing, lie = (t: number, b: number, up: number): P3 => [C.eaves[0] + (C.deck[0] - C.eaves[0]) * t, b, C.y0 + (C.y1 - C.y0) * t + up];
  return [
    ...cutRoof(K, C, TILES, LINE), ...sideGable(K, 1, { a: W.a, b0: W.b0, b1: W.b1, eave: W.eave, ridge: W.ridge, in: 3 }, TILES, LINE, DARK, BRICK, SEAM), ...sideGable(K, -1, { a: -6.75, b0: W.b0, b1: W.b1, eave: W.eave, ridge: W.ridge, in: -2.5 }, TILES, LINE, DARK, BRICK, SEAM), ...K.stack(1.3, -5.5, 0.6, 1.0, 11.6, 13.7, '#9d968a', '#7f786c', '#8a8377', 2),
    ...range(3).map((i) => hull('#1f2733', ...[0.12, 0.05].flatMap((u): P3[] => [lie(0.2, -10.6 + i * 1.75, u), lie(0.2, -8.95 + i * 1.75, u), lie(0.78, -10.6 + i * 1.75, u), lie(0.78, -8.95 + i * 1.75, u)]))), slab(g.a0 - 0.1, g.b - 0.1, g.a1 + 0.1, T.back, g.top - 0.05, g.top + 0.12, FLAT),
  ];
};
const yard = (): RoofPart[] => {
  const g = T.wing, B = K.back(g.a0, g.a1, g.b), q = { rail: 0.5, sill: ROCK, frame: '#8a8880' };
  for (const y of [1.3, 4.4, 7.1]) for (const a of [-4.2, -0.5, 3.2]) K.sash(B, a - 0.5, a + 0.5, y, y + 1.6, q);
  for (const y of [1.5, 5.2]) { K.sash(K.east(T.a1, -11, T.right), -7.5, -6.6, y, y + 1.6, q); K.sash(K.west(T.a0, -11, T.left), -7.5, -6.6, y, y + 1.6, q); }
  return [
    K.paving(3.9, 4.0, 5.6, 5.4, '#8f8a80'), K.bed(-2.6, 5.35), ...shrub(K, -2.9, 5.3, 0.45, 0.6, 551), ...shrub(K, -2.2, 5.4, 0.4, 0.5, 552), slab(3.8, 0.85, 5.5, 4.0, 0, 0.05, '#8f8a80'), ...([[-3.6, 1.75, 0.55, 0.95], [-2.3, 1.8, 0.6, 1.05], [-0.9, 1.75, 0.55, 0.95], [0.6, 0.5, 0.6, 1.0], [1.7, 0.55, 0.65, 1.15], [2.75, 0.5, 0.6, 1.0]] as const).flatMap(([a, b, r, h], i) => shrub(K, a, b, r, h, 540 + i)),
    ...K.fence([[-3.9, 6.0, 0], [3.5, 6.0, 0]], 0.85, IRON, { pitch: 0.16, width: 0.02, thick: 0.02 }), ...dustbin(K, -5.6, 2.2, '#26364a'), ...dustbin(K, 5.95, 1.6, '#2c2f33'), ...houseNumber(K.front(5.55, 6.1, T.right + 0.05).F, 0.28, 2.0, 0.15, '554', '#2a2622', 0.012, 0.18), ...houseNumber(K.front(-5.95, -5.5, 0.05).F, 0.22, 2.0, 0.15, '552', '#2a2622', 0.012, 0.18),
  ];
};

export default {
  osm: NO_552.osm, name: '552-554 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: TILES, trim: ROCK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab((P2.a0 + P2.a1) / 2, P2.b), width: 0.85, height: 3.0, shape: 'rect' }, { wall: K.ab((P4.a0 + P4.a1) / 2, P4.b), width: 0.95, height: 3.0, shape: 'rect' }],
  roofParts: [...south(), ...north(), ...roofs(), ...yard(), ...K.joinery(), ...Kg.joinery()],
} satisfies BuildingProfile;
