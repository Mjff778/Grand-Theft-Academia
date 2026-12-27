import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { ab, BAY, COURT, CUT, DOOR, EAST, FRONT, front, LAND, LIFT_SOUTH, LIFT_WEST, LOW, LOW_ROOF, NORTH, PLANT, rect, ROOF, SIGN, SOUTH, STEPS, treadEnd, treadTop, WEST, WING, type AB } from './kit/naylor-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const RUBBLE = '#6b6762';
const JOINT = '#8c8375';
const BUFF = '#a39983';
const STONE = '#b3a999';
const ASHLAR = '#aaa093';
const PALE = '#beb5a6', WORN = '#9d9484', CARVED = '#a2988a', GROOVE = '#91866f';
const COPPER = '#93a096';
const COPING = '#4d4845';
const DECK = '#575d5b';
const STEEL = '#22272b';
const GLASS = '#7e8c96', WOOD = '#452a26', WOOD_DARK = '#32201e', IRON = '#1f2224', STEPS_STONE = '#a7a096', PAVING = '#a59f95';
const YEW = '#36432a', YEW_TIP = '#43512f', SOIL = '#574838', RUST = '#8a5540', WHITE = '#d3d4ce', GREY = '#a9aca9';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const CENTRE: LocalXZ = [307.97677, 281.32283];
const PACK: LocalXZ = [CENTRE[0] - 0.015, CENTRE[1] - 0.022];
const corner = (p: AB): LocalXZ => { const [x, z] = ab(...p); return [Math.round((x + PACK[0]) * 10) / 10 - CENTRE[0], Math.round((z + PACK[1]) * 10) / 10 - CENTRE[1]]; };
const wall = (left: AB, right: AB, inside: AB): Face => face(corner(left), corner(right), ab(...inside));
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const mid = (F: Face, s: number, w: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): RoofPart => F.solid(box(s, w, y0, y1), t0, out, colour);
const pair = (F: Face, s: number, d: number, w: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): RoofPart[] => [-1, 1].map((k) => mid(F, s + k * d, w, y0, y1, out, colour, t0));
const block = (r: { a0: number; b0: number; a1: number; b1: number }, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: rect(r.a0, r.b0, r.a1, r.b1).map((p) => ab(...p)), y: y0, height: y1 - y0, colour });
const mix = (a: number, b: number, c = 0): number => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };

const IN: AB = [22, 7], INSIDE_EAST: AB = [37, 20];
const FR = wall([EAST, CUT], [FRONT, NORTH], INSIDE_EAST);
const N = wall([FRONT, NORTH], [WEST, NORTH], IN), E = wall([EAST, SOUTH], [EAST, CUT], INSIDE_EAST), W = wall([WEST, NORTH], [WEST, WING.b], [7, 11]);
const S = wall([LOW.a1, SOUTH], [EAST, SOUTH], INSIDE_EAST), WS = wall([WEST, WING.b], [WING.a, WING.b], [7, 11]), HW = wall([LOW.a1, COURT.b1], [LOW.a1, SOUTH], INSIDE_EAST);
const LS1 = wall([LOW.a0, SOUTH], [LOW.split, SOUTH], [20, 30]), LS2 = wall([LOW.split, SOUTH], [LOW.a1, SOUTH], [26.7, 30]), LW = wall([LOW.a0, COURT.b1], [LOW.a0, SOUTH], [20, 30]), LN = wall([LOW.a1, COURT.b1], [LOW.a0, COURT.b1], [20, 30]);
const CN = wall([WING.a, COURT.b0], [COURT.a1 - COURT.cut, COURT.b0], IN), CC = wall([COURT.a1 - COURT.cut, COURT.b0], [COURT.a1, COURT.b0 + COURT.cut], [33, 8]);
const CE = wall([COURT.a1, COURT.b0 + COURT.cut], [COURT.a1, COURT.b1], INSIDE_EAST), CS = wall([COURT.a1, COURT.b1], [LOW.a1, COURT.b1], INSIDE_EAST), CW = wall([WING.a, WING.b], [WING.a, COURT.b0], [7, 11]);

const G = { y: 2.9, h: 2.45, w: 1.4, rise: 0.38 } as const, H = { y: 6.95, h: 2.5, w: 1.4 } as const, U = { y: 11.24, h: 2.1, w: 1.36 } as const, B = { y: 0.3, h: 1.28, w: 1.3 } as const;
const BASE = 1.88, WATER = 2.08, CORNICE = 14.02;
interface Floor { y: number; h: number; w: number }
const bays = (F: Face, n: number, gap: number): number[] => range(n).map((i) => F.length / 2 + (i - (n - 1) / 2) * gap);
const GAP_N = 3.02, GAP_E = 3, GAP_W = 2.86, GAP_S = 2.95, GAP_LW = 3.2, GAP_FRONT = 4.12;
const nBays = bays(N, 10, GAP_N), eBays = bays(E, 8, GAP_E), wBays = bays(W, 7, GAP_W), sBays = bays(S, 5, GAP_S), low1 = bays(LS1, 3, GAP_S), low2 = bays(LS2, 1, 1), lwBays = bays(LW, 3, GAP_LW), front3 = bays(FR, 3, GAP_FRONT);

const OPEN: { F: Face; s: number; floor: Floor; rows: number; vent: boolean }[] = [];
const sash = (F: Face, s: number, floor: Floor, rows: number, vent = true): RoofPart[] => { OPEN.push({ F, s, floor, rows, vent }); return []; };
const steelwork = (): RoofPart[] => {
  const groups = new Map<string, typeof OPEN>();
  for (const o of OPEN) { const k = `${o.floor.y}/${o.floor.w}/${o.rows}`; groups.set(k, [...(groups.get(k) ?? []), o]); }
  return [...groups.values()].flatMap((list): RoofPart[] => {
    const { floor: { y, h, w }, rows, vent } = list[0]!, gw = w - 0.24, foot = y + 0.12, ph = (h - 0.24) / rows, wide = 0.06;
    const panes = (d: number, half: number, y0: number, y1: number, t: number): CrystalPoint[][] => list.map(({ F, s }) => box(s + d, 2 * half, y0, y1).map(([u, v]) => F.at3(u, t, v)));
    const lines = (dir: 'ribs' | 'courses', faces: CrystalPoint[][], pitch: number, width: number, start = 0): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, start, colour: STEEL });
    const v0 = foot + Math.max(1, rows - 3) * ph, v1 = v0 + 2 * ph, half = gw / 4 + wide / 2;
    return [
      lines('ribs', panes(0, gw / 2, foot, y + h - 0.12, -0.28), gw / 4, 0.034), lines('courses', panes(0, gw / 2, foot, y + h - 0.12, -0.28), ph, 0.034, foot),
      ...(vent ? [
        ...[-1, 1].map((k) => lines('ribs', panes((k * gw) / 4, wide / 2 + 0.002, v0, v1, -0.25), 5, wide)), lines('courses', panes(0, half, v0 - wide, v1 + wide, -0.25), 2 * ph, wide, v0),
        ...(rows > 3 ? [lines('courses', panes(0, half, foot + ph - wide, foot + ph + wide, -0.25), 5, wide, foot + ph)] : []),
      ] : []),
    ];
  });
};
const JOINTED: { F: Face; s0: number; s1: number; y0: number; y1: number }[] = [];
const joints = (): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: 0.35, start: 0.325, width: 0.022, out: 0.02, colour: JOINT, faces: JOINTED.map(({ F, s0, s1, y0, y1 }) => ([[s0, y0], [s1, y0], [s1, y1], [s0, y1]] as const).map(([s, y]) => F.at3(s, 0, y))) });
const rubble = (F: Face, at: readonly number[], top: number, l: number, r: number, w = 1.46): void => {
  const cuts = [l, ...at.flatMap((s) => [s - w / 2, s + w / 2]), F.length - r];
  range(at.length + 1).forEach((i) => { const s0 = cuts[2 * i]!, s1 = cuts[2 * i + 1]!; if (s1 - s0 > 0.1) JOINTED.push({ F, s0, s1, y0: 2.1, y1: top }); });
};
const sill = (F: Face, s: number, w: number, y: number, out = 0.17, h = 0.16): RoofPart => mid(F, s, w, y - h, y + 0.015, out, STONE, -0.29);
const archHead = (F: Face, s: number, w: number, top: number, rise: number, out: number, colour: string): RoofPart[] => {
  const k = 6, at = (i: number): Pt => { const q = (Math.PI * i) / k; return [s - (w / 2 + 0.01) * Math.cos(q), top - rise + (rise - 0.02) * Math.sin(q)]; };
  return nearOnly(range(k).map((i) => { const [p, q] = [at(i), at(i + 1)]; return F.solid([p, q, [q[0], top + 0.03], [p[0], top + 0.03]], -0.29, out, colour); }));
};

const WIDE = 2.28, JAMB = (WIDE - 1.4) / 2;
const jambs = (F: Face, s: number, floor: Floor, y0: number, y1: number, d = JAMB): RoofPart[] => [
  ...pair(F, s, floor.w / 2 + d / 2 - 0.01, d + 0.02, y0, y1, 0.08, STONE, -0.29),
  ...nearOnly([...pair(F, s, floor.w / 2 + 0.07, 0.15, y0, y1, 0.14, STONE), ...pair(F, s, floor.w / 2 + d - 0.05, 0.1, y0, y1, 0.13, STONE)]),
];
const consoles = (F: Face, s: number, d: number, y0: number, y1: number, out: number): RoofPart[] => nearOnly([-1, 1].flatMap((k): RoofPart[] => {
  const c = s + k * d, w = 0.075;
  return [
    { type: 'crystal', colour: STONE, corners: [c - w, c + w].flatMap((q): CrystalPoint[] => [F.at3(q, 0, y1), F.at3(q, out, y1), F.at3(q, out, y1 - (y1 - y0) * 0.3), F.at3(q, 0.17, y0 + (y1 - y0) * 0.3), F.at3(q, 0.17, y0), F.at3(q, 0, y0)]) },
    mid(F, c, 0.19, y0 - 0.1, y0 + 0.05, 0.19, CARVED),
  ];
}));
const groundFrame = (F: Face, s: number, o: { apron?: boolean } = {}): RoofPart[] => {
  const { apron = true } = o, top = G.y + G.h, spring = top - G.rise;
  return [
    ...(apron ? [mid(F, s, WIDE, WATER - 0.05, G.y - 0.14, 0.07, STONE), ...nearOnly([mid(F, s, 1.3, WATER + 0.12, WATER + 0.15, 0.085, GROOVE)])] : []),
    sill(F, s, WIDE + 0.14, G.y), ...jambs(F, s, G, G.y, spring + 0.1), mid(F, s, WIDE, top, 5.82, 0.08, STONE), ...pair(F, s, WIDE / 2 - JAMB / 2, JAMB, spring + 0.05, 5.8, 0.08, STONE),
    ...archHead(F, s, G.w, top, G.rise, 0.08, STONE), mid(F, s, WIDE + 0.36, 5.8, 6.04, 0.3, STONE), mid(F, s, WIDE, 6.03, H.y - 0.14, 0.08, PALE),
    ...nearOnly([
      ...ringStones(F, s, G.w - 0.02, spring, STONE, { deep: 0.15, out: 0.14, k: 6, rise: G.rise }), ...ringStones(F, s, G.w + 0.28, spring, STONE, { deep: 0.07, out: 0.18, k: 6, rise: G.rise + 0.15 }),
      F.solid([[s - 0.09, top - 0.02], [s + 0.09, top - 0.02], [s + 0.15, 5.8], [s - 0.15, 5.8]], 0, 0.24, STONE), mid(F, s, WIDE + 0.16, 5.7, 5.81, 0.18, WORN),
      ...pair(F, s, WIDE / 2 - 0.02, 0.16, 5.5, 5.8, 0.2, STONE), mid(F, s, WIDE + 0.4, 5.98, 6.05, 0.34, WORN),
    ]),
  ];
};
const firstFrame = (F: Face, s: number, pediment = true): RoofPart[] => {
  const top = H.y + H.h, foot = 10.06, half = WIDE / 2 + 0.24;
  return [
    sill(F, s, WIDE + 0.2, H.y, 0.2), ...jambs(F, s, H, H.y, top + 0.02), mid(F, s, WIDE, top, foot + 0.02, 0.08, STONE, -0.29),
    mid(F, s, 2 * half, foot, foot + 0.22, 0.4, STONE), ...consoles(F, s, WIDE / 2 + 0.02, 9.3, foot, 0.32),
    ...(pediment ? [
      F.solid([[s - half, foot + 0.2], [s + half, foot + 0.2], [s, 10.98]], -0.05, 0.16, STONE),
      ...[-1, 1].map((k) => F.solid([[s + k * (half + 0.06), foot + 0.2], [s + k * (half - 0.32), foot + 0.2], [s, 10.84], [s, 11.04]], -0.05, 0.44, WORN)),
    ] : []),
    ...nearOnly([
      mid(F, s, H.w + 0.34, top - 0.01, top + 0.15, 0.14, STONE), mid(F, s, WIDE, top + 0.3, top + 0.34, 0.13, STONE), mid(F, s, 2 * half - 0.16, foot - 0.12, foot, 0.24, WORN), mid(F, s, 2 * half + 0.06, foot + 0.16, foot + 0.23, 0.45, WORN),
      ...(pediment ? [-1, 1].map((k) => F.solid([[s + k * (half - 0.3), foot + 0.3], [s + k * (half - 0.52), foot + 0.3], [s, 10.7], [s, 10.82]], 0.1, 0.24, STONE)) : []),
    ]),
  ];
};
const topFrame = (F: Face, s: number): RoofPart[] => {
  const top = U.y + U.h, d = 0.26;
  return [
    sill(F, s, U.w + 2 * d + 0.14, U.y), ...jambs(F, s, U, U.y, top + 0.02, d), mid(F, s, U.w + 2 * d + 0.1, top, top + 0.27, 0.09, STONE, -0.29),
    ...nearOnly([mid(F, s, U.w + 0.3, top - 0.01, top + 0.14, 0.14, STONE), F.solid([[s - 0.1, top - 0.01], [s + 0.1, top - 0.01], [s + 0.17, top + 0.45], [s - 0.17, top + 0.45]], 0, 0.21, STONE), ...pair(F, s, U.w / 2 + d + 0.02, 0.12, top - 0.18, top + 0.27, 0.12, STONE)]),
  ];
};
const festoon = (F: Face, s: number, y0: number, y1: number, w = 1.62): RoofPart[] => {
  const h = y1 - y0, y = (v: number): number => y0 + h * v, lump = (u: number, v: number, r: number, t: number, colour = CARVED): RoofPart => F.solid(circle([s + u * (w / 2), y(v)], r, 7), 0.02, t, colour);
  return [
    mid(F, s, w + 0.16, y0, y1, 0.08, STONE),
    ...nearOnly([
      ...range(9).map((i) => { const u = (i - 4) / 4; return lump(u * 0.76, 0.3 + 0.42 * u * u, 0.085 + 0.045 * (1 - Math.abs(u)), 0.13 + 0.05 * (1 - Math.abs(u)), i % 2 ? CARVED : WORN); }),
      lump(0, 0.74, 0.13, 0.15), lump(0, 0.74, 0.06, 0.19, STONE), ...[-1, 1].flatMap((k) => [lump(k * 0.82, 0.76, 0.1, 0.15), lump(k * 0.86, 0.5, 0.075, 0.13, WORN), lump(k * 0.87, 0.28, 0.06, 0.12)]),
    ]),
  ];
};
const plainBay = (F: Face, s: number, upper = true): RoofPart[] => {
  const top = G.y + G.h, spring = top - G.rise, head = H.y + H.h, splay = (w: number, y0: number, y1: number, out: number): RoofPart => F.solid([[s - w / 2, y0], [s + w / 2, y0], [s + w / 2 + 0.2, y1], [s - w / 2 - 0.2, y1]], -0.05, out, STONE);
  return [
    sill(F, s, G.w + 0.24, G.y, 0.13), ...archHead(F, s, G.w, top, G.rise, 0.02, STONE), sill(F, s, H.w + 0.24, H.y, 0.17), mid(F, s, H.w + 0.12, 6.1, H.y - 0.14, 0.08, PALE), splay(H.w, head, head + 0.42, 0.08),
    ...nearOnly([mid(F, s, G.w + 0.14, top, top + 0.17, 0.035, RUBBLE), ...ringStones(F, s, G.w - 0.02, spring, STONE, { deep: 0.34, out: 0.09, k: 6, rise: G.rise }), F.solid([[s - 0.1, top - 0.03], [s + 0.1, top - 0.03], [s + 0.17, top + 0.42], [s - 0.17, top + 0.42]], 0, 0.15, STONE), F.solid([[s - 0.1, head], [s + 0.1, head], [s + 0.14, head + 0.46], [s - 0.14, head + 0.46]], 0, 0.14, STONE)]),
    ...(upper ? [sill(F, s, U.w + 0.24, U.y, 0.15), ...festoon(F, s, 10.36, 11.08, 1.34), mid(F, s, U.w + 0.36, U.y + U.h, U.y + U.h + 0.26, 0.08, STONE)] : [mid(F, s, 1.5, 10.36, 11.05, 0.08, PALE)]),
  ];
};
const sashes = (F: Face, s: number, upper = true): RoofPart[] => [...sash(F, s, G, 5), ...sash(F, s, H, 6), ...(upper ? sash(F, s, U, 5) : [])];
const framed = (F: Face, s: number, upper = true): RoofPart[] => [...groundFrame(F, s), ...firstFrame(F, s), ...(upper ? topFrame(F, s) : []), ...sashes(F, s, upper)];
const plain = (F: Face, s: number, upper = true): RoofPart[] => [...plainBay(F, s, upper), ...sashes(F, s, upper)];

const RIGHT = 1, BLUNT = Math.SQRT2 - 1;
type Ends = readonly [left: number, right: number];
type Layer = readonly [y0: number, y1: number, out: number, colour: string];
const mould = (F: Face, layers: readonly Layer[], [l, r]: Ends): RoofPart[] => layers.map(([y0, y1, out, colour]) => bar(F, -l * out, F.length + r * out, y0, y1, out, colour, -0.1));
interface Gap { s: number; w: number; y0: number; y1: number }
const windowGap = (s: number): Gap => ({ s, w: B.w, y0: B.y, y1: B.y + B.h });
const basement = (F: Face, gaps: readonly Gap[], [l, r]: Ends): RoofPart[] => {
  const out = 0.1, all = [...gaps].sort((p, q) => p.s - q.s), edges = [-l * out, ...all.flatMap((g) => [g.s - g.w / 2, g.s + g.w / 2]), F.length + r * out];
  const piers = range(all.length + 1).map((i) => [edges[2 * i]!, edges[2 * i + 1]!] as const).filter(([a, b]) => b - a > 0.02);
  return [
    ...piers.map(([a, b]) => bar(F, a, b, 0, BASE, out, ASHLAR)), ...all.flatMap((g) => [...(g.y0 > 0.05 ? [mid(F, g.s, g.w, 0, g.y0, out, ASHLAR), mid(F, g.s, g.w + 0.1, g.y0 - 0.08, g.y0 + 0.015, 0.16, STONE, -0.29)] : []), mid(F, g.s, g.w, g.y1, BASE, out, ASHLAR)]),
    ...mould(F, [[BASE - 0.02, 1.97, 0.17, STONE], [1.96, WATER, 0.24, PALE]], [l, r]), ...nearOnly(mould(F, [[1.8, BASE, 0.14, STONE], [WATER - 0.02, WATER + 0.06, 0.12, PALE]], [l, r])),
    { type: 'scoreLines', dir: 'courses', pitch: 0.42, start: 0.42, width: 0.02, colour: GROOVE, faces: piers.filter(([a, b]) => b - a > 0.1).map(([a, b]) => ([[a, 0.02], [b, 0.02], [b, BASE], [a, BASE]] as const).map(([s, y]) => F.at3(s, out, y))) },
  ];
};
const basementSash = (F: Face, at: readonly number[]): RoofPart[] => at.flatMap((s) => sash(F, s, B, 3, false));
const courses = (F: Face, upper = true): RoofPart[] => [bar(F, 0, F.length, 9.9, 10.28, 0.07, STONE), ...(upper ? [bar(F, 0, F.length, 11.06, 11.24, 0.07, STONE)] : [])];
const quoins = (F: Face, right: boolean, top: number, wide = 0.78): RoofPart[] => {
  const at = (d0: number, d1: number, y0: number, y1: number, out: number): RoofPart => (right ? bar(F, F.length - d1, F.length - d0, y0, y1, out, STONE) : bar(F, d0, d1, y0, y1, out, STONE)), n = Math.round((top - WATER) / 0.38), h = (top - WATER) / n;
  return [at(-0.04, wide, WATER, top, 0.045), ...nearOnly(range(n).filter((i) => i % 2 === 0).map((i) => at(wide - 0.02, wide + 0.18 + 0.16 * mix(i, F.length), WATER + i * h, WATER + (i + 1) * h, 0.04)))];
};
const CORNICE_LAYERS: Layer[] = [[CORNICE, 14.12, 0.08, STONE], [14.12, 14.36, 0.18, WORN], [14.36, 14.68, 0.24, STONE], [14.66, 14.92, 0.74, STONE], [14.9, 15.12, 0.84, PALE], [15.1, 15.2, 0.92, COPPER]];
const cornice = (F: Face, ends: Ends): RoofPart[] => {
  const n = Math.round((F.length + 0.3) / 0.43), at = (i: number): number => -0.12 + ((i + 0.5) * (F.length + 0.24)) / n;
  return [
    ...mould(F, CORNICE_LAYERS, ends), { type: 'crystal', colour: '#868980', corners: [[-ends[0] * 0.9, F.length + ends[1] * 0.9]].flatMap(([a, b]) => [F.at3(a!, 0.9, 15.19), F.at3(b!, 0.9, 15.19), F.at3(-ends[0] * 0.02, 0, 15.42), F.at3(F.length + ends[1] * 0.02, 0, 15.42), F.at3(a!, -0.05, 15.15), F.at3(b!, -0.05, 15.15)]) },
    ...nearOnly(range(n).map((i) => F.solid([[at(i) - 0.1, 14.4], [at(i) + 0.1, 14.4], [at(i) + 0.1, 14.67], [at(i) - 0.1, 14.67]], 0.2, 0.66, STONE))),
  ];
};
const PARAPET = 16.18;
const parapet = (F: Face, at: readonly number[], [l, r]: Ends): RoofPart[] => {
  const w = 1.36, lo = 15.5, hi = 16, back = -0.36, cuts = [-l * 0.02, ...at.flatMap((s) => [s - w / 2, s + w / 2]), F.length + r * 0.02];
  return [
    bar(F, cuts[0]!, cuts[cuts.length - 1]!, ROOF - 0.1, lo, 0.02, STONE, back), bar(F, cuts[0]!, cuts[cuts.length - 1]!, hi, PARAPET, 0.02, STONE, back),
    ...range(at.length + 1).map((i) => bar(F, cuts[2 * i]!, cuts[2 * i + 1]!, lo, hi, 0.02, STONE, back)), bar(F, -l * 0.08, F.length + r * 0.08, PARAPET, PARAPET + 0.12, 0.08, COPING, back - 0.06),
    ...nearOnly(at.flatMap((s) => [
      ...range(5).flatMap((i): RoofPart[] => { const u = s + (i - 2) * 0.255, ring = (rr: number, y: number): CrystalPoint[] => [[-rr, 0], [0, rr], [rr, 0], [0, -rr]].map(([p, q]) => F.at3(u + p!, -0.16 + q!, y)); return [{ type: 'crystal', colour: PALE, corners: [...ring(0.05, lo), ...ring(0.095, lo + 0.17), ...ring(0.05, hi)] }]; }),
      ...pair(F, s, w / 2 + 0.03, 0.07, lo - 0.06, hi + 0.05, 0.05, STONE),
    ])),
  ];
};
const plainTop = (F: Face, ends: Ends, top = ROOF): RoofPart[] => [...mould(F, [[top - 0.75, top - 0.55, 0.12, STONE], [top - 0.55, top - 0.3, 0.3, STONE]], ends), bar(F, -ends[0] * 0.04, F.length + ends[1] * 0.04, top - 0.3, top + 0.5, 0.04, STONE, -0.36), bar(F, -ends[0] * 0.1, F.length + ends[1] * 0.1, top + 0.48, top + 0.58, 0.1, COPING, -0.42)];
const lowTop = (F: Face, ends: Ends): RoofPart[] => [...mould(F, [[11.1, 11.3, 0.12, STONE], [11.3, 11.62, 0.3, WORN]], ends), bar(F, -ends[0] * 0.06, F.length + ends[1] * 0.06, 11.6, LOW_ROOF + 0.34, 0.06, COPING, -0.36)];
const fence = (F: Face, s0: number, s1: number, out: number, back: readonly [boolean, boolean]): RoofPart[] => {
  const h = 1.02, n = Math.round((s1 - s0) / 0.17), run = (y: number): RoofPart[] => [bar(F, s0, s1, y, y + 0.04, out + 0.02, IRON, out - 0.02), ...([[s0, back[0]], [s1, back[1]]] as const).filter(([, on]) => on).map(([s]) => mid(F, s, 0.04, y, y + 0.04, out, IRON, 0.1))];
  return [
    bar(F, s0 - 0.06, s1 + 0.06, 0, 0.1, out + 0.09, ASHLAR, out - 0.09), ...run(h), ...run(0.2),
    ...nearOnly([...range(n + 1).map((i) => mid(F, s0 + (i * (s1 - s0)) / n, 0.02, 0.1, h, out + 0.01, IRON, out - 0.01)), ...range(Math.max(2, Math.round((s1 - s0) / 2.4)) + 1).map((i, _, all) => mid(F, s0 + (i * (s1 - s0)) / (all.length - 1), 0.05, 0.05, h + 0.16, out + 0.025, IRON, out - 0.025)),
      ...([[s0, back[0]], [s1, back[1]]] as const).filter(([, on]) => on).flatMap(([s]) => range(Math.floor(out / 0.17)).map((i) => mid(F, s, 0.02, 0.1, h, 0.2 + i * 0.17, IRON, 0.18 + i * 0.17)))]),
  ];
};
const unit = (F: Face, s: number, y: number, w = 0.62): RoofPart[] => nearOnly([mid(F, s, w, y + 0.1, y + 0.5, 0.16, '#c3c2b9', -0.28), mid(F, s, w - 0.12, y + 0.16, y + 0.44, 0.175, '#7f827d', 0.1)]);

const M = DOOR;
const doorCase = (): RoofPart[] => {
  const y = LAND, head = 5.12, w = 1.72;
  return [
    ...pair(FR, M, 0.43, 0.84, y, 4.44, -0.2, WOOD, -0.29), mid(FR, M, w, 4.44, 4.6, -0.16, WOOD, -0.29), mid(FR, M, w, 4.98, head + 0.03, -0.16, WOOD, -0.29), ...pair(FR, M, w / 2 - 0.05, 0.12, y, head, -0.16, WOOD, -0.29),
    ...pair(FR, M, w / 2 + 0.2, 0.42, y, 5.55, 0.12, STONE, -0.29), mid(FR, M, w + 0.82, head, 5.55, 0.12, STONE, -0.29), ...pair(FR, M, 1.58, 0.54, y, 5.8, 0.26, STONE), mid(FR, M, 3.7, 5.5, 5.8, 0.16, STONE), bar(FR, M - 1.95, M + 1.95, y - 0.02, y + 0.16, 0.2, ASHLAR),
    mid(FR, M, 3.9, 5.78, 5.88, 0.66, STONE), mid(FR, M, 4.2, 5.86, 6.1, 0.92, PALE), mid(FR, M, 4.24, 6.09, 6.14, 0.96, COPPER), mid(FR, M, 3.76, 6.12, 6.28, 0.74, STONE), ...pair(FR, M, 1.58, 0.5, 6.26, 6.86, 0.7, STONE), mid(FR, M, 3.84, 6.84, 6.98, 0.76, WORN),
    ...nearOnly([
      ...[-0.43, 0.43].flatMap((d) => [[0.16, 0.81], [1.06, 1.25], [1.43, 1.9], [2.05, 2.27]].flatMap(([a, b]) => [mid(FR, M + d, 0.56, y + a!, y + b!, -0.18, WOOD_DARK, -0.22), mid(FR, M + d, 0.42, y + a! + 0.05, y + b! - 0.05, -0.16, WOOD, -0.22)])),
      mid(FR, M, 0.02, y, 4.44, -0.185, '#170f0f', -0.22), ...pair(FR, M, 0.085, 0.035, y + 1.03, y + 1.33, -0.12, '#c9c6bb', -0.2), mid(FR, M + 0.36, 0.34, y + 1.56, y + 1.78, -0.15, '#dcdad2', -0.2),
      ...range(5).flatMap((i) => { const s = M - 0.68 + i * 0.34; return [-1, 1].map((k) => FR.solid([[s - 0.17, 4.79 - k * 0.19 - 0.018], [s - 0.17, 4.79 - k * 0.19 + 0.018], [s + 0.17, 4.79 + k * 0.19 + 0.018], [s + 0.17, 4.79 + k * 0.19 - 0.018]], -0.22, -0.17, WOOD)); }),
      ...pair(FR, M, w / 2 + 0.07, 0.13, y, 5.24, 0.06, WORN, -0.05), ...pair(FR, M, w / 2 + 0.36, 0.1, y, 5.55, 0.2, STONE), mid(FR, M, w + 0.82, 5.44, 5.55, 0.2, STONE), mid(FR, M, w + 0.3, head, head + 0.1, 0.16, WORN),
      ...[-1.58, 1.58].flatMap((d) => [mid(FR, M + d, 0.62, y, y + 0.2, 0.32, STONE), mid(FR, M + d, 0.34, y + 0.42, 4.95, 0.275, WORN), mid(FR, M + d, 0.28, y + 0.46, 4.91, 0.285, STONE), mid(FR, M + d, 0.62, 5.1, 5.2, 0.33, STONE),
        { type: 'crystal' as const, colour: CARVED, corners: [M + d - 0.24, M + d + 0.24].flatMap((q): CrystalPoint[] => [FR.at3(q, 0.2, 5.2), FR.at3(q, 0.32, 5.2), FR.at3(q, 0.44, 5.42), FR.at3(q, 0.62, 5.62), FR.at3(q, 0.64, 5.79), FR.at3(q, 0.2, 5.79)]) },
        ...[-0.13, 0, 0.13].map((e) => mid(FR, M + d + e, 0.06, 5.22, 5.6, 0.52, WORN, 0.3))]),
      mid(FR, M, 4.0, 5.93, 5.97, 0.945, WORN), mid(FR, M, 3.9, 6.8, 6.86, 0.73, WORN),
      ...range(10).map((i): RoofPart => { const u = M + (i - 4.5) * 0.254, ring = (rr: number, v: number): CrystalPoint[] => [[-rr, 0], [0, rr], [rr, 0], [0, -rr]].map(([p, q]) => FR.at3(u + p!, 0.58 + q!, v)); return { type: 'crystal', colour: PALE, corners: [...ring(0.055, 6.27), ...ring(0.1, 6.45), ...ring(0.045, 6.85)] }; }),
      ...pair(FR, M, 1.58, 0.36, 6.36, 6.76, 0.715, WORN),
      mid(FR, M, 0.05, 5.6, 5.8, 0.42, IRON, 0.38), mid(FR, M, 0.3, 5.34, 5.62, 0.55, IRON, 0.25), mid(FR, M, 0.24, 5.38, 5.56, 0.56, '#cfc8b2', 0.24),
    ]),
  ];
};
const aedicule = (): RoofPart[] => {
  const top = H.y + H.h, half = 1.68, foot = 10.24, rise = 0.84, R = (half * half + rise * rise) / (2 * rise), Q = Math.asin(half / R), k = 9;
  const p = (r: number, q: number): Pt => [M + r * Math.sin(q), foot + rise - R + r * Math.cos(q)], from = 0.16;
  const arc = (d: number, r0: number, r1: number, t0: number, t1: number, colour: string): RoofPart[] => range(4).map((i) => { const a = d * (from + ((Q - from) * i) / 4), b = d * (from + ((Q - from) * (i + 1)) / 4); return FR.solid([p(r0, a), p(r1, a), p(r1, b), p(r0, b)], t0, t1, colour); });
  return [
    ...jambs(FR, M, H, H.y, top + 0.02, 0.3), mid(FR, M, H.w + 0.6, top, 9.8, 0.08, STONE, -0.29), ...pair(FR, M, 1.23, 0.45, H.y, 9.25, 0.2, STONE), ...pair(FR, M, 1.25, 0.52, 9.22, 9.46, 0.32, STONE), ...pair(FR, M, 1.24, 0.5, 9.44, 10.04, 0.2, STONE), mid(FR, M, 2.1, 9.78, 10.04, 0.1, STONE),
    mid(FR, M, 2 * half - 0.14, 10.02, 10.14, 0.36, WORN), mid(FR, M, 2 * half + 0.06, 10.12, 10.26, 0.5, STONE),
    FR.solid([...range(k + 1).map((i) => p(R - 0.05, -Q + (2 * Q * i) / k)), [M + half, foot], [M - half, foot]], -0.05, 0.16, STONE), ...[-1, 1].flatMap((d) => arc(d, R - 0.17, R + 0.03, -0.05, 0.48, WORN)),
    FR.solid([[M - 0.2, 10.28], [M + 0.2, 10.28], [M + 0.34, 10.55], [M + 0.34, 10.95], [M + 0.2, 11.17], [M - 0.2, 11.17], [M - 0.34, 10.95], [M - 0.34, 10.55]], -0.05, 0.32, CARVED),
    ...nearOnly([
      ...[-1, 1].flatMap((d) => arc(d, R - 0.36, R - 0.17, 0.1, 0.32, STONE)), FR.solid(circle([M, 10.74], 0.25, 10), 0.3, 0.43, STONE), FR.solid(circle([M, 10.74], 0.17, 10), 0.4, 0.46, WORN), mid(FR, M, 0.34, 11.06, 11.2, 0.42, CARVED),
      ...[-1, 1].flatMap((d) => [FR.solid(circle([M + d * 0.28, 10.98], 0.11, 7), 0.28, 0.42, STONE), FR.solid(circle([M + d * 0.27, 10.45], 0.11, 7), 0.28, 0.42, STONE)]),
      FR.solid([[M - 0.17, 9.36], [M + 0.17, 9.36], [M + 0.29, 10.03], [M - 0.29, 10.03]], 0, 0.3, STONE), FR.solid([[M - 0.12, 9.4], [M + 0.12, 9.4], [M + 0.15, 9.72], [M - 0.15, 9.72]], 0.28, 0.34, GROOVE),
      mid(FR, M, H.w + 0.34, top, top + 0.14, 0.14, STONE), ...pair(FR, M, 1.25, 0.56, 9.38, 9.46, 0.36, WORN), ...pair(FR, M, 1.23, 0.5, H.y, H.y + 0.16, 0.24, STONE),
      ...[-1, 1].flatMap((d) => [...[0.17, 0.09].map((r, i) => FR.solid(circle([M + d * 1.24, 9.76], r, 10), 0.18, 0.25 + i * 0.03, i ? STONE : WORN)),
        FR.solid(circle([M + d * 1.63, H.y + 0.24], 0.22, 10), -0.02, 0.16, STONE), FR.solid(circle([M + d * 1.63, H.y + 0.24], 0.1, 8), 0.1, 0.2, WORN), FR.solid([[M + d * 1.44, H.y + 0.3], [M + d * 1.7, H.y + 0.42], [M + d * 1.56, H.y + 0.62], [M + d * 1.5, H.y + 0.9], [M + d * 1.44, H.y + 0.9]], -0.02, 0.14, STONE)]),
    ]),
  ];
};
const entrance = (): RoofPart[] => {
  const [left, , right] = front3 as [number, number, number], ends: Ends = [BLUNT, BLUNT];
  return [
    ...doorCase(), ...aedicule(), ...sash(FR, M, H, 6), ...topFrame(FR, M), ...sash(FR, M, U, 5),
    ...[left, right].flatMap((s) => [...groundFrame(FR, s, { apron: false }), ...firstFrame(FR, s, false), ...topFrame(FR, s), ...festoon(FR, s, 10.36, 11.08, 1.7), ...sashes(FR, s)]),
    ...basement(FR, [], ends), ...courses(FR), ...quoins(FR, false, CORNICE), ...quoins(FR, true, CORNICE), ...cornice(FR, ends), ...parapet(FR, front3, ends),
    ...nearOnly([mid(FR, left + 0.2, 0.55, 2.42, 2.62, 0.02, '#8f3a35', -0.02)]),
  ];
};

const flight = (): RoofPart[] => {
  const { half, deep, n, platHalf, plat, platEnd, last, lastTop, run } = STEPS, foot = treadEnd(n), step = (h: number, t0: number, t1: number, y: number, colour = STEPS_STONE): RoofPart => mid(FR, M, 2 * h, 0, y, t1, colour, t0);
  const rail = (k: number): RoofPart[] => {
    const s = M + k * (half + 0.06), tilt = (t0: number, y0: number, t1: number, y1: number, w = 0.07): RoofPart => ({ type: 'crystal', colour: '#5d5f5c', corners: [s - w / 2, s + w / 2].flatMap((q) => [FR.at3(q, t0, y0), FR.at3(q, t0, y0 + 0.06), FR.at3(q, t1, y1), FR.at3(q, t1, y1 + 0.06)]) });
    const top = LAND + 0.92, low = plat + 0.98, end = foot + 0.05, out = s + k * 0.72;
    return [
      tilt(0.25, top, deep, top), tilt(deep, top, end, low), bar(FR, Math.min(s, out), Math.max(s, out), low, low + 0.06, end + 0.035, '#5d5f5c', end - 0.035),
      ...nearOnly([
        ...range(14).map((i) => mid(FR, s, 0.022, LAND, top, 0.36 + i * 0.125, IRON, 0.338 + i * 0.125)),
        ...range(23).map((i) => { const t = deep + 0.06 + i * 0.125, u = Math.min(1, (t - deep) / (end - deep)); return mid(FR, s, 0.022, Math.max(plat, treadTop(Math.min(n, Math.floor((t - deep) / run) + 1))) - 0.02, top + (low - top) * u, t + 0.011, IRON, t - 0.011); }),
        ...range(7).map((i) => mid(FR, s + k * (0.06 + i * 0.11), 0.022, 0.1, low, end + 0.011, IRON, end - 0.011)),
      ]),
    ];
  };
  return [
    step(half, 0, deep, LAND), ...range(n).map((i) => step(half, i === 0 ? deep - 0.05 : treadEnd(i) - 0.05, treadEnd(i + 1), treadTop(i + 1))), step(platHalf, foot - 0.05, platEnd, plat, PAVING), step(platHalf, platEnd - 0.05, last, lastTop, PAVING), step(platHalf, last - 0.05, last + 0.4, 0.02, PAVING),
    ...nearOnly([mid(FR, M, 2 * half + 0.02, LAND - 0.05, LAND + 0.004, deep + 0.02, PALE, deep - 0.2), ...range(n).map((i) => mid(FR, M, 2 * half + 0.02, treadTop(i + 1) - 0.045, treadTop(i + 1) + 0.004, treadEnd(i + 1) + 0.015, '#b5aea3', treadEnd(i + 1) - 0.1))]),
    ...rail(-1), ...rail(1),
    mid(FR, M - 2.9, 0.36, 0.9, 1.38, 5.2, '#5b4339', 4.9), mid(FR, M - 2.9, 0.1, 0, 0.92, 5.1, '#5b4339', 5),
  ];
};
const lamp = (s: number, t: number): RoofPart[] => {
  const ring = (r: number, y: number, k = 8): CrystalPoint[] => range(k).map((i) => FR.at3(s + r * Math.cos((2 * Math.PI * i) / k), t + r * Math.sin((2 * Math.PI * i) / k), y));
  const turn = (colour: string, ...rings: (readonly [r: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: rings.flatMap(([r, y]) => ring(r, y)) });
  return [turn(IRON, [0.13, 0], [0.13, 0.75], [0.09, 0.85]), turn(IRON, [0.075, 0.8], [0.05, 3.55]), turn(IRON, [0.05, 3.5], [0.12, 3.62]), turn('#d8d2bf', [0.12, 3.62], [0.22, 4.08]), turn(IRON, [0.25, 4.07], [0.24, 4.13], [0.05, 4.36]), turn(IRON, [0.03, 4.34], [0.012, 4.55])];
};
const sign = (): RoofPart[] => {
  const { s, t, half, thick, top } = SIGN, F = wall(front(0, t + thick / 2), front(10, t + thick / 2), front(5, 0)), text = 'C DAVID NAYLOR BUILDING', size = 0.15, w = textWidth(text, size), narrow = 2.02 / w;
  const L: Face = { ...F, at3: (u, out, y) => F.at3(s + (u - s) * narrow, out, y) };
  return [
    bar(F, s - half - 0.06, s + half + 0.06, 0.16, top + 0.06, 0.07, '#c3bbac', -thick - 0.07), bar(F, s - half + 0.06, s + half - 0.06, 0, 0.2, 0.06, '#8d857a', -thick - 0.05),
    ...lettering(L, s - w / 2, 0.58, size, text, '#867d70', { bold: 0.2, t: 0.02, deep: 0.075 }).flatMap((p) => nearOnly([p])),
    ...nearOnly([mid(F, s - 1.01 + 0.88 * size * narrow, 0.026, 0.572, 0.598, 0.095, '#867d70', 0.02)]),
  ];
};
const board = (): RoofPart[] => {
  const s = M + 5.3, t = 5.3;
  return [mid(FR, s, 1.06, 0.55, 2.02, t + 0.05, '#8e98a2', t - 0.05), ...pair(FR, s, 0.57, 0.08, 0, 2.1, t + 0.05, '#3b4248', t - 0.05), ...nearOnly([mid(FR, s, 1.06, 1.62, 1.66, t + 0.06, '#33415c', t), mid(FR, s - 0.12, 0.5, 1.74, 1.86, t + 0.06, '#33415c', t), mid(FR, s, 0.74, 1.2, 1.3, t + 0.06, '#33415c', t), mid(FR, s, 0.6, 1.02, 1.1, t + 0.06, '#33415c', t)])];
};
const hedge = (F: Face, s0: number, s1: number, t: number, h: number, deep = 0.85): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 1.5)), w = (s1 - s0) / n;
  return range(n).map((i): RoofPart => {
    const a = s0 + i * w, b = a + w + 0.05, top = h + 0.06 * mix(i, s0), t0 = t - deep / 2, t1 = t + deep / 2 + 0.05 * (i % 2);
    return { type: 'crystal', colour: i % 2 ? YEW : YEW_TIP, corners: [[a, b, t0, t1, 0], [a, b, t0 - 0.03, t1 + 0.05, top * 0.75], [a + 0.05, b - 0.05, t0 + 0.12, t1 - 0.12, top]].flatMap(([p, q, u, v, y]) => [F.at3(p!, u!, y!), F.at3(q!, u!, y!), F.at3(q!, v!, y!), F.at3(p!, v!, y!)]) };
  });
};
const beds = (): RoofPart[] => {
  const e0 = M - STEPS.platHalf - 0.05, e1 = M + STEPS.platHalf + 0.05, L = M - STEPS.half - 0.2, R = M + STEPS.half + 0.2, w = FR.length;
  const soil = (pts: readonly Pt[]): RoofPart => ({ type: 'block', outline: pts.map(([s, t]) => { const p = FR.at3(s, t, 0); return [p[0], p[2]] as LocalXZ; }), y: 0, height: 0.13, colour: SOIL });
  const kerb = (pts: readonly Pt[], seed: number): RoofPart[] => pts.slice(1).flatMap((q, i): RoofPart[] => {
    const p = pts[i]!, len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / 0.62)), u: Pt = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    return range(n).map((j): RoofPart => {
      const m = mix(j, i, seed), c = ((j + 0.5) * len) / n, l = (len / n) * (0.42 + 0.06 * m), d = 0.17 + 0.07 * mix(i, j, seed + 1), h = 0.2 + 0.16 * m;
      const at = (x: number, y: number, v: number): CrystalPoint => FR.at3(p[0] + u[0] * (c + x) - u[1] * y, p[1] + u[1] * (c + x) + u[0] * y, v);
      return { type: 'crystal', colour: ['#8b8780', '#9a958c', '#7d7a75', '#a29a8d'][Math.floor(m * 97) % 4]!, corners: [at(-l, -d, 0), at(l, -d * 0.9, 0), at(l * 0.94, d, 0), at(-l * 0.96, d * 0.92, 0), at(-l * 0.85, -d * 0.7, h), at(l * 0.8, -d * 0.75, h * 0.92), at(l * 0.76, d * 0.72, h * 0.86), at(-l * 0.8, d * 0.66, h * 0.95)] };
    });
  });
  const tuft = (s: number, t: number, r: number, h: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [...range(5).map((i) => FR.at3(s + r * 0.75 * Math.cos(i * 1.257), t + r * 0.75 * Math.sin(i * 1.257), 0.05)), ...range(5).map((i) => FR.at3(s + r * Math.cos(i * 1.257 + 0.4), t + r * Math.sin(i * 1.257 + 0.4), h * 0.6)), FR.at3(s + r * 0.2, t, h)] });
  const plants: RoofPart[] = [];
  const plant = (a: Pt, b: Pt, n: number, seed: number, colours: readonly string[], r: number, h: number): void => range(n).forEach((i) => { const u = (i + 0.5) / n, m = mix(i, seed); plants.push(tuft(a[0] + (b[0] - a[0]) * u + (m - 0.5) * 0.3, a[1] + (b[1] - a[1]) * u + (mix(seed, i) - 0.5) * 0.45, r * (0.8 + 0.4 * m), h * (0.75 + 0.5 * m), colours[Math.floor(m * 89) % colours.length]!)); });
  const HOSTA = ['#5d7340', '#6d8049', '#7f8f55', '#506536'], FLOWER = ['#a33b34', '#b5483f', '#7f2f2c', '#5f7040'];
  plant([e0 - 0.5, 7.3], [0.6, 3.5], 16, 3, FLOWER, 0.22, 0.24); plant([e0 - 0.9, 6.4], [3.4, 4.9], 7, 5, HOSTA, 0.36, 0.42); plant([e0 - 1.6, 5.3], [3.1, 3.7], 6, 7, HOSTA, 0.38, 0.45);
  plant([e1 + 0.5, 7.4], [e1 + 4.6, 7.1], 14, 11, FLOWER, 0.2, 0.22); plant([e1 + 0.9, 6.5], [e1 + 4.6, 5.8], 12, 13, HOSTA, 0.38, 0.46); plant([e1 + 1, 5.2], [e1 + 5.4, 4.4], 9, 17, HOSTA, 0.4, 0.48);
  return [
    soil([[L, 0.1], [L, 4.75], [e0, 4.8], [e0, 7.9], [1.1, 5], [-1.2, 2.2], [-0.05, 0.1]]), soil([[R, 0.1], [w + 0.05, 0.1], [w + 1.2, 2.2], [14.9, 5.5], [e1 + 3.4, 7.7], [e1, 7.9], [e1, 4.8], [R, 4.75]]),
    ...hedge(FR, 0.1, L - 0.35, 1.05, 1.15), ...hedge(FR, 0.7, L - 0.3, 2.25, 0.86), ...hedge(FR, R + 0.35, w - 0.1, 1.05, 1.15), ...hedge(FR, R + 0.3, w - 0.5, 2.25, 0.86),
    ...kerb([[e0 - 0.1, 8], [1.1, 5.1], [-1.3, 2.35]], 2), ...kerb([[e1 + 0.1, 8], [e1 + 3.5, 7.8], [14.9, 5.6], [w + 0.7, 2.3]], 9),
    ...lamp(M - 3.55, 5.5), ...lamp(M + 3.55, 5.5), ...sign(), ...board(), ...nearOnly(plants),
  ];
};

const long = (F: Face, at: readonly number[], a: number, b: number, upper = true): RoofPart[] => at.flatMap((s, i) => (i < a || i >= at.length - b ? plain(F, s, upper) : framed(F, s, upper)));
const lowDoor = (F: Face, s: number, colour = '#4a3d38'): RoofPart[] => [mid(F, s, 1.3, 0, 1.8, 0.03, colour), ...nearOnly([mid(F, s, 0.03, 0.02, 1.8, 0.045, IRON, 0), mid(F, s + 0.12, 0.04, 0.9, 1.1, 0.09, '#b9b7ad', 0), mid(F, s, 0.3, 1.9, 2.02, 0.42, IRON, 0.1)])];
const doorGap = (s: number): Gap => ({ s, w: 1.3, y0: 0, y1: 1.8 });
const walls = (): RoofPart[] => {
  const square: Ends = [RIGHT, RIGHT];
  rubble(N, nBays, 14, 1.12, 1.12); rubble(E, eBays, 14, 1.12, 1.12); rubble(S, sBays, 14, 0.76, 1.12); rubble(W, wBays, 14, 1.12, 1.12); rubble(LS1, low1, 11.1, 1.12, 0); rubble(LW, lwBays, 11.1, 1.12, 1.12); rubble(HW, [], 14, 1.12, 1.12); rubble(WS, [BAY.a0 + 1, BAY.a1 - 1, 6.25], 14, 1.34, 1.12, 4.5);
  rubble(FR, front3, 14, 1.12, 1.12, 2.24);
  return [
    ...long(N, nBays, 1, 1), ...basement(N, nBays.map(windowGap), [BLUNT, RIGHT]), ...basementSash(N, nBays), ...courses(N), ...quoins(N, false, CORNICE), ...quoins(N, true, CORNICE), ...cornice(N, [BLUNT, RIGHT]), ...parapet(N, nBays, [BLUNT, RIGHT]),
    ...fence(N, 13.2, N.length - 0.2, 1.35, [true, false]), ...hedge(N, 1.4, 12.6, 1.2, 1.05), ...unit(N, nBays[3]!, H.y), ...unit(N, nBays[1]!, H.y), ...unit(N, nBays[7]!, B.y - 0.05), ...unit(N, nBays[9]!, B.y - 0.05),
    ...long(E, eBays, 1, 1), ...basement(E, eBays.map(windowGap), [RIGHT, BLUNT]), ...basementSash(E, eBays), ...courses(E), ...quoins(E, false, CORNICE), ...quoins(E, true, CORNICE), ...cornice(E, [RIGHT, BLUNT]), ...parapet(E, eBays, [RIGHT, BLUNT]),
    ...fence(E, 0.1, 4.2, 1.35, [false, true]), ...fence(E, 9.7, 13.3, 1.35, [true, true]), ...hedge(E, 13.7, E.length - 1.2, 1.15, 1.05), ...unit(E, eBays[1]!, B.y - 0.05), ...unit(E, eBays[6]!, H.y), ...unit(E, eBays[7]!, H.y),
    ...long(S, sBays, 0, 1), ...basement(S, [...sBays.filter((_, i) => i !== 2).map(windowGap), doorGap(sBays[2]!)], [0, RIGHT]), ...basementSash(S, sBays.filter((_, i) => i !== 2)), ...lowDoor(S, sBays[2]!), ...courses(S), ...quoins(S, true, CORNICE), ...quoins(S, false, CORNICE, 0.42), ...cornice(S, square), ...parapet(S, sBays, square),
    ...fence(S, S.length - 7.4, S.length - 0.1, 1.35, [true, false]),
    ...long(LS1, low1, 1, 0, false), ...basement(LS1, [windowGap(low1[0]!), windowGap(low1[1]!), doorGap(low1[2]!)], [RIGHT, 0]), ...basementSash(LS1, low1.slice(0, 2)), ...lowDoor(LS1, low1[2]!), ...courses(LS1, false), ...quoins(LS1, false, 11.15), ...lowTop(LS1, [RIGHT, 0]),
    ...framed(LS2, low2[0]!, false), ...basement(LS2, [windowGap(low2[0]!)], [0, 0]), ...basementSash(LS2, low2), ...lowTop(LS2, [0, 0]),
    ...long(W, wBays, 1, 1), ...basement(W, wBays.map(windowGap), square), ...basementSash(W, wBays), ...courses(W), ...quoins(W, false, CORNICE), ...quoins(W, true, CORNICE), ...cornice(W, square), ...parapet(W, wBays, square),
  ];
};

const lowEnd = (): RoofPart[] => {
  const [a, c, b] = lwBays as [number, number, number], foot = 10.24, half = 1.38, rise = 0.6, R = (half * half + rise * rise) / (2 * rise), Q = Math.asin(half / R), p = (r: number, q: number): Pt => [c + r * Math.sin(q), foot + rise - R + r * Math.cos(q)];
  return [
    ...plain(LW, a, false), ...plain(LW, b, false), ...groundFrame(LW, c, { apron: false }), ...firstFrame(LW, c, false), ...sashes(LW, c, false), mid(LW, c, WIDE + 0.36, H.y - 0.5, H.y - 0.12, 0.36, PALE),
    LW.solid([...range(8).map((i) => p(R - 0.05, -Q + (2 * Q * i) / 7)), [c + half, foot], [c - half, foot]], -0.05, 0.14, STONE), ...range(6).map((i) => { const q0 = -Q + (2 * Q * i) / 6, q1 = q0 + (2 * Q) / 6; return LW.solid([p(R - 0.15, q0), p(R + 0.03, q0), p(R + 0.03, q1), p(R - 0.15, q1)], -0.05, 0.42, WORN); }),
    ...basement(LW, [windowGap(a), doorGap(c), { s: b, w: 2.2, y0: 0, y1: 1.75 }], [RIGHT, RIGHT]), ...basementSash(LW, [a]), ...lowDoor(LW, c, '#3b4043'), mid(LW, b, 2.2, 0, 1.75, 0.03, '#b9bab4'), { type: 'scoreLines', dir: 'courses', pitch: 0.12, width: 0.02, colour: '#8d8f8a', faces: [box(b, 2.16, 0.05, 1.72).map(([s, y]) => LW.at3(s, 0.03, y))] },
    ...courses(LW, false), ...quoins(LW, false, 11.15), ...quoins(LW, true, 11.15), ...lowTop(LW, [RIGHT, RIGHT]),
    ...bays(LN, 4, 2.95).flatMap((s) => [G, H].flatMap((f) => courtWindow(LN, s, f.y, 1.24, f.h - 0.1, 5))), ...lowTop(LN, [0, RIGHT]), ...mould(LN, [[BASE, WATER, 0.1, STONE]], [0, 0]),
  ];
};
const courtWindow = (F: Face, s: number, y: number, w: number, h: number, rows: number): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, STEEL, GLASS, { out: 0.03, bar: 0.06 }),
  { type: 'scoreLines', dir: 'ribs', pitch: (w - 0.12) / 4, width: 0.032, colour: STEEL, faces: [box(s, w - 0.12, y + 0.06, y + h - 0.06).map(([u, v]) => F.at3(u, 0.08, v))] }, { type: 'scoreLines', dir: 'courses', pitch: (h - 0.12) / rows, start: y + 0.06, width: 0.032, colour: STEEL, faces: [box(s, w - 0.12, y + 0.06, y + h - 0.06).map(([u, v]) => F.at3(u, 0.08, v))] },
  ...nearOnly([mid(F, s, w + 0.2, y - 0.16, y, 0.18, PALE), mid(F, s, w + 0.1, y + h, y + h + 0.24, 0.1, STONE), ...pair(F, s, w / 2 + 0.05, 0.12, y, y + h, 0.12, STONE)]),
];
const court = (): RoofPart[] => {
  const three = (F: Face, s: number): RoofPart[] => [courtWindow(F, s, G.y, 1.24, 2.2, 5), courtWindow(F, s, 7.05, 1.24, 2.3, 6), courtWindow(F, s, U.y, 1.24, 2, 5), courtWindow(F, s, 0.4, 1.1, 1.1, 3)].flat();
  const string = (F: Face): RoofPart[] => [bar(F, 0, F.length, BASE, WATER, 0.1, STONE), bar(F, 0, F.length, 10.3, 10.6, 0.1, STONE)];
  return [
    ...[1.7, 7.07, 8.86, 10.65, 12.42].flatMap((s) => three(CN, s)), ...courtWindow(CN, 4.71, 4.6, 1.4, 6.2, 12), ...three(CC, CC.length / 2), ...[0.95, 2.75, 4.55, 6.35].flatMap((s) => three(CE, s)), ...courtWindow(CE, 8.75, 4.6, 1.2, 6.4, 12), ...[2.7, 5.65].flatMap((s) => three(CW, s)),
    ...[CN, CC, CE, CS, CW].flatMap(string), ...plainTop(CN, [0, 0]), ...plainTop(CC, [0, 0]), ...plainTop(CE, [0, 0]), ...plainTop(CS, [0, RIGHT]), ...plainTop(CW, [RIGHT, 0]), ...mould(WS, CORNICE_LAYERS, [RIGHT, RIGHT]),
    ...basement(WS, [], [RIGHT, RIGHT]), ...quoins(WS, false, CORNICE, 1), ...quoins(WS, true, CORNICE), ...courses(WS), bar(WS, 0, WS.length, ROOF - 0.1, PARAPET, 0.02, STONE, -0.36), bar(WS, -0.08, WS.length + 0.08, PARAPET, PARAPET + 0.12, 0.08, COPING, -0.42),
    ...quoins(HW, false, CORNICE), ...quoins(HW, true, CORNICE), ...cornice(HW, [RIGHT, RIGHT]), bar(HW, 0, HW.length, ROOF - 0.1, PARAPET, 0.02, STONE, -0.36), bar(HW, -0.08, HW.length + 0.08, PARAPET, PARAPET + 0.12, 0.08, COPING, -0.42),
    ...bays(HW, 3, 3.1).flatMap((s, i) => courtWindow(HW, s, i ? 12.3 : 12.1, 1.2, i ? 0.95 : 1.3, 3)),
  ];
};
const glazedBay = (): RoofPart[] => {
  const F = wall([BAY.a0, BAY.b + BAY.out], [BAY.a1, BAY.b + BAY.out], [6, 20]), L = wall([BAY.a0, BAY.b], [BAY.a0, BAY.b + BAY.out], [6, 24]), R = wall([BAY.a1, BAY.b + BAY.out], [BAY.a1, BAY.b], [6, 24]);
  const y0 = BAY.base + 0.1, h = (BAY.eaves - 0.15 - y0) / 5, at = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; }, g = 0.03;
  const panes = (T: Face, n: number): { from: CrystalPoint; to: CrystalPoint; width: number }[] => range(5).flatMap((r) => range(n).map((i) => { const w = T.length / n, s = (i + 0.5) * w; return { from: T.at3(s, g, y0 + r * h + 0.09), to: T.at3(s, g, y0 + (r + 1) * h - 0.09), width: w - 0.13 }; }));
  const grid = (T: Face, n: number): RoofPart[] => [{ type: 'scoreLines', dir: 'ribs', pitch: T.length / n, width: 0.12, out: 0.09, colour: WHITE, faces: [([[0, y0], [T.length, y0], [T.length, BAY.eaves], [0, BAY.eaves]] as const).map(([s, y]) => T.at3(s, g, y))] }];
  return [
    ...[F, L, R].map((T) => bar(T, -0.04, T.length + 0.04, 0, BAY.base + 0.06, 0.05, ASHLAR)), ...[F, L, R].map((T) => bar(T, -0.1, T.length + 0.1, BAY.base - 0.02, BAY.base + 0.12, 0.1, WHITE)),
    {
      type: 'crystal', colour: WHITE, glass: '#33414a', bands: [...panes(F, 5), ...panes(L, 2), ...panes(R, 2)],
      corners: [[BAY.a0 - g, BAY.b - 0.1], [BAY.a1 + g, BAY.b - 0.1], [BAY.a1 + g, BAY.b + BAY.out + g], [BAY.a0 - g, BAY.b + BAY.out + g]].flatMap(([a, b], i) => [at(a!, b!, BAY.base), at(a!, b!, i < 2 ? BAY.head : BAY.eaves)]),
    },
    ...grid(F, 10), ...grid(L, 5), ...grid(R, 5),
    ...nearOnly(range(11).map((i): RoofPart => { const a = BAY.a0 + (i * (BAY.a1 - BAY.a0)) / 10; return { type: 'crystal', colour: PALE, corners: [a - 0.05, a + 0.05].flatMap((q) => [at(q, BAY.b, BAY.head - 0.02), at(q, BAY.b, BAY.head + 0.09), at(q, BAY.b + BAY.out + 0.08, BAY.eaves - 0.04), at(q, BAY.b + BAY.out + 0.08, BAY.eaves + 0.07)]) }; })),
    block({ a0: 10.4, b0: 22.35, a1: 12.8, b1: 24.4 }, 0.35, 2.9, GREY), block({ a0: 10.3, b0: 22.25, a1: 12.9, b1: 24.5 }, 0, 0.36, '#8d8f8b'), block({ a0: 11.2, b0: 22.2, a1: 15.6, b1: 22.7 }, 3.7, 4.2, WHITE), block({ a0: 11.2, b0: 22.2, a1: 11.75, b1: 22.7 }, 2.85, 3.75, WHITE), block({ a0: 15.15, b0: 15.2, a1: 15.6, b1: 22.7 }, 3.7, 4.2, WHITE),
    ...nearOnly([11, 12.2].map((a): RoofPart => ({ type: 'block', outline: circle(ab(a, 23.4), 0.42, 10), y: 2.88, height: 0.12, colour: '#3c4042' }))),
  ];
};

const roof = (): RoofPart[] => {
  const cap = (r: typeof LIFT_WEST | typeof LIFT_SOUTH): RoofPart => block({ a0: r.a0 - 0.12, b0: r.b0 - 0.12, a1: r.a1 + 0.12, b1: r.b1 + 0.12 }, r.top - 0.02, r.top + 0.14, '#6b6f6c');
  const skylight = (a: number, b: number, w: number, y: number): RoofPart => ({ type: 'crystal', colour: '#7fb29c', corners: [...rect(a - w, b - w, a + w, b + w).map((p): CrystalPoint => { const [x, z] = ab(...p); return [x, y, z]; }), ((): CrystalPoint => { const [x, z] = ab(a, b); return [x, y + w * 1.1, z]; })()] });
  const pipe = (pts: readonly AB[], y = ROOF): RoofPart[] => nearOnly(pts.slice(1).map((q, i) => { const p = pts[i]!; return block({ a0: Math.min(p[0], q[0]) - 0.1, b0: Math.min(p[1], q[1]) - 0.1, a1: Math.max(p[0], q[0]) + 0.1, b1: Math.max(p[1], q[1]) + 0.1 }, y + 0.25, y + 0.45, '#b9bdba'); }));
  const curb = (a: number, b: number, w = 0.45, h = 0.45, colour = '#8d918e'): RoofPart => block({ a0: a - w, b0: b - w * 0.8, a1: a + w, b1: b + w * 0.8 }, ROOF - 0.02, ROOF + h, colour), y = PLANT.top;
  return [
    cap(LIFT_WEST), cap(LIFT_SOUTH), skylight(12.7, 8.2, 0.75, LIFT_WEST.top + 0.1), skylight(31.8, 28.8, 0.5, LIFT_SOUTH.top + 0.1),
    { type: 'crystal', colour: RUST, corners: [[PLANT.a0 - 0.2, y + 0.34], [PLANT.a1 + 0.2, y]].flatMap(([a, h]) => [PLANT.b0 - 0.2, PLANT.b1 - 1.4].flatMap((b) => { const [x, z] = ab(a!, b); return [[x, h!, z], [x, y - 0.12, z]] as CrystalPoint[]; })) },
    block({ a0: PLANT.a0 - 0.05, b0: PLANT.b1 - 1.4, a1: PLANT.a1 + 0.05, b1: PLANT.b1 + 0.05 }, y - 0.02, y + 0.08, '#5a4b45'),
    ...nearOnly(range(9).map((i): RoofPart => { const b = PLANT.b0 + i * 0.74; return { type: 'crystal', colour: i % 3 ? '#9b6149' : '#74473a', corners: [[PLANT.a0 - 0.2, y + 0.34], [PLANT.a1 + 0.2, y]].flatMap(([a, h]) => [b, b + 0.09].flatMap((q) => { const [x, z] = ab(a!, q); return [[x, h! - 0.02, z], [x, h! + 0.06, z]] as CrystalPoint[]; })) }; })),
    ...pipe([[1.7, 3], [5.5, 3], [5.5, 18.7], [1.4, 18.7]]), ...pipe([[9.1, 5], [9.1, 11.4], [6.3, 11.4]]), ...pipe([[16.5, 7.2], [22, 7.2], [22, 11]]), ...pipe([[16.5, 35.2], [21, 35.2], [21, 33.6], [26.2, 33.6]], LOW_ROOF), ...pipe([[20.4, 29.3], [20.4, 33.4]], LOW_ROOF),
    curb(11.5, 12.9, 0.7, 0.95, '#c8cac5'), curb(22.2, 11.6, 0.6, 0.8, '#c8cac5'), curb(39, 27, 0.7, 1, '#b7bab6'), ...([[19.7, 5.9], [29.3, 10.7], [33.9, 6.4], [35.5, 10], [33.3, 12.2], [33.7, 10.3], [37.6, 14.4], [38.9, 16.6], [39.4, 31.5]] as const).map(([a, b]) => curb(a, b)),
  ];
};

const ivy = (): RoofPart[] => {
  const green = ['#40542a', '#4b602e', '#567035', '#384a26', '#4f6530', '#5f7838'], edge = ['#7c8440', '#6f7a3a', '#8a8a45', '#75683a'], out: RoofPart[] = [];
  const spread = (F: Face, at: readonly number[], s0: number, s1: number, y0: number, y1: number, cover: (s: number, y: number) => number): void => {
    const thick = (s: number, y: number): number => (at.some((c) => Math.abs(s - c) < WIDE / 2 + 0.1) && y > G.y - 0.2 && y < 10.1 ? 0.19 : 0.075), open = (s: number, y: number): boolean => at.some((c) => Math.abs(s - c) < 0.74 && [G, H, U, B].some((f) => y > f.y - 0.05 && y < f.y + f.h + 0.02));
    range(Math.floor((y1 - y0) / 0.19)).forEach((i) => range(Math.floor((s1 - s0) / 0.2)).forEach((j) => {
      const m = mix(i, j, s0), q = mix(j, i, y0), s = s0 + (j + 0.1 + 0.8 * m) * 0.2, y = y0 + (i + q) * 0.19, c = cover(s, y);
      if (open(s, y) || mix(j, i, s0 + y1) > c) return;
      const r = 0.15 + 0.1 * q, turn = m * 6.3, hue = q > 0.35 + c * 0.55 ? edge : green, t = thick(s, y);
      out.push({ type: 'crystal', colour: hue[Math.floor(m * 997) % hue.length]!, corners: [...range(3).map((k) => F.at3(s + r * Math.cos(turn + (k * 2 * Math.PI) / 3), t, y + r * Math.sin(turn + (k * 2 * Math.PI) / 3))), F.at3(s, t + 0.04 + 0.04 * m, y - 0.05)] });
    }));
  };
  const left = front3[0]!, n = E.length, fade = (v: number): number => Math.max(0, Math.min(1, v)), mat = (F: Face, t: number, pts: Pt[]): RoofPart => F.solid(pts, -0.02, t, '#3a4b27');
  const top = (s: number): number => (s < 0.5 ? 9 : s < left - 1 ? 9.9 : s < left + 0.75 ? 6.9 : 8.3 - (s - left - 0.75) * 1.6);
  spread(FR, front3, -0.1, M - 2.05, WATER + 0.05, 10.3, (s, y) => fade((top(s) - y) * 1.3 + 0.1));
  spread(E, eBays, n - 9.2, n + 0.1, WATER + 0.05, 10.4, (s, y) => fade((9.8 - 0.62 * Math.max(0, n - s - 0.9) - y) * 0.9 + 0.25) * fade(1.35 - (n - s) / 11));
  return nearOnly([
    mat(FR, 0.07, [[0, WATER], [left - 0.78, WATER], [left - 0.78, 9.5], [0.4, 9.4], [0, 8.6]]), mat(FR, 0.07, [[left + 0.78, WATER], [M - 2.3, WATER], [M - 2.3, 6.9], [left + 0.78, 7.6]]), mat(FR, 0.1, [[left - 0.8, 5.4], [left + 0.8, 5.4], [left + 0.8, 6.7], [left - 0.8, 6.7]]), mat(FR, 0.08, [[left - 0.8, WATER], [left + 0.8, WATER], [left + 0.8, 2.7], [left - 0.8, 2.7]]),
    mat(E, 0.07, [[n - 1.8, WATER], [n, WATER], [n, 9], [n - 1.8, 8.8]]), mat(E, 0.07, [[n - 4.85, WATER], [n - 3.35, WATER], [n - 3.35, 7.6], [n - 4.85, 6.6]]), ...out,
  ]);
};

const roofParts = [...entrance(), ...flight(), ...beds(), ...walls(), ...lowEnd(), ...court(), ...glazedBay(), ...roof(), ...ivy()];
roofParts.push(...steelwork(), joints());

const row = (F: Face, floor: Floor, spacing: number, margin: number, part: LocalXZ): FacadeRule => {
  const p = F.at(F.length / 2, 0);
  return { walls: [p], parts: [part], window: { shape: 'rect', width: floor.w, height: floor.h, spacing, margin }, firstSill: floor.y, floorHeight: 20, rows: 1, add: true };
};
const HIGH = ab(...IN), LOW1 = ab(20, 30), LOW2 = ab(26.7, 30);

export default {
  osm: 'w23433584',
  name: 'C. David Naylor Building',
  style: 'blank', wall: RUBBLE, roof: DECK, trim: STEEL, glass: GLASS,
  surface: 'rough-stone', mortar: JOINT,
  facades: [
    ...[G, H, U, B].flatMap((f) => [row(N, f, GAP_N, 1.7, HIGH), row(E, f, GAP_E, 1.7, HIGH), row(W, f, GAP_W, 1.4, HIGH), row(S, f, GAP_S, 1, HIGH)]),
    ...[H, U].map((f) => row(FR, f, GAP_FRONT, 3, HIGH)), row(FR, G, 2 * GAP_FRONT, 3, HIGH), row(FR, { y: LAND + 0.02, h: 3.12, w: 1.76 }, 100, 3, HIGH),
    ...[G, H, B].flatMap((f) => [row(LS1, f, GAP_S, 1, LOW1), row(LW, f, GAP_LW, 1.4, LOW1), row(LS2, f, 5, 0, LOW2)]),
  ],
  wallColours: [
    { colour: BUFF, walls: [CN, CC, CE, CS, CW, LN].map((F) => F.at(F.length / 2, 0)), minLength: 0.5 },
    { colour: '#7f827e', parts: [ab(12.7, 8.5), ab(32.6, 28.4), ab(32.8, 19)], minLength: 0.5 },
  ],
  roofParts,
} satisfies BuildingProfile;
