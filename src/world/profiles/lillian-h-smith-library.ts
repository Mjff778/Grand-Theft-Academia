import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { archRings, archText, beast, porch } from './kit/lillian-h-smith-entrance.ts';
import { ab, across, ARCH, BODY, DECK, GRID, MACHINES, PICTURE, PLANT, RECESS, rect, wall, type AB } from './kit/lillian-h-smith-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, face, ringStones, type Face } from './kit/stonework.ts';


const BRICK = '#c8bba2', MORTAR = '#a89b84', STONE = '#c6bca7', PLINTH = '#b4ab98', SLATE = '#5b5a5f', CORNICE = '#454346', CORNICE_LIT = '#535154';
const COPPER = '#6d877e', SEAM = '#566e67', COPPER_DARK = '#546b65', BRONZE = '#3b3633', SPANDREL = '#48434a', GLASS = '#5a676c', DARK = '#33393c', PALE = '#bcc6bf', WOOD = '#7a5b3e', IRON = '#2f3433';

const E = wall([BODY.e, BODY.s], [BODY.e, BODY.n], [0, 0]);
const S = wall([BODY.w, BODY.s], [BODY.e, BODY.s], [0, 0]), W = wall([BODY.w, BODY.n], [BODY.w, BODY.s], [0, 0]);
const { mid } = BODY, { half, back, depth } = RECESS, IN = BODY.n + depth, DOORS = BODY.n + RECESS.doors, HALF = across(RECESS.doors);
const G = wall([mid + back, IN], [mid - back, IN], [0, 0]), D = wall([mid + HALF, DOORS], [mid - HALF, DOORS], [0, 0]);
const NE = wall([BODY.e, BODY.n], [mid + half, BODY.n], [0, 0]);
const NW = ((): Face => {
  const l = GRID.corner(mid - half, BODY.n), r = GRID.corner(BODY.w, BODY.n), d = Math.hypot(r[0] - l[0], r[1] - l[1]), k = (BODY.e - mid + half) / d;
  return face([l[0] - (r[0] - l[0]) * k, l[1] - (r[1] - l[1]) * k], r, ab(0, 0));
})();
const CHEEK_E = wall([mid + half, BODY.n], [mid + back, IN], [10, -10]), CHEEK_W = wall([mid - back, IN], [mid - half, BODY.n], [-10, -10]);
const MID = BODY.e - mid;

const strip = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.slab(s0, s1, t0, out, y0, y1 - y0, colour);
const solid: RoofPart[] = [], fine: RoofPart[] = [], panes: StripWindow[] = [];
const scaled = (parts: readonly RoofPart[], k: number): RoofPart[] => parts.map((p) => {
  const up = ([x, y, z]: CrystalPoint): CrystalPoint => [x, y * k, z];
  if (p.type === 'block') return { ...p, y: (p.y ?? 0) * k, height: p.height * k };
  return p.type === 'crystal' ? { ...p, corners: p.corners.map(up), ...(p.bands && { bands: p.bands.map((b) => ({ ...b, from: up(b.from), to: up(b.to) })) }) } : p;
});
const settle = (parts: readonly RoofPart[]): RoofPart[] => scaled(parts, PICTURE), unsettle = (parts: readonly RoofPart[]): RoofPart[] => scaled(parts, 1 / PICTURE);

function pane(F: Face, s0: number, s1: number, y0: number, y1: number, cols = 1, bars: readonly number[] = [], glass = GLASS): void {
  panes.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, lights: Array.from({ length: cols }, () => 1), glass });
  fine.push(...bars.map((y) => strip(F, s0, s1, y - 0.035, y + 0.035, 0.115, BRONZE, 0)));
}
const column = (F: Face, s: number, y0: number, y1: number): RoofPart =>
  ({ type: 'block', outline: Array.from({ length: 6 }, (_, i): LocalXZ => { const q = (Math.PI * i) / 5; return F.at(s - 0.24 * Math.cos(q), 0.02 + 0.16 * Math.sin(q)); }), y: y0, height: y1 - y0, colour: STONE });
function tall(F: Face, s0: number, s1: number, cols = 3): void {
  pane(F, s0, s1, 0.7, 3.9, cols, [1.75, 2.85]);
  pane(F, s0, s1, 4.7, 8.0, cols, [5.5, 6.35, 7.2]);
  solid.push(strip(F, s0, s1, 3.88, 4.72, 0.07, SPANDREL));
  const c = (s0 + s1) / 2;
  fine.push(F.solid(Array.from({ length: 8 }, (_, i): [number, number] => [c + 0.27 * Math.cos((i * Math.PI) / 4), 4.3 + 0.27 * Math.sin((i * Math.PI) / 4)]), 0.05, 0.13, '#5d5560'), strip(F, s0 - 0.05, s1 + 0.05, 0.58, 0.72, 0.12, STONE));
}
function pair(F: Face, a0: number, a1: number, b0: number, b1: number, y0 = 9.15, y1 = 11.6): void {
  pane(F, a0, a1, y0, y1, 1, [y0 + (y1 - y0) * 0.6]);
  pane(F, b0, b1, y0, y1, 1, [y0 + (y1 - y0) * 0.6]);
  solid.push(column(F, (a1 + b0) / 2, y0, y1));
}
const small = (F: Face, s: number): void => pane(F, s - 0.26, s + 0.26, 13.78, 14.32, 1, [], DARK);

const FRIEZE = { y0: 12.88, y1: 15.24 } as const;
const friezes: { faces: CrystalPoint[][]; w: number }[] = [];
function frieze(F: Face, s0: number, s1: number, gaps: readonly (readonly [number, number])[] = []): void {
  const n = Math.max(1, Math.round((s1 - s0) / 1.18)), w = (s1 - s0) / n, h = (FRIEZE.y1 - FRIEZE.y0) / 2;
  const faces: CrystalPoint[][] = [];
  for (let i = 0; i < n; i++) {
    const s = s0 + (i + 0.5) * w;
    if (gaps.some(([a, b]) => s + w * 0.35 > a && s - w * 0.35 < b)) continue;
    for (const y of [FRIEZE.y0 + h / 2, FRIEZE.y0 + 1.5 * h]) faces.push([F.at3(s, 0.02, y - h / 2 + 0.01), F.at3(s + w / 2, 0.02, y), F.at3(s, 0.02, y + h / 2 - 0.01), F.at3(s - w / 2, 0.02, y)]);
  }
  friezes.push({ faces, w });
}
function cornice(F: Face, s0: number, s1: number, e0 = 1, e1 = 1): void {
  for (const [y0, y1, out, colour] of [[15.26, 15.62, 0.14, CORNICE], [15.62, 16.05, 0.3, CORNICE_LIT], [16.05, 16.46, 0.48, CORNICE]] as const) solid.push(strip(F, s0 - e0 * out, s1 + e1 * out, y0, y1, out, colour));
}
const strings = (F: Face, s0: number, s1: number): void => { solid.push(strip(F, s0, s1, 8.88, 9.08, 0.07, STONE), strip(F, s0, s1, 12.6, 12.85, 0.09, STONE)); };

const L1 = MID - half, R0 = MID + half, R1 = BODY.e - BODY.w;
tall(NE, 3.2, 5.6); tall(NE, 6.85, 9.2); tall(NW, 20.9, 23.2); tall(NW, 24.5, 26.9);
pair(NE, 3.25, 4.2, 4.72, 5.58); pair(NE, 6.85, 7.75, 8.3, 9.2); pair(NW, 20.9, 21.75, 22.22, 23.12); pair(NW, 24.6, 25.42, 25.92, 26.8);
pair(NE, 5.1, 6.0, 6.48, 7.36, 12.88, 15.2);
[1.9, 10.5].forEach((s) => small(NE, s)); [21.4, 22.6, 23.85, 25.05, 26.2].forEach((s) => small(NW, s));
frieze(NE, 0.1, L1 - 0.1, [[5.0, 7.45]]); frieze(NW, R0 + 0.1, R1 - 0.1);
strings(NE, 0, L1); strings(NW, R0, R1);
cornice(NE, 0, L1, 1, 0.4); cornice(NW, R0, R1, 0.4, 1);
solid.push(strip(NE, 0, MID - 3.7, 0, 0.55, 0.12, PLINTH), strip(NW, MID + 3.7, R1, 0, 0.55, 0.12, PLINTH));
pane(NE, 1.05, 1.92, 1.0, 1.92, 1, [], '#4d5a4c');
fine.push(strip(NW, 28.9, 29.45, 0.95, 1.8, 0.1, '#8c8571'), NW.solid([[29.05, 1.08], [29.3, 1.08], [29.34, 1.55], [29.18, 1.66], [29.01, 1.55]], 0.08, 0.17, '#6e6753'));

pane(G, 0.1, G.length - 0.1, 5.6, RECESS.head / PICTURE, 4, Array.from({ length: 9 }, (_, i) => 6.6 + i * 0.94));
frieze(CHEEK_E, 0.1, CHEEK_E.length - 0.1); frieze(CHEEK_W, 0.1, CHEEK_W.length - 0.1);
strings(CHEEK_E, 0, CHEEK_E.length); strings(CHEEK_W, 0, CHEEK_W.length);

solid.push(...porch(BRICK));
pane(D, 0.45, D.length - 0.45, 0.03, 2.4, 4, [1.05], '#4a4c42');
pane(D, 0.6, D.length - 0.6, 2.78, 3.2, 4, [], '#5a584a');
solid.push(strip(D, 0.1, D.length - 0.1, 2.38, 2.78, 0.12, IRON));
const NAME = 'LILLIAN H SMITH BRANCH';
fine.push(...lettering(D, D.length / 2 - textWidth(NAME, 0.16) / 2, 2.5, 0.16, NAME, '#c9c3ae', { bold: 0.18, t: 0.12, deep: 0.03 }));
fine.push(...archRings(NE, MID), ...archText(NE, MID, 'TORONTO PUBLIC LIBRARY', 0.33, ARCH.r + 0.4));
solid.push(...beast(NE, MID - 3.05, 1, false), ...beast(NW, MID + 3.05, -1, true));

const torch = (F: Face, s: number): void => {
  fine.push(strip(F, s - 0.04, s + 0.04, 2.45, 3.4, 0.2, BRONZE, 0.1), strip(F, s - 0.07, s + 0.07, 2.75, 2.9, 0.14, BRONZE, 0));
  const c = F.at(s, 0.24), ring = (r: number, y: number): CrystalPoint[] => Array.from({ length: 6 }, (_, i) => [c[0] + r * Math.cos((i * Math.PI) / 3), y, c[1] + r * Math.sin((i * Math.PI) / 3)]);
  fine.push({ type: 'crystal', colour: BRONZE, corners: [...ring(0.08, 3.35), ...ring(0.24, 3.6)] }, { type: 'crystal', colour: '#d6d2c0', corners: [...ring(0.2, 3.58), ...ring(0.15, 3.74)] });
};
torch(NE, 1.5); torch(NE, 10.8); torch(NW, 19.4); torch(NW, 28.6);

const doorway = (F: Face, s0: number, s1: number, y1: number, colour: string): void => { solid.push(strip(F, s0, s1, 0, y1, 0.06, colour)); fine.push(strip(F, s0 - 0.1, s1 + 0.1, y1, y1 + 0.18, 0.12, STONE), strip(F, (s0 + s1) / 2 - 0.02, (s0 + s1) / 2 + 0.02, 0.05, y1 - 0.05, 0.075, '#2b2e2e')); };
doorway(E, 1.2, 1.98, 2.3, '#4d4a45'); doorway(E, 9.9, 10.9, 2.3, '#4d4a45');
const vent = (F: Face, s: number, y: number, r: number): void => { fine.push(F.solid(Array.from({ length: 10 }, (_, i): [number, number] => [s + r * Math.cos((i * Math.PI) / 5), y + r * Math.sin((i * Math.PI) / 5)]), 0, 0.07, STONE), F.solid(Array.from({ length: 10 }, (_, i): [number, number] => [s + r * 0.72 * Math.cos((i * Math.PI) / 5), y + r * 0.72 * Math.sin((i * Math.PI) / 5)]), 0, 0.1, DARK)); };
vent(E, 1.58, 3.5, 0.42); vent(E, 10.4, 3.5, 0.42);
solid.push(E.solid(archOutline(6.0, 0, 5.1, 2.5, 0.85, 6), 0, 0.07, WOOD));
fine.push(...ringStones(E, 6.0, 5.1, 2.5, STONE, { deep: 0.3, out: 0.13, k: 8, rise: 0.85 }), ...[4.7, 6.0, 7.3].map((s) => strip(E, s - 0.03, s + 0.03, 0.05, s === 6 ? 3.3 : 3.0, 0.1, '#5c432d', 0)), ...[0.8, 1.6, 2.4].map((y) => strip(E, 3.5, 8.5, y, y + 0.06, 0.1, '#5c432d', 0)));
for (const [a, b] of [[3.1, 4.0], [4.75, 5.45], [6.6, 7.4], [8.05, 8.85]] as const) {
  pane(E, a, b, 5.46, 8.0, 1, [6.35, 7.2]); pane(E, a, b, 9.17, 11.6, 1, [10.6]);
  fine.push(strip(E, a - 0.06, b + 0.06, 5.3, 5.46, 0.14, STONE));
}
solid.push(column(E, 4.38, 9.17, 11.6), column(E, 7.72, 9.17, 11.6));
pair(E, 4.8, 5.7, 6.2, 7.05, 12.9, 15.2); small(E, 10.1);
for (const s of [12.0, 17.85]) solid.push(strip(E, s - 0.09, s + 0.09, 0.55, 15.26, 0.07, '#b7a88f'));
tall(E, 12.25, 13.05, 1); tall(E, 13.75, 15.95, 3); tall(E, 16.6, 17.4, 1);
for (const [a, b] of [[12.25, 13.05], [13.65, 14.6], [15.05, 16.0], [16.6, 17.4]] as const) pane(E, a, b, 9.17, 11.6, 1, [10.6]);
solid.push(...[13.35, 14.83, 16.3].map((s) => column(E, s, 9.17, 11.6)));
[13.7, 14.85, 16.0, 21.8, 23.05, 24.3, 25.55, 26.8].forEach((s) => small(E, s));
tall(E, 21.2, 23.2); tall(E, 24.5, 26.9);
pair(E, 21.2, 21.98, 22.42, 23.2); pair(E, 24.5, 25.4, 25.95, 26.85);
frieze(E, 0.1, 11.8, [[4.7, 7.15]]); frieze(E, 18.0, E.length - 0.1);
[0.45, 11.4, 19.5, 28.9].forEach((s) => torch(E, s));

const ARCHED = { s: 15.6, w: 4.3, y: 0.6, spring: 4.9, rise: 1.25 } as const;
solid.push({
  ...S.solid(archOutline(ARCHED.s, ARCHED.y, ARCHED.w, ARCHED.spring, ARCHED.rise, 8), 0, 0.07, BRONZE), glass: GLASS,
  bands: [-1.5, -0.5, 0.5, 1.5].map((k) => ({ from: S.at3(ARCHED.s + k * 1.03, 0.07, ARCHED.y + 0.08), to: S.at3(ARCHED.s + k * 1.03, 0.07, ARCHED.spring + ARCHED.rise - 0.08), width: 0.95 })),
});
fine.push(...ringStones(S, ARCHED.s, ARCHED.w, ARCHED.spring, STONE, { deep: 0.34, out: 0.14, k: 8, rise: ARCHED.rise }), ...[-1, 1].map((k) => strip(S, ARCHED.s + k * 2.32 - 0.17, ARCHED.s + k * 2.32 + 0.17, 0.5, ARCHED.spring, 0.14, STONE)),
  ...[1.7, 2.8, 3.9, 4.9].map((y) => strip(S, ARCHED.s - 2.1, ARCHED.s + 2.1, y - 0.035, y + 0.035, 0.12, BRONZE, 0.05)), strip(S, ARCHED.s - 2.5, ARCHED.s + 2.5, 0.44, 0.6, 0.18, STONE));
pane(S, 4.3, 6.5, 0.7, 2.9, 3, [1.8]); pane(S, 7.6, 9.9, 0.7, 2.9, 3, [1.8]);
for (const [s, y] of [[22.5, 8.7], [22.5, 5.2], [26.0, 7.5], [26.0, 4.3]] as const) pane(S, s - 0.2, s + 0.2, y, y + 0.95, 1, [], DARK);
frieze(S, 0.1, 12.2); frieze(S, 17.8, S.length - 0.1);
frieze(W, 0.1, W.length - 0.1);
for (const s of [14, 24]) for (const y of [5.4, 9.3]) pane(W, s - 0.22, s + 0.22, y, y + 1.7, 1, [], DARK);
for (const F of [E, S, W]) { strings(F, 0, F.length); cornice(F, 0, F.length); solid.push(strip(F, 0, F.length, 0, 0.55, 0.12, PLINTH)); }

const EAVE = BODY.eaves + 0.05, RIDGE = 21.0, OVER = 0.5, HIP = 7;
const roofs: RoofPart[] = [], slopes: CrystalPoint[][] = [];
const p3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const box = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]: AB) => ab(a, b)), y, height, colour });
function hipped(a0: number, a1: number, m: number, side: 1 | -1): void {
  const b0 = BODY.n - OVER, b1 = BODY.s + OVER, r0 = b0 + HIP, r1 = b1 - HIP;
  roofs.push({ type: 'crystal', colour: COPPER, corners: [...rect(a0, b0, a1, b1).map(([a, b]) => p3(a, b, EAVE)), p3(m, r0, RIDGE), p3(m, r1, RIDGE)] }, box(m - 0.12, r0, m + 0.12, r1, RIDGE - 0.12, 0.2, COPPER_DARK));
  slopes.push([p3(a1, b0, EAVE), p3(a0, b0, EAVE), p3(m, r0, RIDGE)], [p3(a0, b1, EAVE), p3(a1, b1, EAVE), p3(m, r1, RIDGE)],
    side > 0 ? [p3(a1, b1, EAVE), p3(a1, b0, EAVE), p3(m, r0, RIDGE), p3(m, r1, RIDGE)] : [p3(a0, b0, EAVE), p3(a0, b1, EAVE), p3(m, r1, RIDGE), p3(m, r0, RIDGE)]);
}
hipped(mid + half - 0.15, BODY.e + OVER, 8.5, 1);
hipped(BODY.w - OVER, mid - half + 0.15, -8.4, -1);
const shed = (a0: number, a1: number, eave: number, top: number, y1: number): void => {
  roofs.push({ type: 'crystal', colour: COPPER, corners: [p3(a0, eave, EAVE), p3(a1, eave, EAVE), p3(a0, top, EAVE), p3(a1, top, EAVE), p3(a0, top, y1), p3(a1, top, y1)] });
  slopes.push(eave < top ? [p3(a1, eave, EAVE), p3(a0, eave, EAVE), p3(a0, top, y1), p3(a1, top, y1)] : [p3(a0, eave, EAVE), p3(a1, eave, EAVE), p3(a1, top, y1), p3(a0, top, y1)]);
};
shed(mid - across(2.35), mid + across(2.35), BODY.n + 2.35, BODY.n + 7.6, 20.2);
for (const k of [-1, 1]) shed(...([mid + k * 4.2 - 2.2, mid + k * 4.2 + 2.2] as [number, number]), BODY.n + 4.2, BODY.n + 7.62, 20.18);
shed(mid - 5.4, mid + 5.4, BODY.s + OVER, PLANT.s - 0.05, 18.7);
const lid = (d0: number, d1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(mid - across(d0), BODY.n + d0), ab(mid + across(d0), BODY.n + d0), ab(mid + across(d1), BODY.n + d1), ab(mid - across(d1), BODY.n + d1)], y, height, colour });
roofs.push(lid(2.75, depth, RECESS.head, 0.32, PALE), lid(2.7, depth, 14.05, 0.35, CORNICE), lid(2.55, depth, 14.38, 0.4, CORNICE_LIT), lid(2.35, depth, 14.76, 0.4, CORNICE));
const porthole = (F: Face, s: number, y: number): void => {
  const ring = (r: number, k: number, n = 10): CrystalPoint[] => Array.from({ length: n }, (_, i) => F.at3(s + r * Math.cos((2 * Math.PI * i) / n), k, y + r * Math.sin((2 * Math.PI * i) / n)));
  roofs.push({ type: 'crystal', colour: COPPER_DARK, corners: [...ring(0.95, -0.8), ...ring(0.95, -2.8)] });
  fine.push(...unsettle([{ type: 'crystal', colour: '#7e938f', corners: [...ring(0.78, -0.8), ...ring(0.78, -0.75)] }, ...[1, -1].map((k): RoofPart => ({ type: 'crystal', colour: PALE, corners: [-0.77, -0.7].flatMap((o) => ([[-0.55, -0.5], [-0.5, -0.55], [0.5, 0.55], [0.55, 0.5]] as const).map(([u, v]) => F.at3(s + k * u, o, y + v))) }))]));
};
porthole(NE, BODY.e - 8.5, 17.0); porthole(NW, BODY.e + 8.4, 17.0); porthole(S, 8.5 - BODY.w, 17.0); porthole(S, -8.4 - BODY.w, 17.0); porthole(E, 23.0, 17.0);
roofs.push(box(-9.4, -9.2, -7.4, -7.0, 18.5, 4.6, BRICK), { type: 'crystal', colour: STONE, corners: [...rect(-9.45, -9.25, -7.35, -6.95).map(([a, b]) => p3(a, b, 23.0)), ...rect(-9.75, -9.55, -7.05, -6.65).map(([a, b]) => p3(a, b, 23.5))] }, box(-9.75, -9.55, -7.05, -6.65, 23.5, 0.12, CORNICE));
roofs.push(box(8.46, -7.9, 8.54, -7.82, 20.8, 3.0, IRON));
const P = wall([PLANT.w, PLANT.s], [PLANT.e, PLANT.s], [0, 10]);
const disc = (s: number, r: number, t0: number, t1: number, colour: string): RoofPart => P.solid(Array.from({ length: 12 }, (_, i): [number, number] => [s + r * Math.cos((i * Math.PI) / 6), 20.3 + r * Math.sin((i * Math.PI) / 6)]), t0, t1, colour);
roofs.push(box(PLANT.w - 0.15, PLANT.n - 0.15, PLANT.e + 0.15, PLANT.s + 0.15, PLANT.top - 0.1, 0.25, STONE), strip(P, 0.7, 3.4, 19.1, 21.4, 0.1, COPPER_DARK), disc(7.8, 1.15, 0, 0.12, COPPER_DARK), disc(7.8, 0.8, 0.1, 0.17, '#33504a'));
roofs.push(box(MACHINES.w + 0.3, MACHINES.n + 0.3, MACHINES.e - 0.3, MACHINES.s - 0.3, MACHINES.top, 0.25, '#7d807c'), box(3.0, -5.6, 4.8, -3.8, DECK.top, 0.8, '#b0b1ab'), box(-4.6, 2.2, -3.2, 4.4, DECK.top, 0.7, '#8a8c88'));

export default {
  osm: 'w58868549',
  name: 'Lillian H. Smith Library',
  wall: BRICK,
  roof: '#8d887e',
  trim: STONE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  doors: [{ wall: ab(mid, DOORS), width: 1.8, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...settle(solid), ...roofs,
    { type: 'stripWindows', windows: panes.map((w) => ({ ...w, y: w.y * PICTURE, height: w.height * PICTURE })), bar: 0.075, deep: 0.095, out: 0.05, colour: BRONZE },
    ...friezes.map(({ faces, w }): RoofPart => ({ type: 'scoreLines', faces: faces.map((f) => f.map(([x, y, z]): CrystalPoint => [x, y * PICTURE, z])), dir: 'ribs', pitch: 9, width: w - 0.03, out: 0.03, colour: SLATE })),
    { type: 'scoreLines', faces: slopes, dir: 'ribs', pitch: 0.5, width: 0.07, out: 0.03, colour: SEAM },
    ...nearOnly(settle(fine)),
  ],
} satisfies BuildingProfile;
