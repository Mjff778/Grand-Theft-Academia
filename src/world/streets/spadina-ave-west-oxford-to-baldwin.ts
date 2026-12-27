import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { archRing, brick, disc, keystone, mural, panels, plate, row, shopDoor, teeth } from '../profiles/kit/shop-front.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const BLACK = '#1e1e20', PANE = '#3b454c', WHITE = '#d6d5d0', BROWN = '#4e3d36';
type Box = readonly [s0: number, s1: number, y0: number, y1: number];

function coat(f: WallFrame, [s0, s1, y0, y1]: Box, holes: readonly Box[], colour: string, mortar: string, surface: 'brick' | 'painted-brick' | 'rough-stone' | 'panel' | 'siding' = 'brick', out = 0.07): RoofPart[] {
  const edges = [...new Set([s0, s1, ...holes.flatMap(([a, b]) => [a, b])])].filter((s) => s >= s0 && s <= s1).sort((p, q) => p - q);
  return edges.slice(1).flatMap((b, i) => {
    const a = edges[i]!, mid = (a + b) / 2, cuts = holes.filter((h) => h[0] < mid && h[1] > mid).sort((p, q) => p[2] - q[2]);
    const ys = [y0, ...cuts.flatMap((h) => [h[2], h[3]]), y1];
    return Array.from({ length: ys.length / 2 }, (_, k): [number, number] => [ys[2 * k]!, ys[2 * k + 1]!]).filter(([p, q]) => q - p > 0.02)
      .map(([p, q]): RoofPart => ({ type: 'wallCourse', path: [f.at(a, out), f.at(b, out)], y: +p.toFixed(2), height: +(q - p).toFixed(2), depth: out + 0.02, surface, mortar, colour }));
  });
}
const hole = (at: number, width: number, y0: number, y1: number): Box => [at - width / 2 - 0.05, at + width / 2 + 0.05, y0 - 0.05, y1 + 0.05];
const win = (foot: number, at: number, width: number, y0: number, y1: number, extra: Partial<WindowAt> = {}): WindowAt => ({ at, width, height: +(y1 - y0).toFixed(2), sill: +(y0 - foot).toFixed(2), ...extra });

function bayWindow(f: WallFrame, a: number, b: number, depth: number, side: number, y0: number, y1: number, glass: readonly (readonly [y: number, height: number])[], colour: string, frame: string, lights: readonly number[] = [1]): RoofPart[] {
  const pts = [[a, 0], [a + side, depth], [b - side, depth], [b, 0]] as const, at = pts.map(([s, t]) => f.at(s, t));
  return [
    { type: 'block', outline: at, y: y0, height: +(y1 - y0).toFixed(2), colour },
    { type: 'stripWindows', colour: frame, glass: PANE, windows: glass.flatMap(([y, height]) => [0, 1, 2].map((k) => ({ left: at[k]!, right: at[k + 1]!, y, height, ...(k === 1 ? { lights } : {}) }))) },
  ];
}
const bayGable = (f: WallFrame, a: number, b: number, depth: number, y: number, rise: number, colour: string): RoofPart => ({
  type: 'crystal', colour, corners: [0, depth + 0.12].flatMap((t): CrystalPoint[] => [f.at3(a - 0.12, t, y), f.at3(b + 0.12, t, y), f.at3(a - 0.12, t, y + 0.12), f.at3(b + 0.12, t, y + 0.12), f.at3((a + b) / 2, t, y + rise)]),
});
const rail = (f: WallFrame, s0: number, s1: number, colours: readonly string[], t = 0.42): RoofPart[] => {
  const n = Math.round((s1 - s0) / 0.15), step = (s1 - s0) / n;
  return [
    f.slab(s0 - 0.05, s1 + 0.05, t + 0.12, t + 0.16, 1.42, 0.04, '#8d8f92'), ...[s0 - 0.05, s1].map((s) => f.slab(s, s + 0.05, t + 0.12, t + 0.16, 0, 1.44, '#8d8f92')),
    ...Array.from({ length: n }, (_, k) => f.slab(s0 + step * (k + 0.12), s0 + step * (k + 0.88), t, t + 0.28 + 0.04 * (k % 3), 0.62 + 0.09 * ((k * 5) % 4), 0.78 - 0.09 * ((k * 5) % 4), colours[(k * 3 + (k >> 2)) % colours.length]!)),
  ];
};
const corbels = (f: WallFrame, a: number, b: number, y: number, colour: string, gap = 0.5): RoofPart[] => [f.slab(a, b, 0, 0.14, y + 0.18, 0.14, colour), ...teeth(f, a + 0.12, b - 0.12, y, 0.19, 0.2, 0.13, gap, colour)];
const partyWall = (f: WallFrame, s: number, colour: string, stone: string): RoofPart[] => [
  f.slab(s - 0.19, s + 0.19, 0, 0.12, 4.4, 2.8, colour), f.slab(s - 0.22, s + 0.22, 0, 0.18, 7.2, 0.55, stone), f.slab(s - 0.22, s + 0.22, 0, 0.2, 10.2, 1.95, colour),
];
const lift = (f: WallFrame, up: number): WallFrame => ({
  ...f, at3: (s, t, y) => f.at3(s, t, y + up), slab: (s0, s1, t0, t1, y, height, colour) => f.slab(s0, s1, t0, t1, y + up, height, colour),
});

const F428 = wallFrame([16.1, 1.22], [13.74, -6.95], [0, 0]), OX = wallFrame([12.26, -7.77], [-9.07, -1.63], [0, 0]), OXW = wallFrame([-8.99, -1.34], [-15.91, 0.65], [0, 0]);
const RED = '#823e31', ARCH = '#8f4a38', STONE = '#8d7f74', SHOPGREY = '#a5a7a9', GOLD = '#d9b23c';
const CORNER_AT: readonly [number, number] = [8.5, -1.2];
const arc = (out: number): (readonly [number, number])[] => Array.from({ length: 5 }, (_, k) => { const a = (k * Math.PI) / 8; return [CORNER_AT[0] + (1.2 + out) * Math.sin(a), CORNER_AT[1] + (1.2 + out) * Math.cos(a)] as const; });
const corner = (out: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: [CORNER_AT, ...arc(out)].map(([s, t]) => F428.at(s, t)), y, height, colour });
const roundHead = (f: WallFrame, s: number, half = 0.72): RoofPart[] => [...archRing(f, s, 9.88, half, half - 0.02, 0.24, ARCH, 5, 0.13), keystone(f, s, 10.42, 11.2, 0.12, STONE, 0.24)];
const stones = (f: WallFrame, a: number, b: number): RoofPart[] => [f.slab(a, b, 0, 0.13, 7.5, 0.24, STONE), f.slab(a, b, 0, 0.16, 8.36, 0.16, STONE)];
const cornice428 = (f: WallFrame, a: number, b: number): RoofPart[] => [f.slab(a, b, -0.3, 0.24, 11.72, 0.26, '#5c342c'), f.slab(a, b, 0, 0.1, 11.2, 0.1, ARCH), ...teeth(f, a + 0.1, b - 0.1, 11.36, 0.34, 0.16, 0.16, 0.42, '#7a3a2f')];
const greyCornice = (f: WallFrame, a: number, b: number, scrolls: readonly number[]): RoofPart[] => [
  f.slab(a, b, 0, 0.16, 3.98, 0.62, SHOPGREY), f.slab(a, b, 0, 0.34, 4.58, 0.18, '#8e8f90'), ...scrolls.map((s) => f.slab(s - 0.14, s + 0.14, 0, 0.42, 4.1, 0.9, '#b1b3b4')),
];
const TALL_S = 0.85, SS = wallFrame(F428.at(TALL_S - 0.16, 0), F428.at(TALL_S - 0.16, 2), F428.at(TALL_S, 1)), SN = wallFrame(F428.at(TALL_S + 0.16, 2), F428.at(TALL_S + 0.16, 0), F428.at(TALL_S, 1));

const F400 = wallFrame([19.56, 31.22], [0.23, -35.96], [0, 0]), C400 = wallFrame([18.26, 33.57], [19.56, 31.22], [0, 0]);
const NAS = wallFrame([5.09, 37.36], [18.26, 33.57], [0, 0]), NAB = wallFrame([-9.32, 41.5], [5.09, 37.36], [0, 0]), LANE = wallFrame([-29.17, -27.5], [-9.32, 41.5], [0, 0]);
const ROW = '#7f4236', SLATE = '#4f545a', BAND = '#8f8a7c', DARKWOOD = '#45392f', MAROON = '#642826';
const PINK = '#86494c', BUFF = '#7b664c', ORANGE = '#85482b', PLUM = '#66302d', OLD_WHITE = '#b9b7b2', TAN = '#625245';
const TWO = 4.2, THREE = 7.6;
const PAIRS: readonly (readonly [at: readonly [number, number], frame: string])[] = [
  [[1.4, 2.9], '#4a403b'], [[5.95, 7.52], '#cfcfcb'], [[10.92, 12.45], '#5a4a43'], [[21.05, 22.6], '#5a463d'], [[26.0, 27.5], '#5a463d'], [[30.8, 32.4], '#54423a'],
];
const pairWindows = (foot: number, y0: number, y1: number): WindowAt[] => PAIRS.flatMap(([at, frame]) => at.map((s) => win(foot, s, 0.92, y0, y1, { panes: [1, 2], frame })));
const pairHoles = (at: readonly number[]): Box[] => at.flatMap((s) => [hole(s, 0.92, 4.72, 6.58), hole(s, 0.92, 7.95, 9.78)]);
const pairStones = ([a, b]: readonly [number, number], lintel: string, sill: string): RoofPart[] => [
  F400.slab(a - 0.75, b + 0.75, 0, 0.13, 6.68, 0.3, lintel), F400.slab(a - 0.6, b + 0.6, 0, 0.16, 4.6, 0.12, sill), ...[a, b].map((s) => F400.slab(s - 0.6, s + 0.6, 0, 0.16, 7.8, 0.12, sill)),
  ...([[a - 1.25, a - 0.52], [a + 0.52, b - 0.52], [b + 0.52, b + 1.25]] as const).map(([p, q]) => F400.slab(p, q, 0, 0.1, 9.86, 0.12, lintel)),
];
const woodCornice = (f: WallFrame, a: number, b: number, colour = DARKWOOD): RoofPart[] => [f.slab(a, b, -0.3, 0.42, 11.5, 0.42, colour), f.slab(a, b, 0, 0.2, 11.22, 0.28, colour === DARKWOOD ? '#7f7764' : '#6d4a4c')];
const G_AT = 16.75, G_HALF = 2.85, G_FOOT = 11.95, G_TOP = 14.45;
const pier = (a: number, b: number): RoofPart[] => {
  const s = (a + b) / 2;
  return [
    ...[[4.45, 0.2, 0.2], [8.05, 0.24, 0.24], [8.38, 0.1, 0.16], [9.98, 0.12, 0.16], [10.14, 0.3, 0.24]].map(([y, h, out]) => F400.slab(a, b, 0, out!, y!, h!, '#5f5650')), F400.slab(a, b, 0, 0.1, 6.75, 0.24, '#7d6a5c'),
    disc(F400, s, 7.52, 0.27, '#74513f', 0.05, 0.2, 1.2), disc(F400, s, 7.52, 0.15, '#8a6450', 0.1, 0.27, 1.2), disc(F400, s, 11.0, 0.24, '#74382d', 0.05, 0.14),
  ];
};
const boldCornice = (a: number, b: number, colour: string, dark: string): RoofPart[] => [F400.slab(a, b, -0.5, 0.45, 12.32, 0.3, colour), F400.slab(a, b, -0.4, 0.12, 11.8, 0.55, dark), ...teeth(F400, a + 0.2, b - 0.2, 11.86, 0.46, 0.2, 0.38, 0.55, colour)];

const F390 = wallFrame([15.22, 11.9], [7.01, -16.64], [0, 0]), N398 = wallFrame([7.01, -16.64], [-14.04, -10.59], [0, 0]);
const NAVY = '#383b46', SHINGLE = '#574a45', LIME = '#94b53a', SKY = '#86b4c6';
const F386 = wallFrame([14.06, 3.32], [10.99, -7.35], [0, 0]);

const F380 = wallFrame([9.66, 6.65], [5.34, -8.34], [0, 0]), N380 = wallFrame([5.34, -8.34], [-10.13, -3.89], [0, 0]);
const CRIMSON = '#7f3a35', CARVED = '#5f2d28', ORIEL = '#c9c8c4';
const triplet = (ats: readonly number[]): RoofPart[] => ats.flatMap((s) => archRing(F380, s, 10.3, 0.58, 0.56, 0.2, '#6f322d', 4, 0.1));

const F376 = wallFrame([14.17, 2.7], [11.05, -8.16], [0, 0]), BAL = wallFrame([-12.16, 10.28], [14.17, 2.7], [0, 0]);
const CONCRETE = '#a29d92', PLUM_AWNING = '#6f3a42', PAINTED = '#8e322e';
const pairOver = (f: WallFrame, s: number): RoofPart[] => [f.slab(s - 0.85, s + 0.85, 0, 0.14, 7.17, 0.12, CONCRETE)];
const steelWindows = (f: WallFrame, ats: readonly number[]): RoofPart => ({
  type: 'stripWindows', colour: '#5d5650', glass: PANE,
  windows: ats.flatMap((s) => [...[-0.48, 0.48].map((d) => ({ left: f.at(s + d - 0.29, 0), right: f.at(s + d + 0.29, 0), y: 7.3, height: 1.42 })), { left: f.at(s - 0.77, 0), right: f.at(s + 0.77, 0), y: 4.48, height: 1.44, lights: [1, 1] }]),
});

export default [
  {
    osm: 'w264538347', archetype: 'shop-row', front: [12.61, -2.73], note: '376-378 Spadina Avenue (Baldwin Street corner)',
    wall: '#8e4e39', roof: '#77736d', trim: CONCRETE, glass: PANE,
    bands: brick(4.3, '#a27a66').map((b) => ({ ...b, window: 'none' as const })), roofShape: { shape: 'flat' },
    mouldings: { cornice: { colour: '#5c5550', height: 0.12, out: 0.1 } },
    shop: { height: 4.25, frame: '#33302f', riser: { height: 0.72, colour: PAINTED } },
    shops: [
      { from: 0.55, to: 5.6, signHeight: 1.15, fascia: '#35568c', awning: PLUM_AWNING, mullions: { count: 3 }, door: { at: 2.7, width: 0.95 } },
      { from: 5.95, to: 10.95, height: 3.95, signHeight: 0.95, fascia: '#b3aea4', awning: PLUM_AWNING, mullions: { count: 3 }, door: { at: 1.9, width: 0.95 } },
      { wall: [7.06, 4.75], from: 0.35, to: 5.0, height: 3.65, signHeight: 0.95, sign: { text: 'HOLD THE PHONE  REPAIRS', colour: '#c2502c', textColour: '#ece2cc', weight: 'bold' }, frame: '#2d2c2c', riser: { height: 0.62, colour: '#93a83e' }, mullions: { count: 2 }, door: { at: 3.75, width: 0.95 } },
      { wall: [7.06, 4.75], from: 5.3, to: 8.7, height: 2.7, mullions: { count: 2 }, door: { at: 2.7, width: 0.95 } },
      { wall: [7.06, 4.75], from: 9.3, to: 12.7, height: 2.7, mullions: { count: 1 }, door: { at: 2.7, width: 0.95 } },
      { wall: [7.06, 4.75], from: 13.8, to: 18.6, height: 3.9, signHeight: 0.95, fascia: '#a9a49a', mullions: { count: 4 }, door: { at: 3.15, width: 0.95 } },
      { wall: [7.06, 4.75], from: 19.9, to: 26.7, height: 4.0, signHeight: 1.1, fascia: '#8e4e39', riser: { height: 0.62, colour: PAINTED }, mullions: { count: 4 } },
    ],
    parts: [
      steelWindows(F376, [1.87, 4.62, 6.98, 9.78]), steelWindows(BAL, [15.6, 22.0, 25.5]), ...[1.87, 4.62, 6.98, 9.78].flatMap((s) => pairOver(F376, s)), ...[15.6, 22.0, 25.5].flatMap((s) => pairOver(BAL, s)),
      F376.slab(0, 11.3, 0, 0.12, 4.27, 0.16, CONCRETE), BAL.slab(13.7, 27.4, 0, 0.12, 4.27, 0.16, CONCRETE), BAL.slab(0, 13.7, 0, 0.12, 3.62, 0.14, CONCRETE),
      ...[5.98, 8.78].flatMap((y) => [F376.slab(0, 11.3, 0, 0.08, y, 0.07, '#7c4030'), BAL.slab(13.7, 27.4, 0, 0.08, y, 0.07, '#7c4030')]),
      ...shopDoor(F376, 3.25, 0.95, '#33302f'), ...shopDoor(F376, 7.85, 0.95, '#33302f'), ...shopDoor(BAL, 4.1, 0.95, '#2d2c2c'), ...shopDoor(BAL, 8.0, 0.95, '#33302f'), ...shopDoor(BAL, 12.0, 0.95, '#33302f'), ...shopDoor(BAL, 16.95, 0.95, '#33302f'),
      ...[[F376, 3.08, 2.25], [BAL, 25.0, 1.55]].flatMap(([f, s, half]) => {
        const F = f as WallFrame, at = s as number, h = half as number, size = h * 0.19;
        return [...(F === BAL ? [F.slab(at - h - 0.15, at + h + 0.15, 0, 0.12, 3.12, 1.05, '#35568c')] : []), disc(F, at, 3.67, h, '#cfc8b2', 0.08, 0.16, 0.46 / h), ...lettering(F, at - textWidth('ODDS N SODS', size) / 2, 3.67 - size / 2, size, 'ODDS N SODS', '#6d6a63', { bold: 0.2, t: 0.16, deep: 0.05 })];
      }),
      ...panels(F376, [[0, 0.55, 0, 2.95], [5.6, 5.95, 0, 2.95], [10.95, 11.3, 0, 2.95]], PAINTED, 0.12), ...panels(BAL, [[5.05, 5.3, 0, 2.7], [8.7, 9.3, 0, 3.1], [12.7, 13.6, 0, 3.1], [26.7, 27.4, 0, 2.9], [18.6, 19.9, 0, 0.7], [5.6, 12.7, 2.72, 3.6]], PAINTED, 0.09),
      ...panels(BAL, [[0, 0.35, 0, 3.6], [5.0, 5.05, 0, 3.6], [0.35, 5.0, 2.62, 2.72]], '#93a83e', 0.1),
      { type: 'crystal', colour: '#5d3b40', corners: [13.7, 18.7].flatMap((s) => [BAL.at3(s, 0.05, 3.0), BAL.at3(s, 0.05, 2.82), BAL.at3(s, 0.95, 2.62), BAL.at3(s, 0.95, 2.52)]) },
      F376.slab(0.6, 2.2, 0.15, 0.6, 0, 0.75, '#8b6b48'), ...rail(F376, 4.0, 5.3, ['#4b5670', '#5f7a52', '#a59a86', '#a33a3a', '#7a8fa8'], 0.15), F376.slab(9.0, 10.8, 0.15, 0.55, 0, 0.9, '#7a4a45'),
      ...([[0.85, '#4f86a8'], [1.2, '#c2b36a'], [1.55, '#7f6aa0'], [1.9, '#6f9a5a']] as const).map(([s, c]) => F376.slab(s - 0.13, s + 0.13, 0.25, 0.5, 0.75, 0.55, c)),
    ],
  },
  {
    osm: 'w968642563', archetype: 'shop-row', front: [7.5, -0.84], note: '380-384 Spadina Avenue',
    wall: CRIMSON, roof: '#55575a', trim: '#4a3631', glass: PANE,
    bands: brick(4.7, '#642e2a', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, frame: BROWN, lintel: 'none', windows: [
        win(4.7, 2.15, 0.78, 4.92, 6.95, { panes: [1, 2] }), win(4.7, 3.5, 1.1, 4.92, 6.95), win(4.7, 4.68, 0.78, 4.92, 6.95, { panes: [1, 2] }),
        win(4.7, 11.5, 0.75, 5.05, 6.95, { panes: [1, 2] }), win(4.7, 12.8, 1.1, 5.05, 6.95, { panes: [1, 2] }), win(4.7, 14.05, 0.75, 5.05, 6.95, { panes: [1, 2] }),
      ] },
      { height: 3.6, frame: BROWN, lintel: 'none', windows: [...row([2.4, 3.35, 4.3], 0.72, 2.35, { head: 'round', panes: [1, 2], sill: 0.25 }), ...row([11.8, 12.8, 13.8], 0.72, 2.35, { head: 'round', panes: [1, 2], sill: 0.25 })] },
    ],
    shop: { height: 4.05, frame: '#3a2f2c', riser: { height: 0.62, colour: '#3a2f2c' } },
    shops: [
      { from: 0.45, to: 5.2, signHeight: 1.15, sign: { text: 'SPOKE TOO SOON CYCLES', colour: BLACK, textColour: '#cba564', weight: 'bold' }, mullions: { count: 4 }, door: { at: 2.4, width: 1.0 } },
      { from: 5.6, to: 10.25, height: 4.0, signHeight: 1.0, sign: { text: ' SLICE OF LIFE PIZZA ', colour: '#a3252e', textColour: '#ecdcd6', weight: 'bold' }, frame: '#2c2b2d', mullions: { count: 3 }, door: { at: 2.8, width: 1.0 } },
      { from: 10.9, to: 15.05, height: 2.9, frame: '#4a3a30', riser: { height: 0.85, colour: '#84332e' }, mullions: { count: 1 }, door: { at: 3.45, width: 0.85 } },
    ],
    parts: [
      ...shopDoor(F380, 2.85, 1.0, '#3a2f2c'), ...shopDoor(F380, 8.4, 1.0, '#2c2b2d'), ...shopDoor(F380, 14.35, 0.85, '#4a3a30'),
      F380.slab(0, 5.4, 0, 0.36, 4.42, 0.24, '#40332f'), F380.slab(5.4, 10.35, 0, 0.12, 4.05, 0.62, '#5a2a27'), F380.slab(10.35, 15.6, 0, 0.36, 4.42, 0.24, '#40332f'),
      ...[0.2, 5.45, 10.6, 15.35].flatMap((s) => [F380.slab(s - 0.2, s + 0.2, 0, 0.18, 0, 2.55, '#7a3029'), ...[-0.13, 0, 0.13].map((d) => F380.slab(s + d - 0.045, s + d + 0.045, 0, 0.2, 2.55, 1.3, '#54423a')), F380.slab(s - 0.24, s + 0.24, 0, 0.26, 3.85, 0.3, '#57463c')]),
      F380.slab(10.9, 15.05, 0, 0.12, 2.9, 1.5, '#5e4b3a'), F380.slab(11.35, 14.95, 0, 0.17, 3.05, 0.68, '#d3d0c6'), ...lettering(F380, 11.55, 3.2, 0.36, 'BASKET CASES', '#232021', { bold: 0.24, t: 0.17, deep: 0.05 }),
      ...([[1.6, 2.75], [2.8, 4.15], [4.2, 5.25]] as const).map(([a, b]) => F380.slab(a, b, 0, 0.15, 7.08, 0.3, '#b8b2a6')), F380.slab(1.7, 5.1, 0, 0.14, 4.78, 0.12, '#a79f92'),
      F380.slab(10.95, 14.65, 0, 0.14, 7.08, 0.33, ORIEL), F380.slab(10.95, 14.65, 0, 0.14, 4.86, 0.14, ORIEL), ...panels(F380, [[10.95, 11.08, 5.0, 7.08], [11.93, 12.2, 5.0, 7.08], [14.48, 14.65, 5.0, 7.08]], '#bdb9b2', 0.1),
      ...([[0, 6.0], [9.75, 15.6]] as const).flatMap(([a, b]) => [F380.slab(a, b, 0, 0.12, 7.5, 0.48, CARVED), ...teeth(F380, a + 0.2, b - 0.2, 7.58, 0.32, 0.3, 0.17, 0.62, '#71362f'), F380.slab(a, b, 0, 0.2, 8.02, 0.18, a === 0 ? '#77787a' : '#6a3530')]),
      ...triplet([2.4, 3.35, 4.3]), ...triplet([11.8, 12.8, 13.8]),
      ...([[0, 5.35], [10.4, 15.6]] as const).flatMap(([a, b]) => corbels(F380, a, b, 11.55, '#6f322d', 0.55)), F380.slab(0, 15.6, -0.3, 0.2, 12.2, 0.35, '#5a2b27'), ...[0.18, 5.38, 10.38, 15.42].map((s) => F380.slab(s - 0.18, s + 0.18, 0, 0.14, 8.2, 4.3, '#713630')),
      ...coat(F380, [5.56, 10.2, 4.7, 12.2], [[6.35, 9.85, 4.7, 11.0]], '#5e493c', '#4a3a31'), ...archRing(F380, 8.05, 9.95, 2.1, 2.05, 0.34, '#74503f', 9, 0.16),
      plate(F380, [[6.25, 8.3], [9.85, 8.3], [9.85, 9.9], [9.55, 10.75], [8.9, 11.45], [8.05, 11.72], [7.2, 11.45], [6.55, 10.75], [6.25, 9.9]], ORIEL, 0.09),
      ...bayWindow(F380, 6.3, 9.8, 0.55, 0.75, 4.7, 8.35, [[5.05, 2.0]], ORIEL, '#dad9d5', [1]), F380.slab(6.2, 9.9, 0, 0.7, 7.65, 0.2, '#d6d5d1'),
      F380.slab(7.0, 9.1, 0, 0.6, 8.35, 3.2, ORIEL), F380.slab(6.9, 9.2, 0, 0.75, 11.5, 0.22, '#d6d5d1'),
      { type: 'stripWindows', colour: '#dad9d5', glass: PANE, windows: [{ left: F380.at(7.1, 0.6), right: F380.at(9.0, 0.6), y: 8.5, height: 2.65, lights: [1, 1] }, { left: F380.at(6.4, 0.1), right: F380.at(7.0, 0.1), y: 8.45, height: 2.0 }, { left: F380.at(9.1, 0.1), right: F380.at(9.7, 0.1), y: 8.45, height: 2.0 }] },
      ...mural(lift(N380, 7.15), 0.2, 14.5, 4.6, '#3a3838', ['#a8a4a6', '#8a2f35', '#6d2a4a', '#b8b4b0', '#4f6f86', '#262527']),
    ],
  },
  {
    osm: 'w804618148', archetype: 'shop-row', front: [12.53, -2.01], note: '386-388 Spadina Avenue',
    wall: '#714638', roof: '#6b6c6d', trim: '#46403c', glass: '#56626a',
    bands: brick(3.9, '#5a382d'), roofShape: { shape: 'flat' },
    floors: [{ height: 2.9, frame: '#a8a6a0', lintel: 'none', windows: [win(3.9, 2.95, 4.7, 4.25, 6.05, { panes: [4, 1] }), ...[6.6, 7.8, 9.1, 10.32].map((s) => win(3.9, s, 0.74, 4.08, 6.15, { frame: '#5b534c' }))] }],
    mouldings: { cornice: { colour: '#3b3633', height: 0.12, out: 0.08 } },
    shop: { height: 3.75, frame: '#8f8d87', riser: { height: 0.95, colour: '#6a4032', material: 'brick' } },
    shops: [
      { from: 0.1, to: 3.9, signHeight: 0.85, sign: { text: 'HIGH THREAD ACCOUNT', colour: '#dbd9d2', textColour: '#33292a', weight: 'bold' }, mullions: { count: 3 } },
      { from: 3.98, to: 5.22, signHeight: 0.85, sign: { text: 'FLOSS BOSS', colour: '#dfe3ea', textColour: '#2b4d92', weight: 'bold' }, door: { at: 0.62, width: 0.9 } },
      { from: 5.95, to: 10.85, height: 2.9, frame: '#2b2726', riser: { height: 0.62, colour: '#57392e', material: 'brick' }, mullions: { count: 4 }, door: { at: 3.55, width: 1.7 } },
    ],
    parts: [
      ...coat(F386, [5.4, 11.1, 2.95, 6.9], [6.6, 7.8, 9.1, 10.32].map((s) => hole(s, 0.74, 4.08, 6.15)), '#604438', '#4a342b'), F386.slab(5.45, 11.1, 0, 0.12, 3.9, 0.1, '#4d362c'),
      ...shopDoor(F386, 4.6, 0.9, '#8f8d87'), ...shopDoor(F386, 9.5, 1.7, '#2b2726'),
      F386.slab(6.7, 9.1, 0, 0.14, 2.95, 0.2, '#a62f2c'), ...lettering(F386, 6.75, 3.25, 0.5, 'JADE INN', '#b23a34', { bold: 0.24, t: 0.07, deep: 0.12 }),
      F386.slab(0.1, 3.9, 0, 0.16, 2.88, 0.18, '#a62f35'), F386.slab(5.35, 5.6, 0, 0.75, 3.75, 0.6, '#2b2726'), F386.slab(5.33, 5.62, 0.1, 0.7, 3.8, 0.5, '#a03a2c'),
      ...rail(F386, 0.5, 2.9, ['#5b4778', '#8f3f50', '#36507a', '#6f2b34', '#7d5f36'], 0.15),
    ],
  },
  {
    osm: 'w804618040', archetype: 'shop-row', front: [11.11, -2.37], note: '390-398 Spadina Avenue (Nassau Street corner)',
    wall: '#7a7065', roof: '#5b5a59', trim: '#3a3634', glass: PANE,
    bands: brick(3.95, '#686056'), roofShape: { shape: 'flat' },
    floors: [{ height: 2.0, frame: WHITE, lintel: 'none', windows: [
      win(3.95, 3.0, 3.7, 4.6, 5.9, { frame: '#1f2024', panes: [3, 1] }), win(3.95, 9.2, 4.8, 4.25, 5.88, { panes: [5, 1] }),
      ...[13.6, 15.25, 16.9].map((s) => win(3.95, s, 0.88, 4.2, 5.85, { panes: [1, 2] })), ...[18.9, 20.55, 22.25].map((s) => win(3.95, s, 0.86, 4.2, 5.8, { head: 'segment', panes: [1, 2] })),
      ...[25.25, 28.05].map((s) => win(3.95, s, 0.86, 4.05, 5.5, { head: 'segment', frame: '#2a2c34' })),
    ] }],
    shop: { height: 4.15, frame: '#8d8c88', riser: { height: 0.62, colour: '#8d8c88' } },
    shops: [
      { from: 0.3, to: 5.65, height: 4.3, signHeight: 1.05, sign: { text: 'DRAGON PAVILION', colour: '#b02a2c', textColour: '#d6b45c', font: 'serif', weight: 'bold' }, frame: '#2b2d33', riser: { height: 0.85, colour: '#2f3138' }, mullions: { count: 2 }, door: { at: 1.25, width: 1.3 } },
      { from: 6.35, to: 11.95, signHeight: 1.15, sign: { text: 'ONCE UPON A TIMEX WATCHES', colour: '#1f2023', textColour: '#dcdcd8', weight: 'bold' }, frame: '#b9b8b3', riser: { height: 0.72, colour: '#aeb0ad' }, mullions: { count: 3 }, door: { at: 1.95, width: 0.95 } },
      { from: 12.35, to: 17.5, height: 3.95, signHeight: 0.95, sign: { text: 'JELLY GOOD TEA', colour: '#d3d8d6', textColour: '#2a2826', weight: 'bold' }, frame: '#a3a29c', mullions: { count: 3 }, door: { at: 1.05, width: 0.95 } },
      { from: 18.2, to: 23.1, height: 3.7, signHeight: 0.85, sign: { text: '  PRINT CHARMING', colour: '#1d1f1d', textColour: '#dfe2da', weight: 'bold' }, frame: '#a8a98c', mullions: { count: 3 }, door: { at: 0.6, width: 0.85 } },
      { from: 23.6, to: 29.5, height: 3.55, signHeight: 0.85, sign: { text: 'COSMIC GRIND CAFE | BAR', colour: '#22232a', textColour: '#e4e4e2', weight: 'bold' }, frame: '#24252b', riser: { height: 0.62, colour: '#24252b' }, mullions: { count: 2 }, door: { at: 1.75, width: 0.95 } },
      { wall: [-0.36, -14.52], from: 0.2, to: 4.6, height: 3.5, signHeight: 0.85, sign: { text: 'SPECIALTY COFFEE', colour: '#22232a', textColour: '#dcdcda', weight: 'regular' }, frame: '#24252b', riser: { height: 0.62, colour: '#24252b' } },
      { wall: [-0.36, -14.52], from: 14.75, to: 15.85, height: 2.6, frame: '#33363a', door: { at: 0.55, width: 0.8 } },
      { wall: [-0.36, -14.52], from: 16.7, to: 19.6, height: 2.75, frame: '#33363a', mullions: { count: 1 }, door: { at: 0.75, width: 0.95 } },
    ],
    parts: [
      ...shopDoor(F390, 1.55, 1.3, '#2b2d33'), ...shopDoor(F390, 8.3, 0.95, '#b9b8b3'), ...shopDoor(F390, 13.4, 0.95, '#a3a29c'), ...shopDoor(F390, 18.8, 0.85, '#a8a98c'), ...shopDoor(F390, 25.35, 0.95, '#24252b'), ...shopDoor(N398, 15.3, 0.8, '#33363a'), ...shopDoor(N398, 17.45, 0.95, '#33363a'),
      ...coat(F390, [0, 6.0, 0, 7.2], [[0.3, 5.65, 0, 4.3], hole(3.0, 3.7, 4.6, 5.9)], '#474a51', '#33353b', 'rough-stone', 0.09),
      plate(F390, [[1.6, 7.2], [4.6, 7.2], [3.1, 8.2]], '#474a51', 0.09, -0.2),
      ...([[0, 7.2, 1.55, 7.2], [1.45, 7.18, 3.15, 8.18], [3.05, 8.18, 4.75, 7.18], [4.65, 7.2, 6.0, 7.2]] as const).map(([a, y0, b, y1]): RoofPart => ({ type: 'crystal', colour: '#33353b', corners: [-0.25, 0.3].flatMap((t) => [F390.at3(a, t, y0), F390.at3(b, t, y1), F390.at3(b, t, y1 + 0.26), F390.at3(a, t, y0 + 0.26)]) })),
      ...[0.2, 5.8].map((s) => F390.slab(s - 0.2, s + 0.2, -0.25, 0.36, 7.1, 0.5, '#3a3c43')),
      F390.slab(0.3, 5.0, 0, 0.3, 2.42, 0.78, '#c69f30'), ...lettering(F390, 0.5, 2.6, 0.44, 'ALL DAY DIM SUM', '#a3282a', { bold: 0.22, t: 0.3, deep: 0.05 }),
      F390.slab(1.25, 1.5, 0.1, 0.95, 4.6, 0.95, '#26262a'), F390.slab(1.22, 1.53, 0.18, 0.88, 4.68, 0.8, '#c69f30'),
      ...[3.1, 4.75].flatMap((s) => [...panels(F390, [[s - 0.52, s + 0.52, 2.3, 2.34], [s - 0.52, s + 0.52, 0.98, 1.02], [s - 0.52, s - 0.48, 1.0, 2.32], [s + 0.48, s + 0.52, 1.0, 2.32]], '#52b36a', 0.1), disc(F390, s, 1.75, 0.24, '#c2606c', 0.04, 0.09), disc(F390, s + 0.18, 1.4, 0.16, '#7a62b0', 0.04, 0.09)]),
      ...coat(F390, [6.0, 12.0, 4.15, 7.2], [hole(9.2, 4.8, 4.25, 5.88)], '#7f7e82', '#66656a', 'panel'), F390.slab(6.0, 12.0, -0.2, 0.12, 7.12, 0.16, '#55555a'), ...panels(F390, [[6.02, 6.35, 0, 4.15]], '#b9b8b3', 0.12),
      F390.slab(12.0, 17.6, -0.2, 0.14, 7.0, 0.32, '#3c4038'), ...[12.1, 17.7].map((s) => F390.slab(s - 0.16, s + 0.16, -0.25, 0.3, 7.1, 0.42, '#35332f')),
      ...coat(F390, [17.6, 23.4, 3.75, 7.0], [18.9, 20.55, 22.25].map((s) => hole(s, 0.86, 4.2, 5.8)), '#a69678', '#8c7f66'), ...panels(F390, [[17.6, 18.2, 0, 3.75], [23.1, 23.4, 0, 3.75]], '#a69678', 0.09), ...archRing(F390, 20.55, 6.35, 0.55, 0.53, 0.22, '#94866c', 5, 0.11),
      ...[18.9, 20.55, 22.25].map((s) => F390.slab(s - 0.58, s + 0.58, 0, 0.17, 4.04, 0.14, WHITE)), F390.slab(17.6, 23.5, -0.2, 0.26, 6.98, 0.3, '#93866f'),
      disc(F390, 18.72, 3.27, 0.34, LIME, 0.06, 0.15), disc(F390, 18.72, 3.27, 0.19, '#1d1f1d', 0.1, 0.18),
      ...coat(F390, [23.4, 29.7, 3.85, 6.0], [25.25, 28.05].map((s) => hole(s, 0.86, 4.05, 5.5)), NAVY, '#2b2d36', 'painted-brick'), F390.slab(23.4, 30.1, 0, 0.45, 3.58, 0.24, '#25262d'), F390.slab(23.4, 23.6, 0, 0.1, 0, 3.58, NAVY), F390.slab(29.5, 29.7, 0, 0.1, 0, 3.58, NAVY),
      { type: 'crystal', colour: NAVY, corners: [23.4, 29.7].flatMap((s) => [F390.at3(s, 0, 5.95), F390.at3(s, -5.1, 9.12), F390.at3(s, -10.4, 5.95)]) },
      ...([[0.5, 5.86, -5.15, 9.2], [-10.9, 5.86, -5.05, 9.2]] as const).map(([t0, y0, t1, y1]): RoofPart => ({ type: 'crystal', colour: SHINGLE, corners: [23.4, 30.05].flatMap((s) => [F390.at3(s, t0, y0), F390.at3(s, t1, y1), F390.at3(s, t0, y0 + 0.16), F390.at3(s, t1, y1 + 0.2)]) })),
      ...coat(N398, [0, 14.1, 3.55, 5.98], [[5.95, 7.65, 3.55, 5.6], hole(11.0, 0.85, 3.55, 4.85)], '#434650', '#30323a', 'siding'), { type: 'wallCourse', path: [N398.at(0.6, 0.02), N398.at(9.8, 0.02)], y: 5.98, height: 0.02, depth: 0.04, colour: NAVY },
      ...bayWindow(N398, 6.0, 7.6, 0.55, 0.3, 3.45, 5.45, [[4.0, 1.25]], '#3b3e48', '#2a2c33'), plate(N398, [[5.85, 5.45], [7.75, 5.45], [7.4, 5.85], [6.2, 5.85]], SHINGLE, 0.62), N398.window(11.0, 3.6, 0.85, 1.2, '#2a2c33', PANE, { depth: 0.12 }),
      ...mural(N398, 4.75, 7.65, 2.95, '#7a86b8', ['#b0566a', '#6a4a92', '#c98a7a', '#8f5aa0', '#a83a4a', '#c9a08c']), N398.slab(7.65, 8.65, 0, 0.1, 0, 2.95, '#5d7f9a'), N398.slab(7.75, 8.55, 0, 0.14, 0.05, 2.2, '#3c3f47'),
      ...coat(N398, [8.65, 14.1, 0.6, 2.5], [], '#c2c6c6', '#9ea3a4', 'siding'), ...panels(N398, [[8.65, 14.1, 0, 0.6], [8.65, 14.1, 2.5, 3.55], [14.1, 21.9, 3.75, 4.12]], SKY, 0.09),
      ...coat(N398, [14.1, 21.9, 0.6, 3.75], [[14.75, 15.85, 0.6, 2.6], [16.7, 19.6, 0.6, 2.75]], '#cfd0cd', '#b3b4b1', 'painted-brick'), ...panels(N398, [[14.1, 14.75, 0, 0.6], [15.85, 16.7, 0, 0.6], [19.6, 21.9, 0, 0.6]], SKY, 0.09), disc(N398, 20.4, 2.0, 0.4, '#23313c', 0.05, 0.12), disc(N398, 20.4, 2.0, 0.26, SKY, 0.08, 0.15),
    ],
  },
  {
    osm: 'w804618039', archetype: 'shop-row', front: [9.9, -2.37], note: '400-426 Spadina Avenue (Nassau Street corner)',
    wall: ROW, roof: '#4c4d4f', trim: '#57453d', glass: PANE,
    bands: brick(4.2, '#66352b'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, lintel: 'none', windows: [...pairWindows(TWO, 4.72, 6.58), win(TWO, 16.8, 2.45, 4.78, 6.72, { panes: [2, 2], frame: '#5a463d' }), win(TWO, 36.9, 2.9, 5.25, 6.6, { panes: [2, 2], frame: '#4a3a33' })] },
      { height: 3.6, lintel: 'none', windows: [
        ...pairWindows(THREE, 7.95, 9.78), ...[15.95, 17.55].map((s) => win(THREE, s, 0.95, 7.95, 9.85, { panes: [1, 2], frame: '#4a3a33' })), win(THREE, 36.9, 2.9, 8.45, 9.85, { panes: [2, 2], frame: '#4a3a33' }),
        ...[46.85, 51.9, 57.0].map((s) => win(THREE, s, 1.95, 8.15, 9.9, { panes: [2, 1], frame: '#543c37' })),
      ] },
    ],
    shop: { height: 4.2, frame: '#3a3836', riser: { height: 0.62, colour: '#3a3836' } },
    shops: [
      { from: 0.75, to: 4.0, height: 3.7, signHeight: 1.1, sign: { text: 'CRISPY KARMA CAFE', colour: '#27463c', textColour: '#e6e6e2', weight: 'bold' }, frame: '#d2d2ce', riser: { height: 0.65, colour: SLATE }, mullions: { count: 1 } },
      { from: 4.55, to: 8.95, height: 3.75, signHeight: 0.55, fascia: '#cbccca', frame: '#a98a58', riser: { height: 0.75, colour: '#a98a58' }, mullions: { count: 4 }, door: { at: 2.9, width: 0.85 } },
      { from: 9.6, to: 13.95, signHeight: 1.45, sign: { text: 'SEE HERE EYEWEAR', colour: BLACK, textColour: '#c79a4a', weight: 'regular' }, frame: '#2c2c2e', riser: { height: 0.75, colour: '#38383a' }, mullions: { count: 2 }, door: { at: 1.4, width: 1.05 } },
      { from: 14.35, to: 19.05, height: 3.65, signHeight: 0.7, sign: { text: 'THREADBARE FASHIONS', colour: '#d3d2cd', textColour: '#ad2c30', weight: 'bold' }, awning: '#2f5a45', mullions: { count: 2 }, door: { at: 3.75, width: 1.1 } },
      { from: 19.45, to: 24.1, height: 3.55, signHeight: 0.62, sign: { text: 'CANUCK DUCK TEES', colour: '#d3d2cd', textColour: '#2a2628', weight: 'bold' }, awning: '#a8313a', frame: '#c9c7c1', riser: { height: 0.62, colour: '#c9c7c1' }, mullions: { count: 3 }, door: { at: 1.2, width: 1.0 } },
      { from: 24.5, to: 28.9, height: 4.15, signHeight: 1.2, sign: { text: 'WOK OF AGES', colour: '#1f5740', textColour: '#c23a34', font: 'serif', weight: 'bold' }, mullions: { count: 2 }, door: { at: 2.95, width: 0.9 } },
      { from: 29.1, to: 34.1, height: 3.6, signHeight: 0.8, sign: { text: 'THAI ME UP KITCHEN', colour: '#514687', textColour: '#c99a48', weight: 'bold' }, riser: { height: 0.62, colour: '#3a3836' }, mullions: { count: 3 }, door: { at: 2.35, width: 0.9 } },
      { from: 34.4, to: 39.15, height: 4.0, signHeight: 0.95, sign: { text: 'CLOUD 9 VAPE', colour: BLACK, textColour: '#e6e6e4', weight: 'bold' }, frame: '#bdbab2', riser: { height: 0.85, colour: '#bdb9b0' }, mullions: { count: 3 }, door: { at: 1.05, width: 0.95 } },
      { from: 39.55, to: 44.35, height: 4.1, signHeight: 1.0, sign: { text: "NANA'S HOT POT", colour: '#ad2a2c', textColour: '#ece6e0', weight: 'bold' }, frame: '#2f2f31', riser: { height: 0.62, colour: '#8f8f8e', material: 'brick' }, mullions: { count: 2 }, door: { at: 1.75, width: 0.9 } },
      { from: 44.7, to: 49.2, height: 3.95, signHeight: 1.0, sign: { text: 'CHILLI SCENE', colour: '#a9282f', textColour: '#ece4df', font: 'serif', weight: 'bold' }, riser: { height: 0.85, colour: '#4a4a4a' }, mullions: { count: 2 }, door: { at: 0.8, width: 0.95 } },
      { from: 49.7, to: 54.35, height: 3.75, frame: '#934a30', riser: { height: 0.7, colour: '#934a30' }, mullions: { count: 3 }, door: { at: 3.6, width: 1.0 } },
      { from: 54.85, to: 59.3, height: 4.4, signHeight: 1.25, sign: { text: 'BOBA FETCH TEA', colour: '#b26f95', textColour: '#ece8ea', weight: 'bold' }, frame: '#a7a5a8', riser: { height: 0.85, colour: '#9a989c' }, mullions: { count: 4 }, door: { at: 1.65, width: 0.9 } },
      { from: 59.95, to: 64.5, height: 3.8, signHeight: 0.62, sign: { text: 'MEGA TEE DEPOT', colour: '#cfa8a4', textColour: '#a3272e', weight: 'bold' }, awning: '#a02f36', mullions: { count: 4 }, door: { at: 0.75, width: 0.9 } },
      { from: 64.7, to: 69.65, height: 3.8, signHeight: 0.62, sign: { text: 'COTTON TO IT', colour: '#d8d6d2', textColour: '#a3272e', weight: 'bold' }, awning: '#a02f36', mullions: { count: 4 }, door: { at: 0.85, width: 0.9 } },
      { wall: [11.67, 35.47], from: 10.95, to: 13.4, height: 3.7, signHeight: 1.1, sign: { text: 'DONUTS', colour: '#27463c', textColour: '#e6e6e2', weight: 'bold' }, frame: '#d2d2ce', riser: { height: 0.65, colour: SLATE }, mullions: { count: 1 } },
    ],
    parts: [
      ...([[7.45, 0.85, '#a98a58'], [11.0, 1.05, '#2c2c2e'], [18.1, 1.1, '#3a3836'], [20.65, 1.0, '#c9c7c1'], [27.45, 0.9, '#3a3836'], [31.45, 0.9, '#3a3836'], [35.45, 0.95, '#bdbab2'], [41.3, 0.9, '#2f2f31'], [45.5, 0.95, '#3a3836'], [53.3, 1.0, '#934a30'], [56.5, 0.9, '#a7a5a8'], [60.7, 0.9, '#3a3836'], [65.55, 0.9, '#3a3836']] as const).flatMap(([at, width, frame]) => shopDoor(F400, at, width, frame)),
      ...panels(F400, [[0, 0.75, 0, 2.75], [4.0, 4.5, 0, 2.75]], SLATE, 0.14), ...panels(C400, [[0, 0.7, 0, 2.75], [1.95, 2.69, 0, 2.75]], SLATE, 0.14), ...panels(NAS, [[10.5, 10.95, 0, 2.75], [13.4, 13.7, 0, 2.75]], SLATE, 0.14),
      ...panels(F400, [[0, 0.75, 2.75, 3.75], [4.0, 4.5, 2.75, 3.75]], MAROON, 0.12), F400.slab(0, 4.45, 0, 0.12, 3.7, 0.4, MAROON), F400.slab(-0.1, 4.5, 0, 0.36, 4.08, 0.34, '#6d2c29'),
      C400.slab(0, 2.69, 0, 0.12, 2.75, 1.35, MAROON), C400.slab(-0.1, 2.79, 0, 0.36, 4.08, 0.34, '#6d2c29'), C400.slab(0.75, 1.9, 0, 0.45, 2.62, 0.62, '#b32a2e'), C400.slab(0.7, 1.95, 0, 0.1, 0, 2.62, '#c9c9c5'), C400.window(1.33, 0.65, 0.85, 1.8, '#d2d2ce', PANE, { depth: 0.16 }), C400.slab(0.92, 1.74, 0, 0.14, 0.05, 0.58, '#c9c9c5'),
      NAS.slab(10.5, 13.7, 0, 0.12, 3.7, 0.4, MAROON), NAS.slab(10.45, 13.8, 0, 0.36, 4.08, 0.34, '#6d2c29'),
      ...[C400.window(1.33, 4.75, 0.62, 1.85, '#4a403b', PANE), C400.window(1.33, 7.95, 0.62, 1.8, '#4a403b', PANE)], C400.slab(0.75, 1.9, 0, 0.13, 6.68, 0.3, '#8d9680'), C400.slab(0.85, 1.8, 0, 0.16, 7.8, 0.12, BAND),
      ...pairStones(PAIRS[0]![0], '#8d9680', BAND), ...pairStones(PAIRS[1]![0], '#a5a19b', BAND), ...partyWall(F400, 4.2, '#77392e', '#5d5148'),
      ...woodCornice(F400, -0.15, 9.2), ...woodCornice(C400, -0.15, 2.84), ...woodCornice(NAS, 0, 13.85), ...corbels(F400, 0, 9.0, 10.72, '#77392e'), ...corbels(C400, 0.1, 2.6, 10.72, '#77392e'), ...corbels(NAS, 0.3, 13.6, 10.72, '#77392e', 0.65),
      F400.slab(4.5, 9.2, 0, 0.32, 3.95, 0.4, '#33343a'), F400.slab(8.05, 9.1, 0, 0.13, 0, 3.15, '#2f3035'), ...lettering(F400, 5.6, 3.3, 0.34, 'TEA TIME', '#5f8f3a', { bold: 0.18, t: 0.1, deep: 0.06 }), disc(F400, 4.6, 2.95, 0.2, '#d5d4cf', 0.14, 0.34), ...panels(F400, [[8.95, 9.6, 0, 4.0]], '#35363a', 0.12),
      F400.slab(6.6, 6.75, 0.05, 0.55, 4.1, 0.95, '#b9b8b4'),
      ...coat(F400, [9.2, 14.1, 4.2, 11.25], pairHoles(PAIRS[2]![0]), PINK, '#6d3c40', 'painted-brick'), ...woodCornice(F400, 9.2, 14.0, '#5b4344'), ...corbels(F400, 9.4, 13.9, 10.72, '#774145'), ...[10.92, 12.45].flatMap((s) => [F400.slab(s - 0.6, s + 0.6, 0, 0.16, 7.8, 0.12, '#774145'), F400.slab(s - 0.6, s + 0.6, 0, 0.16, 4.6, 0.1, '#774145')]),
      F400.slab(9.5, 13.8, 0, 0.22, 6.86, 0.6, '#d3d0cb'), F400.slab(9.5, 13.8, 0, 0.25, 7.06, 0.42, '#b3342c'), ...lettering(F400, 9.75, 7.13, 0.27, 'SUNNY SIDE TRAVEL', '#e6e2dc', { bold: 0.24, t: 0.25, deep: 0.04 }),
      ...[14.1, 19.45].flatMap((s) => [F400.slab(s - 0.22, s + 0.22, 0, 0.16, 4.4, 7.5, '#874437'), F400.slab(s - 0.32, s + 0.32, -0.3, 0.3, 11.8, 0.42, WHITE)]),
      { type: 'crystal', colour: ROW, corners: [-0.45, 0.05].flatMap((t) => [F400.at3(G_AT - G_HALF, t, G_FOOT - 0.1), F400.at3(G_AT + G_HALF, t, G_FOOT - 0.1), F400.at3(G_AT, t, G_TOP)]) },
      { type: 'crystal', colour: '#4c4d4f', corners: [-6, -0.4].flatMap((t) => [F400.at3(G_AT - G_HALF, t, G_FOOT - 0.1), F400.at3(G_AT + G_HALF, t, G_FOOT - 0.1), F400.at3(G_AT, t, t === -6 ? G_FOOT : G_TOP)]) },
      ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: WHITE, corners: [-0.4, 0.34].flatMap((t) => [F400.at3(G_AT + k * (G_HALF + 0.35), t, G_FOOT + 0.1), F400.at3(G_AT + k * (G_HALF + 0.35), t, G_FOOT + 0.36), F400.at3(G_AT, t, G_TOP), F400.at3(G_AT, t, G_TOP + 0.32)]) })),
      plate(F400, [[15.85, 13.4], [17.65, 13.4], [16.75, 14.15]], WHITE, 0.2), ...panels(F400, [[15.85, 16.05, 10.95, 13.4], [17.45, 17.65, 10.95, 13.4]], '#8d483a', 0.16), F400.slab(16.3, 17.2, 0, 0.18, 11.55, 0.12, WHITE),
      plate(F400, [[16.4, 11.67], [17.1, 11.67], [17.1, 11.95], [16.98, 12.2], [16.75, 12.3], [16.52, 12.2], [16.4, 11.95]], '#b7bfc2', 0.12), ...archRing(F400, 16.75, 11.92, 0.52, 0.5, 0.16, '#693027', 5, 0.16),
      ...[15.95, 17.55].flatMap((s) => [keystone(F400, s + (s < 16.7 ? -0.02 : 0.02), 9.92, 10.75, 0.14, WHITE), F400.slab(s - 0.62, s + 0.62, 0, 0.17, 7.8, 0.13, WHITE)]),
      ...panels(F400, [[15.3, 18.3, 6.78, 7.12], [15.3, 18.3, 4.55, 4.72], [15.3, 15.52, 4.72, 6.78], [18.08, 18.3, 4.72, 6.78], ...[4.6, 5.65, 6.42].flatMap((y): Box[] => [[15.05, 15.3, y, y + 0.36], [18.3, 18.55, y, y + 0.36]])], WHITE, 0.13),
      F400.slab(14.2, 19.35, 0, 0.3, 3.7, 0.66, '#2d2d30'),
      ...pairStones(PAIRS[3]![0], WHITE, WHITE), ...pairStones(PAIRS[4]![0], '#857d70', '#6c645a'), ...pairStones(PAIRS[5]![0], '#8d8578', '#5a4d45'), F400.slab(19.6, 24.3, 0, 0.3, 4.15, 0.24, '#a7a49c'), F400.slab(19.45, 24.2, 0, 0.13, 3.55, 0.62, '#b5b1a8'),
      ...coat(F400, [24.55, 28.85, 4.2, 10.7], pairHoles(PAIRS[4]![0]), BUFF, '#75634a'), ...[24.33, 29.0, 34.12].flatMap((s) => partyWall(F400, s, s === 29.0 ? BUFF : '#77392e', '#5d5148')), F400.slab(19.7, 33.9, 0, 0.14, 11.1, 0.28, '#797468'), ...corbels(F400, 19.7, 33.9, 10.7, '#74382d', 0.55),
      F400.slab(24.7, 25.0, 0.12, 1.05, 4.95, 2.25, '#3a4240'), F400.slab(24.67, 25.03, 0.2, 0.97, 5.05, 2.05, '#1f5740'), ...[5.35, 6.05, 6.65].map((y) => F400.slab(24.64, 25.06, 0.34, 0.82, y, 0.4, '#b23a34')),
      ...panels(F400, [[28.0, 29.1, 0, 2.95]], '#c6c4be', 0.12), F400.slab(28.15, 28.85, 0, 0.16, 0.08, 2.35, '#43352f'),
      F400.slab(29.05, 34.2, 0, 0.3, 3.85, 0.42, '#37363a'), F400.slab(29.05, 34.2, 0, 0.12, 3.6, 0.27, '#37363a'), F400.slab(29.3, 30.2, 0, 0.14, 0, 2.7, '#c2c0ba'), F400.slab(29.6, 30.0, 0, 0.17, 1.3, 0.75, '#3a3f42'),
      F400.slab(31.35, 31.6, 0.12, 0.98, 3.75, 3.3, '#2c2a33'), F400.slab(31.32, 31.63, 0.2, 0.84, 3.9, 3.05, '#514687'), ...Array.from({ length: 9 }, (_, k) => F400.slab(31.33, 31.62, 0.98, 1.05, 3.85 + k * 0.36, 0.14, '#d9b566')),
      ...pier(34.35, 35.35), ...pier(38.45, 40.1), ...pier(43.55, 44.45), ...panels(F400, [[35.4, 38.4, 4.55, 5.2], [35.4, 38.4, 6.65, 8.4], [35.4, 38.4, 9.9, 10.2]], '#4d3f39', 0.08), plate(F400, [[35.4, 10.2], [38.4, 10.2], [38.4, 10.38], [37.8, 10.62], [36.9, 10.72], [36.0, 10.62], [35.4, 10.38]], '#4d3f39', 0.08),
      ...archRing(F400, 36.9, 7.35, 3.75, 1.65, 0.3, '#8d483a', 6, 0.13), keystone(F400, 36.9, 10.75, 11.6, 0.14, '#cfccc5'), F400.slab(34.35, 39.3, 0, 0.3, 4.02, 0.5, '#aaa8a2'),
      ...bayWindow(F400, 40.2, 43.2, 0.75, 0.75, 4.5, 10.05, [[5.0, 1.95], [8.3, 1.72]], '#7b3f33', '#a5a19b'), { type: 'crystal', colour: '#74392e', corners: [F400.at3(40.05, 0, 10.05), F400.at3(43.35, 0, 10.05), F400.at3(40.9, 0.88, 10.05), F400.at3(42.5, 0.88, 10.05), F400.at3(40.05, 0, 10.4), F400.at3(43.35, 0, 10.4), F400.at3(40.95, 0.3, 10.95), F400.at3(42.45, 0.3, 10.95), F400.at3(40.95, 0, 10.95), F400.at3(42.45, 0, 10.95)] },
      F400.slab(34.35, 44.5, 0, 0.12, 11.35, 0.2, '#6f6a60'), F400.slab(39.4, 44.45, 0, 0.36, 4.1, 0.36, '#2b332f'), ...panels(F400, [[39.6, 40.5, 0, 3.05]], '#c4c2bd', 0.14),
      ...([[44.5, 49.5, PLUM, '#54272a', 46.85, 11.7], [49.5, 54.5, OLD_WHITE, '#a09e99', 51.9, 11.7], [54.5, 59.6, ORANGE, '#77412a', 57.0, 11.2]] as const).flatMap(([a, b, colour, mortar, s, top]) => [
        ...coat(F400, [a, b, 4.4, top], [hole(s, 1.95, 8.15, 9.9), [s - 1.4, s + 1.4, 4.4, 6.9]], colour, mortar, colour === OLD_WHITE ? 'painted-brick' : 'brick'),
        plate(F400, [[s - 1.02, 9.94], [s + 1.02, 9.94], [s + 1.02, 10.12], [s + 0.6, 10.36], [s, 10.45], [s - 0.6, 10.36], [s - 1.02, 10.12]], '#543c37', 0.12), ...archRing(F400, s, 8.55, 2.15, 1.3, 0.24, mortar, 5, 0.14),
        ...bayWindow(F400, s - 1.5, s + 1.5, 0.5, 0.55, 4.55, 6.95, [[4.72, 2.0]], '#5e413a', '#54403a', [1]), bayGable(F400, s - 1.5, s + 1.5, 0.5, 6.95, 0.5, '#513833'), F400.slab(a + 0.1, b - 0.1, 0, 0.1, 7.95, 0.14, mortar), ...corbels(F400, a + 0.2, b - 0.2, top - 0.75, mortar, 0.55),
      ]),
      F400.slab(56.05, 57.95, 0.4, 0.68, 4.6, 2.3, '#5b362e'), ...boldCornice(44.5, 49.45, '#4a4340', '#5b2b28'), ...boldCornice(49.5, 54.4, '#a9a7a2', '#8f8d88'), F400.slab(54.5, 59.6, -0.3, 0.12, 11.3, 0.14, '#5f3727'),
      ...[44.5, 49.45, 54.6, 59.5].map((s) => F400.slab(s - 0.15, s + 0.15, 0, 0.3, 0, 4.9, '#b9b7b3')), F400.slab(44.65, 49.3, 0, 0.32, 4.1, 0.5, '#bab8b2'), F400.slab(49.6, 54.45, 0, 0.3, 3.78, 0.85, '#8c462e'),
      ...panels(F400, [[48.2, 49.2, 0, 2.9]], '#3f3f40', 0.13), ...[0.5, 0.8, 1.1, 1.4, 1.7, 2.0, 2.3].map((y) => F400.slab(48.3, 49.1, 0.13, 0.16, y, 0.18, '#9b9995')), F400.slab(44.15, 44.4, 0.3, 1.5, 4.55, 1.3, '#a9282f'), F400.slab(44.12, 44.43, 0.4, 1.4, 5.0, 0.4, '#e2dad4'), F400.slab(55.0, 55.85, 0, 0.14, 0, 2.5, '#a3a1a5'),
      ...coat(F400, [59.6, 69.9, 4.2, 10.45], [[61.4, 63.95, 4.2, 9.1], [65.55, 68.1, 4.2, 9.1]], TAN, '#56463a'), ...[61.4, 65.55].flatMap((a) => bayWindow(F400, a, a + 2.55, 0.42, 0.55, 4.15, 9.1, [[4.25, 1.75], [7.2, 1.55]], '#5e3a35', a < 65 ? '#a8a5a0' : '#6b4640')),
      F400.slab(59.45, 69.2, 0, 0.75, 9.12, 0.7, '#55302b'), ...panels(F400, [[59.7, 69.2, 9.85, 10.42]], '#aeb0b0', 0.12),
      ...([[60.1, 0.55], [61.1, 0.4], [62.0, 0.5], [63.3, 0.6], [64.5, 0.4], [65.4, 0.55], [66.5, 0.5], [67.6, 0.55], [68.6, 0.4]] as const).map(([s, w], k) => plate(F400, [[s - w, 9.92], [s + w * 0.6, 9.9], [s + w, 10.3], [s - w * 0.5, 10.36]], k % 3 === 1 ? '#476a94' : '#26282b', 0.16)),
      F400.slab(59.6, 69.9, 0, 0.2, 3.82, 0.3, '#4b2b27'), ...panels(F400, [[59.62, 59.95, 0, 3.8], [64.5, 64.7, 0, 3.8]], '#6b2a29', 0.12), ...panels(F400, [[69.65, 69.88, 0, 3.8]], '#a9a69f', 0.12),
      ...rail(F400, 14.5, 16.6, ['#54607a', '#8d8f96', '#3f5a4a', '#6d3f3f', '#a59a86']), ...rail(F400, 21.8, 23.8, ['#c9c7c2', '#6a4f7c', '#c9a23a', '#3f6a4a', '#c9c7c2', '#9a3a3a']), ...rail(F400, 61.6, 64.2, ['#34487c', '#c9c7c2', '#3f7a52', '#b06f35', '#8f9298']), ...rail(F400, 66.8, 69.2, ['#c9c7c2', '#8f9298', '#c9c7c2', '#a03a38', '#5f6672']),
      { type: 'wallCourse', path: [NAS.at(0.02, 0.03), NAS.at(10.95, 0.03)], y: 4.25, height: 6.4, depth: 0.06, surface: 'brick', mortar: '#66332a', colour: ROW }, { type: 'wallCourse', path: [C400.at(0.02, 0.03), C400.at(2.67, 0.03)], y: 4.45, height: 6.2, depth: 0.06, surface: 'brick', mortar: '#66332a', colour: ROW },
      ...[2.9, 5.95, 9.0].flatMap((s) => [NAS.window(s, 4.72, 1.0, 1.85, '#4a403b', PANE), NAS.window(s, 7.95, 1.0, 1.85, '#4a403b', PANE), NAS.slab(s - 0.7, s + 0.7, 0, 0.13, 6.65, 0.28, '#a19c86'), NAS.slab(s - 0.6, s + 0.6, 0, 0.16, 4.58, 0.12, '#5c4038'), NAS.slab(s - 0.6, s + 0.6, 0, 0.16, 7.8, 0.12, '#5c4038')]),
      ...panels(NAS, [[10.95, 13.45, 4.5, 10.9]], '#c6c3be', 0.12), NAS.slab(0, 10.5, 0, 0.1, 3.75, 0.5, '#76352c'), ...teeth(NAS, 0.4, 10.2, 3.95, 0.24, 0.16, 0.14, 0.7, '#6a2f27'), ...panels(NAS, [[0, 10.5, 0, 3.75]], '#83372c', 0.06), NAS.window(4.55, 2.3, 1.15, 0.65, '#5a3029', PANE), NAS.slab(3.0, 3.7, 0, 0.45, 2.45, 0.7, '#7d7e7c'),
      ...panels(NAB, [[6.05, 15.0, 0, 4.1]], '#8e949b', 0.07), NAB.slab(6.05, 15.0, 0, 0.18, 4.0, 0.16, '#6f7276'), NAB.slab(6.05, 14.9, -0.1, 0, 4.15, 1.15, '#6b6157'), ...teeth(NAB, 6.15, 14.8, 4.15, 1.28, 0.09, 0.06, 0.75, '#5d544b'),
      F400.slab(-1.7, 3.4, -22.5, -16.4, 4.1, 2.35, '#b9b8b4'), NAB.slab(13.55, 14.4, 0, 0.12, 0, 2.55, '#3a3f42'), NAB.slab(10.0, 11.1, 0, 0.12, 0, 2.55, '#2b2e31'),
      ...([[6.4, 7.9, '#6c2f3d'], [8.2, 9.8, '#b0574f'], [11.2, 12.4, '#3f444a'], [12.4, 13.5, '#3a63b0']] as const).flatMap(([a, b, c]) => { const m = (a + b) / 2, r = (b - a) / 4; return [disc(NAB, m - r, 0.85, r * 1.25, c, 0.05, 0.12, 1.1), disc(NAB, m + r, 0.8, r * 1.2, c, 0.05, 0.13, 1.2), disc(NAB, m, 1.0, r * 0.7, '#b8bcc4', 0.05, 0.15)]; }),
      ...panels(NAB, [[0, 5.8, 0, 5.2]], '#949ba3', 0.05), { type: 'crystal', colour: '#949ba3', corners: [0.05, -0.2].flatMap((t) => [NAB.at3(0, t, 5.15), NAB.at3(5.8, t, 5.15), NAB.at3(2.9, t, 7.0)]) },
      ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: '#47484a', corners: [0.4, -11.1].flatMap((t) => [NAB.at3(2.9 + k * 3.25, t, 4.98), NAB.at3(2.9 + k * 3.25, t, 5.14), NAB.at3(2.9, t, 7.05), NAB.at3(2.9, t, 7.22)]) })), { type: 'crystal', colour: '#7a5a4c', corners: [-0.2, -11.05].flatMap((t) => [NAB.at3(0, t, 5.15), NAB.at3(5.8, t, 5.15), NAB.at3(2.9, t, 7.0)]) },
      NAB.window(3.1, 3.55, 1.15, 0.85, '#c9ccce', PANE), NAB.window(2.7, 1.6, 0.85, 0.95, '#c9ccce', PANE), NAB.slab(0.05, 1.0, 0, 0.1, 0, 2.2, '#b9bbbb'), NAB.slab(0, 1.15, 0, 0.7, 2.35, 0.55, '#232427'),
      ...([[2.3, 0.8, 0.6], [3.3, 0.85, 0.62], [4.3, 0.75, 0.55]] as const).flatMap(([s, y, r]) => [disc(NAB, s, y, r, '#1f2022', 0.04, 0.09), disc(NAB, s, y, r - 0.13, '#b9bbbd', 0.06, 0.12)]),
      { type: 'crystal', colour: '#6d5648', corners: [13.3, 24.3].flatMap((s) => [F400.at3(s, -24.8, 5.3), F400.at3(s, -30.75, 5.3), F400.at3(s, -24.8, 7.4)]) },
      ...mural(LANE, 25.6, 40.7, 2.6, '#8f9296', ['#3f6f66', '#c9a08c', '#a6472f', '#6a5a7a', '#5b6166', '#b8bcc0']), ...mural(LANE, 41.2, 55.6, 2.6, '#a59a92', ['#7a3a33', '#c79a3a', '#4b5a66', '#8f4a5a', '#5f7f6a', '#c9c2b6']),
    ],
  },
  {
    osm: 'w292086162', archetype: 'shop-row', front: [14.92, -2.86], note: '428 Spadina Avenue (Oxford Street corner)',
    wall: RED, roof: '#4e5053', trim: STONE, glass: PANE,
    bands: brick(4.8, '#6d342b', 'painted-brick').map((b) => ({ ...b, window: 'none' as const })), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, frame: WHITE, lintel: 'none', windows: [1.6, 3.7, 6.9].map((s) => win(4.8, s, 0.8, 5.0, 7.3, { panes: [1, 3] })) },
      { height: 3.2, frame: WHITE, lintel: 'none', windows: [1.6, 3.7, 6.9].map((s) => win(8.2, s, 0.8, 8.58, 10.3, { head: 'round', panes: [1, 2] })) },
    ],
    shop: { height: 4.0, frame: SHOPGREY, riser: { height: 0.7, colour: SHOPGREY } },
    shops: [
      { from: 0.35, to: 5.3, signHeight: 0.85, sign: { text: 'MAPLE & SUN IMPORTS', colour: '#b0292c', textColour: GOLD, weight: 'bold' }, mullions: { count: 1 }, door: { at: 0.75, width: 0.95 } },
      { from: 5.45, to: 8.45, signHeight: 0.85, sign: { text: 'SUNGLASSES * HATS * BAGS', colour: '#b0292c', textColour: GOLD, weight: 'bold' }, mullions: { count: 1 } },
      { wall: [1.6, -4.7], from: 0.45, to: 3.3, height: 3.1, mullions: { count: 1 } },
      { wall: [1.6, -4.7], from: 4.25, to: 7.5, height: 3.1, mullions: { count: 1 }, fill: '#a8a9a8' },
    ],
    parts: [
      ...shopDoor(F428, 1.1, 0.95, SHOPGREY), F428.slab(1.75, 2.75, 0, 0.13, 0, 3.15, SHOPGREY), ...panels(F428, [[2.85, 3.85, 0.72, 2.95], [4.2, 4.85, 0.3, 2.3]], '#a5383a', 0.09), F428.slab(4.95, 5.45, 0, 0.18, 0, 3.15, SHOPGREY),
      ...greyCornice(F428, 0, 8.5, [0.4, 5.4]), corner(0.16, 3.98, 0.62, SHOPGREY), corner(0.34, 4.58, 0.18, '#8e8f90'), ...greyCornice(OX, 0, 3.75, [0.2, 3.55]), ...greyCornice(OX, 4.0, 7.75, [4.15, 7.6]), OX.slab(0, 3.75, 0, 0.12, 3.1, 0.9, '#9a9c9e'), OX.slab(4.0, 7.75, 0, 0.12, 3.1, 0.9, '#9a9c9e'),
      corner(0.12, 0, 0.62, SHOPGREY), corner(0.1, 0.62, 2.5, '#8d8f91'), corner(0.16, 3.12, 0.86, '#b0292c'),
      { type: 'stripWindows', colour: WHITE, glass: PANE, windows: [{ left: F428.at(arc(0.12)[1]![0], arc(0.12)[1]![1]), right: F428.at(arc(0.12)[3]![0], arc(0.12)[3]![1]), y: 0.35, height: 2.55, lights: [1] }, ...([[5.0, 2.3], [8.58, 1.7]] as const).map(([y, height]) => ({ left: F428.at(arc(0.03)[1]![0], arc(0.03)[1]![1]), right: F428.at(arc(0.03)[3]![0], arc(0.03)[3]![1]), y, height }))] },
      corner(0.13, 7.5, 0.24, STONE), corner(0.16, 8.36, 0.16, STONE), corner(0.13, 9.72, 0.14, STONE), corner(0.1, 11.2, 0.1, ARCH), corner(0.24, 11.72, 0.26, '#5c342c'), corner(0.13, 10.5, 0.5, ARCH),
      ...[1.6, 3.7, 6.9].flatMap((s) => roundHead(F428, s)), ...stones(F428, 0, 5.1), ...stones(F428, 5.6, 8.5), ...([[0, 0.85], [2.35, 2.95], [4.45, 6.15], [7.65, 8.5]] as const).map(([a, b]) => F428.slab(a, b, 0, 0.13, 9.72, 0.14, STONE)),
      ...[0.2, 5.35].map((s) => F428.slab(s - 0.22, s + 0.22, 0, 0.15, 4.8, 6.4, ARCH)), ...cornice428(F428, 0, 8.5),
      ...cornice428(OX, 0, 16.9), OX.slab(16.9, 22.2, -0.3, 0.08, 10.85, 0.14, '#5c342c'), OXW.slab(0, 7.2, -0.3, 0.08, 8.85, 0.14, '#5c342c'), ...stones(OX, 0.2, 3.3), ...stones(OX, 4.0, 8.4), ...stones(OX, 9.0, 16.9), OX.slab(0, 22.2, 0, 0.2, 4.72, 0.14, '#7d7269'),
      ...[3.65, 8.7, 16.75].map((s) => OX.slab(s - 0.25, s + 0.25, 0, 0.16, 4.8, 6.4, ARCH)), ...[5.1, 6.8, 10.3, 15.2].map((s) => OX.window(s, 5.0, 0.85, 2.3, WHITE, PANE)), ...[12.6, 16.2].map((s) => OX.slab(s - 0.4, s + 0.4, 0, 0.08, 5.0, 2.3, '#8a705a')),
      ...[5.1, 6.8, 10.05, 12.2, 14.45, 15.6].flatMap((s) => [OX.window(s, 8.58, 0.7, 1.4, WHITE, PANE), plate(OX, [[s - 0.35, 9.95], [s + 0.35, 9.95], [s + 0.26, 10.2], [s, 10.32], [s - 0.26, 10.2]], WHITE, 0.08), ...(s > 14 ? archRing(OX, s, 9.88, 0.56, 0.54, 0.2, ARCH, 4, 0.13) : roundHead(OX, s, 0.68))]),
      OX.window(18.4, 8.3, 0.95, 1.0, WHITE, PANE), OX.window(18.4, 5.3, 0.95, 1.5, WHITE, PANE), OX.window(21.2, 7.2, 0.95, 0.85, WHITE, PANE), OX.window(21.2, 4.95, 0.95, 0.85, WHITE, PANE), ...[19.35].flatMap((s) => [OX.slab(s - 0.4, s + 0.4, 0, 0.07, 8.3, 1.0, '#8a705a'), OX.slab(s - 0.4, s + 0.4, 0, 0.07, 5.3, 1.5, '#8a705a')]),
      ...[1.8, 5.2].flatMap((s) => [OXW.window(s, 6.9, 0.9, 0.85, WHITE, PANE), OXW.window(s, 4.6, 0.9, 0.95, WHITE, PANE), OXW.slab(s + 0.55, s + 1.35, 0, 0.07, 6.9, 0.85, '#8a705a')]),
      ...panels(OX, [[7.75, 22.2, 2.3, 4.7]], '#5b3036', 0.07), ...panels(OXW, [[0, 7.2, 2.3, 4.4]], '#5b3036', 0.07),
      ...mural(OX, 7.85, 22.1, 2.3, '#6f9d96', ['#4d3a70', '#c9a83c', '#9aa06a', '#33456f', '#a8443a', '#8fb0ae']), ...mural(OXW, 0.1, 6.2, 2.3, '#7f938c', ['#a8443a', '#c9a83c', '#33456f', '#b8b4a0', '#5f8a7c']),
      ...[5.6, 9.6].map((y) => F428.slab(TALL_S - 0.04, TALL_S + 0.04, 0, 0.35, y, 0.08, '#3a3b3c')), F428.slab(TALL_S - 0.13, TALL_S + 0.13, 0.25, 1.45, 6.75, 4.35, '#4a453f'), F428.slab(TALL_S - 0.16, TALL_S + 0.16, 0.32, 1.38, 6.85, 3.15, '#d6d3cb'), F428.slab(TALL_S - 0.16, TALL_S + 0.16, 0.32, 1.38, 10.05, 0.95, '#b59a5a'),
      F428.slab(TALL_S - 0.16, TALL_S + 0.16, 0.2, 1.95, 5.5, 1.2, '#cba93a'), ...[SS, SN].flatMap((f) => { const at = f === SS ? 0.85 : 1.15; return [...['P', 'A', 'N', 'D', 'A'].flatMap((c, k) => lettering(f, at - textWidth(c, 0.42) / 2, 9.4 - k * 0.6, 0.42, c, '#b5322d', { bold: 0.2, deep: 0.05 })), ...lettering(f, (f === SS ? 1.08 : 0.92) - textWidth('GARDEN', 0.3) / 2, 6.05, 0.3, 'GARDEN', '#3a2a1c', { bold: 0.2, deep: 0.04 })]; }),
    ],
  },
] satisfies StreetEntry[];
