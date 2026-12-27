import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { BandSpec, WindowAt } from '../../appearance/street-profile.ts';
import type { WallFrame } from './wall-frame.ts';


export const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));
export const brick = (shop: number, mortar: string, material: 'brick' | 'painted-brick' = 'brick'): BandSpec[] => [
  { to: shop, material, mortar, window: 'none' },
  { material, mortar, window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.6, firstSill: 0.9 },
];
export const shopDoor = (f: WallFrame, at: number, width: number, frame: string, head = 2.3): RoofPart[] => [
  f.slab(at - width / 2 + 0.05, at + width / 2 - 0.05, 0, 0.1, 0, 0.63, '#272b30'), f.slab(at - width / 2, at + width / 2, 0, 0.1, head - 0.02, 0.09, frame),
];
export const panels = (f: WallFrame, pieces: readonly (readonly [number, number, number, number])[], colour: string, out = 0.1): RoofPart[] =>
  pieces.map(([a, b, y0, y1]) => f.slab(a, b, 0, out, y0, y1 - y0, colour));
export function archRing(f: WallFrame, s: number, y: number, r: number, half: number, thick: number, colour: string, n = 5, out = 0.1): RoofPart[] {
  const end = Math.asin(Math.min(1, half / r));
  const point = (k: number, radius: number, t: number): CrystalPoint => {
    const a = -end + (2 * end * k) / n;
    return f.at3(s + radius * Math.sin(a), t, y + radius * Math.cos(a));
  };
  return Array.from({ length: n }, (_, k): RoofPart => ({
    type: 'crystal', colour, corners: [0, out].flatMap((t) => [point(k, r - thick, t), point(k + 1, r - thick, t), point(k + 1, r, t), point(k, r, t)]),
  }));
}
export const plate = (f: WallFrame, pts: readonly (readonly [number, number])[], colour: string, t1 = 0.12, t0 = 0): RoofPart =>
  ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => f.at3(s, t, y))) });
export const disc = (f: WallFrame, s: number, y: number, r: number, colour: string, t0 = 0.02, t1 = 0.14, squash = 1): RoofPart =>
  plate(f, Array.from({ length: 8 }, (_, k) => [s + r * Math.cos((k * Math.PI) / 4), y + squash * r * Math.sin((k * Math.PI) / 4)] as const), colour, t1, t0);
export const keystone = (f: WallFrame, s: number, y0: number, y1: number, half: number, colour: string, out = 0.2): RoofPart =>
  plate(f, [[s - half * 0.7, y0], [s + half * 0.7, y0], [s + half, y1], [s - half, y1]], colour, out);
export const teeth = (f: WallFrame, s0: number, s1: number, y: number, h: number, w: number, out: number, gap: number, colour: string): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / gap));
  return Array.from({ length: n + 1 }, (_, i) => s0 + (i * (s1 - s0)) / n).map((s) => f.slab(s - w / 2, s + w / 2, 0, out, y, h, colour));
};
export function mural(f: WallFrame, s0: number, s1: number, y1: number, ground: string, colours: readonly string[]): RoofPart[] {
  const n = Math.max(2, Math.round((s1 - s0) / (y1 * 0.3))), step = (s1 - s0) / n, parts: RoofPart[] = [f.slab(s0, s1, 0, 0.06, 0, y1, ground)];
  for (let i = 0; i < 3 * n; i++) {
    const row = i % 3, col = Math.floor(i / 3), k = ((i * 7) % 5) / 4, j = ((i * 11) % 7) / 6, w = step * (0.4 + 0.42 * k), h = y1 * (0.1 + 0.1 * j);
    const s = Math.min(s1 - w, Math.max(s0 + w, s0 + (col + 0.3 + 0.4 * j) * step)), y = y1 * (0.2 + 0.3 * row + 0.06 * (k - 0.5)), lean = (j - 0.5) * w;
    parts.push(plate(f, [[s - w, y - h * 0.4], [s - w * 0.3 - lean, y - h], [s + w * 0.8 - lean, y - h * 0.7], [s + w, y + h * 0.3], [s + w * 0.2 + lean, y + h], [s - w * 0.7 + lean, y + h * 0.8]].map(([u, v]) => [Math.min(s1, Math.max(s0, u!)), v!] as const), colours[(i * 5 + col * 2 + (i % 4)) % colours.length]!, 0.075 + 0.01 * (i % 5)));
  }
  return parts;
}
export function bareBricks(f: WallFrame, spots: readonly (readonly [number, number, number, number])[], colour: string): RoofPart {
  const L = 0.21, H = 0.075, faces: CrystalPoint[][] = [];
  spots.forEach(([s, y, w, h], k) => {
    for (let j = 0, rows = Math.ceil((2 * h) / H); j < rows; j++) for (let i = 0, n = Math.ceil((2 * w) / L); i < n; i++) {
      const u = -w + (i + (j % 2) / 2) * L, v = -h + j * H, far = Math.hypot((u + L / 2) / w, (v + H / 2) / h), chance = ((i * 37 + j * 61 + k * 23) % 17) / 17;
      if (far + chance * 0.75 > 1.15) continue;
      faces.push([f.at3(s + u, 0.04, y + v), f.at3(s + u + L, 0.04, y + v), f.at3(s + u + L, 0.04, y + v + H - 0.012), f.at3(s + u, 0.04, y + v + H - 0.012)]);
    }
  });
  return { type: 'scoreLines', faces, dir: 'ribs', pitch: 5, width: L - 0.02, out: 0.02, colour };
}
