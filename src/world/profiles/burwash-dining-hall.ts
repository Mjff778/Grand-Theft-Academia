import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { ab, BAYS, HALL, LINK, MIDDLE, NORTH_BAY, ORIELS, PASSAGE, PIERS, PORCH, rect, SOUTH_BAY, TOWER, wall, WEST, WING, type AB } from './kit/burwash-dining-hall-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { face as faceOf, squareWindow, type Face } from './kit/stonework.ts';


const STONE = '#68645d', JOINT = '#8a8276';
const PALE = '#949082';
const LIME = '#b5ac9c';
const JAMB = '#978e80';
const STREET = '#877e70';
const WEATHER = '#968d7e';
const SOOT = '#7c7467';
const SLATE = '#757b7a';
const COPPER = '#9db0a3';
const SEAM = '#7f9287', LEAD = '#3a3a38', PIPE = '#4a4d4e', IRON = '#1d2022';
const GLASS = '#2d343b', OAK = '#5b3f30', PLANK = '#3c2a20', BROWN = '#463a35', VOID = '#1a1a1b';
const GRANITE = '#7f7b73', METAL = '#b9bdbd', BRONZE = '#3c362e', BOARD = '#dcdbd4', TAN = '#8f7c62';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const p3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const flat = (F: Face, s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);

const turned = (F: Face, [s0, d0]: readonly [number, number], [s1, d1]: readonly [number, number]): Face => {
  const at = (s: number): LocalXZ => flat(F, s, d0 + ((s - s0) * (d1 - d0)) / (s1 - s0)), P = at(0), Q = at(100);
  return faceOf(P, Q, flat(F, 0, -5));
};
const HN = wall([HALL.a0, HALL.b0], [HALL.a1, HALL.b0], [0, 0]), HS = wall([HALL.a0, HALL.b1], [HALL.a1, HALL.b1], [0, 0]);
const HE = wall([HALL.a1, HALL.b0], [HALL.a1, HALL.b1], [0, 0]), HW = wall([HALL.a0, HALL.b0], [HALL.a0, HALL.b1], [0, 0]);
const TN = wall([TOWER.a0 - 0.1, TOWER.b0], [TOWER.a1, TOWER.b0], [25, 0]), TS = wall([TOWER.a0 - 0.1, TOWER.b1], [TOWER.a1, TOWER.b1], [25, 0]);
const TE = wall([TOWER.a1, TOWER.b0], [TOWER.a1, TOWER.b1], [25, 0]), TW = wall([TOWER.a0 - 0.1, TOWER.b0], [TOWER.a0 - 0.1, TOWER.b1], [25, -8]);
const WN = turned(wall([WEST.a0, WEST.b0], [WEST.a1 + 0.1, WEST.b0], [-20, 0]), [WEST.a0, 0], [WEST.a1, 0.028]);
const WS = turned(wall([WEST.a0, WEST.b1], [WEST.a1 + 0.1, WEST.b1], [-20, 0]), [WEST.a0, 0], [WEST.a1, 0.068]);
const WW = wall([WEST.a0, WEST.b0], [WEST.a0, WEST.b1], [-20, 0]), PB = wall([PORCH.a0, PORCH.b1], [PORCH.a1, PORCH.b1], [-23, 0]);
const LN = turned(wall([LINK.a0 - 0.1, LINK.b0], [LINK.a1, LINK.b0], [40, 0]), [LINK.a0, 0.018], [LINK.a1, 0.012]), LS = wall([LINK.a0 - 0.1, LINK.b1], [LINK.step, LINK.b1], [33, 0]);
const LE = wall([LINK.a1, LINK.b0], [LINK.a1, LINK.south], [40, 0]);
const GS = turned(wall([WING.a0 - 0.1, WING.b1], [WING.pale, WING.b1], [0, 7]), [WING.a0, 0.032], [WING.pale, 0.02]), GP = wall([WING.pale, WING.b1], [WING.a1, WING.b1], [25, 7]);
const GE = wall([WING.a1, WING.north - 0.1], [WING.a1, WING.b1], [25, 7]), MS = wall([MIDDLE.a0, MIDDLE.b1], [MIDDLE.a1, MIDDLE.b1], [8, 8]);
const MW = wall([MIDDLE.a0, WING.b1 - 0.1], [MIDDLE.a0, MIDDLE.b1], [8, 8]), ME = wall([MIDDLE.a1, WING.b1 - 0.1], [MIDDLE.a1, MIDDLE.b1], [8, 8]);
const BS = wall([SOUTH_BAY.a0, SOUTH_BAY.b1], [SOUTH_BAY.a1, SOUTH_BAY.b1], [-7, 8]);
const BW = wall([SOUTH_BAY.a0, 6.3], [SOUTH_BAY.a0, SOUTH_BAY.b1], [-7, 8]), BE = wall([SOUTH_BAY.a1, 6.3], [SOUTH_BAY.a1, SOUTH_BAY.b1], [-7, 8]);

const DULL = new Set<Face>([HN, HE, TN, TE, TW, WN, WW, LN, LE]);
const worn = (F: Face): string => (DULL.has(F) ? SOOT : WEATHER);

type Pt = [s: number, y: number];
const height = (d: number, w: number, rise: number): number => {
  const a = w / 2, x = Math.min(a, Math.abs(d));
  if (rise >= a) { const R = (a * a + rise * rise) / (2 * a); return Math.sqrt(Math.max(0, R * R - (R - a + x) ** 2)); }
  const t = 1 - Math.sqrt(x / a); return rise * (1 - (1 - Math.min(1, t * 2.2)) ** 2) * 0.62 + rise * 0.38 * (1 - x / a);
};
const curve = (s: number, w: number, y: number, rise: number, k = 4): Pt[] => {
  const side = range(k + 1).map((i): Pt => { const x = (w / 2) * (1 - (i / k) ** 1.5); return [x, y + height(x, w, rise)]; });
  return [...side.map(([x, h]): Pt => [s - x, h]), ...side.slice(0, -1).reverse().map(([x, h]): Pt => [s + x, h])];
};
const gothic = (s: number, y: number, w: number, spring: number, rise: number, k = 4): Pt[] => [...curve(s, w, spring, rise, k), [s + w / 2, y], [s - w / 2, y]];
const ring = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, out: number, colour: string, k = 4): RoofPart[] => {
  const p = curve(s, w, y, rise, k), q = curve(s, w + 2 * deep, y, rise + deep, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, out, colour));
};
const order = (F: Face, s: number, w: number, foot: number, spring: number, rise: number, gap: number, deep: number, out: number, colour: string, k = 4): RoofPart[] => [
  ...ring(F, s, w + 2 * gap, spring, rise + gap, deep, -0.05, out, colour, k),
  ...[-1, 1].map((d) => { const c = s + d * (w / 2 + gap + deep / 2); return bar(F, c - deep / 2, c + deep / 2, foot, spring, out, colour, -0.05); }),
];
const quoins = (F: Face, s: number, w: number, y0: number, y1: number, colour: string, out = 0.055): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.42)), h = (y1 - y0) / n;
  return range(n).flatMap((i) => [-1, 1].map((d) => { const p = s + d * (w / 2 - 0.02), q = s + d * (w / 2 + (i % 2 ? 0.02 : 0.2)); return bar(F, Math.min(p, q), Math.max(p, q), y0 + i * h, y0 + (i + 1) * h - 0.015, out, colour); }));
};
const LEADED: CrystalPoint[][] = [], PLANKED: CrystalPoint[][] = [];
const facing = (F: Face, pts: readonly Pt[], t: number): CrystalPoint[] => {
  const ring3 = pts.map(([s, y]) => F.at3(s, t, y)), o = F.at3(0, 0, 0), n = F.at3(0, 1, 0);
  let x = 0, z = 0;
  ring3.forEach((p, i) => { const q = ring3[(i + 1) % ring3.length]!; x += (p[1] - q[1]) * (p[2] + q[2]); z += (p[0] - q[0]) * (p[1] + q[1]); });
  return x * (n[0] - o[0]) + z * (n[2] - o[2]) > 0 ? ring3 : ring3.reverse();
};
const sill = (F: Face, s: number, w: number, y: number, rise: number, out: number, colour = worn(F)): RoofPart => ({
  type: 'crystal', colour, corners: [s - w / 2, s + w / 2].flatMap((q) => [F.at3(q, -0.05, y), F.at3(q, out, y), F.at3(q, out, y + 0.07), F.at3(q, 0.08, y + rise), F.at3(q, -0.05, y + rise)]),
});
const cusp = (F: Face, c: number, w: number, y: number, h: number, colour: string, out = 0.2): RoofPart[] => {
  const a = curve(c, w, y, h, 2);
  return range(4).map((i) => F.solid([a[i]!, a[i + 1]!, [a[i + 1]![0], y + h + 0.05], [a[i]![0], y + h + 0.05]], 0, out, colour));
};
const rib = (F: Face, pts: readonly Pt[], wide: number, out: number, colour: string): RoofPart[] => pts.slice(1).map((q, i) => {
  const p = pts[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ds = (-(q[1] - p[1]) / l) * (wide / 2), dy = ((q[0] - p[0]) / l) * (wide / 2);
  return F.solid([[p[0] + ds, p[1] + dy], [q[0] + ds, q[1] + dy], [q[0] - ds, q[1] - dy], [p[0] - ds, p[1] - dy]], 0, out, colour);
});
const traceried = (F: Face, s: number, y: number, w: number, spring: number, rise: number, n: number, o: { transoms: readonly number[]; heads: number; lime: string; frame: number; sillDrop?: number; bar?: number }): RoofPart[] => {
  const { transoms, heads, lime, frame, sillDrop = 0.45, bar: b = 0.13 } = o, lw = w / n, top = (c: number): number => spring + height(c - s, w, rise), k = n > 2 ? 4 : 3;
  const mull = (c: number, y0: number, y1: number, wide = b): RoofPart => bar(F, c - wide / 2, c + wide / 2, y0, y1, 0.24, lime, 0);
  LEADED.push(facing(F, gothic(s, y, w, spring, rise, k), 0.06));
  const e = w * 0.16, apex = spring + rise;
  return [
    F.solid(gothic(s, y - 0.1, w + 2 * frame, spring, rise + frame, k), -0.08, 0.04, lime),
    { ...F.solid(gothic(s, y, w, spring, rise, k), -0.05, 0.06, lime), glass: GLASS, bands: [{ from: F.at3(s, 0.06, y - 0.1), to: F.at3(s, 0.06, apex + 0.1), width: w + 0.2 }] },
    ...nearOnly([
      ...order(F, s, w, y - 0.05, spring, rise, -0.02, frame * 0.5, 0.26, lime, k), ...order(F, s, w, y - 0.1, spring, rise, frame * 0.46, frame * 0.54, 0.14, lime, k),
      ...ring(F, s, w + 2 * frame, spring - 0.15, rise + frame + 0.15, 0.13, -0.05, 0.24, worn(F), k), ...quoins(F, s, w + 2 * frame, y - 0.1, spring - 0.2, lime),
      sill(F, s, w + 2 * frame + 0.1, y - sillDrop, sillDrop, 0.32),
      ...range(n - 1).map((i) => s - w / 2 + (i + 1) * lw).map((c) => mull(c, y, n > 2 && Math.abs(c - s) > 0.1 ? top(c) : heads + lw * 0.5)),
      ...transoms.flatMap((t) => [bar(F, s - w / 2, s + w / 2, t - 0.07, t + 0.07, 0.26, lime, 0), ...range(n).flatMap((i) => cusp(F, s - w / 2 + (i + 0.5) * lw, lw - b, t - 0.07 - lw * 0.42, lw * 0.38, lime))]),
      ...range(n).flatMap((i) => cusp(F, s - w / 2 + (i + 0.5) * lw, lw - b, heads, lw * 0.42, lime)),
      ...range(n).map((i) => s - w / 2 + (i + 0.5) * lw).map((c) => mull(c, heads + lw * 0.42, top(c) + 0.02, 0.08)),
      ...[-1, 1].flatMap((d) => rib(F, [[s, heads + lw * 0.3], [s + d * e * 0.35, heads + (apex - heads) * 0.42], [s + d * e * 1.05, heads + (apex - heads) * 0.62], [s + d * e * 1.75, top(s + e * 1.75) - 0.02]], b, 0.24, lime)),
      ...(n > 2 ? [mull(s, apex - rise * 0.32, apex, 0.08), ...[-1, 1].map((d) => mull(s + d * e * 0.75, apex - rise * 0.24, top(s + e * 0.75) + 0.02, 0.07))] : []),
    ]),
  ];
};
const lights = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { lime?: string; cusped?: boolean; transom?: number; frame?: number; louvre?: number; plain?: boolean } = {}): RoofPart[] => {
  const { lime = LIME, cusped = false, transom, frame = 0.17, louvre, plain = false } = o, lw = w / n;
  LEADED.push(facing(F, [[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + h], [s - w / 2, y + h]], 0.06));
  return [
    bar(F, s - w / 2 - frame, s + w / 2 + frame, y - 0.04, y + h + frame, 0.045, lime, -0.08),
    squareWindow(F, s, y, w, h, 1, 1, LEAD, GLASS, { out: 0.06, bar: 0.07 }),
    ...range(n - 1).map((i) => { const m = s - w / 2 + (i + 1) * lw; return bar(F, m - 0.07, m + 0.07, y, y + h, 0.18, lime, 0); }),
    ...nearOnly([
      ...(transom ? [bar(F, s - w / 2, s + w / 2, transom - 0.06, transom + 0.06, 0.18, lime, 0)] : []),
      ...(cusped ? range(n).flatMap((i) => cusp(F, s - w / 2 + (i + 0.5) * lw, lw - 0.14, y + h - lw * 0.55, lw * 0.45, lime, 0.16)) : []),
      ...(plain ? [] : [...[-1, 1].map((d) => { const c = s + d * (w / 2 + 0.05); return bar(F, c - 0.05, c + 0.05, y, y + h, 0.12, lime, 0); }), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y + h, y + h + 0.09, 0.12, lime, 0), ...quoins(F, s, w + 2 * frame, y - 0.02, y + h + frame, lime)]),
      sill(F, s, w + 2 * frame + 0.06, y - 0.17, 0.17, 0.17),
      ...(louvre === undefined ? [] : range(8).map((i) => { const c = s - w / 2 + (louvre + 0.5) * lw; return bar(F, c - lw / 2 + 0.08, c + lw / 2 - 0.08, y + 0.06 + i * (h / 8.4), y + 0.13 + i * (h / 8.4), 0.15, METAL, 0.1); })),
    ]),
  ];
};
const door = (F: Face, s: number, y: number, w: number, h: number, rise: number, o: { lime?: string; colour?: string; frame?: number; leaves?: number } = {}): RoofPart[] => {
  const { lime = LIME, colour = OAK, frame = 0.4, leaves = 2 } = o, spring = y + h - rise;
  PLANKED.push(facing(F, gothic(s, y, w, spring, rise, 3), 0.06));
  return [
    F.solid(gothic(s, 0, w + 2 * frame, spring, rise + frame, 3), -0.08, 0.045, lime), F.solid(gothic(s, y, w, spring, rise, 3), -0.05, 0.06, colour),
    ...nearOnly([
      ...order(F, s, w, y, spring, rise, -0.02, frame * 0.36, 0.3, lime), ...order(F, s, w, y, spring, rise, frame * 0.32, frame * 0.36, 0.2, lime),
      ...ring(F, s, w + 2 * frame, spring, rise + frame, 0.12, -0.05, 0.28, worn(F)), ...quoins(F, s, w + 2 * frame, 0, spring, lime),
      ...(leaves > 1 ? [bar(F, s - 0.02, s + 0.02, y, y + h - 0.1, 0.12, PLANK, 0)] : []),
      ...(leaves > 1 ? [-1, 1] : [1]).map((d) => bar(F, s + d * (leaves > 1 ? 0.1 : w * 0.36) - 0.025, s + d * (leaves > 1 ? 0.1 : w * 0.36) + 0.025, y + 0.95, y + 1.25, 0.14, TAN, 0.05)),
      ...[0.3, h - rise - 0.1].map((q) => bar(F, s - w / 2 + 0.04, s + w / 2 - 0.04, y + q, y + q + 0.06, 0.1, PLANK, 0)),
    ]),
  ];
};
const smallDoor = (F: Face, s: number, y: number, w: number, h: number, lime = LIME): RoofPart[] => {
  PLANKED.push(facing(F, gothic(s, y, w, y + h - 0.28, 0.24, 3), 0.06));
  return [
    bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, 0, y + h + 0.3, 0.045, lime, -0.08), F.solid(gothic(s, y, w, y + h - 0.28, 0.24, 3), -0.05, 0.06, OAK),
    ...nearOnly([
      ...order(F, s, w, y, y + h - 0.28, 0.24, -0.02, 0.12, 0.16, lime, 3), ...quoins(F, s, w + 0.6, 0, y + h + 0.3, lime),
      ...[-1, 1].map((d) => { const c = s + d * (w / 2 + 0.24); return bar(F, c - 0.05, c + 0.05, 0, y + h + 0.24, 0.13, lime, 0); }), bar(F, s - w / 2 - 0.36, s + w / 2 + 0.36, y + h + 0.24, y + h + 0.36, 0.2, worn(F)),
      bar(F, s + w * 0.34, s + w * 0.34 + 0.05, y + 0.95, y + 1.15, 0.13, TAN, 0.05), bar(F, s - w / 2, s + w / 2, y, y + 0.22, 0.075, TAN, 0),
    ]),
  ];
};
const archway = (F: Face, s: number, w: number, spring: number, rise: number, up: number, lime: string): RoofPart[] => {
  const c = curve(s, w, spring, rise, 4);
  return [
    ...range(8).map((i) => F.solid([c[i]!, c[i + 1]!, [c[i + 1]![0], up + 0.06], [c[i]![0], up + 0.06]], -0.5, 0.05, lime)),
    ...[-1, 1].map((d) => bar(F, Math.min(s + d * w / 2, s + d * (w / 2 - 0.09)), Math.max(s + d * w / 2, s + d * (w / 2 - 0.09)), 0, spring + 0.05, 0.05, lime, -0.5)),
    ...nearOnly([...order(F, s, w, 0, spring, rise, 0, 0.16, 0.12, lime), ...order(F, s, w, 0, spring, rise, 0.15, 0.16, 0.2, lime), ...ring(F, s, w + 0.6, spring, rise + 0.3, 0.12, -0.05, 0.28, worn(F)), ...quoins(F, s, w + 0.62, 0, spring, lime)]),
  ];
};

const rubble = (F: Face, path: readonly (readonly [s: number, t: number])[], y0: number, y1: number, colour = STONE): RoofPart => {
  const run = path.map(([s, t]) => flat(F, s, t)), i = Math.floor((path.length - 1) / 2), p = run[i]!, q = run[i + 1]!, n = flat(F, path[i]![0], path[i]![1] + 1);
  return { type: 'wallCourse', path: (q[0] - p[0]) * (n[1] - p[1]) - (q[1] - p[1]) * (n[0] - p[0]) > 0 ? run : run.reverse(), y: y0, height: y1 - y0, depth: 0.08, colour, surface: 'rough-stone', mortar: JOINT, closed: false };
};
type Field = readonly [F: Face, s0: number, s1: number, y0: number, y1: number, tone?: 'pale' | undefined, t?: number];
const FRONTS: Field[] = [];
const LIFTED = 0.02;
const over = (F: Face, { a0, a1, clear }: { a0: number; a1: number; clear: number }, top: number): RoofPart => rubble(F, [[a0 - 0.05, LIFTED], [a1 + 0.05, LIFTED]], clear, top);
const clad = (F: Face, s: number, w: number, y0: number, y1: number, out: number, colour = STONE): RoofPart => {
  FRONTS.push([F, s - w / 2, s + w / 2, y0, y1, colour === PALE ? 'pale' : undefined, out]);
  return rubble(F, [[s - w / 2, -0.1], [s - w / 2, out], [s + w / 2, out], [s + w / 2, -0.1]], y0, y1, colour);
};
const setOff = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise: number, colour = worn(F)): RoofPart[] => {
  const e = w / 2 + 0.04, n = Math.max(2, Math.round(rise / 0.32)), at = (k: number): Pt => [t1 + 0.05 + ((t0 - t1 - 0.05) * k) / n, y + (rise * k) / n];
  const slab = (k0: number, k1: number, lip: number): RoofPart => { const [ta, ya] = at(k0), [tb, yb] = at(k1); return { type: 'crystal', colour, corners: [s - e, s + e].flatMap((q) => [F.at3(q, ta + lip, ya - 0.05), F.at3(q, ta + lip, ya + 0.04), F.at3(q, tb, yb + 0.03), F.at3(q, -0.1, yb + 0.03), F.at3(q, -0.1, ya - 0.05)]) }; };
  return [slab(0, n, 0), ...nearOnly(range(n).map((k) => slab(k, k + 1, 0.045)))];
};
const string = (F: Face, s0: number, s1: number, y: number, h = 0.14, out = 0.14, colour = worn(F)): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + h, out, colour)]);
const parapet = (F: Face, s0: number, s1: number, y0: number, y1: number, lime: string): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 1.6));
  return [
    bar(F, s0, s1, y0, y1 - 0.1, 0.06, lime, -0.4), bar(F, s0, s1, y1 - 0.12, y1, 0.17, worn(F), -0.5),
    ...nearOnly([bar(F, s0, s1, y0 - 0.08, y0 + 0.08, 0.16, worn(F)), ...range(n - 1).map((i) => { const s = s0 + ((i + 1) * (s1 - s0)) / n; return bar(F, s - 0.012, s + 0.012, y0 + 0.08, y1 - 0.12, 0.068, worn(F), 0); })]),
  ];
};
const pipe = (F: Face, s: number, y: number, foot = 0): RoofPart[] => nearOnly([bar(F, s - 0.06, s + 0.06, foot, y - 0.4, 0.16, PIPE, 0.02), bar(F, s - 0.17, s + 0.17, y - 0.5, y - 0.12, 0.26, PIPE, 0.02), ...[1.2, 3, 4.8, 6.6].filter((q) => q < y - 1 && q > foot).map((q) => bar(F, s - 0.09, s + 0.09, q, q + 0.09, 0.18, PIPE, 0.02))]);
const gable = (F: Face, c: number, half: number, y0: number, rise: number, out: number): RoofPart[] => {
  const h = 0.35, rows = range(Math.floor(rise / h)).map((i) => [y0 + i * h, half * (1 - ((i + 1) * h) / rise)] as const).filter(([, q]) => q > 0.25);
  return [F.solid([[c - half, y0 - 0.05], [c + half, y0 - 0.05], [c, y0 + rise]], -0.35, out, STONE), ...rows.map(([y, q]) => rubble(F, [[c - q, out + 0.03], [c + q, out + 0.03]], y, y + h))];
};

const pier = (F: Face, s: number, lime: string, foot = 0): RoofPart[] => {
  const cap = (lip: number, y: number, k: number): CrystalPoint[] => [0.34 + lip, -0.95 - lip].flatMap((t) => [F.at3(s - 0.42 * k, t, y), F.at3(s + 0.42 * k, t, y), F.at3(s - 0.42 * k, t, y + 0.07), F.at3(s + 0.42 * k, t, y + 0.07), F.at3(s, t, y + 0.07 + 0.82 * k)]);
  return [
    ...(foot < 1 ? [clad(F, s, 1.06, 0, 1.6, 1.06), ...setOff(F, s, 1.06, 1.6, 0.94, 1.06, 0.2)] : []), clad(F, s, 0.92, Math.max(foot, 1.6), 7.72, 0.92),
    ...setOff(F, s, 0.92, 7.7, 0.58, 0.92, 0.65), clad(F, s, 0.92, 7.7, 10.55, 0.58), ...setOff(F, s, 0.92, 10.5, 0.16, 0.58, 1.25),
    bar(F, s - 0.31, s + 0.31, 11.2, 14.55, 0.18, lime, -0.75), { type: 'crystal', colour: worn(F), corners: cap(0, 14.48, 1) },
    ...nearOnly([{ type: 'crystal', colour: lime, corners: [0.18, 0.31].flatMap((t) => [F.at3(s - 0.2, t, 14.2), F.at3(s + 0.2, t, 14.2), F.at3(s - 0.2, t, 14.5), F.at3(s + 0.2, t, 14.5)]) },
      ...[0.28, 0.55].map((q): RoofPart => ({ type: 'crystal', colour: worn(F), corners: [0.36, -0.97].flatMap((t) => [-1, 1].flatMap((d) => [F.at3(s + d * 0.44 * (1 - q), t, 14.55 + 0.82 * q - 0.02), F.at3(s + d * 0.44 * (1 - q), t, 14.55 + 0.82 * q + 0.05), F.at3(s, t, 15.38)])) }))]),
  ];
};
const great = (F: Face, i: number, lime: string): RoofPart[] => traceried(F, BAYS[i]!, 5.1, 2.7, 9, 2.12, 4, { transoms: [7.45], heads: 9.0, lime, frame: 0.33 });
const END = { flat: 5.2, top: 14.15, apex: 15.7, deep: 1.42 };
const hallEnd = (F: Face, lime: string): RoofPart[] => {
  const line: Pt[] = [[HALL.b0, END.top], [-END.flat, END.top], [0, END.apex], [END.flat, END.top], [HALL.b1, END.top]], h = END.apex - END.deep - (HALL.deck - 0.05), half = (END.flat * h) / (END.apex - END.top);
  return [
    ...gable(F, 0, half + 0.5, HALL.deck - 0.05, h + 0.13, -0.02),
    ...line.slice(1).flatMap(([s1, y1], i) => { const [s0, y0] = line[i]!; return [
      F.solid([[s0, y0 - END.deep], [s1, y1 - END.deep], [s1, y1 - 0.08], [s0, y0 - 0.08]], -0.42, 0.07, lime), F.solid([[s0, y0 - 0.12], [s1, y1 - 0.12], [s1, y1 + 0.03], [s0, y0 + 0.03]], -0.5, 0.18, worn(F)),
      ...nearOnly([F.solid([[s0, y0 - END.deep - 0.08], [s1, y1 - END.deep - 0.08], [s1, y1 - END.deep + 0.08], [s0, y0 - END.deep + 0.08]], -0.05, 0.16, worn(F))])]; }),
  ];
};
const hall = (): RoofPart[] => [
  ...[0, 1, 2, 3, 4, 6].flatMap((i) => [...great(HN, i, STREET), ...lights(HN, BAYS[i]!, 0.15, 2.05, 1.28, 3, { lime: STREET })]),
  ...[0, 1, 2, 3, 4, 5].flatMap((i) => great(HS, i, JAMB)),
  ...PIERS.flatMap((s) => [...pier(HN, s, STREET), ...pier(HS, s, LIME, s < SOUTH_BAY.a0 ? 0 : WING.deck)]),
  ...BAYS.filter((_, i) => i !== 5).flatMap((s) => [-1, 1].flatMap((d) => string(HN, Math.min(s + d * 1.25, s + d * 1.85), Math.max(s + d * 1.25, s + d * 1.85), 1.58, 0.12, 0.1))),
  ...parapet(HN, HALL.a0, HALL.a1, 12.73, 14.15, STREET), ...parapet(HS, HALL.a0, HALL.a1, 12.73, 14.15, LIME),
  ...hallEnd(HE, STREET), ...hallEnd(HW, LIME),
  rubble(HW, [[-1.2, -0.1], [-1.2, 0.42], [2.2, 0.42], [2.2, -0.1]], 10, 13.6), ...setOff(HW, 0.5, 3.4, 13.55, 0.3, 0.42, 0.35),
  box(-10.95, -0.95, -9.75, 1.95, 13.6, 17.6, LIME), box(-11.07, -1.07, -9.63, 2.07, 17.55, 17.8, WEATHER), box(-10.98, -0.98, -9.72, 1.98, 17.8, 18.3, LIME),
  { type: 'crystal', colour: WEATHER, corners: [[-11.1, -1.1, 18.28], [-9.6, -1.1, 18.28], [-9.6, 2.1, 18.28], [-11.1, 2.1, 18.28], [-10.8, -0.8, 18.55], [-9.9, -0.8, 18.55], [-9.9, 1.8, 18.55], [-10.8, 1.8, 18.55]].map(([a, b, y]) => p3(a!, b!, y!)) },
  ...nearOnly([0.02, 0.98].map((b) => box(-10.98, b - 0.02, -9.72, b + 0.02, 14, 17.55, WEATHER))),
  { type: 'gableRoof', outline: rect(HALL.a0 + 0.45, HALL.b0 + 0.45, HALL.a1 - 0.45, HALL.b1 - 0.45).map(([a, b]) => ab(a, b)), height: 1.7, ridge: 'long', overhang: 0, gable: STONE, colour: COPPER, y: HALL.deck },
  { type: 'scoreLines', colour: SEAM, dir: 'ribs', pitch: 0.6, width: 0.07, out: 0.03, faces: [
    [p3(HALL.a0 + 0.5, HALL.b1 - 0.45, 13.3), p3(HALL.a1 - 0.5, HALL.b1 - 0.45, 13.3), p3(HALL.a1 - 0.5, 0, 15), p3(HALL.a0 + 0.5, 0, 15)],
    [p3(HALL.a1 - 0.5, HALL.b0 + 0.45, 13.3), p3(HALL.a0 + 0.5, HALL.b0 + 0.45, 13.3), p3(HALL.a0 + 0.5, 0, 15), p3(HALL.a1 - 0.5, 0, 15)]] },
];

const tall = (F: Face, s: number, lime: string): RoofPart[] => traceried(F, s, 2.95, 1.12, 8.35, 0.98, 2, { transoms: [5.05, 6.85], heads: 8.3, lime, frame: 0.22, sillDrop: 0.4, bar: 0.11 });
const footing = (F: Face, s0: number, s1: number, out: number, lime: string): RoofPart[] => [
  bar(F, s0, s1, 0, 1.75, out, lime), bar(F, s0, s1, 1.7, 2.45, out - 0.04, lime),
  ...(s1 - s0 > 1.2 ? [rubble(F, [[s0 + 0.38, out + 0.012], [s1 - 0.38, out + 0.012]], 0, 1.62), rubble(F, [[s0 + 0.38, out - 0.028], [s1 - 0.38, out - 0.028]], 1.85, 2.35)] : []),
  ...nearOnly([bar(F, s0, s1, 1.62, 1.84, out + 0.07, worn(F)), bar(F, s0, s1, 2.38, 2.56, out + 0.04, worn(F))]),
];
const northBay = (): RoofPart[] => {
  const faces = NORTH_BAY.slice(1).map((q, i) => {
    const p = NORTH_BAY[i]!, P = ab(p[0], p[1]), Q = ab(q[0], q[1]);
    const F = faceOf(P, Q, ab(-3.1, -5));
    DULL.add(F);
    return { F, l: Math.hypot(Q[0] - P[0], Q[1] - P[1]) };
  });
  return [
    { type: 'block', outline: NORTH_BAY.map(([a, b]) => ab(a, b)), y: 0, height: 11.3, colour: STREET },
    ...faces.flatMap(({ F, l }) => [
      ...footing(F, 0, l, 0.1, STREET), ...(l > 1.5 ? tall(F, l / 2, STREET) : []),
      bar(F, 0, l, 10.35, 11.45, 0.07, STREET), bar(F, 0, l, 11.4, 11.58, 0.17, worn(F), -0.35), ...nearOnly([bar(F, 0, l, 10.25, 10.42, 0.18, worn(F))]),
      ...(l > 1.5 ? [-1, 1].flatMap((d) => [bar(F, l / 2 + d * 0.48 - 0.4, l / 2 + d * 0.48 + 0.4, 11.5, 11.8, 0.07, STREET, -0.3), bar(F, l / 2 + d * 0.48 - 0.43, l / 2 + d * 0.48 + 0.43, 11.78, 11.92, 0.14, worn(F), -0.35)]) : []),
    ]),
  ];
};

const southBay = (): RoofPart[] => {
  const { a0, a1, b1, top } = SOUTH_BAY;
  const post = (F: Face, s: number, w: number, out: number): RoofPart[] => [
    bar(F, s - w / 2, s + w / 2, 0, 4.5, out, LIME), ...setOff(F, s, w, 4.45, out * 0.6, out, 0.35), bar(F, s - w / 2 + 0.05, s + w / 2 - 0.05, 4.4, 9.4, out * 0.6, LIME), ...setOff(F, s, w - 0.1, 9.35, 0.05, out * 0.6, 0.55),
    ...nearOnly([bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, 1.62, 1.84, out + 0.08, worn(F)), bar(F, s - w / 2, s + w / 2, 6.95, 7.1, out * 0.6 + 0.08, worn(F))]),
  ];
  return [
    ...footing(BS, a0, a1, 0.1, LIME), bar(BS, a0 - 0.06, a1 + 0.06, 2.4, top - 0.1, 0.06, LIME), ...footing(BW, HALL.b1, b1, 0.1, LIME), bar(BW, HALL.b1, b1 + 0.06, 2.4, top - 0.1, 0.06, LIME), bar(BE, HALL.b1, b1 + 0.06, 0, top - 0.1, 0.06, LIME),
    ...tall(BS, -8.15, JAMB), ...tall(BS, -6.25, JAMB), ...tall(BW, 8.75, JAMB),
    ...post(BS, a0 + 0.27, 0.62, 0.5), ...post(BS, a1 - 0.27, 0.62, 0.5), ...post(BW, b1 - 0.27, 0.5, 0.4), bar(BS, -7.36, -7.04, 0, 9.4, 0.22, LIME), ...setOff(BS, -7.2, 0.32, 9.35, 0.05, 0.22, 0.4),
    ...[[BS, a0, a1], [BW, HALL.b1, b1], [BE, HALL.b1, b1]].flatMap(([F, s0, s1]) => [...string(F as Face, s0 as number, s1 as number, 10.3, 0.16, 0.18), bar(F as Face, (s0 as number) - 0.1, (s1 as number) + 0.1, top - 0.12, top + 0.04, 0.17, worn(F as Face), -0.4), bar(F as Face, s0 as number, s1 as number, top - 0.6, top - 0.1, 0.05, LIME, -0.35)]),
    ...[[10.05, 10.4], [7.95, 8.25]].flatMap(([b0, b2]) => [box(-12.3, b0!, a0 - 0.1, b2!, 0, 0.75, LIME), box(-12.38, b0! - 0.06, a0 - 0.1, b2! + 0.06, 0.75, 0.9, WEATHER)]),
    rubble(wall([-12.3, 10.4], [a0, 10.4], [-11, 8]), [[-12.25, 0.03], [a0 - 0.5, 0.03]], 0, 0.72),
  ];
};

const wing = (): RoofPart[] => {
  const { string: y0, top: y1, a1 } = WING;
  const strip = (F: Face, s: number, w: number, out: number, colour = STONE, head = 3.45): RoofPart[] => [clad(F, s, w, 0, head + 0.02, out, colour), ...setOff(F, s, w, head, 0.05, out, 0.85, LIME)];
  const c = (MIDDLE.a0 + MIDDLE.a1) / 2, low: Pt[] = [[MIDDLE.a0, 4.5], [c - 1.75, 4.55], [c, 4.98], [c + 1.75, 4.55], [MIDDLE.a1, 4.5]], high: Pt[] = [[MIDDLE.a0, 5.55], [c - 1.95, 5.6], [c, 6.15], [c + 1.95, 5.6], [MIDDLE.a1, 5.55]];
  return [
    ...parapet(GS, WING.a0 + 0.05, MIDDLE.a0, y0, y1, LIME), ...parapet(GS, MIDDLE.a1, WING.pale, y0, y1, LIME), ...parapet(GP, WING.pale, a1, y0, y1, LIME), ...parapet(GE, LINK.b1, WING.b1, y0, y1, LIME), ...parapet(MW, WING.b1, MIDDLE.b1, y0 + 0.1, 5.55, LIME), ...parapet(ME, WING.b1, MIDDLE.b1, y0 + 0.1, 5.55, LIME),
    ...[-2.45, 1.95].flatMap((s) => [...lights(GS, s, 3.18, 0.82, 1.05, 2), ...lights(GS, s + 0.1, 0.13, 2, 1.25, 3)]),
    ...[14.9, 19.35].flatMap((s, i) => [...lights(GS, s, 3.18, 0.85, 1.05, 2), ...lights(GS, s, 0.13, 2, 1.18, 3, { louvre: i ? 1 : 2 })]),
    ...[23.45, 27.1].flatMap((s) => lights(GP, s, 2.92, 1.25, 1.3, 2, { cusped: true })), ...lights(GP, 23.35, 0.13, 1.85, 1.15, 3),
    ...strip(GS, 0, 0.85, 0.55), ...strip(GS, 12.85, 0.8, 0.55), ...strip(GS, 17.2, 0.85, 0.55), ...strip(GS, 21.52, 0.85, 0.55),
    ...strip(GP, a1 - 0.33, 0.66, 0.5, PALE), ...strip(GE, WING.b1 - 0.4, 0.75, 0.42, PALE),
    ...[MIDDLE.a0 + 0.35, c, MIDDLE.a1 - 0.35].flatMap((s) => strip(MS, s, 0.86, 0.6)), ...strip(MW, MIDDLE.b1 - 0.35, 0.8, 0.5), ...strip(ME, MIDDLE.b1 - 0.35, 0.8, 0.5),
    ...[c - 1.32, c + 1.32].flatMap((s) => lights(MS, s, 3.12, 0.9, 1.15, 2, { cusped: true })), ...lights(ME, WING.b1 + 0.95, 0.13, 0.55, 1.25, 1),
    ...low.slice(1).flatMap(([s1, q1], i) => { const [s0, q0] = low[i]!, [, r0] = high[i]!, [, r1] = high[i + 1]!; return [MS.solid([[s0, q0], [s1, q1], [s1, r1 - 0.08], [s0, r0 - 0.08]], -0.4, 0.06, LIME), MS.solid([[s0, r0 - 0.12], [s1, r1 - 0.12], [s1, r1 + 0.02], [s0, r0 + 0.02]], -0.5, 0.17, WEATHER), ...nearOnly([MS.solid([[s0, q0 - 0.07], [s1, q1 - 0.07], [s1, q1 + 0.07], [s0, q0 + 0.07]], -0.05, 0.16, WEATHER)])]; }),
    ...smallDoor(GE, 5.1, 0.04, 0.95, 2.25),
    box(11.9, WING.b1 + 0.35, 12.35 + 0.4, WING.b1 + 0.75, 0.12, 0.95, '#a3a6a2'), ...nearOnly([MS.solid([[12.08, 0.3], [12.58, 0.3], [12.58, 0.8], [12.08, 0.8]], -1.96, -1.935, LEAD), ...[23, 24].map((a) => box(a - 0.025, WING.b1 - 0.6, a + 0.025, WING.b1 - 0.55, 5.2, 6.5, '#9c3a33')), ...[5.95, 6.45].map((y) => box(23, WING.b1 - 0.6, 24, WING.b1 - 0.55, y, y + 0.05, '#9c3a33'))]),
    box(24.4, 7.2, 27.9, 8.9, WING.deck, 5.9, METAL), ...nearOnly([15.5, 11.9, 6.8, 2.2].map((a) => box(a - 0.35, 8.3, a + 0.35, 9, WING.deck, 5.5, METAL))),
  ];
};

const crown = (F: Face, c: number, s0: number, s1: number, lime: string): RoofPart[] => {
  const n = 0.68, g = 0.26, deck = TOWER.deck;
  const side = (p: number, q: number, yp: number, yq: number): RoofPart[] => [F.solid([[p, deck - 0.4], [q, deck - 0.4], [q, yq], [p, yp]], -0.35, 0.02, STONE), rubble(F, [[Math.min(p, q), 0.05], [Math.max(p, q), 0.05]], deck - 0.4, Math.min(yp, yq) - 0.02), F.solid([[p, yp - 0.03], [q, yq - 0.03], [q, yq + 0.13], [p, yp + 0.13]], -0.45, 0.16, lime)];
  return [
    ...side(c - n - g, s0, 10.2, 9.98), ...side(c + n + g, s1, 10.2, 9.98),
    F.solid([[c - n, deck - 0.4], [c + n, deck - 0.4], [c + n, 10.22], [c, 10.5], [c - n, 10.22]], -0.35, 0.02, STONE), rubble(F, [[c - n, 0.05], [c + n, 0.05]], deck - 0.4, 10.2),
    ...[-1, 1].map((d) => F.solid([[c + d * (n + 0.06), 10.18], [c, 10.46], [c, 10.64], [c + d * (n + 0.06), 10.36]], -0.45, 0.17, lime)),
    ...nearOnly([-1, 1].flatMap((d) => [bar(F, Math.min(c + d * n, c + d * (n + g)), Math.max(c + d * n, c + d * (n + g)), deck - 0.1, deck + 0.05, 0.16, lime, -0.45), bar(F, c + d * (n + g / 2) - g / 2 - 0.1, c + d * (n + g / 2) + g / 2 + 0.1, deck - 0.24, deck - 0.1, 0.16, lime), ...[0, g].map((q) => bar(F, c + d * (n + q) - 0.05, c + d * (n + q) + 0.05, deck, 10.25, 0.16, lime, -0.4))])),
  ];
};
const tower = (): RoofPart[] => {
  const c = 24.75, deck = TOWER.deck, SILL = 0.6;
  const clasp = (F: Face, s: number, w: number): RoofPart[] => [clad(F, s, w, 0, 7.02, 0.36), ...setOff(F, s, w, 7, 0.2, 0.36, 0.5), clad(F, s, w, 7, 8.62, 0.2), ...setOff(F, s, w, 8.6, 0.02, 0.2, 0.55)];
  return [
    ...door(TN, c, SILL, 1.4, 2.54, 1.0, { lime: STREET, frame: 0.36 }),
    ...traceried(TN, c, 5.95, 1.06, 7.9, 0.88, 2, { transoms: [], heads: 7.8, lime: STREET, frame: 0.32, sillDrop: 0.3, bar: 0.11 }),
    bar(TN, c - 0.42, c + 0.42, 9.55, 10.2, 0.09, STREET), ...nearOnly([bar(TN, c - 0.24, c + 0.24, 9.62, 10.1, 0.15, SOOT), ...[-1, 1].map((d) => bar(TN, c + d * 0.33 - 0.06, c + d * 0.33 + 0.06, 9.6, 10.05, 0.13, SOOT))]),
    { ...TN.solid([[c - 0.1, 4], [c + 0.1, 4], [c + 0.15, 4.3], [c - 0.15, 4.3]], 0.12, 0.34, IRON), glass: '#d8c49a', bands: [{ from: TN.at3(c, 0.34, 4.04), to: TN.at3(c, 0.34, 4.27), width: 0.2 }] },
    ...nearOnly([bar(TN, c - 0.02, c + 0.02, 3.86, 4.1, 0.16, IRON), TN.solid([[c - 0.18, 4.3], [c + 0.18, 4.3], [c, 4.45]], 0.09, 0.37, IRON), bar(TN, 26.3, 26.88, 1.45, 2.2, 0.07, BRONZE), bar(TN, 26.36, 26.82, 1.52, 2.13, 0.085, '#55503f', 0), bar(TN, 23.3, 23.72, 2.05, 2.22, 0.07, BRONZE)]),
    ...crown(TN, c, TOWER.a0, TOWER.a1, STREET), ...crown(TS, 24.95, TOWER.a0, TOWER.a1, STREET),
    ...clasp(TE, TOWER.b0 + 0.42, 0.84), ...clasp(TW, TOWER.b0 + 0.42, 0.84),
    ...[[-9.1, -6.5], [-5.9, -3.3], [-2.7, 6]].flatMap(([s0, s1]) => [rubble(TE, [[s0!, 0.02], [s1!, 0.02]], deck - 0.05, 10.02), bar(TE, s0!, s1!, deck - 0.1, 10, -0.02, STONE, -0.35), bar(TE, s0!, s1!, 9.98, 10.13, 0.15, SOOT, -0.45)]),
    ...nearOnly([-6.2, -3].flatMap((s) => [bar(TE, s - 0.4, s + 0.4, deck - 0.42, deck - 0.26, 0.15, SOOT), ...[-1, 1].map((d) => bar(TE, s + d * 0.35 - 0.06, s + d * 0.35 + 0.06, deck - 0.3, 10.05, 0.15, SOOT))])),
    bar(TW, TOWER.b0, HALL.b0, deck - 0.1, 10, 0, STONE, -0.35), bar(TW, TOWER.b0, HALL.b0, 9.98, 10.13, 0.15, SOOT, -0.45),
    ...traceried(TS, 24.95, 5.95, 1.06, 7.9, 0.88, 2, { transoms: [], heads: 7.8, lime: JAMB, frame: 0.3, sillDrop: 0.25, bar: 0.11 }),
    box(23.6, -5.2, 25.4, -1.4, deck, 10.9, METAL), box(23.9, -1.4, 25.2, 3, deck, 10.6, PIPE), ...nearOnly([-4.6, -3.3, -2].map((b) => box(23.95, b - 0.4, 25.05, b + 0.4, 10.9, 10.95, LEAD))),
    box(23.95, TOWER.b0 - 0.3, 25.55, TOWER.b0 + 0.05, 0, SILL, GRANITE), box(23.45, TOWER.b0 - 0.85, 26.05, TOWER.b0 + 0.05, 0, 0.4, GRANITE), box(23.2, TOWER.b0 - 1.3, 26.4, TOWER.b0 + 0.05, 0, 0.2, GRANITE),
    ...nameBoard(),
  ];
};
const nameBoard = (): RoofPart[] => {
  const F = faceOf(ab(22.35, -10.4), ab(21.35, -10.4), ab(22, -9)), size = 0.125, line = (y: number, text: string): RoofPart[] => lettering(F, 0.12, y, size, text, '#3b4650', { bold: 0.2, t: 0.03, deep: 0.04 });
  return [box(21.35, -10.42, 22.35, -10.36, 0.7, 2.05, BOARD), ...[21.3, 22.36].map((a) => box(a - 0.04, -10.46, a + 0.04, -10.32, 0, 2.15, '#4a4240')), ...nearOnly([...line(1.58, 'BURWASH'), ...line(1.36, 'DINING'), ...line(1.14, 'HALL'), bar(F, 0.2, 0.3, 1.8, 1.95, 0.08, '#3b4650', 0), bar(F, 0.36, 0.95, 1.86, 1.9, 0.08, '#6b737a', 0), bar(F, 0.05, 1.05, 0.9, 0.94, 0.09, '#4a4240', 0)])];
};

const link = (): RoofPart[] => {
  const { string: y0, top: y1, a0, a1, b0 } = LINK, mid = (PASSAGE.a0 + PASSAGE.a1) / 2;
  const oriel = ([p, q]: readonly [number, number]): RoofPart[] => {
    const c = (p + q) / 2, F = wall([p, b0 - 0.42], [q, b0 - 0.42], [40, 0]);
    DULL.add(F);
    return [
      bar(LN, p, q, 4.4, y1, 0.42, STREET), bar(LN, p - 0.05, q + 0.05, y1 - 0.02, y1 + 0.14, 0.56, SOOT, -0.4),
      LN.solid([[p, 3.7], [q, 3.7], [q, 4.42], [p, 4.42]], -0.05, 0.42, STREET),
      ...nearOnly(range(4).flatMap((i) => { const w = (q - p - 0.3) / 4, m = p + 0.15 + (i + 0.5) * w; return [bar(LN, m - w / 2 + 0.03, m - w / 2 + 0.09, 3.78, 4.36, 0.46, STREET, 0.35), bar(LN, m + w / 2 - 0.09, m + w / 2 - 0.03, 3.78, 4.36, 0.46, STREET, 0.35), bar(LN, m - w / 2 + 0.03, m + w / 2 - 0.03, 4.28, 4.36, 0.46, STREET, 0.35), bar(LN, m - w / 2 + 0.03, m + w / 2 - 0.03, 3.76, 3.83, 0.46, STREET, 0.35), LN.solid([[m, 3.9], [m + 0.15, 4.06], [m, 4.22], [m - 0.15, 4.06]], 0.35, 0.47, SOOT)]; })),
      ...nearOnly([[3.58, 0.42], [3.44, 0.3], [3.3, 0.18]].map(([y, t], i) => bar(LN, p + 0.12 * i, q - 0.12 * i, y!, y! + 0.16, t!, STREET, -0.05))), bar(LN, p + 0.1, q - 0.1, 3.42, 3.72, 0.3, STREET, -0.05),
      ...lights(F, c, 4.95, q - p - 0.95, 1.8, 3, { lime: STREET }),
      ...nearOnly([bar(F, p - 0.04, q + 0.04, 4.42, 4.56, 0.1, worn(F)), bar(F, p - 0.04, q + 0.04, y0 - 0.07, y0 + 0.09, 0.1, worn(F)), ...[-1, 1].map((d) => { const s = c + d * ((q - p) / 2 - 0.12); return bar(F, s - 0.1, s + 0.1, 4.55, y0, 0.05, STREET, 0); })]),
    ];
  };
  const pilaster = (s: number): RoofPart[] => [clad(LN, s, 0.52, 0, 2.85, 0.3), ...setOff(LN, s, 0.52, 2.83, 0.05, 0.3, 0.45)];
  return [
    ...parapet(LN, a0, a1, y0, y1, STREET), ...parapet(LS, WING.a1, LINK.step, y0, y1, LIME), ...parapet(LE, b0, LINK.south, y0, y1, STREET),
    ...ORIELS.flatMap(oriel), ...pilaster((ORIELS[0][0] + ORIELS[0][1]) / 2), ...pilaster((ORIELS[1][0] + ORIELS[1][1]) / 2),
    ...[42.95, 36.75, 30.3].flatMap((s) => lights(LN, s, 4.95, 1, 1.8, 2, { lime: STREET })), ...lights(LN, 42.9, 1.1, 2.85, 1.75, 5, { lime: STREET, frame: 0.25 }),
    ...smallDoor(LN, 36.85, 0.04, 0.95, 2.2, STREET), ...smallDoor(LN, 30.05, 0.04, 0.95, 2.2, STREET),
    over(LN, PASSAGE, y0), over(LS, PASSAGE, y0), ...archway(LN, mid, PASSAGE.a1 - PASSAGE.a0, 1.85, 0.82, PASSAGE.clear, STREET), ...archway(LS, mid, PASSAGE.a1 - PASSAGE.a0, 1.85, 0.82, PASSAGE.clear, LIME),
    box(PASSAGE.a0, b0 + 0.45, PASSAGE.a1, LINK.b1 - 0.45, PASSAGE.clear - 0.03, PASSAGE.clear + 0.1, '#5a544b'),
    ...nearOnly([PASSAGE.a0 + 0.13, PASSAGE.a1 - 0.13].flatMap((a) => [...range(8).map((i) => box(a - 0.012, b0 + 0.55 + i * 0.15, a + 0.012, b0 + 0.574 + i * 0.15, 0.08, 1.75, IRON)), ...[0.12, 0.95, 1.6].map((y) => box(a - 0.015, b0 + 0.5, a + 0.015, b0 + 1.65, y, y + 0.04, IRON))])),
    ...lights(LS, mid, 4.95, 1.6, 1.8, 3), ...lights(LS, 35.65, 1.35, 0.42, 0.95, 1), ...string(LS, WING.a1, LINK.step, 4.05, 0.13, 0.1),
    ...[-3, 1].flatMap((s) => [...lights(LE, s, 4.95, 1, 1.8, 2, { lime: STREET }), ...lights(LE, s, 1.2, 1, 1.6, 2, { lime: STREET })]),
    box(36.7, -3.3, 41.7, -0.6, LINK.deck, 9.75, METAL), ...nearOnly([...range(8).map((i) => box(37.1 + Math.floor(i / 2) * 1.2, -3 + (i % 2) * 1.2, 38 + Math.floor(i / 2) * 1.2, -2.1 + (i % 2) * 1.2, 9.75, 9.82, LEAD)), ...range(4).map((i) => box(36.8 + i * 1.22, -3.35, 37.9 + i * 1.22, -3.29, 8.2, 9.55, LEAD))]), box(30.2, 0.4, 31.3, 1.5, LINK.deck, 8.5, METAL),
    ...nearOnly([[31.25, 2.5], [35.85, 2.9]].map(([s, y]) => bar(LN, s! - 0.08, s! + 0.08, y!, y! + 0.24, 0.24, IRON, 0))),
  ];
};

const west = (): RoofPart[] => {
  const { a0, a1, b0, b1, eaves, ridge } = WEST, mid = (b0 + b1) / 2, up = [6.42, 1.47] as const, low = [3.05, 1.78] as const, pc = (PORCH.a0 + PORCH.a1) / 2, DOOR = -19.95;
  const strip = (F: Face, s: number, lime: string): RoofPart[] => [clad(F, s, 0.55, 0, 3.32, 0.5), ...setOff(F, s, 0.55, 3.3, 0.24, 0.5, 0.45, lime), clad(F, s, 0.55, 3.3, 4.95, 0.24), ...setOff(F, s, 0.55, 4.93, 0.03, 0.24, 0.6, lime)];
  return [
    ...[-12.65, -15.4, -22.55, -25.35].flatMap((s) => lights(WN, s, up[0], 1.12, up[1], 2, { lime: STREET })), ...lights(WN, -18.85, 4.72, 1.08, 3.17, 2, { lime: STREET, transom: 6.48, frame: 0.24 }),
    ...[-12.7, -15.25].flatMap((s) => [...lights(WN, s, low[0], 1.62, low[1], 3, { lime: STREET, cusped: true }), ...lights(WN, s, 0.25, 1.55, 1.2, 3, { lime: STREET })]),
    ...[-18.15, -19.5].flatMap((s) => lights(WN, s, 1.72, 0.3, 0.86, 1, { lime: STREET })), ...strip(WN, -13.97, STREET), ...pipe(WN, -17.15, eaves - 0.3), ...pipe(WN, -27.2, eaves - 0.3),
    over(WN, PORCH, eaves), ...archway(WN, pc, PORCH.a1 - PORCH.a0, 2.05, 0.9, PORCH.clear, STREET), box(PORCH.a0, b0 + 0.45, PORCH.a1, PORCH.b1, PORCH.clear - 0.03, PORCH.clear + 0.1, '#5a544b'),
    box(PORCH.a0, b0 - 0.25, PORCH.a1, PORCH.b1 + 0.05, 0, 0.15, GRANITE), ...door(PB, pc, 0.15, 1.5, 2.45, 0.6, { lime: STREET, frame: 0.2 }), ...nearOnly([bar(WN, -21.95, -21.45, 1.55, 1.9, 0.07, IRON)]),
    ...[-25.8, -23, -18.95, -15.25, -12.5].flatMap((s) => lights(WS, s, up[0], 1.12, up[1], 2)), ...[-15.1, -12.55].flatMap((s) => lights(WS, s, low[0], 1.42, low[1], 3, { cusped: true })), ...lights(WS, -17.6, 3.1, 0.75, 1.2, 2, { cusped: true }),
    ...strip(WS, -13.85, LIME), ...pipe(WS, -16.35, eaves - 0.3), ...pipe(WS, a0 + 0.35, eaves - 0.3),
    WS.solid(gothic(-24.4, 0, 3.3, 3.0, 1.2, 4), -0.08, 0.05, LIME), WS.solid(gothic(-24.4, 1.05, 2.4, 3.05, 0.62, 4), -0.05, 0.07, BROWN), rubble(WS, [[-25.6, 0.08], [-23.2, 0.08]], 0, 0.84),
    bar(WS, -25.85, -22.95, 0.82, 1.06, 0.22, PIPE), ...nearOnly([...order(WS, -24.4, 2.4, 0, 3.05, 0.62, -0.02, 0.2, 0.3, LIME), ...ring(WS, -24.4, 3.3, 3.0, 1.2, 0.13, -0.05, 0.26, WEATHER), ...quoins(WS, -24.4, 3.3, 0, 3, LIME), ...[-25.4, -24.4, -23.4].map((s) => bar(WS, s - 0.13, s + 0.13, 0.8, 1.04, 0.32, IRON)), ...[1.7, 2.35, 3].map((y) => bar(WS, -25.5, -23.3, y, y + 0.03, 0.08, PLANK, 0)), bar(WS, -24.6, -24.2, 4.9, 5.1, 0.35, IRON)]),
    ...door(WS, DOOR, 0.9, 1.2, 2.3, 0.45, { frame: 0.28 }),
    WS.solid([[-21.35, 3.86], [-17.2, 3.86], [-17.2, 3.98], [-21.35, 3.98]], -0.05, 1.25, '#5c4139'), ...nearOnly([bar(WS, -21.35, -17.2, 3.8, 4.02, 1.3, '#4a332d', 1.2), ...[-21.2, -17.35].map((s) => bar(WS, s - 0.04, s + 0.04, 3.98, 4.5, 0.12, PIPE, 0))]),
    box(DOOR - 1.1, b1 - 0.05, DOOR + 1.1, b1 + 1.2, 0, 0.9, GRANITE), ...range(4).map((i) => box(DOOR - 0.95, b1 - 0.05, DOOR + 0.95, b1 + 1.5 + i * 0.3, 0, 0.72 - i * 0.18, GRANITE)),
    ...[-1, 1].flatMap((d) => { const a = DOOR + d * 1.02; return [
      { type: 'crystal', colour: IRON, corners: [a - 0.02, a + 0.02].flatMap((q) => [p3(q, b1 + 1.15, 1.76), p3(q, b1 + 1.15, 1.81), p3(q, b1 + 2.4, 0.95), p3(q, b1 + 2.4, 1)]) } as RoofPart, box(a - 0.02, b1 + 0.1, a + 0.02, b1 + 1.17, 1.76, 1.81, IRON),
      ...nearOnly([...range(6).map((i) => box(a - 0.015, b1 + 0.15 + i * 0.19, a + 0.015, b1 + 0.18 + i * 0.19, 0.9, 1.78, IRON)), box(a - 0.02, b1 + 2.36, a + 0.02, b1 + 2.4, 0, 0.98, IRON)])]; }),
    ...gable(WW, mid, (b1 - b0) / 2 - 0.05, eaves, ridge - eaves + 0.35, 0), ...lights(WW, 0.7, 8.75, 1.05, 1.35, 2),
    ...[-1.6, 3.3].flatMap((s) => [clad(WW, s, 0.95, 0, 4.72, 0.85), ...setOff(WW, s, 0.95, 4.7, 0.42, 0.85, 0.55), clad(WW, s, 0.95, 4.7, 6.12, 0.42), ...setOff(WW, s, 0.95, 6.1, 0.03, 0.42, 0.75)]),
    ...[-1, 1].flatMap((d) => [WW.solid([[mid + d * 6.38, eaves + 0.12], [mid, ridge + 0.42], [mid, ridge + 0.72], [mid + d * 6.38, eaves + 0.42]], -0.5, 0.14, SOOT), bar(WW, mid + d * 6.12 - 0.27, mid + d * 6.12 + 0.27, eaves - 0.25, eaves + 0.6, 0.14, STREET, -0.55)]),
    { type: 'gableRoof', outline: rect(a0 + 0.4, b0, a1, b1).map(([a, b]) => ab(a, b)), height: ridge - eaves, ridge: 'long', overhang: 0.22, gable: STONE, colour: SLATE, y: eaves },
    ...[WN, WS].flatMap((F) => nearOnly([bar(F, a0 + 0.45, a1, eaves - 0.2, eaves - 0.06, 0.3, PIPE)])),
    { type: 'scoreLines', colour: '#646a69', dir: 'courses', pitch: 0.17, width: 0.025, out: 0.02, faces: [
      [p3(a0 + 0.45, b1 + 0.15, eaves - 0.02), p3(a1 - 0.05, b1 + 0.15, eaves - 0.02), p3(a1 - 0.05, mid, ridge), p3(a0 + 0.45, mid, ridge)], [p3(a1 - 0.05, b0 - 0.15, eaves - 0.02), p3(a0 + 0.45, b0 - 0.15, eaves - 0.02), p3(a0 + 0.45, mid, ridge), p3(a1 - 0.05, mid, ridge)]] },
    ...ventilator(mid, ridge),
    ...[0.18, 1.35].map((y) => box(a0 - 0.02, b0 - 2.9, a0 + 0.02, b0 - 0.1, y, y + 0.05, IRON)), ...range(4).map((i) => box(a0 - 0.03, b0 - 0.15 - i * 0.9, a0 + 0.03, b0 - 0.09 - i * 0.9, 0, 1.6, IRON)), ...nearOnly(range(18).map((i) => box(a0 - 0.012, b0 - 0.3 - i * 0.15, a0 + 0.012, b0 - 0.276 - i * 0.15, 0.1, 1.5, IRON))),
  ];
};
const ventilator = (mid: number, ridge: number): RoofPart[] => {
  const p = -19.05, q = -17.1, r = 0.85, y1 = 14.45, sides = [[wall([p, mid - r], [q, mid - r], [-18, mid]), [p + 0.62, q - 0.62], 0.4], [wall([p, mid + r], [q, mid + r], [-18, mid]), [p + 0.62, q - 0.62], 0.4], [wall([p, mid - r], [p, mid + r], [-18, mid]), [mid - 0.5, mid, mid + 0.5], 0.3], [wall([q, mid - r], [q, mid + r], [-18, mid]), [mid - 0.5, mid, mid + 0.5], 0.3]] as const;
  return [
    box(p, mid - r, q, mid + r, ridge - 1, y1, LIME), box(p - 0.12, mid - r - 0.12, q + 0.12, mid + r + 0.12, y1, y1 + 0.13, WEATHER), box(p + 0.25, mid - r + 0.25, q - 0.25, mid + r - 0.25, y1 + 0.13, y1 + 0.3, PIPE),
    ...sides.flatMap(([F, at, w]) => [...at.map((s) => F.solid(gothic(s, y1 - 1.0, w, y1 - 0.42, 0.2, 2), -0.05, 0.03, VOID)), ...nearOnly([bar(F, at[0]! - 0.3, at[at.length - 1]! + 0.3, y1 - 1.13, y1 - 1.0, 0.13, WEATHER), ...at.flatMap((s) => order(F, s, w, y1 - 1, y1 - 0.42, 0.2, 0, 0.06, 0.08, LIME, 2))])]),
  ];
};

const FIELDS: readonly Field[] = [
  [HN, HALL.a0, HALL.a1, 0, 12.65], [HS, HALL.a0, SOUTH_BAY.a0, 0, 12.65], [HS, WING.a0, HALL.a1, WING.deck, 12.65], [HE, HALL.b0, HALL.b1, LINK.deck, 12.7], [HW, HALL.b0, HALL.b1, WEST.eaves, 12.7],
  [TN, TOWER.a0, TOWER.a1, 0, TOWER.deck], [TE, TOWER.b0, LINK.b0, 0, TOWER.deck], [TE, LINK.b0, WING.north, LINK.deck, TOWER.deck], [TE, WING.north, TOWER.b1, WING.deck, TOWER.deck], [TW, TOWER.b0, HALL.b0, 0, TOWER.deck], [TS, TOWER.a0, TOWER.a1, WING.deck, TOWER.deck],
  [WN, WEST.a0, WEST.a1, 0, WEST.eaves], [WS, WEST.a0, WEST.a1, 0, WEST.eaves], [WW, WEST.b0, WEST.b1, 0, WEST.eaves],
  [LN, LINK.a0, LINK.a1, 0, 7.2], [LS, WING.a1, LINK.step, 0, 7.2], [LE, LINK.b0, LINK.south, 0, 7.2],
  [GS, WING.a0, MIDDLE.a0, 0, 4.3], [GS, MIDDLE.a1, WING.pale, 0, 4.3], [GP, WING.pale, WING.a1, 0, 4.3, 'pale'], [GE, WING.north, WING.b1, 0, 4.3, 'pale'], [MS, MIDDLE.a0, MIDDLE.a1, 0, 4.5], [MW, WING.b1, MIDDLE.b1, 0, 4.4], [ME, WING.b1, MIDDLE.b1, 0, 4.4],
];
const solidParts = ([F, s0, s1, y0, y1, c]: Field): Field[] => {
  const cut = F === LN || F === LS ? [PASSAGE.a0, PASSAGE.a1, PASSAGE.clear] as const : F === WN ? [PORCH.a0, PORCH.a1, PORCH.clear] as const : undefined;
  return cut ? [[F, s0, cut[0], y0, y1, c], [F, cut[1], s1, y0, y1, c], [F, cut[0], cut[1], cut[2], y1, c, LIFTED]] : [[F, s0, s1, y0, y1, c]];
};
const stones = (): RoofPart[] => {
  const all = [...FIELDS.flatMap(solidParts), ...FRONTS].filter(([, s0, s1, y0, y1]) => s1 - s0 > 0.3 && y1 - y0 > 0.6);
  const quad = ([F, s0, s1, y0, y1, , t = 0]: Field): CrystalPoint[] => facing(F, [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t);
  const run = ([F, s0, s1, y0, y1, , t = 0]: Field): { left: LocalXZ; right: LocalXZ; y0: number; y1: number } => { const a = flat(F, s0, t), b = flat(F, s1, t), n = flat(F, s0, t + 1); return (b[0] - a[0]) * (n[1] - a[1]) - (b[1] - a[1]) * (n[0] - a[0]) > 0 ? { left: a, right: b, y0, y1 } : { left: b, right: a, y0, y1 }; };
  return [false, true].flatMap((pale): RoofPart[] => {
    const some = all.filter((f) => (f[5] === 'pale') === pale), bed = pale ? '#77725f' : '#4c4841';
    return [
      { type: 'scoreLines', colour: bed, dir: 'courses', pitch: 0.35, start: 0.13, width: pale ? 0.012 : 0.017, out: 0.013, faces: some.map(quad) },
      { type: 'scoreLines', colour: bed, dir: 'courses', pitch: 0.7, start: 0.26, width: pale ? 0.01 : 0.015, out: 0.013, faces: some.map(quad) },
      { type: 'brickRuns', faces: some.map(run), share: pale ? 0.07 : 0.11, colours: pale ? ['#827e70', '#8a8577', '#a39e90'] : ['#524e48', '#5a554d', '#7a7368', '#4d4a44', '#5e584e'], longest: 2, every: 2, out: 0.011 },
    ];
  });
};

const drawn: RoofPart[] = [...hall(), ...northBay(), ...southBay(), ...wing(), ...tower(), ...link(), ...west()];
const parts: RoofPart[] = [...drawn, ...stones()];

export default {
  osm: 'w15401956',
  name: 'Burwash Dining Hall',
  style: 'blank', wall: STONE, roof: '#8b877e', trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: JOINT,
  wallColours: [{ parts: [ab(26, 8)], walls: [ab(26, WING.b1), ab(WING.a1, 8)], minLength: 0.5, colour: PALE }],
  doors: [
    { wall: ab(24.75, TOWER.b0), width: 1.2, height: 2.6, shape: 'rect' },
    { wall: ab(30.05, LINK.b0), width: 0.8, height: 2, shape: 'rect' },
    { wall: ab(36.85, LINK.b0), width: 0.8, height: 2, shape: 'rect' },
  ],
  roofParts: [
    ...parts,
    { type: 'scoreLines', colour: LEAD, dir: 'courses', pitch: 0.27, width: 0.022, out: 0.062, faces: LEADED }, { type: 'scoreLines', colour: LEAD, dir: 'ribs', pitch: 0.18, width: 0.018, out: 0.062, faces: LEADED },
    { type: 'scoreLines', colour: PLANK, dir: 'ribs', pitch: 0.13, width: 0.025, out: 0.012, faces: PLANKED },
  ],
} satisfies BuildingProfile;
