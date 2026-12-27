import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.955 + s * 0.297).toFixed(2), +(-e * 0.297 + s * 0.955).toFixed(2)];
const rect = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const STONE = '#cdc3ab';
const GLASS = '#2f353b';
const LANTERN = '#7d8d94';
const LEAD = '#4a4f55';

const PORTE = an(-17.2, -2.2);
const SOLARIUM = an(7.8, 16);
const LINK_N = an(14, -8);
const LINK_S = an(14, 4);

const dormers = (at: LocalXZ[]): RoofPart => ({
  type: 'dormers', at, width: 1.7, body: 0.8, gable: 1.1, depth: 2.5, window: { width: 0.9, height: 1.0, glass: GLASS },
});
const pier = (e: number, s: number): RoofPart => ({ type: 'block', outline: rect(e - 0.6, e + 0.6, s - 0.6, s + 0.6), y: 0, height: 4.2, colour: STONE });

export default {
  osm: 'w60303738',
  name: 'Regis College',
  wall: '#8f4c3a',
  roof: '#7c7f83',
  trim: STONE,
  glass: GLASS,
  facades: [
    { window: { shape: 'rect', width: 2.0, height: 2.2, spacing: 3.6, margin: 1.2 }, firstSill: 1.7, floorHeight: 4, rows: 1 },
    { window: { shape: 'rect', width: 1.5, height: 1.9, spacing: 3.6, margin: 1.2 }, firstSill: 5.6, floorHeight: 4, rows: 1, add: true },
    { parts: [SOLARIUM], window: { shape: 'arch', width: 1.5, height: 2.6, spacing: 2.4, margin: 0.6 }, firstSill: 1.3, floorHeight: 4, rows: 1 },
    { parts: [LINK_S], window: { shape: 'arch', width: 1.2, height: 1.9, spacing: 4, margin: 1.5 }, firstSill: 1.5, floorHeight: 4, rows: 1 },
    { parts: [LINK_N], window: { shape: 'rect', width: 1.4, height: 1.6, spacing: 3.2, margin: 1 }, firstSill: 1.3, floorHeight: 3.6, rows: 3 },
    { parts: [PORTE], window: { shape: 'rect', width: 1, height: 1, spacing: 100, margin: 0 }, firstSill: 20, floorHeight: 4, rows: 1 },
  ],
  doors: [
    { wall: an(-13.9, -2.2), width: 1.8, height: 3.0, shape: 'arch' },
  ],
  roofParts: [
    { type: 'wallCladding', parts: [PORTE], from: 0, depth: 0.05, colour: STONE },
    { type: 'cornice', parts: [PORTE], height: 0.5, overhang: 0.25, colour: STONE },
    pier(-19.8, -4.8), pier(-14.8, -4.8), pier(-19.8, 0.4), pier(-14.8, 0.4),
    { type: 'block', outline: rect(-14.25, -14, -5.4, 1), y: 4.2, height: 1.6, colour: STONE },
    { type: 'gableRoof', outline: rect(-14, -4.5, -12, 14), height: 4.75, ridge: 'long', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(-9.25, 11.5, 4, 12.7), height: 4.35, ridge: 'long', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(1, 11.5, -11.8, 8.35), height: 4.35, ridge: 'long', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(-16.3, -14, 8.5, 11.1), height: 1.2, shape: 'hipped', overhang: 0.2 },
    dormers([an(-3.2, 12.7), an(-0.4, 12.7), an(2.4, 12.7)]),
    dormers([an(-13.9, -4.4), an(-13.9, -2.2), an(-13.9, 0)]),
    { type: 'block', outline: rect(-9.95, -9.4, 14, 14.06), y: 10.3, height: 1.4, colour: GLASS },
    { type: 'block', outline: rect(-9.1, -8.55, 14, 14.06), y: 10.3, height: 1.4, colour: GLASS },
    { type: 'chimney', at: [an(-9.25, 12.6)], width: 1.4, depth: 1.0, height: 6.6 },
    { type: 'chimney', at: [an(-1.8, 9.2)], width: 0.9, depth: 0.9, height: 5.8 },
    { type: 'chimney', at: [an(5.5, 6.8)], width: 0.9, depth: 0.9, height: 6.0 },
    { type: 'block', outline: [0, 45, 90, 135, 180, 225, 270, 315].map((d) => an(-1.75 + 1.6 * Math.cos((d + 22.5) * Math.PI / 180), -3.5 + 1.6 * Math.sin((d + 22.5) * Math.PI / 180))), y: 9.5, height: 0.6, colour: LEAD },
    { type: 'spire', at: an(-1.75, -3.5), width: 3.2, height: 1.4, sides: 8, y: 10.1, colour: LANTERN },
    { type: 'gableRoof', outline: rect(3.7, 12, 12.7, 19.2), height: 2.3, ridge: 'short', overhang: 0.2, colour: LANTERN },
    { type: 'block', outline: rect(7.5, 8.2, 19.2, 19.26), y: 5.4, height: 0.8, colour: GLASS },
    { type: 'gableRoof', outline: rect(11.5, 16.4, -3, 11.8), height: 1.3, shape: 'hipped', overhang: 0.2, colour: LEAD },
    { type: 'parapet', parts: [LINK_N], height: 0.5 },
  ],
} satisfies BuildingProfile;
