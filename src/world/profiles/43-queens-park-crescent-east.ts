import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const STONE = '#c9bea6';
const TIMBER = '#d8d1c1';
const OAK = '#3d3029';
const HOUSE = an(-3, 1);
const WING = an(10, -1.5);
const ADDITION = an(-1, 10);
const EAVES = 10.7;

const timbers = (axis: 'e' | 's', face: number, mid: number, half: number, rise: number): RoofPart[] => {
  const strip = (t0: number, t1: number, h: number, y: number): RoofPart => ({
    type: 'block', height: h, y, colour: OAK,
    outline: axis === 'e' ? box(face - 0.03, face + 0.03, mid + t0, mid + t1) : box(mid + t0, mid + t1, face - 0.03, face + 0.03),
  });
  const parts: RoofPart[] = [strip(-half, half, 0.25, EAVES)];
  for (let t = -half + 0.7; t <= half - 0.7; t += 1.0) {
    const h = rise * (1 - Math.abs(t) / half) - 0.4;
    if (h > 0.4) parts.push(strip(t - 0.08, t + 0.08, h, EAVES));
  }
  return parts;
};

export default {
  osm: 'w23436149',
  name: "43 Queen's Park Crescent East",
  wall: '#a4563b',
  roof: '#50555c',
  trim: '#d9d2c3',
  glass: '#2b3238',
  facades: [
    { parts: [HOUSE], window: { shape: 'arch', width: 1.0, height: 2.2, spacing: 2.4, margin: 1.0 }, firstSill: 1.6, floorHeight: 3.6, rows: 1 },
    { parts: [HOUSE], window: { shape: 'rect', width: 1.0, height: 2.0, spacing: 2.4, margin: 1.0 }, firstSill: 5.2, floorHeight: 3.6, rows: 1, add: true },
    { walls: [an(-11, 1.3)], window: { shape: 'rect', width: 0.75, height: 1.1, spacing: 1.0, margin: 3.4 }, firstSill: 8.6, floorHeight: 3, rows: 1, add: true },
    { parts: [WING], window: { shape: 'rect', width: 0.9, height: 1.6, spacing: 2.3, margin: 1.0 }, firstSill: 1.4, floorHeight: 3.2, rows: 2 },
    { parts: [ADDITION], window: { shape: 'rect', width: 1.0, height: 1.8, spacing: 2.2, margin: 0.8 }, firstSill: 1.2, floorHeight: 3, rows: 1 },
  ],
  doors: [{ wall: an(-11, -3.6), width: 1.5, height: 2.7, shape: 'arch' }],
  roofParts: [
    { type: 'wallBands', parts: [HOUSE], minLength: 3, bands: [[1.4, 1.55], [4.7, 4.9]], depth: 0.04, colour: STONE },
    { type: 'gableRoof', outline: box(-11, 7.4, -4.95, 7.5), height: 5.6, ridge: 'long', overhang: 0.4, gable: TIMBER },
    ...timbers('e', -11.05, 1.275, 6.2, 5.6),
    { type: 'gableRoof', outline: box(-4.8, 2.4, -4.9, 1.0), height: 4.2, ridge: 'short', overhang: 0.4, gable: TIMBER },
    { type: 'gableRoof', outline: box(-5.4, 4.4, 1.0, 7.55), height: 4.6, ridge: 'short', overhang: 0.4, gable: TIMBER },
    ...timbers('s', 7.58, -0.5, 4.9, 4.6),
    { type: 'block', outline: box(-11.7, -11, -2.5, -0.3), height: 0.6, y: 4.0, colour: STONE },
    { type: 'block', outline: box(-11.9, -11, -2.7, -0.1), height: 2.7, y: 4.6, colour: '#d4ccbb' },
    { type: 'block', outline: box(-12.0, -11.8, -2.35, -0.45), height: 1.7, y: 5.1, colour: '#2b3238' },
    { type: 'gableRoof', outline: box(-12.0, -11, -2.8, 0), height: 0.8, shape: 'hipped', ridge: 'long', overhang: 0.1, y: 7.3 },
    { type: 'chimney', at: [an(-6.5, 4.2)], width: 1.0, depth: 0.8, height: 6.9, colour: '#874632' },
    { type: 'chimney', at: [an(1.2, -0.1), an(-4.6, -2.1)], width: 0.9, depth: 0.8, height: 6.2, colour: '#874632' },
    { type: 'parapet', parts: [WING], height: 0.5 },
    { type: 'block', outline: [an(-4.8, 7.4), an(2.5, 7.5), an(2.5, 11.8), an(1.1, 13.3), an(-2.4, 13.3), an(-4.0, 11.7)], height: 0.6, y: 4.5, colour: '#7fa592' },
  ],
} satisfies BuildingProfile;
