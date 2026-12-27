import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { bayHouse, type BayLook } from './kit/cecil-north-bays.ts';
import { C44, C46, NO_46 } from './kit/cecil-north-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8a4c3c', MORTAR = '#7b4638', PAINT = '#c3bfb4', SEAM = '#aeaaa0', BLACK = '#363a3e', GREY = '#5c6562', TILES = '#6a6d6c', LINE = '#545756', DARK_TILES = '#4b4e52', DARK_LINE = '#3c3f42', AWNING = '#5a4334', STEP = '#6a6259', FLOOR = 1.2, PARTY = 38.2;
const K = houseKit(NO_46, { brick: BRICK, mortar: MORTAR, frame: BLACK, sill: BLACK, shade: '#54302a' }), { slab, on, course } = K;
const base: Omit<BayLook, 'stone' | 'board' | 'crest'> = { brick: BRICK, mortar: MORTAR, kind: 'brick', sill: BLACK, frame: BLACK, tiles: TILES, line: LINE };
const L = bayHouse(K, C46, { ...base, stone: BLACK, board: BLACK, crest: { colour: BLACK, kind: 'none', line: BLACK } }), R = bayHouse(K, C44, { ...base, stone: GREY, sill: GREY, board: BLACK, tiles: DARK_TILES, line: DARK_LINE, crest: { colour: '#7d8883', kind: 'fishscale', line: '#69746f' } });

const front = (): RoofPart[] => {
  const g = C46.gable, h = C44.gable, F = K.lift(K.front(g.a - 2, g.a + 2, g.b), 0.05), H = K.lift(K.front(h.a - 2, h.a + 2, h.b), 0.05), m = (g.y - g.foot) / g.half, tip = g.y - 0.75, w = (y: number): number => (tip - y) / m, s = F.s(g.a);
  K.sash(H, h.a - 0.34, h.a + 0.34, 7.95, 9.0);
  const bay = { low: [1.85, 4.25] as const, high: [5.4, 7.25] as const, n: 0.24, transom: 3.75 };
  return [
    ...L.bay({ ...bay, w: 0.4, surround: BLACK }), ...R.bay({ ...bay, w: 0.4, surround: GREY }), ...L.hood(4.68, BLACK, BLACK, { peak: 0.45 }), ...R.hood(4.68, GREY, BLACK, { peak: 0.4 }), ...L.crest({ brackets: BLACK, over: 0.36, deep: 0.34, lining: '#4a4f55' }), ...R.crest({ brackets: GREY, over: 0.36, deep: 0.3, lining: '#4a4f55' }),
    course([[PARTY, C44.wall], C44.bay[0], C44.bay[1], C44.bay[2], C44.bay[3], [43.45, C44.wall]], 0, 7.42, 0.025, PAINT, 'painted-brick', SEAM), course([[43.45, C44.wall], [43.45, -14.4]], 0, 7.42, 0.025, PAINT, 'painted-brick', SEAM),
    F.F.solid([[s - w(7.95), 7.95], [s + w(7.95), 7.95], [s, tip]], -0.05, 0.04, '#66727a'), on(F, g.a - w(8.35), g.a + w(8.35), 8.3, 8.37, 0.07, '#8b8f90'), ...nearOnly([on(F, g.a - w(7.95) - 0.1, g.a + w(7.95) + 0.1, 7.86, 7.95, 0.08, '#8b8f90')]),
    K.hull(PAINT, ...[43.3, 43.53].flatMap((a): P3[] => [[a, C44.wall, 7.3], [a, -14.3, 7.3], [a, -14.35, 10.3], [a, C44.wall, 7.5]])), ...L.apron(C46.a0 - 0.05, PARTY, BLACK), ...R.apron(PARTY, C44.a1 + 0.05, BLACK), course([...C46.bay], 0, 0.7, 0.07, '#7d7468', 'rough-stone', '#6b6359'), course([...C44.bay], 0, 0.7, 0.07, '#827b6f', 'rough-stone', '#6f685d'),
  ];
};
const balcony = (F: Side, a: number, leaf: string): RoofPart[] => {
  const b = C46.wall, w = 0.45, f = 5.05;
  return [
    ...K.door(F, a - w, a + w, f, 7.0, { frame: BLACK, leaf, panes: [[0.16, 0.06, 0.84, 0.95]], light: 0.35, knob: 'r' }), slab(a - 0.62, b, a + 0.62, b + 0.32, f - 0.1, f - 0.02, BLACK),
    ...K.fence([[a - 0.6, b + 0.02, f], [a - 0.6, b + 0.3, f], [a + 0.6, b + 0.3, f], [a + 0.6, b + 0.02, f]], 0.85, '#2c2f32', { pitch: 0.13 }),
  ];
};
const awning = (a0: number, a1: number, y0: number, y1: number): RoofPart[] => {
  const b = C46.wall, d = 0.75, arc = (i: number): readonly [number, number] => { const t = (i * Math.PI) / 8; return [b + d * Math.sin(t), y0 + (y1 - y0) * Math.cos(t)]; };
  return [...range(4).map((i) => { const [b0, u0] = arc(i), [b1, u1] = arc(i + 1); return K.hull(AWNING, ...[a0, a1].flatMap((a): P3[] => [[a, b0, u0], [a, b1, u1], [a, b0, u0 - 0.05], [a, b1, u1 - 0.05], [a, b, y0], [a, b, u0]])); }), slab(a0, b + d - 0.03, a1, b + d + 0.01, y0 - 0.16, y0 + 0.02, AWNING), ...nearOnly(range(Math.round((a1 - a0) / 0.2)).map((i) => slab(a0 + 0.2 * i + 0.02, b + d - 0.02, a0 + 0.2 * i + 0.17, b + d + 0.02, y0 - 0.23, y0 - 0.14, '#6b5140')))];
};
const entries = (): RoofPart[] => {
  const F = K.lift(K.front(36.9, 39.5, C46.wall), 0.03), W = C46.wall, floor = FLOOR, n = 6, t = 0.3;
  return [
    ...K.door(F, 37.08, 38.0, floor, 3.75, { frame: BLACK, leaf: '#8a5c33', panes: [[0.2, 0.12, 0.8, 0.92]], light: 0.4, knob: 'r' }), ...K.door(F, 38.42, 39.3, floor, 3.95, { frame: GREY, leaf: '#8a3029', panes: [[0.12, 0.55, 0.45, 0.92], [0.55, 0.55, 0.88, 0.92]], light: 0.7, knob: 'r' }),
    ...houseNumber(F.F, F.s(38.86), 3.5, 0.18, '44', '#d0cfc9', 0.09), ...houseNumber(F.F, F.s(36.98), 3.0, 0.16, '46', '#c9b98a', 0.02), ...balcony(F, 37.52, '#77807f'), ...balcony(F, 38.86, '#8a3f3a'), ...awning(36.92, 38.12, 3.95, 4.6), ...awning(36.92, 38.12, 6.85, 7.4),
    slab(36.95, W, 39.45, W + 1.2, 0, floor, STEP), ...range(n - 1).map((i) => slab(36.75 - 0.07 * i, W + 1.0, 39.45 + 0.07 * i, W + 1.2 + t * (i + 1), 0, floor - (floor / n) * (i + 1), i % 2 ? STEP : '#70685e')), ...nearOnly(range(n).map((i) => slab(36.8 - 0.07 * i, W + 1.12 + t * i, 39.4 + 0.07 * i, W + 1.22 + t * i, floor - (floor / n) * i - 0.05, floor - (floor / n) * i + 0.005, '#8a8072'))),
    ...K.fence([[36.82, W + 1.2, floor], [36.5, W + 2.6, 0.25]], 0.85, '#2c2f32', { pitch: 0.4 }), ...K.fence([[39.42, W + 1.2, floor], [39.75, W + 2.6, 0.25]], 0.85, '#2c2f32', { pitch: 0.4 }), ...K.pipe(F, PARTY, 0.3, 7.3, BLACK),
  ];
};
const sides = (): RoofPart[] => {
  const E = K.lift(K.east(43.4, -22, -12.95), 0.05), W = K.lift(K.west(C46.a0, -26, -12.95), 0.02), B = K.lift(K.back(38.2, 43.3, -30.1), 0.04), D = K.lift(K.back(32.75, 38.2, -30.05), 0.02), S = K.lift(K.east(43.3, -30.1, -22), 0.05);
  for (const [b, y, h, w] of [[-15.2, 7.9, 1.6, 0.36], [-18.0, 7.4, 1.4, 0.36], [-18.4, 4.4, 1.7, 0.36], [-20.9, 3.8, 1.6, 0.36], [-17.9, 1.2, 1.4, 0.4]] as const) K.sash(E, b - w, b + w, y, y + h);
  for (const b of [-15.6, -19.4, -23.2]) for (const y of [2.0, 5.2]) K.sash(W, b - 0.4, b + 0.4, y, y + 1.6);
  for (const a of [39.6, 41.9]) { K.sash(B, a - 0.45, a + 0.45, 1.5, 3.0); K.sash(B, a - 0.45, a + 0.45, 4.3, 5.7); } for (const a of [34.2, 36.7]) K.sash(D, a - 0.45, a + 0.45, 4.3, 5.7); K.sash(S, -26.6, -25.7, 1.4, 2.9);
  return [
    course([[43.4, -14.4], [43.4, -22]], 0, 10.35, 0.045, PAINT, 'painted-brick', SEAM), course([[43.3, -22], [43.3, -30.1], [38.2, -30.1]], 0, 6.35, 0.045, PAINT, 'painted-brick', SEAM), course([[43.4, -22], [38.2, -22]], 6.3, 10.35, 0.045, PAINT, 'painted-brick', SEAM),
    ...deck(K, 32.75, -26, PARTY, C46.back, 10.4, '#4d5054', '#5f6163'), ...deck(K, PARTY, -22, 43.4, C44.back, 10.4, '#4d5054', BLACK), ...deck(K, 32.75, -30.05, PARTY, -26, 6.6, '#5a5c5f', '#6b6d6e'), ...deck(K, PARTY, -30.1, 43.3, -22, 6.4, '#8a7a66', BLACK), ...deck(K, 32.6, -39.8, 37.6, -30.05, 3.0, '#5a5c5f', '#6b6d6e'),
    ...K.fence([[43.2, -22.1, 6.5], [43.2, -30, 6.5], [38.4, -30, 6.5]], 0.95, '#7a6a52', { pitch: 0.16, thick: 0.03 }), ...K.stack(33.3, -15.4, 0.5, 0.95, 9.9, 11.7, BRICK, MORTAR, '#5a3a32', 1), ...K.stack(38.6, -15.4, 0.9, 0.5, 9.9, 11.8, BRICK, MORTAR, '#5a3a32', 2), ...K.stack(43.0, -17.2, 0.45, 0.8, 9.9, 11.6, BRICK, MORTAR, '#5a3a32', 1), slab(35.2, -17.8, 36.1, -16.8, 10.4, 10.7, '#6d7072'), slab(40.6, -18, 41.5, -17, 10.4, 10.7, '#6d7072'),
    ...K.pipe(E, -13.6, 0.3, 7.3, BLACK), ...K.door(B, 38.6, 39.3, 0.1, 2.2, { frame: PAINT, leaf: '#6b6a64' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(36.55, -9.6, 39.6, -8.9, CONCRETE), ...dustbin(K, 34.5, -10.6), ...dustbin(K, 35.2, -10.6, '#3f6b3a'), ...dustbin(K, 35.9, -10.6), ...shrub(K, 40.5, -10.2, 0.45, 1.1, 441), ...shrub(K, 42.6, -10.6, 0.7, 1.9, 442, ['#33452c', '#3f5335', '#2a3a26'])];

export default {
  osm: NO_46.osm, name: '44 and 46 Cecil Street', style: 'blank', wall: BRICK, roof: DARK_TILES, trim: BLACK, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(37.54, C46.wall), width: 0.92, height: 3.6, shape: 'rect' }, { wall: K.ab(38.86, C44.wall), width: 0.88, height: 3.8, shape: 'rect' }],
  roofParts: [...front(), ...entries(), ...sides(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
