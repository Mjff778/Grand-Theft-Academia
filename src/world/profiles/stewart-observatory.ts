import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { ANNEX, PORCH, rect, TOWER, TOWER_MID, uv, WING, type UV } from './kit/stewart-observatory-plan.ts';
import { GAP, lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, face, loft, ringStones, roundWindow, shaft, squareWindow, type Face } from './kit/stonework.ts';


const RUBBLE = '#99958b';
const MORTAR = '#77736b';
const ASHLAR = '#ccc7bb';
const FRONT = '#b3afa4';
const PORCH_STONE = '#8e8a81';
const DARK = '#66635d';
const SURROUND = '#716e68';
const PLINTH = '#9b968b';
const ODD = ['#bdb8ac', '#d6d1c6', '#c2beb4', '#b7b3aa'], ODD_FRONT = ['#a8a498', '#bcb8ad', '#aca89d'], ODD_PORCH = ['#86827a', '#98948b', '#827e76'];
const CREAM = '#dcd5c1';
const FRAME = '#d5ceb8';
const SLATE = '#67575e';
const DECK = '#57565a';
const FLASH = '#8b8285';
const GUTTER = '#3a3435';
const CURB = '#73493c';
const DOME = '#2d559b';
const RIB = '#254884';
const SHUTTER = '#3a66ad';
const GLASS = '#2e353a', IRON = '#232629', NAVY = '#1f2d4b', PANEL = '#2a3b5f', BRASS = '#a58a52', BRONZE = '#54462f';
const SOUTH_DOOR = '#40608a';
const STEP = '#7d7a73', NOSING = '#a19d94', CHEEK = '#989181', COPING = '#b5ae9d', RAMP = '#85817a', KERB = '#9d998f', STEEL = '#8d9296';
const CHIMNEY = '#b0a99a', SIGN = '#1f3766', PALE = '#e6e3da', UNIT = '#b4b8b8';

type UV3 = readonly [u: number, v: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (pts: readonly UV[]): LocalXZ[] => pts.map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(rect(u0, v0, u1, v1)), y: y0, height: y1 - y0, colour });
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const mix = (i: number, k: number): number => Math.abs(Math.sin(i * 41.3 + k * 17.9) * 9631.7) % 1;
const beam = (colour: string, a: UV3, b: UV3, w = 0.05): RoofPart => {
  const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1;
  const [nu, nv] = [(-dv / l) * (w / 2), (du / l) * (w / 2)];
  return hull(colour, ...[a, b].flatMap(([u, v, y]): UV3[] => [[u + nu, v + nv, y], [u - nu, v - nv, y], [u + nu, v + nv, y + w], [u - nu, v - nv, y + w]]));
};
const stroke = (F: Face, a: readonly [number, number], b: readonly [number, number], w: number, t0: number, t1: number, colour: string): RoofPart => {
  const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1;
  const [nu, nv] = [(-dv / l) * (w / 2), (du / l) * (w / 2)];
  return F.solid([[a[0] + nu, a[1] + nv], [b[0] + nu, b[1] + nv], [b[0] - nu, b[1] - nv], [a[0] - nu, a[1] - nv]], t0, t1, colour);
};
const loop = (F: Face, s: number, y: number, rs: number, ry: number, w: number, t0: number, t1: number, colour: string, k = 10, from = 0, to = 2 * Math.PI): RoofPart[] =>
  range(k).map((i) => {
    const at = (q: number): [number, number] => [s + rs * Math.cos(q), y + ry * Math.sin(q)];
    return stroke(F, at(from + ((to - from) * i) / k), at(from + ((to - from) * (i + 1)) / k), w, t0, t1, colour);
  });

interface Arch { sur?: number; out?: number; tracery?: boolean; stone?: string; sill?: boolean; rows?: number }
const archWindow = (F: Face, s: number, y: number, w: number, h: number, o: Arch = {}): RoofPart[] => {
  const { sur = 0.18, out = 0.12, tracery = false, stone = SURROUND, sill = true } = o, r = w / 2, spring = y + h - r;
  const t0 = out + 0.03, t1 = out + 0.09, rows = o.rows ?? Math.max(2, Math.round((spring - y) / 0.4));
  return [
    ...roundWindow(F, s, y, w, h, FRAME, GLASS, { out, bar: 0.065, k: 8 }),
    ...nearOnly([
      ...ringStones(F, s, w, spring, stone, { deep: sur, out: out + 0.1, k: 7 }),
      ...[-1, 1].map((d) => bar(F, Math.min(s + d * r, s + d * (r + sur)), Math.max(s + d * r, s + d * (r + sur)), y, spring, out + 0.1, stone)),
      ...(sill ? [bar(F, s - r - sur - 0.04, s + r + sur + 0.04, y - 0.16, y, out + 0.18, stone)] : []),
      ...range(rows - 1).map((i) => bar(F, s - r + 0.05, s + r - 0.05, y + ((i + 1) * (spring - y)) / rows - 0.012, y + ((i + 1) * (spring - y)) / rows + 0.012, t1, FRAME, t0)),
      ...(w > 0.9
        ? [-1 / 6, 1 / 6].map((q) => bar(F, s + q * w - 0.014, s + q * w + 0.014, y + 0.06, spring, t1, FRAME, t0))
        : [-r + 0.14, r - 0.14].map((q) => bar(F, s + q - 0.01, s + q + 0.01, y + 0.06, spring, t1, FRAME, t0))),
      ...(tracery
        ? [...[-1, 1].flatMap((d) => loop(F, s + d * r * 0.47, spring, r * 0.4, r * 0.4, 0.035, t0, t1, FRAME, 5, 0, Math.PI)), ...loop(F, s, spring + r * 0.62, r * 0.25, r * 0.25, 0.035, t0, t1, FRAME, 8)]
        : loop(F, s, spring, r * 0.55, r * 0.55, 0.022, t0, t1, FRAME, 6, 0, Math.PI)),
    ]),
  ];
};
const basement = (F: Face, s: number, w: number, y: number, h: number): RoofPart[] => [
  squareWindow(F, s, y, w, h, 2, 1, FRAME, GLASS, { out: 0.11, bar: 0.07 }),
  ...nearOnly([
    bar(F, s - w / 2 - 0.14, s + w / 2 + 0.14, y + h, y + h + 0.2, 0.17, DARK),
    ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.06) - 0.06, s + d * (w / 2 + 0.06) + 0.06, y, y + h, 0.14, DARK)),
    ...range(4).map((i) => bar(F, s - w / 2 + ((i + 0.5) * w) / 4 - 0.012, s - w / 2 + ((i + 0.5) * w) / 4 + 0.012, y, y + h, 0.2, IRON, 0.18)),
  ]),
];
const unit = (F: Face, s: number, y: number, w = 0.46): RoofPart[] => nearOnly([
  bar(F, s - w / 2, s + w / 2, y, y + 0.34, 0.42, UNIT, 0.1), ...range(3).map((i) => bar(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.07 + i * 0.09, y + 0.1 + i * 0.09, 0.428, DARK, 0.4)),
]);
const lamp = (F: Face, s: number, y: number, w = 0.3): RoofPart[] => [
  { ...F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + 0.18], [s - w / 2, y + 0.18]], -0.02, 0.22, IRON), glass: '#8d8f86', bands: [{ from: F.at3(s, 0.22, y + 0.02), to: F.at3(s, 0.22, y + 0.11), width: w - 0.08 }] },
  ...nearOnly([bar(F, s - w / 2 - 0.04, s + w / 2 + 0.04, y + 0.17, y + 0.23, 0.3, IRON)]),
];
const pipe = (F: Face, s: number, top: number, t = 0.05): RoofPart[] => nearOnly([bar(F, s - 0.045, s + 0.045, 0.15, top, t + 0.1, GUTTER, t), bar(F, s - 0.11, s + 0.11, top - 0.22, top + 0.06, t + 0.17, GUTTER, t)]);

const ashlar = (F: Face, s0: number, s1: number, y0: number, y1: number, colour: string, rightward: boolean, o: { pitch?: number; odd?: number; out?: number; tones?: readonly string[] } = {}): RoofPart[] => {
  const { pitch = 0.36, odd = 0, out = 0.07, tones = ODD } = o, at = (s: number, y: number): CrystalPoint => F.at3(s, out, y);
  const ring = [at(s0, y0), at(s1, y0), at(s1, y1), at(s0, y1)];
  return [
    ...nearOnly([
      bar(F, s0, s1, y0, y1, out, colour),
      ...range(odd).map((i) => {
        const row = Math.floor(mix(i, s0 + 3) * ((y1 - y0) / pitch - 1)), y = Math.ceil(y0 / pitch) * pitch + row * pitch;
        const w = 0.35 + 0.4 * mix(i, 7), s = s0 + mix(i, s1) * (s1 - s0 - w);
        return bar(F, s, s + w, y + 0.02, Math.min(y1, y + pitch - 0.01), out + 0.008, tones[i % tones.length]!, out - 0.02);
      }),
    ]),
    { type: 'scoreLines', colour: MORTAR, faces: [rightward ? ring : [...ring].reverse()], dir: 'courses', pitch, width: 0.022, out: 0.02 },
    { type: 'scoreLines', colour: MORTAR, dir: 'ribs', pitch: 0.74, width: 0.018, out: 0.021, faces: range(Math.floor(y1 / pitch + 1e-6) - Math.ceil(y0 / pitch - 1e-6)).map((i) => {
      const row = Math.ceil(y0 / pitch - 1e-6) + i, a = s0 + (row % 2 ? 0.37 : 0), b = s1 - (row % 2 ? 0 : 0.37);
      const r = [at(a, row * pitch), at(b, row * pitch), at(b, (row + 1) * pitch), at(a, (row + 1) * pitch)];
      return rightward ? r : r.reverse();
    }) },
  ];
};
const quoins = (u: number, v: number, du: 1 | -1, dv: 1 | -1, y0: number, y1: number, colour = DARK, out = 0.11): RoofPart[] => {
  const n = Math.round((y1 - y0) / 0.36), h = (y1 - y0) / n;
  return nearOnly(range(n).map((i) => {
    const a = i % 2 ? 0.34 : 0.58, b = i % 2 ? 0.58 : 0.34;
    return box(Math.min(u - du * out, u + du * a), Math.min(v - dv * out, v + dv * b), Math.max(u - du * out, u + du * a), Math.max(v - dv * out, v + dv * b), y0 + i * h, y0 + (i + 1) * h - 0.015, colour);
  }));
};

const { u0: TU0, v0: TV0, u1: TU1, v1: TV1 } = TOWER;
const [MU, MV] = TOWER_MID;
const TW = W(TU0), TN = N(TV0), TE = E(TU1), TS = S(TV1);

const towerWalls: RoofPart[] = [
  ...ashlar(TW, TV0 - 0.07, TV1 + 0.07, 0, TOWER.top, ASHLAR, true, { odd: 26 }),
  ...ashlar(TS, TU0 - 0.07, TU1 + 0.07, 0, TOWER.top, ASHLAR, true, { odd: 24 }),
  ...ashlar(TN, TU0 - 0.07, TU1 + 0.07, WING.top, TOWER.top, ASHLAR, false, { odd: 16 }),
  ...ashlar(TE, TV0 - 0.07, TV1 + 0.07, WING.top, TOWER.top, ASHLAR, false, { odd: 16 }),
  ...quoins(TU0, TV0, 1, 1, 1.13, TOWER.top), ...quoins(TU0, TV1, 1, -1, 1.13, TOWER.top), ...quoins(TU1, TV1, -1, -1, 1.13, TOWER.top), ...quoins(TU1, TV0, -1, 1, WING.top + 0.2, TOWER.top),
  ...[[TW, TV0, TV1], [TE, TV0, TV1], [TN, TU0, TU1], [TS, TU0, TU1]].flatMap(([F, a, b]) => [
    bar(F as Face, (a as number) - 0.16, (b as number) + 0.16, 7.52, 7.72, 0.17, DARK), bar(F as Face, (a as number) - 0.2, (b as number) + 0.2, 7.72, 7.84, 0.21, DARK),
  ]),
  ...nearOnly([bar(TS, TU0 - 0.1, TU1 + 0.1, 5.42, 5.54, 0.12, SURROUND), bar(TE, TV0 - 0.1, TV1 + 0.1, 5.42, 5.54, 0.12, SURROUND)]),
  bar(TS, TU0 - 0.12, TU1 + 0.12, 0, 1.13, 0.15, PLINTH), bar(TW, TV0 - 0.12, TV1 + 0.12, 0, 1.13, 0.15, PLINTH),
];

const topWindows: RoofPart[] = [
  ...[[TW, MV], [TN, MU], [TE, MV]].flatMap(([F, m]) => [-1, 0, 1].flatMap((d) => archWindow(F as Face, (m as number) + d * 1.37, 7.98, 0.74, d ? 2.3 : 2.8, { sur: 0.18, sill: false }))),
  ...archWindow(TS, MU, 8.05, 1.3, 2.4, { sur: 0.22, tracery: true, sill: false }),
  ...unit(TE, MV, 8.02, 0.55),
];

const westFrame: RoofPart[] = [
  bar(TW, MV - 0.95, MV + 0.95, 1.85, 6.86, 0.11, DARK),
  ...[-1, 1].flatMap((d) => [...archWindow(TW, MV + d * 0.43, 5.34, 0.52, 1.14, { sur: 0.13, out: 0.14, sill: false, rows: 2 }), ...archWindow(TW, MV + d * 0.43, 2.12, 0.52, 2.2, { sur: 0.13, out: 0.14, sill: false })]),
  ...[-0.84, 0, 0.84].flatMap((d) => [...shaft(TW, MV + d, 2.12, 4.06, 0.065, 0.27, SURROUND), ...shaft(TW, MV + d, 5.34, 6.22, 0.065, 0.27, SURROUND)]),
  bar(TW, MV - 1.04, MV + 1.04, 1.84, 2.08, 0.3, DARK), bar(TW, MV - 1.02, MV + 1.02, 6.8, 6.94, 0.24, DARK),
  ...nearOnly([bar(TW, MV - 0.98, MV + 0.98, 4.56, 4.7, 0.2, SURROUND), bar(TW, MV - 1.0, MV + 1.0, 5.14, 5.3, 0.25, SURROUND)]),
  ...unit(TW, MV - 0.43, 2.13, 0.44),
  ...lamp(TW, MV + 1.7, 2.6, 0.32),
];

const southFace: RoofPart[] = [
  bar(TS, 2.14, 3.98, 5.45, 6.98, 0.11, DARK),
  ...[-1, 1].flatMap((d) => archWindow(TS, 3.06 + d * 0.43, 5.62, 0.5, 1.1, { sur: 0.13, out: 0.14, sill: false, rows: 2 })),
  ...[-0.82, 0, 0.82].flatMap((d) => shaft(TS, 3.06 + d, 5.62, 6.47, 0.06, 0.26, SURROUND)),
  bar(TS, 2.06, 4.06, 5.4, 5.62, 0.28, DARK), bar(TS, 2.1, 4.02, 6.94, 7.06, 0.22, DARK),
  bar(TS, 2.26, 3.74, 3.32, 3.78, 0.2, PLINTH),
  bar(TS, 2.42, 3.58, 1.2, 3.34, 0.11, CREAM), bar(TS, 2.5, 3.5, 1.2, 3.28, 0.15, SOUTH_DOOR),
  ...nearOnly([
    ...[-0.22, 0.22].flatMap((d) => [[1.34, 1.86], [1.98, 2.56], [2.68, 3.16]].map(([a, b]) => bar(TS, 3 + d - 0.15, 3 + d + 0.15, a!, b!, 0.17, '#4a6b96', 0.13))),
    bar(TS, 3.36, 3.44, 2.2, 2.28, 0.21, BRASS),
  ]),
  ...lamp(TS, 3, 3.62, 0.42),
];

const cornice: RoofPart[] = [
  box(TU0 - 0.1, TV0 - 0.1, TU1 + 0.1, TV1 + 0.1, 11.45, 12.12, CREAM),
  ...[[TW, TV0, TV1], [TE, TV0, TV1], [TN, TU0, TU1], [TS, TU0, TU1]].flatMap(([F, a, b]) => [
    ...corbels(F as Face, (a as number) - 0.22, (b as number) + 0.22, 11.66, 0.46, 0.17, 0.46, 0.43, CREAM),
    ...nearOnly([bar(F as Face, (a as number) - 0.16, (b as number) + 0.16, 11.5, 11.62, 0.17, CREAM)]),
  ]),
  box(TU0 - 0.52, TV0 - 0.52, TU1 + 0.52, TV1 + 0.52, 12.1, 12.38, CREAM),
  box(TU0 - 0.6, TV0 - 0.6, TU1 + 0.6, TV1 + 0.6, 12.37, 12.5, CREAM),
  box(TU0 - 0.18, TV0 - 0.18, TU1 + 0.18, TV1 + 0.18, 12.48, 13.02, CURB),
  ...nearOnly([box(TU0 - 0.22, TV0 - 0.22, TU1 + 0.22, TV1 + 0.22, 12.98, 13.08, '#5f3d33')]),
];

const R = 2.34, DRUM = 13.06, BASE = 13.35, H = 2.3;
const centre = uv(MU, MV);
const onDome = (phi: number, theta: number, lift: number, side = 0): CrystalPoint => {
  const r = (R + lift) * Math.cos(theta), x = centre[0] + r * Math.cos(phi) - side * Math.sin(phi), z = centre[1] + r * Math.sin(phi) + side * Math.cos(phi);
  return [x, BASE + (H + lift) * Math.sin(theta), z];
};
const meridian = (phi: number, from: number, to: number, w: number, lift: number, colour: string, k = 5): RoofPart[] => range(k).map((i) => {
  const a = from + ((to - from) * i) / k, b = from + ((to - from) * (i + 1)) / k;
  return { type: 'crystal', colour, corners: [a, b].flatMap((q) => [-w / 2, w / 2].flatMap((side) => [onDome(phi, q, -0.08, side), onDome(phi, q, lift, side)])) };
});
const SLIT = Math.PI;
const dome: RoofPart[] = [
  { type: 'dome', at: centre, radius: R, height: H, drum: BASE - DRUM, colour: DOME, y: DRUM },
  ...nearOnly(range(8).filter((i) => i !== 4).flatMap((i) => meridian((i * Math.PI) / 4, 0.02, 1.45, 0.07, 0.025, RIB))),
  ...meridian(SLIT, 0.18, Math.PI / 2, 0.82, 0.11, SHUTTER, 6),
  ...meridian(SLIT + Math.PI, 1.08, Math.PI / 2, 0.82, 0.11, SHUTTER, 2),
  ...nearOnly([-0.43, 0.43].flatMap((o) => meridian(SLIT + Math.atan2(o, R), 0.16, 1.4, 0.07, 0.17, RIB, 6))),
  loft(circle(centre, 0.3, 8), BASE + H - 0.02, circle(centre, 0.1, 8), BASE + H + 0.2, SHUTTER),
];

const EAVE = { u0: WING.west - 0.36, v0: WING.north - 0.36, u1: WING.east + 0.36, v1: WING.south + 0.36, y: 5.02 };
const TOP = { u0: 5.3, v0: -6.35, u1: 9.35, v1: 0.65, y: 6.68 };
const slopes = (u: number, v: number): number[] => [(u - EAVE.u0) / (TOP.u0 - EAVE.u0), (EAVE.u1 - u) / (EAVE.u1 - TOP.u1), (v - EAVE.v0) / (TOP.v0 - EAVE.v0), (EAVE.v1 - v) / (EAVE.v1 - TOP.v1), 1];
const roofAt = (u: number, v: number): number => EAVE.y + (TOP.y - EAVE.y) * Math.min(...slopes(u, v));
const roofOver = (a0: number, b0: number, a1: number, b1: number): RoofPart => {
  const lines: [number, number, number][] = [[1, 0, a0], [1, 0, a1], [0, 1, b0], [0, 1, b1]];
  const planes: [number, number, number][] = [
    [1 / (TOP.u0 - EAVE.u0), 0, -EAVE.u0 / (TOP.u0 - EAVE.u0)], [-1 / (EAVE.u1 - TOP.u1), 0, EAVE.u1 / (EAVE.u1 - TOP.u1)],
    [0, 1 / (TOP.v0 - EAVE.v0), -EAVE.v0 / (TOP.v0 - EAVE.v0)], [0, -1 / (EAVE.v1 - TOP.v1), EAVE.v1 / (EAVE.v1 - TOP.v1)], [0, 0, 1],
  ];
  planes.forEach((p, i) => planes.slice(i + 1).forEach((q) => lines.push([p[0] - q[0], p[1] - q[1], q[2] - p[2]])));
  const corners: UV3[] = [[a0, b0, EAVE.y - 0.1], [a1, b0, EAVE.y - 0.1], [a1, b1, EAVE.y - 0.1], [a0, b1, EAVE.y - 0.1]];
  lines.forEach((p, i) => lines.slice(i + 1).forEach((q) => {
    const det = p[0] * q[1] - p[1] * q[0];
    if (Math.abs(det) < 1e-9) return;
    const u = (p[2] * q[1] - p[1] * q[2]) / det, v = (p[0] * q[2] - p[2] * q[0]) / det;
    if (u < a0 - 1e-6 || u > a1 + 1e-6 || v < b0 - 1e-6 || v > b1 + 1e-6) return;
    const low = Math.min(...slopes(u, v));
    const edges = [u - a0, a1 - u, v - b0, b1 - v].filter((d) => Math.abs(d) < 1e-6).length;
    if (slopes(u, v).filter((f) => f - low < 1e-6).length + edges < 3) return;
    if (!corners.some((c) => Math.hypot(c[0] - u, c[1] - v) < 1e-3 && c[2] > EAVE.y - 0.05)) corners.push([u, v, roofAt(u, v)]);
  }));
  return hull(SLATE, ...corners);
};
const hip = (a: UV, b: UV): RoofPart => beam(FLASH, [a[0], a[1], EAVE.y + 0.01], [b[0], b[1], TOP.y - 0.01], 0.09);
const roof: RoofPart[] = [
  roofOver(EAVE.u0, EAVE.v0, EAVE.u1, TV0), roofOver(TU1, TV0, EAVE.u1, EAVE.v1),
  hull(DECK, ...rect(TOP.u0, TOP.v0, TOP.u1, TOP.v1).flatMap(([u, v]): UV3[] => [[u, v, TOP.y - 0.05], [u, v, TOP.y + 0.06]])),
  ...nearOnly([
    hip([EAVE.u0, EAVE.v0], [TOP.u0, TOP.v0]), hip([EAVE.u1, EAVE.v0], [TOP.u1, TOP.v0]), hip([EAVE.u1, EAVE.v1], [TOP.u1, TOP.v1]),
    ...rect(TOP.u0, TOP.v0, TOP.u1, TOP.v1).map(([u, v], i, all) => beam(FLASH, [u, v, TOP.y + 0.04], [...all[(i + 1) % 4]!, TOP.y + 0.04], 0.1)),
  ]),
  ...[-4.8, -1.1].flatMap((v) => [loft(circle(uv(7.3, v), 0.2, 8), TOP.y, circle(uv(7.3, v), 0.2, 8), TOP.y + 0.25, IRON), loft(circle(uv(7.3, v), 0.28, 8), TOP.y + 0.25, circle(uv(7.3, v), 0.16, 8), TOP.y + 0.37, IRON)]),
  box(11.8, -9.55, 12.75, -8.9, 5.2, 6.34, CHIMNEY), box(11.72, -9.63, 12.83, -8.82, 6.32, 6.48, CHIMNEY),
  ...nearOnly([12.05, 12.5].map((u) => box(u - 0.12, -9.35, u + 0.12, -9.1, 6.46, 6.68, '#7b5a48'))),
];
const eaves = (F: Face, s0: number, s1: number): RoofPart[] => [
  bar(F, s0, s1, 4.78, 5.02, 0.36, CREAM, 0), bar(F, s0 - 0.04, s1 + 0.04, 5.0, 5.1, 0.43, GUTTER, 0.22),
  ...corbels(F, s0 + 0.42, s1 - 0.42, 4.5, 0.29, 0.12, 0.3, 0.46, CREAM),
];
const allEaves: RoofPart[] = [
  ...eaves(N(WING.north), WING.west - 0.36, WING.east + 0.36), ...eaves(E(WING.east), WING.north - 0.36, WING.south + 0.36), ...eaves(S(WING.south), TU1, WING.east + 0.36),
  ...eaves(W(WING.west), WING.north - 0.36, PORCH.v0 - 0.38), ...eaves(W(WING.west), PORCH.v1 + 0.38, TV0),
];

const PF = W(PORCH.face), PD = PORCH.door;
const GV0 = PORCH.v0 - 0.36, GV1 = PORCH.v1 + 0.36, EAVES_Y = 4.86, APEX = 6.24, FRONT_U = PORCH.face - 0.38, BACK_U = 4.9;
const porchRoof: RoofPart[] = [
  ...[GV0, GV1].map((ve) => hull(SLATE, ...[FRONT_U + 0.04, BACK_U].flatMap((u): UV3[] => [[u, ve, EAVES_Y], [u, ve, EAVES_Y + 0.14], [u, PD, APEX], [u, PD, APEX + 0.14]]))),
  hull(PORCH_STONE, ...[PORCH.face - 0.05, PORCH.face + 0.14].flatMap((u): UV3[] => [[u, PORCH.v0, 4.85], [u, PORCH.v0, 5.06], [u, PD, APEX + 0.02], [u, PORCH.v1, 5.06], [u, PORCH.v1, 4.85]])),
  ...[GV0, GV1].map((ve) => hull(CREAM, ...[FRONT_U - 0.02, FRONT_U + 0.1].flatMap((u): UV3[] => [[u, ve, EAVES_Y - 0.12], [u, ve, EAVES_Y + 0.1], [u, PD, APEX - 0.14], [u, PD, APEX + 0.1]]))),
  ...nearOnly([
    ...[GV0, GV1].flatMap((ve) => [0.1, 0.4, 0.7].flatMap((f) => {
      const v = ve + f * (PD - ve), y = EAVES_Y + f * (APEX - EAVES_Y) - 0.08;
      return [hull(CREAM, ...[v - 0.065, v + 0.065].flatMap((q): UV3[] => [[FRONT_U + 0.06, q, y], [PORCH.face, q, y], [PORCH.face, q, y - 0.42], [PORCH.face - 0.14, q, y - 0.36], [FRONT_U + 0.1, q, y - 0.12]]))];
    })),
    hull(CREAM, ...[PD - 0.07, PD + 0.07].flatMap((q): UV3[] => [[FRONT_U + 0.06, q, APEX - 0.06], [PORCH.face, q, APEX - 0.06], [PORCH.face, q, APEX - 0.5], [FRONT_U + 0.1, q, APEX - 0.2]])),
  ]),
  loft(circle(uv(FRONT_U + 0.14, PD), 0.14, 6), APEX + 0.1, circle(uv(FRONT_U + 0.14, PD), 0.05, 6), APEX + 0.36, IRON),
  loft(circle(uv(FRONT_U + 0.14, PD), 0.05, 6), APEX + 0.34, circle(uv(FRONT_U + 0.14, PD), 0.11, 6), APEX + 0.52, IRON),
];
const porchFront: RoofPart[] = [
  ...ashlar(PF, PORCH.v0 - 0.07, PORCH.v1 + 0.07, 0, 4.88, PORCH_STONE, true, { odd: 8, pitch: 0.38, tones: ODD_PORCH }),
  ...ashlar(N(PORCH.v0), PORCH.face - 0.07, WING.west, 0, 4.88, PORCH_STONE, false, { pitch: 0.38 }),
  ...ashlar(S(PORCH.v1), PORCH.face - 0.07, WING.west, 0, 4.88, PORCH_STONE, true, { pitch: 0.38 }),
  bar(PF, PD - 0.66, PD + 0.66, 1.1, 3.52, 0.11, NAVY, -0.05),
  { ...PF.solid(archOutline(PD, 3.62, 1.3, 3.66, 0.62, 8), -0.05, 0.1, NAVY), glass: GLASS, bands: [{ from: PF.at3(PD, 0.1, 3.7), to: PF.at3(PD, 0.1, 4.29), width: 1.16 }] },
  ...ringStones(PF, PD, 1.4, 3.66, SURROUND, { deep: 0.3, out: 0.2, k: 9 }),
  ...nearOnly([
    ...ringStones(PF, PD, 1.3, 3.66, FRONT, { deep: 0.06, out: 0.24, k: 9 }),
    ...[-1, 1].flatMap((d) => [[1.26, 1.94], [2.06, 2.74], [2.86, 3.38]].map(([a, b]) => bar(PF, PD + d * 0.33 - 0.22, PD + d * 0.33 + 0.22, a!, b!, 0.135, PANEL, 0.09))),
    bar(PF, PD - 0.014, PD + 0.014, 1.1, 3.5, 0.15, IRON, 0.09), ...[-1, 1].map((d) => bar(PF, PD + d * 0.1 - 0.03, PD + d * 0.1 + 0.03, 2.2, 2.3, 0.19, BRASS, 0.1)),
    bar(PF, PD - 0.68, PD + 0.68, 3.5, 3.66, 0.18, NAVY),
    ...range(5).map((i) => { const q = ((i + 1) * Math.PI) / 6; return stroke(PF, [PD, 3.66], [PD + 0.62 * Math.cos(q), 3.66 + 0.6 * Math.sin(q)], 0.028, 0.15, 0.2, NAVY); }),
    ...loop(PF, PD, 3.66, 0.3, 0.3, 0.028, 0.15, 0.2, NAVY, 6, 0, Math.PI),
    ...[-1, 1].map((d) => bar(PF, Math.min(PD + d * 0.66, PD + d * 0.86), Math.max(PD + d * 0.66, PD + d * 0.86), 1.1, 3.5, 0.14, SURROUND)),
    PF.solid([[PD - 0.1, 4.55], [PD + 0.1, 4.55], [PD + 0.17, 5.02], [PD - 0.17, 5.02]], -0.05, 0.3, DARK),
  ]),
  bar(PF, PORCH.v0 - 0.1, PD - 0.66, 3.44, 3.7, 0.19, DARK), bar(PF, PD + 0.66, PORCH.v1 + 0.1, 3.44, 3.7, 0.19, DARK),
  bar(PF, -6.62, -6.02, 2.14, 2.54, 0.11, BRONZE),
  ...lamp(PF, -3.82, 3.12, 0.34),
];

const LANDING = 1.1, HEAD = -0.5, TREAD = 0.3, FOOT = HEAD - 6 * TREAD;
const rail = (v: number): RoofPart[] => [
  beam(STEEL, [HEAD + 0.1, v, 2.0], [FOOT - 0.02, v, 1.05], 0.055),
  ...nearOnly([[HEAD + 0.05, LANDING, 2.0], [(HEAD + FOOT) / 2, 0.62, 1.52], [FOOT + 0.06, 0.15, 1.1]].map(([u, y0, y1]) => box(u! - 0.025, v - 0.025, u! + 0.025, v + 0.025, y0!, y1!, STEEL))),
];
const steps: RoofPart[] = [
  box(HEAD, PORCH.v0, PORCH.face + 0.02, PORCH.v1, 0, LANDING, STEP),
  ...range(6).map((i) => box(HEAD - TREAD * (i + 1), -6.72, HEAD - TREAD * i + 0.02, PORCH.v1, 0, LANDING - ((i + 1) * LANDING) / 7, STEP)),
  ...nearOnly(range(7).map((i) => { const u = HEAD - TREAD * i, y = LANDING - (i * LANDING) / 7; return box(u - 0.02, -6.72, u + 0.06, PORCH.v1, y - 0.05, y + 0.012, NOSING); })),
  hull(CHEEK, ...[-7.18, -6.72].flatMap((v): UV3[] => [[PORCH.face, v, 0], [PORCH.face, v, 1.95], [-0.2, v, 1.95], [-1.95, v, 1.0], [-1.95, v, 0]])),
  box(-2.34, -7.2, -1.95, -6.7, 0, 1.0, CHEEK),
  hull(COPING, ...[-7.23, -6.67].flatMap((v): UV3[] => [[PORCH.face, v, 1.95], [PORCH.face, v, 2.06], [-0.2, v, 1.95], [-0.2, v, 2.06]])),
  hull(COPING, ...[-7.23, -6.67].flatMap((v): UV3[] => [[-0.2, v, 1.95], [-0.2, v, 2.06], [-1.97, v, 0.99], [-1.97, v, 1.1]])),
  box(-2.37, -7.25, -1.93, -6.65, 0.99, 1.1, COPING),
  ...rail(-4.5), ...rail(-3.28),
  box(-0.7, PORCH.v1, WING.west + 0.02, -1.0, 0, LANDING, RAMP),
  hull(RAMP, ...[-0.7, WING.west + 0.02].flatMap((u): UV3[] => [[u, -1.0, 0], [u, -1.0, LANDING], [u, 0.62, 0], [u, 0.62, 0.902]])),
  hull(RAMP, ...[-0.7, 0.45].flatMap((u): UV3[] => [[u, 0.62, 0], [u, 0.62, 0.902], [u, 8.0, 0], [u, 8.0, 0.02]])),
  box(-0.86, PORCH.v1, -0.68, -1.0, 0, LANDING + 0.12, KERB),
  hull(KERB, ...[-0.86, -0.68].flatMap((u): UV3[] => [[u, -1.0, 0], [u, -1.0, LANDING + 0.12], [u, 8.0, 0], [u, 8.0, 0.14]])),
  beam(STEEL, [-0.77, PORCH.v1 + 0.03, LANDING + 0.98], [-0.77, -1.0, LANDING + 0.98], 0.055), beam(STEEL, [-0.77, -1.0, LANDING + 0.98], [-0.77, 7.8, 0.99], 0.055),
  ...nearOnly(range(8).map((i) => { const v = PORCH.v1 + 0.08 + (i * (7.7 - PORCH.v1)) / 7, y = v < -1 ? LANDING : (LANDING * (8 - v)) / 9; return box(-0.795, v - 0.025, -0.745, v + 0.025, y + 0.1, y + 1.0, STEEL); })),
];
const DOOR_UP = 1.2;
const southSteps: RoofPart[] = [
  box(2.2, TV1, 3.82, 6.35, 0, DOOR_UP, STEP),
  ...range(6).map((i) => box(2.2, 6.35 + 0.28 * i - 0.02, 3.82, 6.35 + 0.28 * (i + 1), 0, DOOR_UP - ((i + 1) * DOOR_UP) / 7, STEP)),
  ...[[1.94, 2.22], [3.8, 4.08]].flatMap(([a, b]) => [
    hull(CHEEK, ...[a!, b!].flatMap((u): UV3[] => [[u, TV1, 0], [u, TV1, 1.5], [u, 6.4, 1.5], [u, 7.98, 0.42], [u, 7.98, 0]])),
    hull(COPING, ...[a! - 0.04, b! + 0.04].flatMap((u): UV3[] => [[u, 6.38, 1.48], [u, 6.38, 1.58], [u, 8.02, 0.38], [u, 8.02, 0.48]])),
    hull(COPING, ...[a! - 0.04, b! + 0.04].flatMap((u): UV3[] => [[u, TV1, 1.48], [u, TV1, 1.58], [u, 6.4, 1.48], [u, 6.4, 1.58]])),
  ]),
  ...nearOnly([2.3, 3.72].flatMap((u) => [beam(IRON, [u, 6.3, 2.12], [u, 7.95, 1.0], 0.045), box(u - 0.02, 6.33, u + 0.02, 6.37, 1.2, 2.14, IRON), box(u - 0.02, 7.9, u + 0.02, 7.94, 0.17, 1.05, IRON)])),
];

const WW = W(WING.west), WN = N(WING.north), WE = E(WING.east), WS = S(WING.south);
const front: RoofPart[] = [
  ...ashlar(WW, WING.north - 0.07, PORCH.v0, 0, WING.top, FRONT, true, { odd: 10, pitch: 0.34, tones: ODD_FRONT }),
  ...ashlar(WW, PORCH.v1, TV0, 0, WING.top, FRONT, true, { odd: 6, pitch: 0.34, tones: ODD_FRONT }),
  ...[-8.7, -1.42].flatMap((c) => [
    ...[-0.8, 0, 0.8].flatMap((d) => archWindow(WW, c + d, 1.95, 0.48, 2.34, { sur: 0.155, sill: false, rows: 4 })),
    bar(WW, c - 1.34, c + 1.34, 1.7, 1.95, 0.32, DARK),
    ...corbels(WW, c - 1.2, c + 1.2, 1.54, 0.17, 0.14, 0.22, 0.8, DARK),
  ]),
  bar(WW, WING.north - 0.12, PORCH.v0, 0, 0.9, 0.15, DARK),
  ...basement(WW, -8.72, 0.98, 0.1, 0.52),
  ...quoins(WING.west, WING.north, 1, 1, 0.9, 4.5),
  ...pipe(WW, PORCH.v0 - 0.16, 4.72), ...pipe(WW, PORCH.v1 + 0.16, 4.72, 0.08), ...pipe(WW, 0.46, 4.72),
];
const wellRail = (s: number): RoofPart[] => {
  const p = (q: number, t: number): UV3 => [q, WING.north - t, 0.9];
  return [
    beam(IRON, p(s - 0.95, 0.75), p(s + 0.95, 0.75), 0.05), beam(IRON, p(s - 0.95, 0.04), p(s - 0.95, 0.75), 0.05), beam(IRON, p(s + 0.95, 0.04), p(s + 0.95, 0.75), 0.05),
    ...nearOnly(range(9).map((i) => bar(WN, s - 0.95 + (i * 1.9) / 8 - 0.015, s - 0.95 + (i * 1.9) / 8 + 0.015, 0, 0.92, 0.765, IRON, 0.735))),
  ];
};
const north: RoofPart[] = [
  ...[7.55, 11.7].flatMap((s) => [...archWindow(WN, s, 1.92, 1.08, 2.4, { sur: 0.2, out: 0.1, tracery: true }), ...basement(WN, s, 1.0, 0.14, 0.68), ...wellRail(s)]),
  ...[3.0, 3.92].flatMap((s) => archWindow(WN, s, 1.92, 0.58, 2.4, { sur: 0.15, out: 0.1, sill: false })),
  bar(WN, 2.5, 4.42, 1.74, 1.92, 0.26, SURROUND),
  ...quoins(WING.east, WING.north, -1, 1, 0.3, 4.5, SURROUND),
  ...lamp(WN, 9.65, 1.3, 0.34),
  box(1.25, WING.north - 0.6, 2.35, WING.north + 0.02, 0, 0.66, PLINTH), box(1.19, WING.north - 0.66, 2.41, WING.north + 0.02, 0.64, 0.74, DARK),
];
const east: RoofPart[] = [
  ...[-3.55, -2.63].flatMap((s) => archWindow(WE, s, 1.92, 0.58, 2.4, { sur: 0.15, out: 0.1, sill: false })),
  bar(WE, -4.05, -2.13, 1.74, 1.92, 0.26, SURROUND),
  ...archWindow(WE, -7.6, 1.92, 1.08, 2.4, { sur: 0.2, out: 0.1, tracery: true }),
  ...basement(WE, -7.6, 1.0, 0.14, 0.68),
];
const south: RoofPart[] = [
  ...archWindow(WS, 7.45, 2.1, 1.2, 2.46, { sur: 0.22, out: 0.1, tracery: true }),
  ...[11.28, 12.4].flatMap((s) => archWindow(WS, s, 2.12, 0.66, 2.3, { sur: 0.17, out: 0.1, sill: false })),
  bar(WS, 10.7, 12.98, 1.94, 2.12, 0.26, SURROUND),
  ...unit(WS, 7.45, 2.12, 0.62), ...unit(WS, 12.4, 2.14, 0.5),
  bar(WS, TU1, WING.east + 0.12, 0, 1.13, 0.13, PLINTH),
  ...basement(WS, 7.42, 1.0, 0.18, 0.66), ...basement(WS, 11.95, 1.05, 0.22, 0.62),
  ...quoins(WING.east, WING.south, -1, -1, 1.13, 4.5, SURROUND),
  ...lamp(WS, 9.35, 3.9, 0.36), ...pipe(WS, WING.east - 0.12, 4.72, 0.14),
];

const [ANW, ANE, ASE, ASW] = ANNEX.corners as readonly [UV, UV, UV, UV];
const AS = face(uv(...ASW), uv(...ASE), uv(15, 1)), AE = face(uv(...ASE), uv(...ANE), uv(15, 1));
const EAVE_A = 3.66, mid = (a: UV, b: UV): UV => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const gableMid = mid(ASE, ANE);
const ridgeW: UV = [WING.east, 1.43], ridgeE: UV = [gableMid[0] + 0.34, gableMid[1] + 0.08];
const eaveS: readonly [UV, UV] = [[ASW[0], ASW[1] + 0.28], [ASE[0] + 0.3, ASE[1] + 0.34]];
const eaveN: readonly [UV, UV] = [[ANW[0], ANW[1] - 0.26], [ANE[0] + 0.34, ANE[1] - 0.22]];
const slopeA = ([w, e]: readonly [UV, UV]): RoofPart => hull(SLATE, ...([[w, EAVE_A], [e, EAVE_A], [ridgeE, ANNEX.ridge], [ridgeW, ANNEX.ridge]] as const).flatMap(([[u, v], y]): UV3[] => [[u, v, y], [u, v, y + 0.13]]));
const AL = Math.hypot(ANE[0] - ASE[0], ANE[1] - ASE[1]), OCULUS = { s: AL / 2, y: 2.7, rs: 0.55, ry: 0.82 };
const annex: RoofPart[] = [
  slopeA(eaveS), slopeA(eaveN),
  AE.solid([[0, EAVE_A - 0.05], [AL, EAVE_A - 0.05], [AL / 2, ANNEX.ridge - 0.02]], -0.2, 0.02, RUBBLE),
  ...[eaveS[1], eaveN[1]].map(([u, v]) => beam(CREAM, [u, v, EAVE_A - 0.06], [ridgeE[0], ridgeE[1], ANNEX.ridge - 0.06], 0.14)),
  ...nearOnly(range(10).map((i) => { const y = EAVE_A + 0.05 + (i % 3) * 0.3, half = (AL / 2) * (1 - (y + 0.2 - EAVE_A) / (ANNEX.ridge - EAVE_A)), s = AL / 2 - half + mix(i, 5) * Math.max(0, 2 * half - 0.4); return bar(AE, s, s + 0.38, y, y + 0.2, 0.035, i % 2 ? '#8a867d' : '#aaa69b', 0); })),
  ...lamp(AE, AL / 2, 4.2, 0.3),
  { ...AE.solid(range(14).map((i): [number, number] => [OCULUS.s + OCULUS.rs * Math.cos((i * Math.PI) / 7), OCULUS.y + OCULUS.ry * Math.sin((i * Math.PI) / 7)]), -0.05, 0.09, IRON), glass: GLASS, bands: [{ from: AE.at3(OCULUS.s, 0.09, OCULUS.y - OCULUS.ry + 0.08), to: AE.at3(OCULUS.s, 0.09, OCULUS.y + OCULUS.ry - 0.08), width: 2 * OCULUS.rs - 0.14 }] },
  ...nearOnly([
    ...loop(AE, OCULUS.s, OCULUS.y, OCULUS.rs + 0.07, OCULUS.ry + 0.07, 0.15, -0.05, 0.19, SURROUND, 14),
    ...[[0, 0.34], [-0.19, -0.2], [0.19, -0.2]].flatMap(([ds, dy]) => loop(AE, OCULUS.s + ds!, OCULUS.y + dy!, 0.27, 0.33, 0.03, 0.14, 0.18, '#6d6f70', 9)),
  ]),
  ...[0.95, 3.6].flatMap((s) => [
    squareWindow(AS, s, 2.3, 0.56, 1.14, 1, 1, FRAME, GLASS, { out: 0.08, bar: 0.07 }),
    ...nearOnly([
      bar(AS, s - 0.44, s + 0.44, 3.44, 3.58, 0.16, SURROUND), bar(AS, s - 0.46, s + 0.46, 2.14, 2.3, 0.2, SURROUND),
      ...[-1, 1].map((d) => bar(AS, s + d * 0.36 - 0.08, s + d * 0.36 + 0.08, 2.3, 3.44, 0.13, SURROUND)), bar(AS, s - 0.28, s + 0.28, 2.84, 2.9, 0.19, FRAME, 0.1),
    ]),
  ]),
  bar(AS, 0, AL, 3.52, 3.7, 0.26, CREAM, 0), ...corbels(AS, 0.25, AL - 0.25, 3.34, 0.18, 0.09, 0.22, 0.45, CREAM),
  ...pipe(AS, 0.12, 3.45, 0.03),
];

const SF = W(-1.42), SM = -11.55;
const one = (s: number, y: number, h: number): RoofPart[] => [stroke(SF, [s + h * 0.18, y], [s + h * 0.18, y + h], h * 0.16, 0.02, 0.055, PALE), stroke(SF, [s, y + h * 0.72], [s + h * 0.18, y + h], h * 0.14, 0.02, 0.055, PALE)];
const sign: RoofPart[] = [
  ...[-0.74, 0.74].map((d) => box(-1.47, SM + d - 0.05, -1.37, SM + d + 0.05, 0, 2.34, '#5b6064')),
  bar(SF, SM - 0.68, SM + 0.68, 0.72, 2.28, 0.035, SIGN, -0.035),
  ...nearOnly([
    ...one(SM - 0.56, 1.9, 0.24),
    ...lettering(SF, SM - 0.56 + (0.18 + GAP * 0.5) * 0.24, 1.9, 0.24, '2', PALE, { bold: 0.17, t: 0.005, deep: 0.05 }),
    SF.solid([[SM + 0.24, 2.12], [SM + 0.38, 2.12], [SM + 0.38, 2.0], [SM + 0.31, 1.91], [SM + 0.24, 2.0]], 0.02, 0.055, PALE),
    bar(SF, SM + 0.09, SM + 0.5, 1.82, 1.86, 0.055, PALE, 0.02),
    ...lettering(SF, SM - textWidth('BICENTENNIAL', 0.13) / 2, 1.42, 0.13, 'BICENTENNIAL', PALE, { bold: 0.22, t: 0.005, deep: 0.05 }),
    ...lettering(SF, SM - textWidth('HOUSE', 0.13) / 2, 1.19, 0.13, 'HOUSE', PALE, { bold: 0.22, t: 0.005, deep: 0.05 }),
    ...loop(SF, SM - 0.46, 0.93, 0.075, 0.075, 0.03, 0.02, 0.055, PALE, 7, 0.9 * Math.PI, 2.45 * Math.PI), stroke(SF, [SM - 0.47, 0.95], [SM - 0.47, 1.07], 0.035, 0.02, 0.055, PALE), stroke(SF, [SM - 0.47, 0.96], [SM - 0.38, 0.95], 0.03, 0.02, 0.055, PALE), bar(SF, SM - 0.505, SM - 0.435, 1.09, 1.14, 0.055, PALE, 0.02),
  ]),
];
export default {
  osm: 'w8033844',
  name: 'Stewart Observatory',
  style: 'blank',
  wall: RUBBLE,
  roof: SLATE,
  trim: CREAM,
  glass: GLASS,
  surface: 'rough-stone',
  mortar: MORTAR,
  wallColours: [
    { parts: [uv(MU, MV)], colour: ASHLAR, minLength: 0.3 },
    { walls: [uv(WING.west, -9)], colour: FRONT },
    { parts: [uv(0.8, PD)], colour: PORCH_STONE, minLength: 0.3 },
  ],
  doors: [
    { wall: uv(PORCH.face, PD), width: 0.8, height: 0.8, shape: 'rect' },
    { wall: uv(3.0, TV1), width: 0.7, height: 0.8, shape: 'rect' },
  ],
  roofParts: [
    ...towerWalls, ...topWindows, ...westFrame, ...southFace, ...cornice, ...dome,
    ...roof, ...allEaves, ...porchRoof, ...porchFront, ...steps, ...southSteps,
    ...front, ...north, ...east, ...south, ...annex, ...sign,
  ],
} satisfies BuildingProfile;
