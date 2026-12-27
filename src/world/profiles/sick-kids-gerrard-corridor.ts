import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, houseKit, letters, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { band, ribbon, sheet } from './kit/elm-street-pieces.ts';
import { BEDS, NO_SK, SK } from './kit/gerrard-south-plan.ts';

const GREEN = '#4b7f72', DEEP = '#2c4f47', FRAME = '#315a50', SKY = '#7f97a0', DARK = '#1f2b28', BRICK = '#ab7b5b', JOINT = '#a08671', STRIPE = '#b4aa9d', STONE = '#aca294', SMOKE = '#3d5650', EARTH = '#5a4f42', PALE = '#d5d4ce', RED = '#a83030', OLD = '#7d6857', TEAL = '#3f8d8b', BARS = '#2b2d2f';
const K = houseKit(NO_SK, { brick: BRICK, mortar: JOINT, frame: FRAME, sill: false }), { hull, slab } = K, { a1, face, open, glass, top } = SK, L = SK.porch;

const N = K.back(0, a1, 0), on = (p: number, q: number, y0: number, y1: number, out: number, colour: string, from?: number): RoofPart => K.on(N, p, q, y0, y1, out, colour, from);
const span = (S: Side, p: number, q: number): [number, number] => { const s = S.s(p), t = S.s(q); return s < t ? [s, t] : [t, s]; };

const corridor = (): RoofPart[] => {
  const F = K.back(2.9, 73.9, face), length = F.F.length;
  return [
    band(F, 0, length, open, glass, 0.06, GREEN, { surface: 'panel', mortar: '#3d6c61' }), sheet(F, 0, length, glass, top - 0.2, { w: 2.02, h: 0.92, every: 2.13, floor: 1.0, sill: 0.03 }, SKY), band(F, 0, length, top - 0.22, top + 0.05, 0.14, DEEP), band(F, 0, length, glass - 0.06, glass + 0.03, 0.12, FRAME),
    ...([[[2.9, face], [0.9, -2.3], [0.1, -1.1], [0, 0]], [[a1, 0], [76.7, -1.3], [75.9, -2.4], [73.9, face]]] as const).flatMap((p) => [K.course(p, open, glass, 0.06, GREEN, 'panel', '#3d6c61'), K.course(p, glass, top - 0.2, 0.07, SKY), K.course(p, top - 0.22, top + 0.05, 0.14, DEEP)]),
    slab(0.9, face + 0.1, 75.9, 0, open - 0.06, open + 0.02, '#38564f'), ...nearOnly(range(17).map((i) => slab(3 + i * 4.4, face + 0.15, 3.12 + i * 4.4, 0, open - 0.1, open, DEEP))),
  ];
};
const wall = (): RoofPart[] => {
  const brick: [number, number][] = [[0, 6.5], [16.5, 41.7], [53, 60.2], [60.2, 69.3], [75, a1]], stripes = [2.95, 3.75, 4.55, 5.35];
  return [
    ...brick.map(([p, q]) => band(N, ...span(N, p, q), 0, 6.9, 0.1, BRICK, { surface: 'brick', mortar: JOINT })), ...brick.map(([p, q]) => on(p, q, 0, 2.05, 0.18, STONE)), ...brick.flatMap(([p, q]) => stripes.map((y) => on(p, q, y, y + 0.24, 0.12, STRIPE))), on(0, a1, 6.1, 6.45, 0.22, STRIPE), on(0, a1, 6.45, open, 0.06, DARK), ...[[17, 24], [34, 41], [53.2, 62]].map(([p, q]) => on(p!, q!, 6.45, open - 0.1, 0.1, BRICK)),
    ...nearOnly(range(18).map((i) => on(0.4 + i * 4.3, 0.5 + i * 4.3, 6.45, open, 0.1, FRAME))),
    ...([[9.8, 16.5, 'AMBULANCE ENTRANCE', RED], [41.7, 50.4, 'AMBULANCE EXIT', '#7f8588']] as const).flatMap(([p, q, text, colour]) => [on(p, q, 0, 6.1, 0.03, '#17191a'), on(p, q, 4.3, 4.95, 0.75, PALE), on(p + 1, q - 1, 5.0, 5.55, 0.55, colour), ...letters(N.F, N.s((p + q) / 2), 5.12, 0.3, text, PALE, 0.58, q - p - 2.4), on(p + 0.3, q - 0.3, 3.85, 4.2, 0.2, '#2a2c2c'), ...nearOnly([0.25, 0.7].map((u) => on(p + (q - p) * u, p + (q - p) * u + 0.3, 3.1, 3.3, 0.08, '#e8e0c0')))]),
    ...([[6.5, 9.0, 9.4], [51.2, 53, 50.8]] as const).flatMap(([p, q, c]) => [on(p, q, 0, 6.1, 0.03, '#1d2021'), on(p, q, 4.4, 6.1, 0.14, STONE), ...nearOnly(range(Math.round((q - p) / 0.16)).map((i) => on(p + i * 0.16, p + 0.04 + i * 0.16, 0.1, 4.4, 0.12, BARS))), hull(STONE, ...[0, 6.1].flatMap((y) => disc(c, -0.35, 0.36, 10).map(([a, b]): P3 => [a, b, y]))), hull(STONE, ...[[0, 0.5], [0.9, 0.4]].flatMap(([y, r]) => disc(c, -0.35, r!, 8).map(([a, b]): P3 => [a, b, y!])))]),
    slab(61.5, -0.9, 69.1, 0, 0, 5.75, BRICK), band(K.back(61.5, 69.1, -0.9), 0, 7.6, 0, 5.75, 0.05, BRICK, { surface: 'brick', mortar: JOINT }), slab(61.4, -1.02, 69.2, 0, 5.75, 6.5, STRIPE), slab(61.42, -0.98, 65.6, 0, 0, 2.05, STONE), slab(68.4, -0.98, 69.18, 0, 0, 2.05, STONE), ...stripes.slice(0, 3).map((y) => slab(61.45, -0.97, 69.15, 0, y, y + 0.24, STRIPE)),
    slab(65.7, -1.0, 68.3, 0, 0, 2.75, DARK), ...[65.85, 67.05].map((a) => slab(a, -1.03, a + 1.1, 0, 0.05, 2.6, DEEP)), ...[66.05, 67.25].map((a) => slab(a, -1.045, a + 0.7, 0, 1.1, 2.4, '#8b9087')), on(69.4, 75, 0, 2.05, 0.2, STONE), ribbon(N, ...span(N, 69.4, 75), 2.1, 5.5, 5, FRAME, SMOKE), on(69.4, 75, 3.75, 3.85, 0.22, FRAME), on(69.4, 75, 5.5, 6.1, 0.2, STRIPE), on(60.3, 61.4, 2.3, 4.9, 0.13, '#1d2021'),
    slab(25.7, -1.05, 33.6, 0, 0, 1.95, STONE), slab(25.8, -0.98, 33.5, 0, 1.95, 3.7, DEEP), ribbon(K.back(25.8, 33.5, -1.0), 0, 7.7, 1.95, 3.7, 6, FRAME, SMOKE, 0.06), hull(SKY, ...[25.8, 33.5].flatMap((a): P3[] => [[a, -1.0, 3.7], [a, -0.72, 4.35], [a, -0.1, 4.7], [a, 0, 3.7]])), ...nearOnly(range(7).map((i) => hull(FRAME, ...[25.8, 25.87].flatMap((d): P3[] => { const a = d + i * 1.27; return [[a, -1.03, 3.7], [a, -0.75, 4.38], [a, -0.1, 4.74], [a, 0, 3.7]]; })))),
    ...[[0, 5.4, BRICK, 0], [0, 1.95, STONE, 0.06], ...stripes.slice(0, 3).map((y) => [y, y + 0.24, STRIPE, 0.03]), [5.4, 6.3, STRIPE, 0.05]].map(([y0, y1, colour, t]) => hull(colour as string, ...[y0 as number, y1 as number].flatMap((y): P3[] => [[25.6, 0, y], [25.6, -1.3 - (t as number), y], [21, -1.3 - (t as number), y], [19.9, -1.0 - (t as number), y], [19.2 - (t as number), -0.4, y], [19.1 - (t as number), 0, y]]))),
    hull(SKY, [19.2, 0, 6.3], [19.4, -0.5, 6.3], [21, -1.2, 6.3], [22.6, -1.2, 6.3], [22.6, 0, 6.3], [19.8, 0, 7.1], [21.2, -0.7, 7.1], [22.6, -0.7, 7.1], [22.6, 0, 7.1]), slab(23.8, -1.4, 25, 0, 0.0, 2.6, FRAME), slab(24, -1.42, 24.8, 0, 0.9, 2.4, '#7f8a83'),
  ];
};
const beds = (): RoofPart[] => BEDS.flatMap(([p, q], k) => [slab(p, -3.3, q, -2.95, 0, 0.42, STONE), slab(p, -2.95, q, -1.35, 0, SK.bed, EARTH), ...range(Math.floor((q - p) / 3.6)).flatMap((i) => { const a = p + 1.4 + i * 3.6; return a > 65 && a < 69 ? [] : shrub(K, a, -2.1, 0.5 + ((i + k) % 3) * 0.1, 0.8 + ((i * 7 + k) % 5) * 0.16, 1700 + k * 20 + i, ['#6f5b43', '#7f6a4c', '#5f6a3c']); })]);

const porch = (): RoofPart[] => {
  const W = K.west(L.a0, L.b0, L.b1), d0 = L.b0 + 1.55, d1 = L.b1 - 0.35;
  return [
    ...[W, K.back(L.a0, L.a1, L.b0), K.front(L.a0, L.a1, L.b1)].map((S) => band(S, 0, S.F.length, 0, L.top, 0.05, OLD, { surface: 'brick', mortar: '#8f8273' })), slab(L.a0 - 0.3, L.b0 - 0.25, L.a1, L.b1 + 0.25, L.top, L.top + 0.16, DARK), slab(L.a0 - 0.36, L.b0 - 0.31, L.a1, L.b1 + 0.31, L.top + 0.16, L.top + 0.5, TEAL),
    K.on(W, d0, d1, 0.02, 2.42, 0.1, '#b9b6ab'), ...range(3).map((i) => { const w = (d1 - d0 - 0.2) / 3, p = d0 + 0.1 + i * w; return K.on(W, p + 0.07, p + w - 0.07, i ? 0.35 : 0.12, 2.28, 0.12, i ? '#66767b' : '#3b4447'); }), ...nearOnly([-0.12, 0.12].map((d) => K.on(W, d0 + 0.1 + ((d1 - d0 - 0.2) * 2) / 3 + d - 0.02, d0 + 0.1 + ((d1 - d0 - 0.2) * 2) / 3 + d + 0.02, 0.9, 1.4, 0.19, '#777777'))), K.on(W, L.b0, L.b1, 0, 0.05, 0.5, '#b89a3e'),
  ];
};

export default {
  osm: NO_SK.osm, name: 'Hospital for Sick Children, Gerrard Street corridor', style: 'blank', wall: GREEN, roof: '#6d7672', trim: FRAME, doors: [{ wall: K.ab(L.a0, 13), width: 1.8, height: 2.3, shape: 'rect' }],
  roofParts: [...corridor(), ...wall(), ...beds(), ...porch()],
} satisfies BuildingProfile;
