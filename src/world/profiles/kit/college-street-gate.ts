import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { Facet } from '../../appearance/parts/facet-lines.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { BANDS, BENCH, BOLLARD, EDGE, LOW, PAVED, PITS, RAMP, RETURN, SETTS, site, SPANS, TALL, type AV, type Half, type Site } from './college-street-gate-plan.ts';
import { painted, type Pt } from './baldwin-north-pieces.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';

const STONE = ['#b9b2a3', '#b4ad9e', '#bdb6a8', '#b0a99b'] as const, CAP = '#beb8aa', ROCK = ['#aaa08e', '#a29886', '#b1a795', '#9c9281'] as const;
const GROOVE = '#847d70', JOINT = '#9d9587';
const STEEL = '#4b4b4f', EDGING = '#5a5a5e', TRELLIS = '#3a3b3e', IRON = '#1c1e20', RING = '#c9cac6';
const SEAT = '#b9b2a4', WALL = '#a89f8f';
const LIGHT = ['#a39c90', '#aaa397', '#9b9589', '#a59e93'] as const, DARK = ['#66645f', '#5f5d58', '#6d6b66'] as const, SETT = ['#8d877c', '#7f7a71', '#989186', '#86807a'] as const;
const LEAF = { green: ['#4a6a2c', '#567a33', '#3f5c28', '#638a3a', '#6f8f3e'], gold: ['#8a9a3c', '#a3a544', '#7b9238'], ivy: ['#2f4a24', '#38552a', '#29421f'] } as const;

const REACH = 22;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const mix = (i: number, j: number, k = 0): number => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const pick = <T>(list: readonly T[], r: number): T => list[Math.min(list.length - 1, Math.floor(r * list.length))]!;
type Rect = readonly [s0: number, s1: number, y0: number, y1: number];
const quad = ([s0, s1, y0, y1]: Rect): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];

const hull = (colour: string, corners: CrystalPoint[]): RoofPart => ({ type: 'crystal', colour, corners });
const box = (P: Site, a0: number, a1: number, v0: number, v1: number, y0: number, y1: number, colour: string, inset = 0): RoofPart =>
  hull(colour, [[y0, 0], [y1, inset]].flatMap(([y, i]) => [P.at3(a0 + i!, v0 + i!, y!), P.at3(a1 - i!, v0 + i!, y!), P.at3(a1 - i!, v1 - i!, y!), P.at3(a0 + i!, v1 - i!, y!)]));

type Side = 'street' | 'back' | 'plaza' | 'far';
function sideOf(P: Site, a0: number, a1: number, v0: number, v1: number, side: Side): Face {
  const [w, e] = P.sign > 0 ? [a0, a1] : [a1, a0], inside = P.at((a0 + a1) / 2, (v0 + v1) / 2), looksEast = (side === 'plaza') === P.sign < 0;
  if (side === 'street') return face(P.at(w, v1), P.at(e, v1), inside);
  if (side === 'back') return face(P.at(e, v0), P.at(w, v0), inside);
  return looksEast ? face(P.at(e, v1), P.at(e, v0), inside) : face(P.at(w, v0), P.at(w, v1), inside);
}
const SIDES: readonly Side[] = ['street', 'back', 'plaza', 'far'];

interface Course { y0: number; y1: number; split: boolean; proud?: number }
interface PierLook { rock: readonly [number, number]; courses: readonly Course[]; cap: number; taper: number }
const TALL_LOOK: PierLook = {
  rock: [0.92, 1.38], cap: 7.18, taper: 0.045,
  courses: [{ y0: 1.38, y1: 2.34, split: false }, { y0: 2.34, y1: 3.3, split: true }, { y0: 3.3, y1: 4.25, split: true }, { y0: 4.25, y1: 5.18, split: true }, { y0: 5.18, y1: 5.52, split: false }, { y0: 5.52, y1: 6.68, split: false, proud: -0.025 }, { y0: 6.68, y1: 7.18, split: false, proud: 0.03 }],
};
const LOW_LOOK: PierLook = {
  rock: [0.9, 1.37], cap: 5.23, taper: 0.03,
  courses: [{ y0: 1.37, y1: 1.92, split: false }, { y0: 1.92, y1: 2.88, split: true }, { y0: 2.88, y1: 3.82, split: true }, { y0: 3.82, y1: 4.74, split: true }, { y0: 4.74, y1: 5.23, split: false, proud: 0.025 }],
};

function pier(P: Site, [a, v]: AV, half: number, top: number, look: PierLook, seed: number): RoofPart[] {
  const [r0, r1] = look.rock, dressed = half - 0.04, h = (y: number): number => dressed - (look.taper * (y - r1)) / (top - r1), tone = (i: number, k: number): number => mix(seed + i, k, 3);
  const sq = (y0: number, y1: number, g0: number, g1: number, colour: string): RoofPart => box(P, a - g0, a + g0, v - g0, v + g0, y0, y1, colour, g0 - g1);
  const out: RoofPart[] = [
    sq(-0.3, r0, half, half - 0.01, ROCK[0]), sq(r0, r1 - 0.03, half - 0.02, half - 0.035, ROCK[2]), sq(r1 - 0.05, look.cap, h(r1) - 0.035, h(look.cap) - 0.05, GROOVE),
    ...look.courses.map((c, i) => sq(c.y0 + 0.02, c.y1 - 0.015, h(c.y0) + (c.proud ?? 0), h(c.y1) + (c.proud ?? 0), pick(STONE, tone(i, 1)))),
    sq(look.cap, look.cap + 0.07, h(look.cap) + 0.05, h(look.cap) + 0.05, CAP), sq(look.cap + 0.07, top, h(look.cap) + 0.05, h(look.cap) * 0.71, CAP),
  ];
  for (const [n, side] of SIDES.entries()) {
    const F = (g: number): Face => sideOf(P, a - g, a + g, v - g, v + g, side), rough = F(half);
    const m = half > 0.7 ? 3 : 2, w = (2 * half) / m;
    out.push(...painted(rough, [...range(m - 1).map((i) => { const s = w * (i + 1) + (mix(seed, i, n) - 0.5) * 0.25; return quad([s - 0.008, s + 0.008, 0, r0 - 0.04]); }), quad([0, 2 * half, r0 - 0.035, r0 - 0.005])], GROOVE, 0.012));
    out.push(...nearOnly(range(m + 1).map((i) => {
      const low = i < m, s0 = low ? w * i + 0.02 : 0.04, wide = (low ? w : 2 * half) - 0.04, y0 = low ? 0.02 : r0 + 0.01, tall = low ? r0 - 0.07 : r1 - r0 - 0.08, t0 = low ? 0 : -0.025, knobs = low ? 12 : 16;
      const q = (k: number): number => mix(seed * 7 + i, n, k), bulge = range(knobs).map((k): CrystalPoint => { const p = low ? 0.12 + 0.76 * q(k) : (k + 0.2 + 0.6 * q(k)) / knobs, r = 0.1 + 0.8 * q(k + 20); return rough.at3(s0 + wide * p, t0 + 0.012 + 0.014 * q(k + 40) * (1 - (2 * p - 1) ** 4), y0 + tall * r); });
      return hull(pick(ROCK, q(60)), [...quad([s0, s0 + wide, y0, y0 + tall]).map(([s, y]) => rough.at3(s, t0 - 0.02, y)), ...quad([s0 + 0.03, s0 + wide - 0.03, y0 + 0.03, y0 + tall - 0.03]).map(([s, y]) => rough.at3(s, t0 + 0.008, y)), ...bulge]);
    })));
    for (const [i, c] of look.courses.entries()) {
      const g = h(c.y0) + (c.proud ?? 0), G = F(g), L = 2 * g, mid = (c.y0 + c.y1) / 2, turn = (i + n) % 2, up = (f: number, y0: number, y1: number): Pt[] => quad([L * f - 0.006, L * f + 0.006, y0, y1]);
      if (c.split) out.push(...painted(G, [quad([0, L, mid - 0.007, mid + 0.007]), up(turn ? 0.5 : 0.36, c.y0 + 0.03, mid - 0.007), up(turn ? 0.64 : 0.5, mid + 0.007, c.y1 - 0.03)], JOINT, 0.008));
      else if (c.y1 - c.y0 < 0.52 && c.y0 > 4) out.push(...painted(G, [up(turn ? 0.06 : 0.94, c.y0 + 0.03, c.y1 - 0.03)], JOINT, 0.008));
    }
  }
  return out;
}

const BEAM = { y0: 4.14, y1: 4.7, half: 0.26 } as const, SEAT_TOP = 0.55, WALL_HALF = 0.42;
interface Run { length: number; street: boolean; at(s: number, t: number): AV }
function run(i: number): Run {
  const { from, to } = SPANS[i]!, [a0, v0] = LOW.at[from]!, [a1, v1] = LOW.at[to]!, street = Math.abs(v1 - v0) < 0.1;
  return { length: street ? a1 - a0 : v1 - v0, street, at: (s, t) => (street ? [a0 + s, v0 + t] : [a0 + t, v0 + s]) };
}
const along = (P: Site, R: Run, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart => { const [a0, v0] = R.at(s0, t0), [a1, v1] = R.at(s1, t1); return box(P, a0, a1, v0, v1, y0, y1, colour); };

function span(P: Site, i: number): RoofPart[] {
  const R = run(i), L = R.length, p = LOW.half - 0.05, b = BEAM, e0 = p + 0.12, e1 = L - e0;
  const [a0, v0] = R.at(e0, -b.half), [a1, v1] = R.at(e1, b.half), sides: readonly [Side, Side] = R.street ? ['street', 'back'] : ['plaza', 'far'];
  const out: RoofPart[] = [
    along(P, R, e0, e1, -b.half, b.half, b.y0, b.y1, STEEL), along(P, R, p - 0.05, L - p + 0.05, -b.half + 0.06, b.half - 0.06, b.y0 + 0.05, b.y1 - 0.05, TRELLIS),
    ...[p + 0.05, L - p - 0.05].map((s) => along(P, R, s - 0.03, s + 0.03, -0.03, 0.03, SEAT_TOP - 0.05, b.y0 + 0.02, TRELLIS)), ...[3.62, 3.08].map((y) => along(P, R, p, L - p, -0.025, 0.025, y - 0.025, y + 0.025, TRELLIS)),
    ...nearOnly(range(7).map((k) => { const s = p + ((L - 2 * p) * (k + 1)) / 8; return along(P, R, s - 0.02, s + 0.02, -0.02, 0.02, k % 2 ? 3.08 : 3.62, b.y0 + 0.02, TRELLIS); })),
    along(P, R, p - 0.1, L - p + 0.1, -WALL_HALF, WALL_HALF, -0.2, SEAT_TOP - 0.1, WALL), along(P, R, p - 0.1, L - p + 0.1, -WALL_HALF - 0.03, WALL_HALF + 0.03, SEAT_TOP - 0.1, SEAT_TOP, SEAT),
  ];
  for (const side of sides) {
    const F = sideOf(P, a0, a1, v0, v1, side), n = F.length;
    out.push(...nearOnly([[0, n, b.y0, b.y0 + 0.05], [0, n, b.y1 - 0.05, b.y1], [0, 0.05, b.y0 + 0.05, b.y1 - 0.05], [n - 0.05, n, b.y0 + 0.05, b.y1 - 0.05], ...(SPANS[i]!.jointed ? [[n / 2 - 0.03, n / 2 + 0.03, b.y0 + 0.05, b.y1 - 0.05]] : [])].map((q) => F.solid(quad(q as unknown as Rect), -0.01, 0.018, EDGING))));
    const [c0, w0] = R.at(p, -WALL_HALF), [c1, w1] = R.at(L - p, WALL_HALF), G = sideOf(P, c0, c1, w0, w1, side);
    out.push(...painted(G, range(4).map((k) => { const s = (G.length * (k + 1)) / 5; return quad([s - 0.008, s + 0.008, 0, SEAT_TOP - 0.1]); }), JOINT, 0.01));
  }
  return out;
}
function lowWall(P: Site, { a0, a1, v0, v1 }: { a0: number; a1: number; v0: number; v1: number }): RoofPart[] {
  return [box(P, a0, a1, v0, v1, -0.2, SEAT_TOP - 0.1, WALL), box(P, a0 - 0.03, a1 + 0.03, v0 - 0.03, v1 + 0.03, SEAT_TOP - 0.1, SEAT_TOP, SEAT),
    ...SIDES.flatMap((side) => { const F = sideOf(P, a0, a1, v0, v1, side), n = Math.round(F.length / 1.2); return painted(F, range(Math.max(0, n - 1)).map((k) => { const s = (F.length * (k + 1)) / n; return quad([s - 0.008, s + 0.008, 0, SEAT_TOP - 0.1]); }), JOINT, 0.01); })];
}

function bollard(P: Site, [a, v]: AV): RoofPart[] {
  const tier = (r0: number, y0: number, r1: number, y1: number, colour = IRON): RoofPart => hull(colour, [[r0, y0], [r1, y1]].flatMap(([r, y]) => range(8).map((i) => P.at3(a + r! * Math.cos((i * Math.PI) / 4), v + r! * Math.sin((i * Math.PI) / 4), y!))));
  return [tier(0.07, -0.05, 0.065, 0.86), ...nearOnly([tier(0.11, 0, 0.08, 0.1), tier(0.085, 0.78, 0.085, 0.81), tier(0.072, 0.83, 0.072, 0.88, RING), tier(0.085, 0.88, 0.085, 0.92), tier(0.08, 0.92, 0.03, 1)])];
}

function creeper(P: Site, i: number, grown: (f: number, y: number) => number): RoofPart[] {
  const R = run(i), L = R.length, out: RoofPart[] = [], step = 0.21;
  for (const [layer, t] of [-0.2, 0.2].entries()) for (const j of range(Math.floor((L - 0.6) / step))) for (const k of range(20)) {
    const m = mix(j + 40 * layer, k, i), q = mix(k, j, i + 9 * layer + 1), s = 0.4 + (j + m) * step, y = 0.5 + (k + q) * 0.2;
    if (mix(j, k, 20 + i + layer) > grown(s / L, y) || y > 4.35) continue;
    const r = 0.13 + 0.1 * q, turn = m * 6.3, out0 = t * (0.5 + m), leaf = (n: number): CrystalPoint => { const w = turn + (n * 2 * Math.PI) / 3; const [a, v] = R.at(s + r * Math.cos(w), out0 + 0.06 * (mix(n, j, k) - 0.5)); return P.at3(a, v, y + r * Math.sin(w)); }, [ta, tv] = R.at(s, out0 + (layer ? 0.1 : -0.1));
    out.push(hull(pick(q > 0.8 || y < 1.6 && q > 0.55 ? LEAF.gold : LEAF.green, mix(k, j, 5)), [leaf(0), leaf(1), leaf(2), P.at3(ta, tv, y - 0.05)]));
  }
  return nearOnly(out);
}
function ivy(P: Site, n: number, top: number, thick: number): RoofPart[] {
  const [a, v] = LOW.at[n]!, g = LOW.half - 0.01, out: RoofPart[] = [];
  for (const [f, side] of SIDES.entries()) {
    const F = sideOf(P, a - g, a + g, v - g, v + g, side);
    for (const i of range(8)) for (const k of range(Math.ceil(top / 0.14))) {
      const m = mix(i + 11 * f, k, n), q = mix(k, i + 7 * f, n + 3), s = (i + m) * (F.length / 8), y = 0.1 + (k + q) * 0.14, r = 0.12 + 0.07 * q, w = m * 6.3;
      if (y > top || mix(i, k, 31 + f) > thick) continue;
      out.push(hull(pick(LEAF.ivy, q), [...range(3).map((c) => F.at3(s + r * Math.cos(w + (c * 2 * Math.PI) / 3), 0.02, Math.min(top, y + r * Math.sin(w + (c * 2 * Math.PI) / 3)))), F.at3(s, 0.1, y - 0.04)]));
    }
  }
  return nearOnly(out);
}
const ramp = (x: number, x0: number, x1: number): number => Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
const planting = (P: Site, half: Half): RoofPart[] => half === 'west' ? [
  ...ivy(P, 2, 5.4, 1), ...ivy(P, 1, 3.6, 0.3),
  ...creeper(P, 0, (f, y) => (y > 4.6 - 2.9 * ramp(f, 0.3, 0.95) ? 0.85 : 0)), ...creeper(P, 1, (f, y) => (y > 2.4 - 1.9 * ramp(f, 0.1, 0.7) ? 0.92 : 0.12)), ...creeper(P, 2, (f, y) => (y > 0.7 + 2.3 * ramp(f, 0.25, 0.95) ? 0.9 : 0)),
] : [
  ...ivy(P, 1, 3.2, 0.3), ...ivy(P, 2, 2.6, 0.35),
  ...creeper(P, 0, (f, y) => (y > 4.6 - 2.4 * ramp(f, 0.35, 0.95) ? 0.75 : 0)), ...creeper(P, 1, (f, y) => (y > 3.1 - 2.2 * Math.max(ramp(f, 0.65, 0.95), ramp(-f, -0.25, 0)) ? 0.85 : 0)), ...creeper(P, 2, (f, y) => (y > 3.05 - 2.1 * ramp(-f, -0.35, -0.05) && f < 0.98 ? 0.9 : 0)), ...creeper(P, 3, (f, y) => (y > 2.9 + 4 * f ? 0.8 : 0)),
];

function cut(ring: readonly AV[], p: AV, q: AV, keep: 1 | -1, inner: AV): AV[] {
  const d0 = (x: AV): number => (q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0]), sign = Math.sign(d0(inner)) * keep, d = (x: AV): number => d0(x) * sign, out: AV[] = [];
  ring.forEach((x, i) => {
    const y = ring[(i + 1) % ring.length]!, dx = d(x), dy = d(y);
    if (dx >= 0) out.push(x);
    if (dx >= 0 !== dy >= 0) { const t = dx / (dx - dy); out.push([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]); }
  });
  return out;
}
const middle = (ring: readonly AV[]): AV => [ring.reduce((n, p) => n + p[0], 0) / ring.length, ring.reduce((n, p) => n + p[1], 0) / ring.length];
const areaOf = (ring: readonly AV[]): number => Math.abs(ring.reduce((n, p, i) => { const q = ring[(i + 1) % ring.length]!; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const edges = (ring: readonly AV[]): [AV, AV][] => ring.map((p, i) => [p, ring[(i + 1) % ring.length]!]);
const within = (ring: readonly AV[], by: readonly AV[]): AV[] => edges(by).reduce((r: AV[], [p, q]) => (r.length < 3 ? [] : cut(r, p, q, 1, middle(by))), [...ring]);
function without(ring: readonly AV[], hole: readonly AV[]): AV[][] {
  const out: AV[][] = [], c = middle(hole);
  let rest: AV[] = [...ring];
  for (const [p, q] of edges(hole)) {
    if (rest.length < 3) break;
    out.push(cut(rest, p, q, -1, c));
    rest = cut(rest, p, q, 1, c);
  }
  return out;
}
interface Stone { ring: readonly AV[]; colour: string; y(p: AV): number }
function flat3(ring: AV[], y: (p: AV) => number): AV[][] {
  if (ring.length < 4) return [ring];
  const fan = ring.slice(2).map((q, i): AV[] => [ring[0]!, ring[i + 1]!, q]), big = fan.reduce((m, t) => (areaOf(t) > areaOf(m) ? t : m)), [p, q, r] = big as [AV, AV, AV];
  const x1 = q[0] - p[0], v1 = q[1] - p[1], h1 = y(q) - y(p), x2 = r[0] - p[0], v2 = r[1] - p[1], h2 = y(r) - y(p), d = x1 * v2 - x2 * v1;
  if (Math.abs(d) < 1e-6) return fan;
  const da = (h1 * v2 - h2 * v1) / d, dv = (x1 * h2 - x2 * h1) / d;
  return ring.every((c) => Math.abs(y(c) - y(p) - da * (c[0] - p[0]) - dv * (c[1] - p[1])) < 0.01) ? [ring] : fan;
}
function flags(P: Site, stones: readonly Stone[]): RoofPart[] {
  const by = new Map<string, { faces: Facet[]; width: number; colour: string }>(), o = P.at3(0, 0, 0), x = P.at3(1, 0, 0), east: CrystalPoint = [x[0] - o[0], 0, x[2] - o[2]];
  for (const { ring, colour, y } of stones) {
    if (ring.length < 3 || areaOf(ring) < 0.004) continue;
    const pts = ring.map((p) => P.at3(p[0], p[1], y(p))), turn = pts.reduce((n, p, i) => { const q = pts[(i + 1) % pts.length]!; return n + p[0] * q[2] - q[0] * p[2]; }, 0);
    const deep = Math.max(...ring.map(([, v]) => v)) - Math.min(...ring.map(([, v]) => v)), key = `${colour} ${Math.round(deep * 1000)}`, group = by.get(key) ?? { faces: [], width: Infinity, colour };
    group.faces.push({ ring: turn > 0 ? [...pts].reverse() : pts, along: east });
    group.width = Math.min(group.width, deep * 0.9999);
    by.set(key, group);
  }
  return [...by.values()].map(({ faces, width, colour }) => ({ type: 'facetLines', faces, pitch: 50, width, colour, out: 0.02 }));
}
const between = (cuts: readonly number[], lo: number, hi: number): [number, number][] => { const at = [lo, ...cuts.filter((c) => c > lo + 0.01 && c < hi - 0.01), hi]; return at.slice(1).map((b, i) => [at[i]!, b]); };

function toLine([a, v]: AV, line: readonly (readonly number[])[]): { d: number; i: number; t: number } {
  return line.slice(1).map((q, i) => { const p = line[i]!, x = q[0]! - p[0]!, y = q[1]! - p[1]!, t = Math.max(0, Math.min(1, ((a - p[0]!) * x + (v - p[1]!) * y) / (x * x + y * y))); return { d: Math.hypot(a - p[0]! - t * x, v - p[1]! - t * y), i, t }; }).reduce((m, x) => (x.d < m.d ? x : m));
}
const sloping = (half: Half) => (p: AV): number => {
  const { upper, lower } = RAMP[half], up = toLine(p, upper).d, low = toLine(p, lower), drop = lower[low.i]![2] + (lower[low.i + 1]![2] - lower[low.i]![2]) * low.t;
  return up + low.d < 1e-6 ? 0 : (-drop * up) / (up + low.d);
};

function paving(P: Site, half: Half): RoofPart[] {
  const stones: Stone[] = [], level = (): number => 0, { upper, lower } = RAMP[half], slope: AV[] = [...upper, ...lower.map(([a, v]): AV => [a, v])], isIn = (list: readonly (readonly [number, number])[], x: number): boolean => list.some(([p, q]) => x > p && x < q);
  for (const [a0, a1, v0, v1] of PAVED) for (const [p0, p1] of between(BANDS.along.flat(), a0, a1)) for (const [q0, q1] of between(BANDS.across.flat(), v0, v1)) {
    const a = (p0 + p1) / 2, v = (q0 + q1) / 2, dark = (isIn(BANDS.across, v) && a < 16.4) || (isIn(BANDS.along, a) && v > 0.88), tones = dark ? DARK : LIGHT;
    const deep = dark ? 0.52 : 0.31, long = dark ? 0.8 : 0.62, rows = Math.max(1, Math.round((q1 - q0) / deep)), h = (q1 - q0) / rows, n = Math.max(1, Math.round((p1 - p0) / long)), w = (p1 - p0) / n, gap = dark ? 0.003 : 0.005;
    for (const r of range(rows)) for (const c of range(n + 1)) {
      const s0 = Math.max(p0, p0 + (c - (r % 2) / 2) * w), s1 = Math.min(p1, p0 + (c + 1 - (r % 2) / 2) * w);
      if (s1 - s0 < 0.05) continue;
      const stone: AV[] = [[s0 + gap, q0 + r * h + gap], [s1 - gap, q0 + r * h + gap], [s1 - gap, q0 + (r + 1) * h - gap], [s0 + gap, q0 + (r + 1) * h - gap]], colour = pick(tones, mix(Math.round(s0 * 9), Math.round((q0 + r * h) * 11), 2));
      const holes = [slope, ...PITS[half].map(([x, z]): AV[] => [[x - 0.85, z - 0.85], [x + 0.85, z - 0.85], [x + 0.85, z + 0.85], [x - 0.85, z + 0.85]])];
      let flat = [within(stone, EDGE[half])];
      for (const hole of holes) flat = flat.flatMap((x) => (x.length < 3 ? [] : without(x, hole)));
      stones.push(...flat.map((ring) => ({ ring, colour, y: level })), ...flat3(within(stone, slope), sloping(half)).map((ring) => ({ ring, colour, y: sloping(half) })));
    }
  }
  const { v0, v1, mouth } = SETTS, lane = SETTS.lane[half], rows = Math.round((v1 - v0) / 0.25), h = (v1 - v0) / rows, edge = SETTS.edge[half];
  const reach = (v: number): number => { const i = Math.max(1, edge.findIndex(([q]) => q >= v)), [q0, a0] = edge[i - 1]!, [q1, a1] = edge[i]!; return a0 + ((a1 - a0) * (v - q0)) / (q1 - q0); };
  for (const r of range(rows)) {
    const w0 = v0 + r * h, w1 = w0 + h, low = (w0 + w1) / 2 > mouth, lay = (from: number, e0: number, e1: number, y: number): void => {
      const n = Math.max(1, Math.round((Math.max(e0, e1) - from) / 0.5)), w = (Math.max(e0, e1) - from) / n;
      for (const c of range(n + 1)) {
        const s0 = Math.max(from, from + (c - (r % 2) / 2) * w), s1 = from + (c + 1 - (r % 2) / 2) * w, end = (v: number): number => Math.min(s1, e0 + ((e1 - e0) * (v - w0)) / (w1 - w0));
        if (end(w0) - s0 < 0.02 && end(w1) - s0 < 0.02) continue;
        stones.push({ ring: [[s0, w0], [Math.max(s0, end(w0)), w0], [Math.max(s0, end(w1)), w1], [s0, w1]], colour: pick(SETT, mix(c, r, half === 'west' ? 4 : 6)), y: () => y });
      }
    };
    if (low) lay(0, reach(w0) - 0.02, reach(w1) - 0.02, -0.11);
    else { lay(0, lane - 0.02, lane - 0.02, -0.11); lay(lane + 0.2, reach(w0) - 0.02, reach(w1) - 0.02, 0); }
  }
  return flags(P, stones);
}

export function collegeStreetGate(half: Half): RoofPart[] {
  const P = site(half);
  const parts = [
    ...pier(P, [TALL.a, TALL.v], TALL.half, TALL.top, TALL_LOOK, half === 'west' ? 1 : 2), ...LOW.at.flatMap((p, i) => pier(P, p, LOW.half, LOW.top, LOW_LOOK, 10 + i + (half === 'west' ? 0 : 20))), ...SPANS.flatMap((_, i) => span(P, i)),
    ...lowWall(P, BENCH), ...(half === 'west' ? lowWall(P, RETURN) : []), ...bollard(P, BOLLARD), ...planting(P, half), ...paving(P, half),
  ];
  return parts.map((p) => ({ ...p, reach: REACH }));
}
