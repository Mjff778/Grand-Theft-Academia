import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { shopDoor } from '../profiles/kit/shop-front.ts';
import { coat, disc, face, hung, letters, line, numerals, painted, panes, patch, range, tag, type Box, type Face, type Light, type Pt } from '../profiles/kit/shop-walls.ts';

const PANE = '#3b454c', BLACKBRICK = '#2b2e30', METAL = '#b4b6b6';

const F337 = face([-19.609, -2.706], [-15.209, 12.694], [0, 0]), BAL = face([15.191, -12.706], [-19.609, -2.706], [0, 0]), E337 = face([19.591, 2.694], [15.191, -12.706], [0, 0]);
const BUFF = '#94805f', TILE = '#a32f2e', GREEN = '#2a4b46', MINT = '#5f9080', SIGN = '#465327';
const tiles = (f: Face, [a, b, y0, y1]: Box, colour: string, out = 0.07): RoofPart[] => coat(f, [a, b, y0, y1], [], colour, colour === TILE ? '#7c2422' : '#1c3532', 'panel', out);
const sea = (f: Face, a: number, b: number, turn: number): RoofPart[] => {
  const n = Math.max(1, Math.round((b - a) / 0.8)), step = (b - a) / n, clip = (s: number): number => Math.min(b, Math.max(a, s));
  const poly = (i: number, y: number, h: number, pts: readonly Pt[]): Pt[] => { const s = a + (i + 0.5) * step; return pts.map(([u, v]): Pt => [clip(s + u * step), y + v * h]); };
  const tall = (i: number, j: number): number => 0.34 + ((i * 2 + j + turn) % 3) * 0.09;
  return [
    ...patch(f, [[a, b, 0.03, 1.85]], '#36567c', 0.05), ...patch(f, [[a, b, 1.85, 2.02]], '#a9643f', 0.05), ...painted(f, range(n).map((i) => poly(i, 2.02, 0.2 + ((i + turn) % 3) * 0.06, [[-0.5, 0], [0.5, 0], [0.2, 1], [-0.25, 0.6]])), '#b77a4c', 0.05),
    ...([[1.32, '#5480a4', '#aebdc8'], [0.8, '#41739a', '#b4c2cb'], [0.2, '#2f6a92', '#9fb4c2']] as const).flatMap(([y, water, foam], j) => [
      ...painted(f, range(n).map((i) => poly(i, y, tall(i, j), [[-0.6, 0], [0.6, 0], [0.34, 0.7], [0.12, 1], [-0.2, 0.62]])), water, 0.06 + j * 0.02),
      ...painted(f, range(n).map((i) => poly(i, y, tall(i, j), [[-0.2, 0.62], [-0.12, 0.55], [0.14, 0.8], [0.12, 1]])), foam, 0.07 + j * 0.02), ...painted(f, range(n).map((i) => poly(i, y, tall(i, j), [[0.12, 1], [0.14, 0.8], [0.3, 0.5], [0.42, 0.52]])), foam, 0.07 + j * 0.02),
    ]),
    ...painted(f, range(Math.ceil(n / 3)).map((i): Pt[] => { const s = a + (3 * i + 0.9) * step, y = 0.6 + (i % 2) * 0.3; return [[s - 0.24, y], [s - 0.04, y - 0.09], [s + 0.2, y], [s - 0.04, y + 0.1]]; }).filter((q) => q[0]![0] > a && q[2]![0] < b), '#b0603a', 0.125),
  ];
};
const dragon = (f: Face, s: number, k: 1 | -1, body: string, belly: string, mane: string): RoofPart[] => {
  const p = (pts: readonly (readonly [number, number])[]): Pt[] => pts.map(([u, v]) => [s + k * u, v]);
  return [
    ...painted(f, [p([[-0.62, 1.5], [0.1, 1.5], [0.12, 2.3], [-0.5, 2.5]]), p([[-0.5, 2.5], [0.12, 2.3], [0.3, 2.9], [-0.25, 3.3]]), p([[-0.3, 2.95], [0.35, 2.75], [0.3, 3.4], [-0.15, 3.5]]), p([[0.2, 3.0], [1.0, 2.95], [0.95, 3.2], [0.25, 3.4]]), p([[0.2, 2.65], [0.85, 2.62], [0.8, 2.78], [0.25, 2.92]])], body, 0.04),
    ...painted(f, [p([[-0.1, 1.5], [0.12, 1.5], [0.14, 2.35], [0.0, 2.3]]), p([[0.0, 2.3], [0.14, 2.3], [0.32, 2.75], [0.18, 2.8]])], belly, 0.052), ...painted(f, range(5).map((i) => p([[-0.55 + i * 0.09, 2.2 + i * 0.27], [-0.92 + i * 0.12, 2.42 + i * 0.27], [-0.48 + i * 0.09, 2.45 + i * 0.27]])), mane, 0.05),
    ...painted(f, [p([[0.0, 3.4], [-0.35, 3.85], [0.12, 3.5]]), p([[0.2, 3.4], [0.05, 3.9], [0.3, 3.42]])], '#b59a58', 0.052), ...painted(f, [p(disc(0.42, 3.2, 0.07, 6))], '#d8d2b8', 0.06), ...painted(f, [p([[0.35, 2.86], [0.95, 2.82], [0.9, 2.95], [0.4, 2.98]])], '#7c2c28', 0.052), ...line(f, p([[0.9, 3.15], [1.2, 3.35], [1.15, 3.6]]), 0.04, mane, 0.05),
  ];
};
const TILED: readonly (readonly [number, number])[] = [[4.7, 6.2], [7.9, 9.4], [11.1, 12.5], [14.2, 15.7], [26.2, 27.65], [28.85, 30.3], [31.6, 33.1], [34.3, 35.9]];
const LOW337: readonly Light[] = [[2.02, 1.4, 2.45, 3.8], [5.1, 1.45, 2.45, 3.8], [8.05, 1.45, 2.45, 3.8]];
const cornerStore = (): RoofPart[] => {
  const f = F337, g = BAL, at = (d: number): number => 36.2 - d, sides: readonly Box[] = [[10.75, 11.1, 0, 3.8], [15.3, 16.02, 0, 3.8]];
  const globe = (h: Face, s: number, y: number): RoofPart => ({ type: 'crystal', colour: '#d3cdb4', corners: [...disc(0, 0, 0.13, 6).map(([p, q]) => h.at3(s + p, 0.13, y + q)), h.at3(s, 0.02, y), h.at3(s, 0.25, y)] });
  const panel = (h: Face, a: number, b: number, y1: number): RoofPart[] => [...tiles(h, [a, b, 0.03, 0.62], GREEN), ...tiles(h, [a, b, 0.62, 2.05], TILE), ...tiles(h, [a, b, 2.05, 2.5], GREEN), ...tiles(h, [a, b, 2.5, y1], TILE)];
  return [
    ...sea(f, 0, 1.28, 0), ...sea(f, 2.78, 4.35, 1), ...sea(f, 5.87, 7.3, 2), ...sea(f, 8.82, 10.72, 3), ...LOW337.flatMap(([s, w]) => [...tiles(f, [s - w / 2 - 0.02, s + w / 2 + 0.02, 0.03, 0.65], GREEN), ...tiles(f, [s - w / 2 - 0.02, s + w / 2 + 0.02, 0.65, 1.97], TILE), ...tiles(f, [s - w / 2 - 0.02, s + w / 2 + 0.02, 1.97, 2.42], GREEN)]),
    panes(f, LOW337.map(([s, w]): Light => [s, w, 2.45, 3.1]), '#3c5f55', '#68716a', [1, 1]), panes(f, LOW337.map(([s, w]): Light => [s, w, 3.1, 3.8]), '#3c5f55', '#68716a', [1, 1]),
    f.slab(1.2, 9.1, 0, 0.16, 3.92, 0.8, '#8a8d80'), ...patch(f, [[1.26, 9.04, 3.97, 4.67]], SIGN, 0.18), ...letters(f, 5.15, 4.07, 0.5, 'LQBO', '#c9cbbd', 0.2, 1.9, 0.17), ...letters(f, 2.7, 4.2, 0.2, 'WINE SPIRITS BEER', '#c9cbbd', 0.2, 2.4, 0.13), ...letters(f, 7.6, 4.2, 0.2, 'VINS SPIRITUEUX BIERES', '#c9cbbd', 0.2, 2.5, 0.13),
    ...[0.6, 3.55, 6.6, 9.95].map((s) => globe(f, s, 3.85)), f.slab(-0.06, 10.75, -0.3, 0.09, 4.78, 0.3, '#35383a'), ...tag(f, 9.3, 4.25, 2, 0.3, '#6a5a6a', '', 3, 0.05),
    ...tiles(f, [10.75, 16.02, 4.35, 5.05], TILE, 0.09), ...tiles(f, [10.75, 16.02, 3.8, 4.35], GREEN, 0.09), f.slab(10.7, 16.05, -0.3, 0.14, 5.05, 0.24, '#24413c'), ...sides.flatMap(([a, b]) => range(9).flatMap((i) => tiles(f, [a, b, 0.03 + i * 0.42, Math.min(3.8, 0.03 + (i + 1) * 0.42)], i % 2 ? TILE : GREEN, 0.09))),
    f.slab(11.1, 15.3, 0, 0.06, 0, 3.8, MINT), panes(f, range(4).map((i): Light => [11.62 + i * 1.04, 0.98, 2.5, 3.65]), MINT, '#8d8a66', [1], 0.08), panes(f, [[11.62, 0.95, 0.12, 2.2], [12.66, 0.95, 0.12, 2.2], [13.7, 0.95, 0.12, 2.2]], MINT, '#4a4f49', [1], 0.08), f.slab(14.25, 15.2, 0, 0.1, 0.05, 2.25, '#8a9190'), ...patch(f, [[11.2, 14.15, 1.08, 1.16]], MINT, 0.2),
    f.slab(12.85, 13.6, 0, 0.18, 3.85, 1.1, '#2c4f49'), ...line(f, [[13.02, 4.72], [13.44, 4.72], [13.44, 4.42], [13.02, 4.42], [13.02, 4.72]], 0.05, '#cdd3c8', 0.2), ...line(f, [[13.23, 4.78], [13.23, 4.42]], 0.05, '#cdd3c8', 0.2), ...line(f, [[13.02, 4.2], [13.44, 4.2]], 0.05, '#cdd3c8', 0.2), ...line(f, [[13.12, 3.95], [13.23, 4.3], [13.36, 3.95]], 0.05, '#cdd3c8', 0.2),
    ...TILED.flatMap(([a, b]) => panel(g, at(b), at(a), 3.95)), ...panel(g, at(23.2), at(17.4), 3.7), g.slab(at(23.25), at(17.35), 0, 0.1, 3.7, 0.1, '#4a4238'), ...[17.35, 23.2].map((d) => g.slab(at(d) - 0.05, at(d) + 0.05, 0, 0.1, 0, 3.75, '#5f523f')),
    ...([[0, 4.7], [6.2, 7.9], [9.4, 11.1], [12.5, 14.2], [15.7, 17.4], [23.2, 26.2], [27.65, 28.85], [30.3, 31.6], [33.1, 34.3]] as const).flatMap(([a, b], i) => sea(g, at(b), at(a), i)),
    ...dragon(g, at(0.95), -1, '#3f6f4a', '#a9a05a', '#7f3f35'), ...dragon(g, at(3.55), 1, '#7d5a3a', '#a98a52', '#5d3a28'),
    ...[7.75, 9.65].flatMap((d) => [...patch(g, [[at(d) - 0.07, at(d) + 0.07, 0.9, 2.95]], '#7a3d34', 0.08), ...painted(g, [[[at(d) - 0.75, 2.95], [at(d) + 0.75, 2.95], [at(d) + 0.5, 3.3], [at(d) - 0.5, 3.3]]], '#5a4b42', 0.09)]), ...painted(g, [[[at(11.0), 3.3], [at(6.4), 3.3], [at(6.9), 3.62], [at(10.5), 3.62]]], '#5a4b42', 0.095), ...line(g, [[at(10.8), 3.24], [at(6.6), 3.24]], 0.09, '#8a4a3c', 0.1),
    g.slab(at(2.4), at(0.85), 0, 0.14, 3.62, 0.85, '#8a8d80'), ...patch(g, [[at(2.34), at(0.91), 3.68, 4.41]], SIGN, 0.16), ...letters(g, at(1.62), 3.85, 0.4, 'LQBO', '#c9cbbd', 0.18, 1.2, 0.17), ...tag(g, at(4.2), 4.2, 4, 0.42, '#5f7f7c', '', 5, 0.05, 0.1), ...tag(g, at(10.5), 4.2, 5, 0.42, '#3a3835', '', 1, 0.05, 0.1),
    ...[6.95, 10.25, 13.4, 16.6, 25, 30.9].map((d) => globe(g, at(d), 4.3)), g.slab(-0.05, 36.25, -0.3, 0.09, 4.78, 0.3, '#35383a'), E337.slab(0, 16.02, -0.3, 0.08, 4.8, 0.28, '#35383a'), E337.slab(4, 6.6, 0, 0.1, 0.05, 2.6, '#5c6163'), E337.slab(9, 10, 0, 0.1, 0.05, 2.2, '#4a4e50'),
  ];
};

const F333 = face([-18.248, 2.117], [-16.648, 7.817], [0, 0]), N333 = face([16.552, -7.883], [-18.248, 2.117], [0, 0]), F331 = face([-18.181, 2.134], [-16.581, 7.734], [0, 0]), F329 = face([-18.218, 2.128], [-16.618, 7.828], [0, 0]), F327 = face([-19.087, -0.766], [-15.787, 10.634], [0, 0]), S327 = face([-15.787, 10.634], [19.013, 0.534], [0, 0]);
const BACK = { 333: face([18.152, -2.183], [16.552, -7.883], [0, 0]), 331: face([18.2, -2.15], [16.58, -7.78], [0, 0]), 329: face([18.22, -2.07], [16.56, -7.84], [0, 0]), 327: face([19.02, 0.66], [15.75, -10.67], [0, 0]) } as const;
const glazed = (f: Face, a: number, b: number, n: number, y0: number, mid: number, y1: number, frame: string, glass: string): RoofPart[] => {
  const w = (b - a) / n, ats = range(n).map((i) => a + (i + 0.5) * w);
  return [panes(f, ats.map((s): Light => [s, w, mid, y1]), frame, glass, [1], 0.07), panes(f, ats.map((s): Light => [s, w, y0, mid]), frame, '#4c5558', [1, 1], 0.07)];
};
const pier = (f: Face, a: number, b: number, y1 = 6.4): RoofPart[] => coat(f, [a, b, 0, y1], [], BLACKBRICK, '#43484a', 'brick', 0.12);
const lane = (f: Face): RoofPart[] => [panes(f, range(Math.floor(f.length / 2.9)).map((i): Light => [1.6 + i * 2.7, 1.0, 4.1, 5.3]), '#8f8d87', PANE), f.slab(0.7, 1.7, 0, 0.1, 0.05, 2.15, '#555a5c'), f.slab(2.6, 4.9, 0, 0.1, 0.05, 2.5, '#777b7c'), f.slab(0, f.length, -0.3, 0.08, 6.3, 0.2, '#3a3c3d')];
const fish = (): RoofPart[] => {
  const f = F333;
  return [
    ...pier(f, 0, 0.42), ...pier(f, 5.5, 5.92), f.slab(-0.02, 5.94, -0.3, 0.14, 6.3, 0.2, '#26292b'), ...coat(f, [0.42, 5.5, 5.78, 6.32], [], BLACKBRICK, '#43484a', 'painted-brick', 0.06), ...tag(f, 0.7, 5.85, 5, 0.38, '#3f6b4c', '', 0, 0.08, 0.08), ...tag(f, 4.0, 5.88, 3, 0.34, '#3f6b4c', '', 4, 0.08, 0.08),
    ...glazed(f, 0.45, 5.48, 4, 3.98, 4.48, 5.76, METAL, '#9fb0b0'), f.slab(3.95, 4.4, 0.05, 0.35, 4.0, 0.36, '#a3a5a2'),
    f.slab(0.34, 5.6, 0, 0.17, 3.0, 0.88, '#aaa391'), ...letters(f, 2.95, 3.22, 0.42, 'SOFISHTICATED', '#dfddd4', 0.2, 3.5, 0.22), ...painted(f, [[[0.62, 3.42], [0.9, 3.2], [1.1, 3.42], [0.9, 3.64]], [[0.62, 3.42], [0.46, 3.58], [0.46, 3.27]]], '#2b2d2f', 0.2), ...painted(f, [disc(5.1, 3.42, 0.32, 9)], '#d9d6cb', 0.2), ...painted(f, [disc(5.1, 3.55, 0.16, 7)], '#5a4236', 0.21),
    f.slab(0.04, 0.36, 0, 0.2, 1.05, 1.62, '#8b745a'), ...[...'UMAMI'].flatMap((c, i) => letters(f, 0.2, 2.38 - i * 0.32, 0.24, c, '#26241f', 0.22, 0.24, 0.2)), ...shopDoor(f, 1.1, 0.85, METAL), ...shopDoor(f, 2.08, 0.75, METAL), f.slab(1.58, 1.7, 0, 0.12, 0, 3.0, '#26282a'), ...line(f, [[0.95, 2.72], [1.3, 2.72], [1.3, 2.5], [0.95, 2.5], [0.95, 2.72]], 0.05, '#c05a42', 0.08),
    ...patch(f, [[3.2, 3.75, 1.45, 2.25]], '#b7b2a4', 0.07), ...patch(f, [[4.65, 5.2, 1.0, 1.85]], '#6f8f9c', 0.07), ...painted(f, [disc(4.93, 1.2, 0.2, 7), disc(4.4, 1.65, 0.16, 7)], '#a9552f', 0.085), ...patch(f, [[2.65, 5.4, 0.68, 0.9]], '#8a3430', 0.06),
    ...coat(N333, [0.3, 36, 5.0, 6.4], [], '#4a4d52', '#5a5d62', 'painted-brick', 0.05), ...tag(N333, 29.6, 5.15, 7, 0.95, '#5f69a0', '#24262b', 2, 0.07), ...lane(BACK[333]),
  ];
};
const sushi = (): RoofPart[] => {
  const f = F331, blade = hung(f, 5.42, [0.14, 0.85], [4.15, 6.75], 0.42, '#3b3634');
  return [
    ...pier(f, 5.4, 5.82), f.slab(0, 5.82, -0.3, 0.12, 6.22, 0.2, '#2c2e30'), f.slab(0, 5.4, 0, 0.09, 5.82, 0.42, '#c0c2bd'), ...tag(f, 0.5, 5.88, 5, 0.3, '#5f8f62', '', 0, 0.11, 0.07), ...tag(f, 3.4, 5.88, 4, 0.3, '#5b7fb0', '', 5, 0.11, 0.07),
    panes(f, range(4).flatMap((i): Light[] => [[0.68 + i * 1.33, 1.33, 3.9, 4.55], [0.68 + i * 1.33, 1.33, 4.55, 5.15], [0.68 + i * 1.33, 1.33, 5.15, 5.8]]), '#c3c5c3', '#4f5557', [1], 0.07), panes(f, [[2.0, 1.2, 4.62, 5.08], [3.33, 1.2, 4.62, 5.08]], '#c8caC8'.toLowerCase(), '#7b8284', [1], 0.12),
    ...letters(f, 4.05, 3.3, 0.36, 'ROLL CALL', '#dcd9d3', 0.14, 1.9, 0.2), ...letters(f, 4.45, 3.08, 0.12, 'DIM SUM AND SUSHI', '#dcd9d3', 0.14, 1.3),
    ...blade.box, ...[blade.left, blade.right].flatMap((g) => [...patch(g, [[0.05, 0.66, 4.22, 6.68]], '#ac2f36', 0.02), ...letters(g, 0.36, 5.6, 0.34, 'RC', '#dcd9d3', 0.04, 0.5), ...painted(g, [disc(0.36, 5.0, 0.19, 8), disc(0.36, 6.32, 0.17, 8)], '#dcd9d3', 0.04)]),
    f.slab(2.0, 5.4, 0, 0.1, 2.35, 0.32, '#8d9390'), f.slab(1.92, 2.02, 0, 0.12, 0, 2.7, '#3e6a49'), ...shopDoor(f, 1.0, 0.95, '#24332c'), f.slab(0.1, 0.42, 0, 0.09, 0.05, 2.6, '#1f2624'), ...line(f, [...disc(2.65, 2.02, 0.21, 8), [2.86, 2.02]].map(([s, y]): Pt => [s!, y!]), 0.04, '#b0505f', 0.07), ...lane(BACK[331]),
  ];
};
const knits = (): RoofPart[] => {
  const f = F329, LATTICE = '#8d8a80';
  return [
    ...pier(f, 5.6, 5.92), f.slab(0, 5.92, -0.3, 0.12, 6.22, 0.2, '#2c2e30'), f.slab(0, 5.6, 0, 0.09, 5.76, 0.46, '#c3c4bf'), ...line(f, [[2.35, 6.0], [2.55, 6.08], [2.75, 6.0], [2.55, 5.92], [2.35, 6.0]], 0.04, '#2c2c2c', 0.11), ...line(f, [[3.05, 6.0], [3.25, 6.08], [3.45, 6.0], [3.25, 5.92], [3.05, 6.0]], 0.04, '#2c2c2c', 0.11), ...painted(f, [disc(2.55, 6.0, 0.05, 6), disc(3.25, 6.0, 0.05, 6)], '#2c2c2c', 0.115), ...tag(f, 0.3, 5.84, 5, 0.28, '#3d4a5c', '', 6, 0.11, 0.09), ...tag(f, 1.15, 5.84, 3, 0.28, '#4f73a8', '', 2, 0.11, 0.09),
    ...glazed(f, 0.08, 5.55, 4, 3.92, 4.5, 5.74, '#c6c8c5', '#a9b7b1'), f.slab(0, 5.62, 0, 0.13, 2.98, 0.92, '#8d8a80'), ...patch(f, [[1.6, 2.4, 3.1, 3.3], [2.6, 3.9, 3.05, 3.15]], '#6f6c66', 0.145), ...letters(f, 4.75, 3.32, 0.22, 'AUNT OTTILIE', '#26262a', 0.16, 1.25, 0.24),
    ...shopDoor(f, 0.62, 0.7, '#9b9d9b'), f.slab(1.02, 1.16, 0, 0.12, 0, 2.98, '#8d8a80'), f.slab(5.28, 5.6, 0, 0.12, 0, 2.98, '#a19e94'),
    ...patch(f, [[1.5, 1.95, 1.75, 2.35], [2.75, 3.15, 1.4, 2.0]], '#a9a190', 0.06), ...painted(f, [disc(2.05, 2.55, 0.07, 6), disc(2.6, 2.6, 0.07, 6), disc(3.2, 2.5, 0.07, 6), disc(4.4, 2.35, 0.1, 6)], '#d8b982', 0.06),
    ...([[2.6, 3.65], [3.8, 5.2]] as const).flatMap(([a, b]) => { const n = Math.round((b - a) / 0.21), w = (b - a) / n; return range(n).flatMap((i) => range(6).flatMap((j) => (((i + j) % 2) ? line(f, [[a + i * w, 0.15 + j * 0.38], [a + (i + 1) * w, 0.53 + j * 0.38]], 0.018, LATTICE, 0.13) : line(f, [[a + i * w, 0.53 + j * 0.38], [a + (i + 1) * w, 0.15 + j * 0.38]], 0.018, LATTICE, 0.13)))); }), ...lane(BACK[329]),
  ];
};
const pair = (): RoofPart[] => {
  const f = F327, moon = hung(f, 11.6, [0.2, 1.1], [3.0, 4.05], 0.2, '#b9b8b2'), M = '#4a4441';
  return [
    ...pier(f, 11.35, 11.87), f.slab(0, 11.87, -0.3, 0.12, 6.22, 0.2, '#2c2e30'), f.slab(0, 11.35, 0, 0.09, 5.78, 0.44, '#a7a59b'), ...tag(f, 6.4, 5.84, 5, 0.3, '#5f8a4a', '', 0, 0.11, 0.08), ...tag(f, 9.3, 5.84, 4, 0.28, '#5a5a58', '', 3, 0.11, 0.07),
    ...glazed(f, 0.05, 5.35, 4, 3.82, 4.36, 5.74, M, '#7f9294'), ...glazed(f, 5.6, 11.3, 5, 3.82, 4.36, 5.74, M, '#8b9a94'), ...patch(f, [[0.35, 1.1, 4.45, 4.95], [1.75, 2.45, 4.5, 4.95]], '#4d8f9c', 0.11), ...patch(f, [[5.8, 6.7, 4.4, 5.0]], '#a9bfae', 0.11), ...line(f, [[8.3, 5.4], [8.9, 5.4]], 0.05, '#4c5557', 0.11), ...line(f, [[8.25, 5.15], [9.0, 5.15]], 0.05, '#4c5557', 0.11),
    f.slab(0, 5.55, 0, 0.13, 2.98, 0.8, '#a19f95'), ...patch(f, [[0.15, 0.8, 3.12, 3.62]], '#b9c6b7', 0.145), ...patch(f, [[0.15, 0.8, 3.12, 3.2]], '#3f7f72', 0.155), f.slab(2.75, 5.2, 0, 0.17, 3.02, 0.72, '#232325'), ...letters(f, 3.98, 3.22, 0.32, 'ANIME ZING', '#c07a34', 0.19, 2.1, 0.2), ...line(f, [[2.95, 3.12], [5.0, 3.12]], 0.03, '#c07a34', 0.19),
    f.slab(0.05, 0.5, 0, 0.12, 2.1, 0.65, '#b3bfa9'), f.slab(0.62, 1.5, 0, 0.12, 2.15, 0.38, '#56805f'), ...letters(f, 1.06, 2.35, 0.13, 'PASSPORT', '#dfe0d8', 0.14, 0.75), ...letters(f, 1.06, 2.19, 0.13, 'PHOTO', '#dfe0d8', 0.14, 0.75), f.slab(0.1, 0.55, 0, 0.09, 0.05, 2.0, '#b3b4b0'), f.slab(1.55, 1.68, 0, 0.12, 0, 2.95, '#b0b1ad'),
    ...painted(f, [[[2.45, 2.75], [2.9, 2.75], [3.25, 0.95], [2.95, 0.95]], [[3.35, 2.75], [3.7, 2.75], [4.75, 1.0], [4.5, 1.0]], [[4.3, 2.75], [4.7, 2.75], [5.15, 2.1], [5.15, 1.7]]], '#a9312f', 0.075), ...patch(f, [[2.7, 3.2, 2.05, 2.1], [3.55, 4.1, 1.85, 1.9]], '#c9c8c4', 0.085), f.slab(2.25, 5.25, 0, 0.13, 2.8, 0.16, '#a8a69c'),
    f.slab(5.55, 11.3, 0, 0.17, 2.98, 0.8, '#b0b4ba'), ...['THAI', 'ONE', 'ON'].flatMap((t, i) => letters(f, [6.75, 8.05, 9.1][i]!, 3.18, 0.38, t, ['#b98fc4', '#cf9a5f', '#5fae9f'][i]!, 0.19, 1.3, 0.22)), ...painted(f, [disc(9.95, 3.45, 0.16, 8), disc(10.35, 3.5, 0.2, 8), disc(10.75, 3.45, 0.16, 8)], '#cfb98a', 0.19), ...letters(f, 10.35, 3.07, 0.12, 'KITCHEN AND BAR', '#7d6f55', 0.19, 1.3),
    ...patch(f, [[5.8, 6.5, 0.85, 2.55]], '#3f2f4a', 0.06), ...letters(f, 6.15, 2.1, 0.22, 'NOW', '#c0568a', 0.075, 0.55), ...letters(f, 6.15, 1.8, 0.22, 'OPEN', '#c0568a', 0.075, 0.55), ...painted(f, [disc(8.35, 1.5, 0.3, 7), disc(8.6, 1.9, 0.24, 7), disc(8.2, 1.95, 0.2, 7)], '#3f5a3c', 0.06), ...painted(f, [disc(7.4, 1.95, 0.32, 8)], '#8a3a32', 0.055), ...patch(f, [[9.15, 10.35, 2.42, 2.92]], '#a58f5c', 0.06), ...numerals(f, 9.5, 2.56, 0.22, '327', '#2a2826', 0.075), ...shopDoor(f, 9.75, 1.3, '#9ea2a2'), f.slab(9.72, 9.78, 0, 0.1, 0.1, 2.2, '#9ea2a2'),
    f.slab(5.28, 5.5, 0, 0.12, 0, 2.98, '#a8a69c'), ...moon.box, ...[moon.left, moon.right].flatMap((g) => [...patch(g, [[0.02, 0.88, 3.02, 4.03]], '#2c3032', 0.015), ...painted(g, [disc(0.45, 3.53, 0.42, 10)], '#cfcec8', 0.03), ...letters(g, 0.45, 3.42, 0.2, 'THAI', '#2c3032', 0.045, 0.6)]),
    ...coat(S327, [0, 36.24, 0, 6.35], [], '#6e6a64', '#5d5a55', 'brick', 0.05), ...lane(BACK[327]),
  ];
};

const block = (mortar: string) => [{ material: 'brick' as const, mortar, window: 'none' as const }];
const entries: StreetEntry[] = [
  {
    osm: 'w184483369', archetype: 'shop-row', front: [-18.2, 2.2], note: '337 Spadina Avenue (Baldwin Street corner)',
    wall: BUFF, roof: '#67686a', trim: MINT, glass: '#4a4f49', bands: block('#a8987a'), roofShape: { shape: 'flat' },
    shop: { height: 3.75, frame: MINT, riser: { height: 0.62, colour: MINT } }, shops: [{ from: 11.12, to: 15.28, height: 3.75, mullions: { count: 3 } }],
    parts: cornerStore(),
  },
  {
    osm: 'w184483649', archetype: 'shop-row', front: [-17.42, 4.95], note: '333 Spadina Avenue',
    wall: '#55534f', roof: '#5b5c5d', trim: METAL, glass: '#4d4a45', bands: block('#66645f'), roofShape: { shape: 'flat' },
    shop: { height: 3.0, frame: METAL, riser: { height: 0.66, colour: '#2a2c2e' } },
    shops: [{ from: 0.45, to: 1.6, door: { at: 0.6, width: 0.8 } }, { from: 1.68, to: 2.52, door: { at: 0.4, width: 0.52 } }, { from: 2.55, to: 5.48 }],
    parts: fish(),
  },
  {
    osm: 'w184483647', archetype: 'shop-row', front: [-17.38, 4.93], note: '331 Spadina Avenue',
    wall: '#55534f', roof: '#5b5c5d', trim: METAL, glass: '#3f4542', bands: block('#66645f'), roofShape: { shape: 'flat' },
    shop: { height: 3.88, frame: '#3e6a49', riser: { height: 0.7, colour: '#22433a' } },
    shops: [{ from: 0.05, to: 1.95, signHeight: 1.18, fascia: '#ac2f36', frame: '#24332c', door: { at: 0.95, width: 0.95 } }, { from: 1.96, to: 5.38, signHeight: 1.18, fascia: '#ac2f36', mullions: { count: 1 } }],
    parts: sushi(),
  },
  {
    osm: 'w184483648', archetype: 'shop-row', front: [-17.42, 4.98], note: '329 Spadina Avenue',
    wall: '#55534f', roof: '#5b5c5d', trim: METAL, glass: '#59503f', bands: block('#66645f'), roofShape: { shape: 'flat' },
    shop: { height: 2.98, frame: '#26282a', riser: { height: 0.62, colour: '#26282a' } },
    shops: [{ from: 0.1, to: 1.05, frame: '#9b9d9b', door: { at: 0.47, width: 0.68 } }, { from: 1.18, to: 5.26, mullions: { count: 1 }, door: { at: 3.35, width: 0.95 } }],
    parts: knits(),
  },
  {
    osm: 'w184483646', archetype: 'shop-row', front: [-17.44, 4.93], note: '327 Spadina Avenue',
    wall: '#55534f', roof: '#5b5c5d', trim: METAL, glass: '#4a5152', bands: block('#66645f'), roofShape: { shape: 'flat' },
    shop: { height: 2.98, frame: '#9ea2a2', riser: { height: 0.75, colour: '#a8a69c' } },
    shops: [
      { from: 0.6, to: 1.55, frame: '#b0b1ad', door: { at: 0.47, width: 0.68 } }, { from: 1.6, to: 2.24, frame: '#b0b1ad', riser: { height: 0.62, colour: '#2a2c2e' } }, { from: 2.26, to: 5.26, fill: '#26282b', riser: { height: 0.85, colour: '#7f8488' }, mullions: { count: 1 } },
      { from: 5.55, to: 11.3, riser: { height: 0.68, colour: '#b7bab9' }, mullions: { count: 2 }, door: { at: 4.2, width: 1.3 } },
    ],
    parts: pair(),
  },
];
export default entries;
