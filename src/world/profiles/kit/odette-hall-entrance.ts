import type { RoofPart } from '../../appearance/profile.ts';
import { GAP, GLYPHS, lettering, SPACE, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { band, bar, box, BRASS, brick, BRICK, CONCRETE, fence, hull, IRON, lancet, pointed, POST, prism, range, SHADE, STEP, STONE, WEATHER, WOOD, type Pt } from './odette-hall-pieces.ts';
import { DOOR, GABLES, landing, LANDING, RAMP, rampNorth, rampSouth, side, STEPS, type AB } from './odette-hall-plan.ts';
import { GATE, MIDDLE } from './odette-hall-walls.ts';
import type { Face } from './stonework.ts';

const F = GATE.F, C = GATE.s(DOOR.a), Y = DOOR.floor;

function onArch(text: string, half: number, spring: number, rise: number, size: number, colour: string): RoofPart[] {
  const arc = [...lancet(half, spring, rise, 40).map(([d, y]): Pt => [-d, y]), ...lancet(half, spring, rise, 40).reverse().slice(1)], len = [0];
  arc.slice(1).forEach((p, i) => len.push(len[i]! + Math.hypot(p[0] - arc[i]![0], p[1] - arc[i]![1])));
  const total = len.at(-1)!, parts: RoofPart[] = [], h = 0.11 * size;
  let u = (total - textWidth(text, size)) / 2;
  for (const c of text) {
    const g = GLYPHS[c];
    if (!g) { u += SPACE * size; continue; }
    const m = u + (g.w * size) / 2, i = Math.max(1, len.findIndex((l) => l >= m)), p = arc[i - 1]!, q = arc[i]!, l = len[i]! - len[i - 1]!, k = (m - len[i - 1]!) / l, dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l, o: Pt = [C + p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const at = (a: number, b: number): Pt => { const x = (a - g.w / 2) * size, y = b * size; return [o[0] + x * dx - y * dy, o[1] + x * dy + y * dx]; };
    for (const [u0, v0, u1, v1] of g.strokes) { const a = at(u0, v0), b = at(u1, v1), n = Math.hypot(b[0] - a[0], b[1] - a[1]), du = ((b[0] - a[0]) / n) * h, dv = ((b[1] - a[1]) / n) * h; parts.push(F.solid([[a[0] - dv, a[1] + du], [b[0] - dv, b[1] + du], [b[0] + dv, b[1] - du], [a[0] + dv, a[1] - du]], 0.02, 0.07, colour)); }
    u += (g.w + GAP) * size;
  }
  return parts;
}

function door(): RoofPart[] {
  const { half, spring, rise } = DOOR, y0 = Y + spring, inner = half - 0.12, top = (h: number, extra: number): Pt[] => lancet(h, y0, rise + extra);
  const leaf = pointed(C, Y + 0.02, inner, y0, rise - 0.17), arch = top(half, 0), open = lancet(inner, y0, rise - 0.17), fine: RoofPart[] = [];
  const parts: RoofPart[] = [
    F.solid(leaf, -0.02, 0.03, WOOD), ...band(F, C, open, arch, -0.02, 0.055, POST), ...[1, -1].map((k) => F.solid(box(...([C + k * inner, C + k * half].sort((a, b) => a - b) as [number, number]), Y, y0), -0.02, 0.055, POST)),
    ...band(F, C, top(1.13, 0.36), top(1.27, 0.52), -0.02, 0.13, WEATHER),
  ];
  fine.push(...band(F, C, top(1.07, 0.3), top(1.14, 0.37), 0, 0.07, STONE), ...band(F, C, top(1.27, 0.52), top(1.3, 0.55), 0, 0.03, SHADE), ...band(F, C, arch, top(half + 0.025, 0.03), 0, 0.03, SHADE), bar(F, C - 0.012, C + 0.012, Y + 0.02, Y + spring + rise - 0.2, 0.045, SHADE), bar(F, C - half + 0.03, C + half - 0.03, Y + 0.02, Y + 0.17, 0.06, '#2f6155'));
  for (const k of [1, -1]) {
    const s = (d: number): number => C + k * d, span = (a: number, b: number): [number, number] => [Math.min(s(a), s(b)), Math.max(s(a), s(b))];
    fine.push(F.solid([[s(1.05), y0 - 0.02], [s(1.29), y0 - 0.02], [s(1.31), y0 + 0.1], [s(1.24), y0 + 0.22], [s(1.1), y0 + 0.22], [s(1.03), y0 + 0.1]].map(([a, b]): Pt => [a!, b! - 0.12]), 0, 0.18, STONE));
    for (const d of [0.13, 0.25, 0.37, 0.49]) { const e = open.findLast(([w]) => w >= d); fine.push(bar(F, s(d) - 0.006, s(d) + 0.006, Y + 0.17, (e?.[1] ?? y0) - 0.03, 0.034, '#5f3d26')); }
    for (const v of [0.45, 1.83]) {
      const y = Y + v, ring = (dy: number): RoofPart[] => range(8).map((i) => { const at = (j: number, r: number): Pt => [s(0.52) + r * Math.cos((j * Math.PI) / 4), y + dy + r * Math.sin((j * Math.PI) / 4)]; return F.solid([at(i, 0.075), at(i, 0.12), at(i + 1, 0.12), at(i + 1, 0.075)], 0.03, 0.05, POST); });
      fine.push(bar(F, ...span(0.1, 0.72), y - 0.028, y + 0.028, 0.05, POST), F.solid([[s(0.05), y], [s(0.13), y + 0.06], [s(0.2), y], [s(0.13), y - 0.06]], 0.03, 0.05, POST), ...ring(0.14), ...ring(-0.14), F.solid(range(6).map((i): Pt => [s(0.52) + 0.05 * Math.cos((i * Math.PI) / 3), y + 0.14 + 0.05 * Math.sin((i * Math.PI) / 3)]), 0.02, 0.055, POST), F.solid(range(6).map((i): Pt => [s(0.52) + 0.05 * Math.cos((i * Math.PI) / 3), y - 0.14 + 0.05 * Math.sin((i * Math.PI) / 3)]), 0.02, 0.055, POST));
    }
    fine.push(bar(F, ...span(0.05, 0.085), Y + 0.88, Y + 1.24, 0.1, IRON), F.solid(box(...span(1.52, 2.12), Y + 1.3, Y + 1.62), 0, 0.035, BRASS), ...[1.5, 1.39].map((y) => bar(F, ...span(1.6, 2.04), Y + y, Y + y + (y > 1.45 ? 0.05 : 0.025), 0.042, '#5b4c2a')));
    fine.push(F.solid([[s(1.98), 1.5], [s(2.42), 1.5], [s(2.36), 1.26], [s(2.02), 1.26]], 0.5, 0.82, STONE), F.solid([[s(2.03), 1.5], [s(2.37), 1.5], [s(2.4), 1.66], [s(2.32), 1.84], [s(2.08), 1.84], [s(2), 1.66]], 0.52, 0.8, '#8a8068'));
  }
  fine.push(...onArch('EDIFICE LOUIS L ODETTE HALL', 0.88, y0 + 0.02, rise + 0.1, 0.15, SHADE), ...lettering(F, C + 1.5, Y + 1.9, 0.17, '50', IRON, { bold: 0.2, t: 0.01, deep: 0.05 }));
  const p0 = 4.95, q = (d: number): [number, number] => [0.2 + d * 1.35, p0 + d * 1.05], pole = (d0: number, d1: number, r: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [d0, d1].flatMap((d) => { const [t, y] = q(d); return [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => F.at3(C + a!, t, y + b!)); }) });
  const cloth = (d0: number, d1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [d0, d1].flatMap((d) => { const [t, y] = q(d); return [[0, 0], [1, 1]].flatMap(([j]) => [F.at3(C - 0.012 + j! * 0.024 + d * 0.06, t, y), F.at3(C - 0.1 + j! * 0.024 - 0.3 * d, t - 0.16 * (1 - d), y - 1.02)]); }) });
  fine.push(bar(F, C - 0.09, C + 0.09, p0 - 0.22, p0 + 0.2, 0.06, '#c9c5ba'), pole(-0.12, 1.02, 0.028, '#a9a496'), pole(1.02, 1.07, 0.06, '#d8d4c8'), cloth(0.24, 0.42, '#a8312f'), cloth(0.42, 0.78, '#d9d6cf'), cloth(0.78, 0.96, '#a8312f'));
  return [...parts, ...nearOnly(fine), ...lantern(F, C)];
}
function lantern(W: Face, s: number): RoofPart[] {
  const y = 4.28, t = 0.3, r = 0.125, frame: RoofPart[] = [];
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) frame.push(W.solid(box(s + a * r - 0.018, s + a * r + 0.018, y, y + 0.42), t + b * r - 0.018, t + b * r + 0.018, IRON));
  return nearOnly([
    ...frame, W.solid(box(s - r - 0.02, s + r + 0.02, y - 0.03, y + 0.02), t - r - 0.02, t + r + 0.02, IRON), { type: 'crystal', colour: IRON, corners: [...[-1, 1].flatMap((a) => [-1, 1].map((b) => W.at3(s + a * (r + 0.03), t + b * (r + 0.03), y + 0.42))), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => W.at3(s + a * 0.05, t + b * 0.05, y + 0.56)))] },
    W.solid(box(s - 0.02, s + 0.02, y - 0.02, y + 0.03), 0, t, IRON), W.solid(box(s - 0.05, s + 0.05, y - 0.06, y + 0.5), 0, 0.03, IRON),
    { type: 'stripWindows', bar: 0.02, deep: 0.01, out: 0.004, colour: IRON, glass: '#cfcabb', windows: [{ left: W.at(s - r, t + r), right: W.at(s + r, t + r), y: y + 0.02, height: 0.4, lights: [1] }, { left: W.at(s + r, t + r), right: W.at(s + r, t - r), y: y + 0.02, height: 0.4, lights: [1] }, { left: W.at(s - r, t - r), right: W.at(s - r, t + r), y: y + 0.02, height: 0.4, lights: [1] }] },
  ]);
}

function rails(path: readonly (readonly [number, number, number])[]): RoofPart[] {
  return [...fence(path, 0.86, IRON, { pitch: 0.14, foot: 0.12, width: 0.018, rail: 0.035, thick: 0.02 }), ...path.slice(1).flatMap((q, i) => { const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.3)), d = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] as const, at = (k: number, e: number, y: number): [number, number, number] => [p[0] + (q[0] - p[0]) * k + d[0] * e, p[1] + (q[1] - p[1]) * k + d[1] * e, p[2] + (q[2] - p[2]) * k + y];
    return nearOnly([hull(IRON, ...[0, 1].flatMap((k) => [-0.018, 0.018].flatMap((e) => [at(k, e, 1.05), at(k, e, 1.09)]))), ...range(n + 1).map((j) => { const [a, b, y] = at(j / n, 0, 0); return prism([[a - 0.016, b - 0.016], [a + 0.016, b - 0.016], [a + 0.016, b + 0.016], [a - 0.016, b + 0.016]], y, y + 1.07, IRON); })]); })];
}

function steps(): RoofPart[] {
  const L = LANDING, c = DOOR.a, R = RAMP, parts: RoofPart[] = [], fine: RoofPart[] = [], out = landing();
  parts.push(prism(out, Y - 0.16, Y, CONCRETE), prism(landing(0.05), 0, Y - 0.15, BRICK));
  const east = side([L.e - 0.62, L.s], [L.e, 10.25]), flank = side([L.e, 10.25], [L.e, L.back]), near = side([c + 1.45, L.s], [L.e - 0.62, L.s]), west = side([L.w, L.s], [c - 1.45, L.s]);
  for (const w of [east, flank, near, west]) fine.push(brick(w.F, [[0, 0.045], [w.F.length, 0.045]], 0, Y - 0.16, 0.12, false));
  STEPS.forEach(({ y, outline }) => { parts.push(prism(outline(), y - 0.14, y, STEP), prism(outline(0.03), 0, y - 0.12, STEP)); });
  const slope = (a0: number, a1: number, b0: number, b1: number, y: (a: number) => number): RoofPart => hull(CONCRETE, ...[a0, a1].flatMap((a) => [b0, b1].flatMap((b) => [[a, b, 0], [a, b, Math.max(0.012, y(a))]] as const)));
  parts.push(slope(R.turn, L.w, R.n0, R.n1, rampNorth), slope(R.turn, R.foot, R.s0, R.s1, rampSouth), prism([[R.w, R.n0], [R.turn, R.n0], [R.turn, R.s1], [R.w, R.s1]], 0, R.mid, CONCRETE));
  const S = L.s - 0.08, m = R.n1 - 0.05, n = R.n0 + 0.05, w = R.w + 0.05, s = R.s1 - 0.05;
  parts.push(
    ...rails([[L.w + 0.06, L.back + 0.6, Y], [L.w + 0.06, n, Y], [R.turn, n, R.mid], [w, n, R.mid], [w, s, R.mid], [R.turn, s, R.mid], [R.foot, s, 0]]),
    ...rails([[R.foot, R.s0 + 0.05, 0], [R.turn + 0.2, R.s0 + 0.05, rampSouth(R.turn + 0.2)]]), ...rails([[R.turn + 0.2, m, rampNorth(R.turn + 0.2)], [L.w, m, Y], [c - 1.47, S, Y], [c - 1.24, S + 0.14, Y]]),
    ...rails([[c + 1.24, S + 0.14, Y], [c + 1.47, S, Y], [L.e - 0.62 - 0.03, S, Y], [L.e - 0.07, 10.22, Y], [L.e - 0.07, L.back + 0.6, Y]]),
  );
  for (const k of [1, -1]) {
    const a0 = c + k * 1.2, a1 = c + k * 1.36, b1 = STEPS[0]!.outline()[3]![1] - 0.1, pts = [[a0, 10.95, Y + 0.92], [a0 + k * 0.02, 11.18, Y + 0.9], [a1, b1, 1.02]] as const;
    pts.slice(1).forEach((q, i) => { const p = pts[i]!; parts.push(hull(IRON, ...[p, q].flatMap(([a, b, y]) => [[a - 0.024, b, y - 0.03], [a + 0.024, b, y - 0.03], [a + 0.024, b, y + 0.02], [a - 0.024, b, y + 0.02]] as const))); });
    for (const [a, b, y, top] of [[a0, 11.0, Y, Y + 0.92], [(a0 + a1) / 2, 11.65, 0.5, 1.46], [a1, b1, 0.18, 1.02]] as const) fine.push(prism([[a - 0.018, b - 0.018], [a + 0.018, b - 0.018], [a + 0.018, b + 0.018], [a - 0.018, b + 0.018]], y, top, IRON));
  }
  for (const [a, b] of [[c - 2.05, 9.95], [c + 2.3, 9.55]] as const) {
    const oct = (r: number, y: number): [number, number, number][] => range(8).map((i) => [a + r * Math.cos((i * Math.PI) / 4), b + r * Math.sin((i * Math.PI) / 4), y]), turn = (r0: number, y0: number, r1: number, y1: number, colour = POST): RoofPart => hull(colour, ...oct(r0, y0), ...oct(r1, y1));
    parts.push(turn(0.11, Y + 0.3, 0.085, Y + 0.88)); fine.push(turn(0.2, Y, 0.17, Y + 0.12), turn(0.15, Y + 0.12, 0.15, Y + 0.28), turn(0.17, Y + 0.27, 0.12, Y + 0.33), turn(0.11, Y + 0.88, 0.11, Y + 0.93), turn(0.1, Y + 0.93, 0.03, Y + 1.06));
    fine.push(...range(8).map((i) => { const q = ((i + 0.5) * Math.PI) / 4, u = (r: number, y: number, e: number): [number, number, number] => [a + r * Math.cos(q) - e * Math.sin(q), b + r * Math.sin(q) + e * Math.cos(q), y]; return hull('#565c63', ...([[0.06, 0.13, 0.36], [0.04, 0.105, 0.86]] as const).flatMap(([r0, r1, y]) => [u(r0, Y + y, -0.02), u(r0, Y + y, 0.02), u(r1, Y + y, 0.02), u(r1, Y + y, -0.02)])); }));
  }
  const button: AB = [c - 1.45, 9.3];
  fine.push(prism([[button[0] - 0.05, button[1] - 0.06], [button[0] + 0.05, button[1] - 0.06], [button[0] + 0.05, button[1] + 0.06], [button[0] - 0.05, button[1] + 0.06]], Y, Y + 1.12, IRON), prism([[button[0] - 0.035, button[1] + 0.05], [button[0] + 0.035, button[1] + 0.05], [button[0] + 0.035, button[1] + 0.075], [button[0] - 0.035, button[1] + 0.075]], Y + 0.92, Y + 1.02, '#b9bcc0'));
  return [...parts, ...nearOnly(fine)];
}

export const entrance = (): RoofPart[] => [...door(), ...steps(), ...lantern(MIDDLE.F, MIDDLE.s(GABLES[1]) + 0.9)];
