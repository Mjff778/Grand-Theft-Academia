import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, bay, DECK, E, EAVES, FEET, footing, front, LANDING, LEDGE, LOW, LOW_W, N, piers, PORCH, PORCH_RING, RECESS, S, STEPS, TOP, W, wall, WEST_STEP, type AB, type Side, type Stretch } from './kit/engineering-annex-plan.ts';
import { GAP, lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, ringStones, squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#887862', PALE = '#ab9d85', MORTAR = '#8f8471', ARCH = '#7a6b56', GROOVE = '#695b49', SHADOW = '#40372c', SOOT = '#5d5141';
const STONE = '#a89a83', LEDGESTONE = '#8f9281', TAN = '#a08c70', STONEWORK = '#85786a', PILASTER = '#aa9d8a', COPPER = '#74a893', TARRED = '#3b3f3e';
const STEEL = '#2e2a26', WHITE = '#dcdcd6', GLASS = '#4b565c', BLIND = '#a7a094', WHITEBRICK = '#a5a29b', LOUVRE = '#86684f', WOOD = '#473a30';
const BROWN = '#4d433c', IRON = '#26282a', BLUE = '#2f5b96', YELLOW = '#dcb01e', CONCRETE = '#a19b8f', GALVANISED = '#a9aeac', PLANT = '#b3b9ae', DUCT = '#77736c', ROOF = '#737b7e', TRAY = '#bba68d';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[Math.min(s0, s1), y0], [Math.max(s0, s1), y0], [Math.max(s0, s1), y1], [Math.min(s0, s1), y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const marks = (F: Face, at: readonly (readonly [s0: number, s1: number])[], y: number, h: number, colour: string, t = 0): RoofPart =>
  ({ type: 'scoreLines', faces: at.map(([p, q]) => [F.at3(p, t, y - h), F.at3(q, t, y - h), F.at3(q, t, y + h), F.at3(p, t, y + h)]), dir: 'courses', pitch: 50, width: h, start: y, colour, out: 0.012 });
const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch: number, width: number, colour: string): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir: 'courses', pitch, width, colour, start: y0 + pitch, out: 0.012 });
const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.03): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const GROUND = { sill: 1.9, h: 1.87 } as const, SECOND = { sill: 5.45, h: 1.72 } as const, TOPS = 8.65, CROWN = 10.4;
const steel = (F: Face, s: number, y: number, w: number, h: number, o: { parts?: readonly number[]; rows?: number; blind?: string; frame?: string; vents?: boolean } = {}): RoofPart[] => {
  const { parts = [3, 5, 3], rows = 4, blind, frame = STEEL, vents = parts.length > 1 } = o, cols = parts.reduce((p, q) => p + q, 0), u0 = s - w / 2, t = 0.05, front = t + 0.055;
  let n = 0;
  const posts = parts.slice(0, -1).map((k) => u0 + ((n += k) * w) / cols), rest = range(cols - 1).map((i) => u0 + ((i + 1) * w) / cols).filter((u) => posts.every((p) => Math.abs(p - u) > 0.02));
  const wings = vents ? [[u0, posts[0]!], [posts[posts.length - 1]!, u0 + w]] as const : [];
  return [
    ...(blind ? [squareWindow(F, s, y + h * 0.68, w, h * 0.32, 1, 1, frame, GLASS, { out: t, bar: 0.05 }), squareWindow(F, s, y, w, h * 0.68, 1, 1, frame, blind, { out: t, bar: 0.05 })] : [squareWindow(F, s, y, w, h, 1, 1, frame, GLASS, { out: t, bar: 0.07 })]),
    ...(rest.length ? [uprights(F, rest, y + 0.04, y + h - 0.04, front, frame)] : []), courses(F, u0 + 0.04, u0 + w - 0.04, y, y + h - 0.05, front, h / rows, 0.03, frame),
    ...nearOnly([...posts.map((u) => F.solid(box(u, 0.09, y, y + h), 0, t + 0.09, frame))]), marks(F, [[u0 - 0.03, u0 + w + 0.03]], y + h + 0.035, 0.07, SHADOW),
    ...(wings.length ? [marks(F, wings, y + h / rows, 0.075, frame, front + 0.006), marks(F, wings, y + (h * (rows - 1)) / rows, 0.075, frame, front + 0.006)] : []),
  ];
};
const sill = (F: Face, s: number, y: number, w: number, colour = STONE): RoofPart[] => nearOnly([F.solid(box(s, w + 0.3, y - 0.16, y), -0.05, 0.11, colour)]);
const arched = (F: Face, s: number, y = TOPS + 0.03, w = 0.84, crown = CROWN, frame = WHITE, glass = GLASS): RoofPart[] => {
  const r = w / 2, spring = crown - r, t = 0.05, ray = (q: number): RoofPart => { const c = Math.cos(q), d = Math.sin(q), e = 0.014; return F.solid([[s + 0.19 * c - e * d, spring + 0.19 * d + e * c], [s + 0.19 * c + e * d, spring + 0.19 * d - e * c], [s + r * c + e * d, spring + r * d - e * c], [s + r * c - e * d, spring + r * d + e * c]], t, t + 0.065, frame); };
  return [
    { ...F.solid(archOutline(s, y, w, spring, r, 6), -0.05, t, frame), glass, bands: [{ from: F.at3(s, t, y + 0.06), to: F.at3(s, t, crown), width: w - 0.12 }] },
    ...nearOnly([F.solid(archOutline(s, spring - 0.02, w + 0.52, spring, r + 0.26, 6), -0.05, 0.014, ARCH), ...ringStones(F, s, w - 0.12, spring, frame, { deep: 0.06, out: t + 0.065, k: 4, t0: t - 0.02 }), ...ringStones(F, s, 0.34, spring, frame, { deep: 0.03, out: t + 0.065, k: 3, t0: t }), ...[45, 90, 135].map((q) => ray((q * Math.PI) / 180))]),
    uprights(F, [s - w / 6, s + w / 6], y + 0.03, spring, t + 0.055, frame, 0.028), courses(F, s - r + 0.03, s + r - 0.03, y, spring + 0.02, t + 0.055, (spring - y) / 3, 0.03, frame),
  ];
};
const three = (st: Stretch, u: number, glass = GLASS): RoofPart[] => [-1.42, 0, 1.42].flatMap((d) => arched(st.F, st.s(u + d), undefined, undefined, undefined, WHITE, glass));
const slats = (F: Face, s: number, y: number, w: number, h: number, leaves = 1, colour = LOUVRE, pitch = 0.11): RoofPart[] => [
  bar(F, s - w / 2, s + w / 2, y, y + h, 0.08, colour), courses(F, s - w / 2 + 0.06, s + w / 2 - 0.06, y + 0.04, y + h - 0.05, 0.08, pitch, 0.05, '#4a382b'),
  ...nearOnly([...range(leaves + 1).map((i) => F.solid(box(s - w / 2 + 0.03 + (i * (w - 0.06)) / leaves, 0.07, y, y + h), 0, 0.14, colour)), ...[0.03, h - 0.03].map((v) => F.solid(box(s, w, y + v - 0.035, y + v + 0.035), 0, 0.14, colour))]),
];

const stepped = (F: Face, s0: number, s1: number, y: number, gap: number, t: number, levels = 2): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / gap)), g = (s1 - s0) / n, q = g / 2 / levels;
  return range(levels).map((k) => marks(F, range(n).flatMap((i): [number, number][] => { const c = s0 + (i + 0.5) * g; return k ? [[c - (k + 1) * q, c - k * q], [c + k * q, c + (k + 1) * q]] : [[c - q, c + q]]; }), y + k * 0.075, 0.045, SHADOW, t));
};
const frieze = ({ F }: Stretch): RoofPart[] => {
  const L = F.length, n = Math.round(L / 0.53), g = L / n, e = 0.08, r = g / 2 - e, y = 11.36, c = Math.SQRT1_2, out = RECESS;
  return [
    bar(F, 0, L, y + r - 0.01, TOP, out, BRICK), courses(F, 0, L, y + r, TOP, out, 0.075, 0.012, MORTAR),
    ...nearOnly(range(n + 1).flatMap((i): RoofPart[] => {
      const s = i * g, half = (k: number): [number, number] => [i ? s - k : s, i < n ? s + k : s], [a0, a1] = half(e), [b0, b1] = half(e + r * (1 - c)), [c0, c1] = half(g / 2);
      return [
        { type: 'crystal', colour: BRICK, corners: [[a0, -0.02, y - 0.26], [a1, -0.02, y - 0.26], [a0, 0.05, y - 0.26], [a1, 0.05, y - 0.26], [b0, -0.02, y + r * c], [b1, -0.02, y + r * c], [b0, out, y + r * c], [b1, out, y + r * c]].map(([p, t, v]) => F.at3(p!, t!, v!)) },
        F.solid([[b0, y + r * c], [b1, y + r * c], [c1, y + r], [c0, y + r]], -0.02, out, BRICK),
      ];
    })),
  ];
};
const pier = ({ F, s }: Stretch, u0: number, u1: number): RoofPart[] => {
  const [p, q] = [s(u0), s(u1)], c = (p + q) / 2, g = 0.17;
  return [
    bar(F, p, q, 7.05, 7.42, 0.03, STONE), ...([[p, c - g], [c + g, q]] as const).map(([v, w]) => bar(F, v, w, 11.17, 11.43, 0.05, STONE)),
    ...nearOnly([F.solid(archOutline(c, TOPS, 2 * g, 11.42, g, 4), -0.05, 0.008, GROOVE), bar(F, c - g, c - g + 0.05, TOPS, 11.42, 0.014, SHADOW)]),
  ];
};
const string = ({ F, s }: Stretch, u0: number, u1: number, copper = false): RoofPart[] => {
  const [p, q] = [s(u0), s(u1)], back = -RECESS - 0.05;
  return copper ? [bar(F, p, q, 8.42, 8.56, 0.05, TAN, back), bar(F, p, q, 8.56, TOPS, 0.1, COPPER, back)] : [bar(F, p, q, 8.35, TOPS, 0.04, STONE, back)];
};
const ledge = ({ F }: Stretch, { F: G }: Stretch): RoofPart[] => {
  const L = F.length, out = RECESS + 0.07, y = LEDGE;
  return [
    { type: 'crystal', colour: LEDGESTONE, corners: [0, L].flatMap((s) => [F.at3(s, -0.05, y), F.at3(s, out, y), F.at3(s, out, y + 0.05), F.at3(s, 0.03, y + 0.33), F.at3(s, -0.05, y + 0.33)]) },
    ...nearOnly([bar(F, 0, L, y - 0.03, y + 0.012, out + 0.015, COPPER)]), uprights(F, range(4).map((i) => ((i + 0.6) * L) / 4), y + 0.012, y + 0.05, out, STONE, 0.02),
    courses(G, 0.05, L - 0.05, 0.72, y - 0.03, 0, 0.075, 0.056, SOOT),
  ];
};
const FRONTS: Record<Side, Stretch> = { n: front('n'), e: front('e'), s: front('s'), w: front('w') };
const rounds = (): RoofPart[] => (['n', 'e', 's', 'w'] as const).flatMap((side) => {
  const st = FRONTS[side], L = st.F.length, long = side === 'n' || side === 's', bays = range(long ? 4 : 3), all = piers(side);
  const middle = all[2]!, strips = all.filter((_, i) => !long || i !== 2), from = all[1]![1], to = all[long ? 3 : 2]![0];
  return [
    ...bays.flatMap((i) => frieze(bay(side, i))), ...strips.flatMap(([u0, u1]) => pier(st, u0, u1)),
    ...(long ? [...string(st, st.u0, from), ...string(st, to, st.u1), ...string(st, from, middle[0], true), ...string(st, middle[1], to, true),
      bar(st.F, st.s(middle[0]) - 0.08, st.s(middle[1]) + 0.08, 8.42, 8.56, 0.1, TAN), bar(st.F, st.s(middle[0]) - 0.1, st.s(middle[1]) + 0.1, 8.56, TOPS, 0.15, COPPER), ...stepped(st.F, st.s(middle[0]), st.s(middle[1]), 8.14, 0.5, 0), ...stepped(st.F, st.s(middle[0]), st.s(middle[1]), 11.3, 0.53, 0)] : string(st, st.u0, st.u1)),
    ...bays.flatMap((i) => { const { F } = bay(side, i); return stepped(F, 0, F.length, long && (i === 1 || i === 2) ? 8.14 : 8.07, 0.5, 0); }),
    ...stepped(st.F, 0, L, 11.78, 0.53, 0.02), ...stepped(st.F, 0, L, 12.03, 0.53, 0.04, 1), ...nearOnly([bar(st.F, 0, L, 12.18, 12.3, 0.05, BRICK)]),
  ];
});

const north = (): RoofPart[] => {
  const [A, B, D, G] = [0, 1, 2, 3].map((i) => bay('n', i)) as [Stretch, Stretch, Stretch, Stretch], C = FRONTS.n, F = C.F, c = 2.4, s = C.s;
  const wide = (st: Stretch, u: number, w: number): RoofPart[] => steel(st.F, st.s(u), TOPS + 0.02, w, 1.48, { frame: WHITE, rows: 3, vents: false });
  return [
    ...three(A, 14.55), ...three(G, -9.95), ...wide(B, 8.3, 3.5), ...wide(D, -3.7, 3.5), ...[-1.4, 0, 1.4].flatMap((d) => steel(F, s(2.3 + d), TOPS + 0.02, 0.76, 1.48, { parts: [3], rows: 3, frame: d < 0 ? WHITE : STEEL })),
    ...([[A, 14.6, 3.5], [B, 8.35, 3.45], [D, -3.7, 3.5], [G, -9.95, 3.5]] as const).flatMap(([st, u, w]) => [...steel(st.F, st.s(u), SECOND.sill, w, SECOND.h), ...sill(st.F, st.s(u), SECOND.sill, w)]),
    ...steel(B.F, B.s(6.02), SECOND.sill, 0.56, SECOND.h, { parts: [2] }), ...sill(B.F, B.s(6.02), SECOND.sill, 0.5),
    ...[-1.4, 0, 1.4].flatMap((d) => arched(F, s(2.3 + d), 5.52, 0.74, 7.3, STEEL)), ...nearOnly([bar(F, s(4.35), s(0.25), 5.34, 5.52, 0.12, STONE), ...[-1, 1].map((k) => F.solid(box(s(2.3 + k * 2.5), 0.24, 6.75, 7.0), -0.05, 0.03, SHADOW))]),
    ...steel(A.F, A.s(15.85), GROUND.sill, 0.95, GROUND.h, { parts: [3] }), bar(A.F, A.s(15.35), A.s(14.5), GROUND.sill, GROUND.sill + GROUND.h, 0.03, WHITEBRICK), courses(A.F, A.s(15.35), A.s(14.5), GROUND.sill, 3.75, 0.03, 0.075, 0.014, '#7f7c75'), ...slats(A.F, A.s(13.7), GROUND.sill, 1.56, GROUND.h, 2),
    ...sill(A.F, A.s(14.6), GROUND.sill, 3.4),
    ...steel(B.F, B.s(8.3), GROUND.sill, 3.3, GROUND.h, { parts: [2, 1, 2], rows: 1, vents: false }), marks(B.F, [[B.s(8.95), B.s(7.65)]], 3.25, 0.05, STEEL, 0.105), ...sill(B.F, B.s(8.3), GROUND.sill, 3.3),
    ...nearOnly([bar(B.F, B.s(10.75), B.s(9.95), 2.95, 3.8, 0.06, '#5b5148')]), pipe(B.F.at3(B.s(10.35), 0, 3.38), B.F.at3(B.s(10.35), 0.22, 3.38), 0.33, GALVANISED, 12), ...nearOnly([pipe(B.F.at3(B.s(10.35), 0.2, 3.38), B.F.at3(B.s(10.35), 0.42, 3.38), 0.22, '#c3c7c5', 12)]),
    ...([[D, -3.75], [G, -9.95]] as const).flatMap(([st, u]) => [...steel(st.F, st.s(u), GROUND.sill, 3.5, GROUND.h, { blind: BLIND }), ...sill(st.F, st.s(u), GROUND.sill, 3.5)]),
    ...nearOnly([D.F.solid(box(D.s(-5.35), 0.13, 5.62, 5.95), 0, 0.26, '#d5d6d2')]),
    ...door(), ...pipes(),
  ];
  function door(): RoofPart[] {
    const y = LANDING.top, m = s(c);
    return [
      bar(F, m - 1, m + 1, y, 3.25, 0.02, '#3a342b'), bar(F, m - 0.8, m + 0.98, y, 3.12, 0.05, '#ab9662'), courses(F, m - 0.78, m + 0.96, y + 0.1, 3.1, 0.05, 0.3, 0.02, '#8b7a50'),
      ...nearOnly([bar(F, m - 1.25, m + 1.25, 3.25, 3.4, 0.1, STONE), bar(F, m - 0.75, m + 0.9, 1.2, 1.26, 0.12, IRON), bar(F, m - 1, m - 0.8, y, 1.65, 0.14, IRON), bar(F, m + 0.92, m + 1.06, y, 1.5, 0.1, IRON), F.solid(box(m, 0.36, 4.02, 4.28), -0.05, 0.3, IRON), F.solid(box(m, 0.28, 4.0, 4.05), 0.02, 0.28, '#f0ead0')]),
      bar(F, m - 0.62, m + 0.62, 3.5, 3.95, 0.05, BLUE), ...nearOnly([[3.76, 0.95], [3.58, 1.0]].map(([v, w]) => F.solid(box(m, w!, v!, v! + 0.09), 0, 0.058, '#8fa9c4'))),
      ...[-2.05, 2.05].flatMap((d) => [...steel(F, m + d, 1.72, 0.62, 1.93, { parts: [1], rows: 4 }), ...sill(F, m + d, 1.72, 0.55)]),
      slab(LANDING.a0, N - LANDING.out, LANDING.a1, N + 0.05, 0, LANDING.top, CONCRETE),
      ...([[LANDING.a0, -0.9], [LANDING.a1, 5.6]] as const).map(([a, foot]): RoofPart => ({ type: 'crystal', colour: CONCRETE, corners: [on3(a, N, 0), on3(a, N - LANDING.out, 0), on3(a, N, LANDING.top), on3(a, N - LANDING.out, LANDING.top), on3(foot, N, 0), on3(foot, N - LANDING.out, 0), on3(foot, N, 0.02), on3(foot, N - LANDING.out, 0.02)] })),
      slab(-0.35, N - LANDING.out - 0.27, 5.0, N - LANDING.out, 0, 0.86, '#a49c8c'), slab(-0.45, N - LANDING.out - 0.42, 5.1, N - LANDING.out + 0.08, 0, 0.16, '#8f897d'),
      ...run([on3(2.9, N - 1.33, 0.86), on3(2.9, N - 1.33, 1.3), on3(4.7, N - 1.33, 1.3), on3(4.7, N - 1.33, 0.86)], 0.03, IRON),
      ...[-0.75, 5.5].map((a) => pipe(on3(a, N - 1.4, 0), on3(a, N - 1.4, 1.15), 0.09, YELLOW, 10)),
    ];
  }
  function pipes(): RoofPart[] {
    const e = s(-1.05) + 0.1, q = s(11.75);
    return nearOnly([
      ...run([D.F.at3(D.s(-1.05) + 0.12, 0.06, 8.3), D.F.at3(D.s(-1.05) + 0.12, 0.06, 1.9), D.F.at3(D.s(-1.05) + 0.5, 0.06, 1.85)], 0.04, IRON), F.solid(box(e + 0.05, 0.16, 5.0, 5.25), 0, 0.26, IRON),
      F.solid(box(q, 0.48, 2.05, 2.85), 0, 0.04, '#d9dad6'), F.solid(circle([q, 2.55], 0.17, 10) as Pt[], 0.03, 0.05, '#c0392f'), F.solid(circle([q, 2.55], 0.115, 10) as Pt[], 0.04, 0.056, '#d9dad6'), F.solid(box(q, 0.05, 2.47, 2.63), 0.04, 0.062, IRON), F.solid(box(q, 0.36, 2.2, 2.3), 0.03, 0.05, '#55585a'),
    ]);
  }
};

const girdle = (y0: number, y1: number, out: number, colour: string, back = 0.1): RoofPart => {
  const lines = PORCH_RING.slice(1).map((q, i) => { const p = PORCH_RING[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] as const; return { n, d: n[0] * p[0] + n[1] * p[1] + out }; });
  const meet = (g: { n: readonly [number, number]; d: number }, h: { n: readonly [number, number]; d: number }): AB => { const k = g.n[0] * h.n[1] - g.n[1] * h.n[0]; return [(g.d * h.n[1] - h.d * g.n[1]) / k, (g.n[0] * h.d - h.n[0] * g.d) / k]; };
  const inside = { n: [1, 0] as const, d: E - back }, chain = [inside, ...lines, inside];
  return { type: 'block', outline: range(4).map((i) => { const [a, b] = meet(chain[i]!, chain[i + 1]!); return ab(a, b); }), y: y0, height: y1 - y0, colour };
};
const entrance = (): RoofPart[] => {
  const [p, q, r, t] = PORCH_RING as readonly [AB, AB, AB, AB], F = wall(q, r, [10, -6.3]), SOUTH = wall(p, q, [10, -6.3]), NORTH = wall(r, t, [10, -6.3]), L = F.length, m = L / 2, y = STEPS.tops[0];
  const cheek = (G: Face): RoofPart[] => {
    const c = G.length / 2;
    return [
      ...steel(G, c, 1.68, 0.86, 1.72, { parts: [1], rows: 2, frame: WOOD }), ...nearOnly([
        bar(G, c - 0.62, c + 0.62, 1.5, 1.68, 0.2, PILASTER), ...[-1, 1].map((k) => G.solid(box(c + k * 0.72, 0.28, 0.35, 3.5), 0, 0.13, STONEWORK)), bar(G, c - 0.55, c + 0.55, 3.82, 4.42, 0.075, '#77695b'), bar(G, c - 0.45, c + 0.45, 0.55, 1.35, 0.08, '#94877a'),
      ]),
      ...steel(G, c, 5.12, 0.62, 1.88, { parts: [2], rows: 4 }), ...sill(G, c, 5.12, 0.5),
    ];
  };
  const ROAD = '   KING S COLLEGE ROAD', roadSize = 1.52 / textWidth(ROAD, 1);
  const text = (line: string, v: number, w: number): RoofPart[] => nearOnly(lettering(F, m - 0.74, v, w / textWidth(line, 1), line, '#e8ecef', { bold: 0.31, t: 0.19, deep: 0.05 }));
  return [
    girdle(0, 4.56, 0.06, STONEWORK), ...[0.18, L - 0.18].flatMap((s) => [F.solid(box(s, 0.34, y, 3.5), 0, 0.22, PILASTER), ...nearOnly([F.solid(box(s, 0.46, 0, 0.62), 0, 0.3, PILASTER), F.solid(box(s, 0.42, 3.42, 3.52), 0, 0.27, PILASTER), F.solid(box(s, 0.48, 3.56, 3.68), 0, 0.32, PILASTER),
      F.solid([[s - 0.12, 3.8], [s + 0.12, 3.8], [s + 0.15, 4.5], [s - 0.15, 4.5]], 0, 0.27, '#6f6255'), F.solid(box(s, 0.12, 3.7, 4.4), 0, 0.31, '#5f5348')])]),
    girdle(3.52, 3.62, 0.12, PILASTER), girdle(4.5, 4.68, 0.24, '#6d6154'), girdle(4.68, 4.8, 0.34, COPPER), ...nearOnly([girdle(0, 0.36, 0.12, STONEWORK)]),
    bar(F, 0.38, L - 0.38, y, 3.42, 0.08, WOOD), squareWindow(F, m, 2.78, 1.4, 0.52, 2, 1, WOOD, GLASS, { out: 0.1, bar: 0.07 }), squareWindow(F, m + 0.08, 1.55, 0.82, 1.08, 1, 1, WOOD, GLASS, { out: 0.12, bar: 0.1 }), ...[m - 0.56, m + 0.67].map((s) => squareWindow(F, s, 1.45, 0.3, 1.2, 1, 1, WOOD, GLASS, { out: 0.1, bar: 0.05 })),
    ...nearOnly([bar(F, m - 0.36, m + 0.52, y + 0.12, 1.42, 0.13, '#54453a'), ...[-0.38, 0.54].map((d) => F.solid(box(m + d, 0.05, y, 2.7), 0, 0.14, '#352b24')), F.solid(box(m + 0.42, 0.04, 1.3, 1.75), 0.1, 0.2, GALVANISED), F.solid(circle([m + 0.12, 2.3], 0.07, 8) as Pt[], 0.15, 0.18, '#b5382e')]),
    bar(F, 0.29, L - 0.29, 3.69, 4.5, 0.2, BLUE), ...text('ENGINEERING ANNEX', 4.28, 1.28), ...text(ROAD, 3.79, 1.52), ...nearOnly([F.solid(box(m - 0.74 + (textWidth('   KING', 1) + GAP + 0.18) * roadSize, 0.034, 3.79 + roadSize * 0.6, 3.79 + roadSize * 1.05), 0.19, 0.24, '#e8ecef'), ...[0.15, 0.7].map((u) => F.solid(box(m - 0.74 + u * roadSize, 0.034, 3.79 - roadSize * 0.1, 3.79 + roadSize * 1.1), 0.19, 0.24, '#e8ecef')), F.solid(box(L - 0.5, 0.12, 4.0, 4.18), 0.1, 0.23, '#e8ecef')]),
    ...cheek(NORTH), ...cheek(SOUTH),
    ...steel(F, m, 5.12, 1.72, 1.88, { parts: [5], rows: 5 }), ...nearOnly([bar(F, m - 0.62, m + 0.62, 5.9, 5.96, 0.14, STEEL), bar(F, m - 0.62, m + 0.62, 6.5, 6.56, 0.14, STEEL)]), girdle(7.03, 7.36, 0.035, STONE),
    girdle(PORCH.top - 0.09, PORCH.top + 0.05, 0.09, COPPER), slab(E - 0.05, -7.6, E + PORCH.out - 0.55, -5.0, PORCH.top, PORCH.top + 0.07, TARRED),
    F.solid(box(m, 1.22, PORCH.top - 0.1, 8.86), -0.35, 0.02, BRICK), F.solid(box(m, 1.4, 8.8, 8.9), -0.4, 0.1, COPPER), bar(F, m - 0.42, m + 0.42, 7.55, 8.78, 0.045, '#6f5f4d'), ...nearOnly([bar(F, m - 0.34, m + 0.34, 7.65, 8.68, 0.06, '#665745')]),
    ...STEPS.tops.map((h, i): RoofPart => slab(E + PORCH.out - 0.1, STEPS.b - STEPS.half[i]!, E + PORCH.out + STEPS.ends[i]!, STEPS.b + STEPS.half[i]!, 0, h, ['#a59b8a', '#978d7e', '#8b8276'][i]!)),
    ...[-1.06, 1.06].flatMap((d) => { const b = STEPS.b + d, a = E + PORCH.out; return [...[0.9, 0.5].flatMap((h) => run([on3(a + 0.2, b, y + h), on3(a + 0.45, b, y + h), on3(a + 1.0, b, 0.1 + h)], 0.025, IRON)), pipe(on3(a + 0.42, b, 0.45), on3(a + 0.42, b, y + 0.9), 0.025, IRON), pipe(on3(a + 0.98, b, 0.1), on3(a + 0.98, b, 1.02), 0.025, IRON)]; }),
  ];
};
const east = (): RoofPart[] => {
  const [Q, M, P] = [0, 1, 2].map((i) => bay('e', i)) as [Stretch, Stretch, Stretch], C = FRONTS.e, F = C.F;
  return [
    ...entrance(), ...three(P, -6.15), ...three(M, -0.1), ...three(Q, 6.15),
    ...([[M, 0], [Q, 6.15]] as const).flatMap(([st, u]) => [
      ...steel(st.F, st.s(u), SECOND.sill, 3.5, SECOND.h), ...sill(st.F, st.s(u), SECOND.sill, 3.5), ...stepped(st.F, 0.1, st.F.length - 0.1, 5.05, 0.5, 0), ...stepped(st.F, 0.1, st.F.length - 0.1, 4.0, 0.5, 0),
      ...[-1.25, 0, 1.25].filter((d) => st === Q || d < 1).flatMap((d) => [...steel(st.F, st.s(u + d), 1.75, 0.92, 1.9, { parts: [3] }), ...sill(st.F, st.s(u + d), 1.75, 0.8)]),
    ]),
    ...(() => { const c = C.s(1.25); return [bar(F, c - 0.52, c + 0.52, 0, 3.62, 0.03, BRICK), bar(F, c - 0.48, c + 0.48, 0, 2.25, 0.07, '#6d6f70'), ...nearOnly([F.solid(box(c, 1.1, 2.25, 2.4), 0, 0.09, STONE), F.solid(box(c + 0.36, 0.05, 1.0, 1.12), 0.07, 0.13, GALVANISED), F.solid(box(c, 0.2, 1.75, 2.0), 0.06, 0.08, '#dfe0dc'), F.solid(box(c + 0.1, 0.26, 2.75, 2.95), 0, 0.22, IRON)])]; })(),
    ...[-2.55, -1.15].flatMap((u) => { const c = C.s(u); return [F.slab(c - 0.48, c + 0.48, 0.45, 1.25, 0.12, 0.85, '#9d9a8f'), courses(F, c - 0.44, c + 0.44, 0.2, 0.9, 1.25, 0.09, 0.045, '#5c5b56'), ...nearOnly([pipe(F.at3(c, 0.85, 0.95), F.at3(c, 0.85, 1.02), 0.3, IRON, 10)])]; }),
    ...nearOnly([...range(33).map((i) => F.slab(C.s(0.5) + i * 0.157, C.s(0.5) + i * 0.157 + 0.02, 1.68, 1.7, 0.06, i % 8 ? 1.4 : 1.6, IRON)), ...range(10).map((i) => F.slab(C.s(0.5), C.s(0.5) + 0.02, 0.12 + i * 0.16, 0.14 + i * 0.16, 0.06, 1.4, IRON)), F.slab(C.s(0.5), C.s(-4.55), 1.67, 1.71, 0.14, 0.04, IRON)]),
    F.slab(C.s(0.5) - 0.01, C.s(0.5) + 0.03, 0, 1.7, 1.38, 0.04, IRON), F.slab(C.s(0.5), C.s(-4.55), 1.67, 1.71, 1.38, 0.04, IRON),
    pipe(F.at3(C.s(-3.87), 0.1, 0.1), F.at3(C.s(-3.87), 0.1, 7.3), 0.06, COPPER), ...nearOnly([F.solid([[C.s(-3.87) - 0.1, 7.0], [C.s(-3.87) + 0.1, 7.0], [C.s(-3.87) + 0.24, 7.4], [C.s(-3.87) - 0.24, 7.4]], 0, 0.26, COPPER), ...[1.5, 3.6, 5.6].map((v) => F.solid(box(C.s(-3.87), 0.2, v, v + 0.06), 0, 0.17, COPPER))]),
    ...nearOnly([F.solid(box(C.s(-9.15), 0.6, 2.05, 2.75), 0, 0.03, '#d3d4d0'), ...range(5).map((i) => F.solid(box(C.s(-9.15), i % 2 ? 0.34 : 0.44, 2.14 + i * 0.115, 2.19 + i * 0.115), 0.02, 0.037, '#55585a'))]),
  ];
};

const south = (): RoofPart[] => {
  const [G, D, B, A] = [0, 1, 2, 3].map((i) => bay('s', i)) as [Stretch, Stretch, Stretch, Stretch], C = FRONTS.s, F = C.F, s = C.s;
  const leaf = (st: Stretch, u: number, w: number, y: number, h: number): RoofPart[] => [bar(st.F, st.s(u) - w / 2, st.s(u) + w / 2, y, y + h, 0.05, '#4a3f38'), ...nearOnly([bar(st.F, st.s(u) - w / 2, st.s(u) + w / 2, y + h - 0.02, y + h + 0.05, 0.08, SHADOW), st.F.solid(box(st.s(u) + w * 0.34, 0.05, y + 0.95, y + 1.1), 0.04, 0.12, GALVANISED)])];
  return [
    ...three(G, -10.05), ...three(A, 14.95), ...[-1.4, 0, 1.4].flatMap((d) => steel(F, s(2.3 + d), TOPS + 0.02, 0.76, 1.48, { parts: [3], rows: 3 })), ...steel(B.F, B.s(8.5), TOPS + 0.02, 3.4, 1.48, { frame: WHITE, rows: 3, vents: false }),
    bar(D.F, D.s(-5.0), D.s(-2.6), TOPS + 0.02, 10.15, 0.06, '#4c4038'), ...nearOnly([D.F.solid(box(D.s(-3.8), 0.04, TOPS + 0.05, 10.12), 0, 0.08, SHADOW), ...[9.0, 9.95].map((v) => bar(D.F, D.s(-5.5), D.s(-2.1), v, v + 0.05, 0.12, IRON))]),
    ...([[D, -4.0], [B, 8.4], [A, 14.95]] as const).flatMap(([st, u]) => [...steel(st.F, st.s(u), SECOND.sill, 3.3, SECOND.h), ...sill(st.F, st.s(u), SECOND.sill, 3.3)]),
    ...([[D, -4.0], [B, 8.4]] as const).flatMap(([st, u]) => [...steel(st.F, st.s(u), GROUND.sill, 3.3, GROUND.h), ...sill(st.F, st.s(u), GROUND.sill, 3.3)]),
    ...[-1.4, 0, 1.4].flatMap((d) => steel(F, s(2.3 + d), 5.52, 0.74, 1.6, { parts: [2] })), ...nearOnly([bar(F, s(0.25), s(4.35), 5.34, 5.52, 0.12, STONE)]), ...[0.35, 4.25].flatMap((u) => steel(F, s(u), 1.72, 0.62, 1.93, { parts: [1], rows: 4 })),
    ...[13.72, 14.95, 16.15].flatMap((u) => [...steel(A.F, A.s(u), 1.75, 0.88, 1.98, { parts: [1], rows: 1, frame: '#352c26' }), ...sill(A.F, A.s(u), 1.75, 0.72)]), ...nearOnly([F.solid(box(s(14.95), 0.3, 3.95, 4.2), -RECESS, 0.2, '#d8d9d2')]),
    ...([[SECOND, 5.1], [GROUND, 1.75]] as const).flatMap(([row, foot]) => [...steel(G.F, G.s(-9.8), row.sill, 2.45, row.h, { parts: [4, 3], vents: false }), ...sill(G.F, G.s(-9.8), row.sill, 2.2), ...leaf(G, -11.55, 0.95, foot, row.sill + row.h - foot)]),
    ...stair(), ...nearOnly([...run([F.at3(s(-7.15), 0.05, 8.3), F.at3(s(-7.15), 0.05, 0.3)], 0.05, '#54483c'), F.solid(box(s(-6.6), 0.35, 3.9, 4.6), -0.2, 0.12, '#b4b5b0')]),
  ];
  function stair(): RoofPart[] {
    const y = 5.0, a0 = -10.9, a1 = -14.6, b0 = S + 0.05, b1 = S + 1.1, foot = -18.7, n = 18, step = (i: number): AB => [a1 + ((i + 0.5) * (foot - a1)) / n, y - ((i + 1) * y) / (n + 1)];
    const rail = (b: number): RoofPart[] => [...run([on3(a1, b, y + 0.95), on3(foot, b, 0.95)], 0.025, IRON), ...run([on3(a1, b, y - 0.02), on3(foot, b, 0.02)], 0.055, IRON)];
    return [
      slab(a1, b0, a0, b1, y - 0.1, y, '#33363a'), ...rail(b0 + 0.05), ...rail(b1), ...run([on3(a1, b1, y + 1), on3(a0, b1, y + 1), on3(a0, b0, y + 1)], 0.025, IRON),
      ...nearOnly([...range(n).map((i) => { const [a, h] = step(i); return slab(a - 0.13, b0 + 0.05, a + 0.13, b1, h - 0.03, h, '#33363a'); }), ...truss([a1, b1], [a0, b1], y, 4), ...truss([a0, b1], [a0, b0], y, 1), ...[-14.3, -12.9, -11.2].flatMap((a) => [pipe(on3(a, b0, y - 1.1), on3(a, b1 - 0.1, y - 0.1), 0.03, IRON), pipe(on3(a, b0, y - 0.13), on3(a, b1, y - 0.13), 0.035, IRON)]),
        ...[0.33, 0.66, 1].map((k) => pipe(on3(a1 + k * (foot - a1), b1, (1 - k) * y), on3(a1 + k * (foot - a1), b1, (1 - k) * y + 0.95), 0.025, IRON))]),
      ...run([on3(a1, b1, 0), on3(a1, b1, y)], 0.045, IRON), ...nearOnly(run([on3(-11.9, S, 7.55), on3(-11.9, S + 0.85, 8.6), on3(-11.9, S, 8.6), on3(-11.9, S, 7.55)], 0.035, IRON, 4)),
      ...[[-13.7, S + 0.02], [-15.3, S + 0.02], [-16.9, S + 0.02]].flatMap(([a, b]) => [pipe(on3(a!, b!, LOW.top), on3(a!, b!, 6.9), 0.03, IRON)]), pipe(on3(-13.7, S + 0.02, 6.9), on3(-16.9, S + 0.02, 6.9), 0.025, IRON), ...nearOnly(range(9).map((i) => pipe(on3(-13.8 - i * 0.36, S + 0.02, LOW.top), on3(-13.8 - i * 0.36, S + 0.02, 6.9), 0.008, '#6d7072', 4))),
    ];
  }
};
function truss(p: AB, q: AB, y: number, n: number, h = 0.98): RoofPart[] {
  const at = (k: number, v: number): CrystalPoint => on3(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, y + v);
  return [...range(n + 1).map((k) => pipe(at(k, 0), at(k, h), 0.022, IRON, 4)), ...range(n).flatMap((k) => [pipe(at(k, 0.05), at(k + 1, h), 0.012, IRON, 4), pipe(at(k, h), at(k + 1, 0.05), 0.012, IRON, 4)]), pipe(at(0, 0.06), at(n, 0.06), 0.018, IRON, 4)];
}

const west = (): RoofPart[] => {
  const [P, M, Q] = [0, 1, 2].map((i) => bay('w', i)) as [Stretch, Stretch, Stretch], C = FRONTS.w, F = C.F, y = 7.98;
  const deckAt = (b: number, out: number, h: number): CrystalPoint => on3(W - out, b, h);
  const gallery = (): RoofPart[] => {
    const b0 = -2.65, b1 = 5.0, foot = 8.9, out = 1.15, n = 15;
    return [
      slab(W - out, b0, W - 0.02, b1, y - 0.07, y, '#3b3c3b'), ...run([deckAt(b0, 0.05, y + 1), deckAt(b0, out, y + 1), deckAt(b1, out, y + 1), deckAt(foot, out, LOW.deck + 1)], 0.025, IRON), ...[0.12, out].map((o) => pipe(deckAt(b1, o, y - 0.05), deckAt(foot, o, LOW.deck + 0.05), 0.05, IRON)), pipe(deckAt(b1, 0.12, y + 1), deckAt(foot, 0.12, LOW.deck + 1), 0.025, IRON),
      ...nearOnly([...truss([W - out, b0], [W - out, b1], y, 6), ...truss([W, b0], [W - out, b0], y, 1), ...range(n).map((i) => { const k = (i + 0.5) / n, b = b1 + k * (foot - b1), h = y - ((i + 1) * (y - LOW.deck)) / (n + 1); return slab(W - out, b - 0.12, W - 0.12, b + 0.12, h - 0.03, h, '#3b3c3b'); }),
        ...[-2.3, -0.4, 1.4, 3.1, 4.8].flatMap((b) => [pipe(deckAt(b, 0, y - 1), deckAt(b, out - 0.1, y - 0.08), 0.035, IRON, 4), pipe(deckAt(b, 0, y - 0.12), deckAt(b, out, y - 0.12), 0.035, IRON, 4)]), ...[0.4, 0.75].map((k) => pipe(deckAt(b1 + k * (foot - b1), out, y - k * (y - LOW.deck)), deckAt(b1 + k * (foot - b1), out, y - k * (y - LOW.deck) + 1), 0.022, IRON, 4)),
        ...[-0.75, 0.7, 5.6].flatMap((b) => run([deckAt(b, 0, 9.65), deckAt(b, 0.85, 10.75), deckAt(b, 0, 10.75), deckAt(b, 0, 9.65)], 0.035, IRON, 4)),
      ]),
    ];
  };
  return [
    ...three(P, -6.33, '#b9b7ae'), ...[-0.02, 1.42].flatMap((u) => arched(M.F, M.s(u))), ...three(Q, 6.34),
    bar(M.F, M.s(-1.54) - 0.49, M.s(-1.54) + 0.49, 8.0, 10.02, 0.05, '#9a7c62'), ...nearOnly([M.F.solid(archOutline(M.s(-1.54), 10.02, 0.98, 10.03, 0.42), -0.05, 0.03, ARCH), M.F.solid(box(M.s(-1.54), 1.1, 9.98, 10.06), 0, 0.08, SHADOW), M.F.solid(box(M.s(-1.4), 0.4, 10.12, 10.34), 0, 0.28, '#8d8f8c')]),
    ...([[P, -6.35], [M, -0.05], [Q, 6.34]] as const).flatMap(([st, u]) => [...steel(st.F, st.s(u), SECOND.sill, 3.72, SECOND.h, { parts: [3, 5, 3] }), ...sill(st.F, st.s(u), SECOND.sill, 3.72)]), ...gallery(), ...lowEnd(), ...plant(),
  ];
  function lowEnd(): RoofPart[] {
    const L = wall([LOW_W, N], [LOW_W, S], [0, 0]), R = wall([W, N], [LOW_W, N], [0, 0]), T = wall([LOW_W, S], [W, S], [0, 0]), s = (b: number): number => ((b - N) * L.length) / (S - N), r = (a: number): number => ((W - a) * R.length) / (W - LOW_W);
    const lamp = (F: Face, p: number, v: number): RoofPart[] => nearOnly([F.solid(box(p, 0.3, v, v + 0.24), 0, 0.24, '#8f8d86'), F.solid(box(p, 0.24, v - 0.02, v + 0.03), 0.03, 0.22, '#e4e2d4')]);
    const barred = (b: number): RoofPart[] => {
      const c = s(b), w = 2.47, y0 = 1.5, h = 1.4, at = [-1, 1].map((k) => c + k * 0.42);
      return [squareWindow(L, c, y0, w, h, 1, 1, BROWN, '#3a3a38', { out: 0.05, bar: 0.08 }), ...nearOnly([...at.map((u) => L.solid(box(u, 0.1, y0, y0 + h), 0, 0.13, '#75665b')), bar(L, at[0]!, at[1]!, y0 + 0.62, y0 + 0.72, 0.13, '#75665b'), bar(L, c - 0.33, c + 0.33, y0 + 0.02, y0 + 0.12, 0.14, '#75665b'), bar(L, c - w / 2 - 0.1, c + w / 2 + 0.1, y0 + h, y0 + h + 0.23, 0.015, '#a08f77'), bar(L, c - w / 2 - 0.05, c + w / 2 + 0.05, y0 - 0.13, y0, 0.06, '#7e6c5a')]),
        uprights(L, [-1.05, -0.63, -0.2, 0.2, 0.63, 1.05].map((d) => c + d), y0 + 0.06, y0 + h - 0.06, 0.105, '#a5652f', 0.016), courses(L, c - w / 2 + 0.07, c + w / 2 - 0.07, y0, y0 + h - 0.05, 0.105, 0.28, 0.016, '#a5652f'),
        uprights(L, range(Math.floor(w / 0.075)).map((i) => c - w / 2 + i * 0.075), y0 + h + 0.01, y0 + h + 0.22, 0.015, '#8b7b65', 0.012)];
    };
    const cope = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, LOW.top - 0.24, LOW.top + 0.05, BROWN), o = 0.08;
    return [
      cope(LOW_W - o, N - o, LOW_W + 0.34, S + o), cope(LOW_W + 0.34, N - o, W, N + 0.34), cope(LOW_W + 0.34, S - 0.34, W, S + o),
      ...[-6.13, 0.33, 6.92].flatMap(barred), ...lamp(L, s(-8.0), 3.35), ...lamp(L, s(4.6), 3.0), ...nearOnly([L.solid(box(s(-9.0), 0.24, 3.85, 4.12), 0, 0.2, SHADOW), L.solid(box(s(3.0), 0.45, 1.2, 1.36), 0, 0.02, '#d8d9d5'), L.solid(box(s(-2.6), 0.32, 1.9, 2.4), 0, 0.02, '#c9c7bb')]),
      bar(L, s(4.75) - 0.5, s(4.75) + 0.5, WEST_STEP.top, 2.38, 0.05, '#4d3a34'), ...nearOnly([...[-0.51, 0.51].map((d) => L.solid(box(s(4.75) + d, 0.07, WEST_STEP.top, 2.42), 0, 0.09, '#5d4a42')), L.solid(box(s(4.75), 1.1, 2.36, 2.43), 0, 0.09, '#5d4a42'), L.solid(box(s(4.75) + 0.36, 0.04, 1.1, 1.38), 0.05, 0.13, GALVANISED), L.solid(box(s(4.75) - 0.05, 0.28, 1.5, 1.78), 0.05, 0.06, '#e3ded6'), L.solid(box(s(4.75) - 0.05, 0.28, 1.7, 1.78), 0.05, 0.065, '#b5382e')]),
      slab(LOW_W - WEST_STEP.out, WEST_STEP.b0, LOW_W + 0.05, WEST_STEP.b1, 0, WEST_STEP.top, CONCRETE), ...run([on3(LOW_W - 0.02, 5.42, WEST_STEP.top + 0.9), on3(LOW_W - 0.85, 5.42, WEST_STEP.top + 0.9), on3(LOW_W - 0.85, 5.42, WEST_STEP.top)], 0.025, IRON),
      ...steel(R, r(-14.65), 1.87, 0.9, 1.35, { parts: [1], rows: 1, frame: WHITE }), ...sill(R, r(-14.65), 1.87, 0.7, BROWN),
      bar(R, r(-15.7), r(-18.4), 0.02, 3.05, 0.04, '#b9bab5'), squareWindow(R, r(-17.05), 0.62, 2.5, 2.38, 1, 1, '#c5c6c1', '#6d7a80', { out: 0.07, bar: 0.05 }), uprights(R, [-0.42, 0.42].map((d) => r(-17.05) + d), 0.62, 3.0, 0.125, '#c5c6c1', 0.09), courses(R, r(-17.05) - 1.25, r(-17.05) + 1.25, 0.62, 2.95, 0.125, 0.595, 0.09, '#c5c6c1'), ...nearOnly([bar(R, r(-15.6), r(-18.5), 3.05, 3.27, 0.03, '#b7a88f'), ...[-15.7, -18.4].map((a) => R.solid(box(r(a), 0.1, 0, 3.05), 0, 0.12, '#8f8f89'))]), ...lamp(R, r(-16.1), 3.5), ...lamp(R, r(-17.6), 3.5),
      slab(LOW_W - 0.3, N - 0.32, LOW_W + 0.25, N + 0.02, 0, 1.75, '#d8d2bf'), ...nearOnly([slab(LOW_W - 0.31, N - 0.33, LOW_W + 0.26, N - 0.26, 0, 1.76, YELLOW)]),
      T.slab(3.95, 4.95, 0.12, 0.5, 2.95, 0.8, '#d5d6d0'), ...nearOnly([pipe(T.at3(4.4, 0.5, 3.35), T.at3(4.4, 0.52, 3.35), 0.3, '#6a6d6c', 12), T.solid(box(1.3, 0.42, 3.4, 3.65), 0, 0.28, '#8f8d86')]),
    ];
  }
  function plant(): RoofPart[] {
    const d = LOW.deck, at = (a: number, b: number, h: number): CrystalPoint => on3(a, b, h);
    return [
      slab(-18.2, 0.1, -16.2, 3.3, d + 0.25, d + 1.75, PLANT), slab(-18.95, 1.7, -18.15, 3.35, d + 1.1, d + 1.7, '#bcc2b8'), { type: 'crystal', colour: '#c2c8be', corners: [at(-18.15, 1.6, d + 1.95), at(-18.15, 3.45, d + 1.95), at(-19.05, 1.6, d + 1.5), at(-19.05, 3.45, d + 1.5), at(-18.15, 1.6, d + 1.85), at(-18.15, 3.45, d + 1.85)] },
      ...run([at(-16.6, 0.1, d + 0.6), at(-16.6, 0.1, d + 2.0), at(-16.6, 1.1, d + 2.5), at(-16.8, 3.0, d + 2.75), at(-16.8, 3.9, d + 2.45), at(-16.8, 4.35, d + 1.6), at(-16.8, 4.5, d)], 0.44, DUCT, 10), ...nearOnly(range(4).map((i) => pipe(at(-16.62 - i * 0.05, 1.2 + i * 0.55, d + 2.51 + i * 0.075), at(-16.63 - i * 0.05, 1.28 + i * 0.55, d + 2.52 + i * 0.075), 0.48, '#8b877f', 10))),
      slab(-17.6, 5.0, -15.7, 7.1, d + 0.2, d + 1.25, '#c0c2bd'), slab(-18.3, 7.2, -16.4, 8.9, d + 0.2, d + 1.05, '#babbb5'), ...nearOnly([slab(-18.0, 0.3, -16.4, 3.1, d, d + 0.25, IRON), slab(-17.5, 5.1, -15.8, 7.0, d, d + 0.2, IRON), slab(-18.2, 7.3, -16.5, 8.8, d, d + 0.2, IRON), ...[5.6, 6.5].map((b) => pipe(at(-16.65, b, d + 1.24), at(-16.65, b, d + 1.28), 0.36, IRON, 10)), pipe(at(-17.35, 8.05, d + 1.04), at(-17.35, 8.05, d + 1.08), 0.4, IRON, 10)]),
    ];
  }
};

const roofs = (): RoofPart[] => {
  const g = 0.2, o = 0.14, k = 0.62, ring = (out: number, y0: number, y1: number, colour: string): RoofPart[] => [slab(W - out, N - out, E + out, N + k, y0, y1, colour), slab(W - out, S - k, E + out, S + out, y0, y1, colour), slab(E - k, N + k, E + out, S - k, y0, y1, colour), slab(W - out, N + k, W + k, S - k, y0, y1, colour)];
  const cooler = (a: number, b: number, w: number, d: number, fans: number): RoofPart[] => [slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, DECK + 0.25, DECK + 1.3, '#c2beb3'), ...nearOnly([slab(a - w / 2 + 0.1, b - d / 2 - 0.1, a + w / 2 - 0.1, b + d / 2 + 0.1, DECK, DECK + 0.25, '#6a5f52'), ...range(fans).map((i) => pipe(on3(a - w / 2 + ((i + 0.5) * w) / fans, b, DECK + 1.29), on3(a - w / 2 + ((i + 0.5) * w) / fans, b, DECK + 1.34), Math.min(d, w / fans) * 0.38, IRON, 12))])];
  const tray = (...at: AB[]): RoofPart[] => nearOnly(at.slice(1).map((q, i) => { const p = at[i]!, t = 0.17; return slab(Math.min(p[0], q[0]) - t, Math.min(p[1], q[1]) - t, Math.max(p[0], q[0]) + t, Math.max(p[1], q[1]) + t, DECK, DECK + 0.16, TRAY); }));
  return [
    ...ring(g, 12.3, 12.46, COPPER), ...ring(o, 12.46, EAVES, TARRED),
    slab(2.5, -5.4, 5.4, -0.8, DECK, 13.7, '#8a8175'), slab(2.4, -5.5, 5.5, -0.7, 13.7, 13.84, '#5d6668'), ...nearOnly([slab(3.3, -0.82, 4.2, -0.74, DECK + 0.1, 13.7, BROWN)]),
    ...cooler(-4.0, -6.3, 1.9, 1.2, 2), ...cooler(14.9, -7.1, 1.3, 1.2, 1), ...cooler(14.8, 7.2, 1.9, 1.1, 2), ...cooler(-10.3, 6.2, 1.9, 1.3, 2),
    ...tray([-5.6, -6.3], [-5.6, 3.1], [-7.4, 3.1], [-7.4, 5.4], [-9.3, 5.4]), ...tray([-5.6, 3.1], [-4.7, 3.1]), ...tray([5.5, -2.4], [13.1, -2.4]), ...tray([6.3, -2.4], [6.3, 4.5], [-0.4, 4.5]), ...tray([13.1, -7.0], [13.1, 7.2]),
    ...nearOnly([[-0.9, -1.1], [-8.3, -1.0], [-8.2, -6.3], [-1.1, -8.4], [1.4, -8.2], [-4.3, 0.4], [2.8, 5.4], [-3.4, 4.8], [-0.9, 6.0], [17.0, 2.3], [11.8, -6.9], [9.8, 7.9], [-6.6, 4.9]].map(([a, b], i) => pipe(on3(a!, b!, DECK), on3(a!, b!, DECK + 0.35 + (i % 3) * 0.12), 0.09 + (i % 4 === 1 ? 0.09 : 0), i % 2 ? '#c9ccca' : '#4f5557', 8))),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w23433288',
  name: 'Engineering Annex',
  style: 'blank', wall: BRICK, roof: ROOF, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: on([LOW_W + 0.15, 0], [-16.5, N + 0.15], [-16.5, S - 0.15]), colour: PALE },
    { parts: on(...STEPS.ends.map((e): AB => [E + PORCH.out + e - 0.2, STEPS.b]), [2.5, N - 0.6], [LOW_W - 0.4, 4.75]), colour: CONCRETE, minLength: 0.1 },
    { walls: on([E + PORCH.out, STEPS.b]), colour: BRICK },
  ],
  roofParts: [...rounds(), ...FEET.flatMap(([side, i]) => ledge(bay(side, i), footing(side, i))), ...north(), ...east(), ...south(), ...west(), ...roofs()],
} satisfies BuildingProfile;
