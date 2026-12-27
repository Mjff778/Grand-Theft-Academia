import type { RoofPart } from '../../appearance/profile.ts';
import { GLYPHS, GAP, SPACE, textWidth } from './lettering.ts';
import { archOutline, circle, loft, ringStones } from './stonework.ts';
import { ab, BACK, COLUMNS, EAST_GABLE, EAVE, F, G, PARTY, PORCH, R, RIDGE, side, TOWER, WEST, WEST_GABLE, type AB } from './wycliffe-college-plan.ts';
import { along, bar, BRICK, BROWN, carving, column, CARVED, course, disc, DOOR, flutes, gutter, holeOf, hull, IRON, JOINT, nearOnly, pane, pipe, range, ridged, roof, ROOF_LINE, RUBBED, sash, skin, slab, spandrel, STONE, TERRA, wall, wallDormer, win, type P3, type Pt, type Win } from './wycliffe-college-pieces.ts';

const SLOPE = (RIDGE.y - EAVE) / (RIDGE.b - F);
export const roofAt = (b: number): number => EAVE + (b - F) * SLOPE;
const BASE = 2.35;
const basement = (at: number, w = 1.1, y0 = 0.25, y1 = 1.95): Win => win(at, w, y0, y1, { head: 'seg', ring: 0.24, rail: 0.55 });

function eastBays(): RoofPart[] {
  const S = side([18.6, F], [-0.9, F]), third = COLUMNS.map((a) => win(a, 1.1, 11.3, 13.05, { rail: 0.5 })), out: RoofPart[] = [];
  const wins = COLUMNS.flatMap((a) => [basement(a), win(a, 1.5, 3.55, 6.35, { head: 'round', ring: 0.36, hood: true, rail: 0.55 }), win(a, 1.15, 7.95, 9.95)]);
  out.push(...wall([18.6, F], [-0.9, F], EAVE, wins, { base: BASE, bands: [[10.35, 10.65]], strings: [3.4, 5.55, 7.8], holes: third.map((q) => holeOf(S, q)) }));
  for (const q of third) out.push(...sash(S, q), ...wallDormer(S, q, EAVE, { half: 0.84, head: 13.25, apex: 14.75, rise: SLOPE }));
  const ends = [18.6, ...COLUMNS.flatMap((a) => [a + 0.98, a - 0.98]), -0.9];
  for (const i of range(COLUMNS.length + 1)) {
    const [p, q] = [ends[2 * i]!, ends[2 * i + 1]!]; if (p - q < 0.25) continue;
    const front: P3[] = [[p, F - 0.12, roofAt(F - 0.12)], [q, F - 0.12, roofAt(F - 0.12)]], back: P3[] = [[p, F + 0.5, roofAt(F + 0.5)], [q, F + 0.5, roofAt(F + 0.5)]];
    out.push(roof([...front, ...back, ...[...front, ...back].map(([a, b]): P3 => [a, b, EAVE - 0.14])], [[front[0]!, front[1]!, back[1]!, back[0]!]]), ...gutter([[p, F], [q, F]], EAVE + 0.02));
  }
  for (const a of [15.6, 12.5, 9.5, 6.2, 2.6]) out.push(...pipe(S.F, S.s(a), EAVE - 0.35));
  return out;
}

function eastGable(): RoofPart[] {
  const { a0, a1, mid, shoulder, apex } = EAST_GABLE, l: AB = [a1, G], r: AB = [a0, G], S = side(l, r), xs = [mid + 1.55, mid - 1.55];
  const wins = [...xs.flatMap((a) => [basement(a, 1.25), win(a, 1.5, 3.5, 6.35, { head: 'round', ring: 0.36, hood: true, rail: 0.55 }), win(a, 1.2, 7.75, 9.9), win(a, 1.1, 11.2, 13.45, { head: 'round', ring: 0.32 })]), win(mid, 0.36, 15.6, 16.9, { head: 'round', ring: 0.18, rail: 0, blind: 0 })];
  const out = wall(l, r, shoulder, wins, { base: BASE, bands: [[10.25, 10.6]], strings: [3.36, 5.45, 7.55], gable: { mid, shoulder, apex, ball: true } });
  out.push(...[-1, 0, 1].flatMap((k) => flutes(S.F, S.s(mid) + k * 2.75, 3.6, 5.4, 3)), ...sides(G, F, a1), ...sides(G, R, a0, true));
  out.push(ridged(S, 0.12, S.F.length - 0.12, S.s(mid), shoulder - 0.05, apex - 0.1, 0.3, 7.2));
  return out;
}
const sides = (b0: number, b1: number, a: number, west = false, top = 13.9): RoofPart[] => { const S = west ? side([a, b0], [a, b1]) : side([a, b1], [a, b0]), L = S.F.length; return [...skin(S.F, 0, L - 0.004, 0, BASE, [], { colour: STONE, surface: 'rough-stone', depth: 0.3 }), ...skin(S.F, 0, L - 0.004, BASE, top, [], { depth: 0.3 })]; };

function westGable(): RoofPart[] {
  const { a0, a1, mid, shoulder, apex } = WEST_GABLE, l: AB = [a1, G], r: AB = [a0, G], S = side(l, r), F0 = S.F, s = S.s;
  const outer4 = [2.45, 0.72, -0.72, -2.45].map((d) => mid + d), ARCH = { r: 1.4, y: 12.95 } as const;
  const wins = [
    basement(-27.3, 1.25, 0.15), basement(-29.6, 1.25, 0.15), ...[2.3, 0.78, -0.78, -2.3].map((d) => win(mid + d, 1, 4.75, 6.3, { rail: 0, lights: 2, blind: 0, sill: false })),
    ...outer4.map((a) => win(a, 1.12, 7.65, 9.65, { sill: false })), ...outer4.map((a) => win(a, 1.12, 10.95, 12.75, { sill: false })),
  ];
  const out = wall(l, r, shoulder, wins, { base: BASE, bands: [[6.35, 6.7]], strings: [4.6, 7.5, 10.8], gable: { mid, shoulder, apex, ball: true }, holes: [{ s0: s(mid) - ARCH.r, s1: s(mid) + ARCH.r, y0: 12.9, y1: ARCH.y + ARCH.r + 0.02 }] });
  for (const a of outer4) out.push(...carving(F0, s(a) - 0.6, s(a) + 0.6, 9.95, 10.65, 0.02));
  out.push(...spandrel(F0, s(mid), 2 * ARCH.r, ARCH.y + ARCH.r, ARCH.r), F0.solid(archOutline(s(mid), 12.8, 2 * ARCH.r, ARCH.y, ARCH.r, 8), -0.32, -0.13, CARVED));
  const fine: RoofPart[] = [...ringStones(F0, s(mid), 2 * ARCH.r, ARCH.y, RUBBED, { deep: 0.5, out: 0.03, k: 17, t0: -0.1 }), ...ringStones(F0, s(mid), 2 * ARCH.r + 1, ARCH.y, BROWN, { deep: 0.11, out: 0.09, k: 16, t0: -0.05 }), F0.solid([[s(mid) - 0.34, 13.95], [s(mid) + 0.34, 13.95], [s(mid) + 0.3, 13.4], [s(mid), 13.08], [s(mid) - 0.3, 13.4]], -0.14, -0.05, TERRA)];
  for (const k of [-1, 1]) for (const i of range(5)) fine.push(F0.solid(disc(s(mid) + k * (0.55 + 0.16 * (i % 3)), 13.12 + 0.21 * i, 0.12 - 0.008 * i, 6), -0.14, -0.08, TERRA));
  for (const d of [1.54, 0, -1.54]) fine.push(...range(3).map((i) => bar(F0, s(mid + d) - 0.2 + i * 0.15, s(mid + d) - 0.1 + i * 0.15, 4.75, 6.3, 0.05, TERRA, -0.05)));
  out.push(...nearOnly(fine), ...nearOnly([win(mid, 0.34, 16.1, 16.9, { head: 'round' })].flatMap((q) => [F0.solid(archOutline(s(q.at), q.y0, q.w, q.y1 - q.w / 2), -0.02, 0.012, '#4a2f28'), ...ringStones(F0, s(q.at), q.w, q.y1 - q.w / 2, RUBBED, { deep: 0.17, out: 0.035, k: 6 })])));
  out.push(ridged(S, 0.12, F0.length - 0.12, s(mid), shoulder - 0.05, apex - 0.1, 0.3, BACK - G - 0.32));
  out.push(...sides(G, R, a1, false), ...sides(G, WEST.join, a0, true));
  return out;
}

function recess(): RoofPart[] {
  const out: RoofPart[] = [], E = side([-9.9, R], [-12.5, R]), W = side([-16.7, R], [-20.5, R]);
  out.push(...wall([-9.9, R], [-12.5, R], EAVE, [win(-10.75, 0.5, 3.2, 4.25, { rail: 0, blind: 0 }), win(-11.5, 0.5, 3.2, 4.25, { rail: 0, blind: 0 }), win(-11.15, 0.95, 6.1, 8.1), win(-11.15, 1, 9.55, 11.6, { head: 'round', ring: 0.3 })], { base: BASE, strings: [5.45, 9.4] }), ...carving(E.F, E.s(-10.65), E.s(-11.65), 8.55, 9.15));
  const third = [-17.75, -18.6, -19.45].map((a) => win(a, 0.62, 11.05, 12.15, { rail: 0, sill: false }));
  out.push(...wall([-16.7, R], [-20.5, R], EAVE, [basement(-18.6, 1.6, 0.4, 1.7), win(-18.6, 1.62, 3.3, 6.35, { head: 'round', ring: 0.42, hood: true, rail: 0.55, blind: 0.2 }), win(-18.6, 1.15, 7.7, 9.85), ...third], { base: BASE, bands: [[9.95, 10.3]], strings: [5.45, 7.5, 10.9] }));
  out.push(...[-17.35, -19.85].flatMap((a) => flutes(W.F, W.s(a), 3.5, 5.3, 3, 0.15)));
  for (const [p, q] of [[-9.9, -12.5], [-16.7, -20.5]] as const) out.push(...gutter([[p, R], [q, R]], EAVE + 0.02));
  out.push(...pipe(E.F, 0.16, EAVE - 0.3), ...pipe(W.F, W.F.length - 0.16, EAVE - 0.3), ...pipe(W.F, 0.22, EAVE - 0.3));
  return out;
}

function tower(): RoofPart[] {
  const { a0, a1, mid, b, top } = TOWER, l: AB = [a1, b], r: AB = [a0, b], S = side(l, r), F0 = S.F, s = S.s, c = s(mid), w = 1.5, crown = 14.3 + 0.02, out: RoofPart[] = [];
  const A = win(mid, w, 8.2, 10, { lights: 2, sill: false }), B = win(mid, w, 11.2, 13.05, { lights: 2, sill: false }), rise = 0.92, W = 1.9;
  out.push(...wall(l, r, top, [A, B], { from: 6.9, strings: [8.05], holes: [{ s0: c - W / 2, s1: c + W / 2, y0: 13.35, y1: crown + 0.02 }] }));
  out.push(...spandrel(F0, c, W, crown, rise), F0.solid([[c - W / 2, 13.3], [c + W / 2, 13.3], ...archOutline(c, 13.3, W, crown - rise, rise, 8).slice(0, 9)], -0.32, -0.12, CARVED));
  const fine: RoofPart[] = [...ringStones(F0, c, W, crown - rise, RUBBED, { deep: 0.55, out: 0.03, k: 15, rise, t0: -0.1 }), ...ringStones(F0, c, W + 1.1, crown - rise, BROWN, { deep: 0.1, out: 0.08, k: 14, rise: rise + 0.55, t0: -0.05 })];
  for (const [u, v, q] of [[0, 13.85, 0.22], [-0.48, 13.62, 0.17], [0.48, 13.62, 0.17], [-0.2, 13.55, 0.12], [0.2, 13.55, 0.12], [0, 14.14, 0.1]] as const) fine.push(...ringStones(F0, c + u, q * 1.1, v, TERRA, { deep: q * 0.5, out: -0.07, k: 6, t0: -0.14 }), F0.solid(disc(c + u, v - 0.06, q * 0.4, 6), -0.14, -0.06, TERRA));
  out.push(...carving(F0, c - 0.95, c + 0.95, 10.42, 11.17, 0.03, 0.36));
  const EIGHT: [number, number, number, number][] = [[0.1, 0.5, 0.45, 0.5], [0, 0.1, 0, 0.42], [0.55, 0.1, 0.55, 0.42], [0.1, 0, 0.45, 0], [0.05, 0.58, 0.05, 0.92], [0.5, 0.58, 0.5, 0.92], [0.1, 1, 0.45, 1]], ONE: typeof EIGHT = [[0.1, 0, 0.1, 1]], NINE = EIGHT.filter((_, i) => i !== 1);
  fine.push(bar(F0, c - 0.62, c + 0.62, 10.6, 11, 0.045, CARVED)); let u = c - 0.5;
  for (const [g, gw] of [[ONE, 0.2], [EIGHT, 0.55], [NINE, 0.55], [ONE, 0.2]] as const) { for (const [p, q, x, y] of g) { const k = 0.3, h = 0.022, P: Pt = [u + p * k, 10.65 + q * k], Q: Pt = [u + x * k, 10.65 + y * k], n = Math.hypot(Q[0] - P[0], Q[1] - P[1]), du = ((Q[0] - P[0]) / n) * h, dv = ((Q[1] - P[1]) / n) * h; fine.push(F0.solid([[P[0] - dv - du, P[1] + du - dv], [Q[0] - dv + du, Q[1] + du + dv], [Q[0] + dv + du, Q[1] - du + dv], [P[0] + dv - du, P[1] - du - dv]], 0.03, 0.075, '#c07c69')); } u += (gw + 0.38) * 0.3; }
  for (const [p, q] of [[[a0, b], [a0, R]], [[a1, R], [a1, b]]] as [AB, AB][]) { const { F: E } = side(p, q); out.push(...skin(E, 0, E.length, 6.9, EAVE, [], { depth: 0.24 })); }
  for (const [p, q] of [[[a0, b], [a0, -9.2]], [[a1, -9.2], [a1, b]]] as [AB, AB][]) { const { F: E } = side(p, q); out.push(...skin(E, 0, E.length, EAVE, top, [], { depth: 0.24 })); }
  for (const a of [a0 + 0.12, a1 - 0.12]) {
    const p = ab(a, b + 0.1), at = (q: number) => circle(p, q, 12);
    out.push(loft(at(0.1), 7.95, at(0.42), 8.5, BROWN), loft(at(0.42), 8.5, at(0.42), 15.7, BRICK), loft(at(0.47), 15.7, at(0.4), 16.15, BROWN), loft(at(0.4), 16.15, at(0.3), 16.6, BROWN), loft(at(0.2), 16.6, at(0.24), 16.85, BROWN), loft(at(0.24), 16.85, at(0.05), 17.15, BROWN));
    fine.push(...[10.6, 13.4].flatMap((y) => [loft(at(0.45), y - 0.1, at(0.5), y, BROWN), loft(at(0.5), y, at(0.5), y + 0.12, CARVED), loft(at(0.5), y + 0.12, at(0.44), y + 0.24, BROWN)]));
  }
  out.push(...nearOnly(fine), ...gutter([[a1 - 0.5, b], [a0 + 0.5, b]], top + 0.12, { out: 0.26 }), ...pipe(F0, 0.62, top - 0.3));
  const y0 = top + 0.05, y1 = 17.35, f = b - 0.1, bk = -7.5;
  out.push(roof([[a0 - 0.12, f, y0], [a1 + 0.12, f, y0], [a0 - 0.12, bk, y0], [a1 + 0.12, bk, y0], [mid, b + 1.9, y1], [mid, bk, y1]], [[[a0 - 0.12, f, y0], [a1 + 0.12, f, y0], [mid, b + 1.9, y1]], ...[a0 - 0.12, a1 + 0.12].map((a): P3[] => [[a, f, y0], [a, bk, y0], [mid, bk, y1], [mid, b + 1.9, y1]])]));
  return out;
}

function porch(): RoofPart[] {
  const { a0, a1, mid, b, floor } = PORCH, l: AB = [a1, b], r: AB = [a0, b], S = side(l, r), F0 = S.F, c = S.s(mid), w = 2.48, spring = 4.76, crown = spring + w / 2, top = 6.85, L = F0.length, out: RoofPart[] = [], fine: RoofPart[] = [];
  const hole = [{ s0: c - w / 2, s1: c + w / 2, y0: 0, y1: crown + 0.02 }], deep = 0.62;
  out.push(...skin(F0, 0.004, L - 0.004, 0, BASE, hole, { colour: STONE, surface: 'rough-stone', depth: deep, mortar: JOINT }), ...skin(F0, 0.004, L - 0.004, BASE, top, hole, { colour: TERRA, depth: deep, mortar: '#8c4c3d' }), ...spandrel(F0, c, w, crown, w / 2, TERRA, { k: 12, back: deep }));
  out.push(...ringStones(F0, c, w, spring, '#a8705f', { deep: 0.52, out: 0.05, k: 16 })); fine.push(...ringStones(F0, c, w + 1.04, spring, TERRA, { deep: 0.13, out: 0.11, k: 20 }), ...ringStones(F0, c, w - 0.02, spring, TERRA, { deep: 0.1, out: 0.09, k: 16 }));
  { const text = 'WYCLIFFE COLLEGE', size = 0.27, ra = w / 2 + 0.17, tw = textWidth(text, size); let at = -tw / 2;
    for (const ch of text) { const g = GLYPHS[ch], gw = g ? g.w : SPACE - GAP; if (g) { const q = ((at + (gw * size) / 2) / (ra + size / 2)), co = Math.cos(q), si = Math.sin(q), P = (u: number, v: number): Pt => { const x = (u - gw / 2) * size, y = ra + v * size; return [c + x * co + y * si, spring - x * si + y * co]; };
      for (const [u0, v0, u1, v1] of g.strokes) { const n = Math.hypot(u1 - u0, v1 - v0), du = ((u1 - u0) / n) * 0.075, dv = ((v1 - v0) / n) * 0.075; fine.push(F0.solid([P(u0 - dv, v0 + du), P(u1 - dv, v1 + du), P(u1 + dv, v1 - du), P(u0 + dv, v0 - du)], 0.03, 0.085, '#5f3a30')); } } at += (gw + GAP) * size; } }
  for (const k of [-1, 1]) {
    out.push(...column(F0, c + k * (w / 2 + 0.05), 0.02, 0.13, BASE + 0.05, 4.62, { far: true, wide: 1.5, cap: 0.34 })); fine.push(...column(F0, c + k * (w / 2 + 0.02), -0.3, 0.12, BASE + 0.05, 4.62, { wide: 1.45, cap: 0.34 }));
    fine.push(...flutes(F0, c + k * 1.86, BASE + 0.35, 4.35, 4, 0.15), ...flutes(F0, c + k * 1.95, 5.2, 6.6, 3, 0.15), ...carving(F0, c + k * 1.8 - 0.42, c + k * 1.8 + 0.42, 4.44, 4.76, 0.07, 0.2), bar(F0, c + k * 1.82 - 0.44, c + k * 1.82 + 0.44, 4.76, 4.9, 0.12, TERRA));
    fine.push(...ringStones(F0, c + k * 1.5, 0.3, 6.22, CARVED, { deep: 0.08, out: 0.06, k: 6 }), ...ringStones(F0, c + k * 1.5, 0.3, 6.22, CARVED, { deep: -0.08, out: 0.05, k: 6, rise: -0.15 }), F0.solid(disc(c + k * 1.5, 6.22, 0.13, 8), -0.02, 0.05, CARVED));
  }
  for (const [p, q] of [[[a0, b], [a0, R]], [[a1, R], [a1, b]]] as [AB, AB][]) {
    const { F: E } = side(p, q), n = E.length; out.push(...skin(E, 0, n - 0.004, 0, BASE, [], { colour: STONE, surface: 'rough-stone', depth: 0.6 }), ...skin(E, 0, n - 0.004, BASE, top, [], { colour: TERRA, depth: 0.6 }));
    fine.push(...carving(E, 0.02, n, 4.44, 4.76, 0.06, 0.22), bar(E, 0, n, 4.76, 4.9, 0.11, TERRA), bar(E, 0, n, BASE - 0.02, BASE + 0.14, 0.07, BROWN)); for (const u of [n * 0.3, n * 0.7]) fine.push(...flutes(E, u, BASE + 0.35, 4.35, 4, 0.15), ...flutes(E, u, 5.2, 6.6, 3, 0.15));
  }
  const ring: AB[] = [[a1, R], [a1, b], [a0, b], [a0, R]], left: AB[] = [...ring];
  out.push(slab(a0 - 0.02, b - 0.02 + 0.3, a1 + 0.02, R + 0.3, 6.6, 7.05, TERRA), course(left, 6.85, 7.02, 0.12, BROWN, undefined, undefined, { depth: 0.6 }), course(left, 7.02, 7.22, 0.27, BROWN, undefined, undefined, { depth: 0.8 }));
  for (const [p, q] of [[[a1, b], [a0, b]], [[a0, b], [a0, R - 0.1]], [[a1, R - 0.1], [a1, b]]] as [AB, AB][]) {
    const { F: E } = side(p, q), n = Math.round((E.length - 0.7) / 0.27); fine.push(...range(Math.round(E.length / 0.2)).map((i) => bar(E, 0.04 + i * 0.2, 0.14 + i * 0.2, 6.76, 6.86, 0.13, TERRA)));
    out.push(bar(E, 0.1, E.length - 0.1, 7.22, 7.36, -0.02, TERRA, -0.3), bar(E, 0.1, E.length - 0.1, 7.84, 8, 0.02, TERRA, -0.34));
    for (const i of range(n + 1)) { const u = 0.4 + (i * (E.length - 0.8)) / n, x = E.at3(u, -0.16, 0), at = (g: number) => circle([x[0], x[2]], g, 6); fine.push(loft(at(0.05), 7.36, at(0.095), 7.5, TERRA), loft(at(0.095), 7.5, at(0.05), 7.72, TERRA), loft(at(0.05), 7.72, at(0.085), 7.84, TERRA)); }
  }
  for (const [a, y] of [[a0 + 0.2, b + 0.2], [a1 - 0.2, b + 0.2]] as const) { const at = (g: number) => circle(ab(a, y), g, 8); out.push(slab(a - 0.24, y - 0.24, a + 0.24, y + 0.24, 7.22, 8.05, TERRA), slab(a - 0.29, y - 0.29, a + 0.29, y + 0.29, 8.05, 8.17, BROWN), loft(at(0.29), 8.17, at(0.24), 8.32, TERRA), loft(at(0.24), 8.32, at(0.06), 8.5, TERRA)); }
  const D = side([a1 - 0.45, TOWER.b + 0.18], [a0 + 0.45, TOWER.b + 0.18]), B = D.F, m = D.s(mid), HALL = '#74402f';
  out.push(bar(B, 0, B.length, floor, 6.6, 0, HALL, -0.12), slab(a0 + 0.5, b + 0.6, a1 - 0.5, R, 6.35, 6.6, '#5c4236'), slab(a0 + 0.45, b + 0.4, a0 + 0.66, R, floor, 6.4, HALL), slab(a1 - 0.66, b + 0.4, a1 - 0.45, R, floor, 6.4, HALL));
  out.push(B.solid(archOutline(m, floor, 2.05, 3.85, 1.02, 10), -0.02, 0.05, DOOR)); pane(B, m - 0.78, m + 0.78, 3.86, 4.42, { t: 0.05, frame: DOOR, lights: 5, glass: '#6b6350' });
  fine.push(...ringStones(B, m, 2.05, 3.85, TERRA, { deep: 0.2, out: 0.08, k: 10 }), bar(B, m - 1, m + 1, 3.7, 3.86, 0.13, DOOR, 0), bar(B, m - 0.03, m + 0.03, floor, 3.7, 0.1, '#2b1e17', 0));
  for (const k of [-1, 1]) { fine.push(bar(B, m + k * 0.45 - 0.33, m + k * 0.45 + 0.33, 1.6, 2.35, 0.075, '#4a372b', 0), bar(B, m + k * 0.45 - 0.33, m + k * 0.45 + 0.33, 2.5, 2.62, 0.075, '#4a372b', 0), bar(B, m + k * 0.12 - 0.025, m + k * 0.12 + 0.025, 2.2, 2.55, 0.14, '#a5884f', 0)); pane(B, m + k * 0.45 - 0.26, m + k * 0.45 + 0.26, 2.78, 3.46, { t: 0.055, frame: '#4a372b', lights: 2, glass: '#5a5444' }); }
  { const p = ab(mid, b + 1.05), at = (g: number) => circle(p, g, 6); fine.push(loft(at(0.012), 4.98, at(0.012), 6.36, IRON), loft(at(0.17), 4.9, at(0.03), 5.05, IRON), loft(at(0.11), 4.5, at(0.15), 4.9, '#b8a46c'), loft(at(0.04), 4.4, at(0.12), 4.5, IRON)); }
  fine.push(bar(B, m + 1.18, m + 1.4, 2.55, 2.95, 0.07, '#b5b7b6', 0));
  return [...out, ...nearOnly(fine)];
}

function mainRoof(): RoofPart[] {
  const out: RoofPart[] = [], S = side([18.6, F], [-30.9, F]), s = S.s, t = RIDGE.b - F;
  out.push(along(S, s(20.5), s(PARTY - 0.2), 0.35, roofAt(F + 0.35), t, RIDGE.y, -1 - F + 0.05, 14.9), along(S, s(PARTY - 0.2), s(WEST_GABLE.mid), 0.55, roofAt(F + 0.55), t, RIDGE.y, BACK - F + 0.1, 13.05));
  for (const [p, q] of [[-9.9, -12.5], [-16.7, -20.5]] as const) { const f: P3[] = [p, q].map((a) => [a, R - 0.15, 12.62]), g: P3[] = [p, q].map((a) => [a, F + 0.9, roofAt(F + 0.9)]); out.push(roof([...f, ...g, ...[...f, ...g].map(([a, b]): P3 => [a, b, 12.45])], [[f[0]!, f[1]!, g[1]!, g[0]!]])); }
  out.push(hull(BRICK, ...[PARTY - 0.2, PARTY + 0.2].flatMap((a): P3[] => [[a, F + 0.05, 13.3], [a, F + 0.05, 12.5], [a, RIDGE.b, RIDGE.y + 0.55], [a, -1, 15.35], [a, -1, 13]])), hull(BROWN, ...[PARTY - 0.27, PARTY + 0.27].flatMap((a): P3[] => [[a, F + 0.02, 13.3], [a, F + 0.02, 13.45], [a, RIDGE.b, RIDGE.y + 0.55], [a, RIDGE.b, RIDGE.y + 0.7]])), hull(BROWN, ...[PARTY - 0.27, PARTY + 0.27].flatMap((a): P3[] => [[a, -0.95, 15.35], [a, -0.95, 15.5], [a, RIDGE.b, RIDGE.y + 0.55], [a, RIDGE.b, RIDGE.y + 0.7]])));
  for (const a of [2.7, -10.6, -18.3]) {
    const b = -9.35, y = roofAt(b), at = (u: number, h: number): P3 => [a + u, b, y + h], w = 1.05;
    out.push(roof([at(-w - 0.5, 0.02), at(w + 0.5, 0.02), at(-0.62, 0.44), at(0.62, 0.44), at(0, 0.56), [a - w - 0.5, b + 0.3, roofAt(b + 0.3)], [a + w + 0.5, b + 0.3, roofAt(b + 0.3)], [a - 0.5, b + 0.75, roofAt(b + 0.75)], [a + 0.5, b + 0.75, roofAt(b + 0.75)]], []));
    out.push(...nearOnly([hull('#20211f', ...[[-w, 0.06], [w, 0.06], [-0.55, 0.36], [0.55, 0.36], [0, 0.46]].flatMap(([u, h]): P3[] => [[a + u!, b - 0.04, y + h!], [a + u!, b + 0.05, y + h!]]))]));
  }
  out.push(...nearOnly([hull(ROOF_LINE, ...[19.5, WEST_GABLE.mid].flatMap((a): P3[] => [[a, RIDGE.b - 0.14, RIDGE.y - 0.1], [a, RIDGE.b + 0.14, RIDGE.y - 0.1], [a, RIDGE.b, RIDGE.y + 0.07]]))]));
  return out;
}
export const front = (): RoofPart[] => [...eastBays(), ...eastGable(), ...westGable(), ...recess(), ...tower(), ...porch(), ...mainRoof()];
