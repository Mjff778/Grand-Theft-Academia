import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { ARM, BACK, BAND, BLOCK, COOLER, COURT_CORNER, DEEP, DOCK, HALL, KERB, LOW, OUTSIDE, PLANT, PLANT_RING, RANGE, ROOF, RUNGS, TOP, turn, UNDER, type UV } from './brennan-hall-plan.ts';
import {
  AGGREGATE, centre, CONCRETE, course, dice, front, GLASS, HALL_COPPER, HALL_SEAM, house, IRON, JOINT, Masonry, METAL, METAL_EDGE, METAL_SEAM, PAVING, quad, raised, range, ROOFING, ROOFING_RED, SEAM, slab, WALL, weather, WHITE, type Front,
} from './brennan-hall-stone.ts';
import { nearOnly } from './near-only.ts';

const SILL = 3.4, HEAD = 6.8, PITCH = 0.95, OPEN = 0.48, AMBER = ['#6d4a20', '#80602f', '#5c4526', '#8a6a35'];
const NAME: Record<string, { w: number; strokes: readonly (readonly [number, number, number, number])[] }> = {
  B: { w: 0.48, strokes: [[0, 0, 0, 1], [0, 0, 0.42, 0.03], [0, 0.52, 0.4, 0.52], [0, 1, 0.4, 0.97], [0.46, 0.08, 0.46, 0.45], [0.43, 0.58, 0.43, 0.92]] },
  H: { w: 0.5, strokes: [[0, 0, 0, 1], [0.5, 0, 0.5, 1], [0, 0.52, 0.5, 0.52]] },
  l: { w: 0.02, strokes: [[0, 0, 0, 1]] },
  r: { w: 0.24, strokes: [[0, 0, 0, 0.7], [0, 0.56, 0.26, 0.7]] },
  n: { w: 0.4, strokes: [[0, 0, 0, 0.7], [0, 0.62, 0.32, 0.7], [0.4, 0, 0.4, 0.62]] },
  e: { w: 0.4, strokes: [[0, 0.1, 0, 0.6], [0.05, 0.7, 0.35, 0.7], [0.4, 0.38, 0.4, 0.62], [0, 0.36, 0.4, 0.36], [0.05, 0, 0.4, 0.03]] },
  a: { w: 0.4, strokes: [[0.04, 0.68, 0.34, 0.7], [0.4, 0, 0.4, 0.62], [0.05, 0.4, 0.4, 0.42], [0, 0.08, 0, 0.32], [0.05, 0, 0.36, 0.02]] },
};

const REVEAL = '#8b877e', CEILING = '#a3a5ab';

export function modern(m: Masonry): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], joints: CrystalPoint[][] = [], next = dice(1968);
  const on = (l: readonly [number, number], r: readonly [number, number], a = 0, b?: number): Front => front(turn(...l), turn(...r), a, b);

  const slots = (W: Front, at: readonly number[], y0: number, amber: number): void => {
    const s = [...at].sort((a, b) => a - b), h = OPEN / 2, edges: number[] = [Math.min(W.a, W.b), ...s.flatMap((x) => [x - h, x + h]), Math.max(W.a, W.b)];
    parts.push(slab(W, W.a, W.b, y0, SILL, 0, CONCRETE, -DEEP), slab(W, W.a, W.b, HEAD, TOP - 0.1, 0, CONCRETE, -DEEP - 0.1));
    for (let i = 0; i < edges.length; i += 2) { const [a, b] = [W.q(edges[i]!), W.q(edges[i + 1]!)].sort((m1, m2) => m1 - m2) as [number, number]; parts.push({ type: 'wallCourse', path: [W.F.at(a, 0), W.F.at(b, 0)], y: SILL, height: HEAD - SILL, depth: DEEP, colour: CONCRETE, closed: false }); }
    const back: Front = { ...W, F: { ...W.F, at: (q, t) => W.F.at(q, t - DEEP), at3: (q, t, y) => W.F.at3(q, t - DEEP, y), solid: (p, t0, t1, c) => W.F.solid(p, t0 - DEEP, t1 - DEEP, c) } };
    for (const x of s) {
      const glass = next() < amber ? AMBER[Math.floor(next() * AMBER.length)]! : ['#262b30', '#2e343a', '#353c42'][Math.floor(next() * 3)]!;
      m.pane(back, x, OPEN - 0.05, SILL + 0.35, HEAD - 0.03, { frame: WHITE, glass });
      near.push(weather(back, x - h, x + h, SILL - 0.02, SILL + 0.38, DEEP - 0.02, REVEAL, 0.03), slab(back, x - h, x + h, SILL + 1.18, SILL + 1.24, 0.075, WHITE, 0.02));
    }
    const n = s.length, mid = (s[0]! + s[n - 1]!) / 2 + (n % 2 ? PITCH / 2 : 0), wide = Math.min(mid - Math.min(W.a, W.b), Math.max(W.a, W.b) - mid) - 0.03;
    joints.push(quad(W, mid - wide, mid + wide, y0, TOP - 0.1));
  };
  const plain = (W: Front, y0: number, y1: number, colour = CONCRETE): void => { parts.push(slab(W, W.a, W.b, y0, y1, 0.03, colour)); joints.push(quad(W, W.a, W.b, y0, y1, 0.03)); };

  const arm = on([ARM.e, ARM.n], [ARM.w, ARM.n], ARM.e, ARM.w);
  const side: Front = { ...on([ARM.w, ARM.n + BACK], [ARM.w, ARM.s], ARM.n + BACK, ARM.s), a: ARM.n + 0.01 }, end: Front = { ...on([ARM.e, ARM.s], [ARM.e, ARM.n + BACK], ARM.s, ARM.n + BACK), b: ARM.n + 0.01 };
  slots(arm, range(18).map((i) => -6.6 + i * PITCH), UNDER, 0.12);
  parts.push({ type: 'wallCourse', path: [arm.F.at(0, -0.02), arm.F.at(arm.F.length, -0.02)], y: 0, height: UNDER, depth: DEEP, colour: WALL, surface: 'stone', mortar: JOINT });
  const base = { ...arm, F: { ...arm.F, at: (s: number, t: number) => arm.F.at(s, t - 0.02), at3: (s: number, t: number, y: number) => arm.F.at3(s, t - 0.02, y) } };
  m.stone(base, ARM.w, ARM.e, 0, UNDER, [-4.25, 1.55, 7.15].map((c) => m.row(base, [c - 0.88, c, c + 0.88], 0.66, 1.15, 2.2)), { rough: 0.25, stain: 0 });
  for (const W of [raised(side, 0.03), raised(end, 0.03)]) {
    plain(W, UNDER, TOP - 0.1);
    const [s0, s1] = [W.q(W.a), W.q(W.b)];
    parts.push({ type: 'wallCourse', path: [W.F.at(Math.min(s0, s1), 0.01), W.F.at(Math.max(s0, s1), 0.01)], y: 0, height: UNDER, depth: 0.1, colour: WALL, surface: 'stone', mortar: JOINT, closed: false });
    m.stone(W, W.a, W.b, 0, UNDER, [], { rough: 0.2, stain: 0 }); }
  const inner = on([ARM.inner, ARM.s], [ARM.e, ARM.s], ARM.inner, ARM.e), nook = on([ARM.inner, -19], [ARM.inner, ARM.s], -19, ARM.s);
  plain(inner, UNDER, TOP - 0.1); plain(nook, UNDER, TOP - 0.1);
  near.push(slab(arm, ARM.e - 1, ARM.w + 1.2, 3.02, 3.06, 0.07, '#6f6c66', 0.03), ...[3.4, -1.6, -5.45].map((p) => slab(arm, p - 0.13, p + 0.13, 2.98, 3.2, 0.3, IRON, 0.05)), ...[6.86, 3.1].map((y) => slab(arm, -7.03, -6.97, y, y + 0.05, 1, '#77756f', 0)));
  near.push(slab(side, -25.6, -24.7, 0.95, 2.2, 0.05, WHITE), slab(side, -25.5, -24.8, 1.75, 2.1, 0.056, '#3e6fa3'), slab(side, -26.35, -26, 1.25, 1.8, 0.08, '#b0463a'));

  const strip = on([BAND.e, ARM.s], [BAND.e, BAND.n], ARM.s, BAND.n), cheek = on([ARM.w, ARM.s], [BAND.e, ARM.s]);
  parts.push(slab(strip, strip.a, strip.b, UNDER, TOP - 0.1, 0.03, '#3d454c'), slab(cheek, 0, cheek.b, 0.0, TOP - 0.1, 0.02, CONCRETE));

  const band = on([BAND.e, BAND.n], [BAND.w, BAND.n], BAND.e, BAND.w), court = on([BAND.w, BAND.n], [BAND.w, BAND.end], BAND.n, BAND.end);
  slots(band, range(19).map((i) => -25.38 + i * PITCH), UNDER, 0.6);
  slots({ ...court, F: court.F }, range(21).map((i) => -19.75 + i * PITCH), UNDER, 0.3);
  parts.push(slab(court, BAND.sideEnd, BAND.end, 0, UNDER, 0, CONCRETE, -DEEP));
  const over = (p0: number, q0: number, p1: number, q1: number): RoofPart => centre.hull(CEILING, ...([[p0, q0], [p1, q0], [p1, q1], [p0, q1]] as const).flatMap(([p, q]) => [[p, q, UNDER - 0.03], [p, q, UNDER + 0.03]] as const));
  parts.push(over(BAND.w + 0.05, BAND.n + 0.05, BAND.e, BAND.glass), over(BAND.w + 0.05, BAND.glass, BAND.side, BAND.sideEnd), over(BAND.e, ARM.s, ARM.notch, BAND.glass));
  const glazed = (W: Front, a: number, b: number, n: number, o: { sill?: string; low?: number } = {}): void => {
    const g = (b - a) / n, low = o.low ?? 0.55;
    near.push(slab(W, a, b, low, UNDER, 0.0, '#4a4d4c', -0.12));
    parts.push(slab(W, a, b, 0, low, 0.08, o.sill ?? '#8f8a7f'));
    for (const i of range(n)) { const c = a + (i + 0.5) * g; m.pane(W, c, Math.abs(g) - 0.02, low, 2.02, { frame: WHITE, glass: ['#2f3539', '#373d40', '#2a2f33'][i % 3]! }); m.pane(W, c, Math.abs(g) - 0.02, 2.04, UNDER - 0.04, { frame: WHITE, glass: '#3b4246' }); }
  };
  const patio = on([ARM.notch, BAND.glass], [BAND.side, BAND.glass], ARM.notch, BAND.side), west = on([BAND.side, BAND.glass], [BAND.side, BAND.sideEnd], BAND.glass, BAND.sideEnd);
  const pier = (W: Front, x: number, w = 0.7): void => { parts.push(slab(W, x - w / 2, x + w / 2, 0, UNDER, 0.32, AGGREGATE)); };
  for (const p of [-6.5, -12.4, -18.6, -24]) pier(patio, p);
  for (const q of [-14.4, -10, -6.2]) pier(west, q);
  glazed(patio, -6.85, -12.05, 4); glazed(patio, -12.75, -18.25, 4);
  glazed(patio, -18.95, -20.35, 1, { sill: '#24439a', low: 0.42 }); glazed(patio, -22.35, -23.65, 1, { sill: '#24439a', low: 0.42 });
  for (const c of [-20.86, -21.84]) { m.pane(patio, c, 0.95, 0.1, 2.05, { frame: WHITE, glass: '#30363a' }); near.push(slab(patio, c - 0.42, c + 0.42, 0.95, 1.2, 0.075, '#24439a', 0.02), slab(patio, c - 0.42, c + 0.42, 0.1, 0.25, 0.075, WHITE, 0.02)); }
  m.pane(patio, -21.35, 1.95, 2.07, UNDER - 0.04, { frame: WHITE, glass: '#3b4246' });
  parts.push(centre.slab(-23.6, BAND.glass - 1.5, -19, BAND.glass, 0, 0.1, PAVING));
  glazed(west, -18.65, -14.75, 3); glazed(west, -14.05, -10.35, 3); glazed(west, -9.65, -6.55, 2);
  for (const i of range(4)) { const c = -4.55 - (i + 0.5) * 0.44; m.pane(patio, c, 0.42, 0.06, 2.1, { frame: '#3a322b', glass: '#22272b' }); m.pane(patio, c, 0.42, 2.12, UNDER - 0.04, { frame: '#3a322b', glass: '#2b3136' }); near.push(slab(patio, c - 0.02, c + 0.02, 0.9, 1.2, 0.1, '#a5a49e', 0.03)); }
  parts.push(slab(on([ARM.notch, ARM.s], [ARM.notch, BAND.glass]), 0, 4.99, 0, UNDER, 0.02, WALL));

  const rim = (path: readonly UV[], y: number, colour = METAL_EDGE): void => { parts.push(course(path, y - 0.12, y, 0.04, colour, { depth: 0.36 })); };
  rim([turn(ARM.inner, -19), turn(ARM.inner, ARM.s), turn(ARM.e, ARM.s), turn(ARM.e, ARM.n), turn(ARM.w, ARM.n), turn(ARM.w, ARM.s), turn(BAND.e, ARM.s), turn(BAND.e, BAND.n), turn(BAND.w, BAND.n), turn(BAND.w, BAND.end), turn(-24.9, BAND.end), COURT_CORNER, [LOW.w, -13], [LOW.w, KERB.a]], TOP);
  rim([[LOW.w, KERB.a], [LOW.w, LOW.s]], LOW.top); parts.push(house.slab(LOW.w + 0.05, KERB.a - 0.12, KERB.w, KERB.a + 0.12, LOW.roof, LOW.roof + 1.2, METAL_EDGE), house.slab(KERB.w - 0.12, KERB.a, KERB.w + 0.12, KERB.b, LOW.roof, LOW.roof + 1.2, METAL_EDGE), house.slab(KERB.w, KERB.b - 0.12, BLOCK.ext.w + 1.2, KERB.b + 0.12, LOW.roof, LOW.roof + 1.2, METAL_EDGE));
  const step = raised(on([BAND.w + DEEP - 0.06, BAND.end], [-24.9, BAND.end]), 0.05), notch = front(turn(-24.9, BAND.end), COURT_CORNER), angle = front(COURT_CORNER, [LOW.w, -13]), yard = front([LOW.w, -13], [LOW.w, KERB.a], -13, KERB.a), low = front([LOW.w, KERB.a], [LOW.w, LOW.s], KERB.a, LOW.s), gap = front([LOW.w + 0.6, LOW.s], [LOW.w + 0.6, RANGE.n], LOW.s, RANGE.n);
  for (const W of [step, notch, angle, yard]) plain(W, 0, TOP - 0.1);
  plain(low, 0, LOW.top - 0.1); parts.push(slab(gap, LOW.s, RANGE.n, 0, LOW.slot, 0.02, CONCRETE));
  m.row(notch, [2.3], 1.5, 3.4, 5, { sash: false, frame: WHITE });
  for (const v of [3.35, 6.4]) m.row(low, [v - 0.5, v + 0.5], 0.92, 4.1, 5.75, { frame: WHITE });

  const H = HALL, ring = (d: number): [number, number][] => [[H.w - d, H.n - d], [H.e + d, H.n - d], [H.e + d, H.s + d], [H.w - d, H.s + d]], foot = ring(0.5), head = ring(0);
  parts.push(centre.hull(HALL_COPPER, ...foot.flatMap(([p, q]) => [[p, q, ROOF - 0.05], [p, q, H.skirt]] as const), ...head.map(([p, q]) => [p, q, H.top] as const)), centre.slab(H.w + 0.2, H.n + 0.2, H.e - 0.2, H.s - 0.2, H.top - 0.02, H.top + 0.04, ROOFING));
  const ribs = range(4).map((i) => { const j = (i + 1) % 4; return [[...foot[i]!, H.skirt], [...foot[j]!, H.skirt], [...head[j]!, H.top], [...head[i]!, H.top]] as [number, number, number][]; });
  parts.push(centre.slates(ribs, 0.61, HALL_SEAM, { dir: 'ribs', width: 0.05, out: 0.03 }), centre.slates(ribs, 0.61, '#99aea6', { dir: 'ribs', width: 0.022, out: 0.05 }));
  near.push(...range(4).map((i) => { const [a, b] = [foot[i]!, foot[(i + 1) % 4]!]; return centre.hull(HALL_SEAM, ...[a, b].flatMap(([p, q]) => [H.skirt - 0.04, H.skirt + 0.04].flatMap((y) => [[p - 0.04, q - 0.04, y], [p + 0.04, q + 0.04, y]] as const))); }));

  const P = PLANT_RING, metal: CrystalPoint[][] = [];
  P.forEach((r, i) => {
    const l = P[(i + 1) % P.length]!, W = front(l, r), y0 = i >= 4 && i <= 6 ? PLANT.hem : ROOF - 0.05;
    if (i === 8 || i === 7) return;
    parts.push(slab(W, 0, W.b, y0, PLANT.top, 0.05, METAL)); metal.push(quad(W, 0, W.b, y0, PLANT.top, 0.05));
  });
  parts.push(course([...P.slice(0, 8)].reverse(), PLANT.top - 0.1, PLANT.top + 0.04, 0.12, METAL_EDGE, { depth: 0.4 }), course([P[0]!, P[11]!, P[10]!, P[9]!, P[8]!], PLANT.top - 0.1, PLANT.top + 0.04, 0.12, METAL_EDGE, { depth: 0.4 }));
  parts.push({ type: 'scoreLines', faces: metal, dir: 'ribs', pitch: 0.46, width: 0.035, out: 0.035, colour: METAL_SEAM });
  for (const i of [5, 6]) { const W = front(P[i + 1]!, P[i]!); parts.push(slab(W, 0, W.b, PLANT.hem - 0.14, PLANT.hem, 0.09, '#a8a69d')); creeper(W, 0, W.b, 0, PLANT.hem - 0.15, 1, next, near); }
  creeper(front([BLOCK.e, 0.2], [BLOCK.e, BLOCK.n], 0.2, BLOCK.n), 0.2, BLOCK.n, 0.2, 7.6, 0.42, next, near);
  const { p0, q0, p1, q1, y } = PLANT.well;
  parts.push(centre.hull(ROOFING_RED, [-6.7, -18.6, PLANT.top - 0.2], [-1.4, -18.6, PLANT.top - 0.2], [-1.4, -13, PLANT.top - 0.2], [-6.7, -13, PLANT.top - 0.2], [-6.7, -18.6, PLANT.top - 0.16], [-1.4, -18.6, PLANT.top - 0.16], [-1.4, -13, PLANT.top - 0.16], [-6.7, -13, PLANT.top - 0.16]));
  parts.push(centre.hull(ROOFING_RED, ...([[3.9, -18.8], [7.5, -18.8], [8.6, -17.6], [10.3, -15.8], [4.5, -10], [3.9, -10]] as const).flatMap(([p, q]) => [[p, q, PLANT.top - 0.2], [p, q, PLANT.top - 0.16]] as const)), centre.slab(-1.4, -15.3, 3.9, -13, PLANT.top - 0.2, PLANT.top - 0.16, ROOFING_RED));
  const unit = (a: number, b: number, c: number, d: number, h: number, colour: string): RoofPart => centre.slab(a, b, c, d, y, y + h, colour);
  parts.push(unit(p0 + 0.9, q0 + 3.1, p1 - 0.9, q1 - 0.7, 2, '#3f4549'), unit(p0 + 1, q0 + 0.9, p1 - 1, q0 + 2.9, 1.6, '#9da2a3'));
  near.push(...[0.3, 2.2].map((p) => unit(p - 0.75, q0 + 3.4, p + 0.75, q1 - 1, 2.1, '#2a2e31')), ...[-0.1, 1.2, 2.5].map((p) => centre.slab(p - 0.05, q0 + 0.2, p + 0.05, q1 - 0.2, y, y + 2.3, '#b9bcba')));

  const roofBox = (u: number, v: number, a: number, b: number, h: number, colour: string, at = ROOF): RoofPart => house.slab(u - a / 2, v - b / 2, u + a / 2, v + b / 2, at, at + h, colour);
  near.push(...range(6).map((i) => roofBox(-18.6 + i * 3.05, 5.6, 1.15, 0.8, 0.32, '#d9dad6', LOW.roof)));
  near.push(...range(6).map((i) => roofBox(-18.6 + i * 3.05, 5.6, 0.85, 0.5, 0.36, '#7f8a92', LOW.roof)), ...[[-14.5, 2.4], [-11.2, 2.2], [-4.6, 4.6], [-16.9, 2.6], [1.8, 5.2]].flatMap(([u, v]) => [roofBox(u!, v!, 0.35, 0.35, 0.7, '#c9cac6', LOW.roof), roofBox(u!, v!, 0.6, 0.6, 0.12, '#dcdcd8', LOW.roof + 0.7)]));
  near.push(...[[-8.9, -4.6, 0.8, 0.8, 0.9], [-7.3, -3.2, 0.95, 0.9, 0.35], [-3.2, 0.2, 0.7, 0.7, 0.8], [-3, 1.7, 0.7, 0.7, 0.8], [-16.8, -7.4, 0.3, 0.3, 0.6], [2.6, -1.2, 0.8, 0.8, 0.5]].map(([u, v, a, b, h]) => roofBox(u!, v!, a!, b!, h!, '#cfd0cc')));
  const duct = (a: readonly [number, number, number], b: readonly [number, number, number], r: number): void => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = -(b[1] - a[1]) / l, nv = (b[0] - a[0]) / l;
    parts.push(house.hull('#c3c7c8', ...[a, b].flatMap(([u, v, h]) => range(8).map((i) => { const t = ((i + 0.5) * Math.PI) / 4; return [u + nu * r * Math.cos(t), v + nv * r * Math.cos(t), h + r * Math.sin(t)] as const; }))));
    const n = Math.round(l / 1.3);
    near.push(...range(n).map((i) => { const t = (i + 0.5) / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, w = 0.03 / 1; return house.hull('#a3a8aa', ...range(8).flatMap((k) => { const g = ((k + 0.5) * Math.PI) / 4, R = r + 0.025; return [-w, w].map((d) => [u + ((b[0] - a[0]) / l) * d + nu * R * Math.cos(g), v + ((b[1] - a[1]) / l) * d + nv * R * Math.cos(g), a[2] + (b[2] - a[2]) * t + R * Math.sin(g)] as const); })); }));
  };
  const bend = (line: readonly (readonly [number, number, number])[], r: number): void => {
    const unit3 = (p: number[]): number[] => { const l = Math.hypot(p[0]!, p[1]!, p[2]!) || 1; return p.map((x) => x / l); };
    const way = (i: number): number[] => unit3(line[i + 1]!.map((x, k) => x - line[i]![k]!));
    const rings = line.map((p, i) => {
      const before = i > 0 ? way(i - 1) : way(0), after = i < line.length - 1 ? way(i) : before, d = unit3(before.map((x, k) => x + after[k]!));
      const flat = Math.abs(d[2]!) > 0.95 ? before : d, e = unit3([-flat[1]!, flat[0]!, 0]), g = [d[1]! * e[2]! - d[2]! * e[1]!, d[2]! * e[0]! - d[0]! * e[2]!, d[0]! * e[1]! - d[1]! * e[0]!];
      return range(8).map((k) => { const t = ((k + 0.5) * Math.PI) / 4; return [0, 1, 2].map((m) => p[m]! + r * (e[m]! * Math.cos(t) + g[m]! * Math.sin(t))) as [number, number, number]; });
    });
    near.push(...rings.slice(1).map((ring, i) => house.hull('#c3c7c8', ...rings[i]!, ...ring)));
  };
  duct([-20.8, 11.3, 7.6], [5.4, 11.3, 8.1], 0.42); duct([-20.8, 10.2, 7.1], [0.8, 10.2, 7.6], 0.46); duct([0.8, 10.2, 7.6], [3.4, 4.6, 8.7], 0.46); duct([5.4, 11.3, 8.1], [8.8, 9.8, 8.6], 0.42);
  bend([[-20.8, 11.3, 7.6], [-22.3, 11.3, 7.5], [-22.5, 11.2, 1.75], [-24.1, 9, 1.55], [-24.9, 6, 1.55]], 0.42);
  bend([[-20.8, 10.2, 7.1], [-21.55, 10.1, 7], [-21.75, 9.9, 1.75], [-22.9, 8, 1.55], [-23.9, 6, 1.55]], 0.46);
  near.push(...range(9).flatMap((i) => [house.slab(-20 + i * 3, 9.7, -19.92 + i * 3, 11.8, LOW.slot, LOW.slot + 1.1, '#6d7274')]));

  const O = OUTSIDE, L = O.landing, tread = '#a5a298', rail = (a: readonly [number, number, number], b: readonly [number, number, number]): void => { parts.push(...centre.fence([a, b], 0.98, IRON, { pitch: 0.14, width: 0.018 })); };
  parts.push(centre.slab(L.p0, L.q0, L.p1 + 0.15, L.q1, O.top - 0.22, O.top, tread), centre.slab(L.p0, L.q0 + 0.1, L.p1 - 0.25, L.q1 - 0.05, 0, O.top - 0.2, '#b1aa9c'));
  RUNGS.slice(0, -1).forEach(({ y: h, q }, i) => { const lower = RUNGS[i - 3]?.y ?? 0; parts.push(centre.slab(O.p0, q - 0.03, O.p1, q + O.tread, i < 3 ? 0 : lower, h, tread)); });
  parts.push(centre.hull('#a39c8f', ...[O.p0 + 0.05, O.p1 - 0.35].flatMap((p) => [[p, O.foot + 1.2, 0], [p, L.q0 + 0.05, 0], [p, L.q0 + 0.05, O.top - 0.9]] as const)));
  parts.push(...[O.p0, O.p1].map((p) => centre.hull('#a9a69d', ...[p - 0.06, p + 0.06].flatMap((k) => [[k, O.foot - 0.1, 0], [k, O.foot - 0.1, 0.24], [k, L.q0, O.top + 0.02], [k, L.q0, O.top - 0.42], [k, O.foot + 0.55, 0]] as const))));
  const under = on([L.p1 - 0.25, L.q1 - 0.05], [L.p1 - 0.25, L.q0 + 0.1]);
  near.push(slab(under, 0.8, 2, 0.05, 2.1, 0.05, WHITE), slab(under, 1.39, 1.41, 0.05, 2.1, 0.06, '#8a8c8a'), slab(under, 2.5, 3.1, 1.2, 1.9, 0.05, '#3b4146'));
  for (const p of [O.p0 + 0.06, O.p1 - 0.06]) rail([p, O.foot, 0.17], [p, L.q0 + 0.1, O.top]);
  rail([L.p1, L.q0 + 0.1, O.top], [L.p1, L.q1 - 0.08, O.top]); rail([L.p1, L.q1 - 0.08, O.top], [9.2, L.q1 - 0.08, O.top]);
  const lobby: Front = { ...nook, F: { ...nook.F, solid: (p, t0, t1, c) => nook.F.solid(p, t0 + 0.03, t1 + 0.03, c), at: (s, t) => nook.F.at(s, t + 0.03), at3: (s, t, h) => nook.F.at3(s, t + 0.03, h) } };
  parts.push(slab(lobby, -20.9, -23.7, O.top, 5.35, 0.02, '#33383e')); m.pane(lobby, -21.85, 0.95, O.top + 0.05, O.top + 2.1, { frame: '#4a4f54', glass: '#23282d' }); m.pane(lobby, -22.85, 0.95, O.top + 0.05, O.top + 2.1, { frame: '#4a4f54', glass: '#23282d' });
  near.push(slab(end, -27.4, -27.1, 5.3, 5.55, 0.3, IRON));

  const D = DOCK, K = COOLER;
  parts.push(house.slab(D.u0, D.v0, D.u1, D.v1, 0, D.floor, '#9b978d'), house.slab(D.u0 - 0.25, D.v0 - 0.15, D.u1 + 0.02, D.v1 + 0.15, D.canopy - 0.3, D.canopy, '#c2b8a2'), ...[D.v0 + 0.2, D.v1 - 0.2].map((v) => house.slab(D.u0 + 0.05, v - 0.1, D.u0 + 0.25, v + 0.1, D.floor, D.canopy - 0.3, IRON)));
  near.push(...range(3).flatMap((i) => { const a = D.v0 + 0.5 + i * 2; return [slab(yard, a, a + 1.7, D.floor + 0.05, D.floor + 1.9, 0.06, i === 1 ? '#565b5f' : '#8f9290'), ...range(6).map((k) => slab(yard, a, a + 1.7, D.floor + 0.25 + k * 0.3, D.floor + 0.27 + k * 0.3, 0.07, '#4a4e51'))]; }), house.slab(D.u0 - 0.06, D.v0 + 0.3, D.u0 + 0.02, D.v1 - 0.3, D.floor - 0.35, D.floor - 0.08, '#26282a'), ...range(14).map((i) => house.slab(D.u0 - 0.2, D.v0 + i * 0.48, D.u1, D.v0 + 0.06 + i * 0.48, D.canopy, D.canopy + 0.04, '#a59c88')));
  parts.push(house.slab(K.u0, K.v0, K.u1, K.v1, 0, K.h, '#c5c4b8'), house.slab(K.u0 - 0.4, K.v1 + 0.9, LOW.w, K.v1 + 1.15, 0, 1.5, '#a39f95'));
  near.push(...[0, 1].flatMap((i) => [house.hull('#3b3f41', ...range(10).flatMap((k) => { const a = (k * Math.PI) / 5; return [K.h, K.h + 0.14].map((h) => [K.u0 + 0.75 + i * 1.3 + 0.52 * Math.cos(a), (K.v0 + K.v1) / 2 + 0.85 * Math.sin(a), h] as const); }))]), ...range(5).map((i) => house.slab(K.u0 - 0.02, K.v0 + 0.3 + i * 0.52, K.u0 + 0.02, K.v0 + 0.68 + i * 0.52, 0.4, 2.1, '#6f716a')));
  const bin = (u: number, v: number, colour: string): RoofPart[] => [house.hull(colour, [u - 0.55, v - 0.85, 0.12], [u + 0.55, v - 0.85, 0.12], [u + 0.55, v + 0.85, 0.12], [u - 0.55, v + 0.85, 0.12], [u - 0.65, v - 0.9, 1.05], [u + 0.65, v - 0.9, 1.25], [u + 0.65, v + 0.9, 1.25], [u - 0.65, v + 0.9, 1.05])];
  near.push(...bin(-23.2, -8.6, '#2f5f9d'), ...bin(-23.2, 1.75, '#3b7a45'));

  const cloth = { p: BAND.w - 0.25, q: BAND.n + 0.55, wide: 0.95, y0: 3.2, y1: 6.9 };
  near.push(centre.slab(cloth.p - cloth.wide, cloth.q - 0.012, cloth.p, cloth.q + 0.012, cloth.y0, cloth.y1, '#1f2f57'), ...[3.15, 6.9].map((y) => centre.slab(BAND.w - 1.2, cloth.q - 0.02, BAND.w, cloth.q + 0.02, y, y + 0.05, '#77756f')));
  const size = 0.38, thick = 0.058;
  for (const k of [-1, 1]) {
    const foot = k < 0 ? cloth.p - 0.65 : cloth.p - 0.28;
    const stroke = (h: number, [a, b, c, d]: readonly number[]): RoofPart => {
      const [y0, p0, y1, p1] = [h + a! * size, foot - k * b! * size, h + c! * size, foot - k * d! * size], l = Math.hypot(y1 - y0, p1 - p0), [ey, ep] = [((y1 - y0) / l) * (thick / 2), ((p1 - p0) / l) * (thick / 2)];
      return centre.hull(WHITE, ...[0.008, 0.03].flatMap((t) => [[y0 - ey - ep, p0 - ep + ey], [y1 + ey - ep, p1 + ep + ey], [y1 + ey + ep, p1 + ep - ey], [y0 - ey + ep, p0 - ep - ey]].map(([y, q]) => [q!, cloth.q + k * t, y!] as const)));
    };
    let h = cloth.y0 + 0.44;
    for (const c of 'Brennan Hall') { const g = NAME[c]; if (g) near.push(...g.strokes.map((s) => stroke(h, s))); h += (g ? g.w + 0.29 : 0.24) * size; }
    near.push(centre.slab(cloth.p - 0.8, cloth.q + Math.min(0, k * 0.02), cloth.p - 0.15, cloth.q + Math.max(0, k * 0.02), cloth.y0 + 0.24, cloth.y0 + 0.28, '#aab1c0'));
  }
  parts.push({ type: 'scoreLines', faces: joints, dir: 'ribs', pitch: PITCH, width: 0.022, out: 0.006, colour: SEAM });
  void GLASS;
  return [...parts, ...nearOnly(near)];
}
function creeper(W: Front, x0: number, x1: number, y0: number, y1: number, share: number, next: () => number, near: RoofPart[]): void {
  const greens = ['#4c5f33', '#5b6f3b', '#42532d', '#66793f'], [a, b] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))], n = Math.round((b - a) * (y1 - y0) * 1.5);
  if (share === 1) near.push(W.F.solid([[a, y0], [b, y0], [b, y1], [a, y1]], -0.02, 0.09, '#46562f'));
  for (let i = 0; i < n; i++) {
    const s = a + next() * (b - a), y = y0 + next() * (y1 - y0), r = 0.28 + next() * 0.35, far = (s - a) / (b - a);
    if (share < 1 && next() > share * 2 * far * (1 - ((y - y0) / (y1 - y0)) * 0.5)) continue;
    const s0 = Math.max(a, s - r), s1 = Math.min(b, s + r), h0 = Math.max(y0, y - r * 0.8), h1 = Math.min(y1, y + r * 0.8), d = 0.1 + next() * 0.12;
    if (s1 - s0 < 0.15 || h1 - h0 < 0.15) continue;
    near.push({ type: 'crystal', colour: greens[Math.floor(next() * 4)]!, corners: ([[s0, (h0 + h1) / 2, 0], [(s0 + s1) / 2, h0, 0], [s1, (h0 + h1) / 2, 0], [(s0 + s1) / 2, h1, 0], [s0 + (s1 - s0) * 0.35, h0 + (h1 - h0) * 0.6, d], [s0 + (s1 - s0) * 0.7, h0 + (h1 - h0) * 0.45, d * 0.8]] as const).map(([p, h, t]) => W.F.at3(p, t, h)) });
  }
}
