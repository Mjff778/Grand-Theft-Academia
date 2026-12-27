import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const SPADINA: LocalXZ = [-16.6, 11.6];
const SPADINA_N: LocalXZ = [-26.2, -17.7];
const NORTH_END: LocalXZ = [-22.7, -23.8];
const HARBORD: LocalXZ = [4.4, 34.2];
const TOWER: LocalXZ = [25.1, 30.8];
const EAST: LocalXZ = [22.8, -1.4];
const EAST_N: LocalXZ = [7.5, -29.9];
const NORTH: LocalXZ = [-5.1, -30.7];
const COURT_E: LocalXZ = [8, -3.7];
const COURT_W: LocalXZ = [-11.9, -5];
const COURT_S: LocalXZ = [-2, 16.7];
const COURT_N: LocalXZ = [-4.3, -14.1];
const STAIR: LocalXZ = [-6.6, 12.4];
const WING: LocalXZ = [-17, 0];
const EAST_WING: LocalXZ = [22, 0];
const TOWER_BACK: LocalXZ = [6, 26];
const FRAME: LocalXZ = [20, 23];
const NORTH_RANGE: LocalXZ = [-5, -25];
const TIP: LocalXZ = [-8, 45];

const DARK = '#4d4e51';
const SLAT = '#6b6c6f';
const WHITE = '#d6d5cf';
const OCHRE = '#c39a3f';
const BEAM = '#a6c7c2';
const ALU = '#d3d6d5';
const O_GREY = '#76797b';
const CONCRETE = '#c4c3be';

const W0: [number, number] = [-23.9, -13.4];
const U: [number, number] = [0.27801, 0.96058];
const N: [number, number] = [-0.96058, 0.27801];
const at = (t: number, o: number): [number, number] => [+(W0[0] + t * U[0] + o * N[0]).toFixed(2), +(W0[1] + t * U[1] + o * N[1]).toFixed(2)];
const quad = (t0: number, t1: number, o0: number, o1: number): [number, number][] => [at(t0, o0), at(t1, o0), at(t1, o1), at(t0, o1)];
const WALL_END = 52.16, TIP_END = 67.76, OUT = 2.5, IN = -0.8;
const UNDER = 14, TOP = 20.6;

const MULLIONS: RoofPart[] = [];
for (let t = 1.6; t < WALL_END; t += 3.2) MULLIONS.push({ type: 'block', outline: quad(t - 0.07, t + 0.07, OUT - 0.05, OUT + 0.08), y: UNDER, height: TOP - UNDER, colour: ALU });

const O_RING: RoofPart[] = [];
const R = 2.6, r = 1.6, OC = 66, YC = UNDER + 1.1;
for (let h = -R + 0.2; h < R; h += 0.4) {
  const wo = Math.sqrt(Math.max(0, R * R - h * h)), wi = Math.abs(h) < r ? Math.sqrt(r * r - h * h) : 0;
  const spans: [number, number][] = wi > 0 ? [[-wo, -wi], [wi, wo]] : [[-wo, wo]];
  for (const [a, b] of spans) O_RING.push({ type: 'block', outline: quad(OC + a, OC + b, OUT + 0.3, OUT + 0.8), y: +(YC + h - 0.2).toFixed(2), height: 0.4, colour: O_GREY });
}

const SLATS: [number, number][] = [];
for (let y = 2.9; y < 20; y += 0.95) SLATS.push([+y.toFixed(2), +(y + 0.28).toFixed(2)]);

export default {
  osm: 'r73341',
  name: 'Graduate House',
  wall: '#a9aaa7',
  roof: '#b9b9b4',
  trim: '#c8c9c6',
  glass: '#7d929c',
  style: 'blank',
  wallColours: [
    { walls: [SPADINA, SPADINA_N, HARBORD], colour: DARK },
    { walls: [COURT_E, COURT_W, COURT_S, COURT_N], colour: WHITE },
    { parts: [STAIR], colour: WHITE },
    { walls: [NORTH_END], colour: OCHRE },
    { parts: [TIP], walls: [[-9.7, 44.9], [-6.3, 44], [-5.9, 51.9]], colour: BEAM },
  ],
  facades: [
    { walls: [SPADINA, SPADINA_N, HARBORD], window: { shape: 'rect', width: 2.2, height: 1.3, spacing: 4.2, margin: 2 }, firstSill: 4.2, floorHeight: 2.9 },
    { walls: [SPADINA, HARBORD], window: { shape: 'rect', width: 3.6, height: 2.8, spacing: 4.2, margin: 2 }, firstSill: 0.2, floorHeight: 4, rows: 1, add: true },
    { walls: [EAST, EAST_N, NORTH], window: { shape: 'rect', width: 3.6, height: 1.0, spacing: 5.6, margin: 2 }, firstSill: 3.8, floorHeight: 2.9 },
    { parts: [TOWER_BACK], window: { shape: 'rect', width: 3.6, height: 1.0, spacing: 5.6, margin: 1 }, firstSill: 21.2, floorHeight: 2.9 },
    { walls: [TOWER], window: { shape: 'rect', width: 2.2, height: 1.2, spacing: 4.4, margin: 1.5 }, firstSill: 4.6, floorHeight: 2.9 },
    { walls: [COURT_E, COURT_W, COURT_S, COURT_N], window: { shape: 'rect', width: 2.0, height: 1.7, spacing: 3.4, margin: 1 }, firstSill: 1.0, floorHeight: 2.9 },
    { parts: [STAIR], window: { shape: 'rect', width: 1.2, height: 1.7, spacing: 3.4, margin: 1 }, firstSill: 1.0, floorHeight: 2.9 },
  ],
  doors: [
    { wall: TOWER, width: 4, height: 3, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallBands', walls: [SPADINA, SPADINA_N, HARBORD], bands: SLATS, depth: 0.25, colour: SLAT },
    { type: 'wallRibs', walls: [TOWER], width: 0.7, depth: 0.7, spacing: 4.4, margin: 1, colour: CONCRETE },
    { type: 'block', outline: quad(19.6, 23.8, -0.2, 0.6), y: 0, height: UNDER, colour: OCHRE },
    { type: 'block', outline: quad(0, WALL_END, OUT, IN), y: UNDER, height: TOP - UNDER, colour: BEAM },
    { type: 'block', outline: quad(-0.3, WALL_END, OUT + 0.15, IN), y: TOP, height: 0.45, colour: ALU },
    ...MULLIONS,
    { type: 'cornice', parts: [TIP], height: 0.45, overhang: 0.15, colour: ALU },
    { type: 'wallRibs', parts: [TIP], sides: ['w', 'e', 's'], width: 0.14, depth: 0.08, spacing: 3.2, colour: ALU },
    { type: 'block', outline: quad(WALL_END, TIP_END - 1, OUT - 0.4, OUT - 1.2), y: UNDER - 0.9, height: 0.9, colour: '#5d5f61' },
    ...O_RING,
    { type: 'parapet', parts: [WING, EAST_WING, TOWER_BACK, NORTH_RANGE, STAIR], height: 0.5, colour: '#c8c9c6' },
    { type: 'parapet', parts: [FRAME], height: 0.4, colour: CONCRETE },
  ],
} satisfies BuildingProfile;
