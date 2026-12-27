import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { carved } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { COTTAGES as C, H152 as H, NO_144 } from './kit/huron-college-plan.ts';
import { gabledKit, type Peak, type Skin } from './kit/huron-gabled.ts';
import { slatted } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BOARDS: Skin = { colour: '#cbcbc6', kind: 'siding', mortar: '#b0b0ab' }, YELLOW: Skin = { colour: '#b1985c', kind: 'stucco', mortar: '#b1985c' }, PALE: Skin = { colour: '#b3b2a6', kind: 'stucco', mortar: '#b3b2a6' }, BASE = '#a8a8a3', GREY = '#a9a69d', MAUVE = '#938284', CEDAR = '#a1743f', BLACK = '#2a2c2e', GREEN = '#6e7d70';
const T = gabledKit(NO_144, { brick: BOARDS.colour, mortar: BOARDS.mortar, frame: WHITE, sill: WHITE, shade: '#55565a' }, C.S), { K } = T, { slab, hull } = K, F = K.lift(K.front(C.a0, H.a1, C.wall), 0.09);
const ROOFS = [{ tiles: '#74777a', line: '#606366' }, { tiles: '#5f6163', line: '#4d4f51' }, { tiles: '#4c5350', line: '#3d4341' }, { tiles: '#7a7c7e', line: '#656769' }] as const, [P1, P2, P3_] = C.party, w = C.wall;
const GABLETS: readonly Peak[] = [{ a: 17.85, half: 1.15, foot: 4.6, y: 6.55 }, { a: 23.65, half: 1.15, foot: 4.6, y: 6.5 }, { a: 30.0, half: 1.3, foot: 4.6, y: 6.45 }];

const fronts = (): RoofPart[] => {
  K.sash(F, 9.06, 10.35, 2.83, 3.87, { lights: 2, rail: 0 }); K.sash(F, 12.5, 13.8, 2.83, 3.87, { lights: 2, rail: 0 }); K.sash(F, 9.2, 10.0, 0.55, 1.2, { lights: 3 }); K.sash(F, 12.86, 13.6, 0.55, 1.2, { lights: 3 });
  K.sash(F, 15.4, 16.4, 2.35, 4.1); K.sash(F, 19.1, 19.95, 2.4, 4.05); K.sash(F, 25.2, 26.4, 2.05, 3.8, { frame: GREEN, sill: GREEN }); K.sash(F, 21.4, 22.3, 2.3, 3.9, { frame: GREEN, sill: GREEN }); K.sash(F, 27.9, 28.8, 2.25, 3.7); K.sash(F, 31.5, 32.3, 2.15, 3.8);
  return [
    ...([[C.a0, P1, BOARDS], [P1, P2, YELLOW], [P2, P3_, PALE], [P3_, C.a1, BOARDS]] as const).flatMap(([p, q, s]) => [T.skin([[p, w], [q, w]], 1.32, 4.5, s), K.course([[p, w], [q, w]], 0, 1.34, 0.1, s === YELLOW ? '#9f8954' : BASE)]), T.skin([[C.a0, C.back], [C.a0, w]], 1.32, 4.4, BOARDS), K.course([[C.a0, C.back], [C.a0, w]], 0, 1.34, 0.1, BASE), ...houseNumber(F.F, F.s(8.55), 2.45, 0.22, '144', '#3a3c3e', 0.02),
    ...K.door(F, 17.35, 18.35, C.floor, 4.15, { frame: WHITE, leaf: '#c3c3be', panes: [[0.2, 0.55, 0.8, 0.9]], light: 0.6, knob: 'l' }), ...K.door(F, 23.2, 24.1, C.floor, 4.15, { frame: GREEN, leaf: '#8b8d84', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.6, knob: 'l' }), ...K.door(F, 29.8, 30.75, C.floor, 3.6, { frame: WHITE, leaf: '#5d4438', panes: [[0.2, 0.55, 0.8, 0.92]], knob: 'l' }),
    ...K.slope([[28.7, -7.3, 3.72], [31.75, -7.3, 3.72], [31.75, w, 4.2], [28.7, w, 4.2]], '#8f9294', '#7a7d7f', 0.07), slab(28.7, -7.4, 31.75, -7.31, 3.6, 3.74, WHITE), ...[28.8, 31.65].map((a) => hull(WHITE, [a - 0.04, w + 0.1, 3.0], [a + 0.04, w + 0.1, 3.0], [a - 0.04, w + 0.1, 3.7], [a + 0.04, w + 0.1, 3.7], [a - 0.04, -7.5, 3.62], [a + 0.04, -7.5, 3.62])),
  ];
};
const roofs = (): RoofPart[] => {
  const { front: [e, y], back: [r, z], ridge: [m, t] } = C.S, A = ROOFS[0], p = C.a0 - 0.15, h = 10.6, boards = [WHITE, '#9aa297', WHITE], scallop: readonly Pt[] = [[0, 0.5], [0.16, 0.62], [0.24, 0.95], [0.42, 1.05], [0.5, 1.4], [0.68, 1.5], [0.76, 1.82], [1.0, 1.9], [1.12, 1.98]];
  return [
    ...K.slope([[p, e, y], [P1, e, y], [P1, m, t], [h, m, t]], A.tiles, A.line, 0.14), ...K.slope([[p, r, z], [P1, r, z], [P1, m, t], [h, m, t]], A.tiles, A.line, 0.14), hull(A.tiles, [p, e, y], [p, r, z], [h, m, t], [p, e, y - 0.12], [p, r, z - 0.12], [h, m, t - 0.12]), slab(p, w - 0.05, P1, e - 0.02, y - 0.28, y - 0.14, WHITE), K.gutter(p, P1, e, y + 0.02, BLACK), slab(p - 0.04, r, p + 0.02, e, y - 0.26, y - 0.04, BLACK),
    ...([[P1, P2], [P2, P3_], [P3_, C.a1]] as const).flatMap(([a0, a1], i) => { const g = GABLETS[i]!; return T.slopes(a0, a1, w, ROOFS[i + 1]!, WHITE, i === 1 ? GREEN : WHITE, [g.a - g.half, g.a + g.half, w + 0.1]); }),
    ...GABLETS.flatMap((g, i) => {
      const S = K.lift(K.front(g.a - 1.4, g.a + 1.4, w + 0.1), 0.05), fill = [YELLOW, PALE, BOARDS][i]!; return [...T.crest(g, w + 0.1, ROOFS[i + 1]!, { board: boards[i]!, deep: 0.14, over: 0.24, fill, ledge: false }), ...carved(S.F, S.s(g.a), g, 0.1, scallop.map(([x, d]) => [x * g.half / 1.15, d] as Pt), 0.16, 0.22, boards[i]!), T.skin([[g.a - g.half + 0.05, w], [g.a + g.half - 0.05, w]], 4.3, 4.62, fill, 0.13), ...(i < 2 ? [hull(boards[i]!, [g.a - 0.05, w + 0.3, g.y - 0.2], [g.a + 0.05, w + 0.3, g.y - 0.2], [g.a - 0.05, w + 0.2, g.y - 0.2], [g.a + 0.05, w + 0.2, g.y - 0.2], [g.a, w + 0.25, g.y + 0.6])] : [])];
    }),
    ...K.stack(14.95, m - 0.4, 0.5, 0.6, 6.0, 7.9, '#7d4a3a', '#6b3e31', '#6d6a63', 1), ...K.stack(26.9, m - 0.5, 0.5, 0.7, 6.0, 7.8, '#6a5a50', '#574a42', '#6d6a63', 1),
  ];
};
const steps = (): RoofPart[] => {
  const run = (a0: number, a1: number, b: number, b0: number, floor: number, colour: string, rail: string): RoofPart[] => [slab(a0, b0, a1, b, floor - 0.12, floor, colour), slab(a0 + 0.08, b0, a1 - 0.08, b - 0.08, 0, floor - 0.1, '#5a5248'), ...K.flight(a0 + 0.08, a1 - 0.08, b, floor, 7, 0.27, colour), ...[a0 + 0.03, a1 - 0.03].flatMap((a) => K.fence([[a, b0 + 0.1, floor], [a, b, floor], [a, b + 1.75, 0.22]], 0.95, rail, { pitch: 0.16, width: 0.04 }))];
  return [...run(17.1, 18.6, -7.25, w, C.floor, CEDAR, CEDAR), ...run(22.95, 24.35, -7.25, w, C.floor, '#5f6d60', '#5f6d60'), ...run(29.55, 31.0, -7.25, w, C.floor, '#96846c', WHITE), ...run(33.5, 34.8, -7.25, H.wall, H.floor, '#8d7a62', '#8d7a62'), ...run(6.9, 8.0, -11.85, -13.3, C.floor, '#a19d93', IRON)];
};
const tall = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.back, H.wall), 0.09), B = K.lift(K.back(34.15, H.a1, H.back), 0.09), grey: Skin = { colour: GREY, kind: 'stucco', mortar: GREY }, mauve: Skin = { colour: MAUVE, kind: 'painted-brick', mortar: '#857071' };
  K.sash(F, 34.1, 34.85, 5.15, 6.65); K.sash(F, 36.55, 37.35, 5.15, 6.65); K.sash(F, 35.8, 37.3, 1.65, 3.3, { lights: 2 }); T.lights(E, [[-11.6, 4.9, 6.3, 0.4], [-18.6, 4.9, 6.3, 0.4], [-22.8, 4.9, 6.3, 0.4], [-18.6, 1.5, 2.9, 0.4]]); for (const a of [35.4, 37.8]) for (const y of [1.4, 4.7]) K.sash(B, a - 0.42, a + 0.42, y, y + 1.5);
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, H.split, mauve), T.skin([[H.a0, H.wall], [H.a1, H.wall]], H.split, H.top, grey), T.skin([[H.a1, H.wall], [H.a1, H.back], [34.15, H.back]], 0, 7.0, grey), T.skin([[H.a0, -15.3], [H.a0, H.wall]], 4.4, H.top, grey), ...deck(K, H.a0, -15.3, H.a1, H.wall, H.top, '#6d7073', '#c0beb6', 0.16), ...deck(K, 34.15, H.back, H.a1, -15.3, H.top - 0.4, '#77797b', '#a5a39b', 0.12),
    ...K.door(F, 33.72, 34.55, H.floor, 3.55, { frame: WHITE, leaf: '#c4c3bd', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'r' }), hull('#c9c8c2', ...[33.35, 34.95].flatMap((a): P3[] => [[a, H.wall + 0.05, 4.15], [a, H.wall + 0.05, 3.98], [a, H.wall + 0.95, 3.8], [a, H.wall + 0.95, 3.68]])), ...K.stack(38.6, -12.6, 0.5, 0.7, H.top, 8.7, '#7d4a3a', '#6b3e31', '#6d6a63', 1),
  ];
};
const behind = (): RoofPart[] => {
  const W = K.lift(K.west(C.a0, C.back, w), 0.09), tone = (c: string): Skin => ({ colour: c, kind: 'siding', mortar: '#8f8d86' }), y = C.wing;
  K.sash(W, -10.6, -9.6, 2.7, 3.8, { lights: 2, rail: 0 });
  return [
    ...K.door(W, -13.0, -12.1, C.floor, 3.55, { frame: WHITE, leaf: '#8a8f92', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }), ...T.rear(9.2, 14.1, -24.05, y, tone('#bcbbb5'), { deck: '#717476', rim: WHITE, at: [10.4, 12.8], rows: [[1.7, 3.0]] }), ...T.rear(15.7, 19.35, -20.55, y, tone('#ad9566'), { deck: '#717476', rim: WHITE, at: [17.4], rows: [[1.7, 3.0]] }),
    ...T.rear(20.4, 25.4, -20.65, y, tone('#a9a89d'), { deck: '#5f6264', rim: WHITE, at: [21.8, 24.0], rows: [[1.7, 3.0]] }), ...T.rear(26.5, 31.65, -22.1, y, tone('#bcbbb5'), { deck: '#7c7f81', rim: WHITE, at: [27.9, 30.3], rows: [[1.7, 3.0]] }), ...deck(K, 6.9, -20.6, 9.2, -16.95, 3.0, '#717476', WHITE, 0.1), T.skin([[9.2, -20.6], [6.9, -20.6], [6.9, -16.85], [C.a0, -16.85]], 0, 2.95, tone('#bcbbb5')),
  ];
};
const yards = (): RoofPart[] => [
  K.bed(10.6, -7.4, '#5a4a38'), ...slatted(K, [12.2, -4.0], [16.7, -4.0], 1.15, 6, '#6d5140'), ...slatted(K, [18.7, -4.0], [22.7, -4.0], 1.15, 6, '#6d5140'), ...slatted(K, [12.2, -7.0], [12.2, -4.0], 1.15, 6, '#6d5140'), ...K.fence([[24.9, -4.1, 0.02], [28.9, -4.1, 0.02]], 1.05, IRON, { pitch: 0.13 }), ...K.fence([[31.2, -4.1, 0.02], [33.2, -4.1, 0.02]], 1.05, IRON, { pitch: 0.13 }),
  ...K.boards([35.1, -3.95], [40.5, -3.95], 1.35, '#8c8a82', '#76746d'), ...K.boards([35.05, -7.4], [35.05, -4.0], 1.35, '#8c8a82', '#76746d'), ...[[17.1, 18.6], [22.95, 24.35], [29.55, 31.0], [33.5, 34.8]].map(([p, q]) => K.paving(p!, -5.4, q!, -3.9, CONCRETE)),
  ...nearOnly(range(3).flatMap((i) => shrub(K, 9.4 + i * 1.6, -7.5, 0.4, 0.5, 1440 + i))), ...shrub(K, 20.2, -6.4, 0.95, 4.4, 1444, ['#33492b', '#3e5733', '#283b22']), ...shrub(K, 26.0, -6.4, 0.8, 1.5, 1445), ...shrub(K, 27.3, -5.6, 0.7, 1.1, 1446, ['#5a5a38', '#6a6842', '#47482d']), ...shrub(K, 36.7, -6.5, 1.35, 6.4, 1447, ['#33492b', '#3e5733', '#283b22']), ...dustbin(K, 32.2, -6.0),
];

export default {
  osm: NO_144.osm, name: '144 to 152 Huron Street', style: 'blank', wall: BOARDS.colour, roof: ROOFS[0].tiles, trim: WHITE, glass: GLASS, surface: 'siding', mortar: BOARDS.mortar,
  doors: [{ wall: K.ab(17.85, w), width: 1.0, height: 4.15, shape: 'rect' }, { wall: K.ab(23.65, w), width: 0.95, height: 4.15, shape: 'rect' }, { wall: K.ab(30.28, w), width: 0.95, height: 3.6, shape: 'rect' }, { wall: K.ab(34.13, H.wall), width: 0.85, height: 3.55, shape: 'rect' }],
  roofParts: [...fronts(), ...roofs(), ...steps(), ...tall(), ...behind(), ...yards(), ...K.joinery()],
} satisfies BuildingProfile;
