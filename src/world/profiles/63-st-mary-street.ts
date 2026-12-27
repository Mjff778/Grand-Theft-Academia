import type { BuildingProfile } from '../appearance/profile.ts';


type P = [number, number];
const LENGTH = 47.25;
const south = (u: number): P => [Math.round((-20.6 + (44.9 * u) / LENGTH) * 100) / 100, Math.round((11.9 - (14.7 * u) / LENGTH) * 100) / 100];
const ROW: P = [-2, 2];
const CORES: P[] = [[-12.8, 5.0], [4.8, 0.2], [18.3, -5.2]];
const LIMESTONE = '#cdc6b8';
const RUST = '#8a4f2c';
const WOOD = '#94603a';
const OUT: P = [0.3111, 0.9503];
const DOORS = [8.0, 10.6, 27.0, 29.6, 46.0];
const box = (u0: number, u1: number, depth: number, y: number, height: number, colour: string) => {
  const at = (u: number, d: number): P => {
    const [x, z] = south(u);
    return [Math.round((x + OUT[0] * d) * 100) / 100, Math.round((z + OUT[1] * d) * 100) / 100];
  };
  return { type: 'block' as const, outline: [at(u0, -0.05), at(u1, -0.05), at(u1, depth), at(u0, depth)], height, y, colour };
};
const doorFrames = DOORS.flatMap((u) => [
  box(u - 0.85, u - 0.5, 0.25, 0, 4.25, LIMESTONE),
  box(u + 0.5, u + 0.85, 0.25, 0, 4.25, LIMESTONE),
  box(u - 0.85, u + 0.85, 0.25, 3.8, 0.45, LIMESTONE),
  box(u - 0.5, u - 0.42, 0.06, 0, 3.8, WOOD),
  box(u + 0.42, u + 0.5, 0.06, 0, 3.8, WOOD),
  box(u - 0.42, u + 0.42, 0.06, 2.95, 0.1, WOOD),
  box(u - 0.42, u + 0.42, 0.06, 3.72, 0.08, WOOD),
]);

export default {
  osm: 'w991956441',
  name: '63 St. Mary Street (U Towns)',
  wall: LIMESTONE,
  roof: '#8a8780',
  trim: '#36383a',
  glass: '#4f5e63',
  style: 'blank',
  surface: 'stone',
  mortar: '#b6afa1',
  facades: [
    { parts: [ROW], window: { shape: 'rect', width: 1.2, height: 3.0, spacing: 2.36, margin: 0.6 }, firstSill: 0.85, floorHeight: 4.85, rows: 1 },
    { parts: [ROW], window: { shape: 'rect', width: 0.8, height: 4.75, spacing: 1.9, margin: 0.6 }, firstSill: 4.95, floorHeight: 6.8, rows: 1, add: true },
  ],
  doors: DOORS.map((u) => ({ wall: south(u), width: 1.0, height: 3.8, shape: 'rect' as const })),
  roofParts: [
    { type: 'wallBands', parts: [ROW], bands: [[4.66, 4.78]], depth: 0.03, colour: RUST },
    { type: 'wallRibs', parts: [ROW], sides: ['s', 'n'], width: 0.1, depth: 0.03, spacing: 9.44, margin: 6.0, to: 11.7, colour: RUST },
    { type: 'parapet', parts: [ROW], height: 0.4 },
    { type: 'parapet', parts: CORES, height: 0.3 },
    ...doorFrames,
  ],
} satisfies BuildingProfile;
