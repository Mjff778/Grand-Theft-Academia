import type { BuildingProfile } from '../appearance/profile.ts';


const U: [number, number] = [0.96, -0.278];
const V: [number, number] = [0.278, 0.96];
const uv = (u: number, v: number): [number, number] => [+(u * U[0] + v * V[0]).toFixed(2), +(u * U[1] + v * V[1]).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const MAIN = uv(20, 0);
const CANOPY = uv(-27, 5.7);
const WEST_S = uv(-58, 6);
const WEST_N = uv(-55, -2);
const BOX_FRONT = uv(6, -4.85);
const BOX_WEST = uv(-6, 5.6);
const BOX_SOUTH = uv(8, 8);
const BOX_EAST = uv(19.9, -10.45);
const STAIR = [uv(24.35, -10.05)];
const SILVER = '#b9bec3';
const BLUE = '#3346a0';
const GLASS = '#44525f';
const CONCRETE = '#cfccc4';

export default {
  osm: 'w204343133',
  name: 'Varsity Pavilion',
  wall: '#9e5a45',
  roof: '#6f7274',
  trim: CONCRETE,
  glass: GLASS,
  style: 'blank',
  wallColours: [
    { walls: [BOX_FRONT, BOX_WEST, BOX_SOUTH], colour: GLASS },
    { walls: STAIR, colour: '#5b6f80' },
    { walls: [BOX_EAST], colour: SILVER },
    { parts: [CANOPY], colour: SILVER },
  ],
  doors: [
    { wall: BOX_WEST, width: 2.4, height: 3, shape: 'rect' },
    { wall: uv(40, -8.7), width: 2, height: 2.6, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallBands', walls: [BOX_FRONT, BOX_WEST, BOX_SOUTH], bands: [[4.4, 10.5]], depth: 1.2, colour: SILVER },
    { type: 'wallBands', walls: [BOX_FRONT, BOX_WEST], bands: [[6, 6.7], [8.4, 9.1]], depth: 1.25, colour: BLUE },
    { type: 'wallRibs', walls: [BOX_FRONT, BOX_WEST, BOX_SOUTH], width: 0.08, depth: 0.05, spacing: 1.6, margin: 0.4, to: 4.4, colour: '#9aa1a8' },
    { type: 'wallRibs', walls: STAIR, width: 0.1, depth: 0.06, spacing: 1.2, margin: 0.3, colour: BLUE },
    { type: 'colonnade', from: uv(-5.65, 1.8), to: uv(16.9, -12.5), count: 5, radius: 0.3, height: 4.4, beam: 0.05, y: 0, colour: CONCRETE },
    { type: 'colonnade', from: uv(-46.5, 3.7), to: uv(-8, 3.7), count: 7, radius: 0.25, height: 4.3, beam: 0.05, y: 0, colour: CONCRETE },
    { type: 'colonnade', from: uv(-46.5, 7.65), to: uv(-8, 7.65), count: 7, radius: 0.25, height: 4.3, beam: 0.05, y: 0, colour: CONCRETE },
    { type: 'block', outline: rect(20, 36, -3, 6), height: 2.6, colour: '#c4c7c6' },
    { type: 'parapet', parts: [MAIN], height: 0.3, depth: 0.3, colour: '#8a8e91' },
    { type: 'parapet', parts: [WEST_S, WEST_N], height: 0.25, depth: 0.3, colour: '#8a8e91' },
  ],
} satisfies BuildingProfile;
