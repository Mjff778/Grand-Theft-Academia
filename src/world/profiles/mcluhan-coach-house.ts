import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const west = (t: number, d = 0): LocalXZ => [+(-6.6 + 0.3208 * t - 0.9468 * d).toFixed(2), +(-4.9 + 0.9468 * t + 0.3208 * d).toFixed(2)];
const north = (u: number, d = 0): LocalXZ => [+(-6.6 + 0.9568 * u - 0.2907 * d).toFixed(2), +(-4.9 - 0.2907 * u - 0.9568 * d).toFixed(2)];
const onWall = (at: (s: number, d: number) => LocalXZ, a: number, b: number, d0: number, d1: number, y: number, h: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a, d0), at(b, d0), at(b, d1), at(a, d1)], height: h, y, colour });

const STONE = '#aba598';
const STEEL = '#1f1f1f';
const SIDING = '#dcdbd5';
const DARK = '#2a2826';

export default {
  osm: 'w23435826',
  name: 'McLuhan Coach House',
  wall: '#6b4232',
  roof: '#2c3035',
  trim: DARK,
  glass: '#30363a',
  facades: [
    { walls: [west(6.4)], window: { shape: 'rect', width: 0.7, height: 0.75, spacing: 0.98, margin: 1 }, firstSill: 2, floorHeight: 3, rows: 1 },
    { sides: ['s'], window: { shape: 'rect', width: 0.8, height: 1.1, spacing: 3, margin: 1.5 }, firstSill: 1.5, floorHeight: 3, rows: 1 },
  ],
  doors: [
    { wall: west(11.6), width: 0.95, height: 2.2, shape: 'rect' },
    { wall: west(4.44), width: 0.1, height: 4.4, shape: 'rect' },
    { wall: west(8.36), width: 0.1, height: 4.4, shape: 'rect' },
    { wall: north(4.13), width: 6, height: 3, shape: 'rect' },
  ],
  roofParts: [
    { type: 'gableRoof', outline: [[1.8, -6.9], [5.2, 4.9], [-1.9, 6.9], [-5.3, -4.8]], height: 3.6, ridge: 'long', overhang: 0.35 },
    { type: 'dormers', at: [west(4.8)], width: 5.7, body: 1.3, gable: 0.6, depth: 2.4, colour: SIDING },
    ...[2.8, 5.25, 6.4].map((t) => onWall(west, t - 0.33, t + 0.33, 0.04, 0.1, 4.98, 0.85, DARK)),
    { type: 'dormers', at: [west(9.9)], width: 2.3, body: 1.0, gable: 1.0, depth: 2.2, colour: SIDING, window: { width: 0.7, height: 0.85, sill: 0.2, glass: DARK } },
    ...([[1.05, 3.91], [4.97, 7.83], [8.89, 10.77]] as const).map(([a, b]) => onWall(west, a, b, 0, 0.08, 1.86, 0.14, STONE)),
    onWall(west, 2.6, 3.8, 0, 0.07, 3.65, 0.3, '#d6d6d0'),
    onWall(north, 2.8, 5.2, 0, 0.05, 3.7, 2.2, DARK),
    onWall(north, 3.0, 4.7, 0.05, 1.0, 3.6, 0.1, STEEL),
    onWall(north, 3.0, 4.7, 0.95, 1.0, 3.7, 1.0, STEEL),
    ...[3.0, 4.62].map((u) => onWall(north, u, u + 0.08, 0.92, 1.0, 0, 3.6, STEEL)),
    ...Array.from({ length: 11 }, (_, i) => {
      const [a, b, y] = [3.0 - 0.36 * (i + 1), 3.0 - 0.36 * i, 3.3 - 0.3 * i];
      return [onWall(north, a, b, 0.1, 1.0, y, 0.05, STEEL), onWall(north, a, b, 0.95, 1.0, Math.max(0, y - 0.3), Math.min(y, 0.3) + 0.05, STEEL),
        onWall(north, a, b, 0.95, 1.0, y + 0.9, 0.06, STEEL)];
    }).flat(),
  ],
} satisfies BuildingProfile;
