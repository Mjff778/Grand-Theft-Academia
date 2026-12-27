import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { WallFrame } from './wall-frame.ts';


export interface Hole { at: number; width: number; y0: number; y1: number }
export const holes = (ats: number[], width: number, height: number, sill: number): Hole[] =>
  ats.map((at) => ({ at, width: width + 0.16, y0: sill - 0.08, y1: sill + height + 0.08 }));

export function panel(F: WallFrame, from: number, to: number, y0: number, y1: number, colour: string, open: Hole[] = [], out = 0.025): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(F.slab(u, h.at - h.width / 2, -0.04, out, v0, v1 - v0, colour));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(F.slab(u, to, -0.04, out, v0, v1 - v0, colour));
  }
  return pieces;
}

export function arch(F: WallFrame, s: number, w: number, y: number, rise: number, ring: string, fill?: string, opts: { deep?: number; out?: number; k?: number } = {}): RoofPart[] {
  const { deep = 0.25, out: t1 = 0.07, k = 6 } = opts, a = w / 2, parts: RoofPart[] = [];
  const pt = (grow: number, q: number, t: number): CrystalPoint => F.at3(s - (a + grow) * Math.cos(q), t, y + (rise + grow) * Math.sin(q));
  for (let i = 0; i < k; i++) {
    const q0 = (Math.PI * i) / k, q1 = (Math.PI * (i + 1)) / k;
    parts.push({ type: 'crystal', colour: ring, corners: [0, t1].flatMap((t) => [pt(0, q0, t), pt(0, q1, t), pt(deep, q1, t), pt(deep, q0, t)]) });
  }
  if (fill) parts.push({ type: 'crystal', colour: fill, corners: [-0.02, t1 - 0.03].flatMap((t) => Array.from({ length: k + 1 }, (_, i) => pt(0, (Math.PI * i) / k, t))) });
  return parts;
}
