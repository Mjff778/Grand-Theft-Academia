import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const C: LocalXZ = [0.7, 1.15];
const p = (a: number, b: number): LocalXZ => [+(C[0] + a * 0.9607 + b * 0.2753).toFixed(2), +(C[1] - a * 0.2751 + b * 0.961).toFixed(2)];
const A = 11.45;
const B = 19.25;

type Face = 'w' | 's' | 'e' | 'n';
const along = (f: Face, s: number, o: number): LocalXZ =>
  f === 'w' ? p(-A - o, -B + s) : f === 's' ? p(-A + s, B + o) : f === 'e' ? p(A + o, B - s) : p(A - s, -B - o);
const LEN: Record<Face, number> = { w: 2 * B, s: 2 * A, e: 2 * B, n: 2 * A };
const panel = (f: Face, s0: number, s1: number, out: number, from = 0): LocalXZ[] =>
  [along(f, s0, from), along(f, s1, from), along(f, s1, out), along(f, s0, out)];

const METAL = '#a3a5a2';
const CONCRETE = '#b5afa3';
const LOUVRE = '#958d7e';
const SLOT = '#655f54';
const BAY = '#868884';
const DOOR = '#2b4c86';
const TOWER = '#c4c7c4';

const BASE_TOP = 4.3;
const DECK = 10;
const SCREEN = 6;

const slots: RoofPart[] = (['w', 's', 'e', 'n'] as Face[]).flatMap((f) =>
  Array.from({ length: 18 }, (_, i) => ({
    type: 'block' as const, outline: panel(f, -0.05, LEN[f] + 0.05, 0.04, -0.02), y: DECK + 0.3 + i * 0.32, height: 0.08, colour: SLOT,
  })));

const CELLS = [-13, -6.5, 0, 6.5, 13];
const towers: RoofPart[] = CELLS.flatMap((b) => [
  { type: 'block' as const, outline: [p(-6.4, b - 3), p(-0.6, b - 3), p(-0.6, b + 3), p(-6.4, b + 3)], y: DECK, height: 4.2, colour: TOWER },
  { type: 'dome' as const, at: p(-3.5, b), radius: 2.3, drum: 0.9, height: 0.25, y: DECK + 4.2, colour: '#9fa3a2' },
]);

export default {
  osm: 'w22747247',
  name: 'North West Chiller Plant',
  wall: METAL,
  roof: '#7c7c78',
  trim: '#8a8c89',
  glass: '#4a5157',
  surface: 'metal',
  style: 'blank',
  roofParts: [
    { type: 'wallCladding', parts: [[0, 0]], from: BASE_TOP, to: DECK, depth: 0.3, colour: CONCRETE },
    { type: 'parapet', parts: [[0, 0]], height: SCREEN, depth: 0.35, colour: LOUVRE },
    ...slots,
    { type: 'block', outline: panel('w', 2.4, 9.0, 0.05), y: 0, height: 3.0, colour: BAY },
    { type: 'block', outline: panel('w', 7.6, 8.6, 0.08), y: 0, height: 2.2, colour: DOOR },
    { type: 'block', outline: panel('w', 32.4, 37.6, 0.05), y: 0, height: 3.0, colour: BAY },
    { type: 'block', outline: panel('w', 32.6, 33.6, 0.08), y: 0, height: 2.2, colour: DOOR },
    ...[[10.7, 11.3], [17.2, 18.7], [24.5, 25.1], [30.5, 31.1]].map(([s0, s1]) =>
      ({ type: 'block' as const, outline: panel('w', s0!, s1!, 0.12), y: 0, height: BASE_TOP, colour: CONCRETE })),
    { type: 'block', outline: panel('s', 12.9, 14.1, 0.15), y: 0, height: BASE_TOP, colour: '#5d6a4c' },
    { type: 'block', outline: panel('s', 14.2, 15.1, 0.08), y: 0, height: 2.3, colour: DOOR },
    { type: 'block', outline: panel('s', 15.4, 20.8, 0.05), y: 0, height: 3.1, colour: BAY },
    { type: 'block', outline: panel('e', 2.0, 8.0, 0.05), y: 0, height: 3.4, colour: BAY },
    ...towers,
    { type: 'block', outline: [p(1.5, -15), p(7.5, -15), p(7.5, 15), p(1.5, 15)], y: DECK, height: 1.8, colour: '#8d918f' },
  ],
} satisfies BuildingProfile;
