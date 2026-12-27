import type { RoofPart } from '../../appearance/profile.ts';
import type { StreetEntry } from '../../appearance/street-profile.ts';
import { bar, houseKit, nearOnly, painted, range, type Face, type Kit, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { panes, type Light } from './shop-walls.ts';

export const kitOf = (house: House, look: Look): Kit => houseKit(house, look);
export const plain = (mortar: string, material: 'brick' | 'painted-brick' | 'stucco' | 'stone' | 'panel' = 'brick'): StreetEntry['bands'] => [{ material, mortar, window: 'none' }];

export interface Around { head?: string; rise?: number; sill?: string; rail?: string; deep?: number }
export function lights(f: Face, list: readonly Light[], frame: string, glass: string, cols: number, o: Around = {}): RoofPart[] {
  const rise = o.rise ?? 0, deep = o.deep ?? 0.24, n = rise ? 4 : 1, over = (y: number, u: number): number => y + rise * (1 - (2 * u - 1) ** 2);
  return [
    panes(f, list, frame, glass, range(cols).map(() => 1)),
    ...(rise ? list.map(([c, w, , y]) => f.solid([[c - w / 2, y - 0.02], [c + w / 2, y - 0.02], ...range(5).map((i): Pt => [c + w / 2 - (w * i) / 4, over(y, 1 - i / 4)])], -0.03, 0.06, frame)) : []),
    ...nearOnly(list.flatMap(([c, w, y0, y1]): RoofPart[] => [
      ...(o.rail ? [bar(f, c - w / 2 + 0.03, c + w / 2 - 0.03, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.14, o.rail, 0)] : []), ...(o.sill ? [bar(f, c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.13, y0, 0.12, o.sill)] : []),
      ...(o.head ? range(n).map((i) => { const x = (u: number): number => c - w / 2 - 0.08 + (w + 0.16) * u, p = i / n, q = (i + 1) / n; return f.solid([[x(p), over(y1, p)], [x(q), over(y1, q)], [x(q), over(y1, q) + deep], [x(p), over(y1, p) + deep]], -0.03, 0.04, o.head!); }) : []),
    ])),
  ];
}
export const awning = (K: Kit, a0: number, a1: number, b0: number, b1: number, y1: number, y0: number, colour: string, drop = 0.18, edge = colour): RoofPart[] => [
  K.hull(colour, ...[a0, a1].flatMap((a): P3[] => [[a, b0, y1], [a, b0, y1 - 0.05], [a, b1, y0], [a, b1, y0 + 0.05]])), K.hull(edge, ...[a0, a1].flatMap((a): P3[] => [[a, b1 - 0.03, y0 + 0.04], [a, b1 + 0.02, y0 + 0.04], [a, b1 - 0.03, y0 - drop], [a, b1 + 0.02, y0 - drop]])),
];
export const gooseneck = (f: Face, s: number, y: number, colour: string): RoofPart[] => nearOnly([bar(f, s - 0.015, s + 0.015, y + 0.12, y + 0.16, 0.4, colour, 0), f.solid([[s - 0.13, y - 0.06], [s + 0.13, y - 0.06], [s + 0.04, y + 0.12], [s - 0.04, y + 0.12]], 0.24, 0.48, colour)]);
export const bulbs = (K: Kit, p: P3, q: P3, n: number, sag: number, colour = '#d9c9a0'): RoofPart[] => nearOnly(range(n).map((i) => { const u = (i + 0.5) / n, at = (k: 0 | 1 | 2): number => p[k] + (q[k] - p[k]) * u, y = at(2) - sag * (1 - (2 * u - 1) ** 2); return K.hull(colour, [at(0) - 0.05, at(1), y], [at(0) + 0.05, at(1), y], [at(0), at(1) - 0.05, y], [at(0), at(1) + 0.05, y], [at(0), at(1), y - 0.09], [at(0), at(1), y + 0.06]); }));
export function planks(K: Kit, path: readonly (readonly [a: number, b: number])[], h: number, n: number, colour: string, gap: string): RoofPart[] {
  return path.slice(1).flatMap((q, i): RoofPart[] => {
    const S = K.side(path[i]!, q), L = S.F.length, step = (h - 0.06) / n;
    return [bar(S.F, 0, L, 0.06, h, 0.03, colour, -0.03), ...painted(S.F, range(n - 1).map((j): Pt[] => [[0.02, 0.06 + step * (j + 1) - 0.025], [L - 0.02, 0.06 + step * (j + 1) - 0.025], [L - 0.02, 0.06 + step * (j + 1) + 0.025], [0.02, 0.06 + step * (j + 1) + 0.025]]), gap, 0.036), ...nearOnly([bar(S.F, -0.02, L + 0.02, h, h + 0.05, 0.07, colour, -0.07)])];
  });
}
export const crest = (f: Face, s0: number, s1: number, y0: number, y1: number, colour: string, mortar: string, cap: string, kind: 'brick' | 'stucco' | 'painted-brick' | 'stone' | 'panel' = 'brick', thick = 0.3): RoofPart[] => [
  { type: 'wallCourse', path: [f.at(s0, 0.01), f.at(s1, 0.01)], y: y0, height: y1 - y0, depth: thick, colour, surface: kind, mortar, closed: true }, f.slab(s0 - 0.03, s1 + 0.03, -thick - 0.02, 0.05, y1, 0.07, cap),
];
export const tar = (K: Kit, a0: number, b0: number, a1: number, b1: number, y: number, deck: string, rim: string, h = 0.2): RoofPart[] => [
  K.slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1 - 0.1, y - 0.02, y + 0.05, deck), ...([[a0, b0, a1, b0 + 0.2], [a0, b1 - 0.2, a1, b1], [a0, b0 + 0.2, a0 + 0.2, b1 - 0.2], [a1 - 0.2, b0 + 0.2, a1, b1 - 0.2]] as const).map(([p, q, r, t]) => K.slab(p, q, r, t, y - 0.02, y + h, rim)),
];
export const backs = (S: Side, list: readonly Light[], frame: string, glass: string, sill: string, door?: readonly [s: number, colour: string]): RoofPart[] => [...lights(S.F, list, frame, glass, 1, { sill }), ...(door ? [S.F.slab(door[0] - 0.45, door[0] + 0.45, 0, 0.08, 0.05, 2.1, door[1])] : [])];
export const porthole = (f: Face, s: number, y: number, r: number, frame: string, glass: string): RoofPart[] => [{ ...f.solid(range(12).map((i): Pt => [s + r * Math.cos((i * Math.PI) / 6), y + r * Math.sin((i * Math.PI) / 6)]), -0.05, 0.06, glass) }, ...range(12).map((i) => { const p = (k: number, j: number): Pt => [s + k * Math.cos((j * Math.PI) / 6), y + k * Math.sin((j * Math.PI) / 6)]; return f.solid([p(r, i), p(r, i + 1), p(r + 0.08, i + 1), p(r + 0.08, i)], -0.03, 0.09, frame); })];
