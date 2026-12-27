import type { RoofPart } from '../../appearance/profile.ts';
import { doors, panes } from './jackman-law-building-base.ts';
import { frame, GLASS_FRAME, LIB, PAVILION, PLANT, PLANT_STEP, PLANT_TOP, range, RETAIN, slab, type Frame, type XZ } from './jackman-law-building-plan.ts';
import { bay, BRONZE, fin, MULLION, PANEL, PANEL_DARK, SPANDREL, STEEL, type Storey, type Window } from './jackman-law-building-walls.ts';
import { nearOnly } from './near-only.ts';

const LOW: Storey = { y0: LIB.foot, y1: LIB.mid, sill: LIB.foot + 0.03, head: LIB.mid - 0.05 }, HIGH: Storey = { y0: LIB.mid, y1: LIB.top, sill: LIB.l3, head: LIB.head, joint: LIB.parapet - 2.6 };
const PLACE: Record<string, Window> = { l: [0.09, 0.44], L: [0.09, 0.62], r: [0.56, 0.91], R: [0.38, 0.91], '-': [0, 0] };
const SOUTH = ['Rr', 'lL', 'rR', 'Ll', 'RR', 'rL', 'Rl', 'lL', 'lr', 'LL', 'rr', 'Lr', 'll', 'Rr', 'lL'];
const WEST = ['Rr', 'lL', 'RR', 'rl', 'Ll', 'rR', 'll', 'LL', 'Rl', 'lr', 'RR', 'rL', 'Ll', 'lR', 'rr', 'LL', 'Rl', 'lL', 'rR', 'Lr', 'll', 'RR', 'rl', 'LL', 'lR', 'Rr', 'lL'];
const BACK = ['Rr', 'lL', 'Rl', 'rR', 'll', 'Lr', 'rr', 'Rl', 'LL', '-l'], SIDE = ['lL', 'rr', 'Ll', 'RR', 'lr', 'LL', 'rl', 'Rr', 'lL', 'RR'];
const SKIRT = '#686159';

function front(l: XZ, r: XZ, codes: readonly string[], seed: number, o: { panel: string; stone: boolean; ends?: readonly [boolean, boolean]; door?: number }): RoofPart[] {
  const F = frame(PAVILION, l, r), n = codes.length, p = F.len / n, out: RoofPart[] = [], near: RoofPart[] = [];
  codes.forEach((c, i) => {
    const G = frame(PAVILION, F.w(i * p, 0), F.w((i + 1) * p, 0)), low = PLACE[c[1]!]!;
    out.push(...bay(G, PLACE[c[0]!]!, HIGH, { panel: o.panel }));
    if (i !== o.door) { out.push(...bay(G, low, LOW, { panel: o.panel })); near.push(G.box(Math.max(0.14, low[0] * p), Math.min(p - 0.14, low[1] * p), -0.12, -0.055, 1.72, 1.78, MULLION)); }
    else out.push(G.box(0.13, p - 0.13, -0.21, -0.12, 0, LIB.mid, SPANDREL), ...doors(G, 0.24, p - 0.24, 0.05, LIB.mid - 0.12, -0.1));
  });
  out.push(F.box(0, F.len, -0.21, 0.02, 0, LIB.foot, SKIRT), F.box(0, F.len, -0.32, 0.05, LIB.top, LIB.parapet, STEEL));
  const [first, last] = o.ends ?? [true, true];
  for (const i of range(n + 1)) {
    if ((i === 0 && !first) || (i === n && !last)) continue;
    const s = i === 0 ? 0.15 : i === n ? F.len - 0.15 : i * p;
    if (o.stone) out.push(...fin(F, s, [LIB.foot, LIB.joint, 5.1, 7.8, LIB.top + 0.26], LIB.joint, i + seed));
    else out.push(F.box(s - 0.13, s + 0.13, -0.1, 0.2, LIB.foot - 0.1, LIB.top, '#b3aea6'), F.box(s + 0.13, s + 0.17, -0.1, 0.24, LIB.foot, LIB.top, BRONZE));
  }
  return [...out, ...nearOnly(near)];
}

function terraceGlass(): RoofPart[] {
  const F = GLASS_FRAME(PAVILION), len = F.len, H = LIB.glassTop, n = 11, w = len / n, out: RoofPart[] = [], LINE = '#4b443b', door = [18.2, 20.5] as const;
  const row = (y0: number, y1: number, t: number, skip = false): void => {
    out.push(F.box(0, len, t - 0.25, t - 0.02, y0, y1, '#272c31'));
    for (const i of range(n)) for (const [a, b] of skip && (i + 1) * w > door[0] && i * w < door[1] ? [[i * w, Math.min((i + 1) * w, door[0] - 0.12)], [Math.max(i * w, door[1] + 0.12), (i + 1) * w]] : [[i * w, (i + 1) * w]]) if (b! - a! > 0.3) out.push(panes(F, b! - a! > 2 ? [a!, (a! + b!) / 2, b!] : [a!, b!], y0, y1, t - 0.02, { colour: LINE, glass: '#333d45', bar: 0.035, deep: 0.05 }));
  };
  row(0.45, 2.6, 0, true); row(2.6, 4.55, 0); row(4.55, LIB.ledge - 0.12, 0);
  row(LIB.ledge, 8.42, -LIB.back); row(8.42, H, -LIB.back);
  out.push(F.box(-0.02, len + 0.02, -0.4, 0.1, LIB.ledge - 0.14, LIB.ledge, '#7d6f5c'), F.box(-0.02, len + 0.02, -LIB.back - 0.4, -LIB.back + 0.07, H, H + 0.12, STEEL), F.box(0.1, len - 0.1, -LIB.back + 0.05, -0.38, LIB.ledge - 0.16, LIB.ledge - 0.06, '#8f8e88'));
  for (const [a, b] of [[0, door[0] - 0.12], [door[1] + 0.12, len]] as const) out.push(F.box(a, b, -0.3, 0.05, 0.24, 0.47, '#6a5d4e'), F.box(a, b, -0.3, 0.1, 0, 0.24, SKIRT));
  out.push(F.box(door[0] - 0.02, door[1] + 0.02, -0.25, -0.06, 0, 2.5, '#3a322a'), ...doors(F, door[0] + 0.02, door[1] - 0.02, 0.03, 2.5, -0.02, '#6a5d4e'));
  const A = frame(PAVILION, F.w(len, -LIB.back), F.w(len, 0.02));
  out.push(A.box(0, A.len, -0.06, 0.02, LIB.ledge - 0.1, LIB.parapet, PANEL));
  return out;
}

function roof(): RoofPart[] {
  const out: RoofPart[] = [], near: RoofPart[] = [], y = LIB.roof, W = frame(PAVILION, LIB.nw, LIB.sw), S = frame(PAVILION, LIB.sw, LIB.se);
  const flat = (F: Frame, s0: number, s1: number, a: number, b: number, h: number, colour: string): RoofPart => F.box(s0, s1, -b, -a, y - 0.05, y + h, colour);
  const TONES = ['#6b5a40', '#67603f', '#6f5842', '#655d42'];
  range(9).forEach((i) => out.push(flat(W, 1 + i * 4.6, 1 + (i + 1) * 4.6 - 0.02, 0.9, 8.3, 0.12, TONES[i % 4]!)));
  range(3).forEach((i) => out.push(flat(S, 8.7 + i * 4.8, 8.7 + (i + 1) * 4.8 - 0.02, 0.9, 5.4, 0.12, TONES[(i + 1) % 4]!)));
  const tier = (ring: readonly XZ[], y0: number, y1: number, colour: string): void => {
    const R = 0.45, r = ring.map((p) => p), inner = shrink(r, R);
    r.forEach((p, i) => { const q = r[(i + 1) % r.length]!; out.push({ type: 'wallCourse', path: [q, p].map((v) => [v[0] - PAVILION[0], v[1] - PAVILION[1]] as const), y: y0, height: y1 - R - y0, depth: 0.09, surface: 'metal', colour }); });
    out.push({ type: 'crystal', colour, corners: [...r.map((p) => [p[0] - PAVILION[0], y1 - R - 0.01, p[1] - PAVILION[1]] as const), ...shrink(r, 0.13).map((p) => [p[0] - PAVILION[0], y1 - 0.14, p[1] - PAVILION[1]] as const), ...inner.map((p) => [p[0] - PAVILION[0], y1, p[1] - PAVILION[1]] as const)] });
  };
  tier(PLANT, y - 0.1, PLANT_STEP + 0.25, '#9b9d9a');
  tier(shrink(PLANT, 1.3), PLANT_STEP, PLANT_TOP, '#a5a7a4');
  for (const [x, z, a, h, c] of [[114, -303.8, 1, 0.9, '#a7aaa8'], [96.2, -308, 1, 0.7, '#b4b6b3'], [112.5, -303.2, 1.1, 0.8, '#a7aaa8'], [122.5, -320.6, 0.8, 0.9, '#b4b6b3']] as const) out.push(slab(PAVILION, [[x - a, z - a * 0.6], [x + a, z - a * 0.6 - 0.3], [x + a, z + a * 0.6], [x - a, z + a * 0.6 + 0.3]], y - 0.05, y + h, c));
  return [...out, ...nearOnly(near)];
}
function shrink(ring: readonly XZ[], d: number): XZ[] {
  const n = ring.length, mid: XZ = [ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n];
  const side = ring.map((p, i) => { const q = ring[(i + 1) % n]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); let m: XZ = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (m[0] * (mid[0] - p[0]) + m[1] * (mid[1] - p[1]) < 0) m = [-m[0], -m[1]]; return { m, c: m[0] * p[0] + m[1] * p[1] + d }; });
  return ring.map((_, i) => { const a = side[(i + n - 1) % n]!, b = side[i]!, k = a.m[0] * b.m[1] - a.m[1] * b.m[0]; return [(a.c * b.m[1] - b.c * a.m[1]) / k, (a.m[0] * b.c - b.m[0] * a.c) / k]; });
}

const lawnWall = (): RoofPart[] => RETAIN.slice(1).flatMap((q, i) => { const F = frame(PAVILION, RETAIN[i]!, q); return [F.box(-0.05, F.len + 0.05, -0.27, 0.27, 0, 0.45, i % 2 ? '#96928a' : '#8d8981'), F.box(-0.06, F.len + 0.06, -0.3, 0.3, 0.45, 0.52, '#aeaba3')]; });

export const pavilion = (): RoofPart[] => [
  ...front(LIB.sw, LIB.se, SOUTH, 11, { panel: PANEL, stone: true, door: 5 }),
  ...front(LIB.nw, LIB.sw, WEST, 31, { panel: PANEL, stone: true }),
  ...front(LIB.step, LIB.nw, ['rL', 'Lr', 'll', 'Rr', 'lL', 'rR'], 61, { panel: PANEL, stone: true }),
  ...front(LIB.inner, LIB.court, BACK, 81, { panel: PANEL_DARK, stone: false, ends: [false, true] }),
  ...front(LIB.se, LIB.inner, SIDE, 91, { panel: PANEL_DARK, stone: false, ends: [false, false] }),
  ...terraceGlass(), ...roof(), ...lawnWall(),
];
