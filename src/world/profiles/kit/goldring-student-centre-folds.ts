import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at3, FOLD, IRON, TERRACE, valleyAt } from './goldring-student-centre-plan.ts';
import { bar, box, facingE, facingN, facingS, facingW, hull, pane, range, slab, strip, type Front } from './goldring-student-centre-tools.ts';
import { CREAM, WOOD } from './goldring-student-centre-wymilwood.ts';
import { nearOnly } from './near-only.ts';


const PALE = '#b9b8b0', BRONZE = '#4b4239', PANE = '#46524f', DARK = '#35403d', STEEL = '#8f9391', PIPE = '#54483c';
const BOARDS = '#c9b9ac';
const THICK = 0.3, half = FOLD.pitch / 2, rise = FOLD.ridge - FOLD.valley;
const topAt = (v: number): number => { const x = ((v - FOLD.v0) % FOLD.pitch + FOLD.pitch) % FOLD.pitch; return FOLD.valley + rise * (1 - Math.abs(x - half) / half); };
const EAVE = { n: -11.55, s: -14.55, w: -26.95 } as const;

function plane(v0: number, v1: number, u0: number, u1: number, wall: number): RoofPart[] {
  const mid = (v0 + v1) / 2, y = (v: number): number => { const s = (topAt(mid + 0.01) - topAt(mid - 0.01)) / 0.02; return topAt(mid) + s * (v - mid); };
  const plate = (a: number, b: number, up: number, down: number, colour: string): RoofPart => hull([a, b].flatMap((u) => [v0, v1].flatMap((v) => [at3(u, y(v) + up, v), at3(u, y(v) - down, v)])), colour);
  return [plate(u0, u1 - 0.06, 0, THICK - 0.06, PALE), plate(wall - 0.2, u1 - 0.06, -THICK + 0.07, THICK, BOARDS), plate(u1 - 0.08, u1, 0.03, THICK + 0.02, BRONZE), plate(u0 - 0.02, u0 + 0.06, 0.03, THICK, BRONZE)];
}

function gable(F: Front, s0: number, s1: number, sill: number, door?: number): RoofPart[] {
  const m = (s0 + s1) / 2, lo = FOLD.valley - THICK - 0.02, hi = FOLD.ridge - THICK - 0.03, t = 0.02, first = door === undefined ? s0 : s0 + 1.02, third = s0 + (s1 - s0) * 0.34;
  const p = (s: number, y: number, out: number): CrystalPoint => { const q = F.p(s, out); return at3(q[0], y, q[1]); };
  const pane5 = [[first, sill], [s1, sill], [s1, lo], [m, hi], [s0, lo]] as const, bars: RoofPart[] = [];
  const head = (s: number): number => lo + (hi - lo) * (1 - Math.abs(s - m) / (m - s0));
  bars.push(slab(F, first, s1, t, 0.13, sill, sill + 0.1, WOOD), slab(F, s1 - 0.1, s1, t, 0.13, sill, lo + 0.02, WOOD), slab(F, first, first + 0.1, t, 0.13, sill, door === undefined ? lo + 0.02 : head(first) - 0.04, WOOD));
  for (const [a, y0, b, y1] of [[s0, lo, m, hi], [m, hi, s1, lo]] as const) bars.push(hull([t, 0.13].flatMap((o) => [p(a, y0 + 0.02, o), p(b, y1 + 0.02, o), p(b, y1 - 0.1, o), p(a, y0 - 0.1, o)]), WOOD));
  if (door === undefined) bars.push(slab(F, third - 0.05, third + 0.05, t, 0.13, sill, head(third) - 0.03, WOOD), slab(F, s0, third, t, 0.13, sill + 0.6, sill + 0.69, WOOD));
  const parts: RoofPart[] = [{ type: 'crystal', colour: WOOD, glass: PANE, corners: [-0.12, t].flatMap((o) => pane5.map(([s, y]) => p(s, y, o))), bands: [{ from: p(m, sill, t), to: p(m, hi, t), width: 2 * (s1 - s0) }] }];
  if (door !== undefined) parts.push(slab(F, s0, s0 + 1.05, -0.05, 0.09, door, lo, WOOD), strip([pane(F, s0 + 0.03, s0 + 1.02, door + 0.27, door + 2.1, 0.09, [1], DARK), pane(F, s0 + 0.03, s0 + 1.02, door + 2.1, lo, 0.09, [1], DARK)], WOOD, { bar: 0.13, deep: 0.08, out: 0.02 }), slab(F, s0, s0 + 1.05, 0, 0.15, door, door + 0.29, WOOD));
  return [...parts, ...nearOnly([...bars, slab(F, first, s1, 0, 0.12, sill - 0.07, sill, CREAM)])];
}

export function foldedHall(): RoofPart[] {
  const parts: RoofPart[] = [], J = valleyAt(FOLD.jog), cut = FOLD.annesley - 0.05;
  const tips: [number, number][] = [[-31, FOLD.v0], ...range(7).flatMap((k): [number, number][] => [[valleyAt(k), valleyAt(k) + half], [valleyAt(k) + half, valleyAt(k + 1)]]), [valleyAt(7), -2.2]];
  for (const [a, b] of tips) {
    const north = b <= J + 0.01, u1 = north ? EAVE.n : EAVE.s, wall = north ? FOLD.eN : FOLD.eS, stops = a < cut && b > cut ? [a, cut, b] : [a, b];
    for (let i = 0; i + 1 < stops.length; i++) parts.push(...plane(stops[i]!, stops[i + 1]!, stops[i + 1]! <= cut + 0.01 ? FOLD.annesleyE : EAVE.w, u1, wall));
  }
  parts.push(box([FOLD.annesleyE, -31.05, EAVE.n + 0.01, -30.95], topAt(-31) - THICK - 0.02, topAt(-31) + 0.03, BRONZE));
  const N = facingE(FOLD.eN, J), E = facingE(FOLD.eS, FOLD.s), T = TERRACE.high, w = 0.13;
  const post = (F: Front, s: number, y0: number): void => { parts.push(slab(F, s - w, s + w, -0.1, 0.12, y0, FOLD.valley - THICK, CREAM), ...nearOnly([slab(F, s - 0.05, s + 0.05, 0.12, 0.22, y0, FOLD.valley - THICK, PIPE)])); };
  for (const k of range(3)) {
    const s0 = k * FOLD.pitch;
    parts.push(...gable(N, s0 + w, s0 + FOLD.pitch - w, 2.07), slab(N, s0 + w, s0 + FOLD.pitch - w, -0.02, 0.05, 0, 0.15, CREAM), slab(N, s0 + w, s0 + FOLD.pitch - w, -0.02, 0.05, 0.75, 0.84, CREAM), strip([pane(N, s0 + w + 0.03, s0 + FOLD.pitch - w - 0.03, 0.15, 0.75, 0, [1, 1, 1], k === 0 ? '#5a5f5c' : '#8ca497')], '#8d8a80', { bar: 0.08, deep: 0.08, out: 0.03 }));
  }
  for (const k of range(4)) post(N, Math.min(Math.max(k * FOLD.pitch, 0.13), 3 * FOLD.pitch), 0);
  const first = valleyAt(7);
  for (const k of range(4)) { const s0 = FOLD.s - first + k * FOLD.pitch, isDoor = k === 1 || k === 3; parts.push(...gable(E, s0 + w, s0 + FOLD.pitch - w, 1.98, isDoor ? T : undefined)); }
  for (const k of range(5)) post(E, FOLD.s - first + k * FOLD.pitch, T - 0.05);
  parts.push(strip([pane(E, 0.1, FOLD.s - first - w, 1.98, FOLD.valley - THICK, 0.02, [1], PANE)], WOOD, { bar: 0.1, deep: 0.1, out: 0.03 }));
  const G = facingS(FOLD.eS, J);
  parts.push(slab(G, 0, FOLD.eN - FOLD.eS, -0.1, 0.06, 0, FOLD.valley - THICK, CREAM), ...range(3).map((r) => strip(range(4).map((c) => pane(G, 0.55 + c * 0.6, 0.8 + c * 0.6, 2.2 + r * 0.55, 2.45 + r * 0.55, 0.06, [1], DARK)), WOOD, { bar: 0.03, deep: 0.03, out: 0.015 })));
  const W = facingW(FOLD.w, cut + 0.1);
  for (const k of range(6)) { const s0 = valleyAt(k + 1) - cut - 0.1; parts.push(...gable(W, s0 + w, s0 + FOLD.pitch - w, 2.9)); }
  for (const [b, h] of [[[-24, -23.9, -22.2, -19.4], 6.6], [[-24.3, -17.2, -23, -14], 6.4], [[-24.2, -13.6, -23.1, -11.7], 5.9]] as const) parts.push(box(b, 4.6, h, '#c5bfae'));

  const D = facingN(FOLD.eN, FOLD.n), len = FOLD.eN - FOLD.annesleyE;
  parts.push(slab(D, 0, len, -0.1, 0.05, 0, FOLD.wallTop + 0.45, CREAM), slab(D, 2.3, 3.2, 0.03, 0.09, T, T + 2.1, '#7a7f80'), ...nearOnly([slab(D, 2.22, 3.28, 0.03, 0.11, T + 2.1, T + 2.2, '#8d918f'), slab(D, 2.4, 2.44, 0.1, 0.17, T + 0.9, T + 1.1, STEEL)]));
  const { v0, v1, land0, land1, run, risers } = IRON, up = T / risers;
  parts.push(box([land0, v0, land1, v1 - 0.06], T - 0.08, T, STEEL));
  for (const k of range(risers - 1)) parts.push(box([land1 + k * run - 0.06, v0 + 0.05, land1 + (k + 1) * run, v1 - 0.1], k === risers - 2 ? 0 : T - (k + 1) * up - 0.05, T - (k + 1) * up, k === risers - 2 ? '#9c978b' : STEEL));
  const foot = land1 + (risers - 1) * run;
  for (const v of [v0 + 0.03, v1 - 0.1]) {
    parts.push(bar([land1, T - 0.12, v], [foot, 0.1, v], 0.1, STEEL), bar([land1, T + 0.95, v], [foot, 1.1, v], 0.05, STEEL));
    if (v === v0 + 0.03) parts.push(bar([land0, T + 0.95, v], [land1, T + 0.95, v], 0.05, STEEL), ...nearOnly([...[0.25, 0.5, 0.75].map((h) => bar([land0, T + h - 0.03, v], [land1, T + h - 0.03, v], 0.025, STEEL)), ...[0.25, 0.5, 0.75].map((h) => bar([land1, T + h, v], [foot, 0.15 + h, v], 0.025, STEEL)), ...[land0 + 0.03, -15.3, land1].map((u) => bar([u, v === v0 + 0.03 ? 0 : T, v], [u, T + 0.95, v], 0.05, STEEL)), bar([foot, 0, v], [foot, 1.1, v], 0.05, STEEL)]));
  }
  parts.push(...range(8).map((i) => box([land0 - 0.02, v0 + 0.03 + i * 0.15, land0 + 0.04, v0 + 0.14 + i * 0.15], T, T + 1.9, '#8a6444')));
  return parts;
}
