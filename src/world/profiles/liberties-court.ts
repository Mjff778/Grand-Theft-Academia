import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { gridWindow } from './kit/facade-pieces.ts';
import { nearOnly } from './kit/near-only.ts';
import { packGrid } from './kit/pack-grid.ts';
import type { Face } from './kit/stonework.ts';


const STONE = '#bcb2a0', COPING = '#cbc3b3', JOINT = '#a1988a', RAIL = '#8e928f', SASH = '#5a615e', GLASS = '#4a585e', METAL = '#8f9593', DOOR = '#3f5f54';
const { at, wall } = packGrid(16.5, [929.631, 420.3764]);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const IN = [5, 0] as const, DECK = 4.4;

const CORNERS: [number, number][] = [[-11, -26.2], [-6.8, -26.2], [-0.3, -19.9], [-0.3, -12], [28.5, -12.2], [35.4, -6.1], [35.2, 10.7], [30.6, 15]];
const WALLS: Face[] = CORNERS.slice(1).map((b, i) => wall(b, CORNERS[i]!, IN));
const terrace: RoofPart[] = WALLS.flatMap((F) => [
  F.slab(-0.1, F.length + 0.1, -0.35, 0.12, DECK - 0.25, 0.4, COPING),
  ...nearOnly([
    ...[0.5, 1.15, 1.8, 2.45, 3.1, 3.75].map((y) => F.slab(0, F.length, -0.1, 0.03, y, 0.05, JOINT)),
    F.slab(0, F.length, -0.2, -0.14, 5.5, 0.06, RAIL), F.slab(0, F.length, -0.2, -0.14, 5.0, 0.04, RAIL),
    ...range(Math.max(2, Math.round(F.length / 1.5)) + 1).map((i, _, all) => { const s = (i * F.length) / (all.length - 1); return F.slab(s - 0.03, s + 0.03, -0.2, -0.14, 4.5, 1.05, RAIL); }),
  ]),
]);
const EAST = WALLS[5]!;
const doors: RoofPart[] = [
  EAST.slab(2.2, 3.3, -0.05, 0.07, 0, 2.3, '#26292a'), EAST.slab(3.5, 4.6, -0.05, 0.07, 0, 2.3, '#26292a'), EAST.slab(5.6, 7.2, -0.05, 0.07, 0, 2.4, DOOR),
  ...nearOnly([2.75, 4.05, 6.4].map((s) => EAST.slab(s - 0.15, s + 0.15, 0, 0.22, 2.7, 0.18, '#d8d2bd'))),
  ...gridWindow(WALLS[3]!, 24, 1.6, 2.2, 1.2, 2, 1, SASH, GLASS),
];

const P: [number, number][] = [[-13.6, -24.4], [-8, -24.4], [-2.4, -18.8], [-2.4, -9.6], [-13.6, -9.6]];
const glazing: RoofPart[] = P.slice(1).map((b, i) => wall(b, P[i]!, [-9, -15])).slice(0, 4).flatMap((F) => {
  const n = Math.max(2, Math.round(F.length / 1.5)), w = F.length / n;
  return [
    { ...F.solid([[0, DECK], [F.length, DECK], [F.length, 7.5], [0, 7.5]], -0.08, 0.06, SASH), glass: GLASS, bands: range(n).map((k) => ({ from: F.at3((k + 0.5) * w, 0.06, 5.1), to: F.at3((k + 0.5) * w, 0.06, 7.3), width: w - 0.14 })) },
    F.slab(0, F.length, -0.08, 0.14, DECK, 0.6, STONE),
    ...nearOnly([F.slab(0, F.length, 0, 0.14, 6.5, 0.07, SASH)]),
  ];
});
const eave = (a: number, b: number): readonly [number, number, number] => { const p = at(a, b); return [p[0], 7.55, p[1]]; };
const ridge = (a: number, b: number): readonly [number, number, number] => { const p = at(a, b); return [p[0], 10, p[1]]; };
const roof: RoofPart[] = [
  { type: 'crystal', colour: METAL, corners: [eave(-14.5, -25.3), eave(-7.6, -25.3), eave(-1.5, -19.2), eave(-1.5, -8.7), eave(-14.5, -8.7), ridge(-8.4, -19.4), ridge(-8, -14.4)] },
  ...nearOnly(range(9).map((i): RoofPart => {
    const b = -18.6 + i * 1.15, r = ridge(-8 - 0.4 * Math.min(1, Math.max(0, (-14.4 - b) / 5)), Math.min(-14.4, b)), e = eave(-1.5, b);
    return { type: 'crystal', colour: '#a5aaa8', corners: [-0.04, 0.04].flatMap((d) => [[e[0], e[1], e[2] + d], [e[0], e[1] + 0.12, e[2] + d], [r[0], r[1], r[2] + d], [r[0], r[1] + 0.1, r[2] + d]] as [number, number, number][]) };
  })),
];
const bed = (a0: number, b0: number, a1: number, b1: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y: DECK, height, colour });
const beds: RoofPart[] = [bed(2, -7, 12, -3, 0.6, STONE), bed(2.3, -6.7, 11.7, -3.3, 1.3, '#55683f'), bed(18, -7, 30, -3, 0.6, STONE), bed(18.3, -6.7, 29.7, -3.3, 1.3, '#55683f'), bed(-22, 2, -6, 7, 0.6, STONE), bed(-21.7, 2.3, -6.3, 6.7, 1.4, '#5d6f45'), bed(8, 4, 24, 7, 0.6, STONE), bed(8.3, 4.3, 23.7, 6.7, 1.2, '#5d6f45')];

export default {
  osm: 'w979739841',
  name: 'The Liberties Court',
  style: 'blank', wall: STONE, roof: '#a09c92', trim: SASH, glass: GLASS, surface: 'stone', mortar: JOINT,
  roofParts: [...terrace, ...doors, ...glazing, ...roof, ...beds],
} satisfies BuildingProfile;
