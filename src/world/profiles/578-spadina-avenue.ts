import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { H578 as H, NO_578 } from './kit/spadina-willcocks-plan.ts';

const STUCCO = '#a99d8a', JOINT = '#93887a', TRIM = '#b4a995', STONE = '#ada18d', TILES = '#7d8184', LINE = '#6a6e71', FRAME = '#8f8779', WHITE = '#c9c6bd', FLAT = '#5c6063';
const K = houseKit(NO_578, { brick: STUCCO, mortar: JOINT, frame: FRAME, sill: TRIM, surface: 'stucco', shade: '#5f574b' }), { slab, hull, on } = K, F = K.front(H.step.a0, H.step.a1, H.front), G = H.gable, B = H.box, P = H.porch;
const street: [number, number][] = [[H.a0, H.left], [H.step.a0, H.left], [H.step.a0, H.front], [H.step.a1, H.front], [H.step.a1, H.right], [H.a1, H.right]];
const balconet = (a0: number, a1: number, y: number): RoofPart[] => [...K.fence([[a0, H.front + 0.02, y], [a0, H.front + 0.3, y], [a1, H.front + 0.3, y], [a1, H.front + 0.02, y]], 1.05, IRON, { pitch: 0.12 }), slab(a0 - 0.05, H.front, a1 + 0.05, H.front + 0.36, y - 0.16, y, TRIM)];
const surround = (S: Side, a0: number, a1: number, y0: number, y1: number): RoofPart[] => [on(S, a0 - 0.2, a0 - 0.05, y0, y1 + 0.16, 0.06, TRIM), on(S, a1 + 0.05, a1 + 0.2, y0, y1 + 0.16, 0.06, TRIM), on(S, a0 - 0.2, a1 + 0.2, y1 + 0.05, y1 + 0.17, 0.06, TRIM), on(S, a0 - 0.28, a1 + 0.28, y1 + 0.16, y1 + 0.3, 0.14, TRIM)];

const front = (): RoofPart[] => {
  const tall = [-22.5, -19.85, -17.0], gableWall = (b: number, ...p: [number, number][]): RoofPart => hull(STUCCO, ...[b, b - 0.3].flatMap((v) => p.map(([a, y]): P3 => [a, v, y]))), on1 = (a: number): number => (a < G.a ? G.y - ((G.a - a) / (G.a - G.left.a)) * (G.y - G.left.y) : G.y - ((a - G.a) / (G.right.a - G.a)) * (G.y - G.right.y)) - 0.12;
  for (const a of tall) K.sash(F, a - 0.5, a + 0.5, 5.0, 7.35, { lights: 2, rail: 0, sill: false });
  K.sash(F, -22.2, -20.75, 9.0, 10.3, { lights: 3, rail: 0 }); K.sash(K.front(B.a0, B.a1, B.b), -22.15, -20.35, 2.15, 3.8, { lights: 3, rail: 0 });
  return [
    K.course(street, 0, 4.4, 0.06, STONE, 'stone', JOINT), K.course(street, 4.4, 4.62, 0.12, TRIM), ...tall.flatMap((a) => [...surround(F, a - 0.5, a + 0.5, 5.0, 7.35), ...balconet(a - 0.78, a + 0.78, 5.0)]), slab(B.a0, H.front, B.a1, B.b, B.y0, B.y1, STUCCO), slab(B.a0 - 0.08, H.front, B.a1 + 0.08, B.b + 0.1, B.y1 - 0.18, B.y1 + 0.04, TRIM), ...surround(K.front(B.a0, B.a1, B.b), -22.15, -20.35, 2.15, 3.8),
    gableWall(H.front, [H.step.a0, H.top - 0.1], [-19.15, H.top - 0.1], [-19.15, on1(-19.15)], [G.a, on1(G.a)], [H.step.a0, on1(H.step.a0)]), gableWall(H.left, [H.a0, H.top - 0.1], [H.step.a0 + 0.05, H.top - 0.1], [H.step.a0 + 0.05, on1(H.step.a0)], [H.a0, on1(H.a0)]), on(F, -22.45, -20.5, 8.72, 8.86, 0.1, TRIM), on(F, -22.4, -20.55, 10.32, 10.46, 0.09, TRIM),
    hull(STUCCO, ...[H.a0, H.a0 + 0.3].flatMap((a): P3[] => [[a, H.left, H.top - 0.1], [a, -11.7, H.top - 0.1], [a, H.left, 9.4], [a, -11.7, 9.4]])),
  ];
};
const roofs = (): RoofPart[] => {
  const Q = H.block, X = H.cross, c = (Q.a0 + Q.a1) / 2, e = 11.35, rim = (g: number, y: number): P3[] => [[Q.a0 - g, Q.b, y], [Q.a1 + g, Q.b, y], [Q.a1 + g, H.front + g, y], [Q.a0 - g, H.front + g, y]], ends = [[-26.15, -1], [H.a1, 1]] as const, half = (X.b - X.b0), north = K.east(-14.9, -11.2, -2.3);
  for (const b of [-4.2, -7.4]) K.sash(north, b - 0.4, b + 0.4, 9.3, 10.4, { rail: 0 });
  const dormer = (a: number): RoofPart[] => { const w = 0.95, b = -15.9, y = 9.35, S = K.back(a - w, a + w, b); K.sash(S, a - 0.65, a + 0.65, y + 0.2, y + 1.45, { lights: 2, rail: 0, frame: WHITE, sill: WHITE }); return [hull(WHITE, ...[b, -13.6].flatMap((v): P3[] => [[a - w, v, y - 0.3], [a + w, v, y - 0.3], [a - w, v, y + 1.6], [a + w, v, y + 1.6], [a, v, y + 2.45]])), ...([-1, 1] as const).flatMap((k) => K.slope([[a + k * (w + 0.2), b - 0.25, y + 1.5], [a, b - 0.25, y + 2.6], [a, -13.4, y + 2.6], [a + k * (w + 0.2), -13.4, y + 1.5]], TILES, LINE, 0.1))]; };
  return [
    ...K.pitched('b', G.a, G.left.a, G.right.a, X.b, H.front + 0.3, G.y, G.left.y, TILES, LINE, { thick: 0.16, pitch: 0.2, yFoot1: G.right.y }), ...([[G.left.a, G.left.y], [G.right.a, G.right.y]] as const).map(([a, y]) => hull(TRIM, ...[H.front + 0.34, H.front + 0.26].flatMap((b): P3[] => [[a, b, y + 0.02], [G.a, b, G.y + 0.03], [a, b, y - 0.24], [G.a, b, G.y - 0.26]]))),
    hull(TRIM, ...rim(0.04, 10.55), ...rim(0.5, e)), slab(Q.a0 - 0.52, Q.b, Q.a1 + 0.52, H.front + 0.52, e, e + 0.1, TRIM), hull(TILES, ...rim(0.35, e + 0.09), [c, -2.7, 12.5], [c, -3.4, 12.5]), slab(Q.a0, Q.b, Q.a1, H.front, 10.9, e, STUCCO),
    ...deck(K, H.block.a0, -11.2, -14.9, Q.b, H.attic + 0.9, FLAT, TRIM), ...deck(K, Q.a1, Q.b, -14.9, -2.3, H.attic + 0.9, FLAT, TRIM), ...deck(K, -14.95, -11.4, H.a1, H.right, H.top, FLAT, TRIM, 0.3), slab(H.step.a1 - 1.2, H.right, H.a1, H.right + 0.12, H.top - 0.1, H.top + 0.35, TRIM), slab(-18.4, -10.2, -17.5, -9.2, 10.9, 11.15, '#8d9497'), slab(-17.0, -10.2, -16.1, -9.2, 10.9, 11.15, '#8d9497'),
    ...K.pitched('a', X.b, X.b0 - 0.1, X.b + half * 0.9, -26.45, H.a1 + 0.25, X.y, 8.95, TILES, LINE, { thick: 0.16, pitch: 0.2 }), ...ends.flatMap(([a, k]) => peak(K, k > 0 ? [a, -9.7] : [a, H.back], k > 0 ? [a, H.back] : [a, -9.7], { at: X.b, half, foot: 8.95, y: X.y }, H.top - 0.08, STUCCO, 'stucco', JOINT)),
    ...ends.flatMap(([a, k]) => ([-1, 1] as const).map((j) => hull(WHITE, ...[a + k * 0.24, a + k * 0.3].flatMap((v): P3[] => [[v, X.b + j * half, 8.98], [v, X.b, X.y + 0.02], [v, X.b + j * half, 8.75], [v, X.b, X.y - 0.24]])))), ...dormer(-23.2), ...dormer(-18.0),
    hull(STUCCO, ...[-4.9, -2.7].flatMap((b): P3[] => [[-24.75, b, 9.6], [-22.4, b, 9.6], [-24.75, b, 11.2], [-22.4, b, 11.6]])), hull(FLAT, ...[-5.05, -2.55].flatMap((b): P3[] => [[-24.95, b, 11.18], [-22.3, b, 11.62], [-24.95, b, 11.3], [-22.3, b, 11.74]])), K.on(K.west(-24.75, -4.9, -2.7), -4.4, -3.2, 10.0, 10.9, 0.05, GLASS),
  ];
};
const porch = (): RoofPart[] => {
  const f = H.floor, n = 7, up = f / n, t = 0.29, b0 = H.front - 0.02, b1 = 0.4, foot = P.a0 - t * (n - 1), out = K.front(P.a0, P.a1, 2.45);
  const column = (a: number, b: number): RoofPart[] => [slab(a - 0.14, b - 0.14, a + 0.14, b + 0.14, f, P.y0, TRIM), ...nearOnly([slab(a - 0.2, b - 0.2, a + 0.2, b + 0.2, f, f + 0.18, TRIM), slab(a - 0.2, b - 0.2, a + 0.2, b + 0.2, P.y0 - 0.16, P.y0, TRIM)])];
  const door = (a0: number, a1: number, number: string, at: number): RoofPart[] => [...K.door(F, a0, a1, f, 3.95, { frame: TRIM, leaf: '#6b5a48', panes: [[0.2, 0.08, 0.8, 0.94]], light: 0.5, knob: 'l', out: 0.09 }), ...nearOnly([on(F, at - 0.12, at + 0.12, 2.95, 3.2, 0.09, '#2a2c2d'), on(F, at - 0.24, at + 0.24, 2.3, 2.5, 0.16, '#232526'), on(F, at - 0.1, at + 0.1, 3.4, 3.8, 0.2, '#1f2021')]), ...houseNumber(K.front(at - 0.5, at + 0.5, H.front + 0.09).F, 0.5, 3.0, 0.15, number, '#c9c8c2', 0.012)];
  return [
    slab(P.a0, b0, H.step.a1, P.b, 0, f, STONE), slab(H.step.a1 - 0.05, H.right, P.a1, P.b, 0, f, STONE), ...column(P.a0 + 0.2, P.b - 0.2), ...column(P.a1 - 0.2, P.b - 0.2), slab(P.a0 - 0.35, H.right, P.a1 + 0.25, P.b + 0.15, P.y0, P.y0 + 0.28, TRIM), slab(P.a0 - 0.5, H.right, P.a1 + 0.35, P.b + 0.3, P.y0 + 0.28, P.y1, TRIM), slab(P.a0 - 0.1, H.right, P.a1, P.b, P.y0 - 0.05, P.y0 + 0.02, '#c3c4c4'),
    ...door(-17.8, -16.85, '2', -18.2), ...door(-16.35, -15.4, '3', -16.6), ...range(n - 1).map((i) => slab(P.a0 - t * (i + 1), b0, P.a0 + 0.12, b1, 0, f - up * (i + 1), STONE)), ...nearOnly(range(n).map((i) => slab(P.a0 - t * i - 0.012, b0 + 0.02, P.a0 - t * i + 0.05, b1 - 0.02, f - up * i - 0.05, f - up * i + 0.004, '#c0b7a5'))),
    ...K.fence([[P.a0 + 0.2, b1, f], [P.a0, b1, f], [foot + 0.05, b1, up]], 0.95, IRON, { pitch: 0.13 }), ...K.fence([[P.a0 + 0.35, P.b - 0.1, f], [P.a1 - 0.35, P.b - 0.1, f], [P.a1 - 0.15, H.right + 0.1, f]], 0.95, IRON), slab(-21.6, -0.72, foot - 0.02, 1.3, 0, 0.04, '#a39b8d'),
    ...nearOnly([{ type: 'scoreLines', dir: 'ribs', pitch: 0.1, width: 0.035, out: 0.01, colour: WHITE, faces: [[out.F.at3(1.0, 0, 0.1), out.F.at3(4.1, 0, 0.1), out.F.at3(4.1, 0, 1.2), out.F.at3(1.0, 0, 1.2)]] }, { type: 'scoreLines', dir: 'courses', pitch: 0.1, width: 0.035, out: 0.012, colour: WHITE, faces: [[out.F.at3(1.0, 0, 0.1), out.F.at3(4.1, 0, 0.1), out.F.at3(4.1, 0, 1.2), out.F.at3(1.0, 0, 1.2)]] }]),
    slab(-17.4, 2.41, -14.2, 2.43, 0.05, 1.22, '#a8a69d'), slab(-17.4, 2.4, -14.2, 2.5, 1.2, 1.28, WHITE), ...[-17.35, -15.8, -14.25].map((a) => slab(a - 0.06, 2.39, a + 0.06, 2.51, 0, 1.38, WHITE)),
  ];
};
const yard = (): RoofPart[] => {
  const S = K.west(H.a0, -11.7, H.left);
  for (const b of [-4.0, -6.0]) K.sash(S, b - 0.35, b + 0.35, 5.2, 6.8, { rail: 0 });
  K.sash(S, -5.4, -4.6, 1.9, 3.6, { rail: 0 });
  return [
    ...K.door(S, -9.6, -8.6, 0.3, 2.8, { frame: TRIM, leaf: '#5b4a3a', panes: [[0.2, 0.3, 0.8, 0.92]], out: 0.08 }), slab(H.a0 - 1.0, -10.1, H.a0, -8.1, 3.1, 3.5, TRIM), slab(H.a0 - 0.9, -9.9, H.a0, -8.3, 0, 0.3, STONE), ...K.pipe(K.front(H.step.a0, H.step.a1, H.front), -23.55, 0.2, 8.6, TRIM), slab(H.a0 - 1.55, -9, H.a0 - 1.47, 0.6, 0.05, 1.5, WHITE),
    K.paving(-21.6, 1.2, -20.0, 6.3, '#a39b8d'), K.bed(-24.0, 1.85), ...shrub(K, -24.0, 1.8, 0.55, 0.7, 5781, ['#7a6a48', '#6b7a3e', '#57613a']), K.bed(-16.3, 3.5), ...shrub(K, -16.2, 3.5, 0.6, 0.7, 5782), hull('#3f5230', ...range(6).flatMap((i): P3[] => { const u = i * 1.047; return [[-19.3 + 0.32 * Math.cos(u), 1.0 + 0.32 * Math.sin(u), 0.1], [-19.3 + 0.24 * Math.cos(u), 1.0 + 0.24 * Math.sin(u), 0.9]]; }), [-19.3, 1.0, 2.0]),
    ...[-22.0, -21.3].map((a) => hull('#77736b', ...([[0.2, 0], [0.28, 0.45]] as const).flatMap(([r, y]): P3[] => [[a - r, 0.0 - r, y], [a + r, 0.0 - r, y], [a + r, r, y], [a - r, r, y]]))),
  ];
};

export default {
  osm: NO_578.osm, name: '578 Spadina Avenue',
  style: 'blank', wall: STUCCO, roof: TILES, trim: TRIM, glass: GLASS, surface: 'stucco', mortar: JOINT,
  doors: [{ wall: K.ab(-17.32, H.front), width: 0.85, height: 3.6, shape: 'rect' }, { wall: K.ab(-15.87, H.front), width: 0.85, height: 3.6, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
