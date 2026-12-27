import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const STONE = '#bab6ac';
const LIGHT = '#c8c4ba';
const L = an(10, 18);
const TOP = an(0, 0);

export default {
  osm: 'w8932810',
  name: 'Muzzo Family Alumni Hall',
  wall: STONE,
  roof: '#67666a',
  trim: '#3e4541',
  glass: '#2c3237',
  facades: [
    { parts: [L], window: { shape: 'rect', width: 1.3, height: 0.7, spacing: 3.6, margin: 1.6 }, firstSill: 0.35, floorHeight: 3, rows: 1 },
    { parts: [L], window: { shape: 'rect', width: 1.4, height: 2.5, spacing: 3.6, margin: 1.6 }, firstSill: 3.0, floorHeight: 3, rows: 1, add: true },
    { parts: [L], window: { shape: 'rect', width: 1.5, height: 2.3, spacing: 3.6, margin: 1.6 }, firstSill: 7.6, floorHeight: 3.7, rows: 2, add: true },
    { parts: [TOP], window: { shape: 'rect', width: 1.2, height: 1.4, spacing: 5, margin: 2.5 }, firstSill: 17.0, floorHeight: 3, rows: 1, datum: 'base' },
  ],
  doors: [{ wall: an(-11.2, -9.5), width: 1.9, height: 4.4, shape: 'rect' }],
  roofParts: [
    { type: 'wallBands', parts: [L], bands: [[1.55, 1.6], [2.35, 2.4], [3.15, 3.2], [3.95, 4.0], [4.75, 4.8], [5.55, 5.6]], depth: 0.02, colour: '#97938a' },
    { type: 'wallBands', parts: [L], bands: [[6.2, 7.1]], depth: 0.1, colour: LIGHT },
    { type: 'wallBands', parts: [L], bands: [[13.9, 14.4]], depth: 0.25, colour: LIGHT },
    { type: 'parapet', parts: [L], height: 0.2, depth: 0.45, colour: LIGHT },
    { type: 'parapet', parts: [TOP], height: 0.2, depth: 0.35, colour: LIGHT },
    { type: 'chimney', at: [an(-18.3, 4.9)], width: 1.8, depth: 1.5, height: 4.5, colour: STONE },
    { type: 'block', outline: box(-12.6, -9.8, -11.1, -9.45), height: 1.5, y: 0, colour: '#a19d94' },
    { type: 'block', outline: box(-12.15, -10.25, -9.63, -9.5), height: 2.9, y: 1.5, colour: '#4a3b2f' },
  ],
} satisfies BuildingProfile;
