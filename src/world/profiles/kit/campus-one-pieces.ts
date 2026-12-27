import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, houseKit, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { at, CAMPUS_ONE, STOREY } from './campus-one-plan.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { patch } from './shop-walls.ts';

export const BRICK = '#5d4a42', MORTAR = '#77675f', SCORE = '#463631', PANEL = '#86878c', JOINT = '#66676b', COPING = '#c3c5c5', FRAME = '#4b5055', SPANDREL = '#8f979a', PANE = '#76858f', DARK = '#2c3034', SOFFIT = '#aeb0d2';
export const K = houseKit(CAMPUS_ONE, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: false });

const span = (S: Side, p: number, q: number): [number, number] => { const s = S.s(p), t = S.s(q); return s < t ? [s, t] : [t, s]; };
export type Strip = readonly [middle: number, from: number, to: number];
const WIDE = 0.94;
const column = (S: Side, s: number, y: number): number => { const [x, z] = S.F.at(s, 0); return Math.abs(Math.round(x * 7.3 + z * 13.7 + y * 3.1)) % 97; };
export function strips(S: Side, plan: readonly Strip[], colour = FRAME): RoofPart[] {
  const list = plan.map(([c, p, q]): Strip => [S.s(c), p, q]);
  const sheets = list.map(([s, p, q]) => sheet(S, s - WIDE / 2, s + WIDE / 2, at(p), at(q), { w: WIDE - 0.14, h: 2.12, every: WIDE, floor: STOREY, sill: 0.14, start: WIDE * (0.5 + column(S, s, at(p))) }, colour));
  const faces = list.map(([s, p, q]) => ([[s - WIDE / 2, p], [s + WIDE / 2, p], [s + WIDE / 2, q], [s - WIDE / 2, q]] as const).map(([u, n]) => S.F.at3(u, 0.12, at(n))));
  return list.length ? [...sheets, { type: 'scoreLines', faces, dir: 'courses', pitch: STOREY, start: 0.95, width: 0.08, out: 0.02, colour }, ...patch(S.F, list.map(([s, p, q]) => [s - WIDE / 2 - 0.1, s - WIDE / 2, at(p), at(q)]), DARK, 0.09)] : [];
}
export function columns(S: Side, middles: readonly number[], from: number, to: number, seed: number, sway = 0.42): RoofPart[] {
  let q = 97 + seed * 7919; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  rnd();
  return strips(S, middles.flatMap((c): Strip[] => {
    const out: Strip[] = []; let n = to, k = rnd() < 0.5 ? 1 : -1;
    while (n > from) { const m = Math.max(from, n - 2 - Math.floor(rnd() * 2.6)); out.push([c + k * sway * (0.75 + rnd() * 0.4), m, n]); n = m; k = -k; }
    return out;
  }));
}
export const curtain = (S: Side, p: number, q: number, y0: number, y1: number, pitch: number, colour = SPANDREL, tall = 2.2, out = 0.12): RoofPart => {
  const [s0, s1] = span(S, p, q), n = Math.max(1, Math.round((s1 - s0) / pitch)), w = (s1 - s0) / n;
  return sheet(S, s0, s1, y0, y1, { w: w - 0.09, h: tall, every: w, floor: STOREY, sill: 0.08 + Math.ceil(y0 / STOREY - 1e-6) * STOREY - y0, start: w * (0.5 + column(S, s0, y0)), out }, colour);
};
export function glazing(S: Side, p: number, q: number, y0: number, y1: number, pitch: number, o: { out?: number; rail?: number; glass?: string; frame?: string; gap?: number } = {}): RoofPart[] {
  const [s0, s1] = span(S, p, q), n = Math.max(1, Math.round((s1 - s0) / pitch)), w = (s1 - s0) / n, out = o.out ?? 0.1, frame = o.frame ?? FRAME;
  return [
    { ...bar(S.F, s0, s1, y0, y1, out, frame), glass: o.glass ?? PANE, bands: range(n).map((i) => { const s = s0 + (i + 0.5) * w; return { from: S.F.at3(s, out, y0 + 0.06), to: S.F.at3(s, out, y1 - 0.06), width: w - (o.gap ?? 0.09) }; }) } as RoofPart,
    ...(o.rail ? nearOnly([bar(S.F, s0, s1, o.rail - 0.04, o.rail + 0.04, out + 0.09, frame, out)]) : []),
  ];
}
export const clad = (S: Side, y0: number, y1: number, colour = PANEL): RoofPart[] => [
  band(S, 0, len(S), y0, y1, 0.04, colour, { surface: 'metal', closed: false }), joints(S, 0, len(S), y0, y1, JOINT, 0.05),
];
export const joints = (S: Side, s0: number, s1: number, y0: number, y1: number, colour: string, out = 0.012): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: STOREY, width: 0.035, out, colour, faces: [[S.F.at3(s0, 0, y0), S.F.at3(s1, 0, y0), S.F.at3(s1, 0, y1), S.F.at3(s0, 0, y1)]] });
export const doors = (S: Side, a: number, b: number, h: number, out: number): RoofPart[] => { const [s0, s1] = span(S, a, b), m = (s0 + s1) / 2; return [
  bar(S.F, s0, s1, 0.02, h, out, '#8b8f91'), ...[[s0 + 0.09, m - 0.05], [m + 0.05, s1 - 0.09]].map(([p, q]): RoofPart => ({ ...bar(S.F, p!, q!, 0.16, h - 0.1, out + 0.02, FRAME), glass: '#54616a', bands: [{ from: S.F.at3((p! + q!) / 2, out + 0.02, 0.24), to: S.F.at3((p! + q!) / 2, out + 0.02, h - 0.17), width: q! - p! - 0.14 }] }) as RoofPart),
  ...nearOnly([bar(S.F, m - 0.12, m - 0.08, 0.85, 1.35, out + 0.12, '#c3c5c5', out), bar(S.F, m + 0.08, m + 0.12, 0.85, 1.35, out + 0.12, '#c3c5c5', out)]),
]; };

export function ring(outline: readonly AB[]): AB[] {
  const area = outline.reduce((n, [a, b], i) => { const q = outline[(i + 1) % outline.length]!; return n + a * q[1] - q[0] * b; }, 0), out = area > 0 ? [...outline].reverse() : [...outline];
  return [...out, out[0]!];
}
export function roof(outline: readonly AB[], y: number, bed: readonly (readonly [a0: number, b0: number, a1: number, b1: number])[], o: { colour: string; surface: WallSurface; mortar?: string; wall?: number; fill?: string; out?: number }): RoofPart[] {
  const path = ring(outline), h = o.wall ?? 0.55, out = o.out ?? 0.02;
  return [
    K.course(path, y - 0.05, y + h, out, o.colour, o.surface, o.mortar, { depth: 0.32 }), K.course(path, y + h, y + h + 0.1, out + 0.06, COPING, undefined, undefined, { depth: 0.44 }),
    ...bed.map(([a0, b0, a1, b1]) => K.slab(a0, b0, a1, b1, y, y + 0.1, o.fill ?? '#5f5145')),
  ];
}
export const handler = (a: number, b: number, w: number, l: number, y: number, fans: number): RoofPart[] => [
  K.slab(a, b, a + w, b + l, y + 0.3, y + 2.3, '#b4bab8'),
  ...nearOnly([K.slab(a - 0.5, b - 0.4, a + w + 0.5, b + l + 0.4, y + 0.1, y + 0.3, '#c5c6c3'), ...range(fans).map((i) => K.hull('#2b2e30', ...range(8).flatMap((k): P3[] => [2.3, 2.42].map((v): P3 => [a + w / 2 + 0.42 * Math.cos(k * 0.785), b + l - 0.8 - i * 1.1 + 0.42 * Math.sin(k * 0.785), y + v]))))]),
];
