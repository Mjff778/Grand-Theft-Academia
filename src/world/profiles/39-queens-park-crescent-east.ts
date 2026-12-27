import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const SLATE = '#3c4045';
const STONE = '#cdc4b0';
const FRONT = an(-6.2, 2.2);

export default {
  osm: 'w23436210',
  name: "39 Queen's Park Crescent East",
  wall: '#673f33',
  roof: SLATE,
  trim: '#6f7876',
  glass: '#2b3238',
  facades: [
    { window: { shape: 'rect', width: 1.0, height: 1.9, spacing: 2.3, margin: 0.9 }, firstSill: 1.7, floorHeight: 3.3, rows: 2 },
    { walls: [FRONT], window: { shape: 'rect', width: 1.4, height: 2.5, spacing: 100, margin: 0 }, firstSill: 1.2, floorHeight: 3.3, rows: 1, add: true },
  ],
  roofParts: [
    { type: 'gableRoof', outline: box(-6.2, 8.3, -6.8, 10), height: 4.4, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: box(-6.2, 0, 5.8, 10), height: 4.2, ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: box(0.6, 9.95, 4.8, 12.4), height: 4, ridge: 'short', overhang: 0.4, gable: '#cfc4a8' },
    { type: 'gableRoof', outline: box(3, 10.35, -7, -0.6), height: 4, ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: box(-9.3, -3, -6.1, -1.5), height: 3.6, ridge: 'long', overhang: 0.3, gable: SLATE },
    { type: 'curvedGable', wall: an(-9.65, -3.8), width: 4.3, height: 4.4, depth: 0.6, coping: STONE, window: { width: 1.2, height: 1.0, sill: 1.4, glass: '#2b3238' } },
    { type: 'dormers', at: [an(-6.2, 2.2)], width: 2.6, body: 1.4, gable: 1.1, depth: 2.2, colour: '#7d8583', window: { width: 1.9, height: 1.1, sill: 0.2 } },
    { type: 'chimney', at: [an(-3.2, 9.6), an(-4.5, -6.3)], width: 1.2, depth: 1.0, height: 7, colour: '#5e3a2f' },
    { type: 'block', outline: box(-8.9, -6.2, -1.3, 5.6), height: 1.2, y: 0, colour: '#8c8579' },
    { type: 'colonnade', from: an(-8.6, -1.0), to: an(-8.6, 5.3), count: 4, radius: 0.22, height: 2.6, y: 1.2, beam: 0.4, colour: STONE },
    { type: 'gableRoof', outline: box(-9.0, -6.2, -1.4, 5.7), height: 0.7, shape: 'hipped', ridge: 'long', overhang: 0.3, y: 4.2 },
  ],
} satisfies BuildingProfile;
