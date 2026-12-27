import { convexHull, type CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { ab, at3, BEECH, CORNER, freeFace, HEDGE, LOWWALL, MIDDLE, PAD, rect, SIGN, SOUTH, type AB } from './sorbara-hall-plan.ts';
import { dice, IRON, LEDGE, range, type Pt } from './sorbara-hall-stone.ts';

const next = dice(913), YEW = ['#33432a', '#3b4c2e', '#2e3d27'], COPPERY = '#6f5138', LEAF = '#4b6233';
const parts: RoofPart[] = [];
const green: FleckFace[] = [], brown: FleckFace[] = [];
const hedge = (outline: readonly AB[], h: number, colour: string): RoofPart => {
  outline.forEach((p, i) => (colour === COPPERY ? brown : green).push({ left: ab(...outline[(i + 1) % outline.length]!), right: ab(...p), y0: 0.05, y1: h * 0.84 }));
  const n = outline.length, c: AB = [outline.reduce((s, p) => s + p[0], 0) / n, outline.reduce((s, p) => s + p[1], 0) / n];
  const inside = (d: number, y: number): CrystalPoint[] => outline.map(([a, b]) => { const l = Math.hypot(a - c[0], b - c[1]); return at3(a - ((a - c[0]) / l) * d, b - ((b - c[1]) / l) * d, y); });
  return { type: 'crystal', colour, corners: [...inside(0.06, 0), ...inside(0, h * 0.55), ...inside(0.06, h * 0.82), ...inside(0.2, h * 0.94), ...inside(0.45, h)] };
};
const bush = (a: number, b: number, r: number, h: number, colour: string): RoofPart => {
  const ring = (k: number, y: number): CrystalPoint[] => range(7).map((i) => { const g = (2 * Math.PI * (i + next() * 0.5)) / 7, q = r * k * (0.85 + next() * 0.3); return at3(a + q * Math.cos(g), b + q * Math.sin(g), y); });
  return { type: 'crystal', colour, corners: [...ring(0.75, 0), ...ring(1, h * 0.4), ...ring(0.62, h * 0.85), at3(a, b, h)] };
};
function fence(path: readonly AB[], h: number, o: { foot?: number; colour?: string; pitch?: number; post?: number } = {}): void {
  const { foot = 0, colour = IRON, pitch = 0.13, post = 2.2 } = o;
  path.slice(1).forEach((q, i) => {
    const p = path[i]!, F = freeFace(p, q), l = F.length, bar = (s0: number, s1: number, y0: number, y1: number, t: number): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -t, t, colour);
    parts.push(bar(0, l, foot + h - 0.16, foot + h - 0.11, 0.022), bar(0, l, foot + 0.12, foot + 0.165, 0.02));
    const n = Math.max(1, Math.round(l / post));
    parts.push(...nearOnly(range(n + 1).map((k) => bar((l * k) / n - 0.025, (l * k) / n + 0.025, 0, foot + h + 0.05, 0.026))));
    const face = (u: AB, v: AB): CrystalPoint[] => [at3(...u, foot + 0.05), at3(...v, foot + 0.05), at3(...v, foot + h), at3(...u, foot + h)];
    parts.push({ type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch, width: 0.022, out: 0.004, colour });
  });
}

parts.push(hedge(rect(27.65, 18.3, 28.75, 22), 0.95, YEW[0]!), hedge(rect(8.1, -32.2, 9.2, -28.7), 0.95, YEW[2]!));
parts.push(hedge(rect(0.3, 22.95, 3.4, 23.85), 0.75, YEW[1]!), hedge(rect(3.45, 22.95, 6.5, 23.85), 0.8, YEW[0]!));
for (const [a, b, r, h] of [[15.9, 23.7, 1.05, 1.5], [21.2, 23.6, 1.05, 1.4], [24.4, 23.25, 0.75, 1.15], [-13.4, 23.5, 0.85, 1.2], [-8.4, 23.5, 0.8, 1.05]] as const) parts.push(bush(a, b, r, h, YEW[Math.floor(next() * 3)]!));
for (const [a, b, r, h] of [[27.9, 13.2, 0.55, 1.1], [27.75, 12, 0.5, 0.9], [27.4, 10.4, 0.6, 1.3]] as const) parts.push(bush(a, b, r, h, YEW[1]!));
parts.push(hedge(rect(9.8, 8.6, 14.8, 9.5), 0.8, YEW[1]!), hedge(rect(20.6, 8.6, 25.9, 9.5), 0.8, YEW[0]!), hedge(rect(4.1, -3.4, 5, 1), 0.85, YEW[2]!), hedge(rect(4.1, -10.6, 5, -7.6), 0.85, YEW[1]!));
parts.push(hedge(rect(-11.8, -33.55, -5.3, -32.95), 0.7, YEW[1]!), hedge(rect(-4.6, -33.55, 6.9, -32.95), 0.7, YEW[0]!));
for (const [a, b, r, h] of [[-10.4, -1.9, 0.85, 1.4], [-10.6, -0.4, 0.8, 1.3], [-10.5, -9, 0.85, 1.35], [-10.5, -10.7, 0.8, 1.1], [-13.6, 9.4, 0.7, 0.7]] as const) parts.push(bush(a, b, r, h, LEAF));
parts.push(...nearOnly(range(64).map((): RoofPart => {
  const up = next() ** 1.3, side = next() < 0.62, d = next() * (1.9 - up * 1.3), y = 0.15 + up * 6.6, r = 0.16 + next() * 0.2, colour = [LEAF, '#54683a', '#40552f', '#5d7040'][Math.floor(next() * 4)]!;
  const p = (s: number, v: number, t: number): CrystalPoint => (side ? at3(MIDDLE.w - 0.12 - d - s, SOUTH.n - t, y + v) : at3(MIDDLE.w - t, SOUTH.n - 0.12 - d * 0.8 - s, y + v));
  return { type: 'crystal', colour, corners: [...range(6).map((k) => { const g = (k + next() * 0.6) * (Math.PI / 3), q = r * (0.7 + next() * 0.5); return p(q * Math.cos(g), Math.max(q * Math.sin(g), -y), 0.01); }), p(0, 0, 0.1), p(r * 0.4, r * 0.3, 0.09)] };
})));

const { w, e, n, s } = HEDGE, mid = (w + e) / 2;
parts.push(hedge(rect(w, n, mid - 0.02, s), 1.15, YEW[0]!), hedge(rect(mid + 0.02, n, e, s), 1.15, YEW[2]!));
const kerb = (p: AB, q: AB): void => { const F = freeFace(p, q); parts.push(...nearOnly([F.solid([[0, 0], [F.length, 0], [F.length, 0.16], [0, 0.16]], -0.09, 0.09, LEDGE)])); };
kerb([e + 0.35, n - 0.25], [w - 0.35, n - 0.25]); kerb([w - 0.35, n - 0.25], [w - 0.35, s]); kerb([e + 0.35, s], [e + 0.35, n - 0.25]);
fence([[w - 0.3, s + 0.35], [mid, s + 0.35], [e + 0.3, s + 0.35]], 1.15);
parts.push(hedge(BEECH, 1.8, COPPERY));
{
  const faces = BEECH.map((p, i): CrystalPoint[] => { const q = BEECH[(i + 1) % BEECH.length]!; return [at3(...q, 0.02), at3(...p, 0.02), at3(...p, 1.5), at3(...q, 1.5)]; });
  parts.push({ type: 'scoreLines', faces, dir: 'ribs', pitch: 0.11, width: 0.035, out: 0.015, colour: '#553d2b' }, { type: 'scoreLines', faces, dir: 'ribs', pitch: 0.173, width: 0.03, out: 0.03, colour: '#8a6a4a' });
}
parts.push(hedge(CORNER, 1.15, YEW[1]!));
{ const F = freeFace(LOWWALL.n, LOWWALL.s); parts.push(F.solid([[-0.1, 0.38], [F.length + 0.1, 0.38], [F.length + 0.1, 0.5], [-0.1, 0.5]], -0.22, 0.22, LEDGE)); }
fence([LOWWALL.n, LOWWALL.s], 1.1, { foot: 0.45 });

fence([[3.45, PAD.n - 0.3], [PAD.e + 0.3, PAD.n - 0.3], [PAD.e + 0.3, PAD.s + 0.3], [3.45, PAD.s + 0.3]], 2, { colour: '#4a4d4d', pitch: 0.11 });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: rect(a0, b0, a1, b1).flatMap(([a, b]) => [at3(a, b, y0), at3(a, b, y1)]) });
const fan = (a: number, b: number, r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: range(10).flatMap((i) => [y0, y1].map((y) => at3(a + r * Math.cos((Math.PI * i) / 5), b + r * Math.sin((Math.PI * i) / 5), y))) });
parts.push(box(5.4, -17.4, 8.4, -14.2, 0.3, 1.95, '#8f928e'), ...nearOnly([
  box(5.3, -17.5, 8.5, -14.1, 1.9, 2.02, '#a5a8a4'), box(5.5, -17.3, 8.3, -14.3, 0.1, 0.35, '#55585a'),
  ...[6.15, 7.65].flatMap((a) => [-16.6, -15].flatMap((b) => [fan(a, b, 0.62, 2, 2.1, '#7c807d'), fan(a, b, 0.52, 2.05, 2.115, '#26292b'), fan(a, b, 0.13, 2.08, 2.13, '#8f928e')])),
  ...range(6).map((i) => box(8.38, -17.2 + i * 0.52, 8.43, -16.85 + i * 0.52, 0.5, 1.8, '#5b5f5e')),
]));

{
  const F = freeFace(SIGN.s, SIGN.n), l = F.length, c = l / 2, half = 0.92, near: RoofPart[] = [], BLUE = '#3a4f8c', D = 0.11;
  const board = (d: number, y0: number, y1: number, rise: number): Pt[] => [[c - d, y0], [c + d, y0], [c + d, y1], [c + d * 0.55, y1 + rise * 0.72], [c, y1 + rise], [c - d * 0.55, y1 + rise * 0.72], [c - d, y1]];
  parts.push(F.solid(board(half + 0.05, 0.66, 1.85, 0.42), -D, D, '#2a2d30'), F.solid(board(half, 0.71, 1.82, 0.39), -D - 0.02, D + 0.02, '#d3d6d6'));
  for (const k of [-1, 1]) {
    const x = c + k * (half + 0.24), bar = (s0: number, s1: number, y0: number, y1: number, t = 0.02): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -t, t, IRON);
    parts.push(bar(x - 0.16, x - 0.12, 0, 1.8), bar(x + 0.12, x + 0.16, 0, 1.8));
    near.push(bar(x - 0.02, x + 0.02, 0.1, 1.7), ...[0.12, 0.62, 1.12, 1.62].map((y) => bar(x - 0.16, x + 0.16, y, y + 0.035)), ...[-0.14, 0.14].map((d) => F.solid([[x + d - 0.035, 1.8], [x + d + 0.035, 1.8], [x + d, 1.92]], -0.035, 0.035, IRON)));
  }
  near.push(F.solid([[c - half, 0.58], [c + half, 0.58], [c + half, 0.62], [c - half, 0.62]], -0.02, 0.02, IRON), F.solid([[c - half, 0.2], [c + half, 0.2], [c + half, 0.24], [c - half, 0.24]], -0.02, 0.02, IRON));
  for (const i of range(5)) { const x = c - half + 0.2 + i * 0.36, p = (g: number, r: number): Pt => [x + r * Math.cos(g), 0.41 + r * Math.sin(g)]; near.push(...range(6).map((k) => F.solid([p((k * Math.PI) / 3, 0.14), p(((k + 1) * Math.PI) / 3, 0.14), p(((k + 1) * Math.PI) / 3, 0.17), p((k * Math.PI) / 3, 0.17)], -0.015, 0.015, IRON))); }
  for (const G of [F, freeFace(SIGN.n, SIGN.s)]) {
    const put = (text: string, y: number, size: number, colour: string): void => { near.push(...lettering(G, c - textWidth(text, size) / 2, y, size, text, colour, { bold: 0.2, t: D, deep: 0.035 }).filter((p) => p.type === 'crystal' && convexHull(p.corners).length > 0)); };
    put('ST MICHAELS', 1.5, 0.17, BLUE); put('COLLEGE', 1.27, 0.17, BLUE); put('ST BASILS', 0.98, 0.15, BLUE);
    const rule = (d: number, y: number, h: number, colour: string): RoofPart => G.solid([[c - d, y], [c + d, y], [c + d, y + h], [c - d, y + h]], D, D + 0.028, colour);
    near.push(rule(0.8, 1.19, 0.022, BLUE), rule(0.42, 1.735, 0.03, '#8b95b0'), rule(0.55, 0.9, 0.03, '#8b95b0'), rule(0.4, 0.81, 0.03, '#8b95b0'), G.solid([[c - 0.1, 2.08], [c + 0.1, 2.08], [c + 0.1, 1.93], [c, 1.82], [c - 0.1, 1.93]], D, D + 0.03, BLUE));
  }
  parts.push(...nearOnly(near));
}
parts.push(...nearOnly([box(28.1, 14.35, 28.2, 14.6, 0, 1.45, '#dfe1dc'), box(28.09, 14.34, 28.21, 14.61, 1.15, 1.35, '#3f7a56')]));

export const GROUND: RoofPart[] = [
  ...parts, { type: 'flecks', faces: green, density: 14, size: 0.1, colours: ['#40523a', '#2a3820', '#465836', '#34452b'] },
  { type: 'flecks', faces: brown, density: 45, size: 0.12, colours: ['#7f5d40', '#5a4030', '#866646', '#644a35', '#74583e'] },
];
