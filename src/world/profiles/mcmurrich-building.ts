import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { APSE, BAYS, PIECES, TURRETS, rect, uv, type UV } from './kit/mcmurrich-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, archTable, face, ringStones, roundWindow, shaft, squareWindow, type Face } from './kit/stonework.ts';

const STONE = '#7e7b72';
const DRESSED = '#b3a78f';
const HEAD = '#696559';
const DARK = '#5b5850';
const BRICK = '#a08a68';
const SLATE = '#565a5c', METAL = '#73797a', COPPER = '#74a08e', LOUVRE = '#4d6f62', FLAT = '#66675f', CEMENT = '#a7a7a1';
const GLASS = '#2f363b', SASH = '#33322f', OAK = '#4a2f24';

const wall = (l: UV, r: UV, inside: UV = [0, 8]): Face => face(uv(...l), uv(...r), uv(...inside));
const block = (outline: readonly UV[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([u, v]) => uv(u, v)), y, height, colour });
const box = (F: Face, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const mix = (a: number, b: number, c: number): number => { const x = Math.sin(a * 12.99 + b * 78.23 + c * 37.7) * 43758.5; return x - Math.floor(x); };

const sash = (F: Face, s: number, y: number, w: number, h: number, cols = 2, rows = 4, head = HEAD): RoofPart[] => [
  squareWindow(F, s, y, w, h, cols, rows, SASH, GLASS, { out: 0.06, bar: 0.05 }),
  ...nearOnly([box(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y - 0.16, y, -0.05, 0.13, head), box(F, s - w / 2, s + w / 2, y + h * 0.5, y + h * 0.5 + 0.07, 0.05, 0.12, SASH),
    ...range(7).map((i) => { const g = (w + 0.36) / 7, a = s - w / 2 - 0.18 + i * g, lean = (i - 3) * 0.03; return F.solid([[a + 0.006, y + h], [a + g - 0.006, y + h], [a + g - 0.006 + lean, y + h + 0.38 + 0.06 * mix(i, s, y)], [a + 0.006 + lean, y + h + 0.38]], -0.05, 0.07, head); })]),
];
const arched = (F: Face, s: number, y: number, w: number, spring: number, rise: number, lights: number, rings: number, frame: string): RoofPart[] => {
  const pw = w / lights;
  return [
    { ...F.solid(archOutline(s, y, w, spring, rise, 8), -0.05, 0.09, SASH), glass: GLASS, bands: range(lights).map((i) => ({ from: F.at3(s - w / 2 + (i + 0.5) * pw, 0.09, y + 0.05), to: F.at3(s - w / 2 + (i + 0.5) * pw, 0.09, spring + rise), width: pw - 0.16 })) },
    ...range(rings).flatMap((k) => ringStones(F, s, w + k * 0.62, spring, frame, { deep: 0.31, out: 0.16 + 0.1 * k, k: 8, rise: rise + k * 0.31 })),
    ...nearOnly([...range(lights - 1).map((i) => box(F, s - w / 2 + (i + 1) * pw - 0.09, s - w / 2 + (i + 1) * pw + 0.09, y, spring + rise * 0.86, 0.08, 0.2, frame)),
      box(F, s - w / 2, s + w / 2, spring - 0.15, spring + 0.05, 0.08, 0.19, frame), box(F, s - w / 2, s + w / 2, y + (spring - y) * 0.45, y + (spring - y) * 0.45 + 0.05, 0.08, 0.13, SASH)]),
  ];
};

function front(): RoofPart[] {
  const F = wall([8.9, BAYS.south], [8.9, BAYS.north]), L = wall([10.3, 19.9], [10.3, BAYS.north]), P = BAYS.pitch;
  const bay = (i: number): RoofPart[] => {
    const s = (i + 0.5) * P, w = 2.7;
    return [
      box(F, s - w / 2 - 0.22, s + w / 2 + 0.22, 6.05, 12.4, -0.05, 0.05, DRESSED),
      ...range(3).map((k) => squareWindow(F, s + (k - 1) * 0.92, 6.35, 0.76, 2.85, 2, 5, SASH, GLASS, { out: 0.1, bar: 0.05 })),
      ...nearOnly([...[-1, 0, 1].map((k) => box(F, s + k * 0.92 - 0.34, s + k * 0.92 + 0.34, 9.5, 10.2, 0.04, 0.1, '#a3977f')), box(F, s - w / 2 - 0.3, s + w / 2 + 0.3, 5.95, 6.2, -0.05, 0.16, DARK), box(F, s - w / 2 - 0.1, s + w / 2 + 0.1, 8.25, 8.37, 0.05, 0.16, DRESSED)]),
      ...arched(F, s, 10.45, w, 12.35, 1.15, 3, 2, DRESSED),
      ...range(6).flatMap((k): RoofPart[] => {
        const g = (P - 0.5) / 6, q = s - P / 2 + 0.25 + (k + 0.5) * g;
        return [...(k % 2 ? roundWindow(F, q, 15.55, g - 0.16, 1.75, SASH, GLASS, { out: 0.05, bar: 0.04, k: 5, rail: false }) : nearOnly([F.solid(archOutline(q, 15.55, g - 0.16, 17.02, undefined, 5), -0.05, 0.03, '#4c4943')])),
          ...nearOnly(ringStones(F, q, g - 0.16, 17.02, DRESSED, { deep: 0.09, out: 0.16, k: 4 })), ...shaft(F, q + g / 2, 15.5, 17.05, 0.055, 0.17, DRESSED)];
      }),
    ];
  };
  return [
    ...range(BAYS.n).flatMap(bay),
    box(F, 0, F.length, 15.2, 15.45, -0.05, 0.2, DARK), ...archTable(F, 0.1, F.length - 0.1, 14.78, 0.52, DRESSED, { out: 0.13, top: 0.12 }), box(F, 0, F.length, 17.75, 18.0, -0.05, 0.22, DARK),
    ...range(6).flatMap((i): RoofPart[] => { const s = (i + 1) * P; return [
      F.solid([[s - 0.4, 13.4], [s + 0.4, 13.4], [s + 0.4, 14.3], [s, 14.75], [s - 0.4, 14.3]], -0.05, 0.42, STONE), ...nearOnly([F.solid(archOutline(s, 13.45, 0.36, 14.0, undefined, 5), 0.4, 0.44, '#3e3c37'), ...ringStones(F, s, 0.36, 14.0, DRESSED, { deep: 0.1, out: 0.5, k: 4, t0: 0.4 })]),
      F.solid([[s - 0.46, 13.35], [s + 0.46, 13.35], [s + 0.46, 13.55], [s - 0.46, 13.55]], -0.05, 0.8, DARK)]; }),
    ...range(6).flatMap((i) => [-0.78, 0.78].flatMap((d) => sash(L, (i + 0.5) * P + d + 0.02, 1.35, 1.02, 1.95, 2, 4))),
    box(L, -0.02, L.length, 4.3, 4.55, -0.05, 0.16, DARK),
    { type: 'crystal', colour: SLATE, corners: ([[10.5, 19.9, 4.5], [10.5, -4.8, 4.5], [8.85, 19.9, 4.5], [8.85, -4.8, 4.5], [8.85, 19.9, 5.85], [8.85, -4.8, 5.85]] as const).map(([u, v, y]) => { const [x, z] = uv(u, v); return [x, y, z] as const; }) },
  ];
}

function porch(): RoofPart[] {
  const F = wall([10.9, 23.9], [10.9, 19.9]), s = 2, spring = 2.35;
  return [
    ...[[0, 0.72], [3.28, 4]].map(([a, b]) => box(F, a!, b!, 0, 3.9, -0.05, 0.05, DRESSED)),
    ...ringStones(F, s, 1.75, spring, '#a3977f', { deep: 0.2, out: 0.06, k: 9 }), ...ringStones(F, s, 2.15, spring, DRESSED, { deep: 0.2, out: 0.15, k: 9 }), ...ringStones(F, s, 2.55, spring, '#a89c84', { deep: 0.26, out: 0.26, k: 11 }),
    ...nearOnly(range(13).map((i) => { const q = (Math.PI * (i + 0.5)) / 13, c = [s - 1.41 * Math.cos(q), spring + 1.41 * Math.sin(q)] as const; return F.solid(range(6).map((k): [number, number] => [c[0] + 0.1 * Math.cos(k * 1.047), c[1] + 0.1 * Math.sin(k * 1.047)]), 0.25, 0.31, '#9b907a'); })),
    ...[-1, 1].flatMap((d) => [...shaft(F, s + d * 0.98, 0.1, spring, 0.09, 0.12, DRESSED), ...shaft(F, s + d * 1.2, 0.1, spring, 0.09, 0.22, DRESSED), box(F, s + d * 1.1 - 0.35, s + d * 1.1 + 0.35, 0, 0.16, -0.05, 0.3, DRESSED)]),
    F.solid(archOutline(s, spring, 1.75, spring + 0.02, 0.86, 8), -0.05, 0.05, '#a3977f'), ...nearOnly([box(F, s - 0.86, s + 0.86, spring - 0.08, spring + 0.16, 0.04, 0.1, '#8a7f6b'), box(F, s - 0.03, s + 0.03, 0.05, spring - 0.1, 0.05, 0.1, OAK), ...[-0.45, 0.45].flatMap((d) => [0.2, 1.15].map((y) => box(F, s + d - 0.28, s + d + 0.28, y, y + 0.8, 0.05, 0.08, '#57392c')))]),
    box(F, s - 0.86, s + 0.86, 0.02, spring - 0.05, -0.05, 0.06, OAK),
    { type: 'gableRoof', outline: rect(8.9, 19.65, 11.2, 24.15).map((p) => uv(...p)), ridge: 'short', height: 1.75, overhang: 0.12, y: 3.9, colour: COPPER, gable: DRESSED },
    ...[0.35, 3.65].map((q) => box(F, q - 0.13, q + 0.13, 2.35, 2.72, 0.05, 0.3, '#d8cfae')),
    ...[25.7, 27.8].map((v) => block(rect(12.35, v - 0.06, 12.47, v + 0.06), 0, 2.5, '#22252b')), block(rect(12.37, 25.76, 12.45, 27.74), 0.55, 1.95, '#232a52'),
    ...nearOnly([...lettering(wall([12.45, 27.74], [12.45, 25.76]), 0.2, 1.42, 0.2, 'MCMURRICH', '#e6e7ea', { bold: 0.2, t: 0, deep: 0.03 })]),
  ];
}

function pavilions(): RoofPart[] {
  const S = wall([9.7, 31.5], [9.7, 24]), N = wall([9.7, BAYS.north], [9.7, -11.7]), E = wall([-11.3, 31.5], [9.7, 31.5]), WS = wall([-11.3, 24], [-11.3, 31.5]), WN = wall([-11.3, -11.7], [-11.3, BAYS.north]), NN = wall([9.7, -11.7], [-11.3, -11.7]);
  const face1 = (F: Face): RoofPart[] => { const s = F.length / 2; return [
    ...sash(F, s, 1.2, 1.45, 2.5, 3, 4), ...sash(F, s, 6, 1.3, 2.45), ...sash(F, s, 10.5, 1.2, 2.3), ...roundWindow(F, s, 14.4, 1.15, 2.2, SASH, GLASS, { bars: true }), ...ringStones(F, s, 1.15, 16.02, DARK, { deep: 0.3, out: 0.1, k: 7 }),
    box(F, 0, F.length, 9.6, 9.8, -0.05, 0.13, DARK)]; };
  const roof = (v0: number, v1: number): RoofPart => ({ type: 'gableRoof', outline: rect(-11.3, v0, 9.7, v1).map((p) => uv(...p)), ridge: 'long', height: 2.1, overhang: 0.1, y: 18.4, colour: METAL, gable: STONE });
  const rake = (F: Face): RoofPart[] => { const l = F.length, m = l / 2; return [[0, 18.35, m, 20.5], [l, 18.35, m, 20.5]].map(([a, y0, b, y1]) => F.solid([[a!, y0!], [b!, y1!], [b!, y1! + 0.2], [a!, y0! + 0.2]], -0.25, 0.14, COPPER)); };
  return [
    ...face1(S), ...face1(N), ...[S, N, WS, WN].flatMap(rake), roof(24, 31.5), roof(-11.7, BAYS.north),
    ...range(5).flatMap((i): RoofPart[] => { const s = 2.5 + i * 4; return [...sash(E, s, 1.2, 1.35, 2.4), ...sash(E, s, 6, 1.35, 2.5), ...roundWindow(E, s, 10.4, 1.5, 3.3, SASH, GLASS, { bars: true }), ...ringStones(E, s, 1.5, 12.95, DARK, { deep: 0.32, out: 0.1, k: 7 }), ...[-0.55, 0.55].flatMap((d) => sash(E, s + d, 15.4, 0.7, 1.4, 1, 3))]; }),
    box(E, 0, E.length, 14.7, 14.9, -0.05, 0.13, DARK), box(E, 0, E.length, 18.0, 18.42, -0.05, 0.16, DARK),
    ...[WS, WN].flatMap((F) => { const s = F.length / 2; return [...[0, 1, 2].flatMap((k) => [-0.85, 0.85].flatMap((d) => sash(F, s + d, 1.4 + k * 4.5, 1, 2.2))), ...sash(F, s, 14.9, 1.2, 1.7)]; }),
    ...[3.2, 17.8].flatMap((s) => [...sash(NN, s, 11.2, 1.1, 2.2), ...sash(NN, s, 14.9, 1.1, 1.7)]),
  ];
}

function back(): RoofPart[] {
  const F = wall([-11.3, BAYS.north], [-11.3, BAYS.south]), pair = (s: number, y: number, h: number): RoofPart[] => [-0.72, 0.72].flatMap((d) => sash(F, s + d, y, 1.15, h, 2, 4, DRESSED)), T = wall([-15.1, 19.8], [-15.1, 25.4], [-13, 22]);
  return [
    ...[2.6, 7.1, 11.6, 16.2, 20.6].flatMap((s, i) => [...pair(s, 1.4, 2.1), ...pair(s, 6, 2.3), ...(i < 3 ? [...arched(F, s, 10.5, 3, 11.9, 1.2, 3, 1, BRICK), ...nearOnly([box(F, s - 1.6, s + 1.6, 10.34, 10.5, -0.05, 0.13, DRESSED)])] : pair(s, 10.5, 2.3)), ...pair(s, 14.9, 1.8)]),
    box(F, 0, F.length, 18.0, 18.22, -0.05, 0.14, COPPER), box(T, 1.2, 4.4, 14.5, 14.9, -3, -0.3, CEMENT), squareWindow(T, 2.8, 2.6, 0.7, 10.5, 1, 6, SASH, GLASS),
  ];
}

function theatre(): RoofPart[] {
  const E = wall([8.9, -11.7], [8.9, -28.9], [0, -20]), W = wall([-8.6, -29.4], [-8.6, -11.7], [0, -20]), sides = APSE.slice(1).map((p, i) => wall(p, APSE[i]!, [0, -20])), D = sides[2]!, s = D.length / 2;
  return [
    ...sides.flatMap((F) => [box(F, -0.05, F.length + 0.05, 8.95, 9.2, -0.05, 0.16, DARK), box(F, -0.05, F.length + 0.05, 9.95, 10.25, -0.3, 0.1, DARK)]), ...[E, W].flatMap((F) => [box(F, 0, F.length, 8.95, 9.2, -0.05, 0.16, DARK), box(F, 0, F.length, 9.95, 10.25, -0.3, 0.1, DARK)]),
    { ...D.solid([[s - 1, 2.35], [s + 1, 2.35], [s + 1, 2.95], [s + 0.55, 3.25], [s - 0.55, 3.25], [s - 1, 2.95]], -0.05, 0.08, SASH), glass: GLASS, bands: range(4).map((i) => ({ from: D.at3(s - 0.75 + i * 0.5, 0.08, 2.42), to: D.at3(s - 0.75 + i * 0.5, 0.08, 3.25), width: 0.43 })) },
    box(D, s - 1, s + 1, 0.02, 2.33, -0.05, 0.07, '#7b8084'), ...ringStones(D, s, 2.05, 2.9, DRESSED, { deep: 0.32, out: 0.16, k: 7, rise: 0.42 }), ...[-1, 1].map((d) => box(D, s + d * 1.2 - 0.17, s + d * 1.2 + 0.17, 0, 2.95, -0.05, 0.14, DRESSED)),
    ...nearOnly([box(D, s - 0.03, s + 0.03, 0.02, 2.33, 0.06, 0.1, '#c2c5c6')]), ...[-0.5, 0.5].map((d) => squareWindow(D, s + d, 1.25, 0.5, 0.8, 1, 1, '#7b8084', GLASS, { out: 0.09 })),
    ...squareAt(sides[1]!), ...[E, W].flatMap((F) => [[4.4, 9.6], [9.2, 14]].map((_, i) => arched(F, 5 + i * 5.4, 4.1, 2.3, 6.9, 1.1, 3, 1, DRESSED)).flat()), ...[2.6, 5, 9.4, 11.6].flatMap((q) => sash(E, q, 1.2, 1, 1.8)),
    ...TURRETS.flatMap(([u, v]): RoofPart[] => [
      block(rect(u - 1.2, v - 1.2, u + 1.2, v + 1.2), 11.3, 0.22, DARK), block(rect(u - 0.8, v - 0.8, u + 0.8, v + 0.8), 11.5, 1.45, LOUVRE),
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => block(rect(u + a! * 0.82 - 0.15, v + b! * 0.82 - 0.15, u + a! * 0.82 + 0.15, v + b! * 0.82 + 0.15), 11.5, 1.45, COPPER)),
      ...nearOnly(range(5).flatMap((k) => [block(rect(u - 0.88, v - 0.88, u + 0.88, v + 0.88), 11.62 + k * 0.27, 0.09, COPPER)])),
      block(rect(u - 1.15, v - 1.15, u + 1.15, v + 1.15), 12.95, 0.14, COPPER), { type: 'wingRoof', outline: rect(u - 1.15, v - 1.15, u + 1.15, v + 1.15).map((p) => uv(...p)), shape: 'pyramid', height: 0.95, y: 13.09, colour: COPPER }]),
  ];
}
const squareAt = (F: Face): RoofPart[] => [squareWindow(F, F.length / 2, 1.9, 0.5, 1.1, 1, 1, '#6b4a33', GLASS)];

function roofs(): RoofPart[] {
  const teeth = range(5).flatMap((i): RoofPart[] => { const v = -4.6 + i * 3.7; return ([[-10.9, -1.7], [-0.3, 8.5]] as const).flatMap(([a, b]): RoofPart[] => [
    { type: 'crystal', colour: METAL, corners: ([[a, v, 18.2], [b, v, 18.2], [a, v + 3.7, 18.2], [b, v + 3.7, 18.2], [a, v + 1.1, 19.45], [b, v + 1.1, 19.45]] as const).map(([u, w, y]) => { const [x, z] = uv(u, w); return [x, y, z] as const; }) }]); });
  const F = wall([2, -16], [-5.7, -16], [0, -13]);
  return [
    ...teeth, block(rect(-1.7, -4.7, -0.3, 14.4), 18.2, 0.35, FLAT),
    block(rect(-9.6, 14.7, 0.5, 20.9), 21.6, 0.2, '#9a9e95'), block(rect(-6.35, 8.55, -3.05, 12.75), 21.3, 0.2, '#9a9e95'),
    { type: 'parapet', parts: [uv(2, 22)], height: 0.6, depth: 0.35, colour: DARK }, { type: 'cornice', parts: [uv(2, 22)], height: 0.12, overhang: 0.1, colour: COPPER },
    { type: 'gableRoof', outline: rect(-5.7, -16, 2, -11.7).map((p) => uv(...p)), ridge: 'short', height: 2.2, overhang: 0.12, y: 17.4, colour: METAL, gable: STONE }, box(F, 0, F.length, 16.9, 17.2, -0.05, 0.14, DARK),
    ...sash(F, F.length / 2, 12.2, 1.1, 2.2), block(rect(3, -26, 4.4, -13), 10.1, 0.8, '#b9bbb8'), block(rect(-3.4, -24, 0.4, -21.4), 10.1, 0.5, METAL),
  ];
}

function creeper(): RoofPart[] {
  const S = wall([9.7, 31.5], [9.7, 24]), F = wall([8.9, BAYS.south], [8.9, BAYS.north]), E = wall([-11.3, 31.5], [9.7, 31.5]), out: RoofPart[] = [], turned = ['#8a6a2c', '#75602c', '#5e5a2c', '#96602b', '#4f562c', '#6b6a33', '#a3752f'];
  const spread = (T: Face, t: number, s0: number, s1: number, y0: number, y1: number, cover: (s: number, y: number) => number): void => range(Math.floor((y1 - y0) / 0.34)).forEach((i) => range(Math.floor((s1 - s0) / 0.36)).forEach((j) => {
    const m = mix(i, j, s0), q = mix(j, i, y0 + 3), s = s0 + (j + 0.3 + 0.7 * m) * 0.36, y = y0 + (i + q) * 0.34, r = 0.27 + 0.14 * q, turn = m * 6.3;
    if (mix(j + 5, i, s0) > cover(s, y)) return;
    out.push({ type: 'crystal', colour: turned[Math.floor(q * 997) % turned.length]!, corners: [...range(3).map((k) => T.at3(s + r * Math.cos(turn + k * 2.094), t, y + r * Math.sin(turn + k * 2.094))), T.at3(s, t + 0.08, y - 0.05)] });
  }));
  const clear = (s: number, y: number): boolean => Math.abs(s - 3.75) > 1.05 || (y > 4 && y < 5.8) || (y > 8.8 && y < 10.3) || (y > 13 && y < 14.2);
  spread(S, 0.05, 0.1, 7.4, 0.4, 13.6, (s, y) => (clear(s, y) ? 0.95 - 0.05 * y + (s < 2.4 ? 0.25 : 0) - (y < 1.6 ? 0.4 : 0) : 0));
  spread(E, 0.05, 16.6, 20.9, 0.4, 11, (s, y) => (Math.abs(s - 18.5) < 0.95 ? 0 : 0.8 - 0.06 * y + 0.12 * (s - 19)));
  spread(F, 0.08, 0.2, 4, 5.9, 9.6, (s, y) => (Math.abs(s - 2.06) < 1.6 ? 0 : 0.8 - 0.12 * (y - 6)));
  return nearOnly(out);
}

export default {
  osm: 'w23433608',
  name: 'McMurrich Building',
  wall: STONE, roof: FLAT, trim: DRESSED, glass: GLASS,
  style: 'blank', surface: 'rough-stone', mortar: '#8f8a7e',
  wallColours: [
    { parts: [uv(...PIECES.range.at)], walls: [uv(-11.3, 9.6)], colour: BRICK }, { parts: [uv(...PIECES.penthouse.at)], colour: BRICK },
    { parts: [uv(...PIECES.lift.at)], colour: '#8a6652' }, { parts: [uv(...PIECES.tower.at)], colour: CEMENT },
  ],
  doors: [{ wall: uv(10.9, 21.9), width: 1.7, height: 2.3, shape: 'rect' }, { wall: uv(2.4, -31.2), width: 2, height: 2.35, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...pavilions(), ...back(), ...theatre(), ...roofs(), ...creeper()],
} satisfies BuildingProfile;
