import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const I = wallFrame([-10.61, 11.97], [15.89, 3.97], [0, 0]);
const N = wallFrame([-14.91, -1.93], [-10.61, 11.97], [0, 0]);

const BRICK = '#9c5236';
const PAIR = '#a3593a';
const RUBBLE = '#8e877c';
const WHITE = '#dcdad3';
const TRIM = '#ecebe6';
const DARK = '#3a3f46';
const SLATE = '#44464b';
const ROOF = '#3e3c3b';
const CEDAR = '#6e5844';
const TOWER = '#a57a6a';
const STUCCO = '#b6b3ab';
const GREEN = '#4d5b49';
const WOOD = '#6a4a32';
const GLASS = '#2c3338';
const DEEP = '#1f1d1b';
const EAVE = 7.6;
const FLOOR = 1.4;

const r2 = (n: number) => +n.toFixed(2);

function arch(F: WallFrame, s: number, w: number, y: number, ring: string, fill: string): RoofPart[] {
  const r = w / 2, k = 7, out: RoofPart[] = [];
  const pt = (rad: number, a: number, t: number): CrystalPoint => F.at3(r2(s - rad * Math.cos(a)), t, r2(y + rad * Math.sin(a)));
  for (let i = 0; i < k; i++) {
    const a0 = (Math.PI * i) / k, a1 = (Math.PI * (i + 1)) / k;
    out.push({ type: 'crystal', colour: ring, corners: [0, 0.07].flatMap((t) => [pt(r, a0, t), pt(r, a1, t), pt(r + 0.24, a1, t), pt(r + 0.24, a0, t)]) });
  }
  out.push({ type: 'crystal', colour: fill, corners: [-0.02, 0.045].flatMap((t) => Array.from({ length: 9 }, (_, i) => pt(r, (Math.PI * i) / 8, t))) });
  return out;
}

function oriel(F: WallFrame, s: number, y0: number, y1: number, outer: number, front: number, out: number, trim: string, corbel: number): RoofPart[] {
  const ring = (y: number, grow = 0) => [F.at3(s - outer - grow, 0, y), F.at3(s + outer + grow, 0, y), F.at3(s + front + grow, out + grow, y), F.at3(s - front - grow, out + grow, y)];
  const side = (outer - front) / 2, mid = (outer + front) / 2;
  return [
    {
      type: 'crystal', colour: trim, glass: GLASS, corners: [...ring(y0 + 0.5), ...ring(y1)],
      bands: [
        { from: F.at3(s, out, y0 + 0.65), to: F.at3(s, out, y1 - 0.3), width: r2(2 * front - 0.3) },
        ...[-1, 1].map((d) => ({ from: F.at3(s + d * mid, out / 2, y0 + 0.65), to: F.at3(s + d * mid, out / 2, y1 - 0.3), width: r2(Math.max(0.3, Math.hypot(side, out) - 0.25)) })),
      ],
    },
    { type: 'crystal', colour: trim, corners: [...ring(y0 + 0.5), F.at3(s - outer, 0, y0 - corbel), F.at3(s + outer, 0, y0 - corbel), F.at3(s + front - 0.2, 0.1, y0 - corbel), F.at3(s - front + 0.2, 0.1, y0 - corbel)] },
    { type: 'crystal', colour: trim, corners: [...ring(y1, 0.08), ...ring(y1 + 0.25, 0.08)] },
  ];
}

function dormer(F: WallFrame, s: number, w: number, deep: number, height: number, rise: number, cheek: string, roof: string, win: number): RoofPart[] {
  return [
    F.slab(s - w / 2, s + w / 2, -deep, -0.25, EAVE, height, cheek),
    F.slab(s - win / 2 - 0.08, s + win / 2 + 0.08, -0.3, -0.18, EAVE + 0.35, height - 0.6, TRIM),
    F.slab(s - win / 2, s + win / 2, -0.28, -0.15, EAVE + 0.43, height - 0.76, GLASS),
    { type: 'gableRoof', outline: F.rect(s - w / 2, s + w / 2, -deep, -0.25), height: rise, ridge: 'long', overhang: 0.2, gable: cheek, y: EAVE + height, colour: roof },
  ];
}

const sash = (F: WallFrame, s: number, y: number, w: number, h: number): RoofPart[] =>
  [F.window(s, y, w, h, TRIM, GLASS), F.slab(s - w / 2 - 0.08, s + w / 2 + 0.08, -0.02, 0.1, y - 0.12, 0.12, '#c8c2b4')];

const corner: RoofPart[] = [
  I.slab(0, 9.4, -0.02, 0.06, 0, FLOOR, RUBBLE),
  ...[1.9, 7.5].map((s) => I.window(s, 0.25, 1.3, 0.85, '#2a2a2a', GLASS)),
  ...[1.9, 7.5].flatMap((s) => [I.window(s, 2.2, 1.3, 1.2, TRIM, GLASS), ...arch(I, s, 1.3, 3.4, '#8a4630', GLASS), I.slab(s - 0.75, s + 0.75, -0.02, 0.12, 2.08, 0.12, '#c8c2b4')]),
  I.slab(3.7, 5.7, -0.02, 0.03, FLOOR, 3.3 - FLOOR, DEEP), ...arch(I, 4.7, 2.0, 3.3, '#8a4630', DEEP),
  I.slab(4.25, 5.15, -0.01, 0.04, FLOOR, 1.85, '#4a3a2c'),
  ...I.steps(4.7, 2.0, FLOOR, 8, 2.6, WOOD),
  ...[3.0, 6.9].flatMap((s) => oriel(I, s, 4.75, 7.0, 1.05, 0.65, 0.6, DARK, 0.35)),
  ...[3.0, 6.9].flatMap((s) => dormer(I, s, 2.2, 3.0, 2.0, 1.1, CEDAR, SLATE, 1.3)),
  I.slab(0, 9.4, -0.02, 0.18, EAVE - 0.3, 0.3, '#5a4a3e'),
  { type: 'gableRoof', outline: I.rect(0, 9.4, -7.7, 0), height: 4.6, ridge: 'long', overhang: 0.3, gable: BRICK, y: EAVE, colour: ROOF },
];

const side: RoofPart[] = [
  N.slab(4.0, 14.55, -0.02, 0.06, 0, 1.2, RUBBLE),
  ...[6.3, 9.3, 12.3].flatMap((s) => [
    N.window(s, 0.25, 1.7, 0.85, '#2a2a2a', GLASS),
    ...sash(N, s, 2.1, 1.9, 1.6), N.slab(s - 1.05, s + 1.05, -0.02, 0.06, 3.7, 0.25, '#8a4630'),
    ...sash(N, s, 4.9, 1.6, 1.5), N.slab(s - 0.9, s + 0.9, -0.02, 0.06, 6.4, 0.25, '#8a4630'),
  ]),
  ...sash(N, 5.25, 7.9, 1.1, 1.3),
  ...sash(N, 9.3, 7.9, 1.3, 1.3),
  ...sash(N, 12.3, 7.9, 0.9, 1.0),
  N.slab(0, 4.0, -0.03, 0.03, 0, 8.3, STUCCO),
  ...[[0.3, 1.0], [2.0, 1.5], [4.6, 1.4]].flatMap(([y, h]) => [N.window(2.0, y!, 1.6, h!, '#2a2a2a', GLASS), N.slab(1.1, 2.9, -0.02, 0.08, y! + h!, 0.2, '#8a4630')]),
  N.slab(-0.3, 4.6, -0.03, 0.7, 8.3, 2.8, GREEN),
  N.window(2.0, 8.8, 1.8, 1.3, '#2a2a2a', GLASS, { depth: 0.75 }),
];

const white: RoofPart[] = [
  I.slab(9.4, 16.3, -0.02, 0.06, 0, 1.0, RUBBLE),
  I.slab(9.4, 16.3, -0.04, 0.03, 1.0, EAVE - 1.0, WHITE),
  I.window(11.8, 1.9, 1.6, 1.2, TRIM, GLASS), ...arch(I, 11.8, 1.6, 3.1, '#d2d0c8', GLASS),
  I.slab(13.85, 15.35, -0.02, 0.045, FLOOR, 3.1 - FLOOR, DEEP), ...arch(I, 14.6, 1.5, 3.1, '#d2d0c8', DEEP),
  I.slab(14.2, 15.0, -0.01, 0.055, FLOOR, 1.65, '#3e4a58'),
  ...I.steps(14.6, 1.3, FLOOR, 7, 2.2, '#b8b2a6'),
  ...oriel(I, 13.3, 4.7, 6.9, 1.15, 0.7, 0.6, TRIM, 0.35),
  I.slab(9.4, 16.3, -0.02, 0.22, EAVE - 0.35, 0.35, TRIM),
  I.slab(11.7, 15.0, -3.3, 0, EAVE, 2.8, TOWER),
  I.window(13.35, 8.25, 1.0, 1.4, TRIM, GLASS),
  I.slab(11.6, 15.1, -3.4, 0.1, EAVE + 2.8, 0.2, TRIM),
  { type: 'gableRoof', outline: I.rect(11.7, 15.0, -3.3, 0), shape: 'hipped', height: 3.2, overhang: 0.2, y: EAVE + 3.0, colour: SLATE },
  { type: 'mansard', outline: I.rect(9.4, 16.3, -9, 0), height: 3.6, inset: 1.5, y: EAVE, colour: SLATE },
];

const pair: RoofPart[] = [
  I.slab(16.3, 27.68, -0.02, 0.06, 0, 1.0, RUBBLE),
  ...[18.1, 26.1].map((s) => I.window(s, 0.25, 1.2, 0.65, '#2a2a2a', GLASS)),
  ...[[18.1, 2.0], [26.1, 1.5]].flatMap(([s, w]) => [I.window(s!, 1.9, w!, 1.1, '#2a2a2a', GLASS), ...arch(I, s!, w!, 3.0, '#8a4630', GLASS), I.slab(s! - w! / 2 - 0.1, s! + w! / 2 + 0.1, -0.02, 0.12, 1.78, 0.12, '#c8c2b4')]),
  ...[21.0, 23.0].flatMap((s) => [I.slab(s - 0.75, s + 0.75, -0.02, 0.03, FLOOR, 3.1 - FLOOR, DEEP), ...arch(I, s, 1.5, 3.1, '#8a4630', DEEP)]),
  I.slab(20.6, 21.4, -0.01, 0.04, FLOOR, 1.65, '#6b4a30'), I.slab(22.6, 23.4, -0.01, 0.04, FLOOR, 1.65, '#d8d6d0'),
  ...[21.0, 23.0].flatMap((s) => I.steps(s, 1.3, FLOOR, 7, 2.2, '#9a948a')),
  ...[19.7, 24.3].flatMap((s) => oriel(I, s, 4.75, 7.0, 1.3, 0.85, 0.7, DARK, 0.35)),
  I.slab(16.3, 27.68, -0.02, 0.15, EAVE - 0.3, 0.3, '#7a3e2a'),
  ...[19.7, 24.3].flatMap((s) => dormer(I, s, 2.2, 2.8, 2.2, 1.4, SLATE, SLATE, 1.1)),
  { type: 'mansard', outline: I.rect(16.3, 27.68, -9, 0), height: 3.6, inset: 1.6, y: EAVE, colour: SLATE },
  I.slab(21.7, 22.3, -6.0, -5.2, EAVE + 3.6, 1.2, PAIR),
];

const profile: BuildingProfile = {
  osm: 'w103954351',
  name: '6-12 Irwin Avenue',
  wall: BRICK,
  roof: '#3a3a3c',
  trim: TRIM,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#c4b8a8',
  wallColours: [
    { parts: [[10, 2], [10, -5]], colour: PAIR },
  ],
  facades: [
    { sides: ['n', 'e'], window: { shape: 'rect', width: 1.0, height: 1.5, spacing: 3.0, margin: 1.0 }, firstSill: 1.3, floorHeight: 3.1, minLength: 3 },
  ],
  roofParts: [...corner, ...side, ...white, ...pair],
};

export default profile;
