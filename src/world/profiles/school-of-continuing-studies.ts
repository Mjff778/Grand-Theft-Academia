import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.961 + s * 0.278).toFixed(2), +(-e * 0.278 + s * 0.961).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const BAR = an(0, 0);
const PAV = an(20.2, 0);
const WALL = an(15, 6.5);
const GLASS: LocalXZ[] = [an(21.45, 0.9), an(20.2, -3.6), an(20.6, 5.43)];
const STONE: LocalXZ[] = [an(15, 7.55), an(19.81, 6.5), an(10.1, 6.5)];
const BAR_FRONT = an(18.9, -1);

const BRICK = '#d2c7b0';
const LIMESTONE = '#aba397';
const MULLION = '#6b7175';
const LOUVRE = '#cfd2d2';
const CONCRETE = '#b7b3ab';

const CANOPY_Y = 8.95;
const blade = (e: number, s0: number, s1: number, y: number): RoofPart =>
  ({ type: 'block', outline: box(e - 0.05, e + 0.05, s0, s1), height: 0.18, y, colour: LOUVRE });
const arm = (s: number, e0: number, e1: number, y: number): RoofPart =>
  ({ type: 'block', outline: box(e0, e1, s - 0.08, s + 0.08), height: 0.3, y: y - 0.08, colour: LOUVRE });
const canopy: RoofPart[] = [
  ...[18.75, 19.25, 19.75, 20.25, 20.75, 21.25, 21.75, 22.25, 22.75, 23.25].map((e) => blade(e, -4.5, 7.4, CANOPY_Y)),
  ...[-4.45, -0.5, 3.4, 7.3].map((s) => arm(s, 18.6, 23.45, CANOPY_Y)),
  { type: 'block', outline: box(23.35, 23.5, -4.5, 7.4), height: 0.3, y: CANOPY_Y - 0.08, colour: LOUVRE },
  ...[19.75, 20.25, 20.75, 21.25].map((e) => blade(e, 7.5, 9.5, 7.4)),
  ...[7.6, 9.4].map((s) => arm(s, 19.5, 21.6, 7.4)),
];

export default {
  osm: 'w22372212',
  name: 'School of Continuing Studies',
  wall: BRICK,
  roof: '#77756f',
  trim: '#9fa4a6',
  glass: '#4a5a63',
  wallColours: [
    { parts: [PAV], walls: GLASS, colour: MULLION },
    { parts: [WALL], walls: STONE, colour: LIMESTONE },
  ],
  facades: [
    { parts: [BAR], window: { shape: 'rect', width: 1.5, height: 1.5, spacing: 1.75, margin: 0.5 }, firstSill: 0.9, floorHeight: 3.1, rows: 4 },
    { parts: [BAR], walls: [BAR_FRONT], window: { shape: 'rect', width: 1.5, height: 1.5, spacing: 1.75, margin: 0.5 }, firstSill: 10.2, floorHeight: 3.1, rows: 1 },
    { parts: [PAV], walls: GLASS, window: { shape: 'rect', width: 1.26, height: 3.3, spacing: 1.5, margin: 0.12 }, firstSill: 0.9, floorHeight: 3.6, rows: 2 },
    { parts: [WALL], walls: [STONE[1]!], window: { shape: 'rect', width: 1.5, height: 2.5, spacing: 100, margin: 0 }, firstSill: 0.8, floorHeight: 9, rows: 1 },
  ],
  roofParts: [
    { type: 'parapet', parts: [BAR], height: 0.35, depth: 0.12, colour: '#d6d2c8' },
    { type: 'parapet', parts: [PAV], height: 0.2, depth: 0.08, colour: MULLION },
    { type: 'parapet', parts: [WALL], height: 0.12, depth: 0.04, colour: '#bfb8ac' },
    { type: 'wallCladding', parts: [PAV], walls: GLASS, from: 0, to: 0.8, depth: 0.05, colour: CONCRETE },
    { type: 'block', outline: box(-15.5, 8.5, -2.9, 4.9), height: 2.3, y: 13.2, colour: '#e0ded8' },
    ...canopy,
  ],
} satisfies BuildingProfile;
