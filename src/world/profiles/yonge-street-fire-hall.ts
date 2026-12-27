import type { BuildingProfile } from '../appearance/profile.ts';


type P = [number, number];
const CLOCK_STAGE: P = [0.375, 0.1];
const EAST_WALL: P = [2.3, -0.5];
const east = (u: number, o: number): P => {
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return [r(EAST_WALL[0] - 0.281 * u + 0.96 * o), r(EAST_WALL[1] - 0.96 * u - 0.281 * o)];
};
const box = (u0: number, u1: number, o0: number, o1: number) => [east(u0, o0), east(u1, o0), east(u1, o1), east(u0, o1)];

const WHITE = '#ebe8de';
const CREAM = '#d9d0b6';
const STONE = '#b5b0a4';

export default {
  osm: 'w991391810',
  name: 'Yonge Street Fire Hall clock tower',
  wall: '#a5563f',
  roof: '#636975',
  trim: CREAM,
  glass: '#c9ccc6',
  style: 'blank',
  surface: 'brick',
  mortar: '#c4b4a0',
  wallColours: [
    { parts: [CLOCK_STAGE], colour: WHITE },
  ],
  facades: [
    { walls: [EAST_WALL], window: { shape: 'arch', width: 1.3, height: 2.8, spacing: 4, margin: 0.5 }, firstSill: 3.3, floorHeight: 4, rows: 1 },
    { walls: [EAST_WALL], add: true, window: { shape: 'round', width: 0.85, height: 0.85, spacing: 1.13, margin: 0.4 }, firstSill: 9.4, floorHeight: 2, rows: 1 },
    { parts: [CLOCK_STAGE], window: { shape: 'round', width: 1.5, height: 1.5, spacing: 2, margin: 0.3 }, firstSill: 20.1, floorHeight: 3, rows: 1 },
    { parts: [CLOCK_STAGE], add: true, window: { shape: 'arch', width: 0.5, height: 0.9, spacing: 2, margin: 0.4 }, firstSill: 17.9, floorHeight: 3, rows: 1 },
  ],
  doors: [{ wall: east(0.6, 0), width: 2.2, height: 2.5, shape: 'rect' }],
  roofParts: [
    { type: 'wallBands', parts: [[-1.5, 0.5]], sides: ['n', 's', 'w'], bands: [[0, 1.85]], depth: 0.06, colour: STONE },
    { type: 'block', outline: box(-2.14, -0.5, -0.05, 0.06), height: 1.85, y: 0, colour: STONE },
    { type: 'block', outline: box(1.7, 2.14, -0.05, 0.06), height: 1.85, y: 0, colour: STONE },
    { type: 'wallBands', parts: [[-1.5, 0.5]], bands: [[8.4, 8.75]], depth: 0.08, colour: CREAM },
    { type: 'cornice', parts: [[-1.5, 0.5]], height: 0.6, overhang: 0.3, colour: '#b99a7a' },
    { type: 'mansard', outline: [[-2.2, -1.4], [1.7, -2.5], [2.9, 1.6], [-0.9, 2.7]], height: 6.0, inset: 0.85, y: 11.2 },
    { type: 'block', outline: box(-0.55, 0.55, -1.3, -0.2), height: 1.9, y: 12.5, colour: WHITE },
    { type: 'block', outline: box(-0.3, 0.3, -0.22, -0.14), height: 1.1, y: 12.8, colour: '#2e3438' },
    { type: 'wallBands', parts: [CLOCK_STAGE], bands: [[17.2, 17.8]], depth: 0.12, colour: WHITE },
    { type: 'cornice', parts: [CLOCK_STAGE], height: 0.45, overhang: 0.25, colour: WHITE },
    { type: 'roof', parts: [CLOCK_STAGE], shape: 'pyramid', height: 5.4 },
    { type: 'spire', at: CLOCK_STAGE, width: 0.15, height: 1.2, sides: 4, y: 27.8, colour: '#2e3034' },
  ],
} satisfies BuildingProfile;
