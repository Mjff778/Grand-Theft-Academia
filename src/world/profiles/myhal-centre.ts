import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';

const GROUND: LocalXZ = [7, 22.5];
const MAIN: LocalXZ = [-20, 4];
const TOP: LocalXZ = [0, 0];

const BRICK = '#d6c38f';
const FIN = '#e6e4dc';
const GLASS = '#3f5163';

const U: LocalXZ = [0.9596, -0.2831];
const V: LocalXZ = [0.2831, 0.9596];
const C: LocalXZ = [-0.15, -1.1];
const at = (s: number, t: number): LocalXZ => [C[0] + s * U[0] + t * V[0], C[1] + s * U[1] + t * V[1]];
function rect(s: number, t: number, w: number, d: number): LocalXZ[] {
  const a = w / 2, b = d / 2;
  return [at(s - a, t - b), at(s + a, t - b), at(s + a, t + b), at(s - a, t + b)];
}

const FRAMES = {
  type: 'windowHoods', width: 1.6, height: 4.6, depth: 0.45, opening: 1.15, sill: 0.3,
  spacing: 1.6, firstSill: 6, floorHeight: 4.6, rows: 7, colour: FIN,
} as const;

const PANEL_ROWS = [-15.5, -12, -8.5, -5, -1.5, 2, 5.5, 9, 12.5, 16];
const PANELS = PANEL_ROWS.flatMap((t) => [rect(-12, t, 9, 2), rect(12, t, 9, 2)]);
const SKYLIGHTS = [-5, 0.5, 6].flatMap((t) => [rect(-2.4, t, 1.6, 1.6), rect(2.4, t, 1.6, 1.6)]);
const COLLECTORS = [
  ...[-15, -9, 9, 15].map((s) => rect(s, -17.6, 2.4, 1.2)),
  ...[-12, -6, 0, 6, 12].map((t) => rect(17.4, t, 1.2, 2.4)),
];

export default {
  osm: 'w403302492',
  name: 'Myhal Centre for Engineering Innovation and Entrepreneurship',
  wall: BRICK,
  roof: '#d6d6d2',
  trim: '#2b2f33',
  glass: '#4b5e6e',
  style: 'blank',
  facades: [
    { parts: [GROUND, MAIN], window: { shape: 'rect', width: 2.9, height: 4.4, spacing: 3.2 }, firstSill: 0.3, floorHeight: 6, rows: 1 },
  ],
  wallColours: [
    { parts: [GROUND], colour: '#30363b' },
    { parts: [TOP], colour: '#9a9fa8' },
  ],
  doors: [
    { wall: [19.7, 19.65], width: 2.6, height: 3.4, shape: 'rect' },
  ],
  roofParts: [
    { ...FRAMES, parts: [MAIN], sides: ['s', 'e', 'w'], spacing: 3.2, margin: 0.5, glass: BRICK },
    { ...FRAMES, parts: [MAIN], sides: ['s', 'e', 'w'], spacing: 3.2, margin: 2.1, glass: GLASS },
    { ...FRAMES, parts: [MAIN], sides: ['n'], opening: 1.36, sill: 0.25, depth: 0.3, glass: GLASS },
    { type: 'cornice', parts: [GROUND], height: 0.9, overhang: 0.15, colour: '#3a3f44' },
    { type: 'cornice', parts: [MAIN], height: 0.6, overhang: 0.3, colour: FIN },
    { type: 'balustrade', parts: [MAIN], height: 1.1, colour: '#e8e8e4' },
    { type: 'wallRibs', parts: [TOP], width: 0.06, depth: 0.04, spacing: 1.5, minLength: 5, colour: '#7d828b' },
    {
      type: 'block', y: 39.1, height: 0.5, colour: '#5d7182',
      outline: [[-27.05, -15.49], [14.49, -27.75], [12.2, -24], [0.1, -20.4], [2.2, -13.2], [-8.7, -10], [-10.8, -17.2], [-22.9, -13.7]],
    },
    ...PANELS.map((outline) => ({ type: 'block' as const, outline, height: 0.4, colour: '#2f3b57' })),
    ...SKYLIGHTS.map((outline) => ({ type: 'block' as const, outline, height: 0.6, colour: '#8fa6b8' })),
    ...COLLECTORS.map((outline) => ({ type: 'block' as const, outline, height: 1, colour: '#c9ccd0' })),
    { type: 'block', outline: rect(-2, -8, 4, 4), height: 2.2, colour: '#bfc1c2' },
  ],
} satisfies BuildingProfile;
