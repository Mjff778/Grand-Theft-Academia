import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const BRICK = '#9a4b33';
const WING_BRICK = '#7a4334';
const STONE = '#cdbfa6';
const TRIM = '#ddd6c6';
const SLATE = '#4a4f56';
const RAIL = '#1e2226';
const HOUSE = an(-9, 0);
const WING = an(8, 0);
const DECK = 8.45;

const rail = (e0: number, s0: number, e1: number, s1: number): RoofPart[] => {
  const n = Math.round(Math.hypot(e1 - e0, s1 - s0) / 0.5);
  const posts: RoofPart[] = [];
  for (let i = 0; i <= n; i++) {
    const e = e0 + ((e1 - e0) * i) / n, s = s0 + ((s1 - s0) * i) / n;
    posts.push({ type: 'block', outline: box(e - 0.03, e + 0.03, s - 0.03, s + 0.03), height: 0.9, y: DECK, colour: RAIL });
  }
  const top: RoofPart = { type: 'block', outline: box(Math.min(e0, e1) - 0.04, Math.max(e0, e1) + 0.04, Math.min(s0, s1) - 0.04, Math.max(s0, s1) + 0.04), height: 0.07, y: DECK + 0.9, colour: RAIL };
  return [...posts, top];
};

export default {
  osm: 'w23436128',
  name: 'Toronto School of Theology',
  wall: WING_BRICK,
  roof: SLATE,
  trim: TRIM,
  glass: '#2f363d',
  wallColours: [{ parts: [HOUSE], colour: BRICK }],
  facades: [
    { parts: [HOUSE], window: { shape: 'arch', width: 1.2, height: 2.5, spacing: 2.8, margin: 1.2 }, firstSill: 1.4, floorHeight: 3.3, rows: 1 },
    { parts: [HOUSE], window: { shape: 'rect', width: 1.15, height: 2.2, spacing: 2.8, margin: 1.2 }, firstSill: 4.7, floorHeight: 3.3, rows: 1, add: true },
    { walls: [an(-16.0, 3.7)], window: { shape: 'rect', width: 1.0, height: 2.4, spacing: 1.7, margin: 0.5 }, firstSill: 1.4, floorHeight: 3.3, rows: 2 },
    { parts: [HOUSE], sides: ['n'], window: { shape: 'arch', width: 0.85, height: 2.4, spacing: 3.4, margin: 1.5 }, firstSill: 1.4, floorHeight: 3.3, rows: 2 },
    { parts: [WING], window: { shape: 'rect', width: 0.95, height: 1.7, spacing: 2.3, margin: 1.2 }, firstSill: 1.2, floorHeight: 3, rows: 1 },
    { parts: [WING], window: { shape: 'rect', width: 0.95, height: 1.4, spacing: 2.3, margin: 1.2 }, firstSill: 4.5, floorHeight: 3, rows: 1, add: true },
  ],
  doors: [{ wall: an(-15.6, 0.25), width: 2.2, height: 3.0, shape: 'arch' }],
  roofParts: [
    { type: 'wallBands', parts: [HOUSE], minLength: 3.4, bands: [[1.2, 1.4], [4.45, 4.6]], depth: 0.04, colour: STONE },
    { type: 'gableRoof', outline: box(-16.3, -1.2, -6.6, 5.4), height: 5.5, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: box(-16.1, -10.5, 1.8, 5.6), height: 5.3, ridge: 'long', overhang: 0.45, gable: BRICK },
    { type: 'gableRoof', outline: box(-14.1, -4.3, 5.3, 13.9), height: 4.2, shape: 'hipped', ridge: 'long', overhang: 0.4 },
    { type: 'dormers', at: [an(-15.6, 0.25)], width: 2.0, body: 0.9, gable: 1.5, depth: 2.5, colour: BRICK, window: { width: 0.8, height: 1.1, shape: 'rect' } },
    { type: 'dormers', at: [an(-7.5, -6.6)], width: 2.2, body: 1.0, gable: 1.6, depth: 3, colour: BRICK, window: { width: 0.9, height: 1.2, shape: 'rect' } },
    { type: 'dormers', at: [an(-3.6, -6.6)], width: 1.9, body: 1.2, gable: 1.4, depth: 2.5, colour: BRICK, window: { width: 0.7, height: 1.2, shape: 'rect' } },
    { type: 'block', outline: box(-16.5, -12.3, -6.8, -2.6), height: DECK - 8, y: 8, colour: '#c2baa9' },
    ...rail(-16.4, -2.7, -16.4, -6.7),
    ...rail(-16.4, -6.7, -12.4, -6.7),
    { type: 'block', outline: box(-15.9, -12.9, -6.2, -3.2), height: 2.9, y: DECK, colour: '#5d6268' },
    { type: 'block', outline: box(-15.95, -15.89, -5.3, -4.1), height: 1.9, y: DECK + 0.45, colour: TRIM },
    { type: 'block', outline: box(-15.98, -15.94, -5.15, -4.25), height: 1.6, y: DECK + 0.6, colour: '#262b30' },
    { type: 'block', outline: box(-15.0, -13.8, -6.26, -6.19), height: 1.9, y: DECK + 0.45, colour: TRIM },
    { type: 'block', outline: box(-14.85, -13.95, -6.29, -6.24), height: 1.6, y: DECK + 0.6, colour: '#262b30' },
    { type: 'block', outline: box(-16.0, -12.8, -6.3, -3.1), height: 0.25, y: DECK + 2.9, colour: TRIM },
    { type: 'spire', at: an(-14.4, -4.7), width: 3.2, height: 5.4, sides: 4, y: DECK + 3.15, colour: SLATE },
    { type: 'chimney', at: [an(-11.2, -6.2)], width: 0.9, depth: 0.7, height: 7.0, colour: '#8a412c' },
    { type: 'gableRoof', outline: box(-1.2, 16, -6.3, 6.9), height: 3.0, shape: 'hipped', ridge: 'long', overhang: 0.35 },
    { type: 'block', outline: box(8.4, 10.6, -7.6, -6.2), height: 3.0, y: 0, colour: WING_BRICK },
    { type: 'gableRoof', outline: box(8.4, 10.6, -7.6, -5.0), height: 1.2, ridge: 'long', overhang: 0.2, y: 3.0 },
    { type: 'block', outline: box(9.05, 9.95, -7.68, -7.55), height: 2.2, y: 0.2, colour: '#6b6e70' },
  ],
} satisfies BuildingProfile;
