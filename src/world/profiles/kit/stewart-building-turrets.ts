import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, NW, octagon, ring, ROUND, SE, side, turn, type AB, type Side } from './stewart-building-plan.ts';
import {
  arch, archSash, bar, bowed, chequers, closed, column, CONE, COPPER, course, DARK, flat, gutter, louvres, PALE, range, sash, skin, SLATE, SLATE_LINE, slates, STONE, transomed, type Hole,
} from './stewart-building-pieces.ts';
import { loft, ringStones, type Face } from './stonework.ts';

const { c: C, bow, drum } = ROUND;
const tangent = (r: number, deg: number, w: number): Face => { const d = (Math.asin(w / 2 / r) * 180) / Math.PI; return side(ring(C, r, [deg + d])[0]!, ring(C, r, [deg - d])[0]!).F; };
const spots = (r: number, n = 24): LocalXZ[] => ring(C, r, turn(0, 360 - 360 / n, n - 1)).map(([a, b]) => ab(a, b));
const cone = (r0: number, y0: number, r1: number, y1: number, colour: string, n = 24): RoofPart => loft(spots(r0, n), y0, spots(r1, n), y1, colour);
const circleOf = (r: number, n = 24): AB[] => ring(C, r, turn(360, 0, n));

export function corner(): RoofPart[] {
  const W = bowed(C, bow, 90, 0), out: RoofPart[] = [], holes: Hole[] = [], w = 1.02;
  for (const deg of [79, 41]) {
    const m = W.s(deg), at = (y0: number, y1: number): Hole => { const g = { s0: m - w / 2, s1: m + w / 2, y0, y1 }; holes.push(g); return { ...g, s0: 0, s1: w }; }, F = tangent(bow, deg, w);
    const low = at(0.65, 1.85);
    out.push(...(deg > 60 ? [closed(F, low)] : sash(F, low, { blind: 0 })), ...transomed(F, at(3.5, 6.85), 5.55, 5.75), ...sash(F, at(8.5, 10.75), { blind: 0.45 }), ...sash(F, at(12.15, 14.4), { blind: 0.5 }));
  }
  out.push(...skin(W, 0, W.length, 0, 15.6, holes));
  return out;
}

const FIVE = [101, 74, 47, 20, -7];
export function drumTower(): RoofPart[] {
  const W = bowed(C, drum, 128, -64), out: RoofPart[] = [], fine: RoofPart[] = [], holes: Hole[] = [], w = 0.62;
  for (const deg of FIVE) {
    const m = W.s(deg), F = tangent(drum, deg, w), at = (y0: number, y1: number, round = false): Hole => { const g = { s0: m - w / 2, s1: m + w / 2, y0, y1, round }; holes.push(g); return { ...g, s0: 0, s1: w }; };
    out.push(...sash(F, at(16.3, 18.05)), ...archSash(F, at(20.15, 22.25, true), { rail: 0.42 }), ...arch(F, w / 2, w, 22.25, { ring: 0.24, out: 0.03, k: 8 }));
    fine.push(...ringStones(F, w / 2, w + 0.72, 21.94, DARK, { deep: 0.07, out: 0.09, k: 12, t0: -0.12 }));
  }
  out.push(...skin(W, 0, W.length, 15.6, 24.95, holes));
  for (const deg of [114.5, 87.5, 60.5, 33.5, 6.5, -20.5]) {
    const F = tangent(drum, deg, 0.6);
    out.push(...column(F, 0.3, 0.02, 0.15, 18.75, 21.75, { cap: 0.42, far: true, wide: 1.9 }), ...column(F, 0.1, -0.02, 0.09, 18.75, 21.7, { cap: 0.38 }), ...column(F, 0.5, -0.02, 0.09, 18.75, 21.7, { cap: 0.38 }));
    out.push(...column(F, 0.3, 0.0, 0.17, 16, 18.8, { cap: 0.2, far: true, wide: 1.15, colour: '#97826a' })); fine.push(bar(F, 0.02, 0.58, 21.7, 21.84, 0.3, STONE), bar(F, 0.06, 0.54, 18.66, 18.78, 0.24, STONE));
  }
  out.push(...gutter(circleOf(drum), 23.35, 23.95, { out: 0.36 }), { ...course(circleOf(drum - 0.02), 23.9, 24.75, 0.02, '#9a846a', 'brick', '#87755e') } as RoofPart, course(circleOf(drum), 24.72, 24.95, 0.16, COPPER, undefined, undefined, { depth: 0.4 }));
  const foot = drum + 0.2, neck = 30.4, tip = 32.2;
  out.push(cone(foot, 24.95, 0.36, neck, CONE), cone(0.36, neck, 0.17, neck + 0.6, CONE), cone(0.17, neck + 0.6, 0.12, tip - 0.5, CONE, 8), cone(0.19, tip - 0.52, 0.15, tip - 0.2, '#9fb69b', 8), cone(0.15, tip - 0.2, 0.04, tip, '#9fb69b', 8));
  const faces = range(24).map((i) => { const [p, q] = [15 * i, 15 * (i + 1)], P = (r: number, d: number, y: number): [number, number, number] => { const [a, b] = ring(C, r, [d])[0]!; return [a, b, y]; }; return [P(foot, p, 24.95), P(foot, q, 24.95), P(0.36, q, neck), P(0.36, p, neck)] as const; });
  out.push(...nearOnly(range(24).map((i) => { const d = 15 * i, P = (r: number, e: number, y: number): [number, number, number] => { const [a, b] = ring(C, r, [d + e])[0]!, p = ab(a, b); return [p[0], y, p[1]]; }; return { type: 'crystal' as const, colour: '#9fb69b', corners: [P(foot + 0.05, -0.5, 24.96), P(foot + 0.05, 0.5, 24.96), P(foot - 0.03, 0, 24.94), P(0.41, -4, neck), P(0.41, 4, neck), P(0.35, 0, neck - 0.02)] }; })));
  out.push(slates(faces, 1.55, '#7c947a', { width: 0.03, out: 0.012 }));
  return [...out, ...nearOnly(fine)];
}

function cap(c: AB, flat: number, y0: number, y1: number, tip: number): RoofPart[] {
  const foot = octagon(c, flat + 0.42), out: RoofPart[] = [], P = (p: AB): LocalXZ => ab(...p);
  out.push(loft(foot.map(P), y0, octagon(c, 0.12).map(P), y1, SLATE), slates(foot.map((p, i) => [[...p, y0], [...foot[(i + 1) % 8]!, y0], [...c, y1]] as [number, number, number][]), 0.2, SLATE_LINE));
  out.push(...nearOnly(foot.map((p) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]), u = (-(p[1] - c[1]) / l) * 0.06, v = ((p[0] - c[0]) / l) * 0.06, q = (a: number, b: number, y: number): [number, number, number] => { const e = ab(a, b); return [e[0], y, e[1]]; }; return { type: 'crystal' as const, colour: '#55595c', corners: [q(p[0] + u, p[1] + v, y0), q(p[0] - u, p[1] - v, y0), q(p[0], p[1], y0 + 0.07), q(c[0] + u, c[1] + v, y1 - 0.05), q(c[0] - u, c[1] - v, y1 - 0.05), q(c[0], c[1], y1 + 0.06)] }; })));
  const at = (r: number, n = 8): LocalXZ[] => ring(c, r, turn(0, 360 - 360 / n, n - 1)).map(P);
  out.push(loft(at(0.5), y1 - 0.42, at(0.16), y1 + 0.12, COPPER), loft(at(0.24), y1 + 0.12, at(0.2), y1 + 0.3, '#8ea58a'), loft(at(0.12), y1 + 0.3, at(0.03, 6), tip, COPPER));
  return out;
}
const faceOf = (c: AB, flat: number, i: number): Side => { const o = octagon(c, flat), l = o[(i + 1) % 8]!, r = o[i]!; return side(l, r); };

export function westTurret(): RoofPart[] {
  const out: RoofPart[] = [], top = NW.eave;
  for (const i of [0, 7, 6]) {
    const { F } = faceOf(NW.c, NW.flat, i), m = F.length / 2, holes: Hole[] = [], at = (w: number, y0: number, y1: number, d = 0, round = false): Hole => { const g = { s0: m + d - w / 2, s1: m + d + w / 2, y0, y1, round }; holes.push(g); return g; };
    if (i !== 0) turretLights(F, m, at, out);
    out.push(...skin(flat({ F, s: (q) => q }), 0.004, F.length - 0.004, 0, top, holes));
  }
  out.push(...gutter(octagonPath(NW.c, NW.flat, [1, 0, 7, 6, 5]), top - 0.05, top + 0.45, { out: 0.34 }), ...cap(NW.c, NW.flat, top + 0.45, 24.4, 25.35));
  return out;
}
export function turretLights(F: Face, m: number, at: (w: number, y0: number, y1: number, d?: number, round?: boolean) => Hole, out: RoofPart[]): void {
  out.push(...sash(F, at(0.76, 0.5, 1.85), { blind: 0 }), ...transomed(F, at(0.88, 3.5, 6.85), 5.55, 5.72), ...sash(F, at(0.88, 8.45, 10.65)), ...sash(F, at(0.88, 12.1, 14.3)));
  for (const d of [-0.22, 0.22]) out.push(...sash(F, at(0.3, 15.9, 17.5, d), { rail: 0.5, blind: 0, head: false }), ...archSash(F, at(0.3, 17.95, 18.95, d, true), { rail: 0, sill: false }), ...arch(F, m + d, 0.3, 18.95, { ring: 0, k: 6 }));
  at(0.74, 15.9, 17.5); at(0.74, 17.95, 18.8);
  out.push(...nearOnly([...ringStones(F, m, 0.86, 18.72, DARK, { deep: 0.24, out: 0.03, k: 11, t0: -0.05 }), bar(F, m - 0.42, m + 0.42, 17.55, 17.9, 0.02, STONE)]), ...column(F, m, -0.1, 0.055, 17.93, 18.82, { wide: 1.7, cap: 0.16 }), ...column(F, m, -0.1, 0.055, 15.9, 17.5, { wide: 1.6, cap: 0.16 }));
}
const octagonPath = (c: AB, d: number, corners: readonly number[]): AB[] => corners.map((i) => octagon(c, d)[i]!);

export function southTurret(): RoofPart[] {
  const out: RoofPart[] = [], top = SE.eave;
  for (const i of [1, 0, 2, 3, 4]) {
    const { F } = faceOf(SE.c, SE.flat, i), m = F.length / 2, holes: Hole[] = [], at = (w: number, y0: number, y1: number, d = 0, round = false): Hole => { const g = { s0: m + d - w / 2, s1: m + d + w / 2, y0, y1, round }; holes.push(g); return g; };
    if (i >= 1 && i <= 3) {
      out.push(...louvres(F, at(0.8, 0.3, 1.8)), ...transomed(F, at(0.86, 3.4, 6.75), 5.65, 5.8), ...sash(F, at(0.86, 8.55, 10.75)), ...sash(F, at(0.86, 12.1, 14.25)));
      for (const d of [-0.24, 0.24]) out.push(...archSash(F, at(0.33, 15.35, 17.05, d, true), { rail: 0.45 }), ...arch(F, m + d, 0.33, 17.05, { ring: 0, k: 6 }));
      at(0.81, 15.35, 16.88);
      out.push(...nearOnly(ringStones(F, m, 0.92, 16.92, DARK, { deep: 0.24, out: 0.03, k: 11, t0: -0.05 })), ...column(F, m, -0.1, 0.06, 15.35, 16.92, { wide: 1.7, cap: 0.2 }));
    }
    out.push(...skin(flat({ F, s: (q) => q }), 0.004, F.length - 0.004, 0, top, holes));
  }
  out.push(...gutter(octagonPath(SE.c, SE.flat, [5, 4, 3, 2, 1, 0]), top - 0.05, top + 0.42, { out: 0.34 }), ...cap(SE.c, SE.flat, top + 0.42, 22.6, 23.5));
  return out;
}

export const BOW_LINE = (from = 0, to = 90): AB[] => ring(C, bow, turn(from, to, Math.max(1, Math.round(Math.abs(to - from) / 9))));
export function cornice(path: readonly AB[]): RoofPart[] {
  const out = [course(path, 14.95, 15.12, 0.06, DARK), course(path, 15.12, 15.55, 0.1, '#6d5e4b'), course(path, 15.55, 15.72, 0.3, PALE), course(path, 15.72, 15.95, 0.42, '#bab099')];
  path.slice(1).forEach((q, i) => { const p = path[i]!, S = side(p, q), F = S.F; if (F.length > 0.3) out.push(...chequers({ length: F.length, path: (u, v) => [F.at(u, 0.1), F.at(v, 0.1)] }, 0, F.length, 15.14, 15.53, PALE, { pitch: 0.2, out: 0.09, rows: 3 })); });
  return out;
}
