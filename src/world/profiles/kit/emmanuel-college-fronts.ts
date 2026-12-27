import type { RoofPart } from '../../appearance/profile.ts';
import * as plan from './emmanuel-college-plan.ts';
import { ab, CAP, CLASP, CORNERS, MAIN, PIER, RAMP, rampAt, side, SOUTH, SOUTH_PORCH, STEPS, TOP, WEST, WEST_PORCH, WING, type AB, type Side } from './emmanuel-college-plan.ts';
import { beds, coping, COPPER, deepArch, glazing, IRON, LEAD, LIME, LIME2, lines, MORTAR, RUBBLE, SETOFF, SHADE, sloped, spout, STEP, strokes, wall, WEATHER } from './emmanuel-college-stone.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, forward, piecesOn, range } from './newman-centre-pieces.ts';
import { face, type Face } from './stonework.ts';

export const { at3, hull, prism, slab, course, block4, slates, pitched, wallAt, fence } = piecesOn(plan);
const S = SOUTH, W = WEST, P = SOUTH_PORCH, Q = WEST_PORCH;
export const steppedCoping = (F: Face, mid: number, steps: readonly (readonly [number, number])[], dir: 1 | -1 = 1): RoofPart[] => steps.flatMap(([half, top], i) => {
  const next = steps[i + 1]?.[0], y = top - CAP, at = (d: number): number => mid + dir * d;
  return (next === undefined ? [[-half - 0.06, half + 0.06]] : [[-half - (i ? 0.06 : 0.1), -next + 0.02], [next - 0.02, half + (i ? 0.06 : 0.1)]]).map(([p, q]) => coping(F, Math.min(at(p!), at(q!)), Math.max(at(p!), at(q!)), y));
});
export const stage = (path: readonly AB[], y0: number, y1: number, depth = 0.35): RoofPart[] => [{ type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth, colour: RUBBLE, surface: 'rough-stone', mortar: MORTAR }, ...bedsAlong(path, y0, y1, true)];
export const bedsAlong = (path: readonly AB[], y0: number, y1: number, drawn = false): RoofPart[] => path.slice(1).map((q, i) => {
  const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return beds(drawn ? face(ab(...p), ab(...q), ab((p[0] + q[0]) / 2 + (q[1] - p[1]) / l, (p[1] + q[1]) / 2 - (q[0] - p[0]) / l)) : wallAt(p, q).F, y0, y1);
});
export const setOffs = (F: Face, s0: number, s1: number, corner: 'left' | 'right', from = 0): RoofPart[] => CLASP.slice(0, CLASP.length - from).flatMap(([top, out], i) => {
  const next = CLASP[i - 1]?.[1] ?? 0, e = out + 0.05;
  return [sloped(F, corner === 'left' ? s0 - e : s0 - 0.03, corner === 'right' ? s1 + e : s1 + 0.03, top - 0.05, e, top + 0.32, next, SETOFF, 0.08)];
});

const WS = side([MAIN.a0, W.b + W.half], [MAIN.a0, MAIN.b1]), WN = side([MAIN.a0, MAIN.b0], [MAIN.a0, W.b - W.half]);
const westSouth = (): RoofPart[] => {
  const { F, s } = WS, G = glazing(), e = F.length;
  for (const [b, w, n] of [[-0.78, 2.85, 5], [3.55, 2.3, 4], [8.48, 3.65, 6], [13.85, 3.7, 6], [19.25, 2.5, 4]] as const) G.add(F, s(b), w, 1.57, 3.1, { lights: n });
  for (const [b, w, n] of [[-0.85, 2.6, 5], [3.55, 2.3, 4], [8.48, 3.65, 6], [13.85, 3.7, 6], [19.25, 2.5, 4]] as const) G.add(F, s(b), w, 5.1, 6.65, { lights: n });
  for (const [b, w, n] of [[-0.75, 2.4, 4], [3.55, 2.3, 4], [8.48, 3.65, 6], [13.85, 3.7, 6], [19.25, 2.5, 4]] as const) G.add(F, s(b), w, 8.85, 12.1, { lights: n, transoms: [10.45] });
  const pier = (b: number): RoofPart[] => PIER.stages.flatMap(([top, out, half], i) => { const next = PIER.stages[i - 1]?.[1] ?? 0; return [
    { type: 'crystal', colour: LIME, corners: [[s(b) - half - 0.05, top - 0.05], [s(b) + half + 0.05, top - 0.05], [s(b) - half - 0.05, top + 0.08], [s(b) + half + 0.05, top + 0.08], [s(b), top + 0.62]].flatMap(([x, y]) => [F.at3(x!, next - 0.05, y!), F.at3(x!, out + 0.05, y!)]) } as RoofPart,
  ]; });
  return [
    ...G.all(), ...pier(PIER.b), beds(F, 0.17, TOP - CAP), coping(F, -0.02, e + 0.1, TOP - CAP), ...[1.55, 6.0, 11.2, 16.8].flatMap((b) => spout(F, s(b), TOP)),
    ...setOffs(F, s(CORNERS.sw.b), e, 'right'), ...stage([[MAIN.a0 - PIER.stages[0][1], PIER.b - PIER.stages[0][2]], [MAIN.a0 - PIER.stages[0][1], PIER.b + PIER.stages[0][2]]], PIER.stages[1][0], PIER.stages[0][0], 0.5),
    ...bedsAlong([[MAIN.a0 - CLASP[1][1], CORNERS.sw.b], [MAIN.a0 - CLASP[1][1], MAIN.b1 + CLASP[1][1]], [CORNERS.sw.a, MAIN.b1 + CLASP[1][1]]], 4.4, CLASP[1][0]),
    ...([[0, 10.55, 12.95], [2, 0, 4.3]] as const).flatMap(([i, y0, y1]) => { const d = CLASP[i][1], { a, b } = CORNERS.sw; return stage([[MAIN.a0 - d, b], [MAIN.a0 - d, MAIN.b1 + d], [a, MAIN.b1 + d]], y0, y1, d + 0.05); }),
    ...[18.5, 20.0].flatMap((b) => [bar(F, s(b) - 0.42, s(b) + 0.42, 0.12, 0.72, 0.075, '#23282c'), ...nearOnly([bar(F, s(b) - 0.55, s(b) + 0.55, 0.7, 0.9, 0.11, LIME2), bar(F, s(b) - 0.03, s(b) + 0.03, 0.12, 0.72, 0.1, LEAD)])]),
  ];
};
const LIBRARY = [-27.2, -22.4, -17.5, -12.6] as const;
const library = (): RoofPart[] => {
  const { F, s } = WN, G = glazing();
  for (const b of LIBRARY) {
    G.add(F, s(b), 2.95, 2, 6.15, { lights: 5, transoms: [3.55, 4.9], jamb: 0.24 });
    G.gothic(F, s(b), 1.08, { sill: 8.4, spring: 10.5, rise: 1.62, lights: 4, heads: 10.45, frame: 0.36, kind: 'pair' });
  }
  return [
    ...G.all(), beds(F, 0.17, TOP - CAP), coping(F, 0, F.length + 0.02, TOP - CAP), ...[-24.8, -19.95, -15.05].flatMap((b) => spout(F, s(b), TOP)),
    ...([[0, 5.2, 0.3], [5.2, 9.9, 0.16]] as const).flatMap(([y0, y1, out], i) => [wall(F, 0.03, 0.62, y0, y1, out), sloped(F, 0.02, 0.66, y1 - 0.04, out + 0.05, y1 + 0.32, i ? 0 : 0.16, WEATHER)]),
  ];
};
const WF = side([W.a, W.b - W.half], [W.a, W.b + W.half]);
const westBay = (): RoofPart[] => {
  const { F, s } = WF, G = glazing(), m = s(W.b), N = side([MAIN.a0, W.b - W.half], [W.a, W.b - W.half]), R = side([W.a, W.b + W.half], [MAIN.a0, W.b + W.half]);
  G.gothic(F, m, 1.06, { sill: 7.35, spring: 10.55, rise: 1.9, lights: 5, heads: 10.35, frame: 0.38, kind: 'net' });
  const casements = nearOnly(range(5).flatMap((i) => { const c = m + (i - 2) * 0.424; return [bar(F, c - 0.16, c - 0.12, 7.45, 9.75, 0.13, IRON), bar(F, c + 0.12, c + 0.16, 7.45, 9.75, 0.13, IRON), bar(F, c - 0.16, c + 0.16, 9.7, 9.75, 0.13, IRON), bar(F, c - 0.16, c + 0.16, 8.55, 8.6, 0.13, IRON)]; }));
  const shoulder = (S1: Side, corner: 'left' | 'right'): RoofPart => sloped(S1.F, corner === 'left' ? -0.05 + 0.14 : 0, S1.F.length + (corner === 'right' ? -0.1 : 0), W.low.top - 0.05, 0.3, W.low.top + 0.4, 0, WEATHER, 0.1);
  return [
    ...G.all(), beds(F, 0.17, W.steps[0][1] - CAP), beds(N.F, 0.17, W.steps[0][1] - CAP), beds(R.F, 0.17, W.steps[0][1] - CAP),
    ...steppedCoping(F, m, W.steps), ...[N, R].map((X) => coping(X.F, X === N ? -1.5 : 0.1, X.F.length + (X === N ? -0.1 : 1.5), W.steps[0][1] - CAP)),
    ...bedsAlong([[MAIN.a0, W.b - W.low.half], [W.a + 0.14, W.b - W.low.half]], 0.17, W.low.top), ...bedsAlong([[W.a + 0.14, W.b + W.low.half], [MAIN.a0, W.b + W.low.half]], 0.17, W.low.top),
    ...casements, shoulder(N, 'right'), shoulder(R, 'left'), ...[-1.75, 1.75].flatMap((d) => spout(F, m + d, W.steps[1][1])),
  ];
};
const RAIL = '#8b8082';
const westPorch = (): RoofPart[] => {
  const F = side([Q.a, Q.b - Q.body], [Q.a, Q.b + Q.body]).F, m = Q.body, G = glazing(), top = Q.top, back = W.a - Q.a;
  G.add(F, m, 3.4, 5.2, 6.52, { lights: 7, quoins: false, jamb: 0.14 });
  const sides = [side([W.a, Q.b - Q.body], [Q.a, Q.b - Q.body]), side([Q.a, Q.b + Q.body], [W.a, Q.b + Q.body])] as const;
  const parapet = (f: Face, l: number, n: number): RoofPart[] => [
    bar(f, -0.12, l + 0.12, top - 0.35, top - 0.2, 0.14, LIME, -0.3), bar(f, -0.05, l + 0.05, top - 0.22, top + 0.12, 0.05, LIME2, -0.28), bar(f, -0.14, l + 0.14, top + 0.1, top + 0.24, 0.17, LIME, -0.3),
    ...range(n).flatMap((i): RoofPart[] => { const w = l / n, c = (i + 0.5) * w, y = top + 0.22, k = w / 0.94; return [
      ...[-1, 1].flatMap((d) => [bar(f, c + d * 0.13 * k - 0.055, c + d * 0.13 * k + 0.055, y, y + 0.72, 0.02, LIME, -0.22), bar(f, Math.min(c + d * 0.29 * k, c + d * w * 0.5), Math.max(c + d * 0.29 * k, c + d * w * 0.5), y, y + 0.5, 0.02, LIME, -0.22),
        sloped(f, Math.min(c + d * 0.17 * k, c + d * w * 0.5), Math.max(c + d * 0.17 * k, c + d * w * 0.5), y + 0.42, 0.07, y + 0.58, 0.02, LIME2, 0.09, -0.26)]),
      sloped(f, c - 0.24 * k, c + 0.24 * k, y + 0.7, 0.08, y + 0.92, 0.02, LIME2, 0.14, -0.26),
    ]; }),
    ...nearOnly(range(Math.round(l / 0.3)).flatMap((i) => { const c = ((i + 0.5) * l) / Math.round(l / 0.3); return strokes(f, [[c - 0.11, top - 0.05], [c, top + 0.06], [c + 0.11, top - 0.05], [c, top - 0.16], [c - 0.11, top - 0.05]], 0.035, 0.04, 0.085, SHADE); })),
  ];
  const text = 'EMMANUEL COLLEGE', size = 0.17;
  return [
    ...deepArch(F, m, { half: Q.half, inner: Q.inner, spring: Q.spring, apex: Q.apex, floor: Q.floor, body: Q.body, top, depth: back - 0.14, door: { half: 0.86, spring: 1.85, apex: 2.92 }, hood: WEATHER }),
    ...sides.map((X) => beds(X.F, 0.3, top - 0.4)), beds(F, 0.3, Q.spring, 0, m - Q.half - 0.15), beds(F, 0.3, Q.spring, m + Q.half + 0.15, 2 * m),
    bar(F, m - 1.98, m + 1.98, 4.95, 6.62, 0.07, LIME2), ...nearOnly([-1, 1].flatMap((k) => [5.15, 5.75, 6.3].map((y, i) => bar(F, m + k * 2.32 - (i % 2 ? 0.2 : 0.12), m + k * 2.32 + (i % 2 ? 0.2 : 0.12), y, y + 0.3, 0.07, LIME2)))), bar(F, -0.06, 2 * m + 0.06, 4.52, 4.94, 0.09, LIME), ...nearOnly([bar(F, -0.1, 2 * m + 0.1, 4.9, 5.0, 0.15, WEATHER), bar(F, -0.08, 2 * m + 0.08, 4.46, 4.55, 0.13, WEATHER)]),
    ...nearOnly(lettering(F, m - textWidth(text, size) / 2, 4.64, size, text, SHADE, { t: 0.06, deep: 0.05, bold: 0.2 })), ...G.all(),
    ...nearOnly([-1, 1].flatMap((k) => { const c = m + k * 1.32; return [bar(F, c - 0.3, c + 0.3, 3.75, 4.35, 0.07, LIME2), ...strokes(F, range(9).map((i) => [c + 0.17 * Math.cos((i * Math.PI) / 4), 4.05 + 0.2 * Math.sin((i * Math.PI) / 4)] as const), 0.05, 0.03, 0.12, LIME)]; })),
    ...parapet(F, 2 * m, 5), ...parapet(sides[0].F, sides[0].F.length - 0.3, 1), ...parapet(sides[1].F, sides[1].F.length, 1),
    prism([[Q.a + 0.25, Q.b - Q.body + 0.25], [W.a + 0.02, Q.b - Q.body + 0.25], [W.a + 0.02, Q.b + Q.body - 0.25], [Q.a + 0.25, Q.b + Q.body - 0.25]], top - 0.25, top + 0.03, '#7d7b76'),
    ...nearOnly([bar(F, m - 0.02, m + 0.02, 3.6, 3.95, -0.7, IRON, -0.74), bar(F, m - 0.12, m + 0.12, 3.25, 3.6, -0.6, '#c99a4a', -0.84), bar(F, m - 0.15, m + 0.15, 3.58, 3.66, -0.57, IRON, -0.87), bar(F, m + 1.85, m + 2.3, 1.5, 2.1, 0.08, '#6b5636')]),
    slab(Q.a + 0.02, Q.b - Q.inner, W.a + 0.02, Q.b + Q.inner, 0, Q.floor, STEP), slab(Q.a - 0.02, Q.b - RAMP.half, Q.a + 0.5, Q.b + RAMP.half, 0, Q.floor, STEP),
    ...[[Q.a, RAMP.a0 + 0.75, false], [RAMP.a0 + 0.75, RAMP.a0, true]].flatMap(([p, q, foot]) => { const a0 = p as number, a1 = q as number, r = hull(STEP, ...[-1, 1].flatMap((k) => [a0, a1].flatMap((a) => [[a, Q.b + k * RAMP.half, 0], [a, Q.b + k * RAMP.half, Math.max(0.015, rampAt(a))]] as const))); return foot ? nearOnly([r]) : [r]; }),
    ...[-1, 1].flatMap((k): RoofPart[] => { const b = Q.b + k * (RAMP.half + 0.09), a0 = RAMP.a0 + 0.8, a1 = Q.a - 0.05, n = 4, foot = (a: number): number => rampAt(a) + 0.12; return [
      hull('#a59d92', ...[-0.08, 0.08].flatMap((d) => [[a0, b + d, 0], [a1, b + d, 0], [a1, b + d, foot(a1)], [a0, b + d, foot(a0)]] as const)),
      ...[0.5, 0.95].map((y) => hull(RAIL, ...[-0.03, 0.03].flatMap((d) => [a0, a1].flatMap((a) => [[a, b + d, rampAt(a) + y - 0.03], [a, b + d, rampAt(a) + y + 0.03]] as const)))),
      ...range(n + 1).map((i) => { const a = a0 + ((a1 - a0) * i) / n, r = i ? 0.03 : 0.06; return prism([[a - r, b - r], [a + r, b - r], [a + r, b + r], [a - r, b + r]], 0, rampAt(a) + 0.99, RAIL); }),
    ]; }),
  ];
};

const southWest = (): RoofPart[] => {
  const X = side([MAIN.a0, MAIN.b1], [S.shoulder.a0, MAIN.b1]), { F, s } = X, G = glazing(), o = s(-7.8), K = forward(F, 0.66), Z = side([S.shoulder.a0, S.shoulder.b], [S.a - S.half, S.shoulder.b]);
  G.add(F, o, 1.1, 9.1, 12.4, { lights: 2, transoms: [10.75] }); G.add(F, s(-7.55), 0.95, 1.65, 3.15, { lights: 2 });
  G.pane(K, o, 0.92, 5.2, 6.55, 2); G.heads(K, o, 0.92, 6.55, 2);
  const cheek = (k: number): Face => (k < 0 ? wallAt([-7.8 - 0.7, MAIN.b1], [-7.8 - 0.62, MAIN.b1 + 0.66]).F : wallAt([-7.8 + 0.62, MAIN.b1 + 0.66], [-7.8 + 0.7, MAIN.b1]).F);
  for (const k of [-1, 1]) G.pane(cheek(k), 0.33, 0.36, 5.2, 6.5);
  const step = (y0: number, y1: number, r: number, colour: string): RoofPart => F.solid([[o - 0.7 * r - 0.03, y0], [o + 0.7 * r + 0.03, y0], [o + 0.7 * r + 0.03, y1], [o - 0.7 * r - 0.03, y1]], -0.05, 0.66 * r, colour);
  return [
    ...G.all(), beds(F, 0.17, TOP - CAP), beds(Z.F, 0.17, S.shoulder.top - CAP), coping(F, -0.1, F.length, TOP - CAP), coping(Z.F, -0.08, Z.F.length, S.shoulder.top - CAP), ...setOffs(F, 0, s(CORNERS.sw.a), 'left'),
    step(4.5, 5.12, 1, LIME), step(5.1, 6.7, 0.97, LIME2), step(6.68, 7.35, 1, LIME), step(7.33, 7.5, 1.1, WEATHER), step(4.4, 4.52, 1.08, WEATHER),
    ...[[4.12, 4.42, 0.92], [3.86, 4.14, 0.72], [3.62, 3.88, 0.5], [3.4, 3.64, 0.28]].map(([a, b, r]) => step(a!, b!, r!, LIME2)),
    ...nearOnly([-1, 1].map((k) => bar(K, o + k * 0.62 - 0.09, o + k * 0.62 + 0.09, 5.1, 6.7, 0.1, LIME, -0.2))),
    ...[4.35, 8.65, 10.65].map((y) => sloped(Z.F, -0.04, Z.F.length, y, 0.08, y + 0.24, 0, SETOFF, 0.06)),
    ...[-8.3, -7.3].flatMap((a) => [bar(F, s(a) - 0.36, s(a) + 0.36, 0.15, 0.62, 0.075, '#23282c'), ...nearOnly([bar(F, s(a) - 0.46, s(a) + 0.46, 0.6, 0.8, 0.11, LIME2)])]),
    slab(-5.8, 25.65, -4.65, 26.35, 0, 1.12, '#b9b4a8'), slab(-4.6, 25.6, -3.7, 26.4, 0.03, 1.1, '#8f9496'), hull('#7c8183', [-4.63, 25.6, 1.08], [-3.67, 25.6, 1.08], [-4.63, 26.45, 1.08], [-3.67, 26.45, 1.08], [-4.55, 25.65, 1.3], [-3.75, 25.65, 1.3], [-4.55, 26.05, 1.3], [-3.75, 26.05, 1.3]),
    ...nearOnly(((B: Face, C: Face): RoofPart[] => [bar(B, 0.12, 0.54, 0.72, 0.96, 0.03, '#b08d3e'), bar(B, 0.62, 1.04, 0.72, 0.96, 0.03, '#b08d3e'), ...[0.23, 0.43, 0.73, 0.93].map((x) => bar(B, x - 0.05, x + 0.05, 0.78, 0.9, 0.09, '#8b6d2c')), bar(C, 0.1, 0.8, 0.72, 0.94, 0.012, '#b9bdbe'), bar(C, 0.08, 0.82, 0.36, 0.42, 0.015, '#8c3a33'), bar(C, 0.15, 0.75, 0.24, 0.28, 0.015, '#4a4d4e')])(side([-5.8, 26.35], [-4.65, 26.35]).F, side([-4.6, 26.4], [-3.7, 26.4]).F)),
  ];
};
const southBay = (): RoofPart[] => {
  const F = side([S.a - S.half, S.b], [S.a + S.half, S.b]).F, m = S.half, G = glazing();
  G.gothic(F, m, 1.18, { sill: 5.45, spring: 10.7, rise: 1.85, lights: 5, heads: 10.5, frame: 0.42, kind: 'net', blind: [6.97, 8.62] });
  const set = (k: number, h0: number, h1: number, y: number, b: number): RoofPart => hull(WEATHER, ...[22.6, b + 0.05].flatMap((v) => [[S.a + k * (h1 - 0.1), v, y - 0.05], [S.a + k * (h0 + 0.05), v, y - 0.05], [S.a + k * (h0 + 0.05), v, y + 0.05], [S.a + k * h1, v, y + 0.4], [S.a + k * (h1 - 0.1), v, y + 0.4]] as const));
  const U = side([S.spur.a0, S.spur.b], [S.spur.a1, S.spur.b]).F;
  return [
    ...G.all(), beds(F, 0.17, S.steps[0][1] - CAP), ...steppedCoping(F, m, S.steps), ...[-1, 1].flatMap((k) => { const X = k < 0 ? side([S.a - S.half, 21.6], [S.a - S.half, S.b]) : side([S.a + S.half, S.b], [S.a + S.half, 21.6]); return [coping(X.F, 0, X.F.length, S.steps[0][1] - CAP)]; }),
    ...[-1, 1].flatMap((k) => [set(k, S.mid.half, S.half, S.mid.top, S.mid.b), set(k, S.low.half, S.mid.half, S.low.top, S.low.b)]),
    ...[-1, 1].flatMap((k) => ([[S.mid, S.low.top], [S.low, 0]] as const).flatMap(([v, y0]) => { const o = S.a + k * v.half, i = S.a + k * (S.half - 0.2), z = k < 0 ? S.shoulder.b - 0.1 : WING.b1 - 0.1; return stage(k < 0 ? [[o, z], [o, v.b], [i, v.b]] : [[i, v.b], [o, v.b], [o, z]], y0, v.top, 0.3); })),
    beds(U, 0.17, S.spur.top), sloped(U, -0.06, U.length + 0.06, S.spur.top - 0.06, 0.08, S.spur.top + 0.42, -0.36, WEATHER, 0.1, -0.4), ...nearOnly([sloped(U, -0.16, 0.02, 4.3, 0.02, 4.7, -0.1, LIME2, 0.1, -0.3)]),
  ];
};
const southPorch = (): RoofPart[] => {
  const F = side([P.a - P.body, P.b], [P.a + P.body, P.b]).F, m = P.body, top = P.top, peak = 5.18, B = P.buttress;
  const cap = (k: number, d0: number, y0: number, d1: number, y1: number, t: number): RoofPart => F.solid([[m + k * d0, y0], [m + k * d1, y1], [m + k * d1, y1 + 0.17], [m + k * d0, y0 + 0.17]], -0.4, t, LIME2);
  const flash = (k: number, d0: number, y0: number, d1: number, y1: number): RoofPart => F.solid([[m + k * d0, y0 + 0.16], [m + k * d1, y1 + 0.16], [m + k * d1, y1 + 0.205], [m + k * d0, y0 + 0.205]], -0.42, 0.15, COPPER);
  const butt = (k: number): RoofPart[] => { const o = P.a + k * B.upper.out, i = P.a + k * B.in, w = P.a + k * B.out; return [
    hull(LIME2, [i, B.b1 + 0.06, B.upper.top - 0.04], [o + k * 0.07, B.b1 + 0.06, B.upper.top - 0.04], [i, B.b1 + 0.06, B.upper.top + 0.08], [o + k * 0.07, B.b1 + 0.06, B.upper.top + 0.08], [i, 25.33, B.upper.top + 0.82], [P.a + k * 2.18, 25.33, B.upper.top + 0.82], [i, 24.8, B.upper.top - 0.04], [o + k * 0.07, 24.8, B.upper.top - 0.04], [i, 24.8, B.upper.top + 0.82], [P.a + k * 2.18, 24.8, B.upper.top + 0.82]),
    ...nearOnly([0.32, 0.58].map((v) => { const b = B.b1 + 0.07 - (v - 0.08) * 0.47; return hull(WEATHER, [i, b, B.upper.top + v], [P.a + k * (2.56 - v * 0.42), b, B.upper.top + v], [i, b, B.upper.top + v + 0.03], [P.a + k * (2.56 - v * 0.42), b, B.upper.top + v + 0.03], [i, b - 0.1, B.upper.top + v], [P.a + k * (2.56 - v * 0.42), b - 0.1, B.upper.top + v]); })),
    hull(LIME2, ...[25.0, B.b1 + 0.03].flatMap((b) => [[o - k * 0.05, b, B.top - 0.04], [w + k * 0.03, b, B.top - 0.04], [w + k * 0.03, b, B.top + 0.06], [o, b, B.top + 0.62], [o - k * 0.05, b, B.top + 0.62]] as const)),
    ...stage(k < 0 ? [[o, 24.8], [o, B.b1], [i, B.b1]] : [[i, B.b1], [o, B.b1], [o, 24.8]], B.top - 0.02, B.upper.top),
    beds(side(k < 0 ? [w, B.b1] : [i, B.b1], k < 0 ? [i, B.b1] : [w, B.b1]).F, 0.3, B.top - 0.05),
  ]; };
  const lamp = m;
  return [
    ...deepArch(F, m, { half: P.half, inner: P.inner, spring: P.spring, apex: P.apex, floor: P.floor, body: P.body, top, depth: P.b - S.b - 0.12, door: { half: 0.82, spring: 2.2, apex: 3.42 }, hood: WEATHER }),
    wall(F, 0.45, 2 * m - 0.45, top, top + 0.16, 0, 0.3), wall(F, 1.05, 2 * m - 1.05, top + 0.16, top + 0.3, 0, 0.3),
    ...[-1, 1].flatMap((k) => [cap(k, 0, peak, 1.35, top + 0.02, 0.12), cap(k, 1.35, top + 0.02, m + 0.06, top - 0.02, 0.12), flash(k, 0, peak, 1.35, top + 0.02), flash(k, 1.35, top + 0.02, m + 0.08, top - 0.02), hull(LIME2, ...[24.02, P.back + 0.1].flatMap((b) => [[P.a + k * (m - 0.05), b, top - 0.12], [P.a + k * (P.ends + 0.1), b, top - 0.12], [P.a + k * (P.ends + 0.1), b, top + 0.02], [P.a + k * (m - 0.05), b, top + 0.06]] as const)), ...butt(k)]),
    ...nearOnly([-1, 1].map((k) => F.solid([[m, peak - 0.03], [m + k * 1.35, top - 0.01], [m + k * 1.35, top - 0.1], [m, peak - 0.12]], -0.05, 0.07, WEATHER))),
    hull('#76907f', ...[24.02, P.b - 0.3].flatMap((b) => [[P.a - P.body, b, 4.55], [P.a + P.body, b, 4.55], [P.a - P.body, b, top + 0.02], [P.a + P.body, b, top + 0.02], [P.a, b, peak]] as const)),
    slab(P.a - P.half - 0.02, S.b, P.a + P.half + 0.02, P.b + 0.08, 0, P.floor, STEP), ...STEPS.map(({ half, b, y }) => slab(P.a - half, P.b - 0.05, P.a + half, b, 0, y, STEP)),
    ...nearOnly(STEPS.map(({ half, b, y }) => lines(side([P.a - half, b], [P.a + half, b]).F, [[0, y - 0.03], [2 * half, y - 0.03], [2 * half, y - 0.005], [0, y - 0.005]], 0, 'courses', 0.01, 0.012, '#8b847a'))),
    ...((): RoofPart[] => { const a = P.a, b0 = P.b + 0.15, last = STEPS[5]!, b1 = last.b - 0.08, y1 = last.y; return [
      hull(IRON, ...[-0.03, 0.03].flatMap((d) => [[a + d, b0, P.floor + 0.87], [a + d, b0, P.floor + 0.92], [a + d, b1, y1 + 0.87], [a + d, b1, y1 + 0.92]] as const)), ...[[b0, P.floor], [b1, y1]].map(([b, y]) => prism([[a - 0.025, b! - 0.025], [a + 0.025, b! - 0.025], [a + 0.025, b! + 0.025], [a - 0.025, b! + 0.025]], 0, y! + 0.9, IRON)),
    ]; })(),
    ...nearOnly([bar(F, lamp - 0.13, lamp + 0.13, 3.5, 3.78, -0.6, '#4d4334', -0.86), bar(F, lamp - 0.1, lamp + 0.1, 3.38, 3.52, -0.63, '#d8b06a', -0.83), bar(F, m + 1.5, m + 1.68, 1.75, 2.15, 0.1, '#8f9496'), bar(F, m + 1.53, m + 1.65, 1.95, 2.1, 0.115, '#3a3f42')]),
  ];
};
const wingSouth = (): RoofPart[] => {
  const { F, s } = side([S.a + S.half, WING.b1], [WING.a1, WING.b1]), G = glazing(), e = F.length;
  for (const a of [3.75, 7, 10.45, 14.1, 17.6]) G.gothic(F, s(a), 0.73, { sill: 8.76, spring: 10.5, rise: 1.5, lights: 3, heads: 10.45, frame: 0.3, kind: 'three' });
  G.add(F, s(3.95), 1.2, 2.18, 6.51, { lights: 2, transoms: [3.81, 5.21], blind: 2 });
  for (const a of [7.05, 10.5, 14, 17.5]) G.add(F, s(a), 1.65, 2.18, 6.51, { lights: 3, transoms: [3.81, 5.21] });
  const board = side([2.35, 25.6], [3.6, 25.6]).F;
  return [
    ...G.all(), beds(F, 0.17, TOP - CAP), coping(F, 0, e + 0.1, TOP - CAP), ...setOffs(F, s(CORNERS.se.a), e, 'right', 1), ...bedsAlong([[CORNERS.se.a, WING.b1 + CLASP[1][1]], [WING.a1 + CLASP[1][1], WING.b1 + CLASP[1][1]], [WING.a1 + CLASP[1][1], CORNERS.se.b]], 1, CLASP[1][0]), ...stage([[CORNERS.se.a, WING.b1 + 0.14], [WING.a1 + 0.14, WING.b1 + 0.14], [WING.a1 + 0.14, CORNERS.se.b]], 10.55, 12.95, 0.2), ...[5.35, 8.75, 12.3, 15.85].flatMap((a) => spout(F, s(a), TOP)),
    ...[7.05, 10.5, 14, 17.5].flatMap((a) => [-0.45, 0.45].flatMap((d) => [bar(F, s(a) + d - 0.33, s(a) + d + 0.33, 0.35, 1, 0.075, '#23282c'), ...nearOnly([bar(F, s(a) + d - 0.43, s(a) + d + 0.43, 0.98, 1.16, 0.11, LIME2), bar(F, s(a) + d - 0.02, s(a) + d + 0.02, 0.35, 1, 0.1, LEAD)])])),
    ...fence([[15.9, WING.b1 + 0.1, 0], [15.9, 25.1, 0], [20.9, 25.1, 0], [20.9, WING.b1 + 0.35, 0]], 1.25, IRON), slab(17.2, 23.95, 18.9, 24.75, 0, 1.05, '#a9adab'), ...nearOnly([slab(17.35, 24.05, 18.75, 24.65, 1.03, 1.1, '#4a4d4c'), lines(side([17.2, 24.75], [18.9, 24.75]).F, [[0.1, 0.15], [1.6, 0.15], [1.6, 0.95], [0.1, 0.95]], 0.02, 'courses', 0.09, 0.035, '#5d6160')]),
    bar(board, 0.06, 1.19, 0.95, 2.15, 0.03, '#e4e6e6', -0.03), bar(board, 0.06, 1.19, 1.95, 2.15, 0.04, '#c9d0d4', -0.04), ...[0, 1.25].map((x) => bar(board, x - 0.05, x + 0.05, 0, 2.15, 0.05, '#4b3a30')),
    ...nearOnly([...lettering(board, 0.13, 1.74, 0.13, 'EMMANUEL', '#3c5a78', { t: 0.02, deep: 0.05, bold: 0.22 }), ...lettering(board, 0.13, 1.54, 0.13, 'COLLEGE', '#3c5a78', { t: 0.02, deep: 0.05, bold: 0.22 }), ...[1.38, 1.28].map((y) => bar(board, 0.14, 0.7, y, y + 0.03, 0.036, '#7a8288'))]),
  ];
};
const BUSH = '#3f4f34', CEDAR = '#46543a';
const planting = (): RoofPart[] => {
  const bush = (a: number, b: number, ra: number, rb: number, h: number, colour = BUSH): RoofPart => hull(colour, ...range(8).flatMap((i) => { const q = (Math.PI * (2 * i + 1)) / 8, c = Math.cos(q), s = Math.sin(q); return [[a + ra * 0.7 * c, b + rb * 0.8 * s, 0], [a + ra * c, b + rb * s, h * 0.5], [a + ra * 0.6 * c, b + rb * 0.75 * s, h]] as const; }));
  const cedar = (a: number, b: number, r: number, h: number): RoofPart[] => [bush(a, b, r, r, h * 0.55, CEDAR), hull(CEDAR, ...range(6).flatMap((i) => { const q = (Math.PI * i) / 3; return [[a + r * 0.85 * Math.cos(q), b + r * 0.85 * Math.sin(q), h * 0.3], [a + r * 0.12 * Math.cos(q), b + r * 0.12 * Math.sin(q), h]] as const; }))];
  return [
    ...cedar(-14.9, Q.b - 3.35, 0.75, 3.6), ...cedar(-14.8, Q.b + 3.3, 0.7, 3.2), ...[-27, -24.2, -21.3, -18.4, -15.4, -12.4].map((b, i) => bush(-11.3, b, 0.7, 1.35, 1.05 + (i % 3) * 0.12)), ...[-1.2, 3.8, 6.9].map((b, i) => bush(-11.35, b, 0.65, 0.95, 1 + (i % 2) * 0.2)),
    bush(2.0, 25.2, 0.7, 0.55, 1.25), ...[4.6, 6.4, 8.3, 10.3, 12.4, 14.4].map((a, i) => bush(a, 24.7, 0.95, 0.65, 1 + (i % 3) * 0.15)),
  ];
};
export const fronts = (): RoofPart[] => [...westSouth(), ...library(), ...westBay(), ...westPorch(), ...southWest(), ...southBay(), ...southPorch(), ...wingSouth(), ...planting()];
