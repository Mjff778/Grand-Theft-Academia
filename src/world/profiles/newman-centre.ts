import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { ab, BACK, BAY_S, BAY_W, BOW, E, KITCHEN, N, PORCH, ring, S, S2, side, STACK, STEP_AT, TOWER, TURRET, VERANDA, verandaEdge, W, WING, type AB } from './kit/newman-centre-plan.ts';
import { bar, block4, box, course, disc, fence, finely, forward, hull, joinery, outer, pitched, prism, range, slab, slates, wallAt, type P3, type Pt } from './kit/newman-centre-pieces.ts';
import { archOutline, ringStones, shaft, type Face } from './kit/stonework.ts';


const BRICK = '#7b3f29', MORTAR = '#693b2c', TERRA = '#873f24', TERRA2 = '#995637';
const ROUGH = '#624e42', ROUGH_JOINT = '#483a32', STONE = '#6c5648', DRESSED = '#765f50', STEP = '#62504a';
const WOOD = '#40312d', DARK = '#312827', CARVED = '#4e3d36', SASH = '#2f2725', GLASS = '#31383e';
const TILE = '#8d4628', CONE = '#6b4139', CONE_LINE = '#54322d', SCALE_LINE = '#6b3423';
const COPPER = '#5f8f7e', COPPER2 = '#77a392', SLATE = '#51585e', SLATE_LINE = '#3d4348', SHINGLE = '#4b4d50', SHINGLE_LINE = '#393b3e', LEAD = '#4c4f51';
const IRON = '#232323', WHITE = '#dcdcd8', NAVY = '#25407c', SOFFIT = '#6c605a';

const lift = (path: readonly AB[], y: number): P3[] => path.map(([a, b]) => [a, b, y]);

const FRONT: readonly AB[] = [[W, PORCH.b1 - 0.35], ...BAY_W, [W, 5.4]], FRONT_UP: readonly AB[] = [[W, N], ...BAY_W, [W, 5.4]];
const SOUTH: readonly AB[] = [[-10.75, S], ...BAY_S.slice(0, 6), [-1.62, 7.37]], SOUTH_UP: readonly AB[] = [[-10.75, S], ...BAY_S, [STEP_AT, S], [STEP_AT, S2], [4.95, S2]];
const BACK_LINE: readonly AB[] = [[E, KITCHEN.s], [KITCHEN.a1, KITCHEN.s], [KITCHEN.a1, KITCHEN.n], [BACK.a1, KITCHEN.n], [BACK.a1, BACK.b], [BACK.a0, BACK.b], [BACK.a0, N], [PORCH.a1, N]];
const NORTH_UP: readonly AB[] = [[BACK.a1, BACK.b], [BACK.a0, BACK.b], [BACK.a0, N], [W, N]];
const WING_LINE: readonly AB[] = [[WING.a0, 7.55], [WING.a0, WING.b], ...BOW, [WING.a1, WING.b], [WING.a1, 7.95]];
const WING_FOOT: readonly AB[] = [[WING.a0, 7.55], [WING.a0, WING.b], ...BOW, [WING.a1, WING.b], [WING.a1, 12.05], [7.15, 12.05], [7.15, 10.05], [WING.a1, 10.05], [WING.a1, 7.95]];
const round = (c: AB, r: number, corners: readonly number[], from: number, to: number): AB[] => ring(c, r, [...corners].filter((d) => d <= from && d >= to).sort((p, q) => q - p));
const towerLine = (d = 0): AB[] => round(TOWER.c, TOWER.r + d, TOWER.corners, 345, 105), turretLine = (d = 0): AB[] => round(TURRET.c, TURRET.r + d, TURRET.corners, 245, 30);
const full = (c: AB, r: number, n = 16): AB[] => ring(c, r, range(n).map((i) => (360 * i) / n));
const rough = (path: readonly AB[], y0: number, y1: number, out: number, colour = ROUGH): RoofPart => course(path, y0, y1, out, colour, 'rough-stone', ROUGH_JOINT);

const courses = (): RoofPart[] => {
  const low = (p: readonly AB[]): RoofPart[] => [rough(p, 0, 1.22, 0.1), course(p, 1.77, 1.95, 0.09, STONE), course(p, 4.45, 4.87, 0.06, STONE, 'rough-stone', ROUGH_JOINT)];
  const high = (p: readonly AB[]): RoofPart[] => [course(p, 5.56, 5.76, 0.09, STONE), course(p, 8.1, 8.5, 0.06, STONE, 'rough-stone', ROUGH_JOINT)];
  const t = towerLine(), u = turretLine();
  return [
    ...low(FRONT), ...low(SOUTH), ...high(FRONT_UP), ...high(SOUTH_UP), ...high(NORTH_UP), course([[BACK.a0, N], [PORCH.a1 + 0.35, N]], 4.45, 4.87, 0.06, STONE, 'rough-stone', ROUGH_JOINT),
    rough(BACK_LINE, 0, 1.15, 0.09), course(BACK_LINE.slice(0, 5), 8.62, 8.9, 0.12, DARK),
    rough(WING_FOOT, 0, 1.3, 0.12),
    rough(t, 0, 1.2, 0.3), rough(t, 1.2, 4.42, 0.1, '#5f4b40'), course(t, 1.2, 1.32, 0.34, STONE), course(t, 1.74, 1.93, 0.17, STONE), course(t, 4.4, 4.86, 0.13, STONE, 'rough-stone', ROUGH_JOINT),
    course(t, 5.5, 5.7, 0.1, STONE), course(t, 7.98, 8.42, 0.06, STONE, 'rough-stone', ROUGH_JOINT), course(t, 9.72, 9.9, 0.08, STONE), course(t, 12.1, 12.5, 0.06, STONE, 'rough-stone', ROUGH_JOINT),
    course(t, 8.5, 9.18, 0.03, TERRA, 'brick', SCALE_LINE), course(t, 12.55, 13.12, 0.03, TERRA),
    rough(u, 0, 4.4, 0.06), course(u, 5.5, 5.76, 0.09, STONE), course(u, 8, 8.44, 0.07, STONE, 'rough-stone', ROUGH_JOINT),
  ];
};

const SASHES = joinery(SASH, GLASS), LEADED = joinery(DARK, '#2b3338', { bar: 0.05, deep: 0.05 });
const middle = (l: AB, r: AB, w: number, y0: number, y1: number, rail = 0.52, blind = false, out = 0): void => { const F = forward(side(l, r).F, out), s = F.length / 2; SASHES.add(F, s - w / 2, s + w / 2, y0, y1, { rail, ...(blind ? { tint: BLIND } : {}) }); };
const BLIND = '#8b8b84';
const LOW = [1.95, 4.42] as const, HIGH = [5.77, 8.06] as const;
const windows = (): RoofPart[] => {
  const parts: RoofPart[] = [], front = side([W, N], [W, 6]), south = side([-10.6, S], [STEP_AT, S]);
  SASHES.add(front.F, front.s(-5.07), front.s(-3.95), 5.95, 8.04, { rail: 0.55, tint: BLIND });
  for (const [y0, y1] of [LOW, HIGH]) {
    for (const [k, w] of [[0, 0.82], [1, 1.52], [2, 0.82]] as const) middle(BAY_W[k]!, BAY_W[k + 1]!, w, y0, y1, 0.58, y0 > 5);
    for (const [k, w] of [[2, 0.7], [3, 0.84], [4, 0.7]] as const) middle(BAY_S[k]!, BAY_S[k + 1]!, w, y0, y1, 0.55);
  }
  SASHES.add(front.F, front.s(3.18), front.s(4.08), 7.2, 8.05); SASHES.add(front.F, front.s(3.12), front.s(4.08), 1.85, 4.42, { rail: 0.5 });
  SASHES.add(south.F, south.s(-8.8), south.s(-7.96), 6.05, 6.98, { rail: 0.5 });
  for (const [a0, a1, b] of [[-7.15, -6.45, S], [-4.2, -3.35, 8.25]] as const) { const X = side([a0 - 1, b], [a1 + 1, b]); SASHES.add(forward(X.F, 0.1), X.s(a0), X.s(a1), 0.35, 0.88); }
  const facet = (c: AB, r: number, at: number, half: number): Face => { const [l, q] = ring(c, r, [at + half, at - half]) as [AB, AB]; return side(l, q).F; };
  for (const at of TOWER.windows) for (const [y0, y1, out] of [[1.95, 4.38, 0.1], [5.72, 7.95, 0], [9.92, 12.05, 0]] as const) {
    const F = forward(facet(TOWER.c, TOWER.r, at, 16), out); SASHES.add(F, F.length / 2 - 0.5, F.length / 2 + 0.5, y0, y1, { rail: 0.52, ...(at > 200 && y0 > 5 ? { tint: BLIND } : {}) });
    if (y0 > 5 && y0 < 6) parts.push(...carved(F, F.length / 2 - 0.54, F.length / 2 + 0.54, 4.88, 5.48, 0.08));
  }
  for (const at of TURRET.windows) for (const [y0, y1, out] of [[1.65, 4.35, 0.06], [5.77, 7.98, 0]] as const) {
    const F = forward(facet(TURRET.c, TURRET.r, at, 15), out); SASHES.add(F, F.length / 2 - 0.41, F.length / 2 + 0.41, y0, y1, { rail: 0.52 });
  }
  const north = side([BACK.a0, N], [W, N]), back = side([BACK.a1, BACK.b], [BACK.a0, BACK.b]), rear = side([KITCHEN.a1, KITCHEN.n], [BACK.a1, KITCHEN.n]);
  for (const a of [-7.1, -5.6]) { const s = north.s(a); parts.push({ ...north.F.solid(archOutline(s, 5.8, 0.8, 7.1), -0.05, 0.08, SASH), glass: GLASS, bands: [{ from: north.F.at3(s, 0.08, 5.9), to: north.F.at3(s, 0.08, 7.42), width: 0.62 }] }, ...nearOnly(ringStones(north.F, s, 0.8, 7.1, STONE, { deep: 0.22, out: 0.06 }))); }
  for (const a of [-7.1, -4.4]) SASHES.add(north.F, north.s(a) - 0.45, north.s(a) + 0.45, 2, 4.4, { rail: 0.5 });
  for (const a of [1.2, 4.6]) for (const [y0, y1] of [LOW, HIGH]) SASHES.add(back.F, back.s(a) - 0.5, back.s(a) + 0.5, y0, y1, { rail: 0.52 });
  for (const a of [8.6, 11.2, 13.8]) for (const [y0, y1] of [[2.2, 4], [5.9, 7.6]] as const) { const s = rear.s(a); SASHES.add(rear.F, s - 0.45, s + 0.45, y0, y1, { rail: 0.52 }); parts.push(...nearOnly([bar(rear.F, s - 0.55, s + 0.55, y0 - 0.12, y0, 0.1, STONE)])); }
  return parts;
};
const carved = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.05): RoofPart[] => {
  const n = Math.max(2, Math.round((s1 - s0) / 0.2)), g = (s1 - s0) / n, h = (y1 - y0) / 3;
  return [bar(F, s0, s1, y0, y1, out, STONE), ...nearOnly(range(3 * n).filter((i) => (i + Math.floor(i / n)) % 2 === 0).map((i) => F.solid(disc(s0 + ((i % n) + 0.5) * g, y0 + (Math.floor(i / n) + 0.5) * h, h * 0.42, 4), out - 0.02, out + 0.035, DRESSED)))];
};
const bays = (): RoofPart[] => [[BAY_W, [0, 1, 2], [0.95, 1.62, 0.95]], [BAY_S, [2, 3, 4], [0.84, 0.94, 0.84]]].flatMap(([line, faces, widths]) => (faces as number[]).flatMap((k, i): RoofPart[] => {
  const F = side((line as AB[])[k]!, (line as AB[])[k + 1]!).F, c = F.length / 2, x = (widths as number[])[i]! / 2;
  return [
    ...carved(F, c - x, c + x, 4.92, 5.5),
    ...nearOnly([...[[0, c - x + 0.04], [c + x - 0.04, F.length]].map(([p, q]) => bar(F, p! - 0.02, q! + 0.02, 4.1, 4.46, 0.09, DRESSED)), ...range(Math.round((2 * x) / 0.16)).map((j) => bar(F, c - x + 0.05 + j * 0.16, c - x + 0.12 + j * 0.16, 5.48, 5.56, 0.08, TERRA))]),
  ];
}));

const blind = (): RoofPart[] => {
  const { F, s } = side([-10.6, S], [STEP_AT, S]), c = s(-8.4), x = 0.45;
  const curl = (u: number, y: number, r: number): RoofPart[] => range(6).map((i) => { const p = (g: number, k: number): Pt => [u + g * Math.cos((Math.PI * k) / 3), y + g * Math.sin((Math.PI * k) / 3)]; return F.solid([p(r - 0.035, i), p(r, i), p(r, i + 1), p(r - 0.035, i + 1)], 0.03, 0.075, TERRA2); });
  return [
    bar(F, c - x, c + x, 1.95, 4.4, 0.04, TERRA), F.solid([[c - 1.02, 4.95], [c + 1.02, 4.95], [c + 1.02, 5.06], [c, 5.68], [c - 1.02, 5.06]], -0.05, 0.36, DARK), bar(F, c - 0.86, c + 0.86, 4.78, 4.96, 0.26, DARK),
    ...nearOnly([
      ...range(6).flatMap((i) => [-1, 1].flatMap((k) => curl(c + k * 0.2, 2.2 + i * 0.4, 0.17))), ...range(7).map((i) => F.solid(disc(c, 2 + i * 0.4, 0.07, 6), 0.03, 0.08, TERRA2)),
      ...[-1, 1].flatMap((k) => [bar(F, c + k * 0.62 - 0.13, c + k * 0.62 + 0.13, 4.38, 4.8, 0.2, DARK), bar(F, c + k * (x + 0.06) - 0.05, c + k * (x + 0.06) + 0.05, 1.95, 4.38, 0.07, BRICK)]), F.solid([[c - 0.5, 5.12], [c + 0.5, 5.12], [c, 5.46]], 0.3, 0.39, CARVED),
      bar(F, c - 0.52, c + 0.52, 7.72, 7.84, 0.1, TERRA), ...range(7).map((i) => bar(F, c - 0.5 + i * 0.15, c - 0.41 + i * 0.15, 7.42, 7.72, 0.08, TERRA)), ...[-1, 1].map((k) => bar(F, c + k * 0.5 - 0.05, c + k * 0.5 + 0.05, 5.8, 7.72, 0.06, TERRA)),
    ]),
    ...downpipe([-10.35, S], 9.2), ...downpipe([-1.02, 7.5], 9.2, 5.9), ...[-9.25, -7.52].map((a) => bar(F, s(a) - 0.06, s(a) + 0.06, 1.95, 9.25, 0.05, BRICK)),
  ];
};
const downpipe = (p: AB, y1: number, y0 = 0.1): RoofPart[] => nearOnly([prism([[p[0] - 0.05, p[1] + 0.04], [p[0] + 0.05, p[1] + 0.04], [p[0] + 0.05, p[1] + 0.15], [p[0] - 0.05, p[1] + 0.15]], y0, y1, WOOD), ...[2.4, 5.2, 8].filter((y) => y > y0 && y < y1).map((y) => prism([[p[0] - 0.09, p[1]], [p[0] + 0.09, p[1]], [p[0] + 0.09, p[1] + 0.17], [p[0] - 0.09, p[1] + 0.17]], y, y + 0.06, WOOD))]);

const hipped = (e: readonly [number, number, number, number], t: readonly [number, number, number, number], ye: number, south: number, north: number): RoofPart[] => {
  const E4: P3[] = [[e[0], e[1], ye], [e[2], e[1], ye], [e[2], e[3], ye], [e[0], e[3], ye]], T4: P3[] = [[t[0], t[1], north], [t[2], t[1], north], [t[2], t[3], south], [t[0], t[3], south]];
  return [hull(SLATE, ...E4, ...T4), slates(range(4).map((i) => [E4[i]!, E4[(i + 1) % 4]!, T4[(i + 1) % 4]!, T4[i]!]), 0.23, SLATE_LINE), prism([[e[0], e[1]], [e[2], e[1]], [e[2], e[3]], [e[0], e[3]]], ye - 0.2, ye + 0.02, DARK)];
};
const finial = (a: number, b: number, y: number): RoofPart[] => nearOnly([[0.2, 0, 0.25], [0.09, 0.2, 0.55], [0.16, 0.5, 0.72], [0.07, 0.7, 1.1]].map(([r, y0, y1]) => prism(ring([a, b], r!, range(8).map((i) => i * 45)), y + y0!, y + y1!, LEAD)));
const roofs = (): RoofPart[] => [
  ...hipped([-11.85, -6.6, STEP_AT, 6.96], [-9.55, -2.2, -1.3, 3.2], 9.4, 14.85, 14.2), ...hipped([-2, -6.6, 7.25, 4.98], [-2, -2.2, 2.8, 1.6], 9.4, 14.55, 14.2),
  prism([[-9.4, -2], [2.6, -2], [2.6, 1.4], [-1.2, 3], [-9.4, 3]], 14.15, 14.32, LEAD),
  ...finial(-9.35, 3.1, 14.8), ...finial(-1.6, 3.05, 14.8), ...finial(2.7, 1.55, 14.5),
  ...pitched('b', 2.9, -1.05, 6.85, -8.75, -1.6, 13.9, 8.85, SLATE, SLATE_LINE), ...pitched('a', -3.6, -7.95, 0.75, 4.4, 16.95, 14, 8.88, SHINGLE, SHINGLE_LINE, { pitch: 0.16 }),
];

const scaled = (F: Face, c: number, y0: number, y1: number, half: (y: number) => number, out: number): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / 0.32)), h = (y1 - y0) / n;
  return range(n).map((i): RoofPart => { const w = Math.max(0.08, half(y0 + (i + 1) * h)); return { type: 'wallCourse', path: [F.at(c - w, out), F.at(c + w, out)], y: y0 + i * h, height: h, depth: 0.16, surface: 'fishscale', mortar: SCALE_LINE, colour: TILE, closed: false }; });
};
const barge = (F: Face, c: number, w: number, y0: number, y1: number, deep: number, t: number): RoofPart[] => [-1, 1].flatMap((k): RoofPart[] => {
  const len = Math.hypot(w, y1 - y0), ux = w / len, uy = (y0 - y1) / len, drop = (deep * len) / w;
  const p = (d: number, g: number): Pt => [c + k * ux * d, y1 + uy * d - (g * len) / w];
  return [
    F.solid([p(0, 0), p(len, 0), p(len, deep), p(deep * 0.0, deep)], t - 0.12, t, WOOD),
    ...nearOnly([F.solid([p(0, 0), p(len, 0), p(len, 0.09), p(0, 0.09)], t, t + 0.07, DARK), F.solid([p(0, deep - 0.08), p(len, deep - 0.08), p(len, deep), p(0, deep)], t, t + 0.05, DARK),
      ...range(Math.floor(len / 0.3) - 1).map((i) => F.solid(disc(...p(0.4 + i * 0.3, deep / 2) as [number, number], Math.min(0.11, drop * 0.2), 6), t, t + 0.035, CARVED)),
      F.solid([p(len - 0.02, -0.02), p(len + 0.16, 0.05), p(len + 0.12, deep + 0.06), p(len - 0.1, deep + 0.12)], t - 0.2, t + 0.05, WOOD)]),
  ];
});
const eaves = (along: 'a' | 'b', c: number, w: number, yR: number, yF: number, d0: number, d1: number): RoofPart[] => [-1, 1].map((k) => {
  const p = (u: number, d: number, y: number): P3 => (along === 'a' ? [d, u, y] : [u, d, y]);
  return hull('#46362f', ...[d0, d1].flatMap((d) => [0.23, 0.3].flatMap((t) => [p(c, d, yR - t), p(c + k * w, d, yF - t)])));
});
const verge = (F: Face, k: number, y0: number, y1: number, half: (y: number) => number): RoofPart[] => [-1, 1].map((j) => F.solid([[k + j * half(y0), y0], [k + j * Math.max(0, half(y1)), y1], [k + j * Math.max(-0.02, half(y1) - 0.24), y1], [k + j * (half(y0) - 0.24), y0]], -0.05, 0.07, WOOD));
const bracket = (F: Face, s: number, y0: number, y1: number, out: number, w = 0.16): RoofPart[] => [
  { type: 'crystal', colour: WOOD, corners: [-w / 2, w / 2].flatMap((d) => [F.at3(s + d, -0.05, y0), F.at3(s + d, 0.12, y0), F.at3(s + d, out * 0.45, y0 + (y1 - y0) * 0.55), F.at3(s + d, out, y1 - 0.15), F.at3(s + d, out, y1), F.at3(s + d, -0.05, y1)]) },
];

const streetGable = (): RoofPart[] => {
  const c = -2.13, n0 = -6.72, s0 = 2.46, yR = 14.5, yF = 8.72, front = -14.15, skin = -13.45, X = side([skin, N - 0.15], [skin, 2.2]), F = X.F, k = X.s;
  const half = (y: number): number => ((yR - y) * (c - n0)) / (yR - yF) - 0.12, bay = side(BAY_W[1]!, BAY_W[2]!).F, wall = side([W, N], [W, 6]);
  return [
    ...pitched('a', c, n0, s0, front, -8.6, yR, yF, SLATE, SLATE_LINE),
    prism([[skin, N - 0.15], [skin, 2.2], [W + 0.4, 2.2], [W + 0.4, N - 0.15]], 8.52, 9.32, SOFFIT),
    course([[W, N - 0.15], [skin, N - 0.15], [skin, 2.2], [W, 2.2]], 8.6, 9.34, 0.07, TILE, 'fishscale', SCALE_LINE), course([[W, N - 0.15], [skin, N - 0.15], [skin, 2.2], [W, 2.2]], 9.34, 9.48, 0.13, WOOD), course([[W, N - 0.15], [skin, N - 0.15], [skin, 2.2], [W, 2.2]], 8.48, 8.62, 0.1, WOOD),
    hull('#5b332a', [-12.1, -6.2, 9.3], [-12.1, 1.95, 9.3], [-12.1, c, 14.2], [-8.8, -6.2, 9.3], [-8.8, 1.95, 9.3], [-8.8, c, 14.2]),
    bar(F, k(c) - 2.45, k(c) + 2.45, 11.42, 11.72, 0.02, WOOD, -0.3), prism([[skin + 0.1, c - 2.2], [skin + 0.1, c + 2.2], [W - 0.7, c + 2.2], [W - 0.7, c - 2.2]], 11.5, 11.62, SOFFIT),
    F.solid([[k(c) - half(11.7), 11.7], [k(c) + half(11.7), 11.7], [k(c), yR - 0.2]], -0.32, -0.16, WOOD), ...scaled(F, k(c), 11.72, 13.9, (y) => half(y) - 0.06, -0.02), ...verge(F, k(c), 11.7, 14.2, half), ...eaves('a', c, c - n0, yR, yF, front + 0.03, W),
    ...[-3.98, -0.3].flatMap((b): RoofPart[] => [bar(F, k(b) - 0.09, k(b) + 0.09, 9.4, 11.45, 0.02, WOOD, -0.18), ...nearOnly([bar(F, k(b) - 0.17, k(b) + 0.17, 8.86, 9.62, 0.1, WOOD, -0.2), F.solid(disc(k(b), 10.35, 0.15, 8), -0.21, 0.06, CARVED), F.solid(disc(k(b), 10.75, 0.13, 8), -0.2, 0.05, WOOD), bar(F, k(b) - 0.2, k(b) + 0.2, 11.1, 11.24, 0.08, CARVED, -0.24), ...[-1, 1].map((d) => F.solid([[k(b) + d * 0.09, 11.42], [k(b) + d * 0.09, 11.1], [k(b) + d * 0.42, 11.42]], -0.16, 0, WOOD))])]),
    ...barge(side([front, N - 0.15], [front, 2.2]).F, side([front, N - 0.15], [front, 2.2]).s(c), c - n0, yF, yR, 0.46, 0.08),
    ...[N + 0.2, 1.95].flatMap((b) => bracket(wall.F, wall.s(b), 7.2, 8.52, 1.75, 0.2)), ...[-1.45, 0.95].flatMap((b) => bracket(bay, b + 1.6, 7.75, 8.52, 0.62)), ...bracket(wall.F, wall.s(-2.95), 7.55, 8.52, 1.7),
    ...nearOnly(range(7).map((i) => prism([[skin, -6 + i * 0.52], [skin, -5.88 + i * 0.52], [W, -5.88 + i * 0.52], [W, -6 + i * 0.52]], 8.36, 8.52, WOOD))),
  ];
};
const hoskinGable = (): RoofPart[] => {
  const c = -3.73, w = 3.12, yR = 13.62, yF = 9.45, skin = 8.62, front = 8.98, X = side([-6.3, skin], [-1.16, skin]), F = X.F, k = X.s(c), half = (y: number): number => ((yR - y) * w) / (yR - yF) - 0.1;
  LEADED.add(forward(F, 0.05), k - 1.15, k + 1.12, 9.68, 10.66, { lights: 3 });
  return [
    ...pitched('b', c, c - w, c + w, 2.2, front, yR, yF, SLATE, SLATE_LINE),
    hull(SOFFIT, [-6.3, skin - 0.1, 8.72], [-1.16, skin - 0.1, 8.72], [-6.3, skin - 0.1, 9.6], [-1.16, skin - 0.1, 9.6], [c, skin - 0.1, yR - 0.25], [-6.3, 5, 8.72], [-1.16, 5, 8.72], [-6.3, 5, 9.6], [-1.16, 5, 9.6], [c, 5, yR - 0.25]),
    ...scaled(F, k, 8.74, 9.62, () => 2.57, 0.02), ...scaled(F, k, 9.62, 13.3, (y) => Math.min(2.57, half(y)), 0.02), ...verge(F, k, 10.1, 13.35, half), ...eaves('b', c, w, yR, yF, 6.7, front - 0.03), course([[-6.3, 7], [-6.3, skin], [-1.16, skin], [-1.16, 7]], 8.62, 8.76, 0.1, WOOD),
    bar(F, k - 1.5, k + 1.5, 9.5, 9.6, 0.2, WOOD), bar(F, k - 1.45, k + 1.45, 10.72, 10.94, 0.22, WOOD), ...barge(side([-6.9, front], [-0.6, front]).F, side([-6.9, front], [-0.6, front]).s(c), w, yF, yR, 0.42, 0.06),
    ...nearOnly(range(19).map((i) => bar(F, 0.12 + i * 0.27, 0.24 + i * 0.27, 8.5, 8.64, 0.06, WOOD, -0.18))), ...[-6.05, -1.42].flatMap((a) => bracket(side([-6.35, 7.3], [-1.2, 7.3]).F, a + 6.35, 7.25, 8.62, 1.25)),
  ];
};
const northGables = (): RoofPart[] => {
  const one = (c: number, w: number, yR: number, yF: number, skin: number, front: number, back: number, wide: number, y0: number): RoofPart[] => {
    const X = side([c + 4, skin], [c - 4, skin]), F = X.F, k = X.s(c), half = (y: number): number => ((yR - y) * w) / (yR - yF) - 0.1, G = side([c + 4, front], [c - 4, front]);
    LEADED.add(forward(F, 0.06), k - 0.75, k + 0.75, y0 + 0.9, y0 + 2.2, { lights: 2 });
    return [
      hull(SOFFIT, ...[skin + 0.1, back].flatMap((b): P3[] => [[c - wide, b, y0], [c + wide, b, y0], [c - wide, b, yF + 0.1], [c + wide, b, yF + 0.1], [c, b, yR - 0.3]])), ...scaled(F, k, y0, yR - 0.35, (y) => Math.min(wide, half(y)), 0.02),
      bar(F, k - wide - 0.05, k + wide + 0.05, y0 - 0.12, y0 + 0.04, 0.1, WOOD), bar(F, k - 1.1, k + 1.1, y0 + 0.74, y0 + 0.86, 0.18, WOOD), ...barge(G.F, G.s(c), w, yF, yR, 0.4, 0.06),
      ...verge(F, k, yR - ((wide + 0.1) * (yR - yF)) / w, yR - 0.3, half), ...eaves('b', c, w, yR, yF, front + 0.03, skin + 0.4),
    ];
  };
  return [
    ...pitched('b', -8.69, -12.02, -5.4, -7.38, -1.4, 14.25, 9.6, SLATE, SLATE_LINE), ...one(-8.69, 3.3, 14.25, 9.6, -6.72, -7.38, -4.6, 2.75, 9.3), ...one(2.9, 3.95, 13.9, 8.85, -8.12, -8.75, -7, 3.4, 9.15),
    ...[-11.3, -6.1].flatMap((a) => bracket(side([BACK.a0, N], [W, N]).F, side([BACK.a0, N], [W, N]).s(a), 8.3, 9.2, 0.6)),
  ];
};
const driveGable = (): RoofPart[] => {
  const c = -3.6, yR = 14, yF = 8.88, w = 4.35, skin = 16.35, X = side([skin, 0.05], [skin, -7.25]), F = X.F, k = X.s(c), half = (y: number): number => ((yR - y) * w) / (yR - yF) - 0.1, G = side([16.92, 1], [16.92, -8.2]);
  const wall = side([KITCHEN.a1, KITCHEN.s], [KITCHEN.a1, KITCHEN.n]), O: AB[] = [[KITCHEN.a1, -1.15], [16.4, -1.8], [16.4, -4.3], [KITCHEN.a1, -4.95]];
  SASHES.add(forward(F, 0.05), k - 0.95, k - 0.04, 9.75, 11.15, { rail: 0.5 }); SASHES.add(forward(F, 0.05), k + 0.04, k + 0.95, 9.75, 11.15, { rail: 0.5 });
  middle(O[0]!, O[1]!, 0.66, 5.8, 7.75, 0.5, false, 0.04); middle(O[2]!, O[3]!, 0.66, 5.8, 7.75, 0.5, false, 0.04);
  const front = side(O[1]!, O[2]!).F; for (const s of [0.68, 1.82]) SASHES.add(forward(front, 0.04), s - 0.48, s + 0.48, 5.8, 7.75, { rail: 0.5 });
  SASHES.add(wall.F, wall.s(-1.45), wall.s(-0.95), 2.1, 4.1, { rail: 0.5 }); SASHES.add(wall.F, wall.s(-5.5), wall.s(-4.9), 2.1, 4.1, { rail: 0.5 });
  const d = wall.s(-3);
  return [
    hull(SOFFIT, [KITCHEN.a1 - 0.2, 0, 8.72], [skin - 0.1, 0, 8.72], [KITCHEN.a1 - 0.2, -7.2, 8.72], [skin - 0.1, -7.2, 8.72], [KITCHEN.a1 - 0.2, 0, 9.3], [skin - 0.1, 0, 9.3], [KITCHEN.a1 - 0.2, -7.2, 9.3], [skin - 0.1, -7.2, 9.3], [KITCHEN.a1 - 0.2, c, 13.7], [skin - 0.1, c, 13.7]),
    ...scaled(F, k, 8.74, 13.6, (y) => Math.min(3.65, half(y)), 0.02), bar(F, k - 3.66, k + 3.62, 8.6, 8.76, 0.1, WOOD), bar(F, k - 1.2, k + 1.2, 9.6, 9.72, 0.16, WOOD), bar(F, k - 1.25, k + 1.25, 11.2, 11.42, 0.18, WOOD), ...barge(G.F, G.s(c), w, yF, yR, 0.4, 0.04), ...verge(F, k, yR - (3.75 * (yR - yF)) / w, yR - 0.3, half), ...eaves('a', c, w, yR, yF, 16.89, KITCHEN.a1),
    ...[0.12, 6.68].flatMap((s) => bracket(wall.F, s, 7.6, 8.72, 0.95, 0.2)),
    prism(O, 5, 8.62, WOOD), course(O, 5.55, 5.72, 0.09, DARK), course(O, 7.82, 8, 0.07, DARK), course(O, 4.98, 5.12, 0.1, DARK), hull(WOOD, ...lift(O, 5), [KITCHEN.a1, -2, 4.3], [KITCHEN.a1, -4.1, 4.3]), ...nearOnly(range(3).flatMap((i) => bracket(wall.F, 1.05 + i * 1.3, 4.1, 5, 0.6))),
    bar(wall.F, d - 0.52, d + 0.52, 0.12, 2.35, 0.06, SASH), bar(wall.F, d - 0.42, d + 0.42, 0.15, 2.2, 0.09, '#3a2a25'), ...nearOnly([bar(wall.F, d - 0.62, d + 0.62, 2.35, 2.55, 0.1, STONE), bar(wall.F, d - 0.7, d + 0.7, 0, 0.12, 0.5, STEP), ...[-1.2, -5.2].map((b) => bar(wall.F, wall.s(b) - 0.4, wall.s(b) + 0.4, 1.98, 2.1, 0.12, STONE))]),
  ];
};
const drive = (): RoofPart[] => {
  const { F, s } = side([E, KITCHEN.s], [KITCHEN.a1, KITCHEN.s]), y = (b: number): number => 14 - ((b + 3.6) * 5.12) / 4.35, u = side([5.9, -1.35], [7.1, -1.35]);
  LEADED.add(F, s(9.97), s(11.02), 6.62, 7.46, { lights: 2 }); SASHES.add(F, s(12.45), s(13.72), 6.98, 8.32, { rail: 0.45 }); LEADED.add(F, s(10.2), s(11.55), 3.85, 4.5);
  SASHES.add(forward(u.F, 0.03), 0.28, 0.92, 12.28, 12.98); const l = side([6.3, -0.35], [7.9, -0.35]); SASHES.add(forward(l.F, 0.03), 0.3, 1.2, 10.45, 11.05);
  return [
    ...nearOnly([[9.97, 11.02, 6.62], [12.45, 13.72, 6.98], [10.2, 11.55, 3.85]].map(([p, q, v]) => bar(F, s(p!) - 0.14, s(q!) + 0.12, v! - 0.13, v!, 0.1, STONE))), ...downpipe([14.75, KITCHEN.s], 8.75),
    prism([[6.3, -0.35], [7.9, -0.35], [7.9, -1.6], [6.3, -1.6]], 10, 11.2, '#5a3d33'), hull(SHINGLE, [5.55, 0.05, 11], [9.9, 0.05, 10.95], [5.55, 0.05, 11.12], [9.9, 0.05, 11.05], [5.55, -1.7, y(-1.7) + 0.08], [9.9, -1.7, y(-1.7) + 0.04]),
    prism([[5.95, -1.35], [7.05, -1.35], [7.05, -2.7], [5.95, -2.7]], 11.9, 13.05, '#5a3d33'), hull(SHINGLE, [5.75, -1.1, 12.98], [7.25, -1.1, 12.98], [6.5, -1.1, 13.68], [5.75, -3.2, 12.98], [7.25, -3.2, 12.98], [6.5, -3.2, 13.68]),
    ...nearOnly([[5.85, -1.05, 14.1], [10.85, -1.5, 13.3]].map(([a, b, top]) => prism(ring([a!, b!], 0.07, range(6).map((i) => i * 60)), y(b!) - 0.2, top!, DARK))),
    bar(F, s(7.35), s(9), 1.75, 3.2, 0.06, '#2b6cb0'), ...nearOnly(range(6).map((i) => bar(F, s(7.5) + (i % 3) * 0.48, s(7.86) + (i % 3) * 0.48, 1.95 + Math.floor(i / 3) * 0.6, 2.42 + Math.floor(i / 3) * 0.6, 0.075, i % 2 ? '#e8e3d5' : '#d8b45a'))),
  ];
};

const turned = (c: AB, rings: readonly (readonly [r: number, y: number])[], colour: string, line?: string, pitch = 0.2): RoofPart[] => {
  const n = 16, R = rings.map(([r, y]) => lift(full(c, r, n), y));
  return [...R.slice(1).map((q, i) => hull(colour, ...R[i]!, ...q)), ...(line ? [slates(R.slice(1).flatMap((q, i) => range(n).map((k) => [R[i]![k]!, R[i]![(k + 1) % n]!, q[(k + 1) % n]!, q[k]!])), pitch, line, { width: 0.026 })] : [])];
};
const tower = (): RoofPart[] => {
  const { c, r } = TOWER;
  return [
    ...turned(c, [[r + 0.08, 9.16], [r + 0.3, 9.38], [r + 0.36, 9.5], [r + 0.1, 9.66]], DARK), ...turned(c, [[r + 0.08, 13.1], [r + 0.2, 13.24]], CARVED), ...turned(c, [[r + 0.2, 13.24], [r + 0.42, 13.42], [r + 0.46, 13.6]], DARK),
    ...turned(c, [[r + 0.46, 13.6], [2.02, 14.5], [0.68, 17.62]], CONE, CONE_LINE), ...turned(c, [[0.76, 17.58], [0.42, 18.25]], COPPER), ...turned(c, [[0.42, 18.25], [0.24, 18.75], [0.13, 19.2]], COPPER2), ...nearOnly([...turned(c, [[0.21, 19.18], [0.21, 19.32]], COPPER), ...turned(c, [[0.1, 19.3], [0.15, 19.6], [0.03, 19.92]], COPPER2), ...turned(c, [[0.52, 18.18], [0.52, 18.25]], COPPER)]),
    ...nearOnly(ring(c, 1, TOWER.corners.filter((d) => d > 130 || d === 105)).slice(1).flatMap((_, i) => {
      const line = towerLine(), F = side(line[i % (line.length - 1)]!, line[(i % (line.length - 1)) + 1]!).F, n = Math.max(1, Math.round(F.length / 0.34));
      return i < line.length - 1 ? range(n).flatMap((j) => [F.solid(disc(((j + 0.5) * F.length) / n, 12.83, 0.13, 6), 0, 0.07, TERRA2), F.solid(disc(((j + 0.5) * F.length) / n, 12.83, 0.05, 4), 0, 0.09, TERRA)]) : [];
    })),
  ];
};
const turret = (): RoofPart[] => {
  const { c, r } = TURRET;
  return [
    ...turned(c, [[r + 0.04, 9.12], [r + 0.22, 9.32], [r + 0.24, 9.46], [r + 0.02, 9.6]], DARK), ...turned(c, [[r - 0.02, 9.56], [r - 0.02, 10.02]], WOOD), ...turned(c, [[r + 0.05, 10.02], [r + 0.05, 10.12]], DARK),
    ...[12, 72, 132, 192, 252, 312].flatMap((q) => [-6, 6].flatMap((d): RoofPart[] => { const [p] = ring(c, r - 0.16, [q + d]) as [AB]; return [prism(ring(p, 0.095, range(8).map((i) => i * 45)), 10.1, 11.38, WOOD), ...nearOnly([prism(ring(p, 0.14, range(4).map((i) => i * 90 + 45)), 10.1, 10.24, WOOD), prism(ring(p, 0.15, range(4).map((i) => i * 90 + 45)), 11.22, 11.38, WOOD)])]; })),
    ...turned(c, [[r - 0.02, 11.36], [r - 0.02, 11.72]], WOOD), ...turned(c, [[r, 11.7], [r + 0.16, 11.86], [r + 0.2, 12.02]], DARK),
    ...turned(c, [[1.98, 12.02], [1.93, 12.55], [1.75, 13.2], [1.45, 13.8], [1.08, 14.28], [0.7, 14.62]], CONE, CONE_LINE, 0.17), ...turned(c, [[0.8, 14.58], [0.45, 14.92], [0.2, 15.3]], COPPER), ...nearOnly(turned(c, [[0.12, 15.28], [0.1, 15.7], [0.19, 15.85], [0.05, 16.15]], COPPER2)),
  ];
};

const brickwork = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart => block4(a0, b0, a1, b1, y0, y1, BRICK, 'brick', MORTAR);
const ribbed = (c: number, face: number): RoofPart[] => {
  const F = side([c - 0.85, face], [c + 0.85, face]).F, m = 0.85, back = face - 1.15, sweep = [[0.85, 11.5], [0.79, 11.85], [0.68, 12.3], [0.6, 12.75]] as const;
  return [
    brickwork(c - 0.85, back, c + 0.85, face, 9.35, 11.5), ...sweep.slice(1).map(([x, y], i) => { const [x0, y0] = sweep[i]!; return hull(BRICK, ...([[x0, y0], [x, y]] as const).flatMap(([w, v]): P3[] => [[c - w, back + 0.85 - w, v], [c + w, back + 0.85 - w, v], [c + w, face, v], [c - w, face, v]])); }),
    brickwork(c - 0.58, back + 0.24, c + 0.58, face, 12.75, 14.9), prism([[c - 0.7, back + 0.14], [c + 0.7, back + 0.14], [c + 0.7, face + 0.12], [c - 0.7, face + 0.12]], 14.74, 15, TERRA), brickwork(c - 0.6, back + 0.22, c + 0.6, face + 0.02, 15, 15.8), prism([[c - 0.67, back + 0.17], [c + 0.67, back + 0.17], [c + 0.67, face + 0.08], [c - 0.67, face + 0.08]], 15.66, 15.88, BRICK),
    ...nearOnly([
      ...[-0.5, -0.17, 0.17, 0.5].map((d) => bar(F, m + d - 0.09, m + d + 0.09, 12.6, 14.74, 0.07, BRICK)), ...[-1, 1].flatMap((k) => [-0.75, -0.35].map((d) => { const G = side(k < 0 ? [c - 0.58, back] : [c + 0.58, face], k < 0 ? [c - 0.58, face] : [c + 0.58, back]).F; return bar(G, 0.58 + (d + 0.55) * 1.3 - 0.09, 0.58 + (d + 0.55) * 1.3 + 0.09, 12.75, 14.74, 0.06, BRICK); })),
      prism([[c - 0.66, back + 0.18], [c + 0.66, back + 0.18], [c + 0.66, face + 0.09], [c - 0.66, face + 0.09]], 14, 14.1, BRICK), bar(F, m - 0.86, m + 0.86, 11.46, 11.58, 0.06, BRICK), bar(F, m - 0.52, m + 0.52, 10.2, 10.26, 0.04, TERRA), bar(F, m - 0.52, m + 0.52, 11.04, 11.12, 0.06, TERRA), ...range(7).map((i) => bar(F, m - 0.5 + i * 0.155, m - 0.42 + i * 0.155, 10.95, 11.06, 0.06, TERRA)),
      ...[-0.34, 0, 0.34].map((d) => prism(ring([c + d, face - 0.4], 0.12, range(6).map((i) => i * 60)), 15.85, 15.98, TERRA)),
    ]),
  ];
};
const chimneys = (): RoofPart[] => {
  const { a0, a1, b0, b1 } = STACK, w = 0.1, ringOf = (d: number): AB[] => [[a0 - d, b0 - d], [a1 + d, b0 - d], [a1 + d, b1 + d], [a0 - d, b1 + d]], X = wallAt([a1, b1], [a1, b0]), F = X.F;
  return [
    ...ribbed(-8.35, 6.62), ...ribbed(1.62, 4.88),
    brickwork(-4.45, 1.65, -3.25, 2.35, 13.9, 16.35), prism([[-4.52, 1.58], [-3.18, 1.58], [-3.18, 2.42], [-4.52, 2.42]], 16.2, 16.4, BRICK), ...nearOnly(range(4).map((i) => prism(ring([-4.3 + i * 0.3, 2], 0.11, range(6).map((j) => j * 60)), 16.4, 16.82, '#6a3f33'))),
    brickwork(-10.95, 1.3, -10.25, 2.1, 11, 14.75), prism([[-11.01, 1.24], [-10.19, 1.24], [-10.19, 2.16], [-11.01, 2.16]], 14.62, 14.85, BRICK),
    prism(ringOf(0.1), 14.35, 14.5, BRICK), prism(ringOf(0.08), 14.5, 14.72, BRICK), prism(ringOf(0.24), 14.72, 14.95, DARK), ...[-0.3, 0.3].map((d) => prism(ring([(a0 + a1) / 2, (b0 + b1) / 2 + d], 0.24, range(10).map((i) => i * 36)), 14.9, 15.35, '#8d9496')),
    bar(F, 0.36, 0.9, 8, 14.3, 0.1, BRICK), ...nearOnly([-1, 1].flatMap((k) => [0, 1].map((j) => { const s = k < 0 ? 0.12 : F.length - 0.12; return bar(F, s - 0.2, s + 0.2, 10.32 - j * 0.42, 10.44 - j * 0.42, 0.18 - j * 0.06, DARK); }))),
    ...nearOnly([prism(ringOf(w), 10.24, 10.32, BRICK)]),
  ];
};

const onBow = (a: number): AB => { const i = Math.max(0, BOW.findIndex((p) => p[0] >= a) - 1), p = BOW[i]!, q = BOW[i + 1]!, t = (a - p[0]) / (q[0] - p[0]); return [a, p[1] + (q[1] - p[1]) * t]; };
const wing = (): RoofPart[] => {
  const flat = side([4.25, WING.b], [WING.a1, WING.b]), east = side([WING.a1, WING.b], [WING.a1, 7.95]), west = side([WING.a0, 7.55], [WING.a0, WING.b]);
  const lights = [[-0.05, 0.62], [0.95, 1.62], [1.94, 2.61], [2.94, 3.61]] as const, y0 = 3.27, y1 = 4.45, arc = (a0: number, a1: number): AB[] => [onBow(a0), ...BOW.filter((p) => p[0] > a0 && p[0] < a1), onBow(a1)];
  const leads = (F: Face, s0: number, s1: number): RoofPart[] => (['courses', 'ribs'] as const).map((dir): RoofPart => ({ type: 'scoreLines', faces: [[F.at3(s0, 0, y0 + 0.05), F.at3(s1, 0, y0 + 0.05), F.at3(s1, 0, y1 - 0.05), F.at3(s0, 0, y1 - 0.05)]], dir, pitch: dir === 'courses' ? 0.17 : 0.12, width: 0.014, out: 0.035, colour: '#8a8f8c' }));
  const frame = (F: Face, s0: number, s1: number): RoofPart[] => [bar(F, s0 - 0.3, s1 + 0.3, y1, 4.93, 0.05, STONE), ...[[s0 - 0.24, s0], [s1, s1 + 0.24]].map(([p, q]) => bar(F, p!, q!, 2.85, y1, 0.05, STONE)), bar(F, s0 - 0.24, s1 + 0.24, 2.85, y0, 0.05, STONE), ...nearOnly(range(3).flatMap((i) => [bar(F, s0 - 0.38, s0 - 0.2, 3.1 + i * 0.6, 3.38 + i * 0.6, 0.05, STONE), bar(F, s1 + 0.2, s1 + 0.38, 3.1 + i * 0.6, 3.38 + i * 0.6, 0.05, STONE)]))];
  const parts: RoofPart[] = [];
  for (const [p, q] of lights) { const F = forward(side(onBow(p), onBow(q)).F, 0.03); LEADED.add(F, 0, F.length, y0, y1); parts.push(...leads(F, 0, F.length)); }
  { const s0 = flat.s(5.28), s1 = flat.s(6.02); LEADED.add(forward(flat.F, 0.02), s0, s1, y0, y1); parts.push(...leads(forward(flat.F, 0.02), s0, s1), ...frame(flat.F, s0, s1), flat.F.solid(box(s0 - 0.1, s1 + 0.1, 2.78, 2.9), 0, 0.22, DARK)); }
  for (const [b0, b1] of [[13.4, 12.5], [9.3, 8.55]] as const) { const s0 = east.s(b0), s1 = east.s(b1); parts.push(...frame(east.F, s0, s1), bar(east.F, s0, s1, y0, y1, 0.02, '#7a3b2b')); }
  { const s0 = west.s(9.9), s1 = west.s(12.5); parts.push(...frame(west.F, s0, s1), bar(west.F, s0, s1, y0, y1, 0.02, '#7a3b2b'), ...[1, 2].map((i) => bar(west.F, s0 + ((s1 - s0) * i) / 3 - 0.09, s0 + ((s1 - s0) * i) / 3 + 0.09, y0, y1, 0.07, STONE))); }
  const stone = arc(-0.3, 3.9);
  parts.push(course(stone, y1, 4.95, 0.07, STONE), course(arc(-0.3, 3.9), 2.98, y0, 0.07, STONE), course(arc(-0.24, 3.84), 2.8, 2.98, 0.2, DARK), hull(LEAD, ...lift(outer(arc(-0.2, 1.8), 0.05), 3.27), ...lift(outer(arc(-0.2, 1.8), 0.2), 2.98)), hull(LEAD, ...lift(outer(arc(1.8, 3.8), 0.05), 3.27), ...lift(outer(arc(1.8, 3.8), 0.2), 2.98)));
  for (const [p, q] of [[-0.3, -0.05], [0.62, 0.95], [1.62, 1.94], [2.61, 2.94], [3.61, 3.9]] as const) { const F = side(onBow(p), onBow(q)).F, m = F.length / 2; parts.push(bar(F, 0, F.length, y0, y1, 0.07, STONE), ...shaft(F, m, y0, y1, 0.075, 0.17, DRESSED)); }
  for (const [p, q] of [[0.25, 1.25], [2.3, 3.2]] as const) { const F = forward(side(onBow(p), onBow(q)).F, 0.2); LEADED.add(F, 0, F.length, 0.12, 0.88, { tint: '#3d5a5c' }); parts.push(...nearOnly([...range(6).map((i) => bar(F, 0.08 + (i * (F.length - 0.16)) / 5 - 0.012, 0.08 + (i * (F.length - 0.16)) / 5 + 0.012, 0.12, 0.88, 0.12, '#b9b29a', 0.09)), bar(F, -0.12, F.length + 0.12, 0, 0.12, 0.12, STONE)])); }
  { const F = forward(east.F, 0.12), s = east.s(12.75); LEADED.add(F, s - 0.4, s + 0.4, 0.2, 0.88, { tint: '#3d5a5c' }); }
  return [
    ...parts, course(WING_LINE, 4.95, 5.08, 0.12, DARK), course(WING_LINE, 5.06, 5.24, 0.22, DARK), course(WING_LINE, 5.84, 6, 0.1, DARK),
    ...nearOnly([...[[-1.6, -0.42], [4.3, 4.62], [6.3, 6.65]].map(([p, q]) => bar(side([p!, WING.b], [q!, WING.b]).F, 0, q! - p!, 5.24, 5.84, 0.06, BRICK)), ...[0, 4, 8].map((i) => { const F = side(BOW[i]!, BOW[i + 1]!).F; return bar(F, 0.02, F.length - 0.02, 5.24, 5.84, 0.05, BRICK); })]),
    hull(LEAD, [-1.1, 7.8, 5.9], [6.1, 7.8, 5.9], [6.1, 13.4, 5.9], [3.6, 14.7, 5.9], [0.3, 14.7, 5.9], [-1.1, 13.4, 5.9], [0.9, 8.4, 6.45], [4.2, 8.4, 6.45], [4.2, 12.4, 6.45], [0.9, 12.4, 6.45]),
    prism([[1, 7.4], [3.3, 7.4], [3.3, 11.2], [1, 11.2]], 6.3, 6.98, DARK), hull(LEAD, [0.75, 7.15, 6.98], [3.55, 7.15, 6.98], [3.55, 11.45, 6.98], [0.75, 11.45, 6.98], [1.7, 8.1, 7.3], [2.6, 8.1, 7.3], [2.6, 10.5, 7.3], [1.7, 10.5, 7.3]),
    ...nearOnly([side([1, 11.2], [3.3, 11.2]), side([1, 7.4], [1, 11.2]), side([3.3, 11.2], [3.3, 7.4])].flatMap(({ F }) => range(Math.floor(F.length / 0.42)).map((i) => bar(F, 0.08 + i * 0.42, 0.38 + i * 0.42, 6.5, 6.9, 0.04, '#8b9092')))),
  ];
};
const shoulders = (): RoofPart[] => {
  const X = side([WING.a1, WING.b], [WING.a1, 7.2]), F = X.F, top = 8.1, low = 5.95, n = 6;
  const curve = (b0: number, b1: number): RoofPart[] => {
    const p = (i: number): Pt => { const q = (Math.PI / 2) * (i / n); return [X.s(b1 + (b0 - b1) * Math.cos(q)), top - (top - low) * Math.sin(q)]; };
    return range(n).flatMap((i): RoofPart[] => { const u = p(i), v = p(i + 1), l = u[0] < v[0] ? u : v, r = u[0] < v[0] ? v : u; return [F.solid([[l[0], low - 0.1], [r[0], low - 0.1], r, l], -0.36, 0, BRICK), F.solid([l, r, [r[0], r[1] + 0.13], [l[0], l[1] + 0.13]], -0.42, 0.07, STONE)]; });
  };
  return [
    ...curve(12.25, 13.4), ...curve(9.75, 8.15), course([[WING.a1, 12.3], [WING.a1, 9.7]], low - 0.15, top + 0.05, 0.02, BRICK, 'brick', MORTAR, { depth: 0.4 }), ...[12.3, 9.72].map((b) => bar(F, X.s(b) - 0.15, X.s(b) + 0.15, top - 0.02, top + 0.2, 0.08, STONE, -0.42)),
    hull(STONE, [7.15, 11.25, 7.2], [7.15, 10.8, 7.2], [7.32, 11.25, 7.2], [7.32, 10.8, 7.2], [6.95, 11.25, 7.75], [6.95, 10.8, 7.75]), bar(side([7.15, 12.05], [7.15, 10.05]).F, 0.8, 1.25, 1.3, 7.2, 0.14, BRICK), hull(BRICK, [7.15, 12.05, 7.48], [7.15, 10.05, 7.48], [6.6, 12.05, 7.48], [6.6, 10.05, 7.48], [6.95, 11.7, 8.6], [6.95, 10.45, 8.6], [6.6, 11.7, 8.6], [6.6, 10.45, 8.6]),
  ];
};
const court = (): RoofPart[] => {
  const x0 = -3, x1 = WING.a0, b0 = 11.55, b1 = 12.85, F = side([x0, b1], [x1, b1]).F, G = side([x0, b0], [x0, b1]).F;
  LEADED.add(forward(F, 0.02), 0.08, 1.32, 0.12, 2, { lights: 2, tint: '#5a6a70' }); LEADED.add(forward(G, 0.02), 0.08, 1.22, 0.12, 2, { lights: 2, tint: '#5a6a70' });
  return [prism([[x0, b0], [x1, b0], [x1, b1], [x0, b1]], 0, 2.04, IRON), prism([[x0 - 0.12, b0 - 0.12], [x1, b0 - 0.12], [x1, b1 + 0.12], [x0 - 0.12, b1 + 0.12]], 2.04, 2.16, NAVY),
    hull(WHITE, [x0 - 0.25, b0 - 0.3, 2.42], [x0 - 0.25, b1 + 0.35, 2.42], [x1, b0 - 0.3, 2.42], [x1, b1 + 0.35, 2.42], [x1, b0 - 0.3, 3.05], [x1, b1 + 0.35, 3.05], [x1 - 0.5, b0 - 0.3, 3.02], [x1 - 0.5, b1 + 0.35, 3.02]), prism([[x0 - 0.25, b0 - 0.3], [x1, b0 - 0.3], [x1, b1 + 0.35], [x0 - 0.25, b1 + 0.35]], 2.2, 2.42, NAVY)];
};

const POSTS = [141, 94, 42], EDGE = verandaEdge(0);
const veranda = (): RoofPart[] => {
  const { floor, r, stairs, end } = VERANDA, c = TURRET.c, eave = verandaEdge(0.42), n = eave.length, head = (d: number): AB[] => verandaEdge(d);
  const inner = eave.map((_, i): AB => { const [p] = ring(c, TURRET.r - 0.1, [VERANDA.from + ((VERANDA.to - 14 - VERANDA.from) * Math.min(i, n - 2)) / (n - 2)]) as [AB]; return i === n - 1 ? [E - 0.1, KITCHEN.s] : p; });
  const deck: AB[] = [...verandaEdge(0.08), [E - 0.2, KITCHEN.s], [E - 0.2, S2], [WING.a1 - 0.3, S2 + 1]], rise = floor / stairs.n;
  const post = (p: AB, twin: AB, y0 = floor): RoofPart[] => {
    const l = Math.hypot(...twin), t: AB = [(twin[0] / l) * 0.13, (twin[1] / l) * 0.13], sq = (q: AB, h: number): AB[] => [[q[0] - h, q[1] - h], [q[0] + h, q[1] - h], [q[0] + h, q[1] + h], [q[0] - h, q[1] + h]];
    return [prism(sq(p, 0.2), y0, y0 + 1.12, WOOD), ...[-1, 1].map((k) => prism(sq([p[0] + k * t[0], p[1] + k * t[1]], 0.075), y0 + 1.1, 4.02, WOOD)), ...nearOnly([prism(sq(p, 0.25), y0 + 1.08, y0 + 1.18, WOOD), prism(sq(p, 0.25), 3.3, 3.42, WOOD), prism(sq(p, 0.28), 3.86, 4.02, WOOD)])];
  };
  return [
    { type: 'block', outline: deck.map(([a, b]) => ab(a, b)), y: floor - 0.09, height: 0.09, colour: '#5a4a43' }, ...EDGE.slice(1).map((q, i) => { const F = side(EDGE[i]!, q).F; return bar(F, 0, F.length, 0, floor - 0.08, 0.04, WOOD); }),
    ...range(stairs.n - 1).map((i): RoofPart => slab(i === 0 ? stairs.a - 0.25 : stairs.a + i * stairs.tread - 0.04, stairs.b0, stairs.a + (i + 1) * stairs.tread, stairs.b1, floor - (i + 1) * rise - 0.06, floor - (i + 1) * rise, '#5a4a43')), ...nearOnly([stairs.b0, stairs.b1].map((b) => hull(WOOD, [stairs.a - 0.05, b - 0.03, floor], [stairs.a - 0.05, b + 0.03, floor], [stairs.a - 0.05, b - 0.03, floor - 0.35], [stairs.a - 0.05, b + 0.03, floor - 0.35], [stairs.a + 2, b - 0.03, 0.18], [stairs.a + 2, b + 0.03, 0.18], [stairs.a + 2, b - 0.03, 0], [stairs.a + 2, b + 0.03, 0]))),
    ...[stairs.b1 + 0.05].flatMap((b) => fence([[stairs.a - 0.02, b, floor], [stairs.a + (stairs.n - 1) * stairs.tread, b, rise * 0.9]], 0.92, WOOD, { thick: 0.04, pitch: 0.16, width: 0.045 })), ...fence([[stairs.a + 0.05, stairs.b0 + 0.06, floor], [stairs.a + (stairs.n - 1) * stairs.tread, stairs.b0 + 0.06, rise * 0.9]], 0.92, WOOD, { thick: 0.03, pitch: 0.16, width: 0.045 }),
    ...fence(lift(EDGE.slice(0, -1), floor), 1.02, WOOD, { thick: 0.06, pitch: 0.13, width: 0.05, foot: 0.1, posts: false, rail: 0.09 }),
    ...POSTS.flatMap((d) => { const [p] = ring(c, r, [d]) as [AB]; return post(p, [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]); }), ...post([WING.a1 + 0.12, EDGE[0]![1] - 0.1], [1, 0]).slice(1), ...post([end[0] - 0.02, end[1] + 0.12], [0, 1]).slice(0, 3),
    ...head(0.1).slice(1).map((q, i) => { const F = side(head(0.1)[i]!, q).F; return bar(F, -0.03, F.length + 0.03, 3.98, 4.3, 0, WOOD, -0.2); }),
    ...eave.slice(1).flatMap((q, i): RoofPart[] => { const p = eave[i]!, u = inner[i]!, v = inner[i + 1]!, F = side(p, q).F; return [hull(SHINGLE, [...p, 4.3], [...q, 4.3], [...p, 4.42], [...q, 4.42], [...u, 5.5], [...v, 5.5], [...u, 5.2], [...v, 5.2]), bar(F, -0.02, F.length + 0.02, 4.26, 4.42, 0.07, DARK)]; }),
    slates(eave.slice(1).map((q, i) => [[...eave[i]!, 4.42], [...q, 4.42], [...inner[i + 1]!, 5.5], [...inner[i]!, 5.5]]), 0.16, SHINGLE_LINE),
    prism([...outer(EDGE, -0.12), [E, KITCHEN.s], [E, S2]], 4.2, 4.28, '#85868c'),
    ...([[side([WING.a1, 8], [WING.a1, 6]), 7.05, 0.8, '#5b3a2b'], [side([E, 2.4], [E, KITCHEN.s]), 1.25, 0.98, '#2e2624']] as const).flatMap(([X, b, w, leaf]) => { const s = X.s(b); return [bar(X.F, s - w / 2 - 0.1, s + w / 2 + 0.1, floor, 4.1, 0.05, SASH), bar(X.F, s - w / 2, s + w / 2, floor, 3.4, 0.08, leaf), ...nearOnly([bar(X.F, s - w / 2 + 0.12, s + w / 2 - 0.12, 2.35, 3.25, 0.1, GLASS), bar(X.F, s - w / 2, s + w / 2, 3.48, 4, 0.08, GLASS)])]; }),
  ];
};
const balcony = (): RoofPart[] => {
  const line: AB[] = [[8.18, 3.6], [8.62, 3.25], [8.95, 2.75], [9.14, 2.1], [9.22, 1.4], [9.5, KITCHEN.s]], y = 5.62, back: AB[] = [[E, KITCHEN.s], [E, 2.6], [7.6, 3]], out = outer(line, 0.42), X = side([E, 2.4], [E, KITCHEN.s]);
  const post = ([a, b]: AB, k = 0.1): RoofPart[] => [prism([[a - k, b - k], [a + k, b - k], [a + k, b + k], [a - k, b + k]], y, 8.62, WOOD), ...nearOnly([prism([[a - k * 1.7, b - k * 1.7], [a + k * 1.7, b - k * 1.7], [a + k * 1.7, b + k * 1.7], [a - k * 1.7, b + k * 1.7]], 7.95, 8.08, WOOD), prism([[a - k * 1.5, b - k * 1.5], [a + k * 1.5, b - k * 1.5], [a + k * 1.5, b + k * 1.5], [a - k * 1.5, b + k * 1.5]], y, 6.5, WOOD)])];
  SASHES.add(X.F, X.s(1.72), X.s(0.88), 5.7, 7.95, { rail: 0.4 });
  return [
    prism([...line, ...back], 5.3, y, WOOD), course(line, 5.42, 5.6, 0.14, DARK), course(line, 5.6, 5.66, 0.2, '#a39c93'),
    ...line.slice(1).flatMap((q, i): RoofPart[] => { const F = side(line[i]!, q).F, n = Math.max(1, Math.round(F.length / 0.21)); return [bar(F, 0, F.length, 5.72, 6.42, 0, WOOD, -0.08), ...nearOnly([bar(F, -0.02, F.length + 0.02, 6.4, 6.5, 0.04, WOOD, -0.12), ...range(2 * n).map((j) => { const s = (((j % n) + 0.5) * F.length) / n, v = 5.83 + Math.floor(j / n) * 0.26; return bar(F, s - 0.065, s + 0.065, v, v + 0.16, 0.012, '#1e1817', -0.02); })])]; }),
    ...fence(lift(line, 6.5), 0.32, IRON, { posts: false, pitch: 9, foot: 0.02 }).filter((p) => p.type === 'crystal'),
    ...post([9.18, 1.4], 0.12), ...post([9.4, KITCHEN.s + 0.12]), ...post([8.3, 3.4]), ...line.slice(1).map((q, i) => { const F = side(line[i]!, q).F; return bar(F, -0.03, F.length + 0.03, 8.36, 8.82, 0.06, WOOD, -0.2); }), prism([...line, ...back], 8.6, 8.7, '#85868c'),
    hull(SHINGLE, ...lift(out, 8.82), ...lift(out, 8.94), [E, KITCHEN.s, 10.6], [E, 2.6, 10.3], [7.6, 3, 9.6], [E, KITCHEN.s, 8.82], [E, 2.6, 8.82]), ...out.slice(1).map((q, i) => { const F = side(out[i]!, q).F; return bar(F, -0.02, F.length + 0.02, 8.78, 8.95, 0.07, DARK); }),
    ...nearOnly([prism([[9.32, 1.3], [9.42, 1.3], [9.42, 1.4], [9.32, 1.4]], 5.4, 8.8, WOOD), prism([[9.42, 1.2], [9.52, 1.2], [9.52, 1.3], [9.42, 1.3]], 0.1, 4.3, WOOD)]),
  ];
};

const porch = (): RoofPart[] => {
  const { floor, spring, crown, a1, b1, w, n, steps } = PORCH, f = side([W, N], [W, b1]), g = side([a1, N], [W, N]), back = side([a1, N], [a1, b1]), rise = floor / steps.n, deep = 0.55;
  const over = (F: Face, c: number, r: number, s0: number, s1: number): RoofPart[] => {
    const k = 8, p = (i: number): Pt => [c - r * Math.cos((Math.PI * i) / k), spring + r * Math.sin((Math.PI * i) / k)], top = crown + 0.08;
    return [...range(k).map((i) => { const u = p(i), v = p(i + 1); return F.solid([u, v, [v[0], top], [u[0], top]], -deep, 0, BRICK); }), bar(F, s0, c - r, spring, top, 0, BRICK, -deep), bar(F, c + r, s1, spring, top, 0, BRICK, -deep)];
  };
  const pier = (F: Face, s0: number, s1: number): RoofPart[] => [bar(F, s0, s1, 0, spring - 0.34, 0.02, STONE, -deep), bar(F, s0 - 0.05, s1 + 0.05, spring - 0.34, spring + 0.02, 0.09, DRESSED, -deep), bar(F, s0 - 0.06, s1 + 0.06, floor + 0.35, floor + 0.62, 0.1, STONE, -deep), ...range(2).flatMap((i) => shaft(F, s0 + ((s1 - s0) * (i + 0.5)) / 2, floor + 0.62, spring - 0.3, 0.13, 0.12, DRESSED))];
  const c = f.s(w.b), d = g.s(n.a), room: AB[] = [[W - 0.12, N + 0.02], [a1 + 0.02, N + 0.02], [a1 + 0.02, b1], [W - 0.12, b1]], door = back.s(-4.55);
  return [
    { type: 'block', outline: room.map(([a, b]) => ab(a, b)), y: 0, height: floor, colour: STEP }, rough([[a1, N], [W, N], [W, N + 0.35]], 0, floor + 0.35, 0.12),
    ...over(f.F, c, w.r, 0, f.F.length), ...pier(f.F, 0.02, c - w.r), ...pier(f.F, c + w.r, f.F.length), ...ringStones(f.F, c, 2 * w.r, spring, STONE, { deep: 0.5, out: 0.1, k: 11, t0: -0.3 }), ...nearOnly(ringStones(f.F, c, 2 * w.r + 1, spring, DRESSED, { deep: 0.1, out: 0.16, k: 11 })),
    ...over(g.F, d, n.r, 0, g.F.length), ...pier(g.F, 0.02, d - n.r).slice(0, 3), ...pier(g.F, d + n.r, g.F.length).slice(0, 3), ...ringStones(g.F, d, 2 * n.r, spring, STONE, { deep: 0.4, out: 0.1, k: 9, t0: -0.3 }), bar(g.F, d - n.r, d + n.r, floor, floor + 0.62, 0.02, STONE, -deep), bar(g.F, d - n.r - 0.05, d + n.r + 0.05, floor + 0.62, floor + 0.74, 0.08, DRESSED, -deep - 0.05),
    ...[side([a1, N], [W, N]), side([W, N], [W, b1])].map(({ F }) => ({ type: 'wallCourse', path: [F.at(0, 0.012), F.at(F.length, 0.012)], y: crown + 0.06, height: 5.56 - crown - 0.06, depth: 0.1, colour: BRICK, surface: 'brick', mortar: MORTAR, closed: false }) as RoofPart),
    prism(room.map(([a, b]): AB => [Math.max(a, W + 0.03), b]), crown - 0.02, crown + 0.06, SOFFIT),
    bar(back.F, door - 0.95, door + 0.95, floor, 4.05, 0.08, SASH), bar(back.F, door - 0.5, door + 0.5, floor, 3.35, 0.12, '#2a211f'), ...nearOnly([bar(back.F, door - 0.36, door + 0.36, 2.2, 3.2, 0.14, GLASS), ...[-0.72, 0.72].map((k) => bar(back.F, door + k - 0.14, door + k + 0.14, 1.9, 3.3, 0.1, GLASS)), bar(back.F, door - 0.8, door + 0.8, 3.48, 3.92, 0.1, GLASS), F6(back.F, door + 0.4)]),
    ...range(steps.n - 1).map((i) => slab(W - 0.1 - (i + 1) * steps.tread, steps.b0, W - 0.08 - i * steps.tread, steps.b1, 0, floor - (i + 1) * rise, STEP)),
    ...fence([[W - 0.15, -3.95, floor], [W - 0.1 - (steps.n - 1) * steps.tread, -3.95, rise]], 0.9, IRON, { pitch: 1.7, posts: true }),
    rough([[-12.78, 1.12], [-13, 1.45], [-13, 5.05], [-13.6, 5.5]], 0, 1.3, 0.1), prism([[-13.05, 1.3], [-13.05, 5.4], [W, 5.4], [W, 2.2], [-12.6, 1.2]], 0, 1.18, STEP), course([[-12.78, 1.12], [-13, 1.45], [-13, 5.05]], 1.28, 1.4, 0.16, DRESSED, undefined, undefined, { depth: 0.36 }), course([[-12.78, 1.12], [-13, 1.45], [-13, 5.05]], 1.4, 1.8, 0.05, STONE, undefined, undefined, { depth: 0.2 }), course([[-12.78, 1.12], [-13, 1.45], [-13, 5.05]], 1.8, 1.93, 0.12, DRESSED, undefined, undefined, { depth: 0.32 }),
    ...nearOnly(range(15).map((i) => bar(side([-13, 1.45], [-13, 5.05]).F, 0.1 + i * 0.24, 0.2 + i * 0.24, 1.45, 1.72, 0.1, DRESSED))), ...downpipeWest([W, 2.75]),
  ];
};
const F6 = (F: Face, s: number): RoofPart => F.solid(disc(s, 2.05, 0.05, 6), 0.1, 0.17, '#b08a3c');
const downpipeWest = (p: AB): RoofPart[] => nearOnly([prism([[p[0] - 0.14, p[1] - 0.05], [p[0] - 0.03, p[1] - 0.05], [p[0] - 0.03, p[1] + 0.05], [p[0] - 0.14, p[1] + 0.05]], 1.3, 8.6, WOOD)]);

const boards = (): RoofPart[] => {
  const one = (l: AB, r: AB): RoofPart[] => {
    const F = side(l, r).F, L = F.length;
    return [bar(F, 0.08, L - 0.08, 0.75, 1.75, 0.03, WHITE, -0.03), ...[0.05, L - 0.05].map((s) => bar(F, s - 0.05, s + 0.05, 0, 1.85, 0.05, WHITE)), ...nearOnly([bar(F, 0.18, 0.6, 1.2, 1.65, 0.036, '#2a62a8'), ...lettering(F, 0.68, 1.47, 0.16, 'NEWMAN', '#2a4f8a', { t: 0.03, deep: 0.03, bold: 0.24 }), ...lettering(F, 0.68, 1.22, 0.16, 'CENTRE', '#2a4f8a', { t: 0.03, deep: 0.03, bold: 0.24 }), bar(F, 0.18, L - 0.18, 0.9, 0.96, 0.036, '#8ba4c4')])];
  };
  return [...one([-13.9, -8], [-13.9, -6.4]), ...one([10.3, 4.6], [11.6, 3.5])];
};

const parts: RoofPart[] = [
  ...courses(), ...windows(), ...bays(), ...blind(), ...roofs(), ...streetGable(), ...hoskinGable(), ...northGables(), ...driveGable(), ...drive(), ...tower(), ...turret(), ...chimneys(), ...wing(), ...shoulders(), ...court(), ...veranda(), ...balcony(), ...porch(), ...boards(),
];
export default {
  osm: 'w22201015',
  name: 'Newman Centre',
  style: 'blank', wall: BRICK, roof: LEAD, trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [...finely(parts), ...SASHES.parts(), ...LEADED.parts()],
} satisfies BuildingProfile;
