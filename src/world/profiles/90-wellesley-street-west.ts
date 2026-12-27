import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.96 + s * 0.28).toFixed(2), +(-e * 0.28 + s * 0.96).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const MAIN = an(-20, 9);
const CHAPEL = an(-15, 20);
const WING = an(5, -22);
const LINKS = [an(2, -13), an(-3, -4)];
const TOWER = an(12.2, 1);
const PENTHOUSE = an(-0.5, 7);
const CONCRETE = '#bdb6a8';
const FASCIA = '#4a423b';

export default {
  osm: 'r2582658',
  name: '90 Wellesley Street West',
  wall: '#7b4e3c',
  roof: '#545250',
  trim: '#e4e2da',
  glass: '#3a4249',
  style: 'blank',
  wallColours: [
    { walls: [an(0, 19.5)], colour: CONCRETE },
    { walls: [an(3.45, 22.4), an(6.9, 18.75)], colour: FASCIA },
  ],
  facades: [
    { parts: [MAIN], window: { shape: 'rect', width: 1.9, height: 1.3, spacing: 2.8 }, firstSill: 4.85, floorHeight: 3.15, rows: 3 },
    { parts: [MAIN], window: { shape: 'rect', width: 2.4, height: 1.7, spacing: 2.8 }, firstSill: 1.1, floorHeight: 3.5, rows: 1, add: true },
    { parts: [WING], window: { shape: 'rect', width: 1.3, height: 1.4, spacing: 2.9 }, firstSill: 0.9, floorHeight: 3.1 },
    { parts: LINKS, window: { shape: 'rect', width: 1.3, height: 1.4, spacing: 2.9 }, firstSill: 1.0, floorHeight: 3.1 },
  ],
  doors: [{ wall: an(3.5, 15.2), width: 2.6, height: 2.6, shape: 'rect' }],
  roofParts: [
    { type: 'parapet', parts: [MAIN, WING, ...LINKS, TOWER, PENTHOUSE], height: 0.35, depth: 0.12, colour: '#4b3f37' },
    { type: 'cornice', parts: [CHAPEL], height: 0.85, overhang: 0.25, colour: CONCRETE },
    { type: 'wallBands', parts: [MAIN], sides: ['s', 'e'], bands: [[3.55, 3.95]], depth: 0.12, colour: CONCRETE },
    { type: 'wallRibs', walls: [an(-14.6, 23.65)], width: 1.7, depth: 0.12, spacing: 6.9, from: 0.3, to: 6.1, colour: '#a9a397' },
    { type: 'colonnade', from: an(1.0, 21.9), to: an(6.4, 21.9), count: 3, radius: 0.1, height: 3.0, y: 0, beam: 0.01, colour: FASCIA },
    { type: 'block', outline: box(-0.02, 0.1, 19.4, 19.6), height: 2.7, y: 3.9, colour: '#3d352f' },
    { type: 'block', outline: box(-0.02, 0.1, 18.9, 20.1), height: 0.2, y: 5.8, colour: '#3d352f' },
  ],
} satisfies BuildingProfile;
