import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const U: [number, number] = [0.304, 0.953];
const NRM: [number, number] = [0.953, -0.304];
const P = (s: number, t: number): LocalXZ => [+(s * U[0] + t * NRM[0]).toFixed(2), +(s * U[1] + t * NRM[1]).toFixed(2)];
const S0 = -27.7;
const INSIDE: LocalXZ = [0, 0];
const face = (a: number, b: number, t: number): WallFrame => wallFrame(P(S0 + a, t), P(S0 + b, t), INSIDE);

const BRICK = '#93503a';
const STONE = '#cfc6b3';
const FRAME = '#8a887b';
const WHITE = '#ecebe6';
const DOOR = '#1e2226';
const SHINGLE = '#3d3e42';
const DECK = '#8f8a7d';
const GLASS = '#2c3338';
const EAVE = 9.0;
const FLOOR = 0.9;
const SILLS = [1.5, 4.45, 7.15];
const HEIGHTS = [1.7, 1.5, 1.35];

function win(F: WallFrame, s: number, y: number, w: number, h: number): RoofPart[] {
  return [
    F.window(s, y, w, h, FRAME, GLASS, { bar: 0.08 }),
    F.slab(s - w / 2 - 0.08, s + w / 2 + 0.08, -0.02, 0.09, y - 0.1, 0.1, STONE),
    F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.02, 0.05, y + h + 0.05, 0.2, STONE),
  ];
}

const door = (F: WallFrame, s: number): RoofPart[] => [
  F.slab(s - 0.47, s + 0.47, -0.03, 0.03, FLOOR, 2.55, FRAME),
  F.slab(s - 0.4, s + 0.4, -0.03, 0.06, FLOOR, 2.1, DOOR),
  F.window(s, FLOOR + 2.15, 0.8, 0.35, FRAME, GLASS, { bar: 0.05 }),
];

const canopy = (F: WallFrame, a: number, b: number, out: number): RoofPart[] => [
  F.slab(a, b, 0, out, 3.35, 0.3, WHITE),
  { type: 'crystal', colour: SHINGLE, corners: [F.at3(a, 0, 3.65), F.at3(b, 0, 3.65), F.at3(b, out, 3.65), F.at3(a, out, 3.65), F.at3(a + 0.4, 0, 3.95), F.at3(b - 0.4, 0, 3.95), F.at3(b - 0.4, 0.3, 3.95), F.at3(a + 0.4, 0.3, 3.95)] },
];
const column = (F: WallFrame, s: number, t: number): RoofPart[] => [
  F.slab(s - 0.2, s + 0.2, t - 0.2, t + 0.2, FLOOR, 0.25, STONE),
  { type: 'crystal', colour: WHITE, corners: [FLOOR + 0.25, 3.35].flatMap((y, k) => { const r = k === 0 ? 0.15 : 0.12; return [F.at3(s - r, t - r, y), F.at3(s + r, t - r, y), F.at3(s + r, t + r, y), F.at3(s - r, t + r, y)]; }) },
];

const planter = (F: WallFrame, a: number, b: number, out: number): RoofPart[] => [
  F.slab(a, b, 0.02, out, 0, 0.85, BRICK),
  F.slab(a - 0.05, b + 0.05, 0.0, out + 0.05, 0.85, 0.1, STONE),
];

function gable(F: WallFrame, a: number, b: number, deep: number): RoofPart[] {
  const w = b - a, g = (a + b) / 2, rise = 3.8, slope = rise / (w / 2);
  const rake = (side: -1 | 1): RoofPart => {
    const foot = g + side * (w / 2 + 0.3), footY = EAVE - 0.3 * slope, apexY = EAVE + rise + 0.12;
    const pts = (t: number) => [F.at3(foot, t, footY), F.at3(g, t, apexY), F.at3(g, t, apexY - 0.35), F.at3(foot, t, footY - 0.35)];
    return { type: 'crystal', colour: WHITE, corners: [...pts(0.28), ...pts(0.36)] };
  };
  return [
    { type: 'gableRoof', outline: F.rect(a, b, -deep, 0), height: rise, ridge: 'long', overhang: 0.3, gable: BRICK, y: EAVE, colour: SHINGLE },
    rake(-1), rake(1),
    ...win(F, g, EAVE + 0.75, 0.75, 1.05),
    ...[-0.6, 0.6].map((d) => F.slab(g + d - 0.1, g + d + 0.1, -0.02, 0.03, EAVE + 0.35, 0.2, '#1c1c1c')),
  ];
}

const parts: RoofPart[] = [];
const RIDGE_T = 0.25;

const GABLED: [number, number, number][] = [[2.5, 7.8, 7.55], [11.4, 17.0, 7.2], [20.5, 26.0, 6.82], [29.5, 34.8, 7.46], [38.4, 43.7, 7.12], [47.6, 53.0, 7.07]];
for (const [a, b, t] of GABLED) {
  const F = face(a, b, t), w = b - a;
  for (const [k, y] of SILLS.entries()) for (const d of [-1.1, 1.1]) parts.push(...win(F, w / 2 + d, y, 0.9, HEIGHTS[k]!));
  parts.push(...planter(F, 0.4, w - 0.4, 1.3), ...gable(F, 0, w, t + RIDGE_T));
}

const SETBACK: [number, number, number][] = [[7.8, 11.4, 6.5], [17.0, 20.5, 5.9], [34.8, 38.4, 6.0], [43.7, 47.6, 6.0]];
for (const [a, b, t] of SETBACK) {
  const F = face(a, b, t), w = b - a, m = w / 2;
  for (const s of [m - 1.0, m, m + 1.0]) parts.push(...door(F, s));
  for (const [k, y] of SILLS.entries()) if (k > 0) for (const d of [-0.8, 0.8]) parts.push(...win(F, m + d, y, 0.75, HEIGHTS[k]!));
  parts.push(...canopy(F, -0.3, w + 0.3, 1.35), ...F.steps(m, w - 0.3, FLOOR, 5, 2.6, STONE));
}
{
  const Fn = face(26.0, 27.2, 5.95), Fs = face(27.2, 29.5, 6.6);
  parts.push(...door(Fn, 0.6), ...door(Fs, 0.7), ...door(Fs, 1.7));
  for (const [k, y] of SILLS.entries()) if (k > 0) parts.push(...win(Fn, 0.55, y, 0.75, HEIGHTS[k]!), ...win(Fs, 1.35, y, 0.75, HEIGHTS[k]!));
  parts.push(Fs.slab(-1.5, 2.6, -0.65, 1.35, 3.35, 0.3, WHITE), ...canopy(Fs, -1.5, 2.6, 1.35).slice(1), ...Fs.steps(0.55, 3.2, FLOOR, 5, 2.6, STONE));
}

{
  const F = face(0, 2.5, 6.92);
  parts.push(...door(F, 0.9), ...win(F, 1.95, SILLS[0]!, 0.6, HEIGHTS[0]!), ...win(F, 1.25, SILLS[1]!, 0.75, HEIGHTS[1]!), ...win(F, 1.25, SILLS[2]!, 0.75, HEIGHTS[2]!));
  parts.push(...canopy(F, 0, 2.5, 1.5), ...column(F, 0.2, 1.3), ...F.steps(0.9, 1.4, FLOOR, 5, 2.4, STONE));
}
{
  const F = face(53.0, 55.3, 5.64);
  parts.push(...door(F, 0.6), ...door(F, 1.6), ...win(F, 1.1, SILLS[1]!, 0.75, HEIGHTS[1]!), ...win(F, 1.1, SILLS[2]!, 0.75, HEIGHTS[2]!));
  parts.push(...canopy(F, -0.3, 2.3, 1.5), ...column(F, 2.1, 1.3), ...F.steps(1.1, 2.0, FLOOR, 5, 2.4, STONE));
}

{
  const B = wallFrame(P(27.2, -6.8), P(-28.0, -6.8), INSIDE);
  const L = B.length;
  for (let k = 0; k < 12; k++) {
    const a = 0.3 + (k * (L - 0.6)) / 12, b = a + (L - 0.6) / 12 - 0.4;
    for (const y of [3.75, 6.5]) parts.push(B.slab(a, b, 0, 1.4, y - 0.2, 0.2, '#9a958a'), B.slab(a, b, 1.34, 1.42, y, 1.05, DECK));
  }
}

parts.push({ type: 'gableRoof', outline: [P(-28.0, -6.8), P(27.6, -6.8), P(27.6, 6.3), P(-28.0, 6.3)], height: 3.9, shape: 'hipped', ridge: 'long', overhang: 0.4, y: EAVE, colour: SHINGLE });

const profile: BuildingProfile = {
  osm: 'w34121863',
  name: '50-84 St. Nicholas Street',
  wall: BRICK,
  roof: SHINGLE,
  trim: WHITE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#c2b6a6',
  facades: [
    { walls: [P(0, -6.8)], window: { shape: 'rect', width: 0.9, height: 1.5, spacing: 2.3, margin: 0.8 }, firstSill: 1.5, floorHeight: 2.85, rows: 3 },
    { walls: [P(-27.85, 0)], window: { shape: 'rect', width: 0.9, height: 1.5, spacing: 4.0, margin: 3.0 }, firstSill: 1.5, floorHeight: 2.85, rows: 3 },
    { walls: [P(27.4, -0.6)], window: { shape: 'rect', width: 0.9, height: 1.5, spacing: 4.0, margin: 3.0 }, firstSill: 1.5, floorHeight: 2.85, rows: 3 },
  ],
  roofParts: parts,
};

export default profile;
