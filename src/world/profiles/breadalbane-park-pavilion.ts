import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const BRICK = '#a97a62';
const CONCRETE = '#b5aea2';
const ROOF = '#6f9c8c';
const SEAM = '#5f8a7b';
const BLOCK = '#9fb2aa';
const at = rotatedPlan(13.7);
const A0 = -1.85, A1 = 1.85, B0 = -2.72, B1 = 2.72;
const inside: LocalXZ = [0, 0];
const side = (a0: number, b0: number, a1: number, b1: number): WallFrame => wallFrame(at(a0, b0), at(a1, b1), inside);
const NORTH = side(A1, B0, A0, B0), EAST = side(A1, B1, A1, B0), SOUTH = side(A0, B1, A1, B1), WEST = side(A0, B0, A0, B1);

const glassBlock = (F: WallFrame, width: number): RoofPart[] => {
  const s = F.length / 2, y0 = 0.75, h = 1.6, n = Math.round(width / 0.35);
  return [
    F.window(s, y0, width, h, '#c3ccc5', BLOCK, { depth: 0.05, bar: 0.05 }),
    ...Array.from({ length: n - 1 }, (_, i) => s - width / 2 + ((i + 1) * width) / n).map((u) => F.slab(u - 0.02, u + 0.02, 0.04, 0.11, y0, h, '#c3ccc5')),
    ...Array.from({ length: 4 }, (_, i) => F.slab(s - width / 2, s + width / 2, 0.04, 0.11, y0 + ((i + 1) * h) / 5 - 0.02, 0.04, '#c3ccc5')),
  ];
};

export default {
  osm: 'w204343531',
  name: 'Breadalbane Park Pavilion',
  style: 'blank', wall: BRICK, roof: ROOF, trim: CONCRETE, glass: BLOCK,
  surface: 'brick', mortar: '#c4a592',
  roofParts: [
    { type: 'wallBands', parts: [inside], bands: [[0, 0.65]], minLength: 1, depth: 0.06, colour: CONCRETE },
    ...glassBlock(NORTH, 1.1), ...glassBlock(EAST, 2.4), ...glassBlock(WEST, 2.4),
    SOUTH.slab(1.3, 2.4, -0.04, 0.06, 0.05, 2.1, '#3d5650'),
    { type: 'gableRoof', outline: [at(A0, B0), at(A1, B0), at(A1, B1), at(A0, B1)], height: 1.4, shape: 'hipped', overhang: 0.6, y: 2.75, colour: ROOF },
    { type: 'block', outline: [at(-0.12, -0.95), at(0.12, -0.95), at(0.12, 0.95), at(-0.12, 0.95)], y: 4.07, height: 0.15, colour: SEAM },
    ...[[NORTH, 0.6], [EAST, 0.6], [SOUTH, 0.6], [WEST, 0.6]].map(([F, o]) => { const f = F as WallFrame, t = o as number; return f.slab(-t, f.length + t, t - 0.08, t + 0.04, 2.2, 0.16, SEAM); }),
  ],
} satisfies BuildingProfile;
