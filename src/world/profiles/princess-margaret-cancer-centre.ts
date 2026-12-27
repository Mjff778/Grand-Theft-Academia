import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';


const NEO: LocalXZ = [47, 8];
const DECO: LocalXZ = [38, -20];
const DECO_TOWER: LocalXZ = [20, -30];
const DECO_WALLS = { parts: [DECO_TOWER], walls: [[29.4, -23.7], [15, -38.7]] as LocalXZ[] };
const CORNER: LocalXZ = [-44, -14];
const SLOT: LocalXZ = [2, -20];
const TOWERS: LocalXZ[] = [[-40, 10], [24, 13], [5, 28]];
const HOSPITAL = [...TOWERS, DECO_TOWER, CORNER, SLOT];

const STONE = '#d2cab7';
const NEO_STONE = '#cdc5b3';
const PRECAST = '#cbc3b1';
const GRANITE = '#3c3a39';

const decoRows = (sel: { parts: LocalXZ[]; walls?: LocalXZ[] }): FacadeRule[] => [
  { ...sel, window: { shape: 'rect', width: 3.1, height: 2.3, spacing: 3.8, margin: 0.6 }, firstSill: 5.8, floorHeight: 3.55, rows: 19 },
  { ...sel, window: { shape: 'rect', width: 1.6, height: 3.0, spacing: 3.8, margin: 0.6 }, firstSill: 1.2, floorHeight: 5, rows: 1, add: true },
];
const decoRules = [...decoRows({ parts: [DECO] }), ...decoRows(DECO_WALLS)];
const neoRules: FacadeRule[] = [
  { parts: [NEO], window: { shape: 'rect', width: 1.6, height: 2.6, spacing: 3.4, margin: 1.5 }, firstSill: 1.2, floorHeight: 5, rows: 1 },
  { parts: [NEO], window: { shape: 'rect', width: 1.4, height: 2.0, spacing: 3.4, margin: 1.5 }, firstSill: 6.2, floorHeight: 3.4, rows: 4, add: true },
  { parts: [NEO], window: { shape: 'rect', width: 1.2, height: 1.2, spacing: 3.4, margin: 1.5 }, firstSill: 22.2, floorHeight: 2.8, rows: 2, add: true },
];
const hospitalRules: FacadeRule[] = [
  { window: { shape: 'rect', width: 2.6, height: 3.2, spacing: 3.1, margin: 1 }, firstSill: 0.8, floorHeight: 5, rows: 1 },
  { window: { shape: 'rect', width: 1.9, height: 1.8, spacing: 3.1, margin: 1 }, firstSill: 4.9, floorHeight: 5, rows: 1, add: true },
  { window: { shape: 'rect', width: 1.9, height: 1.8, spacing: 3.1, margin: 1 }, firstSill: 8.6, floorHeight: 3.75, rows: 22, add: true },
];

const column = (p: LocalXZ): RoofPart => ({ type: 'colonnade', from: p, to: [p[0] + 0.01, p[1]], count: 1, radius: 0.55, height: 7.5, y: 0, beam: 0.01, colour: GRANITE });

export default {
  osm: 'w43804629',
  name: 'Princess Margaret Cancer Centre',
  wall: PRECAST,
  roof: '#77746e',
  trim: '#9a9c99',
  glass: '#4a5960',
  style: 'blank',
  wallColours: [
    { parts: [DECO], colour: STONE },
    { ...DECO_WALLS, colour: STONE },
    { parts: [NEO], colour: NEO_STONE },
  ],
  facades: [...hospitalRules, ...decoRules, ...neoRules],
  doors: [
    { wall: [39.6, -21], width: 3.2, height: 4.4, shape: 'rect' },
    { wall: [47.35, 7.0], width: 2.4, height: 4.0, shape: 'arch' },
    { wall: [-40, -10.5], width: 3.0, height: 3.0, shape: 'rect' },
  ],
  roofParts: [
    ...[{ parts: [DECO] }, DECO_WALLS].flatMap((sel): RoofPart[] => [
      { type: 'wallRibs', ...sel, width: 0.45, depth: 0.25, spacing: 3.8, from: 5.2 },
      { type: 'wallRibs', ...sel, width: 0.35, depth: 0.03, spacing: 3.8, margin: 1.975, from: 5.2 },
    ]),
    { type: 'cornice', parts: [DECO], height: 1.0, overhang: 0.3 },
    { type: 'colonnade', from: [49.66, 12.3], to: [46.14, 1.35], count: 4, radius: 0.55, height: 13.2, y: 5.7, beam: 0.9, colour: NEO_STONE },
    { type: 'wallBands', parts: [NEO], bands: [[21.0, 21.7]], depth: 0.45, colour: '#4e7a62' },
    { type: 'cornice', parts: [NEO], height: 0.8, overhang: 0.5, colour: NEO_STONE },
    { type: 'block', outline: [[46.8, 5.29], [47.94, 4.92], [49.04, 8.34], [47.9, 8.71]], height: 0.6, y: 4.4, colour: NEO_STONE },
    { type: 'wallCladding', parts: HOSPITAL, from: 0, to: 1.0, depth: 0.05, colour: GRANITE },
    ...([[-44.0, -20.6], [-40.0, -21.8], [-36.0, -23.0], [-51.1, -13.9], [-49.8, -9.6]] as LocalXZ[]).map(column),
    {
      type: 'windowHoods', parts: [CORNER], sides: ['n'], width: 3.2, height: 3.6, depth: 1.0, opening: 2.9, sill: 0.15,
      spacing: 20, margin: 3, firstSill: 0.5, floorHeight: 3.75, rows: 9, datum: 'base', glass: '#6f978a', colour: '#aab0ad',
    },
    { type: 'parapet', parts: HOSPITAL, height: 1.0, depth: 0.3 },
  ],
} satisfies BuildingProfile;
