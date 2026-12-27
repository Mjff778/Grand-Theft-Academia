import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#a5583d';
const STONE = '#cdbf9f';
const BLACK = '#2b2b2d';
const GREY = '#8a8e92';
const GREEN = '#8a9e62';
const SLATE = '#5a5e63';
const GLASS = '#2a3034';
const WHITE = '#e6e3dc';
const IRON = '#1c1c1c';

const F = wallFrame([-12.1, 14.8], [17.2, 5.4], [0, 5]);
const W = F.length / 5;

interface House { name: string; bay: 'left' | 'right'; paint: string; door: string; double?: boolean }
const HOUSES: House[] = [
  { name: '14', bay: 'left', paint: BLACK, door: '#b8322c', double: true },
  { name: '12', bay: 'right', paint: BLACK, door: '#b8322c' },
  { name: '10', bay: 'left', paint: GREY, door: '#a9c1d6', double: true },
  { name: '8', bay: 'right', paint: BLACK, door: '#1c1c1c' },
  { name: '6', bay: 'left', paint: GREEN, door: '#222222' },
];

const FLOOR = 1.4;
const EAVE = 8.8;
const UP = { sill: 5.5, height: 1.8 };

function house(h: House, k: number): RoofPart[] {
  const s0 = k * W;
  const bay = h.bay === 'left' ? s0 + 1.95 : s0 + W - 1.95;
  const door = h.bay === 'left' ? s0 + W - 1.0 : s0 + 1.0;
  const parts: RoofPart[] = [];
  parts.push({
    type: 'crystal', colour: BRICK, glass: GLASS,
    corners: [0, 4.6].flatMap((y) => [F.at3(bay - 1.4, 0, y), F.at3(bay + 1.4, 0, y), F.at3(bay + 0.85, 0.75, y), F.at3(bay - 0.85, 0.75, y)]),
    bands: [
      { from: F.at3(bay, 0.75, 1.95), to: F.at3(bay, 0.75, 4.15), width: 1.1 },
      { from: F.at3(bay - 1.12, 0.37, 1.95), to: F.at3(bay - 1.12, 0.37, 4.15), width: 0.45 },
      { from: F.at3(bay + 1.12, 0.37, 1.95), to: F.at3(bay + 1.12, 0.37, 4.15), width: 0.45 },
      { from: F.at3(bay, 0.75, 0.35), to: F.at3(bay, 0.75, 0.95), width: 1.0 },
    ],
  });
  parts.push({
    type: 'crystal', colour: h.paint,
    corners: [F.at3(bay - 1.55, 0, 4.6), F.at3(bay + 1.55, 0, 4.6), F.at3(bay + 0.95, 0.9, 4.6), F.at3(bay - 0.95, 0.9, 4.6),
      F.at3(bay - 1.2, 0, 5.3), F.at3(bay + 1.2, 0, 5.3), F.at3(bay + 0.75, 0.3, 5.3), F.at3(bay - 0.75, 0.3, 5.3)],
  });
  parts.push(F.slab(bay - 0.95, bay + 0.95, 0.72, 0.8, 1.45, 0.12, STONE));
  parts.push(F.slab(bay - 1.0, bay + 1.0, 0.26, 0.34, 5.3, 0.55, IRON));
  parts.push(...F.steps(door, 1.6, FLOOR, 7, 2.0, '#9a948a'));
  parts.push(F.slab(door - (h.double ? 0.6 : 0.5), door + (h.double ? 0.6 : 0.5), -0.03, 0.05, FLOOR, 2.4, h.door));
  parts.push(F.window(door, FLOOR + 2.45, h.double ? 1.2 : 1.0, 0.5, '#d8d4cc', GLASS, { bar: 0.06 }));
  parts.push(F.slab(door - 0.85, door - 0.68, -0.02, 0.12, FLOOR, 3.05, STONE));
  parts.push(F.slab(door + 0.68, door + 0.85, -0.02, 0.12, FLOOR, 3.05, STONE));
  parts.push(F.slab(door - 1.0, door + 1.0, -0.02, 0.18, FLOOR + 3.05, 0.35, STONE));
  for (const [s, w] of [[bay - 0.6, 0.75], [bay + 0.6, 0.75], [door, 0.85]] as const) {
    parts.push(F.window(s, UP.sill, w, UP.height, WHITE, GLASS));
    parts.push(F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.02, 0.12, UP.sill + UP.height + 0.05, 0.3, STONE));
    parts.push(F.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.02, 0.12, UP.sill - 0.12, 0.12, STONE));
  }
  parts.push(F.slab(s0, s0 + W, -0.02, 0.06, 7.85, 0.6, h.paint));
  parts.push(F.slab(s0 - 0.01, s0 + W + 0.01, -0.02, 0.4, EAVE - 0.35, 0.35, h.paint));
  parts.push(...[0.3, W / 2, W - 0.3].map((d) => F.slab(s0 + d - 0.12, s0 + d + 0.12, 0.06, 0.35, 7.95, 0.5, h.paint)));
  parts.push({ type: 'dormers', at: [F.at(bay, 0)], width: 1.7, body: 1.8, gable: 0.6, depth: 2.0, colour: h.paint, window: { width: 1.1, height: 1.25, glass: GLASS } });
  parts.push({ type: 'dormers', at: [F.at(door, 0)], width: 1.15, body: 1.8, gable: 0.6, depth: 2.0, colour: h.paint, window: { width: 0.6, height: 1.25, glass: GLASS } });
  return parts;
}

export default {
  osm: 'w103954459',
  name: '6-14 St. Joseph Street',
  wall: BRICK,
  roof: SLATE,
  trim: WHITE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#c9b9a2',
  facades: [
    { walls: [[-13.6, 10.0]], window: { shape: 'rect', width: 0.85, height: 1.9, spacing: 3.6, margin: 1.6 }, firstSill: 2.0, floorHeight: 3.8, rows: 2 },
    { walls: [[15.7, 0.6]], window: { shape: 'rect', width: 0.85, height: 1.6, spacing: 3.6, margin: 2.0 }, firstSill: 2.0, floorHeight: 3.6, rows: 2 },
    { walls: [[12.5, -9.2], [-16.3, -1.0], [-12.3, -6.85], [-1.2, -10.1], [5.4, -19.3]], window: { shape: 'rect', width: 0.8, height: 1.4, spacing: 3.0, margin: 1.2 }, firstSill: 1.2, floorHeight: 3.0, rows: 2 },
  ],
  roofParts: [
    ...HOUSES.flatMap((h, k) => house(h, k)),
    { type: 'mansard', outline: [[-15.12, 5.27], [14.14, -4.12], [17.2, 5.4], [-12.1, 14.8]], height: 3.0, inset: 1.1, y: EAVE },
    ...[1, 2, 3, 4].map((k) => F.slab(k * W - 0.4, k * W + 0.4, -9.0, -8.2, EAVE, 3.9, BRICK)),
    F.slab(4 * W + W - 1.75, 4 * W + W - 0.25, 0, 1.9, FLOOR + 2.5, 1.0, '#8fa88a'),
  ],
} satisfies BuildingProfile;
