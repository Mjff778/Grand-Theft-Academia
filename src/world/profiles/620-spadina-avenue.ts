import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, letters, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { I620 as I, NO_620 } from './kit/spadina-620-plan.ts';
import { hedge } from './kit/spadina-harbord-yards.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#6f5f51', SEAM = '#897d70', DARK = '#2d2d2c', PANEL = '#3a3b3c', STEEL = '#46453f', CONCRETE = '#a19c90', WORN = '#aeaaa0', RUBBLE = '#827864', JOINT = '#5f5748', COPING = '#3b3835', YELLOW = '#a2977d', BLUE = '#2f4f86', BRONZE = '#4a5148';
const K = houseKit(NO_620, { brick: BRICK, mortar: SEAM, frame: STEEL, sill: false, shade: '#3f342c' }), { on, slab, hull } = K, f = I.front, E = K.front(I.a0, I.a1, f), N = K.east(I.a1, I.back, f), T = I.terrace;

const strips = (): RoofPart[] => {
  const one = (S: Side, c: number, i: number, y0 = 4.2): RoofPart[] => {
    const L = K.lift(S, 0.03), w = 0.47;
    for (const y of [5.05, 7.95, 10.85]) { K.sash(L, c - w, c + w, y, y + 1.45, { rail: i % 3 === 1 ? 0.62 : 0.3 }); }
    return [on(S, c - w - 0.04, c + w + 0.04, y0, 12.78, 0.04, PANEL), ...nearOnly([6.62, 9.5, 12.36].map((y) => on(S, c - w, c + w, y, y + 0.05, 0.06, '#54565a'))), ...([2, 5, 8].includes(i) ? nearOnly([on(S, c - 0.33, c + 0.33, 5.1 + (i % 4) * 2.9 * (i === 8 ? 0 : 1), 5.5 + (i % 4) * 2.9 * (i === 8 ? 0 : 1), 0.34, '#b9b8b0')]) : [])];
  };
  return [...range(9).flatMap((i) => one(E, 21.0 + i * 1.38, i)), ...range(8).flatMap((i) => one(N, -5.2 - i * 3.3, i + 20))];
};
const walls = (): RoofPart[] => {
  const S = K.west(0, I.annex.b, f), top = (path: AB[], y: number): RoofPart => K.course(path, y - 0.2, y + 0.12, 0.05, COPING);
  for (const [p, q] of [[3.95, 5.95], [6.55, 8.6], [9.2, 11.3], [11.9, 14.0], [14.6, 16.7], [17.3, 19.3]] as const) K.sash(K.lift(E, -0.02), p, q, 6.1, 6.95, { rail: 0, frame: DARK });
  for (const b of [-6.5, -12.5, -18.5, -24.5]) K.sash(S, b - 0.9, b + 0.9, 6.1, 6.95, { rail: 0, frame: DARK });
  return [
    top([[I.mid, I.step], [I.mid, f], [I.a1, f], [I.a1, I.back], [I.inner, I.back]], I.tower), top([[I.tail.a1, I.tail.b], [I.tail.a0, I.tail.b], [I.tail.a0, I.annex.b], [0, I.annex.b], [0, f], [I.mid, f]], I.low), top([[I.tail.a0, I.tail.b], [0, I.tail.b], [0, I.annex.b]], I.annex.top),
    ...nearOnly([on(E, 3.6, 19.9, I.hall.head + 0.02, I.hall.head + 0.24, 0.015, '#6b5747'), on(E, 20.2, 32.4, I.foyer.head + 0.02, I.foyer.head + 0.24, 0.015, '#6b5747')]),
  ];
};
const recesses = (): RoofPart[] => {
  const { hall: H, foyer: G, door: D } = I, B = K.front(H.a0, H.a1, H.b), C = K.front(G.a0, G.a1, G.b), V = K.front(D.a0, D.a1, D.b), pier = (a0: number, a1: number, b: number, y1: number, colour = BRICK): RoofPart => K.block4(a0, b, a1, f + 0.01, 0, y1 + 0.02, colour, 'brick', SEAM), y0 = T.y;
  const posts = (S: Side, at: readonly number[], a: number, b: number): RoofPart[] => at.map((c) => on(S, c - 0.05, c + 0.05, a, b, 0.14, STEEL));
  return [
    ...[[8.6, 9.3], [14.05, 14.65]].map(([p, q]) => pier(p!, q!, H.b, H.head)), ...([[H.a0, 8.6], [9.3, 14.05], [14.65, H.a1]] as const).flatMap(([p, q]) => [on(B, p + 0.02, q - 0.02, y0, H.head, 0.05, STEEL), on(B, p + 0.1, q - 0.1, y0 + 0.5, H.head - 0.1, 0.07, GLASS), ...posts(B, [1, 2, 3, 4].map((i) => p + ((q - p) * i) / 5), y0 + 0.1, H.head), on(B, p, q, y0, y0 + 0.5, 0.12, '#5e4d40')]),
    slab(H.a0, H.b, H.a1, f, H.head, H.head + 0.08, '#4d443b'), slab(H.a0, H.b, H.a1, f + 0.02, 0, y0, CONCRETE), slab(G.a0, G.b, G.a1, f, G.head, G.head + 0.08, '#57504a'), slab(G.a0, G.b, G.a1, f + 0.02, 0, y0, CONCRETE),
    on(C, G.a0, G.a1, y0, G.head, 0.04, STEEL), on(C, G.a0 + 0.1, 28.95, y0 + 0.42, G.head - 0.08, 0.06, GLASS), on(C, G.a0, 28.95, y0, y0 + 0.4, 0.09, '#5e4d40'), ...posts(C, range(7).map((i) => 21.5 + i * 1.18), y0 + 0.1, G.head), ...[29.3, 30.25].flatMap((a) => K.door(C, a, a + 0.92, y0, G.head, { frame: '#5c5b55', leaf: '#5c5b55', panes: [[0.1, 0.06, 0.9, 0.95]], light: 0.0, knob: a < 30 ? 'r' : 'l', out: 0.08 })), on(C, 31.4, G.a1 - 0.05, y0 + 0.1, G.head - 0.08, 0.06, GLASS), ...posts(C, [31.3], y0, G.head),
    slab(D.a0, D.b, D.a1, f, D.head, D.head + 0.08, '#4d443b'), slab(D.a0, D.b, D.a1, f, 0, 1.0, CONCRETE), ...K.door(V, D.a0 + 0.08, D.a0 + 0.98, 1.0, 3.25, { frame: DARK, leaf: '#3a3a38', panes: [[0.15, 0.4, 0.85, 0.93]] }), on(V, D.a0 + 1.05, D.a1 - 0.08, 1.05, 3.2, 0.05, DARK), on(V, D.a0 + 1.14, D.a1 - 0.16, 1.15, 3.1, 0.07, GLASS),
  ];
};
const terrace = (): RoofPart[] => {
  const { a0, a1, b, y } = T, { a0: s0, a1: s1 } = I.steps, low = 0.52, rail = (path: P3[]): RoofPart[] => K.fence(path, 0.95, '#4c4f48', { pitch: 0.13 });
  return [
    slab(a0, f, a1, b, 0, y, CONCRETE), K.course([[a0, f], [a0, b], [s0 - 0.1, b]], 0, y - 0.1, 0.24, RUBBLE, 'rough-stone', JOINT, { depth: 0.3 }), K.course([[a0, f], [a0, b], [s0 - 0.1, b]], y - 0.1, y + 0.06, 0.3, WORN, undefined, undefined, { depth: 0.4 }), K.course([[s1 + 0.1, b], [a1, b], [a1, f]], 0, y - 0.1, 0.24, RUBBLE, 'rough-stone', JOINT, { depth: 0.3 }), K.course([[s1 + 0.1, b], [a1, b], [a1, f]], y - 0.1, y + 0.06, 0.3, WORN, undefined, undefined, { depth: 0.4 }),
    ...K.flight(s0, s1, b, y, 4, 0.36, CONCRETE, WORN), ...rail([[a0 + 0.2, b - 0.12, y], [s0 - 0.15, b - 0.12, y]]), ...[s0 + 0.15, 28.5, s1 - 0.15].flatMap((a) => K.fence([[a, b, y], [a, b + 1.2, 0.2]], 0.88, IRON, { pitch: 5 })), ...nearOnly([slab(21.4, b - 0.08, 24.2, b - 0.05, y + 0.1, y + 0.9, '#cfd4d8'), slab(21.4, b - 0.05, 24.2, b - 0.045, y + 0.1, y + 0.32, '#5b7fb0')]),
    slab(D0 - 0.6, f, 3.35, f + 1.0, 0, 1.0, CONCRETE), ...K.flight(D0 - 0.6, 3.35, f + 1.0, 1.0, 5, 0.34, CONCRETE, WORN), ...K.fence([[D0 - 0.5, f, 1.0], [D0 - 0.5, f + 1.0, 1.0], [D0 - 0.5, f + 2.35, 0.2]], 0.9, IRON, { pitch: 0.16 }), K.course([[3.45, f], [3.45, 1.7], [a0, 1.7]], 0, low, 0.2, RUBBLE, 'rough-stone', JOINT, { depth: 0.3 }), slab(3.5, f, a0, 1.6, 0, low - 0.06, '#4b4035'), ...hedge(K, 3.9, 0.9, 8.3, 0.9, 1.15, 6201, ['#4c5f33', '#5a6f3c', '#3d4d29'], 1.0),
    ...hedge(K, 33.1, 0.2, 35.9, 0.2, 1.3, 6202, ['#4c5f33', '#5a6f3c', '#3d4d29'], 1.1), ...nearOnly([10.2, 13.0, 16.4].map((a) => slab(a - 0.5, 0.2, a + 0.5, 0.8, y, y + 0.28, '#5a6f3c'))), K.paving(25.0, 2.4, 32.0, 8.9, CONCRETE), K.paving(-0.4, 1.4, 3.6, 9.0, '#99958b'),
  ];
};
const D0 = I.door.a0;
const statue = (): RoofPart[] => {
  const { a, b } = I.statue, y = 1.45, ring = (r: number, d: number, z: number, n = 8, da = 0, db = 0): P3[] => range(n).map((i) => { const t = ((i + 0.5) * 2 * Math.PI) / n; return [a + da + r * Math.cos(t), b + db + d * Math.sin(t), y + z]; }), limb = (p: P3, q: P3, r: number): RoofPart => hull(BRONZE, ...[p, q].flatMap(([u, v, w]) => ([[-r, 0, 0], [r, 0, 0], [0, -r, 0], [0, r, 0], [0, 0, -r], [0, 0, r]] as P3[]).map(([i, j, k]): P3 => [a + u + i, b + v + j, y + w + k])));
  return [
    slab(a - 1.28, b - 1.08, a + 1.28, b + 1.08, 0, 0.16, WORN), slab(a - 0.75, b - 0.65, a + 0.75, b + 0.65, 0.16, 0.42, '#6d4a42'), slab(a - 0.6, b - 0.52, a + 0.6, b + 0.52, 0.42, y, '#7a5148'), ...nearOnly([slab(a - 0.35, b + 0.52, a + 0.35, b + 0.535, 0.75, 1.15, '#4d4a42')]),
    hull(BRONZE, ...ring(0.42, 0.36, 0, 8), ...ring(0.34, 0.3, 1.0, 8), ...ring(0.36, 0.27, 1.75, 8)), hull(BRONZE, ...ring(0.36, 0.27, 1.75, 8), ...ring(0.4, 0.25, 2.1, 8), ...ring(0.16, 0.14, 2.32, 8)), hull('#424940', ...ring(0.52, 0.2, 0.15, 6, 0, -0.18), ...ring(0.44, 0.2, 2.05, 6, 0, -0.08)), hull(BRONZE, ...ring(0.13, 0.15, 2.3, 6, 0, 0.03), ...ring(0.16, 0.17, 2.52, 6, 0, 0.02), ...ring(0.12, 0.13, 2.72, 6)), hull(BRONZE, ...ring(0.1, 0.07, 2.18, 5, 0, 0.13), ...ring(0.13, 0.08, 2.42, 5, 0, 0.12)),
    ...nearOnly([hull('#565d53', ...ring(0.17, 0.18, 2.66, 8), ...ring(0.18, 0.19, 2.76, 8)), ...range(5).map((i) => { const t = -0.9 + i * 0.45; return hull('#3f463e', ...[0.05, 1.55].flatMap((z): P3[] => [[a + 0.4 * Math.sin(t) - 0.02, b + 0.36 * Math.cos(t), y + z], [a + 0.4 * Math.sin(t) + 0.02, b + 0.36 * Math.cos(t), y + z], [a + 0.36 * Math.sin(t), b + 0.3 * Math.cos(t), y + z]])); })]),
    limb([-0.38, 0.05, 2.0], [-0.62, 0.22, 1.72], 0.1), limb([-0.62, 0.22, 1.72], [-0.66, 0.34, 2.2], 0.08), limb([0.38, 0.05, 2.0], [0.42, 0.24, 1.45], 0.1), limb([0.42, 0.24, 1.45], [0.12, 0.36, 1.35], 0.08), slab(a - 0.69, b + 0.31, a - 0.63, b + 0.37, y + 1.5, y + 3.25, BRONZE), slab(a - 0.92, b + 0.31, a - 0.4, b + 0.37, y + 2.85, y + 2.92, BRONZE), slab(a - 0.8, b + 0.31, a - 0.52, b + 0.37, y + 3.05, y + 3.1, BRONZE),
  ];
};
const signs = (): RoofPart[] => {
  const F = K.lift(E, 0.0).F, s = 33.15, y = 2.3, out = 0.05, bit = (p: Pt[]): Pt[] => p.map(([u, v]) => [s + u * 0.62, y + v * 0.8]);
  const flag = (a: number, bands: readonly (readonly [number, number, string])[]): RoofPart[] => [hull('#b9b8b2', ...[-0.02, 0.02].flatMap((d): P3[] => [[a + d, f, 4.1], [a + d, f, 4.16], [a + d, f + 1.5, 5.7], [a + d, f + 1.5, 5.76]])), ...bands.map(([u0, u1, c]) => hull(c, ...[-0.012, 0.012].flatMap((d): P3[] => [[u0], [u1]].flatMap(([u]): P3[] => [[a + d + u! * 0.05, f + 0.55 + 0.8 * (1 - 0.35 * u!), 4.98 + 0.75 * (1 - 0.35 * u!) - 0.05 - u! * 1.0], [a + d + 0.2 + u! * 0.1, f + 0.42 + 0.35 * (1 - u! * 0.5), 4.62 + 0.3 * (1 - u! * 0.5) - u! * 0.95]]))))];
  return [
    ...nearOnly([...painted(F, [bit([[0, 0.1], [0.12, 0.1], [0.12, 1], [0, 1]]), bit([[0.88, 0.1], [1, 0.1], [1, 1], [0.88, 1]]), bit([[0.44, 0], [0.56, 0], [0.56, 1], [0.5, 1.12], [0.44, 1]]), bit([[0, 0.1], [0.5, 0], [0.5, 0.12], [0, 0.22]]), bit([[0.5, 0], [1, 0.1], [1, 0.22], [0.5, 0.12]]), bit([[0.12, 0.42], [0.44, 0.3], [0.44, 0.42], [0.12, 0.54]]), bit([[0.56, 0.3], [0.88, 0.42], [0.88, 0.54], [0.56, 0.42]])], BLUE, out), ...letters(F, 35.05, 2.76, 0.24, 'ST VLADIMIR', BLUE, out, 1.95, 0.2), ...letters(F, 34.85, 2.38, 0.24, 'INSTITUTE', BLUE, out, 1.95, 0.2)]),
    ...flag(29.2, [[0, 0.27, '#b03a34'], [0.27, 0.73, '#d8d6d0'], [0.73, 1, '#b03a34']]), ...flag(31.6, [[0, 0.5, '#3a66a8'], [0.5, 1, '#d5b63a']]),
  ];
};
const behind = (): RoofPart[] => {
  const g = I.glass, B = K.back(I.inner, I.a1, I.back), C = K.back(I.tail.a1, I.inner, I.back), A = K.back(0, I.tail.a0, I.tail.b), U = K.back(0, I.tail.a0, I.annex.b), Z = K.back(I.tail.a0, I.tail.a1, I.tail.b), y = I.low, q: P3[] = [[g.a, I.back + 0.3, g.y0], [g.a, I.step - 0.1, g.y0], [I.inner, I.step - 0.1, g.y1], [I.inner, I.back + 0.3, g.y1]], n = 30, m = 4;
  for (const z of [3.4, 6.3, 9.2]) { K.sash(B, 34.0, 34.8, z, z + 1.9, { rail: 0.35 }); K.sash(B, 30.6, 31.4, z, z + 1.4); } for (const a of [17.0, 18.6, 20.2]) K.sash(C, a - 0.65, a + 0.65, 1.3, 2.8, { rail: 0, frame: DARK });
  return [
    ...deck(K, I.inner, I.back, I.a1, f, I.tower, '#4d4f51', COPING, 0.14), slab(I.mid + 0.1, I.step, I.inner + 0.1, f - 0.1, I.tower - 0.02, I.tower + 0.04, '#4d4f51'), slab(0.1, I.annex.b + 0.1, I.mid, f - 0.1, y - 0.02, y + 0.05, '#958f83'), slab(I.tail.a0, I.back + 0.1, I.inner - 0.05, I.annex.b + 0.15, y - 0.02, y + 0.05, '#958f83'), slab(I.tail.a0 + 0.1, I.tail.b + 0.1, I.tail.a1 - 0.1, I.back + 0.15, y - 0.02, y + 0.05, '#958f83'), slab(0.1, I.tail.b + 0.1, I.tail.a0, I.annex.b, I.annex.top - 0.02, I.annex.top + 0.05, '#8f897d'), slab(0.2, -10.3, I.mid - 0.8, -9.9, y, y + 0.5, '#8a8478'),
    hull('#5c6b74', ...q, ...q.map(([a, b]): P3 => [a, b, g.y0 - 0.25])), K.slates([q], 0.9, '#c9cbc8', { width: 0.06, out: 0.03 }), K.slates([q], (I.step - I.back - 0.4) / n, '#c9cbc8', { dir: 'ribs', width: 0.06, out: 0.035 }), ...range(m).map((i) => slab(I.inner - 0.05, -13 - i * 5, I.inner + 0.9, -12.6 - i * 5, I.tower, I.tower + 0.3, '#6d675c')),
    ...([[13.6, -4.6], [5.6, -12.6], [6.4, -20.2], [11.2, -25.8]] as const).map(([a, b]) => slab(a - 0.35, b - 0.5, a + 0.35, b + 0.5, y, y + 0.35, '#aab2b4')), slab(9.4, -15.8, 11.0, -13.9, y, y + 1.15, '#a7a9a5'), slab(25.6, -27.6, 27.6, -25.6, I.tower, I.tower + 1.4, '#8a7f72'), slab(26.4, -5.4, 28.8, -3.4, I.tower, I.tower + 0.45, '#5b5d5e'), ...[[24.8, -29.4], [25.6, -30.6], [24.4, -31.6]].map(([a, b]) => slab(a! - 0.2, b! - 0.2, a! + 0.2, b! + 0.2, I.tower, I.tower + 0.9, '#a9aaa6')),
    on(B, 24.6, 27.4, 4.6, 12.6, 0.05, STEEL), ...range(3).flatMap((i) => range(6).map((j) => on(B, 24.68 + i * 0.92, 25.5 + i * 0.92, 4.7 + j * 1.32, 5.92 + j * 1.32, 0.07, (i + j) % 3 ? GLASS : '#59646b'))), ...K.door(B, 32.2, 33.2, 0.1, 2.3, { frame: '#a3a49f', leaf: '#8d918f' }), ...K.door(Z, 9.0, 10.0, 0.1, 2.4, { frame: '#55595b', leaf: '#5f666a', knob: 'l' }), ...K.door(Z, 10.0, 11.0, 0.1, 2.4, { frame: '#55595b', leaf: '#5f666a' }), ...nearOnly([on(C, 14.0, 14.8, 5.6, 6.6, 0.05, '#54483c'), on(C, 13.6, 14.6, 1.8, 2.5, 0.05, '#b3b1a8')]),
    K.course([[I.tail.a0, I.tail.b], [0, I.tail.b], [0, I.annex.b]], 0, I.annex.top - 0.2, 0.03, YELLOW, 'brick', '#8b826b'), K.course([[I.tail.a0, I.annex.b], [0, I.annex.b], [0, I.annex.b + 3]], I.annex.top + 0.05, y - 0.2, 0.03, YELLOW, 'brick', '#8b826b'), on(A, 4.3, 5.2, 0, I.annex.top + 0.1, 0.2, YELLOW), ...([[5.6, 7.4], [2.0, 3.9]] as const).flatMap(([p, r]) => [on(A, p, r, 1.2, 2.5, 0.07, DARK), on(A, p + 0.08, r - 0.08, 1.28, 2.42, 0.08, GLASS), ...nearOnly(range(8).map((i) => on(A, p + 0.12 + i * ((r - p - 0.24) / 7) - 0.012, p + 0.12 + i * ((r - p - 0.24) / 7) + 0.012, 1.2, 2.5, 0.16, IRON, 0.13)))]),
    ...K.door(K.lift(A, 0.03), 0.5, 1.4, 0.45, 2.55, { frame: '#5b6266', leaf: '#5f686d' }), slab(0.2, I.tail.b - 1.0, 1.9, I.tail.b, 0, 0.42, CONCRETE), slab(0.2, I.tail.b - 1.35, 1.9, I.tail.b, 0, 0.21, CONCRETE), on(U, 0.5, 7.5, 6.6, 6.65, 0.05, '#8f856e'),
  ];
};

export default {
  osm: NO_620.osm, name: 'St. Vladimir Institute',
  style: 'blank', wall: BRICK, roof: '#6f6b63', trim: DARK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(30.23, I.foyer.b), width: 1.8, height: 2.8, shape: 'rect' }, { wall: K.ab(1.9, I.door.b), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...strips(), ...walls(), ...recesses(), ...terrace(), ...statue(), ...signs(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
