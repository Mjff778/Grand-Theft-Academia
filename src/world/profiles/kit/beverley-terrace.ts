import type { RoofPart } from '../../appearance/profile.ts';
import { mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, LINING, nearOnly, range, type Look, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { pillar } from './cecil-south-row.ts';
import { TERRACE as T } from './huron-beverley-darcy-plan.ts';
import { bayLights } from './ross-gables.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface TerracePaint { tiles: string; line: string; eaves: string; beam: string; column: string; floor: string }
export function terraceHouse(house: House, a0: number, a1: number, look: Look, C: TerracePaint, slopes: Slopes) {
  const K = houseKit(house, look), F = K.front(a0, a1, T.wall), { porch: P } = T, [e, y] = slopes.front, up = (b: number): number => y + ((e - b) / (e - slopes.ridge[0])) * (slopes.ridge[1] - y);
  const roof = (p = a0, q = a1): RoofPart[] => [...mainRoof(K, p, q, slopes, C.tiles, C.line), K.slab(p, T.wall - 0.02, q, e - 0.03, y - 0.3, y - 0.18, C.eaves), K.slab(p, e - 0.06, q, e, y - 0.32, y, C.eaves), K.gutter(p, q, e, y + 0.01, C.eaves), K.on(F, a0, a1, 7.0, 7.12, 0.1, C.eaves)];
  const oriel = (o: { c: number; w: number; n: number }, y0: number, y1: number, colour: string, frame: string): RoofPart[] => {
    const f = T.wall + 0.6, q: [AB, AB, AB, AB] = [[o.c - o.w, T.wall], [o.c - o.n, f], [o.c + o.n, f], [o.c + o.w, T.wall]], at = (g: number, h: number): P3[] => [[o.c - o.w - g, T.wall - 0.05, h], [o.c - o.n - g * 0.5, f + g, h], [o.c + o.n + g * 0.5, f + g, h], [o.c + o.w + g, T.wall - 0.05, h]];
    return [K.hull(colour, ...at(0, y0), ...at(0, y1)), K.hull(colour, ...at(0.08, y0 - 0.06), ...at(0.08, y0 + 0.06)), K.hull(colour, ...at(-0.25, y0 - 0.32), ...at(0.02, y0 - 0.05)), K.hull(colour, ...at(0.06, y1 - 0.16), ...at(0.06, y1)), ...bayLights(K, q, [[y0 + 0.34, y1 - 0.28]], { half: o.n - 0.12, side: 0.24, frame, sill: false, rail: 0.45 }, 0.02)];
  };
  const porch = (o: { cols: readonly (readonly [a: number, pier: boolean])[]; skirt: string; lattice: string; pier: readonly [string, string, string]; stair: readonly [number, number]; steps: string; rail: string }): RoofPart[] => {
    const f = P.floor, S = K.front(a0, a1, P.b), L = S.F.length, [s0, s1] = o.stair, curve = range(9).map((i): Pt => [(i * L) / 8, P.beam + 0.2 * (1 - ((i - 4) / 4) ** 2)]);
    const mesh: RoofPart[] = [['courses', 0.16], ['ribs', 0.16]].map(([dir, pitch]) => ({ type: 'scoreLines', dir: dir as 'courses' | 'ribs', pitch: pitch as number, width: 0.05, out: 0.035, colour: o.lattice, faces: [[S.F.at3(0.1, 0, 0.08), S.F.at3(L - 0.1, 0, 0.08), S.F.at3(L - 0.1, 0, f - 0.22), S.F.at3(0.1, 0, f - 0.22)]] }));
    const rail = (path: readonly P3[]): RoofPart[] => K.fence(path, 0.9, o.rail, { pitch: 0.15, width: 0.045, thick: 0.035, rail: 0.07 });
    const stops = [a0 + 0.1, s0, s1, a1 - 0.1];
    return [
      K.slab(a0, T.wall - 0.02, a1, P.b + 0.06, f - 0.08, f, C.floor), K.on(S, a0, a1, f - 0.24, f - 0.06, 0.05, o.lattice), K.on(S, a0, a1, 0.02, f - 0.2, 0.02, o.skirt), ...nearOnly(mesh),
      ...o.cols.flatMap(([a, pier]) => (pier ? pillar(K, a, P.b - 0.22, 2.12, P.beam + 0.05, C.column, [o.pier[0], o.pier[1], o.pier[2]], 0.15, 0.46) : pillar(K, a, P.b - 0.22, f, P.beam + 0.05, C.column, undefined, 0.17))),
      ...curve.slice(1).map(([s, h], i) => { const [r, g] = curve[i]!; return S.F.solid([[r, g], [s, h], [s, P.deck - 0.18], [r, P.deck - 0.18]], -0.26, -0.06, C.beam); }), K.slab(a0, T.wall, a1, P.b - 0.08, P.deck - 0.24, P.deck - 0.18, LINING),
      ...K.flight(s0, s1, P.b + 0.05, f, 7, 0.28, o.steps, '#a8a296'), ...[s0 + 0.03, s1 - 0.03].flatMap((a) => [...rail([[a, P.b, f], [a, P.b + 1.72, 0.2]]), K.slab(a - 0.055, P.b + 1.66, a + 0.055, P.b + 1.77, 0, 1.18, o.rail)]),
      ...[[stops[0]!, stops[1]!], [stops[2]!, stops[3]!]].flatMap(([p, q]) => (q! - p! > 0.5 ? rail([[p!, P.b - 0.1, f], [q!, P.b - 0.1, f]]) : [])),
    ];
  };
  const balcony = (colour: string, edge: string, free: readonly (1 | -1)[]): RoofPart[] => {
    const y0 = P.deck, b = P.b - 0.1, path: P3[] = [...(free.includes(-1) ? [[a0 + 0.12, T.wall + 0.1, y0] as P3] : []), [a0 + 0.12, b, y0], [a1 - 0.12, b, y0], ...(free.includes(1) ? [[a1 - 0.12, T.wall + 0.1, y0] as P3] : [])];
    return [K.slab(a0 - (free.includes(-1) ? 0.12 : 0), T.wall, a1 + (free.includes(1) ? 0.12 : 0), P.b + 0.2, y0 - 0.18, y0 - 0.04, edge), K.slab(a0, T.wall, a1, P.b + 0.1, y0 - 0.05, y0, '#8b8579'), ...K.fence(path, 1.05, colour, { pitch: 0.16, width: 0.05, thick: 0.035, rail: 0.08 }), ...path.map(([a, p]) => K.slab(a - 0.055, p - 0.055, a + 0.055, p + 0.055, y0, y0 + 1.12, colour))];
  };
  const dormer = (c: number, w: number, b: number, y1: number, o: { lid: string; side: string; edge: string; peak?: number; over: number; window: readonly [half: number, y0: number, y1: number, lights: number]; frame: string }): RoofPart[] => {
    const back = slopes.ridge[0], y0 = up(b) - 0.1, D = K.lift(K.front(c - w, c + w, b), 0.02), [h, w0, w1, n] = o.window, g = o.over, low: P3[] = [[c - w - g, back, y1], [c - w - g, b + g, y1], [c + w + g, b + g, y1], [c + w + g, back, y1]];
    K.sash(D, c - h, c + h, w0, w1, { frame: o.frame, sill: false, rail: 0, lights: n });
    return [
      K.hull(o.side, ...[c - w, c + w].flatMap((a): P3[] => [[a, b, y0], [a, b, y1], [a, back, y1], [a, back, y0]])), K.on(D, c - h - 0.12, c + h + 0.12, w0 - 0.12, w1 + 0.12, 0.02, o.frame), K.hull(o.edge, ...low, ...low.map(([a, v, u]): P3 => [a, v, u - 0.14])),
      ...(o.peak ? [K.hull(o.lid, ...low, [c - w * 0.35, back + 0.8, o.peak], [c + w * 0.35, back + 0.8, o.peak], [c - w * 0.35, back, o.peak], [c + w * 0.35, back, o.peak])] : [K.hull(o.lid, ...low.map(([a, v, u]): P3 => [a, v, u + 0.05]), ...low)]),
    ];
  };
  const rear = (p: number, q: number, o: { rim: string; low: readonly [number, number]; step: string }): RoofPart[] => {
    const W = K.back(p, q, T.back), X = K.back(o.low[0], o.low[1], 63.6);
    for (const a of [p + 0.7, q - 1.6]) { K.sash(W, a, a + 0.9, 5.6, 7.1); K.sash(W, a, a + 0.9, 3.4, 4.8); } K.sash(X, o.low[0] + 0.5, o.low[1] - 0.5, 1.2, 2.3);
    return [
      ...deck(K, p, T.back, q, T.mid, T.flat, '#55565a', o.rim, 0.14), K.hull(o.step, ...[T.mid + 0.05, T.mid + 0.3].flatMap((b): P3[] => [[a0 + 0.02, b, 7.1], [a1 - 0.02, b, 7.1], [a0 + 0.02, b, 9.2], [a1 - 0.02, b, 9.2]])), ...K.fence([[p + 0.15, T.mid - 0.2, T.flat], [p + 0.15, T.back + 0.2, T.flat], [q - 0.15, T.back + 0.2, T.flat], [q - 0.15, T.mid - 0.2, T.flat]], 1.0, '#7d776b', { pitch: 0.16, width: 0.05 }),
      ...K.door(K.back(a0, a1, T.mid + 0.05), (p + q) / 2 - 0.45, (p + q) / 2 + 0.45, T.flat, 9.15, { frame: look.frame, leaf: '#6b6a66', panes: [[0.15, 0.2, 0.85, 0.9]] }), ...deck(K, o.low[0], 63.6, o.low[1], T.back, 2.9, '#55565a', o.rim, 0.06),
    ];
  };
  return { ...K, K, F, up, roof, oriel, porch, balcony, dormer, rear, a0, a1 };
}
export const SLOPES: Slopes = { front: [T.eave.b, T.eave.y], back: [T.brow.b - 0.2, T.brow.y], ridge: [T.ridge.b, T.ridge.y] };
