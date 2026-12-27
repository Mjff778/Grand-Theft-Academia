import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { CROSSES, east, north, SLYPE, south, type Side } from './teefy-hall-plan.ts';
import { bar, box, gothic, IRON, range, ring, SHADE, SMOOTH, spandrels, UNDER, WEATHER, hull } from './teefy-hall-walls.ts';

const { b, half, floor, spring, apex, clear } = SLYPE, W = 2 * half, RISE = apex - spring;
export function archway(w: Side, v = W - 0.12): RoofPart[] {
  const F = w.F, s = w.s(b), h = v / 2 + 0.06;
  return [
    ...spandrels(F, s, v, spring, RISE, clear + 0.08, -0.6, 0.02, SMOOTH, 5), ...[-1, 1].map((k) => bar(F, Math.min(s + k * (v / 2), s + k * (half + 0.12)), Math.max(s + k * (v / 2), s + k * (half + 0.12)), 0, spring, 0.02, SMOOTH, -0.6)),
    ...[-1, 1].map((k) => bar(F, Math.min(s + k * (h + 0.05), s + k * (h + 0.42)), Math.max(s + k * (h + 0.05), s + k * (h + 0.42)), 0, spring, 0.05, SMOOTH)),
    ...ring(F, s, v + 0.05, spring, RISE, 0.4, -0.05, 0.05, SMOOTH, 5),
    ...nearOnly([
      ...range(3).flatMap((i) => { const x = v + 0.06 + i * 0.24, t = 0.07 + i * 0.035, c = i === 1 ? SHADE : SMOOTH; return [...ring(F, s, x, spring, RISE + i * 0.13, 0.1, 0, t, c, 5), ...[-1, 1].map((k) => bar(F, s + k * (x / 2 + 0.05) - 0.05, s + k * (x / 2 + 0.05) + 0.05, 0.3, spring, t, c))]; }),
      ...ring(F, s, v + 0.84, spring, RISE + 0.52, 0.12, -0.05, 0.22, WEATHER, 5), ...[-1, 1].map((k) => bar(F, s + k * (v / 2 + 0.5) - 0.14, s + k * (v / 2 + 0.5) + 0.14, spring - 0.12, spring + 0.08, 0.26, WEATHER)),
      ...[-1, 1].map((k) => bar(F, s + k * (h + 0.24) - 0.24, s + k * (h + 0.24) + 0.24, 0, 0.4, 0.16, WEATHER)),
    ]),
  ];
}
const out: RoofPart[] = [], A0 = CROSSES.middle.west, A1 = CROSSES.middle.east, BAYS = 5, L = (A1 - A0 - 1.2) / BAYS;
{
  const E = east(A1, b - 3, b + 3), F = E.F, s = E.s(b), deep = -(A1 - A0) + 0.55;
  out.push(...spandrels(F, s, W + 0.02, spring - 0.1, RISE - 0.08, clear + 0.04, deep, -0.55, UNDER, 5));
  out.push(...nearOnly(range(BAYS + 1).flatMap((i) => { const t = -0.6 - i * L; return [...ring(F, s, W - 0.14, spring - 0.1, RISE - 0.16, 0.12, t - 0.09, t + 0.09, SMOOTH, 5), ...[-1, 1].map((k) => hull(SMOOTH, ...([[1.75, 0.02], [spring, 0.16]] as const).flatMap(([y, o]) => [-0.13, 0.13].flatMap((q) => [[A1 + t + q, b + k * (half + 0.06), y], [A1 + t + q, b + k * (half - o), y]] as const))))]; })));
  out.push(...nearOnly(range(BAYS).flatMap((i) => { const a0 = A1 - 0.6 - i * L, m = a0 - L / 2, y = apex - 0.22; return [...[[0, -1], [0, 1], [1, -1], [1, 1]].map(([p, k]) => hull(SMOOTH, ...[-0.04, 0.04].flatMap((q) => [[a0 - p! * L + q, b + k! * (half - 0.05), spring], [a0 - p! * L + q, b + k! * (half - 0.05), spring + 0.12], [m + q, b, y], [m + q, b, y + 0.1]] as const))), box(m - 0.12, b - 0.12, m + 0.12, b + 0.12, y - 0.08, y + 0.1, WEATHER)]; })));
}
{
  for (const k of [-1, 1] as const) {
    const wall = b + k * (half + 0.04), inner = wall - k * 0.05, w = k > 0 ? north(wall, A0, A1) : south(wall, A0, A1), F = w.F;
    out.push(box(A0 + 0.5, Math.min(wall, inner), A1 - 0.5, Math.max(wall, inner), floor, 1.12, '#a89e8f'));
    out.push(...nearOnly([
      box(A0 + 0.5, Math.min(wall, wall - k * 0.09), A1 - 0.5, Math.max(wall, wall - k * 0.09), 1.1, 1.2, WEATHER), box(A0 + 0.5, Math.min(wall, wall - k * 0.09), A1 - 0.5, Math.max(wall, wall - k * 0.09), floor, floor + 0.12, WEATHER),
      ...range(BAYS).flatMap((i) => range(3).flatMap((j) => {
        const s = 0.6 + i * L + 0.2 + (j + 0.5) * ((L - 0.4) / 3), g = (L - 0.4) / 3 - 0.12;
        return [F.solid(gothic(s, 1.24, g, 1.95, 0.42, 3), -0.02, 0.018, '#beb4a4'), ...ring(F, s, g, 1.95, 0.42, 0.05, 0, 0.05, SMOOTH, 3), ...[-1, 1].map((q) => bar(F, s + q * (g / 2 + 0.025) - 0.025, s + q * (g / 2 + 0.025) + 0.025, 1.2, 1.95, 0.05, SMOOTH)), bar(F, s - 0.02, s + 0.02, 1.78, 2.1, 0.035, SHADE), bar(F, s - 0.09, s + 0.09, 1.97, 2.01, 0.035, SHADE), ...range(4).map((r) => bar(F, s - g * 0.32, s + g * 0.32, 1.36 + r * 0.09, 1.385 + r * 0.09, 0.024, '#877c6d'))];
      })),
    ]));
  }
}
out.push(box(A0, b - half - 0.04, A1, b + half + 0.04, 0, floor, '#8d857a'));
{
  let seed = 3; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const flags: RoofPart[] = [];
  for (const k of [-1, 1]) for (let a = A0 + 0.04; a < A1 - 0.3; a += 1.22) flags.push(box(a, Math.min(b + k * 0.58, b + k * half), Math.min(a + 1.19, A1 - 0.02), Math.max(b + k * 0.58, b + k * half), floor - 0.02, floor + 0.008, '#aaa193'));
  for (let a = A0 + 0.04; a < A1 - 0.4; a += 0.62) { const c = b - 0.1 + rnd() * 0.3, tone = (): string => ['#8f7f70', '#7d7468', '#9a8d7e', '#867a70', '#a19181'][Math.floor(rnd() * 5)]!, j = (rnd() - 0.5) * 0.16; for (const [p, q, d] of [[b - 0.55, c - 0.015, j], [c + 0.015, b + 0.55, -j]] as const) flags.push(hull(tone(), ...[floor - 0.02, floor + 0.007].flatMap((y) => [[a, p, y], [a + 0.59, p, y], [a + 0.59 + d, q, y], [a + d, q, y]] as const))); }
  out.push(...nearOnly(flags));
}
for (const i of [0, 2, 4]) {
  const a = A1 - 0.6 - (i + 0.5) * L; out.push(box(a - 0.09, b - 0.09, a + 0.09, b + 0.09, 2.62, 2.92, '#d8c89a'), ...nearOnly([box(a - 0.012, b - 0.012, a + 0.012, b + 0.012, 2.95, apex - 0.2, IRON), box(a - 0.13, b - 0.13, a + 0.13, b + 0.13, 2.92, 2.96, IRON), box(a - 0.11, b - 0.11, a + 0.11, b + 0.11, 2.58, 2.62, IRON), ...[-1, 1].flatMap((p) => [-1, 1].map((q) => box(a + p * 0.1 - 0.012, b + q * 0.1 - 0.012, a + p * 0.1 + 0.012, b + q * 0.1 + 0.012, 2.6, 2.94, IRON)))]));
}
export const SLYPE_PARTS: readonly RoofPart[] = out;
