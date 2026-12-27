import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const C = Math.cos(-15.8 * Math.PI / 180);
const S = Math.sin(-15.8 * Math.PI / 180);
const uv = (u: number, v: number): LocalXZ => [+(u * C - v * S).toFixed(2), +(u * S + v * C).toFixed(2)];
const rect = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];
const DRESSING = '#d3ccbc';

export default {
  osm: 'w23433971',
  name: 'Canadiana Gallery',
  wall: '#aa9f8f',
  roof: '#5b6266',
  trim: DRESSING,
  glass: '#56626b',
  style: 'blank',
  doors: [{ wall: [12, 0.3], width: 1.8, height: 3.4, shape: 'rect' }],
  wallColours: [
    { parts: [[-7, 7]], colour: '#b3ab9d' },
  ],
  roofParts: [
    { type: 'windowHoods', sides: ['n', 'e', 'w'], width: 1.9, height: 2.9, depth: 0.12, opening: 1.35, sill: 0.2,
      spacing: 3.6, margin: 1.5, firstSill: 2.4, floorHeight: 4.4, rows: 2, glass: '#56626b', colour: DRESSING },
    { type: 'windowHoods', sides: ['s'], width: 1.7, height: 2.7, depth: 0.12, opening: 1.2, sill: 0.2,
      spacing: 4, margin: 1.5, firstSill: 2.4, floorHeight: 4.4, rows: 2, glass: '#56626b', colour: DRESSING },
    { type: 'block', outline: rect(11.42, 1.8, 11.92, 2.4), height: 4.3, y: 0, colour: DRESSING },
    { type: 'block', outline: rect(11.42, 4.8, 11.92, 5.4), height: 4.3, y: 0, colour: DRESSING },
    { type: 'block', outline: rect(11.42, 1.6, 12.02, 5.6), height: 0.5, y: 4.3, colour: DRESSING },
    { type: 'pediment', wall: [12, 0.3], width: 3.6, height: 0.7, depth: 0.45, y: 4.8, colour: DRESSING },
    ...[-1.85, -5.45, -9.05, -12.65].flatMap((v) => [
      { type: 'block' as const, outline: rect(11.42, v - 0.4, 11.92, v + 0.4), height: 0.35, y: 4.95, colour: DRESSING },
      { type: 'block' as const, outline: rect(11.45, v - 0.3, 11.85, v + 0.3), height: 2, y: 5.3, colour: '#bbb4a5' },
    ]),
    { type: 'wingRoof', outline: rect(-3.6, -24.2, 11.6, 5.9), shape: 'hipped', height: 6 },
    { type: 'wingRoof', outline: rect(-17.3, 5.6, 8.2, 19.2), shape: 'hipped', height: 6.5 },
    { type: 'dormers', at: [uv(11.6, -20), uv(11.6, -13.5), uv(11.6, -7), uv(11.6, -3.4), uv(11.6, 0.2)], width: 1.5, body: 0.9, gable: 0.5, depth: 1.8,
      window: { width: 0.8, height: 0.7, glass: '#56626b' }, colour: '#9fb2a8' },
    { type: 'dormers', at: [uv(-13, 19.2), uv(-5.5, 19.2), uv(1, 19.2), uv(5.5, 19.2), uv(8.2, 12.4)], width: 1.5, body: 0.9, gable: 0.5, depth: 1.8,
      window: { width: 0.8, height: 0.7, glass: '#56626b' }, colour: '#9fb2a8' },
    { type: 'block', outline: rect(5, -13.5, 7, -11.5), height: 5.2, y: 12, colour: '#86a097' },
    { type: 'parapet', parts: [[-7, 7]], height: 0.5 },
  ],
} satisfies BuildingProfile;
