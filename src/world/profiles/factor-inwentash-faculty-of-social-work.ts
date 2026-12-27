import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const ALL: LocalXZ = [0, 0];
const SOUTH: LocalXZ = [6.8, 20.6];
const SIDES: LocalXZ[] = [[-9, 3.3], [11.3, -2.5], [-4.3, -18.8]];

const BRICK = '#9e6a55';
const STONE = '#cdc4ae';
const GLASS = '#34424c';

const STRIP = { width: 1.45, height: 3.2, depth: 0.07, opening: 1.1, sill: 1.45, spacing: 2.75, firstSill: 4.6, floorHeight: 3.2, rows: 6 } as const;
const GROUND = { width: 2.4, height: 3, spacing: 3.4, margin: 1, firstSill: 0.5, floorHeight: 5 } as const;
const SURROUND = { width: 3.4, height: 3.8, spacing: 5.1, margin: 1, firstSill: 0, floorHeight: 5 } as const;
const GRANITE = '#2f3234';

export default {
  osm: 'w22372218',
  name: 'Factor-Inwentash Faculty of Social Work',
  wall: BRICK,
  roof: '#6d6964',
  trim: '#3a3d40',
  glass: GLASS,
  surface: 'brick',
  mortar: '#b9ab98',
  style: 'blank',
  facades: [
    { sides: ['e', 'w', 'n'], window: { shape: 'rect', width: GROUND.width, height: GROUND.height, spacing: GROUND.spacing, margin: GROUND.margin }, firstSill: GROUND.firstSill, floorHeight: GROUND.floorHeight, rows: 1 },
    { walls: [SOUTH], window: { shape: 'rect', width: 2.6, height: 3, spacing: 2 * SURROUND.spacing, margin: 1 }, firstSill: 0.2, floorHeight: 5, rows: 1 },
    { parts: [ALL], walls: SIDES, window: { shape: 'rect', width: 0.9, height: 0.8, spacing: STRIP.spacing, margin: 1.2 }, firstSill: 24.5, floorHeight: 3, rows: 1, add: true },
    { walls: [SOUTH], window: { shape: 'rect', width: 2.2, height: 2.4, spacing: 3, margin: 1 }, firstSill: 23.9, floorHeight: 3, rows: 1, add: true },
  ],
  doors: [
    { wall: SOUTH, width: 2.4, height: 2.3, shape: 'rect' },
  ],
  roofParts: [
    { type: 'windowHoods', walls: SIDES.slice(0, 2), ...STRIP, margin: 1.2, colour: STONE, glass: GLASS },
    { type: 'windowHoods', walls: [SIDES[2]!], ...STRIP, margin: 1, colour: STONE, glass: GLASS },
    { type: 'windowHoods', walls: [SOUTH], ...STRIP, margin: 0.5, colour: STONE, glass: GLASS },
    { type: 'wallCladding', parts: [ALL], sides: ['e', 'w', 'n'], from: 0, to: 4.3, depth: 0.1, colour: STONE, windows: GROUND },
    { type: 'wallCladding', parts: [ALL], sides: ['s'], from: 0, to: 4.3, depth: 0.1, colour: STONE, windows: SURROUND },
    { type: 'windowHoods', walls: [SOUTH], ...SURROUND, depth: 0.12, opening: 2.6, sill: 0, pane: 0.85, rows: 1, colour: GRANITE, glass: GLASS },
    { type: 'wallBands', parts: [ALL], bands: [[4.25, 4.6]], depth: 0.16, colour: STONE },
    { type: 'wallBands', parts: [ALL], bands: [[23.65, 23.9]], depth: 0.08, colour: STONE },
    { type: 'cornice', parts: [ALL], height: 0.5, overhang: 0.15, colour: STONE },
    { type: 'block', outline: [[-1.06, -7.44], [5.68, -9.36], [7.06, -4.56], [0.32, -2.64]], y: 27.1, height: 3, colour: BRICK },
  ],
} satisfies BuildingProfile;
