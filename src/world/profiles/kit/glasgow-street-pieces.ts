import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, houseKit, LINING, nearOnly, painted, range, stroke, type Kit, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';

export interface Coat { colour: string; kind: WallSurface; line: string }
export function glasgow(house: House, look: Look) {
  const K = houseKit(house, look), { slab, hull, on } = K, OUT = 0.08;
  function skin(a0: number, a1: number, b: number, y0: number, y1: number, c: Coat, out = OUT): { S: Side; parts: RoofPart[] } {
    return { S: K.lift(K.front(a0, a1, b), out + 0.01), parts: [K.course([[a0, b], [a1, b]], y0, y1, out, c.colour, c.kind, c.line)] };
  }
  const round = (path: readonly AB[], y0: number, y1: number, c: Coat, out = 0.07): RoofPart => K.course(path, y0, y1, out, c.colour, c.kind, c.line);
  function framed(S: Side, p: number, q: number, y0: number, y1: number, trim: string, o: { d?: number; frame?: string; lights?: number; rail?: number; sill?: string | false } = {}): RoofPart[] {
    const d = o.d ?? 0.1; K.sash(S, p, q, y0, y1, { frame: o.frame ?? trim, lights: o.lights, rail: o.rail, sill: o.sill ?? false });
    return [on(S, p - d, q + d, y0 - d, y1 + d, 0.025, trim)];
  }
  function mansard(a0: number, a1: number, line: readonly (readonly [b: number, y: number])[], back: number, colour: string, rows: string, pitch = 0.19): RoofPart[] {
    return line.slice(1).flatMap(([b1, y1], i): RoofPart[] => { const [b0, y0] = line[i]!; return [hull(colour, ...[a0, a1].flatMap((a): P3[] => [[a, b0, y0], [a, b1, y1], [a, back, y0], [a, back, y1]])), K.slates([[[a0, b0, y0], [a1, b0, y0], [a1, b1, y1], [a0, b1, y1]]], pitch, rows)]; });
  }
  function dormer(c: number, w: number, b: number, back: number, y0: number, y1: number, peak: number, o: { cheek: string; trim: string; lid: string; frame: string; lights?: number; rail?: number; over?: number }): RoofPart[] {
    const s = w + 0.16, v = o.over ?? 0.07, S = K.lift(K.front(c - s, c + s, b), 0.02), h = s + v; K.sash(S, c - w, c + w, y0 + 0.14, y1 - 0.1, { frame: o.frame, lights: o.lights, rail: o.rail, sill: false });
    return [
      slab(c - s, back, c + s, b - 0.02, y0, y1, o.cheek), slab(c - s, b - 0.06, c + s, b, y0, y1, o.trim), slab(c - s - 0.06, b - 0.1, c + s + 0.06, b + 0.1, y0 - 0.03, y0 + 0.07, o.trim), hull(o.trim, [c - s, b, y1 - 0.02], [c + s, b, y1 - 0.02], [c, b, peak - 0.05], [c - s, back, y1 - 0.02], [c + s, back, y1 - 0.02], [c, back, peak - 0.05]),
      ...([-1, 1] as const).map((j) => hull(o.lid, [c + j * h, b + 0.1, y1 - 0.05], [c, b + 0.1, peak], [c + j * h, back, y1 - 0.05], [c, back, peak], [c + j * h, b + 0.1, y1 + 0.03], [c, b + 0.1, peak + 0.08], [c + j * h, back, y1 + 0.03], [c, back, peak + 0.08])),
    ];
  }
  const eaves = (a0: number, a1: number, wall: number, b: number, y: number, colour: string, lining = LINING): RoofPart[] => [slab(a0, wall - 0.02, a1, b - 0.02, y - 0.12, y - 0.07, lining), slab(a0, b - 0.05, a1, b, y - 0.22, y + 0.02, colour), K.gutter(a0, a1, b, y + 0.02, colour)];
  function awning(a0: number, a1: number, wall: number, b: number, low: number, high: number, o: { sheet: string; rib: string; hem?: number; edge?: string; posts?: readonly number[]; floor?: number; post?: string; thick?: number }): RoofPart[] {
    const t = o.thick ?? 0.05, n = Math.round((a1 - a0) / 0.3), hem = o.hem ?? 0;
    return [
      hull(o.sheet, ...[a0, a1].flatMap((a): P3[] => [[a, wall, high], [a, b, low], [a, wall, high + t], [a, b, low + t]])), K.slates([[[a0, b, low + t], [a1, b, low + t], [a1, wall, high + t], [a0, wall, high + t]]], (a1 - a0) / n, o.rib, { dir: 'ribs', width: 0.03 }), slab(a0, b - 0.04, a1, b + 0.03, low - 0.1, low + t + 0.02, o.edge ?? o.sheet),
      ...(hem ? [slab(a0, b - 0.05, a1, b, low - hem, low - 0.08, o.sheet), ...[a0, a1 - 0.05].map((a) => hull(o.sheet, [a, b - 0.02, low - hem], [a + 0.05, b - 0.02, low - hem], [a, wall, low - hem], [a + 0.05, wall, low - hem], [a, b - 0.02, low], [a + 0.05, b - 0.02, low], [a, wall, high], [a + 0.05, wall, high])), ...nearOnly(range(n * 2).map((i) => slab(a0 + (i * (a1 - a0)) / (n * 2) - 0.016, b - 0.03, a0 + (i * (a1 - a0)) / (n * 2) + 0.016, b + 0.012, low - hem, low - 0.08, o.rib)))] : []),
      ...(o.posts ?? []).map((a) => slab(a - 0.05, b - 0.16, a + 0.05, b - 0.06, o.floor ?? 0, low - (hem ? hem - 0.05 : 0.06), o.post ?? o.sheet)),
    ];
  }
  function tag(S: Side, from: number, y: number, size: number, lines: readonly (readonly [number, number, number, number])[], fill: string, rim: string): RoofPart[] {
    const s = S.s(from), at = ([u0, v0, u1, v1]: readonly [number, number, number, number], w: number, grow: number): Pt[] => stroke([s + u0 * size, y + v0 * size, s + u1 * size, y + v1 * size, w, w * 0.9], grow);
    return nearOnly([...painted(S.F, lines.map((l) => at(l, size * 0.24, size * 0.055)), rim, 0.012), ...painted(S.F, lines.map((l) => at(l, size * 0.24, 0)), fill, 0.02)]);
  }
  const foot = (a0: number, a1: number, b: number, colour = '#8f8c84'): RoofPart => slab(a0, b - 0.02, a1, b + 0.34, 0, 0.03, colour);
  const rail = (path: readonly P3[], h: number, colour: string, pitch = 0.15): RoofPart[] => K.fence(path, h, colour, { pitch, thick: 0.02 });
  const rows = (S: Side, at: readonly number[], sills: readonly number[], w = 0.42, h = 1.45, frame?: string): void => { for (const a of at) for (const y of sills) K.sash(S, a - w, a + w, y, y + h, frame ? { frame, sill: frame } : {}); };
  return { ...K, K, skin, round, framed, mansard, dormer, eaves, awning, tag, foot, rail, rows, bar };
}
export type Glasgow = ReturnType<typeof glasgow>;
export const shutBin = (K: Kit, a: number, b: number): RoofPart[] => nearOnly([K.slab(a - 0.12, b, a + 0.12, b + 0.12, 0.9, 1.3, '#8b8f8e'), K.slab(a - 0.03, b, a + 0.03, b + 0.06, 0.2, 0.95, '#8b8f8e')]);
