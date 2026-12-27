import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, BEIGE, board, CAP, clad, DARK, DOOR, DOORGLASS, even, FRAME, JOINT, LAMP, LETTER, lines, LOUVRE, MARBLE, MULLION, northWall, on3, pane, pipe, prism, range, sheet, slab, southWall, SPANDREL, STEEL, STONE, STRIPGLASS, up, westWall, type Front } from './rowell-jackman-hall-pieces.ts';
import { BACK, N, NSH, SOUTH, SSH, WEST } from './rowell-jackman-hall-plan.ts';
import type { Face } from './stonework.ts';

const NAME = 'ROWELL JACKMAN HALL';
const grid = (F: Face, s0: number, s1: number, rows: readonly number[], t: number): RoofPart[] => {
  const ys = rows.map(up), y0 = Math.min(...ys), y1 = Math.max(...ys), m = (s0 + s1) / 2;
  return nearOnly([...ys.map((y) => bar(F, s0, s1, y - 0.03, y + 0.03, t + 0.09, MULLION, t)), ...[s0 + 0.03, m, s1 - 0.03].map((u) => bar(F, u - 0.03, u + 0.03, y0, y1, t + 0.1, FRAME, t))]);
};
const lamp = (F: Face, s: number, y0: number, y1: number, t = 0): RoofPart[] => [
  { ...bar(F, s - 0.15, s + 0.15, y0 + 0.08, y1 - 0.08, t + 0.17, FRAME, t), glass: LAMP, bands: [{ from: F.at3(s, t + 0.17, y0 + 0.12), to: F.at3(s, t + 0.17, y1 - 0.12), width: 0.26 }] },
  ...nearOnly([...even(y0 + 0.08, y1 - 0.08, 4).map((y) => bar(F, s - 0.18, s + 0.18, y - 0.02, y + 0.02, t + 0.24, MULLION, t)), bar(F, s - 0.02, s + 0.02, y0 - 0.08, y1 + 0.12, t + 0.26, MULLION, t + 0.21)]),
];
const leaf = (F: Face, s0: number, s1: number, y1: number, t: number): RoofPart[] => [
  ...nearOnly([bar(F, s0, s0 + 0.12, 0.02, y1, t + 0.09, DOOR, t), bar(F, s1 - 0.12, s1, 0.02, y1, t + 0.09, DOOR, t), bar(F, s0, s1, y1 - 0.14, y1, t + 0.09, DOOR, t), bar(F, s0, s1, 0.02, 0.27, t + 0.09, DOOR, t), ...[0.95, 1.12].map((y) => bar(F, s0 + 0.08, s1 - 0.08, y, y + 0.05, t + 0.16, STEEL, t + 0.08))]),
];
const pier = (W: Front, a0: number, a1: number, t: number, top: number, foot: number): RoofPart[] => {
  const s0 = Math.min(W.s(a0), W.s(a1)), s1 = Math.max(W.s(a0), W.s(a1)), { F } = W;
  return [bar(F, s0, s1, 0, top, t, STONE), bar(F, s0 - 0.02, s1 + 0.02, top, top + 0.05, t + 0.03, STONE), ...(foot ? [bar(F, s0 - 0.02, s1 + 0.02, 0, foot, t + 0.03, MARBLE)] : []), ...lines(F, s0, s1, even(foot, top, 5).slice(1, -1), 0.018, JOINT, t)];
};

const eight = (F: Face, s: number, y: number, h: number): RoofPart[] => [...[0, 0.5, 0.92].map((v) => bar(F, s, s + 0.6 * h, y + v * h, y + (v + 0.13) * h, 0.79, LETTER, 0.74)), ...[0, 0.46].map((v) => bar(F, s + v * h, s + (v + 0.15) * h, y, y + h, 0.79, LETTER, 0.74))];

function south(): RoofPart[] {
  const W = southWall(SOUTH, -8.75, 8.75), { F, s } = W, l = s(-1.25), r = s(1.25), rows = [16.7, 16.05, 15.15, 14.35, 13.55, 12.79, 11.96, 11.16, 10.34, 9.55, 8.2], lower = [7.68, 6.84, 6, 5.3, 4.45, 3.6];
  return [
    ...[[8.2, 11.16], [11.16, 13.55], [13.55, 16.7]].map(([a, b]) => sheet(F, l, r, up(a!), up(b!), 0.1, STRIPGLASS)), ...grid(F, l, r, rows, 0.1),
    board(F, l, r, up(16.7), up(17.6), 0.05, LOUVRE), ...nearOnly([...[17.1, 17.45, 17.75, 18.05].map((u) => bar(F, l - 0.06, r + 0.06, up(u) - 0.04, up(u) + 0.03, 0.2, LOUVRE, 0.13)), ...[l + 0.05, (l + r) / 2, r - 0.05].map((u) => bar(F, u - 0.03, u + 0.03, up(16.7), up(18.08), 0.14, LOUVRE, 0.08))]),
    bar(F, l, r, up(7.68), up(8.2), 0.55, FRAME), sheet(F, l, r, up(3.6), up(7.68), 0.5, STRIPGLASS), ...grid(F, l, r, lower, 0.5),
    bar(F, l, r, 2.32, up(3.6), 0.5, STONE), ...nearOnly(lettering(F, s(0) - textWidth(NAME, 0.15) / 2, 2.7, 0.15, NAME, LETTER, { bold: 0.2, t: 0.49, deep: 0.05 })),
    board(F, l, r, 0, 2.34, 0.04, BEIGE), sheet(F, l + 0.1, r - 0.1, 0.2, 2.02, 0.07, DOORGLASS, DOOR), bar(F, s(-0.25), s(0.25), 0, 2.13, 0.17, BEIGE), ...leaf(F, l + 0.02, s(-0.24), 2.12, 0.05), ...leaf(F, s(0.24), r - 0.02, 2.12, 0.05), ...nearOnly([bar(F, s(0) - 0.07, s(0) + 0.07, 1.05, 1.32, 0.22, STEEL)]),
    ...[-1, 1].flatMap((k) => [...pier(W, k * SSH.gap, k * 2.25, 0.8, up(7.9), 0), ...lamp(F, s(k * 1.77), up(2), up(3.14), 0.8)]),
    ...[-1, 1].map((k) => clad(k < 0 ? [[-SSH.w, SOUTH], [-SSH.w, SOUTH + SSH.out], [-2.2, SOUTH + SSH.out]] : [[2.2, SOUTH + SSH.out], [SSH.w, SOUTH + SSH.out], [SSH.w, SOUTH]], 0, 1.24, 0.04, MARBLE)),
  ];
}
function north(): RoofPart[] {
  const W = northWall(N, -8.75, 8.75), { F, s } = W, l = s(NSH.gap), r = s(-NSH.gap), size = 0.2;
  return [
    ...[[7.33, 8.87], [9.89, 11.53]].map(([a, b]) => sheet(F, l, r, up(a!), up(b!), 0.1, STRIPGLASS)), board(F, l, r, up(8.87), up(9.89), 0.1, SPANDREL), ...grid(F, l, r, [11.53, 11.04, 10.43, 9.89, 9.36, 8.87, 8.33, 7.8, 7.33], 0.1),
    board(F, l, r, up(11.53), up(12.2), 0.05, LOUVRE), ...nearOnly([...[11.85, 12.15, 12.4, 12.6].map((u) => bar(F, l - 0.04, r + 0.04, up(u) - 0.04, up(u) + 0.03, 0.42, LOUVRE, 0.35)), ...[l + 0.05, (l + r) / 2, r - 0.05].map((u) => bar(F, u - 0.03, u + 0.03, up(11.53), up(12.62), 0.36, LOUVRE, 0.3))]),
    bar(F, l, r, up(6.4), up(7.2), 0.55, STONE), bar(F, l, r, up(6.1), up(6.4), 0.4, BEIGE),
    sheet(F, l + 0.1, r - 0.1, up(4.55), up(6.1), 0.25, STRIPGLASS, BEIGE), ...nearOnly([bar(F, l, l + 0.12, up(4.55), up(6.1), 0.4, BEIGE), bar(F, r - 0.12, r, up(4.55), up(6.1), 0.4, BEIGE), ...[5.05, 5.58].map((u) => bar(F, l + 0.1, r - 0.1, up(u) - 0.025, up(u) + 0.025, 0.33, FRAME, 0.25)), bar(F, s(0) - 0.03, s(0) + 0.03, up(4.55), up(6.1), 0.34, FRAME, 0.25)]),
    bar(F, l, r, 2.52, up(4.55), 0.5, STONE), ...nearOnly(lettering(F, s(0) - textWidth(NAME, 0.13) / 2, 2.66, 0.13, NAME, LETTER, { bold: 0.2, t: 0.49, deep: 0.05 })),
    board(F, l, r, 0, 2.54, 0.04, DOOR), sheet(F, l + 0.15, r - 0.15, 0.2, 2.32, 0.07, DOORGLASS, DOOR), ...leaf(F, l + 0.06, s(0) - 0.01, 2.42, 0.05), ...leaf(F, s(0) + 0.01, r - 0.06, 2.42, 0.05),
    ...[-1, 1].flatMap((k) => [...pier(W, k * NSH.gap, k * 2.05, 0.75, up(7.44), up(1.6)), ...lamp(F, s(k * 1.55), up(2.95), up(3.95), 0.75)]), ...nearOnly([...lettering(F, s(1.55) + 0.03, 1.95, size, '5', LETTER, { bold: 0.18, t: 0.74, deep: 0.05 }), ...eight(F, s(1.55) - 0.15, 1.95, size)]),
    ...[-1, 1].map((k) => clad(k > 0 ? [[NSH.w, N], [NSH.w, N - NSH.out], [2, N - NSH.out]] : [[-2, N - NSH.out], [-NSH.w, N - NSH.out], [-NSH.w, N]], 0, 1.2, 0.04, MARBLE)),
  ];
}
function west(): RoofPart[] {
  const W = westWall(WEST, N, BACK), { F, s } = W, l = s(-18.67), r = s(-15.04), top = 5.8, shafts = [-17.62, -16.4] as const;
  const octagon = (b: number, q: number): readonly (readonly [number, number])[] => range(8).map((i) => [WEST - 0.1 + q * Math.cos(((i + 0.5) * Math.PI) / 4), b + q * Math.sin(((i + 0.5) * Math.PI) / 4)] as const);
  for (const b of [-18.62, -15.4]) pane(F, s(b) - 0.24, s(b) + 0.24, up(7.25), up(11.6), undefined, STRIPGLASS);
  return [
    bar(F, l, l + 0.25, 0, top, 0.22, STONE), bar(F, r - 0.25, r, 0, top, 0.22, STONE), bar(F, l, r, top - 0.25, top, 0.22, STONE), board(F, l + 0.2, r - 0.2, 2.2, top - 0.2, 0.04, DARK),
    bar(F, s(-18.12), s(-17.05), up(2.7), up(5.13), 0.32, STONE), bar(F, s(-16.95), s(-15.88), up(2.7), up(5.13), 0.32, STONE), bar(F, l + 0.2, r - 0.2, up(2.7) - 0.05, up(2.7) + 0.2, 0.28, STONE),
    ...shafts.flatMap((b) => [prism(octagon(b, 0.6), up(5.1), up(16.3), STONE), prism(octagon(b, 0.63), up(16.3), up(16.42), CAP)]),
    ...nearOnly([7.3, 9.4, 11.6, 13.8].flatMap((u) => shafts.map((b) => prism(octagon(b, 0.607), up(u), up(u) + 0.02, JOINT)))),
    ...[-18.62, -15.4].map((b): RoofPart => ({ type: 'crystal', colour: STONE, corners: [-0.3, 0.3].flatMap((d) => [F.at3(s(b) + d, -0.02, up(7.55)), F.at3(s(b) + d, -0.02, up(7.1)), F.at3(s(b) + d, 0.3, up(7.1)), F.at3(s(b) + d, 0.3, up(7.18))]) })),
    board(F, l + 0.2, r - 0.2, 0, 2.3, 0.04, BEIGE), sheet(F, s(-18.26), s(-17.39), 0.2, 2.08, 0.07, DOORGLASS, DOOR), ...leaf(F, s(-18.35), s(-17.3), 2.2, 0.05), sheet(F, s(-17.2), s(-16.2), 0.9, 2.15, 0.07, DOORGLASS, DOOR),
    ...[-19.35, -14.7].map((b) => slab(WEST - 0.55, b - 0.35, WEST + 0.1, b + 0.35, 0, 0.5, STONE)), ...[-19.1, -14.45].flatMap((b) => lamp(F, s(b), up(3), up(4))),
    bar(F, s(-25.4), s(-24.75), 0.5, 1.7, 0.3, '#6a5a4c'), ...nearOnly([pipe(on3(WEST - 0.15, -25.1, 0), on3(WEST - 0.15, -25.1, 0.55), 0.05, SPANDREL)]),
  ];
}
export const fronts = (): RoofPart[] => [...south(), ...north(), ...west()];
