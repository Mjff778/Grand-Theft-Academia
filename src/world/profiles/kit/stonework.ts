import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';


export interface Face extends WallFrame {
  solid(pts: readonly (readonly [s: number, y: number])[], t0: number, t1: number, colour: string): RoofPart & { type: 'crystal' };
}
export function face(left: LocalXZ, right: LocalXZ, inside: LocalXZ): Face {
  const F = wallFrame(left, right, inside), len = Math.hypot(right[0] - left[0], right[1] - left[1]);
  const ux = (right[0] - left[0]) / len, uz = (right[1] - left[1]) / len;
  let nx = uz, nz = -ux;
  if ((left[0] - inside[0]) * nx + (left[1] - inside[1]) * nz < 0) { nx = -nx; nz = -nz; }
  const at3 = (s: number, t: number, y: number): CrystalPoint => [left[0] + ux * s + nx * t, y, left[1] + uz * s + nz * t];
  return { ...F, at3, solid: (pts, t0, t1, colour) => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => at3(s, t, y))) }) };
}

export const archOutline = (s: number, y: number, w: number, spring: number, rise = w / 2, k = 6): [number, number][] => [
  ...Array.from({ length: k + 1 }, (_, i): [number, number] => { const q = (Math.PI * i) / k; return [s - (w / 2) * Math.cos(q), spring + rise * Math.sin(q)]; }),
  [s + w / 2, y], [s - w / 2, y],
];

export function ringStones(F: Face, s: number, w: number, y: number, colour: string, o: { deep?: number; out?: number; k?: number; rise?: number; t0?: number } = {}): RoofPart[] {
  const { deep = 0.25, out = 0.12, k = 6, rise = w / 2, t0 = -0.05 } = o, a = w / 2;
  const p = (g: number, q: number): [number, number] => [s - (a + g) * Math.cos(q), y + (rise + g) * Math.sin(q)];
  return Array.from({ length: k }, (_, i) => { const q0 = (Math.PI * i) / k, q1 = (Math.PI * (i + 1)) / k; return F.solid([p(0, q0), p(0, q1), p(deep, q1), p(deep, q0)], t0, out, colour); });
}

export function roundWindow(F: Face, s: number, y: number, w: number, h: number, frame: string, glass: string, o: { out?: number; bar?: number; k?: number; bars?: boolean; rail?: boolean } = {}): RoofPart[] {
  const { out = 0.1, bar = 0.07, k = 6, bars = false, rail = true } = o, spring = y + h - w / 2;
  return [
    { ...F.solid(archOutline(s, y, w, spring, w / 2, k), -0.05, out, frame), glass, bands: [{ from: F.at3(s, out, y + bar), to: F.at3(s, out, y + h), width: w - 2 * bar }] },
    ...nearOnly([
      ...ringStones(F, s, w - 2 * bar, spring, frame, { deep: bar, out: out + 0.07, k, t0: out - 0.03 }),
      ...(rail ? [F.solid([[s - w / 2, y + h * 0.46], [s + w / 2, y + h * 0.46], [s + w / 2, y + h * 0.46 + 0.07], [s - w / 2, y + h * 0.46 + 0.07]], out, out + 0.07, frame)] : []),
      ...(bars ? [F.solid([[s - 0.025, y], [s + 0.025, y], [s + 0.025, y + h - 0.05], [s - 0.025, y + h - 0.05]], out, out + 0.06, frame)] : []),
    ]),
  ];
}

export function squareWindow(F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, frame: string, glass: string, o: { out?: number; bar?: number } = {}): RoofPart {
  const { out = 0.1, bar = 0.06 } = o, pw = w / cols, ph = h / rows;
  return {
    ...F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + h], [s - w / 2, y + h]], -0.05, out, frame), glass,
    bands: Array.from({ length: cols * rows }, (_, i) => {
      const u = s - w / 2 + ((i % cols) + 0.5) * pw, v = y + Math.floor(i / cols) * ph;
      return { from: F.at3(u, out, v + bar / 2), to: F.at3(u, out, v + ph - bar / 2), width: pw - bar };
    }),
  };
}

export const shaft = (F: Face, s: number, y0: number, y1: number, r: number, out: number, colour: string): RoofPart[] => nearOnly([
  F.solid([[s - r, y0], [s + r, y0], [s + r, y1], [s - r, y1]], -0.05, out, colour),
  F.solid([[s - r * 1.5, y0], [s + r * 1.5, y0], [s + r * 1.5, y0 + 0.16], [s - r * 1.5, y0 + 0.16]], -0.05, out + 0.05, colour),
  F.solid([[s - r * 1.1, y1 - 0.26], [s + r * 1.1, y1 - 0.26], [s + r * 1.9, y1], [s - r * 1.9, y1]], -0.05, out + 0.07, colour),
]);

export function corbels(F: Face, s0: number, s1: number, y: number, h: number, w: number, out: number, gap: number, colour: string): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / gap));
  return nearOnly(Array.from({ length: n + 1 }, (_, i) => s0 + (i * (s1 - s0)) / n).map((s) => ({
    type: 'crystal' as const, colour,
    corners: [F.at3(s - w / 2, -0.05, y), F.at3(s + w / 2, -0.05, y), F.at3(s - w / 2, out * 0.45, y), F.at3(s + w / 2, out * 0.45, y),
      F.at3(s - w / 2, -0.05, y + h), F.at3(s + w / 2, -0.05, y + h), F.at3(s - w / 2, out, y + h), F.at3(s + w / 2, out, y + h), F.at3(s - w / 2, out, y + h * 0.55), F.at3(s + w / 2, out, y + h * 0.55)],
  })));
}

export function archTable(F: Face, s0: number, s1: number, y: number, gap: number, colour: string, o: { out?: number; deep?: number; top?: number } = {}): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / gap)), g = (s1 - s0) / n, { out = 0.14, deep = g * 0.2, top = 0.14 } = o, w = g - deep * 1.1;
  return nearOnly([
    ...Array.from({ length: n }, (_, i) => s0 + (i + 0.5) * g).flatMap((s) => ringStones(F, s, w, y, colour, { deep, out, k: 4 })),
    ...Array.from({ length: n + 1 }, (_, i) => s0 + i * g).map((s) => F.solid([[s - deep * 0.55, y - 0.22], [s + deep * 0.55, y - 0.22], [s + deep * 0.75, y + 0.02], [s - deep * 0.75, y + 0.02]], -0.05, out, colour)),
    F.solid([[s0, y + w / 2 + deep * 0.6], [s1, y + w / 2 + deep * 0.6], [s1, y + w / 2 + deep + top], [s0, y + w / 2 + deep + top]], -0.05, out + 0.02, colour),
  ]);
}

export const loft = (foot: readonly LocalXZ[], y0: number, head: readonly LocalXZ[], y1: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [...foot.map(([x, z]): CrystalPoint => [x, y0, z]), ...head.map(([x, z]): CrystalPoint => [x, y1, z])] });

export const circle = (c: LocalXZ, r: number, n: number, turn = 0): LocalXZ[] =>
  Array.from({ length: n }, (_, i): LocalXZ => [c[0] + r * Math.cos(turn + (2 * Math.PI * i) / n), c[1] + r * Math.sin(turn + (2 * Math.PI * i) / n)]);
