import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.966 + s * 0.259).toFixed(2), +(-e * 0.259 + s * 0.966).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const TALL = an(-6, 0);
const TERRACE = an(6, -6);
const EAST = an(6, 4);
const WEST = an(-14, 0);

const T_NORTH = [an(-7.6, -7.36), an(-3.8, -9.17)];
const T_SOUTH = [an(-4.4, 7.08)];
const SPUR = [an(-6.18, 9.7), an(-7.5, 12.38), an(-9, 9.7)];
const T_SIDES = [an(-10.2, 0), an(-2.5, 0)];
const R_NORTH = an(6, -9.3);
const R_EAST = [an(16, -5.8), an(17.6, -0.5), an(16.8, -2.1), an(15.5, 1.05)];
const E_EAST = an(13.4, 6);
const E_SOUTH = [an(7, 11.6), an(0.1, 9.4), an(-1.2, 7)];
const E_NORTH = an(6, -2.4);
const W_WALLS = [an(-14, -7.3), an(-17.6, -2), an(-13, 7.2)];

const METAL = '#b5b9bb';
const BRICK = '#3e3c3c';
const WOOD = '#8b6440';
const COPING = '#cfd1d1';
const RAIL = '#9da3a6';

const BAY = { shape: 'rect', width: 3.0, height: 2.8, spacing: 3.5, margin: 0.4 } as const;

export default {
  osm: 'w23434161',
  name: 'Early Learning Centre',
  wall: METAL,
  roof: '#86898b',
  trim: '#686d71',
  glass: '#5f7684',
  surface: 'metal',
  style: 'blank',
  wallColours: [
    { parts: [TERRACE], walls: [R_NORTH, ...R_EAST], colour: BRICK },
  ],
  facades: [
    { parts: [TALL], walls: [T_NORTH[0]!], window: BAY, firstSill: 0.8, floorHeight: 3.7, rows: 3 },
    { parts: [TALL], walls: T_SOUTH, window: { ...BAY, width: 2.8 }, firstSill: 0.8, floorHeight: 3.7, rows: 3 },
    { parts: [TALL], walls: [T_NORTH[1]!], window: { shape: 'rect', width: 1.9, height: 3.2, spacing: 3, margin: 0.3 }, firstSill: 0.4, floorHeight: 3.7, rows: 3 },
    { parts: [TALL], walls: SPUR, window: { shape: 'rect', width: 1.2, height: 2.4, spacing: 3, margin: 0.4 }, firstSill: 1.0, floorHeight: 3.7, rows: 3 },
    { parts: [TALL], walls: T_SIDES, window: BAY, firstSill: 8.4, floorHeight: 3.7, rows: 1 },
    { parts: [TERRACE], walls: [R_NORTH], window: { shape: 'rect', width: 2.2, height: 0.8, spacing: 4.6, margin: 1.5 }, firstSill: 1.6, floorHeight: 3, rows: 1 },
    { parts: [TERRACE], walls: R_EAST, window: { shape: 'rect', width: 2.2, height: 2.4, spacing: 3.2, margin: 0.6 }, firstSill: 0.5, floorHeight: 3, rows: 1 },
    { parts: [EAST], walls: [E_EAST, ...E_SOUTH], window: { ...BAY, width: 3.1, height: 3.0 }, firstSill: 0.4, floorHeight: 4.3, rows: 2 },
    { parts: [EAST], walls: [E_NORTH], window: BAY, firstSill: 5.6, floorHeight: 3.7, rows: 1 },
    { parts: [WEST], walls: W_WALLS, window: { ...BAY, width: 2.6, height: 2.5 }, firstSill: 0.8, floorHeight: 3.6, rows: 2 },
  ],
  doors: [
    { wall: an(-1, -9.2), width: 2.0, height: 2.6, shape: 'rect' },
    { wall: an(16, -4.6), width: 1.0, height: 2.4, shape: 'rect' },
    { wall: an(7, 11.6), width: 2.0, height: 2.5, shape: 'rect' },
  ],
  roofParts: [
    { type: 'parapet', parts: [TALL, EAST, WEST], height: 0.35, depth: 0.3, colour: COPING },
    { type: 'parapet', parts: [TERRACE], height: 0.2, depth: 0.3, colour: COPING },
    { type: 'balustrade', parts: [TERRACE, WEST, EAST], height: 1.1, spacing: 1.5, colour: RAIL },
    { type: 'block', outline: [an(6.8, -8.85), an(12, -8.72), an(12, -8.42), an(6.8, -8.55)], y: 4.6, height: 1.5, colour: WOOD },
    { type: 'block', outline: box(12, 16.0, -8.6, -5.4), y: 4.6, height: 4.0, colour: METAL },
    { type: 'block', outline: box(11.85, 16.15, -8.75, -5.25), y: 8.6, height: 0.3, colour: COPING },
    { type: 'block', outline: box(-2.2, 11.8, -8.4, -2.7), y: 4.6, height: 0.05, colour: '#8a4c3e' },
    { type: 'block', outline: box(-15.6, -10.6, -4.5, 3), y: 8, height: 0.05, colour: '#5d7a45' },
    { type: 'block', outline: box(-7.5, -5, -3, -0.5), y: 12, height: 1.0, colour: '#9a9d9f' },
    { type: 'block', outline: box(1, 3.5, 0, 2.5), y: 9.5, height: 0.9, colour: '#9a9d9f' },
  ],
} satisfies BuildingProfile;
