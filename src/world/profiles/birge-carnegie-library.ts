import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { archOutline, ringStones, type Face } from './kit/stonework.ts';
import { ARM, EAST, FRONT, MIDDLE, NE, NORTH, RAMP, RANGE, SE, uv, WEST } from './kit/birge-carnegie-library-plan.ts';
import {
  alongU, alongV, bar, box, buttress, circle, clad, COPPER, coping, course, flat, GLASS, gable, gothic, hull, IRON, LEAD, lights, LIME, loft, METAL, MORTAR, nearOnly, OAK, p3, PALE, pipe, pointed, range, ridge, ring, SLATE,
  slates, slit, stones, STEEL, WALL, WEATHER, WHITE, wallFrame, type UV3,
} from './kit/birge-carnegie-library-pieces.ts';
import { northPorch, westPorch } from './kit/birge-carnegie-library-porches.ts';
import { ground } from './kit/birge-carnegie-library-ground.ts';


const north = alongU(FRONT.v, FRONT.u0, FRONT.u1, 'n');

const frontGable = (): RoofPart[] => {
  const c = 0.72, W = alongV(FRONT.u0, -15.2, -6.6, 'w'), E = alongV(FRONT.u1, FRONT.v, NE.v0, 'e');
  return [
    ...gable(north, c, 13.1, 6.7, 1.6, 4.25, { free: [0.26, 12.35, 13.55] }),
    north.solid(gothic(c, 12.35, 0.5, 13.0, 0.42, 2), -0.05, 0.03, '#4d4a45'), ...nearOnly([...ring(north, c, 0.5, 13.0, 0.42, 0.13, -0.05, 0.09, LIME, 2), ...[-1, 1].map((d) => bar(north, c + d * 0.31 - 0.07, c + d * 0.31 + 0.07, 12.3, 13.0, 0.09, LIME))]),
    ...pointed(W, -12.7, 4.35, 1.12, 3.75, 2, { rise: 0.85, stops: false }), ...lights(W, -12.9, 2.1, 0.55, 1.0, 1), ...lights(W, -11.1, 1.0, 0.55, 1.3, 1),
    bar(W, -15.2, -14.3, 0.55, 1.02, 0.035, WEATHER), ...coping(W, FRONT.v, -8.1, 12.1), ...coping(E, FRONT.v, -12.4, 12.1),
    ...slit(E, -14.7, 7.1, 0.42, 1.4), ...slit(E, -14.7, 2.8, 0.42, 1.4), ...lights(E, -14.7, 0.15, 0.5, 0.8, 1, { hood: false, quoined: false }),
    ...stones(W, FRONT.v + 0.2, -9.8, 0.2, 11.8, [[-13.8, -11.6, 3.9, 8.9], [-13.5, -10.6, 0.8, 3.6], [-15.3, -14.2, 0.4, 1.1]]), ...stones(north, FRONT.u0 + 0.1, NORTH.along - 3.1, 0.2, 13), ...stones(north, NORTH.along + 3.1, FRONT.u1 - 0.1, 0.2, 13),
    ...nearOnly([bar(W, -15.55, ARM.v0, 0.42, 0.55, 0.06, WEATHER)]),
  ];
};

const GREAT = [-7.3, -11.4, -15.5, -19.6], PIERS = [-5.25, -9.35, -13.45, -17.55];
const readingRoom = (): RoofPart[] => {
  const N = alongU(ARM.v0, ARM.u0, ARM.u1 + 0.2, 'n'), S = alongU(ARM.v1, ARM.u0, RANGE.u0 + 0.45, 's'), W = alongV(ARM.u0, ARM.v0, ARM.v1, 'w'), c = (ARM.v0 + ARM.v1) / 2;
  const side = (F: Face, windows: readonly number[], piers: readonly number[]): RoofPart[] => [
    ...windows.flatMap((s) => [...pointed(F, s, 3.4, 2.1, 5.5, 3, { rise: 1.45, quoined: false }), ...lights(F, s, 0.18, 2.0, 0.78, 2, { hood: false, quoined: false })]),
    ...piers.flatMap((s) => buttress(F, s, 0.7, [[7.3, 0.55], [9.6, 0.3]])),
    ...buttress(F, ARM.u0 + 0.43, 0.86, [[8.9, 0.75], [10.75, 0.35]]),
    ...stones(F, ARM.u0 + 0.9, Math.max(...windows) + 1.6, 0.2, 10.7, [...windows.map((s) => [s - 1.6, s + 1.6, 0, 9.5] as const), ...piers.map((s) => [s - 0.4, s + 0.4, 0, 10.2] as const)]),
  ];
  return [
    ...side(N, GREAT, PIERS), ...coping(N, ARM.u0, ARM.u1, 10.9), ...side(S, GREAT.slice(1), PIERS.slice(1)), ...pointed(S, -8.35, 3.4, 1.5, 5.3, 2, { rise: 1.1, quoined: false }), ...coping(S, ARM.u0, RANGE.u0, 10.9),
    ...gable(W, c, 11.6, 6.4, 1.75, 5.25), ...pointed(W, c, 4.0, 2.7, 6.05, 3, { rise: 1.9 }), ...nearOnly([bar(W, c - 1.35, c + 1.35, 6.35, 6.47, 0.2, LIME, 0)]), bar(W, ARM.v0, ARM.v1, 10.92, 11.18, 0.1, WEATHER),
    ...[ARM.v0 + 0.43, ARM.v1 - 0.43].flatMap((s) => buttress(W, s, 0.86, [[10.05, 0.6]])), ...lights(W, c, 0.18, 2.0, 0.78, 2, { hood: false, quoined: false }),
    ...stones(W, ARM.v0 + 0.95, ARM.v1 - 0.95, 0.2, 10.8, [[c - 2.1, c + 2.1, 0, 10.7]]),
  ];
};

const rangeWalls = (): RoofPart[] => {
  const W = wallFrame([-7, RANGE.v0], [RANGE.u0, 19.2], [0, 10], RANGE.v0), E = alongV(RANGE.u1, SE.v1, RANGE.v1, 'e');
  const west = [2.5, 5.35, 8.07, 10.82], east = [17.9, 15.5, 13.1, 10.6, 8.25, 6.1], door = (RAMP.v0 + RAMP.v1) / 2;
  return [
    ...west.flatMap((s) => [...lights(W, s, 6.7, 1.3, 2.0, 2), ...lights(W, s, 2.7, 1.3, 2.2, 2), ...lights(W, s, 0.18, 1.3, 0.8, 1, { hood: false, quoined: false })]), ...coping(W, RANGE.v0, WEST.along - 3, 10.86),
    ...stones(W, RANGE.v0 + 0.1, 13.1, 0.2, 10.6, west.map((s) => [s - 1, s + 1, 0, 9.2] as const)), ...pipe(W, 9.45, 0.1, 9.9),
    ...east.flatMap((s) => [...lights(E, s, 6.3, 1.28, 1.8, 2), ...(s === 10.6 ? [] : lights(E, s, 2.2, 1.28, 2.0, 2)), ...(s === 10.6 ? [] : lights(E, s, 0.2, 1.2, 0.75, 1, { hood: false, quoined: false }))]),
    { ...E.solid(archOutline(door, RAMP.y, 1.06, RAMP.y + 1.75, 0.42), -0.05, 0.05, OAK), glass: GLASS, bands: [{ from: E.at3(door, 0.05, RAMP.y + 1.15), to: E.at3(door, 0.05, RAMP.y + 1.75), width: 0.5 }] },
    ...nearOnly([
      ...ringStones(E, door, 1.06, RAMP.y + 1.75, LIME, { deep: 0.24, out: 0.12, rise: 0.42 }), ...[-1, 1].map((d) => bar(E, door + d * 0.66 - 0.13, door + d * 0.66 + 0.13, RAMP.y, RAMP.y + 1.75, 0.12, LIME)),
      ...range(3).map((i) => bar(E, door - 0.27 + i * 0.27 - 0.012, door - 0.27 + i * 0.27 + 0.012, RAMP.y + 0.1, RAMP.y + 1.05, 0.07, '#382a21')), bar(E, door + 0.36, door + 0.42, RAMP.y + 0.95, RAMP.y + 1.15, 0.13, IRON),
    ]),
    ...pipe(E, 18.95, 0.1, 8.7), ...pipe(E, 7.2, 0.1, 8.7), ...stones(E, 5.2, 19.1, 0.2, 8.8, east.map((s) => [s - 1, s + 1, 0, 8.7] as const)),
  ];
};

const eastWings = (): RoofPart[] => {
  const N = alongU(NE.v0, FRONT.u1, NE.u1, 'n'), E1 = alongV(NE.u1, NE.v0, NE.v1, 'e'), M = alongV(MIDDLE, NE.v1, SE.v0, 'e'), E2 = alongV(SE.u1, SE.v0, SE.v1, 'e'), S = alongU(SE.v1, 4.7, SE.u1 - 0.2, 's'), stack = 13.4;
  return [
    ...lights(N, 7.8, 6.4, 3.4, 1.7, 5), ...lights(N, 7.8, 2.2, 3.4, 1.9, 5), ...lights(N, 7.25, 0.2, 2.3, 0.8, 2, { hood: false, quoined: false }), bar(N, 8.45, 9.55, 0.14, 1.06, 0.07, LIME), ...nearOnly(range(6).map((i) => bar(N, 8.52, 9.48, 0.24 + i * 0.12, 0.31 + i * 0.12, 0.12, '#c9ccca'))),
    ...pipe(N, 10.75, 0.9, 10.0), ...nearOnly([N.solid([[10.7, 1.0], [10.85, 0.9], [12.0, 0.2], [11.95, 0.08]], 0.05, 0.2, LEAD)]), bar(N, FRONT.u1, NE.u1 + 0.1, 10.28, 10.44, 0.42, LEAD, 0.1),
    ...stones(N, FRONT.u1 + 0.1, 11.0, 0.2, 10.1, [[5.7, 9.9, 5.9, 8.7], [5.7, 9.9, 1.9, 4.6], [5.9, 9.7, 0, 1.2]]),
    ...gable(E1, -10.15, 10.9, 5.4, 1.35, 3.75, { free: [0, 0, 0] }), ...lights(E1, -12.65, 6.1, 1.25, 1.4, 2), ...slit(E1, -11.0, 9.35, 0.36, 1.2, true),
    ...[[10.36, -7.7, 11.17, -6.3]].map(([a, b, c, d]) => box(a! - 0.08, b! - 0.08, c! + 0.08, d! + 0.08, stack - 0.03, stack + 0.18, WEATHER)), ...range(2).map((i) => loft(circle(uv(10.76, -7.35 + i * 0.7), 0.17, 8), stack + 0.15, circle(uv(10.76, -7.35 + i * 0.7), 0.14, 8), stack + 0.62, '#8d5a40')),
    ...[-5.2, -3.6, -2.2].flatMap((s) => lights(M, s, 8.2, 0.7, 1.1, 1)), bar(M, NE.v1, SE.v0, 10.1, 10.24, 0.2, LEAD),
    ...gable(E2, (SE.v0 + SE.v1) / 2, 10.85, 4.7, 1.25, 3.13), ...lights(E2, 3.5, 6.4, 1.2, 1.6, 2), ...lights(E2, 1.55, 7.25, 1.1, 0.75, 2), ...lights(E2, 3.4, 2.2, 1.25, 1.9, 2), ...slit(E2, 1.83, 9.6, 0.34, 1.15, true), ...coping(S, RANGE.u1, SE.u1, 10.5, -0.3),
    ...stones(E2, 0.9, 4.9, 0.2, 10.5, [[2.4, 4.6, 1.8, 8.8], [0.9, 2.2, 7, 11]]), ...stones(S, 9.1, 10.8, 0.2, 10.2),
    { type: 'flecks', faces: [{ left: flat(S, 9.12, 0), right: flat(S, 10.93, 0), y0: 0.2, y1: 7.6 }, { left: flat(S, 9.12, 0), right: flat(S, 10.2, 0), y0: 7.5, y1: 9.1 }], density: 42, size: 0.27, colours: ['#4f6a34', '#5d7a3c', '#3e5529', '#6b8746'], out: 0.05 },
  ];
};

const lowWing = (): RoofPart[] => {
  const N = alongU(EAST.v0, EAST.u0 - 0.2, EAST.u1, 'n'), S = alongU(EAST.v1, MIDDLE - 0.2, EAST.u1, 's'), E = alongV(EAST.u1, EAST.v0, EAST.v1, 'e'), B = alongV(EAST.bay.u1, EAST.bay.v0, EAST.bay.v1, 'e'), c = (EAST.bay.v0 + EAST.bay.v1) / 2;
  const tall = (F: Face, s: number): RoofPart[] => [
    { ...F.solid(archOutline(s, 0.12, 0.74, 5.38, 0.16, 4), -0.05, 0.05, LIME), glass: GLASS, bands: [{ from: F.at3(s, 0.05, 0.16), to: F.at3(s, 0.05, 5.52), width: 0.62 }] },
    ...nearOnly([
      ...[-1, 1].map((d) => bar(F, s + d * 0.4 - 0.07, s + d * 0.4 + 0.07, 0.08, 5.38, 0.15, LIME)), ...ringStones(F, s, 0.7, 5.38, LIME, { deep: 0.2, out: 0.12, k: 4, rise: 0.15 }), bar(F, s - 0.36, s + 0.36, 3.12, 3.36, 0.15, LIME, 0), bar(F, s - 0.34, s + 0.34, 0.86, 0.98, 0.14, LIME, 0),
      ...range(11).flatMap((i) => [-1, 1].map((d) => bar(F, s + d * 0.44 - (d < 0 ? (i % 2 ? 0.17 : 0.08) : 0), s + d * 0.44 + (d > 0 ? (i % 2 ? 0.17 : 0.08) : 0), 0.1 + i * 0.48, 0.1 + (i + 1) * 0.48, 0.04, LIME))),
    ]),
  ];
  const notched = (F: Face, a: number, b: number, y: number): RoofPart[] => { const n = Math.round((b - a) / 2.4), at = range(n + 1).map((i) => a + 0.75 + (i * (b - a - 1.5)) / n), ends = [a - 0.05, ...at.flatMap((s) => [s - 0.1, s + 0.1]), b + 0.05];
    return [...range(n + 2).map((i) => bar(F, ends[2 * i]!, ends[2 * i + 1]!, y - 0.02, y + 0.14, 0.07, WEATHER, -0.5)), ...nearOnly(at.map((s) => bar(F, s - 0.1, s + 0.1, y - 0.5, y + 0.02, 0.012, '#2b2926', -0.46)))]; };
  return [
    ...[N, S].flatMap((F) => range(8).flatMap((i) => tall(F, 20.15 - 1.17 * i))), ...notched(N, EAST.u0, EAST.u1, 7), ...notched(S, EAST.u0, EAST.u1, 7.01), ...notched(E, EAST.v0, EAST.bay.v0, 7.02), ...notched(E, EAST.bay.v1, EAST.v1, 7.02),
    B.solid([[EAST.bay.v0, 7.15], [EAST.bay.v1, 7.15], [c, 7.85]], -0.6, 0, PALE), ...range(2).map((i) => course(B, c - 1.45 + i * 0.75, c + 1.45 - i * 0.75, 7.15 + i * 0.25, 7.4 + i * 0.25, 0.03, 0.05, PALE)),
    ...[-1, 1].map((d) => B.solid([[c + d * 2.18, 7.12], [c + d * 2.18, 7.32], [c, 8.05], [c, 7.8]], -0.66, 0.1, WEATHER)),
    B.solid([[c - 0.52, 0.34], [c + 0.52, 0.34], [c + 0.52, 2.55], [c - 0.52, 2.55]], -0.05, 0.05, OAK), { ...B.solid([[c - 0.42, 2.95], [c + 0.42, 2.95], [c + 0.42, 5.2], [c - 0.42, 5.2]], -0.05, 0.06, LIME), glass: GLASS, bands: [{ from: B.at3(c, 0.06, 3), to: B.at3(c, 0.06, 5.12), width: 0.7 }] },
    ...nearOnly([
      ...[-1, 1].flatMap((d) => [bar(B, c + d * 0.62 - 0.1, c + d * 0.62 + 0.1, 0.33, 2.6, 0.13, LIME), bar(B, c + d * 0.52 - 0.1, c + d * 0.52 + 0.1, 2.9, 5.2, 0.13, LIME)]), bar(B, c - 0.85, c + 0.85, 2.55, 2.93, 0.17, LIME), bar(B, c - 0.66, c + 0.66, 5.2, 5.42, 0.13, LIME), bar(B, c - 0.4, c + 0.4, 4.0, 4.1, 0.14, LIME, 0),
      ...range(3).map((i) => bar(B, c - 0.26 + i * 0.26 - 0.012, c - 0.26 + i * 0.26 + 0.012, 0.42, 2.45, 0.068, '#382a21')), bar(B, c + 0.36, c + 0.42, 1.3, 1.45, 0.12, STEEL),
    ]),
    box(11.0, -4.9, 12.0, -1.3, 6.5, 7.5, METAL), box(11.9, -3.6, 18.2, -2.4, 6.7, 7.75, WHITE), box(17.2, -6.9, 20.0, -5.9, 6.7, 7.7, WHITE), box(17.2, -6, 18.1, -3.5, 6.7, 7.7, WHITE), box(19.1, -6, 20.0, -3.4, 6.7, 7.7, WHITE),
    box(14.6, -1.6, 17.1, -0.4, 6.8, 7.95, WHITE), ...nearOnly([15.25, 16.45].flatMap((u) => [loft(circle(uv(u, -1), 0.47, 10), 7.94, circle(uv(u, -1), 0.47, 10), 8.02, '#3c3f40'), loft(circle(uv(u, -1), 0.14, 8), 8.0, circle(uv(u, -1), 0.14, 8), 8.06, STEEL)])),
    ...stones(N, EAST.u0 + 0.1, 11.6, 0.2, 6.8, [], true), ...stones(N, 11.6, 21.2, 5.75, 6.8, [], true), ...stones(S, 11.6, 21.2, 5.75, 6.8, [], true), ...stones(E, -9.9, -7, 0.2, 6.8, [], true), ...stones(E, -2.6, 0.6, 0.2, 6.8, [], true), ...stones(B, -6.8, -2.8, 0.4, 7, [[c - 0.95, c + 0.95, 0, 5.6]], true),
  ];
};

const RIDGE = { u: 0.7, y: 14.3 } as const, FALL = 0.617;
const over = (u: number): number => RIDGE.y - FALL * Math.abs(u - RIDGE.u);
const pitched = (along: 'u' | 'v', a: number, b: number, [c0, y0]: readonly [number, number], [cr, yr]: readonly [number, number], [c1, y1]: readonly [number, number], foot: number): RoofPart[] => {
  const at = (l: number, c: number, y: number): UV3 => (along === 'u' ? [l, c, y] : [c, l, y]);
  const low = [at(a, c0, y0), at(b, c0, y0), at(b, cr, yr), at(a, cr, yr)] as const, high = [at(b, c1, y1), at(a, c1, y1), at(a, cr, yr), at(b, cr, yr)] as const, flip = ([p, q, r, s]: readonly [UV3, UV3, UV3, UV3]): [UV3, UV3, UV3, UV3] => [q, p, s, r];
  return [
    hull(SLATE, ...[a, b].flatMap((l) => [at(l, c0, foot), at(l, c0, y0), at(l, cr, yr), at(l, c1, y1), at(l, c1, foot)])),
    slates(along === 'u' ? flip(low) : low, along === 'u' ? flip(high) : high), ridge(at(a, cr, yr), at(b, cr, yr)),
  ];
};
const roofs = (): RoofPart[] => {
  const arm = (ARM.v0 + ARM.v1) / 2, E = alongV(RANGE.u1, RANGE.v0, RANGE.v1, 'e'), end = alongU(RANGE.v1, RANGE.u0, RANGE.u1, 's'), flatTop = 12.08;
  const sky: UV3[] = [[2.3, -6.8, over(2.3)], [2.3, -3.5, over(2.3)], [4.3, -6.8, over(4.3)], [4.3, -3.5, over(4.3)]];
  return [
    ...pitched('v', -15.2, 0.5, [-3.05, over(-3.05)], [RIDGE.u, RIDGE.y], [4.5, over(4.5)], 11.5), ...pitched('v', -0.9, 18.85, [-5.35, over(-5.35)], [RIDGE.u, RIDGE.y], [9.4, over(9.4)], 8.8),
    ...pitched('u', -22, -0.6, [arm - 3.85, 10.85], [arm, 12.95], [arm + 3.85, 10.85], 10.2),
    ...pitched('u', 3.8, 10.75, [-14.2, 10.42], [-10.15, 12.02], [-6.4, 10.4], 10.2), ...pitched('u', 3.8, 10.55, [SE.v0 - 0.3, 10.4], [1.83, 12.0], [SE.v1 - 0.1, 10.4], 10.2),
    hull(SLATE, ...[-10.1, 1.8].flatMap((v): UV3[] => [[3.6, v, 10.2], [3.6, v, flatTop], [8.1, v, flatTop], [10.7, v, 10.3], [10.7, v, 10.2]])), slates([[10.7, 1.8, 10.3], [10.7, -10.1, 10.3], [8.1, -10.1, flatTop], [8.1, 1.8, flatTop]]),
    hull(METAL, ...[-10.1, 1.8].flatMap((v): UV3[] => [[3.9, v, flatTop - 0.1], [3.9, v, flatTop + 0.05], [8.2, v, flatTop + 0.03], [8.2, v, flatTop - 0.1]])), ...nearOnly(range(8).map((i) => hull('#949c98', ...[-10.05, 1.75].flatMap((v): UV3[] => [[4.24 + i * 0.55, v, flatTop], [4.29 + i * 0.55, v, flatTop], [4.24 + i * 0.55, v, flatTop + 0.1], [4.29 + i * 0.55, v, flatTop + 0.1]])))),
    bar(E, SE.v1, RANGE.v1 - 0.05, over(9.4) - 0.14, over(9.4) + 0.04, 0.44, LEAD, 0.24),
    end.solid([[RANGE.u0, 10.1], [RANGE.u0, over(-5.7)], [RIDGE.u, 14.45], [RANGE.u1, over(8.8)], [RANGE.u1, 8.8]], -0.42, -0.02, WALL), ...[[RANGE.u0 + 1.0, over(-5.95) + 0.05], [RANGE.u1 + 0.1, over(9.15) + 0.05]].map(([u, y]) => end.solid([[u!, y!], [u!, y! + 0.24], [RIDGE.u, 14.68], [RIDGE.u, 14.42]], -0.5, 0, WEATHER)),
    ...[[2.2, 1.7, 3.2, 2.9]].flatMap(([a, b, c, d]) => [box(a!, b!, c!, d!, 12, 15.1, WALL), clad(alongV(c!, b!, d!, 'e'), b!, d!, 12, 15.1, 0, -(c! - a!)), clad(alongV(a!, b!, d!, 'w'), b!, d!, 12, 15.1, 0, -0.1), box(a! - 0.1, b! - 0.1, c! + 0.1, d! + 0.1, 15.08, 15.3, WEATHER), ...range(2).map((i) => loft(circle(uv(2.7, 2 + i * 0.6), 0.16, 8), 15.28, circle(uv(2.7, 2 + i * 0.6), 0.13, 8), 15.75, '#8d5a40'))]),
    { ...hull(COPPER, ...sky.flatMap(([u, v, y]): UV3[] => [[u, v, y - 0.1], [u, v, y + 0.24]])), glass: '#8fa39f', bands: range(5).map((i) => { const v = -6.8 + (i + 0.5) * 0.66; return { from: p3([2.36, v, over(2.36) + 0.24]), to: p3([4.24, v, over(4.24) + 0.24]), width: 0.54 }; }) },
    box(2.9, -5.5, 3.4, -4.9, 12.6, 13.55, COPPER), ...nearOnly([0, 0.3].map((h) => hull(LEAD, ...[8.6, 13].flatMap((v) => [[8.35, v, over(8.35) + 0.06 + h], [8.42, v, over(8.42) + 0.02 + h], [8.35, v, over(8.35) + 0.11 + h], [8.42, v, over(8.42) + 0.08 + h]] as UV3[])))),
    loft(circle(uv(9.6, 3.2), 0.05, 6), 11, circle(uv(9.6, 3.2), 0.05, 6), 12.3, LEAD),
  ];
};

export default {
  osm: 'w12874002',
  name: 'Birge-Carnegie Hall',
  style: 'blank', wall: WALL, roof: '#77736b', trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: MORTAR,
  doors: [
    { wall: uv(NORTH.along, NORTH.wall), width: 1.8, height: 2.4, shape: 'rect' }, { wall: uv(WEST.wall - WEST.out + WEST.deep, WEST.along - 0.38), width: 1, height: 2.3, shape: 'rect' },
    { wall: uv(RANGE.u1, (RAMP.v0 + RAMP.v1) / 2), width: 1, height: 2.1, shape: 'rect' }, { wall: uv(EAST.bay.u1, (EAST.bay.v0 + EAST.bay.v1) / 2), width: 1, height: 2.2, shape: 'rect' },
  ],
  wallColours: [{ parts: [uv(16, -4), uv(16, EAST.v0 + 0.2), uv(16, EAST.v1 - 0.2), uv(EAST.u1 - 0.2, -9), uv(EAST.u1 - 0.2, 0), uv(EAST.u1 + 0.3, -4.8)], minLength: 0.2, colour: PALE }],
  roofParts: [...frontGable(), ...northPorch(), ...readingRoom(), ...rangeWalls(), ...westPorch(), ...eastWings(), ...lowWing(), ...roofs(), ...ground()],
} satisfies BuildingProfile;
