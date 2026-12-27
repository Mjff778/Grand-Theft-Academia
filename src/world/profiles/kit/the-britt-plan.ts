import type { LocalXZ } from '../../appearance/profile.ts';

const CENTROID = [722.69, -213.52] as const;
const NORTH_END = [-38.9, -14.4] as const;
const ALONG = [0.2909, 0.9568] as const;

export const planPoint = (u: number, v: number): LocalXZ => [
  NORTH_END[0] + u * ALONG[0] + v * ALONG[1],
  NORTH_END[1] + u * ALONG[1] - v * ALONG[0],
];
export const packPoint = (u: number, v: number): LocalXZ => {
  const [x, z] = planPoint(u, v);
  return [Math.round((x + CENTROID[0]) * 10) / 10 - CENTROID[0], Math.round((z + CENTROID[1]) * 10) / 10 - CENTROID[1]];
};

export const BRITT = {
  front: 51.4,
  arcade: 3.0,
  clear: 4.35,
  stoneTop: 28.4,
  tower: { v0: 4.6, v1: 26.4, steps: [0, 8, 51.4], tops: [122.5, 131] },
  plant: { u0: 17, u1: 49, v0: 7.5, v1: 23, top: 142 },
  block: { v0: 1.9, v1: 11.6, north: -2.6, northBack: -1.6, south: 53.8 },
  wing: { north: -2.5, northBack: -1.5, south: 54.2, v0: 24.7, stoneTop: 20.8 },
  northModules: [24.7, 32.9, 41.1, 49.3, 57.5],
  southModules: [24.7, 31.7, 38.3, 44.8, 51.4, 58.4],
  east: 63.3,
} as const;
