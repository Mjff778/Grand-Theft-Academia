import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import {
  ab, ALCOVE, BACK, BASE, BAY, BOX, BOX_TOP, COPE, CUT, DECK, DRUM, EAST_DEEP, E_WALL, every, HEAD, LEDGE, LEDGE_DECK, LOW_W, LOWER, NICHE, NORTH, NORTH_JOG, NORTH_W, OPENING, PAIR, PAIR_H, PIER_DEEP, PIERS, rect, ring,
  SCREEN_N, SE, SKIN, SOUTH_EAST, STONE_H, STOREY, straight, S_WALL, TALL, TAN, TERRACE, THIN, TOP, UPPER, W, w, W_WALL, WEST, WEST_LOW, WING_BACK, WING_E, WING_END, WING_JOG, WING_S, type AB, type Front,
} from './kit/koffler-house-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { face, loft, type Face } from './kit/stonework.ts';


const ORANGE = '#a27b64', BUFF = '#b39a80', MORTAR = '#b9ac9c', STONE = '#c0b8a8', PLINTH = '#b5afa3', CONCRETE = '#aeaba3', DEEP = '#8d8a83', COPING = '#cfd1cb', GROOVE = '#6c4e40';
const METAL = '#5d6c7c', FRAME = '#39444f', BLUE = '#46596d', GLASS = '#2f3a43', SMOKED = '#262e35', BRICKS = '#a9b4b3', BLOCK_JOINT = '#7f8a8b', STEEL = '#b4b7b8', DOOR = '#4a535c', PAPER = '#cdbf9f', LETTER = '#1f2022', SIGN = '#22305e';
const ROOF = '#827f78', CONE = '#6c7e8b', UNIT = '#c9c3c0', WHITE = '#dcdcd6', DUCT = '#a3a5a1', TERRACOTTA = '#a86a4c', FAN = '#2b2d2f', HEDGE = ['#57583a', '#5c5b3c', '#525437'] as const, LEAF = '#4d6338', BLOSSOM = '#d8dad0';

type Range = readonly [number, number];
interface Hole { u: Range; y: Range }
const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const on3 = ([a, b]: AB, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const wall = (left: AB, right: AB, inside: AB): Face => face(ab(...left), ab(...right), ab(...inside));
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, brick = false): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth, colour, ...(brick ? { surface: 'brick', mortar: MORTAR } : {}) });
function skin(F: Front, u0: number, u1: number, y0: number, y1: number, colour: string, holes: readonly Hole[] = [], out = 0, depth = BACK + 0.12): RoofPart[] {
  const levels = [...new Set([y0, y1, ...holes.flatMap((h) => [h.y[0], h.y[1]])])].filter((y) => y >= y0 && y <= y1).sort((p, q) => p - q), parts: RoofPart[] = [];
  levels.slice(1).forEach((v1, i) => {
    const v0 = levels[i]!, open = holes.filter((h) => h.y[0] < v1 - 1e-6 && h.y[1] > v0 + 1e-6).sort((p, q) => p.u[0] - q.u[0]);
    let u = u0;
    for (const { u: [p, q] } of open) { if (p > u) parts.push(course(F.cut(u, p, out), v0, v1, depth + out, colour, true)); u = Math.max(u, q); }
    if (u1 > u) parts.push(course(F.cut(u, u1, out), v0, v1, depth + out, colour, true));
  });
  return parts;
}
const stone = (F: Front, u0: number, u1: number, y0: number, y1: number, colour = STONE, out = 0.015, depth = BACK + 0.12): RoofPart => course(F.cut(u0, u1, out), y0, y1, depth + out, colour);
const pair = (F: Front, u0: number, u1: number, y: number, depth = BACK + 0.12): RoofPart[] => {
  const line = F.cut(u0, u1), y0 = y + STONE_H, y1 = y + PAIR_H - STONE_H;
  return [
    stone(F, u0, u1, y, y0, STONE, 0.015, depth), stone(F, u0, u1, y1, y + PAIR_H, STONE, 0.015, depth), ...skin(F, u0, u1, y0, y1, ORANGE, [], 0, depth),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.2, width: 0.02, out: 0.012, colour: MORTAR, faces: line.slice(1).map((q, i) => facet(line[i]!, q, y0, y1)) },
  ];
};
const facet = (p: AB, q: AB, y0: number, y1: number): CrystalPoint[] => [on3(p, y0), on3(q, y0), on3(q, y1), on3(p, y1)];
const grooves = (F: Front, stretches: readonly Range[], y0 = BASE, y1 = PAIR): RoofPart =>
  ({ type: 'scoreLines', dir: 'courses', pitch: 0.339, start: BASE - 0.02, width: 0.035, out: 0.012, colour: GROOVE, faces: stretches.flatMap(([p, q]) => { const line = F.cut(p, q); return line.slice(1).map((r, i) => facet(line[i]!, r, y0 + 0.05, y1 - 0.05)); }) });
const joints = (F: Front, at: readonly number[], y0: number, y1: number): RoofPart[] => nearOnly(at.map((u) => { const p = F.at(u - 0.015, 0), q = F.at(u + 0.015, 0), r = F.at(u + 0.015, 0.012), s = F.at(u - 0.015, 0.012); return prism([p, q, r, s].map((v, i) => (i < 2 ? F.at(u + (i ? 0.015 : -0.015), -0.08) : v)), y0, y1, '#8f7a68'); }));
const frame = (F: Front, u0: number, u1: number, out = 0): Face => { const p = F.at(u0, out), q = F.at(u1, out), i = F.at((u0 + u1) / 2, out - 4); return wall(p, q, i); };
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const strip = (windows: StripWindow[], colour = FRAME, o: { bar?: number; deep?: number } = {}): RoofPart => ({ type: 'stripWindows', windows, colour, glass: GLASS, bar: o.bar ?? 0.06, deep: o.deep ?? 0.1 });
const pane = (F: Front, u: Range, out: number, y0: number, y1: number, lights: readonly number[], glass?: string): StripWindow => ({ left: ab(...F.at(u[0], out)), right: ab(...F.at(u[1], out)), y: y0, height: y1 - y0, lights: [...lights], ...(glass ? { glass } : {}) });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, k = 5): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((m) => range(k).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / k, g = r * Math.cos(t), f = r * Math.sin(t); return [m[0] + g * u[0] + f * v[0], m[1] + g * u[1] + f * v[1], m[2] + g * u[2] + f * v[2]]; })) };
};

const LIGHTS = [0.41, 1.01, 0.41] as const, SET = -0.16;
function windowAt(F: Front, u: Range, floor: number): { hole: Hole; pane: StripWindow; bars: RoofPart[] } {
  const y0 = floor ? PAIR + PAIR_H + (floor - 1) * STOREY : BASE - 0.02, y1 = floor ? y0 + HEAD : 3.28, G = frame(F, u[0], u[1], SET), L = G.length, side = (LIGHTS[0] / 1.83) * L, rail = floor ? y1 - 0.45 : y1 - 0.92;
  return {
    hole: { u, y: [y0, y1] }, pane: pane(F, u, SET, y0, y1, LIGHTS),
    bars: nearOnly([
      bar(G, 0.03, L - 0.03, rail - 0.03, rail + 0.03, 0.095, FRAME, 0.02),
      ...(floor ? [] : [bar(G, 0.03, side, y1 - 0.48, y1 - 0.42, 0.095, FRAME, 0.02), bar(G, L - side, L - 0.03, y1 - 0.48, y1 - 0.42, 0.095, FRAME, 0.02)]),
      bar(G, -0.04, L + 0.04, y0 - 0.02, y0 + 0.035, 0.2, FRAME, 0),
    ]),
  };
}
function front(F: Front, windows: readonly (readonly [u: Range, floors: readonly number[]])[], o: { from?: number; to?: number; niche?: Hole; joints?: readonly number[]; top?: Range } = {}): RoofPart[] {
  const L = F.length, { from = 0, to = L, niche, top = [0, L] } = o, set = windows.flatMap(([u, floors]) => floors.map((k) => ({ k, ...windowAt(F, u, k) }))), holes = (k: number): Hole[] => set.filter((s) => s.k === k).map((s) => s.hole);
  const ground = [...holes(0), ...(niche ? [niche] : [])], free: Range[] = [];
  let u = from;
  for (const h of [...ground].sort((p, q) => p.u[0] - q.u[0])) { free.push([u, h.u[0]]); u = h.u[1]; }
  free.push([u, to]);
  const floor2 = PAIR + STOREY;
  return [
    ...(from > 0 ? skin(F, 0, from, BASE, COPE, BUFF) : []), ...(to < L ? skin(F, to, L, BASE, COPE, BUFF) : []),
    ...skin(F, from, to, BASE, PAIR, ORANGE, ground), ...pair(F, from, to, PAIR), ...skin(F, from, to, PAIR + PAIR_H, floor2, ORANGE, holes(1)), ...pair(F, from, to, floor2),
    ...skin(F, from, to, floor2 + PAIR_H, COPE, BUFF, holes(2)), ...crown(F, top[0], top[1]),
    ...(niche ? [plinth(F, 0, niche.u[0]), plinth(F, niche.u[1], L)] : [plinth(F, 0, L)]), grooves(F, free), ...(holes(0).length ? [grooves(F, holes(0).map((h) => h.u), 3.25)] : []), ...joints(F, o.joints ?? [], BASE, COPE),
    ...(set.length ? [strip(set.map((s) => s.pane)), ...set.flatMap((s) => s.bars)] : []),
  ];
}
const plinth = (F: Front, u0: number, u1: number): RoofPart => stone(F, u0, u1, 0, BASE, PLINTH, 0.03);
const crown = (F: Front, u0: number, u1: number): RoofPart[] => [stone(F, u0, u1, THIN, THIN + STONE_H), stone(F, u0, u1, COPE, TOP, COPING, 0.07, 0.42)];
const buff = (F: Front, u0: number, u1: number, holes: readonly Hole[] = [], y0 = BASE): RoofPart[] => [...skin(F, u0, u1, y0, COPE, BUFF, holes), ...crown(F, u0, u1)];

const FACE = 0.6, HALF = 1.905, TALL_ARCH = 5.55;
function portal(F: Face, s: number, glazed: boolean): RoofPart[] {
  const put = (s0: number, s1: number, y0: number, y1: number, from: number, to: number, colour: string): RoofPart => bar(F, s + s0, s + s1, y0, y1, to, colour, from), k = 10;
  const curve = (half: number, spring: number, rise: number) => (i: number): [number, number] => { const x = -half + (2 * half * i) / k, r = (half * half + rise * rise) / (2 * rise); return [s + x, spring + Math.sqrt(r * r - x * x) - (r - rise)]; };
  const outer = curve(1.39, 3.16, 0.63), inner = curve(1.22, 3.1, 0.48), seam = 4.05, body = 4.82;
  const over = range(k).map((i) => { const p = outer(i), q = outer(i + 1); return F.solid([p, q, [q[0], body], [p[0], body]], 0, FACE, CONCRETE); });
  const band = range(k).map((i) => F.solid([inner(i), inner(i + 1), outer(i + 1), outer(i)], 0.02, FACE - 0.1, '#a29f97'));
  const words = (text: string, y: number, size: number): RoofPart[] => [...text].flatMap((c, i) => lettering(F, s + (i - (text.length - 1) / 2) * 0.17 - textWidth(c, size) / 2, y, size, c, LETTER, { bold: 0.2, t: FACE - 0.02, deep: 0.05 }));
  const lamp = (at: number): RoofPart => ({ type: 'crystal', colour: METAL, corners: [F.at3(s + at - 0.25, FACE, 3.62), F.at3(s + at + 0.25, FACE, 3.62), F.at3(s + at, FACE + 0.3, 3.62), F.at3(s + at, FACE, 3.95)] });
  const panel = (at: number, wide: number): RoofPart[] => { const h = wide / 2; return [[at - h, at + h, 4.62, 4.65], [at - h, at + h, 4.25, 4.27], [at - h, at - h + 0.03, 4.25, 4.65], [at + h - 0.02, at + h, 4.25, 4.65]].map(([p, q, y0, y1]) => put(p!, q!, y0!, y1!, FACE - 0.05, FACE + 0.012, DEEP)); };
  return [
    put(-HALF, -1.39, 0, body, 0, FACE, CONCRETE), put(1.39, HALF, 0, body, 0, FACE, CONCRETE), put(-1.39, -1.22, 0, 3.16, 0.02, FACE - 0.1, '#a29f97'), put(1.22, 1.39, 0, 3.16, 0.02, FACE - 0.1, '#a29f97'), ...over, ...band,
    { type: 'crystal', colour: DEEP, corners: [-HALF, HALF].flatMap((x) => [F.at3(s + x, 0, body), F.at3(s + x, FACE + 0.01, body), F.at3(s + x, 0, TALL_ARCH), F.at3(s + x, FACE + 0.3, TALL_ARCH), F.at3(s + x, FACE + 0.3, TALL_ARCH - 0.06)]) },
    lamp(-1.42), lamp(1.42),
    ...nearOnly([
      put(-HALF, HALF, seam - 0.012, seam + 0.012, FACE - 0.05, FACE + 0.012, DEEP), ...panel(0, 1.86), ...panel(-1.36, 0.42), ...panel(1.36, 0.42), ...words('KOFFLER', 4.475, 0.135), ...words('HOUSE', 4.295, 0.135),
      ...[-1, 1].flatMap((d) => [0.55, 1.45, 2.35, 3.25].map((y) => put(d * 1.66 - 0.022, d * 1.66 + 0.022, y, y + 0.044, FACE - 0.05, FACE + 0.012, '#6f6c66'))),
      ...[-0.95, 0, 0.95].map((x) => put(x - 0.022, x + 0.022, 4.12, 4.164, FACE - 0.05, FACE + 0.012, '#6f6c66')),
    ]),
    ...(glazed ? glazedDoor(F, s, inner, 0.14) : []),
  ];
}
function glazedDoor(F: Face, s: number, head: (i: number) => [number, number], t: number): RoofPart[] {
  const at = (x: number): readonly [number, number] => F.at(s + x, t), row = (x0: number, x1: number, y0: number, y1: number, lights: readonly number[], glass?: string): StripWindow => ({ left: at(x0), right: at(x1), y: y0, height: y1 - y0, lights: [...lights], ...(glass ? { glass } : {}) });
  const k = 10, top = range(k + 1).map(head);
  return [
    bar(F, s - 1.23, s + 1.23, 0, 3.12, t - 0.02, SMOKED), { ...F.solid([...top, [s + 1.22, 3.05], [s - 1.22, 3.05]], -0.05, t, FRAME), glass: GLASS, bands: [-0.59, 0.59].map((x) => ({ from: F.at3(s + x, t, 3.13), to: F.at3(s + x, t, 3.52), width: 1.08 })) },
    strip([row(-1.22, 1.22, 2.24, 3.1, [0.32, 0.9, 0.9, 0.32]), row(-1.22, -0.92, 0.1, 2.24, [1], SMOKED), row(0.92, 1.22, 0.1, 2.24, [1], SMOKED)]),
    ...[-1, 1].flatMap((d) => leaf(F, s + d * 0.445, t)), ...nearOnly([bar(F, s - 0.86, s - 0.06, 2.34, 2.98, t + 0.05, PAPER), bar(F, s + 0.06, s + 0.86, 2.34, 2.98, t + 0.05, PAPER), bar(F, s - 1.22, s + 1.22, 0, 0.1, t + 0.06, FRAME)]),
  ];
}
const leaf = (F: Face, s: number, t: number, wide = 0.85): RoofPart[] => {
  const h = wide / 2;
  return [
    { ...bar(F, s - h, s + h, 0.02, 2.16, t + 0.04, DOOR), glass: SMOKED, bands: [[0.32, 0.98], [1.2, 1.94]].map(([y0, y1]) => ({ from: F.at3(s, t + 0.04, y0!), to: F.at3(s, t + 0.04, y1!), width: wide - 0.26 })) },
    ...nearOnly([bar(F, s - 0.32, s - 0.29, 0.95, 1.25, t + 0.14, STEEL, t), bar(F, s + 0.29, s + 0.32, 0.95, 1.25, t + 0.14, STEEL, t)]),
  ];
};

interface Round { a: number; b: number; r: number; band: number }
function field(c: Round, from: number, to: number, y0: number, y1: number, rows: readonly number[], blocks: boolean, r = c.r): RoofPart[] {
  const [p, q] = ring(c, r, [to, from]) as [AB, AB], F = straight(p, q), G = frame(F, 0, F.length), L = F.length;
  if (blocks) {
    const lights = Math.max(1, Math.round(L / 0.2));
    return [{ type: 'stripWindows', windows: [pane(F, [0, L], 0, y0, y1, [1], BRICKS)], colour: BLOCK_JOINT, bar: 0.03, deep: 0.05 }, { type: 'scoreLines', dir: 'courses', pitch: 0.2, width: 0.025, out: 0.045, colour: BLOCK_JOINT, faces: [facet(p, q, y0, y1)] }, ...(lights > 1 ? [{ type: 'scoreLines' as const, dir: 'ribs' as const, pitch: L / lights, start: 0, width: 0.025, out: 0.047, colour: BLOCK_JOINT, faces: [facet(p, q, y0, y1)] }] : [])];
  }
  return [strip([pane(F, [0, L], 0, y0, y1, range(Math.max(1, Math.round(L / 0.45))).map(() => 1))], METAL, { bar: 0.05 }), ...nearOnly(rows.map((v) => bar(G, 0.02, L - 0.02, v - 0.025, v + 0.025, 0.095, METAL, 0.02)))];
}
const disc = (c: Round, r: number, y0: number, y1: number, colour: string, degrees: readonly number[] = every(0, 345, 23)): RoofPart => prism(ring(c, r, degrees), y0, y1, colour);
const rowsUnder = (head: number, foot: number): number[] => [0.86, 1.27, 1.75, 2.83].map((d) => head - d).filter((y) => y > foot + 0.1);
const drum = (): RoofPart[] => {
  const D: Round = DRUM, bands: Range[] = [[3.99, 4.99], [8.16, 9.14], [12.32, 13.17]], storeys: Range[] = [[0.12, 3.99], [4.99, 8.16], [9.14, 12.32]], half = every(-82.5, 82.5, 11);
  return [
    ...storeys.flatMap(([y0, y1], k) => [
      ...field(D, -17.5, 17.5, y0, y1, rowsUnder(y1, y0), false), ...[-1, 1].flatMap((d) => { const f = (p: number, q: number): Range => (d > 0 ? [p, q] : [-q, -p]); return [...field(D, ...f(17.5, 30), y0, y1, [], true), ...field(D, ...f(30, 64.5), y0, y1, rowsUnder(y1, y0), false), ...field(D, ...f(64.5, 72), y0, y1, [], true)]; }),
      ...(k ? [] : [prism(ring(D, 3.1, [...half]), 0, 0.12, PLINTH)]),
    ]),
    ...bands.map(([y0, y1], k) => disc(D, D.band, y0, y1, METAL, k === 2 ? undefined : half)), disc(D, 3.07, 13.17, 13.62, BRICKS), disc(D, 3.3, 13.62, 13.98, METAL),
    ...nearOnly(bands.flatMap(([y0, y1], k) => [disc(D, D.band + 0.012, (y0 + y1) / 2 + 0.16, (y0 + y1) / 2 + 0.18, FRAME, k === 2 ? undefined : half), ...(k === 2 ? [disc(D, D.band + 0.05, y1 - 0.05, y1 + 0.01, FRAME)] : [])])),
    { type: 'scoreLines', dir: 'ribs', pitch: 1, width: 0.02, out: 0.012, colour: FRAME, faces: bands.flatMap(([y0, y1]) => { const p = ring(D, D.band, half); return p.slice(1).flatMap((q, i) => (i % 2 ? [facet(q, p[i]!, y0, y1)] : [])); }) },
    { type: 'scoreLines', dir: 'ribs', pitch: 0.2, width: 0.025, out: 0.012, colour: BLOCK_JOINT, faces: every(0, 345, 23).map((d) => facet(...(ring(D, 3.07, [d + 15, d]) as [AB, AB]), 13.17, 13.62)) },
    loft(ring(D, 3.3, every(0, 337.5, 15)).map(([a, b]) => ab(a, b)), 13.98, [ab(D.a, D.b)], 16.1, CONE),
    ...nearOnly(every(0, 345, 23).map((d) => { const [p, q] = ring(D, 3.24, [d - 0.45, d + 0.45]) as [AB, AB]; return { type: 'crystal' as const, colour: '#5b6c79', corners: [on3(p, 13.98), on3(q, 13.98), on3(p, 14.06), on3(q, 14.06), on3([D.a, D.b], 16.08), on3([D.a, D.b], 16.14)] }; })),
  ];
};
const bay = (): RoofPart[] => {
  const B: Round = BAY, { y0, y1 } = BAY, band: Range[] = [[y0, y0 + 0.92], [y1 - 0.9, y1]], arcs = every(12, 168, 12), g0 = y0 + 0.92, g1 = y1 - 0.9, rows = rowsUnder(g1, g0);
  return [
    prism(ring(B, 2.84, arcs), y0, y1 - 0.05, FRAME), ...band.map(([p, q]) => prism(ring(B, B.band, arcs), p, q, METAL)), ...nearOnly([...band.map(([p, q]) => prism(ring(B, B.band + 0.012, arcs), (p + q) / 2 + 0.14, (p + q) / 2 + 0.16, FRAME)), prism(ring(B, B.band + 0.05, arcs), y1 - 0.05, y1 + 0.02, COPING)]),
    { type: 'scoreLines', dir: 'ribs', pitch: 1, width: 0.02, out: 0.012, colour: FRAME, faces: band.flatMap(([p, q]) => { const c = ring(B, B.band, arcs); return c.slice(1).flatMap((s, i) => (i % 2 ? [facet(s, c[i]!, p, q)] : [])); }) },
    ...field(B, 72.5, 107.5, g0, g1, rows, false), ...[[60.5, 72.5], [107.5, 119.5], [18.5, 26], [154, 161.5]].flatMap(([p, q]) => field(B, p!, q!, g0, g1, [], true)), ...field(B, 26, 60.5, g0, g1, rows, false), ...field(B, 119.5, 154, g0, g1, rows, false),
    prism(ring(B, 2.3, arcs), 0, 0.12, PLINTH), ...[[72.5, 107.5], [31, 60.5], [119.5, 149]].flatMap(([p, q]) => field(B, p!, q!, 0.12, y0, [0.65, 2.36, 2.8, 3.24], false, BAY.foot)), ...[[60.5, 72.5], [107.5, 119.5]].flatMap(([p, q]) => field(B, p!, q!, 0.12, y0, [], true, BAY.foot)),
    ...[66, 90, 114].map((d) => { const [c] = ring(B, 2.78, [d]) as [AB]; return prism(ring({ a: c[0], b: c[1] }, 0.15, every(0, 315, 7)), 0, y0, '#c3bfb4'); }), ...nearOnly([66, 90, 114].map((d) => { const [c] = ring(B, 2.78, [d]) as [AB]; return prism(ring({ a: c[0], b: c[1] }, 0.19, every(0, 315, 7)), 0, 0.1, CONCRETE); })),
  ];
};
const SMALL = [2.25, 6.4, 10.52] as const;
const small = (b: number): Range => [SE[1] - b - 0.25, SE[1] - b + 0.25];
const deepWall = (): RoofPart[] => {
  const F = EAST_DEEP, L = F.length, south = SE[1] - 10.35, north = SE[1] - 5.05, holes: Hole[] = [11.35, 4.12].flatMap((b) => SMALL.map((y): Hole => ({ u: small(b), y: [y, y + 0.52] }))), q = 0.25, floor2 = PAIR + STOREY;
  return [
    ...skin(F, 0, q, BASE, PAIR, ORANGE), ...pair(F, 0, q, PAIR), ...skin(F, 0, q, PAIR + PAIR_H, floor2, ORANGE), ...pair(F, 0, q, floor2), ...skin(F, 0, q, floor2 + PAIR_H, COPE, BUFF),
    ...skin(F, q, south, BASE, COPE, BUFF, holes), ...skin(F, north, L, BASE, COPE, BUFF, holes), ...crown(F, 0, south), ...crown(F, north, L), plinth(F, 0, south), plinth(F, north, L),
    strip(holes.map(({ u, y }) => pane(F, u, SET, y[0], y[1], [1]))),
  ];
};
const wingSouth = (): RoofPart[] => {
  const F = WING_S, L = F.length, u = (a: number): number => a - TAN, set = ([[8.7, 10.52], [12.95, 14.78]] as const).map(([p, q]) => windowAt(F, [u(p), u(q)], 2)), q = L - 0.25, floor2 = PAIR + STOREY;
  return [
    ...skin(F, q, L, BASE, PAIR, ORANGE), ...pair(F, q, L, PAIR), ...skin(F, q, L, PAIR + PAIR_H, floor2, ORANGE), ...pair(F, q, L, floor2), ...skin(F, q, L, floor2 + PAIR_H, COPE, BUFF),
    ...skin(F, 0, q, BASE, COPE, BUFF, set.map((s) => s.hole)), ...crown(F, 0, L), plinth(F, 0, L), strip(set.map((s) => s.pane)), ...set.flatMap((s) => s.bars),
    ...nearOnly([bar(frame(F, u(15.5), u(16.0)), 0, 0.5, 1.65, 2.3, 0.03, SIGN)]),
  ];
};

const wing = (): RoofPart[] => {
  const u = (b: number): number => S_WALL - b, n: Range = [u(NICHE.b0), u(NICHE.b1)], deep = E_WALL - NICHE.back, D = wall([NICHE.back + 0.08, NICHE.b0], [NICHE.back + 0.08, NICHE.b1], [10, -2]), side = (p: AB, q: AB): RoofPart[] => { const S = straight(p, q); return [...skin(S, 0, deep, BASE, PAIR, ORANGE, [], 0, 0.2), stone(S, 0, deep, 0, BASE, PLINTH, 0.02, 0.2), grooves(S, [[0, deep]])]; };
  return [
    ...front(WING_E, [[[u(1.47), u(-0.36)], [0, 1, 2]]], { niche: { u: n, y: [0, PAIR] } }), ...front(WING_JOG, []), ...front(WING_BACK, []),
    ...side([NICHE.back, NICHE.b1], [E_WALL, NICHE.b1]), ...side([E_WALL, NICHE.b0], [NICHE.back, NICHE.b0]), bar(D, 0, D.length, 0, PAIR + 0.04, 0.02, ORANGE, -0.15), bar(D, 0.3, 1.36, 0, 2.2, 0.07, FRAME), bar(D, 0.36, 1.3, 0, 2.13, 0.1, '#66727d'), ...nearOnly([bar(D, 1.12, 1.2, 0.98, 1.1, 0.16, STEEL)]),
    box(NICHE.back - 0.1, NICHE.b1 - 0.1, E_WALL - 0.05, NICHE.b0 + 0.1, PAIR - 0.02, PAIR + 0.1, STONE), ...nearOnly([bar(frame(WING_E, u(-0.62), u(-1.18)), 0, 0.56, 1.55, 2.1, 0.03, WHITE)]),
    ...front(NORTH, []), ...[NORTH_JOG, NORTH_W].flatMap((F) => [...buff(F, 0, F.length), plinth(F, 0, F.length)]),
  ];
};

const lane = (): RoofPart[] => {
  const L = SOUTH_EAST.length, G = (u: number, wide: number): Face => frame(SOUTH_EAST, u, u + wide);
  return [
    ...front(SOUTH_EAST, [[[L - 2.95, L - 1.13], [0, 1, 2]]], { from: 0.35, joints: [L - 0.4, L - 4.3, L - 8.25] }),
    ...nearOnly([bar(G(L - 4.72, 0.45), 0, 0.45, 1.5, 2.13, 0.03, WHITE), bar(G(L - 5.5, 0.5), 0, 0.5, 1.6, 2.1, 0.03, WHITE)]),
    ...nearOnly(hedge(range(15).map((i) => SOUTH_EAST.at(L - 0.6 - i * 0.6, 0.85 + 0.04 * (i % 3))), 0.4, 0.95, HEDGE)),
  ];
};
const hedge = (at: readonly AB[], r: number, h: number, colours: readonly string[]): RoofPart[] => at.map(([a, b], i) => {
  const top = h * (0.94 + 0.04 * ((i * 7) % 4)), k = 9, lump = (g: number, y: number, n: number): CrystalPoint[] => range(k).map((j) => { const t = i * 0.7 + n * 0.35 + (2 * Math.PI * j) / k, q = r * g * (1 + 0.07 * ((j * 5 + i + n) % 4)); return on3([a + q * Math.cos(t), b + q * Math.sin(t)], y * (1 + 0.04 * ((j * 3 + n + i) % 3))); });
  return { type: 'crystal', colour: colours[i % colours.length]!, corners: [...lump(0.85, 0, 0), ...lump(1.1, top * 0.3, 1), ...lump(1.12, top * 0.66, 2), ...lump(0.85, top * 0.9, 3), ...lump(0.4, top, 4)] };
});

const upper = (): RoofPart[] => {
  const west = [[-4.22, -2.39], [0.78, 2.61]].map(([p, q]) => windowAt(WEST, [W(p!), W(q!)], 2)), low = PAIR + STOREY, curve = ([[8.9, 13.8], [34.3, 39.4], [42.2, 47.1], [49.8, 55]] as const).map((u) => windowAt(UPPER, u, 2)), hole = (s: { hole: Hole }): Hole => s.hole;
  const porch: Hole = { u: [ALCOVE.u0, ALCOVE.u1], y: [0, ALCOVE.top] }, end = W(WING_END - 0.1), L = WEST.length;
  return [
    ...buff(CUT, 0, CUT.length, [], TERRACE), ...skin(WEST, 0, L, low, COPE, BUFF, west.map(hole)), ...skin(WEST, 0, end, TERRACE, low, BUFF), ...crown(WEST, 0, L),
    ...skin(UPPER, 0, SKIN.u0, BASE, low, BUFF, [porch]), ...skin(UPPER, SKIN.slot1, UPPER.length, BASE, low, BUFF), ...skin(UPPER, 0, UPPER.length, low, COPE, BUFF, curve.map(hole)), ...crown(UPPER, 0, UPPER.length),
    plinth(UPPER, 0, ALCOVE.u0), plinth(UPPER, ALCOVE.u1, SKIN.u0), plinth(UPPER, SKIN.slot1, UPPER.length),
    strip([...west, ...curve].map((s) => s.pane)), ...[...west, ...curve].flatMap((s) => s.bars),
  ];
};
const porch = (): RoofPart[] => {
  const p = UPPER.at(ALCOVE.u0, -0.02), q = UPPER.at(ALCOVE.u1, -0.02), n: AB = [ALCOVE.back, p[1]], s: AB = [ALCOVE.back, q[1]], N = straight(p, n), S = straight(s, q), G = wall(n, s, [-5, 8]), mid = G.length / 2, at = (x: number): readonly [number, number] => G.at(x, 0.14), deck = PAIR + PAIR_H;
  return [
    ...[N, S].flatMap((F) => [...skin(F, 0, F.length, BASE, ALCOVE.top, BUFF, [], 0, 0.3), stone(F, 0, F.length, 0, BASE, PLINTH, 0.02, 0.3)]),
    prism([p, n, s, q, UPPER.at(11.7, -0.02)], PAIR + 0.1, deck, STONE), prism([p, n, s, q, UPPER.at(11.7, -0.02)], ALCOVE.top - 0.06, ALCOVE.top + 0.12, '#cbc7bd'), prism([p, n, s, q, UPPER.at(11.7, -0.02)], 0, 0.03, PLINTH),
    bar(G, 0, G.length, 0, ALCOVE.top, 0.1, SMOKED), strip([
      { left: at(0), right: at(G.length), y: deck, height: ALCOVE.top - deck - 0.06, lights: [0.5, 1, 1, 0.5] }, { left: at(0), right: at(G.length), y: 2.24, height: PAIR + 0.1 - 2.24, lights: [0.5, 0.95, 0.95, 0.5] },
      { left: at(0), right: at(mid - 0.92), y: 0.05, height: 2.19, glass: SMOKED }, { left: at(mid + 0.92), right: at(G.length), y: 0.05, height: 2.19, glass: SMOKED },
    ]),
    ...leaf(G, mid - 0.445, 0.14), ...leaf(G, mid + 0.445, 0.14), ...nearOnly([deck + 0.95, deck + 2.1].map((y) => bar(G, 0, G.length, y - 0.03, y + 0.03, 0.235, FRAME))),
  ];
};

const rim = (F: Front, u0: number, u1: number, depth: number): RoofPart[] => {
  const y = PAIR + STOREY, line = F.cut(u0, u1), y1 = LEDGE - 0.12;
  return [stone(F, u0, u1, y, y + STONE_H, STONE, 0.015, depth), ...skin(F, u0, u1, y + STONE_H, y1, ORANGE, [], 0, depth), stone(F, u0, u1, y1, LEDGE, COPING, 0.05, depth + 0.02),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.2, width: 0.02, out: 0.012, colour: MORTAR, faces: line.slice(1).map((q, i) => facet(line[i]!, q, y + STONE_H, y1)) }];
};
const avenue = (): RoofPart[] => {
  const F = WEST_LOW, end = w(WING_END), low = PAIR + STOREY, upperY = PAIR + PAIR_H, set = [[-4.22, -2.39], [0.78, 2.61]].map(([p, q]) => windowAt(F, [w(p!), w(q!)], 1)), T = 0.36;
  const open: Hole = { u: [w(OPENING[0]), w(OPENING[1])], y: [upperY + 0.1, low - 0.08] }, inner = straight([LOW_W + T, -5.7], [LOW_W + T, SCREEN_N]), iw = (b: number): number => -5.7 - b, sideN = straight([-7.62, SCREEN_N], [LOW_W, SCREEN_N]), sideIn = straight([LOW_W, SCREEN_N + T], [-7.62, SCREEN_N + T]);
  const south = straight([LOW_W, WING_END], [W_WALL + 0.05, WING_END]);
  return [
    ...skin(F, 0, end, BASE, PAIR, ORANGE), grooves(F, [[0, end]]), ...pair(F, 0, end, PAIR), ...skin(F, 0, end, upperY, low, ORANGE, [...set.map((s) => s.hole), open]), plinth(F, 0, end), strip(set.map((s) => s.pane)), ...set.flatMap((s) => s.bars),
    ...rim(F, 0, F.length, 0.5),
    ...skin(inner, 0, inner.length, TERRACE, low, ORANGE, [{ u: [iw(OPENING[1]), iw(OPENING[0])], y: open.y }], 0, 0.05), ...skin(sideN, 0, sideN.length, BASE, low, ORANGE), plinth(sideN, 0, sideN.length), ...rim(sideN, 0, sideN.length, 0.34), ...skin(sideIn, 0, sideIn.length, TERRACE, LEDGE - 0.1, ORANGE, [], 0, 0.05),
    ...skin(south, 0, south.length, BASE, low, ORANGE), plinth(south, 0, south.length), stone(south, 0, south.length, PAIR, PAIR + STONE_H), stone(south, 0, south.length, upperY - STONE_H, upperY), grooves(south, [[0, south.length]]), ...rim(south, 0.5, south.length, 0.45), box(LOW_W + 0.5, -5.75, W_WALL + 0.1, -5.25, LEDGE_DECK, LEDGE, COPING),
    ...PIERS.flatMap(([b0, b1], i) => {
      const ringAt: AB[] = [[LOW_W, b0], [LOW_W, b1], [LOW_W + PIER_DEEP, b1], [LOW_W + PIER_DEEP, b0], [LOW_W, b0]], P = (y0: number, y1: number, colour: string, brick = false, out = 0): RoofPart[] => ringAt.slice(1).map((q, k) => { const S = straight(ringAt[k]!, q); return course(S.cut(-out, S.length + out, out), y0, y1, 0.25, colour, brick); });
      const back = UPPER.at(i ? 17.9 : 7.0)[0] + 0.1;
      return [...P(0, BASE, PLINTH, false, 0.02), ...P(BASE, PAIR, ORANGE, true), ...P(PAIR, PAIR + STONE_H, STONE, false, 0.015), ...P(PAIR + STONE_H, upperY - STONE_H, ORANGE, true), ...P(upperY - STONE_H, upperY, STONE, false, 0.015), ...P(upperY, low, ORANGE, true),
        box(LOW_W + 0.45, b0 + 0.05, back, b1 - 0.02, low + 0.02, LEDGE - 0.02, STONE)];
    }),
    ...portal(wall([LOW_W, 5.4], [LOW_W, 10.2], [0, 7]), 7.75 - 5.4, false), ...nearOnly([bar(frame(F, w(3.45), w(4.05)), 0, 0.6, 1.75, 2.5, 0.03, SIGN)]),
    ...nearOnly(hedge(range(13).map((i): AB => [LOW_W - 0.72 - 0.08 * (i % 3), -5.9 + i * 0.68]), 0.44, 0.85, [LEAF, '#50663b'])), ...nearOnly(range(54).map((i): RoofPart => { const a = LOW_W - 0.62 - 0.7 * ((i * 5) % 7) / 7, b = -6.2 + i * 0.158, y = 0.62 + 0.24 * ((i * 3) % 5) / 5; return { type: 'crystal', colour: BLOSSOM, corners: [on3([a - 0.1, b], y), on3([a + 0.1, b], y), on3([a, b - 0.1], y), on3([a, b + 0.1], y), on3([a, b], y + 0.09), on3([a, b], y - 0.06)] }; })),
  ];
};
const corner = (): RoofPart[] => {
  const [c, e, s] = BOX as [AB, AB, AB], N = straight(e, c), V = straight(c, s), y0 = PAIR + STOREY + PAIR_H - 0.1;
  return [strip([pane(N, [0.7, N.length], 0.12, y0, BOX_TOP - 0.5, [1, 1, 1]), pane(V, [0, V.length], 0.12, y0, BOX_TOP - 0.5, [1, 1, 1])], METAL), ...[N, V].flatMap((F) => [stone(F, 0, F.length, BOX_TOP - 0.5, BOX_TOP, COPING, 0.16, 0.4), stone(F, 0, F.length, y0 - 0.12, y0, METAL, 0.16, 0.3)]), course(V.cut(0, V.length, 0.1), TERRACE, y0 - 0.12, 0.2, BUFF, true), course(N.cut(0, N.length, 0.1), TERRACE, y0 - 0.12, 0.2, BUFF, true)];
};

const crescent = (): RoofPart[] => {
  const { u0, u1, slot0, slot1 } = SKIN, low = PAIR + STOREY, upperY = PAIR + PAIR_H, D = CURVE_GAP, from = 16.5;
  const slot = (p: AB, q: AB, back: AB): RoofPart[] => { const F = straight(p, q); return [prism([p, q, back], 0, low + 0.3, FRAME), strip([pane(F, [0, F.length], 0.01, 0.12, upperY - 0.4, [1], SMOKED), pane(F, [0, F.length], 0.01, upperY - 0.4, low + 0.28, [1], SMOKED)])]; };
  const tall = straight(UPPER.at(TALL.u0, TALL.out), UPPER.at(TALL.u1, TALL.out)), L = tall.length, G = frame(tall, 0, L), sides = [straight(UPPER.at(TALL.u0, -0.05), UPPER.at(TALL.u0, TALL.out)), straight(UPPER.at(TALL.u1, TALL.out), UPPER.at(TALL.u1, -0.05))];
  const n = L * 0.15, m = L / 2, storey = (y0: number, y1: number, rails: readonly number[], half: number, door = false): RoofPart[] => [
    prism([UPPER.at(TALL.u0, -0.1), UPPER.at(TALL.u0, TALL.out - 0.02), UPPER.at(TALL.u1, TALL.out - 0.02), UPPER.at(TALL.u1, -0.1)], y0, y1, BLUE), strip([pane(tall, [0, L], 0, y0, y1, [n, m - n, m - n, n]), ...sides.map((S) => pane(S, [0, S.length], 0, y0, y1, [1]))], BLUE, { bar: 0.09 }),
    ...nearOnly([...rails.map((y) => bar(G, 0.05, L - 0.05, y - 0.035, y + 0.035, 0.095, BLUE, 0.02)), bar(G, 0.05, n, half - 0.03, half + 0.03, 0.095, BLUE, 0.02), bar(G, L - n, L - 0.05, half - 0.03, half + 0.03, 0.095, BLUE, 0.02), ...(door ? [bar(G, n + 0.03, n + 0.13, y0, 2.32, 0.12, DOOR, 0.04), bar(G, m - 0.13, m - 0.03, y0, 2.32, 0.12, DOOR, 0.04), bar(G, n + 0.03, m - 0.03, 2.22, 2.32, 0.12, DOOR, 0.04), bar(G, n + 0.03, m - 0.03, y0, y0 + 0.22, 0.12, DOOR, 0.04), bar(G, n + 0.18, n + 0.21, 0.95, 1.3, 0.2, STEEL, 0.1)] : [])]),
  ];
  return [
    ...pair(LOWER, from, u0, PAIR, D), ...pair(LOWER, u0, u1, PAIR), ...rim(LOWER, from, u0, D), ...rim(LOWER, u0, u1, D), prism([...LOWER.cut(from, u0, -0.1), ...UPPER.cut(from, u0, -0.1).reverse()], upperY - 0.04, upperY + 0.015, COPING),
    ...skin(LOWER, u0, u1, BASE, PAIR, ORANGE), ...skin(LOWER, u0, u1, upperY, low, ORANGE), plinth(LOWER, u0, u1), grooves(LOWER, [[u0, u1]]), ...joints(LOWER, [36, 47], upperY, low),
    ...slot(UPPER.at(slot0, 0.02), LOWER.at(u0 + 0.05, -0.05), UPPER.at(u0 + 1.2, -0.1)), ...slot(LOWER.at(u1 - 0.05, -0.05), UPPER.at(slot1, 0.02), UPPER.at(u1 - 1.2, -0.1)), prism([LOWER.at(u1, 0.05), UPPER.at(slot1 + 0.15, 0.03), UPPER.at(u1 - 1, 0)], LEDGE - 0.14, LEDGE - 0.02, COPING),
    ...storey(0.2, PAIR + 0.02, [2.36, 3.24], 2.8, true), ...storey(upperY, low + 0.02, [6.6, 7.55], 7.08), ...storey(LEDGE - 0.02, 11.6, [10.62], 11.12),
    prism([UPPER.at(TALL.u0, -0.1), UPPER.at(TALL.u0, TALL.out + 0.03), UPPER.at(TALL.u1, TALL.out + 0.03), UPPER.at(TALL.u1, -0.1)], 0, 0.2, PLINTH),
    { type: 'crystal', colour: METAL, corners: [TALL.u0 - 0.25, TALL.u1 + 0.25].flatMap((u) => [on3(UPPER.at(u, -0.1), 11.58), on3(UPPER.at(u, TALL.out + 0.16), 11.58), on3(UPPER.at(u, TALL.out + 0.2), 11.9), on3(UPPER.at(u, -0.1), 12.02)]) },
    ...nearOnly(hedge([34.6, 36.2, 37.8, 39.4, 42.5, 44.1, 48, 49.6, 51.2].map((u) => LOWER.at(u, 0.8)), 0.38, 0.6, HEDGE)),
  ];
};
const CURVE_GAP = 0.98;

const FRONT = 9.2;
const entrance = (): RoofPart[] => {
  const F = wall([FRONT - FACE, 10], [FRONT - FACE, 5], [0, 7.7]);
  const rail = (at: readonly AB[]): RoofPart[] => [...at.slice(1).map((q, i) => pipe(on3(at[i]!, 0.92), on3(q, 0.92), 0.025, STEEL)), ...nearOnly(at.map((p) => pipe(on3(p, 0), on3(p, 0.92), 0.024, STEEL)))];
  return [
    ...portal(F, 10 - 7.66, true), ...[-1, 1].map((d) => box(8.2, 7.66 + d * 1.7 - 0.2, FRONT - FACE + 0.05, 7.66 + d * 1.7 + 0.2, 0, TALL_ARCH - 0.3, CONCRETE)),
    ...rail([[9.35, 9.85], [9.95, 9.95], [10.35, 10.1]]), ...rail([[9.35, 5.5], [10.9, 5.42], [12.4, 5.4]]), box(9.45, 9.0, 9.6, 9.18, 0, 1.15, '#c4c6c6'), ...nearOnly([box(9.58, 9.03, 9.62, 9.15, 0.75, 0.9, LETTER)]),
  ];
};

const roof = (): RoofPart[] => {
  const seams = (a0: number, a1: number, b0: number, b1: number, y: number): RoofPart[] => nearOnly(every(b0, b1, 6).slice(1, -1).map((b) => box(a0, b - 0.02, a1, b + 0.02, y - 0.03, y + 0.02, '#a9a6a0')));
  const fan = (a: number, b: number, y: number): RoofPart[] => nearOnly([prism(ring({ a, b }, 0.42, every(0, 324, 9)), y - 0.02, y + 0.05, '#9b9a96'), prism(ring({ a, b }, 0.34, every(0, 315, 7)), y, y + 0.06, FAN)]);
  const duct = (at: readonly AB[], y0: number, y1: number, wide: number): RoofPart[] => at.slice(1).map((q, i) => { const S = straight(at[i]!, q), h = wide / 2; return prism([S.at(-0.25, h), S.at(S.length + 0.25, h), S.at(S.length + 0.25, -h), S.at(-0.25, -h)], y0, y1 - (i % 2) * 0.03, DUCT); });
  const along = straight([-6.05, -1.45], [-0.75, 2.8]), long = (u0: number, u1: number, d0: number, d1: number, y0: number, y1: number, colour: string): RoofPart => prism([along.at(u0, d0), along.at(u1, d0), along.at(u1, d1), along.at(u0, d1)], y0, y1, colour);
  return [
    long(0, 6.8, -3.05, 0, DECK, 15.0, WHITE), ...nearOnly(every(0.4, 6.4, 10).map((u) => long(u - 0.03, u + 0.03, -3.05, 0.02, 14.9, 15.04, '#b9b9b3'))), ...nearOnly([-0.8, -1.9].map((d) => long(6.75, 6.84, d - 0.3, d + 0.3, 13.9, 14.5, FAN))), long(-0.1, 6.9, -3.15, 0.1, DECK, 13.15, DUCT),
    box(-6.5, 7.0, -2.15, 9.2, DECK, 15.5, UNIT), box(-6.3, 5.9, -3.5, 7.02, DECK, 15.1, UNIT), ...fan(-2.75, 7.65, 15.5), ...fan(-2.78, 8.6, 15.5), ...seams(-6.5, -2.15, 7.0, 9.2, 15.5), box(-2.2, 7.0, -0.95, 9.05, DECK, 14.1, '#8c9aa3'), box(-6.7, 6.9, -1.95, 9.35, DECK, 13.12, DUCT),
    box(3.15, -5.75, 6.7, -3.45, DECK, 15.5, UNIT), box(4.45, -7.65, 6.7, -5.7, DECK, 15.4, UNIT), ...fan(4.95, -6.95, 15.4), ...fan(6.0, -6.95, 15.4), ...seams(3.15, 6.7, -5.75, -3.45, 15.5), box(3.0, -7.8, 6.85, -3.3, DECK, 13.12, DUCT),
    ...duct([[-5.95, -8.0], [-7.6, -6.0], [-9.2, -3.9], [-10.0, -1.6], [-9.9, 0.5], [-9.0, 1.7], [-7.9, 1.6], [-6.7, 0.2], [-5.6, -0.6]], DECK + 0.25, 14.15, 1.25), ...duct([[-8.7, -2.0], [-7.7, -3.9], [-6.6, -4.7], [-5.2, -3.6]], DECK + 0.25, 14.45, 1.2),
    box(-0.45, -8.95, 1.3, -7.5, DECK, 13.35, TERRACOTTA), ...nearOnly(every(-0.3, 1.15, 5).map((a) => box(a - 0.04, -8.97, a + 0.04, -7.48, 13.3, 13.42, '#8a5238'))), box(1.35, 2.95, 2.4, 4.2, DECK, 14.0, WHITE), box(8.3, -8.4, 9.5, -7.6, DECK, 13.4, WHITE),
    ...nearOnly([[9.2, -2.1], [-0.4, 0.2], [-1.6, 12.5], [3.4, 11.6], [-4.4, 11]].map(([a, b]) => prism(ring({ a: a!, b: b! }, 0.16, every(0, 300, 5)), DECK, DECK + 0.55, STEEL))),
  ];
};

export default {
  osm: 'w20319814',
  name: 'Koffler House',
  wall: BUFF,
  roof: ROOF,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  roofParts: [
    ...upper(), ...porch(), ...avenue(), ...corner(), ...crescent(), ...lane(), ...deepWall(), ...wingSouth(), ...wing(), ...drum(), ...bay(), ...entrance(), ...roof(),
  ],
} satisfies BuildingProfile;
