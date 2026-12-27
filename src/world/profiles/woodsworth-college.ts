import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const uv = (u: number, v: number): LocalXZ => [+(u * 0.96 + v * 0.28).toFixed(2), +(-u * 0.28 + v * 0.96).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): LocalXZ[] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const HOUSE = uv(-20, 9);
const FRONT = uv(-29, 25);
const LOW_WING = uv(8, 18);
const SLAB = uv(-16, 25);
const HOARDING: LocalXZ[] = [uv(-36.2, 25), uv(0, 34.3)];
const TOWER_1992 = uv(-32, 27.5);
const WINGS_1992: LocalXZ[] = [uv(5, -44), [15, -1], [13, -6.8], [10.5, -9.5], [18.3, -11.8], [-20.5, -37], [-22.7, -44.5]];

const BRICK = '#a2593e';
const SANDSTONE = '#7a5a4c';
const STONE_FRONT = '#6d5b50';
const SLATE = '#4f5457';
const METAL_ROOF = '#9fa3a3';
const TILE = '#74402f';
const CONCRETE = '#b8b5ad';
const STEEL = '#3e4245';

const FLOORS = [4.6, 9.2, 13.6, 18, 22.4, 26.8, 31];
const slab = (y: number): RoofPart => y === 18 || y === 22.4
  ? { type: 'block', outline: [uv(-30.5, 21), uv(-27.5, 21), uv(-27.5, 18), uv(-5.6, 18), uv(-5.6, 32.4), uv(-30.5, 32.4)], height: 0.45, y, colour: STEEL }
  : { type: 'block', outline: rect(-27.5, -5.6, 18, 32.4), height: 0.45, y, colour: STEEL };
const COLUMNS: LocalXZ[] = [];
for (const u of [-27.2, -21.5, -10.1, -5.9]) for (const v of [18.3, 25.2, 32.1]) COLUMNS.push(uv(u, v));
const column = ([x, z]: LocalXZ): RoofPart => ({ type: 'block', outline: [[x - 0.2, z - 0.2], [x + 0.2, z - 0.2], [x + 0.2, z + 0.2], [x - 0.2, z + 0.2]], height: 31, y: 0, colour: STEEL });

export default {
  osm: 'w27750952',
  name: 'Woodsworth College',
  wall: BRICK,
  roof: SLATE,
  trim: '#5e4a3a',
  glass: '#3c4549',
  style: 'blank',
  wallColours: [
    { parts: [HOUSE], colour: SANDSTONE },
    { parts: [FRONT], colour: STONE_FRONT },
    { parts: [LOW_WING], colour: '#e4e4df' },
    { parts: [SLAB], colour: '#9b988f' },
    { parts: HOARDING, colour: '#27324a' },
  ],
  facades: [
    { parts: [HOUSE], window: { shape: 'rect', width: 1.1, height: 1.9, spacing: 2.9 }, firstSill: 1.5, floorHeight: 3.6, rows: 2 },
    { parts: WINGS_1992, window: { shape: 'rect', width: 1.6, height: 2.7, spacing: 4.2 }, firstSill: 0.3, floorHeight: 4, rows: 1 },
    { parts: WINGS_1992, window: { shape: 'rect', width: 2.2, height: 0.9, spacing: 4.2 }, firstSill: 5.9, floorHeight: 4, rows: 1, add: true },
    { parts: [FRONT], window: { shape: 'rect', width: 1, height: 2, spacing: 3 }, firstSill: 1.2, floorHeight: 3.8, rows: 2 },
  ],
  doors: [
    { wall: uv(-30.9, 7.9), width: 1.6, height: 2.9, shape: 'rect' },
  ],
  roofParts: [
    { type: 'gableRoof', outline: rect(-29.5, -5.7, 0.2, 17.6), height: 6, ridge: 'short', overhang: 0.5, gable: TILE },
    { type: 'dormers', at: [uv(-29.5, 4.2), uv(-29.5, 13.6)], width: 5, body: 0.8, gable: 3.6, depth: 9.5, colour: TILE,
      window: { width: 1.6, height: 1.3, glass: '#3c4549' } },
    { type: 'chimney', at: [uv(-22, 12)], width: 1.2, depth: 1.6, height: 6.5, colour: SANDSTONE },
    { type: 'gableRoof', outline: rect(-30.9, -29.4, 6.1, 9.7), height: 1.2, shape: 'hipped', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(-7, 9.75, -48, -38.6), height: 1.8, ridge: 'long', overhang: 0.3, colour: METAL_ROOF },
    { type: 'gableRoof', outline: rect(9.75, 15.9, -44.8, -38.6), height: 1.8, ridge: 'long', overhang: 0.3, colour: METAL_ROOF },
    { type: 'gableRoof', outline: rect(13, 19.2, -48, -42), height: 1.8, ridge: 'long', overhang: 0.3, colour: METAL_ROOF },
    { type: 'gableRoof', outline: rect(9.9, 19.4, -38.6, -8.6), height: 1.8, ridge: 'long', overhang: 0.3, colour: METAL_ROOF },
    { type: 'parapet', parts: [[15, -1], [13, -6.8], [10.5, -9.5], [18.3, -11.8], [-20.5, -37], [-22.7, -44.5], TOWER_1992], height: 0.4, colour: '#8c867c' },
    { type: 'parapet', parts: [FRONT], height: 0.5, colour: STONE_FRONT },
    { type: 'parapet', parts: [LOW_WING], height: 0.9, colour: '#e4e4df' },
    { type: 'block', outline: rect(-33.9, -30.6, 26, 29.3), height: 6.5, y: 13.7, colour: '#d6cebd' },
    { type: 'block', outline: rect(-34.9, -34.1, 26.2, 29.1), height: 3.4, y: 9.5, colour: '#cbbfab' },
    { type: 'block', outline: rect(-34.8, -34.1, 26.4, 28.9), height: 1.3, y: 4.8, colour: '#6b4a33' },
    { type: 'block', outline: rect(-15.5, -9.5, 21.5, 28.5), height: 33, y: 0, colour: CONCRETE },
    { type: 'block', outline: rect(-5.5, -1.5, 26, 31), height: 27, y: 0, colour: CONCRETE },
    ...FLOORS.map(slab),
    ...COLUMNS.map(column),
    { type: 'block', outline: rect(-20.2, -18.4, 22, 23.8), height: 46, y: 0, colour: '#dcdcd5' },
    { type: 'block', outline: rect(-20.6, -18, 22, 24.2), height: 2.6, y: 46, colour: '#d2d2c8' },
    { type: 'block', outline: rect(-31, 22, 22.4, 23.4), height: 1.4, y: 48.6, colour: '#dcdcd5' },
    { type: 'block', outline: rect(-30.5, -26.5, 21.9, 23.9), height: 2.2, y: 46.4, colour: '#9a9890' },
  ],
} satisfies BuildingProfile;
