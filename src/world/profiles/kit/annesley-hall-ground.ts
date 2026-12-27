import type { RoofPart } from '../../appearance/profile.ts';
import { DOOR, FENCES, PLANTER, PLINTH, SE, side, SOUTH, STAIR, TERRACE, TOWER, type AB } from './annesley-hall-plan.ts';
import { bar, BRICK, CONCRETE, course, fence, hull, IRON, MORTAR, range, ROUGH, ROUGH_JOINT, slab, STONE, TAN, WORN } from './annesley-hall-pieces.ts';
import { nearOnly } from './near-only.ts';

type P = readonly [a: number, b: number, y: number];
const KERB = '#87837a', EARTH = '#5b4f41', STEP = '#a8a59c', DECKING = '#a5a197';

const west = (): RoofPart[] => {
  const { b, landing: e, tread, risers, pier } = DOOR, rise = PLINTH / risers, front = -11.2, half = 1.02;
  const cheek = (k: number): RoofPart[] => {
    const path = [[e + 0.35, 1.02, 1.4, 1.27], [e - 0.35, 1.02, 1.4, 1.16], [e - 0.8, 1.02, 1.42, 0.92], [e - 1.2, 1.06, 1.5, 0.7], [e - 1.55, 1.14, 1.66, 0.58], [e - 1.8, 1.28, 1.86, 0.55]] as const;
    return path.slice(1).flatMap((q, i) => { const p = path[i]!, ring = ([a, d0, d1]: readonly number[], y: number): P[] => [[a!, b + k * d0!, y], [a!, b + k * d1!, y]]; return [hull(TAN, ...ring(p, p[3] - 0.24), ...ring(p, p[3]), ...ring(q, q[3] - 0.24), ...ring(q, q[3])), hull(ROUGH, ...ring([p[0], p[1] + 0.03, p[2] - 0.03, 0], 0), ...ring([q[0], q[1] + 0.03, q[2] - 0.03, 0], 0), ...ring([p[0], p[1] + 0.03, p[2] - 0.03, 0], p[3] - 0.22), ...ring([q[0], q[1] + 0.03, q[2] - 0.03, 0], q[3] - 0.22))]; });
  };
  return [
    slab(e, b - half, front - 0.02, b + half, PLINTH - 0.17, PLINTH, STEP), ...range(risers - 1).map((i) => slab(e - tread * (i + 1), b - half - (i > 3 ? 0.06 : 0), e - tread * i + 0.02, b + half + (i > 3 ? 0.06 : 0), 0, PLINTH - rise * (i + 1), STEP)),
    ...nearOnly(range(risers).map((i) => slab(e - tread * i - 0.012, b - half + 0.02, e - tread * i + 0.05, b + half - 0.02, PLINTH - rise * i - 0.05, PLINTH - rise * i + 0.003, WORN))),
    ...[-1, 1].flatMap((k) => { const [p, q] = [b + k * pier[0], b + k * pier[1]].sort((m, n) => m - n) as [number, number], a0 = e + 0.32, a1 = front - DOOR.out + 0.05, path: AB[] = [[a1, p], [a0, p], [a0, q], [a1, q]]; return [slab(a0 + 0.02, p + 0.02, a1, q - 0.02, 0, 1.85, BRICK), course(path, 0, PLINTH + 0.12, 0.06, ROUGH, 'rough-stone', ROUGH_JOINT, { depth: 0.2 }), course(path, PLINTH + 0.12, 1.86, 0.005, BRICK, 'brick', MORTAR, { depth: 0.2 }), slab(a0 - 0.08, p - 0.05, a1, q + 0.05, 1.86, 2.0, STONE), ...cheek(k)]; }),
  ];
};

const south = (): RoofPart[] => {
  const { a0, b1 } = TERRACE, { a0: l, a1: r, b0, tread, risers, cheek, end } = STAIR, rise = PLINTH / risers, wall = 0.42, west0 = a0, pier = l - cheek;
  const run: AB[] = [[west0, SOUTH.b1], [west0, b1], [pier, b1]];
  const rail = (a: number): RoofPart[] => fence([[a, b0 - 0.5, PLINTH], [a, b0, PLINTH], [a, b0 + tread * (risers - 1), rise]], 0.9, IRON, { pitch: 1.05, width: 0.035, foot: 0.45 });
  return [
    slab(west0 + 0.3, SOUTH.b1 - 0.02, -2.12, b1 - 0.3, PLINTH - 0.12, PLINTH, DECKING), slab(-2.14, 24.55, r + 0.02, b1 - 0.02, PLINTH - 0.12, PLINTH, DECKING), slab(l, b1 - 0.32, r, b0 + 0.07, PLINTH - 0.19, PLINTH, STEP),
    course(run, PLINTH + 0.13, 1.98, 0.0, BRICK, 'brick', MORTAR, { depth: wall }), course(run, 1.98, 2.08, 0.06, STONE, undefined, undefined, { depth: wall + 0.12 }),
    slab(pier - 0.11, b1 - 0.49, pier + 0.35, b1 + 0.03, PLINTH - 0.1, 2.06, BRICK), course([[pier - 0.12, b1 - 0.5], [pier - 0.12, b1 + 0.04], [pier + 0.36, b1 + 0.04], [pier + 0.36, b1 - 0.5], [pier - 0.12, b1 - 0.5]], PLINTH + 0.02, 2.06, 0, BRICK, 'brick', MORTAR, { depth: 0.1, closed: false }), slab(pier - 0.17, b1 - 0.55, pier + 0.41, b1 + 0.09, 2.06, 2.18, STONE),
    ...range(risers - 1).map((i) => slab(l - 0.02, b0 + tread * i - 0.02, r + 0.02, b0 + tread * (i + 1), 0, PLINTH - rise * (i + 1), STEP)), ...nearOnly(range(risers).map((i) => slab(l + 0.02, b0 + tread * i - 0.05, r - 0.02, b0 + tread * i + 0.012, PLINTH - rise * i - 0.045, PLINTH - rise * i + 0.003, WORN))),
    ...([[l - cheek, l], [r, r + cheek]] as const).flatMap(([p, q]) => { const ring: AB[] = [[p, b1 - 0.1], [p, end], [q, end], [q, b1 - 0.1]]; return [course(ring, 0, PLINTH + 0.02, 0.06, ROUGH, 'rough-stone', ROUGH_JOINT, { depth: 0.2 }), slab(p - 0.08, b1 - 0.15, q + 0.08, end + 0.1, PLINTH, PLINTH + 0.1, STONE)]; }),
    slab(r + 0.02, TOWER.b + TOWER.r - 0.02, r + cheek - 0.04, b1 + 0.02, PLINTH, 1.95, BRICK), slab(r - 0.03, TOWER.b + TOWER.r - 0.02, r + cheek + 0.01, b1 + 0.07, 1.95, 2.05, STONE),
    ...rail(l + 0.1), ...rail(r - 0.1), ...rail((l + r) / 2),
    ...[[PLANTER.a0 + 0.1, PLANTER.b0, SE.a0 - 0.05, PLANTER.b1 - 0.1], [PLANTER.a0 + 0.1, SE.b1 + 0.05, PLANTER.a1 - 0.1, PLANTER.b1 - 0.1]].map(([p, q, u, v]) => slab(p!, q!, u!, v!, PLANTER.top - 0.14, PLANTER.top - 0.08, EARTH)),
    ...(() => { const { a0: p, a1: q, b0: u, b1: v, wall: w, top } = PLANTER, path: AB[] = [[SE.a0 - 0.1, u], [p, u], [p, v], [q, v], [q, SE.b1 + 0.1]]; return [course(path, 0, top, 0.08, CONCRETE, undefined, undefined, { depth: w })]; })(),
  ];
};

function lawnFence([p, q]: readonly [AB, AB]): RoofPart[] {
  const S = side(p, q), F = S.F, L = F.length, H = 1.12, n = Math.max(1, Math.round(L / 2.6)), gap = L / n;
  const face = (y0: number, y1: number, back = false): [number, number, number][] => { const r = [F.at3(0, 0, y0), F.at3(L, 0, y0), F.at3(L, 0, y1), F.at3(0, 0, y1)] as unknown as [number, number, number][]; return back ? r.reverse() : r; };
  const post = (s: number, big: boolean): RoofPart[] => big
    ? [bar(F, s - 0.03, s + 0.03, 0, 1.2, 0.03, IRON, -0.03), ...nearOnly([...[-0.17, 0.17].map((d) => bar(F, s + d - 0.018, s + d + 0.018, 0, 1.16, 0.018, IRON, -0.018)), bar(F, s - 0.24, s + 0.24, 1.14, 1.2, 0.12, IRON, -0.12), bar(F, s - 0.17, s + 0.17, 1.2, 1.24, 0.08, IRON, -0.08), ...hoop(s - 0.085, 0.98, 0.085), ...hoop(s + 0.085, 0.98, 0.085), ...hoop(s - 0.07, 1.31, 0.065), ...hoop(s + 0.07, 1.31, 0.065), ...hoop(s, 1.41, 0.055)])]
    : [bar(F, s - 0.028, s + 0.028, 0, 1.22, 0.028, IRON, -0.028)];
  const hoop = (s: number, y: number, r: number): (RoofPart & { type: 'crystal' })[] => range(6).map((i) => { const at = (k: number, d: number): [number, number] => [s + d * Math.cos((Math.PI * k) / 3), y + d * Math.sin((Math.PI * k) / 3)]; return F.solid([at(i, r), at(i + 1, r), at(i + 1, r - 0.028), at(i, r - 0.028)], -0.018, 0.018, IRON); });
  const R = 0.07, r1 = R - 0.024, seg = (s: number, k: number, back: boolean): [number, number, number][] => { const at = (q: number, d: number) => F.at3(s + d * Math.cos((Math.PI * q) / 3), 0, H - 0.09 + d * Math.sin((Math.PI * q) / 3)) as unknown as [number, number, number], q = [at(k, r1), at(k, R), at(k + 1, R), at(k + 1, r1)]; return back ? q.reverse() : q; };
  const rings = (ks: readonly number[], width: number): RoofPart => ({ type: 'scoreLines', faces: range(Math.floor(L / 0.28)).flatMap((i) => ks.flatMap((k) => [false, true].map((back) => seg(0.14 + i * 0.28, k, back)))), dir: 'ribs', pitch: 9, width: width * 0.99, out: 0.006, colour: IRON });
  return [
    bar(F, -0.03, L + 0.03, -0.2, 0.1, 0.165, KERB, -0.165),
    bar(F, 0, L, H - 0.2, H - 0.165, 0.02, IRON, -0.02), bar(F, 0, L, 0.14, 0.18, 0.02, IRON, -0.02), bar(F, 0, L, H - 0.02, H + 0.012, 0.02, IRON, -0.02),
    { type: 'scoreLines', faces: [face(0.08, H + 0.1), face(0.08, H + 0.1, true)], dir: 'ribs', pitch: 0.14, width: 0.022, out: 0.004, colour: IRON },
    rings([1, 4], R), rings([0, 2, 3, 5], R - r1 / 2),
    ...range(n + 1).flatMap((i) => post(i * gap, i === 0 || i === n || i % 3 === 0)),
  ];
}
const SHRUBS: readonly (readonly [a: number, b: number, r: number, h: number, kind: 0 | 1])[] = [
  [-12.35, -3.7, 0.75, 1.35, 0], [-12.25, 0.4, 0.5, 1.15, 1], [-12.3, 7.6, 0.6, 1.2, 0], [-15.75, 13.6, 0.75, 1.35, 0], [-15.85, 16.9, 0.8, 1.2, 0], [-15.6, 20.2, 0.85, 1.5, 1],
  [-14.5, 23.3, 0.8, 1.6, 0], [-11.9, 26.1, 0.95, 1.65, 1], [-8.9, 26.1, 0.9, 1.3, 0], [-6.4, 26, 0.7, 1.1, 0],
];
function shrub([a, b, r, h, kind]: (typeof SHRUBS)[number], n: number): RoofPart[] {
  let seed = 97 + n * 131; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, tint = kind ? ['#4d5f33', '#58693a', '#435530'] : ['#33462b', '#3b5031', '#2c3d26'];
  const ring = (q: number, y: number, k: number): P[] => range(k).map((i) => { const t = (i * 2 * Math.PI) / k + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; });
  return [
    hull(tint[2]!, ...ring(r * 0.72, 0, 7), ...ring(r * 0.95, h * 0.4, 8), ...ring(r * 0.8, h * 0.75, 7), ...ring(r * 0.4, h * 0.96, 5)),
    ...nearOnly(range(54).map((): RoofPart => {
      const t = rnd() * 6.28, v = rnd(), q = r * (v < 0.5 ? 0.9 : 0.93 - (v - 0.5) * 1.05), y = h * (0.12 + v * 0.84), c: P = [a + q * Math.cos(t), b + q * Math.sin(t), y], l = 0.1 + rnd() * 0.09;
      return hull(tint[Math.floor(rnd() * 3)]!, ...range(5).map((i): P => { const u = i * 1.257 + v * 9; return [c[0] + l * Math.cos(u) * Math.abs(Math.sin(t)) + 0.05 * Math.cos(t), c[1] + l * Math.cos(u) * Math.abs(Math.cos(t)) + 0.05 * Math.sin(t), y + l * Math.sin(u)]; }), [c[0] + 0.08 * Math.cos(t), c[1] + 0.08 * Math.sin(t), y + 0.06], [c[0] - 0.1 * Math.cos(t), c[1] - 0.1 * Math.sin(t), y]);
    })),
  ];
}
const signs = (): RoofPart[] => {
  const F = side([4.3, 39.75], [5.3, 39.75]).F, G = side([-2.0, 39.9], [-1.2, 39.9]).F;
  return [
    bar(F, 0, 1, 0.75, 1.95, 0.03, '#d9dad6', -0.03), ...nearOnly([...[0.02, 0.92].map((s) => bar(F, s, s + 0.06, 0, 2.02, 0.04, IRON, -0.04)), bar(F, 0.12, 0.88, 1.68, 1.78, 0.036, '#2d3f63', 0), ...range(5).map((i) => bar(F, 0.12, 0.55 + ((i * 37) % 30) / 100, 1.5 - i * 0.13, 1.54 - i * 0.13, 0.036, '#4a4f58', 0))]),
    bar(G, 0.36, 0.44, 0, 0.95, 0.04, IRON, -0.04), hull('#5a3a2c', ...([[0.05, 0.95, 0.12], [0.75, 0.95, 0.12], [0.05, 1.25, -0.16], [0.75, 1.25, -0.16]] as const).flatMap(([s, y, t]) => { const at = (u: number): P => [-2.0 + s, 39.9 + t, y + u]; return [at(0), at(0.04)]; })),
  ];
};
export const grounds = (): RoofPart[] => [...west(), ...south(), ...FENCES.flatMap((f) => lawnFence(f)), ...SHRUBS.flatMap(shrub), ...signs()];
