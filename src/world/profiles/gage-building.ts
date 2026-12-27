import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { GB, NO_GB } from './kit/college-beverley-plan.ts';
import { len } from './kit/elm-street-pieces.ts';
import { letters } from './kit/shop-walls.ts';
import { archOutline, corbels, roundWindow } from './kit/stonework.ts';

const BRICK = '#75685b', MORTAR = '#655a4f', STONE = '#a99d88', PALE = '#b3a996', FRAME = '#cfccc3', GLASS = '#3c474f', COPPER = '#6d8f82', DOOR = '#25292b', IRON = '#26282a', SHIELD = '#cfccc4';
const K = houseKit(NO_GB, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: false }), { slab, hull, course } = K, N = K.front(0, GB.a1, 0), E = K.west(0, GB.b0, 0), W = K.east(GB.a1, GB.b0, 0), S = K.back(0, GB.a1, GB.b0);
const ring: AB[] = [[0, GB.b0], [0, 0], [GB.a1, 0], [GB.a1, GB.b0], [0, GB.b0]];
const arched = (F: Side, s: number): RoofPart[] => [
  F.F.solid(archOutline(s, 1.75, 2.25, 4.95, 1.12, 8), -0.05, 0.09, STONE), ...roundWindow(F.F, s, 2.35, 1.55, 3.38, FRAME, GLASS, { out: 0.12, k: 8, rail: false }), bar(F.F, s - 0.18, s + 0.18, 5.75, 6.32, 0.2, PALE), bar(F.F, s - 1.2, s + 1.2, 2.12, 2.34, 0.24, PALE),
  ...nearOnly([bar(F.F, s - 0.76, s + 0.76, 4.86, 4.98, 0.2, FRAME), bar(F.F, s - 0.76, s + 0.76, 3.5, 3.57, 0.18, FRAME), ...[-0.38, 0, 0.38].map((d) => bar(F.F, s + d - 0.02, s + d + 0.02, 2.4, 4.9, 0.16, FRAME)), ...[-0.95, 0.95].map((d) => bar(F.F, s + d - 0.13, s + d + 0.13, 1.76, 2.12, 0.18, PALE))]),
];
const framed = (F: Side, s: number, y0: number, y1: number, w: number, d = 0.27): RoofPart[] => {
  K.sash({ F: F.F, s: (x) => x }, s - w / 2, s + w / 2, y0, y1, { sill: false });
  return [bar(F.F, s - w / 2 - d, s + w / 2 + d, y0 - 0.05, y1 + d, 0.02, STONE), ...nearOnly([bar(F.F, s - w / 2 - d - 0.12, s + w / 2 + d + 0.12, y0 - 0.2, y0, 0.16, PALE), bar(F.F, s - w / 2 - d, s + w / 2 + d, y1 + d - 0.06, y1 + d + 0.06, 0.1, PALE)])];
};
const shield = (F: Side, s: number, y: number): RoofPart[] => [F.F.solid([[s - 0.3, y + 1.05], [s, y + 1.12], [s + 0.3, y + 1.05], [s + 0.32, y + 0.35], [s, y], [s - 0.32, y + 0.35]], -0.05, 0.09, SHIELD), ...nearOnly(painted(F.F, [[[s - 0.03, y + 0.2], [s + 0.03, y + 0.2], [s + 0.03, y + 0.95], [s - 0.03, y + 0.95]], [[s - 0.16, y + 0.7], [s + 0.16, y + 0.7], [s + 0.16, y + 0.76], [s - 0.16, y + 0.76]], [[s - 0.12, y + 0.52], [s + 0.12, y + 0.52], [s + 0.12, y + 0.58], [s - 0.12, y + 0.58]]], '#9c9a92', 0.1))];
const walls = (): RoofPart[] => {
  const c = GB.mid, e = GB.side - GB.b0;
  K.sash(W, -4, -2.8, 7.75, 10.1, { sill: STONE }); for (const b of [-8, -13, -18]) { K.sash(W, b, b + 1.2, 7.75, 10.1, { sill: STONE }); K.sash(W, b, b + 1.2, 12.1, 13.9, { sill: STONE }); K.sash(W, b, b + 1.2, 2.6, 5.2, { sill: STONE }); }
  for (const a of [2.6, 6.2, 11, 14.4]) for (const [y0, y1] of [[2.6, 4.9], [7.75, 9.9], [12.1, 13.8]] as const) K.sash(S, a, a + 1.15, y0, y1, { sill: STONE });
  return [
    course(ring, 0, 1.25, 0.12, STONE, 'stone', '#94896f'), course(ring, 1.25, 1.72, 0.2, PALE), ...[-5.2, 5.2].flatMap((d) => arched(N, c + d)), ...[-7.6, -3.9, 3.9, 7.6].flatMap((d) => arched(E, e + d)),
    ...[-5.2, 0, 5.2].flatMap((d) => [...framed(N, c + d, 7.8, 10.2, 1.45), ...framed(N, c + d, 12.12, 13.95, 1.25, 0.2)]), ...[-7.6, -3.9, 0, 3.9, 7.6].flatMap((d) => [...framed(E, e + d, 7.8, 9.95, 1.2), ...framed(E, e + d, 12.12, 13.85, 1.1, 0.2)]),
    ...[-2.65, 2.65].flatMap((d) => shield(N, c + d, 9.7)), ...[-1.95, 1.95].flatMap((d) => shield(E, e + d, 9.5)),
    N.F.solid(range(12).map((i): Pt => [c + 0.52 * Math.cos(i * 0.5236), 11.35 + 0.78 * Math.sin(i * 0.5236)]), -0.05, 0.3, PALE), ...nearOnly([...painted(N.F, [range(12).map((i): Pt => [c + 0.34 * Math.cos(i * 0.5236), 11.35 + 0.56 * Math.sin(i * 0.5236)])], '#8d826e', 0.31), ...([-1, 1] as const).flatMap((k) => [N.F.solid([[c + k * 0.45, 10.75], [c + k * 1.25, 10.85], [c + k * 1.45, 11.05], [c + k * 0.95, 11.35], [c + k * 0.5, 11.6]], -0.05, 0.2, PALE), N.F.solid([[c + k * 1.0, 7.85], [c + k * 1.42, 7.95], [c + k * 1.42, 8.4], [c + k * 1.12, 9.1], [c + k * 1.0, 9.1]], -0.05, 0.18, PALE)])]),
    course(ring, 11.38, 11.9, 0.16, STONE), course(ring, 11.9, 12.0, 0.34, COPPER), course(ring, 14.3, 14.78, 0.08, PALE), course(ring, 14.78, 15.05, 0.22, STONE), ...[N, E, W, S].flatMap((F) => corbels(F.F, 0.2, len(F) - 0.2, 15.05, 0.42, 0.2, 0.7, 0.62, PALE)), course(ring, 15.45, 15.9, 0.95, STONE, undefined, undefined, { depth: 1.2 }), course(ring, 15.9, 16.0, 1.0, COPPER, undefined, undefined, { depth: 1.25 }), course(ring, 15.6, GB.parapet, -0.15, PALE, undefined, undefined, { depth: 0.35 }),
  ];
};
const doors = (): RoofPart[] => {
  const c = GB.mid, y = GB.floor, F = N.F, n = 7, up = y / n, e = GB.side, G = E.F, s = e - GB.b0, z = 1.6, m = 8, rise = z / m;
  const leaves = (f: Side['F'], u: number, y0: number, y1: number, head: number, out: number): RoofPart[] => [bar(f, u - 1.08, u + 1.08, y0, head + 0.2, out, FRAME), bar(f, u - 0.95, u + 0.95, y0, y1, out + 0.03, DOOR), bar(f, u - 0.88, u + 0.88, y1 + 0.35, head, out + 0.03, GLASS), ...nearOnly([bar(f, u - 0.02, u + 0.02, y0, y1, out + 0.05, '#3a3f42'), ...[-0.48, 0.48].map((d) => bar(f, u + d - 0.27, u + d + 0.27, y0 + 0.95, y1 - 0.25, out + 0.045, GLASS))])];
  return [
    ...leaves(F, c, y, 4.25, 5.55, 0.04), ...[-1.72, 1.72].flatMap((d) => [bar(F, c + d - 0.36, c + d + 0.36, y, 6.35, 0.12, STONE), ...turned(K, c + d * 1.17, 0.62, [[y, 0.36], [y + 0.18, 0.36], [y + 0.24, 0.29], [5.85, 0.25], [5.95, 0.34], [6.2, 0.4]], PALE, 10), slab(c + d * 1.17 - 0.42, 0.2, c + d * 1.17 + 0.42, 1.04, 6.15, 6.35, PALE), slab(c + d * 1.17 - 0.45, 0, c + d * 1.17 + 0.45, 1.08, 0, y, STONE)]),
    slab(c - 2.6, 0, c + 2.6, 1.1, 6.35, 7.35, STONE), slab(c - 2.8, 0, c + 2.8, 1.35, 7.35, 7.62, PALE), slab(c - 2.82, 0, c + 2.82, 1.37, 7.62, 7.7, COPPER), ...letters(F, c, 6.68, 0.32, 'GAGE INSTITUTE', '#83785f', 1.115, 4.2, 0.16),
    slab(c - 1.6, 0, c + 1.6, 0.62, 0, y, '#8f8b82'), ...range(n - 1).map((i) => slab(c - 1.6 - (i > 3 ? 0.35 : 0), 0.5, c + 1.6 + (i > 3 ? 0.35 : 0), 0.62 + 0.3 * (i + 1), 0, y - up * (i + 1), i % 2 ? '#98948a' : '#8f8b82')),
    ...([-1, 1] as const).flatMap((k) => K.fence([[c + k * 1.62, 1.1, y - 0.1], [c + k * 1.75, 2.35, 0.1], [c + k * 2.6, 2.4, 0]], 0.95, IRON)),
    ...leaves(G, s, z, 4.35, 5.75, 0.08), ...[-1.45, 1.45].map((d) => bar(G, s + d - 0.42, s + d + 0.42, z, 6.4, 0.3, STONE)), bar(G, s - 1.95, s + 1.95, 6.4, 7.05, 0.38, STONE), bar(G, s - 2.15, s + 2.15, 7.05, 7.4, 0.75, PALE), ...nearOnly([bar(G, s - 0.18, s + 0.18, 6.35, 6.95, 0.75, '#3c3a34', 0.42), bar(G, s - 0.12, s + 0.12, 6.42, 6.85, 0.77, '#c9b98a', 0.4)]),
    slab(-0.95, e - 1.75, 0, e + 1.75, 0, z, '#8f8b82'), ...range(m - 1).map((i) => slab(-0.95 - 0.28 * (i + 1), e - 1.75 - (i > 3 ? 0.4 : 0), -0.85, e + 1.75 + (i > 3 ? 0.4 : 0), 0, z - rise * (i + 1), i % 2 ? '#98948a' : '#8f8b82')), ...([-1, 1] as const).flatMap((k) => K.fence([[-0.1, e + k * 1.72, z], [-0.95, e + k * 1.72, z], [-2.8, e + k * 1.95, 0.15]], 0.95, IRON)),
  ];
};
const roof = (): RoofPart[] => {
  const y = GB.top, P = '#b9bbb9', D = '#a3a6a6', G = K.back(9.5, 12.5, GB.b0);
  return [
    slab(0.3, GB.b0 + 0.3, GB.a1 - 0.3, -0.3, y, y + 0.08, '#8c9189'), ...([[5.5, -11.5, 9.5, -7.5, 2.4, D], [3, -17.5, 6.5, -13.5, 1.8, P], [10.5, -16, 14.5, -12, 2.0, P], [11, -8.5, 13.6, -5.4, 1.5, D], [2.6, -8, 4.4, -4.5, 1.2, P]] as const).map(([a0, b0, a1, b1, h, col]) => slab(a0, b0, a1, b1, y, y + h, col)),
    ...nearOnly([slab(6.4, -14.5, 10.5, -13.6, y + 0.5, y + 1.3, P), slab(9.5, -10, 12, -9.2, y + 0.5, y + 1.3, P), slab(4.4, -7, 11, -6.3, y + 0.4, y + 1.0, P), slab(7, -18.5, 7.8, -11.5, y + 0.6, y + 1.3, P), ...[[12.5, -14, 0.8], [7.5, -9.5, 1.0], [4.8, -15.5, 0.7]].map(([a, b, r]) => hull('#6f7576', ...range(8).flatMap((i): P3[] => [2.0, 2.7].map((h): P3 => [a! + r! * Math.cos(i * 0.785), b! + r! * Math.sin(i * 0.785), y + h])))),
    ]),
    ...[6.6, 11.2].map((h) => slab(9.5, GB.b0 - 1.1, 12.5, GB.b0, h - 0.08, h, IRON)), ...nearOnly([...[6.6, 11.2].flatMap((h) => [bar(G.F, 0, 3, h + 0.9, h + 0.96, 1.1, IRON, 1.05), ...range(12).map((i) => bar(G.F, i * 0.27, i * 0.27 + 0.03, h, h + 0.9, 1.1, IRON, 1.07))]), hull(IRON, [9.6, GB.b0 - 1, 11.15], [9.6, GB.b0 - 0.3, 11.15], [12.3, GB.b0 - 1, 6.65], [12.3, GB.b0 - 0.3, 6.65], [9.6, GB.b0 - 1, 10.95], [12.3, GB.b0 - 0.3, 6.45]), ...range(16).map((i) => bar(G.F, 0.4, 0.9, 1.0 + i * 0.35, 1.04 + i * 0.35, 1.0, IRON, 0.96))]),
    ...nearOnly([bar(N.F, 5.2, 6.3, 3.2, 3.85, 0.05, '#c3c6c4'), ...range(4).map((i) => bar(N.F, 5.3, 6.2, 3.3 + i * 0.13, 3.34 + i * 0.13, 0.056, '#6d7274'))]), slab(-0.4, 1.4, 1.3, 1.55, 0, 1.75, '#6f757b'), ...letters(K.front(-0.4, 1.3, 1.57).F, 0.85, 1.0, 0.2, 'GAGE BUILDING', '#d5d7d6', 0.02, 1.5, 0.18), ...letters(K.front(-0.4, 1.3, 1.57).F, 0.85, 0.35, 0.15, 'COLLEGE STREET', '#d5d7d6', 0.02, 1.3, 0.18),
  ];
};
export default {
  osm: NO_GB.osm, name: 'Gage Building', style: 'blank', wall: BRICK, roof: '#8c9189', trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(GB.mid, 0), width: 1.7, height: 5.4, shape: 'rect' }, { wall: K.ab(0, GB.side), width: 1.7, height: 5.6, shape: 'rect' }],
  roofParts: [...walls(), ...doors(), ...roof(), ...K.joinery()],
} satisfies BuildingProfile;
