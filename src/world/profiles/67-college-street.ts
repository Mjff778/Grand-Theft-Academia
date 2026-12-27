import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, face, loft, ringStones, roundWindow, squareWindow, type Face } from './kit/stonework.ts';
import { BACK, CENTRE, FRONT, P, PAVILION_E, PAVILION_W, RECESS, RECESS_E, RECESS_W, TOPS, rect } from './kit/victoria-hospital-plan.ts';


const BRICK = '#8a4a35';
const STONE = '#86604f';
const CARVED = '#9a7563';
const TILE = '#b35b3a';
const TERRA = '#bf7350';
const SLATE = '#4a4d53';
const METAL = '#60646a';
const FRAME = '#34413c';
const CREAM = '#d5cbb0';
const COPPER = '#4b5a51';
const GLASS = '#2c3338';
const NEW_BRICK = '#93503a';
const DARK = '#3a3e43';

const PW = P(-19, -16), PE = P(19, -16), MID = P(0, -16), RW = P(-11, -15), RE = P(11, -15), OLD = P(0, 0), NEW = P(0, 17);

const PW_F = face(P(-22.7, FRONT), P(-15.2, FRONT), PW);
const RW_F = face(P(-15.2, RECESS), P(-6.7, RECESS), RW);
const C_F = face(P(-6.7, FRONT), P(6.9, FRONT), MID);
const RE_F = face(P(6.9, RECESS), P(15.6, RECESS), RE);
const PE_F = face(P(15.6, FRONT), P(23.05, FRONT), PE);
const EL_F = face(P(-22.75, BACK), P(-23.2, 8), OLD);
const AW_F = face(P(-21.9, 8), P(-22.1, 21.7), NEW);
const AE_F = face(P(22, 21.8), P(22.1, 13.1), NEW);

const win = (F: Face, s: number, y: number, w: number, h: number, cols = 2, rows = 2): RoofPart =>
  squareWindow(F, s, y, w, h, cols, rows, FRAME, GLASS, { out: 0.12 });
const arched = (F: Face, s: number, w = 2.3, y = 4.3, h = 3.1, ring = BRICK): RoofPart[] => [
  ...roundWindow(F, s, y, w, h, FRAME, GLASS, { out: 0.12, bars: true }),
  ...nearOnly(ringStones(F, s, w, y + h - w / 2, ring, { deep: 0.38, out: 0.18, k: 7 })),
];
function oriel(F: Face, c: number): RoofPart[] {
  const bay = (half: number, front: number, out: number): [number, number][] => [[c - half, 0], [c + half, 0], [c + front, out], [c - front, out]];
  const plan = (pts: [number, number][]): LocalXZ[] => pts.map(([s, t]) => F.at(s, t));
  const inside = F.at(c, -3);
  const front = face(F.at(c - 1.35, 0.95), F.at(c + 1.35, 0.95), inside);
  const left = face(F.at(c - 1.95, 0), F.at(c - 1.35, 0.95), inside);
  const right = face(F.at(c + 1.35, 0.95), F.at(c + 1.95, 0), inside);
  return [
    loft(plan(bay(1.0, 0.6, 0.35)), 8.0, plan(bay(1.95, 1.35, 0.95)), 9.2, COPPER),
    { type: 'block', outline: plan(bay(1.95, 1.35, 0.95)), y: 9.2, height: 3.25, colour: CREAM },
    { type: 'block', outline: plan(bay(2.1, 1.45, 1.1)), y: 12.45, height: 0.4, colour: COPPER },
    squareWindow(front, 1.35, 9.5, 2.3, 2.7, 2, 2, CREAM, GLASS, { out: 0.05 }),
    squareWindow(left, left.length / 2, 9.5, 0.75, 2.7, 1, 2, CREAM, GLASS, { out: 0.05 }),
    squareWindow(right, right.length / 2, 9.5, 0.75, 2.7, 1, 2, CREAM, GLASS, { out: 0.05 }),
  ];
}
function pavilion(F: Face, c: number): RoofPart[] {
  const pier = (s: number) => F.solid([[s - 0.12, 17.45], [s + 0.12, 17.45], [s + 0.12, 18.75], [s - 0.12, 18.75]], -0.05, 0.14, BRICK);
  return [
    win(F, c - 0.95, 0.75, 0.95, 2.25), win(F, c + 0.95, 0.75, 0.95, 2.25),
    ...arched(F, c),
    ...oriel(F, c),
    win(F, c - 1.27, 13.6, 0.95, 1.65), win(F, c + 1.27, 13.6, 0.95, 1.65),
    ...[1, 5].flatMap((i) => roundWindow(F, c - 2.7 + i * 0.9, 17.55, 0.55, 1.4, FRAME, GLASS, { out: 0.08, rail: false })),
    ...nearOnly([
      ...Array.from({ length: 8 }, (_, i) => pier(c - 3.15 + i * 0.9)),
      ...Array.from({ length: 7 }, (_, i) => ringStones(F, c - 2.7 + i * 0.9, 0.66, 18.75, BRICK, { deep: 0.12, out: 0.14, k: 4 })).flat(),
    ]),
  ];
}
const stretch = (F: Face, x: number, y: number, mid: number): RoofPart[] => [
  ...[x, y].flatMap((s) => [win(F, s, 1.45, 0.9, 1.35), ...arched(F, s, 2.2, 4.3, 3.0), win(F, s, 8.8, 1.0, 3.1, 2, 3)]),
  ...[x, mid, y].map((s) => win(F, s, 12.3, 0.9, 1.5)),
];

export default {
  osm: 'w22914034',
  name: 'Victoria Hospital for Sick Children (67 College Street)',
  wall: BRICK,
  roof: TILE,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#8f7c6e',
  wallColours: [
    { parts: [NEW], colour: NEW_BRICK },
  ],
  facades: [
    { parts: [PW, PE], walls: [P(-22.7, -16), P(23.05, -16)], window: { shape: 'rect', width: 0.95, height: 2.2, spacing: 2.6, margin: 1.6 }, firstSill: 0.8, floorHeight: 4, rows: 1 },
    { parts: [PW, PE], walls: [P(-22.7, -16), P(23.05, -16)], add: true, window: { shape: 'arch', width: 2.0, height: 3.1, spacing: 4, margin: 2.5 }, firstSill: 4.3, floorHeight: 4, rows: 1 },
    { parts: [PW, PE], walls: [P(-22.7, -16), P(23.05, -16)], add: true, window: { shape: 'rect', width: 0.95, height: 2.6, spacing: 2.6, margin: 1.6 }, firstSill: 9.4, floorHeight: 4.2, rows: 2 },
    { parts: [OLD], walls: [P(-23, -2)], window: { shape: 'rect', width: 1.05, height: 2.9, spacing: 2.85, margin: 1.0 }, firstSill: 6.2, floorHeight: 4.3, rows: 2 },
    { parts: [OLD], walls: [P(-23, -2)], add: true, window: { shape: 'rect', width: 0.95, height: 1.1, spacing: 2.85, margin: 1.0 }, firstSill: 14.4, floorHeight: 4, rows: 1 },
    { parts: [OLD], walls: [P(23.4, 0)], window: { shape: 'rect', width: 1.05, height: 2.9, spacing: 2.85, margin: 1.0 }, firstSill: 6.2, floorHeight: 4.3, rows: 2 },
    { parts: [OLD], walls: [P(23.4, 0)], add: true, window: { shape: 'rect', width: 1.0, height: 2.3, spacing: 2.85, margin: 1.0 }, firstSill: 2.0, floorHeight: 4, rows: 1 },
    { parts: [OLD], walls: [P(23.4, 0)], add: true, window: { shape: 'rect', width: 0.95, height: 1.1, spacing: 2.85, margin: 1.0 }, firstSill: 14.4, floorHeight: 4, rows: 1 },
    { parts: [NEW], walls: [P(0, 21.8), P(22, 17)], window: { shape: 'rect', width: 1.4, height: 1.4, spacing: 3.3, margin: 1.4 }, firstSill: 1.8, floorHeight: 4.1, rows: 6 },
  ],
  roofParts: [
    { type: 'gableRoof', outline: PAVILION_W, height: 3.2, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: PAVILION_E, height: 3.2, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: CENTRE, height: 7.6, shape: 'hipped', ridge: 'long', overhang: 0.35 },
    { type: 'block', outline: rect(-1.0, 1.2, -16.95, -14.75), y: 21.4, height: 3.4, colour: TILE },
    { type: 'turret', at: [P(0.1, -15.85)], radius: 0.75, height: 1.4, y: 24.8, cap: 1.6, colour: COPPER, capColour: COPPER },
    { type: 'gableRoof', outline: RECESS_W, height: 3.0, ridge: 'long', overhang: 0.3, colour: SLATE },
    { type: 'gableRoof', outline: RECESS_E, height: 3.0, ridge: 'long', overhang: 0.3, colour: SLATE },
    { type: 'mansard', outline: rect(-23.2, 23.5, -14, 10.5), height: 10.4, inset: 5.6, y: TOPS.body, colour: METAL },
    { type: 'gableRoof', outline: rect(-23.2, -16.4, -2.7, 3.3), height: 3.4, ridge: 'long', overhang: 0.3, colour: SLATE, y: TOPS.body },
    { type: 'dormers', at: [C_F.at(3.0, 0), C_F.at(6.8, 0), C_F.at(10.6, 0)], width: 2.0, body: 1.6, gable: 1.8, depth: 2.6, colour: TERRA, window: { width: 1.0, height: 1.2, sill: 0.25, glass: GLASS } },
    { type: 'dormers', at: [RW_F.at(2.6, 0), RW_F.at(6.8, 0), RE_F.at(1.9, 0), RE_F.at(6.1, 0)], width: 1.8, body: 1.4, gable: 1.6, depth: 2.2, colour: TERRA, window: { width: 0.9, height: 1.1, sill: 0.25, glass: GLASS } },
    { type: 'chimney', at: [P(-5.8, -16.3), P(6.0, -16.3)], width: 1.0, depth: 1.4, height: 6.4 },
    { type: 'chimney', at: [P(-13.2, -15.5), P(13.4, -15.5)], width: 1.0, depth: 1.4, height: 6.6 },
    { type: 'turret', at: [P(-22.55, -20.05), P(-15.35, -20.05), P(15.75, -20.05), P(22.9, -20.05), P(-22.55, -11.7), P(22.9, -11.7)], radius: 0.45, height: 10.0, y: 11.0, cap: 0.6, corbel: 0.9, capColour: BRICK },
    { type: 'parapet', parts: [NEW], height: 0.5, depth: 0.3, colour: DARK },
    { type: 'block', outline: [P(-21.6, 8.5), P(20.5, 12.5), P(21.6, 13.5), P(21.6, 21.4), P(-21.7, 21.4)], y: TOPS.addition, height: 0.06, colour: '#8d9093' },

    { type: 'wallCladding', parts: [PW, PE, RW, RE], from: 0, to: 3.2, depth: 0.08, colour: STONE },
    { type: 'wallCladding', parts: [MID], from: 0, to: 8.7, depth: 0.08, colour: STONE },
    { type: 'wallCladding', parts: [OLD], from: 0, to: 1.95, depth: 0.08, colour: STONE },
    { type: 'wallBands', parts: [PW, PE], bands: [[3.15, 3.35], [8.3, 8.55], [13.15, 13.4], [15.35, 15.55], [17.25, 17.45]], depth: 0.14, colour: STONE },
    { type: 'wallBands', parts: [MID], bands: [[8.4, 8.75], [12.85, 13.45], [15.95, 16.3]], depth: 0.2, colour: STONE },
    { type: 'wallBands', parts: [RW, RE], bands: [[3.15, 3.35], [8.25, 8.45], [12.0, 12.2], [14.6, 15.0]], depth: 0.14, colour: STONE },
    { type: 'wallBands', parts: [OLD], bands: [[1.85, 2.05], [5.9, 6.1], [13.3, 13.7], [17.15, 17.6]], depth: 0.15, colour: STONE },
    { type: 'wallCladding', parts: [NEW], from: 27, depth: 0.1, colour: DARK },

    ...pavilion(PW_F, 3.9),
    ...pavilion(PE_F, 3.55),
    ...stretch(RW_F, 2.6, 6.8, 4.7),
    ...stretch(RE_F, 1.9, 6.1, 4.0),
    C_F.solid(archOutline(6.9, 0, 4.6, 3.7, 2.3, 8), -0.05, 0.14, '#231e1c'),
    ...nearOnly(ringStones(C_F, 6.9, 4.6, 3.7, STONE, { deep: 0.75, out: 0.3, k: 9 })),
    ...C_F.steps(6.9, 4.6, 0.6, 3, 1.0, STONE),
    C_F.solid([[5.0, 6.8], [8.8, 6.8], [8.8, 8.4], [5.0, 8.4]], -0.05, 0.3, CARVED),
    ...[4.75, 9.05].map((s) => C_F.solid([[s - 0.16, 6.4], [s + 0.16, 6.4], [s + 0.16, 8.4], [s - 0.16, 8.4]], -0.05, 0.42, CARVED)),
    ...roundWindow(C_F, 2.3, 2.9, 2.0, 4.5, FRAME, GLASS, { out: 0.12, bars: true }),
    ...nearOnly(ringStones(C_F, 2.3, 2.0, 6.4, STONE, { deep: 0.4, out: 0.2, k: 7 })),
    ...arched(C_F, 11.3, 2.3, 4.3, 3.1, STONE),
    ...[3.0, 6.75, 10.55].map((s) => win(C_F, s, 9.1, 1.25, 3.0, 2, 3)),
    ...[2.08, 3.97, 5.85, 7.73, 9.63, 11.49].map((s) => win(C_F, s, 13.75, 1.05, 1.6)),
    C_F.slab(0, 0.7, -0.05, 0.12, 8.7, 4.15, STONE),
    C_F.slab(12.9, 13.6, -0.05, 0.12, 8.7, 4.15, STONE),

    ...[2.2, 5.4, 8.6, 11.8].flatMap((s) => arched(EL_F, s, 2.5, 1.95, 3.0)),
    ...[14.6, 16.2, 17.8].map((s) => win(EL_F, s, 1.95, 1.0, 2.6, 2, 3)),
    squareWindow(face(P(-23.35, -2.7), P(-23.35, 3.3), OLD), 3.0, 18.4, 0.9, 0.55, 1, 1, '#9a8f80', GLASS, { out: 0.06 }),
    squareWindow(AW_F, 2.0, 0.4, 3.4, 26.2, 3, 9, DARK, GLASS, { out: 0.12 }),
    ...[7.4, 9.0, 11.6, 13.0].flatMap((s) => [1.8, 5.9, 10.0, 14.1, 18.2, 22.3].map((y) => win(AW_F, s, y, 1.1, 1.4, 1, 1))),
    AE_F.slab(AE_F.length / 2 - 1.1, AE_F.length / 2 + 1.1, -0.05, 0.16, 16.5, 7.5, '#a96048'),
    AE_F.slab(AE_F.length / 2 - 3.4, AE_F.length / 2 + 3.4, -0.05, 0.16, 19.1, 2.3, '#a96048'),
  ],
} satisfies BuildingProfile;
