import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { GABLE, PORCH, range, rise, SE, side, type AB, type P3 } from './mccorkell-house-plan.ts';
import { bar, BRICK, BRICKWORK, course, disc, DOOR, fence, FRAME, hull, IRON, LEAD, prism, RAIL, SAGE, SAGE_DARK, SASHES, slab, STEP, stack, STONE, TRIM, TRIM_LIGHT, WORN } from './mccorkell-house-pieces.ts';
import { archOutline } from './stonework.ts';
import { E_MID } from './mccorkell-house-walls.ts';

const { a, b0, b1, floor: Y, columns, line, s0, s1, tread, risers } = PORCH, LINING = '#8a8f83', LATTICE = '#4a463f';
function post(b: number): RoofPart[] {
  const sq = (r: number, y0: number, y1: number, c: string): RoofPart => hull(c, ...[-r, r].flatMap((d) => [-r, r].flatMap((e): P3[] => [[line + d, b + e, y0], [line + d, b + e, y1]])));
  const S = side([line + 0.13, b + 0.13], [line + 0.13, b - 0.13]).F;
  return [
    stack(line - 0.27, b - 0.27, line + 0.27, b + 0.27, 0, 2.06), sq(0.32, 2.06, 2.17, WORN), sq(0.16, 2.17, 2.45, SAGE),
    hull(SAGE, ...[[0.145, 2.45], [0.115, 3.95]].flatMap(([r, y]) => [-r!, r!].flatMap((d) => [-r!, r!].flatMap((e): P3[] => [[line + d, b + e, y!]])))), sq(0.2, 4.24, 4.42, SAGE),
    ...nearOnly([sq(0.19, 2.45, 2.52, SAGE), sq(0.18, 2.17, 2.23, SAGE_DARK), sq(0.15, 3.93, 3.99, SAGE), hull(SAGE, ...[[0.12, 3.99], [0.19, 4.24]].flatMap(([r, y]) => [-r!, r!].flatMap((d) => [-r!, r!].flatMap((e): P3[] => [[line + d, b + e, y!]])))), ...[0.07, 0.13, 0.19].map((s) => bar(S, s - 0.012, s + 0.012, 2.6, 3.88, 0.004, SAGE_DARK, -0.03)), S.solid(disc(0.13, 4.1, 0.07), 0, 0.075, SAGE_DARK)]),
  ];
}
const rails = (p: AB, q: AB): RoofPart[] => fence([[...p, Y], [...q, Y]], 0.78, RAIL, { pitch: 0.13, width: 0.055, foot: 0.1, thick: 0.05, posts: false, rail: 0.1 });

function deck(): RoofPart[] {
  const inner: AB[] = [[GABLE.wall - 0.05, b0 + 0.1], [a, b0 + 0.1], [a, b1], [SE.a1 - 0.05, b1], [SE.a1 - 0.05, GABLE.b1 - 0.1], [GABLE.wall - 0.05, GABLE.b1 - 0.1]], [w, x] = [GABLE.wall - 0.05, SE.a1 - 0.05];
  void inner;
  const skirt = (l: AB, r: AB): RoofPart[] => { const F = side(l, r).F, L = F.length, n = Math.round(L / 0.16); return [bar(F, 0, L, -0.1, Y - 0.2, -0.05, '#2b2723', -0.12), ...nearOnly([...range(n + 1).map((i) => bar(F, (i * L) / n - 0.022, (i * L) / n + 0.022, 0, Y - 0.2, 0, LATTICE, -0.05)), ...range(7).map((i) => bar(F, 0, L, 0.08 + i * 0.17, 0.12 + i * 0.17, 0.004, LATTICE, -0.05))]), bar(F, 0, L, Y - 0.24, Y - 0.02, 0.03, TRIM, -0.12)]; };
  const e = line + 0.2, south = columns[0], north = columns[3];
  return [
    slab(w, b0 + 0.16, a - 0.06, GABLE.b1 + 0.01, Y - 0.1, Y, STEP), slab(x, GABLE.b1, a - 0.06, b1 - 0.1, Y - 0.1, Y, STEP),
    ...skirt([SE.a1, south + 0.2], [line - 0.27, south + 0.2]), ...skirt([e, south - 0.27], [e, s1 + 0.05]), ...skirt([e, s0 - 0.05], [e, north + 0.27]), ...skirt([line - 0.27, north - 0.2], [GABLE.wall, north - 0.2]),
    ...columns.flatMap(post), ...rails([SE.a1 + 0.02, south], [line - 0.27, south]), ...rails([line, south - 0.27], [line, columns[1] + 0.27]), ...rails([line, columns[2] - 0.27], [line, north + 0.27]), ...rails([line - 0.27, north], [GABLE.pier + 0.02, north]),
  ];
}
function steps(): RoofPart[] {
  const F = side([a, s1], [a, s0]).F; void F;
  const foot = a + tread * (risers - 1), rail = (b: number): RoofPart[] => { const p: P3 = [a + 0.02, b, Y], q: P3 = [foot + 0.1, b, rise * 0.6], h = 0.86; return [hull(IRON, ...[p, q].flatMap(([u, , y]) => [-0.022, 0.022].flatMap((d): P3[] => [[u, b + d, y + h], [u, b + d, y + h + 0.05]]))), ...nearOnly([hull(IRON, ...[p, q].flatMap(([u, , y]) => [-0.016, 0.016].flatMap((d): P3[] => [[u, b + d, y + 0.42], [u, b + d, y + 0.45]]))), ...[0, 0.5, 1].map((k) => { const u = p[0] + (q[0] - p[0]) * k, y = p[2] + (q[2] - p[2]) * k; return slab(u - 0.02, b - 0.02, u + 0.02, b + 0.02, y - 0.05, y + h, IRON); })])]; };
  return [
    slab(a - 0.1, s0, a, s1, Y - 0.14, Y, STEP), ...range(risers - 1).flatMap((i) => [slab(a + tread * i - 0.02, s0, a + tread * (i + 1), s1, Y - rise * (i + 1) - 0.06, Y - rise * (i + 1), STEP), slab(a + tread * i - 0.03, s0 + 0.04, a + tread * (i + 1) - 0.05, s1 - 0.04, i ? -0.1 : 0, Y - rise * (i + 1) - 0.05, '#3f2722')]),
    ...nearOnly(range(risers).map((i) => slab(a + tread * i - 0.035, s0 + 0.01, a + tread * i + 0.004, s1 - 0.01, Y - rise * i - 0.045, Y - rise * i + 0.003, RAIL))),
    ...[s0 - 0.08, s1 + 0.08].flatMap((b) => [hull(TRIM, ...[-0.05, 0.05].flatMap((d): P3[] => [[a - 0.05, b + d, -0.1], [a - 0.05, b + d, Y - 0.04], [foot + 0.05, b + d, -0.1], [foot + 0.05, b + d, 0.12], [a + 0.25, b + d, Y - 0.1]])), ...rail(b)]),
  ];
}
function roof(): RoofPart[] {
  const e = 8.86, [n, s] = [b0 - 0.16, b1 + 0.14], y = 4.86, w = GABLE.wall, x = SE.a1, top = 5.56, run: AB[] = [[x, s - 0.24], [e - 0.24, s - 0.24], [e - 0.24, n + 0.24], [w, n + 0.24]];
  const F = side([e - 0.24, s - 0.24], [e - 0.24, n + 0.24]).F, L = F.length;
  return [
    course(run, 4.4, 4.62, 0.02, SAGE, { depth: 0.34 }), course(run, 4.62, 4.76, 0.08, SAGE_DARK, { depth: 0.36 }), ...nearOnly(range(Math.floor(L / 0.2)).map((i) => bar(F, 0.06 + i * 0.2, 0.16 + i * 0.2, 4.55, 4.66, 0.1, SAGE))),
    course(run, 4.74, y + 0.04, 0.24, TRIM, { depth: 0.4 }), ...nearOnly([course(run, 4.8, 4.87, 0.29, TRIM_LIGHT, { depth: 0.2 })]),
    slab(x, GABLE.b1, e - 0.3, s - 0.3, 4.68, 4.76, LINING), slab(w, n + 0.3, e - 0.3, GABLE.b1 + 0.02, 4.68, 4.76, LINING),
    hull(LEAD, [e, n, y], [e, s, y], [x, s, y], [w - 0.1, n, y], [w - 0.1, n + 0.85, top], [w - 0.1, 7.35, top], [x, 7.35, top], [x, s, y - 0.03], [e, s, y - 0.03], [e, n, y - 0.03], [w - 0.1, n, y - 0.03]),
    { type: 'scoreLines', faces: [[[e, s, y], [e, n, y], [w, n + 0.85, top], [w, 7.35, top]]].map((q) => q.map(([p, r, v]) => { const g = side([p!, r!], [p! + 1, r!]).F.at3(0, 0, v!); return g; })), dir: 'courses', pitch: 0.2, width: 0.02, out: 0.012, colour: '#747b7d' },
    bar(E_MID.F, E_MID.s(7.3) < 0 ? 0 : 0, E_MID.F.length, top - 0.05, top + 0.07, 0.03, '#a9adab'),
  ];
}
function door(): RoofPart[] {
  const w = GABLE.wall, f = 6.68, S = side([f, 5.63], [f, 4.22]), F = S.F, L = F.length, m = S.s(4.92), leaf = 0.47, screen = (d: number): AB[] => [[w - 0.1, 6.24 + d], [w, 6.24 + d], [f + d, 5.63], [f + d, 4.22], [w, 3.58 - d], [w - 0.1, 3.58 - d]];
  for (const [l, r] of [[[w, 6.24], [f, 5.63]], [[f, 4.22], [w, 3.58]]] as [AB, AB][]) { const W = side(l, r); SASHES.add(W.F, 0.1, W.F.length - 0.1, Y + 0.95, 4.06, { transom: 3.62, sill: false }); }
  for (const [l, r] of [[0.03, m - leaf - 0.06], [m + leaf + 0.06, L - 0.03]] as const) SASHES.add(F, l, r, Y + 0.95, 3.6, { sill: false });
  SASHES.add(F, 0.04, L - 0.04, 3.68, 4.06, { lights: 3, sill: false });
  const oval = disc(m, Y + 1.32, 0.23, 12).map(([s, y]): [number, number] => [s, Y + 1.32 + (y - Y - 1.32) * 1.7]);
  void archOutline;
  return [
    prism(screen(0), Y - 0.02, 4.3, FRAME), prism(screen(0.05), 4.1, 4.32, TRIM), bar(F, m - leaf, m + leaf, Y, 3.56, 0.05, DOOR), { ...F.solid(oval, 0, 0.065, RAIL), glass: '#2b3134', bands: [{ from: F.at3(m, 0.065, Y + 0.98), to: F.at3(m, 0.065, Y + 1.66), width: 0.3 }] },
    ...nearOnly([bar(F, m - 0.33, m + 0.33, Y + 0.14, Y + 0.62, 0.075, FRAME), bar(F, m - leaf, m + leaf, Y, Y + 0.11, 0.07, '#8d7a4a'), F.solid(disc(m + leaf - 0.09, Y + 0.98, 0.035), 0.05, 0.13, '#a08a4c'), bar(F, m - 0.75, m + 0.75, Y, Y + 0.03, 0.75, '#3a3835', 0.1), ...[5.2, 4.6].map((b) => bar(F, S.s(b), S.s(b) + 0.02, 3.6, 3.68, 0.06, FRAME)),
      bar(E_MID.F, E_MID.s(3.5), E_MID.s(3.3), 2.9, 3.14, 0.06, '#e8e6df'), bar(E_MID.F, E_MID.s(6.62), E_MID.s(6.42), 2.8, 3.06, 0.06, '#e8e6df')]),
  ];
}
export const porch = (): RoofPart[] => [...deck(), ...steps(), ...roof(), ...door()];
void BRICK; void BRICKWORK; void STONE; void hull;
