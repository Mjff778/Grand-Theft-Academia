import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const STONE = '#c9c1ae';
const BRICK = '#7b3d31';
const ROOF = '#3a3e43';
const WINDOW = { shape: 'rect', width: 1.1, height: 1.5, spacing: 2.6, margin: 1.0 } as const;
const pier = (s: number): RoofPart => ({ type: 'block', outline: box(8.3, 9.0, s - 0.35, s + 0.35), height: 2.5, y: 1.0, colour: STONE });

export default {
  osm: 'w15401938',
  name: 'Maritain House',
  wall: '#d8cda9',
  roof: ROOF,
  trim: '#ece7da',
  glass: '#2f363d',
  facades: [
    { window: WINDOW, firstSill: 1.6, floorHeight: 2.9, rows: 2 },
  ],
  doors: [{ wall: an(6.2, 2.2), width: 1.1, height: 3.2, shape: 'rect' }],
  roofParts: [
    { type: 'wallCladding', sides: ['n', 'e', 's', 'w'], from: 0, to: 3.6, depth: 0.04, colour: BRICK,
      windows: { width: WINDOW.width, height: WINDOW.height, spacing: WINDOW.spacing, margin: WINDOW.margin, firstSill: 1.6, floorHeight: 2.9 } },
    { type: 'gableRoof', outline: box(-6.6, 6.2, -5.4, 5.5), height: 3.5, shape: 'hipped', ridge: 'long', overhang: 0.45 },
    { type: 'gableRoof', outline: box(-8.6, -6.1, -0.6, 5.6), height: 1.6, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'dormers', at: [an(6.2, -0.5)], width: 4.4, body: 1.5, gable: 0.2, depth: 2.5, colour: '#454a50',
      window: { width: 3.4, height: 0.9, sill: 0.35, glass: '#2f363d' } },
    { type: 'chimney', at: [an(-7, 4.2)], width: 1.0, depth: 1.2, height: 4.4, colour: '#763a2f' },
    { type: 'block', outline: box(6.2, 9.0, -2.8, 4.7), height: 1.0, y: 0, colour: '#8a7f70' },
    ...[-2.4, 1.0, 4.3].map(pier),
    { type: 'block', outline: box(6.2, 9.2, -3.0, 4.9), height: 0.4, y: 3.5, colour: '#ddd6c6' },
    { type: 'gableRoof', outline: box(6.2, 9.2, -3.0, 4.9), height: 0.9, shape: 'hipped', ridge: 'long', overhang: 0.2, y: 3.9 },
  ],
} satisfies BuildingProfile;
