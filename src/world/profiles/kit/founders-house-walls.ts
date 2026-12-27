import type { RoofPart } from '../../appearance/profile.ts';
import { bar, box, BRICK, brick, course, CREAM, CREAM_DARK, SOFFIT, disc, GLASS, GUTTER, IVY, LEADED, pipe, range, RED, ROCK, ROCK_JOINT, RUBBLE, SASH, SASHES, SHADE, STONE, STONE_DARK, teeth, type Pt } from './founders-house-pieces.ts';
import { HOUSE, MID, NORTH, NORTH_DOOR, PORCH, side, SUN, type AB } from './founders-house-plan.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, ringStones, type Face } from './stonework.ts';

export const FRONT = side([HOUSE.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b1]), EAST = side([HOUSE.a1, HOUSE.b1], [NORTH.a1, NORTH.b0]), END = side([NORTH.a1, NORTH.b0], [NORTH.a0, NORTH.b0]);
const RETURN = side([NORTH.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b0]), WING = side([NORTH.a0, NORTH.b0], [NORTH.a0, HOUSE.b0]), SOUTH = side([HOUSE.a0, HOUSE.b1], [HOUSE.a1, HOUSE.b1]);
const SUN_W = side([SUN.a0, HOUSE.b1], [SUN.a0, SUN.b1]), SUN_S = side([SUN.a0, SUN.b1], [SUN.a1, SUN.b1]), SUN_E = side([SUN.a1, SUN.b1], [SUN.a1, HOUSE.b1]);
export const GABLE_HALF = 3.7;
const [doorL, doorR] = [NORTH_DOOR.a + NORTH_DOOR.half + 0.12, NORTH_DOOR.a - NORTH_DOOR.half - 0.12];

function courses(): RoofPart[] {
  const south: AB[] = [[HOUSE.a0, MID + PORCH.half + PORCH.pier], [HOUSE.a0, HOUSE.b1], [SUN.a0, HOUSE.b1], [SUN.a0, SUN.b1], [SUN.a1, SUN.b1]], sunE: AB[] = [[SUN.a1, SUN.b1], [SUN.a1, HOUSE.b1 + 0.05]];
  const eastS: AB[] = [[HOUSE.a1, HOUSE.b1], [HOUSE.a1, -1.45]], eastN: AB[] = [[HOUSE.a1, -3.25], [HOUSE.a1, NORTH.b0], [doorL, NORTH.b0]], north: AB[] = [[doorR, NORTH.b0], [NORTH.a0, NORTH.b0], [NORTH.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b0], [HOUSE.a0, MID - PORCH.half - PORCH.pier]];
  const sunS: AB[] = [[SUN.a0, SUN.b1], [SUN.a1, SUN.b1]], low = [south.slice(0, 4), sunE, eastS, eastN, north];
  const string: AB[] = [[HOUSE.a1, -4.85], [HOUSE.a1, NORTH.b0], [NORTH.a0, NORTH.b0], [NORTH.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b1]], stringE: AB[] = [[HOUSE.a1, HOUSE.b1], [HOUSE.a1, 0]];
  const cornice: AB[][] = [[[HOUSE.a0, MID + GABLE_HALF], [HOUSE.a0, HOUSE.b1], [HOUSE.a1, HOUSE.b1], [HOUSE.a1, NORTH.b0]], [[NORTH.a0, NORTH.b0], [NORTH.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b0], [HOUSE.a0, MID - GABLE_HALF]]];
  const sun: AB[] = [[SUN.a0, HOUSE.b1 + 0.04], [SUN.a0, SUN.b1], [SUN.a1, SUN.b1], [SUN.a1, HOUSE.b1 + 0.04]];
  return [
    ...low.flatMap((p) => [course(p, 0, 0.22, 0.09, STONE), course(p, 0.22, 1.02, 0.06, BRICK, 'brick'), course(p, 1.02, 1.16, 0.13, RED), course(p, 1.38, 1.5, 0.08, RED)]),
    course(sunS, 0, 1.12, 0.13, ROCK, 'rough-stone', { mortar: ROCK_JOINT }), course(sunS, 1.16, 1.28, 0.16, RED), course(sunS, 1.38, 1.5, 0.12, RED), course([[SUN.a1, SUN.b1], [SUN.a1, 7.6]], 0, 0.55, 0.12, RUBBLE, 'rough-stone', { mortar: '#6f6352' }),
    ...[south, north].map((p) => course(p, 1.74, 1.9, 0.14, STONE)), ...[sunE, eastS, eastN].map((p) => course(p, 1.56, 1.67, 0.1, STONE)),
    ...[string, stringE].flatMap((p) => [course(p, 5.3, 5.46, 0.11, STONE), course(p, 5.14, 5.3, 0.03, SHADE), teeth(p, 5.17, 5.3, 0.075, 0.2, 0.11, BRICK)]),
    ...cornice.flatMap((p) => [course(p, 7.42, 7.84, 0.07, CREAM), course(p, 7.84, 7.98, 0.1, CREAM_DARK), teeth(p, 7.85, 7.98, 0.15, 0.16, 0.09, CREAM), course(p, 7.98, 8.1, 0.24, CREAM), course(p, 8.08, 8.2, 0.64, SOFFIT), course(p, 8.12, 8.33, 0.78, GUTTER, undefined, { depth: 0.2 })]),
    course(sun, 4.17, 4.34, 0.1, RED), course(sun, 4.34, 4.78, 0.05, CREAM), course(sun, 4.76, 4.87, 0.34, SOFFIT), course(sun, 4.87, 5.06, 0.44, GUTTER, undefined, { depth: 0.3 }),
  ];
}
function great(c: number): RoofPart[] {
  const { F, s } = FRONT, m = s(c), w = 2.9, y = 1.9, spring = 2.48, head = archOutline(m, y, w, spring, w / 2, 8), p = 0.62;
  const frame = F.solid(head, -0.05, 0.05, SASH), white = (s0: number, s1: number, y0: number, y1: number, out = 0.16): RoofPart => bar(F, s0, s1, y0, y1, out, SASH);
  return [
    { ...frame, glass: GLASS, bands: [{ from: F.at3(m, 0.05, y + 0.08), to: F.at3(m, 0.05, y + 2.05), width: w - 0.14 }] },
    ...nearOnly([
      ...ringStones(F, m, w - 0.24, spring, SASH, { deep: 0.13, out: 0.15, k: 14, t0: 0 }), ...[-1, 1].map((k) => white(m + k * (w / 2 - 0.065) - 0.065, m + k * (w / 2 - 0.065) + 0.065, y, spring)),
      ...[-1, 1].map((k) => white(m + k * p - 0.12, m + k * p + 0.12, y, 3.72)), white(m - w / 2, m + w / 2, y, y + 0.1), white(m - p, m + p, 3.05, 3.24), ...[-1, 1].map((k) => white(m + k * 1.05 - 0.36, m + k * 1.05 + 0.36, 2.72, 2.79, 0.14)),
      ...ringStones(F, m, w, spring, RED, { deep: 0.4, out: 0.07, k: 14 }), ...ringStones(F, m, w + 0.8, spring, BRICK, { deep: 0.12, out: 0.13, k: 28 }).filter((_, i) => i % 2 === 0), ...ringStones(F, m, w + 0.86, spring, STONE_DARK, { deep: 0.1, out: 0.09, k: 14 }),
      ...[-1, 1].flatMap((k) => [bar(F, ...pair(m + k * (w / 2), m + k * (w / 2 + 0.4)), y, spring, 0.07, RED), bar(F, ...pair(m + k * (w / 2 + 0.42), m + k * (w / 2 + 0.53)), y, spring, 0.1, STONE_DARK)]),
      F.solid([[m - 0.17, 3.95], [m + 0.17, 3.95], [m + 0.27, 5.14], [m - 0.27, 5.14]], 0, 0.17, STONE),
    ]),
  ];
}
const pair = (p: number, q: number): [number, number] => (p < q ? [p, q] : [q, p]);
function front(): RoofPart[] {
  const { F, s } = FRONT, near: RoofPart[] = [], at = (b: number, w: number, y0: number, y1: number, out: number, colour = BRICK): RoofPart => bar(F, s(b) - w / 2, s(b) + w / 2, y0, y1, out, colour);
  for (const b of [-7.7, MID, 4.52]) SASHES.add(F, s(b - 0.535), s(b + 0.535), 5.47, 7.33, { rail: 6.34, leaded: true });
  for (const b of [-4.82, 1.84]) {
    SASHES.add(F, s(b - 0.37), s(b + 0.37), 6.55, 7.28, { sill: 0.14 });
    near.push(at(b, 0.8, 6.02, 6.42, 0.05), ...[-0.3, -0.1, 0.1, 0.3].map((d) => at(b + d, 0.1, 5.92, 6.02, 0.06, STONE)));
  }
  const strips = [-1, 1].map((k) => MID + k * 4.42);
  near.push(...strips.flatMap((b) => [at(b, 0.5, 6.35, 7.18, 0.09, SHADE), ...[-0.2, 0, 0.2].map((d) => F.solid(box(s(b + d) - 0.06, s(b + d) + 0.06, 6.4, 7.2), 0, 0.17, RED)), at(b, 0.56, 7.18, 7.42, 0.19, BRICK)]));
  const [l, r] = [s(-3.92), s(-2.6)], flue = [[l, l + 0.36, 5.46, 9.9], [r - 0.34, r, 5.46, 9.9], [l + 0.36, r - 0.34, 6.18, 6.42], [l + 0.36, r - 0.34, 9.6, 9.9]] as const;
  near.push(...range(3).map((i) => bar(F, l + 0.42 + i * 0.24, l + 0.53 + i * 0.24, 5.58, 6.02, 0.012, SHADE)));
  return [
    ...great(MID - 4.6), ...great(MID + 4.6), ...strips.map((b) => brick(F, [[s(b) - 0.28, 0.08], [s(b) + 0.28, 0.08]], 5.46, 7.42, 0.12)),
    ...flue.map(([a, b, y0, y1]) => brick(F, [[a, 0.06], [b, 0.06]], y0, y1, 0.1)), ...nearOnly(near),
    ...oriel(F, s(MID + 0.04)), ...porthole(F, s(0.7), 9.55),
    ...[-5.55, 3.2].flatMap((b) => nearOnly([at(b, 0.95, 0.24, 0.74, 0.075, SHADE), ...range(7).map((i) => at(b - 0.42 + i * 0.14, 0.03, 0.24, 0.74, 0.11, LEADED))])),
  ];
}
function oriel(F: Face, c: number): RoofPart[] {
  const out = 0.55, w = 1.12, f = 0.66, y0 = 8.42, y1 = 10.3, body = (g: number, lo: number, hi: number, colour: string, k = 1): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: [lo, hi].flatMap((y, i) => { const e = i ? g : g * k + (k - 1) * 0.35; return [F.at3(c - w - e, 0, y), F.at3(c - f - e * 0.6, out + e, y), F.at3(c + f + e * 0.6, out + e, y), F.at3(c + w + e, 0, y)]; }) });
  const q = (g: number, p: Pt, r: Pt): number[] => { const d = Math.hypot(r[0] - p[0], r[1] - p[1]); return [p[0] + ((r[0] - p[0]) * g) / d, p[1] + ((r[1] - p[1]) * g) / d, r[0] - ((r[0] - p[0]) * g) / d, r[1] - ((r[1] - p[1]) * g) / d]; };
  const planes = [[[c - w, 0], [c - f, out]], [[c - f, out], [c + f, out]], [[c + f, out], [c + w, 0]]] as [Pt, Pt][], lights = planes.map(([p, r]) => q(0.12, p, r)), lo = y0 + 0.13, hi = y1 - 0.2;
  const faces = lights.map(([s0, t0, s1, t1]) => [F.at3(s0!, t0!, lo), F.at3(s1!, t1!, lo), F.at3(s1!, t1!, hi), F.at3(s0!, t0!, hi)]);
  return [
    { ...body(0, y0, y1, SASH), glass: GLASS, bands: lights.map(([s0, t0, s1, t1]) => ({ from: F.at3(s0!, t0!, (lo + hi) / 2), to: F.at3(s1!, t1!, (lo + hi) / 2), width: hi - lo })) },
    { type: 'scoreLines', faces, dir: 'courses', pitch: (hi - lo) / 6, start: lo, width: 0.022, out: 0.062, colour: LEADED }, { type: 'scoreLines', faces: [faces[1]!], dir: 'ribs', pitch: 0.36, width: 0.022, out: 0.062, colour: LEADED }, { type: 'scoreLines', faces: [faces[0]!, faces[2]!], dir: 'ribs', pitch: 0.2, width: 0.022, out: 0.062, colour: LEADED },
    F.solid([[c - w - 0.02, y0], [c + w + 0.02, y0], [c + w - 0.42, 7.95], [c - w + 0.42, 7.95]], 0, 0.2, CREAM), body(0.06, y0 - 0.06, y0 + 0.06, STONE),
    ...nearOnly([body(0.02, y0 - 0.32, y0 - 0.06, CREAM, -1), ...[-0.5, 0.5].map((d) => hullOn(F, CREAM, [[c + d - 0.08, 0, 7.98], [c + d + 0.08, 0, 7.98], [c + d - 0.08, 0.5, y0 - 0.06], [c + d + 0.08, 0.5, y0 - 0.06], [c + d - 0.08, 0.28, 8.02], [c + d + 0.08, 0.28, 8.02], [c + d - 0.08, 0, y0 - 0.06], [c + d + 0.08, 0, y0 - 0.06]])), bar(F, c - 0.75, c + 0.75, 7.78, 7.93, 0.07, RED)]),
  ];
}
const hullOn = (F: Face, colour: string, pts: readonly (readonly [s: number, t: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(([s, t, y]) => F.at3(s, t, y)) });
const porthole = (F: Face, s: number, y: number): RoofPart[] => [
  { ...F.solid(disc(s, y, 0.3, 12), -0.05, 0.04, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.04, y - 0.23), to: F.at3(s, 0.04, y + 0.23), width: 0.46 }] },
  ...nearOnly(range(12).map((i) => { const p = (g: number, k: number): Pt => [s + g * Math.cos((Math.PI * k) / 6), y + g * Math.sin((Math.PI * k) / 6)]; return F.solid([p(0.23, i), p(0.23, i + 1), p(0.31, i + 1), p(0.31, i)], 0, 0.11, SASH); })),
];
function east(): RoofPart[] {
  const { F, s } = EAST, add = (b0: number, b1: number, y0: number, y1: number, o = {}): void => SASHES.add(F, s(b0), s(b1), y0, y1, { rail: (y0 + y1) / 2, sill: 0.14, ...o }), BLIND = '#b9b6a4';
  add(2.22, 3.17, 5.46, 7.33); add(0.06, 0.68, 5.46, 7.33); add(-1.15, -0.44, 4.6, 7.33, { rail: 5.95 }); add(-2.31, -1.64, 3.8, 7.33, { rail: 5.7 });
  add(-4.38, -3.57, 4.33, 6.08, { tint: BLIND }); add(-5.7, -5.18, 5.6, 7.3); add(-7.75, -7.02, 5.6, 7.3); add(-6.16, -5.32, 1.95, 3.81); add(-8.1, -7.06, 2.65, 3.81); add(-4.38, -3.59, 1.67, 2.7, { tint: BLIND, sill: 0 }); add(-2.4, -1.62, 1.08, 2.08, { tint: BLIND });
  const arch = (b: number): RoofPart[] => { const m = s(b), y = 2.27, w = 1.2, spring = 2.65; return [
    { ...F.solid(archOutline(m, y, w, spring, w / 2, 8), -0.05, 0.05, SASH), glass: GLASS, bands: [{ from: F.at3(m, 0.05, y + 0.1), to: F.at3(m, 0.05, spring + 0.55), width: 1 }] },
    ...nearOnly([...ringStones(F, m, w - 0.2, spring, SASH, { deep: 0.1, out: 0.12, k: 8, t0: 0 }), ...[-1, 1].map((k) => bar(F, ...pair(m + k * 0.5, m + k * 0.6), y, spring, 0.12, SASH)), bar(F, m - 0.6, m + 0.6, y, y + 0.1, 0.12, SASH), ...ringStones(F, m, w, spring, RED, { deep: 0.36, out: 0.05, k: 10 }), ...ringStones(F, m, w + 0.72, spring, STONE_DARK, { deep: 0.07, out: 0.09, k: 10 }), ...[-1, 1].map((k) => bar(F, ...pair(m + k * 0.6, m + k * 0.96), y, spring, 0.05, RED))]),
  ]; };
  return [
    ...arch(2.71), ...arch(0.4), ...nearOnly([bar(F, s(3.78), s(-0.66), 2.13, 2.27, 0.12, STONE), bar(F, s(-7.9), s(-8.9), 0.3, 0.75, 0.075, SHADE), ...range(6).map((i) => bar(F, s(-7.98) + i * 0.16, s(-7.98) + 0.03 + i * 0.16, 0.3, 0.75, 0.1, LEADED))]),
    brick(F, [[s(-9.12), 0.08], [s(-10.02), 0.08]], 1.67, 7.42, 0.12), ...pipe(F, s(-3.05), 0.1, 7.7), ...pipe(F, s(5.45), 0.1, 7.7),
  ];
}
function north(): RoofPart[] {
  const { F, s } = END, W = WING.F;
  SASHES.add(F, s(2.1), s(3), 1.92, 3.75, { rail: 2.85, sill: 0.14 }); SASHES.add(F, s(0.83), s(1.67), 5.46, 7.1, { rail: 6.3 }); SASHES.add(F, s(-0.42), s(0.32), 5.46, 7.1, { rail: 6.3 }); SASHES.add(F, s(0.85), s(1.6), 8.95, 10.45, { rail: 9.7, sill: 0.14 });
  SASHES.add(W, WING.s(-11.1), WING.s(-10.34), 1.9, 3.95, { rail: 2.95 });
  const m = s(NORTH_DOOR.a), f = NORTH_DOOR.floor, h = NORTH_DOOR.half, ivy = (b: readonly Pt[], out: number): RoofPart => F.solid(b.map(([a, y]): Pt => [s(a), y]), 0, out, IVY);
  return [
    bar(F, m - h - 0.09, m + h + 0.09, 0, f + 2.42, 0.05, SASH), ...nearOnly([bar(F, m - h, m + h, f, f + 2.1, 0.075, '#e6e3da'), ...[0.25, 1.2].map((y) => bar(F, m - 0.34, m + 0.34, f + y, f + y + 0.72, 0.09, SASH)), bar(F, m - h, m + h, f + 2.16, f + 2.36, 0.06, GLASS), bar(F, m + 0.36, m + 0.42, f + 1, f + 1.08, 0.13, GUTTER),
      bar(F, m - 0.1, m + 0.1, f + 2.75, f + 2.97, 0.2, GUTTER), bar(F, s(4.25), s(3.45), 6.7, 7.4, 0.5, '#a9adb0', 0.12), bar(F, s(4.3), s(3.4), 6.6, 6.7, 0.52, GUTTER),
      ivy([[0.6, 0.2], [1.75, 0.2], [1.95, 2.2], [1.7, 4.2], [0.8, 4.4], [0.45, 2.4]], 0.13), ivy([[0.75, 3.8], [1.8, 3.6], [1.75, 4.95], [1.35, 5.2], [0.85, 5.05]], 0.1), ivy([[1.2, 1], [2.05, 1.2], [2, 2.6], [1.5, 3]], 0.17), ivy([[0.4, 0.8], [0.9, 0.5], [1, 2], [0.6, 2.7]], 0.16)]),
    ...pipe(RETURN.F, RETURN.s(NORTH.a0) + 0.12, 0.1, 7.7),
  ];
}
function sunroom(): RoofPart[] {
  const W = SUN_W, S = SUN_S, y0 = 1.9, y1 = 4.08, look = { rail: 3.56, from: 3.52, rows: 4 }, near: RoofPart[] = [];
  const row = ({ F, s }: typeof W, list: readonly (readonly [number, number])[], end: number): void => {
    for (const [p, q] of list) { const wide = q - p > 1.2; SASHES.add(F, s(p), s(q), y0, y1, { ...look, cols: wide ? 8 : 3, post: wide }); }
    const gaps = list.map(([p], i): Pt => [i ? list[i - 1]![1] : p - 0.42, p]); gaps.push([list.at(-1)![1], end]);
    for (const [p, q] of gaps) { const [l, r] = [s(p) + 0.05, s(q) - 0.05]; near.push(bar(F, l, r, 1.9, 2.04, 0.08, RED), bar(F, l, r, 3.92, 4.02, 0.05, RED), bar(F, l - 0.02, r + 0.02, 4.02, 4.17, 0.09, RED)); }
  };
  row(W, [[6.92, 7.7], [8.03, 9.62], [9.92, 10.68]], SUN.b1); row(S, [[-4.22, -3.44], [-3.06, -1.47], [-1, 0.6], [1.03, 2.63], [3, 3.8]], SUN.a1);
  return [...nearOnly(near), ...pipe(FRONT.F, FRONT.F.length - 0.1, 0.1, 7.7), brick(SUN_E.F, [[0, 0.05], [0.55, 0.05]], 1.67, 4.17, 0.1)];
}
function south(): RoofPart[] {
  const { F, s } = SOUTH;
  for (const a of [-2.38, 1.75]) SASHES.add(F, s(a - 0.52), s(a + 0.52), 5.47, 7.33, { rail: 6.34, leaded: true });
  return [];
}
export const walls = (): RoofPart[] => [...courses(), ...front(), ...east(), ...north(), ...south(), ...sunroom()];
