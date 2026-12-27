import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { WallFrame } from './wall-frame.ts';


export interface Field { s0: number; s1: number; y0: number; y1: number }

export function glazing(F: WallFrame, f: Field, cols: number, rows: number, frame: string, glass: string, opts: { out?: number; bar?: number; second?: string; dark?: (col: number, row: number) => boolean } = {}): RoofPart[] {
  const t = opts.out ?? 0.12, bar = opts.bar ?? 0.08, w = (f.s1 - f.s0) / cols, h = (f.y1 - f.y0) / rows;
  const box = (face: number, colour: string, pick: (c: number, r: number) => boolean): RoofPart[] => {
    const bands = Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as const).filter(([c, r]) => pick(c, r)).map(([c, r]) => {
      const s = f.s0 + (c + 0.5) * w, y = f.y0 + r * h;
      return { from: F.at3(s, face, y + bar / 2), to: F.at3(s, face, y + h - bar / 2), width: w - bar };
    });
    return bands.length === 0 ? [] : [{
      type: 'crystal', colour: frame, glass: colour, bands,
      corners: [f.y0, f.y1].flatMap((y) => [F.at3(f.s0, -0.06, y), F.at3(f.s1, -0.06, y), F.at3(f.s1, face, y), F.at3(f.s0, face, y)]),
    }];
  };
  const { second, dark } = opts;
  if (!second || !dark) return box(t, glass, () => true);
  return [...box(t, glass, (c, r) => !dark(c, r)), ...box(t - 0.03, second, dark)];
}

function exact(F: WallFrame): (s: number, t: number, y: number) => CrystalPoint {
  const a = F.at(0, 0), b = F.at(F.length, 0), n = F.at(0, 100), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const;
  const side = (n[0] - a[0]) * u[1] - (n[1] - a[1]) * u[0] > 0 ? 1 : -1;
  return (s, t, y) => [a[0] + u[0] * s + side * u[1] * t, y, a[1] + u[1] * s - side * u[0] * t];
}

const ARC = [-1, -0.4, 0.4, 1];

export function segmentWindow(F: WallFrame, s: number, w: number, y0: number, y1: number, rise: number, frame: string, glass: string, out = 0.07): RoofPart {
  const p = exact(F), head = ARC.map((q) => [s + (q * w) / 2, y1 + rise * (1 - q * q)] as const);
  return {
    type: 'crystal', colour: frame, glass,
    corners: [-0.05, out].flatMap((t) => [p(s - w / 2, t, y0), p(s + w / 2, t, y0), ...head.map(([x, y]) => p(x, t, y))]),
    bands: [{ from: p(s, out, y0 + 0.07), to: p(s, out, y1 + rise), width: w - 0.14 }],
  };
}

export function segmentHead(F: WallFrame, s: number, w: number, y1: number, rise: number, deep: number, colour: string, out = 0.14): RoofPart[] {
  const p = exact(F), q = ARC;
  return q.slice(1).map((b, i): RoofPart => ({
    type: 'crystal', colour,
    corners: [-0.05, out].flatMap((t) => [q[i]!, b].flatMap((v) => [0, deep].map((d) => p(s + (v * w) / 2, t, y1 + rise * (1 - v * v) + d)))),
  }));
}

export const quad = (at: (a: number, b: number) => LocalXZ, a0: number, a1: number, b0: number, b1: number): LocalXZ[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
