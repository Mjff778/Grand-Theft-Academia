import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';


const at = (a: number, b: number): LocalXZ => [+(-87.1 + 0.956 * a + 0.293 * b).toFixed(2), +(21.6 - 0.293 * a + 0.956 * b).toFixed(2)];
const rect = (a0: number, a1: number, b0: number, b1: number): LocalXZ[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
const square = (a: number, b: number, s: number): LocalXZ[] => rect(a - s / 2, a + s / 2, b - s / 2, b + s / 2);

const PODIUM = [at(80, -60)];
const NU = [at(24, -38), at(60, -38)];
const SHAFT = [at(39, -20)];
const LINK = [at(47.5, -21), at(85, -24)];
const MUNK_STONE = [at(20, 15)];
const MUNK_BRICK = [at(55, 15), at(63, -10)];
const MUNK_GERRARD = [at(45, 45)];
const BOX = [at(15, 48)];
const GERRARD = [at(100, 50)];
const BACK = [at(75, 30), at(115, 40), at(115, 47), at(120, 20), at(140, 30)];
const FAN = [at(105, 66)];
const RFE = [at(170, 55)];
const RFE_TOWER = [at(150, 37)];
const PIER = [at(190, 60)];
const AMBULANCE = [at(183, 72.5)];
const CURVE = [at(193, 50)];
const LOW = [at(188, 30)];
const EMERGENCY = [at(200, 57)];
const ENTRANCE = [at(155, -33)];
const EATON = [at(108, -60), at(100, -24), at(120, -60), at(145, -26.5)];
const PENTHOUSE = [at(120, -15)];

const EATON_BRICK = '#96705a';
const NU_BRICK = '#bca67d';
const LIMESTONE = '#cdc7b9';
const MUNK_BUFF = '#cfa775';
const LOUVRE = '#9aa1a5';
const BOX_FRAME = '#4c535a';
const CURTAIN = '#a9b0b4';
const SHAFT_STONE = '#d4d4cf';
const ORANGE_BRICK = '#c98d62';
const DARK_COURSE = '#9e5c3e';
const BACK_BUFF = '#c4a06f';
const RFE_BUFF = '#c9a66e';
const BASE_STONE = '#bdb8ad';
const CORNICE = '#3d4145';
const PIER_STONE = '#c9c6bd';
const CURVE_FRAME = '#7f898f';

const podiumRules: FacadeRule[] = [
  { parts: PODIUM, window: { shape: 'rect', width: 1.6, height: 1.8, spacing: 3.2 }, firstSill: 1.2, floorHeight: 4.1, rows: 3 },
  { parts: PODIUM, walls: [at(17.7, -13)], window: { shape: 'rect', width: 2.7, height: 3.5, spacing: 2.95, margin: 0.3 }, firstSill: 0.4, floorHeight: 3.85, rows: 3 },
];

const NU_PAIR = { shape: 'rect', width: 2.6, height: 1.55, spacing: 4.2, margin: 0.4 } as const;
const nuRules: FacadeRule[] = [{ parts: NU, window: NU_PAIR, firstSill: 5.0, floorHeight: 3.5 }];

const munkStoneRules: FacadeRule[] = [
  { parts: MUNK_STONE, window: { shape: 'rect', width: 3.2, height: 3.0, spacing: 4.2 }, firstSill: 0.9, floorHeight: 4, rows: 1 },
  { parts: MUNK_STONE, window: { shape: 'rect', width: 1.7, height: 1.9, spacing: 4.2 }, firstSill: 6.0, floorHeight: 4, rows: 1, add: true },
  { parts: MUNK_STONE, window: { shape: 'rect', width: 1.7, height: 2.1, spacing: 4.2 }, firstSill: 14.2, floorHeight: 4.0, rows: 4, add: true },
  { parts: MUNK_STONE, window: { shape: 'rect', width: 1.7, height: 2.1, spacing: 4.2 }, firstSill: 34.2, floorHeight: 3.9, rows: 3, add: true },
];
const munkBrickRules: FacadeRule[] = [
  { parts: MUNK_BRICK, window: { shape: 'rect', width: 1.7, height: 2.0, spacing: 3.6 }, firstSill: 6.0, floorHeight: 4.0, rows: 10 },
];
const BASE_WINDOW = { shape: 'rect', width: 1.7, height: 2.0, spacing: 3.6 } as const;
const munkGerrardRules: FacadeRule[] = [
  { parts: MUNK_GERRARD, window: { shape: 'rect', width: 2.8, height: 2.4, spacing: 3.6 }, firstSill: 0.6, floorHeight: 4, rows: 1 },
  { parts: MUNK_GERRARD, window: BASE_WINDOW, firstSill: 5.6, floorHeight: 4.0, rows: 2, add: true },
  { parts: MUNK_GERRARD, window: BASE_WINDOW, firstSill: 13.6, floorHeight: 3.9, rows: 8, add: true },
];
const BOX_RIBBON = { shape: 'rect', width: 3.4, height: 2.8, spacing: 4.6 } as const;
const BOX_SECOND = { shape: 'rect', width: 1.6, height: 1.6, spacing: 4.6 } as const;
const BOX_GLASS_SILL = 13.2;
const boxRules: FacadeRule[] = [
  { parts: BOX, window: BOX_RIBBON, firstSill: 0.9, floorHeight: 4, rows: 1 },
  { parts: BOX, window: BOX_SECOND, firstSill: 5.8, floorHeight: 4, rows: 1, add: true },
  { parts: BOX, window: { shape: 'rect', width: 2.45, height: 3.8, spacing: 2.7, margin: 0.3 }, firstSill: BOX_GLASS_SILL, floorHeight: 4.05, rows: 4, add: true },
];
const glassRules: FacadeRule[] = [
  { parts: SHAFT, window: { shape: 'rect', width: 2.2, height: 3.3, spacing: 20 }, firstSill: 14.6, floorHeight: 3.6 },
  { parts: LINK, window: { shape: 'rect', width: 1.35, height: 2.9, spacing: 1.6, margin: 0.2 }, firstSill: 14.8, floorHeight: 3.6 },
];
const GERRARD_SILL = 1.3;
const GERRARD_FLOOR = 3.75;
const gerrardRules: FacadeRule[] = [
  { parts: GERRARD, window: { shape: 'rect', width: 1.6, height: 1.45, spacing: 3.4 }, firstSill: GERRARD_SILL, floorHeight: GERRARD_FLOOR, rows: 4 },
  { parts: BACK, window: { shape: 'rect', width: 1.5, height: 1.6, spacing: 3.2 }, firstSill: 1.3, floorHeight: 3.9 },
];
const RFE_BAY = { shape: 'rect', width: 4.2, height: 3.1, spacing: 6.0 } as const;
const RFE_BAY2 = { shape: 'rect', width: 4.2, height: 2.4, spacing: 6.0 } as const;
const rfeRules: FacadeRule[] = [
  { parts: RFE, window: RFE_BAY, firstSill: 0.5, floorHeight: 4, rows: 1 },
  { parts: RFE, window: RFE_BAY2, firstSill: 5.3, floorHeight: 4, rows: 1, add: true },
  { parts: RFE, window: { shape: 'rect', width: 1.75, height: 1.75, spacing: 2.85 }, firstSill: 10.8, floorHeight: 4.0, rows: 4, add: true },
  { parts: AMBULANCE, window: { shape: 'rect', width: 2.2, height: 2.4, spacing: 2.5, margin: 0.4 }, firstSill: 5.3, floorHeight: 4, rows: 1 },
  { parts: RFE_TOWER, window: { shape: 'rect', width: 1.2, height: 1.6, spacing: 3.6 }, firstSill: 10.8, floorHeight: 4.0, rows: 5 },
  { parts: CURVE, minLength: 1, window: { shape: 'rect', width: 1.45, height: 3.4, spacing: 1.7, margin: 0.1 }, firstSill: 0.4, floorHeight: 4, rows: 1 },
  { parts: CURVE, minLength: 1, window: { shape: 'rect', width: 1.45, height: 3.3, spacing: 1.7, margin: 0.1 }, firstSill: 7.4, floorHeight: 3.75, rows: 4, add: true },
  { parts: LOW, window: { shape: 'rect', width: 2.2, height: 2.2, spacing: 3.0 }, firstSill: 0.9, floorHeight: 4, rows: 1 },
];
const eatonRules: FacadeRule[] = [
  { parts: EATON, window: { shape: 'rect', width: 1.45, height: 1.55, spacing: 2.5 }, firstSill: 1.3, floorHeight: 3.45 },
];

const post = (a: number, b: number, s: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: square(a, b, s), height, y: 0, colour });
const louvres = (from: number, to: number, step: number): [number, number][] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, k): [number, number] => [+(from + k * step).toFixed(2), +(from + k * step + 0.07).toFixed(2)]);
const courses: [number, number][] = [
  ...Array.from({ length: 4 }, (_, k): [number, number] => [+(GERRARD_SILL - 0.3 + k * GERRARD_FLOOR).toFixed(2), +(GERRARD_SILL - 0.08 + k * GERRARD_FLOOR).toFixed(2)]),
  [14.9, 15.2],
];

export default {
  osm: 'w31825723',
  name: 'Toronto General Hospital',
  wall: EATON_BRICK,
  roof: '#6e6b67',
  trim: '#8c9396',
  glass: '#5b7380',
  style: 'blank',
  wallColours: [
    { parts: NU, colour: NU_BRICK },
    { parts: PODIUM, walls: [at(17.7, -13)], colour: CURTAIN },
    { parts: SHAFT, colour: SHAFT_STONE },
    { parts: LINK, colour: CURTAIN },
    { parts: MUNK_STONE, colour: LIMESTONE },
    { parts: [...MUNK_BRICK, ...MUNK_GERRARD], colour: MUNK_BUFF },
    { parts: BOX, colour: BOX_FRAME },
    { parts: GERRARD, colour: ORANGE_BRICK },
    { parts: BACK, colour: BACK_BUFF },
    { parts: FAN, colour: '#4b4e52' },
    { parts: EMERGENCY, colour: '#c9c9c5' },
    { parts: ENTRANCE, colour: '#e2e2de' },
    { parts: [...RFE, ...RFE_TOWER], colour: RFE_BUFF },
    { parts: PIER, colour: PIER_STONE },
    { parts: CURVE, colour: CURVE_FRAME },
    { parts: [...LOW, ...AMBULANCE], colour: BASE_STONE },
  ],
  facades: [...podiumRules, ...nuRules, ...munkStoneRules, ...munkBrickRules, ...munkGerrardRules, ...boxRules, ...glassRules, ...gerrardRules, ...rfeRules, ...eatonRules],
  doors: [
    { wall: at(17.7, -12), width: 4.2, height: 3.2, shape: 'rect' },
    { wall: at(142.6, -33), width: 3.6, height: 2.6, shape: 'rect' },
    { wall: at(105, 58.7), width: 3.6, height: 3.0, shape: 'rect' },
    { wall: at(183, 73.25), width: 6.0, height: 4.3, shape: 'rect' },
    { wall: at(196.2, 52), width: 3.2, height: 3.2, shape: 'rect' },
    { wall: at(142.6, -42), width: 3.6, height: 3.0, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallRibs', parts: NU, width: 0.45, depth: 0.1, spacing: NU_PAIR.spacing, margin: NU_PAIR.margin + NU_PAIR.width / 2 - 0.225, from: 5.0, colour: NU_BRICK },
    { type: 'wallCladding', parts: [MUNK_BRICK[0]!], from: 46.2, depth: 0.12, colour: LOUVRE },
    { type: 'wallCladding', parts: MUNK_GERRARD, from: 0, to: 4.6, depth: 0.08, colour: LIMESTONE, windows: { width: 2.8, height: 2.4, spacing: 3.6, firstSill: 0.6, floorHeight: 4 } },
    { type: 'wallCladding', parts: MUNK_GERRARD, from: 4.6, to: 13.2, depth: 0.08, colour: LIMESTONE, windows: { ...BASE_WINDOW, firstSill: 5.6, floorHeight: 4.0 } },
    { type: 'block', outline: [at(42.6, 61.9), at(44.8, 61.9), at(44.8, 62.3), at(42.6, 62.3)], height: 33.3, y: 13.2, colour: '#dfe2e1' },
    { type: 'block', outline: rect(50, 61, 44, 62), height: 4.5, colour: LOUVRE },
    { type: 'wallCladding', parts: BOX, from: 0, to: 4.6, depth: 0.1, colour: LIMESTONE, windows: { ...BOX_RIBBON, firstSill: 0.9, floorHeight: 4 } },
    { type: 'wallCladding', parts: BOX, from: 4.6, to: 9.6, depth: 0.1, colour: LIMESTONE, windows: { ...BOX_SECOND, firstSill: 5.8, floorHeight: 4 } },
    { type: 'wallCladding', parts: BOX, from: 9.6, to: 13.0, depth: 0.04, colour: '#33383c' },
    { type: 'wallBands', parts: BOX, bands: louvres(BOX_GLASS_SILL + 0.3, 29.2, 0.85), depth: 0.3, colour: '#b4bbbf' },
    { type: 'block', outline: [at(-3.4, 30), at(32, 30), at(32, 69.6), at(1.2, 69.6), at(-3.4, 65)], height: 1.7, y: 29.6, colour: '#c3c6c7' },
    { type: 'block', outline: rect(-0.95, -0.55, 21.5, 29.6), height: 13.6, y: 32.4, colour: LOUVRE },
    ...([[91, 73], [97, 70.5], [104.5, 69], [110.5, 69.5], [117, 71.5], [123, 70]] as const).map(([a, b]) => post(a, b, 0.8, 4.3, '#a8613f')),
    { type: 'wallBands', parts: GERRARD, bands: courses, depth: 0.02, colour: DARK_COURSE },
    { type: 'wallCladding', parts: RFE, from: 0, to: 4.8, depth: 0.1, colour: BASE_STONE, windows: { ...RFE_BAY, firstSill: 0.5, floorHeight: 4 } },
    { type: 'wallCladding', parts: RFE, from: 4.8, to: 9.6, depth: 0.1, colour: BASE_STONE, windows: { ...RFE_BAY2, firstSill: 5.3, floorHeight: 4 } },
    { type: 'cornice', parts: RFE, height: 1.3, overhang: 1.4, colour: CORNICE },
    { type: 'block', outline: rect(158, 172, 46, 60), height: 3, colour: '#9a9a94' },
    ...[46, 53, 60, 67].map((b) => post(202.6, b, 0.5, 5.2, CURVE_FRAME)),
    post(157.4, -26.9, 0.9, 3.2, '#e2e2de'),
    post(157.4, -39.7, 0.9, 3.2, '#e2e2de'),
    { type: 'skybridge', from: at(24, -48), to: at(24, -67), width: 4.4, y: 19.5, height: 4.6, band: 2.8, sill: 1.0, colour: CURTAIN },
    { type: 'parapet', parts: NU, height: 0.9, depth: 0.3, colour: NU_BRICK },
    { type: 'parapet', parts: MUNK_STONE, height: 0.9, depth: 0.3, colour: LIMESTONE },
    { type: 'parapet', parts: [...MUNK_BRICK, ...MUNK_GERRARD], height: 0.9, depth: 0.3, colour: MUNK_BUFF },
    { type: 'parapet', parts: [...SHAFT, ...LINK], height: 0.9, depth: 0.25, colour: CURTAIN },
    { type: 'parapet', parts: [...EATON, ...PENTHOUSE], height: 0.9, depth: 0.3, colour: EATON_BRICK },
    { type: 'parapet', parts: GERRARD, height: 0.9, depth: 0.3, colour: ORANGE_BRICK },
    { type: 'parapet', parts: BACK, height: 0.9, depth: 0.3, colour: BACK_BUFF },
    { type: 'parapet', parts: RFE_TOWER, height: 0.9, depth: 0.3, colour: RFE_BUFF },
    { type: 'parapet', parts: [...CURVE, ...LOW, ...AMBULANCE], height: 0.6, depth: 0.3, colour: BASE_STONE },
  ],
} satisfies BuildingProfile;
