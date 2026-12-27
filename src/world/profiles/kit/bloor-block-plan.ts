import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';
import { box, type Point } from './sultan-block-plan.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

type Plan = (a: number, b: number) => LocalXZ;
export interface Block { points: Point[]; top: number }

export const side = (at: Plan, a0: number, b0: number, a1: number, b1: number, into: Point = [0, 0]): WallFrame => wallFrame(at(a0, b0), at(a1, b1), at(into[0], into[1]));
export interface Faces { N: WallFrame; E: WallFrame; S: WallFrame; W: WallFrame }
export const faces = (at: Plan, a0: number, a1: number, b0: number, b1: number): Faces => {
  const mid: Point = [(a0 + a1) / 2, (b0 + b1) / 2];
  return { N: side(at, a1, b0, a0, b0, mid), E: side(at, a1, b1, a1, b0, mid), S: side(at, a0, b1, a1, b1, mid), W: side(at, a0, b0, a0, b1, mid) };
};

export const at151 = rotatedPlan(17.3);
export const BLOOR_151 = {
  west: -17.5, east: 17.3, north: -19, south: 19.7, top: 42,
  plant: { points: box(-10.8, 11, -12.8, 18.4), top: 46.8 }, crown: { points: box(-5.5, 4.5, -6, 9), top: 48.4 },
  drive: { points: box(-17.5, -11.41, -19, 19.7), clear: 6.4 },
};

export const at131 = rotatedPlan(16.4);
export const FORECOURT: Point[] = [[-32.1, -23.3], [-30.2, -19.1], [-26.2, -13.9], [-21.7, -10.9], [-14, -10.9], [-9.7, -13.5], [-6.3, -17.8], [-3.3, -23.3]];
export const HORSESHOE: Point[] = [[-26.6, 22.2], [-24.9, 16.9], [-21.5, 12.6], [-18.7, 11], [-15.1, 11], [-12, 12.6], [-8.3, 17], [-6.4, 22.2]];
export const COLONNADE = {
  west: -50.55, east: 50.5, north: -10.9, south: 10.6, step: [-16.87, 34.5] as Point,
  low: 42.2, high: 45.4,
  plants: [{ points: box(0.6, 10, -2.4, 5.4), top: 50.8 }, { points: box(-47, -42, -4.4, 2), top: 46.8 }] as Block[],
  westTop: { points: [[-55.5, -23.3], [-41, -23.3], [-38, -10.9], [-55.5, -10.9]] as Point[], top: 12.2 },
  westMid: { points: [[-41, -23.3], [-36, -23.3], [-31.5, -10.9], [-38, -10.9]] as Point[], top: 9 },
  terrace: { points: [[-36, -23.3], [-32.1, -23.3], [-30.2, -19.1], [-26.2, -13.9], [-21.7, -10.9], [-31.5, -10.9]] as Point[], top: 5.2 },
  east_: { points: [...FORECOURT.slice(4), [48.4, -23.3], [48.4, -10.9]] as Point[], top: 9.1 },
  southWest: { points: box(-55.2, -43, 10.6, 18.4), top: 12.3 },
  south_: { points: [[-55.2, 10.6], [47.2, 10.6], [47.2, 22.2], ...[...HORSESHOE].reverse(), [-55.2, 22.2]] as Point[], top: 9.2 },
  westBack: { points: box(-55.5, -50.55, -10.9, 10.6), top: 12 },
  lane: { points: [[50.5, -10.9], [56.6, -10.9], [56.6, 4.2], [57.2, 4.2], [57.2, 22.2], [47.2, 22.2], [47.2, 10.6], [50.5, 10.6]] as Point[], top: 8.6, clear: 4.4 },
};

export const at113 = rotatedPlan(17.8);
export const BLOOR_113 = {
  front: { points: box(-4.8, 4.8, -13.5, -2.5), top: 9 }, rear: { points: box(-4.8, 4.8, -2.5, 13.5), top: 8.4 },
};

export const at101 = rotatedPlan(15.9);
export const BLOOR_101 = {
  body: { points: box(-19.4, 19.4, -13.7, 13.7), top: 52.6 },
  plants: [{ points: box(-7, 7, -5, 2), top: 57.6 }, { points: box(5, 17, 3.5, 10.5), top: 56.8 }, { points: box(-7, -1, 5, 8.2), top: 58.6 }] as Block[],
};

export const atHotel = rotatedPlan(15.8);
export const HOTEL = {
  west: -24.6, east: 24, north: -14.2, south: 16.8, roof: 14.2,
  wing: { points: box(-28.2, -24.6, 3.8, 16.8), top: 8.2 },
  core: { points: [[-10, -13], [7.5, -13], [7.5, -10], [9.5, -10], [9.5, 1.5], [6, 1.5], [6, 8.5], [-5.5, 8.5], [-5.5, 1.5], [-10, 1.5]] as Point[], top: 66.2 },
  shoulder: { points: [[-13.2, -13.6], [11, -13.6], [11, -11], [13, -11], [13, 1.2], [9, 1.2], [9, 10.6], [-9.6, 10.6], [-9.6, 2], [-13.2, 2]] as Point[], top: 61.4 },
  northBack: { points: box(-13.2, 11, -15, -13.6), top: 58.5 },
  westWing: { points: box(-19.6, -13.2, -12.6, 0.4), top: 58.2 }, eastWing: { points: box(13, 18.6, -11.8, 0.8), top: 57.6 },
  westShaft: { points: [[-20.8, 0.4], [-13.2, 0.4], [-13.2, 2], [-18.6, 4.4], [-20.8, 2.8]] as Point[], top: 50.6 },
  eastShaft: { points: [[13, 0.8], [19.6, 0.8], [19.6, 2.4], [17.4, 4], [13, 1.6]] as Point[], top: 50.2 },
  terrace: { points: box(13, 19.2, 1.6, 10.5), top: 18 },
};

export const atTwo = rotatedPlan(16.5);
export const TWO = {
  block: { points: box(-12.8, 14, -29, -1.2), top: 34.4 },
  strip: { points: [[14, -2], [18.4, -2], [18.4, 28], [15.2, 28], [15.2, 26], [14, 26]] as Point[], top: 11.2 },
  front: { points: box(-9.2, 15.2, 26, 28), top: 11.2 },
  tower: { west: -16.4, east: 14, north: -1.2, south: 26, top: 78.2 },
};
export const TWO_TOWER: Point = [-1.76, 10.84];
export const atTwoTower: Plan = (a, b) => rotatedPlan(16.5)(a - TWO_TOWER[0], b - TWO_TOWER[1]);

export const atGardiner = rotatedPlan(15.8);
export const GARDINER = {
  pavilion: { points: box(-2.6, 15.8, -20.9, 10.2), top: 15.9 },
  second: { points: [[-9.4, -6.3], [-2.6, -6.3], [-2.6, 10.2], [15.8, 10.2], [15.8, 14], [-9.4, 14]] as Point[], top: 13.2 },
  west: { points: box(-22, -9.4, 2.6, 14), top: 13.2 },
  north: { points: box(-5, -2.6, -13.6, -6.3), top: 13.2 },
  entry: { points: box(-17, -9.4, -2, 2.6), top: 8 },
  box: { points: box(-28, -11, 8.6, 15.3), top: 9.2, clear: 3.9 },
};

export const at110 = rotatedPlan(16);
export const CHARLES_110 = {
  west: { points: box(-19.6, -5.4, -40.4, 5.3), top: 13.4 },
  stair: { points: box(-10.6, -5.4, -32, -25.6), top: 18.4 },
  link: { points: box(-5.4, 11.4, -12.6, 5.3), top: 13.4 },
  eastNorth: { points: box(4, 18.4, -27.2, -12.6), top: 18.8 },
  bar: { points: box(11.4, 18.4, -12.6, 31.4), top: 18.8 },
  eastSouth: { points: box(3.2, 11.4, 5.3, 31.4), top: 13.4 },
  front: { points: box(3.2, 18.4, 31.4, 40.2), top: 13.4 },
  pavilion: { points: box(-13.5, 3.2, 31.6, 41), top: 6.2 },
};

export const atUniversity = rotatedPlan(16.1);
export const UNIVERSITY = { west: -14.1, east: 14.1, north: -6.4, south: 6.4, top: 11.2 };
