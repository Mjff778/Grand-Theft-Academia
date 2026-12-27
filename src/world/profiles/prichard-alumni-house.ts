import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const U: LocalXZ = [0.962, -0.278];
const V: LocalXZ = [0.278, 0.962];
const at = (u: number, v: number): LocalXZ =>
  [+(u * U[0] + v * V[0]).toFixed(2), +(u * U[1] + v * V[1]).toFixed(2)];
const W = -13.14, E = 15.76, N = -10.05, S = 10.8;
const EAVES = 7.6;
const OUT = 0.9;

const SLATE = '#646b73';
const DORMER = '#d3d4cd';
const GLASS = '#2e353b';

function box(face: 'n' | 's' | 'e' | 'w', s: number, half: number, b0: number, b1: number): LocalXZ[] {
  const p = (along: number, out: number): LocalXZ =>
    face === 'e' ? at(E + out, along) : face === 'w' ? at(W - out, along) : face === 'n' ? at(along, N - out) : at(along, S + out);
  return [p(s - half, b0), p(s + half, b0), p(s + half, b1), p(s - half, b1)];
}
function dormer(face: 'n' | 's' | 'e' | 'w', s: number): RoofPart[] {
  return [
    { type: 'block', outline: box(face, s, 0.8, -0.8, OUT + 0.1), height: 2, y: EAVES + 0.5, colour: DORMER },
    { type: 'wingRoof', outline: box(face, s, 0.85, -0.8, OUT + 0.2), shape: 'gabled', height: 0.7, ridge: 'long', y: EAVES + 2.5 },
    { type: 'block', outline: box(face, s, 0.45, OUT + 0.1, OUT + 0.16), height: 1.2, y: EAVES + 0.9, colour: GLASS },
  ];
}
const DOOR: LocalXZ = [14.85, -5.25];
const DOOR_V = -0.92;

export default {
  osm: 'w20173368',
  name: 'J. Robert S. Prichard Alumni House',
  wall: '#b0a38a',
  roof: SLATE,
  trim: '#e9e7e0',
  glass: GLASS,
  facades: [
    { sides: ['e', 'w'], window: { shape: 'rect', width: 1.9, height: 2.6, spacing: 3.4, margin: 1.4 }, firstSill: 1.4, floorHeight: 3.9, rows: 1 },
    { sides: ['n', 's'], window: { shape: 'rect', width: 1.9, height: 2.6, spacing: 4, margin: 1.4 }, firstSill: 1.4, floorHeight: 3.9, rows: 1 },
    { sides: ['e', 'w'], window: { shape: 'rect', width: 1.3, height: 1.9, spacing: 3.4, margin: 1.4 }, firstSill: 5.1, floorHeight: 3, rows: 1, add: true },
    { sides: ['n', 's'], window: { shape: 'rect', width: 1.3, height: 1.9, spacing: 4, margin: 1.4 }, firstSill: 5.1, floorHeight: 3, rows: 1, add: true },
  ],
  doors: [{ wall: DOOR, width: 2.6, height: 3.2, shape: 'rect' }],
  roofParts: [
    { type: 'mansard', outline: [at(W - OUT, N - OUT), at(E + OUT, N - OUT), at(E + OUT, 8.2), at(12.8, S + OUT), at(W - OUT, S + OUT)], height: 4.1, inset: 1.5, y: EAVES },
    { type: 'block', outline: box('e', DOOR_V, 1.8, 0, 1.6), height: 0.15, y: 3.6, colour: '#a9bcc2' },
    ...[-3.4, 0, 3.4].flatMap((d) => dormer('e', DOOR_V + d)),
    ...[-9.6, -5.6, -1.6, 2.4, 6.4, 10.4].flatMap((u) => dormer('s', u)),
    ...[-9.6, -5.6, -1.6, 2.4, 6.4, 10.4].flatMap((u) => dormer('n', u)),
    ...[-7.2, -3.6, 0, 3.6, 7.2].flatMap((v) => dormer('w', v + 0.38)),
  ],
} satisfies BuildingProfile;
