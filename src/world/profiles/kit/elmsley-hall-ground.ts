import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at3, BED, exact, GATE, KERB, KERBS, NORTH_BAY, rect, ROCKERY, ROCKS, SIGN, strip, TUBS, WALL2, type UV } from './elmsley-hall-plan.ts';
import { dice, IRON, range, SMOOTH, words } from './elmsley-hall-stone.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

const YEW = ['#39472c', '#445433', '#4e5d38'], THUJA = '#4f5f35', IVY = '#4a5f34', PEBBLE = '#8f8877', EARTH = '#54483a', FLOWERS = ['#d8b13c', '#c94f34', '#8a5aa8', '#e6dfd2'];

const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => rect(u0, v0, u1, v1).map(([u, v]) => at3(u, v, y))) });
const hedge = (u0: number, v0: number, u1: number, v1: number, h: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [...rect(u0, v0, u1, v1).map(([u, v]) => at3(u, v, 0)), ...rect(u0, v0, u1, v1).map(([u, v]) => at3(u, v, h * 0.8)), ...rect(u0 + 0.12, v0 + 0.12, u1 - 0.12, v1 - 0.12).map(([u, v]) => at3(u, v, h))] });
const bush = (u: number, v: number, r: number, h: number, colour: string, y = 0, turn = 0): RoofPart => ({ type: 'crystal', colour, corners: ([[0, 0.7], [0.35, 1], [0.75, 0.75], [1, 0.25]] as const).flatMap(([t, k]) => range(7).map((i): CrystalPoint => { const a = turn + (i * 2 * Math.PI) / 7, w = r * k * (0.88 + 0.24 * ((i * 5 + Math.round(t * 8)) % 3) / 2); return at3(u + w * Math.cos(a), v + w * Math.sin(a), y + t * h); })) });
const rod = (a: UV, ya: number, b: UV, yb: number, w: number, colour = IRON): RoofPart => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nu = (-(b[1] - a[1]) / l) * (w / 2), nv = ((b[0] - a[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: ([[a, ya], [b, yb]] as const).flatMap(([p, y]) => [-1, 1].flatMap((k) => [y - w / 2, y + w / 2].map((h) => at3(p[0] + k * nu, p[1] + k * nv, h)))) };
};
const post = (p: UV, y0: number, y1: number, w: number, colour = IRON): RoofPart => box(p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2, y0, y1, colour);
function rail(line: readonly UV[], y0: number, y1: number, near: RoofPart[], parts: RoofPart[]): void {
  line.slice(1).forEach((b, i) => {
    const a = line[i]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6)), p = (k: number): UV => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
    parts.push(rod(a, y1, b, y1, 0.045)); near.push(rod(a, (y0 + y1) / 2 + 0.1, b, (y0 + y1) / 2 + 0.1, 0.035), ...range(n + (i === line.length - 2 ? 1 : 0)).map((k) => post(p(k), y0 - 0.05, y1, 0.045)));
  });
}

export function ground(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], next = dice(4242), pick = <T>(l: readonly T[]): T => l[Math.floor(next() * l.length)]!;

  parts.push(hedge(6.75, -27.55, 8.15, -26.15, 0.85, YEW[0]!), hedge(-1.25, -27.55, 0.35, -26.15, 0.85, YEW[0]!), hedge(NORTH_BAY.w - 1.4, -26.95, NORTH_BAY.e + 0.4, -26.2, 0.95, THUJA));
  for (const [i, u] of [9.6, 12.6, 16.2, 19.9, 23.4].entries()) parts.push(bush(u, -26.75, 0.5, 0.95 + (i % 2) * 0.2, YEW[i % 3]!, 0, i));
  parts.push(bush(-10.2, -26, 0.95, 1.75, '#5a6b3a'), bush(-12, -23.4, 0.45, 0.8, YEW[1]!), bush(26.2, -25, 0.6, 1.1, YEW[2]!), bush(24.9, -25.1, 0.45, 0.8, YEW[1]!));
  rail([[NORTH_BAY.w - 0.9, -24.7], [NORTH_BAY.w - 0.9, -26.05], [NORTH_BAY.e - 0.1, -26.05], [NORTH_BAY.e - 0.1, -25.45]], 0.05, 1.02, near, parts);
  near.push(...range(24).map((i) => post([NORTH_BAY.w - 0.8 + i * 0.205, -26.05], 0.05, 1, 0.02)));
  const ring8 = (u: number, v: number, r: number): UV[] => range(8).map((i) => [u + r * Math.cos(((i + 0.5) * Math.PI) / 4), v + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  for (const [u, v] of TUBS) {
    parts.push({ type: 'crystal', colour: PEBBLE, corners: [[0.58, 0], [0.68, 0.12], [0.68, 0.56]].flatMap(([r, y]) => ring8(u, v, r!).map(([a, b]) => at3(a, b, y!))) });
    near.push(...ring8(u, v, 0.66).map((p, i, l) => { const q = l[(i + 1) % 8]!; return rod(p, 0.52, q, 0.52, 0.075, '#a39c8b'); }), bush(u, v, 0.55, 0.3, IVY, 0.5));
    near.push(...range(11).map((i) => { const a = i * 2.4, r = 0.12 + 0.035 * i; return bush(u + r * Math.cos(a), v + r * Math.sin(a), 0.11, 0.14, pick(FLOWERS), 0.7); }));
  }
  for (const [u, v, l, d, h] of ROCKS) {
    const j = (k: number): number => (next() - 0.5) * k;
    parts.push({ type: 'crystal', colour: pick(['#cfccc2', '#c5c1b5', '#d6d3ca']), corners: [[0, 0.98], [h * 0.6, 1], [h, 0.9]].flatMap(([y, k]) => ([[-1, -0.7], [-0.75, -1], [0.8, -1], [1, -0.55], [0.95, 0.8], [0.6, 1], [-0.85, 1], [-1, 0.5]] as const).map(([a, b]) => at3(u + ((a * l) / 2) * k! + j(0.08), v + ((b * d) / 2) * k! + j(0.06), y! === h ? h + j(0.04) : y!))) });
  }
  const { w, e, v } = SIGN;
  parts.push(box(w + 0.06, v - 0.05, e - 0.06, v + 0.05, 1.28, 1.78, '#1f4a3a'), box(w, v - 0.06, e, v + 0.06, 1.2, 1.28, '#dcdbd5'), ...[w, e].map((u) => post([u, v], 0, 1.84, 0.12, '#dcdbd5')));
  near.push(...[-0.6, 0.6].map((k) => hedge((w + e) / 2 + k - 0.55, v - 0.4, (w + e) / 2 + k + 0.55, v + 0.4, 0.42, YEW[1]!)));
  for (const k of [-1, 1]) {
    near.push(...board(k as 1 | -1, w, e, v));
  }

  for (const g of [GATE.near, GATE.far]) {
    const a = g.hinge as unknown as UV, b = g.end as unknown as UV, p = (t: number): UV => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], top = (t: number): number => 2.4 - 0.45 * Math.min(1, Math.max(0, (t - 0.08) / 0.4)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (t - 0.08) / 0.4)));
    parts.push(post(a, 0, 2.7, 0.2), post(b, 0.1, 2.05, 0.06), rod(p(0.02), 0.25, p(1), 0.25, 0.05), rod(p(0.02), 1.3, p(1), 1.3, 0.05));
    near.push(...range(26).map((i) => post(p((i + 1) / 27), 0.25, top((i + 1) / 27), 0.02)), ...range(8).map((i) => rod(p(i / 8), top(i / 8), p((i + 1) / 8), top((i + 1) / 8), 0.045)), post(a, 2.7, 2.76, 0.26));
  }

  for (const [u, v0, v1] of KERBS) parts.push(box(u - 0.16, v0, u + 0.16, v1, 0, 0.13, '#a9a69e'));

  const s = '#bdb5a6';
  parts.push(box(BED.u0, BED.v1 - BED.wall, BED.u1, BED.v1, 0, BED.top, s), box(BED.u0, BED.v0, BED.u0 + BED.wall, BED.v1, 0, BED.top, s), box(BED.u0 - 0.05, BED.v1 - BED.wall - 0.05, BED.u1 + 0.05, BED.v1 + 0.05, BED.top, BED.top + 0.09, SMOOTH), box(BED.u0 - 0.05, BED.v0, BED.u0 + BED.wall + 0.05, BED.v1, BED.top, BED.top + 0.09, SMOOTH));
  parts.push(box(BED.u0 + 0.1, BED.v0, BED.u1 - 0.1, BED.v1 - 0.1, 0, BED.earth + 0.05, EARTH));
  for (let u = BED.u0 + 0.5; u < BED.u1 - 1; u += 3.55) parts.push(hedge(u, BED.v0 + 0.15, Math.min(u + 3.75, BED.u1 - 0.15), BED.v1 - 0.4, 0.95 + next() * 0.2, pick([IVY, '#425632', '#4c6137'])));
  for (let u = BED.u0 + 0.8; u < BED.u1 - 0.5; u += 0.95) { parts.push(bush(u, BED.v1 - 0.55 + next() * 0.2, 0.42 + next() * 0.12, 0.42 + next() * 0.2, pick([IVY, '#546a3a']), BED.earth, next())); parts.push(bush(u + 0.3, BED.v0 + 0.8 + next() * 1.4, 0.55 + next() * 0.2, 0.45 + next() * 0.2, pick([IVY, '#425632', '#5a7040']), 0.75, next())); }
  parts.push(bush(13.3, -6.2, 0.6, 1.5, '#6d3a34', 0, 1), bush(20.2, -6.2, 0.55, 1.4, '#64322f', 0, 2), bush(8.7, -6.55, 0.42, 1.7, THUJA, 0, 1), bush(27.9, -6.55, 0.5, 2.1, THUJA, 0, 2), bush(23.4, -6.4, 0.4, 1.8, THUJA), bush(16.6, -6.4, 0.5, 0.9, IVY));
  parts.push(box(WALL2.u0, WALL2.v0, WALL2.u1, WALL2.v1, 0, WALL2.top, s), box(WALL2.u0 - 0.04, WALL2.v0 - 0.04, WALL2.u1 + 0.04, WALL2.v1 + 0.04, WALL2.top, WALL2.top + 0.08, SMOOTH));
  rail([[WALL2.u0 + 0.1, (WALL2.v0 + WALL2.v1) / 2], [WALL2.u1 - 0.1, (WALL2.v0 + WALL2.v1) / 2]], WALL2.top + 0.08, 1.05, near, parts);
  rail([[BED.u0 + 0.15, BED.v1 - BED.wall / 2], [BED.u1 - 0.1, BED.v1 - BED.wall / 2]], BED.top + 0.09, 1.1, near, parts);
  near.push(...range(12).flatMap((i) => [box(BED.u0 + 0.7 + i * 1.22, BED.v1 - 0.02, BED.u0 + 0.715 + i * 1.22, BED.v1 + 0.004, 0.02, BED.top, '#8f8879'), box(WALL2.u0 + 0.9 + i * 1.18, WALL2.v0 - 0.004, WALL2.u0 + 0.915 + i * 1.18, WALL2.v1 + 0.004, 0.02, WALL2.top, '#8f8879')]));
  for (let i = 1; i < KERB.length; i++) { const seg = strip([KERB[i - 1]!, KERB[i]!], 0.32); parts.push({ type: 'crystal', colour: s, corners: [0, 0.42].flatMap((y) => seg.map(([u, w2]) => at3(u, w2, y))) }); }
  rail(KERB, 0.42, 1.05, near, parts);
  for (const [v0, v1] of [[-11.8, -8.3], [-7.9, -4.4], [-4, -0.6]] as const) parts.push(hedge(0.35, v0, 1.55, v1, 1.5 + next() * 0.3, pick(YEW)));
  parts.push(bush(1.1, 3, 0.95, 1.45, YEW[0]!, 0, 0.4), bush(1.05, 1.1, 1, 1.5, YEW[1]!, 0, 1.2));
  parts.push(box(0.45, 7.55, 1, 8.65, 0, 0.55, '#202123')); near.push(...range(6).flatMap((i) => [bush(0.72, 7.7 + i * 0.16, 0.2, 0.22, IVY, 0.5, i), bush(0.62 + (i % 2) * 0.18, 7.7 + i * 0.16, 0.09, 0.12, '#c23b2e', 0.68, i)]));

  const leaf = (a: UV, b: UV, y0: number, y1: number, density: number): RoofPart => ({ type: 'flecks', faces: [{ left: exact(a[0], a[1]), right: exact(b[0], b[1]), y0, y1 }], density: density * 1.5, size: 0.28, out: 0.09, colours: ['#4f6636', '#5d7540', '#43582f', '#6b7d44', '#7a6a3e'] });
  parts.push(leaf([-9, -24.6], [-11, -24.6], 0.4, 9.2, 26), leaf([-8.6, -24.6], [-10.4, -24.6], 9, 12.6, 14), leaf([-11, -24.6], [-11, -23.5], 0.3, 7.5, 20), leaf([-11.2, -22.2], [-12.6, -22.2], 1.8, 6.2, 12));
  for (const [v0, v1, y0, y1, d] of [[-3.7, -2.75, 0.2, 7.6, 24], [-1.3, -0.5, 0.2, 7.2, 24], [0.95, 1.75, 0.2, 6.6, 24], [3.2, 3.85, 3.3, 6.2, 18], [-3.6, 3.8, 0.2, 3.6, 22], [-3.6, 2.4, 4.9, 6.3, 18]] as const) parts.push(leaf([-16.6, v0], [-16.6, v1], y0, y1, d));
  for (const [u0, u1, y0, y1, d] of [[13.2, 13.65, 0, 5.4, 34], [16.15, 17.15, 0, 5.5, 34], [19.65, 20.65, 0, 5.5, 34], [23.15, 23.5, 0, 5.4, 34], [13.3, 23.4, 3.2, 5.5, 26], [7.5, 9.2, 0.2, 5.2, 24], [27.6, 29.3, 0.3, 5, 22], [9.4, 13.3, 4.3, 5.5, 18], [23.4, 27.6, 4.3, 5.5, 18]] as const) parts.push(leaf([u0, -7.2], [u1, -7.2], y0, y1, d));

  parts.push(box(ROCKERY.u0 + 0.1, ROCKERY.v0 + 0.15, ROCKERY.u1, ROCKERY.v1 - 0.15, 0, 0.24, EARTH));
  for (let v2 = ROCKERY.v0 + 0.3; v2 < ROCKERY.v1; v2 += 0.8) {
    parts.push(bush(ROCKERY.u0 + 0.2, v2, 0.36 + next() * 0.12, 0.3 + next() * 0.12, pick(['#a9a497', '#b7b2a5', '#98937f']), 0, next()));
    if (next() > 0.35) parts.push(bush(ROCKERY.u0 + 0.95, v2 + 0.3, 0.35 + next() * 0.15, 0.3 + next() * 0.25, pick([...YEW, IVY]), 0.15, next()));
  }
  return [...parts, ...nearOnly(near)];
}

function board(k: 1 | -1, w: number, e: number, v: number): RoofPart[] {
  const at3f = (s: number, t: number, y: number): CrystalPoint => at3(k < 0 ? e - s : w + s, v + k * (0.05 + t), y);
  const F = { length: e - w, solid: (pts: readonly (readonly [number, number])[], t0: number, t1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => at3f(s, t, y))) }) } as unknown as Face;
  const m = (e - w) / 2;
  return [...words(F, m + 0.12, 1.49, 0.125, "ST. MICHAEL'S COLLEGE", '#e3dfcf', 0.02, 0.18), F.solid([[0.12, 1.4], [0.28, 1.4], [0.28, 1.68], [0.12, 1.68]], -0.03, 0.018, '#dcdbd5'), F.solid([[0.42, 1.38], [2.1, 1.38], [2.1, 1.4], [0.42, 1.4]], -0.03, 0.015, '#9db3a4')];
}
