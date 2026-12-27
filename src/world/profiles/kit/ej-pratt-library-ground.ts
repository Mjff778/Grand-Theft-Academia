import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { bar, bench, box, bush, chance, crown, flat, hull, IRON, LEAF, pebbles, PAVING, quad, rail, RAIL, sheet, wall, WOOD } from './ej-pratt-library-pieces.ts';
import { at3, BOX, CORE, DOOR, edges, FALL, HIDDEN, PERGOLA, POOL, RAMP, range, rect, ROCKS, SEAT, SEATS, STAIR, STATIONS, TERRACE, TREADS, type UV } from './ej-pratt-library-plan.ts';
import { nearOnly } from './near-only.ts';

const SOIL = '#4d4335', KERB = '#a6a195', STEP = '#a19c90', NOSE = '#7f7a70';

const foliage = (faces: FleckFace[], density: number, size: number, colours: string[]): RoofPart => ({ type: 'flecks', faces, density, size, colours, out: 0.004 });
const GREENS = ['#56692f', '#4a5c2b', '#647838', '#3f5028'];

function steps(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], u0 = DOOR.mid - STAIR.half, u1 = DOOR.mid + STAIR.half, y = STAIR.top;
  parts.push(box(u0, STAIR.edge, u1, BOX.n - 0.02, 0, y, STEP), box(DOOR.u0 + 0.02, BOX.n - 0.05, DOOR.u1 - 0.02, CORE.n - 0.02, 0, y, STEP));
  TREADS.forEach(({ v, top }) => { parts.push(box(u0, v, u1, v + STAIR.run + 0.15, 0, top, STEP)); });
  for (const [v, top] of [[STAIR.edge, y], ...TREADS.map((t) => [t.v, t.top])] as const) fine.push(box(u0 - 0.004, v - 0.012, u1 + 0.004, v + 0.05, top - STAIR.rise, top - STAIR.rise + 0.05, '#57534b'), box(u0 - 0.004, v - 0.015, u1 + 0.004, v + 0.02, top - 0.03, top + 0.003, NOSE));
  const down = (u: number): CrystalPoint[] => [at3(u, y, STAIR.edge + 0.1), at3(u, STAIR.rise * 0.6, STAIR.edge - 5 * STAIR.run + 0.12)];
  for (const u of [u0 + 0.07, u1 - 0.07]) parts.push(...rail(u < DOOR.mid ? [at3(u, y, BOX.n - 0.12), ...down(u)] : down(u), 0.92, RAIL, { gap: 0.36, half: 0.022 }));
  parts.push(...rail([at3(DOOR.mid, y, STAIR.edge + 0.12), at3(DOOR.mid, STAIR.rise * 0.6, STAIR.edge - 5 * STAIR.run + 0.12)], 0.92, '#8d9391', { gap: 0.95 }));
  return [...parts, ...nearOnly(fine)];
}

function ramp(): RoofPart[] {
  const parts: RoofPart[] = [], h = RAMP.half, d = '#4f4d48';
  STATIONS.slice(1).forEach((b, i) => { const a = STATIONS[i]!; parts.push(hull([a, b].flatMap((s) => edges(s, h).flatMap(([u, v]) => [at3(u, 0, v), at3(u, s.y, v)])), PAVING)); });
  const line = (k: 0 | 1, from: number): CrystalPoint[] => STATIONS.slice(from).map((s) => { const [u, v] = edges(s, h - 0.05)[k]; return at3(u, s.y, v); });
  parts.push(...rail(line(0, 0), 0.92, d, { lower: [0.5], gap: 1.2 }), ...rail(line(1, 1), 0.92, d, { lower: [0.5], gap: 1.4 }));
  return parts;
}

function frontBeds(): RoofPart[] {
  const parts: RoofPart[] = [], u0 = DOOR.mid - STAIR.half, r = RAMP.r - RAMP.half - 0.05;
  parts.push(flat([...range(11).map((i): UV => { const q = (Math.PI * i) / 10; return [RAMP.u + r * Math.sin(q), RAMP.v + r * Math.cos(q)]; }), [6.7, RAMP.v - r], [6.7, RAMP.v + r]], 0, 0.1, SOIL));
  const yews: UV[] = [[7.6, -21.6], [7.7, -23.2], [7.8, -24.5], [9, -20.9], [9.1, -22.5], [9.3, -24.2], [10.5, -21.7], [10.7, -23.3]];
  parts.push(...yews.map(([u, v], i) => bush(u, v, 0.06, 0.8 + chance(i) * 0.2, 0.7 + chance(i, 2) * 0.4, i, LEAF[i % 2]!)));
  parts.push(foliage(yews.flatMap(([u, v], i) => crown(u, v, 0.95, 0.3, 1.45 + chance(i, 3) * 0.3, 3, i)), 19, 0.27, ['#3d4c29', '#48592f', '#55673a', '#33421f']));
  parts.push(box(-13.2, -20.6, u0 - 0.1, BOX.n - 0.12, 0, 0.1, SOIL));
  parts.push(...range(9).map((i) => bush(u0 - 0.85 - i * 1.4, -19.65 + (chance(i) - 0.5) * 0.4, 0.06, 0.72, 0.55 + chance(i, 3) * 0.35, i + 30, LEAF[(i + 1) % 3]!)));
  const from = u0 - 0.35, to = -13;
  parts.push(foliage([-20.35, -20.0, -19.6, -19.2].flatMap((v, i) => sheet([to, v], [from, v], 0.12, 0.62 + i * 0.12)), 13, 0.23, ['#6d7a45', '#5f7040', '#4e6033', '#8b8a5c']));
  parts.push(foliage([-20.25, -19.8].flatMap((v) => sheet([to, v], [from - 1, v], 0.4, 0.72)), 7, 0.09, ['#5d5c98', '#7472a8']));
  parts.push(hull([0, 0.95].flatMap((y) => range(8).map((i) => at3(-1.35 + 0.33 * Math.cos((i * Math.PI) / 4), y, -21.3 + 0.33 * Math.sin((i * Math.PI) / 4)))), '#2b2d2e'));
  for (const [u, v] of [[-1.9, -23.2], [-1.95, -26.4]] as const) parts.push(hull([0, 0.95].flatMap((y) => range(6).map((i) => at3(u + 0.1 * Math.cos((i * Math.PI) / 3), y, v + 0.1 * Math.sin((i * Math.PI) / 3)))), '#232526'));
  return parts;
}

function terrace(): RoofPart[] {
  const { w, e, n, s } = BOX, y = TERRACE, parts: RoofPart[] = [], fine: RoofPart[] = [];
  parts.push(box(w - 0.35, n, CORE.w + 0.03, s + 0.35, 0, y, PAVING), box(CORE.w + 0.03, CORE.s - 0.03, e + 0.35, s + 0.35, 0, y, PAVING), box(CORE.e - 0.03, FALL.v0 + 0.02, e + 0.1, CORE.s - 0.03, 0, y, PAVING));
  fine.push(...range(7).map((i) => box(CORE.w + i * 4.6 - 0.01, CORE.s + 0.35, CORE.w + i * 4.6 + 0.01, s + 0.33, y - 0.01, y + 0.004, '#77736a')), ...range(8).map((i) => box(w - 0.33, n + 1 + i * 4.8, CORE.w - 0.35, n + 1.02 + i * 4.8, y - 0.01, y + 0.004, '#77736a')));
  parts.push(...bench([-10.2, CORE.s + 0.62], [0, 1], 1.9, y, '#a87c4d'));
  for (const u of [-10.85, -9.55]) parts.push(hull([[-0.12, 0.38, 0], [0.12, 0.38, 0], [0.12, 1.0, 0], [-0.12, 1.0, 0], [-0.08, 0.45, 0.4], [0.08, 0.45, 0.4], [0.08, 0.85, 0.4], [-0.08, 0.85, 0.4]].map(([a, b, h]) => at3(u + a!, y + h!, CORE.s + b!)), KERB));
  parts.push(hull([[0, 0.2], [0.08, 0.1], [0.85, 0.09], [0.95, 0.14], [1.05, 0.1]].flatMap(([h, r]) => range(8).map((i) => at3(-11.85 + r! * Math.cos((i * Math.PI) / 4), y + h!, CORE.s + 0.85 + r! * Math.sin((i * Math.PI) / 4)))), '#3b3d3e'));
  parts.push(hull([[1.2, 0.5, 0.06], [3.2, 0.5, 0.06], [3.2, 1.65, 0.06], [1.2, 1.65, 0.06], [1.2, 0.5, 1.35], [3.2, 0.5, 1.35], [3.2, 1.75, 1.1], [1.2, 1.75, 1.1]].map(([a, b, h]) => at3(a!, y + h!, CORE.s + b!)), '#85877f'));
  parts.push(hull([[1.15, 0.46, 1.36], [3.25, 0.46, 1.36], [3.25, 1.8, 1.1], [1.15, 1.8, 1.1], [1.15, 0.46, 1.44], [3.25, 0.46, 1.44], [3.25, 1.8, 1.18], [1.15, 1.8, 1.18]].map(([a, b, h]) => at3(a!, y + h!, CORE.s + b!)), '#2f3335'));
  fine.push(box(14.5, 15.0, 16.1, 17.6, y - 0.01, y + 0.012, '#5b4d43'), ...range(12).map((i) => box(14.5 + i * 0.135, 15.0, 14.54 + i * 0.135, 17.6, y, y + 0.022, '#7d6b5e')));
  return [...parts, ...nearOnly(fine)];
}

function pergola(): RoofPart[] {
  const { u, posts, roof: R, bed, runs } = PERGOLA, parts: RoofPart[] = [], fine: RoofPart[] = [], STEEL = '#33312f';
  const up = (a: number): number => R.low + ((R.high - R.low) * (R.u1 - a)) / (R.u1 - R.u0);
  const board = (a0: number, v0: number, a1: number, v1: number, lift: number, t: number, colour: string): RoofPart => hull([a0, a1].flatMap((a) => [v0, v1].flatMap((v) => [at3(a, up(a) + lift, v), at3(a, up(a) + lift + t, v)])), colour);
  for (const v of posts) {
    parts.push(hull([[0.34, 0], [0.26, 0.16]].flatMap(([r, y]) => rect(u - r!, v - r!, u + r!, v + r!).map((p) => at3(p[0], y!, p[1]))), KERB));
    for (const d of [-0.11, 0.11]) parts.push(box(u - 0.05, v + d - 0.045, u + 0.05, v + d + 0.045, 0.12, up(u) - 0.02, STEEL), hull([[R.u1 - 0.1, 0.1], [R.u0 + 0.15, 0.12]].flatMap(([a, h]) => [-0.035, 0.035].flatMap((k) => [at3(a!, up(a!) - 0.02 - h!, v + d + k), at3(a!, up(a!) - 0.02, v + d + k)])), STEEL));
  }
  parts.push(board(R.u0, R.v0, R.u1, R.v1, 0.05, 0.06, '#7b5b43'));
  for (const a of [R.u0, R.u1 - 0.05]) parts.push(board(a, R.v0, a + 0.05, R.v1, -0.04, 0.2, '#6c645a'));
  for (const v of [R.v0, R.v1 - 0.05]) parts.push(board(R.u0, v, R.u1, v + 0.05, -0.04, 0.2, '#6c645a'));
  fine.push(...range(13).map((i) => board(R.u0 + 0.05, R.v0 + 0.8 + i * 1.44, R.u1 - 0.05, R.v0 + 0.86 + i * 1.44, -0.03, 0.08, '#8a6248')), ...range(20).map((i) => board(R.u0 + 0.12 + i * 0.18, R.v0, R.u0 + 0.21 + i * 0.18, R.v1, 0.02, 0.03, i % 3 ? '#a27552' : '#93694a')), ...range(20).map((i) => board(R.u0 + 0.1 + i * 0.18, R.v0, R.u0 + 0.2 + i * 0.18, R.v1, 0.11, 0.02, '#8f8374')));
  for (const i of [0, 1, 2, 4]) parts.push(...bench([u - 0.1, (posts[i]! + posts[i + 1]!) / 2], [-1, 0], 2.3, 0));
  runs.forEach(([a, b], k) => {
    parts.push(box(bed.u0, a, bed.u1, b, 0, 0.13, SOIL));
    parts.push(...range(Math.round((b - a) / 1.3)).map((i) => bush((bed.u0 + bed.u1) / 2 + (chance(i, 31) - 0.5) * 0.4, a + 0.7 + i * 1.3, 0.1, 0.62, 0.55 + chance(i, 32) * 0.45, i + k * 9)));
parts.push(foliage([bed.u0 + 0.35, (bed.u0 + bed.u1) / 2, bed.u1 - 0.3].flatMap((x, i) => sheet([x, a + 0.1], [x, b - 0.1], 0.14, 0.75 + i * 0.12)), 14, 0.23, GREENS), foliage(sheet([bed.u1 - 0.45, a + 0.4], [bed.u1 - 0.45, b - 0.4], 0.5, 0.85), 8, 0.1, ['#c9a640', '#d8cfae']));
  });
  parts.push(foliage(posts.flatMap((v, i) => [...crown(u, v, 0.34, 0.16, 1.5 + chance(i, 41) * 0.9, 3, i), ...crown(u, v, 0.2, 1.4, up(u) - 0.1, 2, i + 9)]), 42, 0.2, ['#5e7430', '#6f8638', '#4d6129', '#8a9a45']));
  parts.push(foliage(posts.flatMap((v, i) => [...sheet([R.u1 - 0.3, v - 1.1], [R.u1 - 0.3, v + 0.9], up(R.u1) + 0.08, up(R.u1) + 0.42), ...sheet([u - 0.6, v - 0.8 + chance(i, 5)], [R.u1 - 0.1, v + 0.3], up(u) + 0.08, up(u) + 0.36)]), 26, 0.23, ['#6f8638', '#5e7430', '#8a9a45']));
  return [...parts, ...nearOnly(fine)];
}

function garden(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], F = FALL, rough: FleckFace[] = [];
  parts.push(box(F.u0 + 0.02, F.v0 - 0.05, F.u1 + 0.05, F.v1 + 0.05, 0, F.top, '#aba091'), box(F.u0 + 0.02, F.v0 - 0.09, F.u1 + 0.09, F.v1 + 0.09, F.top, F.top + 0.1, '#b5b0a5'));
  const G = wall([F.u0 + 0.4, F.v1 + 0.05], [F.u1, F.v1 + 0.05]), back = wall([F.u1, F.v0 - 0.05], [F.u0 + 0.4, F.v0 - 0.05]);
  rough.push(pebbles(G, 0, G.length, 0.05, F.top - 0.03, 0), pebbles(back, 0, back.length, 0.05, F.top - 0.03, 0));
  parts.push(...rail([at3(F.u0 + 0.15, F.top + 0.1, F.v0 + 0.15), at3(F.u1 - 0.05, F.top + 0.1, F.v0 + 0.15)], 0.92, IRON, { lower: [0.12, 0.74], gap: 1.25, half: 0.028 }));
  parts.push({ type: 'scoreLines', faces: [quad(wall([F.u0 + 0.2, F.v0 + 0.15], [F.u1 - 0.1, F.v0 + 0.15]), 0, F.u1 - F.u0 - 0.3, F.top + 0.24, F.top + 0.82, 0)], dir: 'ribs', pitch: 0.16, width: 0.018, out: 0.006, colour: IRON });
  parts.push(box(F.u0 + 0.1, F.v0 - 0.85, F.u1 - 0.1, F.v0 - 0.05, 0, 0.1, SOIL), ...range(17).map((i) => bush(F.u0 + 0.7 + i * 0.88, F.v0 - 0.44, 0.05, 0.6, 0.95 + chance(i, 51) * 0.5, i + 60, ['#51622f', '#46562c', '#5c6a38'][i % 3]!)), foliage([-0.98, -0.6].flatMap((d) => sheet([F.u0 + 0.2, F.v0 + d], [F.u1 - 0.2, F.v0 + d], 0.15, 1.6)), 13, 0.24, ['#647838', '#56692f', '#7a853f', '#4a5c2b']));
  const ivy = (a: number, b: number, c: number, d: number): FleckFace => pebbles(G, a - F.u0 - 0.4, b - F.u0 - 0.4, c, d, 0.012);
  parts.push({ type: 'flecks', faces: [ivy(17, 23.3, 0.1, 1.66), ivy(19, 23.4, 0.6, 1.66), ivy(25, 27.4, 0.5, 1.66), ivy(25.1, 26.2, 0.1, 1.5), ivy(29.4, 31.5, 0.6, 1.6)], density: 55, size: 0.2, colours: ['#35482a', '#42572f', '#4d6334', '#2f4026'] });
  const a = F.at - F.wide / 2, b = F.at + F.wide / 2, v = F.v1;
  parts.push(box(a - 0.12, v - 0.2, b + 0.12, v + 0.42, F.top - 0.02, F.top + 0.12, KERB));
  parts.push(hull([[0.08, 0.08], [0.3, 0.08], [0.36, 1.0], [0.4, F.top], [0.08, F.top]].flatMap(([t, y]) => [a, b].map((u) => at3(u, y!, v + t!))), '#a9b2b1'));
  const W = wall([a, v + 0.4], [b, v + 0.4]);
  parts.push({ type: 'scoreLines', faces: [quad(W, 0.03, W.length - 0.03, 0.12, F.top + 0.05, 0)], dir: 'ribs', pitch: 0.075, width: 0.034, out: 0.012, colour: '#e4ebea' }, { type: 'scoreLines', faces: [quad(W, 0.1, W.length - 0.1, 0.12, F.top - 0.1, 0)], dir: 'ribs', pitch: 0.21, width: 0.06, out: 0.02, colour: '#f3f6f5' });
  parts.push(flat(POOL, 0, 0.07, '#66643f'));
  const inner = (k: number): UV => { const c = [21.6, -8.6] as const, p = POOL[k % POOL.length]!; return [c[0] + (p[0] - c[0]) * 0.62, c[1] + (p[1] - c[1]) * 0.62]; };
  POOL.forEach((p, i) => {
    const q = POOL[(i + 1) % POOL.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.15)), nx = -(q[1] - p[1]) / l, nv = (q[0] - p[0]) / l;
    if (i === POOL.length - 1) { parts.push(box(16.65, p[1] + 0.05, 17.25, q[1] - 0.1, 0, 0.2, '#b1a893')); return; }
    range(n).forEach((j) => {
      const id = i * 11 + j, place = (f: number, o: number): UV => [p[0] + (q[0] - p[0]) * f + nx * o, p[1] + (q[1] - p[1]) * f + nv * o], wide = 0.3 + chance(id) * 0.22, h = 0.17 + chance(id, 2) * 0.1;
      const stone = (f0: number, f1: number, o0: number, o1: number, y0: number, y1: number, colour: string): RoofPart => hull([[f0, o0], [f1, o0 - 0.05], [f1 - 0.03, o1], [(f0 + f1) / 2, o1 + 0.12], [f0 + 0.03, o1 - 0.04]].flatMap(([f, o]) => { const c = place(f!, o!); return [at3(c[0], y0, c[1]), at3(c[0], y1, c[1])]; }), colour);
      parts.push(stone(j / n, (j + 1.04) / n, -wide - 0.15, wide * 0.6, 0, h, ['#a19883', '#958b77', '#a99f8c'][id % 3]!));
      if (chance(id, 3) > 0.35) fine.push(stone((j + 0.1) / n, (j + 0.95) / n, wide * 0.3, wide + 0.35, 0.04, 0.12, ['#978b68', '#8b7f5e', '#a19573'][id % 3]!));
    });
    const c = inner(i), d = inner(i + 1);
    fine.push(bar(at3(p[0], 0.066, p[1]), at3(c[0], 0.066, c[1]), 0.012, '#45462c'), bar(at3(c[0], 0.066, c[1]), at3(d[0], 0.066, d[1]), 0.012, '#45462c'));
  });
  const boulder = ([u, w]: UV, r: number, h: number, stretch: number, k: number, colour: string): RoofPart => hull([[0.92, 0], [1, 0.3], [0.8, 0.72], [0.35, 1]].flatMap(([g, y], j) => range(7).map((i) => { const q = (i / 7) * 6.283 + j * 0.4, s = r * g! * (0.85 + 0.3 * chance(i + j * 7, k)); return at3(u + Math.cos(q) * s * stretch, h * y! * (0.88 + 0.2 * chance(i + j * 5, k + 1)), w + Math.sin(q) * s); })), colour);
  parts.push(boulder([ROCKS.great[0], ROCKS.great[1]], 0.85, 0.95, 1.4, 61, '#a5a29a'), boulder([ROCKS.small[0], ROCKS.small[1]], 0.6, 0.46, 1.3, 63, '#a8a395'), boulder([18.9, -4.6], 0.4, 0.4, 1.2, 65, '#9d988c'));
  for (const [p, q, r, s] of SEATS) { parts.push(box(p - 0.04, q - 0.04, r + 0.04, s + 0.04, 0, SEAT + 0.04, '#a9a192')); const S = wall([p - 0.04, s + 0.04], [r + 0.04, s + 0.04]); rough.push(pebbles(S, 0, S.length, 0.04, SEAT, 0)); }
  parts.push(box(28.15, -10.25, 29, -9.4, 0, 0.62, '#4d5856'), box(28.09, -10.31, 29.06, -9.34, 0.62, 0.7, WOOD));
  parts.push(box(18.9, 10.31, 23.4, 10.84, 0, SEAT + 0.04, '#a9a192'), ...nearOnly([[18.88, 23.42], [25.14, 31.66]].map(([a, b]) => box(a!, 10.295, b!, 10.855, 0.24, 0.255, '#6f695e'))));
  parts.push(...range(7).map((i) => { const c: UV = [24.3 + Math.sin(i * 0.8) * 0.35, -1.55 + i * 1.35]; return hull(rect(c[0] - 0.62, c[1] - 0.58, c[0] + 0.62, c[1] + 0.58).flatMap(([u, w], j) => [at3(u + (chance(i * 4 + j, 71) - 0.5) * 0.2, 0, w), at3(u + (chance(i * 4 + j, 71) - 0.5) * 0.2, 0.045, w)]), i % 2 ? '#9a968c' : '#a39e93'); }));
  const beds: readonly (readonly [u0: number, v0: number, u1: number, v1: number, tall: number, flowers: readonly string[]])[] = [
    [27.2, -12.1, 31.5, -8.3, 0.75, ['#a45a78', '#8c4a68', '#b87a90']], [26.6, -6.8, 31.4, -1.4, 0.7, ['#d3a42a', '#c89220']], [26.8, -14.7, 31.4, -13.1, 0.6, ['#b04a3c']],
    [17.4, -4.6, 22.6, -1.4, 0.55, []], [17.2, -14.6, 21.9, -13.0, 0.95, []], [17.4, -0.2, 22.5, 6.4, 0.42, []], [26, -0.2, 30.8, 5.4, 0.6, ['#d3a42a', '#cfc7ab']],
  ];
  beds.forEach(([u0, v0, u1, v1, tall, flowers], k) => {
    const rows = Math.round((v1 - v0) / 0.75), n = Math.round((u1 - u0) * (v1 - v0) * 0.3), line = (i: number): number => v0 + 0.25 + ((v1 - v0 - 0.5) * i) / Math.max(1, rows - 1);
    parts.push(...range(n).map((i) => bush(u0 + 0.5 + chance(i, k + 81) * (u1 - u0 - 1), v0 + 0.4 + chance(i, k + 91) * (v1 - v0 - 0.8), 0, 0.42 + chance(i, k) * 0.2, tall * (0.5 + 0.35 * chance(i, k + 5)), i + k * 13, LEAF[(i + k) % 4]!)));
    parts.push(foliage(range(rows).flatMap((i) => sheet([u0 + 0.1 + chance(i, k + 3) * 0.4, line(i)], [u1 - 0.1 - chance(i, k + 4) * 0.4, line(i) + (chance(i, k) - 0.5) * 0.3], 0, tall * (0.75 + 0.35 * chance(i, k + 6)))), 14, 0.24, GREENS));
    if (flowers.length) parts.push(foliage(range(rows - 1).flatMap((i) => sheet([u0 + 0.4, line(i) + 0.2], [u1 - 0.4, line(i) + 0.3], tall * 0.7, tall * 1.25)), 5, 0.12, [...flowers]));
  });
  parts.push(...HIDDEN.slice(2).map(([u, v], i) => bush(u + 0.375, v + 0.375, 0, 0.85, 0.62, i + 90, LEAF[i % 4]!)));
  const stem = (u: number, v: number, h: number, k: number): RoofPart[] => range(4).map((i) => { const q = i * 1.6 + k; return bar(at3(u + Math.cos(q) * 0.06, 0, v + Math.sin(q) * 0.06), at3(u + Math.cos(q) * 0.55, h * 0.72, v + Math.sin(q) * 0.55), 0.025, '#4a4036'); });
  parts.push(...nearOnly([[30.2, -13.7, 2.6], [18.4, -13.8, 2.4], [20.6, -14.0, 2.0], [27.9, -13.9, 1.7]].flatMap(([u, v, h], i) => stem(u!, v!, h!, i))));
  parts.push(foliage([...crown(30.2, -13.7, 1.15, 0.9, 2.9, 4, 1), ...crown(30.2, -13.7, 0.8, 1.6, 3.2, 3, 2)], 18, 0.27, ['#8a3a36', '#7a2f30', '#a04a3c', '#6d2a2c']));
  parts.push(foliage([...crown(18.4, -13.8, 1.1, 0.5, 2.6, 4, 3), ...crown(20.6, -14.0, 0.95, 0.3, 2.2, 4, 4)], 18, 0.28, GREENS), foliage(crown(27.9, -13.9, 0.95, 0.3, 1.9, 4, 5), 18, 0.26, ['#8a9150', '#727d3c', '#9a9f5e']));
  parts.push(bush(18.4, -13.8, 0, 0.8, 1.6, 6, '#46562c'), bush(20.6, -14.0, 0, 0.7, 1.3, 7, '#4d6030'), bush(27.9, -13.9, 0, 0.7, 1.1, 8, '#6d773c'));
  parts.push({ type: 'flecks', faces: rough, density: 16, size: 0.05, colours: ['#c2b8a6', '#82796b', '#96846f'] });
  return [...parts, ...nearOnly(fine)];
}

export const grounds = (): RoofPart[] => [...steps(), ...ramp(), ...frontBeds(), ...terrace(), ...pergola(), ...garden()];
