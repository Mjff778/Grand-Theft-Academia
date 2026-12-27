import type { RoofPart } from '../../appearance/profile.ts';
import { ringStones } from './stonework.ts';
import { BREAST, CANT, middle, SIDE_PORCH, side, WEST, WEST_BAY, type AB } from './wycliffe-college-plan.ts';
import { bar, block4, BRICK, BROWN, buttress, carving, column, fence, gutter, hull, IRON, JOINT, MORTAR, nearOnly, pane, pier, pipe, range, ridged, roof, RUBBED, skin, slab, stack, STONE, TRIM, wall, wallDormer, win, type P3 } from './wycliffe-college-pieces.ts';

const { a0, a1, b0, b1, mid, eave, low, step, join, east } = WEST, BASE = 2.15;

function north(): RoofPart[] {
  const l: AB = [a1, b0], r: AB = [a0, b0], S = side(l, r), F = S.F, s = S.s, xs = [2.42, 0.8, -0.8, -2.42].map((d) => mid + d), out: RoofPart[] = [];
  out.push(...wall(l, r, eave, xs.flatMap((a) => [win(a, 1.05, 0.12, 1.75, { rail: 0.52 }), win(a, 1.05, 2.95, 4.9, { lintel: 0 }), win(a, 1.05, 6.85, 8.75, { sill: false }), win(a, 1.05, 9.85, 11.8, { sill: false })]), { base: BASE, bands: [[5.15, 5.5], [8.8, 9.1]], strings: [2.75, 6.68, 9.72] }));
  for (const a of xs) out.push(...carving(F, s(a) - 0.6, s(a) + 0.6, 9.16, 9.7, 0.015, 0.28));
  for (const a of xs) for (const d of [-0.62, 0.62]) out.push(...column(F, s(a + d), 0.04, 0.05, 6.8, 8.8, { cap: 0.16 }));
  const half = 1.68, D = side([mid + half, b0], [mid - half, b0]), y = 14.6;
  out.push(...wall([mid + half, b0], [mid - half, b0], 14.3, [0.42, -0.42].map((d) => win(mid + d, 0.62, 13.05, 14.62, { head: 'round', ring: 0, rail: 0.45, blind: 0 })), { from: eave - 0.05, gable: { mid, shoulder: 14.3, apex: 17.1, ball: true } }));
  out.push(...nearOnly(ringStones(D.F, half, 1.5, y - 0.28, RUBBED, { deep: 0.34, out: 0.03, k: 12 })), bar(D.F, 0, half * 2, 12.72, 12.9, 0.08, BROWN));
  for (const k of [-1, 1]) out.push(hull(BRICK, ...[0.3, 1.75].flatMap((t): P3[] => [[mid + k * half, b0 + t, eave - 0.1], [mid + k * half, b0 + t, 14.3], [mid + k * (half - 0.25), b0 + t, eave - 0.1], [mid + k * (half - 0.25), b0 + t, 14.3]])));
  out.push(ridged(D, 0.06, half * 2 - 0.06, half, 14.28, 17, 0.3, 6));
  out.push(...gutter([[a1, b0], [mid + half + 0.05, b0]], eave + 0.05), ...gutter([[mid - half - 0.05, b0], [a0, b0]], eave + 0.05));
  out.push(...buttress(S, 0.02, 0.8, 0.62, BASE, 5.6, 9.3), ...buttress(S, F.length - 0.8, F.length - 0.02, 0.62, BASE, 5.6, 9.3), ...buttress(side([a0, b0], [a0, 0]), 0.02, 0.8, 0.62, BASE, 5.6, 9.3), ...buttress(side([a1, join], [a1, b0]), join - b0 - 0.8, join - b0 - 0.02, 0.62, BASE, 5.6, 9.3));
  return out;
}

function westWall(): RoofPart[] {
  const l: AB = [a0, b0], r: AB = [a0, step], S = side(l, r), F = S.F, out: RoofPart[] = [];
  out.push(...wall(l, r, eave, [-8.9, -7].flatMap((b) => [win(b, 1.1, 0.15, 1.85), win(b, 1.1, 2.95, 4.75), win(b, 1.1, 6.8, 8.7), win(b, 1.1, 9.85, 11.75)]), { base: BASE, bands: [[5.15, 5.5], [8.8, 9.1]], strings: [2.75, 6.65, 9.7] }));
  const B = WEST_BAY, bm = (B.b0 + B.b1) / 2, bl: AB = [B.a, B.b0], br: AB = [B.a, B.b1], G = side(bl, br);
  out.push(...wall(bl, br, 13.2, [win(bm, 1.1, 0.2, 1.75), win(bm, 1.55, 2.95, 5.9, { head: 'round', ring: 0.36, hood: true, rail: 0.55 }), win(bm - 0.55, 0.85, 6.85, 8.9), win(bm + 0.55, 0.85, 6.85, 8.9), win(bm, 0.98, 10.05, 11.95)], { base: BASE, strings: [2.75, 5.05, 6.65, 9.75], gable: { mid: bm, shoulder: 13.2, apex: 15.7 }, depth: 0.36 }));
  out.push(ridged(G, 0.05, G.F.length - 0.05, G.F.length / 2, 13.18, 15.6, 0.3, 4.6), ...skin(F, B.b0 - b0 + 0.02, B.b1 - b0 - 0.02, eave, 13.25, [], { depth: 0.2 }));
  const S2 = side([a0, step], [a0, b1]), F2 = S2.F, D = win(1.05, 1.05, 9.95, 11.55), rise = (18.8 - low) / 5.5;
  out.push(...wall([a0, step], [a0, b1], low, [win(1, 1.05, 2.95, 5), win(1, 1.05, 6.8, 8.8)], { base: BASE, strings: [6.62], holes: [{ s0: S2.s(1) - 0.55, s1: S2.s(1) + 0.55, y0: 0, y1: 2.12 }, { s0: S2.s(D.at) - D.w / 2, s1: S2.s(D.at) + D.w / 2, y0: D.y0, y1: D.y1 }] }), ...wallDormer(S2, D, low, { half: 0.8, head: 11.85, apex: 13.1, rise }));
  { const q = S2.s(D.at); pane(F2, q - D.w / 2, q + D.w / 2, D.y0, D.y1); }
  out.push(bar(F2, S2.s(1) - 0.55, S2.s(1) + 0.55, 0.02, 2.12, -0.17, '#2c4a63', -0.3), ...nearOnly([bar(F2, S2.s(1) - 0.35, S2.s(1) + 0.35, 1.3, 1.85, -0.155, '#6c7f8c', -0.2), bar(F2, S2.s(1) - 0.72, S2.s(1) + 0.72, 2.12, 2.42, 0.06, BROWN, -0.2)]));
  out.push(pier(S2, S2.s(BREAST.b0), S2.s(BREAST.b1), 0, BASE, 0.36, { colour: STONE, surface: 'rough-stone', mortar: JOINT }), pier(S2, S2.s(BREAST.b0) + 0.03, S2.s(BREAST.b1) - 0.03, BASE, 11.4, 0.3), ...stack(a0 - 0.3, BREAST.b0 + 0.2, a0 + 0.75, BREAST.b1 - 0.2, 11.4, 15.7));
  out.push({ type: 'crystal', colour: BROWN, corners: [[S2.s(BREAST.b0), 0.32], [S2.s(BREAST.b1), 0.32], [S2.s(BREAST.b0), -0.02], [S2.s(BREAST.b1), -0.02]].flatMap(([q, t]) => [F2.at3(q!, t!, 11.38)]).concat([[S2.s(BREAST.b0) + 0.2, 0.28], [S2.s(BREAST.b1) - 0.2, 0.28], [S2.s(BREAST.b0) + 0.2, -0.02], [S2.s(BREAST.b1) - 0.2, -0.02]].map(([q, t]) => F2.at3(q!, t!, 11.75))) });
  out.push(...gutter([[a0, b0], [a0, B.b0]], eave + 0.05), ...gutter([[a0, step + 0.05], [a0, S2.s(D.at) + step - 0.95]], low + 0.05), ...gutter([[a0, D.at + 0.95], [a0, BREAST.b0]], low + 0.05), ...gutter([[a0, BREAST.b1], [a0, b1]], low + 0.05));
  out.push(...pipe(F, B.b0 - b0 - 0.2, eave - 0.35), ...pipe(F, 1.3, eave - 0.35), ...pipe(F2, 0.18, low - 0.3), ...ivy());
  return out;
}
function ivy(): RoofPart[] {
  const F = side([a0, b0], [a0, step]).F, out: RoofPart[] = [], LEAF = ['#3c5229', '#476131', '#324824', '#50683a', '#5a5f35'];
  let q = 5; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  for (const i of range(620)) {
    const y = 4.9 + rnd() * 6.8, s = 3.9 + (rnd() + rnd()) * 3.3 + (y > 6 ? 0 : 1.4), r = 0.1 + rnd() * 0.14;
    if (s > 10.6 || [5.9, 7.8].some((c) => Math.abs(s - c) < 0.58 + r && [[2.95, 4.75], [6.8, 8.7], [9.85, 11.75]].some(([p, t]) => y > p! - r && y < t! + r))) continue;
    out.push(F.solid(range(5).map((j) => { const e = (j * Math.PI * 2) / 5 + rnd(); return [s + r * (0.6 + 0.8 * rnd()) * Math.cos(e), y + r * (0.7 + 0.6 * rnd()) * Math.sin(e)] as const; }), 0, 0.03 + rnd() * 0.05, LEAF[i % 5]!));
  }
  return nearOnly(out);
}

function south(): RoofPart[] {
  const out: RoofPart[] = [], S = side([CANT[3]![0], b1], [east, b1]), P = SIDE_PORCH;
  out.push(...wall([CANT[3]![0], b1], [east, b1], low, [win(-38.9, 1, 7, 8.8), win(-34, 1.1, 3.1, 5), win(-34, 1.1, 7, 8.8), win(-31.9, 1.1, 3.1, 5), win(-31.9, 1.1, 7, 8.8)], { base: BASE, strings: [6.75], holes: [{ s0: S.s(-39.35), s1: S.s(-38.25), y0: P.floor, y1: 3.35 }] }));
  out.push(bar(S.F, S.s(-39.35), S.s(-38.25), P.floor, 3.35, -0.17, '#3b2d25', -0.3), ...gutter([[-40.4, b1], [-36.8, b1]], low + 0.05), ...gutter([[-35, b1], [east, b1]], low + 0.05));
  CANT.slice(1).forEach((q, i) => {
    const p = CANT[i]!, m = middle(p, q);
    out.push(...wall(p, q, low, [win(m, i === 1 ? 1.1 : 0.92, 3.1, 5.9), win(m, i === 1 ? 1.1 : 0.92, 7.2, 9.3)], { base: BASE, strings: [2.95], depth: 0.3 }));
  });
  out.push(...gutter(CANT, 6.6, { out: 0.26, colour: '#24302d', dentils: false }), ...gutter([CANT[0]!, CANT[1]!], low + 0.05), ...gutter([CANT[2]!, CANT[3]!], low + 0.05));
  const gl: AB = [CANT[1]![0] - 0.2, CANT[1]![1]], gr: AB = [CANT[2]![0] + 0.2, CANT[2]![1]], G = side(gl, gr), gm = (gl[0] + gr[0]) / 2;
  out.push(...wall(gl, gr, 11.7, [win(gm, 0.75, 10.75, 12.3, { head: 'round', ring: 0.22, rail: 0.45 })], { from: 10.2, gable: { mid: gm, shoulder: 11.7, apex: 13.5 }, depth: 0.3 }), ridged(G, 0.04, G.F.length - 0.04, G.F.length / 2, 11.68, 13.4, 0.28, 4.6));
  for (const [p, k] of [[gl, 1], [gr, -1]] as const) out.push(hull(BRICK, ...[0.28, 1.4].flatMap((t): P3[] => [[p[0], p[1] - t, 10.9], [p[0], p[1] - t, 11.7], [p[0] + k * 0.2, p[1] - t, 10.9], [p[0] + k * 0.2, p[1] - t, 11.7]])));
  out.push(slab(P.a0, b1 - 0.05, P.a1, P.b, 0, P.floor, '#8d8780'));
  out.push(pier(S, S.s(P.a0) - 0.02, S.s(P.a1) - 0.004, 0, P.floor - 0.1, P.b - b1 + 0.02, { colour: STONE, surface: 'rough-stone' }));
  for (const [a, b] of [[P.a0 + 0.25, P.b - 0.25], [P.a1 - 0.25, P.b - 0.25]] as const) out.push(block4(a - 0.24, b - 0.24, a + 0.24, b + 0.24, 0, 2.1, STONE, 'rough-stone', JOINT), block4(a - 0.19, b - 0.19, a + 0.19, b + 0.19, 2.1, 3.42, BRICK, 'brick', MORTAR), slab(a - 0.26, b - 0.26, a + 0.26, b + 0.26, 2.08, 2.18, BROWN));
  out.push(slab(P.a0 - 0.05, b1, P.a1 + 0.05, P.b + 0.02, 3.4, 3.62, TRIM));
  { const o = 0.25, y = 3.6, f: P3[] = [[P.a0 - o, b1, y], [P.a0 - o, P.b + o, y], [P.a1 + o, P.b + o, y], [P.a1 + o, b1, y]], m = (P.a0 + P.a1) / 2, t: P3[] = [[m - 0.5, b1, 4.95], [m + 0.5, b1, 4.95]]; out.push(roof([...f, ...t, ...f.map(([a, b]): P3 => [a, b, y - 0.14])], [[f[0]!, f[1]!, t[0]!], [f[1]!, f[2]!, t[1]!, t[0]!], [f[2]!, f[3]!, t[1]!]])); }
  for (const i of range(6)) out.push(slab(P.a1 + i * 0.31, b1 + 0.1, P.a1 + (i + 1) * 0.31, P.b - 0.2, 0, (P.floor * (6 - i)) / 7, '#8d8780'));
  out.push(...fence([[P.a1, P.b - 0.12, P.floor], [P.a1 + 1.86, P.b - 0.12, P.floor / 7]], 0.95, IRON), ...fence([[P.a0 + 0.5, P.b - 0.12, P.floor], [P.a1 - 0.5, P.b - 0.12, P.floor]], 0.95, IRON), ...fence([[P.a0 + 0.1, b1 + 0.05, P.floor], [P.a0 + 0.1, P.b - 0.5, P.floor]], 0.95, IRON));
  out.push(...wall([east, b1], [east, 0.3], low, [win(5.9, 1.1, 3.2, 5.1), win(3, 1.1, 3.2, 5.1), win(5.9, 1.1, 7.2, 9.1), win(3, 1.1, 7.2, 9.1), win(3.1, 1.1, 10.9, 12.7)], { base: 0.6, gable: { mid: 0.3, shoulder: low, apex: 16.2 } }));
  out.push(...wall([a1, join], [a1, b0], eave, [win(-9.4, 1, 3, 4.8), win(-9.4, 1, 6.9, 8.7), win(-9.4, 1, 9.9, 11.7)], { base: BASE }), ...wall([-30.85, join], [a1, join], eave, [win(-32.2, 1.05, 3, 4.9), win(-32.2, 1.05, 6.9, 8.8), win(-32.2, 1.05, 9.9, 11.7)], { base: BASE }));
  out.push(...gutter([[a1, join], [a1, b0]], eave + 0.05, { out: 0.25 }), ...gutter([[-30.9, join], [a1, join]], eave + 0.05, { out: 0.25 }));
  for (const y of [2.95, 6.7, 9.8]) out.push(...nearOnly([slab(-33.35, -10.5, -31.1, -9, y - 0.08, y, IRON)]), ...fence([[-33.35, -10.5, y], [-31.1, -10.5, y]], 1, IRON));
  for (const [y0, y1] of [[2.95, 6.7], [6.7, 9.8]] as const) out.push(...nearOnly([-10.3, -9.6].map((b) => hull(IRON, ...[0, 0.18].flatMap((d): P3[] => [[-33.2, b, y0 + d], [-31.3, b, y1 + d - 0.2], [-33.2, b + 0.05, y0 + d], [-31.3, b + 0.05, y1 + d - 0.2]])))));

  return out;
}

function roofs(): RoofPart[] {
  const o = 0.12, y = eave + 0.03, w = a0 - o, e = a1 + o, n = b0 - o, R: P3 = [mid, -1.7, 18.8], N: P3 = [mid, -9.4, 18.8], out: RoofPart[] = [], lo = low + 0.03;
  const nw: P3 = [w, n, y], ne: P3 = [e, n, y], sw: P3 = [w, step, y], se: P3 = [e, -1.7, y], dn = ([a, b, v]: P3, d = 0.16): P3 => [a, b, v - d];
  out.push(roof([nw, ne, sw, se, N, R, ...[nw, ne, sw, se].map((p) => dn(p))], [[nw, ne, N], [nw, sw, R, N], [ne, se, R, N]]));
  const s1: P3 = [w, step - 0.5, lo], s2: P3 = [w, b1 + o, lo], s3: P3 = [east - 0.08, b1 + o, lo], t: P3 = [east - 0.08, -1.7, 17.1], u: P3 = [-36.6, -1.7, 17.1];
  out.push(roof([s1, s2, s3, R, t, dn(s1), dn(s2), dn(s3), [east - 0.08, -1.7, lo - 0.16]], [[s1, s2, R], [s2, s3, t, R]]));
  const v0: P3 = [-36.6, join - o, y], v1: P3 = [-30.6, join - o, y], v2: P3 = [-30.6, -1.7, 17.1];
  out.push(roof([v0, v1, v2, u, dn(v0), dn(v1), [-36.6, -1.7, y - 0.16], [-30.6, -1.7, y - 0.16]], [[v0, v1, v2, u]]));
  out.push(...stack(-42.3, -4.9, -41.2, -3.7, 14, 17.7), ...stack(-36.55, 7.25, -35.15, b1 + 0.05, 10.4, 17.2));
  const at = (b: number): number => lo + ((b1 + o - b) / (b1 + o + 1.7)) * (17.1 - lo), D = side([-34.3, 5.9], [-32.1, 5.9]), top = 15.1;
  out.push(slab(-34.3, 2.2, -32.1, 5.9, at(5.9) - 0.4, top, '#dcd8cd'), slab(-34.55, 2, -31.85, 6.15, top, top + 0.16, '#4c4f50'));
  for (const s of [0.62, 1.58]) pane(D.F, s - 0.42, s + 0.42, at(5.9) + 0.25, top - 0.2, { t: 0.02 });
  return out;
}
export const west = (): RoofPart[] => [...north(), ...westWall(), ...south(), ...roofs()];
