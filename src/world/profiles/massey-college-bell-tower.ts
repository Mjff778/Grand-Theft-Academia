import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { CORE, corner as packed, HIGH, LOW, uv, type Slab } from './kit/massey-college-bell-tower-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';

const BRICK = '#a67b58', MORTAR = '#bda58c', JOINT = '#5d4838', CONCRETE = '#aa9f8e', PALE = '#b4a996', DARK = '#262b30', IRON = '#24262a', COPING = '#4d4a45', BRONZE = '#3f3a33';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)], y: y0, height: y1 - y0, colour });
const mid = ({ u0, v0, u1, v1 }: Slab): LocalXZ => uv((u0 + u1) / 2, (v0 + v1) / 2);

interface Slot { F: Face; w: number; y0: number; y1: number }
const N = HIGH.n, E = HIGH.e, S = HIGH.s, W = HIGH.w, C = CORE.high;
const slots: Slot[] = [
  { F: face(uv(N.u0, 15.3), uv(W.u1, 15.3), uv(-5, 16.5)), w: N.u0 - W.u1, y0: LOW.n.top, y1: 16.2 },
  { F: face(uv(-3.05, E.v0), uv(-3.05, N.v1), uv(-4.5, 15.9)), w: E.v0 - N.v1, y0: LOW.e.top, y1: 17.1 },
  { F: face(uv(S.u1, 18.05), uv(E.u0, 18.05), uv(-3.6, 16.5)), w: E.u0 - S.u1, y0: 9, y1: 16.4 },
  { F: face(uv(-5.6, W.v1), uv(-5.6, S.v0), uv(-4.5, 17.5)), w: S.v0 - W.v1, y0: LOW.w.top, y1: 16.2 },
];
const frames = (): RoofPart[] => slots.flatMap(({ F, w, y0, y1 }) => {
  const n = 4, h = (y1 - y0) / n;
  return [F.solid([[-0.03, y0 - 0.2], [w + 0.03, y0 - 0.2], [w + 0.03, y1], [-0.03, y1]], -0.35, 0.06, CONCRETE), F.solid([[0.05, y0 + 0.3], [w - 0.05, y0 + 0.3], [w - 0.05, y1 - 0.2], [0.05, y1 - 0.2]], 0, 0.085, DARK), ...nearOnly(range(n).map((i) => F.solid([[0, y0 + i * h], [w, y0 + i * h], [w, y0 + i * h + 0.3], [0, y0 + i * h + 0.3]], 0, 0.17, PALE)))];
});

const cluster = (u: number, v: number, along: 'u' | 'v', top: number, foot: number): RoofPart[] => {
  const a = 0.17, b = 0.36, box = (s: number, w: number, d: number, y0: number, y1: number, colour: string): RoofPart => (along === 'u' ? slab(u + s - w, v - d, u + s + w, v + d, y0, y1, colour) : slab(u - d, v + s - w, u + d, v + s + w, y0, y1, colour));
  return [
    box(-0.24, 0.1, b, foot, top - 0.7, CONCRETE), box(0.24, 0.1, b, foot, top, CONCRETE), box(0, 0.16, a, foot, top - 1.5, PALE),
    ...nearOnly([...range(Math.floor((top - 17.6) / 0.95)).flatMap((i) => [box(0, 0.4, b * 0.8, 17.7 + i * 0.95, 17.86 + i * 0.95, PALE), box(0, 0.08, b + 0.05, 18 + i * 0.95, 18.4 + i * 0.95, CONCRETE)]), box(0.24, 0.05, b * 0.55, top, top + 0.22, PALE), box(-0.24, 0.05, b * 0.55, top - 0.7, top - 0.48, PALE)]),
  ];
};
const crown = (): RoofPart[] => {
  const c = uv(-4.3, 16.65), cx = -4.3, cv = 16.65;
  return [
    ...cluster(-5.1, 15.4, 'u', 24.9, 14), ...cluster(-5.55, 17.45, 'v', 24.1, 14), ...cluster(-3.1, 15.9, 'v', 21.8, 14.5), ...cluster(-3.6, 17.95, 'u', 21.2, 14),
    slab(cx - 1.05, cv - 0.3, cx + 1, cv + 0.3, 19.1, 20.7, CONCRETE), slab(cx - 0.3, cv - 1.2, cx + 0.3, cv + 1.2, 19.1, 20.5, CONCRETE),
    ...nearOnly([-1, 1].flatMap((k) => [slab(cx - 0.55, cv + k * 0.33 - 0.05, cx + 0.55, cv + k * 0.33 + 0.05, 19.3, 20.5, PALE), slab(cx - 0.3, cv + k * 0.4 - 0.05, cx + 0.3, cv + k * 0.4 + 0.05, 19.55, 20.25, CONCRETE)])),
    loft(circle(c, 0.5, 10), 17.95, circle(c, 0.34, 10), 18.35, BRONZE), loft(circle(c, 0.34, 10), 18.35, circle(c, 0.27, 10), 18.85, BRONZE), loft(circle(c, 0.09, 6), 18.8, circle(c, 0.09, 6), 19.15, IRON), ...nearOnly([loft(circle(c, 0.1, 6), 17.7, circle(c, 0.1, 6), 18, IRON)]),
  ];
};

const clock = (): RoofPart[] => {
  const F = face(uv(N.u1, N.v0), uv(N.u0, N.v0), mid(N)), s0 = 1.05, y0 = 16, k = 0.08;
  const hand = (deg: number, r0: number, r1: number, w: number): RoofPart => {
    const a = (deg * Math.PI) / 180, [dx, dy] = [Math.sin(a), Math.cos(a)], p = (r: number, q: number): [number, number] => [s0 + dx * r + dy * q, y0 + dy * r - dx * q];
    return F.solid([p(r0, -w), p(r1, -w), p(r1, w), p(r0, w)], k, k + 0.06, IRON);
  };
  return [...range(12).map((i) => hand(i * 30, 0.68, i % 3 ? 0.8 : 0.88, 0.035)), hand(305, -0.12, 0.42, 0.05), hand(60, -0.15, 0.66, 0.035), hand(0, -0.09, 0.09, 0.09)];
};

const faces = ({ u0, v0, u1, v1, top }: Slab, foot: number): { left: LocalXZ; right: LocalXZ; y0: number; y1: number }[] => ([[u1, v0, u0, v0], [u1, v1, u1, v0], [u0, v1, u1, v1], [u0, v0, u0, v1]] as const).filter(([a, b, c, d]) => Math.hypot(a - c, b - d) > 0.8)
  .map(([a, b, c, d]) => ({ left: packed([a, b]), right: packed([c, d]), y0: foot, y1: top - 0.1 }));
const mixed: RoofPart = { type: 'brickRuns', share: 0.2, colours: ['#8f654c', '#84604f', '#966b4e', '#b38b69', '#8c6a57'], longest: 2, every: 2, out: 0.02, seed: 9, faces: [...Object.values(LOW).flatMap((s) => faces(s, 0.15)), ...faces(HIGH.n, 9.5), ...faces(HIGH.e, 9.5)] };

const BUILT: RoofPart[] = [mixed, ...frames(), ...crown(), ...clock()];
export default {
  osm: 'w376319921',
  name: 'Massey College Bell Tower',
  style: 'blank', wall: BRICK, roof: '#8a7c6c', trim: CONCRETE, glass: DARK, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [mid(CORE.low), mid(C)], colour: JOINT, minLength: 0.05 }],
  roofParts: [
    ...BUILT,
    { type: 'cornice', parts: [...Object.values(LOW), ...Object.values(HIGH)].map(mid), height: 0.09, overhang: 0.045, colour: COPING },
  ],
} satisfies BuildingProfile;
