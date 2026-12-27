import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, BACK, BOW, BOW_TOP, GABLE, NE, NICHE, NW, range, RANGE, onRing, ROCK, SE, side, SOUTH, STRING, TURRET, WEST, WING, type AB, type P3, type Side } from './mccorkell-house-plan.ts';
import { arched, bar, brick, BRICK, BRICKWORK, CONE, corbel, course, disc, DOOR, eaves, forward, FRAME, hull, IRON, LEAD, onPlan, outer, PANEL, PEBBLE, pipe, prism, ROCK as ROCKY, ROCK_JOINT, SASHES, SHADE, SLATE_LINE, slab, STONE, TILE, TILE_LINE, TRIM, TRIM_LIGHT, WORN, type Pt } from './mccorkell-house-pieces.ts';
import { archOutline, ringStones, type Face } from './stonework.ts';

const wall = (l: AB, r: AB): Side => side(l, r);
const S_MAIN = wall([SE.a0, SE.b1], [SE.a1, SE.b1]), S_GABLE = wall([SOUTH.a0, SOUTH.b1], [SOUTH.a1, SOUTH.b1]), E_SOUTH = wall([SE.a1, SE.b1], [SE.a1, GABLE.b1]);
export const E_MID = wall([GABLE.wall, GABLE.b1], [GABLE.wall, GABLE.cant]);
const flare = (foot: readonly AB[], y0: number, head: readonly AB[], y1: number, colour: string): RoofPart => hull(colour, ...foot.map(([a, b]): P3 => [a, b, y0]), ...head.map(([a, b]): P3 => [a, b, y1]));

function bases(): RoofPart[] {
  const runs: AB[][] = [
    [[SOUTH.a0, WEST.b1 - 0.1], [SOUTH.a0, SOUTH.b1], [SOUTH.a1, SOUTH.b1], [SOUTH.a1, NICHE], [SE.a0, NICHE], [SE.a0, SE.b1], [SE.a1, SE.b1], [SE.a1, GABLE.b1], [GABLE.wall, GABLE.b1], [GABLE.wall, GABLE.cant], [GABLE.pier, GABLE.p1], [GABLE.pier, GABLE.p0], [6.32, -0.32]],
    [...BOW.slice(0, 5)], [[NE.a1, NE.b1 - 0.1], [NE.a1, NE.b0], [WING.a1, NE.b0], [WING.a1, WING.b0], [WING.a0, WING.b0], [WING.a0, NW.b0], [NW.a0, NW.b0], [NW.a0, BACK.b - 0.65]], [[NW.a0, BACK.b + 0.65], [NW.a0, RANGE.b0], [RANGE.a0, RANGE.b0], [RANGE.a0, WEST.b0 - 0.05]],
  ];
  return runs.flatMap((run, i) => [course(run, -0.2, ROCK, 0.09, ROCKY, { surface: 'rough-stone', mortar: ROCK_JOINT }), course(run, ROCK, ROCK + 0.09, 0.06, WORN), ...(i === 1 ? [] : [course(run, STRING - 0.09, STRING + 0.07, 0.05, STONE)])]);
}

function turret(): RoofPart[] {
  const { a, b, r, foot, top } = TURRET, c: AB = [a, b], N = 13, turn = (41 / 180) * Math.PI + Math.PI / N, ring = (q: number, at: AB = c): AB[] => onRing(q, N, at, turn), body = ring(r), lp = [...body].reverse(), loop: AB[] = [...lp, lp[0]!];
  const faceOf = (i: number): Side => side(body[(i + 1) % N]!, body[i]!), H = 4.03, tip: AB = [5.45, 11.07];
  const y0 = 2.1, y1 = 4.35, ribs = 22, h = (y1 - y0) / ribs, q45: AB = [Math.SQRT1_2, Math.SQRT1_2], reach = (k: number): number => 0.1 + 1.32 * (0.35 * k + 0.65 * k ** 1.7);
  const block = (d: number, half: number, lo: number, hi: number, d0 = d): RoofPart => hull(BRICK, ...[-1, 1].flatMap((j) => ([[-0.3, lo], [d0, lo], [-0.3, hi], [d, hi]] as const).map(([t, y]): P3 => [tip[0] + q45[0] * t - q45[1] * j * half, tip[1] + q45[1] * t + q45[0] * j * half, y])));
  const out = range(15).map((i): [number, number] => { const k = (i + 0.5) / 15; return [2.3 + i * 0.165, Math.min(1.42, 0.12 + 1.62 * k ** 0.92)]; }), arc = (rad: number, k: number): AB[] => range(9).map((i): AB => { const t = ((150 - i * 27.5) / 180) * Math.PI, m: AB = [tip[0] + (a - tip[0]) * k, tip[1] + (b - tip[1]) * k]; return [m[0] + rad * Math.cos(t), m[1] + rad * Math.sin(t)]; });
  const windows = range(N).flatMap((i): RoofPart[] => {
    const q = ((41 + (i + 1) * (360 / N)) % 360 + 360) % 360, want = [41, 41 + 1080 / N, (41 - 1080 / N + 360) % 360].some((d) => Math.abs(((q - d + 540) % 360) - 180) < 3);
    if (!want) return [];
    const S = faceOf(i), L = S.F.length;
    SASHES.add(S.F, 0.03, L - 0.03, 5.78, 7.56, { rail: 6.68, sill: false });
    return nearOnly([bar(S.F, -0.05, L + 0.05, 5.62, 5.78, 0.13, TRIM), bar(S.F, -0.05, L + 0.05, 7.56, 7.68, 0.12, FRAME)]);
  });
  const cone = ring(1.98);
  return [
    prism(body, foot, top + 0.1, TILE), course(loop, foot + 0.3, top - 0.25, 0.012, TILE, { surface: 'fishscale', mortar: TILE_LINE, depth: 0.1, closed: false }),
    ...out.map(([y, rad], i): RoofPart => ({ type: 'wallCourse', path: arc(rad, (i + 1) / 15).map(([p, q]) => ab(p, q)), y, height: (i === 14 ? foot : y + 0.165) - y + 0.002, depth: 0.2, colour: BRICK, ...BRICKWORK })), hull(SHADE, ...arc(0.05, 0).map(([p, q]): P3 => [p, q, 2.2]), ...arc(1.22, 1).map(([p, q]): P3 => [p, q, 4.25]), ...arc(1.22, 1).map(([p, q]): P3 => [p, q, foot])),
    block(reach(1) - 0.05, 0.19, y0, y1, 0.05), block(1.44, 0.215, y1 - 0.02, foot), ...nearOnly(range(ribs).map((i) => block(reach((i + 1) / ribs), 0.215, y0 + i * h, y0 + (i + 0.62) * h))),
    prism(ring(r + 0.02), foot - 0.05, foot + 0.3, TRIM), prism(ring(r + 0.1), foot + 0.04, foot + 0.24, TRIM), ...nearOnly([prism(ring(r + 0.15), foot + 0.14, foot + 0.24, TRIM_LIGHT), prism(ring(r + 0.05), foot + 0.3, foot + 0.35, TRIM_LIGHT)]),
    prism(ring(r + 0.06), top - 0.28, top, TRIM), prism(ring(1.86), top - 0.05, top + 0.14, TRIM), ...nearOnly([prism(ring(1.74), top - 0.18, top - 0.05, TRIM_LIGHT)]),
    hull(CONE, ...cone.map(([p, q]): P3 => [p, q, top + 0.12]), ...ring(1.9).map(([p, q]): P3 => [p, q, top + 0.06]), ...ring(1.36).map(([p, q]): P3 => [p, q, top + 0.12 + H * 0.24]), ...ring(0.82).map(([p, q]): P3 => [p, q, top + 0.12 + H * 0.52]), [a, b, top + H + 0.05]),
    { type: 'scoreLines', faces: range(N).map((i) => { const S = side(cone[(i + 1) % N]!, cone[i]!).F, L = S.length; return [S.at3(0, 0, top + 0.12), S.at3(L, 0, top + 0.12), S.at3(L / 2 + 0.03, -1.9, top + H - 0.1), S.at3(L / 2 - 0.03, -1.9, top + H - 0.1)]; }), dir: 'courses', pitch: 0.17, width: 0.022, out: 0.03, colour: TILE_LINE },
    hull(TRIM, ...onRing(0.13, 8, c).flatMap(([p, q]): P3[] => [[p, q, 11.95]]), ...onRing(0.045, 8, c).flatMap(([p, q]): P3[] => [[p, q, 12.45], [p, q, 13.05]])),
    ...nearOnly([hull(TRIM, ...onRing(0.1, 8, c).flatMap(([p, q]): P3[] => [[p, q, 12.36], [p, q, 12.5]])), hull(IRON, [a - 0.03, b - 0.24, 12.72], [a + 0.03, b - 0.24, 12.72], [a - 0.03, b + 0.24, 12.72], [a + 0.03, b + 0.24, 12.72], [a - 0.03, b - 0.24, 12.79], [a + 0.03, b - 0.24, 12.79], [a - 0.03, b + 0.24, 12.79], [a + 0.03, b + 0.24, 12.79])]),
    ...windows,
  ];
}

function south(): RoofPart[] {
  const F = S_MAIN.F, s = S_MAIN.s, low = 5.75, tops = [[-0.15, 0.8, 7.37], [1.05, 0.9, 7.53], [2.26, 0.8, 7.39]] as const;
  const B: AB[] = [[-0.45, SE.b1], [0.1, 11.72], [1.93, 11.72], [2.48, SE.b1]], back = (p: AB[], d = 0.2): AB[] => [...p, [p.at(-1)![0], SE.b1 - d], [p[0]![0], SE.b1 - d]], grow = (d: number): AB[] => [[-0.45 - d, SE.b1], [0.1 - d * 0.5, 11.72 + d], [1.93 + d * 0.5, 11.72 + d], [2.48 + d, SE.b1]];
  for (const [l, r] of [[B[1]!, B[2]!], [B[0]!, B[1]!], [B[2]!, B[3]!]] as const) { const W = side(l, r), L = W.F.length; SASHES.add(W.F, 0.05, L - 0.05, 2.1, 4.25, { lights: 1, transom: 3.6, lead: true, sill: false }); }
  const roof = [[0.36, 4.72], [0.2, 4.84], [-0.08, 5.1], [-0.36, 5.5]] as const, foot = 5.52;
  for (const [l, r] of [[0.07, 0.81], [1.42, 2.22]] as const) SASHES.add(forward(F, 0.07), s(l), s(r), 0.32, 1.08, { sill: false });
  return [
    ...tops.flatMap(([a, w, crown]) => arched(F, s(a), w, low, crown)),
    ...nearOnly([bar(F, s(-0.86), s(2.8), low - 0.17, low, 0.1, WORN), bar(F, s(SE.a0), s(-1.02), 6.77, 6.9, 0.05, BRICK), bar(F, s(3.12), s(4.1), 6.77, 6.9, 0.05, BRICK), ...tops.flatMap(([a, w, crown]) => ringStones(F, s(a), w + 0.48, crown - w / 2, SHADE, { deep: 0.08, out: 0.07, k: 10 })), bar(F, s(SE.a0), s(4.4), 5.28, 5.38, 0.045, BRICK)]),
    prism(back(B), 1.72, 4.62, FRAME), prism(back(grow(0.08)), 1.72, 2.1, STONE), prism(back(grow(0.12)), 2.02, 2.1, WORN), flare(back([[0.35, SE.b1], [0.7, 11.3], [1.35, 11.3], [1.7, SE.b1]]), 1.14, back(grow(0.04)), 1.74, STONE), prism(back(grow(0.1)), 4.3, 4.5, TRIM), prism(back(grow(0.2)), 4.48, 4.62, TRIM), prism(back(grow(0.34)), 4.6, 4.74, TRIM),
    ...roof.slice(1).map((q, i) => flare(back(grow(roof[i]![0])), roof[i]![1], back(grow(q[0])), q[1], LEAD)), ...nearOnly([bar(F, s(0.45), s(1.6), foot - 0.06, foot + 0.05, 0.06, TRIM)]),
    ...nearOnly([bar(F, s(-0.28), s(2.4), 1.1, 1.36, 0.12, WORN), bar(F, s(4.68), s(4.92), 0.98, 1.16, 0.22, '#7b2d26')]),
  ];
}

function southGable(): RoofPart[] {
  const F = S_GABLE.F, s = S_GABLE.s, L = F.length, B: AB[] = [[-9.5, SOUTH.b1], [-9.08, 12.27], [-4.62, 12.27], [-3.95, SOUTH.b1]], ring = (d: number): AB[] => [...outer(B, d), [-3.95, SOUTH.b1 - 0.2], [-9.5, SOUTH.b1 - 0.2]], C = side(B[1]!, B[2]!), HANG = '#84503f';
  for (const [l, r] of [[-8.98, -7.35], [-6.35, -4.72]] as const) SASHES.add(C.F, C.s(l), C.s(r), 5.62, 7.4, { lights: 2, rail: 6.5, sill: false });
  for (const [l, r] of [[B[0]!, B[1]!], [B[2]!, B[3]!]] as const) { const W = side(l, r).F; SASHES.add(W, 0.06, W.length - 0.06, 5.62, 7.4, { rail: 6.5, sill: false }); }
  for (const i of range(3)) SASHES.add(F, s(-8.09) + i * 1.22, s(-8.09) + i * 1.22 + 1.05, 1.98, 4.4, { transom: 3.55, sill: false, colour: STONE });
  const c = s(-6.3), w = 3.02;
  return [
    ...[0, 1].map((i) => bar(F, s(-8.09) + 1.05 + i * 1.22, s(-8.09) + 1.22 + i * 1.22, 1.98, 4.4, 0.09, STONE)), bar(F, s(-8.29), s(-4.4), 4.4, 4.64, 0.07, STONE), bar(F, s(-8.25), s(-4.44), 1.82, 1.98, 0.14, WORN), ...nearOnly([-8.19, -4.52].map((a) => bar(F, s(a) - 0.1, s(a) + 0.08, 1.98, 4.4, 0.06, STONE))),
    prism(ring(0), 4.95, 8.05, BRICK), course(B, 5.0, 5.5, 0.012, HANG, { surface: 'fishscale', mortar: TILE_LINE, depth: 0.1 }), course([[-7.25, 12.27], [-6.45, 12.27]], 5.5, 7.45, 0.012, HANG, { surface: 'fishscale', mortar: TILE_LINE, depth: 0.1 }), prism(ring(0.09), 5.48, 5.6, FRAME), prism(ring(0.07), 7.4, 7.55, FRAME),
    prism(ring(0.12), 4.72, 4.98, TRIM), ...nearOnly([prism(ring(0.17), 4.86, 4.96, TRIM_LIGHT)]), flare([...B, [-3.95, SOUTH.b1 - 0.2], [-9.5, SOUTH.b1 - 0.2]].map(([a, b]): AB => [a, b > SOUTH.b1 + 0.1 ? SOUTH.b1 + 0.03 : b]), 4.5, ring(0.02), 4.74, '#7d6a58'),
    ...[-9.3, -3.78].flatMap((a) => corbel(F, s(a), 3.95, 4.74, 0.22, 0.22, 0.12)), ...nearOnly([F.solid(disc(s(-9.05), 2.25, 0.17, 10).map(([u, y]) => [u, 2.25 + (y - 2.25) * 0.7]), 0, 0.04, '#3f2c26')]),
    { ...F.solid(archOutline(c, 0.05, w, 0.86, 0.3, 8), -0.05, 0.12, FRAME), glass: '#2b3134', bands: [-1, 0, 1].map((k) => ({ from: F.at3(c + k * 0.98, 0.12, 0.14), to: F.at3(c + k * 0.98, 0.12, k ? 0.93 : 1.08), width: 0.84 })) }, ...nearOnly(ringStones(F, c, w, 0.86, WORN, { deep: 0.24, out: 0.13, k: 9, rise: 0.3 })),
    ...pipe(F, 0.12, 0.1, 7.9), ...pipe(F, L - 0.1, 0.1, 7.9),
    ...(() => { const N = side([SOUTH.a1, NICHE], [SE.a0, NICHE]), G = N.F; SASHES.add(G, 0.32, 0.86, 3.2, 4.35, { rail: 3.78 }); return [bar(G, 0, G.length, 7.55, 7.75, 0.35, TRIM)]; })(),
  ];
}

function east(): RoofPart[] {
  const F = E_MID.F, s = E_MID.s, G = E_SOUTH.F, q = E_SOUTH.s, a = GABLE.wall;
  SASHES.add(G, q(9.8), q(9.05), 1.95, 4.05, { rail: 3, head: 0.24 }); SASHES.add(G, q(8.1), q(7.24), 1.95, 4.05, { rail: 3, head: 0.24 });
  SASHES.add(F, s(3.1), s(2.28), 5.88, 7.5, { rail: 6.73 }); SASHES.add(F, s(3.15), s(2.3), 2.36, 4.06, { rail: 3.2, head: 0.2 });
  const B: AB[] = [[a, 6.41], [6.84, 5.69], [6.84, 4.41], [a, 3.67]], solid = (d: number): AB[] => [[a - 0.2, 6.41 + d], [a, 6.41 + d], [6.84 + d, 5.69 + d * 0.5], [6.84 + d, 4.41 - d * 0.5], [a, 3.67 - d], [a - 0.2, 3.67 - d]];
  for (const [l, r, n] of [[B[0]!, B[1]!, 1], [B[1]!, B[2]!, 2], [B[2]!, B[3]!, 1]] as const) { const W = side(l, r), L = W.F.length; SASHES.add(W.F, 0.05, L - 0.05, 5.84, 7.6, { lights: n, transom: 6.86, lead: true, sill: false }); }
  const C = side([GABLE.pier, GABLE.p0], [...GABLE.end]), c = (b: number): number => ((GABLE.p0 - b) / (GABLE.p0 - GABLE.end[1])) * C.F.length;
  SASHES.add(C.F, c(-0.4), c(-1.22), 5.8, 7.5, { rail: 6.65, head: 0.18 });
  return [
    prism(solid(0), 5.6, 7.75, FRAME), prism(solid(0.07), 5.55, 5.8, TRIM), prism(solid(0.06), 7.6, 7.76, TRIM),
    ...corbel(F, s(6.55), 6.3, 7.74, 0.4), ...corbel(F, s(3.44), 6.35, 7.74, 0.36, 0.26),
    ...corbel(side([GABLE.pier, GABLE.p1], [GABLE.pier, GABLE.p0]).F, 0.12, 6.4, 7.74, 0.08, 0.2, 0.25),
    ...recess(),
  ];
}
function recess(): RoofPart[] {
  const E = side([NE.a0 + 0.26, GABLE.end[1]], [NE.a0 + 0.26, NE.b1]), S = side([NE.a0 + 0.26, NE.b1 + 0.02], [8.6, NE.b1 + 0.02]);
  SASHES.add(E.F, E.s(-2.35), E.s(-3.49), 6.08, 7.12, { lights: 2 }); SASHES.add(S.F, S.s(6.65), S.s(8.3), 5.9, 7.12, { lights: 3, head: 0.2 });
  return [brick(E.F, [[0, 0], [E.F.length, 0]], BOW_TOP - 0.2, 7.85, 0.35), ...corbel(E.F, 0.12, 6.4, 7.7, 0.3, 0.2, 0.25)];
}

function bow(): RoofPart[] {
  const path = BOW.slice(0, 6), W = path.slice(1).map((q, i) => side(path[i]!, q)), roof = path.slice(0, 5);
  const wide = [[1, 0.24, 0.12], [2, 0.13, 0.13], [3, 0.13, 0.13]] as const, PIER = '#94877b';
  for (const [i, u, v] of wide) { const F = W[i]!.F; SASHES.add(forward(F, 0.04), u, F.length - v, 1.98, 4.38, { lights: 1, transom: 3.6, colour: PIER, sill: false }); }
  return [
    course(path, ROCK + 0.09, 1.86, 0.03, BRICK, BRICKWORK), course(path, 1.86, 1.98, 0.13, WORN), course(path, 1.98, 4.72, 0.025, BRICK, BRICKWORK), course(path.slice(1, 5), 1.98, 4.46, 0.045, PIER, { surface: 'stone', mortar: '#7a6d62' }), course(path.slice(1, 5), 4.4, 4.7, 0.09, PIER), ...nearOnly([1, 2, 3, 4].map((i) => { const [a, b] = path[i]!; return slab(a - 0.09, b - 0.09, a + 0.09, b + 0.09, 1.98, 4.42, PIER); })), course(path, 4.78, 4.9, 0.09, WORN), course(path, 4.7, 5.4, 0.04, BRICK, BRICKWORK), course(path, 5.32, 5.62, 0.16, TRIM), ...nearOnly([course(path, 5.5, 5.58, 0.2, TRIM_LIGHT)]),
    hull(LEAD, ...roof.map(([a, b]): P3 => [a, b, 5.5]), [9.3, -4.05, 5.5], [6.1, -4.05, 5.5], [6.1, -4.05, 5.92], [8.6, -4.05, 5.92], [6.1, -1.5, 5.8]),
  ];
}

function northEast(): RoofPart[] {
  const S = side([NE.a1, NE.b1], [NE.a1, NE.b0]), F = S.F, s = S.s, x = 9.82, B: AB[] = [[NE.a1, -5.15], [x, -5.75], [x, -7.4], [NE.a1, -8.05]], solid = (d: number): AB[] => [[9.1, -5.15 + d], [NE.a1, -5.15 + d], [x + d, -5.75 + d * 0.5], [x + d, -7.4 - d * 0.5], [NE.a1, -8.05 - d], [9.1, -8.05 - d]];
  const sides = [[B[0]!, B[1]!, 1], [B[1]!, B[2]!, 3], [B[2]!, B[3]!, 1]] as const;
  for (const [l, r, n] of sides) { const W = side(l, r), L = W.F.length; SASHES.add(W.F, 0.06, L - 0.06, 5.82, 7.1, { lights: n, transom: 6.72, sill: false }); }
  SASHES.add(F, s(-6), s(-7.35), 2.38, 4.36, { lights: 2, transom: 3.6, head: 0.24 });
  const E = side([WING.a1, NE.b0], [WING.a1, WING.b0]); SASHES.add(E.F, E.s(-10.3), E.s(-11.1), 2.4, 4.1, { rail: 3.25, head: 0.22 }); SASHES.add(E.F, E.s(-10.3), E.s(-11.1), 5.6, 6.95, { rail: 6.3, head: 0.18 });
  return [
    prism(solid(0), 5.05, 8.05, FRAME), prism(solid(0.08), 5.0, 5.14, TRIM), prism(solid(0.1), 5.7, 5.8, TRIM), prism(solid(0.08), 7.12, 7.22, TRIM), prism(solid(0.12), 7.86, 8.1, TRIM),
    ...nearOnly(sides.flatMap(([l, r]) => { const W = side(l, r), L = W.F.length; return [bar(W.F, 0.1, L - 0.1, 5.2, 5.64, 0.025, PANEL), bar(W.F, 0.1, L - 0.1, 7.28, 7.8, 0.025, PANEL)]; })),
    ...[-4.9, -8.32].flatMap((b): RoofPart[] => [hull(TRIM, ...[-0.09, 0.09].flatMap((d): P3[] => [[9.3, b + d, 7.0], [9.45, b + d, 7.0], [10.3, b + d, 8.05], [9.3, b + d, 8.3], [10.3, b + d, 8.3]]))]), ...pipe(F, s(-5.08) - 0.02, 1.2, 7.7),
  ];
}

function rest(): RoofPart[] {
  const N = side([NE.a0, NW.b0], [NW.a0, NW.b0]), n = N.s, NN = side([WING.a1, WING.b0], [WING.a0, WING.b0]), W1 = side([NW.a0, NW.b0], [NW.a0, RANGE.b0]), R = side([RANGE.a0, RANGE.b0], [RANGE.a0, WEST.b0]);
  const pair = (F: Face, s: number, w: number, up: number | null = 5.2, h = 1.6): void => { SASHES.add(F, s - w / 2, s + w / 2, 2.2, 3.95, { rail: 3.08, head: 0.2 }); if (up) SASHES.add(F, s - w / 2, s + w / 2, up, up + h, { rail: up + h / 2, head: 0.18 }); };
  pair(N.F, n(1.8), 0.95); pair(N.F, n(-1), 0.95); pair(N.F, n(-3.5), 0.95, 5.2, 1.45); pair(N.F, n(-6), 0.95, 4.75, 1.25); SASHES.add(N.F, n(-2.5), n(-1.6), 8.1, 9.35, { rail: 8.72, sill: true });
  pair(NN.F, NN.s(7.4), 0.95, 5.3, 1.5); pair(NN.F, NN.s(5.3), 0.95, 5.3, 1.5);
  pair(W1.F, W1.s(-6.7), 0.95, null); SASHES.add(W1.F, W1.s(-5), W1.s(-4.2), 2.5, 3.95, { rail: 3.2, head: 0.2 });
  for (const b of [-0.75, 0.95]) SASHES.add(R.F, R.s(b), R.s(b + 0.98), 2.3, 4.3, { rail: 3.3, head: 0.22 });
  SASHES.add(R.F, R.s(-0.75), R.s(0.05), 5.75, 6.95, { rail: 6.35, head: 0.16 }); SASHES.add(R.F, R.s(1.1), R.s(1.9), 5.75, 6.95, { rail: 6.35, head: 0.16 }); SASHES.add(forward(R.F, 0.07), R.s(-0.6), R.s(0.5), 0.32, 0.98, { sill: false });
  const door = (F: Face, s: number, y: number, w: number): RoofPart[] => [bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y, y + 2.55, 0.08, FRAME), bar(F, s - w / 2, s + w / 2, y + 0.02, y + 2.1, 0.11, DOOR), { ...bar(F, s - w / 2, s + w / 2, y + 2.17, y + 2.5, 0.1, FRAME), glass: '#2b3134', bands: [{ from: F.at3(s - w / 2 + 0.05, 0.1, y + 2.335), to: F.at3(s + w / 2 - 0.05, 0.1, y + 2.335), width: 0.24 }] }, ...nearOnly([...[0.35, 1.25].map((v) => bar(F, s - w / 2 + 0.14, s + w / 2 - 0.14, y + v - 0.12, y + v + 0.62, 0.125, FRAME)), F.solid(disc(s + w / 2 - 0.1, y + 1.02, 0.035), 0.1, 0.17, '#a08a4c'), bar(F, s - w / 2 - 0.25, s + w / 2 + 0.25, y + 2.56, y + 2.78, 0.05, STONE)])];
  const patio = W1.F, u = W1.s(BACK.b);
  return [...door(patio, u, BACK.top, 1), hull(TRIM, ...[u - 0.75, u + 0.75].flatMap((v): P3[] => [onPlan(patio, v, 0, 3.15), onPlan(patio, v, 0, 3.45), onPlan(patio, v, 0.75, 3.12), onPlan(patio, v, 0.75, 3.05)])),
    ...nearOnly([bar(patio, u + 0.85, u + 1.02, 2.3, 2.55, 0.16, '#c9c2ae')])];
}
export const walls = (): RoofPart[] => [...bases(), ...turret(), ...south(), ...southGable(), ...east(), ...bow(), ...northEast(), ...rest()];
void ab; void eaves; void slab; void PEBBLE; void SLATE_LINE; export type { Pt };
