import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, range, side, SOUTH, WEST, WPORCH, type AB, type P3 } from './mccorkell-house-plan.ts';
import { bar, BRICK, BRICKWORK, course, disc, DOOR, FRAME, GLASS, hull, SASHES, SHADE, slab, STEP, STONE, TILE_LINE, TRIM, TRIM_LIGHT, WORN, type Pt } from './mccorkell-house-pieces.ts';
import { archOutline, ringStones } from './stonework.ts';

const { floor: Y, wall: T, cap: CAP, beam: BEAM_Y, tiles, piers, s0, s1, b: SB, tread, risers, door: D } = WPORCH, { a0: A, b0: N, b1: S } = WEST, back = SOUTH.a0, rise = Y / risers, CREAM = '#a99c8a';
const W = side([A, N], [A, S]), F = W.F, w = W.s;

function porch(): RoofPart[] {
  const arches = [[4.52, 2.05], [8.0, 1.95]] as const, inner = (a: number): AB[] => [[a, S], [a, N + 0.02]];
  const pier = ([p, q]: readonly [number, number]): RoofPart[] => { const ring: AB[] = [[A, p], [A, q], [A + T, q], [A + T, p], [A, p]]; return [{ type: 'wallCourse', path: ring.map(([a, b]) => ab(a, b)), y: CAP, height: BEAM_Y - 0.28 - CAP, depth: T / 2 - 0.02, colour: BRICK, ...BRICKWORK }, slab(A - 0.05, p - 0.05, A + T + 0.05, q + 0.05, BEAM_Y - 0.28, BEAM_Y - 0.12, STONE), slab(A - 0.1, p - 0.1, A + T + 0.08, q + 0.1, BEAM_Y - 0.14, BEAM_Y + 0.02, WORN)]; };
  return [
    course([[A + 0.4, N], [A, N], [A, S]], -0.2, CAP - 0.16, 0, BRICK, { ...BRICKWORK, depth: T }), course(inner(A + T), Y, CAP - 0.16, 0, BRICK, { ...BRICKWORK, depth: 0.05 }), slab(A - 0.06, N - 0.06, A + T + 0.05, S + 0.02, CAP - 0.16, CAP, WORN), slab(A + T, S - 0.42, s0 - 0.02, S, -0.2, CAP - 0.16, BRICK), slab(A, S - 0.44, s0, S + 0.02, CAP - 0.16, CAP, WORN),
    slab(A + 0.2, N, back + 0.02, SB, Y - 0.12, Y, STEP), ...nearOnly(range(14).map((i) => { const a = A + T + 0.05 + (i * (back - A - T - 0.05)) / 14; return slab(a, N + 0.02, a + 0.014, SB, Y - 0.02, Y + 0.004, SHADE); })),
    ...piers.flatMap(pier), ...nearOnly([...piers.slice(1).map(([p, q]) => bar(F, w((p + q) / 2) - 0.02, w((p + q) / 2) + 0.02, CAP, BEAM_Y - 0.3, 0.006, SHADE)), ...[3.05, 6.0, 6.7, 9.3].map((b) => bar(F, w(b) - 0.02, w(b) + 0.02, 0, CAP - 0.16, 0.05, SHADE))]),
    ...arches.flatMap(([c, d]): RoofPart[] => [F.solid(archOutline(w(c), -0.1, d, 0.18, 0.78, 10), -0.05, 0.012, '#241d19'), ...nearOnly([...ringStones(F, w(c), d, 0.18, SHADE, { deep: 0.22, out: 0.03, k: 12, rise: 0.78 }), ...lattice(w(c), d)])]),
    course([[A, N], [A, S], [back, S]], BEAM_Y, tiles - 0.1, 0.03, TRIM, { depth: T + 0.06 }), course([[A, N], [A, S], [back, S]], tiles - 0.14, tiles + 0.02, 0.12, '#444c49', { depth: 0.3 }), ...nearOnly([course([[A, N], [A, S], [back, S]], tiles - 0.05, tiles + 0.01, 0.17, TRIM_LIGHT, { depth: 0.3 })]), slab(A + 0.1, N, back + 0.02, S - 0.1, BEAM_Y + 0.02, BEAM_Y + 0.12, CREAM),
  ];
}
function lattice(c: number, d: number): RoofPart[] {
  const r = (s: number): number => 0.18 + 0.78 * Math.sqrt(Math.max(0, 1 - (s / (d / 2)) ** 2)), out: RoofPart[] = [];
  for (const k of [-1, 1]) for (let u = -d; u < d; u += 0.17) {
    let y0 = -1, y1 = -1; for (let y = 0; y < 0.96; y += 0.03) { const x = u + k * y; if (Math.abs(x) < d / 2 - 0.02 && y < r(x) - 0.02) { if (y0 < 0) y0 = y; y1 = y; } }
    if (y1 - y0 > 0.12) out.push(F.solid([[c + u + k * y0 - 0.02, y0], [c + u + k * y0 + 0.02, y0], [c + u + k * y1 + 0.02, y1], [c + u + k * y1 - 0.02, y1]], 0.01, k > 0 ? 0.03 : 0.024, '#5a4438'));
  }
  return out;
}
function above(): RoofPart[] {
  const HANG = '#84503f', top = 7.5, G = side([A, S], [back, S]).F;
  for (const b of [4.05, 7.8]) SASHES.add(F, w(b), w(b + 0.95), 5.65, 7.25, { rail: 6.45 });
  return [
    hull(BRICK, ...([[A + 0.02, N], [A + 0.02, S - 0.02], [back + 0.1, S - 0.02], [back + 0.1, N]] as AB[]).flatMap(([a, b]): P3[] => [[a, b, tiles - 0.05], [a, b, top + 0.05]])),
    course([[A, N], [A, S], [back, S]], tiles, top, 0.0, HANG, { surface: 'fishscale', mortar: TILE_LINE, depth: 0.12 }), course([[-10.38, N], [A, N]], tiles - 0.4, top, 0, BRICK, { ...BRICKWORK, depth: 0.12 }),
    ...nearOnly([bar(F, 0, F.length, tiles, tiles + 0.1, 0.05, HANG), bar(G, 0, G.length, tiles, tiles + 0.1, 0.05, HANG)]),
  ];
}
function steps(): RoofPart[] {
  const foot = SB + tread * (risers - 1), scroll = [[S - 0.05, CAP], [S + 0.12, 1.98], [S + 0.32, 1.66], [S + 0.62, 1.42], [S + 1.05, 1.32]] as const;
  const strip = (a0: number, a1: number, lo: (i: number) => number, hi: (i: number) => number, colour: string): RoofPart[] => scroll.slice(1).map((q, i) => { const p = scroll[i]!; return hull(colour, ...[a0, a1].flatMap((a): P3[] => [[a, p[0], lo(i)], [a, p[0], hi(i)], [a, q[0], lo(i + 1)], [a, q[0], hi(i + 1)]])); });
  return [
    ...range(risers - 1).flatMap((i) => [slab(s0, SB + tread * i - 0.02, s1 + 0.04, SB + tread * (i + 1), Y - rise * (i + 1) - 0.06, Y - rise * (i + 1), STEP), slab(s0, SB + tread * i - 0.03, s1 + 0.04, SB + tread * (i + 1) - 0.04, i ? -0.1 : 0, Y - rise * (i + 1) - 0.05, '#3f2722')]),
    ...nearOnly(range(risers).map((i) => slab(s0 + 0.01, SB + tread * i - 0.035, s1 + 0.03, SB + tread * i + 0.004, Y - rise * i - 0.045, Y - rise * i + 0.003, '#6b4038'))),
    ...strip(A + 0.04, s0 - 0.02, () => -0.15, (i) => scroll[i]![1] - 0.12, BRICK), ...strip(A - 0.03, s0, (i) => scroll[i]![1] - 0.14, (i) => scroll[i]![1], WORN),
    slab(A - 0.06, S + 1.0, s0 + 0.02, foot + 0.08, -0.15, 1.16, STONE), slab(A - 0.12, S + 0.95, s0 + 0.06, foot + 0.14, 1.14, 1.34, WORN),
    ...nearOnly([hull('#1f2123', ...[[SB, Y + 0.9], [foot + 0.1, rise * 0.6 + 0.9]].flatMap(([b, y]) => [0, 0.04].flatMap((d): P3[] => [[s1 - 0.09 + d, b!, y!], [s1 - 0.09 + d, b!, y! + 0.04]])))]),
  ];
}
function inside(): RoofPart[] {
  const B = side([back, N], [back, S]), G = B.F, s = B.s, c = s(D), o = s(8.15), oval = (r: number): Pt[] => disc(o, 0, r, 14).map(([u, y]) => [u, 3.55 + y * 0.66]);
  for (const k of [-1, 1]) SASHES.add(G, c + (k < 0 ? -0.95 : 0.55), c + (k < 0 ? -0.55 : 0.95), Y + 0.85, 3.65, { sill: false });
  SASHES.add(G, c - 0.95, c + 0.95, 3.72, 4.14, { lights: 3, sill: false });
  return [
    bar(G, c - 1.05, c + 1.05, Y, 4.24, 0.04, FRAME), bar(G, c - 0.48, c + 0.48, Y, 3.62, 0.08, DOOR), ...nearOnly([...range(5).map((i) => bar(G, c - 0.38, c + 0.38, Y + 0.14 + i * 0.24, Y + 0.32 + i * 0.24, 0.1, FRAME)), bar(G, c - 0.28, c + 0.28, 3.0, 3.35, 0.1, '#a58d5a'), G.solid(disc(c - 0.4, Y + 1.0, 0.035), 0.05, 0.16, '#a08a4c')]),
    { ...G.solid(oval(0.56), -0.02, 0.05, FRAME), glass: GLASS, bands: [{ from: G.at3(o - 0.45, 0.05, 3.55), to: G.at3(o + 0.45, 0.05, 3.55), width: 0.52 }] }, ...nearOnly([...range(14).map((i) => { const p = oval(0.56), q = oval(0.72); return G.solid([p[i]!, p[(i + 1) % 14]!, q[(i + 1) % 14]!, q[i]!], 0, 0.045, SHADE); }), bar(G, c + 1.25, c + 1.55, 3.3, 3.45, 0.04, '#dcdad2'), bar(G, c + 1.2, c + 1.45, 2.75, 3.15, 0.14, '#4a3d33')]),
  ];
}
export const west = (): RoofPart[] => [...porch(), ...above(), ...steps(), ...inside()];
