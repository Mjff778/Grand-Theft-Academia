import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { railing, shade } from './kit/facade-pieces.ts';
import { glazing } from './kit/glass-walls.ts';
import { NEW, PIECES, SLAB, WING, rect, uv, type UV } from './kit/lash-miller-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#9b8770', CONCRETE = '#b5ab98', TEAL = '#34695a', FRAME = '#d5d8d6', GLASS = '#5d7277', COPING = '#cfcdc4', DARK = '#2d3132', TAR = '#54534f', PALE_ROOF = '#b5b3ac';
const COPPER = ['#6a4034', '#5b382e', '#74473a', '#55352c'] as const, PRECAST = '#c2b6a4', WHITE = '#dfe7e6', PALE_GREEN = '#a9c3bd', CURTAIN = '#5e8f90', LOUVRE = '#dde1e0';
const BRONZE = '#4a3e37', METAL = '#55504d', CLEAR = '#86a0a8', CAST = '#c2b8a2', SIGN = '#39423f', STAIR_FRAME = '#26352f', STAIR_GLASS = '#33564b', DUCT = '#989d9f', PLANT = '#c7c5bd', RAIL = '#d2d4d1';

const INSIDE = { slab: PIECES.slab.at, new: PIECES.expansion.at, wing: PIECES.wing.at } as const;
const wall = (l: UV, r: UV, inside: UV): Face => face(uv(...l), uv(...r), uv(...inside));
const block = (outline: readonly UV[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([u, v]) => uv(u, v)), y, height, colour });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const rim = (u0: number, v0: number, u1: number, v1: number, y: number, height: number, wide: number, colour: string): RoofPart[] => [
  rect(u0, v0, u1, v0 + wide), rect(u0, v1 - wide, u1, v1), rect(u0, v0 + wide, u0 + wide, v1 - wide), rect(u1 - wide, v0 + wide, u1, v1 - wide)].map((o) => block(o, y, height, colour));
const rails = (u0: number, v0: number, u1: number, v1: number, y: number, colour: string = RAIL): RoofPart[] => {
  const mid: UV = [(u0 + u1) / 2, (v0 + v1) / 2], c: UV[] = [[u1, v0], [u0, v0], [u0, v1], [u1, v1]];
  return nearOnly(c.flatMap((l, i) => { const F = wall(l, c[(i + 1) % 4]!, mid); return railing(F, 0, F.length, 0, y, 1.05, colour, 2); }));
};


function windowWall(F: Face, rows: (s: number) => readonly number[], posts: (s: number) => number): RoofPart[] {
  const { bay, sill, storey, top } = SLAB, bays = Math.floor(F.length / bay), W = 1.45, H = 3.2;
  const window = (s: number, k: number): RoofPart[] => {
    const y = sill + k * storey;
    return [
      { ...F.solid([[s - W / 2, y], [s + W / 2, y], [s + W / 2, y + H], [s - W / 2, y + H]], -0.05, 0.06, FRAME), glass: GLASS,
        bands: [{ from: F.at3(s, 0.06, y + 1.27), to: F.at3(s, 0.06, y + H - 0.07), width: W - 0.14 }] },
      F.slab(s - W / 2 + 0.07, s + W / 2 - 0.07, 0, 0.1, y + 0.07, 1.13, TEAL),
    ];
  };
  const starts = range(bays + 1).map((i) => 0.05 + i * bay);
  return [
    ...starts.flatMap((s): RoofPart[] => { const y = posts(s); return y >= top ? [] : [F.slab(s, s + 0.55, -0.05, 0.16, y, top - y, CONCRETE)]; }),
    ...starts.flatMap((s) => [s + 1.3, s + 4.35]).filter((s) => s + W / 2 < F.length).flatMap((s) => rows(s).flatMap((k) => window(s, k))),
  ];
}
const beams = (F: Face, s0: number, s1: number, k0 = 0): RoofPart[] => range(SLAB.rows - k0).map((k) => F.slab(s0, s1, -0.05, 0.13, SLAB.sill + (k + k0) * SLAB.storey + 3.22, k + k0 === SLAB.rows - 1 ? 0.62 : 0.76, CONCRETE));
const ribbon = (F: Face, s0: number, s1: number): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 1.02));
  return [...glazing(F, { s0, s1, y0: 1.4, y1: 4.2 }, n, 1, FRAME, GLASS, { out: 0.06, bar: 0.09 }), F.slab(s0, s1, -0.05, 0.1, 4.2, 0.9, TEAL)];
};

const ALL = range(SLAB.rows), { west: SW, east: SE, north: SN, south: SS } = SLAB;
function slab(): RoofPart[] {
  const N = wall([SE, SN], [SW, SN], INSIDE.slab), S = wall([SW, SS], [SE, SS], INSIDE.slab), E = wall([SE, SS], [SE, SN], INSIDE.slab), T = wall([SW, -18.9], [-78.6, -18.9], [-76.6, -12]);
  const uN = (s: number) => SE - s, uS = (s: number) => SW + s, newEnd = SE - NEW.west, wingAt = WING.west - SW, notch = 20.9 - SW;
  const northRows = (s: number) => (uN(s) < NEW.west - 0.8 ? ALL : []), louvres = 47.25;
  const southRows = (s: number) => (Math.abs(s - louvres) < 1 ? [] : uS(s) < WING.west - 1 || uS(s) > 21.6 ? ALL : uS(s) > 20 ? [] : [4]);
  return [
    ...windowWall(N, northRows, (s) => (uN(s) < NEW.west ? 0 : SLAB.top)), ...beams(N, newEnd, N.length),
    ...range(10).flatMap((i) => { const s = 0.6 + (i + 6) * SLAB.bay; return s + 5.55 < newEnd || s > N.length ? [] : ribbon(N, Math.max(s, newEnd + 0.1), Math.min(s + 5.55, N.length - 0.3)); }),
    ...windowWall(S, southRows, (s) => (uS(s) < WING.west || uS(s) > 20.9 ? 0 : 18.8)), ...beams(S, 0, wingAt), ...beams(S, wingAt, notch, 4), ...beams(S, notch, S.length),
    ...[0, 1, 2, 4, 5, 8, 10].flatMap((i) => ribbon(S, 0.6 + i * SLAB.bay, 6.15 + i * SLAB.bay)),
    ...[3, 6, 9].map((i) => S.slab(0.6 + i * SLAB.bay, 6.15 + i * SLAB.bay, -0.05, 0.1, 4.2, 0.9, CONCRETE)),
    ...ALL.map((k) => S.slab(louvres - 0.72, louvres + 0.72, -0.05, 0.1, SLAB.sill + k * SLAB.storey, 3.2, LOUVRE)),
    ...nearOnly(ALL.flatMap((k) => range(10).map((i) => S.slab(louvres - 0.66, louvres + 0.66, 0.1, 0.15, SLAB.sill + k * SLAB.storey + 0.15 + i * 0.3, 0.09, '#b9bfbf')))),
    E.slab(0, 18.7, -0.05, 0.08, 4.6, 0.5, CONCRETE),
    ...glazing(T, { s0: 0.1, s1: T.length - 0.15, y0: 0.4, y1: 28 }, 3, 13, STAIR_FRAME, STAIR_GLASS, { out: 0.1, bar: 0.1 }),
    ...(() => { const F = wall([-78.6, SS], [SW, SS], [-76.6, -12]); return [...ALL.map((k) => shade(F, 0.5, 3.5, SLAB.sill + k * SLAB.storey + 0.2, SLAB.sill + k * SLAB.storey + 3.1, DARK)),
      ...ALL.map((k) => F.slab(0.45, 3.55, 0, 0.14, SLAB.sill + k * SLAB.storey - 0.2, 0.4, CONCRETE)), ...nearOnly(ALL.flatMap((k) => railing(F, 0.5, 3.5, 0.12, SLAB.sill + k * SLAB.storey + 0.2, 1, RAIL, 0.5)))]; })(),
    ...slabTop(),
  ];
}

function slabTop(): RoofPart[] {
  const G = (u0: number, u1: number) => wall([u0, -8.3], [u1, -8.3], INSIDE.slab), top = SLAB.top, plate = SLAB.plate, deck = plate + 0.6;
  const C = wall([20, -19], [SW, -19], INSIDE.slab), rail = wall([SW, SS], [20.4, SS], INSIDE.slab);
  const fan: [number, number] = [-50, -39], well: [number, number] = [-39, -28];
  const flue = (u: number, v: number, y0: number, y1: number, r: number): RoofPart => ({ type: 'crystal', colour: DUCT, corners: [y0, y1].flatMap((y) => circle(uv(u, v), r, 6).map(([x, z]) => [x, y, z] as const)) });
  const ribs = [...range(43).map((i) => -73.6 + i * 1.62), ...range(9).map((i) => 3.8 + i * 1.62)];
  return [
    ...rim(SW, SN, SE, SS, top, 0.4, 0.4, COPING), block(rect(SW + 0.4, SN + 0.4, SE - 0.4, -19), top, 0.05, TAR), block(rect(20, -19, SE - 0.4, SS - 0.4), top, 0.05, TAR),
    ...[[SW, fan[0]], [well[1], 20]].map(([a, b]) => block(rect(a!, -18.9, b!, -8.3), top, plate - top, BRICK)), block(rect(fan[0], -18.9, well[1], -12.5), top, plate - top, BRICK),
    ...glazing(C, { s0: 0, s1: C.length, y0: top + 0.35, y1: plate }, 78, 1, STAIR_FRAME, STAIR_GLASS, { out: 0.08, bar: 0.1 }),
    ...([[SW, fan[0]], [well[1], 20]] as const).flatMap(([a, b]) => { const F = G(a, b); return range(Math.floor(F.length / 3.05)).flatMap((i): RoofPart[] => {
      const s = 1.6 + i * 3.05; return a < -60 ? [shade(F, s - 0.9, s + 0.9, top + 0.3, top + 2.6, i % 3 === 1 ? '#7d3a30' : '#4b4640')] : i % 2 ? [] : [shade(F, s - 0.55, s + 0.55, top + 1.5, top + 2.5, '#5d574d')]; }); }),
    ...nearOnly([[0, fan[0] - SW], [well[1] - SW, rail.length]].flatMap(([a, b]) => railing(rail, a!, b!, 0.02, top + 0.4, 0.95, '#e4e3dc', 0.32))),
    block(rect(-78.6, -19, fan[0], -6), plate, 0.6, COPING), block(rect(fan[0], -19, well[1], -12.5), plate, 0.6, COPING), block(rect(well[1], -19, 20.5, -6), plate, 0.6, COPING),
    block(rect(-78.2, -18.6, fan[0], -6.4), deck, 0.05, TAR), block(rect(fan[0], -18.6, well[1], -12.6), deck, 0.05, TAR), block(rect(well[1], -18.6, 20.1, -6.4), deck, 0.05, TAR),
    block(rect(fan[0], -12.5, fan[1], SS), top, 8, PLANT), block(rect(well[0], -12.5, well[1], SS - 0.4), top, 1.2, DARK), ...rim(well[0], -12.5, well[1], SS, top, 1.5, 0.3, COPING),
    ...[-48.1, -44.5, -40.9].flatMap((u) => [loft(circle(uv(u, -9.4), 1.35, 10), 33, circle(uv(u, -9.4), 1.7, 10), 35.4, '#d3d1ca'), loft(circle(uv(u, -9.4), 1.45, 10), 35.4, circle(uv(u, -9.4), 1.45, 10), 35.45, DARK)]),
    ...ribs.map((u): RoofPart => ({ type: 'crystal', colour: DUCT, corners: [u - 0.42, u + 0.42].flatMap((x) => ([[-18.1, 28.8], [-18.1, 29.7], [-14.4, 31.1], [-14.4, 32.2]] as const).map(([v, y]) => { const p = uv(x, v); return [p[0], y, p[1]] as const; })) })),
    block(rect(-75.5, -14.5, 0, -13.1), 31, 1.5, DUCT), block(rect(1.5, -16.8, 20, -15.6), 31, 1.3, DUCT), block(rect(-1.2, -16.8, 1.6, -13.1), 31, 1.4, DUCT),
    block(rect(-75.3, -14.2, -0.2, -13.4), deck, 31 - deck, '#73797c'), block(rect(1.7, -16.5, 19.8, -15.9), deck, 31 - deck, '#73797c'),
    ...nearOnly([...range(26).map((i) => -75 + i * 3), ...range(6).map((i) => 4 + i * 3)].flatMap((u) => [block(rect(u, -13.1, u + 0.12, -12.98), deck, 3.3, '#8a8d8c'), block(rect(u, -14.6, u + 0.12, -14.48), deck, 2.6, '#8a8d8c')])),
    ...[-68, -56, -44, -33, -21, -9].map((u) => flue(u, -12.4, deck, 34.6, 0.16)),
    ...[[2.6, 5.4], [8.6, 6.8], [11.4, 14.4]].flatMap(([a, b]): RoofPart[] => { const p = uv(a!, -14.6), q = uv(b!, -9.6), n = uv(0.62, 0); return [
      { type: 'crystal', colour: DUCT, corners: [p, q].flatMap(([x, z], i) => [-1, 1].flatMap((d) => [31.8 - i * 1.6, 30.7 - i * 1.6].map((y) => [x + d * n[0], y, z + d * n[1]] as const))) }, flue(b!, -9.2, deck, 31.6, 0.72)]; }),
    block(rect(-15, -11.5, -8.5, -8.9), deck, 1.5, PLANT), block(rect(18, -24.2, 20.2, -21), top, 1.9, PLANT), block(rect(20.8, -24.2, 23.6, -21.6), top, 2.3, PLANT),
  ];
}


const LEVELS = [[5.05, 8.85], [9.45, 12.95], [13.55, 17.7]] as const;
function storey(F: Face, k: number, panels: readonly (readonly [number, number])[]): RoofPart[] {
  const [y0, y1] = LEVELS[k]!, ends = [0, ...panels.flat(), F.length];
  return [
    ...range(ends.length / 2).flatMap((i) => { const s0 = ends[i * 2]!, s1 = ends[i * 2 + 1]!; return s1 - s0 < 0.2 ? [] : glazing(F, { s0, s1, y0, y1 }, Math.max(1, Math.round((s1 - s0) / 2.1)), 1, BRONZE, CLEAR, { out: 0.06, bar: 0.07 }); }),
    ...panels.map(([a, b]) => F.slab(a, b, -0.05, 0.14, y0, y1 - y0, BRONZE)),
    ...nearOnly(panels.flatMap(([a, b]) => range(Math.max(1, Math.floor((b - a) / 0.14))).map((i) => F.slab(a + 0.05 + i * 0.14, a + 0.1 + i * 0.14, 0.14, 0.17, y0, y1 - y0, '#3a302b')))),
  ];
}
const floorBands = (F: Face): RoofPart[] => ([[4.4, 0.65, 0.26], [8.85, 0.6, 0.2], [12.95, 0.6, 0.2], [17.7, 0.75, 0.24]] as const).map(([y, h, out]) => F.slab(-out, F.length + out, -0.05, out, y, h, BRONZE));
const ribbed = (F: Face, y0: number, y1: number): RoofPart[] => nearOnly(range(Math.floor((y1 - y0) / 0.95)).map((i) => F.slab(0, F.length, 0, 0.06, y0 + 0.5 + i * 0.95, 0.06, '#6a6562')));
const grille = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => [
  shade(F, s0, s1, y0, y1, '#1f1e1e', 0.05), ...nearOnly(range(Math.floor((y1 - y0) / 0.24)).map((i) => F.slab(s0, s1, 0.05, 0.12, y0 + 0.08 + i * 0.24, 0.07, METAL)))];

type Stroke = readonly [number, number, number, number] | readonly [number, number, number];
const V = (x: number, y: number, w: number, h: number): Stroke[] => [[x - w, y + h, x, y], [x + w, y + h, x, y]];
const TRI = (x: number, y: number, w: number, h: number): Stroke[] => [[x - w, y, x, y + h], [x + w, y, x, y + h], [x - w, y, x + w, y]];
const CROSS = (x: number, y: number, r: number): Stroke[] => [[x - r, y, x + r, y], [x, y - r, x, y + r]];
const SIGNS: Stroke[][] = [
  [[-0.2, 0, 0.4], [-0.2, -0.4, -0.2, 0.4], [-0.2, 0, 0.75, 0], [0.5, -0.24, 0.5, 0.24]],
  [[0, 0.1, 0.2], [-0.2, 0.62, -0.13, 0.38], [0.2, 0.62, 0.13, 0.38], [-0.13, 0.36, 0.13, 0.36], ...V(-0.25, -0.62, 0.21, 0.44), ...V(0.25, -0.62, 0.21, 0.44), [-0.46, -0.18, 0.46, -0.18]],
  [...TRI(0, -0.2, 0.46, 0.7), ...V(-0.14, 0.12, 0.17, 0.52), ...V(0.14, 0.12, 0.17, 0.52), [0, -0.2, 0, -0.68], [-0.22, -0.45, 0.22, -0.45]],
  [...TRI(0, -0.14, 0.34, 0.5), [0, 0.48, 0.13], [-0.4, -0.18, 0.13], [0.4, -0.18, 0.13], [0, -0.14, 0, -0.66], [-0.22, -0.44, 0.22, -0.44]],
  [[0, -0.14, 0.4], ...CROSS(0, -0.14, 0.4), [0, 0.26, 0, 0.7], [-0.2, 0.5, 0.2, 0.5]],
  [[0, 0.06, 0.32], [-0.36, 0.7, -0.2, 0.34], [0.36, 0.7, 0.2, 0.34], [0, -0.26, 0, -0.6], [-0.26, -0.6, 0.26, -0.6]],
  [[0, -0.12, 0.3], ...TRI(0, -0.3, 0.3, 0.55), [-0.46, -0.62, -0.2, -0.3], [0.46, -0.62, 0.2, -0.3], [0, 0.2, 0, 0.68], ...V(0, 0.68, 0.14, -0.16)],
];
function sign(F: Face, s: number, y: number, strokes: readonly Stroke[]): RoofPart[] {
  const bar = (x0: number, y0: number, x1: number, y1: number): RoofPart => {
    const l = Math.hypot(x1 - x0, y1 - y0), dx = ((x1 - x0) / l) * 0.055, dy = ((y1 - y0) / l) * 0.055;
    return F.solid([[s + x0 - dx - dy, y + y0 - dy + dx], [s + x0 - dx + dy, y + y0 - dy - dx], [s + x1 + dx + dy, y + y1 + dy - dx], [s + x1 + dx - dy, y + y1 + dy + dx]], 0.05, 0.16, SIGN);
  };
  return strokes.flatMap((q) => (q.length === 4 ? [bar(...q)] : range(10).map((i) => { const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 5) as [number, number]; return bar(q[0] + q[2] * Math.cos(a), q[1] + q[2] * Math.sin(a), q[0] + q[2] * Math.cos(b), q[1] + q[2] * Math.sin(b)); })));
}
function castPanels(F: Face, joints: readonly number[], signs: readonly (number | undefined)[]): RoofPart[] {
  const n = joints.length - 1;
  return [
    F.slab(joints[0]!, joints[n]!, -0.05, 0.03, 0, 4.4, '#5f7a6c'),
    ...range(n).map((i) => F.slab(joints[i]! + 0.05, joints[i + 1]! - 0.05, 0, 0.08, 0, 4.15, CAST)),
    ...nearOnly(range(n).flatMap((i) => { const a = joints[i]! + 0.05, b = joints[i + 1]! - 0.05, m = (a + b) / 2, k = signs[i]; return [
      ...range(16).map((j) => F.slab(a, b, 0, 0.09, 0.26 * j + 0.1, 0.02, '#aca28d')), F.slab(m - 0.015, m + 0.015, 0, 0.1, 0, k === undefined ? 4.15 : 2.35, '#8d8675'),
      ...(k === undefined ? [] : sign(F, m, 3.1, SIGNS[k]!))]; })),
  ];
}

const about = (starts: readonly number[], w = 0.85): [number, number][] => starts.map((s) => [s, s + w]);
function expansion(): RoofPart[] {
  const { west: W, east: E, north: N, south: S, recess, recessWest: RW, recessSouth: RS, soffit, top } = NEW, at = INSIDE.new;
  const north = wall([E, N], [W, N], at), east = wall([E, S], [E, N], at), south = wall([SE, S], [E, S], [30, -20]), west = wall([W, N], [W, SN], at);
  const back = wall([E - recess, N + recess], [RW, N + recess], at), side = wall([E - recess, RS], [E - recess, N + recess], at), cheek = wall([RW, N + recess], [RW, N], [10, -40]), end = wall([E, RS], [E - recess, RS], [34.8, -30]);
  const column = (u: number, v: number): RoofPart => ({ type: 'crystal', colour: '#d9d6cc', corners: [0, soffit].flatMap((y) => circle(uv(u, v), 0.3, 10).map(([x, z]) => [x, y, z] as const)) });
  const sSE = wall([27, S], [E, S], [30, -20]), eSE = wall([E, S], [E, -25], [30, -20]), eNE = wall([E, -29.6], [E, -39.8], [30, -34]), mid = wall([29, -40], [9.5, -40], [20, -35]);
  return [
    ...storey(north, 0, about([5.8, 13.7, 18.1, 22.8, 28.2, 33.2, 34.6])), ...storey(north, 1, about([3.7, 7.2, 10.2, 14, 19.3, 26, 33.1, 36.2])), ...storey(north, 2, about([2.8, 6.7, 12.6, 17.4, 20.4, 25.9, 31.1, 36.6])),
    ...storey(east, 0, [[3.1, 4.1], [6.3, 7.1], [9.7, 10.5], [20.3, 21.2], [23.7, 24.5], [27.6, 28.5]]), ...storey(east, 1, [[2.9, 3.7], [7.3, 7.9], [16.5, 17.2], [19.4, 20.1], [23.6, 24.5], [27.7, 28.4]]),
    ...storey(east, 2, [[3.6, 4.4], [7.1, 7.7], [9.6, 10.3], [17, 17.6], [19.5, 20.2], [23.9, 24.6], [26.6, 27.4]]),
    ...storey(south, 0, [[1.3, 2.2], [4.3, 5.3]]), ...storey(south, 1, [[0.6, 1.4], [3.2, 4.1]]), ...storey(south, 2, [[1.4, 2.1], [4.6, 5.3]]),
    ...LEVELS.flatMap((_, k) => storey(west, k, [[3.4, 4.6], [8.8, west.length]])),
    ...[north, east, south, west].flatMap(floorBands),
    ...glazing(back, { s0: 0, s1: back.length, y0: 0.15, y1: soffit }, 6, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 }), ...glazing(side, { s0: 0, s1: side.length, y0: 0.15, y1: soffit }, 3, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 }),
    ...[cheek, end].flatMap((F) => glazing(F, { s0: 0, s1: F.length, y0: 0.05, y1: soffit }, 1, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 })),
    ...[[E - 0.7, N + 0.7], [28.9, N + 0.7], [22.4, N + 0.7], [E - 0.7, -38.2]].map(([u, v]) => column(u!, v!)),
    ...glazing(north, { s0: 14.5, s1: 20.5, y0: 2.65, y1: soffit }, 3, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 }), ...[14.5, 16.45, 18.45, 20.35].map((s) => north.slab(s, s + 0.15, -0.05, 0.1, 0, 2.65, BRONZE)),
    ...([[north, 20.4], [east, 0], [south, 0], [west, 0]] as const).map(([F, s]) => F.slab(s, F === east ? 22.6 : F.length + 0.02, -0.05, 0.02, 0, soffit, BRONZE)),
    ...castPanels(north, [20.7, 23.35, 24.85, 27.85, 30.8, 33.85, 36.9, 39.9, 41.6], [undefined, undefined, 3, 4, 5, 6, undefined, undefined]),
    ...castPanels(east, [0.3, 1.9, 4.65, 7.5, 10.4], [undefined, 0, 1, 2]), ...glazing(east, { s0: 10.6, s1: 22.4, y0: 0.15, y1: soffit }, 5, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 }),
    ...glazing(south, { s0: 0.4, s1: south.length - 0.3, y0: 0.15, y1: soffit }, 5, 1, BRONZE, CLEAR, { out: 0.06, bar: 0.1 }), ...castPanels(west, [0.3, 3.4, 6.5, 9.6, 12.7, 15.8, west.length - 0.2], []),
    block(rect(27, -25, E, S), top, 4.9, METAL), ...ribbed(sSE, top, 23), ...ribbed(eSE, top, 23), ...grille(sSE, 0.9, 6.3, 18.7, 22), ...grille(eSE, 2.3, 8.4, 18.7, 22),
    block(rect(SE, -20, 27, S), top, 4.3, METAL), ...glazing(wall([SE, S], [27, S], [27, -18]), { s0: 0.6, s1: 1.35, y0: top + 0.3, y1: 22.4 }, 1, 1, METAL, CLEAR, { out: 0.06 }),
    ...court(), block(rect(29, -39.8, E, -29.5), top, 4.4, METAL), ...ribbed(eNE, top, 22.5), ...ribbed(wall([E, -39.8], [29, -39.8], [31, -34]), top, 22.5),
    block(rect(9.5, -40, 29, -30.6), top, 7, METAL), ...ribbed(mid, top, 25.2), ...ribbed(wall([29, -30.6], [29, -40], [20, -35]), 22.6, 25.2), ...grille(mid, 17, 18, top + 0.3, 24.6), ...grille(wall([9.5, -40], [9.5, -30.6], [20, -35]), 0.6, 3.4, top + 0.3, 24.6),
    block(rect(-6, -34, -1, -30.6), top, 4.4, METAL),
    ...[30.6, 33.1].flatMap((u) => [-37, -33.6].map((v) => block(rect(u - 0.9, v - 1.3, u + 0.9, v + 1.3), 22.6, 1, PLANT))), ...rails(29.2, -39.6, E - 0.2, -29.7, 22.6),
    block(rect(W + 0.6, N + 0.6, E - 0.6, -40), top, 0.12, '#75795c'), block(rect(W + 0.6, -40, 9.5, -34), top, 0.12, '#75795c'), ...rails(W + 0.5, N + 0.5, E - 0.5, -39.9, top + 0.2),
  ];
}
function court(): RoofPart[] {
  const v0 = -29.5, y = NEW.top, h = 5.2, E = wall([NEW.east, SN], [NEW.east, v0], [20, -27]), N = wall([9.5, v0], [NEW.west, v0], [0, -27]), W = wall([NEW.west, v0], [NEW.west, SN], [0, -27]);
  return [
    block(rect(NEW.west, v0, NEW.east, SN), y, h, '#7f8a8b'), ...glazing(E, { s0: 0.05, s1: E.length - 0.05, y0: y, y1: y + h }, 2, 1, METAL, CLEAR, { out: 0.12, bar: 0.08 }),
    ...glazing(N, { s0: 0, s1: N.length, y0: y, y1: y + h }, 8, 1, METAL, CLEAR, { out: 0.08, bar: 0.08 }), ...glazing(W, { s0: 0, s1: W.length, y0: y, y1: y + h }, 2, 1, METAL, CLEAR, { out: 0.08, bar: 0.08 }),
    ...nearOnly(range(17).map((i) => block(rect(NEW.west + 0.1 + i * 2.6, v0, NEW.west + 0.22 + i * 2.6, SN), y + h, 0.12, METAL))),
  ];
}


const LINES = [5, 11.1, 17.2, 23.3, 29.4, 35.5, 41.7, 47.8, 54.4] as const;
const OUT = 0.5;
const ROWS = [[10.8, 12], [12, 12.95], [15.1, 16.3], [16.3, 17.45]] as const;
function curtain(F: Face, s0: number, s1: number, y0: number = WING.base, y1: number = WING.rim, cols = 2): RoofPart[] {
  const w = (s1 - s0) / cols, mids = range(cols).map((c) => s0 + (c + 0.5) * w), rows = ROWS.filter(([a, b]) => a >= y0 && b <= y1);
  return [
    { ...F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -0.05, OUT, WHITE), glass: CURTAIN,
      bands: rows.flatMap(([a, b]) => mids.map((s) => ({ from: F.at3(s, OUT, a + 0.04), to: F.at3(s, OUT, b - 0.04), width: w - 0.09 }))) },
    ...([[WING.base, 9.8], [18.7, WING.rim]] as const).filter(([a, b]) => a >= y0 && b <= y1).map(([a, b]) => F.slab(s0, s1, 0, OUT + 0.03, a, b - a, PALE_GREEN)),
    ...nearOnly([...[9.8, 14, 18.7].filter((y) => y > y0 && y < y1).map((y) => F.slab(s0, s1, OUT, OUT + 0.05, y - 0.025, 0.05, '#aeb9ba')), ...range(cols - 1).map((c) => F.slab(s0 + (c + 1) * w - 0.03, s0 + (c + 1) * w + 0.03, OUT, OUT + 0.07, y0, y1 - y0, '#cfd7d6'))]),
  ];
}
const fins = (F: Face, s: number, y0: number = WING.base, y1: number = WING.rim): RoofPart[] => [
  F.slab(s - 0.06, s + 0.06, 0, OUT + 0.06, y0, y1 - y0, DARK), ...[-0.13, 0.06].map((d) => F.slab(s + d, s + d + 0.07, 0, OUT + 0.24, y0, y1 - y0, WHITE))];
function copper(F: Face, s0: number, s1: number, y0: number, y1: number, out = OUT, open: readonly [number, number, number, number][] = []): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / 0.46)), w = (s1 - s0) / n, seed = Math.abs(F.at(s0, 0)[0] * 3.7 + y0);
  const clear = (a: number, b: number, c: number, d: number) => !open.some(([p, q, r, t]) => a < q && b > p && c < t && d > r);
  return [
    F.slab(s0, s1, -0.05, out, y0, y1 - y0, COPPER[0]),
    ...nearOnly(range(n).flatMap((i) => {
      const a = s0 + i * w, cut = y0 + (y1 - y0) * (0.3 + 0.4 * Math.abs(Math.sin(seed + i * 2.4))), tone = (k: number) => COPPER[Math.floor(Math.abs(Math.sin(seed + i * 5.1 + k * 3.3)) * 3.99)]!;
      const spans = open.filter(([p, q]) => a < q && a + w > p).flatMap(([, , r, t]) => [r, t]).sort((x, y) => x - y), ys = [y0, ...spans, y1];
      const strips = range(ys.length / 2).flatMap((k): [number, number, number][] => { const c = ys[k * 2]!, d = ys[k * 2 + 1]!; return cut > c + 0.4 && cut < d - 0.4 ? [[c, cut, k], [cut, d, k + 7]] : [[c, d, k]]; });
      return [...strips.filter(([c, d]) => d - c > 0.05 && clear(a + 0.01, a + w - 0.01, c + 0.01, d - 0.01)).map(([c, d, k]) => F.slab(a + 0.02, a + w - 0.02, out - 0.02, out + 0.03, c, d - c, tone(k))),
        ...strips.filter(([c, d]) => d - c > 0.05).map(([c, d]) => F.slab(a - 0.015, a + 0.015, out, out + 0.06, c, d - c, COPPER[3]))];
    })),
  ];
}
const inCopper = (F: Face, s0: number, s1: number, y0: number, y1: number, n: number, out = OUT): RoofPart =>
  ({ ...squareWindow(F, (s0 + s1) / 2, y0, s1 - s0, y1 - y0, n, 1, '#8f9a98', CURTAIN, { out: out + 0.04, bar: 0.08 }) });

function wing(): RoofPart[] {
  const { west: W, east: E, north: N, south: S, base: B, rim: R } = WING, at = INSIDE.wing;
  const east = wall([E, S], [E, N], at), west = wall([W, SS], [W, S], at), north = wall([E, N], [20.9, N], at), link = wall([20.9, N], [20.9, SS], at);
  const e = (v: number) => S - v, w = (v: number) => v - SS;
  const base = (F: Face, s: (v: number) => number, lines: readonly number[]): RoofPart[] => [
    ...lines.map((v) => F.slab(Math.max(0, s(v) - 0.24), Math.min(F.length, s(v) + 0.24), -0.05, 0.16, 0, B + 0.1, CONCRETE)),
    ...lines.slice(1).flatMap((v, i) => { const [a, b] = [s(lines[i]!), s(v)].sort((x, y) => x - y) as [number, number]; return [[2.9, 3.95], [7.7, 8.9]].flatMap(([y0, y1]) => glazing(F, { s0: a + 0.3, s1: b - 0.3, y0: y0!, y1: y1! }, 5, 1, '#c5c9c6', GLASS, { out: 0.06, bar: 0.09 })); }),
  ];
  const bays = (F: Face, s: (v: number) => number, lines: readonly number[]): RoofPart[] => [
    ...lines.slice(1).flatMap((v, i) => { const [a, b] = [s(lines[i]!), s(v)].sort((x, y) => x - y) as [number, number]; return curtain(F, a + 0.13, b - 0.13); }), ...lines.map((v) => fins(F, s(v))).flat(),
  ];
  const copperE: [number, number, number, number][] = [[e(2.1), e(N) + OUT, 10.6, 12.2], [e(2.1), e(N) + OUT, 14.8, 16.4]], copperN: [number, number, number, number][] = [[-OUT, 2.6, 10.6, 12.2], [-OUT, 2.6, 14.8, 16.4]];
  return [
    ...base(east, e, [-0.9, ...LINES]), ...bays(east, e, LINES),
    ...copper(east, e(4.85), e(N), 9.3, R, OUT, copperE), ...copper(north, -OUT, north.length, 9.3, R, OUT, copperN), ...copperE.map(([a, b, c, d]) => inCopper(east, a, b, c, d, 3)), ...copperN.map(([a, b, c, d]) => inCopper(north, a, b, c, d, 2)),
    ...glazing(link, { s0: 0.05, s1: link.length, y0: 8.8, y1: R }, 3, 5, WHITE, CURTAIN, { out: 0.1, bar: 0.08 }), ...nearOnly(range(18).map((i) => link.slab(0.05, link.length, 0.1, 0.4, 9 + i * 0.6, 0.07, LOUVRE))),
    ...base(west, w, [-0.9, ...LINES]), ...bays(west, w, [11.9, ...LINES.slice(2, 8), 50.9]), ...bay(), ...south(), ...wingRoof(),
  ];
}

function bay(): RoofPart[] {
  const curve: UV[] = [[-3.1, SS], [-4.45, -4.1], [-5.3, -1.4], [-5.8, 1.4], [-5.92, 4.2], [-5.6, 6.9], [-4.8, 9.4], [-3.6, 11.75]], R = WING.rim, low = 13.7, foot = 9.1;
  const facet = (i: number): Face => wall(curve[i]!, curve[i + 1]!, [10, 3]);
  const back = wall(curve[5]!, [WING.west, 6.9], [-4, 3]);
  return [
    block([...curve, [-2.9, 11.75], [-2.9, SS]], low, R - low, COPPER[1]), block([...curve.slice(0, 6), [-2.9, 6.9], [-2.9, SS]], foot, low - foot, COPPER[1]),
    ...glazing(facet(0), { s0: 0.05, s1: facet(0).length, y0: foot, y1: R + 0.02 }, 1, 9, WHITE, CURTAIN, { out: 0.08, bar: 0.1 }),
    ...[1, 2, 3, 4, 5, 6].flatMap((i): RoofPart[] => {
      const F = facet(i), L = F.length, high = i >= 3 && i <= 5, lower = i === 4;
      const open: [number, number, number, number][] = [...(high ? [[0, L, 15.6, 17]] as [number, number, number, number][] : []), ...(lower ? [[0, L, 11.5, 13]] as [number, number, number, number][] : [])];
      return [...copper(F, 0, L, i < 5 ? foot : low, R + 0.03, 0.04, open), ...open.map(([a, b, c, d]) => inCopper(F, a, b, c, d, 1, 0.04))];
    }),
    ...copper(back, 0, back.length, foot, low, 0.04, [[0, 1.7, 11.5, 13]]), inCopper(back, 0, 1.7, 11.5, 13, 1, 0.04),
    ...curtain(wall([WING.west, 6.9], [WING.west, 11.75], INSIDE.wing), 0.05, 4.75, WING.base, low, 2),
  ];
}

function south(): RoofPart[] {
  const { west: W, east: E, south: S, base: B, rim: R } = WING, at = INSIDE.wing;
  const first = wall([W, S], [6.8, S], at), front = wall([6.8, 59.2], [19.7, 59.2], at), bumpW = wall([6.8, S], [6.8, 59.2], [10, 57]), bumpE = wall([19.7, 59.2], [19.7, S], [10, 57]);
  const last = wall([24.2, S], [E, S], at), westEnd = wall([W, 51.1], [W, S], at), k = 18.7;
  const pane = (F: Face, s: number, y: number): RoofPart => squareWindow(F, s, y, 1.35, 1.35, 1, 1, '#6d7f7c', CURTAIN, { out: 0.1, bar: 0.1 });
  const wraps = [[11, 12.6], [15.2, 16.8]] as const;
  const t0: UV = [19.7, 54.3], t1: UV = [24.6, 61.5], tower: Face[] = [wall([t0[0], t0[1]], [t0[0], t1[1]], [22, 58]), wall([t0[0], t1[1]], [t1[0], t1[1]], [22, 58]), wall([t1[0], t1[1]], [t1[0], t0[1]], [22, 58])];
  return [
    ...copper(westEnd, 0, westEnd.length, B, R, OUT, wraps.map(([a, b]) => [1.2, 3.5 + OUT, a, b])), ...copper(first, -OUT, 3.5, B, R, OUT, wraps.map(([a, b]) => [-OUT, 1.9, a, b])),
    ...wraps.flatMap(([a, b]) => [inCopper(westEnd, 1.2, westEnd.length + OUT, a, b, 2), inCopper(first, -OUT, 1.9, a, b, 1)]),
    first.slab(3.5, first.length, -0.05, 0.1, B, k - B, PRECAST), ...[4.9, 7.6].flatMap((s) => [11, 15.1].map((y) => pane(first, s, y))),
    front.slab(-0.1, front.length + 0.1, -0.05, 0.1, 5.2, k - 5.2, PRECAST), bumpW.slab(0, bumpW.length, -0.05, 0.1, 5.2, k - 5.2, PRECAST), bumpE.slab(0, bumpE.length, -0.05, 0.1, 5.2, k - 5.2, PRECAST),
    ...[7.6, 10.7].flatMap((s) => [11, 15.1].map((y) => pane(front, s, y))),
    ...glazing(front, { s0: -0.16, s1: 2.7, y0: 9.6, y1: 17.9 }, 2, 6, WHITE, CURTAIN, { out: 0.2, bar: 0.1 }), ...glazing(bumpW, { s0: 2.4, s1: bumpW.length + 0.16, y0: 9.6, y1: 17.9 }, 2, 6, WHITE, CURTAIN, { out: 0.2, bar: 0.1 }),
    shade(front, 4.6, 7.4, 0.2, 2.9), ...grille(front, 8.6, 12, 0.4, 2.9),
    block(rect(t0[0], S, t1[0], t1[1]), 7.7, 13.9, '#4c6263'), ...tower.flatMap((F, i) => glazing(F, { s0: 0.05, s1: F.length - 0.05, y0: 7.7, y1: 21.6 }, i === 1 ? 3 : 4, 6, WHITE, CURTAIN, { out: 0.08, bar: 0.08 })),
    ...nearOnly(tower.flatMap((F) => range(24).map((i) => F.slab(-0.2, F.length + 0.2, 0.08, 0.34, 7.8 + i * 0.585, 0.075, LOUVRE)))), ...rails(t0[0] + 0.1, S + 0.1, t1[0] - 0.1, t1[1] - 0.1, 21.6),
    ...copper(last, 0, 4.8, 0, R, 0.14, [[1, 3.9, 0, 2.7], ...wraps.map(([a, b]): [number, number, number, number] => [1.3, 3.7, a, b])]), ...wraps.map(([a, b]) => inCopper(last, 1.3, 3.7, a, b, 2, 0.14)),
    last.slab(0.5, 5, 0, 2.4, 2.75, 0.35, COPPER[3]), ...glazing(last, { s0: 1, s1: 3.9, y0: 0, y1: 2.7 }, 3, 1, '#4b4e4c', GLASS, { out: 0.2, bar: 0.1 }),
    ...curtain(last, 4.85, last.length + OUT),
  ];
}

function wingRoof(): RoofPart[] {
  const { top } = WING, y = 23.6;
  return [
    block(rect(8.7, -1, 21.5, 56), top, y - top, PLANT), block(rect(8.9, -0.8, 21.3, 55.8), y, 0.06, PALE_ROOF), ...rails(8.8, -0.9, 21.4, 55.9, y),
    block(rect(4.2, 6, 8.7, 13.4), top, 4.4, '#a5a7a3'), block(rect(5, 20.6, 8.7, 41), top, 5.5, PLANT), block(rect(1.5, 22.6, 5, 26.4), top, 2.6, '#a5a7a3'), block(rect(0.5, 40.8, 4.4, 47), top, 1.8, '#9b9e9b'),
    ...[[6.45, 8], [6.45, 11.4]].map(([u, v]) => loft(circle(uv(u!, v!), 1.2, 10), top + 4.4, circle(uv(u!, v!), 1.2, 10), top + 4.9, DARK)),
    ...range(5).map((i): RoofPart => { const a = (i * Math.PI) / 10, b = ((i + 1) * Math.PI) / 10, p = (q: number, r: number) => uv(8.7 - r * Math.sin(q), 50.4 - r * Math.cos(q)); return { type: 'crystal', colour: DUCT, corners: [p(a, 4), p(b, 4), p(a, 6), p(b, 6)].flatMap(([x, z]) => [[x, top + 0.9, z], [x, top + 2.6, z]] as const) }; }),
    ...[[12.5, 14], [18.5, 14], [12, 36], [18, 35], [13.6, 40]].map(([u, v]): RoofPart => ({ type: 'crystal', colour: DUCT, corners: [y, y + 3].flatMap((h) => circle(uv(u!, v!), 0.55, 8).map(([x, z]) => [x, h, z] as const)) })),
    ...[[12.5, 14], [18.5, 14], [12, 36], [18, 35], [13.6, 40]].map(([u, v]) => block(rect(u! - 1.4, v! - 0.2, u! + 1.4, v! + 2.6), y, 1.1, PLANT)),
  ];
}

function entrance(): RoofPart[] {
  const D = wall([SE, SS], [SE, NEW.south], INSIDE.slab), n = wall([20.9, WING.north], [20.9, SS], INSIDE.wing);
  return [
    block(rect(20.9, NEW.south + 0.3, 32, -2.4), 2.8, 1.05, '#a9aaa0'), block(rect(21.1, NEW.south + 0.5, 31.8, -2.6), 3.85, 0.05, TAR), block(rect(25.9, NEW.south + 0.4, 32.02, -2.38), 2.75, 0.06, '#8d9488'),
    ...[-13.2, -3.6].map((v) => block(rect(30.6, v - 0.35, 31.2, v + 0.35), 0, 2.8, CONCRETE)),
    block(rect(20.9, NEW.south, 32.6, WING.north), 0, 0.3, '#a8a49a'), block(rect(32.6, NEW.south + 0.2, 33, -1.6), 0, 0.15, '#a8a49a'),
    ...[[0.05, 0.5], [2.3, 2.6], [4.4, 4.95]].map(([a, b]) => D.slab(a!, b!, -0.05, 0.05, 0.3, 2.5, '#4b4e4c')),
    ...glazing(D, { s0: 0.2, s1: D.length - 0.1, y0: 2.45, y1: 2.8 }, 6, 1, FRAME, GLASS, { out: 0.06, bar: 0.08 }), ...glazing(D, { s0: 4.9, s1: D.length - 0.1, y0: 0.3, y1: 2.45 }, 3, 1, FRAME, GLASS, { out: 0.06, bar: 0.08 }),
    ...glazing(n, { s0: 0.3, s1: n.length - 0.2, y0: 0.3, y1: 2.8 }, 4, 1, FRAME, GLASS, { out: 0.06, bar: 0.08 }),
  ];
}

export default {
  osm: 'w1466900017',
  name: 'Lash Miller Chemical Laboratories',
  wall: BRICK, roof: PALE_ROOF, trim: FRAME, glass: GLASS,
  style: 'blank', surface: 'brick', mortar: '#8b7c69',
  wallColours: [{ parts: [uv(...PIECES.expansion.at), uv(28, NEW.north + 1), uv(NEW.east - 1, -40)], colour: BRONZE }],
  doors: [
    ...[15.5, 17.5, 19.5].map((s) => ({ wall: uv(NEW.east - s, NEW.north), width: 1.75, height: 2.6, shape: 'rect' as const })),
    ...[-8, -10.1].map((v) => ({ wall: uv(SE, v), width: 1.8, height: 2.4, shape: 'rect' as const })),
    { wall: uv(-29.5, SS), width: 1.9, height: 2.6, shape: 'rect' },
  ],
  roofParts: [...slab(), ...expansion(), ...wing(), ...entrance()],
} satisfies BuildingProfile;
