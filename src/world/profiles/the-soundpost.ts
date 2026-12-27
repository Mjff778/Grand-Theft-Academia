import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';


const uv = (u: number, v: number): [number, number] => [+(u * 0.96 + v * 0.28).toFixed(2), +(-u * 0.28 + v * 0.96).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const CREAM = '#e8e1cf';
const FRONT = -7.05;
const HOUSE = uv(0.25, -1), REAR = uv(1.25, 8);

export default {
  osm: 'w204343564',
  name: 'The Soundpost',
  wall: '#7a3b2b',
  roof: '#4b4e53',
  trim: CREAM,
  glass: '#2c3034',
  style: 'brick',
  surface: 'brick',
  mortar: '#a08e7e',
  facades: [
    { walls: [uv(0.25, FRONT)], window: { shape: 'arch', width: 1.5, height: 2.1, spacing: 3.6, margin: 1 }, firstSill: 1.2, floorHeight: 3.6, rows: 1 },
    { walls: [uv(0.25, FRONT)], add: true, window: { shape: 'arch', width: 0.9, height: 1.9, spacing: 2.3, margin: 1 }, firstSill: 4.9, floorHeight: 3.6, rows: 1 },
    { parts: [HOUSE], sides: ['e', 'w'], window: { shape: 'arch', width: 0.9, height: 1.8, spacing: 2.8, margin: 1.2 }, firstSill: 1.2, floorHeight: 3.6, rows: 2 },
    { parts: [REAR], window: { shape: 'rect', width: 0.8, height: 1.5, spacing: 2.4, margin: 1 }, firstSill: 1.0, floorHeight: 3.0, rows: 2 },
  ],
  doors: [
    { wall: uv(2.75, FRONT), width: 1.0, height: 2.5, shape: 'rect' },
  ],
  roofParts: [
    { type: 'gableRoof', outline: rect(-3.6, 4.1, FRONT, 5.15), height: 3.3, shape: 'hipped', ridge: 'long', overhang: 0.35 },
    { type: 'gableRoof', outline: rect(-1.3, 3.8, 5.15, 10.7), height: 2.4, ridge: 'long', overhang: 0.3 },
    { type: 'dormers', at: [uv(0.25, FRONT)], width: 2.4, body: 1.0, gable: 1.5, depth: 2.5, colour: '#7a3b2b', window: { width: 1.5, height: 1.0, sill: 0.25, glass: '#2c3034' } },
    { type: 'chimney', at: [uv(3.2, 3.6)], width: 0.7, depth: 0.9, height: 4.2 },
    ...[1.75, 3.75].map((u): RoofPart => ({ type: 'block', outline: rect(u - 0.1, u + 0.1, -8.75, -8.55), y: 0, height: 2.9, colour: CREAM })),
    { type: 'block', outline: rect(1.5, 4.0, -8.9, FRONT), y: 2.9, height: 0.25, colour: CREAM },
    { type: 'gableRoof', outline: rect(1.5, 4.0, -8.9, FRONT), height: 0.9, ridge: 'short', y: 3.15, overhang: 0.1, gable: CREAM },
    { type: 'block', outline: rect(1.8, 3.7, -9.6, FRONT), y: 0, height: 0.25, colour: '#8b8378' },
    { type: 'block', outline: rect(1.8, 3.7, -9.2, FRONT), y: 0.25, height: 0.25, colour: '#8b8378' },
    { type: 'block', outline: rect(-3.1, -0.6, FRONT - 0.08, FRONT + 0.02), y: 3.55, height: 0.6, colour: '#4b2f1c' },
  ],
} satisfies BuildingProfile;
