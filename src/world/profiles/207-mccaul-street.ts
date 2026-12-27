import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, houseKit, letters, nearOnly, range, roundWindow, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { H7, NO_207 } from './kit/orde-murray-plan.ts';

const RED = '#8c4a39', JOINT = '#784033', OLIVE = '#858a68', LIGHT = '#a3a786', BUFF = '#b39f74', TILES = '#45484c', LINE = '#36393d', SHINGLE = '#2f3236', STEP = '#7a7466', WHITE = '#c6c5ba', BOARD = '#39434a', HEDGE = ['#3f5230', '#4c6138', '#334427'] as const;
const K = houseKit(NO_207, { brick: RED, mortar: JOINT, frame: OLIVE, sill: OLIVE }), { slab, hull } = K, { b0, b1, a1, eave, ridge, wing, shed } = H7;
const W = K.west(0, b0, b1), N = K.back(0, a1, b0), S = K.front(0, a1, b1), up = (ridge.y - eave) / (ridge.b - b0);

const hood = (F: Side, c: number, w: number, y: number): RoofPart[] => { const s = F.s(c), n = 9, r = w * 0.86, at = (i: number): number => (Math.PI / 2) + ((n / 2 - i) * 1.42) / n; return nearOnly(range(n).map((i) => F.F.solid([[r, at(i)], [r + 0.3, at(i)], [r + 0.3, at(i + 1) + 0.012], [r, at(i + 1) + 0.012]].map(([q, t]): [number, number] => [s + q! * Math.cos(t!), y - r * 0.72 + q! * Math.sin(t!)]), 0, 0.06, i % 2 ? BUFF : '#a8946a'))); };
const front = (): RoofPart[] => {
  K.sash(W, 1.72, 2.62, 4.72, 6.42, { lights: 1 }); K.sash(W, 5.0, 5.42, 4.72, 6.42); K.sash(W, 5.78, 6.2, 4.72, 6.42);
  const peak = ridge.b, foot = (b: number): number => eave + (ridge.b - Math.abs(b - ridge.b) - b0) * up;
  return [
    ...hood(W, 2.17, 0.95, 6.42), ...hood(W, 5.21, 0.5, 6.42), ...hood(W, 5.99, 0.5, 6.42), slab(-0.05, 5.42, 0.02, 5.78, 4.6, 6.5, LIGHT),
    ...K.rows([0, b0], [0, b1], eave - 0.05, ridge.y - 0.08, 9, (y) => [b0 + (y - eave) / up, b1 - (y - eave) / up], { depth: 0.3 }), ...roundWindow(W.F, W.s(peak), 7.62, 0.68, 0.68, OLIVE, '#4b555c', { out: 0.05, bar: 0.07, k: 8 }), W.F.solid(disc(W.s(peak), 7.96, 0.6, 12), 0, 0.04, BUFF),
    ...([-1, 1] as const).flatMap((k) => [hull(OLIVE, ...[-0.42, -0.02].flatMap((a): P3[] => [[a, peak + k * 3.95, foot(peak + k * 3.95) + 0.1], [a, peak + k * 1.2, foot(peak + k * 1.2) + 0.1], [a, peak + k * 3.95, foot(peak + k * 3.95) - 0.1], [a, peak + k * 1.2, foot(peak + k * 1.2) - 0.1]])), hull(LIGHT, ...[-0.06, -0.01].flatMap((a): P3[] => [[a, peak + k * 3.6, foot(peak + k * 3.6) - 0.08], [a, peak + k * 1.1, foot(peak + k * 1.1) - 0.08], [a, peak + k * 3.6, foot(peak + k * 3.6) - 0.34], [a, peak + k * 1.1, foot(peak + k * 1.1) - 0.34]])), ...nearOnly([1.55, 2.0, 2.45, 2.9, 3.35].map((d) => { const y = foot(peak + k * d); return slab(-0.34, peak + k * d - 0.06, 0, peak + k * d + 0.06, y - 0.42, y - 0.05, OLIVE); }))]),
    slab(-0.5, peak - 1.08, 0.5, peak + 1.08, 9.0, 9.86, OLIVE), slab(-0.64, peak - 1.26, 0.62, peak + 1.26, 9.86, 10.05, OLIVE), slab(-0.54, peak - 0.92, -0.48, peak + 0.92, 9.2, 9.74, LIGHT), ...nearOnly([-0.98, 0.98].map((d) => slab(-0.62, peak + d - 0.09, -0.48, peak + d + 0.09, 9.3, 9.86, OLIVE))), ...([-1, 1] as const).map((k) => hull(OLIVE, ...[-0.48, 0.1].flatMap((a): P3[] => [[a, peak + k * 1.06, 9.6], [a, peak + k * 1.06, foot(peak + 1.2)], [a, peak + k * 1.6, foot(peak + 1.6) + 0.1]]))),
  ];
};
const ground = (): RoofPart[] => {
  const F = (a: number, p: number, q: number): Side => K.west(a, p, q), y0 = 0.72, bay = F(-0.62, 4.75, 7.1), ends = [K.side([0, 4.15], [-0.62, 4.75]), K.side([-0.62, 7.1], [0, 7.7])], flat: [number, number][] = [[4.95, 5.4], [5.62, 6.24], [6.46, 6.9]];
  for (const [p, q] of flat) K.sash(bay, p, q, 1.28, 3.35, { sill: false }); for (const E of ends) { const l = E.F.length; K.sash({ F: E.F, s: (v) => v }, l * 0.24, l * 0.76, 1.28, 3.35, { sill: false }); }
  return [
    ...K.door(W, 1.62, 2.86, y0, 3.42, { frame: OLIVE, leaf: LIGHT, light: 0.72, knob: 'r', out: 0.06 }), ...nearOnly([...[[1.84, 2.18, 0.95, 1.55], [2.3, 2.64, 0.95, 1.55], [1.84, 2.18, 1.7, 2.45], [2.3, 2.64, 1.7, 2.45]].map(([p, q, u, v]) => K.on(W, p!, q!, u!, v!, 0.11, OLIVE)), K.on(W, 2.14, 2.34, 2.0, 2.3, 0.125, '#2a2d2c'), ...[1.42, 3.0].map((b) => K.on(W, b - 0.1, b + 0.1, y0, 3.8, 0.12, OLIVE)), W.F.solid(disc(W.s(1.15), 2.25, 0.15, 10), 0, 0.05, '#c9c8c0')]),
    hull(SHINGLE, [0.05, 1.0, 4.28], [0.05, 3.42, 4.28], [-0.72, 1.0, 4.02], [-0.72, 3.42, 4.02], [0.05, 1.0, 3.98], [0.05, 3.42, 3.98], [-0.72, 1.0, 3.96], [-0.72, 3.42, 3.96]), slab(-0.7, 1.04, 0.03, 3.38, 3.8, 3.97, OLIVE), ...[1.42, 3.0].map((b) => hull(OLIVE, ...[b - 0.07, b + 0.07].flatMap((v): P3[] => [[0, v, 3.8], [-0.58, v, 3.8], [-0.5, v, 3.62], [0, v, 3.05]]))),
    ...range(4).map((i) => slab(-0.42 - i * 0.29, 1.35, 0.02, 3.05, 0, y0 - 0.18 * i, STEP)), ...nearOnly(range(4).map((i) => slab(-0.44 - i * 0.29, 1.33, -0.38 - i * 0.29, 3.07, y0 - 0.18 * i - 0.05, y0 - 0.18 * i + 0.004, '#8d8778'))),
    hull(OLIVE, ...[0, 3.7].flatMap((y): P3[] => [[0.02, 4.15, y], [-0.6, 4.77, y], [-0.6, 7.08, y], [0.02, 7.7, y]])), K.course([[0, 4.15], [-0.62, 4.75], [-0.62, 7.1], [0, 7.7]], 1.08, 1.24, 0.1, LIGHT), K.course([[0, 4.15], [-0.62, 4.75], [-0.62, 7.1], [0, 7.7]], 3.42, 3.8, 0.12, LIGHT), K.course([[0, 4.15], [-0.62, 4.75], [-0.62, 7.1], [0, 7.7]], 0, 0.3, 0.08, '#7f7767'),
    hull(SHINGLE, [0.02, 3.95, 4.62], [0.02, 7.9, 4.62], ...[3.8, 3.92].flatMap((y): P3[] => [[0.02, 3.75, y], [-0.95, 4.55, y], [-0.95, 7.3, y], [0.02, 8.1, y]])), ...nearOnly([...flat.map(([p, q]) => K.on(bay, p + 0.03, q - 0.03, 0.42, 0.98, 0.05, LIGHT)), ...[4.85, 5.51, 6.35, 7.0].map((b) => K.on(bay, b - 0.05, b + 0.05, 1.24, 3.42, 0.09, LIGHT))]),
    ...K.pipe(W, 3.62, 0.1, 3.7, '#5a5f55'), ...nearOnly([slab(-0.2, 3.22, 0, 3.36, 2.5, 2.85, '#8d8f8a')]),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.back(a1, wing.a1, b0), X = K.front(a1, shed.a1, b1), E = K.east(wing.a1, b0, wing.b1), mid = (b0 + wing.b1) / 2, over = 0.42, low = (b: number): number => eave + (b - b0) * up, T = 0.12;
  for (const p of [9.95, 12.25]) K.sash(B, p, p + 0.8, 3.85, 5.55); K.sash(B, 12.25, 13.05, 1.0, 2.7); for (const p of [2.35, 7.0]) { K.sash(S, p, p + 0.72, 4.85, 6.6); K.sash(S, p, p + 0.72, 1.25, 3.15, p < 5 ? { tint: '#8d9079' } : {}); } K.sash(E, 2.9, 3.7, 3.7, 5.3);
  return [
    ...K.slope([[-0.4, b0 - over, low(b0 - over) + T], [a1 + 0.2, b0 - over, low(b0 - over) + T], [a1 + 0.2, ridge.b, ridge.y + T], [-0.4, ridge.b, ridge.y + T]], TILES, LINE, 0.14), ...K.slope([[a1 + 0.2, b1 + over, low(b0 - over) + T], [-0.4, b1 + over, low(b0 - over) + T], [-0.4, ridge.b, ridge.y + T], [a1 + 0.2, ridge.b, ridge.y + T]], TILES, LINE, 0.14),
    ...K.rows([a1, b1], [a1, b0], eave - 0.05, ridge.y - 0.1, 6, (y) => [b1 - (y - eave) / up, b0 + (y - eave) / up], { depth: 0.3 }), hull(RED, ...[0.25, a1 - 0.25].flatMap((a): P3[] => [[a, b0 + 0.1, eave - 0.1], [a, b1 - 0.1, eave - 0.1], [a, ridge.b, ridge.y - 0.08]])),
    ...K.slope([[a1, b0 - 0.35, wing.eave - 0.02], [wing.a1 + 0.35, b0 - 0.35, wing.eave - 0.02], [wing.a1 - 1.7, mid, wing.y], [a1, mid, wing.y]], TILES, LINE, 0.13), ...K.slope([[wing.a1 + 0.35, wing.b1 + 0.35, wing.eave - 0.02], [a1, wing.b1 + 0.35, wing.eave - 0.02], [a1, mid, wing.y], [wing.a1 - 1.7, mid, wing.y]], TILES, LINE, 0.13), hull(TILES, [wing.a1 + 0.35, b0 - 0.35, wing.eave - 0.02], [wing.a1 + 0.35, wing.b1 + 0.35, wing.eave - 0.02], [wing.a1 - 1.7, mid, wing.y], [wing.a1 - 1.7, mid, wing.eave], [wing.a1 + 0.2, b0 - 0.2, wing.eave - 0.12], [wing.a1 + 0.2, wing.b1 + 0.2, wing.eave - 0.12]),
    slab(a1, wing.b1, shed.a1 + 0.2, b1 + 0.2, shed.top, shed.top + 0.14, SHINGLE), K.on(X, a1 + 0.3, a1 + 2.2, 0.1, shed.top - 0.1, 0.02, '#6d3a2e'),
    K.gutter(a1, wing.a1 + 0.3, b0 - 0.35, wing.eave - 0.03, SHINGLE, -1), K.gutter(0, a1, b0 - over, low(b0 - over), SHINGLE, -1), K.gutter(0, a1, b1 + over, low(b0 - over), SHINGLE), ...K.pipe(N, a1 - 0.2, 0.1, eave - 0.4, SHINGLE, 0.35), ...K.pipe(B, wing.a1 - 0.15, 0.1, wing.eave - 0.4, SHINGLE, 0.3), ...K.pipe(S, 1.3, 0.1, eave - 0.3, '#a59d86'), ...K.pipe(S, a1 - 0.15, 0.1, eave - 0.3, SHINGLE, 0.35),
    ...K.stack(3.1, 2.1, 0.75, 0.5, 7.4, 9.7, '#8a4a36', '#6d3a2c', '#7c4634', 0), ...K.stack(3.1, 6.8, 0.75, 0.5, 7.4, 9.9, '#8a4a36', '#6d3a2c', '#7c4634', 0), ...nearOnly([slab(1.05, b1, 1.5, b1 + 0.22, 1.35, 1.85, '#8e918e'), K.on(S, 6.2, 6.7, 3.25, 3.75, 0.08, '#b9bab4')]), K.course([[a1, b0], [0, b0]], 0, 0.45, 0.05, '#774032', 'rough-stone', '#64372c'), K.course([[0, b1], [a1, b1]], 0, 0.45, 0.05, '#774032', 'rough-stone', '#64372c'),
  ];
};
const yard = (): RoofPart[] => {
  const P = K.lift(K.west(-2.7, 5.4, 7.0), 0.09), hedge = (p: number, c: number, q: number, d: number, h: number): RoofPart[] => [slab(p, c, q, d, 0, h, HEDGE[0]), ...nearOnly(range(Math.round((q - p + d - c) * 5)).map((i) => { const u = ((i * 0.618) % 1) * (q - p) + p, v = ((i * 0.377) % 1) * (d - c) + c; return hull(HEDGE[(i % 2) + 1]!, [u - 0.22, v - 0.16, h - 0.12], [u + 0.2, v - 0.12, h - 0.1], [u + 0.14, v + 0.2, h - 0.12], [u - 0.16, v + 0.18, h - 0.1], [u, v, h + 0.09]); }))];
  return [
    K.paving(-2.4, 1.1, 0, 3.4, '#8f6f62'), ...hedge(-3.15, 4.35, -2.75, 8.3, 0.85), ...hedge(-0.5, 8.42, 9.0, 9.1, 0.8), ...shrub(K, -2.45, 4.9, 0.4, 0.7, 2510, HEDGE),
    slab(-2.79, 5.38, -2.61, 7.02, 0.55, 2.05, BOARD), slab(-2.75, 5.45, -2.65, 5.55, 0, 0.6, BOARD), slab(-2.75, 6.85, -2.65, 6.95, 0, 0.6, BOARD), ...letters(P.F, P.s(6.2), 1.22, 0.21, 'NOODLE LOT', WHITE, 0.02, 1.35), ...letters(P.F, P.s(6.2), 1.0, 0.09, 'BOWLS AND TEA', WHITE, 0.02, 1.0),
  ];
};
const parts = [...front(), ...ground(), ...rest(), ...yard()];
export default {
  osm: NO_207.osm, name: '207 McCaul Street', style: 'blank', wall: RED, roof: TILES, trim: OLIVE, surface: 'painted-brick', mortar: JOINT,
  doors: [{ wall: K.ab(0, 2.24), width: 1.1, height: 2.6, shape: 'rect' }], roofParts: [...parts, ...K.joinery()],
} satisfies BuildingProfile;
