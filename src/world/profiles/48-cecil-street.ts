import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { bayHouse, hung, spandrel, type BayLook } from './kit/cecil-north-bays.ts';
import { C48, C50, NO_50 } from './kit/cecil-north-plan.ts';
import { canted } from './kit/cecil-south-row.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8a4c3c', MORTAR = '#7b4638', BUFF = '#a8916c', STONE = '#a59f92', CREAM = '#c3b48f', RED = '#5f2b2b', WHITE = '#cbccc8', PIPE = '#33413b', TILES = '#5d6062', LINE = '#4a4d4f', DARK = '#3a3532', FLOOR = 1.4;
const K = houseKit(NO_50, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: STONE, shade: '#54302a' }), { slab, on, course } = K, PARTY = 26.3;
const look = (o: Partial<BayLook>): BayLook => ({ brick: BRICK, mortar: MORTAR, kind: 'brick', stone: STONE, sill: STONE, frame: WHITE, board: WHITE, tiles: TILES, line: LINE, crest: { colour: WHITE, kind: 'siding', line: '#b4b6b3' }, ...o });
const L = bayHouse(K, C50, look({ frame: CREAM, board: CREAM, crest: { colour: RED, kind: 'fishscale', line: '#4e2424' } })), R = bayHouse(K, C48, look({}));
const LOW = [1.95, 3.85] as const, HIGH = [5.4, 7.25] as const;

const half = (H: typeof L, C: typeof C50, colour: string, frame: string): RoofPart[] => {
  const G = C.gable, F = K.lift(K.front(G.a - G.half, G.a + G.half, G.b), 0.05);
  K.sash(F, G.a - 0.34, G.a + 0.34, 8.32, 9.4, { frame, sill: colour });
  return [
    ...H.bay({ low: LOW, high: HIGH, w: 0.46, n: 0.24, lines: [6.4] }), ...H.hood(4.75, colour, colour === CREAM ? '#a8996f' : '#6a6d6c'), ...H.crest({ brackets: colour, over: 0.34, deep: 0.3 }), course([...C.bay], 0, 1.5, 0.06, BUFF, 'brick', '#94805f'), course([...C.bay], 0, 0.75, 0.09, '#7d7468', 'rough-stone', '#6b6359'), course([...C.bay], 1.46, 1.56, 0.09, STONE),
    on(F, G.a - 0.5, G.a - 0.36, 8.15, 9.62, 0.04, colour), on(F, G.a + 0.36, G.a + 0.5, 8.15, 9.62, 0.04, colour), on(F, G.a - 0.62, G.a + 0.62, 9.46, 9.6, 0.05, colour),
  ];
};
const NEAR = [[23.75, -12.3], [24.6, -10.55], [28.0, -10.55], [28.85, -12.3]] as const;
const arcade = (): RoofPart[] => {
  const { near, mid, far } = canted(K, NEAR, 0), post = (a: number, b: number, c: string): RoofPart[] => [slab(a - 0.09, b - 0.09, a + 0.09, b + 0.09, FLOOR, 3.05, c), slab(a - 0.13, b - 0.13, a + 0.13, b + 0.13, 2.86, 3.02, c), slab(a - 0.12, b - 0.12, a + 0.12, b + 0.12, FLOOR, FLOOR + 0.14, c)];
  const n = near.F.length, f = far.F.length, side = (S: typeof near, l: number, c: string): RoofPart[] => spandrel(S, 0.5, l - 0.16, 3.05, 4.85, [0.1, l], c, c, { rise: 0.6, t0: -0.16 });
  return [
    K.prism([...NEAR, [28.85, -12.35], [23.75, -12.35]], FLOOR - 0.12, FLOOR, '#8d8a82'), hung(K, [[23.95, -12.3], [24.65, -10.75], [27.95, -10.75], [28.65, -12.3]], -12.35, 0, FLOOR - 0.1, '#6f5648'), ...[24.62, 26.3, 27.98].map((a) => K.block4(a - 0.18, -10.86, a + 0.18, -10.5, 0, FLOOR - 0.12, BRICK, 'brick', MORTAR)),
    ...spandrel(mid, 24.76, 26.2, 3.05, 4.85, [24.6, PARTY], CREAM, '#d2c6a4', { t0: -0.16 }), ...spandrel(mid, 26.4, 27.84, 3.05, 4.85, [PARTY, 28.0], WHITE, '#d8d9d5', { t0: -0.16 }), ...side(near, n, CREAM), ...side({ ...far, s: (x) => f - far.s(x) }, f, WHITE),
    ...post(24.62, -10.64, CREAM), ...post(26.2, -10.62, CREAM), ...post(26.4, -10.62, WHITE), ...post(27.98, -10.64, WHITE), hung(K, [[23.95, -12.2], [24.7, -10.72], [27.9, -10.72], [28.65, -12.2]], -12.35, 4.6, 4.84, '#b4bccb'),
    ...K.fence([[24.7, -10.62, FLOOR], [26.12, -10.62, FLOOR]], 0.82, '#a79c82', { pitch: 0.13 }), ...K.fence([[26.48, -10.62, FLOOR], [27.9, -10.62, FLOOR]], 0.82, '#a9a79f', { pitch: 0.13 }),
  ];
};
const oriel = (): RoofPart[] => {
  const { near, mid, far } = canted(K, NEAR, 0.02), n = near.F.length, f = far.F.length, y0 = 5.42, y1 = 7.3, wall = (l: number, c: string): RoofPart => K.prism(l < 0 ? [[23.75, -12.35], [24.6, -10.55], [PARTY, -10.55], [PARTY, -12.35]] : [[PARTY, -12.35], [PARTY, -10.55], [28.0, -10.55], [28.85, -12.35]], 4.8, 7.78, c);
  K.sash(mid, 24.78, 26.1, y0, 6.78, { rail: 0, frame: CREAM, sill: CREAM }); K.sash(mid, 24.78, 26.1, 6.86, y1, { rail: 0, frame: CREAM, sill: false }); K.sash(near, 0.7, n - 0.2, y0, 6.78, { rail: 0, frame: CREAM, sill: CREAM }); K.sash(near, 0.7, n - 0.2, 6.86, y1, { rail: 0, frame: CREAM, sill: false });
  K.sash(mid, 26.52, 27.84, y0, y1, { frame: WHITE, sill: WHITE }); K.sash(far, 0.2, f - 0.7, y0, y1, { frame: WHITE, sill: WHITE });
  const edge = (y: number, d: number): P3[] => [[23.75 - d, -12.3, y], [24.6 - d * 0.6, -10.55 + d, y], [28.0 + d * 0.6, -10.55 + d, y], [28.85 + d, -12.3, y]];
  return [
    wall(-1, CREAM), wall(1, WHITE), course([[23.75, -12.3], [24.6, -10.55], [PARTY, -10.55]], 4.72, 4.86, 0.12, CREAM), course([[PARTY, -10.55], [28.0, -10.55], [28.85, -12.3]], 4.72, 4.86, 0.12, WHITE), K.hull('#b4bccb', ...edge(7.7, 0.3), ...edge(7.76, 0.3)), K.hull(DARK, ...edge(7.75, 0.4), ...edge(7.9, 0.42)),
    K.hull(TILES, ...edge(7.89, 0.36), [24.4, -12.5, 8.25], [28.2, -12.5, 8.25]), ...nearOnly([...[24.95, 25.4, 25.85].map((a) => on(mid, a - 0.18, a + 0.18, 4.95, 5.24, 0.03, '#b5a67f')), ...[26.75, 27.2, 27.65].map((a) => on(mid, a - 0.18, a + 0.18, 4.95, 5.24, 0.03, '#bcbdb9'))]),
    ...K.pipe(mid, PARTY, 0.2, 7.7, PIPE),
  ];
};
const doors = (): RoofPart[] => {
  const W = K.lift(K.front(24.2, 28.6, C50.wall), 0.02);
  return [
    ...K.door(W, 25.15, 26.05, FLOOR, 4.1, { frame: CREAM, leaf: '#6d4a35', panes: [[0.14, 0.45, 0.86, 0.94]], light: 0.45, knob: 'l' }), ...K.door(W, 26.75, 27.65, FLOOR, 4.1, { frame: WHITE, leaf: '#77675a', panes: [[0.12, 0.1, 0.88, 0.94]], light: 0.45, knob: 'r' }), ...houseNumber(W.F, W.s(24.8), 3.0, 0.22, '50', '#2a2a2a', 0.02),
    slab(28.05, -12.2, 29.25, -10.45, 0, FLOOR, CONCRETE), ...K.flight(28.05, 29.25, -10.45, FLOOR, 7, 0.28, CONCRETE), slab(23.25, -12.2, 24.45, -10.45, 0, FLOOR, CONCRETE), ...K.flight(23.25, 24.45, -10.45, FLOOR, 7, 0.28, CONCRETE),
    ...K.fence([[29.2, -10.45, FLOOR], [29.2, -8.85, 0.2]], 0.85, '#3f5a48', { pitch: 0.24 }), ...K.fence([[23.3, -10.45, FLOOR], [23.3, -8.85, 0.2]], 0.85, '#a79c82', { pitch: 0.24 }), ...K.fence([[24.42, -10.45, FLOOR], [24.42, -8.85, 0.2]], 0.85, '#a79c82', { pitch: 0.24 }),
  ];
};
const back = (): RoofPart[] => {
  const E = K.lift(K.east(C48.a1, -22.3, -12.3), 0.02), B = K.lift(K.back(26.0, 30.9, -36.2), 0.02), N = K.lift(K.back(21.0, 26.2, -36.7), 0.02), W = K.lift(K.west(C50.a0, -32.5, -12.3), 0.02);
  for (const b of [-15.6, -19.4]) for (const y of [2.2, 5.3]) { K.sash(E, b - 0.42, b + 0.42, y, y + 1.6); K.sash(W, b - 0.42, b + 0.42, y, y + 1.6); }
  for (const a of [22.3, 24.8]) for (const y of [1.6, 4.4, 7.2]) K.sash(N, a - 0.45, a + 0.45, y, y + 1.5); for (const a of [27.3, 29.5]) for (const y of [1.5, 4.4]) K.sash(B, a - 0.45, a + 0.45, y, y + 1.5);
  return [
    ...L.apron(C50.a0 - 0.05, PARTY, CREAM), ...R.apron(PARTY, C48.a1 + 0.05, WHITE), ...deck(K, 20.75, -32.5, PARTY, C50.back, 10.2, '#8f9290', '#77797a'), ...deck(K, 21.0, -36.7, 26.2, -32.5, 9.4, '#8f9290', '#77797a'), ...deck(K, PARTY, -22.3, C48.a1, C48.back, 10.4, '#4d5054', '#6b6d6e'), ...deck(K, 26.05, -29, 30.9, -22.3, 7.8, '#4d5054', '#6b6d6e'), ...deck(K, 26.05, -36.2, 30.9, -29, 6.8, '#5a5c5f', '#6b6d6e'),
    ...K.stack(26.3, -15.6, 0.95, 0.5, 9.9, 11.7, BRICK, MORTAR, '#5a3a32', 3), slab(23.0, -18.6, 24.1, -17.4, 10.2, 10.55, '#6d7072'), slab(28.6, -17.8, 29.6, -16.8, 10.4, 10.7, '#6d7072'), ...K.pipe(E, -12.6, 0.3, 7.5, WHITE), ...K.door(N, 25.2, 26.0, 0.1, 2.2, { frame: WHITE, leaf: '#6b6a64' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(28.0, -8.8, 29.35, -8.2, CONCRETE), ...wireFence(K, [[31.7, -9.0], [29.6, -9.0]], 0.95, '#48604f'), ...wireFence(K, [[24.7, -9.0], [27.6, -9.0]], 0.95, '#48604f'), ...dustbin(K, 26.0, -9.9), ...dustbin(K, 26.7, -9.9), ...dustbin(K, 27.4, -9.9, '#3f6b3a'), ...shrub(K, 22.3, -10.5, 0.6, 1.0, 501), ...shrub(K, 30.6, -10.5, 0.5, 0.7, 502)];

export default {
  osm: NO_50.osm, name: '48 and 50 Cecil Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(25.6, C50.wall), width: 0.9, height: 4.0, shape: 'rect' }, { wall: K.ab(27.2, C48.wall), width: 0.9, height: 4.0, shape: 'rect' }],
  roofParts: [...half(L, C50, CREAM, CREAM), ...half(R, C48, WHITE, WHITE), ...arcade(), ...oriel(), ...doors(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
