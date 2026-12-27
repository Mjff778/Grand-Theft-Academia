import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { buttress, glassCanopy, GRANITE, hood, podiumFront, SASH, STONE, towerBands, towerFront } from '../profiles/kit/college-park-condos.ts';
import { bayColumn } from '../profiles/kit/facade-pieces.ts';
import { lettering } from '../profiles/kit/lettering.ts';
import { nearOnly } from '../profiles/kit/near-only.ts';
import { packGrid, type PackGrid } from '../profiles/kit/pack-grid.ts';
import type { Face } from '../profiles/kit/stonework.ts';
import { panel, type Hole } from '../profiles/kit/wall-panel.ts';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bands = (parts: LocalXZ[], list: [number, number][], depth: number, colour: string): RoofPart => ({ type: 'wallBands', parts, minLength: 0.5, bands: list, depth, colour });
const column = (G: PackGrid, a: number, b: number, r: number, height: number, colour: string, sides = 10): RoofPart =>
  ({ type: 'block', outline: range(sides).map((i) => G.at(a + r * Math.cos((2 * Math.PI * i) / sides), b + r * Math.sin((2 * Math.PI * i) / sides))), y: 0, height, colour });
const boxAt = (G: PackGrid, a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [G.at(a0, b0), G.at(a1, b0), G.at(a1, b1), G.at(a0, b1)], y, height, colour });

const PRECAST = '#b0a493', MULLION = '#93a2ab', BLUE = '#9cbacd', FASCIA = '#777a7b', SOFFIT = '#9a9d9c', CONCRETE = '#a39b8e', ORANGE = '#d8632f', BLACK = '#2a2d2e';
const O = packGrid(16.3, [894.4986, 253.3178]);
const spandrels = (top: number, base = 0): [number, number][] => range(8).map((k): [number, number] => [8.45 + 3.7 * k, Math.min(top, 10.4 + 3.7 * k)])
  .filter(([y0, y1]) => y1 > y0 && y1 > base).map(([y0, y1]): [number, number] => [Math.max(0, y0 - base), y1 - base]);
const ARCADE = 5.55, PORCH = 12.95;
const onCollege = O.wall([6.9, -34.8], [-67.2, -34.8], [0, 0]), onBayEnd = O.wall([-67.2, -34.8], [-67.2, -23.8], [0, 0]);
const shopsBack = O.wall([-12, -32.2], [-64.6, -32.2], [0, 0]), shopsEnd = O.wall([-64.6, -32.2], [-64.6, -21.2], [0, 0]);
const diagonal = O.wall([-67.2, -23.8], [-41.1, 2.7], [0, -30]), plazaWest = O.wall([-32, 2.7], [-32, 13.6], [0, 0]), lobby = O.wall([6.9, -27.5], [-12, -27.5], [0, 0]);
const northNotch = O.wall([24.8, -26.2], [6.9, -26.2], [0, 0]);
const office: RoofPart[] = [
  bands([O.at(-61, -28)], spandrels(17.4), 0.22, PRECAST), bands([O.at(-50, -18), O.at(20, 25)], spandrels(24.8), 0.22, PRECAST), bands([O.at(-40, -20), O.at(40, 0)], spandrels(32.2), 0.22, PRECAST), bands([O.at(20, 37)], spandrels(17.4), 0.22, PRECAST),
  bands([O.at(-66, -30)], spandrels(17.4, ARCADE), 0.22, PRECAST), bands([O.at(-52, -33.5)], spandrels(24.8, ARCADE), 0.22, PRECAST), bands([O.at(-30, -33.5)], spandrels(32.2, ARCADE), 0.22, PRECAST), bands([O.at(-2, -31)], spandrels(32.2, PORCH), 0.22, PRECAST),
  onCollege.slab(18.9, onCollege.length + 0.14, -0.1, 0.14, 4.6, 2.05, FASCIA), onBayEnd.slab(-0.14, onBayEnd.length + 0.1, -0.1, 0.14, 4.6, 2.05, FASCIA), diagonal.slab(-0.1, 3.8, -0.1, 0.14, 4.6, 2.05, FASCIA), diagonal.slab(3.8, diagonal.length, -0.1, 0.1, 4.6, 2.05, FASCIA),
  onCollege.slab(-0.2, 18.9, -0.1, 0.22, 12.15, 0.9, SOFFIT),
  ...[-64.4, -57, -49.5, -42, -34.5, -27, -19.5].map((a) => column(O, a, -33.7, 0.42, ARCADE, CONCRETE)), column(O, -66, -25.4, 0.42, ARCADE, CONCRETE),
  ...[-10.6, -2.6, 5.6].map((a) => column(O, a, -33.6, 0.68, PORCH, CONCRETE, 12)),
  lobby.slab(0, lobby.length, -0.05, 0.1, 0, 0.5, CONCRETE), ...[4.2, 9.4, 14.6].map((s) => lobby.window(s, 0, 2.4, 3.1, '#b9a36b', '#39444b', { depth: 0.5, bar: 0.12 })),
  plazaWest.slab(0.6, plazaWest.length + 0.4, 0, 2.8, 4.0, 0.45, SOFFIT), column(O, -34.2, 5.2, 0.4, 4, CONCRETE), boxAt(O, -34.6, 12, -33.6, 13.1, 0, 4, '#4a4d4f'), plazaWest.slab(3, 7.6, 2.1, 2.6, 4.45, 1.45, ORANGE),
  plazaWest.window(3.6, 0, 3.4, 3.2, BLACK, '#3c474d', { depth: 0.08, bar: 0.1 }), plazaWest.window(7.4, 0, 3.4, 3.2, BLACK, '#3c474d', { depth: 0.08, bar: 0.1 }),
  boxAt(O, 7.6, -29.1, 24, -28.8, 0, 1.1, '#8a5a36'), boxAt(O, 23.8, -28.8, 24.1, -26.4, 0, 1.1, '#8a5a36'), northNotch.slab(0.6, 17.3, -0.05, 2.6, 3.4, 0.3, '#3a3d3e'), northNotch.slab(1, 17, 2.5, 2.62, 3.1, 0.75, '#a5552c'),
  ...[8, 13.3, 18.6, 23.8].map((a) => boxAt(O, a - 0.1, -29.05, a + 0.1, -28.85, 0, 3.4, '#8a5a36')),
  ...nearOnly([
    ...lettering(plazaWest, 3.25, 4.7, 0.95, 'TRAYS', '#2a2d2e', { t: 2.58, deep: 0.08, bold: 0.2 }), ...lettering(northNotch, 6.6, 3.2, 0.5, 'TRAYS PATIO', '#f0e7d6', { t: 2.6, deep: 0.05, bold: 0.2 }),
    ...lettering(onCollege, 22.2, 5.3, 0.75, 'TEDDY BANK', '#e9efe6', { t: 0.14, deep: 0.06, bold: 0.2 }), ...lettering(onCollege, 36.5, 5.3, 0.85, 'FARM BUOY', '#f1f1ee', { t: 0.14, deep: 0.06, bold: 0.18 }),
    ...lettering(onCollege, 49.8, 5.25, 0.95, 'LCB OH', '#f1f1ee', { t: 0.14, deep: 0.06, bold: 0.18 }), ...lettering(onCollege, 59.8, 5.25, 0.95, 'GOOD DOSE', '#67c1b4', { t: 0.14, deep: 0.06, bold: 0.2 }),
    onBayEnd.slab(0.5, 1.8, 0.1, 0.22, 4.95, 1.2, '#2f8a4c'), ...lettering(onBayEnd, 2.4, 5.2, 0.8, 'FARM BUOY', '#f1f1ee', { t: 0.14, deep: 0.06, bold: 0.18 }),
    ...lettering(diagonal, 8, 5.2, 0.9, 'GOOD DOSE', '#67c1b4', { t: 0.1, deep: 0.06, bold: 0.2 }), ...lettering(diagonal, 22, 5.2, 0.9, 'LCB OH', '#f1f1ee', { t: 0.1, deep: 0.06, bold: 0.18 }),
    ...range(4).flatMap((k) => range(k > 2 ? 12 : k > 1 ? 19 : 23).map((i) => onCollege.slab(1.5 + i * 3 - 0.02, 1.5 + i * 3 + 0.02, 0.12, 0.235, 8.5 + 3.7 * (k + (i < 6 ? 1 : 0)), 1.85, '#968b7b'))),
    ...range(2).flatMap((k) => range(12).map((i) => diagonal.slab(1.6 + i * 3 - 0.02, 1.6 + i * 3 + 0.02, 0.12, 0.235, 8.5 + 3.7 * k, 1.85, '#968b7b'))),
  ]),
];
const plazaGlass = (F: Face, s0: number, s1: number, sill: number): RoofPart => {
  const n = Math.round((s1 - s0) / 2.4), w = (s1 - s0) / n;
  return { ...F.solid([[s0, 0], [s1, 0], [s1, 4.6], [s0, 4.6]], -0.08, 0.06, '#8b8f8f'), glass: '#5f7479', bands: range(n).map((i) => ({ from: F.at3(s0 + (i + 0.5) * w, 0.06, sill), to: F.at3(s0 + (i + 0.5) * w, 0.06, 4.45), width: w - 0.14 })) };
};

const N = packGrid(17, [856.1886, 308.4674]), S = packGrid(17.2, [876.4529, 373.3083]), K = packGrid(17, [866.8838, 339.2496]);
const C0: [number, number] = [0, 0];
const eight = (length: number): number[] => range(8).map((i) => 0.85 + (i * (length - 1.7)) / 7);
const northWest = N.wall([-18.6, -18], [-18.6, 18.2], C0), northNorth = N.wall([19.2, -18], [-18.6, -18], C0), northEast = N.wall([19.2, 18.2], [19.2, -18], C0);
const north: RoofPart[] = [
  ...podiumFront(northWest, eight(36.2)), ...podiumFront(northNorth, eight(37.8)), ...podiumFront(northEast, [0.85, 12.3, 23.9, 35.3], 0, 6),
  ...glassCanopy(northWest, 1.6, 29.8), ...glassCanopy(northNorth, 22, 36.4),
  northWest.slab(31.3, 34.6, -0.05, 0.08, 0, 4.6, '#2f3032'),
  ...towerFront(N.wall([-17, -15.6], [-17, 16.9], C0), 12, 116, [[0.5, 1], [6.9, 0.7], [25.6, 0.7], [32, 1]], [[3.6, 4.4], [28.9, 4.4]]),
  ...towerFront(N.wall([-17, -6.2], [-17, 8.9], C0), 12, 147, [[0.5, 1], [3.9, 0.6], [7.55, 0.9], [11.2, 0.6], [14.6, 1]], []),
  ...towerFront(N.wall([15.8, 16.9], [15.8, -15.6], C0), 12, 116, [[0.5, 1], [6.9, 0.7], [25.6, 0.7], [32, 1]], [[3.6, 4.4], [28.9, 4.4]]),
  ...towerFront(N.wall([15.8, 8.9], [15.8, -6.2], C0), 12, 147, [[0.5, 1], [3.9, 0.6], [7.55, 0.9], [11.2, 0.6], [14.6, 1]], []),
  ...[N.wall([15.8, -15.6], [-17, -15.6], C0), N.wall([-17, 16.9], [15.8, 16.9], C0)].flatMap((F) => towerFront(F, 12, 116, [[0.5, 1], [9.4, 0.8], [12.6, 0.8], [20.2, 0.8], [23.4, 0.8], [32.3, 1]], [[16.4, 3.4]])),
  hood(N, -17.6, -16.2, -12.6, -11.6, 115.6), hood(N, 11.4, -16.2, 16.4, -11.6, 115.6), hood(N, -17.6, 12.9, -12.6, 17.5, 115.6), hood(N, 11.4, 12.9, 16.4, 17.5, 115.6),
  hood(N, -16.2, -13.2, 15, 16, 146.5), hood(N, -17.6, -6.8, 16.4, 9.5, 153.8), hood(N, -14.5, -10.2, 13.3, 13, 153.8),
];
const southWest = S.wall([-18.8, -19.7], [-18.8, 15.9], C0), southEast = S.wall([19, 15.9], [19, -19.7], C0), southSouth = S.wall([-15.5, 24], [10.4, 24], C0);
const south: RoofPart[] = [
  ...podiumFront(southWest, eight(35.6)), ...podiumFront(southEast, [0.85, 12.1, 23.4, 34.7], 0, 6), ...glassCanopy(southWest, 1.6, 34),
  ...[3.2, 9.7, 16.2, 22.7].map((s) => southSouth.window(s, 0.5, 4.6, 2.9, SASH, '#4b5a64', { depth: 0.07, bar: 0.1 })), southSouth.slab(-0.1, southSouth.length + 0.1, -0.2, 0.15, 4.2, 0.35, STONE),
  ...nearOnly([southSouth.slab(0, southSouth.length, -0.2, -0.12, 5.3, 0.07, SASH), ...range(14).map((i) => southSouth.slab(i * 1.98, i * 1.98 + 0.05, -0.2, -0.13, 4.5, 0.85, SASH))]),
  ...towerFront(S.wall([-17.4, -16.2], [-17.4, 12.5], C0), 12, 112.5, [[0.5, 1], [6.4, 0.7], [10.4, 0.6], [14.35, 0.9], [18.3, 0.6], [22.3, 0.7], [28.2, 1]], [[3.4, 3.8], [25.3, 3.8]]),
  ...towerFront(S.wall([16, 12.5], [16, -16.2], C0), 12, 112.5, [[0.5, 1], [6.4, 0.7], [10.4, 0.6], [14.35, 0.9], [18.3, 0.6], [22.3, 0.7], [28.2, 1]], [[3.4, 3.8], [25.3, 3.8]]),
  ...[S.wall([14.2, -19], [-15.5, -19], C0), S.wall([-15.5, 15.4], [14.2, 15.4], C0)].flatMap((F) => towerFront(F, 12, 136, [[0.5, 1], [8.6, 0.8], [11.6, 0.8], [18.1, 0.8], [21.1, 0.8], [29.2, 1]], [[14.85, 3]])),
  hood(S, -18, -16.8, -14, -11.8, 112), hood(S, 12.6, -16.8, 16.6, -11.8, 112), hood(S, -18, 8.1, -14, 13.1, 112), hood(S, 12.6, 8.1, 16.6, 13.1, 112),
  hood(S, -16.1, -19.6, 14.8, 16, 135.5), hood(S, -16.1, -10.3, 14.8, 6.8, 141.3), hood(S, -13.4, -16.9, 12, 13.3, 141.3),
];
const linkWest = K.wall([-11, -14.4], [-11, 15], C0), linkEast = K.wall([10, 15], [10, -14.4], C0);
const link: RoofPart[] = [
  ...podiumFront(linkWest, [0.9, 7.8, 14.7, 21.6, 28.5], 4.6), ...podiumFront(linkEast, [0.9, 10.1, 19.3, 28.5], 0, 4),
  ...[0.9, 7.8, 21.6, 28.5].flatMap((s) => buttress(linkWest, s).slice(0, 3)), linkWest.slab(-0.1, linkWest.length + 0.1, -0.1, 0.16, 4.6, 1.2, STONE),
  ...[-9.2, 9.4].flatMap((b) => [column(K, -9.6, b, 1.3, 3.2, STONE, 12), column(K, -9.6, b, 1.45, 1.1, GRANITE, 12)]),
];

const BRICK = '#9d806a', BEIGE = '#bfb39c', PALE = '#c8bfae', LIGHT = '#8d928c', PANE = '#56646a', FRAMES = '#33383a';
const L = packGrid(16.5, [910.0079, 437.9206]);
const GROUND = 4.3, STOREY = 2.78, PODIUM = 15.4;
const bays = (F: Face, top: number, at: number[], width = 4.3, y0 = PODIUM): RoofPart[] => at.map((s) =>
  bayColumn(F, s, width, 0.35, y0, top + 0.3, range(Math.floor((top - y0) / STOREY)).map((k) => y0 + 0.62 + k * STOREY), 1.75, BEIGE, PANE, { splay: 0.3 }));
const spread = (length: number, n: number): number[] => range(n).map((i) => ((i + 0.5) * length) / n);
const tower: RoofPart[] = [
  ...bays(L.wall([-30.4, -30], [-30.4, 18.4], C0), 54.2, [5.2, 14.5, 24.2, 33.9, 43.2]), ...bays(L.wall([6.8, -35.2], [-25.2, -35.2], C0), 54.2, [4.5, 13.5, 22.6]), ...bays(L.wall([-25.2, 23.6], [4, 23.6], C0), 54.2, [5.5, 15, 24.4]),
  ...bays(L.wall([-25.2, -35.2], [-30.4, -30], C0), 54.2, [3.68], 5.4), ...bays(L.wall([-30.4, 18.4], [-25.2, 23.6], C0), 54.2, [3.68], 5.4),
  ...bays(L.wall([4, 21.8], [28.8, 21.8], [10, 10]), 52, [6.2, 17.6]), ...bays(L.wall([28.8, 18.8], [51, 18.8], [40, 10]), 49, [5.6, 16.2]),
  ...bays(L.wall([6.8, -18], [6.8, -35.2], C0), 54.2, [5.2, 12.4]), ...bays(L.wall([-10.5, 4.6], [-10.5, -18], [-20, 0]), 54.2, [5.5, 16.8], 4.3, 4.4), ...bays(L.wall([36.6, 4.6], [-10.5, 4.6], [10, 15]), 49, [4.5, 14.5, 25, 35.5], 4.3, 4.4),
  { type: 'cornice', parts: [L.at(0, 15), L.at(15, 15), L.at(40, 10), L.at(-22, 0)], height: 0.9, overhang: 0.18, colour: PALE },
];
const front = (F: Face, n: number, shops: [number, number][] = []): RoofPart[] => {
  const w = F.length / n - 1.7, at = spread(F.length, n), open = shops.map(([a, b]): Hole => ({ at: (a + b) / 2, width: b - a, y0: 0, y1: 4.1 }));
  return [
    ...panel(F, 0, F.length, 0, GROUND, STONE_FLOOR, open, 0.07), F.slab(-0.12, F.length + 0.12, -0.1, 0.16, GROUND, 0.7, PALE), F.slab(-0.2, F.length + 0.2, -0.1, 0.24, PODIUM - 0.75, 0.95, PALE),
    ...at.map((s): RoofPart => ({
      ...F.solid([[s - w / 2, 5.3], [s + w / 2, 5.3], [s + w / 2, 14.4], [s - w / 2, 14.4]], -0.08, 0.07, BEIGE), glass: PANE,
      bands: range(3).flatMap((k) => [-1, 0, 1].map((j) => ({ from: F.at3(s + (j * w) / 3, 0.07, 5.75 + k * 3), to: F.at3(s + (j * w) / 3, 0.07, 7.75 + k * 3), width: w / 3 - 0.16 }))),
    })),
    ...nearOnly([
      ...at.flatMap((s) => range(3).flatMap((k) => [F.slab(s - w / 2, s + w / 2, 0, 0.17, 6.45 + k * 3, 0.07, LIGHT), F.slab(s - w / 2, s + w / 2, 0, 0.15, 5.6 + k * 3, 0.09, LIGHT)])),
      ...range(n + 1).map((i) => Math.min(F.length - 0.3, Math.max(0.3, (i * F.length) / n))).map((s) => F.slab(s - 0.32, s + 0.32, -0.05, 0.12, 12.6, 0.4, PALE)),
      ...[0.95, 1.9, 2.85, 3.8].flatMap((y) => panel(F, 0, F.length, y, y + 0.04, '#a39a89', open, 0.085)),
    ]),
  ];
};
const STONE_FLOOR = '#bbb09d';
const podiumW = L.wall([-32.2, -30.8], [-32.2, 20.2], C0), podiumN = L.wall([8.6, -37], [-26, -37], C0);
const podiumS1 = L.wall([-27, 25.4], [3.4, 25.4], C0), podiumS2 = L.wall([3.4, 23.6], [28.8, 23.6], [10, 10]), podiumS3 = L.wall([28.8, 20.6], [36.9, 20.6], [30, 10]), podiumS4 = L.wall([36.9, 22.4], [52.8, 22.4], [40, 10]), podiumE = L.wall([52.8, 22.4], [52.8, 5], [40, 10]);
const splay = (F: Face): RoofPart[] => [
  { ...F.solid([[0, 0], [F.length, 0], [F.length, GROUND], [0, GROUND]], -0.1, 0.05, STONE_FLOOR), glass: PANE, bands: range(3).map((j) => { const at = F.length * (j + 0.5) / 3; return { from: F.at3(at, 0.05, 0.45), to: F.at3(at, 0.05, 3.7), width: F.length / 3 - 0.45 }; }) },
  F.slab(-0.05, F.length + 0.05, -0.1, 0.16, GROUND, 0.7, PALE), F.slab(-0.1, F.length + 0.1, -0.1, 0.24, PODIUM - 0.75, 0.95, PALE),
  { ...F.solid([[0.1, 5.1], [F.length - 0.1, 5.1], [F.length - 0.1, 14.5], [0.1, 14.5]], -0.08, 0.1, BEIGE), glass: PANE, bands: range(3).flatMap((k) => range(5).map((j) => ({ from: F.at3(0.9 + (j * (F.length - 1.8)) / 4, 0.1, 5.75 + k * 3), to: F.at3(0.9 + (j * (F.length - 1.8)) / 4, 0.1, 7.75 + k * 3), width: 1.4 }))) },
];
const garage = (F: Face, s0: number, s1: number, h: number): RoofPart[] => [F.slab(s0, s1, -0.05, 0.07, 0, h, '#1f2122'), ...nearOnly([F.slab(s0 + 0.1, s1 - 0.1, 0.05, 0.1, h - 0.7, 0.12, '#d7b23b')])];
const liberties: RoofPart[] = [
  ...tower, ...front(podiumW, 8, [[0.8, 6.2], [7.2, 11.8], [12.8, 17], [18.6, 21.6], [23, 27.2], [28.4, 33.2], [34.8, 39.2], [40, 44.4], [45.4, 50.4]]), ...front(podiumN, 5, [[1.2, 6], [8, 12.8], [27.6, 33.8]]),
  ...front(podiumS1, 5, [[0.7, 5.4], [6.6, 11.5], [12.7, 17.6], [18.8, 29.4]]), ...front(podiumS2, 4, [[1.2, 6.8], [9.6, 15.6], [16.4, 22.4]]), ...front(podiumS3, 1), ...front(podiumS4, 2, [[1, 5.4]]), ...front(podiumE, 2),
  ...splay(L.wall([-26, -37], [-32.2, -30.8], C0)), ...splay(L.wall([-32.2, 20.2], [-27, 25.4], C0)),
  ...[18.2, 22].map((s) => podiumW.slab(s - 0.18, s + 0.18, 0, 1.3, 0, 3.5, FRAMES)), podiumW.slab(17.9, 22.3, 0, 1.35, 3.5, 0.65, FRAMES),
  { type: 'crystal', colour: '#5d6a6a', corners: [0.02, 1.4].flatMap((t) => [podiumW.at3(17.8, t, 4.15), podiumW.at3(22.4, t, 4.15), podiumW.at3(20.1, t, 4.95)]) },
  ...garage(podiumW, 28.4, 33.2, 3.2), podiumW.slab(27.7, 33.9, 0, 0.3, 3.2, 1.0, FRAMES), ...[27.7, 33.2].map((s) => podiumW.slab(s, s + 0.7, 0, 0.3, 0, 3.2, FRAMES)),
  ...garage(podiumS2, 9.6, 15.6, 3.1), ...garage(podiumS2, 16.4, 22.4, 3.1), podiumS2.slab(11.2, 20.8, 0.02, 0.16, 3.2, 0.75, '#2352a0'),
  ...nearOnly([
    ...lettering(podiumW, 18.15, 3.65, 0.36, 'THE LIBERTIES', '#e4e2da', { t: 1.35, deep: 0.04, bold: 0.17 }), ...lettering(podiumW, 28.25, 3.55, 0.36, 'RESIDENT PARKING', '#e4e2da', { t: 0.3, deep: 0.04, bold: 0.17 }),
    ...lettering(podiumS2, 11.75, 3.36, 0.46, 'PUBLIC PARKING', '#f2f4f6', { t: 0.16, deep: 0.04, bold: 0.18 }),
    podiumN.slab(17.6, 19.0, 0, 0.08, 0, 2.3, '#232627'), ...[3.4, 10.3, 17.2, 24.1].map((s) => podiumN.slab(s - 0.1, s + 0.1, 0, 0.18, 2.4, 0.8, '#33383a')), podiumN.slab(21.6, 26, 0, 0.1, 3.3, 0.7, '#55595a'),
    podiumE.slab(6, 7.2, 0, 0.08, 0, 2.3, '#3a3d3c'),
  ]),
];
const shopBars = (count: number) => ({ count, colour: FRAMES });

const entries: StreetEntry[] = [
  {
    osm: 'w32773281', archetype: 'shop-row', front: O.at(-64.6, -27), note: '777 Bay Street',
    wall: MULLION, roof: '#8b8880', trim: '#8b8f8f', glass: BLUE, material: 'glass',
    bands: [{ to: 1.1, window: 'none' }, { material: 'glass', window: { width: 1.4, height: 1.72 }, floor: 1.85, spacing: 1.5, firstSill: 0.06 }],
    roofShape: { shape: 'flat' },
    shop: { height: 4.6, frame: '#8b8f8f', mullions: { count: 1, colour: '#8b8f8f' }, riser: { height: 0.6, material: 'stone', colour: CONCRETE } },
    shops: [
      { from: 0.3, to: 10.6, fascia: '#6d7071', mullions: { count: 4 }, door: { at: 8.6, width: 1.8 } },
      { wall: O.at(-30, -32.2), from: 0.4, to: 13.2, fascia: '#6d7071', mullions: { count: 6 }, door: { at: 5.2, width: 1.8 } }, { wall: O.at(-30, -32.2), from: 13.8, to: 27, fascia: '#6d7071', mullions: { count: 6 } },
      { wall: O.at(-30, -32.2), from: 27.6, to: 35.2, fascia: '#6d7071', mullions: { count: 3 }, door: { at: 5, width: 1.8 } },
      { wall: O.at(-30, -32.2), from: 35.9, to: 45.2, fascia: '#6d7071', mullions: { count: 4 } }, { wall: O.at(-30, -32.2), from: 45.8, to: 52.3, fascia: '#6d7071', mullions: { count: 3 }, door: { at: 4.6, width: 1.8 } },
    ],
    parts: [...office, plazaGlass(diagonal, 4, diagonal.length - 0.2, 1.1), plazaGlass(O.wall([-41.1, 2.7], [-32, 2.7], [-40, -10]), 0.2, 8.6, 1.1)],
  },
  {
    osm: 'w34111106', archetype: 'shop-row', front: N.at(-18.6, 0), note: '763 Bay Street',
    wall: '#b4b6b4', roof: '#8d8d89', trim: SASH, glass: '#71899a', bands: towerBands(147), roofShape: { shape: 'flat' },
    shop: { height: 4.7, frame: SASH, mullions: { count: 1, colour: SASH }, riser: { height: 0.5, colour: GRANITE, material: 'stone' } },
    shops: [
      ...range(6).map((i) => ({ from: 1.75 + i * 4.93, to: 4.85 + i * 4.93, ...(i === 1 || i === 4 ? { sign: { text: 'BANK OF MONTROUBLE', colour: '#2468b4', textColour: '#f3f6f9', weight: 'bold' as const }, signHeight: 0.7 } : { fascia: '#2468b4', signHeight: 0.7 }), ...(i === 3 ? { door: { at: 1.55, width: 1.7 } } : {}) })),
      ...range(3).map((i) => ({ wall: N.at(0, -18), from: 22.5 + i * 5.16, to: 25.8 + i * 5.16, fascia: '#2468b4', signHeight: 0.7 })),
    ],
    parts: north,
  },
  {
    osm: 'w232849233', archetype: 'shop-row', front: K.at(4, 0), note: '763 Bay Street, the link over the drive',
    wall: STONE, roof: '#94918a', trim: SASH, glass: '#4b5a64', material: 'stone', bands: [{ material: 'stone', mortar: '#a29a8c', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 4.5, frame: SASH, mullions: { count: 2, colour: SASH }, riser: { height: 0.3, colour: GRANITE } },
    parts: link,
  },
  {
    osm: 'w34111110', archetype: 'shop-row', front: S.at(-18.8, 0), note: '761 Bay Street',
    wall: '#b4b6b4', roof: '#8d8d89', trim: SASH, glass: '#71899a', bands: towerBands(136), roofShape: { shape: 'flat' },
    shop: { height: 4.7, frame: SASH, mullions: { count: 1, colour: SASH }, riser: { height: 0.5, colour: GRANITE, material: 'stone' } },
    shops: range(7).map((i) => ({
      from: 1.75 + i * 4.84, to: 4.8 + i * 4.84,
      ...[
        { fascia: '#e8ddc8' }, { sign: { text: 'OAT & ANCHOR', colour: '#e8ddc8', textColour: '#6b4a35', font: 'serif' as const }, door: { at: 1.5 } }, { fascia: '#e8ddc8' },
        { sign: { text: 'SLICE THEORY', colour: '#b8352c', textColour: '#f6efe2', weight: 'bold' as const }, door: { at: 2.3 } }, { sign: { text: 'RED BOWL UDON', colour: '#2b2c2e', textColour: '#e25f46', weight: 'bold' as const }, door: { at: 0.8 } },
        { sign: { text: 'ROYAL-ISH BANK', colour: '#1f4f9c', textColour: '#f5d547', weight: 'bold' as const }, door: { at: 1.5, width: 1.6 } }, { fascia: '#1f4f9c' },
      ][i]!,
    })),
    parts: south,
  },
  {
    osm: 'w32773284', archetype: 'shop-row', front: L.at(-32.2, 0), note: '717 Bay Street, The Liberties',
    wall: BRICK, roof: '#8c877d', trim: LIGHT, glass: PANE, material: 'brick',
    bands: [{ to: GROUND, material: 'brick', window: 'none' }, { material: 'brick', mortar: '#b59e8a', window: { width: 1.5, height: 1.65 }, floor: STOREY, spacing: 3.3, firstSill: 0.7 }],
    roofShape: { shape: 'flat' }, floorsFrom: 0, floors: [{ height: PODIUM, windows: [] }],
    shop: { height: 4.1, frame: FRAMES, mullions: shopBars(2), riser: { height: 0.45, colour: FRAMES } },
    shops: [
      { from: 0.8, to: 6.2, sign: { text: 'PEARLY GATES DENTAL', colour: '#2f3638', textColour: '#79c4c0' }, door: { at: 4.4 } }, { from: 7.2, to: 11.8, sign: { text: 'CORNER BODEGA', colour: '#2f8a4c', textColour: '#f2f2ec', weight: 'bold' }, door: { at: 1.0 } },
      { from: 12.8, to: 17, sign: { text: 'SECOND MUG', colour: '#26302b', textColour: '#e9e4d4', weight: 'bold' }, door: { at: 3.2 } }, { from: 18.6, to: 21.6, height: 3.4, door: { at: 1.5, width: 1.8 } },
      { from: 23, to: 27.2, sign: { text: 'SUBWHERE', colour: '#2d8c4a', textColour: '#f4d23c', weight: 'bold' }, door: { at: 1.0 } }, { from: 34.8, to: 39.2, sign: { text: 'HAND ROLL CLUB', colour: '#1f3d77', textColour: '#f0f1f0', weight: 'bold' }, door: { at: 3.4 } },
      { from: 40, to: 44.4, sign: { text: 'BUNK & BREAKFAST', colour: '#e4e6ea', textColour: '#27457f' }, door: { at: 1.0 } }, { from: 45.4, to: 50.4, sign: { text: 'LUCKY GATE MART', colour: '#c53a2e', textColour: '#f6e6b0', weight: 'bold' }, door: { at: 2.4 } },
      { wall: L.at(-10, 25.4), from: 0.7, to: 5.4, sign: { text: 'LUCKY GATE MART', colour: '#c53a2e', textColour: '#f6e6b0', weight: 'bold' } }, { wall: L.at(-10, 25.4), from: 6.6, to: 11.5, sign: { text: 'CLAYPOT CORNER', colour: '#2a2c2d', textColour: '#e9b44a' }, door: { at: 3.6 } },
      { wall: L.at(-10, 25.4), from: 12.7, to: 17.6, sign: { text: 'HELLO WOK', colour: '#b8352c', textColour: '#f6efe2', weight: 'bold' }, door: { at: 1.2 } }, { wall: L.at(-10, 25.4), from: 18.8, to: 29.4, sign: { text: 'SPOTLESS CLEANERS', colour: '#2a4fa3', textColour: '#f3f5f8', weight: 'bold' }, mullions: shopBars(4), door: { at: 5.3 } },
      { wall: L.at(10, 23.6), from: 1.2, to: 6.8, sign: { text: 'DIXIT UNIFORMS', colour: '#dfe6ea', textColour: '#3567a8' }, door: { at: 4.6 } },
      { wall: L.at(45, 22.4), from: 1, to: 5.4, fascia: '#8a8f8c', door: { at: 2.2 } },
      { wall: L.at(0, -37), from: 1.2, to: 6, fascia: '#3f8f86', fill: '#3f8f86' }, { wall: L.at(0, -37), from: 8, to: 12.8, fascia: '#3f8f86', fill: '#3f8f86' }, { wall: L.at(0, -37), from: 27.6, to: 33.8, fascia: FRAMES, mullions: shopBars(4) },
    ],
    parts: liberties,
  },
];

export default entries;
