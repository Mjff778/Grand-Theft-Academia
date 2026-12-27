import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';


const uv = (u: number, v: number): [number, number] => [+(u * 0.96 + v * 0.28).toFixed(2), +(-u * 0.28 + v * 0.96).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const STONE = '#a39883';
const GLASS = '#2b3035';

const slab = (face: 's' | 'e' | 'w', c0: number, c1: number, t0: number, t1: number): [number, number][] =>
  face === 's' ? rect(c0, c1, t0, t1) : rect(t0, t1, c0, c1);
function pointed(face: 's' | 'e' | 'w', c: number, width: number, sill: number, height: number, colour: string, t0: number, t1: number): RoofPart[] {
  const rise = (width * Math.sqrt(3)) / 2;
  const spring = sill + height - rise;
  const out: RoofPart[] = [{ type: 'block', outline: slab(face, c - width / 2, c + width / 2, t0, t1), y: sill, height: height - rise, colour }];
  for (let i = 0; i < 8; i++) {
    const h = ((i + 0.5) * rise) / 8;
    const half = Math.max(0.04, Math.sqrt(width * width - h * h) - width / 2);
    out.push({ type: 'block', outline: slab(face, c - half, c + half, t0, t1), y: spring + (i * rise) / 8, height: rise / 8, colour });
  }
  return out;
}
function roundel(face: 's' | 'e' | 'w', c: number, y: number, d: number, colour: string, t0: number, t1: number): RoofPart[] {
  return Array.from({ length: 8 }, (_, i) => {
    const h = -d / 2 + ((i + 0.5) * d) / 8;
    const half = Math.sqrt((d / 2) ** 2 - h * h);
    return { type: 'block', outline: slab(face, c - half, c + half, t0, t1), y: y - d / 2 + (i * d) / 8, height: d / 8, colour } as RoofPart;
  });
}
const gableWindow = (face: 's' | 'e' | 'w', c: number, width: number, sill: number, height: number, at: number, out: number): RoofPart[] => [
  ...pointed(face, c, width + 0.5, sill - 0.25, height + 0.4, STONE, Math.min(at, at + out * 0.08), Math.max(at, at + out * 0.08)),
  ...pointed(face, c, width, sill, height, GLASS, Math.min(at, at + out * 0.12), Math.max(at, at + out * 0.12)),
];

const PAIRS = [7.75, 11.35, 14.95, 18.55];
const mullions = (u: number, out: number): RoofPart[] =>
  PAIRS.map((v) => ({ type: 'block', outline: rect(Math.min(u, u + out * 0.15), Math.max(u, u + out * 0.15), v - 0.08, v + 0.08), y: 1.8, height: 1.95, colour: STONE }));

export default {
  osm: 'w22914040',
  name: 'Zion Congregational Church (88 College Street)',
  wall: '#6f3d2e',
  roof: '#55595e',
  trim: STONE,
  glass: GLASS,
  style: 'brick',
  surface: 'brick',
  mortar: '#8a7a6c',
  facades: [
    { parts: [uv(0, 12)], sides: ['e', 'w'], minLength: 10, window: { shape: 'pointed', width: 1.5, height: 2.6, spacing: 3.6, margin: 1 }, firstSill: 1.8, floorHeight: 3, rows: 1 },
    { walls: [uv(9.9, 0.5), uv(-10.3, 0.5)], window: { shape: 'pointed', width: 0.5, height: 1.7, spacing: 1.5, margin: 2.2 }, firstSill: 1.4, floorHeight: 3, rows: 1 },
    { walls: [uv(9.9, 0.5), uv(-10.3, 0.5)], add: true, window: { shape: 'pointed', width: 1.1, height: 4.6, spacing: 2.4, margin: 2.2 }, firstSill: 4.4, floorHeight: 6, rows: 1 },
    { parts: [uv(0, -5.7)], sides: ['e', 'w'], window: { shape: 'pointed', width: 0.5, height: 1.4, spacing: 0.9, margin: 1.2 }, firstSill: 4.2, floorHeight: 3, rows: 1 },
    { parts: [uv(0, -13)], sides: ['n', 'e', 'w'], window: { shape: 'arch', width: 1.0, height: 1.9, spacing: 2.4, margin: 1.2 }, firstSill: 1.0, floorHeight: 3.5, rows: 2 },
  ],
  doors: [
    { wall: uv(0, 22.9), width: 1.6, height: 2.7, shape: 'pointed' },
    { wall: uv(9.9, -6.4), width: 1.2, height: 2.5, shape: 'pointed' },
    { wall: uv(10.4, -10.2), width: 1.1, height: 2.4, shape: 'arch' },
  ],
  roofParts: [
    { type: 'gableRoof', outline: rect(-7.8, 7.8, 4.5, 21.8), height: 10.4, ridge: 'long', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(-10.3, 9.9, -3.5, 4.5), height: 5.4, ridge: 'long', overhang: 0.3 },
    { type: 'gableRoof', outline: rect(-10.5, 10.4, -18.8, -8), height: 4.7, ridge: 'long', overhang: 0.3 },
    { type: 'parapet', parts: [uv(0, -5.7)], height: 0.4 },
    { type: 'dormers', at: [uv(-6, -18.8), uv(0, -18.8), uv(6, -18.8)], width: 3.0, body: 0.8, gable: 2.2, depth: 2.5, window: { width: 1.0, height: 1.3, sill: 0.25, glass: GLASS } },
    { type: 'chimney', at: [uv(3.6, 17.2)], width: 1.1, depth: 1.1, height: 7.6 },
    { type: 'block', outline: rect(-2.0, 2.0, 21.8, 23.0), y: 0, height: 4.0 },
    { type: 'gableRoof', outline: rect(-2.0, 2.0, 21.8, 23.0), height: 1.8, ridge: 'short', y: 4.0, overhang: 0.2 },
    ...gableWindow('s', 0, 3.2, 5.0, 6.2, 21.8, 1),
    { type: 'block', outline: rect(-0.08, 0.08, 21.8, 22.0), y: 5.0, height: 4.4, colour: STONE },
    ...roundel('s', 0, 12.9, 1.4, STONE, 21.8, 21.88),
    ...roundel('s', 0, 12.9, 1.1, GLASS, 21.8, 21.92),
    ...roundel('e', 0.5, 12.6, 1.5, STONE, 9.82, 9.98),
    ...roundel('e', 0.5, 12.6, 1.2, GLASS, 9.78, 10.02),
    ...roundel('w', 0.5, 12.6, 1.5, STONE, -10.38, -10.22),
    ...roundel('w', 0.5, 12.6, 1.2, GLASS, -10.42, -10.18),
    ...mullions(7.8, 1), ...mullions(-7.8, -1),
  ],
} satisfies BuildingProfile;
