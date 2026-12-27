import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { gridWindow, railing } from './kit/facade-pieces.ts';
import { atCorner as at, planWall, POOL as P } from './kit/charles-corner-plan.ts';
import { nearOnly } from './kit/near-only.ts';


const CONCRETE = '#cfcdc6';
const SHADE = '#b4b1a9', FRAME = '#e2e1dc', PANE = '#5f7078', SKY = '#7795a5', FROST = '#c3cccc', IRON = '#34383b', BRICK = '#8e6450';
const [a0, a1, b0, b1] = [-8.8, 6.4, -10.4, -1];
const N = planWall(at, 'n', b0, a0, a1), S = planWall(at, 's', b1, a0, a1), W = planWall(at, 'w', a0, b0, b1), E = planWall(at, 'e', a1, b0, b1);
const deckS = planWall(at, 's', 8.6, -12, 7), deckW = planWall(at, 'w', -12, -0.6, 8.6), deckE = planWall(at, 'e', 7, -0.6, 8.6);
const up = (a: number, b: number, y: number) => { const p = at(a, b); return [p[0], y, p[1]] as const; };

const RIDGE = -4.4, TOP = 10.6, EAVE = P.house.top;
const north: RoofPart = { type: 'crystal', colour: FROST, corners: [a0, a1].flatMap((a) => [up(a, b0, EAVE), up(a, RIDGE, EAVE), up(a, RIDGE, TOP)]) };
const south: RoofPart = { type: 'crystal', colour: SKY, corners: [a0, a1].flatMap((a) => [up(a, RIDGE, EAVE), up(a, b1, EAVE), up(a, RIDGE, TOP)]) };
const rafters = Array.from({ length: 9 }, (_, i) => a0 + 0.06 + (i * (a1 - a0 - 0.12)) / 8).flatMap((a): RoofPart[] => ([[b0, EAVE, RIDGE, TOP], [b1, EAVE, RIDGE, TOP]] as const).map(([b, y, c, z]) => (
  { type: 'crystal', colour: FRAME, corners: [a - 0.05, a + 0.05].flatMap((x) => [up(x, b, y), up(x, c, z), up(x, b, y + 0.09), up(x, c, z + 0.09)]) })));

const COLUMNS: LocalXZ[] = [-5.5, -1, 4.4].flatMap((a) => [[a, 7.4], [a, 1.2], [a, -8.6]] as LocalXZ[]);
const column = ([a, b]: LocalXZ): RoofPart => ({ type: 'block', outline: Array.from({ length: 8 }, (_, i) => at(a + 0.32 * Math.cos((i * Math.PI) / 4), b + 0.32 * Math.sin((i * Math.PI) / 4))), y: 0, height: b < -1 ? P.house.clear : P.deck.clear, colour: CONCRETE });

export default {
  osm: 'w108249738',
  name: 'Charles Street West Pool',
  style: 'blank', wall: CONCRETE, roof: '#a9a69e', trim: FRAME, glass: PANE, surface: 'none',
  roofParts: [
    north, south, ...COLUMNS.map(column),
    ...nearOnly([
      ...gridWindow(N.F, N.F.length / 2, 5.5, N.F.length - 0.3, 2.45, 10, 1, FRAME, PANE), ...gridWindow(S.F, S.F.length / 2, 6.45, S.F.length - 0.4, 2.2, 8, 1, FRAME, PANE),
      ...gridWindow(W.F, W.F.length / 2, 5.5, 8.6, 2.45, 5, 1, FRAME, PANE), ...gridWindow(E.F, E.F.length / 2, 5.5, 8.6, 2.45, 5, 1, FRAME, PANE),
      ...rafters, N.F.slab(-0.04, N.F.length + 0.04, -0.2, 0.16, 8.1, 0.82, CONCRETE), N.F.slab(-0.04, N.F.length + 0.04, -0.2, 0.1, 4.3, 0.2, SHADE),
      ...[deckS, deckW, deckE].flatMap((w) => [w.F.slab(0, w.F.length, -0.1, 0.08, 5.15, 0.14, SHADE), ...railing(w.F, 0.05, w.F.length - 0.05, 0.02, P.deck.top, 1.05, IRON, 0.75)]),
      ...[-7, -4.6, -2.2, 0.2, 2.6].map((a) => S.slab(a - 0.35, a + 0.35, 0.8, 2.6, P.deck.top, P.deck.top + 0.35, '#e6e4de')),
      ...[0.5, 5.2].map((a) => S.slab(a - 0.12, a + 0.12, -2.8, 2.8, -4, -2.6, BRICK)),
    ]),
  ],
} satisfies BuildingProfile;
