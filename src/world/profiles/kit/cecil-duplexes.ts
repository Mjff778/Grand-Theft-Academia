import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { DARK, houseKit, nearOnly, range, type Look, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Duplex } from './cecil-east-plan.ts';
import type { Tiles } from './huron-gabled.ts';
import type { House } from './baldwin-north-plan.ts';

export interface Half { colour: string; mortar: string; kind?: WallSurface }
export function duplexKit(house: House, d: Duplex, look: Look, o: { roofs: readonly [Tiles, Tiles]; eaves: string }) {
  const K = houseKit(house, look), { hull, slab } = K, over = 0.42, R = d.ridge, y0 = d.eave;
  const half = (j: 1 | -1): RoofPart[] => {
    const t = o.roofs[j < 0 ? 0 : 1], end = j < 0 ? d.a0 - over : d.a1 + over, tip = j < 0 ? R.a0 : R.a1, f = d.wall + over, k = d.back - over, p = d.party, w = d.wings[j < 0 ? 0 : 1]!;
    const main: P3[] = [[end, f, y0], [p, f, y0], [p, R.b, R.y], [tip, R.b, R.y]], rear: P3[] = [[end, k, y0], [p, k, y0], [p, R.b, R.y], [tip, R.b, R.y]], side: P3[] = [[end, f, y0], [end, k, y0], [tip, R.b, R.y]];
    const c = (w.a0 + w.a1) / 2, l = w.a0 - over, r = w.a1 + over, e = w.b - over, g = (w.y - y0) * ((c - l) / (w.y - y0)), deep = R.b, wing = [[[l, e, y0], [l, deep, y0], [c, deep, w.y], [c, e + g, w.y]], [[r, e, y0], [r, deep, y0], [c, deep, w.y], [c, e + g, w.y]], [[l, e, y0], [r, e, y0], [c, e + g, w.y]]] as P3[][];
    return [hull(t.tiles, ...main, ...rear), K.slates([main, rear, side], 0.2, t.line), hull(t.tiles, ...wing.flat()), K.slates(wing, 0.2, t.line)];
  };
  const roof = (): RoofPart[] => [
    ...half(-1), ...half(1), slab(d.a0 - over + 0.03, d.back - over + 0.03, d.a1 + over - 0.03, d.wall + over - 0.03, y0 - 0.17, y0 + 0.01, o.eaves), ...d.wings.map((w) => slab(w.a0 - over + 0.03, w.b - over + 0.03, w.a1 + over - 0.03, d.back, y0 - 0.17, y0 + 0.01, o.eaves)), K.gutter(d.a0 - over, d.a1 + over, d.wall + over - 0.04, y0 + 0.02, o.eaves),
  ];
  const coat = (path: readonly AB[], y1: number, h: Half, top = y0 - 0.15, out = 0.07): RoofPart => K.course(path, y1, top, out, h.colour, h.kind ?? 'brick', h.mortar);
  const framed = (S: Side, p: number, q: number, u: number, v: number, brick: string, w: { lights?: number; rail?: number; frame?: string; all?: boolean } = {}): RoofPart[] => {
    K.sash(S, p, q, u, v, { lights: w.lights, rail: w.rail ?? 0.5, frame: w.frame, sill: false });
    const g = 0.17, n = Math.max(4, Math.round((q - p + 2 * g) / 0.085));
    return nearOnly([
      K.on(S, p - g, q + g, v + 0.01, v + 0.24, 0.022, brick), ...range(n - 1).map((i) => { const a = p - g + ((i + 1) * (q - p + 2 * g)) / n; return K.on(S, a - 0.006, a + 0.006, v + 0.02, v + 0.23, 0.027, look.mortar); }), K.on(S, p - g, q + g, u - 0.14, u, 0.07, brick),
      ...(w.all ? [K.on(S, p - g, p, u, v + 0.02, 0.022, brick), K.on(S, q, q + g, u, v + 0.02, 0.022, brick)] : []),
    ]);
  };
  const arched = (c: number, wide: number, spring: number, rise: number, out: number, skin: string, white: string): RoofPart[] => {
    const n = 7, b = d.wall, at = (i: number, r: number): [number, number] => { const t = (i * Math.PI) / n; return [c - (wide / 2 + r) * Math.cos(t), spring + (rise + r) * Math.sin(t)]; };
    const shell = (r0: number, r1: number, b0: number, b1: number, colour: string): RoofPart[] => range(n).map((i) => hull(colour, ...[b0, b1].flatMap((v): P3[] => [at(i, r0), at(i + 1, r0), at(i + 1, r1), at(i, r1)].map(([a, y]): P3 => [a, v, y]))));
    return [...shell(0, 0.07, b, b + out, skin), ...nearOnly(shell(-0.12, 0.04, b + out - 0.07, b + out + 0.02, white)), ...[-1, 1].flatMap((j) => { const a = c + j * (wide / 2 + 0.02); return [slab(a - 0.07, b, a + 0.07, b + 0.12, spring - 1.0, spring + 0.02, white), hull(white, ...[a - 0.06, a + 0.06].flatMap((u): P3[] => [[u, b + 0.1, spring - 0.75], [u, b + 0.1, spring - 0.35], [u, b + out - 0.08, spring], [u, b + out - 0.3, spring]])), slab(a - 0.07, b, a + 0.07, b + out, spring - 0.08, spring + 0.02, white)]; })];
  };
  const pointed = (c: number, wide: number, foot: number, peak: number, out: number, t: Tiles, white: string): RoofPart[] => {
    const b = d.wall, h = wide / 2, m = (peak - foot) / h, F = K.lift(K.front(c - h, c + h, b), out);
    return [
      ...K.pitched('b', c, c - h, c + h, b, b + out + 0.04, peak, foot, t.tiles, t.line, { thick: 0.07, pitch: 0.17 }), ...K.barge(c - h - 0.03, c + h + 0.03, foot, [c, peak + 0.02], b + out + 0.08, white, 0.2, 0.05),
      ...nearOnly(([-1, 1] as const).flatMap((j) => range(4).map((i) => { const x = h * (0.2 + i * 0.22), s = F.s(c + j * x), y = peak - m * x - 0.24; return F.F.solid([[s - 0.09, y + 0.12], [s, y - 0.06], [s + 0.09, y + 0.12]], 0.02, 0.06, white); }))), ...nearOnly([F.F.solid([[F.s(c) - 0.05, peak - 0.62], [F.s(c) + 0.05, peak - 0.62], [F.s(c) + 0.05, peak - 0.1], [F.s(c) - 0.05, peak - 0.1]], 0.02, 0.07, white)]),
      ...[-1, 1].flatMap((j) => { const a = c + j * (h - 0.14); return [slab(a - 0.06, b, a + 0.06, b + 0.11, foot - 1.0, foot, white), hull(white, ...[a - 0.05, a + 0.05].flatMap((u): P3[] => [[u, b + 0.1, foot - 0.85], [u, b + 0.1, foot - 0.5], [u, b + out - 0.05, foot - 0.04], [u, b + out - 0.28, foot - 0.04]]))]; }),
    ];
  };
  const stoop = (p: number, q: number, s0: number, s1: number, floor: number, out: number, n: number, colour: string, worn: string, iron: string, tread = 0.28): RoofPart[] => {
    const b = d.wall, e = b + out, foot = e + tread * (n - 1);
    return [
      slab(p, b - 0.05, q, e, 0, floor, colour), ...K.flight(s0, s1, e, floor, n, tread, colour, worn), ...(s0 - p > 0.25 ? K.fence([[p + 0.05, b + 0.1, floor], [p + 0.05, e - 0.06, floor], [s0, e - 0.06, floor]], 0.92, iron, { pitch: 0.12 }) : K.fence([[p + 0.05, b + 0.1, floor], [p + 0.05, e - 0.06, floor]], 0.92, iron, { pitch: 0.12 })),
      ...(q - s1 > 0.25 ? K.fence([[q - 0.05, b + 0.1, floor], [q - 0.05, e - 0.06, floor], [s1, e - 0.06, floor]], 0.92, iron, { pitch: 0.12 }) : K.fence([[q - 0.05, b + 0.1, floor], [q - 0.05, e - 0.06, floor]], 0.92, iron, { pitch: 0.12 })), ...[s0 + 0.04, s1 - 0.04].flatMap((a) => K.fence([[a, e, floor], [a, foot, 0.2]], 0.9, iron, { pitch: 0.14 })),
    ];
  };
  const rear = (): void => {
    for (const w of d.wings) { const S = K.lift(K.back(w.a0, w.a1, w.b), 0.08), c = (w.a0 + w.a1) / 2; for (const [u, v] of [[1.4, 2.8], [4.5, 5.8]] as const) K.sash(S, c - 0.55, c + 0.55, u, v, { lights: 2 }); }
    const S = K.lift(K.back(d.wings[0]!.a1, d.wings[1]!.a0, d.back), 0.08); for (const a of [d.wings[0]!.a1 + 0.9, d.wings[1]!.a0 - 0.9]) K.sash(S, a - 0.4, a + 0.4, 4.6, 5.8);
  };
  return { ...K, K, d, roof, coat, framed, arched, pointed, stoop, rear, face: K.lift(K.front(d.a0, d.a1, d.wall), 0.085), dark: DARK };
}
export type DuplexKit = ReturnType<typeof duplexKit>;
