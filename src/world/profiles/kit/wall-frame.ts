import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';

export interface WallFrame {
  length: number;
  at(s: number, t: number): LocalXZ;
  at3(s: number, t: number, y: number): CrystalPoint;
  rect(s0: number, s1: number, t0: number, t1: number): LocalXZ[];
  slab(s0: number, s1: number, t0: number, t1: number, y: number, height: number, colour: string): RoofPart;
  window(s: number, y: number, width: number, height: number, frame: string, glass: string, opts?: { depth?: number; bar?: number }): RoofPart;
  steps(s: number, width: number, height: number, n: number, run: number, colour: string): RoofPart[];
}

const r2 = (n: number) => +n.toFixed(2);

export function wallFrame(left: LocalXZ, right: LocalXZ, inside: LocalXZ): WallFrame {
  const length = Math.hypot(right[0] - left[0], right[1] - left[1]);
  const u: [number, number] = [(right[0] - left[0]) / length, (right[1] - left[1]) / length];
  let n: [number, number] = [u[1], -u[0]];
  if ((left[0] - inside[0]) * n[0] + (left[1] - inside[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const at = (s: number, t: number): LocalXZ => [r2(left[0] + u[0] * s + n[0] * t), r2(left[1] + u[1] * s + n[1] * t)];
  const at3 = (s: number, t: number, y: number): CrystalPoint => { const p = at(s, t); return [p[0], r2(y), p[1]]; };
  const rect = (s0: number, s1: number, t0: number, t1: number): LocalXZ[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
  const slab = (s0: number, s1: number, t0: number, t1: number, y: number, height: number, colour: string): RoofPart =>
    ({ type: 'block', outline: rect(s0, s1, t0, t1), y: r2(y), height: r2(height), colour });
  const window = (s: number, y: number, width: number, height: number, frame: string, glass: string, opts: { depth?: number; bar?: number } = {}): RoofPart => {
    const d = opts.depth ?? 0.08, bar = opts.bar ?? 0.08, w = width / 2;
    return {
      type: 'crystal', colour: frame, glass,
      corners: [y, y + height].flatMap((yy) => [at3(s - w, -0.02, yy), at3(s + w, -0.02, yy), at3(s + w, d, yy), at3(s - w, d, yy)]),
      bands: [{ from: at3(s, d, y + bar), to: at3(s, d, y + height - bar), width: r2(width - 2 * bar) }],
    };
  };
  const steps = (s: number, width: number, height: number, n: number, run: number, colour: string): RoofPart[] =>
    Array.from({ length: n }, (_, k) => slab(s - width / 2, s + width / 2, 0.02 + (k * run) / n, 0.02 + ((k + 1) * run) / n, 0, height * (1 - k / n), colour));
  return { length, at, at3, rect, slab, window, steps };
}
