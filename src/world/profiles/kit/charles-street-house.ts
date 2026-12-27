import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { HOUSE as P } from './charles-corner-plan.ts';
import { gridWindow, railing } from './facade-pieces.ts';
import { nearOnly } from './near-only.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';
import { arch } from './wall-panel.ts';

type Plan = (u: number, v: number) => LocalXZ;
export const HOUSE_LOOK = { style: 'blank' as const, wall: '#a5563f', roof: '#5a5654', trim: '#ddd2b4', glass: '#55626a', surface: 'brick' as const, mortar: '#b98a76' };
const BUFF = '#cbb78b', CREAM = '#ddd2b4', WHITE = '#e6e3da', SLATE = '#4d535a', SLATE_DARK = '#434950', PANE = '#55626a', STONE = '#a6a198', IRON = '#26282a', RED = '#883e32';

export function charlesStreetHouse(at: Plan): RoofPart[] {
  const L = P.width;
  const side = (p: LocalXZ, q: LocalXZ, into: LocalXZ): { F: WallFrame; s: (c: number) => number } => {
    const a = at(...p), b = at(...q), c = at(...into);
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const F = turn < 0 ? wallFrame(a, b, c) : wallFrame(b, a, c);
    return { F, s: (d) => (turn < 0 ? d : F.length - d) };
  };
  const front = side([0, 0], [L, 0], [3, 4]), outer = side([L, 0], [L, 9], [3, 4]);
  const back = side([0, 15.4], [7.6, 15.4], [3, 12]), wing = side([7.6, 9], [7.6, 15.4], [3, 12]), upper = side([0, 9], [L, 9], [3, 4]);
  const span = (w: { F: WallFrame; s: (c: number) => number }, c0: number, c1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart =>
    w.F.slab(Math.min(w.s(c0), w.s(c1)), Math.max(w.s(c0), w.s(c1)), t0, t1, y0, y1 - y0, colour);
  const p3 = (u: number, v: number, y: number): CrystalPoint => { const p = at(u, v); return [p[0], y, p[1]]; };

  const exact = (F: WallFrame) => {
    const o = F.at(0, 0), e = F.at(F.length, 0), out = F.at(0, 1), l = Math.hypot(e[0] - o[0], e[1] - o[1]), u = [(e[0] - o[0]) / l, (e[1] - o[1]) / l] as const;
    const n = (out[0] - o[0]) * u[1] - (out[1] - o[1]) * u[0] > 0 ? ([u[1], -u[0]] as const) : ([-u[1], u[0]] as const);
    return (s: number, t: number, y: number): CrystalPoint => [o[0] + u[0] * s + n[0] * t, y, o[1] + u[1] * s + n[1] * t];
  };
  const arched = (F: WallFrame, s: number, y: number, w: number, h: number, frame = WHITE, d = 0.09): RoofPart[] => {
    const r = w / 2, k = 6, spring = y + h - r, at3 = exact(F), edge = Array.from({ length: k + 1 }, (_, i) => { const q = (Math.PI * i) / k; return [s - r * Math.cos(q), spring + r * Math.sin(q)] as const; });
    return [
      { type: 'crystal', colour: frame, glass: PANE, corners: [-0.02, d].flatMap((t) => [at3(s - r, t, y), at3(s + r, t, y), ...edge.map(([x, v]) => at3(x, t, v))]), bands: [{ from: at3(s, d, y + 0.08), to: at3(s, d, y + h - 0.09), width: +(w - 0.18).toFixed(2) }] },
      F.slab(s - r, s + r, 0, d + 0.07, y + (h - r) * 0.55, 0.07, frame),
    ];
  };
  const dressed = (F: WallFrame, s: number, y: number, w: number, h: number): RoofPart[] =>
    [...arched(F, s, y, w, h), ...arch(F, s, w, y + h - w / 2, w / 2, BUFF, undefined, { deep: 0.28, out: 0.08, k: 6 }), F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.02, 0.16, y - 0.14, 0.14, STONE)];
  const quoins = (w: { F: WallFrame; s: (c: number) => number }, c: number, dir: 1 | -1, y0: number, y1: number): RoofPart[] =>
    Array.from({ length: Math.floor((y1 - y0) / 0.32) }, (_, i) => span(w, c, c + dir * (i % 2 ? 0.26 : 0.42), -0.04, 0.05, y0 + i * 0.32 + 0.02, y0 + i * 0.32 + 0.3, BUFF));

  const bay = P.bay.points, top = P.bay.top, bayMid = (bay[0]![0] + bay[3]![0]) / 2;
  const bayWalls = [0, 1, 2].map((i) => side(bay[i]!, bay[i + 1]!, [bayMid, 1]));
  const skirt: RoofPart = { type: 'crystal', colour: SLATE, corners: [...bay.map(([u, v]) => p3(bayMid + (u - bayMid) * 1.1, v === 0 ? 0.05 : v - 0.18, top)), ...bay.map(([u, v]) => p3(bayMid + (u - bayMid) * 0.72, v === 0 ? 0.05 : -0.15, 4.5))] };

  const R = 2.25, slates: RoofPart[] = [
    { type: 'crystal', colour: SLATE_DARK, corners: [p3(0, 0.02, 7.75), p3(L, 0.02, 7.75), p3(L, R, 7.75), p3(0, R, 7.75), p3(0, 0.5, 8.5), p3(L - 0.45, 0.5, 8.5), p3(L - 0.45, R, 8.5), p3(0, R, 8.5)] },
    { type: 'crystal', colour: SLATE, corners: [p3(0, 0.5, 8.5), p3(L - 0.45, 0.5, 8.5), p3(L - 0.45, R, 8.5), p3(0, R, 8.5), p3(0, 0.9, 10.2), p3(L - 0.8, 0.9, 10.2), p3(L - 0.8, R, 10.2), p3(0, R, 10.2)] },
  ];
  const cut = side([0, 0.35], [L, 0.35], [3, 4]), crest = side([0, 0.9], [L, 0.9], [3, 4]);
  const dormer = (u: number, w: number, y0: number, h: number): RoofPart[] => {
    const s = cut.s(u);
    return [
      cut.F.slab(s - w / 2 - 0.2, s + w / 2 + 0.2, -0.9, 0, y0 - 0.1, h - w / 2 + 0.15, CREAM), ...arched(cut.F, s, y0, w, h, WHITE), ...arch(cut.F, s, w, y0 + h - w / 2, w / 2, CREAM, undefined, { deep: 0.2, out: 0.2, k: 6 }),
      { type: 'crystal', colour: SLATE, corners: [-0.85, 0.02].flatMap((t) => Array.from({ length: 7 }, (_, i) => { const q = (Math.PI * i) / 6, r = w / 2 + 0.16; return cut.F.at3(s - r * Math.cos(q), t, y0 + h - w / 2 + r * Math.sin(q)); })) },
      ...[-1, 1].map((d) => cut.F.slab(s + d * (w / 2 + 0.1) - 0.09, s + d * (w / 2 + 0.1) + 0.09, 0, 0.14, y0 - 0.1, h - w / 2 + 0.1, CREAM)), cut.F.slab(s - w / 2 - 0.25, s + w / 2 + 0.25, 0, 0.2, y0 - 0.18, 0.14, CREAM),
    ];
  };

  const D = 0.85, door = front.s(D), B = front.s(bayMid);
  return [
    ...slates, skirt,
    span(front, 0, L + 0.3, -0.1, 0.34, 7.5, 7.78, CREAM), span(outer, -0.3, R, -0.1, 0.3, 7.5, 7.78, CREAM),
    span(crest, 0, L - 0.55, -1.3, 0.22, 10.2, 10.5, CREAM), span(crest, 0, 1.9, -1.3, 0.28, 10.5, 10.75, CREAM),
    span(outer, 5.6, 6.8, -0.55, 0.12, 8.5, 12.2, HOUSE_LOOK.wall), span(outer, 5.5, 6.9, -0.65, 0.22, 12.2, 12.4, BUFF),
    ...nearOnly([
      span(front, 0, L + 0.04, -0.04, 0.12, 7.15, 7.5, CREAM), span(outer, 0, R, -0.04, 0.1, 7.15, 7.5, CREAM),
      ...Array.from({ length: 9 }, (_, i) => 0.2 + i * 0.7).map((u) => span(front, u - 0.07, u + 0.07, 0.1, 0.3, 7.2, 7.5, CREAM)), ...[0.4, 1.1, 1.8].map((v) => span(outer, v - 0.07, v + 0.07, 0.08, 0.27, 7.2, 7.5, CREAM)),
      ...dormer(bayMid, 1.15, 8.1, 1.75), ...dormer(D, 0.95, 8.1, 1.8),
      ...dressed(front.F, B, 4.95, 0.95, 1.85), ...dressed(front.F, door, 4.95, 0.9, 1.85), span(front, 0, 1.95, -0.04, 0.07, 4.3, 4.42, BUFF),
      ...quoins(front, L, -1, 0.65, 7.1), ...quoins(front, 1.9, -1, 0.65, 7.1), ...quoins(outer, 0, 1, 0.65, 7.1),
      front.F.slab(door - 0.5, door + 0.5, -0.02, 0.07, 0.5, 2.6, WHITE), front.F.window(door, 1.6, 0.6, 1.25, WHITE, PANE, { depth: 0.1 }), front.F.slab(door - 0.3, door + 0.3, 0.06, 0.1, 0.75, 0.6, '#cfccc3'),
      ...arch(front.F, door, 1.0, 3.1, 0.5, BUFF, '#dedbd2', { deep: 0.3, out: 0.1, k: 6 }), ...[-0.65, 0.65].map((d) => front.F.slab(door + d - 0.14, door + d + 0.14, -0.04, 0.08, 0.5, 2.6, BUFF)),
      span(front, 0, 1.9, 0.02, 1.5, 0, 0.45, STONE), span(front, 0.4, 1.6, 1.5, 1.9, 0, 0.24, STONE), ...railing(front.F, Math.min(front.s(1.65), front.s(1.9)), Math.max(front.s(1.65), front.s(1.9)), 1.48, 0.45, 0.85, IRON, 0.14),
      ...bayWalls.flatMap(({ F }, i) => [...dressed(F, F.length / 2, 1.15, i === 1 ? 1.15 : 0.62, i === 1 ? 2.1 : 1.95), F.slab(-0.02, F.length + 0.02, -0.04, 0.1, 0, 0.6, STONE), F.slab(-0.05, F.length + 0.05, -0.04, 0.16, 3.52, 0.25, CREAM)]),
      span(front, 1.95, L + 0.03, -0.04, 0.07, 0, 0.6, STONE), span(outer, -0.03, 9, -0.04, 0.07, 0, 0.6, STONE),
      ...[[3.6, 1.4], [6.9, 1.4], [3.6, 4.95], [6.9, 4.95]].flatMap(([v, y]) => dressed(outer.F, outer.s(v!), y!, 0.8, 1.7)), ...[3.6, 8].map((v) => outer.F.window(outer.s(v), 8.1, 0.75, 1.3, WHITE, PANE)),
      span(outer, R, 9, -0.35, 0.08, P.top - 0.02, P.top + 0.16, BUFF), span(upper, 0, L, -0.35, 0.08, P.top - 0.02, P.top + 0.16, STONE),
      ...[10.6, 13.6].flatMap((v) => [4.5, 1.2].flatMap((y) => dressed(wing.F, wing.s(v - 9), y, 0.85, 1.8))), ...[1.6, 4.2].flatMap((u) => gridWindow(upper.F, upper.s(u), 8, 1.0, 1.5, 1, 2, WHITE, PANE)),
      ...[2, 5.6].flatMap((u) => gridWindow(back.F, back.s(u), 4.4, 1.0, 1.7, 1, 2, WHITE, PANE)), ...gridWindow(back.F, back.s(5.6), 1.2, 1.0, 1.7, 1, 2, WHITE, PANE), span(back, 1.5, 2.5, -0.02, 0.08, 0.3, 2.5, '#5c5f5c'), span(back, 1.2, 2.8, 0.02, 1.2, 0, 0.3, STONE),
      ...[back, wing].map((w) => span(w, 0, w.F.length, -0.3, 0.1, P.wing - 0.02, P.wing + 0.14, '#6b6763')),
    ]),
    { type: 'wallBands', parts: [at(3, 12)], bands: [[0, P.wing]], minLength: 1, depth: 0.03, colour: RED },
  ];
}
