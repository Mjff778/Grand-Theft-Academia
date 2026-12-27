import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';
import { BUTTRESS, CORE, DOOR_WALL, FACE_KEYS, onFace, rect, SCREEN, uv, type FaceKey } from './kit/soldiers-tower-plan.ts';


const STONE = '#7d7462';
const LIME = '#b8ad95';
const WEATHER = '#968e7c';
const FILL = '#877e6c';
const PLINTH = '#8f8676';
const SHADE = '#6a6255';
const QUOIN = '#9d917b';
const TRACERY = '#948a76';
const PANEL = '#c4b495';
const LETTER = '#a39377';
const VAULT = '#a89773';
const GLASS = '#343d44', VOID = '#202123', LOUVRE = '#3b3b3a', IRON = '#2a2b2d', GOLD = '#d9b863', BRONZE = '#4d4434', LEAD = '#6d7173';

type ST = [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
const slope = (F: Face, s0: number, s1: number, section: readonly (readonly [t: number, y: number])[], colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => section.map(([t, y]) => F.at3(s, t, y))) });
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });

interface Arch { a: number; y: number; h: number }
const arch = (a: number, y: number, h: number): Arch => ({ a, y, h });
const rise = ({ a, h }: Arch, d: number): number => {
  const x = Math.min(Math.abs(d), a);
  if (h < a) return h * Math.sqrt(1 - (x / a) ** 2);
  const r = (a * a + h * h) / (2 * a), c = r - a;
  return Math.sqrt(Math.max(0, r * r - (x + c) ** 2));
};
const steps = (k: number): number[] => range(2 * k + 1).map((i) => Math.sin((Math.PI / 2) * (i / k - 1)));
const curve = (s: number, A: Arch, k = 5): ST[] => steps(k).map((f) => [s + f * A.a, A.y + rise(A, f * A.a)]);
const opening = (s: number, A: Arch, foot: number, k = 5): ST[] => [...curve(s, A, k), [s + A.a, foot], [s - A.a, foot]];
const ring = (F: Face, s: number, inner: Arch, outer: Arch, t0: number, t1: number, colour: string, k = 5): RoofPart[] => {
  const p = curve(s, inner, k), q = curve(s, outer, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, t1, colour));
};
const spandrel = (F: Face, s: number, A: Arch, s0: number, s1: number, top: number, t0: number, t1: number, colour: string, k = 4): RoofPart[] =>
  range(k).flatMap((i) => {
    const a = s0 + (i * (s1 - s0)) / k, b = s0 + ((i + 1) * (s1 - s0)) / k;
    const ya = A.y + rise(A, a - s), yb = A.y + rise(A, b - s);
    return Math.min(ya, yb) > top - 0.05 ? [] : [F.solid([[a, ya], [b, yb], [b, top], [a, top]], t0, t1, colour)];
  });
const roll = (F: Face, s: number, A: Arch, w: number, foot: number, t0: number, t1: number, colour: string): RoofPart[] => [
  ...ring(F, s, A, arch(A.a + w, A.y, A.h + w), t0, t1, colour),
  ...[-1, 1].map((d) => bar(F, s + d * A.a, s + d * (A.a + w), foot, A.y, t0, t1, colour)),
];
const quoins = (F: Face, x: number, d: number, y0: number, y1: number, t1: number, colour = QUOIN, h = 0.46): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / h)), g = (y1 - y0) / n;
  return range(n).map((i) => bar(F, x, x + d * (i % 2 ? 0.12 : 0.27), y0 + i * g, y0 + (i + 1) * g - 0.015, -0.05, t1, colour));
};

const T = (k: FaceKey): Face => face(onFace(k, 0, 0), onFace(k, 10, 0), onFace(k, 0, -3));
const span = (k: FaceKey): number => (k === 's' || k === 'n' ? CORE.hu : CORE.hv);
const HW = BUTTRESS.w / 2;
const OUT_A = BUTTRESS.rubble[0][0], OUT_B = BUTTRESS.rubble[1][0], OUT_C = BUTTRESS.rubble[2][0], OUT_D = BUTTRESS.pale[0];
const TOP_A = BUTTRESS.rubble[0][1], TOP_B = BUTTRESS.rubble[1][1], TOP_C = BUTTRESS.rubble[2][1], TOP_D = BUTTRESS.pale[1];

const setOff = (F: Face, s: number, w: number, y: number, out: number, next: number, up = 0.6): RoofPart =>
  slope(F, s - w / 2 - 0.05, s + w / 2 + 0.05, [[out + 0.07, y - 0.12], [out + 0.07, y + 0.02], [next - 0.05, y + up], [next - 0.05, y - 0.12]], WEATHER);
const gablet = (F: Face, s: number, w: number, y: number, out: number, high = 1.2): RoofPart[] => {
  const apex = y + high, a = w / 2;
  return [
    F.solid([[s - a, y - 0.12], [s + a, y - 0.12], [s, apex]], out - 0.2, out + 0.05, LIME),
    ...[-1, 1].map((d) => F.solid([[s + d * (a + 0.09), y - 0.22], [s + d * (a + 0.09), y + 0.02], [s, apex + 0.16], [s, apex - 0.08]], out - 0.22, out + 0.14, WEATHER)),
    ...nearOnly([
      F.solid([[s - 0.2, y + 0.16], [s + 0.2, y + 0.16], [s, y + high * 0.66]], out, out + 0.08, SHADE),
      bar(F, s - 0.05, s + 0.05, y + 0.08, y + high * 0.56, out, out + 0.11, LIME),
      bar(F, s - 0.09, s + 0.09, apex + 0.06, apex + 0.3, out - 0.12, out + 0.08, LIME),
      ...[-1, 1].map((d) => bar(F, s + d * (a + 0.08) - 0.09, s + d * (a + 0.08) + 0.09, y - 0.36, y - 0.1, out - 0.1, out + 0.16, WEATHER)),
    ]),
  ];
};

const buttress = (F: Face, s: number): RoofPart[] => [
  bar(F, s - HW - 0.14, s + HW + 0.14, 0, 0.82, -0.1, OUT_A + 0.27, PLINTH),
  slope(F, s - HW - 0.14, s + HW + 0.14, [[OUT_A + 0.27, 0.8], [OUT_A + 0.13, 1.06], [0, 1.06], [0, 0.8]], WEATHER),
  bar(F, s - HW - 0.07, s + HW + 0.07, 0.8, 1.86, -0.1, OUT_A + 0.12, PLINTH),
  slope(F, s - HW - 0.07, s + HW + 0.07, [[OUT_A + 0.14, 1.84], [OUT_A - 0.02, 2.14], [0, 2.14], [0, 1.84]], WEATHER),
  setOff(F, s, BUTTRESS.w, TOP_A, OUT_A, OUT_B), ...gablet(F, s, BUTTRESS.w, TOP_A, OUT_A),
  setOff(F, s, BUTTRESS.w, TOP_B, OUT_B, OUT_C), ...gablet(F, s, BUTTRESS.w, TOP_B, OUT_B),
  bar(F, s - HW - 0.015, s + HW + 0.015, TOP_B + 0.5, TOP_C, OUT_C - 0.05, OUT_C + 0.07, LIME),
  setOff(F, s, BUTTRESS.w, TOP_C, OUT_C + 0.06, OUT_D), ...gablet(F, s, BUTTRESS.w, TOP_C, OUT_C + 0.06),
  bar(F, s - 0.57, s + 0.57, TOP_C - 0.05, TOP_D, -0.2, OUT_D, LIME),
  ...gablet(F, s, 1.14, TOP_D - 1.2, OUT_D),
  setOff(F, s, 1.14, TOP_D, OUT_D, 0.45, 0.45),
  bar(F, s - 0.38, s + 0.38, TOP_D, TOP_D + 1.3, -0.25, 0.48, LIME),
  setOff(F, s, 0.76, TOP_D + 1.3, 0.48, 0.42, 0.2),
  bar(F, s - 0.2, s + 0.2, TOP_D + 1.35, 36.75, 0.02, 0.42, LIME),
  loft([F.at(s - 0.24, -0.02), F.at(s + 0.24, -0.02), F.at(s + 0.24, 0.46), F.at(s - 0.24, 0.46)], 36.75, [F.at(s, 0.22)], 38.45, LIME),
  ...nearOnly([
    ...[-1, 1].map((d) => F.solid([[s - 0.27, 36.55], [s + 0.27, 36.55], [s, 37.05]], d < 0 ? -0.02 : 0.41, d < 0 ? 0.04 : 0.48, LIME)),
    bar(F, s - 0.14, s + 0.14, 38.0, 38.12, 0.08, 0.36, LIME), bar(F, s - 0.05, s + 0.05, 38.35, 38.7, 0.17, 0.27, LIME),
    ...[37.3, 37.68].flatMap((y) => [-1, 1].map((d) => bar(F, s + d * 0.15 - 0.05, s + d * 0.15 + 0.05, y, y + 0.11, 0.17, 0.27, LIME))),
    bar(F, s - HW - 0.07, s + HW + 0.07, 23.6, 24.05, OUT_C, OUT_C + 0.18, WEATHER),
    bar(F, s - 0.62, s + 0.62, 29.85, 30.05, OUT_D - 0.1, OUT_D + 0.07, WEATHER),
    bar(F, s - 0.04, s + 0.04, 24.4, 28.3, OUT_C, OUT_C + 0.12, LIME),
    ...([[2.2, TOP_A - 0.2, OUT_A], [TOP_A + 0.7, TOP_B - 0.1, OUT_B]] as const).flatMap(([y0, y1, out]) => [-1, 1].flatMap((d) => quoins(F, s + d * (HW + 0.02), -d, y0, y1, out + 0.04, QUOIN, 0.62))),
  ]),
];

const parapet = (k: FaceKey): RoofPart[] => {
  const F = T(k), a = 3.1, mullions = range(14).map((i) => -2.86 + (i * 5.72) / 13), merlons = [-2.56, -1.28, 0, 1.28, 2.56];
  return [
    bar(F, -a, a, 33.4, 33.66, -0.36, 0.14, LIME),
    ...mullions.map((s) => bar(F, s - 0.07, s + 0.07, 33.62, 34.64, -0.26, -0.06, LIME)),
    bar(F, -a, a, 34.6, 34.86, -0.34, 0.07, LIME),
    ...merlons.flatMap((s) => [bar(F, s - 0.37, s + 0.37, 34.84, 35.74, -0.3, -0.02, LIME), bar(F, s - 0.46, s + 0.46, 35.72, 35.94, -0.36, 0.07, WEATHER)]),
    ...nearOnly([
      ...range(13).flatMap((i) => {
        const s = mullions[i]! + 0.22;
        return [-1, 1].map((d) => F.solid([[s + d * 0.17, 34.62], [s + d * 0.17, 34.22], [s, 34.62]], -0.22, -0.1, LIME));
      }),
      ...range(13).map((i) => bar(F, mullions[i]!, mullions[i + 1]!, 34.02, 34.09, -0.2, -0.12, LIME)),
      ...merlons.flatMap((s) => [bar(F, s - 0.05, s + 0.05, 34.98, 35.55, -0.02, 0.02, VOID), ...[-1, 1].map((d) => bar(F, s + d * 0.3 - 0.05, s + d * 0.3 + 0.05, 34.86, 35.72, -0.02, 0.06, LIME))]),
    ]),
  ];
};

const turret = (du: number, dv: number): RoofPart[] => {
  const u = du * BUTTRESS.at, v = dv * BUTTRESS.at, c = uv(u, v);
  const square = (cu: number, cv: number, h: number): LocalXZ[] => rect(cu - h, cv - h, cu + h, cv + h);
  const side: Face[] = [face(uv(u, v + 0.6), uv(u + 9, v + 0.6), c), face(uv(u, v - 0.6), uv(u + 9, v - 0.6), c), face(uv(u + 0.6, v), uv(u + 0.6, v + 9), c), face(uv(u - 0.6, v), uv(u - 0.6, v + 9), c)];
  return [
    loft(square(u, v, 0.6), 33.5, square(u, v, 0.6), 38.25, LIME),
    loft(square(u, v, 0.68), 36.35, square(u, v, 0.68), 36.55, WEATHER),
    ...side.flatMap((F) => [
      F.solid([[-0.56, 37.75], [0.56, 37.75], [0, 39.25]], -0.1, 0.06, LIME),
      ...nearOnly([...[-1, 1].map((d) => F.solid([[d * 0.66, 37.68], [d * 0.66, 37.9], [0, 39.42], [0, 39.2]], -0.08, 0.13, WEATHER)), F.solid([[-0.17, 37.95], [0.17, 37.95], [0, 38.55]], 0, 0.09, SHADE), bar(F, -0.04, 0.04, 34.9, 36.3, 0, 0.05, SHADE)]),
    ]),
    ...[-1, 1].flatMap((p) => [-1, 1].flatMap((q) => {
      const cu = u + p * 0.6, cv = v + q * 0.6;
      return [
        loft(square(cu, cv, 0.13), 34.8, square(cu, cv, 0.13), 39.3, LIME),
        loft(square(cu, cv, 0.18), 39.3, [uv(cu, cv)], 40.85, LIME),
        ...nearOnly([loft(square(cu, cv, 0.18), 38.55, square(cu, cv, 0.18), 38.7, WEATHER), loft(square(cu, cv, 0.1), 40.3, square(cu, cv, 0.1), 40.42, LIME), loft(square(cu, cv, 0.045), 40.7, square(cu, cv, 0.045), 41.05, LIME)]),
      ];
    })),
    loft(circle(c, 0.52, 8, 0.1), 38.25, circle(c, 0.09, 8, 0.1), 43.05, LIME),
    loft(circle(c, 0.09, 6), 42.85, circle(c, 0.2, 6), 43.1, LIME), loft(circle(c, 0.2, 6), 43.1, [c], 43.35, LIME),
    ...nearOnly([
      ...range(7).flatMap((i) => {
        const y = 39.45 + i * 0.5, r = 0.52 - ((y - 38.25) / 4.8) * 0.43;
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([p, q]) => loft(square(u + p! * (r + 0.05), v + q! * (r + 0.05), 0.065), y, square(u + p! * (r + 0.1), v + q! * (r + 0.1), 0.04), y + 0.19, LIME));
      }),
      loft(square(u, v, 0.05), 43.3, square(u, v, 0.05), 43.6, LIME), box(u - 0.17, v - 0.04, u + 0.17, v + 0.04, 43.38, 43.47, LIME),
    ]),
  ];
};

const SPRING = 2.7;
const ORDERS = [[2.9, 3.9, -0.2, 0.05], [2.55, 3.5, -0.6, -0.2], [2.22, 3.1, -1.05, -0.6]] as const;
const INNER = [1.9, 2.7] as const;
const archway = (k: 's' | 'n'): RoofPart[] => {
  const F = T(k);
  const orders = ORDERS.flatMap(([a, h, t0, t1], i) => {
    const [ia, ih] = i + 1 < ORDERS.length ? [ORDERS[i + 1]![0], ORDERS[i + 1]![1]] : INNER;
    const inner = arch(ia, SPRING, ih), outer = arch(a, SPRING, h);
    return [
      ...ring(F, 0, inner, outer, t0, t1, i === 1 ? WEATHER : LIME, 6),
      ...[-1, 1].map((d) => bar(F, d * ia, d * ORDERS[0][0], 0, SPRING, t0, t1, i === 1 ? WEATHER : LIME)),
      ...nearOnly(roll(F, 0, inner, 0.09, 0, t1 - 0.06, t1 + 0.08, LIME)),
    ];
  });
  const outer = arch(ORDERS[0][0], SPRING, ORDERS[0][1]);
  const inside = arch(ORDERS[2][0], SPRING, ORDERS[2][1]);
  const inner = [-1, 1].flatMap((d) => [
    ...spandrel(F, 0, inside, Math.min(0, d * 1.2), Math.max(0, d * 1.2), 6.66, -1.06, -1.0, WEATHER, 3),
    ...spandrel(F, 0, inside, Math.min(d * 1.2, d * ORDERS[2][0]), Math.max(d * 1.2, d * ORDERS[2][0]), 6.06, -1.06, -1.0, WEATHER, 3),
    bar(F, d * ORDERS[2][0], d * 2.6, SPRING, 5.06, -1.06, -1.0, WEATHER), bar(F, d * 2.6, d * 2.9, SPRING, 4.36, -1.06, -1.0, WEATHER),
  ]);
  return [
    ...orders, ...inner,
    ...([[0, 1.2, 6.66], [1.2, 2.2, 6.06], [2.2, 2.6, 5.06], [2.6, 2.9, 4.36]] as const).flatMap(([s0, s1, top]) => [-1, 1].flatMap((d) =>
      spandrel(F, 0, outer, Math.min(d * s0, d * s1), Math.max(d * s0, d * s1), top, -0.22, 0, FILL, 3))),
    ...ring(F, 0, outer, arch(3.04, SPRING, 4.06), -0.05, 0.16, WEATHER, 6),
    ...nearOnly([
      ...[-1, 1].map((d) => bar(F, d * 2.86, d * 3.2, SPRING - 0.16, SPRING + 0.1, -0.05, 0.22, WEATHER)),
      ...[-1, 1].map((d) => bar(F, d * 2.2, d * 2.98, 0, 0.55, -0.1, 0.12, PLINTH)),
      F.solid([[-0.19, 6.6], [0.19, 6.6], [0.19, 6.86], [0, 7.03], [-0.19, 6.86]], -0.05, 0.1, LIME),
      bar(F, -0.08, 0.08, 6.66, 6.9, 0.05, 0.12, VOID),
    ]),
  ];
};

const memorialWindow = (k: 's' | 'n'): RoofPart[] => {
  const F = T(k), head = arch(1.3, 13.0, 1.6), foot = 8.45;
  const stone = (s0: number, s1: number, y0: number, y1: number): RoofPart => bar(F, s0, s1, y0, y1, 0, 0.15, TRACERY);
  const to = (s: number): number => head.y + rise(head, s);
  return [
    { ...F.solid(opening(0, head, foot, 6), -0.05, 0.05, LIME), glass: GLASS, bands: [{ from: F.at3(0, 0.05, foot + 0.03), to: F.at3(0, 0.05, 14.6), width: 2.56 }] },
    ...ring(F, 0, head, arch(1.64, 13.0, 1.98), -0.05, 0.24, LIME, 6),
    ...[-1, 1].map((d) => bar(F, d * 1.3, d * 1.6, foot, 13.0, -0.05, 0.22, LIME)),
    ...ring(F, 0, arch(1.72, 13.0, 2.08), arch(1.9, 13.0, 2.3), -0.05, 0.3, WEATHER, 6),
    slope(F, -1.85, 1.85, [[0.38, 7.55], [0.38, 7.78], [0.08, 8.47], [-0.05, 8.47], [-0.05, 7.55]], WEATHER),
    ...nearOnly([
      ...[-1, 1].flatMap((d) => [...quoins(F, d * 1.6, d, foot - 0.4, 13.0, 0.09), bar(F, d * 1.74, d * 2.06, 12.86, 13.1, -0.05, 0.32, WEATHER)]),
      ...[-0.65, 0, 0.65].map((s) => stone(s - 0.06, s + 0.06, foot, to(s) - 0.03)),
      ...[10.0, 11.52].map((y) => stone(-1.3, 1.3, y - 0.07, y + 0.07)),
      ...[-0.975, -0.325, 0.325, 0.975].flatMap((s) => [9.62, 11.14, 12.66].flatMap((y) => ring(F, s, arch(0.2, y, 0.22), arch(0.27, y, 0.31), 0, 0.12, TRACERY, 3))),
      ...[-0.65, 0.65].flatMap((s) => [
        ...ring(F, s, arch(0.55, 13.0, 0.8), arch(0.65, 13.0, 0.92), 0, 0.15, TRACERY, 4),
        stone(s - 0.035, s + 0.035, 13.0, 13.28),
        ...ring(F, s - 0.32, arch(0.25, 12.95, 0.34), arch(0.32, 12.95, 0.43), 0, 0.12, TRACERY, 3), ...ring(F, s + 0.32, arch(0.25, 12.95, 0.34), arch(0.32, 12.95, 0.43), 0, 0.12, TRACERY, 3),
        ...[[-0.17, 0], [0, 0.17], [0.17, 0], [0, -0.17]].map(([x, y]) => F.solid([[s + x! - 0.08, 13.48 + y!], [s + x!, 13.4 + y!], [s + x! + 0.08, 13.48 + y!], [s + x!, 13.56 + y!]], 0, 0.14, TRACERY)),
      ]),
      ...[-0.22, 0.22].map((s) => stone(s - 0.03, s + 0.03, 13.75, to(s) - 0.03)),
      stone(-0.5, 0.5, 13.96, 14.04),
    ]),
  ];
};

const clock = (k: 's' | 'n'): RoofPart[] => {
  const F = T(k), y = 20.8;
  const at = (r: number, q: number): ST => [r * Math.sin(q), y + r * Math.cos(q)];
  const band = (r0: number, r1: number, t0: number, t1: number, colour: string): RoofPart[] => range(20).map((i) => {
    const q0 = (i * Math.PI) / 10, q1 = ((i + 1) * Math.PI) / 10;
    return F.solid([at(r0, q0), at(r0, q1), at(r1, q1), at(r1, q0)], t0, t1, colour);
  });
  const stroke = (q: number, x0: number, x1: number): RoofPart => {
    const p = (r: number, x: number): ST => [r * Math.sin(q) + x * Math.cos(q), y + r * Math.cos(q) - x * Math.sin(q)];
    return F.solid([p(1.34, x0 - 0.042), p(1.34, x0 + 0.042), p(1.77, x1 + 0.042), p(1.77, x1 - 0.042)], 0.17, 0.2, GOLD);
  };
  const NUMERALS: [x0: number, x1: number][][] = (['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']).map((n) => {
    const wide = { I: 0.085, V: 0.15, X: 0.15 } as const;
    let x = -[...n].reduce((sum, c) => sum + wide[c as 'I'], 0) / 2;
    return [...n].flatMap((c) => {
      const w = wide[c as 'I'], m = x + w / 2; x += w;
      if (c === 'I') return [[m, m] as [number, number]];
      if (c === 'V') return [[m, m - 0.055] as [number, number], [m, m + 0.055] as [number, number]];
      return [[m - 0.055, m + 0.055] as [number, number], [m + 0.055, m - 0.055] as [number, number]];
    });
  });
  const hand = (q: number, long: number, wide: number, t: number): RoofPart => {
    const p = (r: number, x: number): ST => [r * Math.sin(q) + x * Math.cos(q), y + r * Math.cos(q) - x * Math.sin(q)];
    return F.solid([p(-0.32, -wide), p(-0.32, wide), p(long, wide * 0.35), p(long, -wide * 0.35)], t, t + 0.04, GOLD);
  };
  return [
    ...band(1.74, 1.87, 0.09, 0.16, IRON), ...band(1.27, 1.37, 0.09, 0.16, IRON),
    hand((300 + 5) * (Math.PI / 180), 1.05, 0.09, 0.22), hand(60 * (Math.PI / 180), 1.55, 0.06, 0.26),
    F.solid(range(6).map((i) => at(0.34, (i * Math.PI) / 3)), -0.02, 0.07, LIME),
    F.solid(range(8).map((i) => at(0.13, (i * Math.PI) / 4)), 0, 0.3, IRON),
    ...nearOnly([
      ...NUMERALS.flatMap((strokes, h) => strokes.map(([x0, x1]) => stroke((h * Math.PI) / 6, x0, x1))),
      ...range(4).map((i) => { const [s, yy] = at(1.33, (i * Math.PI) / 2 + Math.PI / 4); return bar(F, s - 0.03, s + 0.03, yy - 0.03, yy + 0.03, -0.02, 0.12, IRON); }),
    ]),
  ];
};

const slit = (F: Face, s: number, y: number): RoofPart[] => nearOnly([
  F.solid([[s - 0.21, y - 0.62], [s + 0.21, y - 0.62], [s + 0.21, y + 0.36], [s, y + 0.66], [s - 0.21, y + 0.36]], -0.05, 0.08, LIME),
  F.solid([[s - 0.08, y - 0.46], [s + 0.08, y - 0.46], [s + 0.08, y + 0.32], [s, y + 0.48], [s - 0.08, y + 0.32]], 0.02, 0.1, VOID),
  bar(F, s - 0.32, s - 0.2, y - 0.3, y + 0.02, -0.05, 0.07, LIME), bar(F, s + 0.2, s + 0.32, y - 0.3, y + 0.02, -0.05, 0.07, LIME),
]);

const belfry = (k: FaceKey): RoofPart[] => {
  const F = T(k), head = arch(1.15, 28.2, 1.55), foot = 25.4;
  const stone = (s0: number, s1: number, y0: number, y1: number): RoofPart => bar(F, s0, s1, y0, y1, 0, 0.14, TRACERY);
  const to = (s: number): number => head.y + rise(head, s);
  return [
    F.solid(opening(0, head, foot, 6), -0.05, 0.04, VOID),
    ...ring(F, 0, head, arch(1.5, 28.2, 1.96), -0.05, 0.26, LIME, 6),
    ...[-1, 1].map((d) => bar(F, d * 1.15, d * 1.45, foot, 28.2, -0.05, 0.24, LIME)),
    ...ring(F, 0, arch(1.6, 28.2, 2.1), arch(1.77, 28.2, 2.32), -0.05, 0.3, WEATHER, 6),
    slope(F, -1.62, 1.62, [[0.34, 24.85], [0.34, 25.0], [0.06, 25.42], [-0.05, 25.42], [-0.05, 24.85]], WEATHER),
    ...[-0.575, 0, 0.575].map((s) => stone(s - 0.06, s + 0.06, foot, to(s) - 0.03)),
    ...nearOnly([
      ...[-1, 1].flatMap((d) => [...quoins(F, d * 1.45, d, foot, 28.2, 0.09), bar(F, d * 1.62, d * 1.9, 28.08, 28.3, -0.05, 0.32, WEATHER)]),
      ...range(6).map((i) => bar(F, -1.15, 1.15, 25.7 + i * 0.4, 25.82 + i * 0.4, 0, 0.07, LOUVRE)),
      ...[-0.8625, -0.2875, 0.2875, 0.8625].flatMap((s) => ring(F, s, arch(0.17, 27.72, 0.22), arch(0.24, 27.72, 0.31), 0, 0.11, TRACERY, 3)),
      ...[-0.575, 0.575].flatMap((s) => ring(F, s, arch(0.49, 28.2, 0.66), arch(0.575, 28.2, 0.77), 0, 0.13, TRACERY, 4)),
      ...[-0.29, 0.29].map((s) => stone(s - 0.035, s + 0.035, 28.7, to(s) - 0.03)),
      stone(-0.62, 0.62, 28.98, 29.05),
    ]),
  ];
};

const bands = (k: FaceKey): RoofPart[] => {
  const F = T(k), a = 3.05;
  return [
    slope(F, -a, a, [[0.22, 23.55], [0.22, 23.82], [-0.02, 24.2], [-0.05, 23.55]], WEATHER),
    bar(F, -a, a, 31.2, 32.2, -0.05, 0.08, LIME),
    slope(F, -a, a, [[0.08, 32.65], [0.3, 32.98], [0.3, 33.3], [-0.05, 33.3], [-0.05, 32.65]], WEATHER),
    ...(k === 's' || k === 'n' ? [-1, 1].map((d) => bar(F, d * 1.85, d * a, 7.02, 7.34, -0.05, 0.22, WEATHER)) : []),
    ...(k === 's' || k === 'n' ? [bar(F, -1.9, 1.9, 7.3, 7.58, -0.05, 0.26, WEATHER)] : []),
    ...nearOnly([
      bar(F, -a, a, 31.2, 31.33, 0, 0.16, LIME), bar(F, -a, a, 32.07, 32.2, 0, 0.16, LIME),
      ...range(15).flatMap((i) => {
        const s = -2.8 + i * 0.4;
        return [F.solid([[s - 0.17, 31.7], [s, 31.41], [s + 0.17, 31.7], [s, 31.99]], 0.02, 0.1, SHADE), F.solid([[s - 0.07, 31.7], [s, 31.58], [s + 0.07, 31.7], [s, 31.82]], 0.05, 0.14, LIME)];
      }),
    ]),
  ];
};

const tower = (): RoofPart[] => FACE_KEYS.flatMap((k) => {
  const F = T(k), corner = span(k);
  return [
    ...[-1, 1].flatMap((d) => buttress(F, d * BUTTRESS.at)),
    ...parapet(k), ...belfry(k), ...bands(k),
    ...[-1, 1].map((d) => bar(F, d * (BUTTRESS.at + HW), d * (corner + 0.14), 0, 1.05, -0.1, 0.16, PLINTH)),
    ...nearOnly([-1, 1].flatMap((d) => quoins(F, d * (corner + 0.02), -d, 1.1, 33.3, 0.04, QUOIN, 0.66))),
  ];
});
const fronts = (): RoofPart[] => (['s', 'n'] as const).flatMap((k) => {
  const F = T(k);
  return [...archway(k), ...memorialWindow(k), ...clock(k), ...[-1.9, 1.9].flatMap((s) => [...slit(F, s, 17.06), ...slit(F, s, 22.1)])];
});
const flanks = (): RoofPart[] => {
  const E = T('e'), W = T('w');
  return [
    ...slit(E, -1.2, 16.6), ...slit(E, -1.2, 22.1), ...slit(W, 1.2, 16.6), ...slit(W, 1.2, 22.1),
    ...nearOnly([
      bar(E, -1.32, -1.08, 21.0, 21.4, -0.02, 0.2, IRON), bar(E, -1.25, -1.15, 15.6, 21.0, 0.02, 0.12, IRON), bar(E, -1.25, -1.15, 11.0, 15.6, 0.02, 0.12, IRON),
      bar(W, -1.9, -0.7, 1.35, 2.25, -0.02, 0.07, BRONZE), bar(W, -0.2, 0.7, 1.5, 2.15, -0.02, 0.07, BRONZE),
    ]),
    bar(W, -3.0, 3.0, 0, 0.95, -0.1, 0.2, PLINTH), slope(W, -3.0, 3.0, [[0.2, 0.93], [0.02, 1.16], [-0.05, 0.93]], WEATHER),
    box(-4.45, -4.5, 4.45, 4.5, CORE.top - 0.05, CORE.top + 0.08, LEAD),
    box(-1.4, -1.5, 1.6, 1.3, CORE.top, CORE.top + 0.85, LEAD),
  ];
};

const VAULT_SECTION: [number, number][] = [[-2.9, 3.6], [-2.6, 4.25], [-2.1, 4.85], [-1.5, 5.4], [-0.8, 5.8], [0, 6.0], [0.8, 5.8], [1.5, 5.4], [2.1, 4.85], [2.6, 4.25], [2.9, 3.6]];
const vaultAt = (u: number): number => {
  const i = Math.max(1, VAULT_SECTION.findIndex(([x]) => x >= u));
  const [x0, y0] = VAULT_SECTION[i - 1]!, [x1, y1] = VAULT_SECTION[i]!;
  return y0 + ((u - x0) / (x1 - x0)) * (y1 - y0);
};
const passage = (): RoofPart[] => {
  const p3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
  const rib = (u0: number, v0: number, u1: number, v1: number, wide = 0.07): RoofPart[] => range(4).map((i) => {
    const at = (f: number): [number, number] => [u0 + (u1 - u0) * f, v0 + (v1 - v0) * f];
    const l = Math.hypot(u1 - u0, v1 - v0), nu = (-(v1 - v0) / l) * (wide / 2), nv = ((u1 - u0) / l) * (wide / 2);
    return { type: 'crystal', colour: LIME, corners: [at(i / 4), at((i + 1) / 4)].flatMap(([u, v]) => [-1, 1].flatMap((d) => [p3(u + d * nu, v + d * nv, vaultAt(u) - 0.11), p3(u + d * nu, v + d * nv, vaultAt(u) + 0.01)])) };
  });
  const walls = [-1, 1].flatMap((d) => {
    const F = face(uv(d * 2.9, 0), uv(d * 2.9, 10), uv(d * 5, 0));
    return [
      bar(F, -3.62, 3.62, 0, 0.95, -0.05, 0.03, WEATHER),
      bar(F, -3.62, 3.62, 0.95, 3.62, -0.05, 0.04, PANEL),
      ...nearOnly([
        bar(F, -3.62, 3.62, 0.8, 0.95, -0.05, 0.09, LIME), bar(F, -3.62, 3.62, 3.45, 3.58, -0.05, 0.09, LIME),
        ...[-2.25, 0, 2.25].flatMap((s) => range(19).flatMap((i) => [bar(F, s - 0.92, s - 0.08 - (i % 4) * 0.07, 1.12 + i * 0.12, 1.15 + i * 0.12, 0.03, 0.05, LETTER), bar(F, s + 0.06, s + 0.9 - (i % 3) * 0.11, 1.12 + i * 0.12, 1.15 + i * 0.12, 0.03, 0.05, LETTER)])),
        ...[-2.25, 0, 2.25].map((s) => F.solid([[s - 0.17, 3.95], [s - 0.17, 3.72], [s, 3.58], [s + 0.17, 3.72], [s + 0.17, 3.95]], -0.05, 0.05, LIME)),
      ]),
    ];
  });
  return [
    ...walls,
    ...range(VAULT_SECTION.length - 1).map((i): RoofPart => {
      const [u0, y0] = VAULT_SECTION[i]!, [u1, y1] = VAULT_SECTION[i + 1]!;
      return { type: 'crystal', colour: VAULT, corners: [-3.62, 3.62].flatMap((v) => [p3(u0, v, y0), p3(u1, v, y1), p3(u0, v, y0 + 0.09), p3(u1, v, y1 + 0.09)]) };
    }),
    ...nearOnly([
      ...[-1, 1].flatMap((du) => [-1, 1].flatMap((dv) => [[2.85, 0.05], [2.55, 0.45], [2.1, 0.75], [1.6, 0.95], [1.1, 1.1], [0.55, 1.3], [0, 1.6]].flatMap(([u, v]) => rib(du * 2.88, dv * 3.58, du * u!, dv * v!, 0.05)))),
      ...rib(0, -3.6, 0, 3.6, 0.12), ...rib(-2.6, 0, 2.6, 0, 0.12),
      ...[-1, 1].flatMap((d) => [...rib(-2.6, d * 1.75, 2.6, d * 1.75), ...rib(d * 1.3, -3.6, d * 1.3, 3.6)]),
      box(-0.3, -0.3, 0.3, 0.3, 5.82, 5.96, SHADE),
      box(-0.02, -0.02, 0.02, 0.02, 5.35, 5.85, IRON), box(-0.16, -0.16, 0.16, 0.16, 4.95, 5.35, IRON),
    ]),
    ...[-1.45, 1.45].flatMap((u): RoofPart[] => [loft(circle(uv(u, 4.15), 0.09, 8), 0, circle(uv(u, 4.15), 0.075, 8), 0.9, IRON), loft(circle(uv(u, 4.15), 0.11, 8), 0.9, circle(uv(u, 4.15), 0.04, 8), 1.05, IRON)]),
    ...[-1, 1].flatMap((d) => {
      const u = d * 2.14, posts = [-3.25, -1.1, 1.1, 3.25];
      const F = face(uv(u, 0), uv(u, 10), uv(u + d, 0));
      return [
        box(Math.min(d * 2.02, d * 2.95), -3.6, Math.max(d * 2.02, d * 2.95), 3.6, 0, 0.1, PLINTH),
        ...posts.map((v) => loft(circle(uv(u, v), 0.055, 6), 0, circle(uv(u, v), 0.05, 6), 1.05, IRON)),
        ...nearOnly([
          ...posts.map((v) => box(u - 0.07, v - 0.07, u + 0.07, v + 0.07, 1.03, 1.14, IRON)),
          ...posts.slice(1).flatMap((v, i) => {
            const v0 = posts[i]!, m = (v0 + v) / 2;
            return ([[v0, 0.96, m, 0.66], [m, 0.66, v, 0.96]] as const).map(([a, ya, b, yb]) => F.solid([[a, ya], [b, yb], [b, yb + 0.04], [a, ya + 0.04]], -0.02, 0.02, IRON));
          }),
        ]),
      ];
    }),
  ];
};

const doorWall = (): RoofPart[] => {
  const mid = (DOOR_WALL.u0 + DOOR_WALL.u1) / 2, a = (DOOR_WALL.u1 - DOOR_WALL.u0) / 2;
  const head = arch(a, 1.95, DOOR_WALL.clear - 1.95);
  const side = (v: number, out: number): RoofPart[] => {
    const F = face(uv(0, v), uv(10, v), uv(0, v - out));
    return [
      ...spandrel(F, mid, head, mid - a, mid + a, DOOR_WALL.clear + 0.02, -0.3, 0, FILL, 8),
      ...ring(F, mid, head, arch(a + 0.2, head.y, head.h + 0.2), -0.25, 0.1, LIME),
      ...[-1, 1].map((d) => bar(F, mid + d * a, mid + d * (a + 0.2), 0, head.y, -0.25, 0.1, LIME)),
      ...[-1, 1].map((d) => bar(F, mid + d * (a + 0.28), mid + d * (a + 0.42), 0, 2.98, -0.05, 0.13, LIME)),
      bar(F, mid - a - 0.42, mid + a + 0.42, 2.98, 3.16, -0.05, 0.18, WEATHER),
      ...nearOnly([...quoins(F, mid - a - 0.38, -1, 0.1, 2.9, 0.05), ...quoins(F, mid + a + 0.38, 1, 0.1, 2.9, 0.05)]),
    ];
  };
  return [
    ...side(DOOR_WALL.v1, 1), ...side(DOOR_WALL.v0, -1),
    box(SCREEN.front - 0.1, DOOR_WALL.v0 - 0.1, -CORE.hu, DOOR_WALL.v1 + 0.1, DOOR_WALL.top, DOOR_WALL.top + 0.24, WEATHER),
  ];
};

const EAST = face(uv(SCREEN.front, 0), uv(SCREEN.front, 10), uv(SCREEN.front - 3, 0));
const WEST = face(uv(SCREEN.back, 0), uv(SCREEN.back, 10), uv(SCREEN.back + 3, 0));
const BAY_SPRING = 2.75, DEEP = SCREEN.recess - SCREEN.front;

const bay = (c: number): RoofPart[] => {
  const F = EAST, open = arch(1.42, BAY_SPRING, 1.85), half = SCREEN.bay / 2;
  const at = (s: number, t: number, y: number): CrystalPoint => F.at3(s, t, y);
  const web = curve(c, arch(1.4, BAY_SPRING, 1.82), 4);
  return [
    ...ring(F, c, open, arch(1.7, BAY_SPRING, 2.15), -0.35, 0.1, LIME),
    ...ring(F, c, arch(1.28, BAY_SPRING, 1.7), open, -0.62, -0.35, WEATHER),
    ...spandrel(F, c, open, c - open.a, c + open.a, 4.74, -0.35, 0, FILL, 10),
    ...[-1, 1].map((d) => bar(F, c + d * open.a, c + d * half, BAY_SPRING, 4.74, -0.35, 0, FILL)),
    bar(F, c - half, c + half, 0, 0.1, DEEP, 0.16, PLINTH),
    F.solid(opening(c, arch(1.42, BAY_SPRING, 1.82), 0.1, 6), DEEP - 0.02, DEEP + 0.03, PANEL),
    ...[-1, 1].map((d) => bar(F, c + d * 1.4, c + d * half, 0.1, BAY_SPRING, DEEP - 0.02, DEEP + 0.03, PANEL)),
    ...[-1, 1].map((d) => loft(circle(EAST.at(c + d * 1.42, DEEP + 0.11), 0.075, 6), 0.1, circle(EAST.at(c + d * 1.42, DEEP + 0.11), 0.075, 6), BAY_SPRING - 0.1, LIME)),
    ...range(web.length - 1).map((i): RoofPart => {
      const [s0, y0] = web[i]!, [s1, y1] = web[i + 1]!;
      return { type: 'crystal', colour: VAULT, corners: [DEEP, -0.45].flatMap((t) => [at(s0, t, y0), at(s1, t, y1), at(s0, t, y0 + 0.1), at(s1, t, y1 + 0.1)]) };
    }),
    ...nearOnly([
      ...ring(F, c, arch(1.7, BAY_SPRING, 2.15), arch(1.84, BAY_SPRING, 2.33), -0.02, 0.18, WEATHER),
      ...[-1, 1].flatMap((d) => [1.3, 0.92, 0.5, 0.05].flatMap((x): RoofPart[] => {
        const top = BAY_SPRING + rise(open, x) - 0.06, from: [number, number] = [c + d * 1.33, BAY_SPRING - 0.05];
        const mid: [number, number] = [c + d * (x + (1.33 - x) * 0.68), BAY_SPRING + (top - BAY_SPRING) * 0.72], end: [number, number] = [c + d * x, top];
        return ([[from, DEEP + 0.06, mid, -0.75], [mid, -0.75, end, -0.45]] as const).map(([p, tp, q, tq]) => ({
          type: 'crystal', colour: SHADE,
          corners: ([[p, tp], [q, tq]] as const).flatMap(([[s, y], t]) => [at(s - 0.03, t, y), at(s + 0.03, t, y), at(s, t + 0.05, y), at(s, t, y - 0.06)]),
        }));
      })),
      ...range(23).flatMap((i) => [bar(F, c - 1.14, c - 0.1 - (i % 5) * 0.08, 0.66 + i * 0.12, 0.69 + i * 0.12, DEEP + 0.04, DEEP + 0.065, LETTER), bar(F, c + 0.08, c + 1.12 - (i % 4) * 0.12, 0.66 + i * 0.12, 0.69 + i * 0.12, DEEP + 0.04, DEEP + 0.065, LETTER)]),
      F.solid([[c - 0.25, 4.32], [c - 0.25, 4.0], [c, 3.8], [c + 0.25, 4.0], [c + 0.25, 4.32]], DEEP, DEEP + 0.09, LIME),
      ...[-0.62, 0.62].map((s) => F.solid(range(8).map((i): ST => [c + s + 0.13 * Math.cos((i * Math.PI) / 4), 3.98 + 0.13 * Math.sin((i * Math.PI) / 4)]), DEEP, DEEP + 0.07, LIME)),
      F.solid([[c - half + 0.1, 0.94], [c, 0.66], [c, 0.7], [c - half + 0.1, 0.98]], -0.06, -0.02, IRON),
      F.solid([[c, 0.66], [c + half - 0.1, 0.94], [c + half - 0.1, 0.98], [c, 0.7]], -0.06, -0.02, IRON),
    ]),
  ];
};

const shafts = (v: number): RoofPart[] => {
  const main = EAST.at(v, -0.14);
  return [
    loft(circle(main, 0.14, 8), 0.1, circle(main, 0.14, 8), BAY_SPRING - 0.18, LIME),
    loft(circle(main, 0.15, 8), BAY_SPRING - 0.2, circle(main, 0.26, 8), BAY_SPRING + 0.04, LIME),
    ...nearOnly([
      loft(circle(main, 0.25, 8), 0.1, circle(main, 0.2, 8), 0.42, WEATHER),
      ...[-1, 1].flatMap((d) => [loft(circle(EAST.at(v + d * 0.2, -0.3), 0.08, 6), 0.1, circle(EAST.at(v + d * 0.2, -0.3), 0.08, 6), BAY_SPRING - 0.1, LIME), loft(circle(EAST.at(v + d * 0.2, -0.3), 0.08, 6), BAY_SPRING - 0.2, circle(EAST.at(v + d * 0.2, -0.3), 0.14, 6), BAY_SPRING + 0.02, LIME)]),
    ]),
  ];
};

const pier = (F: Face, v: number, w: number, stages: readonly (readonly [out: number, y: number])[], high = 0.95, knot = false): RoofPart[] => [
  ...stages.flatMap(([out, y], i) => {
    const next = stages[i + 1]?.[0] ?? 0.04;
    return [bar(F, v - w / 2, v + w / 2, i ? stages[i - 1]![1] - 0.05 : 0, y, -0.1, out, STONE), setOff(F, v, w, y, out, next, 0.45),
      ...nearOnly([...quoins(F, v - w / 2 - 0.02, 1, i ? stages[i - 1]![1] + 0.5 : 0.1, y - 0.15, out + 0.03), ...quoins(F, v + w / 2 + 0.02, -1, i ? stages[i - 1]![1] + 0.5 : 0.1, y - 0.15, out + 0.03)])];
  }),
  ...gablet(F, v, w, stages[stages.length - 1]![1], stages[stages.length - 1]![0], high),
  ...(knot ? nearOnly([bar(F, v - 0.06, v + 0.06, stages[stages.length - 1]![1] + high + 0.15, stages[stages.length - 1]![1] + high + 0.6, stages[stages.length - 1]![0] - 0.1, stages[stages.length - 1]![0] + 0.02, LIME)]) : []),
];

const endArch = (): RoofPart[] => {
  const c = (SCREEN.arch.v0 + SCREEN.arch.v1) / 2, a = (SCREEN.arch.v1 - SCREEN.arch.v0) / 2;
  const open = arch(a, 2.3, 2.15), inner = arch(a - 0.2, 2.3, 1.95);
  const side = (F: Face): RoofPart[] => [
    ...ring(F, c, open, arch(a + 0.32, 2.3, 2.5), -0.35, 0.1, LIME, 6),
    ...ring(F, c, inner, open, -0.62, -0.35, WEATHER, 6),
    ...[-1, 1].flatMap((d) => [bar(F, c + d * a, c + d * (a + 0.32), 0, 2.3, -0.35, 0.1, LIME), bar(F, c + d * inner.a, c + d * a, 0, 2.3, -0.62, -0.35, WEATHER)]),
    ...spandrel(F, c, open, c - a, c + a, SCREEN.arch.clear + 0.02, -0.35, 0, FILL, 12),
    F.solid([[c - a - 0.25, 4.95], [c + a + 0.25, 4.95], [c, 6.3]], -0.5, 0.06, FILL),
    ...[-1, 1].map((d) => F.solid([[c + d * (a + 0.45), 4.82], [c + d * (a + 0.45), 5.14], [c, 6.56], [c, 6.22]], -0.55, 0.18, WEATHER)),
    ...nearOnly([
      ...ring(F, c, arch(a + 0.32, 2.3, 2.5), arch(a + 0.46, 2.3, 2.66), -0.05, 0.17, WEATHER, 6),
      bar(F, c - 0.1, c + 0.1, 6.45, 6.85, -0.3, -0.05, LIME), bar(F, c - 0.26, c + 0.26, 6.62, 6.74, -0.24, -0.1, LIME),
      F.solid([[c - 0.3, 5.3], [c + 0.3, 5.3], [c, 5.85]], 0, 0.11, SHADE),
    ]),
  ];
  const stone = (v: number): RoofPart[] => {
    const p = EAST.at(v, 0.12);
    return [loft(circle(p, 0.34, 8), 0, circle(p, 0.3, 8), 0.3, PLINTH), loft(circle(p, 0.3, 8), 0.3, circle(p, 0.12, 8), 0.58, PLINTH)];
  };
  return [
    ...side(EAST), ...side(WEST),
    box(SCREEN.back - 0.1, SCREEN.arch.v0 - 0.05, SCREEN.front + 0.1, SCREEN.end + 0.05, SCREEN.arch.top - 0.05, SCREEN.arch.top + 0.16, WEATHER),
    ...stone(SCREEN.arch.v0 + 0.08), ...stone(SCREEN.arch.v1 - 0.08),
    loft(circle(uv(SCREEN.front - 0.9, 16.3), 0.08, 6), 0, circle(uv(SCREEN.front - 0.9, 16.3), 0.06, 6), 0.95, IRON),
  ];
};

const screen = (): RoofPart[] => {
  const { north, south, front, back } = SCREEN, v0 = SCREEN.bays[0] - SCREEN.bay / 2;
  return [
    ...SCREEN.bays.flatMap(bay),
    ...range(4).flatMap((i) => shafts(v0 + i * SCREEN.bay)),
    box(back - 0.02, north, front + 0.02, south, SCREEN.top - 0.05, 5.93, LIME),
    box(back - 0.18, north - 0.08, front + 0.2, south + 0.04, 5.92, 6.08, WEATHER),
    box(back - 0.06, north - 0.02, front + 0.08, south, 6.06, 6.22, WEATHER),
    bar(EAST, north, south, 5.34, 5.46, -0.05, 0.12, WEATHER),
    ...nearOnly(range(44).filter((i) => i % 7 !== 6).map((i) => bar(EAST, 3.4 + i * 0.215, 3.4 + i * 0.215 + (i % 3 ? 0.13 : 0.09), 5.6, 5.84, 0, 0.04, LETTER))),
    ...pier(EAST, 2.62, 0.62, [[0.34, 4.9]], 0.85, true),
    ...pier(EAST, 13.95, 0.95, [[0.8, 2.5], [0.48, 4.3]], 1.1),
    ...pier(EAST, 19.45, 0.82, [[0.6, 2.3], [0.36, 4.0]], 0.95),
    ...pier(WEST, 2.65, 0.6, [[0.34, 4.6]], 0.8), ...pier(WEST, 13.95, 0.9, [[0.75, 2.5], [0.45, 4.3]], 1.0), ...pier(WEST, 19.45, 0.8, [[0.55, 2.3], [0.32, 4.0]], 0.9),
    ...nearOnly([
      bar(WEST, 5.6, 6.9, 1.4, 2.3, -0.02, 0.07, BRONZE), bar(WEST, 9.7, 10.6, 1.5, 2.15, -0.02, 0.07, BRONZE),
      bar(WEST, 8.2, 8.3, 0, 5.4, 0, 0.12, IRON), bar(WEST, 8.08, 8.42, 5.2, 5.5, 0, 0.2, IRON),
      bar(WEST, north, south, 0, 0.6, -0.05, 0.09, PLINTH), bar(WEST, north, south, 5.34, 5.46, -0.05, 0.12, WEATHER),
    ]),
    ...endArch(),
  ];
};

export default {
  osm: 'w28822997',
  name: "Soldiers' Tower",
  style: 'blank', wall: STONE, roof: LEAD, trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: '#99917f',
  roofParts: [
    ...tower(), ...fronts(), ...flanks(),
    ...turret(-1, -1), ...turret(1, -1), ...turret(-1, 1), ...turret(1, 1),
    ...passage(), ...doorWall(), ...screen(),
  ],
} satisfies BuildingProfile;
