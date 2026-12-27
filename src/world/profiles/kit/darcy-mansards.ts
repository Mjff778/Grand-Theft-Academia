import type { RoofPart } from '../../appearance/profile.ts';
import { dormer } from './baldwin-north-gables.ts';
import { nearOnly, range, type Kit, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Skin, Tiles } from './huron-gabled.ts';
import type { WestHouse } from './mccaul-west-pieces.ts';

export interface Steep { a0: number; a1: number;  b: number; y0: number; y1: number;  set: number;  in0?: number; in1?: number;  back: number }
export function steep(K: Kit, s: Steep, t: Tiles, trim: string, o: { out?: number; box?: number; cap?: string } = {}): RoofPart[] {
  const out = o.out ?? 0.3, f = s.b + 0.1, h = s.b - s.set, p = s.a0 + (s.in0 ?? 0), q = s.a1 - (s.in1 ?? 0), d = o.box ?? 0.26, e0 = s.in0 ? 0.14 : 0, e1 = s.in1 ? 0.14 : 0;
  const face: P3[] = [[s.a0, f, s.y0], [s.a1, f, s.y0], [q, h, s.y1], [p, h, s.y1]], ends: P3[][] = [...(s.in0 ? [[[s.a0, s.back, s.y0], [s.a0, f, s.y0], [p, h, s.y1], [p, s.back, s.y1]] as P3[]] : []), ...(s.in1 ? [[[s.a1, f, s.y0], [s.a1, s.back, s.y0], [q, s.back, s.y1], [q, h, s.y1]] as P3[]] : [])];
  return [
    K.hull(t.tiles, ...face, [s.a0, s.back, s.y0], [s.a1, s.back, s.y0], [q, s.back, s.y1], [p, s.back, s.y1]), K.slates([face, ...ends], 0.2, t.line),
    K.slab(s.a0 - e0, s.b - 0.05, s.a1 + e1, s.b + out, s.y0 - d, s.y0 + 0.03, trim), ...nearOnly([K.slab(s.a0 - e0 / 2, s.b - 0.05, s.a1 + e1 / 2, s.b + out * 0.55, s.y0 - d - 0.12, s.y0 - d, trim)]), K.slab(p - e0 / 2, s.back, q + e1 / 2, h + 0.1, s.y1 - 0.06, s.y1 + 0.07, o.cap ?? trim),
  ];
}
export interface Hood { a: number;  w: number;  b: number; back: number; y0: number; y1: number; peak: number }
export function hooded(K: Kit, d: Hood, o: { side: string; tiles: string; line: string; trim: string; frame: string; pane?: number; rail?: number }): RoofPart[] {
  const w = o.pane ?? d.w - 0.17;
  K.sash(K.lift(K.front(d.a - d.w, d.a + d.w, d.b), 0.02), d.a - w, d.a + w, d.y0 + 0.14, d.y1 - 0.06, { frame: o.frame, sill: o.trim, rail: o.rail });
  return dormer(K, d.a - d.w, d.a + d.w, d.b, d.back, d.y0, d.y1, d.peak, { side: o.side, tiles: o.tiles, line: o.line, trim: o.trim, over: 0.2, feet: 0.02, face: o.side });
}
export const grilles = (S: Side, at: readonly number[], w: number, y0: number, y1: number, sunk: string, brick: string): RoofPart[] => nearOnly(at.flatMap((c): RoofPart[] => {
  const s = S.s(c), n = Math.round(w / 0.16), F = S.F, quad = (p: number, q: number, t: number, a: number, b: number) => [F.at3(p, t, a), F.at3(q, t, a), F.at3(q, t, b), F.at3(p, t, b)];
  return [{ type: 'scoreLines', dir: 'ribs', pitch: w * 4, width: w * 2, out: 0.012, colour: sunk, faces: [quad(s - w / 2, s + w / 2, 0, y0, y1)] }, { type: 'scoreLines', dir: 'ribs', pitch: w / n, width: (w / n) * 0.5, out: 0.02, colour: brick, faces: [quad(s - w / 2, s + w / 2, 0, y0, y1)] }];
}));
export function shoulder(K: Kit, a: number, k: 1 | -1, line: readonly AB[], y0: number, thick: number, colour: string, cap: string): RoofPart[] {
  const t = a - k * thick, u = a + k * 0.03;
  return [
    K.hull(colour, ...[t, u].flatMap((x): P3[] => [...line.map(([b, y]): P3 => [x, b, y]), [x, line[0]![0], y0], [x, line[line.length - 1]![0], y0]])),
    ...line.slice(1).map(([b, y], i) => { const [c, z] = line[i]!; return K.hull(cap, ...[t - k * 0.04, u + k * 0.05].flatMap((x): P3[] => [[x, c, z - 0.02], [x, b, y - 0.02], [x, c, z + 0.07], [x, b, y + 0.07]])); }),
  ];
}
export const timberPosts = (K: Kit, at: readonly number[], b: number, base: number, top: number, w: number, colour: string): RoofPart[] => at.map((a) => K.slab(a - w / 2, b - w / 2, a + w / 2, b + w / 2, base, top, colour));
export const railing = (K: Kit, l: readonly [a: number, b: number], r: readonly [a: number, b: number], y0: number, h: number, colour: string, pitch = 0.17): RoofPart[] => {
  const n = Math.max(2, Math.round(Math.hypot(r[0] - l[0], r[1] - l[1]) / pitch)), across = Math.abs(r[0] - l[0]) > Math.abs(r[1] - l[1]), at = (u: number): AB => [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u];
  const bar = (u0: number, u1: number, y: number, z: number, t: number): RoofPart => { const p = at(u0), q = at(u1); return across ? K.slab(Math.min(p[0], q[0]), p[1] - t, Math.max(p[0], q[0]), p[1] + t, y, z, colour) : K.slab(p[0] - t, Math.min(p[1], q[1]), p[0] + t, Math.max(p[1], q[1]), y, z, colour); }, d = 0.3 / n;
  return [bar(0, 1, y0 + h - 0.07, y0 + h, 0.045), bar(0, 1, y0 + 0.08, y0 + 0.15, 0.03), ...nearOnly(range(n).map((i) => bar((i + 0.5) / n - d, (i + 0.5) / n + d, y0 + 0.1, y0 + h - 0.05, 0.022)))];
};
export function wing(T: WestHouse, r: { a0: number; a1: number; b: number; eave: number; ridge: number }, from: number, coat: Skin, t: Tiles, trim: string, other = t): RoofPart[] {
  const { K } = T, c = (r.a0 + r.a1) / 2, foot = r.eave + 0.02, side = (k: 1 | -1, s: Tiles): RoofPart[] => { const e = k < 0 ? r.a0 - 0.18 : r.a1 + 0.18; return K.slope([[e, r.b - 0.2, foot], [c, r.b - 0.2, r.ridge], [c, from, r.ridge], [e, from, foot]], s.tiles, s.line, 0.12); };
  return [
    ...side(-1, t), ...side(1, other), T.skin([[r.a1, from], [r.a1, r.b], [r.a0, r.b], [r.a0, from]], 0, r.eave, coat), K.hull(coat.colour, ...[r.b - 0.07, r.b + 0.2].flatMap((v): P3[] => [[r.a0 - 0.05, v, r.eave - 0.04], [r.a1 + 0.05, v, r.eave - 0.04], [c, v, r.ridge - 0.12]])),
    ...K.barge(r.a0 - 0.18, r.a1 + 0.18, foot, [c, r.ridge], r.b - 0.19, trim, 0.17),
  ];
}
