import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { number59 } from './teefy-hall-court.ts';
import { fenceA, FENCE, side, SIGNS } from './teefy-hall-plan.ts';
import { at3, bar, box, hull, IRON, range, SHADE, SMOOTH, strap, WEATHER, type P3 } from './teefy-hall-walls.ts';

const out: RoofPart[] = [];
const PIER = '#a39a8b', TOP = 1.42, BAR = '#1f2223';
const ring8 = (a: number, b: number, r: number, y: number): P3[] => range(8).map((i): P3 => { const q = ((i + 0.5) * Math.PI) / 4; return [a + r * Math.cos(q), b + r * Math.sin(q), y]; });

for (const [b0, b1] of FENCE.runs) {
  const p = (b: number, t: number, y: number): P3 => [fenceA(b) + t, b, y], k = FENCE.kerb;
  out.push(hull(PIER, ...[b0, b1].flatMap((b) => [p(b, -0.2, 0), p(b, 0.2, 0), p(b, -0.2, k - 0.06), p(b, 0.2, k - 0.06), p(b, -0.12, k), p(b, 0.12, k)])));
  const stops = [b0, ...FENCE.piers.filter((b) => b > b0 + 0.5 && b < b1 - 0.5), b1];
  for (const [i, s] of stops.slice(1).entries()) {
    const from = stops[i]!, e0 = from + 0.24, e1 = s - 0.24, l = e1 - e0, n = Math.round(l / 0.15), step = l / n, q = (b: number, y: number) => at3(fenceA(b), b, y);
    out.push(strap(q(e0, TOP - 0.14), q(e1, TOP - 0.14), 0.045, 0.035, BAR), strap(q(e0, k + 0.12), q(e1, k + 0.12), 0.045, 0.035, BAR));
    const face = [q(e0, k), q(e1, k), q(e1, TOP - 0.06), q(e0, TOP - 0.06)];
    out.push({ type: 'scoreLines', faces: [face, [...face].reverse()], dir: 'ribs', pitch: step, width: 0.026, out: 0.004, colour: BAR });
    out.push(...nearOnly(range(n - 1).flatMap((j) => { const b = e0 + (j + 1) * step, flat = (...pts: [number, number][]): RoofPart => hull(BAR, ...pts.flatMap(([d, y]) => [p(b + d, -0.009, y), p(b + d, 0.009, y)])); return [flat([-0.014, TOP - 0.08], [0.014, TOP - 0.08], [-0.022, TOP + 0.02], [0.022, TOP + 0.02], [0, TOP + 0.12]), flat([-0.014, TOP - 0.05], [0.014, TOP - 0.05], [-0.052, TOP + 0.045], [0.052, TOP + 0.045])]; })));
  }
}
for (const b of [...FENCE.piers]) {
  const a = fenceA(b), sq = (r: number, y0: number, y1: number, c: string, r1 = r): RoofPart => hull(c, ...([[r, y0], [r1, y1]] as const).flatMap(([x, y]): P3[] => [[a - x, b - x, y], [a + x, b - x, y], [a + x, b + x, y], [a - x, b + x, y]]));
  out.push(sq(0.28, 0, 1.66, PIER), sq(0.36, 1.64, 1.73, WEATHER), sq(0.36, 1.73, 1.86, WEATHER, 0.08), ...nearOnly([sq(0.36, 0, 0.2, WEATHER), sq(0.36, 0.2, 0.3, WEATHER, 0.28), ...[0.62, 0.96, 1.3].map((y) => sq(0.284, y, y + 0.014, SHADE))]));
}
const gatePier = (b: number, h: number, number = false): void => {
  const a = fenceA(b), r = 0.3, drum = (y0: number, r0: number, y1: number, r1: number, c: string): RoofPart => hull(c, ...ring8(a, b, r0, y0), ...ring8(a, b, r1, y1));
  out.push(drum(0, r, h - 0.2, r, PIER), drum(h - 0.28, r, h - 0.12, r + 0.1, WEATHER), drum(h - 0.12, r + 0.1, h - 0.02, r + 0.1, WEATHER), drum(0, r + 0.1, 0.3, r + 0.03, WEATHER));
  out.push(...nearOnly([drum(h - 0.72, r + 0.03, h - 0.66, r + 0.03, WEATHER), ...[0.75, 1.15, 1.55].filter((y) => y < h - 0.8).map((y) => drum(y, r + 0.003, y + 0.014, r + 0.003, SHADE)), ...range(16).map((i) => { const q = ((i + 0.5) * Math.PI) / 8, c = Math.cos(q), s = Math.sin(q), R = r + 0.05; return box(a + R * c - 0.05, b + R * s - 0.05, a + R * c + 0.05, b + R * s + 0.05, h - 0.04, h + 0.05, WEATHER); })]));
  for (const i of [0, 2, 4, 6]) {
    const q = (i * Math.PI) / 4, f = r * Math.cos(Math.PI / 8), at = (d: number): [number, number] => [a + f * Math.cos(q) - d * Math.sin(q), b + f * Math.sin(q) + d * Math.cos(q)], F = side(at(0.13), at(-0.13)).F, m = F.length / 2;
    out.push(...nearOnly([bar(F, m - 0.1, m + 0.1, h - 0.58, h - 0.36, 0.012, SHADE), ...[[-0.045, -0.47], [0.045, -0.47], [0, -0.425], [0, -0.515]].map(([d, y]) => bar(F, m + d! - 0.028, m + d! + 0.028, h + y! - 0.028, h + y! + 0.028, 0.03, SMOOTH)), ...(number && (i === 4) ? number59(F, m - 0.115, h - 0.95, 0.165, 0.004, '#26241f') : [])]));
  }
};
const [N1, N2, S1, S2] = FENCE.gates;
gatePier(N1, 2.3); gatePier(N2, 2.3, true); gatePier(FENCE.corner, 2.3);
for (const b of [S1, S2]) {
  const a = fenceA(b), sq = (r: number, y0: number, y1: number, c: string, r1 = r): RoofPart => hull(c, ...([[r, y0], [r1, y1]] as const).flatMap(([x, y]): P3[] => [[a - x, b - x, y], [a + x, b - x, y], [a + x, b + x, y], [a - x, b + x, y]]));
  out.push(sq(0.31, 0, 1.92, PIER), sq(0.31, 1.88, 1.98, WEATHER, 0.4), sq(0.4, 1.98, 2.06, WEATHER));
  const F = side([a - 0.31, b - 0.31], [a - 0.31, b + 0.31]).F;
  out.push(...nearOnly([sq(0.39, 0, 0.3, WEATHER), ...[0.7, 1.1, 1.45].map((y) => sq(0.314, y, y + 0.014, SHADE)), ...range(5).flatMap((i) => [-1, 1].flatMap((k) => { const o = -0.32 + i * 0.16; return [box(a + o - 0.045, b + k * 0.36 - 0.045, a + o + 0.045, b + k * 0.36 + 0.045, 2.04, 2.12, WEATHER), box(a + k * 0.36 - 0.045, b + o - 0.045, a + k * 0.36 + 0.045, b + o + 0.045, 2.04, 2.12, WEATHER)]; })), ...(b === S1 ? number57(F, 0.17, 1.55, 0.2) : [])]));
}
function number57(F: ReturnType<typeof side>['F'], s: number, y: number, h: number): RoofPart[] {
  const c = '#4a463e', u = s + h * 0.8; return [...lettering(F, s, y, h, '5', c, { bold: 0.22, t: 0.002, deep: 0.05 }), bar(F, u, u + h * 0.6, y + h * 0.89, y + h * 1.1, 0.052, c), F.solid([[u + h * 0.12, y], [u + h * 0.34, y], [u + h * 0.6, y + h * 0.95], [u + h * 0.38, y + h * 0.95]], 0, 0.052, c)];
}
const leaf = (b: number): RoofPart[] => {
  const a0 = fenceA(b) + 0.42, l = 1.15, face = [at3(a0, b, 0.12), at3(a0 + l, b, 0.12), at3(a0 + l, b, 1.72), at3(a0, b, 1.72)];
  return [{ type: 'scoreLines', faces: [face, [...face].reverse()], dir: 'ribs', pitch: 0.14, width: 0.024, out: 0.004, colour: BAR }, ...nearOnly([...[0.12, 0.86, 1.0, 1.5, 1.72].map((y) => box(a0, b - 0.02, a0 + l, b + 0.02, y, y + 0.035, BAR)), ...[a0, a0 + l - 0.045].map((a) => box(a, b - 0.025, a + 0.045, b + 0.025, 0.05, 1.92, BAR))])];
};
out.push(...leaf(N1 + 0.36), ...leaf(N2 - 0.36), ...leaf(S1 + 0.38), ...leaf(S2 - 0.38));
{
  const [p, q] = SIGNS.institute;
  for (const [l, r] of [[p, q], [q, p]] as const) {
    const S = side(l, r), F = S.F, L = F.length, m = L / 2, line = (text: string, y: number, size: number, colour: string): RoofPart[] => lettering(F, m - textWidth(text, size) / 2, y, size, text, colour, { bold: 0.24, t: 0.04, deep: 0.04 });
    out.push(...nearOnly([...line('PONTIFICAL', 1.98, 0.13, '#2b4a86'), ...line('INSTITUTE OF', 1.78, 0.13, '#2b4a86'), ...line('MEDIAEVAL', 1.58, 0.13, '#2b4a86'), ...line('STUDIES', 1.38, 0.13, '#2b4a86'), bar(F, 0.12, L - 0.12, 1.26, 1.28, 0.05, '#8a9296'), ...number59(F, m - 0.12, 1.02, 0.15, 0.04, '#5a6468')]));
    if (l === p) { out.push(bar(F, 0, L, 0.85, 2.25, 0.05, '#dcdcd7', -0.05)); for (const s of [0.25, L - 0.25]) out.push(bar(F, s - 0.06, s + 0.06, 0, 0.87, 0.04, '#6c7173', -0.04)); }
  }
}
{
  const [a, b] = SIGNS.plaque, S = side([a, b - 0.44], [a, b + 0.44]), F = S.F, m = F.length / 2;
  out.push(hull('#4b5b74', ...ring8(a, b, 0.07, 0), ...ring8(a, b, 0.07, 1.3)), bar(F, 0, F.length, 1.25, 1.88, 0.03, '#23427a', -0.03), F.solid([[m - 0.16, 1.87], [m + 0.16, 1.87], [m + 0.1, 2.05], [m - 0.1, 2.05]], -0.03, 0.03, '#23427a'));
  out.push(...nearOnly([hull('#4b5b74', ...ring8(a, b, 0.16, 0), ...ring8(a, b, 0.09, 0.22)), ...range(7).map((i) => bar(F, m - 0.36, m + (i === 0 ? 0.12 : 0.36), 1.33 + i * 0.07, 1.35 + i * 0.07, 0.036, '#cdd6e0'))]));
}
export const FENCE_PARTS: readonly RoofPart[] = out;
