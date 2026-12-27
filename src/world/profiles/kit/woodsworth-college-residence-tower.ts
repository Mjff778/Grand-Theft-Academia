import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, BANDS, BLINDS, board, doors, even, FRAME, glazing, GRAVEL, lines, LINE, LOUVRES, on3, PALE, pipe, PLANT, prism, range, RIBBON, SHOP, slab, spot, STEEL, STRIP, uprights, VENTGLASS, VISION, WHITE } from './woodsworth-college-residence-pieces.ts';
import { CROWN, DECK, FLOOR, FLOORS, joint, LOUVRE, NE, NW, RIBBONTOP, ROOF, SE, SEB, SOFFIT, SWB, TOP, wall } from './woodsworth-college-residence-plan.ts';
import type { Face } from './stonework.ts';

const N = wall([NE.e, NE.n], [NE.w, NE.n], [-9, -5]), EAST = wall([NE.e, NE.s], [NE.e, NE.n], [-9, -5]), WEST = wall([SWB.w, SWB.n], [SWB.w, SWB.s], [-15, 4]), SOUTH = wall([SWB.w, SWB.s], [SWB.e, SWB.s], [-15, 4]);
const NWW = wall([NW.w, NW.n], [NW.w, NW.s], [-20, -8]), NWN = wall([NW.e, NW.n], [NW.w, NW.n], [-20, -8]), SES = wall([SEB.w, SEB.s], [SEB.e, SEB.s], [-6, 5]), SEE = wall([SEB.e, SEB.s], [SEB.e, SEB.n], [-6, 5]);

type Cell = readonly [s0: number, s1: number, lights: readonly number[]];
const P = 2.76, VENT = 0.46;
const CELLS: { F: Face; even: readonly Cell[]; odd: readonly Cell[]; low: number }[] = [
  { F: N, low: -1, even: [[0.08, 0.92, [1]], ...range(5).map((k): Cell => [2.33 + k * P, Math.min(14.56, 3.71 + k * P), k < 4 ? [VENT, 0.92] : [VENT, 0.73]])], odd: [[0.08, 0.92, [1]], ...range(5).map((k): Cell => [0.97 + k * P, 2.4 + k * P, [0.95, VENT]])] },
  { F: EAST, low: -4, even: [...range(5).map((k): Cell => [1.38 + k * P, 2.76 + k * P, [VENT, 0.92]]), [15.2, 18.15, [VENT, 0.95, 1.5]]], odd: [...range(6).map((k): Cell => [0.05 + k * P, 1.43 + k * P, [0.92, VENT]]), [16.6, 18.15, [0.75, 0.8]]] },
  { F: WEST, low: -1, even: [[0.05, 0.85, [0.4, 0.4]], [2.2, 3.72, [1.02, VENT]], [5.05, 6.57, [1.02, VENT]], [7.9, 8.32, [1]]], odd: [[0.93, 2.32, [VENT, 0.93]], [3.72, 5.11, [VENT, 0.93]], [6.5, 8.32, [VENT, 0.87, 0.45]]] },
  { F: SOUTH, low: -1, even: [[0.08, 1.98, [0.72, 0.75, VENT]], ...range(3).map((k): Cell => [3.33 + k * P, 4.74 + k * P, [0.95, VENT]]), [11.6, 12, [1]]], odd: [[0.08, 0.8, [1]], ...range(4).map((k): Cell => [2.13 + k * P, 3.55 + k * P, [VENT, 0.95]])] },
];
export function chequers(): RoofPart[] {
  const upper: StripWindow[] = [], fine: RoofPart[] = [], parts: RoofPart[] = [], top = joint(FLOORS);
  for (const { F, even: a, odd: b, low } of CELLS) {
    for (let k = low; k < FLOORS; k++) {
      const y0 = joint(k) + 0.17, y1 = joint(k + 1) - 0.17, foot = F !== EAST && k < 0 ? ROOF + 0.35 : y0;
      for (const [s0, s1, lights] of k % 2 ? b : a) {
        if (F === EAST && k < 0 && s0 > 6) continue;
        let u = s0;
        const sum = lights.reduce((p, q) => p + q, 0);
        lights.forEach((w, i) => {
          const v = u + (w / sum) * (s1 - s0);
          upper.push({ left: spot(F, u, 0), right: spot(F, v, 0), y: foot, height: y1 - foot, glass: w === VENT ? VENTGLASS : (k * 7 + i + Math.round(s0 * 3)) % 7 < 2 ? VISION : BLINDS });
          if (w === VENT && k < 5) fine.push(bar(F, u, v, foot + 0.32, foot + 0.4, 0.13, FRAME));
          u = v;
        });
      }
    }
    for (let k = low + 1; k <= FLOORS; k++) { const from = 0, to = F === EAST && k < 0 ? 6.2 : F.length; if (joint(k) > ROOF || F === EAST) { parts.push(board(F, from, to, joint(k) - 0.14, joint(k) + 0.14, 0.09, BANDS)); if (k < 6) parts.push(...lines(F, from, to, [joint(k)], 0.035, LINE, 0.09)); } }
    const n = Math.round(F.length / P), slats = range(n).map((k) => (F === N || F === SOUTH ? 2.35 : 1.25) + (k * F.length) / n).filter((s) => s < F.length - 0.4);
    parts.push(board(F, 0, F.length, top + 0.98, TOP + 0.3, 0.09, PALE), board(F, 0, F.length, top + 0.9, top + 1, 0.12, BANDS), ...lines(F, 0, F.length, [TOP + 0.26], 0.06, LINE, 0.1), uprights(F, slats.flatMap((s) => [s + 0.95, s + 1.8]), top + 1.05, TOP + 0.3, 0.09, '#7d8f8e', 0.04));
    fine.push(...slats.map((s) => bar(F, s - 0.22, s + 0.22, top + 1.05, TOP + 0.24, 0.11, '#566064')));
    parts.push(uprights(F, even(0, F.length, n * 2), top + 0.16, top + 0.9, 0.01, LINE, 0.03));
    fine.push(bar(F, -0.09, 0.05, F === EAST ? SOFFIT : ROOF, TOP + 0.3, 0.09, BANDS), bar(F, F.length - 0.05, F.length + 0.09, F === EAST ? 14 : ROOF, TOP + 0.3, 0.09, BANDS));
  }
  return [{ type: 'stripWindows', windows: upper, bar: 0.05, deep: 0.12, out: 0.07, colour: FRAME }, ...nearOnly(fine), ...parts];
}

export function ribbons(): RoofPart[] {
  const windows: StripWindow[] = [], parts: RoofPart[] = [], fine: RoofPart[] = [];
  const skin = (F: Face, from: number, us: readonly number[], low: number, high: number, foot: number, strip: (k: number) => boolean): void => {
    const l = us[0]!, r = us[us.length - 1]!, onFloor = (k: number): number => joint(k) + foot;
    for (let k = low; k <= high; k++) {
      const y = onFloor(k), up = Math.min(onFloor(k + 1), joint(k) + FLOOR + foot), milky = strip(k);
      if (milky) parts.push(board(F, l, r, y + 0.68, y + 1.28, 0.08, STRIP));
      parts.push(board(F, l, r, up - 0.5, up + 0.02, 0.08, '#8b9896'));
      for (let i = 0; i + 1 < us.length; i += 2) { const s1 = us[Math.min(i + 2, us.length - 1)]!; windows.push({ left: spot(F, us[i]! + 0.02, 0), right: spot(F, s1 - 0.02, 0), y: y + (milky ? 1.3 : 0.7), height: up - 0.5 - y - (milky ? 1.3 : 0.7), lights: i + 2 < us.length ? [1, 1] : [1], glass: (k * 5 + i * 3) % 7 < 3 ? VISION : RIBBON }); }
      parts.push(...lines(F, from, F.length, milky ? [y + 0.02, y + 0.67, y + 1.29, up - 0.5] : [y + 0.02, y + 0.67, up - 0.5], 0.03, LINE, 0.09));
      if (milky && (k * 3 + low) % 4 !== 1) { const i = (k * 5 + 41) % (us.length - 1), a = us[i]! + 0.05, b = us[i + 1]! - 0.05; fine.push({ type: 'crystal', colour: '#7e8f92', corners: [F.at3(a, 0.12, y + 1.27), F.at3(b, 0.12, y + 1.27), F.at3(a, 0.12, y + 1.23), F.at3(b, 0.12, y + 1.23), F.at3(a, 0.3, y + 0.76), F.at3(b, 0.3, y + 0.76), F.at3(a, 0.27, y + 0.74), F.at3(b, 0.27, y + 0.74)] }); }
    }
    parts.push(uprights(F, us, onFloor(low), onFloor(high + 1), 0.09, LINE, 0.045));
  };
  const nwTop = joint(FLOORS), L = NWW.length, M = NWN.length;
  skin(NWW, 0, even(0, L - 0.55, 11), 0, FLOORS - 1, 0, () => true); skin(NWN, 0, even(0.65, M, 5), 0, FLOORS - 1, 0, () => true);
  for (const [F, f0, f1] of [[NWW, L - 0.55, L + 0.02], [NWN, -0.02, 0.65]] as const) parts.push(board(F, f0, f1, 13.5, CROWN, 0.08, '#9cacab'));
  for (const F of [NWW, NWN]) parts.push(
    board(F, 0, F.length, ROOF, 13.5, 0.03, '#353b3f'), board(F, 0, F.length, 13.5, joint(0) + 0.01, 0.08, STRIP), ...lines(F, 0, F.length, [nwTop + 0.02, nwTop + 0.5, nwTop + 1], 0.045, LINE, 0.05),
  );
  parts.push(...crown());
  skin(SES, 0, even(0.1, SES.length, 6), -4, FLOORS - 1, k0, (k) => k % 2 === 0); skin(SEE, 0, even(0, SEE.length, 3), -4, FLOORS - 1, k0, (k) => k % 2 === 0);
  for (const F of [SES, SEE]) parts.push(...lines(F, 0, F.length, [nwTop - 0.22, nwTop + 0.45], 0.03, LINE, 0.01), bar(F, 0, F.length + 0.05, RIBBONTOP - 0.05, RIBBONTOP + 0.12, 0.06, STEEL, -0.35));
  const screenS = wall([SEB.w, SEB.s - 0.7], [SEB.e - 0.7, SEB.s - 0.7], [-7, 4]), screenE = wall([SEB.e - 0.7, SEB.s - 0.7], [SEB.e - 0.7, SEB.n], [-7, 4]);
  for (const F of [screenS, screenE]) parts.push(board(F, -0.02, F.length + 0.02, RIBBONTOP, LOUVRE + 0.25, 0.05, LOUVRES), { type: 'scoreLines', faces: [[F.at3(0, 0.05, RIBBONTOP), F.at3(F.length, 0.05, RIBBONTOP), F.at3(F.length, 0.05, LOUVRE + 0.25), F.at3(0, 0.05, LOUVRE + 0.25)]], dir: 'courses', pitch: 0.24, width: 0.07, colour: '#7f7461' });
  return [{ type: 'stripWindows', windows, bar: 0.05, deep: 0.11, out: 0.07, colour: LINE }, ...nearOnly(fine), ...parts, ...joints()];
}
const k0 = -0.25;
function crown(): RoofPart[] {
  const t = 0.16, y = joint(FLOORS), sides = [NWW, NWN, wall([NW.e, NW.s], [NW.e, NW.n], [-20, -8]), wall([NW.w, NW.s], [NW.e, NW.s], [-20, -8])];
  const fans = [-22.3, -18.9].flatMap((a) => [-12.3, -4.6].map((b): readonly [number, number] => [a, b]));
  return [
    ...sides.flatMap((F, i) => {
      const n = i % 3 === 0 && i < 3 ? 11 : i === 2 ? 11 : 5, low = i < 2 ? y + 1.1 : TOP;
      return [
        ...(i < 2 ? [board(F, 0, F.length, y + 1.1, DECK + 0.1, 0.05, PALE)] : []), bar(F, 0, F.length, DECK, CROWN, 0.05, PALE, -t), bar(F, 0, F.length, 53, 53.55, 0.09, WHITE, -t - 0.02),
        ...lines(F, 0, F.length, i < 2 ? [y + 1.12, 50.9, 53, 53.55, 53.8, CROWN - 0.04] : [53, 53.55, CROWN - 0.04], 0.05, LINE, i < 2 ? 0.09 : 0.1), uprights(F, even(0, F.length, n), low, CROWN, 0.06, LINE, 0.045),
      ];
    }),
    ...fans.flatMap(([a, b]) => [slab(a - 1.25, b - 2.6, a + 1.25, b + 2.6, DECK, 53.7, PLANT), ...nearOnly(range(6).map((i) => prism(range(8).map((j) => [a - 0.6 + (i % 2) * 1.2 + 0.46 * Math.cos((j * Math.PI) / 4), b - 1.7 + Math.floor(i / 2) * 1.7 + 0.46 * Math.sin((j * Math.PI) / 4)] as const), 53.7, 53.78, '#2f3436')))]),
  ];
}
function joints(): RoofPart[] {
  const a = wall([NW.e, NE.n], [NW.e, NW.n], [-20, -8]), b = wall([NW.w, NW.s], [SWB.w, NW.s], [-20, -8]), c = wall([SWB.e, SEB.s], [SWB.e, SWB.s], [-15, 6]);
  const slot = wall([SE - 0.02, SWB.s], [SWB.e, SWB.s], [-15, 4]);
  return [
    board(a, 0, a.length, ROOF, DECK, 0.03, '#66747b'), board(b, 0, b.length, ROOF, DECK, 0.03, '#66747b'), board(c, 0, c.length, SOFFIT, TOP, 0.03, BANDS),
    board(slot, 0, slot.length, 0, ROOF + 0.3, 0.06, BANDS), { type: 'stripWindows', windows: [[4.4, 6.25], [7, 8.85], [9.6, 11.8]].map(([y0, y1]) => ({ left: spot(slot, 0.06, 0.06), right: spot(slot, slot.length - 0.05, 0.06), y: y0!, height: y1! - y0! })), bar: 0.05, deep: 0.06, colour: FRAME, glass: SHOP },
  ];
}
export function towerFoot(): RoofPart[] {
  const top = 2.82, F = SES, G = SEE, H = EAST, out = 0.06, low = CNS;
  return [
    glazing(F, [0, 1.2, 2.45], 0, top, out, SHOP), ...doors(F, 2.5, 4.5, 0, top, out), glazing(F, [4.55, 6, 7.45, F.length + 0.06], 0, top, out, SHOP), glazing(G, [-0.06, 1.5, 3.1, G.length], 0, top, out, SHOP),
    glazing(H, [0, 1.55, 3.1, 4.65, low], 0, top, out, SHOP), ...[F, G].map((q) => board(q, 0, q.length, top, 3.02, 0.08, FRAME)), board(H, 0, low, top, 3.02, 0.08, FRAME),
    ...nearOnly([...[1.2, 6, 7.45].map((s) => bar(F, s - 0.03, s + 0.03, 0, top, 0.14, FRAME)), ...[1.55, 3.1, 4.65].map((s) => bar(H, s - 0.03, s + 0.03, 0, top, 0.14, FRAME)), ...[1.5, 3.1].map((s) => bar(G, s - 0.03, s + 0.03, 0, top, 0.14, FRAME))]),
  ];
}
const CNS = 6.1;

export function towerRoofs(): RoofPart[] {
  const rim = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, TOP - 0.02, TOP + 0.32, BANDS), t = 0.3;
  return [
    rim(NE.e - t, NE.n, NE.e, NE.s), rim(NE.w, NE.n, NE.e, NE.n + t), rim(SWB.w, SWB.n, SWB.w + t, SWB.s), rim(SWB.w, SWB.s - t, SWB.e, SWB.s), rim(SWB.e - t, NE.s, SWB.e, SWB.s), rim(SWB.e, NE.s - t, NE.e, NE.s),
    slab(-15.6, -8.2, -7.4, -0.3, TOP, TOP + 0.55, '#a7a49b'), ...nearOnly([...range(7).map((i) => slab(-15.6 + (i + 1) * 1.02, -8.2, -15.57 + (i + 1) * 1.02, -0.3, TOP + 0.55, TOP + 0.56, '#87847c')), slab(-15.4, -4.4, -14.5, -1.6, TOP + 0.55, TOP + 0.8, '#8c5c3b'), slab(-6.2, -7.4, -5.4, -6.6, TOP, TOP + 0.7, PLANT), slab(-9.8, 1.2, -9.4, 1.6, TOP, TOP + 0.5, PLANT)]),
    pipe(on3(-9.8, -13.2, TOP), on3(-9.8, -13.2, TOP + 3.2), 0.05, STEEL), ...nearOnly([pipe(on3(-12.2, -12.6, TOP), on3(-12.2, -12.6, TOP + 2), 0.04, STEEL), slab(-10.4, -13.4, -9.2, -13, TOP, TOP + 0.35, GRAVEL)]),
  ];
}
