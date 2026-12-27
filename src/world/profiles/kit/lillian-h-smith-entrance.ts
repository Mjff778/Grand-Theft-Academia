import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { GLYPHS } from './lettering.ts';
import { ab, across, ARCH, BODY, PICTURE, RECESS } from './lillian-h-smith-plan.ts';
import { ringStones, type Face } from './stonework.ts';

const VAULT = '#a6a79d', STONE = '#c3b8a2', MOULD = '#b3a78f', LETTER = '#6f6656', BRONZE = '#3d4744', BRONZE_LIT = '#4d5a55';
const SEGMENTS = 8;

const at = (u: number, d: number, y: number): CrystalPoint => { const p: LocalXZ = ab(BODY.mid - u, BODY.n + d); return [p[0], y, p[1]]; };

export function porch(brick: string): RoofPart[] {
  const { half, back, depth, doors } = RECESS, top = RECESS.porch / PICTURE, inner = across(doors);
  const arc = (r: number, i: number): [number, number] => { const q = (Math.PI * i) / SEGMENTS; return [-r * Math.cos(q), ARCH.spring + r * Math.sin(q)]; };
  const over = (i: number, r0: number, d0: number, r1: number, d1: number, y: number, colour: string): RoofPart => ({
    type: 'crystal', colour,
    corners: ([[r0, d0], [r1, d1]] as const).flatMap(([r, d]) => [i, i + 1].flatMap((k) => { const [u, v] = arc(r, k); return [at(u, d, v), at(u, d, y)]; })),
  });
  return [
    ...Array.from({ length: SEGMENTS }, (_, i) => over(i, ARCH.r, 0.02, ARCH.r - 0.12, 0.4, top - 0.12, brick)),
    ...Array.from({ length: SEGMENTS }, (_, i) => over(i, ARCH.r - 0.12, 0.4, inner, doors, top - 0.4, VAULT)),
    { type: 'block', outline: ([[-half, 0], [half, 0], [back, depth], [-back, depth]] as const).map(([u, d]) => ab(BODY.mid - u, BODY.n + d)), y: top - 0.32, height: 0.2, colour: STONE },
    { type: 'block', outline: ([[-half - 0.05, -0.12], [half + 0.05, -0.12], [half + 0.05, 0.35], [-half - 0.05, 0.35]] as const).map(([u, d]) => ab(BODY.mid - u, BODY.n + d)), y: top - 0.14, height: 0.16, colour: STONE },
  ];
}

export const archRings = (F: Face, s: number): RoofPart[] => [
  ...ringStones(F, s, 2 * ARCH.r, ARCH.spring, MOULD, { deep: 0.28, out: 0.2, k: 12 }),
  ...ringStones(F, s, 2 * ARCH.r + 0.56, ARCH.spring, STONE, { deep: 0.58, out: 0.1, k: 12 }),
  ...ringStones(F, s, 2 * ARCH.r + 1.72, ARCH.spring, MOULD, { deep: 0.36, out: 0.22, k: 12 }),
];
export function archText(F: Face, s: number, text: string, size: number, r: number): RoofPart[] {
  const step = (Math.PI * 0.68) / (text.length - 1), parts: RoofPart[] = [], h = size * 0.08;
  [...text].forEach((c, i) => {
    const glyph = GLYPHS[c];
    if (!glyph) return;
    const q = Math.PI * 0.34 - i * step, sin = Math.sin(q), cos = Math.cos(q);
    const put = (a: number, b: number): [number, number] => [s - (r + b) * sin + a * cos, ARCH.spring + (r + b) * cos + a * sin];
    for (const [u0, v0, u1, v1] of glyph.strokes) {
      const x0 = (u0 - glyph.w / 2) * size, x1 = (u1 - glyph.w / 2) * size, y0 = v0 * size, y1 = v1 * size, l = Math.hypot(x1 - x0, y1 - y0), dx = ((x1 - x0) / l) * h, dy = ((y1 - y0) / l) * h;
      parts.push(F.solid([put(x0 - dy, y0 + dx), put(x1 - dy, y1 + dx), put(x1 + dy, y1 - dx), put(x0 + dy, y0 - dx)], 0.08, 0.14, LETTER));
    }
  });
  return parts;
}

export function beast(F: Face, s: number, dir: 1 | -1, beak: boolean): RoofPart[] {
  const p = (u: number, t: number, y: number): CrystalPoint => F.at3(s + dir * u, 0.05 + t * 0.62, y);
  const hull = (pts: readonly (readonly [u: number, y: number, w: number])[], mid: number, colour = BRONZE): RoofPart =>
    ({ type: 'crystal', colour, corners: pts.flatMap(([u, y, w]) => [p(u, mid - w, y), p(u, mid + w, y)]) });
  const T = 0.55;
  return [
    { type: 'block', outline: [[-0.95, 0.05], [0.8, 0.05], [0.8, 0.62], [-0.95, 0.62]].map(([u, t]) => F.at(s + dir * u!, t!)), y: 0, height: 0.55, colour: STONE },
    hull([[-0.85, 0.55, 0.3], [-0.1, 0.55, 0.3], [-0.8, 0.95, 0.32], [-0.35, 1.25, 0.26], [0.0, 1.0, 0.28]], T),
    hull([[-0.55, 0.95, 0.22], [0.15, 0.85, 0.24], [0.35, 1.45, 0.26], [0.0, 1.85, 0.2], [0.3, 1.8, 0.2]], T, BRONZE_LIT),
    ...[-0.16, 0.16].map((d): RoofPart => ({ type: 'crystal', colour: BRONZE, corners: ([[0.2, 0.55], [0.42, 0.55], [0.12, 1.35], [0.36, 1.35]] as const).flatMap(([u, y]) => [p(u, T + d - 0.08, y), p(u, T + d + 0.08, y)]) })),
    ...[-0.16, 0.16].map((d): RoofPart => ({ type: 'crystal', colour: BRONZE, corners: ([[0.2, 0.55], [0.66, 0.55], [0.2, 0.68], [0.6, 0.64]] as const).flatMap(([u, y]) => [p(u, T + d - 0.1, y), p(u, T + d + 0.1, y)]) })),
    hull(beak ? [[0.02, 1.78, 0.14], [0.36, 1.72, 0.12], [0.1, 2.16, 0.14], [0.36, 2.12, 0.12], [0.62, 1.84, 0.03]] : [[0.02, 1.72, 0.16], [0.5, 1.74, 0.12], [0.08, 2.18, 0.16], [0.4, 2.14, 0.14], [0.54, 1.92, 0.1]], T, BRONZE_LIT),
    ...(beak ? [] : [hull([[-0.16, 1.5, 0.24], [0.2, 1.42, 0.26], [-0.14, 2.14, 0.22], [0.14, 2.28, 0.2]], T)]),
    ...Array.from({ length: 5 }, (_, i): RoofPart => {
      const q = 0.12 + i * 0.27, l = 1.62 - i * 0.17, sin = Math.sin(q), cos = Math.cos(q), t = 0.3 + 0.02 * i;
      return { type: 'crystal', colour: i % 2 ? BRONZE : BRONZE_LIT, corners: ([[0, -0.1], [0, 0.1], [l * 0.7, -0.17], [l * 0.7, 0.17], [l, 0]] as const).flatMap(([a, b]) => [t, t + 0.12].map((k) => p(-0.05 - a * sin + b * cos, k, 1.25 + a * cos + b * sin))) };
    }),
  ];
}
