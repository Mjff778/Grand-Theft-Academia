import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';
import { bar, box, CONCRETE, IRON, onWest, onEast, PAINT, PAINT_DARK, painted, range, WHITE, type P3 } from './windle-house-pieces.ts';
import { HEDGE, KERB, PORCH, SIGN, STEPS } from './windle-house-plan.ts';

const WALK = '#aca69c';
const steps = (): RoofPart[] => {
  const { a0, a1, b, tread, risers } = STEPS, rise = PORCH.floor / risers;
  const rail = (a: number): RoofPart[] => {
    const t = 0.02, post = (d: number, y0: number, y1: number): RoofPart => onWest.slab(a - t, d - t, a + t, d + t, y0, y1, IRON), pole = (p: readonly [number, number], q: readonly [number, number]): RoofPart => onWest.hull(IRON, ...[p, q].flatMap(([d, y]): P3[] => [[a - t, d, y - 0.045], [a + t, d, y - 0.045], [a - t, d, y], [a + t, d, y]]));
    return nearOnly([pole([2.44, 2.06], [2.66, 2.06]), pole([2.64, 2.06], [4.36, 1.1]), post(2.6, PORCH.floor, 2.04), post(4.1, rise, 1.22), pole([4.34, 1.11], [4.5, 1.02])]);
  };
  return [
    onWest.hull(WALK, ...([[0, 0], [0.25, 0.03]] as const).flatMap(([k, y]) => [4.95 + k, 8.1 - k].flatMap((a): P3[] => [[a, b + tread * (risers - 1) - 0.05, y], [a, 7.3 - k, y]]))),
    ...range(risers - 1).map((i) => onWest.slab(a0 - 0.1, i === 0 ? PORCH.out + 0.01 : b + tread * (i - 1) + 0.1, a1 + 0.1, b + tread * (i + 1), 0, PORCH.floor - rise * (i + 1), PAINT)),
    ...nearOnly(range(risers).flatMap((i) => [onWest.slab(a0 - (i ? 0.11 : 0), b + tread * i - 0.06, a1 + (i ? 0.11 : 0), b + tread * i + 0.025, PORCH.floor - rise * i - 0.035, PORCH.floor - rise * i + 0.004, PAINT), onWest.slab(a0 - 0.08, b + tread * i - 0.05, a1 + 0.08, b + tread * i + 0.006, PORCH.floor - rise * (i + 1) + 0.004, PORCH.floor - rise * i - 0.03, PAINT_DARK)])),
    ...rail(5.47), ...rail(7.58),
  ];
};

const LEAF = ['#4b5c33', '#3a4a29', '#5b6b3b'] as const;
const between = (p: LocalXZ, q: LocalXZ): Face => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: LocalXZ = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; return face(p, q, [(p[0] + q[0]) / 2 - n[0], (p[1] + q[1]) / 2 - n[1]]); };
const hedge = (): RoofPart[] => {
  const half = 0.4, top = 1.05, faces = HEDGE.slice(1).map((q, i) => between(HEDGE[i]!, q));
  const skin = faces.flatMap((F) => [half, -half].map((t) => ({ left: F.at(t > 0 ? 0 : F.length, t), right: F.at(t > 0 ? F.length : 0, t), y0: 0.12, y1: top - 0.04 })));
  const ends = [[faces[0]!, 0], [faces.at(-1)!, faces.at(-1)!.length]] as const;
  return [
    ...faces.map((F): RoofPart => ({ type: 'crystal', colour: '#43532e', corners: [-0.05, F.length + 0.05].flatMap((q) => ([[half, 0], [half, top - 0.1], [half - 0.1, top]] as const).flatMap(([t, y]) => [F.at3(q, t, y), F.at3(q, -t, y)])) })),
    { type: 'flecks', density: 42, size: 0.15, out: 0.035, colours: [...LEAF, '#4f6035'], faces: [...skin, ...ends.map(([F, s]) => (s === 0 ? { left: F.at(-0.05, -half), right: F.at(-0.05, half), y0: 0.12, y1: top - 0.06 } : { left: F.at(s + 0.05, half), right: F.at(s + 0.05, -half), y0: 0.12, y1: top - 0.06 }))] },
  ];
};
type Kit = typeof onWest;
const SHRUBS: readonly (readonly [K: Kit, a: number, b: number, r: number, h: number, kind: 0 | 1 | 2])[] = [
  [onWest, 1.1, 2.95, 0.6, 1.0, 0], [onWest, 2.4, 3.0, 0.65, 1.25, 1], [onWest, 3.65, 3.05, 0.65, 1.35, 0], [onWest, 4.75, 3.45, 0.55, 0.9, 2], [onWest, 8.5, 3.35, 0.65, 1.3, 1], [onWest, 9.6, 1.1, 0.7, 1.3, 0], [onWest, 11.1, 0.95, 0.6, 1.1, 1],
  [onWest, 13.3, 1.7, 0.6, 1.35, 1], [onWest, 14.9, 1.95, 0.65, 1.2, 0], [onWest, 16.6, 1.55, 0.6, 1.1, 0],
  [onWest, -0.35, -0.9, 0.75, 1.6, 0], [onWest, -0.45, -2.6, 0.65, 1.0, 2], [onWest, -0.7, -6.6, 0.55, 1.1, 0], [onEast, 11.0, -3.2, 0.95, 1.9, 0], [onEast, 8.9, -3.1, 0.9, 1.6, 0], [onEast, 5.6, -3.4, 0.8, 1.3, 1], [onWest, 6.2, -9.0, 0.75, 1.2, 1],
];
function shrub([K, a, b, r, h, kind]: (typeof SHRUBS)[number], n: number): RoofPart[] {
  let seed = 613 + n * 257; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, tint = [['#34452b', '#3d5132', '#2c3c25'], ['#55652f', '#667339', '#465529'], ['#5a5a30', '#6f3a2c', '#47532b']][kind]!;
  const ring = (q: number, y: number, k: number): P3[] => range(k).map((i) => { const t = (i * 2 * Math.PI) / k + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; });
  const core = [
    K.hull(tint[2]!, ...ring(r * 0.65, 0, 5), ...ring(r * 0.95, h * 0.45, 6), ...ring(r * 0.5, h * 0.93, 4)),
  ];
  return [
    ...(h < 1.25 ? nearOnly(core) : core),
    ...nearOnly(range(34).map((): RoofPart => {
      const t = rnd() * 6.283, v = rnd(), q = r * (v < 0.5 ? 0.9 : 0.93 - (v - 0.5) * 1.1), y = h * (0.12 + v * 0.84), l = 0.1 + rnd() * 0.1, c = [a + q * Math.cos(t), b + q * Math.sin(t)] as const;
      return K.hull(tint[Math.floor(rnd() * 3)]!, ...range(5).map((i): P3 => { const u = i * 1.257 + v * 9; return [c[0] + l * Math.cos(u) * Math.abs(Math.sin(t)) + 0.05 * Math.cos(t), c[1] + l * Math.cos(u) * Math.abs(Math.cos(t)) + 0.05 * Math.sin(t), y + l * Math.sin(u)]; }), [c[0] + 0.08 * Math.cos(t), c[1] + 0.08 * Math.sin(t), y + 0.06], [c[0] - 0.1 * Math.cos(t), c[1] - 0.1 * Math.sin(t), y]);
    })),
  ];
}
const cedar = (): RoofPart[] => {
  const a = 12.5, b = 5.85, ring = (q: number, y: number, k = 7): P3[] => range(k).map((i) => { const t = (i * 2 * Math.PI) / k + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; });
  const tier = (r0: number, y0: number, r1: number, y1: number, c: string): RoofPart => onEast.hull(c, ...ring(r0, y0), ...ring(r1, y1));
  return [tier(0.55, 0.1, 0.72, 1.4, '#2f3f28'), tier(0.72, 1.4, 0.58, 3.4, '#334429'), tier(0.58, 3.4, 0.12, 6.1, '#2f3f28'), ...nearOnly(range(46).map((i): RoofPart => { const y = 0.4 + (i * 5.2) / 46, t = i * 2.4, q = (y < 1.4 ? 0.68 : 0.72 - (y - 1.4) * 0.125) * 0.97, c = [a + q * Math.cos(t), b + q * Math.sin(t)] as const, k = 0.17; return onEast.hull(i % 3 ? '#3a4c2f' : '#2a3823', [c[0] - k * Math.sin(t), c[1] + k * Math.cos(t), y], [c[0] + k * Math.sin(t), c[1] - k * Math.cos(t), y], [c[0], c[1], y + 0.42], [c[0] + 0.1 * Math.cos(t), c[1] + 0.1 * Math.sin(t), y + 0.08], [c[0], c[1], y - 0.12]); }))];
};

const sign = (): RoofPart[] => {
  const F = between(SIGN.right, SIGN.left), back = between(SIGN.left, SIGN.right), L = F.length, blue = '#3c5bb0', p0 = 0.09, p1 = L - 0.09;
  const G = back.at(L / 2, 1)[0] < F.at(L / 2, 1)[0] ? back : F, M: [number, number, number, number][] = [[0, 0, 0, 1], [0, 1, 0.5, 0.4], [0.5, 0.4, 1, 1], [1, 1, 1, 0]];
  return [
    bar(G, -0.02, L + 0.02, 0, 0.17, 0.17, '#4d5153', -0.17), bar(G, p0 - 0.04, p1 + 0.04, 1.08, 2.06, 0.06, '#c9cccb', -0.06),
    ...[p0 + 0.03, p1 - 0.03].map((s) => bar(G, s - 0.045, s + 0.045, 0.15, 1.1, 0.045, '#45494b', -0.045)),
    ...nearOnly([
      ...M.map(([u0, v0, u1, v1]) => { const l = Math.hypot((u1 - u0) * 0.17, (v1 - v0) * 0.17), du = ((v1 - v0) * 0.17 * 0.022) / l, dv = (-(u1 - u0) * 0.17 * 0.022) / l, x0 = p0 + u0 * 0.17, y0 = 2.09 + v0 * 0.17, x1 = p0 + u1 * 0.17, y1 = 2.09 + v1 * 0.17; return G.solid([[x0 - du, y0 - dv], [x1 - du, y1 - dv], [x1 + du, y1 + dv], [x0 + du, y0 + dv]], -0.03, 0.03, blue); }), bar(G, p0 + 0.03, p0 + 0.14, 2.05, 2.1, 0.03, '#45494b', -0.03),
      ...painted(G, p0 + 0.03, 1.91, 0.08, 'WN', blue, 0.065, 0.2), ...painted(G, p0 + 0.03, 1.795, 0.062, 'WINDLE HOUSE', '#4a4f55', 0.065, 0.17), bar(G, p0 + 0.03, p1 - 0.02, 1.66, 1.667, 0.064, '#3b4870', 0.05),
      ...[0.3, 0.33, 0.36].map((w, i) => bar(G, p0 + 0.03, p0 + w + 0.03, 1.6 - i * 0.045, 1.615 - i * 0.045, 0.063, '#8d9296', 0.05)), bar(G, p0 + 0.03, p0 + 0.34, 1.13, 1.155, 0.063, '#6d7276', 0.05),
    ]),
  ];
};

const railing = (): RoofPart[] => {
  const top = 1.24, second = 1.05, foot = 0.24, faces = KERB.slice(1).map((q, i) => between(KERB[i]!, q)), quad = (F: Face, y0: number, y1: number, back: boolean): CrystalPoint[] => { const r = [F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, y1), F.at3(0, 0, y1)]; return back ? r.reverse() : r; };
  const P = between(KERB[4]!, KERB[3]!), board = 0.9, ring8 = (u: number, y: number, r: number): [number, number][] => range(8).map((i) => [u + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4)]);
  return [
    ...nearOnly(faces.map((F) => F.solid(box(-0.03, F.length + 0.03, -0.15, 0.14), -0.22, 0.22, CONCRETE))), ...faces.map((F) => bar(F, 0, F.length, top - 0.045, top, 0.025, IRON, -0.025)),
    ...nearOnly([...faces.flatMap((F) => [bar(F, 0, F.length, second - 0.035, second, 0.02, IRON, -0.02), bar(F, 0, F.length, foot - 0.03, foot, 0.02, IRON, -0.02), bar(F, -0.025, 0.025, 0.1, top - 0.02, 0.025, IRON, -0.025)]), bar(faces.at(-1)!, faces.at(-1)!.length - 0.05, faces.at(-1)!.length, 0.1, top - 0.02, 0.025, IRON, -0.025),
      bar(P, board, board + 0.3, 0.68, 1.14, 0.045, WHITE, 0.03), P.solid(ring8(board + 0.15, 0.99, 0.11), 0, 0.05, '#a8433a'), P.solid(ring8(board + 0.15, 0.99, 0.075), 0, 0.055, WHITE), bar(P, board + 0.12, board + 0.18, 0.94, 1.04, 0.062, IRON, 0), ...range(3).map((i) => bar(P, board + 0.05, board + 0.25, 0.73 + i * 0.045, 0.75 + i * 0.045, 0.055, IRON, 0))]),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.135, width: 0.018, out: 0.004, colour: IRON, faces: faces.flatMap((F) => [quad(F, foot, second, false), quad(F, foot, second, true)]) },
  ];
};
export const grounds = (): RoofPart[] => [...steps(), ...hedge(), ...SHRUBS.flatMap(shrub), ...cedar(), ...sign(), ...railing()];
