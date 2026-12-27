import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, E1, E2, N, octagon, RIDGE1, RIDGE2, ring, ROUND, S1, side, STEP, turn, W1, W2, WING, type AB } from './stewart-building-plan.ts';
import { arch, bar, BRICK, COPPER, COPPER_DARK, course, DARK, flat, hull, MORTAR, prism, range, skin, slab, SLATE, SLATE_LINE, slates, YELLOW, YELLOW_MORTAR } from './stewart-building-pieces.ts';
import { DORMER } from './stewart-building-sides.ts';
import { corbels, loft } from './stonework.ts';

type P = readonly [a: number, b: number, y: number];
const FACES: (readonly P[])[] = [];
const slope = (...f: P[]): void => { FACES.push(f); };
const EAVE_N = { b: N - 0.04, y: 20.35 }, EAVE_S = { b: STEP + 0.05, y: 21.5 }, UP_N = (RIDGE1.y - EAVE_N.y) / (RIDGE1.b - EAVE_N.b);
const W = { a: W2 + 0.06, y: 18.3 }, E = { a: E2 - 0.06, y: 18.4 }, S = { b: S1 + 0.25, y: 18.2 };
const westAt = (y: number): number => W.a + ((y - W.y) / (RIDGE2.y - W.y)) * (RIDGE2.a - W.a), eastAt = (y: number): number => E.a - ((y - E.y) / (RIDGE2.y - E.y)) * (E.a - RIDGE2.a), southAt = (y: number): number => S.b - ((y - S.y) / (RIDGE2.y - S.y)) * (S.b - RIDGE2.b);
const northY = (b: number): number => EAVE_N.y + (b - EAVE_N.b) * UP_N;

function frontRoof(): RoofPart[] {
  const out: RoofPart[] = [], [aw, ae] = [W1 + 0.35, E1 - 0.35], { b: rb, y: ry } = RIDGE1, { b: sb, y: sy } = EAVE_S;
  for (const [a0, a1, b] of [[aw, -8.5, -17.7], [-8.5, ROUND.west, EAVE_N.b], [ROUND.west, ae, -16.4]] as const) {
    const y = northY(b);
    out.push(hull(SLATE, [a0, b, y], [a1, b, y], [a0, rb, ry], [a1, rb, ry], [a0, sb, sy], [a1, sb, sy]), prism([[a0, b + 0.4], [a1, b + 0.4], [a1, sb - 0.03], [a0, sb - 0.03]], 20, Math.min(y, sy) + 0.01, DARK));
    slope([a0, b, y], [a1, b, y], [a1, rb, ry], [a0, rb, ry]); slope([a0, sb, sy], [a1, sb, sy], [a1, rb, ry], [a0, rb, ry]);
  }
  out.push(hull(COPPER, ...[aw, ae].flatMap((a): P[] => [[a, rb - 0.24, ry - 0.24], [a, rb + 0.24, ry - 0.3], [a, rb - 0.06, ry + 0.09], [a, rb + 0.06, ry + 0.09]])));
  return out;
}
function longRoof(): RoofPart[] {
  const { a: ra, y: ry, b: rb } = RIDGE2, n = -12.6, sw: P = [W.a, S.b, S.y], se: P = [E.a, S.b, S.y], nw: P = [W.a, n, W.y], ne: P = [E.a, n, E.y], r0: P = [ra, n, ry], r1: P = [ra, rb, ry], out: RoofPart[] = [];
  out.push(hull(SLATE, nw, ne, sw, se, r0, r1)); slope([W.a, STEP, W.y], sw, r1, [ra, STEP, ry]); slope([E.a, STEP, E.y], se, r1, [ra, STEP, ry]); slope(sw, se, r1);
  out.push(...nearOnly([hull(SLATE_LINE, [ra - 0.12, -11.6, ry - 0.09], [ra + 0.12, -11.6, ry - 0.09], [ra, -11.6, ry + 0.07], [ra - 0.12, rb, ry - 0.09], [ra + 0.12, rb, ry - 0.09], [ra, rb, ry + 0.07])]));
  const D = DORMER;
  for (const b of D.at) {
    const w = D.half + 0.1, lo = D.foot - 0.1, hi = D.tip, front = E2 - 0.12, back = eastAt(hi) - 0.1, foot = eastAt(lo) - 0.1;
    out.push(hull(SLATE, [front, b - w, lo], [front, b + w, lo], [front, b, hi], [foot, b - w, lo], [foot, b + w, lo], [back, b, hi]));
    for (const k of [-1, 1]) { slope([front, b + k * w, lo], [front, b, hi], [back, b, hi], [foot, b + k * w, lo]); out.push(hull(COPPER, ...[front - 0.1, foot].flatMap((a): P[] => [[a, b + k * (w - 0.06), lo - 0.22], [a, b + k * (w + 0.16), lo - 0.2], [a, b + k * (w + 0.16), lo], [a, b + k * (w - 0.06), lo + 0.03]]))); }
  }
  for (const b of [-8.3, -2.45, 2.75]) {
    const a0 = -7.15, y = W.y + ((a0 - W.a) / (ra - W.a)) * (ry - W.y), hi = y + 2, back = westAt(22.75), h = 1.15, tip: P = [a0 + 0.35, b, hi], far: P = [back, b, 22.75];
    out.push(hull(SLATE, [a0, b - h, y - 0.05], [a0, b + h, y - 0.05], tip, far, [a0 + 0.6, b, y - 0.2]));
    for (const k of [-1, 1]) slope([a0, b + k * h, y], tip, far);
    out.push(...nearOnly([hull('#2b2e31', [a0 - 0.02 + 0.1, b - 0.5, y + 0.35], [a0 - 0.02 + 0.1, b + 0.5, y + 0.35], [a0 + 0.24, b, y + 1.25], [a0 + 0.4, b - 0.4, y + 0.3], [a0 + 0.4, b + 0.4, y + 0.3], [a0 + 0.5, b, y + 1.1])]));
  }
  { const hi = 21.55, back = westAt(hi), b = 9.25; out.push(hull(SLATE, [W2 + 0.2, 6, 18.25], [W2 + 0.2, 12.5, 18.25], [W2 + 0.2, b, hi], [back, b, hi], [westAt(18.4), 6, 18.25], [westAt(18.4), 12.5, 18.25])); for (const f of [6, 12.5]) slope([W2 + 0.2, f, 18.27], [W2 + 0.2, b, hi], [back, b, hi]); }
  { const hi = 22.45, back = southAt(hi), a = 0.95; out.push(hull(SLATE, [-2, WING.b - 0.2, 18.35], [3.6, WING.b - 0.2, 19.6], [a, WING.b - 0.2, hi], [a, back, hi], [-2, southAt(18.5), 18.35], [3.6, southAt(19.7), 19.6])); slope([-2, WING.b - 0.2, 18.35], [a, WING.b - 0.2, hi], [a, back, hi]); slope([3.6, WING.b - 0.2, 19.6], [a, WING.b - 0.2, hi], [a, back, hi], [3.6, southAt(19.7), 19.6]); }
  return out;
}

function ventilator(): RoofPart[] {
  const c: AB = [RIDGE2.a, -1.9], P = (r: number): LocalXZ[] => octagon(c, r).map((p) => ab(...p)), y = RIDGE2.y, knob = (r: number): LocalXZ[] => ring(c, r, turn(0, 315, 7)).map((p) => ab(...p));
  const foot = octagon(c, 1.55);
  for (const i of range(8)) FACES.push([[...foot[i]!, y + 0.75], [...foot[(i + 1) % 8]!, y + 0.75], [...c, y + 2.75]]);
  return [
    loft(P(1.5), y - 1.3, P(1.12), y - 0.1, COPPER), loft(P(1.12), y - 0.15, P(1.12), y + 0.62, COPPER_DARK), loft(P(1.42), y + 0.6, P(1.55), y + 0.75, COPPER), loft(P(1.55), y + 0.75, P(0.06), y + 2.75, SLATE), loft(knob(0.2), y + 2.55, knob(0.04), y + 3.3, COPPER),
    ...nearOnly(range(8).flatMap((i) => { const o = octagon(c, 1.12), F = side(o[(i + 1) % 8]!, o[i]!).F; return range(4).map((j) => bar(F, 0.12, F.length - 0.12, y - 0.08 + j * 0.17, y + 0.01 + j * 0.17, 0.05, COPPER)); })),
  ];
}

function stack(a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, o: { colour?: string; mortar?: string; panels?: number; cap?: string } = {}): RoofPart[] {
  const { colour = BRICK, mortar = MORTAR, panels = 3, cap = '#8d7a5c' } = o, out: RoofPart[] = [], fine: RoofPart[] = [], g = 0.09, neck = y1 - 1.05;
  out.push(prism([[a0 + g, b0 + g], [a1 - g, b0 + g], [a1 - g, b1 - g], [a0 + g, b1 - g]], y0, y1, DARK));
  for (const { F } of [side([a1, b0], [a0, b0]), side([a0, b0], [a0, b1]), side([a0, b1], [a1, b1]), side([a1, b1], [a1, b0])]) {
    const n = Math.max(1, Math.round((F.length / Math.max(a1 - a0, b1 - b0)) * panels)), w = (F.length - 0.28) / n, top = neck - 0.35, holes = range(n).map((i) => ({ s0: 0.14 + i * w + 0.08, s1: 0.14 + (i + 1) * w - 0.08, y0: Math.max(y0 + 0.3, neck - 3.2), y1: top, round: true }));
    out.push(...skin(flat({ F, s: (q) => q }), 0.002, F.length - 0.002, y0, neck, holes, { colour, mortar, depth: 0.1 }));
    for (const q of holes) fine.push(...arch(F, (q.s0 + q.s1) / 2, q.s1 - q.s0, top, { colour, ring: 0, k: 6, back: 0.1 }));
    fine.push(...corbels(F, 0.08, F.length - 0.08, neck, 0.26, 0.12, 0.13, 0.27, colour));
  }
  out.push(slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, neck - 0.04, neck + 0.05, cap));
  const box = (d: number): AB[] => [[a1 + d, b1 + d], [a1 + d, b0 - d], [a0 - d, b0 - d], [a0 - d, b1 + d], [a1 + d, b1 + d]];
  out.push(course(box(0), neck + 0.26, neck + 0.72, 0.14, colour, 'brick', mortar, { depth: 0.3 }), slab(a0 - 0.22, b0 - 0.22, a1 + 0.22, b1 + 0.22, neck + 0.72, neck + 0.88, cap), slab(a0 - 0.12, b0 - 0.12, a1 + 0.12, b1 + 0.12, neck + 0.88, y1, cap));
  const long = a1 - a0 > b1 - b0; for (const i of range(3)) { const f = (i + 0.5) / 3, p: AB = long ? [a0 + f * (a1 - a0), (b0 + b1) / 2] : [(a0 + a1) / 2, b0 + f * (b1 - b0)]; fine.push(slab(p[0] - 0.17, p[1] - 0.17, p[0] + 0.17, p[1] + 0.17, y1 - 0.02, y1 + 0.03, '#2a2826')); }
  return [...out, ...nearOnly(fine)];
}

export function roofs(): RoofPart[] {
  const out = [...frontRoof(), ...longRoof(), ...ventilator()];
  out.push(...stack(E1 - 1.15, -16.5, E1 + 0.02, -14.65, 24.4, 28.75), ...stack(W1 - 0.02, -16.4, W1 + 0.95, -14.7, 24.3, 28.75, { colour: YELLOW, mortar: YELLOW_MORTAR }), ...stack(2.55, 11.75, WING.a1 + 0.02, WING.b + 0.03, 17.6, 27, { panels: 3, cap: '#a3bcae' }));
  const y = (b: number): number => S.y + ((S.b - b) / (S.b - RIDGE2.b)) * (RIDGE2.y - S.y);
  out.push(slab(-0.35, 7.3, 0.25, 7.95, y(8), y(7.3) + 1.1, '#8a7060'));
  out.push({ ...hull('#8b8f90', ...([[0.95, 7.2], [1.75, 7.2], [0.95, 8.3], [1.75, 8.3]] as const).flatMap(([a, b]): P[] => [[a, b, y(b) - 0.1], [a, b, y(b) + 0.16]])), glass: '#4a565c', bands: [{ from: hull('', [1.35, 7.3, y(7.3) + 0.16]).corners[0]!, to: hull('', [1.35, 8.2, y(8.2) + 0.16]).corners[0]!, width: 0.6 }] } as RoofPart);
  for (const [a, b] of [[-5.2, 7.2], [-8.6, -13.2]] as const) { const v = b < -10 ? RIDGE1.y - (b - RIDGE1.b) * 1.6 : W.y + ((a - W.a) / (RIDGE2.a - W.a)) * (RIDGE2.y - W.y); out.push(...nearOnly([prism([[a - 0.07, b - 0.07], [a + 0.07, b - 0.07], [a + 0.07, b + 0.07], [a - 0.07, b + 0.07]], v - 0.2, v + 0.75, '#7a7d7c')])); }
  const c: AB = [RIDGE2.a, RIDGE2.b], knob = (r: number): LocalXZ[] => ring(c, r, turn(0, 315, 7)).map((p) => ab(...p)); out.push(loft(knob(0.45), RIDGE2.y - 0.3, knob(0.12), RIDGE2.y + 0.18, COPPER), loft(knob(0.12), RIDGE2.y + 0.18, knob(0.03), RIDGE2.y + 0.85, COPPER));
  out.push(slates(FACES.filter((f) => f.length > 2), 0.2, SLATE_LINE));
  return out;
}
