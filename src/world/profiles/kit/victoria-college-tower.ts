import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { DRUM, EAVE, H2, octagon, SKIN, TOWER, at3, type UV } from './victoria-college-plan.ts';
import {
  arched, archHoles, bar, box, BRONZE, BRONZE_LIGHT, cap, carved, chance, collar, COPPER, DARK, drum, first, FRAME, GLASS, hull, LEDGE, masonry, pane, PALE, plane, post, quoins, range, RED, ROCK, rod, roll, round, sash, shaftOn, SLATE, SMOOTH, STRING, string, TILE, TILE_RIB, TILE_ROW, voussoirs, wall, type Pt, type Wall,
} from './victoria-college-walls.ts';

const TIMBER = '#ab957a', T = TOWER, tiles: CrystalPoint[][] = [];
export const clayTiles = (): RoofPart[] => [{ type: 'scoreLines', faces: tiles, dir: 'ribs', pitch: 0.3, width: 0.1, out: 0.03, colour: TILE_RIB }, { type: 'scoreLines', faces: tiles, dir: 'courses', pitch: 0.36, width: 0.03, out: 0.036, colour: TILE_ROW }];
const tiled = (a: readonly UV[], h0: number, b: readonly UV[], h1: number): RoofPart => {
  a.forEach((p, i) => { const j = (i + 1) % a.length; tiles.push([at3(...a[j]!, h0), at3(...p, h0), at3(...b[i]!, h1), at3(...b[j]!, h1)]); });
  return hull(TILE, ...a.map(([u, v]) => [u, v, h0] as const), ...b.map(([u, v]) => [u, v, h1] as const));
};
const cut = ([u, v]: UV, r: number, c: number): UV[] => [[u + r, v - r + c], [u + r, v + r - c], [u + r - c, v + r], [u - r + c, v + r], [u - r, v + r - c], [u - r, v - r + c], [u - r + c, v - r], [u + r - c, v - r]];

function stage(Q: Wall, c: number): RoofPart[] {
  const F = Q.F, out: RoofPart[] = [], fine: RoofPart[] = [], sill = 13.65, r = 1.12, spring = 18.05;
  Q.holes.push({ s0: c - r, s1: c + r, h0: sill, h1: spring }, ...archHoles(c, r + 0.24, spring, spring, r + 0.24, 4));
  out.push(...sash(F, c - r, c, sill, 16.3), ...sash(F, c, c + r, sill, 16.3)); pane(F, c - r, c + r, 16.55, 17.35, { lights: [1, 1] });
  out.push(...arched(F, c, r * 2, 17.62, spring, { cuts: [-0.33, 0.33], k: 12 }), bar(F, c - r, c + r, 16.3, 16.55, SKIN + 0.02, STRING), bar(F, c - r, c + r, 17.35, 17.62, SKIN - 0.02, SMOOTH), ...voussoirs(F, c, r, spring, 0.56, 13));
  fine.push(...roll(F, c, r - 0.02, spring, 0.13, SKIN + 0.08, SMOOTH, 12), ...roll(F, c, r + 0.54, spring, 0.16, SKIN + 0.16, STRING, 14), bar(F, c - 0.08, c + 0.08, 16.55, 17.35, SKIN + 0.03, SMOOTH));
  for (const k of [-1, 1] as const) {
    const at = (d: number): number => c + k * d, B = (a: number, b: number, h0: number, h1: number, t: number, col: string, from = -0.05): RoofPart => bar(F, Math.min(at(a), at(b)), Math.max(at(a), at(b)), h0, h1, t, col, from);
    out.push(B(1.1, 1.78, 12.95, spring + 0.1, SKIN + 0.05, SMOOTH)); const p = F.at3(at(1.46), SKIN + 0.12, 0), q: UV = [0, 0]; void q;
    const col = (r0: number, h0: number, r1: number, h1: number, colour: string, n = 10): RoofPart => ({ type: 'crystal', colour, corners: [[r0, h0], [r1, h1]].flatMap(([rr, h]) => range(n).map((i): CrystalPoint => [p[0] + rr! * Math.cos((i * 2 * Math.PI) / n), F.at3(0, 0, h!)[1], p[2] + rr! * Math.sin((i * 2 * Math.PI) / n)])) });
    out.push(col(0.19, 13.75, 0.18, 16.3, SMOOTH));
    fine.push(col(0.08, 12.55, 0.3, 13.15, SMOOTH), col(0.33, 13.15, 0.33, 13.3, STRING), col(0.27, 13.3, 0.2, 13.75, SMOOTH), col(0.18, 16.25, 0.32, 16.85, SMOOTH), B(1.06, 1.88, 16.85, 17.05, SKIN + 0.42, STRING), ...[-0.19, 0, 0.19].map((d) => B(1.46 + d - 0.075, 1.46 + d + 0.075, 17.05, 17.75, SKIN + 0.3, SMOOTH)), B(1.06, 1.9, 17.75, 18, SKIN + 0.42, STRING));
    out.push(B(1.8, 2.15, 18.6, 21.3, SKIN + 0.1, SMOOTH));
    const m = at(2.4), w = 0.62; Q.holes.push(...archHoles(m, w / 2 + 0.1, sill, 17.5, w / 2 + 0.1, 3));
    out.push(...sash(F, m - w / 2, m + w / 2, sill, 15.95), bar(F, m - w / 2 - 0.1, m + w / 2 + 0.1, 15.95, 16.2, SKIN, SMOOTH), ...arched(F, m, w, 16.2, 17.5, { k: 8 }), ...voussoirs(F, m, w / 2, 17.5, 0.3, 7), ...quoins(F, m + (k * w) / 2, k, sill, 17.5, { short: 0.16, long: 0.3 }));
    fine.push(bar(F, m - w / 2, m + w / 2, 17.18, 17.3, 0.16, FRAME));
  }
  out.push(string(F, c - 2.5, c + 2.5, sill - 0.12, { tall: 0.24, out: SKIN + 0.2 }));
  fine.push(...range(13).map((i) => bar(F, c - 1.86 + i * 0.31 - 0.08, c - 1.86 + i * 0.31 + 0.08, sill - 0.5, sill - 0.22, SKIN + 0.12, i % 2 ? SMOOTH : RED)));
  return [...out, ...nearOnly(fine)];
}
function gablet(Q: Wall, c: number): RoofPart[] {
  const F = Q.F, out: RoofPart[] = [], fine: RoofPart[] = [], half = 2.05, h0 = 21.95, foot = 26, apex = 29.7, spring = 24.65, w = 0.62, P: Wall = { ...Q, holes: [] };
  out.push(F.solid([[c - 2.45, 21.35], [c + 2.45, 21.35], [c + 2.6, 21.85], [c + 2.6, h0 + 0.1], [c - 2.6, h0 + 0.1], [c - 2.6, 21.85]], -0.05, SKIN + 0.42, STRING));
  fine.push(...range(17).map((i) => bar(F, c - 2.4 + i * 0.3 - 0.075, c - 2.4 + i * 0.3 + 0.075, 21.02, 21.35, SKIN + 0.26, i % 2 ? SMOOTH : RED)), bar(F, c - 2.5, c + 2.5, 20.85, 21.02, SKIN + 0.08, STRING, 0));
  for (const d of [-0.98, 0, 0.98]) {
    P.holes.push(...archHoles(c + d, w / 2 + 0.1, 22.3, spring, w / 2 + 0.1, 3)); pane(F, c + d - w / 2, c + d + w / 2, 22.3, spring + 0.28, { glass: '#23282b' });
    out.push(...voussoirs(F, c + d, w / 2, spring, 0.3, 7, { clip: [c + d - 0.49, c + d + 0.49] }));
    fine.push(...range(6).map((i) => F.solid([[c + d - w / 2, 22.5 + i * 0.36], [c + d + w / 2, 22.5 + i * 0.36], [c + d + w / 2, 22.56 + i * 0.36], [c + d - w / 2, 22.56 + i * 0.36]], 0.05, 0.17, DARK)));
  }
  for (const d of [-1.47, -0.49, 0.49, 1.47]) { const m = c + d; out.push(bar(F, m - 0.17, m + 0.17, 22.3, spring, SKIN - 0.03, SMOOTH)); fine.push(bar(F, m - 0.12, m + 0.12, 22.45, spring - 0.4, SKIN + 0.12, SMOOTH), F.solid([[m - 0.12, spring - 0.42], [m + 0.12, spring - 0.42], [m + 0.24, spring - 0.05], [m + 0.24, spring + 0.06], [m - 0.24, spring + 0.06], [m - 0.24, spring - 0.05]], 0, SKIN + 0.17, SMOOTH), bar(F, m - 0.19, m + 0.19, 22.25, 22.47, SKIN + 0.17, STRING)); }
  fine.push(bar(F, c - half, c + half, 25.28, 25.4, SKIN + 0.12, STRING, 0), ...range(14).map((i) => bar(F, c - 1.95 + i * 0.3 - 0.09, c - 1.95 + i * 0.3 + 0.09, 25.45, 25.68, SKIN + 0.1, RED)), bar(F, c - half, c + half, 25.72, 25.86, SKIN + 0.14, STRING, 0));
  P.holes.push({ s0: c - 0.42, s1: c + 0.42, h0: 26.58, h1: 27.42 });
  const eye = (r: number, i: number, n = 12): Pt => [c + r * Math.cos((i * 2 * Math.PI) / n), 27 + r * Math.sin((i * 2 * Math.PI) / n)];
  out.push({ ...F.solid(range(12).map((i) => eye(0.4, i)), -0.05, 0.1, FRAME), glass: GLASS, bands: [{ from: F.at3(c, 0.1, 26.62), to: F.at3(c, 0.1, 27.38), width: 0.72 }] } as RoofPart, ...range(12).map((i) => F.solid([eye(0.38, i), eye(0.38, i + 1), eye(0.72, i + 1), eye(0.72, i)], 0, SKIN + 0.05, i % 2 ? RED : SMOOTH)));
  const k0 = half / (apex - foot);
  out.push(...masonry(P, c - half, c + half, h0, foot, LEDGE), ...masonry(P, c - half, c + half, foot, apex - 0.1, LEDGE, { slope: { s: c, half, foot, apex } }));
  out.push(F.solid([[c - half + 0.02, h0], [c + half - 0.02, h0], [c + half - 0.02, foot], [c, apex - 0.05], [c - half + 0.02, foot]], -2.4, 0, SLATE));
  for (const k of [-1, 1]) {
    out.push(F.solid([[c + k * (half + 0.25), foot - 0.2], [c + k * (half + 0.25), foot + 0.08], [c, apex + 0.34], [c, apex - 0.1]], -0.5, SKIN + 0.15, STRING));
    const m = c + k * (half + 0.12), g = (r: number): Pt[] => range(9).map((i) => [m + r * Math.cos((i * 2 * Math.PI) / 9), 25.95 + r * Math.sin((i * 2 * Math.PI) / 9)]);
    fine.push(F.solid(g(0.34), -0.4, SKIN + 0.24, SMOOTH), F.solid(g(0.16), SKIN, SKIN + 0.3, STRING), bar(F, Math.min(m, c + k * (half - 0.3)), Math.max(m, c + k * (half - 0.3)), 25.3, 25.7, SKIN + 0.12, SMOOTH, -0.3));
    void k0;
  }
  const p = F.at3(c, -0.05, 0), knob = (r0: number, a: number, r1: number, b: number): RoofPart => ({ type: 'crystal', colour: STRING, corners: [[r0, a], [r1, b]].flatMap(([r, h]) => range(8).map((i): CrystalPoint => [p[0] + r! * Math.cos((i * Math.PI) / 4), F.at3(0, 0, h!)[1], p[2] + r! * Math.sin((i * Math.PI) / 4)])) });
  out.push(knob(0.24, apex, 0.12, apex + 0.85)); fine.push(knob(0.26, apex + 0.75, 0.26, apex + 0.86), knob(0.15, apex + 0.86, 0.26, apex + 1.05), knob(0.26, apex + 1.05, 0.13, apex + 1.25));
  for (const [a, b] of [[c - 3.6, c - half - 0.1], [c + half + 0.1, c + 3.6]] as const) { out.push(bar(F, a, b, 22.4, 23.6, SKIN + 0.12, BRONZE), F.solid([[a, 23.45], [b, 23.45], [b, 23.95], [a, 23.95]], -0.05, SKIN + 0.42, BRONZE)); fine.push(...range(4).map((i) => bar(F, a + ((i + 0.5) * (b - a)) / 4 - 0.06, a + ((i + 0.5) * (b - a)) / 4 + 0.06, 22.75, 23.45, SKIN + 0.24, BRONZE_LIGHT)), bar(F, a, b, 23.88, 23.99, SKIN + 0.46, BRONZE_LIGHT)); }
  return [...out, ...nearOnly(fine)];
}
export function mainTower(): RoofPart[] {
  const out: RoofPart[] = [], S = wall([T.w, T.s], [T.e, T.s]), A = wall([T.w, T.n], [T.w, T.s]), B = wall([T.e, T.s], [T.e, T.n]), N = wall([T.e, T.n], [T.w, T.n]);
  const c = S.s(7.65), ca = A.s(T.c[1]), wins = [-1.72, 0, 1.72].map((d) => [S.s(7.45) + d - 0.53, S.s(7.45) + d + 0.53] as const);
  out.push(...first(S, wins, { h0: H2 + 0.16, h1: 11.35, shafts: true, lintel: 12.15 }), ...stage(S, c));
  out.push(...first(A, [[ca + 0.9, ca + 2]], { h0: H2 + 0.16, h1: 11.35, lintel: 12.0 }), ...stage(A, ca));
  for (const [Q, h0] of [[S, 8.2], [A, 8.2], [B, 15.5], [N, 20.5]] as const) {
    const m = Q.L / 2, L = Q.L;
    out.push(...masonry(Q, 0.3, L - 0.3, h0, 22.6, LEDGE), ...gablet(Q, m)); if (h0 < 12) out.push(string(Q.F, 0.6, L - 0.6, 12.42, { tall: 0.24, out: SKIN + 0.12 }));
  }
  for (const u of T.tu) for (const v of T.tv) {
    const p: UV = [u, v], foot = v > 13 && u < 8 ? 8.3 : v > 13 ? 8.3 : 16, bands: [number, number, typeof LEDGE][] = [[8.3, 11.95, LEDGE], [11.95, 12.6, ROCK], [12.6, 18.2, LEDGE], [18.2, 18.85, ROCK], [18.85, 26.3, LEDGE]];
    for (const [a, b, stone] of bands) if (b > foot) out.push(round(p, T.r, Math.max(a, foot), b, stone, 14));
    for (const h of [12.68, 14.3, 17.45, 18.95, 22.2]) if (h > foot) out.push(...collar(p, T.r, h, 0.2, STRING, 14));
    out.push(...cap(p, T.r, 26.4, 30.2, 14));
    if (foot < 9) out.push(...collar(p, T.r + 0.08, 8.5, 0.26, STRING, 14));
  }
  const S0 = cut(T.c, 3.9, 1.2), S1 = cut(T.c, 3.62, 1.12), S2 = cut(T.c, 0.24, 0.1);
  for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
    const P = (du: number, dv: number, h: number): readonly [number, number, number] => [T.c[0] + a * du, T.c[1] + b * dv, h], g = 2.15, r = 4.85, low = [P(r, g, T.eave), P(r, 3.3, T.eave), P(3.3, r, T.eave), P(g, r, T.eave)], top = [P(3.6, g, 25.7), P(3.6, 2.5, 25.7), P(2.5, 3.6, 25.7), P(g, 3.6, 25.7)];
    out.push(hull(TILE, ...low, ...top, P(g, g, T.eave), P(g, g, 25.7)));
    for (const i of [0, 1, 2]) { const f = [low[i]!, low[i + 1]!, top[i + 1]!, top[i]!].map((p) => at3(...p)); tiles.push(a * b > 0 ? f.reverse() : f); }
  }
  out.push(tiled(S0, T.eave, S1, 25.6), tiled(S1, 25.6, S2, 39.3), ...finial(T.c, 39.2, 42.3));
  out.push(...nearOnly(S1.map((p, i) => rod(at3(...p, 25.66), at3(...S2[i]!, 39.36), 0.07, TILE_RIB))));
  return out;
}
const finial = (c: UV, h0: number, h1: number): RoofPart[] => {
  const k = (h1 - h0) / 3.1, L = (r: number, a: number, q: number, b: number, n = 8): RoofPart => drum(c, r, h0 + a * k, q, h0 + b * k, COPPER, n, 22.5);
  return [L(0.55, -0.1, 0.4, 0.12), L(0.4, 0.12, 0.13, 1.25), L(0.13, 1.25, 0.11, 2.4, 6), ...nearOnly([L(0.27, 1.2, 0.27, 1.34), L(0.12, 1.7, 0.34, 1.95), L(0.34, 1.95, 0.4, 2.2), L(0.4, 2.2, 0.16, 2.45), L(0.12, 2.45, 0.26, 2.62), L(0.26, 2.62, 0.2, 2.88), L(0.2, 2.88, 0.04, 3.1), ...range(6).map((i) => { const a = (i * Math.PI) / 3, p: UV = [c[0] + 0.36 * Math.cos(a), c[1] + 0.36 * Math.sin(a)]; return drum(p, 0.05, h0 + 1.9 * k, 0.13, h0 + 2.12 * k, COPPER, 4, i * 60); })])];
};

export function eastTower(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], O = octagon(DRUM.c, DRUM.a), faces = range(8).map((i) => wall(O[(i + 1) % 8]!, O[i]!));
  faces.forEach((Q, i) => {
    const F = Q.F, L = Q.L, c = L / 2, w = 1.42, r = w / 2, spring = 15.5, seen = i === 7 || i === 0 || i === 6, side = i === 1 || i === 5;
    if (!seen && !side) { out.push(...masonry(Q, 0.01, L - 0.01, 15.5, 19.3, LEDGE)); return; }
    if (seen) {
      Q.holes.push({ s0: c - r, s1: c + r, h0: 8.62, h1: 10.1 }, { s0: c - r, s1: c + r, h0: 10.75, h1: 12.2 }, { s0: c - r, s1: c + r, h0: 12.5, h1: spring }, ...archHoles(c, r + 0.35, spring, spring, r + 0.35, 4));
      out.push(...sash(F, c - r, c + r, 8.62, 10.1, { meet: false }), ...carved(F, c - r, c + r, 10.75, 12.2, SKIN - 0.05), ...arched(F, c, w, 12.5, spring, { k: 12 }), bar(F, c - r - 0.12, c + r + 0.12, 12.28, 12.5, SKIN + 0.08, STRING));
      out.push(...voussoirs(F, c, r, spring, 0.72, 11, { clip: [0.02, L - 0.02] }));
      fine.push(...roll(F, c, r - 0.02, spring, 0.12, SKIN + 0.1, SMOOTH, 12), ...roll(F, c, r + 0.7, spring, 0.14, SKIN + 0.14, STRING, 14, SKIN).slice(1, -1), bar(F, c - r + 0.05, c + r - 0.05, 15.1, 15.22, 0.16, FRAME), bar(F, c - r - 0.1, c + r + 0.1, 8.44, 8.62, SKIN + 0.08, STRING));
    }
    out.push(...masonry(Q, 0.01, L - 0.01, 8.2, spring, ROCK), ...masonry(Q, 0.01, L - 0.01, spring, 18.55, LEDGE));
    fine.push(...range(9).map((j) => bar(F, (j + 0.5) * (L / 9) - 0.09, (j + 0.5) * (L / 9) + 0.09, 18.35, 18.62, SKIN + 0.16, j % 2 ? SMOOTH : RED)));
  });
  O.forEach((p, i) => { if (i < 2 || i > 5) { const q: UV = [p[0] + (p[0] - DRUM.c[0]) * 0.02, p[1] + (p[1] - DRUM.c[1]) * 0.02]; fine.push(drum(q, 0.12, 14.95, 0.24, 15.2, SMOOTH, 8), drum(q, 0.24, 15.2, 0.14, 15.5, SMOOTH, 8)); } });
  const ring8 = (a: number, h0: number, b: number, h1: number, colour: string): RoofPart => hull(colour, ...octagon(DRUM.c, a).map(([u, v]) => [u, v, h0] as const), ...octagon(DRUM.c, b).map(([u, v]) => [u, v, h1] as const));
  out.push(ring8(DRUM.a + 0.02, 18.55, DRUM.a + 0.3, 18.8, STRING), ring8(DRUM.a + 0.3, 18.8, DRUM.a + 0.18, 19.15, STRING), ring8(DRUM.a - 0.25, 19.15, DRUM.a - 0.25, 21.9, '#3b3b37'));
  range(8).forEach((i) => {
    const A = octagon(DRUM.c, DRUM.a - 0.2), F = plane(A[(i + 1) % 8]!, A[i]!), L = F.length, n = 8, g = (L - 0.6) / n; void chance;
    pane(F, 0.3, L - 0.3, 19.3, 21.7, { t: 0, glass: '#33393a' });
    out.push(bar(F, 0.05, L - 0.05, 21.55, 21.95, 0.16, TIMBER, -0.1), bar(F, 0.05, L - 0.05, 19.12, 19.34, 0.16, TIMBER, -0.1), ...range(n + 1).filter((j) => j % 2 === 0).map((j) => bar(F, 0.3 + j * g - 0.1, 0.3 + j * g + 0.1, 19.3, 21.6, 0.15, TIMBER, 0)));
    fine.push(...range(n + 1).filter((j) => j % 2).map((j) => bar(F, 0.3 + j * g - 0.07, 0.3 + j * g + 0.07, 19.3, 21.6, 0.12, TIMBER, 0)), ...range(6).map((j) => bar(F, 0.4 + (j * (L - 0.8)) / 5 - 0.07, 0.4 + (j * (L - 0.8)) / 5 + 0.07, 22, 22.55, 0.4, BRONZE_LIGHT, 0)));
  });
  out.push(ring8(DRUM.a - 0.05, 21.9, DRUM.a + 0.1, 22.55, BRONZE), ring8(DRUM.a + 0.35, 22.5, DRUM.a + 0.62, 23.1, BRONZE), ring8(DRUM.a + 0.62, 23.1, DRUM.a + 0.62, 23.3, BRONZE_LIGHT));
  octagon(DRUM.c, DRUM.a + 0.12).forEach((p) => out.push(...shaftOn(p, 0.4, { foot: 17.75, cone: 24.75, tip: 27.1, rings: [21.6], red: [[20.1, 20.6], [22.4, 22.9]] })));
  const R0 = octagon(DRUM.c, DRUM.a + 0.72), R1 = octagon(DRUM.c, DRUM.a - 0.05), R2 = octagon(DRUM.c, 0.34);
  out.push(tiled(R0, 23.25, R1, 24.6), tiled(R1, 24.6, R2, 34.3), drum(DRUM.c, 0.62, 34.15, 0.5, 34.4, COPPER, 8, 22.5), drum(DRUM.c, 0.5, 34.4, 0.05, 36.4, COPPER, 8, 22.5), ...nearOnly(R1.map((p, i) => rod(at3(...p, 24.66), at3(...R2[i]!, 34.36), 0.07, TILE_RIB))));
  return [...out, ...nearOnly(fine)];
}
void [EAVE, box, PALE, post];
