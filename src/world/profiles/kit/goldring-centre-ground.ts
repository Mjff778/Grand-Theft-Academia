import type { RoofPart } from '../../appearance/profile.ts';
import { PANEL } from './goldring-centre-box.ts';
import {
  at, BAR, BENCH, BENCHES, box, LANE_BENCH, LANE_BENCHES, LANE_WELL, LANE_WELLS, LEN, north, NOTCH, p3, range, ROOF, ROOF_N, slab, STRIP, strut, WALL, WELL, WELLS, WIDE, type DS, type Solid,
} from './goldring-centre-plan.ts';
import { face } from './stonework.ts';
import { nearOnly } from './near-only.ts';

export const SEDUM = '#605e4e';
const GRAVEL = '#bdb7aa', FELT = '#cbc8c0', COPING = '#c9c7c0', GREY = '#8d9294', PLANT = '#6d6f45';
const CONCRETE = '#b3aea6', RAILGLASS = '#7b898b', STEEL = '#a4a9ab', WELLDARK = '#25282a';

const coping = (d0: number, s0: number, d1: number, s1: number, y: number): RoofPart => box(Math.min(d0, d1), Math.min(s0, s1), Math.max(d0, d1), Math.max(s0, s1), y - 0.5, y + 0.12, COPING);
const vent = (d: number, s: number, y: number, w: number, h: number): RoofPart => box(d - w / 2, s - w / 2, d + w / 2, s + w / 2, y - 0.3, y + h, FELT);

export const roofs = (): RoofPart[] => {
  const e = 0.62, w = WIDE - 0.62, c = 0.38, r = ROOF;
  return [
    box(0.31, 0.31, 2.7, BAR.le - 0.02, r - 1.2, r, SEDUM), box(2.6, 0.31, NOTCH.d0, 1.1, r - 1.2, r, SEDUM), box(NOTCH.d1, 0.31, WIDE - 0.31, 1.1, r - 1.2, r, SEDUM), box(WIDE - 2.7, 1, WIDE - 0.31, BAR.lw - 0.02, r - 1.2, r, SEDUM),
    coping(e, 0.6, NOTCH.d0, 0.6 + c, r), coping(NOTCH.d1, 0.6, w, 0.6 + c, r), coping(e, 0.6, e + c, BAR.le, r), coping(w - c, 0.6, w, BAR.lw, r), coping(e, BAR.le - c, BAR.e + c, BAR.le, r), coping(BAR.w - c, BAR.lw - c, w, BAR.lw, r),
    coping(BAR.e, BAR.le, BAR.e + c, BAR.sed, r), coping(BAR.w - c, BAR.lw, BAR.w, BAR.sed, r), coping(BAR.e, BAR.sed - c, BAR.w, BAR.sed, r),
    coping(NOTCH.d0 - c, 0.6, NOTCH.d0, NOTCH.s + c, r), coping(NOTCH.d1, 0.6, NOTCH.d1 + c, NOTCH.s + c, r), coping(NOTCH.d0, NOTCH.s, NOTCH.d1, NOTCH.s + c, r),
    box(BAR.e, BAR.sed, BAR.w, BAR.n, ROOF_N - 1.2, ROOF_N + 0.06, FELT),
    box(0.31, BAR.le, BAR.e, LEN - 0.15, STRIP - 1.5, STRIP + 0.07, GRAVEL), slab([[BAR.w, BAR.lw], [WIDE - 0.31, BAR.lw], [WIDE - 0.31, north(WIDE) - 0.1], [BAR.w, north(BAR.w) - 0.1]], STRIP - 1.5, STRIP + 0.07, GRAVEL),
    slab([[BAR.e, BAR.n], [BAR.w, BAR.n], [BAR.w, north(BAR.w) - 0.1], [BAR.e, north(BAR.e) - 0.1]], STRIP - 1.5, STRIP + 0.07, FELT),
    box(0.45, BAR.le + 0.2, 1.35, LEN - 1.5, STRIP - 0.4, STRIP + 0.2, PLANT), box(WIDE - 1.6, BAR.lw + 0.2, WIDE - 0.45, LEN - 1.5, STRIP - 0.4, STRIP + 0.2, PLANT),
    box(13.9, 49.2, 19.4, 52.5, ROOF_N, ROOF_N + 2.6, GREY), box(14.4, 49.7, 18.9, 52, ROOF_N + 2.6, ROOF_N + 3.1, PANEL), box(24, 51.4, 25.6, 60, STRIP, ROOF_N + 0.75, '#4b5355'), box(13.8, 60.6, 19.1, 62.4, STRIP, STRIP + 1.9, GREY),
    ...nearOnly([
      box(12.6, 52.5, 13.4, 60.5, ROOF_N + 0.3, ROOF_N + 0.9, GREY), box(9.2, 57.2, 13.4, 58, ROOF_N + 0.3, ROOF_N + 0.9, GREY),
      ...range(16).map((i) => box(24, 51.6 + i * 0.53, 25.6, 51.75 + i * 0.53, ROOF_N + 0.7, ROOF_N + 0.82, GREY)),
      ...([[17.5, 40], [23.2, 36.5], [12.6, 34.6], [8.6, 32], [19.6, 27.8], [9.9, 26.4], [16.2, 24.9], [8.7, 22.5], [21.2, 20.8], [13.9, 19.6], [5.8, 12.4], [18.7, 10.2], [11.5, 8.4], [4.3, 6.8], [25.8, 9.2], [21, 6.2], [28.9, 14.1]] as const).map(([d, s], i) => vent(d, s, r, i % 4 === 0 ? 0.8 : 0.45, i % 4 === 0 ? 0.45 : 0.3)),
      ...range(38).map((i): Solid => { const lane = i % 2 === 1, s = 16.5 + i * 1.28 + (lane ? 4 : 0), d = lane ? WIDE - 1 : 0.9, h = 0.3 + ((i * 7) % 5) * 0.09, w0 = 0.2 + ((i * 3) % 4) * 0.06; return { type: 'crystal', colour: i % 3 ? '#59603a' : '#7a7446', corners: [...[[-w0, -w0], [w0, -w0], [w0, w0], [-w0, w0]].map(([a, b]) => p3(d + a!, Math.min(s, LEN - 2) + b!, STRIP + 0.15)), p3(d - 0.06, Math.min(s, LEN - 2) + 0.08, STRIP + 0.2 + h), p3(d + 0.1, Math.min(s, LEN - 2) - 0.05, STRIP + 0.1 + h)] }; }),
    ]),
  ];
};

function stairwell(d0: number, d1: number, s0: number, s1: number, flip: boolean): RoofPart[] {
  const mid = (d0 + d1) / 2, lo = Math.min(d0, d1), hi = Math.max(d0, d1), H = 1.07;
  const rail = (a: DS, b: DS): RoofPart[] => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.45)), q = (f: number): readonly [number, number] => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    return [
      strut([a[0], a[1], 0.11], [b[0], b[1], 0.11], 0.075, RAILGLASS), strut([a[0], a[1], H], [b[0], b[1], H], 0.06, STEEL),
      ...nearOnly([...[0, ...range(n - 1).map((i) => (i + 1) / n)].map((f) => { const [d, s] = q(f); return strut([d, s, 0], [d, s, H], 0.036, RAILGLASS); }), strut([a[0], a[1], 0.62], [b[0], b[1], 0.62], 0.02, RAILGLASS)]),
    ];
  };
  const T0 = 0.105, steps = range(12), run = 0.42;
  const flight = (a: number, b: number, fromNorth: boolean): Solid[] => steps.map((i) => {
    const g = Math.round(168 - i * 11.5), colour = `#${[g, g - 3, g - 8].map((v) => Math.max(30, v).toString(16).padStart(2, '0')).join('')}`;
    const u = 0.15 + i * run, p = fromNorth ? s1 - u - run + 0.05 : s0 + u, h = T0 + 0.05 - i * 0.002;
    return { type: 'crystal', colour, corners: [T0 - 0.05, h].flatMap((y) => [p3(a, p, y), p3(b, p, y), p3(b, p + run - 0.06, y), p3(a, p + run - 0.06, y)]) };
  });
  const wall = (s: number, dir: number, d: number): Solid[] => [
    { type: 'crystal', colour: '#c3c6c6', corners: [-0.17, 0.17].flatMap((o) => [p3(d + o, s, 0), p3(d + o, s, 1.02), p3(d + o, s + dir * 0.5, 1.02), p3(d + o, s + dir * 2.2, 0.1), p3(d + o, s + dir * 2.2, 0)]) },
  ];
  return [
    box(lo + 0.02, s0 + 0.02, hi - 0.02, s1 - 0.02, 0, T0, WELLDARK),
    ...nearOnly([...flight(lo + 0.1, mid - 0.2, flip), ...flight(mid + 0.2, hi - 0.1, !flip)]),
    ...wall(s0 + 0.05, 1, mid), ...wall(s1 - 0.05, -1, mid),
    ...rail([lo, s0], [lo, s1]), ...rail([hi, s0], [hi, s1]), ...rail([lo, s0], [hi, s0]), ...rail([lo, s1], [hi, s1]),
    ...nearOnly([strut([mid - 0.28, s0 + 0.3, 0.98], [mid - 0.28, s0 + 1.9, 0.35], 0.05, STEEL), strut([mid + 0.28, s1 - 0.3, 0.98], [mid + 0.28, s1 - 1.9, 0.35], 0.05, STEEL)]),
  ];
}
const bench = (d0: number, s0: number, d1: number, s1: number, joints: readonly (readonly [number, number, number, number])[]): RoofPart[] => {
  const o = 0.1;
  return [box(Math.min(d0, d1) - o, s0 - o, Math.max(d0, d1) + o, s1 + o, 0, 0.46, CONCRETE), ...nearOnly(joints.map(([a, b, c, d]) => box(a, b, c, d, 0.02, 0.475, '#8f8b84')))];
};

const SIGN = { d: -3.25, s0: -2.35, s1: -1.55, h: 3.05 } as const;
const signFace = face(at(SIGN.d - 0.09, SIGN.s0), at(SIGN.d - 0.09, SIGN.s1), at(5, 5));
const sign = (): RoofPart[] => [
  box(SIGN.d - 0.09, SIGN.s0, SIGN.d + 0.09, SIGN.s1, 0, SIGN.h, '#2a2d31'),
  ...nearOnly(([[2.62, 0.055, [0.27, 0.23]], [2.52, 0.035, [0.09, 0.13, 0.28, 0.14]], [2.24, 0.035, [0.14, 0.16, 0.13, 0.15]]] as const).flatMap(([y, h, words]) => {
    let s = 0.09;
    return words.map((w) => { const from = s; s += w + 0.03; return signFace.solid([[from, y], [from + w, y], [from + w, y + h], [from, y + h]], -0.02, 0.025, '#b9bebf'); });
  })),
];

export const grounds = (): RoofPart[] => [
  ...WELLS.flatMap(([a, b], i) => stairwell(WELL[0], WELL[1], a, b, i < 2)), ...LANE_WELLS.flatMap(([a, b], i) => stairwell(LANE_WELL[0], LANE_WELL[1], a, b, i === 0)),
  ...BENCHES.flatMap(([a, b]) => bench(BENCH[0], a, BENCH[1], b, [1, 2].map((i) => { const s = a + ((b - a) * i) / 3; return [BENCH[1] - 0.11, s - 0.015, BENCH[0] + 0.11, s + 0.015] as const; }))),
  ...LANE_BENCHES.flatMap((s) => bench(LANE_BENCH[0], s, LANE_BENCH[1], s + 0.85, [[(LANE_BENCH[0] + LANE_BENCH[1]) / 2 - 0.015, s - 0.11, (LANE_BENCH[0] + LANE_BENCH[1]) / 2 + 0.015, s + 0.96]])),
  ...LANE_BENCHES.filter((_, i) => i % 2 === 0).map((s) => box(LANE_BENCH[0] + 0.1, s + 0.98, LANE_BENCH[1] - 0.1, s + 1.98, 0, 0.09, '#5b5a3a')),
  ...nearOnly(LANE_BENCHES.filter((_, i) => i % 2 === 0).flatMap((s, j) => range(9).map((i): Solid => {
    const d = LANE_BENCH[0] + 0.3 + i * 0.3, z = s + 1.3 + ((i * 5 + j * 3) % 4) * 0.12, w = 0.14 + ((i + j) % 3) * 0.04, h = 0.22 + ((i * 3 + j) % 4) * 0.06;
    return { type: 'crystal', colour: (i + j) % 3 ? '#56693a' : '#6f7a45', corners: [p3(d - w, z - w, 0.05), p3(d + w, z - w, 0.05), p3(d + w, z + w, 0.05), p3(d - w, z + w, 0.05), p3(d - 0.07, z + 0.05, h), p3(d + 0.08, z - 0.06, h - 0.05)] };
  }))),
  box(-5.5, 32.2, -2.7, 34.8, -0.1, 0.025, '#4c5052'),
  box(WALL.e, WALL.s0 - 0.05, WALL.w + 0.05, WALL.s1 + 0.05, 0, WALL.top, CONCRETE), box(WALL.end[2] - 0.05, WALL.end[1] - 0.05, WALL.end[0] + 0.05, WALL.end[3] + 0.05, 0, WALL.top + 0.02, CONCRETE),
  ...nearOnly([box(WALL.end[2] - 0.09, -0.85, WALL.end[2], -0.4, 0.17, 0.38, '#5d6163')]),
  ...sign(),
];
