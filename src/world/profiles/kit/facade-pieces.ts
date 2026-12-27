import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import type { WallFrame } from './wall-frame.ts';


const DARK = '#23282b';

export function gridWindow(F: WallFrame, s: number, y: number, width: number, height: number, cols: number, rows: number, frame: string, glass: string, opts: { depth?: number; bar?: number } = {}): RoofPart[] {
  const d = opts.depth ?? 0.08, half = 0.035;
  return [
    F.window(s, y, width, height, frame, glass, { depth: d, bar: opts.bar ?? 0.08 }),
    ...Array.from({ length: cols - 1 }, (_, i) => s - width / 2 + ((i + 1) * width) / cols).map((x) => F.slab(x - half, x + half, 0, d + 0.07, y, height, frame)),
    ...Array.from({ length: rows - 1 }, (_, i) => y + ((i + 1) * height) / rows).map((v) => F.slab(s - width / 2, s + width / 2, 0, d + 0.07, v - half, 2 * half, frame)),
  ];
}

export function bayColumn(F: WallFrame, s: number, width: number, out: number, y0: number, y1: number, sills: number[], height: number, colour: string, glass: string, opts: { splay?: number; sides?: boolean } = {}): RoofPart {
  const splay = opts.splay ?? out * 0.8, w = width / 2, m = 0.07;
  const band = (s0: number, t0: number, s1: number, t1: number, y: number) => ({ from: F.at3(s0, t0, y), to: F.at3(s1, t1, y), width: height });
  return {
    type: 'crystal', colour, glass,
    corners: [y0, y1].flatMap((y) => [F.at3(s - w, -0.05, y), F.at3(s - w + splay, out, y), F.at3(s + w - splay, out, y), F.at3(s + w, -0.05, y)]),
    bands: sills.flatMap((sill) => {
      const y = sill + height / 2;
      return [
        band(s - w + splay + m, out, s + w - splay - m, out, y),
        ...(opts.sides ? [band(s - w + splay * 0.2, out * 0.2, s - w + splay * 0.85, out * 0.85, y), band(s + w - splay * 0.85, out * 0.85, s + w - splay * 0.2, out * 0.2, y)] : []),
      ];
    }),
  };
}

export function railing(F: WallFrame, s0: number, s1: number, out: number, y: number, height: number, colour: string, gap = 0.4): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / gap));
  return [
    F.slab(s0, s1, out - 0.06, out, y + height - 0.06, 0.06, colour), F.slab(s0, s1, out - 0.06, out, y + 0.04, 0.05, colour),
    ...Array.from({ length: n + 1 }, (_, i) => s0 + (i * (s1 - s0)) / n).map((s) => F.slab(s - 0.03, s + 0.03, out - 0.06, out, y, height, colour)),
  ];
}

export function roundBalcony(F: WallFrame, s0: number, s1: number, out: number, y: number, slab: string, rail: string): RoofPart[] {
  const c = (s0 + s1) / 2, r = (s1 - s0) / 2, n = 6;
  const arc = (grow: number) => Array.from({ length: n + 1 }, (_, i) => { const t = (Math.PI * i) / n; return F.at(c - (r + grow) * Math.cos(t), 0.02 + (out + grow) * Math.sin(t)); });
  return [
    { type: 'block', outline: arc(0), y: y - 0.22, height: 0.3, colour: slab },
    { type: 'block', outline: arc(-0.04), y: y + 0.2, height: 0.72, colour: rail },
  ];
}

export function precastGrid(F: WallFrame, columns: number, spacing: number, rib: number, y0: number, y1: number, ys: number[], beam: number, out: number, colour: string): RoofPart[] {
  const s0 = (F.length - columns * spacing) / 2;
  return [
    ...Array.from({ length: columns + 1 }, (_, i) => s0 + i * spacing).map((s) => F.slab(Math.max(0, s - rib / 2), Math.min(F.length, s + rib / 2), -0.05, out, y0, y1 - y0, colour)),
    ...ys.map((y) => F.slab(0, F.length, -0.05, out - 0.04, y, beam, colour)),
  ];
}

export const surround = (F: WallFrame, s0: number, s1: number, y0: number, y1: number, bar: number, out: number, colour: string): RoofPart[] => [
  F.slab(s0, s0 + bar, -0.02, out, y0, y1 - y0, colour), F.slab(s1 - bar, s1, -0.02, out, y0, y1 - y0, colour),
  F.slab(s0 + bar, s1 - bar, -0.02, out, y1 - bar, bar, colour), F.slab(s0 + bar, s1 - bar, -0.02, out, y0, bar, colour),
];

export const shade = (F: WallFrame, s0: number, s1: number, y0: number, y1: number, colour = DARK, out = 0.06): RoofPart => F.slab(s0, s1, -0.04, out, y0, y1 - y0, colour);

export function barrelCanopy(F: WallFrame, s: number, width: number, out: number, y: number, rise: number, colour: string): RoofPart {
  const n = 6, w = width / 2;
  return {
    type: 'crystal', colour,
    corners: [0.02, out].flatMap((t) => [F.at3(s - w, t, y - 0.35), F.at3(s + w, t, y - 0.35), ...Array.from({ length: n + 1 }, (_, i) => { const q = (Math.PI * i) / n; return F.at3(s - w * Math.cos(q), t, y + rise * Math.sin(q)); })]),
  };
}

export function fineNear(parts: readonly RoofPart[], size = 2): RoofPart[] {
  const fine = (p: RoofPart): boolean => {
    let points: (readonly number[])[];
    if (p.type === 'crystal' && !p.bands) points = p.corners;
    else if (p.type === 'block' && p.y !== undefined) points = p.outline.flatMap(([x, z]) => [[x, p.y!, z], [x, p.y! + p.height, z]]);
    else return false;
    const spans = [0, 1, 2].map((k) => Math.max(...points.map((q) => q[k]!)) - Math.min(...points.map((q) => q[k]!)));
    const flat = points.map((q) => [q[0]!, q[2]!] as const);
    let long = 0, dir: readonly [number, number] = [1, 0];
    for (const a of flat) for (const b of flat) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > long) { long = d; dir = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; } }
    const across = flat.map(([x, z]) => x * dir[1] - z * dir[0]), thick = Math.max(...across) - Math.min(...across);
    return Math.max(long, spans[1]!) <= size || (thick < 0.45 && spans[1]! < 0.45) || long < 0.45;
  };
  return [...parts.filter((p) => !fine(p)), ...nearOnly(parts.filter(fine))];
}
