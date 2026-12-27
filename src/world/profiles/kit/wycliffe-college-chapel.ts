import type { RoofPart } from '../../appearance/profile.ts';
import { CHANCEL, CHAPEL, ORGAN, polar, side, type AB } from './wycliffe-college-plan.ts';
import { bar, BROWN, buttress, fence, gutter, hull, IRON, nearOnly, range, ridged, roof, SLATE, SLATE_LINE, table, wall, win, type P3 } from './wycliffe-college-pieces.ts';

const { a0, a1, b0, b1, mid, eave, ridge } = CHAPEL, BASE = 1.9, LOOK = { colour: SLATE, line: SLATE_LINE } as const, APEX = ridge + 0.35, SHOULDER = eave + 0.25, GLASS = '#2f3537';

function nave(): RoofPart[] {
  const out: RoofPart[] = [], light = (b: number) => win(b, 1.05, 3.2, 6, { head: 'round', ring: 0.28, hood: true, rail: 0, blind: 0, frame: '#8f8172', glass: GLASS });
  const E = side([a1, b1], [a1, b0]), W = side([a0, ORGAN.b1], [a0, b1]);
  out.push(...wall([a1, b1], [a1, b0], eave, [-11.7, -8.6, -5.5, -2.4, 0.7].map(light), { base: BASE, strings: [3] }), ...wall([a0, ORGAN.b1], [a0, b1], eave, [-5.5, -2.4, 0.7].map(light), { base: BASE, strings: [3] }));
  out.push(...table(E.F, 0, E.F.length, 6.75), ...table(W.F, 0, W.F.length, 6.75), ...gutter([[a1, b1 - 0.5], [a1, b0 + 0.5]], eave + 0.03, { out: 0.24, dentils: false }), ...gutter([[a0, ORGAN.b1], [a0, b1 - 0.5]], eave + 0.03, { out: 0.24, dentils: false }));
  for (const b of [-13.2, -10.15, -7.05, -3.95, -0.85, 1.75]) out.push(...tall(E, E.s(b)));
  for (const b of [-7.05, -3.95, -0.85, 1.75]) out.push(...tall(W, W.s(b)));
  out.push(...wall([a1, b0], [a0, b0], SHOULDER, [], { base: BASE, gable: { mid, shoulder: SHOULDER, apex: APEX } }));
  out.push(...wall([a0, b1], [a1, b1], SHOULDER, [win(mid, 1.5, 5.9, 7.1, { head: 'round', ring: 0.28, rail: 0, blind: 0, frame: '#8f8172', glass: GLASS })], { base: BASE, gable: { mid, shoulder: SHOULDER, apex: APEX } }));
  const N = side([a1, b0], [a0, b0]); out.push(ridged(N, -0.14, N.F.length + 0.14, N.F.length / 2, eave + 0.02, ridge, 0.3, b1 - b0 - 0.3, LOOK));
  return out;
}
const tall = (S: ReturnType<typeof side>, s: number): RoofPart[] => [...buttress(S, s - 0.3, s + 0.3, 0.62, BASE, 3.6, 8.1), S.F.solid([[s - 0.3, 5.75], [s + 0.3, 5.75], [s + 0.3, 5.95], [s - 0.3, 5.95]], -0.02, 0.46, BROWN)];

function apse(): RoofPart[] {
  const { c, r, eave: y, tip, turns } = CHANCEL, P = polar(c, r, turns), out: RoofPart[] = [], fine: RoofPart[] = [];
  range(P.length - 1).forEach((i) => {
    const l = P[i]!, q = P[i + 1]!, S = side(l, q), m = (l[0] + q[0]) / 2;
    const at = Math.abs(q[0] - l[0]) > Math.abs(q[1] - l[1]) ? m : (l[1] + q[1]) / 2;
    out.push(...wall(l, q, y, [win(at, 0.78, 3.4, 5.6, { head: 'round', ring: 0.24, hood: true, rail: 0, blind: 0, frame: '#a08a70', glass: GLASS })], { base: BASE, strings: [3.2], depth: 0.32 }), ...table(S.F, 0, S.F.length, y - 0.6));
  });
  for (const [i, d] of turns.slice(1, -1).entries()) {
    const p = P[i + 1]!, t = (d * Math.PI) / 180, u: AB = [Math.cos(t), Math.sin(t)], l: AB = [p[0] + u[0] * 0.3, p[1] + u[1] * 0.3], q: AB = [p[0] - u[0] * 0.3, p[1] - u[1] * 0.3];
    out.push(...buttress(side(l, q), 0.02, 0.58, 0.42, BASE, 2.9, 4.6, { gable: false }));
  }
  out.push(...gutter(P, y + 0.05, { out: 0.26, colour: '#4d6a5e', dentils: false }));
  const lip = polar(c, r + 0.24, turns), top: P3 = [c[0], b0 - 0.02, tip], low: P3[] = lip.map(([a, b]) => [a, b, y + 0.05]);
  out.push(roof([...low, ...low.map(([a, b, v]): P3 => [a, b, v - 0.14]), top], range(low.length - 1).map((i) => [low[i]!, low[i + 1]!, top]), LOOK));
  for (const p of low) fine.push(hull(SLATE_LINE, [p[0] - 0.06, p[1], p[2] + 0.03], [p[0] + 0.06, p[1], p[2] + 0.03], [top[0] - 0.05, top[1], top[2] + 0.03], [top[0] + 0.05, top[1], top[2] + 0.03], [p[0], p[1], p[2] - 0.05]));
  return [...out, ...nearOnly(fine)];
}
function organ(): RoofPart[] {
  const { a, b0: p, b1: q, mid: m, shoulder, apex, eave: y } = ORGAN, l: AB = [a, p], r: AB = [a, q], S = side(l, r), out: RoofPart[] = [];
  out.push(...wall(l, r, shoulder, [], { base: BASE, gable: { mid: m, shoulder, apex } }), ...wall([a0, p], [a, p], y, [], { base: BASE }), ...wall([a, q], [a0, q], y, [], { base: BASE }));
  out.push(...buttress(S, 0.02, 0.62, 0.45, BASE, 2.9, 4.5, { gable: false }), ...buttress(S, S.F.length - 0.62, S.F.length - 0.02, 0.45, BASE, 2.9, 4.5, { gable: false }));
  out.push(ridged(S, -0.1, S.F.length + 0.1, S.F.length / 2, y + 0.1, apex - 0.25, 0.3, 5.6, LOOK), ...gutter([[a0, p], [a, p]], y + 0.1, { out: 0.2, dentils: false }), ...gutter([[a, q], [a0, q]], y + 0.1, { out: 0.2, dentils: false }));
  const F = side([a0, q], [a0, b1]).F; out.push(bar(F, 0.5, 1.4, 2.4, 4.4, 0.02, '#3b2d25'), ...nearOnly([hull(IRON, ...[a0 - 1.1, a0 - 0.2].flatMap((x): P3[] => [[x, q + 0.4, 2.26], [x, q + 1.5, 2.26], [x, q + 0.4, 2.36], [x, q + 1.5, 2.36]])), ...range(11).map((i) => hull(IRON, ...[a0 - 1.1, a0 - 0.2].flatMap((x): P3[] => [[x, q + 1.5 + i * 0.26, 2.12 - i * 0.2], [x, q + 1.76 + i * 0.26, 2.12 - i * 0.2], [x, q + 1.5 + i * 0.26, 2.16 - i * 0.2], [x, q + 1.76 + i * 0.26, 2.16 - i * 0.2]])))]));
  out.push(...fence([[a0 - 1.1, q + 0.4, 2.36], [a0 - 1.1, q + 1.5, 2.36], [a0 - 1.1, q + 4.36, 0.1]], 0.95, IRON), ...fence([[a0 - 0.2, q + 0.4, 2.36], [a0 - 1.1, q + 0.4, 2.36]], 0.95, IRON));
  return out;
}
export const chapel = (): RoofPart[] => [...nave(), ...apse(), ...organ()];
