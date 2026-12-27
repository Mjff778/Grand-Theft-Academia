import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { atUniversity as at, faces, UNIVERSITY as U } from './kit/bloor-block-plan.ts';
import { fineNear, gridWindow, railing } from './kit/facade-pieces.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { box, ring } from './kit/sultan-block-plan.ts';
import { arch } from './kit/wall-panel.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const BRICK = '#7d4f44', DARK = '#66403a', JOINT = '#a08b80';
const CREAM = '#ddd5c0', STONE = '#c9c0ac', BASE = '#aba08d';
const SASH = '#b9bcb2', SHUTTER = '#8d9295', PANE = '#4a545a';
const CORNICE = '#8d9a8c', IRON = '#232526', BLACK = '#1f2121', IVY = '#4c5f37';

const inside: LocalXZ = at(0, 0);
const { N, E, S, W } = faces(at, U.west, U.east, U.north, U.south);
const MID = E.length / 2, FIRST = [MID - 4.15, MID - 2.35, MID + 2.35, MID + 4.15];
const BAYS = [MID - 4.15, MID - 2.35, MID, MID + 2.35, MID + 4.15];

const sash = (F: WallFrame, s: number, y: number, w = 0.9, h = 1.45, head = DARK): RoofPart[] => [
  F.window(s, y, w, h, SASH, PANE, { depth: 0.07 }), F.slab(s - w / 2, s + w / 2, 0.02, 0.13, y + h / 2 - 0.04, 0.08, SASH), F.slab(s - 0.02, s + 0.02, 0.02, 0.12, y + h / 2, h / 2, SASH), F.slab(s - w / 2, s + w / 2, 0.02, 0.12, y + h * 0.74, 0.04, SASH),
  F.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.04, 0.13, y - 0.13, 0.13, STONE), F.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.04, 0.035, y + h, 0.24, head),
];
const shell = (s: number, y: number, w: number): RoofPart[] => [
  ...arch(E, s, w, y, w / 2, DARK, CREAM, { deep: 0.2, out: 0.08, k: 6 }),
  ...[-0.66, -0.36, 0, 0.36, 0.66].map((t): RoofPart => {
    const r = w / 2 - 0.06, d = 0.035, sx = s + Math.sin(t * 1.9) * r, yy = y + 0.06 + Math.cos(t * 1.9) * (r - 0.08);
    return { type: 'crystal', colour: BASE, corners: [0.03, 0.1].flatMap((o) => [E.at3(s - d, o, y + 0.05), E.at3(s + d, o, y + 0.05), E.at3(sx + d, o, yy), E.at3(sx - d, o, yy)]) };
  }),
  E.slab(s - 0.09, s + 0.09, 0, 0.16, y + w / 2 - 0.02, 0.3, CREAM), E.slab(s - w / 2 - 0.28, s - w / 2 + 0.02, 0, 0.12, y - 0.07, 0.12, CREAM), E.slab(s + w / 2 - 0.02, s + w / 2 + 0.28, 0, 0.12, y - 0.07, 0.12, CREAM),
];
const plaque = (s: number, y: number): RoofPart[] => [
  { type: 'crystal', colour: CREAM, corners: [-0.02, 0.08].flatMap((t) => [E.at3(s - 0.2, t, y), E.at3(s, t, y - 0.28), E.at3(s + 0.2, t, y), E.at3(s, t, y + 0.28)]) },
];
const balcony = (s0: number, s1: number, y: number, out: number): RoofPart[] => [
  E.slab(s0, s1, 0, out, y, 0.08, IRON), ...railing(E, s0, s1, out, y + 0.08, 0.72, IRON, 0.14), ...[s0, s1 - 0.06].map((s) => E.slab(s, s + 0.06, 0, out, y + 0.74, 0.06, IRON)),
  ...[s0 + 0.2, s1 - 0.26].map((s): RoofPart => ({ type: 'crystal', colour: IRON, corners: [s, s + 0.06].flatMap((x) => [E.at3(x, 0, y), E.at3(x, out * 0.8, y), E.at3(x, 0, y - 0.4)]) })),
];
const quoins = (F: WallFrame, s0: number, s1: number): RoofPart[] => Array.from({ length: 16 }, (_, i) => F.slab(s0, s1, -0.04, 0.045, 2.35 + i * 0.5, 0.4, BRICK));

const P0 = MID - 1.55, P1 = MID + 1.55, OUT = 1.35, FLOOR = 0.9, ARCHITRAVE = 3.85, NAME = 'UNI  ERSITY APARTMENTS';
const column = (s: number): RoofPart[] => [
  E.slab(s - 0.25, s + 0.25, OUT - 0.5, OUT, FLOOR - 0.35, 0.5, CREAM), { type: 'block', outline: Array.from({ length: 10 }, (_, i) => E.at(s + 0.18 * Math.cos((i * Math.PI) / 5), OUT - 0.25 + 0.18 * Math.sin((i * Math.PI) / 5))), y: FLOOR + 0.15, height: ARCHITRAVE - FLOOR - 0.33, colour: CREAM },
  E.slab(s - 0.25, s + 0.25, OUT - 0.5, OUT, ARCHITRAVE - 0.18, 0.18, CREAM), E.slab(s - 0.17, s + 0.17, -0.04, 0.14, FLOOR - 0.35, ARCHITRAVE - FLOOR + 0.35, CREAM),
];
const size = 0.165, text0 = MID - textWidth(NAME, size) / 2, vAt = text0 + textWidth('UNI', size) + 0.045;
const vStroke = (s0: number, s1: number): RoofPart => ({ type: 'crystal', colour: '#5b564b', corners: [0.1, 0.17].flatMap((t) => [E.at3(s0 - 0.016, OUT - 0.1 + t, 4.12 + size), E.at3(s0 + 0.016, OUT - 0.1 + t, 4.12 + size), E.at3(s1 + 0.016, OUT - 0.1 + t, 4.12), E.at3(s1 - 0.016, OUT - 0.1 + t, 4.12)]) });
const portico: RoofPart[] = [
  ...column(P0 + 0.3), ...column(P1 - 0.3),
  E.slab(P0, P1, -0.04, OUT + 0.02, ARCHITRAVE, 0.75, CREAM), E.slab(P0 - 0.14, P1 + 0.14, -0.04, OUT + 0.16, ARCHITRAVE + 0.75, 0.14, CREAM),
  { type: 'crystal', colour: CREAM, corners: [-0.02, OUT + 0.12].flatMap((t) => [E.at3(P0 - 0.14, t, 4.74), E.at3(P1 + 0.14, t, 4.74), E.at3(MID, t, 5.4)]) },
  { type: 'crystal', colour: STONE, corners: [OUT + 0.1, OUT + 0.15].flatMap((t) => [E.at3(P0 + 0.45, t, 4.82), E.at3(P1 - 0.45, t, 4.82), E.at3(MID, t, 5.2)]) },
  ...lettering(E, text0, 4.12, size, NAME, '#5b564b', { bold: 0.16, t: OUT, deep: 0.07 }), vStroke(vAt, vAt + 0.055), vStroke(vAt + 0.11, vAt + 0.055),
  E.slab(MID - 0.95, MID + 0.95, -0.04, 0.08, FLOOR, 2.75, CREAM), E.slab(MID - 0.76, MID + 0.76, -0.02, 0.14, FLOOR, 2.4, BLACK),
  ...[-0.38, 0.38].flatMap((d) => [E.window(MID + d, FLOOR + 1.35, 0.46, 0.75, '#33302d', '#8a6a44', { depth: 0.17 }), E.slab(MID + d - 0.23, MID + d + 0.23, 0.1, 0.18, FLOOR + 0.25, 0.8, '#2d2f2f')]), E.slab(MID - 0.02, MID + 0.02, 0.1, 0.18, FLOOR, 2.4, '#0f1010'),
  E.slab(P0 + 0.1, P1 - 0.1, 0.02, OUT + 0.05, 0, FLOOR - 0.35, BASE), E.slab(MID - 0.95, MID + 0.95, 0.02, OUT - 0.3, 0, FLOOR, BASE),
  ...[1, 2, 3].map((k) => E.slab(MID - 1, MID + 1, OUT - 0.3 + (k - 1) * 0.3, OUT + k * 0.3, 0, FLOOR - k * 0.225, BASE)),
  ...[MID - 1, MID + 0.95].flatMap((s) => [E.slab(s, s + 0.06, OUT + 0.1, OUT + 0.9, 0.95, 0.06, IRON), E.slab(s, s + 0.06, OUT + 0.84, OUT + 0.9, 0, 0.95, IRON)]),
];

const cornice = (F: WallFrame, s0: number, s1: number, n: number): RoofPart[] => [
  F.slab(s0, s1, -0.3, 0.72, U.top - 0.12, 0.28, CORNICE), F.slab(s0, s1, -0.1, 0.5, U.top - 0.32, 0.2, CORNICE), F.slab(s0, s1, -0.05, 0.12, U.top - 0.75, 0.43, CORNICE),
  ...Array.from({ length: n }, (_, i) => s0 + 0.3 + (i * (s1 - s0 - 0.6)) / (n - 1)).map((s) => F.slab(s - 0.09, s + 0.09, 0, 0.48, U.top - 0.55, 0.24, CORNICE)),
];

const front: RoofPart[] = [
  ...FIRST.flatMap((s) => sash(E, s, 0.55, 0.95, 1.25)),
  ...FIRST.flatMap((s) => [...gridWindow(E, s, 3.1, 0.95, 1.85, 2, 4, SASH, PANE), ...shell(s, 5.02, 0.98)]),
  ...FIRST.flatMap((s) => sash(E, s, 6.35, 0.85, 1.2)), ...gridWindow(E, MID, 5.55, 0.8, 1.25, 2, 3, SASH, PANE), ...shell(MID, 6.9, 1.2), ...surroundCentre(),
  ...BAYS.flatMap((s) => [...sash(E, s, 8.85, 0.85, 1.2), ...[-1, 1].map((d) => E.slab(s + d * 0.63 - 0.17, s + d * 0.63 + 0.17, -0.02, 0.08, 8.82, 1.26, SHUTTER))]),
  ...[MID - 1.5, MID + 1.5].flatMap((s) => plaque(s, 6.6)),
  ...balcony(MID - 4.85, MID - 1.7, 2.75, 0.75), ...balcony(MID + 1.7, MID + 4.85, 2.75, 0.75), ...balcony(MID - 1.1, MID + 1.1, 5.5, 0.5),
  E.slab(0.75, E.length - 0.75, -0.04, 0.03, 7.95, 0.6, DARK), ...[7.95, 8.5].map((y) => E.slab(0.7, E.length - 0.7, -0.04, 0.07, y, 0.09, BRICK)), ...Array.from({ length: 16 }, (_, i) => E.slab(1.1 + i * 0.7, 1.4 + i * 0.7, -0.04, 0.06, 8.12, 0.28, BRICK)),
  E.slab(0, E.length, -0.04, 0.06, 2.1, 0.14, DARK), E.slab(0, E.length, -0.04, 0.08, 0, 0.3, BASE), ...quoins(E, 0, 0.7), ...quoins(E, E.length - 0.7, E.length),
  E.slab(0.5, P0 - 0.5, 0.2, 1.1, 0, 0.45, IVY), E.slab(P1 + 0.5, E.length - 0.4, 0.2, 1.1, 0, 0.45, IVY),
  ...[P0 - 0.2, P1 + 0.2].flatMap((s) => [E.slab(s - 0.35, s + 0.35, 2.2, 2.9, 0, 0.75, '#33363a'), E.slab(s - 0.3, s + 0.3, 2.25, 2.85, 0.75, 0.5, '#9a7a4e')]),
];
function surroundCentre(): RoofPart[] { return [-0.5, 0.5].map((d) => E.slab(MID + d - 0.08, MID + d + 0.08, -0.02, 0.1, 5.55, 1.35, CREAM)); }

const L = N.length;
const north: RoofPart[] = [
  ...[2.4, 6.4, 10.6, 14, 20.6].flatMap((s) => sash(N, s, 8.75, 0.9, 1.35)), ...[8.4, 16.2].flatMap((s) => sash(N, s, 8.9, 0.6, 1.2)), ...[23.4, 24.8].flatMap((s) => sash(N, s, 9.1, 0.5, 0.95)),
  ...[2.4, 6.4, 11.6, 14, 16.2].flatMap((s) => sash(N, s, 6.0, 0.9, 1.35)), ...[23.4, 24.8].flatMap((s) => sash(N, s, 6.3, 0.5, 0.95)),
  ...[2.4, 6.4, 14, 16.2].flatMap((s) => sash(N, s, 3.3, 0.9, 1.4)), ...[2.4, 6.4, 14, 21].flatMap((s) => sash(N, s, 0.6, 0.95, 1.25)),
  N.slab(11.1, 12.1, -0.04, 0.09, 0.75, 2.3, SASH), N.window(11.6, 1.75, 0.7, 1.0, SASH, PANE, { depth: 0.14 }), N.slab(10.95, 12.25, 0.02, 1.1, 0, 0.75, BASE), ...[1, 2].map((k) => N.slab(10.95, 12.25, 1.1 + (k - 1) * 0.35, 1.1 + k * 0.35, 0, 0.75 - k * 0.25, BASE)), ...railing(N, 12.25, 13.3, 1.1, 0, 1.2, IRON, 0.25),
  N.slab(17.6, 18.5, -0.3, 0.35, 0, 12.6, BRICK), N.slab(17.5, 18.6, -0.35, 0.42, 12.2, 0.4, DARK), ...[17.85, 18.25].map((s) => N.slab(s - 0.13, s + 0.13, -0.12, 0.14, 12.6, 0.65, '#59403a')),
  N.slab(17.2, 19.9, 0.02, 0.16, 0.3, 4.6, IVY), N.slab(17.4, 19, 0.02, 0.42, 4.6, 2.1, IVY), N.slab(20, 22.2, 0.02, 0.14, 0.3, 3.1, IVY),
  N.slab(0, L, -0.04, 0.1, 0, 0.4, BASE), N.slab(3.6, L - 3.6, -0.3, 0.08, U.top, 0.22, CREAM), ...quoins(N, 0, 0.7), ...quoins(N, L - 0.7, L),
];
const rest: RoofPart[] = [
  ...[2.4, 6.2, 10, 13.8, 17.6, 21.4, 25.2].flatMap((s) => [3.3, 6.0, 8.75].flatMap((y) => sash(S, s, y, 0.9, 1.35))), ...[2.2, 6.4, 10.6].flatMap((s) => [0.6, 3.3, 6.0, 8.75].flatMap((y) => sash(W, s, y, 0.9, 1.35))),
  ...[S, W].map((F) => F.slab(0, F.length, -0.04, 0.08, 0, 0.4, BASE)), S.slab(0, S.length - 3.6, -0.3, 0.08, U.top, 0.22, CREAM), W.slab(0, W.length, -0.3, 0.08, U.top, 0.22, CREAM),
  ...([[-4, -1, 2.4, 2], [5, 1, 1, 1], [-10, 2, 0.8, 0.8]] as const).map(([a, b, w, d]): RoofPart => ({ type: 'block', outline: ring(at, box(a, a + w, b, b + d)), y: U.top, height: 0.9, colour: '#8b8880' })),
];

export default {
  osm: 'w106470510',
  name: 'University Apartments',
  style: 'blank', wall: BRICK, roof: '#5d5852', trim: CREAM, glass: PANE,
  surface: 'brick', mortar: JOINT,
  roofParts: [
    ...fineNear([...front, ...portico, ...cornice(E, -0.6, E.length + 0.6, 22), ...cornice(N, 0, 3.6, 6), ...cornice(N, L - 3.6, L + 0.6, 7), ...cornice(S, S.length - 3.6, S.length, 6), ...north, ...rest]),
    { type: 'parapet', parts: [inside], height: 0.2, colour: BRICK },
  ],
} satisfies BuildingProfile;
