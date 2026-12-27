import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { ab, FLOOR, HEDGES, HOUSE, KERBS, LAWNS, PIERS, PORCH, side, SIGN, STEPS, SWELLS, type AB } from './gilson-house-plan.ts';
import { BOARD, CHIP, CREAM, DARK, EAVES, hull, prism, RAIL, ROCK, ROCK_JOINT, SLATE, slates, SLATE_LINE, SOFFIT, TREAD, WORN, type P } from './gilson-house-pieces.ts';
import { GLYPHS } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, range } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

const { a: A, b: B, r: R, floor: H, front: E0, eave: EAVE, peak } = PORCH;
const ring = (r: number, y: number, k: number): P[] => range(k).map((i): P => { const q = (2 * Math.PI * i) / k; return [A + r * Math.cos(q), B + r * Math.sin(q), y]; });
const plan = (r: number, k = 40): AB[] => ring(r, 0, k).map(([a, b]): AB => [a, b]);
const disc = (r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(r).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const dice = (seed: number) => (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };

const roof = (): RoofPart[] => {
  const k = 40, foot = ring(R, EAVE + 0.1, k), top: P = [A, B, peak];
  const beam = (q0: number, q1: number, n: number, r0: number, r1: number, y0: number, y1: number, colour: string): RoofPart[] => range(n).map((i) => { const at = (j: number, r: number): AB => { const q = q0 + ((q1 - q0) * j) / n; return [A + r * Math.cos(q), B + r * Math.sin(q)]; }; return prism([at(i, r0), at(i + 1, r0), at(i + 1, r1), at(i, r1)], y0, y1, colour); });
  return [
    hull(SLATE, ...foot, top), { ...slates(foot.map((p, i) => [p, foot[(i + 1) % k]!, top]), 0.075, SLATE_LINE) },
    disc(R + 0.03, EAVE - 0.03, EAVE + 0.1, EAVES), disc(R - 0.05, EAVE - 0.1, EAVE - 0.03, CREAM), disc(R - 0.14, EAVE - 0.12, EAVE - 0.09, SOFFIT),
    ...beam(-1.45, 1.45, 18, 2.5, 2.78, EAVE - 0.36, EAVE - 0.11, CREAM), ...nearOnly(beam(-1.45, 1.45, 18, 2.78, 2.82, EAVE - 0.17, EAVE - 0.11, '#b3a984')),
    ...nearOnly([hull(DARK, ...ring(0.16, 0, 6).flatMap(([a, b]): P[] => [[a + 0.6, b, EAVE - 0.11], [a + 0.6, b, EAVE - 0.28]]))]),
  ];
};
const pier = ({ at: [a, b], half }: (typeof PIERS)[number], n: number): RoofPart[] => {
  const t = Math.atan2(b - B, a - A), u: AB = [Math.cos(t), Math.sin(t)], top = EAVE - 0.11, rnd = dice(171 + n * 37);
  const at = (p: number, q: number): AB => [a + u[0] * p - u[1] * q, b + u[1] * p + u[0] * q], square = (h: number): AB[] => [[h, h], [h, -h], [-h, -h], [-h, h]].map(([p, q]) => at(p!, q!));
  const wide = (y: number): number => half + 0.045 * (1 - y / top), stage = top / 4;
  return [
    ...range(4).map((i): RoofPart => { const h = wide((i + 0.5) * stage), c = square(h); return { type: 'wallCourse', path: [c[2]!, c[3]!, c[0]!, c[1]!, c[2]!].map(([p, q]) => ab(p, q)), y: i * stage, height: stage, depth: h - 0.03, colour: ROCK, surface: 'rough-stone', mortar: ROCK_JOINT }; }),
    ...nearOnly(range(4).flatMap((side4): RoofPart[] => {
      const out: RoofPart[] = [], turn = (p: number, q: number): AB => { const [x, y] = [[p, q], [-q, p], [-p, -q], [q, -p]][side4]!; return at(x!, y!); };
      const P1 = (p: number, q: number, y: number): P => { const [x, w] = turn(p, q); return [x, w, y]; };
      for (let y0 = 0.04; y0 < top - 0.12;) {
        const h = Math.min(0.13 + rnd() * 0.17, top - y0 - 0.01), g = wide(y0) - 0.005, cut = -g + 2 * g * (0.25 + rnd() * 0.5);
        for (const [s0, s1] of h > 0.24 && rnd() > 0.5 ? [[-g, g]] : [[-g, cut], [cut, g]]) {
          if (rnd() < 0.2) continue;
          const z = 0.02 + rnd() * 0.03, l = s0! + 0.012, r = s1! - 0.012, m = l + (r - l) * (0.3 + rnd() * 0.4);
          out.push(hull(rnd() > 0.55 ? CHIP : ROCK, ...([[l, y0 + 0.012], [r, y0 + 0.012], [r, y0 + h - 0.012], [l, y0 + h - 0.012]] as const).map(([q, y]) => P1(g - 0.02, q, y)), P1(g + z * 0.6, l + 0.02, y0 + h * 0.35), P1(g + z, m, y0 + h * 0.3), P1(g + z * 0.7, r - 0.02, y0 + h * 0.45), P1(g + z * 0.8, m, y0 + h * 0.8)));
        }
        y0 += h;
      }
      return out;
    })),
  ];
};
const floor = (): RoofPart[] => {
  const S = STEPS, rise = H / S.risers, mid = (S.b0 + S.b1) / 2, foot = E0 + S.tread * (S.risers - 1), outline = FLOOR.map(([a, b]) => ab(a, b));
  const skirt: readonly (readonly [AB, AB])[] = [[FLOOR[0]!, FLOOR[1]!], [FLOOR[1]!, FLOOR[2]!], [FLOOR[3]!, FLOOR[4]!], [FLOOR[4]!, FLOOR[5]!]];
  const cheek = (b0: number, b1: number): RoofPart[] => {
    const e = foot + 0.05, F = side([e, b1], [e, b0]).F, out = b0 > mid ? side([E0, b1], [e, b1]).F : side([e, b0], [E0, b0]).F;
    return [hull(BOARD, ...[b0, b1].flatMap((b): P[] => [[E0 - 0.1, b, 0], [e, b, 0], [E0 - 0.1, b, H + 0.02], [e, b, H - 0.1]])), hull(TREAD, ...[b0 - 0.03, b1 + 0.03].flatMap((b): P[] => [0, 0.05].flatMap((d): P[] => [[E0 - 0.1, b, H + 0.02 + d], [e + 0.03, b, H - 0.1 + d]]))),
      ...nearOnly([bar(F, -0.02, F.length + 0.02, H - 0.36, H - 0.31, 0.025, TREAD), bar(out, 0, out.length, H - 0.36, H - 0.31, 0.025, TREAD)])];
  };
  const rail = (p: AB, q: AB): RoofPart[] => {
    const F = side(p, q).F, L = F.length, face = (back: boolean): CrystalPoint[] => { const r = [F.at3(0, 0, H + 0.12), F.at3(L, 0, H + 0.12), F.at3(L, 0, H + 0.74), F.at3(0, 0, H + 0.74)]; return back ? r.reverse() : r; };
    return [bar(F, 0, L, H + 0.1, H + 0.74, 0.03, BOARD, -0.03), bar(F, 0, L, H + 0.72, H + 0.79, 0.07, RAIL, -0.07), { type: 'scoreLines', faces: [face(false), face(true)], dir: 'ribs', pitch: 0.075, width: 0.018, out: 0.034, colour: '#7d6d65' }];
  };
  const post = (a: number, b: number): RoofPart[] => [prism([[a - 0.08, b - 0.08], [a + 0.08, b - 0.08], [a + 0.08, b + 0.08], [a - 0.08, b + 0.08]], H - 0.02, H + 0.93, RAIL), ...nearOnly([prism([[a - 0.11, b - 0.11], [a + 0.11, b - 0.11], [a + 0.11, b + 0.11], [a - 0.11, b + 0.11]], H + 0.93, H + 0.98, RAIL)])];
  const newel = [S.b1 + 0.1, S.b0 - 0.1] as const, [south, north] = [PIERS[0]!.at, PIERS[1]!.at];
  return [
    { type: 'block', outline, y: H - 0.12, height: 0.12, colour: TREAD },
    ...skirt.flatMap(([p, q]): RoofPart[] => { const f = side(p, q).F, L = f.length; return [bar(f, 0, L, -0.1, H - 0.1, -0.03, BOARD, -0.12), ...nearOnly([bar(f, 0, L, H - 0.32, H - 0.12, 0.0, TREAD, -0.1)]), { type: 'scoreLines', faces: [[f.at3(0, 0, 0), f.at3(L, 0, 0), f.at3(L, 0, H - 0.32), f.at3(0, 0, H - 0.32)]], dir: 'ribs', pitch: 0.09, width: 0.018, out: 0.01, colour: '#7d6d65' }]; }),
    ...range(S.risers - 1).map((i): RoofPart => ({ type: 'block', outline: [[E0 + S.tread * i - 0.12, S.b0], [E0 + S.tread * (i + 1), S.b0], [E0 + S.tread * (i + 1), S.b1], [E0 + S.tread * i - 0.12, S.b1]].map(([a, b]) => ab(a!, b!)), y: 0, height: H - rise * (i + 1), colour: TREAD })),
    ...nearOnly(range(S.risers).flatMap((i) => { const e = E0 + S.tread * i, y = H - rise * i; return [prism([[e - 0.03, S.b0 + 0.01], [e + 0.03, S.b0 + 0.01], [e + 0.03, S.b1 - 0.01], [e - 0.03, S.b1 - 0.01]], y - 0.035, y + 0.004, '#b8a99f'), ...(i ? [prism([[e - 0.17, mid - 0.55], [e - 0.06, mid - 0.55], [e - 0.06, mid + 0.55], [e - 0.17, mid + 0.55]], y - 0.01, y + 0.008, WORN)] : [])]; })),
    ...cheek(S.b0 - S.cheek, S.b0), ...cheek(S.b1, S.b1 + S.cheek),
    ...post(E0 - 0.12, newel[0]), ...post(E0 - 0.12, newel[1]), ...rail([E0 - 0.12, newel[0]], [south[0] + 0.12, south[1] - 0.42]), ...rail([north[0] + 0.12, north[1] + 0.42], [E0 - 0.12, newel[1]]),
    ...rail([HOUSE.front, 4.4], [7.62, 4.4]), ...rail([7.62, 4.4], [8.1, 4.08]), ...rail([8.1, -0.45], [7.65, -0.62]), ...rail([7.65, -0.62], [6.75, -0.62]),
  ];
};
const bench = (): RoofPart[] => {
  const F = side([HOUSE.front + 0.12, 2.35], [HOUSE.front + 0.12, 0.85]).F, L = F.length, wood = '#6f6459';
  return [bar(F, 0, L, H + 0.38, H + 0.43, 0.5, wood, 0.05), ...nearOnly([...[0, L - 0.06].flatMap((s) => [bar(F, s, s + 0.06, H, H + 0.92, 0.08, wood, 0.02), bar(F, s, s + 0.06, H, H + 0.62, 0.52, wood, 0.46), bar(F, s, s + 0.06, H + 0.6, H + 0.65, 0.54, wood, 0.02)]), bar(F, 0, L, H + 0.86, H + 0.93, 0.08, wood, 0.03), bar(F, 0, L, H + 0.5, H + 0.55, 0.08, wood, 0.03), ...range(14).map((i) => bar(F, 0.1 + (i * (L - 0.24)) / 13, 0.14 + (i * (L - 0.24)) / 13, H + 0.55, H + 0.86, 0.065, wood, 0.04))])];
};

const LEAVES = ['#4c6129', '#5a7031', '#6a8039', '#42552a'] as const, YEW = ['#2f4027', '#384a2c', '#28371f', '#415433'] as const, TWIG = '#5b4b3c';
const leaf = (rnd: () => number, a: number, b: number, y: number, n: readonly [number, number, number], tint: string): RoofPart => {
  const l = 0.055 + rnd() * 0.045, t = rnd() * 3, flat = Math.hypot(n[0], n[1]) || 1, u = n[2] === 1 ? [1, 0, 0] : [-n[1] / flat, n[0] / flat, 0], v = [n[1] * 0 - n[2] * u[1]!, n[2] * u[0]!, n[0] * u[1]! - n[1] * u[0]!];
  return hull(tint, ...range(4).map((i): P => { const c = l * Math.cos(t + i * 1.57), s = l * Math.sin(t + i * 1.57); return [a + u[0]! * c + v[0]! * s, b + u[1]! * c + v[1]! * s, y + v[2]! * s]; }), [a + n[0] * 0.035, b + n[1] * 0.035, y + n[2] * 0.035], [a - n[0] * 0.05, b - n[1] * 0.05, y - n[2] * 0.05]);
};
const hedge = (h: (typeof HEDGES)[number], k: number): RoofPart[] => {
  const soil = (g: number, y: number): P[] => [[h.a0 - g, h.b0 - g, y], [h.a1 + g, h.b0 - g, y], [h.a1 + g, h.b1 + g, y], [h.a0 - g, h.b1 + g, y]];
  const rnd = dice(811 + k * 97), n = 17, l = (h.a1 - h.a0) / n, w = (h.b1 - h.b0) / 2, c = (h.b0 + h.b1) / 2;
  const box = (a0: number, a1: number, half: number, y0: number, y1: number, tint: string): RoofPart => hull(tint, ...[a0, a1].flatMap((a): P[] => [-1, 1].flatMap((s): P[] => [[a, c + s * half * 0.86, y0], [a, c + s * half, (y0 + y1 * 2) / 3], [a, c + s * half * 0.8, y1]])));
  return [
    hull('#4b4034', ...soil(0.05, -0.2), ...soil(0.05, 0.02), ...soil(-0.22, 0.14)),
    ...range(n).map((i) => box(h.a0 + i * l - 0.02, h.a0 + (i + 1) * l + 0.02, w * (0.86 + rnd() * 0.14), 0.34 + rnd() * 0.1, h.h * (0.9 + rnd() * 0.1), LEAVES[Math.floor(rnd() * 4)]!)),
    ...nearOnly([
      ...range(150).map(() => { const a = h.a0 + 0.05 + rnd() * (h.a1 - h.a0 - 0.1), s = rnd() > 0.5 ? 1 : -1, b = c + s * w * 0.6, d = c + s * w * (0.75 + rnd() * 0.25), e = a + (rnd() - 0.5) * 0.3; return hull(TWIG, [a - 0.018, b, -0.1], [a + 0.022, b, -0.1], [a, b + s * 0.035, -0.1], [e - 0.018, d, 0.62], [e + 0.022, d, 0.62], [e, d + s * 0.035, 0.62]); }),
      ...range(64).map((i) => { const k = i % 2 ? 1 : -1; return leaf(rnd, k > 0 ? h.a1 + 0.01 : h.a0 - 0.01, c + (rnd() - 0.5) * 1.8 * w, 0.4 + rnd() * (h.h - 0.45), [k, 0, 0], LEAVES[Math.floor(rnd() * 4)]!); }),
      ...range(520).map(() => { const a = h.a0 + rnd() * (h.a1 - h.a0), q = rnd(), tint = LEAVES[Math.floor(rnd() * 4)]!; if (q < 0.45) return leaf(rnd, a, c + (rnd() - 0.5) * 1.6 * w, h.h * (0.98 + rnd() * 0.05), [0, 0, 1], tint); const s = q < 0.72 ? 1 : -1; return leaf(rnd, a, c + s * w * 0.97, 0.36 + rnd() * (h.h - 0.45), [0, s, 0], tint); }),
    ]),
  ];
};
const BUSHES: readonly (readonly [a: number, b: number, r: number, h: number])[] = [[8.05, -1.75, 0.75, 1.45], [7.75, -3.2, 0.8, 1.3], [9.3, -1.55, 0.7, 1.1], [7.0, -4.6, 0.65, 1.15], [7.9, 5.05, 0.4, 0.7],
  [-9.0, 0.75, 0.7, 1.05], [-9.1, 2.2, 0.6, 0.9]];
const bush = ([a, b, r, h]: (typeof BUSHES)[number], k: number): RoofPart[] => {
  const rnd = dice(301 + k * 53), at = (q: number, y: number, t: number): P => [a + q * Math.cos(t), b + q * Math.sin(t), y];
  return [
    hull(YEW[k % 3]!, ...([[0.7, 0], [1, 0.35], [0.85, 0.72], [0.42, 0.97]] as const).flatMap(([q, v]) => range(8).map((i) => at(r * q * (0.92 + 0.12 * ((i * 3 + k) % 3) / 2), v * h, (i * Math.PI) / 4 + v)))),
    ...nearOnly(range(110).map(() => { const t = rnd() * 6.283, v = rnd(), q = v < 0.6 ? 0.98 : 0.98 - (v - 0.6) * 1.3; return leaf(rnd, ...(at(r * q, h * (0.08 + v * 0.9), t) as [number, number, number]), v < 0.6 ? [Math.cos(t), Math.sin(t), 0] : [Math.cos(t) * 0.5, Math.sin(t) * 0.5, 0.85], YEW[Math.floor(rnd() * 4)]!); })),
  ];
};

const EIGHT: (typeof GLYPHS)[string] = { w: 0.6, strokes: [[0.12, 0.52, 0.02, 0.76], [0.02, 0.76, 0.15, 1], [0.15, 1, 0.45, 1], [0.45, 1, 0.58, 0.76], [0.58, 0.76, 0.48, 0.52], [0.12, 0.52, 0.48, 0.52], [0.12, 0.52, 0, 0.26], [0, 0.26, 0.14, 0], [0.14, 0, 0.46, 0], [0.46, 0, 0.6, 0.26], [0.6, 0.26, 0.48, 0.52]] };
function print(F: Face, s: number, y: number, size: number, text: string, colour: string, t: number, bold = 0.17): RoofPart[] {
  const out: RoofPart[] = [], h = (bold * size) / 2; let u = s;
  for (const c of text) {
    const g = c === '8' ? EIGHT : GLYPHS[c];
    if (!g) { u += 0.45 * size; continue; }
    for (const [u0, v0, u1, v1] of g.strokes) {
      const x0 = u + u0 * size, y0 = y + v0 * size, x1 = u + u1 * size, y1 = y + v1 * size, l = Math.hypot(x1 - x0, y1 - y0), du = ((x1 - x0) / l) * h, dv = ((y1 - y0) / l) * h;
      const q: [number, number][] = [[x0 - du - dv, y0 - dv + du], [x1 + du - dv, y1 + dv + du], [x1 + du + dv, y1 + dv - du], [x0 - du + dv, y0 - dv - du]], xs = q.map(([p]) => p);
      out.push({ type: 'scoreLines', faces: [q.map(([p, v]) => F.at3(p, 0, v)).reverse()], dir: 'ribs', pitch: 9, width: (Math.max(...xs) - Math.min(...xs)) * 0.995, out: t, colour });
    }
    u += (g.w + 0.22) * size;
  }
  return out;
}
const sign = (): RoofPart[] => {
  const F = side(SIGN[0], SIGN[1]).F, L = F.length, y0 = 0.62, y1 = 1.82, white = '#d5d7d2', blue = '#4a86c6', ink = '#3c4044', steel = '#4a4f53';
  const M: readonly (readonly [number, number][])[] = [[[0.0, 0], [0.09, 0], [0.09, 0.27], [0, 0.27]], [[0.24, 0], [0.33, 0], [0.33, 0.27], [0.24, 0.27]], [[0.02, 0.27], [0.1, 0.27], [0.2, 0.12], [0.13, 0.1]], [[0.31, 0.27], [0.23, 0.27], [0.13, 0.12], [0.2, 0.1]]];
  return [
    bar(F, 0, L, y0, y1, 0.035, white, -0.035), ...[0.07, L - 0.17].map((s) => bar(F, s, s + 0.1, 0, y0, 0.03, steel, -0.03)), bar(F, -0.02, L + 0.02, -0.15, 0.07, 0.09, '#8d8f8c', -0.09),
    ...nearOnly(M.map((q) => F.solid(q.map(([s, y]) => [s + 0.01, y1 + 0.02 + y]), -0.03, 0.03, blue))),
    ...nearOnly([bar(F, 0.07, L - 0.07, 1.37, 1.385, 0.041, blue, 0.03)]),
    ...print(F, 0.07, 1.62, 0.115, 'H8', blue, 0.04, 0.2), ...print(F, 0.07, 1.48, 0.072, 'GILSON HOUSE', ink, 0.04), ...print(F, 0.09, 1.28, 0.032, 'STUDENT RESIDENCE', ink, 0.04), ...print(F, 0.09, 0.7, 0.045, '8 ELMSLEY PLACE', ink, 0.04),
  ];
};
const TURF = '#6c7d42';
const lawns = (): RoofPart[] => [
  ...LAWNS.map((q): RoofPart => ({ type: 'block', outline: q.map(([a, b]) => ab(a, b)), y: 0, height: 0.05, colour: TURF })),
  ...SWELLS.map(([a0, b0, a1, b1]) => hull(TURF, ...([[1.3, 0.035], [0.7, 0.09], [0.15, 0.125]] as const).flatMap(([g, y]): P[] => [[a0 - g, b0 - g * 0.4, y], [a0 - g * 0.4, b0 - g, y], [a1 + g * 0.4, b0 - g, y], [a1 + g, b0 - g * 0.4, y], [a1 + g, b1 + g * 0.4, y], [a1 + g * 0.4, b1 + g, y], [a0 - g * 0.4, b1 + g, y], [a0 - g, b1 + g * 0.4, y]]))),
  ...KERBS.map(([p, q]) => prism([p, [p[0] + 0.28, p[1]], [q[0] + 0.28, q[1]], q], -0.1, 0.14, '#aaa59b')),
];
export const grounds = (): RoofPart[] => [...lawns(), ...roof(), ...PIERS.flatMap(pier), ...floor(), ...bench(), ...HEDGES.flatMap(hedge), ...BUSHES.flatMap(bush), ...sign()];
