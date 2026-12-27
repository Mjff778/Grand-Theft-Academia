import type { RoofPart } from '../../appearance/profile.ts';
import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import { lettering } from './lettering.ts';
import {
  bar, BLOCK, box, drawn, EAST, FLOOR, glazed, HOLLOW, lines, lining, onWall, PATH, range, SET, SKIN, skin, STAGE, stretch, TOWER, YARD, type UV,
} from './isabel-bader-theatre-plan.ts';
import { CONCRETE, EDGE, GLASS, NAME, STEEL } from './isabel-bader-theatre-street.ts';
import { nearOnly } from './near-only.ts';

export const STONE = '#a5a39d', JOINT = '#86837c';
const PALE_STONE = '#adaba4', DARK_STONE = '#99978f';
export const PLASTER = '#9b948c', DARK = '#6b6a68';
const LINE = '#656462', SHADOW = '#2a2c2e', IRON = '#54585c';

const dice = (seed: number): (() => number) => {
  let q = seed;
  return () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const HIGH = 2.9, SHIFT = 0.24;
const COURSES = ((): readonly { y: number; tall: number; shift: number }[] => {
  const next = dice(41), list: { y: number; tall: number; shift: number }[] = [];
  for (let y = 0; y < HIGH - 0.02;) { const left = HIGH - y, tall = left < 0.45 ? left : [0.13, 0.19, 0.25, 0.32][Math.floor(next() * 4)]!; list.push({ y, tall, shift: (next() * 2 - 1) * SHIFT }); y += tall; }
  return list;
})();
const moulds = (wide: number, count: number, tone: number): ReliefBar[][] => range(count).map((m) => {
  const next = dice((m + 1) * 7919 + wide * 1301), bars: ReliefBar[] = [];
  for (const { y, tall, shift } of COURSES) for (let s = 0; s < wide - 0.02;) {
    const rest = wide - s, long = rest < 0.9 ? rest : 0.32 + next() * 0.75, pick = next(), out = +(0.02 + next() * 0.035).toFixed(3);
    if (tone ? pick > 0.67 : pick < 0.36) bars.push([+(s + shift + 0.01).toFixed(3), +(y + 0.01).toFixed(3), +(long - 0.02).toFixed(3), +(tall - 0.02).toFixed(3), out]);
    s += long;
  }
  return bars;
});
const LONG = [0, 1].map((tone) => moulds(3, 7, tone)), SHORT = [0, 1].map((tone) => moulds(1, 7, tone));
function stones(l: UV, r: UV, y0: number, y1: number): RoofPart[] {
  const { F } = onWall(l, r), rows = Math.max(1, Math.round((y1 - y0) / HIGH)), short = F.length < 3.4, end = short ? 0.14 : SHIFT + 0.03;
  return (short ? SHORT : LONG).map((panels, tone): RoofPart => ({ type: 'reliefPanels', from: F.at(end, 0), to: F.at(F.length - end, 0), y: y0, width: short ? 1 : 3, rows, rowHeight: (y1 - y0) / rows, panels, colour: tone ? DARK_STONE : PALE_STONE }));
}
export function stonework(): RoofPart[] {
  const T = TOWER, B = BLOCK, S = STAGE;
  return [
    ...stones([T.e, T.n], [T.w, T.n], FLOOR, T.top), ...stones([T.w, T.n], [T.w, -12.8], 3.4, T.top), ...stones([T.e, -13.1], [T.e, T.n], FLOOR, T.top),
    ...stones([B.e, B.n], [B.w, B.n], 0, B.top), ...stones([B.w, B.n], [B.w, -12.8], FLOOR, B.top), ...stones([B.e, -13.8], [B.e, B.n], 0, B.top),
    ...stones([S.w, S.s], [S.slot[0], S.s], 0, S.top), ...stones([S.slot[1], S.s], [S.e, S.s], 0, S.top), ...stones([S.w, 13.4], [S.w, S.s], 0, S.top), ...stones([S.w, 11], [S.w, 13.4], 11.2, S.top),
    ...stones([S.slot[0], S.s], [S.slot[0], S.glass], 0, S.top), ...stones([S.slot[1], S.glass], [S.slot[1], S.s], 0, S.top), ...stones([S.e, S.s], [S.e, 14.3], 0, S.top), ...stones([S.e, 14.3], [S.e, 12.6], 11.4, S.top),
    ...nearOnly([bar(onWall([T.e, T.n], [T.w, T.n]), T.e - 0.35, T.e - 0.75, 1.15, 2.05, 0.08, '#2b2a28')]),
  ];
}

const cap = (u0: number, v0: number, u1: number, v1: number, y: number): RoofPart => box(u0, v0, u1, v1, y - 0.03, y + 0.06, EDGE);
export function caps(): RoofPart[] {
  const T = TOWER, B = BLOCK, S = STAGE, E = EAST, Y = YARD, P = PATH, o = 0.05;
  return [
    cap(T.w - o, T.n - o, T.e + o, T.n + 0.5, T.top), cap(T.w - o, T.n + 0.5, T.w + 0.5, T.s + o, T.top), cap(T.e - 0.5, T.n + 0.5, T.e + o, -13.05, T.top),
    cap(B.w - o, B.n - o, B.e + o, B.n + 0.65, B.top), cap(B.w - o, B.n + 0.65, B.w + 0.65, -11.55, B.top), cap(B.e - 0.65, B.n + 0.65, B.e + o, -11.45, B.top),
    cap(S.w - o, 15, S.slot[0] + o, S.s + o, S.top), cap(S.slot[1] - o, 15, S.e + o, S.s + o, S.top), cap(S.w - o, 10.95, S.w + 0.55, 15, S.top), cap(S.e - 0.55, 12.55, S.e + o, 15, S.top),
    cap(P.w - 0.18, P.n - 0.18, P.e + o, P.s + 0.18, P.top + 0.05),
    cap(B.e, E.n - 0.18, E.e + 0.18, E.n + 0.4, E.top + 0.05), cap(E.e - 0.4, E.n + 0.4, E.e + 0.18, E.step, E.top + 0.05), cap(E.e - 0.4, E.step - 0.03, E.e + 0.18, E.s + 0.18, E.high), cap(Y.e, E.s - 0.4, E.e - 0.4, E.s + 0.18, E.high),
    cap(S.e + 0.02, Y.s - 0.35, Y.e + 0.18, Y.s + 0.18, Y.top), cap(Y.e - 0.35, E.s + 0.18, Y.e + 0.18, Y.s - 0.35, Y.top),
  ];
}

export function greatWindow(): RoofPart[] {
  const { n } = BLOCK, w = 3.95, e = 8.55, out = n - 0.5, y1 = 8, rows = [2.65, 5.3], glass = '#38545c', frame = '#565b5a', o = { bar: 0.07, deep: 0.05, out: 0.02 };
  return [
    box(w + 0.02, out + 0.02, e - 0.02, n + 0.1, 0, y1, frame), box(w - 0.28, out - 0.3, e + 0.28, n + 0.05, y1, y1 + 0.33, CONCRETE), lining(w - 0.28, out - 0.3, e + 0.28, out - 0.01, y1), box(w - 0.18, out - 0.2, e + 0.18, n + 0.05, y1 + 0.33, y1 + 0.47, '#625f5a'),
    ...glazed(drawn([e, out], [w, out]), [{ w0: e, w1: w, y0: 0.12, y1, lights: [1, 1, 1], rows }], glass, frame, o),
    ...glazed(drawn([w, out], [w, n]), [{ w0: out, w1: n, y0: 0.12, y1, rows }], glass, frame, o), ...glazed(drawn([e, n], [e, out]), [{ w0: n, w1: out, y0: 0.12, y1, rows }], glass, frame, o),
  ];
}

export function eastSide(): RoofPart[] {
  const E = EAST, B = BLOCK, H = HOLLOW, N = onWall([E.e, E.n], [B.e, E.n]), L = onWall([E.e, E.s], [E.e, E.n]), S = onWall([YARD.e, E.s], [E.e, E.s]);
  const cw = { u: 17.95, v: E.n + 2.3, y0: 7.05, y1: 8.45 }, one = { w0: 1.4, w1: -0.25, y0: 5.7, y1: 8.1 }, glass = '#4a5c66';
  const letters: readonly (readonly [string, number])[] = [['THE', 8.06], ['ISABEL BADER', 7.58], ['THEATRE', 7.1]], size = 2.9 / NAME;
  return [
    ...skin(N, E.e + SKIN, B.e, 0, E.top + 0.02, DARK, [{ w0: cw.u, w1: E.e + SKIN, y0: cw.y0, y1: cw.y1 }]),
    ...skin(L, E.s, E.n, 0, E.top + 0.02, DARK, [{ w0: cw.v, w1: E.n, y0: cw.y0, y1: cw.y1 }, one]), ...skin(L, E.s, E.step, E.top + 0.02, E.high, DARK),
    ...skin(S, YARD.e, E.e + SKIN, 0, E.high, DARK, [{ w0: H.w, w1: H.e, y0: 0, y1: H.head }]),
    ...glazed(N, [{ w0: E.e, w1: cw.u, y0: cw.y0, y1: cw.y1 }], glass, IRON, { out: SET }), ...glazed(L, [{ w0: cw.v, w1: E.n, y0: cw.y0, y1: cw.y1 }, one], glass, IRON, { out: SET }),
    ...nearOnly([
      ...letters.flatMap(([word, y]) => lettering(N.F, N.s(17.35), y, size, word, '#c6c8c5', { bold: 0.13, t: SKIN - 0.01, deep: 0.05 })),
      ...([[0, 0.12], [0.18, 0.4], [0.64, 0.34], [1.04, 0.26]] as const).map(([d, w]) => bar(N, 17.35 - d, 17.35 - d - w, 4.15, 4.23, SKIN + 0.025, '#949693')),
    ]),
    lines([stretch(L, E.s, E.n, 0.2, 11, SKIN), stretch(N, E.e, B.e, 0.2, 11, SKIN)], 'courses', 99, 0.03, LINE, 3.4), lines([stretch(L, 8.6, 8.63, 3.4, 11, SKIN)], 'ribs', 9, 0.03, LINE),
    ...hollow(),
  ];
}
function hollow(): RoofPart[] {
  const H = HOLLOW, back = onWall([H.w, H.n], [H.e, H.n]);
  return [
    ...skin(back, H.w, H.e, 0, H.head, '#6b6a69', [], 0.06), ...skin(onWall([H.w, EAST.s], [H.w, H.n]), EAST.s, H.n, 0, H.head, DARK, [], 0.06), ...skin(onWall([H.e, H.n], [H.e, EAST.s]), H.n, EAST.s, 0, H.head, DARK, [], 0.06),
    box(H.w + 0.05, H.n, H.e - 0.02, EAST.s, H.head - 0.05, H.head + 0.02, '#8d8b88'), box(H.w + 0.1, EAST.s - 0.1, H.e + 0.3, EAST.s + 0.4, H.head, H.head + 0.2, '#8d8b88'), lining(H.w + 0.1, H.n + 0.1, H.e + 0.3, EAST.s + 0.4, H.head - 0.05),
    bar(back, 14.7, 16.7, 0, 2.55, 0.1, IRON), ...nearOnly([bar(back, 15.69, 15.71, 0.05, 2.5, 0.115, SHADOW), bar(back, 15.55, 15.6, 0.95, 1.25, 0.17, '#a7aaab'), bar(back, 14.85, 15.35, 1.5, 2.3, 0.115, '#7a7f84'), box(H.e - 0.9, 8.95, H.e, 9.1, 0, 0.02, SHADOW)]),
  ];
}

export function dock(): RoofPart[] {
  const Y = YARD, S = onWall([STAGE.e, Y.s], [Y.e, Y.s]), L = onWall([Y.e, Y.s], [Y.e, EAST.s]), v0 = 13.1, v1 = 11.2, out = 0.95, b0 = 13.35, b1 = 10.75, y = 4.42, rail = y + 1.05;
  const louvre = { w0: 4.8, w1: 9.7, y0: 7.45, y1: 8.95 }, door = { w0: 13.6, w1: 11.1, y0: 0, y1: 3.8 }, win = { w0: v0, w1: v1, y0: y, y1: 8.1 };
  const pane = (u0: number, p0: number, u1: number, p1: number): RoofPart => box(u0, p0, u1, p1, y + 0.08, rail - 0.05, '#8a979a');
  return [
    ...skin(S, STAGE.e, Y.e + SKIN, 0, Y.top, DARK, [louvre]), ...skin(L, Y.s, EAST.s, 0, Y.top, DARK, [door, win]),
    bar(S, louvre.w0, louvre.w1, louvre.y0, louvre.y1, SET, SHADOW), lines([stretch(S, louvre.w0, louvre.w1, louvre.y0 + 0.05, louvre.y1 - 0.02, SET + 0.03)], 'courses', 0.125, 0.05, '#8c8f91'),
    lines([stretch(S, STAGE.e + 0.1, Y.e, 0.2, 11, SKIN), stretch(L, Y.s, 13.65, 0.2, 11, SKIN), stretch(L, 11.05, EAST.s + 0.1, 0.2, 11, SKIN)], 'courses', 99, 0.03, LINE, 3.4), lines([stretch(S, 9.35, 9.6, 0.1, 7.4, SKIN), stretch(S, 5.0, 5.25, 0.1, 3.4, SKIN)], 'ribs', 9, 0.03, LINE),
    bar(L, door.w0, door.w1, 0, door.y1, SET, '#474c53'), lines([stretch(L, door.w0, door.w1, 0.1, door.y1 - 0.1, SET)], 'courses', 0.62, 0.03, '#33373c'),
    ...glazed(L, [{ ...win, lights: [1, 1], rows: [6.8] }], GLASS, STEEL, { out: SET, deep: 0.05 }),
    box(Y.e, b1, Y.e + out, b0, y - 0.32, y, '#8f8d89'), lining(Y.e + SKIN, b1, Y.e + out, b0, y - 0.32),
    box(Y.e + out - 0.08, b1 + 0.03, Y.e + out - 0.03, b0 - 0.03, rail - 0.05, rail, IRON), box(Y.e + 0.05, b1 + 0.03, Y.e + out - 0.03, b1 + 0.08, rail - 0.05, rail, IRON), box(Y.e + 0.05, b0 - 0.08, Y.e + out - 0.03, b0 - 0.03, rail - 0.05, rail, IRON),
    ...nearOnly([
      pane(Y.e + out - 0.06, b1 + 0.1, Y.e + out - 0.04, (b0 + b1) / 2 - 0.05), pane(Y.e + out - 0.06, (b0 + b1) / 2 + 0.05, Y.e + out - 0.04, b0 - 0.1), pane(Y.e + 0.15, b1 + 0.04, Y.e + out - 0.15, b1 + 0.06), pane(Y.e + 0.15, b0 - 0.06, Y.e + out - 0.15, b0 - 0.04),
      ...[b1 + 0.03, (b0 + b1) / 2 - 0.025, b0 - 0.08].map((v) => box(Y.e + out - 0.08, v, Y.e + out - 0.03, v + 0.05, y, rail, IRON)),
      bar(L, 14.05, 13.7, 1.95, 2.35, SKIN + 0.02, '#c9cac8'), bar(S, 7.5, 7.75, 1.75, 2.15, SKIN + 0.02, '#d4d5d3'),
    ]),
  ];
}

export function backDoor(): RoofPart[] {
  const S = STAGE, [w, e] = S.slot, W = onWall([w, S.glass], [e, S.glass]), P = onWall([e, S.s], [S.e, S.s]);
  return [
    ...glazed(W, [{ w0: w, w1: e, y0: 3.4, y1: 9.6, rows: [5.75, 8.2] }], '#33444d', STEEL, { bar: 0.05, out: SET }), box(w, S.glass - 0.05, e, S.glass + 0.6, 9.6, 10.05, CONCRETE),
    bar(W, w, e, 10.05, 14.3, SET, '#4c4d4e'), lines([stretch(W, w, e, 10.1, 14.3, SET)], 'ribs', 0.24, 0.05, SHADOW), box(w - 0.35, S.glass - 0.05, e + 1.05, S.s + 0.8, 3.15, 3.4, CONCRETE), lining(w, S.glass + 0.1, e + 1.05, S.s + 0.8, 3.15), box(w - 0.3, S.glass, e + 1, S.s + 0.75, 3.4, 3.45, EDGE),
    ...glazed(W, [{ w0: w, w1: e, y0: 0, y1: 3.15, lights: [2.2, 1] }], '#2e3336', '#7d7568', { bar: 0.12, out: SET }),
    ...nearOnly([bar(W, w + 1.05, w + 1.1, 0.8, 2.3, 0.26, '#c4c3bd', 0.16), bar(W, w + 1.3, w + 1.35, 0.8, 2.3, 0.26, '#c4c3bd', 0.16), bar(P, e + 0.35, e + 0.88, 0.95, 2.75, 0.12, '#b9bab8'),
      ...[0, 1, 2].map((i) => bar(P, e + 0.42, e + 0.6 + (i % 2) * 0.15, 2.3 - i * 0.13, 2.36 - i * 0.13, 0.14, '#6f7072'))]),
  ];
}

export function pathWall(): RoofPart[] {
  const P = PATH, y = P.top + 0.05;
  return [...skin(onWall([P.w, P.n], [P.w, P.s]), P.n - SKIN, P.s + SKIN, 0, y, PLASTER), ...skin(onWall([P.e, P.n], [P.w, P.n]), P.e, P.w, 0, y, PLASTER), ...skin(onWall([P.w, P.s], [P.e, P.s]), P.w, P.e, 0, y, PLASTER), ...skin(onWall([P.e, -12.8], [P.e, P.n]), -12.75, P.n, 3, y, PLASTER, [], 0.06)];
}
