import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.957 + s * 0.29).toFixed(2), +(-e * 0.29 + s * 0.957).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const RANGE = an(-30, -15);
const GYM = an(5, 5);
const PILASTER = an(-57, -20);
const SPADINA = an(-60, 15);
const ADDITION = an(30, 35);
const CANTILEVER = an(42.5, 35);
const STAIR = an(50, 20.5);
const ATRIUM_LOW = an(21, 10);
const ATRIUM = an(32, 8);

const ENTRANCE = an(7.2, -24.6);
const LIBRARY = an(40, 35);
const STAIR_FRONT = an(50.7, 22.5);
const ATRIUM_WEST = an(19, 17);
const SPADINA_FRONT = an(-69.4, 14);
const SPADINA_COURT = an(-49.2, 15);

const BRICK = '#85503f';
const STONE = '#d6cdb6';
const SANDSTONE = '#a99170';
const WING_BRICK = '#94674f';
const WHITE = '#e7e6e1';
const COPING = '#cfcdc6';
const COPPER = '#5f7f71';
const SLATE = '#4f5256';
const GREEN_ROOF = '#6d7b4b';
const STEPS = '#b9b1a1';

const UPPER = { shape: 'rect', width: 1.1, height: 2.5, spacing: 1.4, margin: 0.45 } as const;
const BASEMENT = { width: 1.1, height: 0.9, spacing: 1.4, margin: 0.45, firstSill: 0.35, floorHeight: 4 } as const;

export default {
  osm: 'w10334996',
  name: 'University of Toronto Schools',
  wall: BRICK,
  roof: '#56585b',
  trim: STONE,
  glass: '#38424a',
  surface: 'brick',
  style: 'blank',
  wallColours: [
    { parts: [SPADINA], colour: WING_BRICK },
    { parts: [ADDITION, CANTILEVER, STAIR, ATRIUM_LOW, ATRIUM], colour: WHITE },
    { parts: [RANGE], walls: [an(0.4, -26.1), an(2.25, -26.8), an(4.0, -26.1), an(10.5, -26.1), an(12.2, -26.8), an(14.0, -25.8)], colour: STONE },
  ],
  facades: [
    { parts: [RANGE], window: UPPER, firstSill: 2.9, floorHeight: 4.0, rows: 3 },
    { parts: [RANGE], sides: ['n', 'e'], window: { shape: 'rect', width: BASEMENT.width, height: BASEMENT.height, spacing: BASEMENT.spacing, margin: BASEMENT.margin },
      firstSill: BASEMENT.firstSill, floorHeight: BASEMENT.floorHeight, rows: 1, add: true },
    { parts: [RANGE], walls: [ENTRANCE], window: { shape: 'rect', width: 2.4, height: 3.1, spacing: 100, margin: 0 }, firstSill: 1.2, floorHeight: 10, rows: 1, add: true },
    { parts: [GYM], window: { shape: 'rect', width: 1.6, height: 3.2, spacing: 4.2, margin: 1.5 }, firstSill: 5.6, floorHeight: 10, rows: 1 },
    { parts: [GYM], window: { shape: 'rect', width: 1.1, height: 1.4, spacing: 4.2, margin: 1.5 }, firstSill: 1.6, floorHeight: 10, rows: 1, add: true },
    { parts: [PILASTER], window: { shape: 'rect', width: 1.7, height: 3.4, spacing: 3.6, margin: 1.0 }, firstSill: 6.0, floorHeight: 10, rows: 1 },
    { parts: [PILASTER], window: { shape: 'rect', width: 1.5, height: 1.6, spacing: 3.6, margin: 1.0 }, firstSill: 2.3, floorHeight: 10, rows: 1, add: true },
    { parts: [SPADINA], walls: [SPADINA_FRONT], window: { shape: 'rect', width: 1.2, height: 1.9, spacing: 1.45, margin: 8 }, firstSill: 1.1, floorHeight: 3.7, rows: 4 },
    { parts: [SPADINA], walls: [SPADINA_COURT], window: { shape: 'rect', width: 1.2, height: 1.8, spacing: 3.0, margin: 1.5 }, firstSill: 1.1, floorHeight: 3.7, rows: 4 },
    { parts: [SPADINA], sides: ['s'], window: { shape: 'rect', width: 1.2, height: 1.8, spacing: 3.0, margin: 1.5 }, firstSill: 1.1, floorHeight: 3.7, rows: 4 },
    { parts: [ADDITION], walls: [LIBRARY], window: { shape: 'rect', width: 2.5, height: 3.9, spacing: 2.75, margin: 0.2 }, firstSill: 0.05, floorHeight: 10, rows: 1 },
    { parts: [STAIR], walls: [STAIR_FRONT], window: { shape: 'rect', width: 3.0, height: 12.6, spacing: 100, margin: 0 }, firstSill: 5.0, floorHeight: 20, rows: 1 },
    { parts: [ATRIUM_LOW], walls: [ATRIUM_WEST], window: { shape: 'rect', width: 1.4, height: 3.2, spacing: 1.7, margin: 0.3 }, firstSill: 0.3, floorHeight: 4.4, rows: 3 },
  ],
  doors: [
    { wall: an(53.5, 22.5), width: 1.8, height: 2.6, shape: 'rect' },
    { wall: an(45.5, 22.4), width: 2.4, height: 17.0, shape: 'rect' },
    { wall: an(58.6, -13.5), width: 1.8, height: 2.8, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallCladding', parts: [RANGE], sides: ['n', 'e'], from: 0, to: 1.9, depth: 0.06, colour: SANDSTONE, windows: BASEMENT },
    { type: 'cornice', parts: [RANGE], height: 0.35, overhang: 0.1, colour: STONE },
    { type: 'parapet', parts: [RANGE], height: 0.7, depth: 0.35 },
    { type: 'battlements', parts: [RANGE], height: 1.3, merlon: 0.9, gap: 5.2, depth: 0.5, colour: '#93604c' },
    { type: 'dormers', at: [an(-32.2, -30.1), an(47.05, -29.0)], width: 5.6, body: 0.7, gable: 1.6, depth: 0.8,
      window: { width: 0.6, height: 1.0, shape: 'pointed', sill: 0.4, glass: '#3d3f42' } },
    { type: 'dormers', at: [an(-44.5, -19.5)], width: 7, body: 0.7, gable: 1.6, depth: 0.8,
      window: { width: 0.6, height: 1.0, shape: 'pointed', sill: 0.4, glass: '#3d3f42' } },
    { type: 'block', outline: box(-0.4, 14.6, -24.7, -19), y: 17.6, height: 1.9 },
    { type: 'block', outline: box(-0.6, 14.8, -24.9, -18.8), y: 19.5, height: 0.3, colour: STONE },
    { type: 'turret', at: [an(7.1, -21.6)], radius: 1.1, height: 1.9, cap: 1.9, y: 19.8, colour: '#e2ddd0', capColour: COPPER },
    ...[4.3, 6.1, 8.3, 10.1].map((e): RoofPart => ({ type: 'block', outline: box(e - 0.35, e + 0.35, -27.3, -24.65), y: 0, height: 4.2, colour: STONE })),
    { type: 'block', outline: box(3.8, 10.6, -27.5, -24.65), y: 4.2, height: 1.1, colour: STONE },
    { type: 'block', outline: box(3.6, 10.8, -28.6, -24.65), y: 0, height: 0.45, colour: STEPS },
    { type: 'wallRibs', parts: [PILASTER], width: 0.55, depth: 0.18, spacing: 3.6, margin: 0.2, from: 0.8, colour: STONE },
    { type: 'parapet', parts: [PILASTER], height: 0.45, depth: 0.35, colour: STONE },
    { type: 'parapet', parts: [SPADINA], height: 0.4, depth: 0.3, colour: COPING },
    { type: 'gableRoof', outline: box(-6.4, 19.2, -7, 13.2), height: 2.6, shape: 'hipped', ridge: 'long', overhang: 0.3, colour: SLATE },
    { type: 'parapet', parts: [ADDITION, CANTILEVER], height: 0.35, depth: 0.3, colour: COPING },
    { type: 'parapet', parts: [STAIR, ATRIUM_LOW, ATRIUM], height: 0.35, depth: 0.3, colour: COPING },
    { type: 'block', outline: box(22.5, 40.5, 24.5, 45), y: 20.2, height: 0.25, colour: GREEN_ROOF },
  ],
} satisfies BuildingProfile;
