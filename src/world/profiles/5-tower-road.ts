import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const C = Math.cos(-16 * Math.PI / 180);
const S = Math.sin(-16 * Math.PI / 180);
const uv = (u: number, v: number): LocalXZ => [+(u * C - v * S).toFixed(2), +(u * S + v * C).toFixed(2)];
const rect = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

export default {
  osm: 'w27944824',
  name: '5 Tower Road',
  wall: '#b1a996',
  roof: '#5d6164',
  trim: '#d0c8b6',
  glass: '#2c3236',
  facades: [
    { window: { shape: 'rect', width: 1.3, height: 1.5, spacing: 4.2 }, firstSill: 1, floorHeight: 3, rows: 1 },
    { window: { shape: 'rect', width: 1.9, height: 3.6, spacing: 4.2 }, firstSill: 4.6, floorHeight: 4, rows: 1, add: true },
    { walls: [uv(-7, 11)], window: { shape: 'pointed', width: 3.4, height: 6, spacing: 8 }, firstSill: 3.4, floorHeight: 7, rows: 1 },
  ],
  roofParts: [
    { type: 'gableRoof', outline: rect(-13, -10.6, -1.2, 11), height: 5.5 },
    { type: 'gableRoof', outline: rect(-1.2, -7.4, 16.6, 6.8), height: 5.5 },
  ],
} satisfies BuildingProfile;
