import type { LocalXZ } from '../../appearance/profile.ts';

const CENTRE: LocalXZ = [-308.152, -172.104], TILT = (13.763 * Math.PI) / 180;
export const ORIGIN = {
  library: [-319.985, -168.453], fisher: [-265.197, -131.385], bissell: [-292.871, -238.005], lobby: [-281.741, -147.473], northLink: [-300.098, -208.946],
} as const satisfies Record<string, LocalXZ>;

export type Side = 0 | 1 | 2;
export type ST = readonly [s: number, t: number];
export function onSide(side: Side, origin: LocalXZ): (s: number, t: number) => LocalXZ {
  const a = TILT + (side * 2 * Math.PI) / 3, c = Math.cos(a), d = Math.sin(a), x = CENTRE[0] - origin[0], z = CENTRE[1] - origin[1];
  return (s, t) => [x + s * c + t * d, z + s * d - t * c];
}
const H = Math.sqrt(3) / 2;
export const atCorner = (a: number, b: number): ST => [a * H + b / 2, a / 2 - b * H];

export const MODULE = 11.08, COURSE = 0.6858;
export const WALL = 29, PROW = 28.4, ROOF = 59.5;
export const FRONT = 44.5, LOGGIA = 48.5, HEAD = 51.1, TIP = 56.8;
export const halfWidth = (a: number): number => (TIP - a) / Math.sqrt(3);
export const prowS = (a: number): number => (a - PROW / 2) / H;
export const TOWERS = [-1.5 * MODULE, 1.5 * MODULE] as const;
export const towerOutline = (c: number): ST[] => [[c - 1.75, WALL - 0.1], [c - 0.78, 31.5], [c - 3.17, 35.4], [c - 2.7, 36.3], [c + 2.7, 36.3], [c + 3.17, 35.4], [c + 0.78, 31.5], [c + 1.75, WALL - 0.1]];
export const UNDER = 20.7, PROW_UNDER = 35;

export interface Piece { side: Side; outline: readonly ST[]; top: number;  under?: number; at?: ST }
const SIDES: readonly Side[] = [0, 1, 2];
const mirrored = (half: readonly ST[]): ST[] => [...half, ...[...half].reverse().map(([s, t]): ST => [-s, t])];
export function around(half: readonly ST[]): ST[] {
  const turn = ([s, t]: ST): ST => [-s / 2 + t * H, -s * H - t / 2];
  const first = [...[...half].reverse().map(([s, t]): ST => [-s, t]), ...half], second = first.map(turn);
  return [...first, ...second, ...second.map(turn)];
}
export function across([s, t]: ST): ST { return atCorner(s * H + t / 2, t * H - s / 2); }
export const cornerSlice = (a0: number, a1: number): ST[] =>
  [atCorner(a0, -halfWidth(a0)), ...(a1 < TIP ? [atCorner(a1, -halfWidth(a1)), atCorner(a1, halfWidth(a1))] : [atCorner(TIP, 0)]), atCorner(a0, halfWidth(a0))];
const OVER: readonly ST[] = [[34.9, PROW], [prowS(LOGGIA), PROW], across([prowS(LOGGIA), PROW]), across([34.9, PROW]), atCorner(42, 3), atCorner(42, -3)];

export const LIBRARY: readonly Piece[] = [
  ...SIDES.map((side): Piece => ({ side, top: 67.9, outline: ([[12.5, -7.3], [18.5, -11.08], [25.3, -7.3], [25.3, 7.3], [18.5, 11.08], [12.5, 7.3]] as const).map(([a, b]) => atCorner(a, b)) })),
  { side: 0, top: 65.4, outline: around([[10, 17.9]]) },
  ...SIDES.flatMap((side) => TOWERS.map((c): Piece => ({ side, top: 61.6, outline: towerOutline(c) }))),
  { side: 0, top: ROOF - 0.1, outline: around([[34.9, WALL], atCorner(FRONT, -5.63)]) },
  ...SIDES.map((side): Piece => ({ side, top: ROOF - 0.1, under: UNDER, at: atCorner(46.5, 0), outline: OVER })),
  ...SIDES.map((side): Piece => ({ side, top: ROOF - 0.1, under: PROW_UNDER, at: atCorner(50, 0), outline: cornerSlice(LOGGIA, HEAD) })),
  ...SIDES.map((side): Piece => ({ side, top: 56, under: PROW_UNDER, at: atCorner(53, 0), outline: cornerSlice(HEAD, TIP) })),
  { side: 2, top: 22.4, outline: [[1.6, WALL], [4.3, WALL], [4.3, 40.7], [1.6, 40.7]] },
  { side: 2, top: 4.9, outline: [[-32.5, WALL], [-17.4, WALL], [-17.4, 40.7], [-32.5, 40.7]] },
  { side: 2, top: 4.9, outline: [[22.4, WALL], [28.8, WALL], [28.8, 40.7], [22.4, 40.7]] },
];
export const LIBRARY_GROUND: readonly ST[] = [[-90, -110], [90, -110], [90, 40.45], [-90, 40.45]];

export const VAULT: readonly ST[] = [[-14.7, 68.35], [14.7, 68.35], [18.75, 61.3], [14.7, 54.25], [-14.7, 54.25], [-18.75, 61.3]];
export const BAND: readonly ST[] = [[-15.5, 69.7], [15.5, 69.7], [20.35, 61.3], [15.5, 52.9], [-15.5, 52.9], [-20.35, 61.3]];
export const CORE: readonly ST[] = [[12.3, 51.4], [8.1, 51.4], [6, 47.9], [3.7, 47.9], [2, 50.5], [4.3, 54.4], [12.1, 54.5], [13, 52.7]];
export const SHAFT: readonly ST[] = [[-3.95, 67.4], [3.95, 67.4], [3.95, 70.4], [2.1, 72.6], [-2.1, 72.6], [-3.95, 70.4]];
const minus = (o: readonly ST[]): ST[] => o.map(([s, t]) => [-s, t]);
export const FISHER: readonly Piece[] = [
  { side: 1, top: 32, outline: SHAFT },
  { side: 1, top: 29, outline: CORE }, { side: 1, top: 29, outline: minus(CORE) },
  { side: 1, top: 25.25, outline: [[-14.7, 68.35], [14.7, 68.35], [18.75, 61.3], [14.7, 54.25], [3.7, 50], [2.8, 45.5], [-2.8, 45.5], [-3.7, 50], [-14.7, 54.25], [-18.75, 61.3]] },
];

export const DRUM: readonly ST[] = [[-9, 56.1], [-6.5, 60.7], [6.5, 60.7], [9, 56.1], [3.6, 47.9], [-3.6, 47.9]];
export const TURRET: readonly ST[] = [[13.7, 74.7], [15.7, 78], [17, 77.8], [18.9, 74.8], [18.1, 73.5], [14.3, 73.4]];
export const FRONT_N = 81.7;
export const BLOCK: readonly ST[] = mirrored([[9.6, 56], [18.2, 56.5], [23.1, 64.4], [18.2, 73.5], [15.7, 78]]);
export const BISSELL: readonly Piece[] = [
  { side: 0, top: 33.4, outline: DRUM },
  { side: 0, top: 32, outline: TURRET }, { side: 0, top: 32, outline: minus(TURRET) },
  { side: 0, top: 29.8, outline: BLOCK },
  { side: 0, top: 25.5, outline: [[-15.7, 78], [15.7, 78], [13.2, FRONT_N], [-13.2, FRONT_N]] },
];
export const LOBBY: readonly ST[] = [[12.6, WALL], [-13.8, WALL], [-2.1, 45.6], [2.8, 45.7]];
export const NORTH_LINK: readonly ST[] = [[14.3, WALL], [-16.4, WALL], [-4.7, 48.6], [3.2, 48.4]];
export const LINK_ROOF = 20.1;
export const TERRACE_FLOOR = 4.6;
export const TERRACE = { inner: [11.08, 39.81], tip: [19.22, 39.49], stair: [16.33, 45.58], head: [12.71, 47.66], back: [15.58, 52.67], end: [22.02, 54.89], foot: [18.1, 57.11] } as const satisfies Record<string, ST>;
export const RAMP = { top: [-12.6, 53.6], turn: [-19.9, 54], foot: [-28.6, 68.05], wide: 2.4, half: 3.5 } as const;
export const NORTH_LINK_PIECES: readonly Piece[] = [
  { side: 0, top: LINK_ROOF, outline: NORTH_LINK },
  { side: 0, top: TERRACE_FLOOR, outline: [[8.2, 36.2], TERRACE.inner, TERRACE.tip, TERRACE.stair, TERRACE.head, TERRACE.back, [12.6, 55.9], [9, 55.9], [3.4, 47.6], [2, 47.6]] },
  { side: 0, top: 0.2, outline: [TERRACE.stair, TERRACE.end, TERRACE.foot, TERRACE.head] },
  { side: 0, top: TERRACE_FLOOR, outline: [[-9.9, 36.2], [-13.6, 40], [-12.6, 51.4], [-12.6, 55.9], [-9, 55.9], [-3.6, 47.6], [-3, 47.6]] },
  { side: 0, top: 0.1, outline: [[-12.6, 52.1], [-12.6, 55], [-19.3, 55], [-27, 69], [-30.2, 67.2], [-21.2, 52.1]] },
];
