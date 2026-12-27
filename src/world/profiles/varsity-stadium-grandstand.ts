import type { BuildingProfile } from '../appearance/profile.ts';


const U: [number, number] = [0.96, -0.278];
const V: [number, number] = [0.278, 0.96];
const uv = (u: number, v: number): [number, number] => [+(u * U[0] + v * V[0]).toFixed(2), +(u * U[1] + v * V[1]).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

const STAND = uv(0, 0);
const CONCRETE = '#b0aea8';
const WHITE = '#dcdedf';
const gantry = (vs: number[]) => [
  ...vs.map((v) => ({ type: 'block' as const, outline: rect(7.1, 7.7, v - 0.3, v + 0.3), height: 13.5, y: 11, colour: WHITE })),
  { type: 'block' as const, outline: rect(6.9, 7.8, vs[0]! - 0.6, vs[vs.length - 1]! + 0.6), height: 1.6, y: 23.4, colour: WHITE },
];

export default {
  osm: 'w58741954',
  name: 'Varsity Stadium East Grandstand',
  wall: CONCRETE,
  roof: '#8f8d88',
  trim: CONCRETE,
  glass: '#3b4752',
  style: 'blank',
  roofParts: [
    { type: 'grandstand', from: uv(-7.9, -75.1), to: uv(-7.1, 76.4), facing: 'w', depth: 15.2, low: 0.2, high: 9, rows: 20,
      aisles: Array.from({ length: 12 }, (_, k) => +(10.6 + 11.8 * k).toFixed(1)), aisleWidth: 1.6, colour: '#34497e', frame: CONCRETE },
    { type: 'block', outline: rect(2.4, 7.8, -16, 9), height: 6, y: 8.6, colour: '#8b4a3c' },
    { type: 'block', outline: rect(2.2, 2.5, -15.4, 8.4), height: 1.5, y: 12, colour: WHITE },
    ...gantry([-56, -45.3, -34.7, -24]),
    ...gantry([32, 40, 48, 56]),
    { type: 'block', outline: rect(-6, 7.6, -77.9, -75.3), height: 1.1, y: 3.4, colour: '#9ea3a7' },
    { type: 'block', outline: rect(-1, 6.5, -77.4, -75.6), height: 2.6, y: 0, colour: '#c3c6c8' },
    { type: 'parapet', parts: [STAND], height: 0.15, depth: 0.25, colour: CONCRETE },
  ],
} satisfies BuildingProfile;
