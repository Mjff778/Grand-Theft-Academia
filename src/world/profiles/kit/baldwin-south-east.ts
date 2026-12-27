import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import type { Slopes } from './baldwin-north-gables.ts';
import { TRIM } from './baldwin-north-end.ts';
import type { Half } from './baldwin-north-halves.ts';
import { bar, GLASS, LINING, nearOnly, painted, range, stroke, WHITE, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';

export interface Cover { tiles: string; line: string; board: string; gutter: string }

export const rod = (K: Kit, a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => K.hull(colour, ...[y0, y1].flatMap((y): P3[] => [[a0, b0, y], [a1, b0, y], [a1, b1, y], [a0, b1, y]]));
export const eaves = (h: Half, S: Slopes, d0: number, d1: number, wall: number, C: Pick<Cover, 'board' | 'gutter'>, back?: number): RoofPart[] => {
  const [e, y] = S.front, [f, z] = S.back;
  return [
    h.slab(d0, wall, d1, e - 0.02, y - 0.22, y - 0.12, C.board), h.slab(d0, wall, d1, e - 0.05, y - 0.24, y - 0.22, LINING), h.slab(d0, e - 0.04, d1, e, y - 0.22, y + 0.01, C.board), h.K.gutter(...h.span(d0, d1), e, y + 0.03, C.gutter),
    ...(back === undefined ? [] : [h.slab(d0, f + 0.02, d1, back, z - 0.2, z - 0.1, C.board), h.K.gutter(...h.span(d0, d1), f, z + 0.03, C.gutter, -1)]),
  ];
};
export const corbels = (S: Side, at: readonly number[], y: number, out: number, colour: string, high = 0.46): RoofPart[] => nearOnly(at.flatMap((p) => {
  const s = S.s(p), F = S.F, w = 0.045;
  return [F.solid([[s - w, y - high], [s + w, y - high], [s + w, y], [s - w, y]], -0.02, out * 0.34, colour), F.solid([[s - w, y - high * 0.62], [s + w, y - high * 0.62], [s + w, y], [s - w, y]], out * 0.3, out * 0.62, colour), F.solid([[s - w, y - high * 0.3], [s + w, y - high * 0.3], [s + w, y], [s - w, y]], out * 0.6, out * 0.92, colour)];
}));
export const fan = (S: Side, at: number, y: number, r: number, out: number, colour: string): RoofPart[] => {
  const c = S.s(at), F = S.F, arc = (q: number): Pt[] => range(9).map((i): Pt => [c + q * Math.cos((i * Math.PI) / 8), y + q * Math.sin((i * Math.PI) / 8)]);
  return nearOnly([F.solid(arc(r), 0, out, GLASS), ...painted(F, range(3).map((i) => { const t = ((i + 1) * Math.PI) / 4; return stroke([c + 0.05 * Math.cos(t), y + 0.05 * Math.sin(t), c + r * Math.cos(t), y + r * Math.sin(t), 0.02, 0.02]); }), colour, out + 0.006)]);
};
export function slats(K: Kit, l: AB, r: AB, y0: number, y1: number, n: number, colour: string, post: string, foot = 0): RoofPart[] {
  const S = K.side(l, r), L = S.F.length, m = Math.max(1, Math.round(L / 1.6)), h = (y1 - y0) / n;
  return [...range(n).map((i) => bar(S.F, 0, L, y0 + i * h + 0.02, y0 + (i + 1) * h - 0.02, 0.02, colour, -0.02)), ...range(m + 1).map((i) => { const s = 0.04 + (i * (L - 0.08)) / m; return bar(S.F, s - 0.04, s + 0.04, foot, y1 + 0.08, 0.05, post, -0.05); })];
}
export const pickets = (K: Kit, path: readonly AB[], y: number, h: number, colour: string, o: { pitch?: number; width?: number; post?: number; caps?: string } = {}): RoofPart[] => {
  const r = o.post ?? 0.05;
  return [
    ...K.fence(path.map(([a, b]): P3 => [a, b, y]), h, colour, { pitch: o.pitch ?? 0.14, width: o.width ?? 0.05, thick: 0.035, rail: 0.07, posts: false }),
    ...path.flatMap(([a, b]) => [K.slab(a - r, b - r, a + r, b + r, y - 0.05, y + h + 0.08, colour), ...(o.caps ? nearOnly([K.slab(a - r - 0.03, b - r - 0.03, a + r + 0.03, b + r + 0.03, y + h + 0.08, y + h + 0.13, o.caps)]) : [])]),
  ];
};
export function deck(h: Half, d0: number, d1: number, wall: number, edge: number, y0: number, y1: number, o: { fascia: string; edge: string; floor: string; seam: string; open?: boolean }): RoofPart[] {
  const S = h.frontOf(d0, d1, edge), E = h.outside(d1, wall, edge), n = Math.floor((d1 - d0) / 0.17), m = Math.floor((edge - wall) / 0.17), s0 = Math.min(S.s(h.X(d0)), S.s(h.X(d1)));
  return [
    h.slab(d0, wall, d1 - 0.06, edge - 0.06, y0 + 0.1, y1 - 0.06, o.floor), h.slab(d0, wall, d1 - 0.1, edge - 0.1, y0 + 0.08, y0 + 0.1, LINING), h.slab(d0, edge - 0.1, d1, edge, y0, y1 - 0.12, o.fascia), h.slab(d1 - 0.1, wall, d1, edge - 0.1, y0, y1 - 0.12, o.fascia),
    h.slab(d0, wall, d1 + 0.08, edge + 0.08, y1 - 0.13, y1 - 0.03, o.edge), h.slab(d0, wall, d1 + 0.03, edge + 0.03, y1 - 0.03, y1, o.floor),
    ...nearOnly([...painted(S.F, range(n).map((i) => { const s = s0 + 0.1 + i * 0.17; return stroke([s, y0 + 0.02, s, y1 - 0.14, 0.014, 0.014]); }), o.seam, 0.006), ...painted(E.F, range(m).map((i) => { const s = 0.1 + i * 0.17; return stroke([s, y0 + 0.02, s, y1 - 0.14, 0.014, 0.014]); }), o.seam, 0.006)]),
  ];
}
export function bayRoof(h: Half, bay: readonly [AB, AB, AB, AB], wall: number, y0: number, y1: number, high: number, o: { cornice: string; roof: string; line?: string; out?: number }): RoofPart[] {
  const t = o.out ?? 0.16, q = (g: number, y: number): P3[] => [[bay[0][0] - g, wall, y], [bay[1][0] - g * 0.5, bay[1][1] + g, y], [bay[2][0] + g * 0.5, bay[2][1] + g, y], [bay[3][0] + g, wall, y]], top = q(t, y1), up: P3[] = [[bay[0][0] + 0.2, wall, high], [bay[3][0] - 0.2, wall, high]];
  return [h.H(o.cornice, ...q(0.03, y0), ...q(t * 0.6, y1 - 0.06)), h.H(o.cornice, ...q(t, y1 - 0.08), ...q(t, y1)), h.H(o.roof, ...top, ...up)];
}
export const bayCoat = (h: Half, bay: readonly [AB, AB, AB, AB], y0: number, y1: number, colour: string, mortar: string, kind: WallSurface = 'painted-brick', out = 0.015): RoofPart => h.K.course(h.line(...bay), y0, y1, out, colour, kind, mortar);
export function loft(h: Half, d1: number, b0: number, b1: number, foot: number, top: number, o: { wall: string; seam: string; edge: string; deck: string; kind?: WallSurface }): RoofPart[] {
  return [
    h.K.course(h.line([d1, b1], [d1, b0], [0, b0]), foot, top - 0.1, 0.02, o.wall, o.kind ?? 'siding', o.seam), h.slab(0, b0 - 0.1, d1 + 0.1, b1 + 0.1, top - 0.02, top + 0.06, o.deck),
    h.slab(0, b0 - 0.14, d1 + 0.14, b0 - 0.06, top - 0.2, top + 0.09, o.edge), h.slab(d1 + 0.06, b0 - 0.14, d1 + 0.14, b1 + 0.1, top - 0.2, top + 0.09, o.edge),
  ];
}
export const lowRoof = (h: Half, d0: number, d1: number, b0: number, b1: number, top: number, deck: string, edge: string): RoofPart[] => [
  h.slab(d0, b0 - 0.08, d1 + 0.08, b1, top - 0.02, top + 0.05, deck), h.slab(d0, b0 - 0.12, d1 + 0.12, b0 - 0.05, top - 0.16, top + 0.08, edge), h.slab(d1 + 0.05, b0 - 0.12, d1 + 0.12, b1, top - 0.16, top + 0.08, edge),
];
export function boardedHead(h: Half, G: { half: number; y: number; foot: number }, b: number, edge: readonly Pt[], colour: string, seam: string | false, deep = 0.2): RoofPart[] {
  const S = h.frontOf(0, G.half + 0.5, b), F = S.F, s = (d: number): number => S.s(h.X(d)), m = (G.y - G.foot) / G.half, up = (d: number): number => G.y - deep - m * d, at = (x: number): number => { const i = Math.max(0, edge.findIndex(([d]) => d >= x) - 1), [d0, y0] = edge[i]!, [d1, y1] = edge[i + 1] ?? edge[i]!; return d1 === d0 ? y0 : y0 + ((x - d0) / (d1 - d0)) * (y1 - y0); };
  const seams: Pt[][] = [];
  if (seam) for (let u = 0.16; u < 4; u += 0.16) {
    const y = (d: number): number => up(d) - u * Math.hypot(1, m), steps = range(24).map((i) => (i / 23) * edge[edge.length - 1]![0]).filter((d) => y(d) > at(d) + 0.02);
    if (steps.length > 1) seams.push(stroke([s(steps[0]!), y(steps[0]!), s(steps[steps.length - 1]!), y(steps[steps.length - 1]!), 0.016, 0.016]));
  }
  return [
    ...edge.slice(1).flatMap(([d1, y1], i): RoofPart[] => { const [d, y0] = edge[i]!, d0 = i === 0 && h.k > 0 ? d - 0.03 : d; return Math.abs(d1 - d0) < 0.01 ? [] : [F.solid([[s(d0), y0], [s(d1), Math.min(y1, up(d1) - 0.005)], [s(d1), up(d1)], [s(d0), up(d0)]], -0.05, 0, colour)]; }),
    ...nearOnly([...edge.slice(1).map(([d1, y1], i) => { const [d0, y0] = edge[i]!; return F.solid(stroke([s(d0), y0, s(d1), y1, 0.06, 0.06]), -0.06, 0.03, colour); }), ...(seam ? painted(F, seams, seam, 0.008) : [])]),
  ];
}
export const backWindows = (h: Half, S: Side, list: readonly (readonly [d: number, w: number, y0: number, y1: number])[], o: { frame?: string; sill?: string } = {}): void => { for (const [d, w, y0, y1] of list) h.K.sash(S, h.X(d), h.X(d + w), y0, y1, { frame: o.frame ?? WHITE, sill: o.sill ?? '#a5a198' }); };
export const verge = (h: Half, S: Slopes, d: number, colour = TRIM): RoofPart[] => ([[S.front, 1], [S.back, -1]] as const).map(([[b, y], j]) => h.H(colour, ...[d, d + 0.05].flatMap((e): P3[] => [[e, b + j * 0.02, y + 0.01], [e, S.ridge[0], S.ridge[1] + 0.02], [e, b + j * 0.02, y - 0.18], [e, S.ridge[0], S.ridge[1] - 0.2]])));
