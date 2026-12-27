import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.961 + s * 0.275).toFixed(3), +(-e * 0.275 + s * 0.961).toFixed(3)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const PLANT: LocalXZ = [-2, 2];
const TOWER: LocalXZ = [5, -7.3];
const STONE = '#c6bfb1';
const CLOCK = '#e9e7e1';
const CLOCK_LINE = '#6f6b65';
const HANDS = '#3b3733';
const LATTICE = '#d0cabd';

const CLOCK_E = 6.85, CLOCK_Y = 20.9, CLOCK_W = 2.2, CLOCK_H = 2.6;

function clockFace(face: number, dir: 1 | -1): RoofPart[] {
  const s = (d: number) => face + dir * d;
  const bar = (e0: number, e1: number, y: number, h: number): RoofPart =>
    ({ type: 'block', outline: box(e0, e1, Math.min(s(0.06), s(0.12)), Math.max(s(0.06), s(0.12))), y, height: h, colour: CLOCK_LINE });
  const hand = (angle: number, length: number, width: number): RoofPart => {
    const a = (angle * Math.PI) / 180;
    const along = [dir * Math.sin(a), Math.cos(a)] as const;
    const across = [dir * Math.cos(a), -Math.sin(a)] as const;
    const corners = [-1, 1].flatMap((side) => [-0.15, length].flatMap((t) => [0.11, 0.15].map((d) => {
      const [x, z] = an(CLOCK_E + along[0] * t + across[0] * side * width / 2, s(d));
      return [x, CLOCK_Y + along[1] * t + across[1] * side * width / 2, z] as const;
    })));
    return { type: 'crystal', corners, colour: HANDS };
  };
  return [
    { type: 'block', outline: box(CLOCK_E - CLOCK_W / 2, CLOCK_E + CLOCK_W / 2, Math.min(s(-0.05), s(0.07)), Math.max(s(-0.05), s(0.07))),
      y: CLOCK_Y - CLOCK_H / 2, height: CLOCK_H, colour: CLOCK },
    bar(CLOCK_E - 0.06, CLOCK_E + 0.06, CLOCK_Y - CLOCK_H / 2, CLOCK_H),
    bar(CLOCK_E - CLOCK_W / 2, CLOCK_E + CLOCK_W / 2, CLOCK_Y - 0.06, 0.12),
    hand(-60, 1.05, 0.12),
    hand(100, 0.75, 0.16),
  ];
}

export default {
  osm: 'w23435200',
  name: 'Old steam plant',
  wall: STONE,
  roof: '#77736c',
  trim: '#d8d4ca',
  glass: '#3a4047',
  facades: [
    { parts: [PLANT], walls: [[5.3, 1.5]], window: { shape: 'rect', width: 0.5, height: 4.6, spacing: 0.85, margin: 2.6 }, firstSill: 2.0, floorHeight: 6, rows: 1 },
    { parts: [PLANT], walls: [[1.8, 9.6]], window: { shape: 'rect', width: 0.9, height: 2.9, spacing: 1.5, margin: 3.5 }, firstSill: 0.7, floorHeight: 6, rows: 1 },
  ],
  roofParts: [
    { type: 'parapet', parts: [PLANT], height: 0.35, depth: 0.35, colour: '#d2ccc0' },
    { type: 'parapet', parts: [TOWER], height: 0.25, depth: 0.25, colour: '#d2ccc0' },
    { type: 'block', outline: box(-2, 1, 5, 7), height: 2.4, colour: '#bcb5a7' },
    { type: 'block', outline: box(4.78, 4.92, 7.0, 8.6), y: 1.6, height: 5.2, colour: '#3d4247' },
    { type: 'block', outline: box(4.92, 4.97, 7.77, 7.83), y: 1.6, height: 5.2, colour: LATTICE },
    ...[2.5, 3.4, 4.3, 5.2, 6.1].map((y): RoofPart => ({ type: 'block', outline: box(4.92, 4.97, 7.0, 8.6), y, height: 0.08, colour: LATTICE })),
    ...clockFace(-3.72, 1),
    ...clockFace(-7.55, -1),
  ],
} satisfies BuildingProfile;
