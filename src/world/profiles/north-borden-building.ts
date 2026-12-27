import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import {
  ab, ARCADE, BACK, BLOCK, BRIDGE_BACK, BRIDGE_FRONT, bridgeWall, CLEAR, DECK, DOCK, DOCK_FLIGHT, GROUND, INSET, JOINT, JOINT_W, LANDING, LANDING_FLIGHT, LOGGIA, MAIN, N0, N1, NORTH, NW_BACK, NW_CORNER, NW_UPPER,
  PAVILION, PLAIN, PORCH, PORCH_FLIGHT, RAMP, S0, S1, SE_BACK, SPAN, st, STREET, TOWERS, UPPER, WING, WING_E, WING_N, WING_S, type Pair,
} from './kit/north-borden-building-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { fineNear } from './kit/facade-pieces.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, type Face } from './kit/stonework.ts';


const BRICK = '#725043', MORTAR = '#8a7366', WING_BRICK = '#805648', NEW_BRICK = '#8d5643', OLD_BRICK = '#66493d', BRIDGE_BRICK = '#6e5447', VOUSSOIR = '#84594a', JOINT_LINE = '#4b362e';
const STONE = '#564840', RUBBLE = '#64584f', RED_STONE = '#7e5546', TERRACOTTA = '#9c5c45', SILL = '#a4978a', PALE = '#c3b9aa';
const METAL = '#a4695e', METAL_SHADE = '#7b453b', COPING = '#383b3b', RED = '#8e3a30', GREEN = '#40614c', LIGHT_GREEN = '#7c8f5c';
const FRAME = '#2c3c38', GLASS = '#39444a', DOOR = '#2b5245', PORCH_RED = '#6f2d26', CREAM = '#cdc6b8', CONCRETE = '#a29f98', IRON = '#1f2224', UNIT = '#d6d5cf', YELLOW = '#d3a53a';
const ROOF = '#8b8c85', RED_ROOF = '#c4533c', RED_SEAM = '#9d3d2d', RUST = '#75493a';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const mid = (s: number, w: number, y0: number, y1: number): Pt[] => box(s - w / 2, s + w / 2, y0, y1);
const plate = (outline: LocalXZ[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline, y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => plate([ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y0, y1, colour);
const lines = (F: Face, faces: readonly (readonly Pt[])[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: faces.map((f) => f.map(([s, y]) => F.at3(s, t, y))), dir, pitch, width, colour, start, out: 0.012 });
const c3 = (a: number, b: number, y: number): [number, number, number] => { const [x, z] = ab(a, b); return [x, y, z]; };
const railing = (points: readonly (readonly [a: number, b: number, y: number])[], colour = IRON): RoofPart[] => points.slice(1).flatMap((q, i) => {
  const p = points[i]!, long = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(long / 1.4)), da = -(q[1] - p[1]) / long, db = (q[0] - p[0]) / long;
  const bar = (h: number, r: number): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap(([a, b, y]) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([d, e]) => c3(a + d! * da, b + d! * db, y + h + e!))) });
  return [bar(1, 0.03), ...nearOnly([bar(0.52, 0.022), ...range(n + 1).map((k) => { const f = k / n, a = p[0] + (q[0] - p[0]) * f, b = p[1] + (q[1] - p[1]) * f, y = p[2] + (q[2] - p[2]) * f; return slab(a - 0.025, b - 0.025, a + 0.025, b + 0.025, y - 0.05, y + 1, colour); })])];
});
const course = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, depth: number, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, t), F.at(s1, t)], y: y0, height: y1 - y0, depth, colour, surface: 'brick', mortar: MORTAR });

const IN: Pair = [-6, 5], street = (l: Pair, r: Pair): Face => STREET.wall(l, r, IN), block = (l: Pair, r: Pair, inside: Pair = [6, 2]): Face => BLOCK.wall(l, r, inside);
const UP = { n0: N0 + INSET, n1: N1 - INSET, s0: S0 + INSET, s1: S1 - INSET };
const FRONT = street([UP.n1, MAIN], [UP.s0, MAIN]), N_FACE = street([UP.n0, UPPER], [UP.n1, UPPER]), S_FACE = street([UP.s0, UPPER], [UP.s1, UPPER]);
const N_SIDE = STREET.wall([UP.n0, NW_UPPER], [UP.n0, UPPER], [-18, 12]), S_SIDE = STREET.wall([UP.s1, UPPER], [UP.s1, SE_BACK - 0.05], [6, 14]);
const N_RETURN = STREET.wall([UP.n1, UPPER], [UP.n1, MAIN], [-18, 12]), S_RETURN = STREET.wall([UP.s0, MAIN], [UP.s0, UPPER], [8, 14]);
const N_GROUND = street([N0, PAVILION], [N1, PAVILION]), S_GROUND = street([S0, PAVILION], [S1, PAVILION]), W_GROUND = STREET.wall([N0, NW_BACK], [N0, PAVILION], [-18, 12]), E_GROUND = STREET.wall([S1, PAVILION], [S1, 15.5], [6, 14]);
const BACK_WALL = block([BACK, 15], [BACK, NORTH], [-6, 2]), NORTH_WALL = block([BACK, NORTH], NW_CORNER, [-8, 0]);

const cooler = (F: Face, s: number, y: number): RoofPart[] => nearOnly([F.solid(mid(s, 0.62, y, y + 0.4), -0.2, 0.22, UNIT), F.solid(mid(s, 0.5, y + 0.06, y + 0.34), 0.2, 0.235, '#a9aaa5')]);
const sash = (F: Face, s: number, y: number, w: number, h: number, lights = 1): RoofPart[] => nearOnly([
  F.solid(mid(s, w, y + h * 0.5 - 0.04, y + h * 0.5 + 0.04), -0.29, -0.2, FRAME), F.solid(mid(s, w, y, y + 0.09), -0.29, -0.2, FRAME),
  ...range(lights - 1).map((i) => F.solid(mid(s - w / 2 + ((i + 1) * w) / lights, 0.1, y, y + h), -0.29, -0.19, FRAME)),
]);
const band = (F: Face, y0: number, y1: number, out: number, colour: string, ends: Pair = [0, 0], t0 = -0.05): RoofPart => F.solid(box(-ends[0] * out, F.length + ends[1] * out, y0, y1), t0, out, colour);
const dentils = (F: Face, y: number, h: number, out: number, gap: number, colour: string, s0 = 0, s1 = F.length): RoofPart[] => { const n = Math.max(1, Math.round((s1 - s0) / gap)); return nearOnly(range(n).map((i) => F.solid(mid(s0 + ((i + 0.5) * (s1 - s0)) / n, gap * 0.5, y, y + h), -0.03, out, colour))); };

const FIRST = { sill: 6.25, h: 1.75 }, SECOND = { sill: 9.7, h: 1.9 }, SASH = 1.15, FRONT_STEP = 3.72, BAY = 3.6;
const firstFloor = (F: Face, s: number, ac = true): RoofPart[] => { const y = FIRST.sill, top = y + FIRST.h, w = SASH / 2; return [
  ...sash(F, s, y, SASH, FIRST.h), ...(ac ? cooler(F, s, top - 0.52) : []),
  F.solid(mid(s, SASH + 0.75, top + 0.34, top + 0.55), -0.05, 0.19, STONE),
  ...nearOnly([...[-1, 1].map((k) => F.solid(mid(s + k * (w + 0.14), 0.24, y, top + 0.24), -0.05, 0.06, RED_STONE)), F.solid(mid(s, SASH + 0.04, top, top + 0.24), -0.05, 0.06, RED_STONE), F.solid(mid(s, SASH + 0.52, top + 0.24, top + 0.34), -0.05, 0.12, RED_STONE), F.solid(mid(s, SASH + 0.36, y - 0.14, y), -0.05, 0.12, STONE)]),
]; };
const secondFloor = (F: Face, s: number, ac = true): RoofPart[] => { const y = SECOND.sill, top = y + SECOND.h; return [
  ...sash(F, s, y, SASH, SECOND.h), ...(ac ? cooler(F, s, top - 0.52) : []),
  ...nearOnly([F.solid(mid(s, SASH + 0.6, y - 0.17, y), -0.05, 0.15, STONE), ...[-1, 1].map((k) => F.solid(mid(s + k * 0.62, 0.16, y - 0.4, y - 0.17), -0.05, 0.1, STONE)), ...[-1, 1].map((k) => F.solid(mid(s + k * (SASH / 2 + 0.1), 0.2, y, top + 0.18), -0.05, 0.04, RED_STONE)), F.solid(mid(s, SASH, top, top + 0.18), -0.05, 0.04, RED_STONE)]),
]; };

const TOP = { fascia: 12.2, dentils: 12.45, cornice: 12.6, metal: 13.35, brick: 14.2, coping: 14.86, end: 15.18 } as const;
const crown = (F: Face, ends: Pair, inner: Pair = [0, 0]): RoofPart[] => [
  band(F, TOP.fascia, TOP.dentils, 0.09, RED_STONE, ends), band(F, TOP.cornice, TOP.cornice + 0.2, 0.26, STONE, ends), ...dentils(F, TOP.dentils, 0.15, 0.17, 0.3, STONE),
  band(F, TOP.metal, TOP.brick, 0.12, METAL, ends), lines(F, [box(-ends[0] * 0.12, F.length + ends[1] * 0.12, TOP.metal + 0.03, TOP.brick - 0.04)], 0.12, 'ribs', 0.24, 0.05, METAL_SHADE), ...nearOnly([band(F, TOP.brick - 0.05, TOP.brick + 0.02, 0.16, METAL_SHADE, ends)]),
  course(F, 0, F.length, DECK - 0.02, TOP.coping, 0, 0.42), F.solid(box(-ends[0] * 0.1 + inner[0] * 0.5, F.length + ends[1] * 0.1 - inner[1] * 0.5, TOP.coping, TOP.end), -0.5, 0.1, COPING),
];
const pier = (F: Face, s: number): RoofPart[] => [
  F.solid(mid(s, 0.94, 12.38, 15.3), -0.42, 0.5, BRICK), F.solid(mid(s, 0.98, TOP.metal, TOP.brick), 0.05, 0.56, METAL), F.solid(mid(s, 1.1, 15.3, 15.62), -0.5, 0.6, COPING),
  lines(F, [mid(s, 0.98, TOP.metal + 0.03, TOP.brick - 0.04)], 0.56, 'ribs', 0.24, 0.05, METAL_SHADE), ...nearOnly([F.solid(mid(s, 1.12, TOP.cornice, TOP.cornice + 0.2), 0.2, 0.62, STONE), F.solid(mid(s, 1, TOP.fascia + 0.18, TOP.dentils), 0.2, 0.54, RED_STONE)]),
];
const column = (F: Face, s: number, t = 0.16): RoofPart[] => { const c = F.at(s, t), ring = (r: number, n = 12): LocalXZ[] => circle(c, r, n); return [
  F.solid(mid(s, 0.98, GROUND - 0.05, 6.3), -0.05, t + 0.46, BRICK), loft(ring(0.4, 9), 6.3, ring(0.35, 9), 12.36, BRICK),
  ...nearOnly([loft(ring(0.48), 6.3, ring(0.44), 6.62, STONE), loft(ring(0.37), 11.72, ring(0.52), 12.38, STONE), F.solid(mid(s, 1.06, 6.16, 6.34), -0.05, t + 0.51, STONE), F.solid(mid(s, 1.04, GROUND, GROUND + 0.14), -0.05, t + 0.5, STONE), loft(ring(0.41), 11.62, ring(0.41), 11.72, STONE), F.solid(mid(s, 1.02, 12.24, 12.38), t - 0.52, t + 0.52, STONE), ...range(8).map((i) => { const q = (i * Math.PI) / 4 + 0.39, p = F.at(s + 0.43 * Math.cos(q), t + 0.43 * Math.sin(q)); return loft(circle(p, 0.05, 5), 11.8, circle(p, 0.12, 5), 12.16, STONE); })]),
]; };
const balustrade = (F: Face, s0: number, s1: number, t = 0.42): RoofPart[] => { const n = Math.round((s1 - s0) / 0.29); return [
  F.solid(box(s0, s1, GROUND - 0.02, GROUND + 0.16), t - 0.15, t + 0.13, TERRACOTTA), F.solid(box(s0, s1, 5.98, 6.2), t - 0.16, t + 0.14, TERRACOTTA),
  ...nearOnly(range(n).flatMap((i) => { const c = F.at(s0 + ((i + 0.5) * (s1 - s0)) / n, t); return [loft(circle(c, 0.06, 6), GROUND + 0.14, circle(c, 0.1, 6), GROUND + 0.42, TERRACOTTA), loft(circle(c, 0.1, 6), GROUND + 0.42, circle(c, 0.05, 6), 6, TERRACOTTA)]; })),
]; };

const OUTER = 3.42;
const pavilionFront = (F: Face, acs: readonly boolean[]): RoofPart[] => { const c = F.length / 2; return [
  ...[-1, 1].flatMap((k, i) => [...firstFloor(F, c + (k * BAY) / 2, acs[i]), ...secondFloor(F, c + (k * BAY) / 2, acs[i + 2])]),
  ...[-OUTER, 0, OUTER].flatMap((d) => [...column(F, c + d), ...pier(F, c + d)]), ...[-1, 1].map((k) => balustrade(F, c + k * (OUTER / 2) - OUTER / 2 + 0.5, c + k * (OUTER / 2) + OUTER / 2 - 0.5)).flat(),
]; };
const pavilions: RoofPart[] = [
  ...pavilionFront(N_FACE, [false, true, false, true]), ...pavilionFront(S_FACE, [true, true, true, false]), ...crown(N_FACE, [1, 1]), ...crown(S_FACE, [1, 1]),
  ...((): RoofPart[] => { const F = N_SIDE, c = F.length / 2; return [...[-1, 1].flatMap((k) => [...firstFloor(F, c + (k * BAY) / 2, k > 0), ...secondFloor(F, c + (k * BAY) / 2, k < 0)]), ...[0.42, c, F.length - 0.8].flatMap((s) => [...column(F, s), ...pier(F, s)]), ...balustrade(F, 0.95, c - 0.5), ...balustrade(F, c + 0.5, F.length - 1.3), ...crown(F, [1, 1])]; })(),
  ...((): RoofPart[] => { const F = S_SIDE; return [...secondFloor(F, F.length / 2), ...[0.8, F.length - 0.45].flatMap((s) => [...column(F, s), ...pier(F, s)]), ...crown(F, [1, 1])]; })(),
  ...[N_RETURN, S_RETURN].flatMap((F, i) => [...firstFloor(F, F.length / 2, i > 0), ...column(F, i ? F.length - 0.8 : 0.8), ...pier(F, i ? F.length - 0.8 : 0.8), ...crown(F, i ? [0, 1] : [1, 0], i ? [1, 0] : [0, 1])]),
];

const main: RoofPart[] = ((): RoofPart[] => { const F = FRONT, c = F.length / 2, bays = range(5).map((i) => c + (i - 2) * FRONT_STEP); return [
  ...bays.flatMap((s, i) => [...firstFloor(F, s, i !== 1), ...secondFloor(F, s, i > 0)]), ...crown(F, [0, 0]),
  ...range(6).map((i) => c + (i - 2.5) * FRONT_STEP).flatMap((s) => { const e = Math.min(Math.max(s, 0.2), F.length - 0.2); return [F.solid(mid(e, 0.4, 5.5, 11.6), -0.05, 0.12, BRICK), F.solid(mid(e, 0.5, 11.55, 12.05), -0.05, 0.2, STONE), ...nearOnly([F.solid(mid(e, 0.58, 11.93, 12.06), -0.05, 0.26, STONE), F.solid(mid(e, 0.5, 5.5, 5.85), -0.05, 0.17, STONE)])]; }),
  ...nearOnly(bays.map((s) => F.solid(mid(s, SASH + 0.3, 8.75, 9.28), -0.05, 0.025, VOUSSOIR))),
]; })();

const ARCH = { w: 1.5, sill: 1.69, h: 2.2, ring: 0.42 } as const, SPRING = ARCH.sill + ARCH.h - ARCH.w / 2;
const archWindow = (F: Face, s: number, ac: boolean, cellar: boolean): RoofPart[] => [
  ...range(11).map((i) => { const q0 = (Math.PI * i) / 11, q1 = (Math.PI * (i + 1)) / 11, a = ARCH.w / 2, r = a + ARCH.ring + (i === 5 ? 0.12 : 0), p = (g: number, q: number): Pt => [s - g * Math.cos(q), SPRING + g * Math.sin(q)]; return F.solid([p(a, q0), p(a, q1), p(r, q1), p(r, q0)], -0.05, i % 2 ? 0.035 : 0.06, i % 2 ? BRICK : VOUSSOIR); }),
  F.solid(mid(s, ARCH.w + 0.4, ARCH.sill - 0.18, ARCH.sill), -0.05, 0.12, SILL),
  ...nearOnly([
    ...[-1, 1].map((k) => F.solid(mid(s + k * (ARCH.w / 2 + 0.24), 0.48, SPRING - 0.26, SPRING), -0.05, 0.08, RED_STONE)),
    F.solid(mid(s, ARCH.w, SPRING - 0.06, SPRING + 0.06), -0.29, -0.18, FRAME), F.solid(mid(s, ARCH.w, ARCH.sill, ARCH.sill + 0.1), -0.29, -0.18, FRAME), F.solid(mid(s, ARCH.w, 2.36, 2.44), -0.29, -0.2, FRAME),
    ...[-0.3, 0.3].map((d) => F.solid([[s + d * 0.35 - 0.02, SPRING], [s + d * 0.35 + 0.02, SPRING], [s + d * 1.4 + 0.02, SPRING + 0.62], [s + d * 1.4 - 0.02, SPRING + 0.62]], -0.29, -0.2, FRAME)),
  ]),
  ...(ac ? cooler(F, s, SPRING + 0.04) : []),
  ...(cellar ? [F.solid(mid(s, ARCH.w, 0.04, 1.26), -0.05, 0.13, '#3b2f28'), ...nearOnly([F.solid(mid(s, ARCH.w + 0.3, 1.26, 1.46), -0.05, 0.16, PALE)])] : []),
];
const groundFloor = (F: Face, windows: readonly number[], ends: Pair, acs: readonly boolean[] = [], cellar = false): RoofPart[] => {
  const w = ARCH.w / 2, edges = [0, ...windows.flatMap((s) => [s - w, s + w]), F.length], piers = range(windows.length + 1).map((i): Pair => [edges[2 * i]!, edges[2 * i + 1]!]), foot = cellar ? piers : [[0, F.length] as Pair];
  const from = (i: number): number => (i ? 0 : -ends[0]), to = (i: number, n: number): number => (i === n - 1 ? ends[1] : 0);
  return [
    ...foot.flatMap(([u, v], i) => [F.solid(box(u + from(i) * 0.12, v + to(i, foot.length) * 0.12, 0, 0.42), -0.05, 0.12, RUBBLE), F.solid(box(u + from(i) * 0.09, v + to(i, foot.length) * 0.09, 0.42, 0.8), -0.05, 0.09, RED_STONE)]),
    ...windows.flatMap((s, i) => archWindow(F, s, acs[i] === true, cellar)),
    lines(F, [...piers.map(([u, v]) => box(u, v, 0.82, SPRING)), ...piers.map(([u, v], i) => box(u + (i ? ARCH.ring : 0), v - (i < windows.length ? ARCH.ring : 0), SPRING, 4.4)), ...(cellar ? [] : windows.map((s) => mid(s, ARCH.w, 0.82, ARCH.sill - 0.2)))], 0, 'courses', 0.43, 0.045, JOINT_LINE),
    ...string(F, ends),
  ];
};
function string(F: Face, ends: Pair): RoofPart[] { return [band(F, 4.5, 4.64, 0.09, RED_STONE, ends), band(F, 4.76, 4.98, 0.27, STONE, ends), ...dentils(F, 4.62, 0.14, 0.18, 0.26, STONE), band(F, 4.98, GROUND + 0.02, 0.14, STONE, ends, -0.3)]; }
const HALF = N_GROUND.length / 2;
const ground: RoofPart[] = [
  ...groundFloor(N_GROUND, [HALF - BAY / 2, HALF + BAY / 2], [1, 1], [false, false], true), ...groundFloor(S_GROUND, [HALF - BAY / 2, HALF + BAY / 2], [1, 1], [true, true]),
  ...groundFloor(W_GROUND, [W_GROUND.length / 2 - BAY / 2, W_GROUND.length / 2 + BAY / 2], [1, 1]), ...groundFloor(E_GROUND, [], [1, 0]),
  ...string(STREET.wall([N1, PAVILION], [N1, ARCADE], [-18, 12]), [1, 0]), ...string(STREET.wall([S0, ARCADE], [S0, PAVILION], [8, 14]), [0, 1]),
];

const ARC = { step: 3.375, first: 2.69, w: 2.75, spring: 3.1, rise: 0.89, top: 4.02 } as const, ARCHES = range(5).map((i) => ARC.first + i * ARC.step), POSTS = range(6).map((i) => ARC.first + (i - 0.5) * ARC.step);
const arcade: RoofPart[] = ((): RoofPart[] => {
  const F = street([N1, ARCADE], [S0, ARCADE]), L = F.length, half = ARC.w / 2, deep = 0.4, door = ARCHES[2]!;
  const p = (s: number, q: number, g = 0): Pt => [s - (half + g) * Math.cos(q), ARC.spring + (ARC.rise + g) * Math.sin(q)];
  const posts = POSTS.map((s, i): Pair => [i ? ARCHES[i - 1]! + half : 0, i < 5 ? ARCHES[i]! - half : L]);
  return [
    course(F, 0, L, ARC.top, GROUND, 0, deep), ...string(F, [0, 0]), F.solid(box(0, L, GROUND, 5.42), -0.45, 0.1, STONE), ...nearOnly(range(19).filter((i) => i % 3 !== 1).map((i) => F.solid(box(i * 0.98, i * 0.98 + 0.7, 5.42, 5.5), -0.4, 0.06, RUBBLE))),
    ...posts.map(([u, v]) => F.solid(box(u, v, ARC.spring, ARC.top + 0.01), -deep, 0, BRICK)),
    ...ARCHES.flatMap((s) => range(6).map((i) => { const [x0, y0] = p(s, (Math.PI * i) / 6), [x1, y1] = p(s, (Math.PI * (i + 1)) / 6); return F.solid([[x0, y0], [x1, y1], [x1, ARC.top + 0.01], [x0, ARC.top + 0.01]], -deep, 0, BRICK); })),
    ...nearOnly(ARCHES.flatMap((s) => range(17).map((i) => { const a = (Math.PI * i) / 17, b = (Math.PI * (i + 1)) / 17, g = i % 2 ? 0.3 : 0.44; return F.solid([p(s, a), p(s, b), p(s, b, g), p(s, a, g)], -0.03, i % 2 ? 0.03 : 0.07, i % 2 ? BRICK : VOUSSOIR); }))),
    ...posts.flatMap(([u, v], i): RoofPart[] => { const s = i === 0 ? v - 0.31 : i === 5 ? u + 0.31 : (u + v) / 2, c = F.at(s, -0.2); return [
      F.solid(box(u, v, 0, 0.74), -deep, 0.1, RUBBLE), F.solid(box(u, v, 0.74, 1.18), -deep, 0.02, i % 5 ? VOUSSOIR : BRICK), loft(circle(c, 0.25, 9), 1.16, circle(c, 0.22, 9), ARC.spring, STONE),
      ...nearOnly([F.solid(mid(s, 0.62, 1.16, 1.34), -deep, 0.12, STONE), F.solid(mid(s, 0.6, 2.88, ARC.spring + 0.02), -deep, 0.1, STONE), loft(circle(c, 0.23, 10), 2.68, circle(c, 0.34, 10), 2.9, STONE), loft(circle(c, 0.31, 10), 1.32, circle(c, 0.26, 10), 1.46, STONE)]), ...(i % 5 ? [] : [F.solid(i ? box(s + 0.28, v, 1.16, ARC.spring) : box(u, s - 0.28, 1.16, ARC.spring), -deep, 0, BRICK)]),
    ]; }),
    ...ARCHES.flatMap((s, i) => (i === 2 ? [] : [F.solid(mid(s, ARC.w + 0.02, 0, 0.74), -deep, 0.1, RUBBLE), F.solid(mid(s, ARC.w + 0.02, 0.74, 1.2), -deep, 0, BRICK), F.solid(mid(s, ARC.w + 0.02, 1.2, 1.4), -deep - 0.04, 0.1, STONE), lines(F, [mid(s, ARC.w, 0.76, 1.18)], 0, 'courses', 0.076, 0.014, MORTAR)])),
    lines(F, [box(0, L, 0.02, 0.72)], 0.1, 'courses', 0.24, 0.03, STONE),
    ...ARCHES.slice(3).flatMap((s, i) => [
      { ...F.solid(archOutline(s, 1.4, ARC.w, ARC.spring, ARC.rise, 8), -0.36, -0.2, FRAME), glass: GLASS, bands: [{ from: F.at3(s, -0.2, 1.68), to: F.at3(s, -0.2, 3.92), width: ARC.w - 0.2 }] } satisfies RoofPart,
      ...nearOnly([...[-0.45, 0.45].map((d) => F.solid(mid(s + d, 0.1, 1.68, 3), -0.2, -0.11, FRAME)), F.solid(mid(s, ARC.w - 0.1, 2.3, 2.37), -0.2, -0.12, FRAME), F.solid(mid(s, ARC.w - 0.06, 2.94, 3.06), -0.2, -0.08, FRAME), ...[-1, 1].map((k) => F.solid([[s + k * 0.3 - 0.04, 3.04], [s + k * 0.3 + 0.04, 3.04], [s + k * 0.62 + 0.04, 3.88], [s + k * 0.62 - 0.04, 3.88]], -0.2, -0.12, FRAME)), F.solid(mid(s, ARC.w - 0.1, 1.4, 1.68), -0.2, -0.14, FRAME)]),
      ...nearOnly([F.solid(mid(s, 0.62, i ? 3.2 : 3.22, 3.6), -0.2, 0.12, UNIT)]).slice(0, i ? 0 : 1),
    ]),
    ...((): RoofPart[] => { const end = PORCH.s1 - N1, back = MAIN - ARCADE, W = (s: number, w: number, y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart => F.solid(mid(s, w, y0, y1), back + t0, back + t1, colour); return [
      F.solid(box(0.02, end - 0.02, 0, PORCH_FLIGHT.floor), back - 0.02, 0.03, CONCRETE), W(door, 1.5, 0, PORCH_FLIGHT.floor, -0.29, 0.1, CONCRETE), F.solid(box(0, end, 4.32, 4.4), back, -deep + 0.02, CREAM), F.solid(box(0, end + 0.1, 4.4, LOGGIA + 0.02), back, -deep + 0.02, ROOF),
      ...[[0.02, door - 0.75], [door + 0.75, end]].map(([u, v]) => F.solid(box(u!, v!, 0.7, 4.34), back - 0.02, back + 0.05, PORCH_RED)), W(door, 1.5, 3.4, 4.34, -0.02, 0.05, PORCH_RED), F.solid(box(0.0, 0.06, 0.7, 4.34), back, -deep, PORCH_RED), F.solid(box(end - 0.05, end + 0.02, 0.7, 4.34), back, -deep, PORCH_RED),
      W(door, 1.1, 0.75, 2.86, -0.28, -0.2, DOOR), ...[-1, 1].map((k) => W(door + k * 0.65, 0.2, 0.75, 3.4, -0.29, -0.14, DOOR)), W(door, 1.5, 2.84, 2.98, -0.29, -0.14, DOOR),
      { ...W(door - 0.18, 0.2, 1.3, 2.6, -0.22, -0.18, DOOR), glass: GLASS, bands: [{ from: F.at3(door - 0.18, back - 0.18, 1.35), to: F.at3(door - 0.18, back - 0.18, 2.55), width: 0.15 }] } as RoofPart, ...nearOnly([W(door + 0.4, 0.05, 1.5, 1.95, -0.2, -0.12, SILL), W(door, 1.0, 0.8, 1.02, -0.2, -0.17, SILL)]),
      ...[-1.45, 1.45].flatMap((d) => [{ ...F.solid(archOutline(door + d, 1.55, 0.46, 3.3, 0.23, 4), back, back + 0.12, CREAM), glass: GLASS, bands: [{ from: F.at3(door + d, back + 0.12, 1.65), to: F.at3(door + d, back + 0.12, 3.45), width: 0.3 }] } satisfies RoofPart, ...nearOnly([-0.38, 0.38].map((e) => loft(circle(F.at(door + d + e, back + 0.16), 0.075, 8), 1.5, circle(F.at(door + d + e, back + 0.16), 0.06, 8), 3.4, RED))), W(door + d, 1.05, 0.75, 1.5, 0, 0.26, PORCH_RED)]),
      ...nearOnly([F.solid(box(0.05, end, 4.02, 4.32), back, back + 0.18, CREAM)]),
      ...[1.95, 5.3].flatMap((s, i) => [{ ...F.solid(mid(s, 1.25, 1.35, 3.75), back, back + 0.13, FRAME), glass: GLASS, bands: [{ from: F.at3(s, back + 0.13, 1.45), to: F.at3(s, back + 0.13, 3.65), width: 1.05 }] } satisfies RoofPart, ...nearOnly([W(s, 1.2, 2.5, 2.58, 0.12, 0.23, FRAME), ...(i ? [] : [W(s, 0.62, 3.1, 3.5, 0.1, 0.4, UNIT)])])]),
      ...nearOnly(ARCHES.slice(0, 3).map((s) => F.solid(mid(s, 0.5, 4.2, 4.32), -1.5, -1.3, '#efe6c8'))),
    ]; })(),
    ...PORCH_FLIGHT.tops.map((top, i) => F.solid(box(PORCH.step0 - N1, PORCH.step1 - N1, 0, top), i * PORCH_FLIGHT.run, 0.03 + (i + 1) * PORCH_FLIGHT.run, SILL)),
    ...[PORCH.step0 - N1 - 0.24, PORCH.step1 - N1 + 0.24].flatMap((s) => [F.solid(mid(s, 0.44, 0, 0.82), 0.05, 1.32, RUBBLE), F.solid(mid(s, 0.52, 0.82, 0.96), 0.05, 1.38, STONE)]),
  ];
})();
const sign: RoofPart[] = ((): RoofPart[] => { const F = street([N1, ARCADE], [S0, ARCADE]), s = 6.3, t = 1.6, W = (y: number, h: number, text: string): RoofPart[] => lettering(F, s - 0.5, y, h, text, '#eef0f2', { t: t + 0.04, deep: 0.06, bold: 0.2 }); return [
  F.solid(mid(s, 1.2, 0.25, 1.75), t - 0.05, t + 0.05, '#20397c'), ...[-0.62, 0.62].map((d) => F.solid(mid(s + d, 0.08, 0, 1.8), t - 0.05, t + 0.05, '#8d9296')), ...nearOnly([...W(1.42, 0.14, 'NORTH'), ...W(1.2, 0.14, 'BORDEN'), ...W(0.98, 0.14, 'BUILDING')]),
]; })();

const NORTH_ROW = { first: { sill: 6, h: 2.05 }, second: { sill: 9.75, h: 1.95 }, w: 1.12 } as const;
const plainWindow = (F: Face, s: number, y: number, w: number, h: number, ac = false, sill = SILL, lights = 1): RoofPart[] => [...sash(F, s, y, w, h, lights), ...(ac ? cooler(F, s, y + h - 0.5) : []), ...nearOnly([F.solid(mid(s, w + 0.3, y - 0.14, y), -0.05, 0.1, sill), F.solid([[s - w / 2 - 0.06, y + h], [s + w / 2 + 0.06, y + h], [s + w / 2 + 0.16, y + h + 0.26], [s - w / 2 - 0.16, y + h + 0.26]], -0.05, 0.065, VOUSSOIR)])];
const laidWindow = (F: Face, s: number, y: number, w: number, h: number, frame = FRAME, cols = 1, rows = 2): RoofPart[] => [
  { ...F.solid(mid(s, w, y, y + h), -0.05, 0.05, frame), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y + 0.08), to: F.at3(s, 0.05, y + h - 0.08), width: w - 0.16 }] },
  ...nearOnly([...range(rows - 1).map((i) => F.solid(mid(s, w, y + ((i + 1) * h) / rows - 0.035, y + ((i + 1) * h) / rows + 0.035), 0.04, 0.14, frame)), ...range(cols - 1).map((i) => F.solid(mid(s - w / 2 + ((i + 1) * w) / cols, 0.07, y, y + h), 0.04, 0.14, frame)), F.solid(mid(s, w + 0.24, y - 0.13, y), -0.05, 0.16, SILL)]),
];
const N_MID = NORTH_WALL.length / 2, NW_WALL = STREET.wall([-22.5, 6.05], [-22.5, NW_UPPER], [-15, 5]);
const back: RoofPart[] = ((): RoofPart[] => { const F = NORTH_WALL, { first, second, w } = NORTH_ROW, far = F.length - 1.1, sOf = (a: number): number => BACK - a; return [
  ...crown(NW_WALL, [0.6, 0]), ...firstFloor(NW_WALL, NW_WALL.length / 2, false),
  ...crown(F, [0, 1]), ...crown(BACK_WALL, [0, 0]).slice(-2), course(STREET.wall([UP.s1, 11.9], [9.36, 11.9], [5, 14]), 0, 2.2, DECK - 0.02, TOP.coping, 0, 0.42), STREET.wall([UP.s1, 11.9], [9.36, 11.9], [5, 14]).solid(box(0, 2.3, TOP.coping, TOP.end), -0.5, 0.1, COPING),
  ...[-6, -2.35, 0, 2.35, 6].flatMap((d, i) => plainWindow(F, N_MID + d, first.sill, w, first.h, i === 0 || i === 2)), ...[-2.35, 0, 2.35].flatMap((d) => plainWindow(F, N_MID + d, second.sill, w, second.h)),
  ...laidWindow(F, N_MID + 6, second.sill, w, second.h), ...laidWindow(F, far, second.sill, w, second.h), ...laidWindow(F, far, first.sill, w, first.h),
  F.solid(mid(sOf(-5.6), 0.5, 10.6, 11), -0.05, 0.06, '#2c2a28'),
  { ...F.solid(archOutline(sOf(-12.2), 1.9, 1.6, 2.9, 0.7, 6), -0.05, 0.05, FRAME), glass: GLASS, bands: [{ from: F.at3(sOf(-12.2), 0.05, 2), to: F.at3(sOf(-12.2), 0.05, 3.55), width: 1.45 }] }, F.solid(archOutline(sOf(-18.7), 0, 1.7, 2.2, 0.5, 6), -0.05, 0.05, '#3a2c26'),
  ...nearOnly([...[[-12.2, 1.6, 2.9, 0.7], [-18.7, 1.7, 2.2, 0.5]].flatMap(([a, v, y, r]) => range(9).map((i) => { const q = (n: number, g: number): Pt => [sOf(a!) - (v! / 2 + g) * Math.cos((Math.PI * n) / 9), y! + (r! + g) * Math.sin((Math.PI * n) / 9)]; return F.solid([q(i, 0), q(i + 1, 0), q(i + 1, 0.32), q(i, 0.32)], -0.05, 0.03, VOUSSOIR); })), F.solid(mid(sOf(-12.2), 0.07, 1.9, 3.55), 0.04, 0.14, FRAME), F.solid(mid(sOf(-12.2), 1.6, 2.8, 2.9), 0.04, 0.14, FRAME), F.solid(mid(sOf(-12.2), 1.9, 1.74, 1.9), -0.05, 0.12, SILL)]),
  ...nearOnly([F.solid(mid(sOf(-10.1), 0.1, 0, 12.2), 0, 0.12, '#4a3f39'), F.solid(mid(sOf(-14.45), 0.08, 3.4, 8.7), 0.02, 0.1, '#a08c5e'), F.solid(box(sOf(-14.45), sOf(-15.2), 3.4, 3.48), 0.02, 0.1, '#a08c5e'), F.solid(mid(sOf(-15.2), 0.08, 0.6, 3.48), 0.02, 0.1, '#a08c5e')]),
  ...laidWindow(BACK_WALL, 4, 10.4, 1.1, 1.9), ...laidWindow(BACK_WALL, 7.6, 10.4, 1.1, 1.9),
]; })();

const escape: RoofPart[] = ((): RoofPart[] => {
  const F = NORTH_WALL, s0 = 12.6, s1 = 17.2, t0 = 0.12, t1 = 1.55, tm = 0.84, L1 = 2.95, L2 = 5.75, L3 = 9.45;
  const rod = (p: readonly [number, number, number], q: readonly [number, number, number], r: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [p, q].flatMap(([s, t, y]) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => (Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? F.at3(s, t + u!, y + v!) : F.at3(s + u!, t, y + v!)))) });
  const deck = (u: number, v: number, y: number): RoofPart[] => [F.solid(box(u, v, y - 0.09, y), t0, t1, IRON), ...nearOnly([rod([u, t1, y + 1], [v, t1, y + 1], 0.025), rod([u, t1, y + 0.5], [v, t1, y + 0.5], 0.018), ...range(Math.round((v - u) / 0.7) + 1).map((i) => F.solid(mid(u + (i * (v - u)) / Math.round((v - u) / 0.7), 0.035, y, y + 1), t1 - 0.02, t1 + 0.015, IRON))])];
  const flight = (u: number, y0: number, v: number, y1: number, a: number, b: number): RoofPart[] => { const n = Math.round((y1 - y0) / 0.23); return [...[a, b].map((t) => rod([u, t, y0 - 0.06], [v, t, y1 - 0.06], 0.06)), ...nearOnly([rod([u, b, y0 + 0.9], [v, b, y1 + 0.9], 0.022)]), ...nearOnly(range(n).map((i) => { const k = (i + 0.5) / n, y = y0 + (y1 - y0) * k; return F.solid(mid(u + (v - u) * k, 0.22, y - 0.03, y), a, b, IRON); }))]; };
  return [
    ...deck(s1 - 1.1, s1, L1), ...deck(s0, s0 + 1.2, L2), ...deck(s0, s1, L3), ...deck(s1 - 1.1, s1, L2 + 1.7), ...flight(s0 + 1.6, 0.3, s1 - 1.1, L1, tm, t1), ...flight(s1 - 1.1, L1, s0 + 1.2, L2, t0, tm), ...flight(s0 + 1.2, L2, s1 - 1.1, L2 + 1.7, tm, t1), ...flight(s1 - 1.1, L2 + 1.7, s0 + 1.2, L3, t0, tm),
    ...[s0, s1].flatMap((s) => [F.solid(mid(s, 0.08, s === s1 ? 0 : L2 - 0.6, L3 + 1), t1 - 0.05, t1 + 0.03, IRON), ...nearOnly([L2, L3].map((y) => rod([s, t0, y - 0.9], [s, t1, y - 0.05], 0.03)))]),
  ];
})();

const towers: RoofPart[] = ((): RoofPart[] => {
  const { west: W, east: E } = TOWERS, N = block([W.a1, W.b0], [W.a0, W.b0], [-1, -14]), S = block([W.a1, -12.8], [W.a1, W.b0], [-1, -14]), T = block([W.a0, W.b0], [W.a0, NORTH], [-1, -14]), c = N.length / 2, m = c + 0.25;
  const cap = (w: { a0: number; b0: number; a1: number; top: number }, b1: number, h: number, colour: string, d = 0.36): RoofPart[] => [slab(w.a0 - 0.05, w.b0 - 0.05, w.a1 + 0.05, w.b0 + d, w.top - 0.02, w.top + h, colour), slab(w.a0 - 0.05, b1 - d, w.a1 + 0.05, b1 + 0.05, w.top - 0.02, w.top + h, colour), slab(w.a0 - 0.05, w.b0 + d, w.a0 + d, b1 - d, w.top - 0.02, w.top + h, colour), slab(w.a1 - d, w.b0 + d, w.a1 + 0.05, b1 - d, w.top - 0.02, w.top + h, colour)];
  const words = (y: number, h: number, text: string): RoofPart[] => lettering(N, m - textWidth(text, h) / 2, y, h, text, '#f1efe6', { t: 0.06, deep: 0.06, bold: 0.2 });
  const inside = (x: number, y: number, rx: number, ry: number, n: number, colour: string, t = 0.1): RoofPart => N.solid(range(n).map((i): Pt => [m + x + rx * Math.cos((2 * Math.PI * i) / n), y + ry * Math.sin((2 * Math.PI * i) / n)]), t - 0.03, t + 0.012, colour);
  return [
    ...cap(W, NORTH + 0.3, 0.3, '#8d9294'), ...cap(E, WING_N + 0.3, 0.22, '#b0a999'),
    ...nearOnly([...[-1, 1].map((k) => N.solid(mid(m + k * 1.02, 0.07, 5.8, 11.9), -0.05, 0.03, '#6d3f31')), ...range(8).map((i) => { const q = (n: number, g: number): Pt => [m - (0.985 + g) * Math.cos((Math.PI * n) / 8), 11.9 + (0.5 + g) * Math.sin((Math.PI * n) / 8)]; return N.solid([q(i, 0), q(i + 1, 0), q(i + 1, 0.07), q(i, 0.07)], -0.05, 0.03, '#6d3f31'); }), N.solid(mid(m, 2.35, 5.6, 5.78), -0.05, 0.12, PALE)]),
    N.solid(archOutline(m, 0.86, 2.06, 2.75, 0.92, 8), -0.05, 0.07, '#27466f'), N.solid(mid(m, 2.06, 1.08, 1.98), 0, 0.085, '#2f5a41'), N.solid(mid(m, 2.06, 0.86, 1.08), 0, 0.09, '#e7e6e0'),
    ...nearOnly([
      N.solid(mid(m, 2, 2.45, 2.66), 0, 0.08, '#7da0bd'), inside(0, 3.32, 0.21, 0.21, 12, '#e0893a', 0.09), inside(0, 3.32, 0.12, 0.12, 10, '#f0b45c', 0.1), N.solid([[m - 0.05, 2.7], [m + 0.05, 2.7], [m + 0.03, 3.3], [m - 0.03, 3.3]], 0, 0.115, '#3a231c'), inside(0.02, 2.12, 0.44, 0.17, 12, '#b3352c', 0.11), inside(0.02, 2.13, 0.33, 0.1, 12, '#e3cfa4', 0.12),
      ...([[-0.62, 2.35, '#33506e'], [-0.3, 2.42, '#8c2f2a'], [0.06, 2.46, '#2b2226'], [0.36, 2.42, '#a8433a'], [0.68, 2.33, '#4d3a5c']] as const).flatMap(([x, y, colour]) => [N.solid([[m + x - 0.2, 1.98], [m + x + 0.2, 1.98], [m + x + 0.11, y + 0.05], [m + x - 0.11, y + 0.05]], 0, 0.1, colour), inside(x, y + 0.13, 0.085, 0.11, 8, '#2a1c18', 0.1)]),
      ...words(1.82, 0.12, 'INDIGENOUS'), ...words(1.65, 0.12, 'STUDENT SERVICES'), ...words(1.37, 0.12, 'CENTRE FOR'), ...words(1.2, 0.12, 'INDIGENOUS STUDIES'),
      ...range(12).map((i) => { const q = (n: number, g: number): Pt => [m - (1.03 + g) * Math.cos((Math.PI * n) / 12), 2.75 + (0.92 + g) * Math.sin((Math.PI * n) / 12)]; return N.solid([q(i, 0), q(i + 1, 0), q(i + 1, 0.24), q(i, 0.24)], -0.05, 0.03, i % 2 ? '#7d4938' : '#99604b'); }),
    ]),
    ...[3.5, 5.1, 9].flatMap((y, i) => laidWindow(S, S.length - 2.75, y - (i ? 0 : 2.2), 0.95, i ? 2 : 2.3)), ...[5, 9.1].flatMap((y) => laidWindow(T, T.length - 1.25, y, 0.75, 2.2)),
    ...((): RoofPart[] => { const G = block([E.a0, -15.3], [W.a1, -15.3], [1, -13]), Q = block([E.a0, WING_N], [W.a1, WING_N], [1, 0]); return [G.solid(box(0, G.length, 2.55, 2.62), -0.03, 0.03, IRON), G.solid(box(0, G.length, 0.12, 0.2), -0.03, 0.03, IRON), ...nearOnly(range(11).map((i) => G.solid(mid((i * G.length) / 10, 0.035, 0.05, 2.75), -0.02, 0.02, IRON))), ...laidWindow(Q, Q.length / 2, 5.6, 0.95, 2.6), Q.solid(mid(Q.length / 2 - 0.2, 0.8, 0.3, 1.5), 0, 0.4, UNIT), ...band2(Q)]; })(),
  ];
})();
function band2(F: Face, s0 = 0, s1 = F.length): RoofPart[] { return [F.solid(box(s0, s1, 4, 4.4), -0.05, 0.05, RED), ...nearOnly([F.solid(box(s0, s1, 4.38, 4.46), -0.05, 0.1, RED)])]; }

const northDoor: RoofPart[] = ((): RoofPart[] => {
  const T = block([TOWERS.west.a0, TOWERS.west.b0], [TOWERS.west.a0, NORTH], [-1, -14]), s = T.length - 1.35, { a0, b0, floor, ramp } = LANDING, a1 = TOWERS.west.a0, r0 = a0 - 7.8, eave = 3.35, top = 4.35;
  return [
    { type: 'crystal', colour: '#474c4e', corners: [c3(a1, NORTH, top), c3(-5.6, NORTH, top), c3(a1, -13.4, top), c3(a1, NORTH, eave), c3(a0 - 0.2, NORTH, eave), c3(a0 - 0.2, b0 - 0.3, eave), c3(a1, b0 - 0.3, eave)] }, slab(a0 - 0.25, b0 - 0.35, a1, NORTH, eave - 0.3, eave + 0.02, '#2f3335'),
    T.solid(mid(s, 1.3, 0, floor), -0.28, 0.05, CONCRETE), T.solid(mid(s, 1.24, floor, 2.72), -0.29, -0.2, '#23302d'), T.solid(mid(s, 1.3, 2.7, 2.8), -0.29, -0.12, '#23302d'), ...nearOnly([T.solid(mid(s, 0.05, floor, 2.7), -0.21, -0.17, '#101616'), T.solid(mid(s + 0.12, 0.05, 1.5, 1.8), -0.2, -0.12, SILL)]),
    slab(a0, b0, a1, NORTH, 0, floor, CONCRETE), ...LANDING_FLIGHT.tops.map((y, i) => slab(-5.5, b0 - (i + 1) * LANDING_FLIGHT.run, a1, b0 - i * LANDING_FLIGHT.run + 0.02, 0, y, CONCRETE)),
    { type: 'crystal', colour: CONCRETE, corners: [c3(a0, NORTH, floor), c3(a0, ramp, floor), c3(r0, NORTH, 0.06), c3(r0, ramp, 0.06), c3(a0, NORTH, 0), c3(a0, ramp, 0), c3(r0, NORTH, 0), c3(r0, ramp, 0)] },
    { type: 'crystal', colour: '#8f8c84', corners: [ramp - 0.2, ramp].flatMap((b) => [c3(a0, b, 1), c3(r0, b, 0.46), c3(a0, b, 0), c3(r0, b, 0)]) }, slab(a0 - 0.2, b0 - 0.02, a0, ramp, 0, 1, '#8f8c84'), slab(a0, b0 - 0.2, -5.52, b0, 0, 1, '#8f8c84'),
    ...railing([[a0, ramp - 0.1, floor], [r0, ramp - 0.1, 0.05]]), ...railing([[-5.45, b0, floor], [-5.45, b0 - 1, 0.05]]),
  ];
})();

const WING_ROW = { sill: 5.55, h: 2.2, w: 1.15, step: 2.6 } as const, BIG = { sill: 5.1, h: 2.85, w: 4.2 } as const, SMALL = { sill: 5.3, h: 2.5, w: 1.5, step: 3.4 } as const;
const N_WALLS = { mid: block([JOINT, WING_N], [JOINT_W, WING_N]), east: block([WING_E, WING_N], [JOINT, WING_N]) }, S_WALLS = { mid: block([JOINT_W, WING_S], [JOINT, WING_S]), east: block([JOINT, WING_S], [WING_E, WING_S]), west: block([-0.3, WING_S], [JOINT_W, WING_S]) };
const parapet = (F: Face, s0 = 0, s1 = F.length, colour = PALE): RoofPart[] => [course(F, s0, s1, WING - 0.02, 9.6, 0, 0.36, WING_BRICK), F.solid(box(s0, s1, 9.6, 9.76), -0.42, 0.07, colour)];
const doorLeaf = (F: Face, s: number, w: number, y: number, h: number, colour: string, two = false): RoofPart[] => [F.solid(mid(s, w, y, y + h), -0.05, 0.05, colour), ...nearOnly([F.solid(mid(s, w + 0.2, y + h, y + h + 0.12), -0.05, 0.08, colour), ...(two ? [F.solid(mid(s, 0.04, y, y + h), 0.04, 0.065, IRON)] : []), F.solid(mid(s + (two ? 0.14 : w * 0.36), 0.05, y + 0.95, y + 1.2), 0.04, 0.12, UNIT)])];
const wing: RoofPart[] = ((): RoofPart[] => {
  const { mid: M, east: E } = N_WALLS, { mid: P, east: Q, west: O } = S_WALLS, sN = (a: number): number => JOINT - a, sE = (a: number): number => WING_E - a, dock = DOCK.floor;
  const surround = (F: Face, s: number, ac = false): RoofPart[] => [...sash(F, s, WING_ROW.sill, WING_ROW.w, WING_ROW.h), ...(ac ? cooler(F, s, 7.2) : []), ...nearOnly([...[-1, 1].map((k) => F.solid(mid(s + k * (WING_ROW.w / 2 + 0.13), 0.22, WING_ROW.sill, 7.9), -0.05, 0.055, '#ab7a62')), F.solid(mid(s, WING_ROW.w + 0.48, 7.75, 8.02), -0.05, 0.065, '#ab7a62'), F.solid(mid(s, WING_ROW.w + 0.5, WING_ROW.sill - 0.16, WING_ROW.sill), -0.05, 0.1, PALE)])];
  return [
    ...parapet(M, 0, sN(TOWERS.east.a1)), ...parapet(E), ...parapet(P, 0, P.length, '#4c4a47'), ...parapet(Q, 0, Q.length, '#4c4a47'), ...parapet(O, 0, O.length, '#4c4a47'), ...parapet(block([WING_E, WING_S], [WING_E, 6])), ...band2(M, 0, sN(TOWERS.east.a1)), ...band2(E),
    ...((): RoofPart[] => { const s = E.length / 2, x = BIG.w / 2; return nearOnly([...range(3).map((i) => E.solid(mid(s - x + ((i + 1) * BIG.w) / 4, 0.09, BIG.sill, BIG.sill + BIG.h), -0.29, -0.18, FRAME)), ...[5.8, 6.9].map((y) => E.solid(mid(s, BIG.w, y - 0.05, y + 0.05), -0.29, -0.19, FRAME)), E.solid(mid(s, BIG.w, BIG.sill, 5.76), -0.29, -0.22, GREEN), E.solid(mid(s, BIG.w + 0.3, BIG.sill - 0.15, BIG.sill), -0.05, 0.1, PALE), E.solid(mid(s, BIG.w + 0.3, 7.95, 8.18), -0.05, 0.065, VOUSSOIR), E.solid(mid(s + 1.5, 0.66, 7.4, 7.8), -0.2, 0.3, UNIT)]); })(),
    ...[-1.5, -0.5, 0.5].flatMap((d) => plainWindow(M, M.length / 2 + d * SMALL.step, SMALL.sill, SMALL.w, SMALL.h, false, PALE, 2)),
    ...doorLeaf(E, sE(21.9), 0.9, RAMP.top, 2.35, DOOR), ...doorLeaf(E, sE(19.2), 1.8, RAMP.top, 2.35, '#3f7d92', true), M.solid(mid(sN(16.6), 0.75, 3.2, 3.75), -0.05, 0.07, UNIT), lines(M, [mid(sN(16.6), 0.7, 3.22, 3.72)], 0.07, 'courses', 0.1, 0.03, '#77797a'),
    ...doorLeaf(M, sN(13.3), 1, 0.85, 2.25, DOOR), M.solid(mid(sN(9.45), 2, 0, 0.55), -0.28, 0.02, CONCRETE), M.solid(mid(sN(9.45), 2, 0.55, 2.7), -0.29, -0.2, FRAME), ...nearOnly([M.solid(mid(sN(9.45), 0.06, 0.55, 2.7), -0.21, -0.15, IRON), ...[-0.5, 0.5].map((d) => M.solid(mid(sN(9.45) + d, 0.55, 1.5, 2.4), -0.21, -0.17, '#56676b'))]), ...laidWindow(M, sN(5.75), 0.3, 1, 2.4, '#5a4636', 1, 2),
    ...range(6).flatMap((i) => surround(P, P.length / 2 + (i - 2.5) * WING_ROW.step, i === 2)), ...[-0.5, 0.5].flatMap((d) => surround(Q, Q.length / 2 + d * WING_ROW.step)),
    ...doorLeaf(P, 9.4 - JOINT_W, 1.5, dock, 2.2, '#5b6668', true), ...doorLeaf(P, 12.9 - JOINT_W, 0.9, dock, 2.1, PALE), ...doorLeaf(P, 17.1 - JOINT_W - 0.6, 1.5, dock, 2.3, '#2f6b52', true), ...doorLeaf(Q, 20.4 - JOINT, 0.85, dock, 2.2, '#2f6b52'),
    ...[[15.2, 2.5], [4.6, 0.35], [4.6, 1.5]].flatMap(([a, y]) => [P.solid(mid(a! - JOINT_W, 0.95, y!, y! + (a! > 9 ? 1.25 : 1)), 0.08, 0.5, UNIT), ...nearOnly(range(a! > 9 ? 2 : 1).map((i) => P.solid(range(10).map((k): Pt => [a! - JOINT_W + 0.24 * Math.cos(k * 0.628), y! + 0.34 + i * 0.58 + 0.24 * Math.sin(k * 0.628)]), 0.48, 0.52, '#8f918d')))]),
    ...nearOnly([[10.9, P], [18.9, Q]].map(([a, F]) => (F as Face).solid(mid((a as number) - (F === P ? JOINT_W : JOINT), 0.4, 3.55, 3.7), 0, 0.3, '#efe6c8'))), ...nearOnly([P.solid(mid(14.3 - JOINT_W, 0.1, 0, 9.2), 0, 0.12, '#3d3a37'), P.solid(mid(6.2 - JOINT_W, 0.7, 2.7, 3.1), -0.05, 0.03, '#b9b7ae')]),
  ];
})();
const ramp: RoofPart[] = ((): RoofPart[] => { const { a0, a1, a2, b, foot, top } = RAMP, o = b - 0.12; return [
  { type: 'crystal', colour: CONCRETE, corners: [o, WING_N].flatMap((v) => [c3(a0, v, 0), c3(a1, v, 0), c3(a0, v, foot + 0.02), c3(a1, v, top)]) }, slab(a1, o, a2, WING_N, 0, top, CONCRETE), slab(a0 - 1.1, o, a0, WING_N, 0, 0.15, CONCRETE),
  { type: 'crystal', colour: '#8f8c84', corners: [o - 0.18, o].flatMap((v) => [c3(a0, v, 0), c3(a1, v, 0), c3(a0, v, foot + 0.16), c3(a1, v, top + 0.14)]) }, slab(a1, o - 0.18, a2 + 0.02, o, 0, top + 0.14, '#8f8c84'), ...railing([[a0, o - 0.08, foot + 0.1], [a1, o - 0.08, top + 0.1], [a2, o - 0.08, top + 0.1], [a2, WING_N - 0.05, top]]),
]; })();
const dock: RoofPart[] = ((): RoofPart[] => { const { a0, a1, a2, b, b2, floor } = DOCK, e = WING_S, y = 3.95; return [
  slab(a0 - 0.07, e, a1, b, 0, floor, '#8b867d'), slab(a1, e, a2, b2, 0, floor, '#8b867d'), slab(a0, b, a1, b + 0.09, 0.78, floor + 0.02, YELLOW), slab(a1 + 0.09, b2, a2, b2 + 0.09, 0.78, floor + 0.02, YELLOW), ...DOCK_FLIGHT.tops.map((t, i) => slab(a0 - (i + 1) * DOCK_FLIGHT.run - 0.07, e, a0 - i * DOCK_FLIGHT.run - 0.05, b, 0, t, CONCRETE)),
  ...railing([[a0 - 1.45, b - 0.05, 0.05], [a0, b - 0.05, floor]]), ...railing([[a2 - 0.05, b2, floor], [a2 - 0.05, e + 0.1, floor]]),
  { type: 'crystal', colour: RUST, corners: ([[6, e, 0.35], [15.6, e, 0.35], [15.6, 20.2, 0], [10.4, 20.35, 0], [7.4, 21.6, 0], [6, 19.6, 0.1]] as const).flatMap(([p, q, h]) => [c3(p, q, y + h), c3(p, q, y + h - 0.22)]) }, { type: 'crystal', colour: '#2b2a29', corners: ([[6.15, e], [15.45, e], [15.45, 20], [10.4, 20.15], [7.5, 21.3], [6.15, 19.5]] as const).flatMap(([p, q]) => [c3(p, q, y + (q === e ? 0.2 : -0.12)), c3(p, q, y + (q === e ? 0.02 : -0.34))]) },
  ...nearOnly(range(5).map((i) => ({ type: 'crystal' as const, colour: '#5d382c', corners: [7.4 + i * 1.8, 7.46 + i * 1.8].flatMap((p) => [c3(p, e, y + 0.33), c3(p, e, y + 0.4), c3(p, 20.1, y - 0.02), c3(p, 20.1, y + 0.05)]) }))),
  { type: 'crystal', colour: '#24493a', corners: [[2.3, 17.15], [4.6, 17.15], [4.6, 18.75], [2.3, 18.75]].flatMap(([p, q]) => [c3(p!, q!, 0.12), c3(p!, q!, q! > 18 ? 1.25 : 1.6)]) }, ...nearOnly(lettering(block([2.3, 18.75], [4.6, 18.75], [3, 17]), 0.42, 0.68, 0.17, 'NO PARKING', YELLOW, { deep: 0.03 })),
  ...[[5.4, 18.9], [7.2, 19.7]].map(([p, q]) => loft(circle(ab(p!, q!), 0.09, 8), 0, circle(ab(p!, q!), 0.09, 8), 1.1, YELLOW)),
]; })();

const [F0, F1, F2, F3, F4, F5] = BRIDGE_FRONT, [B0, B1, B2, B3] = BRIDGE_BACK;
const FRONTS = [bridgeWall(F0!, F1!), bridgeWall(F1!, F2!), bridgeWall(F2!, F3!), bridgeWall(F3!, F4!), bridgeWall(F4!, F5!)] as const, BACKS = [bridgeWall(B1!, B0!), bridgeWall(B2!, B1!), bridgeWall(B3!, B2!)] as const, SPAN_WALL = FRONTS[2], SPAN_BACK = BACKS[1];
const OPEN = { sill: 6.2, h: 1.4, w: 0.8, triple: 2.4 } as const, GATE = { w: 0.95, h: 2.6 } as const;
const bridge: RoofPart[] = [
  ...[...FRONTS, ...BACKS].flatMap((F, i) => { const bar = (y0: number, y1: number, out: number, colour: string): RoofPart => F.solid(box(-0.04, F.length + 0.04, y0, y1), -0.05, out, colour), n = Math.max(1, Math.round(F.length / 0.46)); return [
    bar(4.7, 5.02, 0.09, RED), bar(8.16, 8.36, 0.3, GREEN), bar(8.34, 8.74, 0.36, COPING), ...nearOnly([bar(7.84, 7.98, 0.07, GREEN), bar(8.08, 8.17, 0.2, LIGHT_GREEN), ...range(n).map((k) => F.solid(mid(((k + 0.5) * F.length) / n, 0.2, 7.97, 8.17), -0.03, 0.24, LIGHT_GREEN)), bar(4.96, 5.05, 0.12, '#6b2a22')]),
    ...(i === 2 || i === 6 ? [] : [lines(F, i === 0 || i === 4 ? [box(0, F.length / 2 - 0.62, 0.1, 4.68), box(F.length / 2 + 0.62, F.length, 0.1, 4.68), mid(F.length / 2, 1.24, 3.1, 4.68)] : [box(0, F.length, 0.1, 4.68)], 0, 'courses', 0.43, 0.045, JOINT_LINE)]),
  ]; }),
  ...plainWindow(FRONTS[0], FRONTS[0].length / 2, OPEN.sill, OPEN.w, OPEN.h, false, PALE), ...plainWindow(FRONTS[4], FRONTS[4].length / 2, OPEN.sill, OPEN.w, OPEN.h, false, PALE), ...plainWindow(SPAN_WALL, SPAN_WALL.length / 2, OPEN.sill, OPEN.triple, OPEN.h, false, PALE, 3), ...[-1, 1].flatMap((k) => plainWindow(SPAN_BACK, SPAN_BACK.length / 2 + k * 1.6, OPEN.sill, OPEN.w, OPEN.h, false, PALE)),
  ...([[FRONTS[0], DOOR, 0], [FRONTS[4], '#2a2422', 0.02]] as const).flatMap(([F, colour]) => { const s = F.length / 2; return [F.solid(mid(s, GATE.w, 0.02, GATE.h - 0.02), -0.29, -0.2, colour), ...nearOnly([...range(7).map((i) => { const x = (n: number, k: number): number => s + (n / 7 - 0.5) * k; return F.solid([[x(i, 1.05), GATE.h], [x(i + 1, 1.05), GATE.h], [x(i + 1, 1.75), GATE.h + 0.5], [x(i, 1.75), GATE.h + 0.5]], -0.05, i % 2 ? 0.03 : 0.055, i % 2 ? BRIDGE_BRICK : VOUSSOIR); }), F.solid(mid(s + 0.34, 0.05, 1, 1.25), -0.22, -0.12, UNIT), F.solid(mid(s, 0.55, 1.5, 2.3), -0.21, -0.18, '#4a5a57')])]; }),
  ...nearOnly([FRONTS[0].solid(mid(2.25, 0.5, 2.15, 2.8), -0.02, 0.03, UNIT), FRONTS[0].solid(mid(1.95, 0.42, 3.3, 3.5), 0, 0.32, '#8d8f8b'), FRONTS[4].solid(mid(0.42, 0.42, 2.1, 2.7), -0.02, 0.03, UNIT), FRONTS[4].solid(mid(FRONTS[4].length / 2 + 0.75, 0.3, 2.2, 2.5), -0.02, 0.03, '#20397c')]),
  ...[SPAN_WALL, SPAN_BACK].map((F) => F.solid(box(0, F.length, CLEAR - 0.3, CLEAR + 0.02), -0.62, -0.14, '#231f1e')), ...nearOnly(range(4).map((i) => plate([[0.18, -0.09], [0.18, 0.09], [0.82, 0.09], [0.82, -0.09]].map(([k, d]): LocalXZ => { const p = SPAN_WALL.at(1 + i * 1.67 + d!, 0), q = SPAN_BACK.at(SPAN_BACK.length - 1 - i * 1.67 + d!, 0); return [p[0] + (q[0] - p[0]) * k!, p[1] + (q[1] - p[1]) * k!]; }), CLEAR - 0.22, CLEAR + 0.02, '#2b2624'))),
];

const redRoof: RoofPart[] = ((): RoofPart[] => {
  const a0 = BACK, a1 = WING_E - 0.4, foot = 7, side = 3.6, y0 = WING - 0.02, low = 9.4, high = 10.85, eave = 12.3, ridge = 14, solid = (pts: readonly (readonly [number, number])[], u = a0, v = a1): RoofPart => ({ type: 'crystal', colour: RED_ROOF, corners: [u, v].flatMap((a) => pts.map(([b, y]) => c3(a, b, y))) });
  const seams = (b0: number, h0: number, b1: number, h1: number, u = a0, v = a1): RoofPart => ({ type: 'scoreLines', dir: 'ribs', pitch: 0.48, width: 0.07, colour: RED_SEAM, out: 0.02, faces: [b1 < b0 ? [c3(u, b0, h0), c3(v, b0, h0), c3(v, b1, h1), c3(u, b1, h1)] : [c3(v, b0, h0), c3(u, b0, h0), c3(u, b1, h1), c3(v, b1, h1)]] });
  return [
    solid([[-foot, y0], [foot, y0], [foot, low], [side, high], [-side, high], [-foot, low]]), solid([[-side, high - 0.1], [side, high - 0.1], [side, eave], [0, ridge], [-side, eave]], a0 + 1), ...nearOnly([-1, 1].map((k) => solid([[k * (side - 0.1), eave - 0.1], [k * (side + 0.22), eave - 0.2], [k * (side + 0.22), eave - 0.1], [k * (side - 0.1), eave + 0.03]], a0 + 0.9, a1 + 0.02))),
    ...[-1, 1].flatMap((k) => [seams(k * foot, low, k * side, high), seams(k * side, high, k * side, eave, a0 + 1), seams(k * side, eave, 0, ridge, a0 + 1)]), ...nearOnly([slab(a0 + 1, -0.12, a1, 0.12, ridge - 0.04, ridge + 0.06, RED_SEAM)]), slab(11.2, -0.3, 11.8, 0.3, ridge - 0.2, ridge + 0.55, RED_SEAM),
    ...nearOnly([2.6, 17.4].map((a) => ({ type: 'crystal' as const, colour: PALE, corners: [a, a + 0.05].flatMap((p) => [c3(p, side, high + 0.02), c3(p, side, high + 0.07), c3(p, foot, low + 0.02), c3(p, foot, low + 0.07)]) }))),
  ];
})();
const machinery: RoofPart[] = ((): RoofPart[] => { const y = WING - 0.02, d = DECK - 0.02, tin = '#c9ccc9'; return [
  slab(4.2, -9.3, 7.3, -8, y + 0.3, y + 1.35, '#8fa09f'), slab(4.5, -9, 7, -8.3, y, y + 0.32, IRON), slab(7.2, -9.1, 8.1, -7.4, y + 0.3, y + 1.2, tin), slab(5.2, -7.9, 8.1, -7.1, y + 0.3, y + 1.15, tin), { type: 'crystal', colour: tin, corners: [5.2, 6].flatMap((a) => [c3(a, -7.2, y + 0.6), c3(a, -7.2, y + 1.15), c3(a, -3.5, 11), c3(a, -3.5, 11.7)]) },
  slab(1.1, -9.9, 1.9, -8.9, y, y + 0.8, UNIT), slab(1.2, -8, 1.8, -6.9, y, y + 0.7, UNIT), ...nearOnly([slab(-0.7, -8.8, 1.2, -8.65, y + 0.2, y + 0.32, tin), ...[-0.7, 0.6].map((a): RoofPart => ({ type: 'crystal', colour: tin, corners: [a, a + 0.08].flatMap((p) => [c3(p, -8.7, y + 0.2), c3(p, -8.7, y + 0.3), c3(p, -3.7, 11), c3(p, -3.7, 11.1)]) })), slab(20.2, -11.3, 21, -10.6, y, y + 0.1, PALE), slab(20.3, 8.4, 21.3, 9.4, y, y + 0.1, PALE), slab(18.6, 11, 19.6, 11.8, y, y + 0.08, '#77786f')]),
  ...nearOnly(([[0.8, 10.6, 0.7], [5.6, 13.6, 0.4], [10.4, 12, 0.35], [16, 10.6, 0.3], [14.2, -9.8, 0.35]] as const).map(([a, b, h]) => loft(circle(ab(a, b), 0.16, 8), y, circle(ab(a, b), 0.14, 8), y + h, tin))),
  slab(-6.2, -8.6, -2.6, -5.4, d, d + 0.45, '#b9bdb8'), ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: '#a8b4b2', glass: '#5f7b7c', corners: [-6.1, -2.7].flatMap((a) => [c3(a, -7, d + 0.44), c3(a, -7, d + 1.35), c3(a, -7 + k * 1.5, d + 0.44)]), bands: [0, 1, 2].map((i) => ({ from: c3(-5.53 + i * 1.13, -7 + k * 1.45, d + 0.5), to: c3(-5.53 + i * 1.13, -7 + k * 0.05, d + 1.32), width: 1 })) })),
  slab(-7.9, -7.6, -6.25, -6.1, d, d + 1.05, '#c4664b'), slab(-4.2, -11.4, -3, -10.4, d, d + 0.4, '#c9c1b2'), ...nearOnly(([[-12, -4, 0.45], [-10.2, -9.5, 0.4], [-7.4, 3, 0.5], [-15.6, 1.5, 0.4], [-5.2, 9, 0.45]] as const).map(([a, b, h]) => loft(circle(ab(a, b), 0.13, 8), d, circle(ab(a, b), 0.12, 8), d + h, '#6f716e'))),
  ...nearOnly([[5.4, 14.4, 2.2], [7.6, 13.4, 1.8], [9, 14.8, 1.6], [6.6, 12.6, 1.4]].map(([s, t, l]) => plate([st(s!, t!), st(s! + l!, t! + 0.3), st(s! + l! - 0.1, t! + 0.7), st(s! - 0.1, t! + 0.4)], d, d + 0.12, UNIT))),
  slab(TOWERS.west.a0 + 1.2, -15.6, TOWERS.west.a0 + 2.2, -14.6, TOWERS.west.top - 0.02, TOWERS.west.top + 0.5, '#9c9f9b'),
]; })();

type Shape = FacadeRule['window']['shape'];
const holes = (F: Face, body: LocalXZ, y: number, w: number, h: number, n = 1, step = 30, shape: Shape = 'rect'): FacadeRule =>
  ({ walls: [F.at(F.length / 2, 0)], parts: [body], window: { shape, width: w, height: h, spacing: step, margin: Math.max(0, (F.length - w - (n - 0.5) * step) / 2) }, firstSill: y, floorHeight: 30, rows: 1, add: true });
const BODY = ab(-8, 0), N_BOX = st(-19, 16.5), S_BOX = st(8, 16.5), WING_PARTS = [ab(0, 12), ab(9, 12), ab(20, 12)] as const, PIER_N = PLAIN.at(5.6, 19.4), PIER_S = PLAIN.at(12.5, 27);
const upper = (F: Face, n: number, step: number): FacadeRule[] => [FIRST, SECOND].map((r) => holes(F, BODY, r.sill, SASH, r.h, n, step));
const { west: WEST_TOWER, east: EAST_TOWER } = TOWERS, TOWER_W: LocalXZ[] = [ab((WEST_TOWER.a0 + WEST_TOWER.a1) / 2, -15)], TOWER_E: LocalXZ[] = [ab((EAST_TOWER.a0 + EAST_TOWER.a1) / 2, -14)];

export default {
  osm: 'w20319813',
  name: 'North Borden Building',
  style: 'blank', wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS, surface: 'brick', mortar: MORTAR,
  facades: [
    ...upper(FRONT, 5, FRONT_STEP), ...[N_FACE, S_FACE, N_SIDE].flatMap((F) => upper(F, 2, BAY)), holes(S_SIDE, BODY, SECOND.sill, SASH, SECOND.h), ...[N_RETURN, S_RETURN, NW_WALL].map((F) => holes(F, BODY, FIRST.sill, SASH, FIRST.h)),
    ...([[N_GROUND, N_BOX], [S_GROUND, S_BOX], [W_GROUND, N_BOX]] as const).map(([F, body]) => holes(F, body, ARCH.sill, ARCH.w, ARCH.h, 2, BAY, 'arch')),
    ...[NORTH_ROW.first, NORTH_ROW.second].flatMap((r) => [holes(NORTH_WALL, BODY, r.sill, NORTH_ROW.w, r.h), holes(NORTH_WALL, BODY, r.sill, NORTH_ROW.w, r.h, 2, 4.7)]), holes(NORTH_WALL, BODY, NORTH_ROW.first.sill, NORTH_ROW.w, NORTH_ROW.first.h, 2, 12),
    holes(N_WALLS.east, WING_PARTS[2], BIG.sill, BIG.w, BIG.h), holes(N_WALLS.mid, WING_PARTS[1], SMALL.sill, SMALL.w, SMALL.h, 4, SMALL.step), holes(S_WALLS.mid, WING_PARTS[1], WING_ROW.sill, WING_ROW.w, WING_ROW.h, 6, WING_ROW.step), holes(S_WALLS.east, WING_PARTS[2], WING_ROW.sill, WING_ROW.w, WING_ROW.h, 2, WING_ROW.step),
    holes(FRONTS[0], PIER_N, OPEN.sill, OPEN.w, OPEN.h), holes(FRONTS[4], PIER_S, OPEN.sill, OPEN.w, OPEN.h), holes(SPAN_WALL, SPAN.at, OPEN.sill - CLEAR, OPEN.triple, OPEN.h), holes(SPAN_BACK, SPAN.at, OPEN.sill - CLEAR, OPEN.w, OPEN.h, 2, 3.2),
  ],
  doors: [
    { wall: st(N1 + ARCHES[2]!, MAIN), width: 1.5, height: 3.4, shape: 'rect' }, { wall: ab(WEST_TOWER.a0, NORTH - 1.35), width: 1.3, height: 2.8, shape: 'rect' }, { wall: ab(9.45, WING_N), width: 2, height: 2.7, shape: 'rect' },
    ...[FRONTS[0], FRONTS[4]].map((F) => ({ wall: F.at(F.length / 2, 0), width: GATE.w, height: GATE.h, shape: 'rect' as const })),
  ],
  wallColours: [{ parts: [...WING_PARTS], colour: WING_BRICK }, { parts: TOWER_W, colour: NEW_BRICK }, { parts: TOWER_E, colour: OLD_BRICK }, { parts: [PIER_N, PIER_S, SPAN.at], colour: BRIDGE_BRICK }],
  roofParts: [...fineNear([...main, ...pavilions, ...ground, ...back]), ...arcade, ...sign, ...escape, ...towers, ...northDoor, ...fineNear(wing), ...ramp, ...dock, ...bridge, ...redRoof, ...machinery],
} satisfies BuildingProfile;
