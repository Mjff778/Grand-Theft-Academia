import type { RoofPart } from '../../appearance/profile.ts';
import { bar, painted, range, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { panes, patch, type Box, type Light } from './shop-walls.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Face } from './stonework.ts';


export function shopfront(F: Face, s0: number, s1: number, [foot, head]: readonly [number, number], n: number, o: { frame: string; glass: string; stall?: string; out?: number; rail?: number }): RoofPart[] {
  const out = o.out ?? 0.06;
  return [
    panes(F, [[(s0 + s1) / 2, s1 - s0, foot, head] as Light], o.frame, o.glass, range(n).map(() => 1), out), ...(o.stall ? [bar(F, s0, s1, 0, foot, out + 0.04, o.stall)] : []), ...(o.rail ? patch(F, [[s0, s1, o.rail - 0.03, o.rail + 0.03]], o.frame, out + 0.06) : []),
  ];
}
export const glassDoor = (F: Face, s: number, w: number, y1: number, frame: string, glass: string, out = 0.06, y0 = 0.02): RoofPart[] => [
  bar(F, s - w / 2, s + w / 2, y0, y1, out, frame), ...patch(F, [[s - w / 2 + 0.1, s + w / 2 - 0.1, y0 + 0.14, y1 - 0.1]], glass, out + 0.01), ...patch(F, [[s + w / 2 - 0.2, s + w / 2 - 0.16, y0 + 0.85, y0 + 1.35]], '#a9adaf', out + 0.02),
];
export const chequer = (F: Face, s: number, y: number, n: number, m: number, k: number, colour: string, out = 0.03): RoofPart[] =>
  patch(F, range(m).flatMap((j) => range(n).filter((i) => (i + j) % 2 === 0).map((i): Box => [s + (i - n / 2) * k, s + (i + 1 - n / 2) * k, y + j * k, y + (j + 1) * k])), colour, out);
export const bars = (F: Face, s0: number, s1: number, y0: number, y1: number, step: number, colour: string, out: number, w = 0.03): RoofPart[] => {
  const n = Math.max(2, Math.round((s1 - s0) / step));
  return patch(F, [...range(n + 1).map((i): Box => { const s = s0 + ((s1 - s0) * i) / n; return [s - w / 2, s + w / 2, y0, y1]; }), [s0, s1, y1 - 0.05, y1], [s0, s1, y0, y0 + 0.04]], colour, out);
};
export function metalBay(K: Kit, q: readonly [AB, AB, AB, AB], foot: number, head: number, rows: readonly (readonly [number, number])[], o: { metal: string; pale: string; dark: string; glass: string }): RoofPart[] {
  const at = (y: number, d = 0): P3[] => q.map(([a, b], i): P3 => [i === 1 || i === 2 ? a - d : a, b + (i < 2 ? -d : d) * 0.6, y]), sides = range(3).map((i): Side => K.side(q[i]!, q[i + 1]!)), course = (y0: number, y1: number, d: number, c: string): RoofPart => K.hull(c, ...at(y0, d), ...at(y1, d));
  return [
    K.hull(o.metal, ...at(foot + 0.55), ...at(head)), K.hull(o.pale, ...at(foot + 0.55), ...at(foot, -0.35)), course(foot + 0.5, foot + 0.62, 0.1, o.dark), course(head - 0.06, head + 0.12, 0.14, o.dark), ...rows.map(([, y]) => course(y + 0.08, y + 0.2, 0.08, o.dark)), ...rows.slice(1).map(([y]) => course(y - 0.16, y - 0.05, 0.08, o.dark)),
    ...sides.map((S, i) => panes(S.F, rows.map(([y0, y1]): Light => [S.F.length / 2, S.F.length - (i === 1 ? 0.2 : 0.26), y0, y1]), o.dark, o.glass, [1], 0.03)), ...sides.flatMap((S) => bars(S.F, 0, S.F.length, head + 0.12, head + 0.55, 0.2, o.dark, 0.1, 0.025)),
  ];
}
export const splayed = (F: Face, s: number, w: number, y0: number, y1: number, colour: string, out = 0.03): RoofPart[] => painted(F, [[[s - w / 2 - 0.05, y0], [s + w / 2 + 0.05, y0], [s + w / 2 + 0.24, y1], [s - w / 2 - 0.24, y1]]], colour, out);
export const lunette = (s: number, y: number, r: number, k = 8): Pt[] => range(k + 1).map((i): Pt => [s + r * Math.cos((Math.PI * i) / k), y + r * Math.sin((Math.PI * i) / k)]);
export const trays = (F: Face, s0: number, s1: number, rows: readonly (readonly [y: number, out: number])[], colours: readonly string[]): RoofPart[] => rows.flatMap(([y, out], j) => {
  const n = Math.max(2, Math.round((s1 - s0) / 0.42)), w = (s1 - s0) / n;
  return [bar(F, s0, s1, y - 0.2, y, out, '#4d4a45', 0), ...range(n).map((i) => bar(F, s0 + i * w + 0.03, s0 + (i + 1) * w - 0.03, y, y + 0.14, out - 0.02, colours[(i * 3 + j * 2) % colours.length]!, 0))];
});
