import type { RoofPart } from '../../appearance/profile.ts';
import { circle, loft, ringStones } from './stonework.ts';
import { ab, APSE, BACK, BACK_E, BELL, COURT_GABLE, DINING, END, END_GABLE, FLAT_ROOM, PARTY, PASSAGE, PAV, polar, RIDGE, SERVERY, side, WING, type AB } from './wycliffe-college-plan.ts';
import { along, bar, BRICK, BROWN, COPPER, course, fence, FLAT, forward, FRAME, gutter, hull, IRON, nearOnly, pane, pipe, prism, range, ridged, roof, RUBBED, slab, spandrel, stack, TRIM, wall, wallDormer, win, type P3, type Win } from './wycliffe-college-pieces.ts';

function courtWall(): RoofPart[] {
  const out: RoofPart[] = [], rows = (a: number, w = 1.15): Win[] => [win(a, w, 3.9, 6.2), win(a, w, 7.95, 9.9)], b = BACK;
  const gl: AB = [-30, b], gr: AB = [-20.8, b], gm = -25.4;
  out.push(...wall(gl, gr, 13.6, [-28.3, -22.3].flatMap((a) => [...rows(a), win(a, 1.1, 11.2, 13)]), { base: 1.4, strings: [7.8], gable: { mid: gm, shoulder: 13.6, apex: 18.5, coping: COPPER } }));
  { const G = side(gl, gr); out.push(ridged(G, 0.1, G.F.length - 0.1, G.F.length / 2, 13.55, 18.4, 0.3, 6)); }
  const S = side([-20.8, b], [WING.a0, b]), xs = [-18.3, -15.5, -12.4], third = [...xs.map((a) => win(a, 1.1, 11.2, 13)), win(-8.2, 1.1, 11.2, 13), win(-5.95, 0.9, 11.2, 13)], eave = 13.05, slope = (RIDGE.y - eave) / (b - RIDGE.b);
  out.push(...wall([-20.8, b], [WING.a0, b], eave, [...[-18.3, -15.5, -12.4, -8.2, -5.95].flatMap((a) => (a === -15.5 ? [win(a, 1.15, 7.95, 9.9)] : rows(a, a === -5.95 ? 0.9 : 1.15))), ...third], { base: 1.4, strings: [7.8] }));
  for (const [a, half, apex] of [[-18.3, 1.35, 15.9], [-15.5, 1.35, 15.9], [-12.4, 1.35, 15.9], [-6.7, 2.4, 17]] as const) out.push(...gablet(S.s(a), half, eave, apex, slope, S));
  const ends = [-20.8, -19.65, -16.95, -16.85, -14.15, -13.75, -11.05, -9.1];
  for (const i of range(4)) if (ends[2 * i + 1]! - ends[2 * i]! > 0.3) out.push(...gutter([[ends[2 * i]!, b], [ends[2 * i + 1]!, b]], eave + 0.04, { out: 0.24 }));
  out.push(...pipe(S.F, S.s(-20.5), eave - 0.3), ...pipe(S.F, S.s(-10.3), eave - 0.3));
  const E = side([PARTY, BACK_E], [PAV.a0, BACK_E]);
  out.push(...wall([WING.a1, BACK_E], [PAV.a0, BACK_E], 14.85, [8.3, 9.9, 12.5].flatMap((a) => [win(a, 1.15, 4, 6.2), win(a, 1.15, 7.95, 9.9), win(a, 1.15, 11.3, 13.1)]).concat([4, 7.9, 11.2].map((y) => win(16.6, 1, y, y + 2.05))), { base: 1.4, bands: [[10.3, 10.6]], strings: [7.8] }), ...gutter([[PARTY, BACK_E], [PAV.a0, BACK_E]], 14.9, { out: 0.26 }));
  for (const [i, y] of [3.9, 7.8, 11.1].entries()) { out.push(...nearOnly([slab(15.3, BACK_E, 18.2, BACK_E + 1.05, y - 0.08, y, IRON)]), ...fence([[15.3, BACK_E, y], [15.3, BACK_E + 1.05, y], [18.2, BACK_E + 1.05, y]], 1, IRON)); if (i) { const v = [3.9, 7.8, 11.1][i - 1]!; out.push(...nearOnly([0.35, 0.95].map((d) => hull(IRON, ...[0, 0.18].flatMap((u): P3[] => [[15.4, BACK_E + d, v + u], [17.9, BACK_E + d, y - 0.2 + u], [15.4, BACK_E + d + 0.05, v + u], [17.9, BACK_E + d + 0.05, y - 0.2 + u]]))))); } }
  { const at = (y: number): number => BACK_E + 0.05 - ((y - 14.9) / (RIDGE.y - 14.9)) * (BACK_E - RIDGE.b), c = 11.8, lo = 16.1, hi = 18.3, f = at(lo) + 0.02; out.push(hull(COPPER, [c - 1.1, f, lo], [c + 1.1, f, lo], [c, f, hi], [c, at(hi), hi], [c - 1.1, f - 0.3, lo], [c + 1.1, f - 0.3, lo]), hull(TRIM, [c - 0.75, f - 0.02, lo + 0.12], [c + 0.75, f - 0.02, lo + 0.12], [c, f - 0.02, hi - 0.3], [c - 0.75, f + 0.03, lo + 0.12], [c + 0.75, f + 0.03, lo + 0.12], [c, f + 0.03, hi - 0.3])); }
  return out;
}
function gablet(s: number, half: number, foot: number, apex: number, slope: number, S: ReturnType<typeof side>): RoofPart[] {
  const F = S.F, back = (apex - foot) / slope + 0.4, P = (u: number, t: number, y: number): P3 => [...S.p(s + u, -t), y], out: RoofPart[] = [];
  out.push(F.solid([[s - half, foot - 0.02], [s + half, foot - 0.02], [s, apex - 0.1]], -0.5, -0.006, BRICK));
  const l = P(-half - 0.05, 0.1, foot), r = P(half + 0.05, 0.1, foot), t = P(0, 0.1, apex), tb = P(0, back, apex), lb = P(-half, 0.5, foot), rb = P(half, 0.5, foot);
  out.push(roof([l, r, t, lb, rb, tb], [[l, t, tb], [r, t, tb]]));
  for (const k of [-1, 1]) out.push(F.solid([[s + k * (half + 0.12), foot - 0.06], [s + k * (half - 0.14), foot - 0.06], [s, apex - 0.16], [s, apex + 0.14]], -0.3, 0.12, COPPER));
  return out;
}
function bell(): RoofPart[] {
  const { a0, a1, b, sill, top } = BELL, c: AB = [(a0 + a1) / 2, (b + BACK) / 2 + 0.02], half = (a1 - a0) / 2, b0 = b - 2 * half, out: RoofPart[] = [];
  const C: AB[] = [[a0, b0], [a0, b], [a1, b], [a1, b0]];
  C.forEach((p, i) => { const q = C[(i + 1) % 4]!, S = side(p, q), w = 1.15, s = S.F.length / 2, crown = 19.35, holes = [{ s0: s - w / 2, s1: s + w / 2, y0: 17.6, y1: crown + 0.02 }];
    out.push(...wall(p, q, top, [], { from: i === 3 ? 13 : 0, ...(i === 3 ? {} : { base: 1 }), holes, depth: 0.32 }), ...spandrel(S.F, s, w, crown, w / 2, BRICK, { back: 0.32 }), ...nearOnly(ringStones(S.F, s, w, crown - w / 2, RUBBED, { deep: 0.25, out: 0.03, k: 10 })), bar(S.F, s - 0.75, s + 0.75, 17.45, 17.6, 0.08, BROWN, -0.3)); });
  const box = (d: number): AB[] => C.map(([a, q]) => [a + Math.sign(a - c[0]) * d, q + Math.sign(q - (b0 + b) / 2) * d]);
  out.push(prism(box(0.1), top, top + 0.16, BROWN), prism(box(0.26), top + 0.16, top + 0.32, COPPER), hull(COPPER, ...box(0.24).map(([a, q]): P3 => [a, q, top + 0.3]), [(a0 + a1) / 2, (b0 + b) / 2, 22.4]), slab(a0 + 0.3, b0 + 0.3, a1 - 0.3, b - 0.3, sill - 0.1, sill + 0.06, FLAT));
  { const p = ab((a0 + a1) / 2, (b0 + b) / 2), at = (q: number) => circle(p, q, 8); out.push(...nearOnly([loft(at(0.38), 18, at(0.24), 18.5, '#6f6a50'), loft(at(0.24), 18.5, at(0.1), 18.72, '#6f6a50'), slab((a0 + a1) / 2 - 0.9, (b0 + b) / 2 - 0.06, (a0 + a1) / 2 + 0.9, (b0 + b) / 2 + 0.06, 18.72, 18.86, '#3b2d25')])); }
  return out;
}

function wing(): RoofPart[] {
  const { a0, a1, b1, eave, ridge } = WING, out: RoofPart[] = [], up = (ridge - eave) / (a1 - 0.0), G = COURT_GABLE;
  out.push(...wall([a0, BACK], [a0, b1], eave, [win(1.6, 1, 3.9, 6), win(1.6, 1.05, 8.4, 10.3), win(1.6, 1.05, 11.2, 12.8), win(4, 1.05, 8.4, 10.3), win(4, 1.05, 11.2, 12.8), win(13.9, 1.1, 11.2, 12.8), win(13.9, 1.1, 8.5, 10.4)], { base: 1.1, strings: [8.1] }), ...gutter([[a0, BACK], [a0, G.b0]], eave + 0.04, { out: 0.24 }), ...gutter([[a0, G.b1], [a0, b1 - 0.2]], eave + 0.04, { out: 0.24 }));
  const gl: AB = [G.a, G.b0], gr: AB = [G.a, G.b1], S = side(gl, gr);
  out.push(...wall(gl, gr, G.shoulder, [win(7.15, 1.2, 8.4, 10.35), win(7.15, 1.2, 11.95, 13.55), win(7.15, 1.1, 3.9, 6)], { base: 1.1, holes: [{ s0: S.s(G.mid) - 0.5, s1: S.s(G.mid) + 0.5, y0: 14.45, y1: 15.45 }], gable: { mid: G.mid, shoulder: G.shoulder, apex: G.apex, coping: '#33473f' } }));
  { const s = S.s(G.mid); out.push(...spandrel(S.F, s, 1, 15.45, 0.5), ...range(6).map((i) => { const p = (j: number): [number, number] => [s - 0.5 * Math.cos((Math.PI * j) / 6), 14.95 - 0.5 * Math.sin((Math.PI * j) / 6)], [u, v] = [p(i), p(i + 1)]; return S.F.solid([u, v, [v[0], 14.43], [u[0], 14.43]], -0.32, -0.004, BRICK); }), ...nearOnly([0, 1].flatMap((k) => ringStones(S.F, s, 1, 14.95, FRAME, { deep: 0.1, out: 0.03, k: 8, rise: k ? 0.5 : 0.5 }))), ...nearOnly(range(8).map((i) => { const p = (g: number, e: number): [number, number] => [s + g * Math.cos(e), 14.95 - g * Math.sin(e)], e = (i * Math.PI) / 8, f = ((i + 1) * Math.PI) / 8; return S.F.solid([p(0.5, e), p(0.5, f), p(0.6, f), p(0.6, e)], -0.05, 0.03, FRAME); }))); pane(S.F, s - 0.5, s + 0.5, 14.45, 15.45); }
  for (const [p, q] of [[[a0, G.b0], [G.a, G.b0]], [[G.a, G.b1], [a0, G.b1]]] as [AB, AB][]) out.push(...wall(p, q, G.shoulder, [], { depth: 0.3 }));
  out.push(ridged(S, 0.08, S.F.length - 0.08, S.F.length / 2, G.shoulder - 0.04, G.apex - 0.1, 0.3, 6.6));
  const E = side([a1, END.b0], [a1, BACK_E]);
  out.push(...wall([a1, END.b0], [a1, BACK_E], eave, [win(10.4, 1.1, 4, 5.9), win(13.2, 1.1, 4, 5.9), win(9.3, 1.1, 8.4, 10.3), win(11.6, 1.1, 8.4, 10.3), win(14.2, 1.1, 8.4, 10.3), win(5.6, 1.6, 9, 10.7, { lights: 2 }), win(1.4, 1.4, 9, 10.7, { lights: 2 }), win(12.9, 1, 1, 2.2, { rail: 0 })], { base: 0.8, strings: [8.1], holes: [{ s0: E.s(5.6) - 1.3, s1: E.s(5.6) + 1.3, y0: 11.4, y1: 13.05 }] }));
  pane(E.F, E.s(5.6) - 1.3, E.s(5.6) + 1.3, 11.4, 13.25, { lights: 3 }); out.push(...wallDormer(E, win(5.6, 2.6, 11.4, 13.25), eave, { half: 1.7, head: 13.5, apex: 15.9, rise: up }));
  for (const b of [10.3, 13.1, 16.1]) out.push(...dormer(side([a1, b + 1], [a1, b - 1]), eave, up)); out.push(...dormer(side([a0, 12.9], [a0, 14.9]), eave, up));
  out.push(...gutter([[a1, END.b0], [a1, 7.6]], eave + 0.04, { out: 0.24 }), ...gutter([[a1, 3.6], [a1, 0.6]], eave + 0.04, { out: 0.24 }));
  const N = side([a1, BACK], [a0, BACK]); out.push(ridged(N, 1, N.F.length + 0.12, N.F.length / 2, eave + 0.02 + 1 * up, ridge, -4.5, b1 + 1.2 - BACK, { y0r: eave - 0.1, hip: 4.4 }));
  { const S2 = side([a1, 7.6], [a1, 3.6]); for (const [p, q] of [[END.b0, 7.6], [3.6, 0.3]] as const) { const f: P3[] = [[a1 + 0.12, p, eave - 0.1], [a1 + 0.12, q, eave - 0.1]], g: P3[] = [[a1 - 1.1, p, eave + 1.12 * up], [a1 - 1.1, q, eave + 1.12 * up]]; out.push(roof([...f, ...g, ...[...f, ...g].map(([a, b]): P3 => [a, b, eave - 0.2])], [[f[0]!, f[1]!, g[1]!, g[0]!]])); } }
  out.push(...stack(-1.2, 8.2, -0.2, 9.2, 16.5, 19.4));
  return out;
}
function dormer(S: ReturnType<typeof side>, eave: number, up: number): RoofPart[] {
  const t0 = 0.95, y = eave + t0 * up - 0.1, F = forward(S.F, -t0), head = y + 1.5, apex = head + 0.85, back = (v: number): number => (v - eave) / up + 0.2, P = (u: number, t: number, v: number): P3 => [...S.p(1 + u, -t), v], w = 0.68;
  const out: RoofPart[] = [hull('#5c6b66', P(-w, t0, y), P(w, t0, y), P(-w, t0, head), P(w, t0, head), P(-w, back(head), head), P(w, back(head), head))];
  pane(F, 1 - 0.46, 1 + 0.46, y + 0.3, head - 0.06, { t: 0.02 }); out.push(F.solid([[1 - w - 0.12, head], [1 + w + 0.12, head], [1, apex - 0.06]], -0.3, 0.06, '#3a5046'));
  const l = P(-w - 0.16, t0 - 0.12, head), r = P(w + 0.16, t0 - 0.12, head), t = P(0, t0 - 0.12, apex), lb = P(-w - 0.16, back(head), head), rb = P(w + 0.16, back(head), head), tb = P(0, back(apex), apex); out.push(roof([l, r, t, lb, rb, tb], [[l, t, tb, lb], [r, t, tb, rb]]));
  return out;
}

function library(): RoofPart[] {
  const { c, r, top } = APSE, out: RoofPart[] = [], T = range(9).map((i) => 184 - i * 22.5), P = polar(c, r, T).map(([a, b]): AB => [Math.max(a, WING.a1), b]);
  range(8).forEach((i) => { const l = P[i]!, q = P[i + 1]!, S = side(l, q), at = Math.abs(q[0] - l[0]) > Math.abs(q[1] - l[1]) ? (l[0] + q[0]) / 2 : (l[1] + q[1]) / 2; out.push(...wall(l, q, top, i === 0 || i === 7 ? [win(at, 0.9, 4, 6.6, { head: 'round', ring: 0.2, rail: 0.6, blind: 0 })] : [win(at, 1.25, 4, 6.6, { head: 'round', ring: 0.2, rail: 0.6, blind: 0 }), win(at, 1.05, 0.7, 2, { rail: 0 })], { base: 0.6, strings: [3.8], depth: 0.32 })); });
  out.push(prism([...polar(c, r - 0.2, T), [WING.a1, -1.4], [WING.a1, 7.7]], top - 0.12, top + 0.05, '#4a4c4f'), course(P, top - 0.08, top + 0.16, 0.14, '#3b3f42', undefined, undefined, { depth: 0.44 }));
  return out;
}

function hall(): RoofPart[] {
  const D = DINING, P = PASSAGE, out: RoofPart[] = [], fine: RoofPart[] = [], WHITE = '#d9d6cb', TIMBER = '#28414b', dm = (D.b0 + D.b1) / 2 + 0.2;
  const W = side([D.a0, D.b0], [D.a0, D.b1]), n = W.F.length;
  out.push(...wall([D.a0, D.b0], [D.a0, D.b1], D.eave + 0.2, [], { base: 0.8 }), W.F.solid([[0, D.eave + 0.18], [n, D.eave + 0.18], [W.s(dm), D.ridge - 0.1]], -0.4, 0.02, WHITE));
  { const m = W.s(dm), T = (s0: number, y0: number, s1: number, y1: number, w = 0.09): RoofPart => { const l = Math.hypot(s1 - s0, y1 - y0), u = (-(y1 - y0) / l) * w, v = ((s1 - s0) / l) * w; return W.F.solid([[s0 - u, y0 - v], [s1 - u, y1 - v], [s1 + u, y1 + v], [s0 + u, y0 + v]], 0, 0.09, TIMBER); }, roofY = (s: number): number => D.eave + 0.2 + (1 - Math.abs(s - m) / (s < m ? m : n - m)) * (D.ridge - D.eave - 0.4);
    out.push(T(0, D.eave + 0.26, n, D.eave + 0.26, 0.13)); fine.push(...[0.18, 0.34, 0.5, 0.66, 0.82].map((f) => T(n * f, D.eave + 0.3, n * f, roofY(n * f) - 0.08)), T(m - 1.5, D.eave + 0.4, m - 0.35, roofY(m - 0.35) - 0.4, 0.07), T(m + 1.5, D.eave + 0.4, m + 0.35, roofY(m + 0.35) - 0.4, 0.07));
    for (const [s, k] of [[-0.45, 1], [n + 0.45, -1]] as const) out.push(W.F.solid([[s, D.eave - 0.12], [s, D.eave + 0.16], [m, D.ridge + 0.18], [m, D.ridge - 0.14]], -0.1, 0.42, TIMBER));
  }
  out.push(...wall([D.a0, D.b1], [WING.a0, D.b1], D.eave, [-12.6, -10, -7.4].map((a) => win(a, 1.6, 2.6, 5.4, { lights: 2, head: 'seg', ring: 0.24 })), { base: 0.8 }), ...wall([WING.a0, D.b0], [P.a1, D.b0], D.eave, [-10.6, -8.2].map((a) => win(a, 1.5, 2.8, 5.4, { lights: 2 })), { base: 0.8 }));
  out.push(ridged(W, -0.35, n + 0.35, W.s(dm), D.eave - 0.05, D.ridge, 0.15, 9.4), ...gutter([[D.a0, D.b1], [WING.a0, D.b1]], D.eave - 0.02, { out: 0.36, dentils: false }), ...gutter([[WING.a0, D.b0], [D.a0, D.b0]], D.eave - 0.02, { out: 0.36, dentils: false }));
  const L = side([P.a0, BACK], [P.a0, 10.2]), R = side([P.a1, D.b0], [P.a1, BACK]), wide = [2.8, 5.7, 8.7].map((b) => win(b, 2.3, 0.25, 1.75, { head: 'round', ring: 0, rail: 0.6, lights: 3, blind: 0, sill: false }));
  const flatArch = wide.map((q) => ({ s0: L.s(q.at) - q.w / 2, s1: L.s(q.at) + q.w / 2, y0: q.y0, y1: q.y1 + 0.02 }));
  out.push(...wall([P.a0, BACK], [P.a0, 10.2], P.eave, [2.8, 5.7, 8.7].map((b) => win(b, 1.45, 3.75, 4.55, { rail: 0, lights: 3, blind: 0, lintel: 0.18 })), { holes: flatArch }));
  for (const q of wide) { const s = L.s(q.at); pane(L.F, s - q.w / 2, s + q.w / 2, q.y0, q.y1, { lights: 4 }); out.push(...spandrel(L.F, s, q.w, q.y1, 0.85, BRICK, { k: 8 })); fine.push(...ringStones(L.F, s, q.w, q.y1 - 0.85, RUBBED, { deep: 0.26, out: 0.025, k: 13, rise: 0.85 }), bar(forward(L.F, -0.18), s - q.w / 2, s + q.w / 2, 1.02, 1.12, 0.09, FRAME, 0)); }
  out.push(...wall([P.a1, D.b0], [P.a1, BACK], P.eave, [2.8, 5.7, 8.7].map((b) => win(b, 1.2, 2.2, 4)), {}), along(L, -0.1, L.F.length + 1.6, -0.3, P.eave - 0.02, (P.a1 - P.a0) / 2, P.ridge, P.a1 - P.a0 + 0.3, P.eave - 0.02), ...gutter([[P.a0, BACK], [P.a0, 10]], P.eave + 0.02, { out: 0.3, dentils: false }), ...gutter([[P.a1, D.b0], [P.a1, BACK]], P.eave + 0.02, { out: 0.3, dentils: false }));
  const V = SERVERY; V.slice(1).forEach((q, i) => { const p = V[i]!, S = side(p, q), w = S.F.length, vert = Math.abs(q[0] - p[0]) < Math.abs(q[1] - p[1]), at = vert ? (p[1] + q[1]) / 2 : (p[0] + q[0]) / 2; if (i === 0) out.push(...wall(p, q, 4.35, [win(-18.6, 1, 1.5, 4, { lights: 3, rail: 0.5, blind: 0 })], { base: 1.2 })); else out.push(...wall(p, q, 4.35, i === 4 ? [win(-18.4, 1, 1.5, 4, { lights: 3, blind: 0 })] : [win(at, Math.min(1, w - 0.4), 1.5, 4, { lights: 3, rail: 0.5, blind: 0 })], { base: 1.2, depth: 0.3 })); });
  { const o = 0.32, y = 4.36, f: P3[] = [[-16.4, 10.1 - o, y], [-20.33, 10.1 - o, y], [-21.42, 10.87, y], [-21.42, 13.23, y], [-20.33, 14 + o, y], [-16.4, 14 + o, y]], t0: P3 = [-19, 12.05, 6.15], t1: P3 = [-15.2, 12.05, 6.15]; out.push(roof([...f, ...f.map(([a, b, v]): P3 => [a, b, v - 0.14]), t0, t1], [[f[0]!, f[1]!, t0, t1], [f[1]!, f[2]!, t0], [f[2]!, f[3]!, t0], [f[3]!, f[4]!, t0], [f[4]!, f[5]!, t1, t0]]), ...gutter(V, 4.4, { out: 0.3, dentils: false })); }
  out.push(...stack(-14.4, 16.6, -13.6, 17.3, 4, 12.2));
  return [...out, ...nearOnly(fine)];
}

function end(): RoofPart[] {
  const { a0, a1, b0, b1, ridge, y, north, south } = END, G = END_GABLE, out: RoofPart[] = [];
  out.push(...wall([a1, b1], [a1, b0], south, [win(24.4, 1.1, 3.4, 5.2), win(24.4, 1.1, 7, 8.8), win(18.6, 1.1, 3.4, 5.2), win(18.6, 1.1, 7, 8.8), win(20.7, 0.9, 10.7, 12.3), win(21.9, 0.9, 10.7, 12.3), win(21.3, 2, 7, 8.8, { lights: 3 })], { base: 0.8, gable: { mid: ridge, shoulder: south, apex: y + 0.15 } }));
  out.push(...wall([a1, b0], [WING.a1, b0], north, [], { base: 0.8 }), ...wall([a0, WING.b1], [a0, b1], 11.1, [win(18.6, 1.05, 8.6, 10.3), win(23, 1.1, 8.9, 10.5)], { base: 0.8 }));
  out.push(...wall([a0, b1], [G.a1, b1], G.shoulder, [win(-2.6, 1.05, 3.4, 5.2), win(0, 1.05, 3.4, 5.2), win(-2.6, 1.05, 7, 8.8), win(0, 1.05, 7, 8.8), win(-1.35, 1, 10.9, 12.5)], { base: 0.8, gable: { mid: G.mid, shoulder: G.shoulder, apex: G.apex } }), ...wall([G.a1, b1], [a1, b1], south, [win(6, 1.05, 3.4, 5.2), win(6, 1.05, 7, 8.8), win(2.6, 1.05, 7, 8.8)], { base: 0.8 }));
  const S = side([a0, b1], [G.a1, b1]); out.push(ridged(S, 0.08, S.F.length - 0.08, S.s(G.mid), G.shoulder - 0.04, G.apex - 0.1, 0.3, 7));
  const n = WING.b1 - 0.2, r: P3[] = [[a1 - 0.3, ridge, y], [-1.5, ridge, y]], f: P3[] = [[a1 - 0.3, b1 + 0.12, south], [a0 + 0.2, b1 - 2, 11.6]], g: P3[] = [[a1 - 0.3, n - 0.2, north - 0.1], [a0 + 0.1, n - 0.2, north - 0.1]];
  out.push(roof([...r, ...g, f[0]!, [G.a1 - 0.3, b1 + 0.12, south], f[1]!, ...[f[0]!, ...g].map(([a, b]): P3 => [a, b, south - 0.16]), [a0 + 0.2, b1 - 2, south]], [[f[0]!, [G.a1 - 0.3, b1 + 0.12, south], r[1]!, r[0]!], [g[0]!, g[1]!, r[1]!, r[0]!]]));
  out.push(...gutter([[G.a1, b1], [a1 - 0.4, b1]], south + 0.04, { out: 0.24 }), ...stack(3.5, b1 - 0.75, 4.75, b1 + 0.08, south - 0.5, 16));
  { const E = side([a1, b1], [a1, b0]), s = E.s(21.3), w = 1.25; out.push(E.F.solid([[s - w, 3.1], [s + w, 3.1], [s + w, 5.7], [s - w, 5.7]], 0, 0.75, FRAME), E.F.solid([[s - w - 0.1, 5.7], [s + w + 0.1, 5.7], [s + w - 0.1, 6], [s - w + 0.1, 6]], 0, 0.85, '#4c5b57'), E.F.solid([[s - w + 0.2, 2.7], [s + w - 0.2, 2.7], [s + w, 3.12], [s - w, 3.12]], 0, 0.6, FRAME)); pane(E.F, s - w + 0.12, s + w - 0.12, 3.75, 5.5, { t: 0.77, lights: 3 }); }
  const R = FLAT_ROOM;
  out.push(...wall([R.a0, R.b0], [R.a0, R.b1], R.top, [win(22.6, 1.4, 5.6, 7.3, { lights: 2 }), win(22.6, 1.1, 2.6, 4.3)], { base: 0.6 }), ...wall([R.a0, R.b1], [a0, R.b1], R.top, [win(-6, 2.2, 6, 7.5, { lights: 4, rail: 0 }), win(-6, 1.1, 2.6, 4.3)], { base: 0.6 }), ...wall([a0, R.b0], [R.a0, R.b0], R.top, [win(-6, 1.1, 5.6, 7.3)], { base: 0.6 }));
  out.push(slab(R.a0 + 0.2, R.b0 + 0.2, a0, R.b1 - 0.2, R.top - 0.12, R.top + 0.04, FLAT), course([[a0, R.b0], [R.a0, R.b0], [R.a0, R.b1], [a0, R.b1]], R.top - 0.06, R.top + 0.16, 0.1, '#8c918f', undefined, undefined, { depth: 0.36 }));
  return out;
}
export const back = (): RoofPart[] => [...courtWall(), ...bell(), ...wing(), ...library(), ...hall(), ...end()];
