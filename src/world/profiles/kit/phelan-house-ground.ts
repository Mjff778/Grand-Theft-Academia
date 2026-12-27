import type { RoofPart } from '../../appearance/profile.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { HEDGE, HOUSE, PORCH, REAR, SIGN, side, type AB } from './phelan-house-plan.ts';
import { bar, BASE, fence, forward, hull, IRON, range, slab, STEP, SHADE } from './phelan-house-pieces.ts';

type P = readonly [a: number, b: number, y: number];
const WORN = '#a19c91', BOARDS = '#877c6b', EARTH = '#5b4f41';

const front = (): RoofPart[] => {
  const { a1, b1, wall: t, floor } = PORCH, up = floor / 5, tread = 0.3, at = (i: number): number => -0.02 + tread * i;
  return [
    slab(-0.42, 0.36, 0.05, 2.16, 0, up, STEP), ...range(3).map((i) => slab(at(i), t - 0.02, a1 + 0.02, b1 + 0.02, 0, up * (i + 2), STEP)), slab(at(3), t - 0.02, a1 + 0.02, b1 + 0.02, 0, floor, STEP),
    ...nearOnly([[-0.42, 0.36, 2.16], ...range(4).map((i) => [at(i), 0.65, 1.87])].map(([a, p, q], i) => slab(a! - 0.012, p! + 0.02, a! + 0.05, q! - 0.02, up * (i + 1) - 0.05, up * (i + 1) + 0.003, WORN))),
  ];
};
const back = (): RoofPart[] => {
  const { a1, b1, floor, landing: e, tread, risers, s0, s1 } = REAR, up = floor / risers, b0 = HOUSE.b1 + 0.1, foot = e + tread * (risers - 1), cheek = s0 - 0.28, F = side([e, b1], [e, b0]), h = 0.92;
  const stair = (b: number): RoofPart[] => fence([[e, b, floor], [foot - 0.05, b, up * 0.9]], h, IRON, { pitch: 0.7, width: 0.02, foot: 0.4, thick: 0.02 });
  const lattice = (l: number, r: number): RoofPart[] => [bar(F.F, F.s(r), F.s(l), 0, floor - 0.14, 0.02, SHADE), ...nearOnly(range(Math.floor((r - l) / 0.12)).flatMap((i) => [-1, 1].map((k) => { const s = F.s(r) + 0.02 + i * 0.12, u = s + 0.06 + (k * 0.27), v = s + 0.06 - k * 0.27, c = (x: number): number => Math.min(F.s(l) - 0.01, Math.max(F.s(r) + 0.01, x)); return forward(F.F, 0.02).solid([[c(u), 0.02], [c(u) + 0.02, 0.02], [c(v) + 0.02, floor - 0.16], [c(v), floor - 0.16]], 0, 0.012 + (k + 1) * 0.004, BASE); })))];
  return [
    slab(a1 - 0.02, b0, e, b1, floor - 0.14, floor, BOARDS), ...lattice(b0, cheek), ...lattice(s1, b1),
    slab(a1 + 0.02, b1 - 0.08, e - 0.03, b1 - 0.03, 0, floor - 0.1, SHADE),
    ...range(risers - 1).map((i) => slab(e - 0.15, s0, e + tread * (i + 1), s1, 0, floor - up * (i + 1), BOARDS)), ...nearOnly(range(risers - 1).map((i) => slab(e + tread * i + 0.02, s0 - 0.03, e + tread * (i + 1) + 0.02, s1 + 0.03, floor - up * (i + 1) - 0.035, floor - up * (i + 1) + 0.004, '#978c7a'))),
    ...fence([[a1 + 0.06, b1 - 0.05, floor], [e - 0.05, b1 - 0.05, floor], [e - 0.05, s1 + 0.05, floor]], h, IRON, { pitch: 0.13, width: 0.018, thick: 0.02 }), ...fence([[e - 0.05, s0 - 0.05, floor], [e - 0.05, b0 + 0.04, floor]], h, IRON, { pitch: 0.13, width: 0.018, thick: 0.02 }), ...stair(s0 + 0.04), ...stair(s1 - 0.04),
    hull(STEP, ...[cheek, s0 - 0.04].flatMap((b): P[] => [[e - 0.02, b, 0], [16.0, b, 0], [16.0, b, 0.24], [e - 0.02, b, 0.62]])), hull('#4a3329', ...[b0 + 0.02, cheek + 0.02].flatMap((b): P[] => [[e, b, 0], [15.8, b, 0], [15.8, b, 0.1], [e, b, 0.55]])), slab(15.78, b0 - 0.02, 16.05, s0 - 0.04, 0, 0.12, STEP),
  ];
};
const SHRUBS: readonly (readonly [a: number, b: number, r: number, h: number, kind: 0 | 1 | 2])[] = [
  ...([[-1.35, 0.44, 1.05], [-2.15, 0.36, 0.85], [-3.0, 0.42, 0.95], [-3.9, 0.35, 0.75], [-4.85, 0.38, 0.7], [-5.9, 0.3, 0.55]] as const).map(([a, r, h]) => [a, HEDGE.b, r, h, 1] as const),
  [-0.8, 4.2, 0.45, 0.65, 0], [-0.95, 6.35, 0.7, 1.35, 1], [-1.55, 8.9, 1.45, 3.3, 2], [-0.75, 11.4, 1.0, 2.2, 0], [0.1, 13.4, 0.5, 0.9, 1],
  [3.3, -0.9, 0.45, 0.6, 1], [5.0, -1.25, 0.75, 1.25, 0], [7.2, -1.35, 0.55, 0.8, 0], [11.0, -0.95, 0.65, 0.95, 0], [17.7, -0.5, 1.5, 2.7, 0], [17.5, 1.5, 0.8, 0.95, 1], [17.4, 3.0, 0.6, 0.65, 1], [16.75, 8.3, 0.28, 0.35, 1], [13.9, 14.05, 0.6, 1.5, 1],
];
function shrub([a, b, r, h, kind]: (typeof SHRUBS)[number], n: number): RoofPart[] {
  let seed = 71 + n * 137; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, tint = [['#33462b', '#3b5031', '#2c3d26'], ['#4a5c31', '#546638', '#3f5130'], ['#26392a', '#2f4531', '#1f2f24']][kind]!, cone = kind === 2;
  const ring = (q: number, y: number, k: number): P[] => range(k).map((i) => { const t = (i * 2 * Math.PI) / k + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; });
  return nearOnly([
    cone ? hull(tint[2]!, ...ring(r * 0.75, 0, 7), ...ring(r * 0.92, h * 0.25, 7), ...ring(r * 0.5, h * 0.7, 6), [a, b, h]) : hull(tint[2]!, ...ring(r * 0.72, 0, 7), ...ring(r * 0.95, h * 0.4, 8), ...ring(r * 0.8, h * 0.75, 7), ...ring(r * 0.4, h * 0.96, 5)),
    ...range(cone ? 95 : r > 0.9 ? 60 : 26).map((): RoofPart => {
      const t = rnd() * 6.28, v = rnd(), q = cone ? r * (v < 0.25 ? 0.9 : 0.95 * (1.12 - v)) : r * (v < 0.5 ? 0.9 : 0.93 - (v - 0.5) * 1.05), y = h * (0.08 + v * 0.86), l = (0.12 + rnd() * 0.1) * Math.max(1, r * 1.35), c: P = [a + q * Math.cos(t), b + q * Math.sin(t), y];
      return hull(tint[Math.floor(rnd() * 3)]!, ...range(5).map((i): P => { const u = i * 1.257 + v * 9; return [c[0] + l * Math.cos(u) * Math.abs(Math.sin(t)) + 0.05 * Math.cos(t), c[1] + l * Math.cos(u) * Math.abs(Math.cos(t)) + 0.05 * Math.sin(t), y + l * Math.sin(u)]; }), [c[0] + 0.08 * Math.cos(t), c[1] + 0.08 * Math.sin(t), y + 0.06], [c[0] - 0.1 * Math.cos(t), c[1] - 0.1 * Math.sin(t), y]);
    }),
  ]);
}
const sign = (): RoofPart[] => {
  const { a, b } = SIGN, l: AB = [a, b - 0.48], r: AB = [a, b + 0.48], F = side(l, r).F, L = F.length, POST = '#4b5558', BLUE = '#2f55b8', write = (s: number, y: number, h: number, t: string, c: string): RoofPart[] => lettering(F, s, y, h, t, c, { bold: 0.22, t: 0.06, deep: 0.05 });
  return [
    slab(a - 0.2, b - 0.6, a + 0.2, b + 0.6, 0, 0.14, '#5d6665'), ...[0.16, L - 0.16].map((s) => bar(F, s - 0.05, s + 0.05, 0.1, 1.05, 0.03, POST, -0.06)), bar(F, 0, L, 0.95, 1.92, 0.06, '#c9ccc9', -0.09),
    ...nearOnly([...write(0.08, 1.74, 0.13, 'PH', BLUE), bar(F, 0.08, 0.38, 1.6, 1.655, 0.066, '#33383d'), bar(F, 0.42, 0.68, 1.6, 1.655, 0.066, '#33383d'), bar(F, 0.08, L - 0.08, 1.46, 1.472, 0.066, BLUE), ...write(-0.02, 1.94, 0.18, 'M', BLUE)]),
  ];
};
export const grounds = (): RoofPart[] => [...front(), ...back(), ...SHRUBS.flatMap(shrub), ...sign(), hull(EARTH, ...[[HEDGE.a0 - 0.1, HEDGE.b - 0.4], [HEDGE.a1 + 0.1, HEDGE.b - 0.4], [HEDGE.a1 + 0.1, HEDGE.b + 0.4], [HEDGE.a0 - 0.1, HEDGE.b + 0.4]].map(([p, q]): P => [p!, q!, 0.0]), ...[[HEDGE.a0, HEDGE.b], [HEDGE.a1, HEDGE.b]].map(([p, q]): P => [p!, q!, 0.17])), hull(EARTH, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([k, m]): P => [SIGN.a + k! * 0.5, SIGN.b + m! * 0.85, 0]), [SIGN.a, SIGN.b - 0.5, 0.14], [SIGN.a, SIGN.b + 0.5, 0.14])];
