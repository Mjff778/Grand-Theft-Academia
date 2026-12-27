import type { RoofPart } from '../../appearance/profile.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { CONCRETE, DARK, GLASS, MEMBRANE, PANEL, shell, SMOOTH, STRIP } from './robarts-base.ts';
import { across, around, atCorner, FRONT, halfWidth, HEAD, LOGGIA, MODULE, ORIGIN, PROW, prowS, PROW_UNDER, ROOF, type Side, type ST, TIP, TOWERS, UNDER, WALL } from './robarts-plan.ts';

const SIDES: readonly Side[] = [0, 1, 2];
const HALF = MODULE / 2, STRIP_STEP = 2.62;
const pales = (first: number) => ({ dir: 'courses', pitch: STRIP_STEP, start: first, width: 0.14, colour: STRIP, out: 0.035 }) as const;

export function library(): RoofPart[] {
  const S = shell(ORIGIN.library);
  for (const k of SIDES) {
    const mirror = (o: readonly ST[], c: number, m: number): ST[] => o.map(([q, t]) => [c + m * q, t]);
    const hidden = (s: number): boolean => k !== 2 && Math.abs(s) < 12;

    for (const i of [-3, -2, -1, 0, 1, 2, 3]) {
      const c = i * MODULE;
      S.poured(k, [[c - 0.55, WALL], [c + 0.55, WALL], [c + 0.55, 30.45], [c + 0.35, 30.8], [c - 0.35, 30.8], [c - 0.55, 30.45]], UNDER, 58.5, [1, 2, 3, 4, 5]);
      if (!hidden(c)) S.poured(k, [[c - 0.99, WALL], [c + 0.99, WALL], [c + 0.99, 29.95], [c + 0.45, 30.75], [c - 0.45, 30.75], [c - 0.99, 29.95]], 0, UNDER + 0.02, [1, 2, 3, 4, 5]);
    }

    for (const c of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((n) => n * MODULE)) {
      const tower = Math.abs(Math.abs(c) - TOWERS[1]) < 0.1;
      for (const m of [-1, 1]) {
        const panel = mirror([[1.95, WALL], [2.35, 31.6], [4.45, 31.6], [4.85, 30.6], [4.85, WALL]], c, m), front = [0, 1, 2];
        S.block(k, panel, 30.8, 58.5, PANEL);
        S.lines('flutes', S.sides(k, panel, 30.85, 58.45, front));
        S.lines(pales(34.9), S.sides(k, panel, 30.8, 58.5, front));
        const box = mirror([[1.9, WALL], [2.2, 31.75], [4.6, 31.75], [4.95, 30.7], [4.95, WALL]], c, m), [a, b, d, e, f] = box as [ST, ST, ST, ST, ST];
        S.hull(k, [...box.map(([s, t]) => [s, t, 30.85] as const), [...b, 22.5], [...d, 22.5], [...e, 22.3], [...a, UNDER], [...f, UNDER]], SMOOTH,
          { glass: GLASS, bands: S.inset(k, [c + m * 2.45, 31.75], [c + m * 4.35, 31.75], 24, 30.1, { rows: 2, rails: 3 }) });
        if (hidden(c + m * 3.2)) continue;
        const [q0, q1] = [c + m * 1.6, c + m * 4.6];
        S.pane(k, [c + m * 1.8, WALL + 0.12], [c + m * 4.55, WALL + 0.12], 4.9, 12.35, { bars: 1, rails: 2, bar: 0.1 });
        S.pane(k, [c + m * 1.8, WALL + 0.12], [c + m * 4.55, WALL + 0.12], 14.1, UNDER, { bars: 1, rails: 1, bar: 0.1 });
        S.block(k, [[q0, WALL], [q1, WALL], [q1, 30.4], [q0, 30.4]], 12.3, 14.1, SMOOTH);
        S.poured(k, [[q0, WALL], [q1, WALL], [q1, 30.15], [q0, 30.15]], 3.7, 4.95, [2], SMOOTH);
        S.pane(k, [c + m * 1.8, 30.02], [c + m * 4.55, 30.02], 2.35, 3.72, { bars: 0, bar: 0.12, deep: 1 });
      }
      if (tower) continue;
      const shaft: ST[] = [[2, WALL], [2, 31], [1.15, 32.5], [-1.15, 32.5], [-2, 31], [-2, WALL]].map(([q, t]) => [c + q!, t!]);
      const slots = [-1, 1].flatMap((m) => [0, 1, 2, 3].map((i) => {
        const s = c + m * 1.36, t = 32.13, y = 35.35 + i * 5.16;
        return { from: S.p(k, s, t, y), to: S.p(k, s, t, y + 5), width: 0.32 };
      }));
      S.hull(k, [...[35.2, 56.1].flatMap((y) => shaft.map(([s, t]) => [s, t, y] as const)), [c - 2, WALL, 31.2], [c + 2, WALL, 31.2]], PANEL, { glass: DARK, bands: slots });
      S.lines('flutes', S.sides(k, shaft, 35.25, 56, [2]));
      S.lines(pales(34.9), S.sides(k, shaft, 35.2, 56, [1, 2, 3]));
      const cap: ST[] = [[2.06, WALL], [2.06, 31.03], [1.19, 32.57], [-1.19, 32.57], [-2.06, 31.03], [-2.06, WALL]].map(([q, t]) => [c + q!, t!]);
      S.hull(k, [...[56, 57.4].flatMap((y) => cap.map(([s, t]) => [s, t, y] as const)), [c - 2, WALL, 53.6], [c + 2, WALL, 53.6]], SMOOTH);
      const box: ST[] = [[2.12, WALL], [2.12, 31.1], [1.45, 32.7], [-1.45, 32.7], [-2.12, 31.1], [-2.12, WALL]].map(([q, t]) => [c + q!, t!]);
      S.hull(k, [...box.map(([s, t]) => [s, t, 35.2] as const), ...box.slice(1, 5).map(([s, t]) => [s, t, t > 32 ? 27.3 : 26.9] as const), [c - 2.12, WALL, 25.2], [c + 2.12, WALL, 25.2]], SMOOTH,
        { glass: GLASS, bands: S.inset(k, [c - 0.95, 32.7], [c + 0.95, 32.7], 28.2, 34.5, { rows: 2, rails: 3 }) });
      if (!hidden(c)) S.poured(k, [[c - 1.8, WALL], [c + 1.8, WALL], [c + 1.8, 29.95], [c + 1.3, 30.7], [c - 1.3, 30.7], [c - 1.8, 29.95]], 0, 25.3, [1, 2, 3, 4, 5]);
      else S.block(k, [[c - 1.8, WALL], [c + 1.8, WALL], [c + 1.8, 30.4], [c - 1.8, 30.4]], 20, 25.3, CONCRETE);
    }

    for (const [s0, s1] of k === 2 ? [[-34.4, 34.4]] : [[-34.4, -14], [13.5, 34.4]]) {
      const foot = [[s0!, 31.9, 0], [s1!, 31.9, 0], [s1!, 30.1, 2.35], [s0!, 30.1, 2.35]] as const;
      S.hull(k, [...foot, [s0!, WALL, 0], [s1!, WALL, 0], [s0!, WALL, 2.35], [s1!, WALL, 2.35]], CONCRETE);
      S.lines({ dir: 'courses', pitch: 0.34, width: 0.03, colour: '#847e73', out: 0.02 }, [[foot[1], foot[0], foot[3], foot[2]].map(([s, t, y]) => S.p(k, s, t, y))]);
    }

    for (const c of TOWERS) {
      const out = (d: number): ST[] => [[c - 0.78 - d, 31.5], [c - 3.17 - d, 35.4 - d * 0.3], [c - 2.7 - d * 0.6, 36.3 + d], [c + 2.7 + d * 0.6, 36.3 + d], [c + 3.17 + d, 35.4 - d * 0.3], [c + 0.78 + d, 31.5]];
      S.lines('wallJoints', S.sides(k, [[c - 1.75, WALL], ...out(0), [c + 1.75, WALL]], 13.7, 61.6, [0, 1, 2, 3, 4, 5, 6]));
      S.poured(k, out(0.4), 0, 12.7, [0, 1, 2, 3, 4]);
      S.hull(k, [...out(0.4).map(([s, t]) => [s, t, 12.7] as const), ...out(0.03).map(([s, t]) => [s, t, 13.8] as const)], CONCRETE);
      S.hull(k, [...out(0).flatMap(([s, t]) => [[s, t, 61.5], [s, t, 61.65 + ((36.3 - t) / 7.3) * 1]] as const)], SMOOTH);
      const neck: ST[] = [[c - 1.75, WALL], [c - 0.78, 31.5], [c + 0.78, 31.5], [c + 1.75, WALL]];
      S.hull(k, neck.flatMap(([s, t]) => [[s, t, 59.4], [s, t, 61.65 + ((36.3 - t) / 7.3) * 1]] as const), SMOOTH);
    }
    corner(k);
  }

  function corner(k: Side): void {
    const c = (a: number, b: number): ST => atCorner(a, b), both = (o: readonly ST[]): ST[][] => [[...o], o.map(across)];
    for (const [a, b] of both([[33.85, WALL + 0.1], [34.85, WALL + 0.1]])) {
      S.pane(k, a!, b!, 22.4, 58.4, { rows: 7, rails: 13, bar: 0.05, inside: c(20, 0) });
      S.pane(k, a!, b!, 14.1, UNDER, { rails: 1, bar: 0.05, inside: c(20, 0) });
      S.pane(k, a!, b!, 4.95, 12.3, { rails: 2, bar: 0.05, inside: c(20, 0) });
    }
    for (const o of both([[34.7, 28.9], [36.1, 28.5], [36.9, 27.4], [36.3, 26.2], [35, 26.2]])) S.poured(k, o, 0, UNDER, [0, 1, 2]);
    for (const [y0, y1] of [[0, 4.95], [12.3, 14.1], [UNDER, 22.4]] as const) for (const o of both([[34, WALL], [35, WALL], [35, 29.9], [34, 29.9]])) S.block(k, o, y0, y1, y0 ? SMOOTH : CONCRETE);
    const seam = prowS(LOGGIA), head = prowS(HEAD);
    for (const o of both([[35.2, PROW], [seam, PROW]])) S.lines('wallJoints', S.sides(k, [o[0]!, o[1]!, c(30, 0)], UNDER, 58.4, [0]));
    for (const o of both([[seam, PROW], [head + 0.45, PROW]])) S.lines('wallJoints', S.sides(k, [o[0]!, o[1]!, c(30, 0)], PROW_UNDER, 58.4, [0]));
    for (const [a, b] of both([[36.5, PROW + 0.12], [39.9, PROW + 0.12]])) S.pane(k, a!, b!, 22.7, 27.2, { bars: 2, rails: 1, inside: c(30, 0) });

    const q = 38.6, bay = (w: number, d: number): ST[] => [[q + 2.75 + w, PROW - 0.1], [q + 1.5 + w * 0.6, 30.35 + d], [q - 1.5 - w * 0.6, 30.35 + d], [q - 2.75 - w, PROW - 0.1]];
    for (const m of [false, true]) {
      const o = (w: number, d: number): ST[] => (m ? bay(w, d).map(across) : bay(w, d));
      const shaft = o(0, 0), slot = (s: number, t: number, y: number) => { const [u, v] = m ? across([s, t]) : [s, t] as ST; return S.p(k, u, v, y); };
      const slots = [-1, 1].flatMap((e) => [0, 1, 2, 3, 4].map((i) => ({ from: slot(q + e * 1.72, 29.99, 35.95 + i * 3.92), to: slot(q + e * 1.72, 29.99, 39.2 + i * 3.92), width: 0.36 })));
      S.hull(k, [35.9, 55.5].flatMap((y) => shaft.map(([s, t]) => [s, t, y] as const)), PANEL, { glass: DARK, bands: slots });
      S.lines('flutes', S.sides(k, shaft, 35.95, 55.4, [0, 1, 2]));
      for (let i = 1; i < 5; i++) S.block(k, o(0.05, 0.05), 35.9 + i * 3.92 - 0.6, 35.9 + i * 3.92, STRIP);
      S.block(k, o(0.08, 0.08), 55.4, 57.4, SMOOTH);
      const box = o(0.12, 0.12), low = (y: number) => box.map(([s, t]) => [s, t, y] as const);
      const [w0, w1] = ([[q - 1.1, 30.47], [q + 1.1, 30.47]] as const).map((e) => (m ? across(e) : e));
      S.hull(k, [...low(36), low(31.6)[1]!, low(31.6)[2]!, low(27.2)[0]!, low(27.2)[3]!], SMOOTH, { glass: GLASS, bands: S.inset(k, w0!, w1!, 32.7, 35.2, { bars: 1, inside: c(30, 0) }) });
    }

    const g0 = prowS(TIP) - 0.03, g1 = 46.7, f0 = 43.1;
    for (const [a, b] of both([[g1, PROW + 0.02], [g0, PROW + 0.02]])) S.pane(k, a!, b!, 35.25, 54.4, { rows: 10, rails: 9, bars: 1, bar: 0.05, inside: c(30, 0) });
    for (const o of both([[f0, PROW], [g1, PROW], [g1, PROW + 0.14], [f0, PROW + 0.14]])) {
      S.block(k, o, 35.3, 54.4, PANEL);
      const face = S.sides(k, o, 35.35, 54.4, [2]);
      S.lines('flutes', face);
    }
    for (const o of both([[f0, PROW], [g1, PROW], [g1, PROW + 0.19], [f0, PROW + 0.19]])) for (let i = 1; i < 5; i++) S.block(k, o, 35.3 + i * 3.92 - 0.55, 35.3 + i * 3.92, STRIP);
    const b0 = halfWidth(LOGGIA), sill: [number, number, number][] = [[...c(LOGGIA, -b0), 30.3], [...c(LOGGIA, b0), 30.3], [...c(LOGGIA, -b0), 35.02], [...c(LOGGIA, b0), 35.02], [...c(TIP, 0), 35.02]];
    S.hull(k, sill, CONCRETE);
    const pt = ([s, t, y]: readonly [number, number, number]) => S.p(k, s, t, y);
    S.lines({ dir: 'courses', pitch: 0.42, width: 0.04, colour: '#6f695f', out: 0.02 }, [[pt(sill[0]!), pt(sill[1]!), pt(sill[4]!)]].flatMap((f) => [f, [...f].reverse()]));
    S.lines('joints', [[pt(sill[0]!), pt(sill[2]!), pt(sill[4]!)], [pt(sill[1]!), pt(sill[4]!), pt(sill[3]!)]].flatMap((f) => [f, [...f].reverse()]));

    for (const m of [-1, 1]) {
      const pier: ST[] = [c(LOGGIA, m * 1.9), c(HEAD + 0.1, m * 1.9), c(HEAD + 0.1, m * (halfWidth(HEAD + 0.1) + 0.02)), c(LOGGIA + 0.1, m * (halfWidth(LOGGIA + 0.1) + 0.02))];
      S.poured(k, pier, 0, 30.4);
      const side: ST[] = [c(45, m * 6.75), c(LOGGIA + 0.4, m * (halfWidth(LOGGIA + 0.4) - 0.01)), c(LOGGIA + 0.4, m * (halfWidth(LOGGIA + 0.4) - 1)), c(45, m * 5.6)];
      for (const [y0, y1] of [[3.05, 4.9], [12.3, 14.1]] as const) S.block(k, side, y0, y1, SMOOTH);
      S.block(k, [c(45, m * 6.6), c(LOGGIA, m * 4.7), c(LOGGIA, m * 3.8), c(45, m * 5.6)], UNDER - 0.1, 22.7, SMOOTH);
    }
    S.block(k, [c(HEAD - 1, -1.95), c(HEAD - 0.1, -1.95), c(HEAD - 0.1, 1.95), c(HEAD - 1, 1.95)], 12.3, 14.1, SMOOTH);
    S.block(k, [c(HEAD - 1, -1.95), c(HEAD - 0.1, -1.95), c(HEAD - 0.1, 1.95), c(HEAD - 1, 1.95)], 0, 4.9, CONCRETE);
    for (const y of [4.2, 13.4]) S.block(k, [c(FRONT - 0.2, -5.5), c(HEAD - 0.9, -1.95), c(HEAD - 0.9, 1.95), c(FRONT - 0.2, 5.5)], y, y + 0.65, '#8d877c');
    const wall = FRONT + 0.1;
    for (const [y0, y1] of [[4.95, 13.3], [14.1, UNDER]] as const) for (const b of [-2.55, 0, 2.55]) S.pane(k, c(wall, b - 1.27), c(wall, b + 1.27), y0, y1, { bars: 1, rails: 2, inside: c(30, 0) });
    S.pane(k, c(LOGGIA + 0.1, -1.88), c(LOGGIA + 0.1, 1.88), 22.4, 30.2, { bars: 1, rails: 1, inside: c(30, 0) });
    for (const b of [-1.5, -0.5, 0.5, 1.5]) S.pane(k, c(wall, b - 0.48), c(wall, b + 0.48), 0.04, 2.5, { inside: c(30, 0), bar: 0.1 });
    S.block(k, [c(FRONT, -2.4), c(FRONT, 2.4), c(FRONT + 0.4, 2.4), c(FRONT + 0.4, -2.4)], 2.5, 2.75, '#24282b');
    const keel = (a: number): number => (TIP - a) * 0.56, fall: [number, number, number][] = [[...c(HEAD, -keel(HEAD)), 3.4], [...c(HEAD, keel(HEAD)), 3.4], [...c(TIP, 0), 2.7]];
    S.hull(k, [...fall, ...fall.map(([s, t]): [number, number, number] => [s, t, 0])], CONCRETE);
    for (const i of [0, 1]) { const top = fall[i]!, f = [pt([top[0], top[1], 0]), pt([fall[2]![0], fall[2]![1], 0]), pt(fall[2]!), pt(top)]; S.lines('joints', [i === 0 ? f : [...f].reverse(), i === 0 ? [...f].reverse() : f]); }
  }

  const edge = around([[34.6, 30.75], [35.3, PROW + 0.02], [prowS(HEAD), PROW + 0.02]]);
  S.block(0, edge, 58.4, ROOF - 0.3, CONCRETE);
  S.rim(0, edge, 0.5, ROOF - 0.32, 60, SMOOTH);
  S.lines('joints', S.sides(0, edge, 58.4, 60));
  S.block(0, around([[34.2, 30.3], [34.9, PROW - 0.4], [prowS(HEAD) - 0.5, PROW - 0.4]]), ROOF - 0.35, ROOF, MEMBRANE);
  const F = S.frame(1, [-36.6, PROW - 0.02], [-39.9, PROW - 0.02]);
  S.push(...nearOnly(lettering(F, 0.25, 3.45, 0.24, 'ROBARTS LIBRARY', '#33332f', { t: 0.02, bold: 0.17 })));
  return S.parts();
}
