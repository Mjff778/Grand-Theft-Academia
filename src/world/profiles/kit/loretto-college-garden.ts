import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { at, at3, GARDEN, gridWall } from './loretto-college-plan.ts';
import { bar, box, bush, chance, CONCRETE, hull, lay, rail, range, rock } from './loretto-college-pieces.ts';
import { nearOnly } from './near-only.ts';
import { face } from './stonework.ts';

const GREY = ['#736e62', '#625f57', '#7e796c', '#6b6557', '#5b5951'], SOIL = '#40372b', LEAF = ['#47552c', '#556035', '#3b4826', '#626a3e'], SIGN = '#2b2e32', PALE = '#d5d6d2';

function bank(a: number, b: number, seed: number): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], { n, s } = GARDEN, len = b - a, turn = b > 20;
  const east = turn ? [[b - 1.6, n], [b - 0.5, n + 0.35], [b, n + 1.05], [b - 0.4, s - 0.25], [b - 1.6, s + 0.12], [b - 3, s + 0.06]] : [[b, n], [b, s - 0.4]];
  const outline = [[a, n], ...east, [a, s - 0.4]] as [number, number][], crest = [[a + 0.35, 19.35], [b - (turn ? 1.4 : 0.35), 19.35], [b - (turn ? 1.4 : 0.35), 18.9], [a + 0.35, 18.9]] as const;
  parts.push(hull([...outline.flatMap(([e, v]) => [at3(e, -0.2, v), at3(e, 0.12, v)]), ...crest.map(([e, v]) => at3(e, 0.42, v))], SOIL));
  parts.push(box(a, n - 0.16, b - (turn ? 1.6 : 0), n + 0.02, -0.2, 0.1, CONCRETE));
  if (turn) parts.push(...east.slice(1).map((p, i) => { const q = east[i]! as [number, number], o = p as [number, number]; return bar([q[0], q[1], 0], [o[0], o[1], 0], 0.1, CONCRETE); }));
  const room = len - (turn ? 2.9 : 1), count = Math.round(room / 1);
  for (const i of range(count)) {
    const e = a + 0.5 + ((i + 0.5 + 0.35 * (chance(i, seed) - 0.5)) * room) / count, w = 0.75 + 0.65 * chance(i, seed + 1), d = 0.62 + 0.22 * chance(i, seed + 2), h = 0.42 + 0.5 * chance(i, seed + 3);
    parts.push(rock([e, s - 0.08 - d / 2], w, d, h + 0.15, -0.25, i + seed * 13, GREY[Math.floor(chance(i, seed + 4) * 5)]!, (chance(i, seed + 5) - 0.5) * 0.5));
    if (chance(i, seed + 6) < 0.55) parts.push(rock([Math.min(e + 0.4, b - 2.2), 19 - 0.7 * chance(i, seed + 7)], 0.5 + 0.55 * chance(i, seed + 8), 0.45, 0.35 + 0.45 * chance(i, seed + 9), 0.2, i + seed * 17, GREY[(i + 2) % 5]!));
  }
  if (turn) for (const [i, [e, v, w, d, h]] of [[b - 2.05, s - 0.3, 0.75, 0.45, 0.42], [b - 0.95, s - 0.6, 0.6, 0.5, 0.45], [b - 0.65, n + 0.95, 0.55, 0.45, 0.35], [b - 1.5, n + 0.55, 0.6, 0.4, 0.38]].entries()) parts.push(rock([e!, v!], w!, d!, h! + 0.2, -0.05, i + 90, GREY[i]!));
  for (const i of range(Math.round(len * 4.4))) {
    const e = a + 0.3 + (len - 0.6 - (turn ? 1.2 : 0)) * chance(i, seed + 11), v = n + 0.25 + (s - n - 0.85) * chance(i, seed + 12), q = chance(i, seed + 13), y = 0.12 + 0.28 * Math.min(1, (v - n) / 1.1);
    fine.push(q < 0.5 ? bush(e, v, y - 0.04, 0.3 + 0.25 * chance(i, 14), 0.1 + 0.08 * chance(i, 15), i, LEAF[i % 4]!) : q < 0.85 ? bush(e, v, y - 0.03, 0.18 + 0.1 * chance(i, 16), 0.25 + 0.3 * chance(i, 17), i, LEAF[(i + 1) % 4]!) : bush(e, v, y - 0.03, 0.2, 0.45 + 0.3 * chance(i, 18), i, ['#6f6042', '#5d4837', '#6a5a70'][i % 3]!));
  }
  for (const k of range(Math.round(len / 9))) { const e = a + 3 + k * 8.2; if (e < b - 3) fine.push(...range(11).map((i) => { const q = i * 2.4, r = 0.5 * Math.sqrt(i / 11), up = 0.95 * (1 - i / 14) * (0.8 + 0.4 * chance(i, k + seed)); return bush(e + r * Math.cos(q), 18.65 + r * Math.sin(q), 0.2 + up * 0.35, 0.16 + 0.12 * chance(i, 31), up * 0.75, i + k * 11, LEAF[(i + k) % 3]!); })); }
  return [...parts, ...nearOnly(fine)];
}

function way(e: number): RoofPart[] {
  const { n, s } = GARDEN, w = 0.8;
  return [
    box(e - w, n - 0.1, e + w, s, -0.2, 0.03, CONCRETE), ...[-1, 1].map((k) => box(e + k * (w + 0.09) - 0.09, n - 0.1, e + k * (w + 0.09) + 0.09, s - 0.05, -0.2, 0.34, '#b0aca0')),
    ...rail([[e - w - 0.09, n, 0.34], [e - w - 0.09, s - 0.15, 0.34]], 0.8, 0.3),
    ...nearOnly(range(3).map((i) => box(e - w, n + 0.3 + i * 0.65, e + w, n + 0.36 + i * 0.65, 0, 0.036, '#8f8b80'))),
  ];
}

function sign(): RoofPart[] {
  const a = at(25.75, 18.35), b = at(26.75, 19.45), F = face(a, b, at(26.6, 18.5)), B = face(b, a, at(25.9, 19.3)), L = F.length + 0.55, parts: RoofPart[] = [], fine: RoofPart[] = [];
  const c = F.length / 2, s0 = c - L / 2, s1 = c + L / 2;
  parts.push(lay(F, s0, s1, -0.04, 0.04, 0.95, 1.95, SIGN), lay(F, s0 - 0.1, s0, -0.06, 0.06, -0.1, 2, SIGN), lay(F, s1, s1 + 0.1, -0.06, 0.06, -0.1, 2, SIGN));
  for (const G of [F, B]) {
    const g = G.length / 2, l = g - L / 2, r = g + L / 2, name = 'LORETTO COLLEGE', size = 0.1 * ((L * 0.62) / textWidth(name, 0.1));
    fine.push(lay(G, l + 0.05, r - 0.05, 0.03, 0.055, 1.7, 1.715, PALE), lay(G, l + 0.45, r - 0.05, 0.03, 0.055, 1.28, 1.292, PALE), lay(G, l + 0.05, r - 0.05, 0.03, 0.055, 1.02, 1.032, PALE));
    fine.push(...lettering(G, l + 0.47, 1.46, Math.max(size, 0.1), name, PALE, { bold: 0.22, t: 0.03, deep: 0.05 }));
    fine.push(...range(4).map((i) => lay(G, l + 0.12 + [0, 0.52, 0.66, 0.85][i]!, l + 0.12 + [0.48, 0.62, 0.81, 1.5][i]!, 0.03, 0.055, 1.78, 1.86, PALE)), lay(G, l + 0.13, l + 0.33, 0.03, 0.055, 1.42, 1.62, '#a9aca8'), lay(G, l + 0.17, l + 0.29, 0.05, 0.065, 1.46, 1.58, SIGN), lay(G, l + 0.45, l + 0.95, 0.03, 0.055, 1.12, 1.17, PALE));
  }
  return [...parts, ...nearOnly(fine)];
}

export function garden(): RoofPart[] {
  const parts = GARDEN.beds.flatMap(([a, b], i) => bank(a, b, i * 7 + 3));
  const P = gridWall([-20.63, 18.85], [-20.37, 18.85], [-20.5, 18.5]);
  parts.push(box(-20.63, 18.58, -20.37, 18.85, 0, 2.95, '#5a4633'), hull([[-0.13, -0.13, 0], [0.13, -0.13, 0], [0.13, 0.13, 0], [-0.13, 0.13, 0], [0, 0, 0.14]].map(([e, s, y]) => at3(-20.5 + e!, 2.95 + y!, 18.715 + s!)), '#6e5d47'));
  parts.push(...nearOnly([...'LORETTO'].reverse().flatMap((c, i) => lettering(P, 0.13 - textWidth(c, 0.17) / 2, 0.8 + i * 0.29, 0.17, c, i % 2 ? '#6f7f52' : '#8a8450', { bold: 0.2, t: 0, deep: 0.02 }))));
  return [...parts, ...GARDEN.stairs.flatMap(way), ...sign()];
}
