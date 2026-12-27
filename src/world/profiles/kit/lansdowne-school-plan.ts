import type { AB, House, Row } from './baldwin-north-plan.ts';

export const ROW: Row = { deg: 0, origin: [-491.8, 420.6] };
const RAD = Math.PI / 180;
export const at = (r: number, deg: number): AB => [r * Math.sin(deg * RAD), -r * Math.cos(deg * RAD)];
export const RING = { wall: 19, top: 10.45, disc: 10, folds: 18, first: 12.7, step: 20, ridge: { r: 21.95, y: 12.2, in: 11.95 }, valley: { r: 19.95, y: 10.95, in: 11.62 }, half: 8.6 } as const;
export const ridgeAt = (i: number): number => RING.first + RING.step * i;
export const BAYS: readonly number[] = [2, 4, 6, 8, 11, 13, 15, 17];
export const CORNERS: readonly number[] = Array.from({ length: RING.folds }, (_, i) => i).flatMap((i) => (BAYS.includes(i) ? [ridgeAt(i) - RING.half, ridgeAt(i) + RING.half] : [ridgeAt(i)]));
export const DOOR = { from: 15.4, to: 23.6 } as const;

const O: AB = [-515.4 - ROW.origin[0], 450.9 - ROW.origin[1]], U = [0.2716, 0.9624] as const;
export const hall = (s: number, t: number): AB => [O[0] + U[0] * s + U[1] * t, O[1] + U[1] * s - U[0] * t];
export const HALL = { length: 32.3, width: 17.6, top: 11.0, folds: 11, ridge: 12.35, valley: 11.15, over: 1.0, sill: 4.15, back: { s0: 6.5, s1: 30, t: 22.7, top: 7.6 } } as const;
const box = (s0: number, t0: number, s1: number, t1: number): AB[] => [hall(s0, t0), hall(s0, t1), hall(s1, t1), hall(s1, t0)];
export const LOW = { top: 4.1, nw: [-31.6, 4.6] as AB, ne: [-19.6, 0.4] as AB, sw: hall(0.1, 0) } as const;
export const STACK: AB = [-28.9, -5.6], STONE: AB = [14.5, -25.6];
const pad = ([a, b]: AB, r: number): AB[] => [[a - r, b - r], [a + r, b - r], [a + r, b + r], [a - r, b + r]];
export const FOOTINGS: readonly AB[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17].map((i) => at(23, ridgeAt(i)));
export const SCHOOL: House = {
  osm: 'w19854553', centre: [-495.33852, 433.64656], row: ROW, pieces: [
    { outline: CORNERS.map((c) => at(RING.wall, c)), top: RING.top }, { outline: box(0, 0, HALL.length, HALL.width), top: HALL.top },
    { outline: [hall(-3.4, 7.5), at(17.5, 214), at(17.5, 190), hall(-3.4, 16.9), hall(0.3, 16.9), hall(0.3, 7.5)], top: 8.3 }, { outline: [LOW.nw, LOW.ne, at(17.5, 262), at(17.5, 214), hall(0.3, 8.5), LOW.sw], top: LOW.top },
    { outline: box(HALL.back.s0, HALL.width - 0.3, HALL.back.s1, HALL.back.t), top: HALL.back.top }, { outline: pad(STACK, 1.15), top: 0.4 }, { outline: pad(STONE, 0.6), top: 0.1 }, ...FOOTINGS.map((q) => ({ outline: pad(q, 0.4), top: 0.1 })),
  ],
};
