import type { RoofPart } from '../../appearance/profile.ts';
import { at3, BAY, BLOCK, DOOR, DORMER, EAST, GABLE, RANGE, TOWER, WING, type UV } from './brennan-hall-plan.ts';
import {
  BAR, COPING, course, downpipe, FRAME, front, gable, GLASS, gutter, house, IRON, LOUVRE, Masonry, METAL, METAL_EDGE, METAL_SEAM, MOULD, quad, raised, range, SMOOTH, SMOOTH2, slab, STAINED, STEP, under, weather, WHITE, type Front, type Hole,
} from './brennan-hall-stone.ts';
import { arch, archRing, halfAt } from './emmanuel-college-stone.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const { hull } = house;

export function gothic(m: Masonry): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [];

  const hall = front([GABLE.e, RANGE.s], [WING.w, RANGE.s], GABLE.e, WING.w), open: Hole[] = [];
  for (const c of [-9.42, -5.6, -1.57, 2.4, 6.4]) {
    open.push(...[-0.73, 0.73].map((d) => m.lancet(hall, c + d, 0.62, 6, 9.2)), m.row(hall, [-0.92, 0, 0.92].map((d) => c + d), 0.58, 2.2, 3.92));
  }
  m.stone(hall, GABLE.e, WING.w, 0, RANGE.eaves - 0.1, open);
  const west = front([RANGE.w, RANGE.west], [GABLE.w, RANGE.west], RANGE.w, GABLE.w);
  m.stone(west, RANGE.w, GABLE.w, 0, RANGE.eaves - 0.1, [[2.2, 4], [5.3, 7.05], [8.5, 9.65]].map(([a, b]) => m.row(west, [-20.4], 0.72, a!, b!)));
  m.add(slab(west, -19.95, -19.8, 8.95, 9.2, 0.2, WHITE), slab(west, -20.62, -20.22, 8.55, 8.85, 0.28, '#cfd0cb'));

  const end = front([RANGE.w, RANGE.n], [RANGE.w, RANGE.west], RANGE.n, RANGE.west), mid = 18.4;
  parts.push(...gable(end, RANGE.n, RANGE.west, RANGE.eaves, 11.3, 17.55, mid));
  const ends = [m.row(end, [14.9, 15.75], 0.62, 5.3, 7.05), m.row(end, [21.1, 21.95], 0.62, 5.3, 7.05), m.row(end, [14.9, 15.75], 0.62, 8.5, 9.65), m.row(end, [21.1, 21.95], 0.62, 8.5, 9.65), m.row(end, [17.95, 18.85], 0.6, 11.6, 12.8), m.row(end, [21.1, 21.95], 0.62, 2.2, 3.9)];
  m.stone(end, RANGE.n, RANGE.west, 0, 17.3, ends, { within: under(0, end.F.length, 11.3, 17.55, end.q(mid)), stain: 0.1 });

  const cross = front([GABLE.w, GABLE.s], [GABLE.e, GABLE.s], GABLE.w, GABLE.e);
  parts.push(...gable(cross, GABLE.w, GABLE.e, RANGE.eaves, GABLE.foot, GABLE.peak, GABLE.u));
  parts.push(hull(STAINED, ...([[GABLE.w + 0.02, 22.3], [GABLE.e - 0.02, 22.3], [GABLE.e - 0.02, 25.06], [GABLE.w + 0.02, 25.06]] as const).flatMap(([u, v]) => [[u, v, RANGE.eaves - 0.2], [u, v, 11.72]] as const)));
  const five = m.row(cross, [-17.1, -16.24, -15.36, -14.48, -13.6], 0.58, 10.85, 12.05), bay: Hole = { x0: BAY.w, x1: BAY.e, y0: 0, y1: 10.2 };
  m.stone(cross, GABLE.w, GABLE.e, 0, 17, [five, bay], { within: under(0, cross.F.length, GABLE.foot, GABLE.peak, cross.q(GABLE.u)), stain: 0.1, rough: 0.6 });
  near.push(weather(cross, GABLE.w, BAY.w, 9.82, 10.05, 0.16, MOULD), weather(cross, BAY.e, GABLE.e, 9.82, 10.05, 0.16, MOULD));
  const x = GABLE.u, v = GABLE.s - 0.2, top = GABLE.peak + 0.15, stick = (u0: number, u1: number, y0: number, y1: number, d = 0.055): RoofPart => hull(COPING, ...([[u0, v - d], [u1, v - d], [u1, v + d], [u0, v + d]] as const).flatMap(([u, w]) => [[u, w, y0], [u, w, y1]] as const));
  parts.push(stick(x - 0.17, x + 0.17, top - 0.1, top + 0.22, 0.17), stick(x - 0.055, x + 0.055, top + 0.2, top + 1.15), stick(x - 0.3, x + 0.3, top + 0.7, top + 0.81));
  near.push(...[-0.3, 0.3].map((d) => stick(x + d - 0.045, x + d + 0.045, top + 0.66, top + 0.85)), stick(x - 0.09, x + 0.09, top + 1.07, top + 1.18));

  const line: UV[] = [[BAY.w, GABLE.s], [BAY.fw, BAY.f], [BAY.fe, BAY.f], [BAY.e, GABLE.s]];
  const [cw, cf, ce] = [front(line[0]!, line[1]!), front(line[1]!, line[2]!, BAY.fw, BAY.fe), front(line[2]!, line[3]!)] as [Front, Front, Front];
  parts.push(course(line, 5.68, 9.12, 0.05, SMOOTH, { depth: 0.3 }), course(line, 9.45, BAY.top - 0.1, 0.03, SMOOTH, { depth: 0.4 }));
  parts.push(course(line, 5.5, 5.72, 0.15, MOULD, { depth: 0.3 }), course(line, 9.1, 9.3, 0.17, MOULD, { depth: 0.3 }), course(line, 9.28, 9.5, 0.08, SMOOTH2, { depth: 0.3 }), course(line, BAY.top - 0.12, BAY.top + 0.03, 0.09, COPING, { depth: 0.52 }));
  for (const [W, xs] of [[cw, [0.5, 1.15]], [cf, [-16.18, -15.55, -14.92, -14.29]], [ce, [0.5, 1.15]]] as const) {
    const F = raised(W, 0.05);
    for (const s of xs) for (const [a, b] of [[6.03, 8], [8.26, 8.88]] as const) {
      m.pane(F, s, 0.5, a, b);
      m.add(...[-1, 1].map((k) => slab(F, s + k * 0.215 - 0.035, s + k * 0.215 + 0.035, a, b, 0.05, FRAME, 0)));
    }
    const lo = xs[0]! - 0.25, hi = xs[xs.length - 1]! + 0.25;
    m.add(
      slab(F, lo - 0.13, lo, 5.98, 8.95, 0.13, SMOOTH2), slab(F, hi, hi + 0.13, 5.98, 8.95, 0.13, SMOOTH2), ...xs.slice(1).map((s, i) => slab(F, xs[i]! + 0.25, s - 0.25, 5.98, 8.95, 0.13, SMOOTH2)),
      slab(F, lo - 0.13, hi + 0.13, 8.02, 8.24, 0.13, SMOOTH2), slab(F, lo - 0.13, hi + 0.13, 8.9, 9.1, 0.13, SMOOTH2), weather(F, lo - 0.13, hi + 0.13, 5.72, 6.05, 0.16, SMOOTH2),
      ...[8, 8.88].map((y) => slab(F, lo, hi, y - 0.05, y, 0.06, '#5d584f', 0.02)),
    );
    for (const s of xs) this3(m, F, s, 0.5, 6.03, 8), this3(m, F, s, 0.5, 8.26, 8.88);
    m.jointed(F, W.a, W.b, 5.75, 9.05, 0);
  }
  near.push(...[-15.95, -14.35].flatMap((u) => [slab(cf, u - 0.07, u + 0.07, 9.5, 10.18, 0.16, MOULD), slab(cf, u - 0.12, u + 0.12, 9.92, 10.2, 0.2, COPING), hull(MOULD, [u - 0.06, BAY.f + 0.05, 9.52], [u + 0.06, BAY.f + 0.05, 9.52], [u - 0.05, BAY.f + 0.34, 9.56], [u + 0.05, BAY.f + 0.34, 9.56], [u - 0.06, BAY.f + 0.05, 9.72], [u + 0.06, BAY.f + 0.05, 9.72], [u, BAY.f + 0.3, 9.68])]));
  for (const W of [cw, ce]) m.stone(W, 0, W.b, 0, 5.45, [m.row(W, [0.86], 0.62, 2.25, 3.45)], { rough: 0.4 });
  m.stone(cf, BAY.fw, BAY.fe, 0, 5.45, [{ x0: DOOR.u - 1.25, x1: DOOR.u + 1.25, y0: 0, y1: 4.2 }, { x0: -15.95, x1: -14.45, y0: 4.2, y1: 5.6 }], { rough: 0.8 });
  door(cf, near, parts);
  crest(cf, near);
  {
    const u = -14.62, a = at3(u, BAY.f + 0.1, 5.85), b = at3(u + 0.55, BAY.f + 1.95, 7.55), p = (t: number, y = 0): readonly [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t];
    const rod: RoofPart = { type: 'crystal', colour: '#c4c6c4', corners: [0, 1].flatMap((t) => { const q = p(t); return [[-0.028, 0, 0], [0.028, 0, 0], [0, -0.028, 0.02], [0, 0.028, -0.02]].map(([dx, dy, dz]) => [q[0] + dx!, q[1] + dy!, q[2] + dz!] as const); }) };
    const flag = (t0: number, t1: number, y0: number, y1: number, d: number, colour: string): RoofPart => { const [q, r] = [p(t0), p(t1)]; return { type: 'crystal', colour, corners: [-d, d].flatMap((k) => [[q[0] + k, q[1] + y0, q[2]], [r[0] + k, r[1] + y0, r[2]], [r[0] + k, r[1] + y1, r[2]], [q[0] + k, q[1] + y1, q[2]]] as const) }; };
    near.push(slab(cf, u - 0.09, u + 0.09, 5.55, 6, 0.1, '#c4c6c4'), rod, flag(0.36, 0.93, -1.15, -0.02, 0.008, '#2f5fae'), flag(0.4, 0.62, -1.1, -0.06, 0.014, '#e0b52f'), flag(0.7, 0.9, -0.55, -0.35, 0.014, '#e0b52f'), flag(0.66, 0.88, -0.98, -0.82, 0.014, '#e0b52f'), flag(0.47, 0.56, -0.8, -0.55, 0.02, '#2f5fae'));
    const q = p(1); near.push({ type: 'crystal', colour: '#cfd1cf', corners: [[0.06, 0, 0], [-0.06, 0, 0], [0, 0.06, 0], [0, -0.06, 0], [0, 0, 0.06], [0, 0, -0.06]].map(([dx, dy, dz]) => [q[0] + dx!, q[1] + dy!, q[2] + dz!] as const) });
  }

  const inner = front([WING.w, WING.n], [WING.w, WING.s], WING.n, WING.s);
  m.stone(inner, RANGE.s, WING.s, 0, WING.eaves - 0.1, [[2.5, 3.9], [5.5, 7.2], [8.95, 10.4]].map(([a, b]) => m.row(inner, [25.9], 0.66, a!, b!)));
  const south = front([WING.w, WING.s], [WING.e, WING.s], WING.w, WING.e);
  parts.push(...gable(south, WING.w, WING.e, WING.eaves, 12.15, 17.6));
  const lights = [
    ...[[11.15, 12.03], [13.98, 14.86]].flatMap((xs) => [m.row(south, xs, 0.62, 2.2, 3.5), m.row(south, xs, 0.62, 5.1, 6.85), m.row(south, xs, 0.62, 8.65, 10.25)]), m.row(south, [11.85, 12.78, 13.71], 0.66, 11.55, 12.85),
  ];
  m.stone(south, WING.w, WING.e, 0, 17.3, lights, { within: under(0, south.F.length, 12.15, 17.6), rough: 0.65, stain: 0.1 });
  const east = front([WING.e, WING.s], [WING.e, WING.n], WING.s, WING.n);
  const rows = [[1.95, 3.3], [5.12, 6.87], [8.74, 10.23]] as const, holes = rows.flatMap(([a, b]) => [m.row(east, [25.93, 25.07], 0.62, a, b), m.row(east, [22.3], 0.62, a, b), m.row(east, [19.55, 18.7], 0.62, a, b)]);
  const attic = m.row(east, [19.55, 18.72], 0.62, 11.52, 12.75);
  m.stone(east, WING.s, TOWER.s, 0, WING.eaves - 0.1, holes, { stain: 0.8 }); m.stone(east, DORMER.s, DORMER.n, WING.eaves, DORMER.top - 0.1, [attic], { rough: 0.2 });
  near.push(...downpipe(east, 23.75, 0, 7.1, IRON), slab(east, 24.1, 23.9, 3.55, 3.8, 0.25, IRON));

  const tower = front([TOWER.e, TOWER.s], [TOWER.e, TOWER.n], TOWER.s, TOWER.n), slits = [[11, 12.35], [8.25, 9.4], [5.3, 6.5]].map(([a, b]) => m.row(tower, [15.55], 0.44, a!, b!, { sash: false }));
  m.stone(tower, TOWER.s, TOWER.n, 0, 13.3, [...slits, { x0: EAST.v - 1.55, x1: EAST.v + 1.55, y0: 0, y1: 3.75 }], { stain: 0.1 });
  const ts = front([TOWER.w, TOWER.s], [TOWER.e, TOWER.s], TOWER.w, TOWER.e), tn = front([TOWER.e, TOWER.n], [TOWER.w, TOWER.n], TOWER.e, TOWER.w), tw = front([TOWER.w, TOWER.n], [TOWER.w, TOWER.s], TOWER.n, TOWER.s);
  const notch = m.row(ts, [15.6], 0.5, 12.05, 13.15, { sash: false });
  m.stone(ts, WING.e, TOWER.e, 0, 13.3, [], { stain: 0.1 }); m.stone(ts, TOWER.w, WING.e, 13, 13.3, [notch]);
  const ringed: UV[] = [[TOWER.e, TOWER.n], [TOWER.w, TOWER.n], [TOWER.w, TOWER.s], [TOWER.e, TOWER.s], [TOWER.e, TOWER.n]].map(([a, b]) => [a!, b!] as const);
  parts.push(course(ringed, 13.4, 13.6, 0.1, MOULD, { depth: 0.2 }), course(ringed, 13.6, 14.8, 0.02, STAINED, { stone: true, depth: 0.42 }));
  for (const W of [tower, ts, tn, tw]) {
    const l = W.b - W.a, n = Math.abs(l) > 5 ? 3 : 2, g = 0.32 * Math.sign(l), w = (l - (n - 1) * g) / n;
    parts.push(...range(n).flatMap((i) => { const a = W.a + i * (w + g); near.push(slab(W, a - 0.02, a + w + 0.02, 15.18, TOWER.top + 0.02, 0.07, COPING, -0.45)); return [slab(W, a, a + w, 14.8, 15.2, 0.02, STAINED, -0.4)]; }));
  }
  eastDoor(tower, near, parts);

  const block = front([BLOCK.e, BLOCK.s], [BLOCK.e, BLOCK.n], BLOCK.s, BLOCK.n), four = [10.87, 6.8, 2.75, -1.18], W = 0.98, high = [9.95, 12.95] as const;
  const doors = [m.row(block, [10.72, 10], 0.6, 2.05, 3.5), m.row(block, [7.3, 6.5, 5.7], 0.6, 2.05, 3.5), m.row(block, [3.5, 2.7, 1.9], 0.6, 2.05, 3.5), m.row(block, [-0.68, -1.4], 0.6, 2.05, 3.5)];
  const second = four.map((c) => m.row(block, [c + 0.37, c - 0.37], 0.6, 4.78, 6.48));
  m.stone(block, BLOCK.s, BLOCK.n, 0, BLOCK.hem, [...doors, ...second], { stain: 0.35 });
  const metal = (F: Front, a: number, b: number, y0: number, y1: number, out = 0.1): void => { parts.push(slab(F, a, b, y0, y1, out, METAL)); seams.push(quad(F, a, b, y0, y1, out)); };
  const seams: ReturnType<typeof quad>[] = [];
  metal(block, BLOCK.s, BLOCK.n, high[1] + 0.12, BLOCK.top);
  const strips = [BLOCK.s, ...four.flatMap((c) => [c + W, c - W]), BLOCK.n];
  for (let i = 0; i < strips.length; i += 2) if (Math.abs(strips[i]! - strips[i + 1]!) > 0.1) metal(block, strips[i]!, strips[i + 1]!, BLOCK.hem, high[1] + 0.13);
  for (const c of four) {
    parts.push(slab(block, c + W, c - W, high[0], high[1] + 0.12, 0.02, SMOOTH), slab(block, c + W - 0.17, c - W + 0.17, high[0], high[1], 0.03, LOUVRE));
    near.push(...range(20).map((i) => weather(block, c + W - 0.16, c - W + 0.16, high[0] + 0.03 + i * 0.148, high[0] + 0.15 + i * 0.148, 0.07, i % 2 ? '#6a675e' : '#625f57', 0.03)));
    near.push(slab(block, c + W, c + W - 0.17, high[0] - 0.02, high[1], 0.13, SMOOTH), slab(block, c - W, c - W + 0.17, high[0] - 0.02, high[1], 0.13, SMOOTH), slab(block, c + W, c - W, high[1], high[1] + 0.14, 0.13, SMOOTH));
    near.push(weather(block, c + W + 0.03, c - W - 0.03, high[0] - 0.2, high[0] + 0.02, 0.18, SMOOTH));
  }
  const north = front([BLOCK.e, BLOCK.n], [BLOCK.w, BLOCK.n], BLOCK.e, BLOCK.w), back = front([BLOCK.w, BLOCK.n], [BLOCK.w, BLOCK.ext.n], BLOCK.n, BLOCK.ext.n);
  const extW = front([BLOCK.ext.w, BLOCK.ext.n], [BLOCK.ext.w, WING.n], BLOCK.ext.n, WING.n), extN = front([BLOCK.w, BLOCK.ext.n], [BLOCK.ext.w, BLOCK.ext.n], BLOCK.w, BLOCK.ext.w);
  metal(north, BLOCK.e, BLOCK.w, BLOCK.hem, BLOCK.top); metal(back, BLOCK.n, BLOCK.ext.n, 7.5, BLOCK.top); metal(extN, BLOCK.w, BLOCK.ext.w, 6.6, BLOCK.top - 0.2); metal(extW, BLOCK.ext.n, WING.n, 6.6, BLOCK.top - 0.2);
  parts.push({ type: 'scoreLines', faces: seams, dir: 'ribs', pitch: 0.46, width: 0.035, out: 0.035, colour: METAL_SEAM });
  parts.push(course([[BLOCK.w, BLOCK.s - 0.2], [BLOCK.w, BLOCK.n], [BLOCK.e, BLOCK.n], [BLOCK.e, BLOCK.s]].reverse().map(([a, b]) => [a!, b!] as const), BLOCK.top - 0.12, BLOCK.top + 0.03, 0.15, METAL_EDGE, { depth: 0.4 }));
  near.push(...[8.75, 4.55, 0.6, -2.6].flatMap((s) => [slab(block, s - 0.13, s + 0.13, 3.72, 3.95, 0.24, IRON, 0.06)]));

  parts.push(...gutter([GABLE.e, RANGE.s], [WING.w, RANGE.s], 10.14, [0, 1]), ...gutter([RANGE.w + 0.1, RANGE.west], [GABLE.w, RANGE.west], 10.14, [0, 1]), ...gutter([RANGE.w + 0.1, RANGE.n], [BLOCK.ext.w, RANGE.n], 10.14, [0, -1]));
  parts.push(...gutter([WING.w, RANGE.s + 0.3], [WING.w, WING.s - 0.4], 11.24, [-1, 0]), ...gutter([WING.e, WING.s - 0.4], [WING.e, DORMER.s], 11.24, [1, 0]), ...gutter([WING.e, DORMER.n], [WING.e, TOWER.s], 11.24, [1, 0]));
  near.push(...downpipe(west, GABLE.w - 0.15, 0, 10.05), ...downpipe(hall, GABLE.e + 0.14, 0, 10.05), ...downpipe(hall, WING.w - 0.16, 0, 10.05), ...downpipe(east, TOWER.s + 0.25, 0, 11.1), ...downpipe(east, WING.s - 0.25, 0, 11.1));
  return [...parts, ...nearOnly(near)];
}
const this3 = (m: Masonry, F: Front, s: number, w: number, a: number, b: number): void => { m.add(...[-1, 1].map((k) => slab(F, s + (k * w) / 6 - 0.013, s + (k * w) / 6 + 0.013, a, b, 0.045, BAR, 0.02)), ...range(Math.round((b - a) / 0.3) - 1).map((i) => slab(F, s - w / 2, s + w / 2, a + (i + 1) * 0.3, a + (i + 1) * 0.3 + 0.02, 0.045, BAR, 0.02))); };

function door(W: Front, near: RoofPart[], parts: RoofPart[]): void {
  const F = W.F, s = W.q(DOOR.u), { half, spring, sill, apex } = DOOR, rise = apex - spring, leaf = arch(s, half, spring, rise, 0, 6), whole = [...leaf, [s + half, sill], [s - half, sill]] as [number, number][];
  parts.push({ ...F.solid(whole, -0.05, -0.02, '#3b342c'), glass: GLASS, bands: [{ from: F.at3(s, 0, sill + 0.06), to: F.at3(s, 0, apex), width: 2 * half - 0.04 }] });
  near.push(...archRing(F, s, half + 0.3, spring, rise + 0.33, 0.13, -0.05, 0.2, COPING, 6), ...archRing(F, s, half, spring, rise, 0.33, -0.05, 0.09, SMOOTH2, 6), slab(W, DOOR.u - half - 0.33, DOOR.u - half, sill - 0.05, spring, 0.09, SMOOTH2), slab(W, DOOR.u + half, DOOR.u + half + 0.33, sill - 0.05, spring, 0.09, SMOOTH2));
  near.push(
    ...archRing(F, s, half + 0.02, spring, rise, 0.09, 0, 0.13, SMOOTH, 6), ...archRing(F, s, half + 0.17, spring, rise + 0.18, 0.07, 0, 0.14, SMOOTH, 6), ...[-1, 1].flatMap((k) => [half + 0.065, half + 0.205].map((d) => slab(W, DOOR.u + k * d - 0.04, DOOR.u + k * d + 0.04, sill, spring, 0.14, SMOOTH))),
    ...[-1, 1].flatMap((k) => [slab(W, DOOR.u + k * (half + 0.42) - 0.14, DOOR.u + k * (half + 0.42) + 0.14, spring - 0.22, spring + 0.03, 0.23, COPING), slab(W, DOOR.u + k * (half + 0.55) - 0.07, DOOR.u + k * (half + 0.55) + 0.07, spring - 0.75, spring - 0.45, 0.28, IRON, 0.12), slab(W, DOOR.u + k * (half + 0.55) - 0.1, DOOR.u + k * (half + 0.55) + 0.1, spring - 0.45, spring - 0.4, 0.31, IRON, 0.09)]),
    ...archRing(F, s, half - 0.09, spring, rise - 0.1, 0.09, 0, 0.075, WHITE, 6), ...[-1, 1].flatMap((k) => [slab(W, DOOR.u + k * (half - 0.045) - 0.045, DOOR.u + k * (half - 0.045) + 0.045, sill, spring, 0.075, WHITE, 0), slab(W, DOOR.u + k * 0.05 - 0.045, DOOR.u + k * 0.05 + 0.045, sill, apex - 0.12, 0.08, WHITE, 0), slab(W, DOOR.u + k * 0.13 - 0.02, DOOR.u + k * 0.13 + 0.02, sill + 0.8, sill + 1.25, 0.15, '#8e9090', 0.08)]),
    ...[[sill, sill + 0.18], [sill + 0.82, sill + 0.9], [spring, spring + 0.07]].map(([a, b]) => slab(W, DOOR.u - halfAt(b!, half - 0.05, spring, rise), DOOR.u + halfAt(b!, half - 0.05, spring, rise), a!, b!, 0.075, WHITE, 0)),
    ...[-1, 1].map((k) => slab(W, DOOR.u + k * 0.38 - 0.24, DOOR.u + k * 0.38 + 0.24, sill + 0.35, sill + 0.62, 0.07, '#2f57a8', 0)), slab(W, DOOR.u - 0.55, DOOR.u - 0.3, sill + 0.95, sill + 1.3, 0.07, WHITE, 0),
  );
}
function crest(W: Front, near: RoofPart[]): void {
  const F = W.F, x = -15.2, y = 5.02, gold = '#c9a24a', blue = '#5f8fc0', white = '#e4e2da', s = W.q(x);
  const disc = (r: number, t0: number, t1: number, colour: string, c = s, v = y, k = 14): RoofPart => F.solid(range(k).map((i) => [c + r * Math.cos((i * 2 * Math.PI) / k), v + r * Math.sin((i * 2 * Math.PI) / k)] as const), t0, t1, colour);
  const at = (a: number, b: number, c: number, d: number, t: number, colour: string): RoofPart => F.solid([[s + a, y + c], [s + b, y + c], [s + b, y + d], [s + a, y + d]], 0.06, t, colour);
  near.push(slab(W, -15.8, -14.6, 4.33, 5.5, 0.09, SMOOTH2), slab(W, -15.72, -14.68, 4.41, 5.44, 0.1, SMOOTH));
  near.push(disc(0.39, 0.05, 0.14, gold), disc(0.37, 0.05, 0.15, blue), disc(0.285, 0.05, 0.158, gold), disc(0.265, 0.05, 0.165, '#3f6fa5'));
  near.push(...range(24).filter((i) => i % 12 > 0).map((i) => { const a = (i * Math.PI) / 12, p = (r: number, d: number): [number, number] => [s + r * Math.sin(a + d), y + r * Math.cos(a + d)]; return F.solid([p(0.3, -0.05), p(0.355, -0.05), p(0.355, 0.04), p(0.3, 0.04)], 0.1, 0.156, white); }));
  near.push(F.solid([[s - 0.21, y + 0.18], [s + 0.21, y + 0.18], [s + 0.21, y - 0.05], [s, y - 0.25], [s - 0.21, y - 0.05]], 0.1, 0.175, white), at(0.005, 0.2, 0.0, 0.17, 0.18, blue), F.solid([[s - 0.2, y - 0.005], [s - 0.005, y - 0.005], [s - 0.005, y - 0.235], [s - 0.2, y - 0.05]], 0.1, 0.18, blue));
  near.push(at(-0.115, -0.085, 0.03, 0.16, 0.19, blue), at(-0.15, -0.05, 0.09, 0.12, 0.19, blue), at(0.03, 0.095, 0.04, 0.13, 0.19, white), at(0.105, 0.17, 0.04, 0.13, 0.19, white), disc(0.06, 0.1, 0.19, gold, s - 0.09, y - 0.09, 8), disc(0.035, 0.1, 0.195, blue, s - 0.09, y - 0.09, 8), disc(0.055, 0.1, 0.19, '#3f7a45', s + 0.09, y - 0.06, 7), at(0.08, 0.1, -0.17, -0.1, 0.19, '#6b4a2e'));
  near.push(...[-1, 1].map((k) => F.solid([[s, y + 0.4], [s + k * 0.24, y + 0.53], [s + k * 0.2, y + 0.42], [s + k * 0.06, y + 0.34]], 0.06, 0.17, gold)), at(-0.015, 0.015, 0.2, 0.5, 0.18, gold));
  const size = 0.125, text = 'BRENNAN HALL';
  near.push(...lettering(F, s - textWidth(text, size) / 2, 4.44, size, text, gold, { bold: 0.24, t: 0.05, deep: 0.075 }));
}
function eastDoor(W: Front, near: RoofPart[], parts: RoofPart[]): void {
  const F = W.F, s = W.q(EAST.v), { half, spring, sill, apex } = EAST, rise = apex - spring, whole = [...arch(s, half, spring, rise, 0, 6), [s + half, sill], [s - half, sill]] as [number, number][];
  parts.push({ ...F.solid(whole, -0.05, -0.02, '#3b342c'), glass: GLASS, bands: [{ from: F.at3(s, 0, sill + 0.05), to: F.at3(s, 0, apex), width: 2 * half - 0.04 }] });
  near.push(...archRing(F, s, half + 0.26, spring, rise + 0.28, 0.13, -0.05, 0.2, COPING, 6), ...archRing(F, s, half, spring, rise, 0.28, -0.05, 0.09, SMOOTH2, 6), ...[-1, 1].flatMap((k) => [slab(W, EAST.v + k * half, EAST.v + k * (half + 0.28), 0, spring, 0.09, SMOOTH2), slab(W, EAST.v + k * (half + 0.24), EAST.v + k * (half + 0.4), 0, spring - 0.2, 0.17, SMOOTH)]));
  near.push(
    ...archRing(F, s, half + 0.08, spring, rise + 0.08, 0.08, 0, 0.14, SMOOTH, 6), ...[-1, 1].map((k) => slab(W, EAST.v + k * (half + 0.12) - 0.04, EAST.v + k * (half + 0.12) + 0.04, 0, spring, 0.14, SMOOTH)),
    ...archRing(F, s, half - 0.1, spring, rise - 0.11, 0.1, 0, 0.07, WHITE, 6), ...[-1, 1].flatMap((k) => [slab(W, EAST.v + k * (half - 0.05) - 0.05, EAST.v + k * (half - 0.05) + 0.05, sill, spring, 0.07, WHITE, 0), slab(W, EAST.v + k * 0.05 - 0.04, EAST.v + k * 0.05 + 0.04, sill, apex - 0.1, 0.075, WHITE, 0), slab(W, EAST.v + k * 0.13 - 0.02, EAST.v + k * 0.13 + 0.02, sill + 0.85, sill + 1.25, 0.14, '#8e9090', 0.07)]),
    ...[sill + 0.1, sill + 0.78, sill + 1.42, spring + 0.5].map((y) => slab(W, EAST.v - halfAt(y, half - 0.04, spring, rise), EAST.v + halfAt(y, half - 0.04, spring, rise), y - 0.05, y + 0.05, 0.07, WHITE, 0)),
    slab(W, EAST.v - 1.75, EAST.v - 1.35, 1.25, 1.75, 0.05, WHITE), ...[-1, 1].map((k) => slab(W, EAST.v + k * 1.55 - 0.1, EAST.v + k * 1.55 + 0.1, 3.1, 3.3, 0.25, IRON)),
  );
  parts.push(house.slab(TOWER.e - 0.03, EAST.v - 1.4, TOWER.e + 0.85, EAST.v + 1.4, 0, EAST.sill, STEP));
}
