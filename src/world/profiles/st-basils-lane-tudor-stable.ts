import type { BuildingProfile, LocalXZ, Side } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.952 + s * 0.305).toFixed(2), +(-e * 0.305 + s * 0.952).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];
const west = (t: number): LocalXZ => [+(-4.5 - 0.3034 * t).toFixed(2), +(9.6 - 0.9517 * t).toFixed(2)];

const ALL: Side[] = ['n', 'e', 's', 'w'];
const BRICK = '#94553f';
const STUCCO = '#d6ccb2';
const TIMBER = '#353a2f';

export default {
  osm: 'w150434794',
  name: "Tudor Stable (St. Basil's Lane)",
  wall: BRICK,
  roof: '#525556',
  trim: '#cbbfa6',
  glass: '#5a3428',
  facades: [
    { window: { shape: 'arch', width: 1.6, height: 1.6, spacing: 2.3, margin: 1.2 }, firstSill: 0.9, floorHeight: 4, rows: 1 },
  ],
  doors: [
    { wall: west(6.5), width: 2, height: 2.3, shape: 'arch' },
  ],
  roofParts: [
    { type: 'wallCladding', sides: ALL, from: 2.95, depth: 0.04, colour: STUCCO },
    { type: 'wallBands', sides: ALL, bands: [[2.85, 3.05], [4.78, 4.9]], depth: 0.07, colour: TIMBER },
    { type: 'wallRibs', sides: ALL, width: 0.16, depth: 0.07, spacing: 0.8, margin: 0.3, from: 3.05, to: 4.78, colour: TIMBER },
    { type: 'gableRoof', outline: box(-7.2, 7.0, -6.7, 7.76), height: 4.3, shape: 'hipped', overhang: 0.55 },
    { type: 'dormers', at: [[-6.7, 2.7], [6.6, -2.3], [-2.2, -6.4], [1.2, 7.7]], width: 5.6, body: 0, gable: 3.4, depth: 6, colour: STUCCO },
    { type: 'block', outline: box(-1.1, 0.9, -0.5, 1.5), height: 1.2, y: 8.4, colour: '#45463f' },
    { type: 'gableRoof', outline: box(-1.1, 0.9, -0.5, 1.5), height: 0.9, shape: 'hipped', overhang: 0.35, y: 9.6 },
    { type: 'chimney', at: [an(-4.5, -3.5)], width: 0.9, depth: 0.9, height: 5.4, colour: BRICK },
  ],
} satisfies BuildingProfile;
