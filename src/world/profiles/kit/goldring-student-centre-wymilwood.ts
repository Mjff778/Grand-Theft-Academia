import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, CHIMNEY, FLIGHT, FLOOR, KERB, LANDING, LOW, onFlight, onSteps, PIER, pierAt, PLANTER, PLANTER_TOP, RANGE, ROOF, roofTop, STEPS, STEPS_LENGTH, WING, type UV } from './goldring-student-centre-plan.ts';
import { bar, box, chance, face, facing, facingE, facingN, facingS, facingW, glassRail, hull, level, pane, poly, range, slab, strip, upright, type Front } from './goldring-student-centre-tools.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { wallFrame } from './wall-frame.ts';


export const BRICK = '#7c6251', MORTAR = '#988877';
export const CREAM = '#c3bca9';
const SPANDREL = '#a8a38d', APRON = '#cdc9bd';
export const WOOD = '#5c4030', FASCIA = '#4a3a30';
const SLATE = '#5e4e44', PANE = '#46524f', DARK = '#35403d', STEEL = '#a8aaa6', EDGE = '#a5bcb4', PAVING = '#8f8c85', GRANITE = '#b7b4ac', CONCRETE = '#a19f98';
export const GRASS = ['#6f6947', '#5a6139', '#7d7352', '#4e5733'];

export function grasses(F: Front, a: number, b: number, rows: readonly number[], y: number, h: number, k: number): RoofPart[] {
  const n = Math.round((b - a) / 0.55), w = (b - a) / n;
  return rows.flatMap((t, r) => range(n).flatMap((i): RoofPart[] => {
    const id = k + r * 41 + i, up = h * (0.35 + 0.75 * chance(id, 6)), s = a + i * w + (r % 2) * 0.2;
    if (chance(id, 9) < 0.2) return [];
    return [{ type: 'flecks', faces: [{ left: at(...F.p(s - 0.12, t)), right: at(...F.p(s + w + 0.12, t)), y0: y - 0.05, y1: y + up * 0.55 }, { left: at(...F.p(s + 0.08, t + 0.05)), right: at(...F.p(s + w - 0.08, t + 0.05)), y0: y + up * 0.4, y1: y + up }], density: 75, size: 0.2, colours: id % 3 ? GRASS : GRASS.slice(1, 4) }];
  }));
}
const gable = (u0: number, u1: number, v0: number, v1: number, y: number, colour: string): RoofPart =>
  hull([u0, u1].flatMap((u) => [[v0, y], [v1, y], [v1, roofTop(v1) - 0.2], [ROOF.ridge, ROOF.top - 0.2], [v0, roofTop(v0) - 0.2]].map(([v, h]) => at3(u, h!, v!))), colour);
function slope(u0: number, u1: number, vEave: number): RoofPart[] {
  const plate = (a: number, b: number, v0: number, v1: number, up: number, down: number, colour: string): RoofPart =>
    hull([a, b].flatMap((u) => [v0, v1].flatMap((v) => [at3(u, roofTop(v) + up, v), at3(u, roofTop(v) - down, v)])), colour);
  const d = Math.sign(vEave - ROOF.ridge);
  return [
    plate(u0, u1, ROOF.ridge, vEave, 0, ROOF.thick - 0.04, SLATE), plate(u0 - 0.02, u1 + 0.02, vEave - d * 0.12, vEave + d * 0.04, 0.03, ROOF.thick + 0.02, FASCIA),
    plate(u0 - 0.03, u0 + 0.1, ROOF.ridge, vEave, 0.03, ROOF.thick, FASCIA), plate(u1 - 0.1, u1 + 0.03, ROOF.ridge, vEave, 0.03, ROOF.thick, FASCIA),
    plate(u0 + 0.1, u1 - 0.1, vEave - d * 1.6, vEave - d * 0.1, -0.2, ROOF.thick, CREAM),
  ];
}
const beam = (u: number, v: number, w = 0.3): RoofPart =>
  hull([u, u + w].flatMap((x) => [at3(x, roofTop(v) - 0.26, v), at3(x, 7.2, v), at3(x, 6.93, ROOF.s + 0.26), at3(x, 7.24, ROOF.s + 0.26), at3(x, 7.28, ROOF.s)]), CREAM);

function window(F: Front, s0: number, s1: number, y0: number, y1: number, t = 0): RoofPart[] {
  const m = s0 + (s1 - s0) * 0.34, h = y0 + (y1 - y0) * 0.3;
  return [strip([pane(F, s0, s1, y0, y1, t, [0.34, 0.66], PANE)], WOOD, { bar: 0.09, deep: 0.1, out: 0.03 }), ...nearOnly([slab(F, s0, m, t, t + 0.1, h - 0.035, h + 0.035, WOOD), slab(F, s0 - 0.03, s1 + 0.03, t - 0.02, t + 0.13, y0 - 0.06, y0, CREAM)])];
}
const door = (F: Front, s0: number, s1: number, y: number, h: number, head: number, t = 0): RoofPart[] => [
  strip([pane(F, s0, s1, y + 0.25, y + h, t, [1], DARK), pane(F, s0, s1, y + h, head, t, [1], DARK)], WOOD, { bar: 0.14, deep: 0.11, out: 0.03 }), slab(F, s0, s1, t - 0.05, t + 0.09, y, y + 0.27, WOOD),
  ...nearOnly([slab(F, s1 - 0.17, s1 - 0.12, t + 0.1, t + 0.18, y + 0.7, y + 1.75, STEEL)]),
];

export function longRange(): RoofPart[] {
  const parts: RoofPart[] = [], ends: [number, number][] = range(7).map((i) => [i === 0 ? RANGE.w : pierAt(i - 1) + PIER.w, i === 6 ? RANGE.e : pierAt(i)]);
  const headLow = 1.36, slabTop = FLOOR, sill = 2.33, head = 4.18, up = [5.3, 7.36] as const;
  ends.forEach(([a, b], i) => {
    const back = i >= 2 && i <= 4, F = facingS(a, back ? PIER.back + 0.07 : RANGE.glass), G = facingS(a, RANGE.glass), w = b - a;
    parts.push(...window(F, 0.04, w - 0.04, 0.06, headLow, 0.02), slab(F, 0, w, -0.02, 0.04, headLow, 1.6, CREAM));
    if (i === 2 || i === 4) parts.push(...door(F, 0.05, 1.05, slabTop, 2, head - 0.02, 0.02), slab(F, 1.05, w, -0.02, 0.05, slabTop, sill, APRON), strip([pane(F, 1.1, w - 0.04, sill, head - 0.02, 0.02, [1], PANE)], WOOD, { bar: 0.09, deep: 0.1, out: 0.03 }));
    else parts.push(slab(F, 0, w, -0.02, 0.05, slabTop, sill, APRON), ...window(F, 0.04, w - 0.04, sill, head - 0.02, 0.02));
    if (back) parts.push(slab(G, 0, w, -0.95, 0, head, 7.45, CREAM));
    parts.push(slab(G, 0, w, -0.02, 0.05, head, up[0], SPANDREL), ...window(G, 0.04, w - 0.04, up[0], up[1], 0.02), slab(G, 0, w, -0.1, 0.05, up[1], roofTop(RANGE.glass) - 0.24, CREAM), ...nearOnly([slab(G, w * 0.5 - 0.012, w * 0.5 + 0.012, 0.04, 0.056, head + 0.02, up[0] - 0.07, '#89846f')]));
  });
  for (const k of range(6)) parts.push(slab(facingS(pierAt(k), PIER.front), 0, PIER.w, -0.3, 0, 7.2, roofTop(PIER.front) - 0.24, CREAM), beam(pierAt(k) + 0.11, PIER.front - 0.02));
  parts.push(beam(RANGE.w - 0.36, RANGE.front - 0.05), beam(RANGE.e + 0.2, RANGE.front - 0.05));
  const v = 11.55, u0 = RANGE.w + 0.03, u1 = RANGE.e - 0.02;
  parts.push(box([u0, PIER.back + 0.05, u1, v], slabTop - 0.14, slabTop, CREAM), ...glassRail([u0, v - 0.04], [u1, v - 0.04], slabTop, { gap: 1.74, height: 1, rail: STEEL, edge: EDGE }));
  parts.push(...nearOnly(range(7).map((k) => box([pierAt(k) - 1.74, v - 0.12, pierAt(k) - 1.69, v - 0.07], 0, slabTop - 0.1, STEEL))));
  for (const u of [RANGE.w - 0.28, RANGE.end - 0.2]) parts.push(...nearOnly([box([u, RANGE.front, u + 0.09, RANGE.front + 0.1], 0, 7.4, FASCIA)]));
  const R = facingE(RANGE.w, RANGE.front);
  for (const [y0, y1] of [[2.75, 3.75], [5.55, 6.75]] as const) parts.push(strip([pane(R, 0.65, 1.25, y0, y1)], WOOD, { bar: 0.08, deep: 0.08, out: 0.03 }));
  return parts;
}

export function roofs(): RoofPart[] {
  const parts = [...slope(ROOF.w, ROOF.e, ROOF.s), ...slope(ROOF.w, -15.1, ROOF.nW), ...slope(-15.2, 8.95, ROOF.nE)];
  parts.push(gable(WING.w, WING.w + 0.35, WING.n, RANGE.front, 6.8, BRICK), gable(RANGE.e, RANGE.end, RANGE.n, RANGE.front, 7.2, BRICK), gable(RANGE.w - 0.2, RANGE.w, WING.n, 4, 6.8, BRICK), box([WING.w, WING.n, RANGE.w, WING.n + 0.3], 6.8, roofTop(WING.n) - 0.2, BRICK), box([RANGE.w, RANGE.n, 8.9, RANGE.n + 0.3], 7.2, roofTop(RANGE.n) - 0.2, CREAM), box([WING.w, RANGE.front - 0.3, RANGE.w, RANGE.front], 7.3, roofTop(RANGE.front) - 0.2, BRICK));
  const { w, e, n, s, top } = CHIMNEY;
  parts.push(box([w - 0.05, n - 0.05, e + 0.05, s + 0.05], top - 0.01, top + 0.09, '#3f3a37'));
  parts.push(...level([face(facingS(w, s), 0, e - w, 10.7, 11.1), face(facingE(e, s), 0, s - n, 10.7, 11.1), face(facingW(w, n), 0, s - n, 10.7, 11.1)], [10.9], 0.06, '#6e574c'));
  parts.push(box([WING.w, -2, RANGE.w, WING.n], 3.7, 4.02, '#8b8a84'), box([RANGE.w - 0.3, WING.n - 0.45, -9.1, RANGE.n], 3.62, 4, '#8b8a84'), box([RANGE.w - 0.2, WING.n - 0.5, -9.2, WING.n - 0.4], 3.6, 4.03, FASCIA));
  const N = facingN(-9.1, WING.n);
  parts.push(strip([pane(N, 0.1, 2.2, 1, 3.6, 0.08, [1, 1], DARK), pane(N, 2.3, 6.1, 1.36, 3.6, 0.08, [1, 1, 1], DARK)], WOOD, { bar: 0.09, deep: 0.1, out: 0.03 }));
  const C = facingN(-9.3, RANGE.n), B = facingN(RANGE.w, WING.n);
  parts.push(strip([pane(C, 0.9, 2.3, 5, 6.5, 0, [1, 1]), pane(C, 3.9, 5.3, 5, 6.5, 0, [1, 1]), pane(B, 1.2, 2.8, 4.9, 6.4, 0, [1, 1]), pane(B, 4.6, 6.2, 4.9, 6.4, 0, [1, 1]), pane(B, 7.8, 9.4, 4.9, 6.4, 0, [1, 1])], WOOD, { bar: 0.08, deep: 0.08, out: 0.03, glass: PANE }));
  const W = facingW(WING.w, WING.n);
  parts.push(strip([pane(W, 3, 4.2, 5, 6.5, 0, [1, 1]), pane(W, 8.4, 9.6, 5, 6.5, 0, [1, 1])], WOOD, { bar: 0.08, deep: 0.08, out: 0.03, glass: PANE }));
  return parts;
}

export function entranceWing(): RoofPart[] {
  const parts: RoofPart[] = [], F = facingS(WING.w, RANGE.front), s = (u: number): number => u - WING.w;
  const [a, b] = [s(-20.6), s(-17.4)], rows = [[4.4, 5.02], [5.02, 5.64], [5.64, 6.95]] as const;
  parts.push(strip(rows.map(([y0, y1]) => pane(F, a, b, y0, y1, 0, [1, 1, 1, 1], PANE)), WOOD, { bar: 0.08, deep: 0.1, out: 0.03 }), slab(F, a - 0.05, b + 0.05, 0, 0.12, 4.3, 4.4, CREAM), slab(F, a - 1.2, s(RANGE.w), 0, 0.04, 3.9, 4.3, FASCIA));
  for (const u of [-25.95, -22.8, -19.3]) parts.push(beam(u, RANGE.front - 0.05));
  const D = facingS(-20.62, RANGE.front), y = LANDING;
  parts.push(strip([pane(D, 0.04, 0.78, y + 0.1, 2.75, 0.02, [1], DARK), pane(D, 0.78, 1.68, y + 0.25, 2.75, 0.04, [1], DARK), pane(D, 1.68, 2.58, y + 0.25, 2.75, 0.04, [1], DARK), pane(D, 2.58, 3.28, y + 0.1, 2.75, 0.02, [1], DARK), pane(D, 0.04, 3.28, 2.82, 3.56, 0.02, [1, 1, 1, 1], DARK)], WOOD, { bar: 0.12, deep: 0.11, out: 0.03 }));
  parts.push(slab(D, 0.78, 2.58, 0, 0.12, y, y + 0.27, WOOD), slab(D, 0.02, 3.3, 0, 0.13, 2.72, 2.84, WOOD), ...nearOnly([1.55, 1.76].map((m) => slab(D, m - 0.025, m + 0.025, 0.12, 0.2, y + 0.7, y + 1.7, STEEL))));
  const L = STEPS_LENGTH;
  parts.push(poly([onSteps(0.06, 1.2), onSteps(L + 0.45, 1.2), [-17.8, RANGE.front], [-20.64, RANGE.front]], 0, LANDING, PAVING));
  for (const k of range(STEPS.n - 1)) parts.push(poly([onSteps(0.04, k * STEPS.run), onSteps(L + 0.12 * k, k * STEPS.run), onSteps(L + 0.12 * k, k * STEPS.run + 0.55), onSteps(0.04, k * STEPS.run + 0.55)], 0, ((k + 1) * LANDING) / STEPS.n, PAVING));
  const H = (t: number, h: number): CrystalPoint => { const p = onSteps(0.12, t); return [p[0], h, p[1]]; };
  parts.push(bar(H(-0.1, 1.05), H(1.3, 1.72), 0.05, '#cfcdc4'), bar(H(1.3, 1.72), H(3, 1.72), 0.05, '#cfcdc4'), ...nearOnly([bar(H(-0.1, 0), H(-0.1, 1.05), 0.045, '#cfcdc4')]));

  const A = facing(LOW.a, LOW.b), E = facing(LOW.b, LOW.c), W = facing(LOW.w, LOW.a);
  parts.push(strip([pane(A, 0.12, A.length - 0.06, 2.85, 3.56, 0.07, [1, 1, 1, 1, 1, 1], PANE), pane(E, 0.06, E.length - 0.06, 2.85, 3.56, 0, [1, 1, 1], PANE), pane(W, 0.1, W.length - 0.12, 2.85, 3.56, 0.07, [1, 1, 1, 1, 1, 1], PANE), pane(A, 1.1, 5, 0.04, 0.5, 0.07, [1, 1, 1], DARK)], WOOD, { bar: 0.08, deep: 0.08, out: 0.03 }));
  parts.push(poly([[-28.6, 18.6], [-15.9, 14.5], [-15.9, 12.45], [-25.9, 12.45], [-25.9, 10.95], [-28.2, 10.95], [-28.3, 12.1], [-30, 12.1]], 3.6, 3.93, SLATE));
  const edge = facing([-28.6, 18.6], [-15.9, 14.5]), left = facing([-30, 12.1], [-28.6, 18.6]);
  parts.push(slab(edge, -0.02, edge.length, -0.08, 0.03, 3.6, 3.96, FASCIA), slab(left, 0, left.length, -0.08, 0.03, 3.6, 3.96, FASCIA), slab(facingE(-15.9, 14.5), 0, 2, -0.08, 0.03, 3.6, 3.96, FASCIA));
  parts.push(poly([onEdge(edge, 0.3, -0.35), onEdge(edge, edge.length - 0.1, -0.35), [-16, 12.55], [-20.6, 12.55], [LOW.b[0] - 0.05, LOW.b[1] + 0.02], [LOW.a[0], LOW.a[1] + 0.02]], 3.56, 3.61, '#cdb9b2'));
  parts.push(...nearOnly(range(12).map((k) => slab(edge, 0.45 + k * 1.06, 0.6 + k * 1.06, -0.9, -0.05, 3.42, 3.6, FASCIA))));
  return parts;
}
const onEdge = (F: Front, s: number, t: number): UV => F.p(s, t);

export function streetFront(): RoofPart[] {
  const parts: RoofPart[] = [], P = PLANTER, top = PLANTER_TOP, BOARDS = '#7e5738';
  parts.push(poly(P, 0, top - 0.06, '#4a3b2c'));
  const front = facing([-17.34, 15.02], [-12.56, 12.24]), side = facing(P[5]!, P[0]!);
  parts.push(slab(front, 0, front.length, -0.12, 0.07, 0, top + 0.02, BOARDS), slab(side, 0.05, side.length + 0.06, -0.1, 0.07, 0, top + 0.02, BOARDS), slab(facingE(-12.6, 12.24), 0, 1.3, -0.1, 0.03, 0, top + 0.02, BOARDS));
  parts.push(...level([face(front, 0, front.length, 0, top, 0.07), face(side, 0.05, side.length, 0, top, 0.07)], [0.18, 0.36, 0.54, 0.72, 0.9], 0.02, '#553c27'));
  const B = wallFrame(at(...front.p(0, 0.07)), at(...front.p(front.length, 0.07)), at(-15, 10));
  parts.push(...nearOnly([slab(front, 3.1, 4.75, 0.05, 0.1, 0.4, 0.9, '#2f3a34')]), ...[...lettering(B, 3.23, 0.55, 0.19, 'NED', '#ece4cf', { bold: 0.2, t: 0.02, deep: 0.04 }), ...lettering(B, 3.68, 0.55, 0.19, 'S CAFE', '#ece4cf', { bold: 0.2, t: 0.02, deep: 0.04 })].flatMap((p) => nearOnly([p])));
  const W = FLIGHT.width, step = (s0: number, s1: number, h: number): RoofPart => poly([onFlight(s0, 0.02), onFlight(s1, 0.02), onFlight(s1, W), onFlight(s0, W)], 0, h, PAVING);
  parts.push(step(0.3, 2.05, FLIGHT.top), step(0, 2.35, FLIGHT.top / 2));
  for (const t of [W * 0.5, W - 0.05]) { const p = (s: number, h: number): CrystalPoint => { const q = onFlight(s, t); return [q[0], h, q[1]]; }; parts.push(bar(p(0.35, 1.2), p(2.1, 1.2), 0.05, STEEL), bar(p(2.1, 1.2), p(2.75, 0.9), 0.05, STEEL), ...nearOnly([bar(p(0.35, 0.3), p(0.35, 1.2), 0.045, STEEL), bar(p(2.05, 0.3), p(2.05, 1.2), 0.045, STEEL)])); }
  parts.push(box([KERB.w + 2.4, KERB.n, 9.1, KERB.s], 0, KERB.top, GRANITE), box([-12.7, KERB.bed, KERB.e, KERB.n + 0.02], 0, 0.25, '#54452f'), box([9.05, 12.5, KERB.wall, 19.4], 0, 1.28, CONCRETE));
  parts.push(upright(facingE(KERB.wall, 19.4), [1.72, 3.45, 5.17], 0, 1.27, 0.03, '#85837c'), upright(facingS(KERB.w + 2.4, KERB.s), range(10).map((i) => 1.8 + 2.05 * i), 0, KERB.top, 0.02, '#8f8c85'));
  parts.push(...nearOnly(range(26).map((i) => { const u = -12.4 + i * 0.83 + chance(i) * 0.2, r = 0.3 + chance(i, 2) * 0.2; return stone(u, KERB.bed + 0.1 + chance(i, 5) * 0.2, r, i); })));
  parts.push(...grasses(facingS(-12.4, KERB.n), 0, 21.4, [-1.7, -1.25, -0.8, -0.35], 0.25, 0.6, 0), ...grasses(front, 0.2, front.length - 0.2, [-0.35, -0.8], top - 0.05, 0.7, 90));
  parts.push(box([-15.5, 10.9, 8.6, 16.1], 0, 0.03, '#8d8a83'));
  return parts;
}
const stone = (u: number, v: number, r: number, k: number): RoofPart => hull([[0.9, 0], [1, 0.5], [0.6, 1]].flatMap(([g, h]) => range(6).map((i) => { const q = (i / 6) * Math.PI * 2, m = r * g! * (0.75 + 0.4 * chance(k, i)); return at3(u + Math.cos(q) * m * 1.25, 0.1 + h! * r * 1.15, v + Math.sin(q) * m * 0.8); })), ['#a09b8e', '#8f8a7e', '#b0a999'][k % 3]!);
