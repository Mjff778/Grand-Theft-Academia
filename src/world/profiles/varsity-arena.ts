import type { BuildingProfile } from '../appearance/profile.ts';


const U: [number, number] = [0.96, -0.278];
const V: [number, number] = [0.278, 0.96];
const uv = (u: number, v: number): [number, number] => [+(u * U[0] + v * V[0]).toFixed(2), +(u * U[1] + v * V[1]).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const HALL = uv(0.9, 0);
const NORTH = uv(0, -43);
const SOUTH = uv(-8, 45);
const EAST = uv(22.75, 0);
const SOUTH_FRONT = uv(-7.4, 49.95);
const HALL_SOUTH = uv(14.5, 39.35);
const PITCH = 8.5 / 22;
const BRICK_LIGHT = '#9a6c57';
const METAL = '#8e9396';
const BLUE = '#2f4596';

export default {
  osm: 'w8095834',
  name: 'Varsity Arena',
  wall: '#8b5e4b',
  roof: '#a8adb0',
  trim: '#c8c0b0',
  glass: '#3b4752',
  style: 'blank',
  facades: [
    { walls: [EAST], window: { shape: 'arch', width: 1.3, height: 2.6, spacing: 4.8, margin: 2 }, firstSill: 1.4, floorHeight: 4, rows: 1 },
    { walls: [EAST, HALL_SOUTH], window: { shape: 'rect', width: 1.4, height: 1.3, spacing: 4.8, margin: 2 }, firstSill: 8, floorHeight: 4, rows: 1, add: true },
    { walls: [SOUTH_FRONT], window: { shape: 'rect', width: 1.15, height: 1.6, spacing: 1.4, margin: 3 }, firstSill: 5.8, floorHeight: 4, rows: 1 },
  ],
  doors: [
    { wall: uv(-12.7, 49.95), width: 1.9, height: 2.4, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wingRoof', outline: rect(-21.1, 22.9, -39.5, 39.4), shape: 'hipped', height: 8.5, ridge: 'long' },
    { type: 'gableRoof', outline: rect(-20.6, 22.4, -29, 27), height: +(21.5 * PITCH).toFixed(2), ridge: 'long', overhang: 0.25, gable: METAL },
    { type: 'wallRibs', walls: [EAST], width: 0.7, depth: 0.15, spacing: 4.8, margin: 2.6, colour: BRICK_LIGHT },
    { type: 'wallBands', walls: [EAST], bands: [[6.9, 7.3], [10.4, 11]], depth: 0.12, colour: BRICK_LIGHT },
    { type: 'wallBands', walls: [SOUTH_FRONT], bands: [[7.4, 7.7]], depth: 0.6, colour: '#c9c6bf' },
    { type: 'wallBands', walls: [SOUTH_FRONT], bands: [[5.55, 5.75]], depth: 0.15, colour: '#c9c6bf' },
    { type: 'block', outline: rect(-4.6, -1.4, 49.95, 50.05), height: 3.3, y: 0, colour: BLUE },
    { type: 'block', outline: rect(-0.5, 2.5, 49.95, 50.05), height: 3.3, y: 0, colour: BLUE },
    { type: 'block', outline: rect(-4.4, 2.2, 49.95, 50.08), height: 0.7, y: 4.4, colour: BLUE },
    { type: 'parapet', parts: [NORTH], height: 0.4, depth: 0.3, colour: '#7d6253' },
    { type: 'parapet', parts: [SOUTH], height: 0.5, depth: 0.3, colour: '#c9c6bf' },
    { type: 'solarPanels', from: uv(-10, 37), to: uv(0, 37), facing: 's', depth: 5, low: +(11 + 2.4 * PITCH + 0.06).toFixed(2), high: +(11 + 7.4 * PITCH + 0.06).toFixed(2), y: 0 },
    { type: 'solarPanels', from: uv(3, 36), to: uv(11, 36), facing: 's', depth: 5, low: +(11 + 3.4 * PITCH + 0.06).toFixed(2), high: +(11 + 8.4 * PITCH + 0.06).toFixed(2), y: 0 },
  ],
} satisfies BuildingProfile;
