import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range, shrub, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { BOXES, CORNER as C, NO_207 } from './kit/beverley-east-south-plan.ts';
import { EARTH, yards } from './kit/beverley-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BUFF = '#a59276', SEAM = '#91806a', BOARDS = '#3f3632', GROOVE = '#322b28', CREAM = '#b3a689', METAL = '#a3a5a5', FRAME = '#b7b2a4', PALE = '#cfccc3', STEEL = '#7f8486', CANOPY = '#53504c', DOOR = '#2c2b2c', ROLL = '#8d9296', JOIN = '#7a7f83', FLASH = '#c9c7c0', SHEDS = '#7b6a55';
const K = houseKit(NO_207, { brick: BUFF, mortar: SEAM, frame: FRAME, sill: false, shade: '#4d4334' }), { slab } = K, X = C.boxes, E = C.face - 0.1;
const W = K.lift(K.front(C.a0, C.a1, C.west), 0.09), L = K.lift(K.back(C.a0, C.a1, C.east), 0.09), N = K.lift(K.west(C.step, C.east, C.west), 0.09);
const pane = (S: Side, p: number, q: number, y0: number, y1: number, o: { lights?: number; rail?: number; frame?: string } = {}): void => K.sash(S, p, q, y0, y1, { rail: o.rail ?? 0, lights: o.lights, frame: o.frame });
const juliet = (S: Side, p: number, q: number, y0: number, y1: number, out: number): RoofPart[] => [K.on(S, p, q, y0, y0 + 0.08, out, STEEL), K.on(S, p, q, y1 - 0.05, y1, out, STEEL, out - 0.05), ...nearOnly([...range(11).map((i) => { const a = Math.min(p, q) + 0.02 + (i * (Math.abs(q - p) - 0.04)) / 10; return K.on(S, a - 0.012, a + 0.012, y0, y1, out, STEEL, out - 0.03); }), ...[p, q].flatMap((a) => range(4).map((i) => K.on(S, a - 0.015, a + 0.015, y0, y1, 0.12 + (i * out) / 4, STEEL, 0.09 + (i * out) / 4)))]), ...[p, q].map((a) => K.on(S, a - 0.02, a + 0.02, y1 - 0.05, y1, out, STEEL, 0))];

const west = (): RoofPart[] => {
  pane(W, 125.6, 128.1, 1.25, 2.55, { lights: 3 }); pane(W, 128.72, 129.12, 9.0, 10.9, { frame: PALE });
  const Q = K.lift(K.front(128.7, 132.1, -0.2), 0.1); for (const [y0, y1] of [[4.15, 5.7], [5.82, 7.4]] as const) pane(Q, 129.2, 131.75, y0, y1, { lights: 3, frame: PALE });
  pane(W, 129.6, 131.95, 2.3, 2.76, { lights: 4 }); pane(W, 129.65, 130.85, 0.6, 1.85, { lights: 2 }); pane(W, 135.05, 135.9, 9.45, 11.25, { frame: PALE }); pane(W, 135.05, 135.9, 2.4, 4.05, { frame: PALE });
  const box = [[128.7, C.west], [128.7, -0.2], [132.1, -0.2], [132.1, C.west]] as const;
  return [
    K.on(W, 125.6, 128.1, 0.05, 1.2, 0.02, BOARDS), ...nearOnly(range(6).map((i) => K.on(W, 125.6, 128.1, 0.2 + i * 0.17, 0.215 + i * 0.17, 0.03, GROOVE))),
    slab(128.72, C.west, 132.08, -0.24, 3.05, 8.45, BOARDS), K.course(box, 3.05, 8.45, 0.05, BOARDS, 'siding'), K.course(box, 8.42, 8.52, 0.1, '#5a504a'), K.course(box, 3.0, 3.08, 0.08, '#5a504a'),
    slab(129.3, C.west, 132.45, 0.1, 2.02, 2.2, CANOPY), ...K.door(W, 131.0, 132.05, 0.12, 2.0, { frame: BOARDS, leaf: DOOR, knob: 'l' }), slab(130.9, C.west, 132.2, -0.1, 0, 0.12, '#97948d'), ...houseNumber(W.F, W.s(131.5), 1.6, 0.12, '207', '#a9a69d', 0.1), ...nearOnly([K.on(W, 132.5, 132.8, 1.1, 1.35, 0.14, '#9b9c9b'), ...[[125.0, 3.0], [134.2, 1.4], [134.2, 4.3]].map(([a, y]) => K.on(W, a! - 0.1, a! + 0.1, y!, y! + 0.18, 0.05, PALE))]),
    ...[[4.1, 5.3], [7.5, 9.4]].map(([y0, y1]) => K.on(W, 135.0, 135.95, y0!, y1!, 0.02, BOARDS)), ...K.door(W, 135.05, 135.9, 5.35, 7.45, { frame: PALE, leaf: '#b9b7b0', panes: [[0.12, 0.06, 0.88, 0.94]] }), ...juliet(W, 134.78, 136.05, 4.95, 6.15, 0.7),
    ...[1.5, 4.9, 8.25].map((y) => slab(C.a1, BOXES[0]!, C.face + 0.08, BOXES[0]! + 0.1, y, y + 0.06, FLASH)),
  ];
};
const unit = (b: number, i: number): RoofPart[] => {
  const S = K.lift(K.east(C.face, b - X.wide, b), 0.1), R = K.lift(K.east(C.a1, b - X.pitch, b - X.wide), 0.09), Q = K.lift(K.back(C.a1, C.face, b - X.wide), 0.1), path = [[C.a1, b], [C.face, b], [C.face, b - X.wide], [C.a1, b - X.wide]] as const;
  pane(S, b - 0.3, b - 1.1, 0.5, 1.95, { frame: PALE }); pane(S, b - 1.5, b - 2.95, 0.5, 1.95, { frame: PALE }); pane(S, b - 0.3, b - 1.95, 3.4, 4.8, { lights: 2, frame: PALE }); pane(S, b - 2.15, b - 3.0, 3.4, 4.8, { frame: PALE }); for (const [p, q] of [[0.3, 1.2], [2.1, 3.0]] as const) pane(S, b - p, b - q, 6.1, 7.75, { frame: PALE });
  for (const [y0, y1] of [[3.4, 4.8], [6.1, 7.75]] as const) pane(Q, 139.0, 139.6, y0, y1, { frame: PALE });
  if (i === 0) for (const [y0, y1] of [[0.5, 1.95], [3.4, 4.8], [6.1, 7.75]] as const) pane(K.lift(K.front(C.a1, C.face, b), 0.1), 138.75, 139.6, y0, y1, { frame: PALE });
  const fin = b - X.pitch, last = i === BOXES.length - 1;
  return [
    K.course(path, 0.15, X.y - 0.1, 0.06, BOARDS, 'siding'), K.course(path, X.y - 0.12, X.y + 0.03, 0.1, '#5a504a'), K.course(path, 0, 0.18, 0.05, '#8c887e'), ...[2.05, 5.0, 8.0].map((y) => K.course(path, y, y + 0.07, 0.09, FLASH)), slab(C.a1, b - X.wide + 0.02, C.face - 0.02, b - 0.02, X.y, X.y + 0.05, METAL),
    ...(last ? [] : [
      ...K.door(R, b - X.wide - 0.15, b - X.wide - 1.12, 0.14, 2.42, { frame: BOARDS, leaf: DOOR, light: 0.35, knob: 'r' }), slab(C.a1, fin + X.fin, C.face - 0.1, b - X.wide, 2.62, 2.8, CANOPY), slab(C.a1, fin + X.fin, C.face + 0.1, b - X.wide, 0, 0.13, '#97948d'), pane(R, b - X.wide - 0.2, b - X.wide - 1.05, 3.4, 5.0, { frame: PALE }), pane(R, b - X.wide - 0.2, b - X.wide - 1.05, 6.1, 7.75, { frame: PALE }),
      K.block4(C.a1 - 0.3, fin, C.face, fin + X.fin, 0, 10.1, BUFF, 'brick', SEAM), slab(C.a1 - 0.3, fin - 0.03, C.face + 0.04, fin + X.fin + 0.03, 10.1, 10.17, FLASH),
    ].filter((p): p is RoofPart => p !== undefined)),
  ];
};
const east = (): RoofPart[] => {
  const S = K.lift(K.east(E, C.east, -34.05), 0.09); pane(L, 130.6, 133.0, 4.2, 5.75, { lights: 2, frame: PALE }); pane(L, 130.6, 133.0, 5.85, 7.4, { lights: 2, frame: PALE }); pane(L, 131.0, 132.4, 8.9, 10.3, { frame: PALE }); pane(L, 135.6, 136.6, 5.9, 7.6, { frame: PALE });
  const roll = (p: number, q: number, y: number): RoofPart[] => [K.on(L, p - 0.1, q + 0.1, 0, y + 0.1, 0.02, '#b9b4a6'), K.on(L, p, q, 0.02, y, 0.05, ROLL), ...nearOnly(range(14).map((i) => K.on(L, p, q, 0.12 + i * (y / 14.5), 0.135 + i * (y / 14.5), 0.06, JOIN)))];
  return [
    ...K.door(S, -34.3, -35.35, 5.95, 8.1, { frame: PALE, leaf: '#b9b7b0', panes: [[0.12, 0.06, 0.88, 0.94]] }), ...juliet(S, -34.1, -35.75, 5.8, 7.1, 0.7), slab(E, -35.7, E + 0.9, -34.05, 2.75, 2.92, CANOPY), ...K.door(S, -34.2, -35.2, 0.14, 2.6, { frame: BOARDS, leaf: DOOR, light: 0.3, knob: 'r' }), slab(E, -35.6, E + 0.9, -34.05, 0, 0.13, '#97948d'), ...houseNumber(S.F, S.s(-35.5), 1.9, 0.14, '8', '#4d4a45', 0.02), ...nearOnly([K.on(S, -35.5, -35.8, 1.2, 1.45, 0.12, '#8f9091')]), slab(C.a1, C.east - 0.04, E + 0.04, -34.02, 10.28, 10.4, FLASH),
    ...roll(130.4, 134.9, 2.3), ...roll(125.8, 130.0, 2.2), ...nearOnly([135.6, 136.2, 136.8, 137.4].map((a) => K.on(L, a, a + 0.38, 0.7, 1.35, 0.16, '#9a9c9c'))), K.on(L, 135.4, 137.9, 0.3, 0.38, 0.08, '#8a8c8c'), ...nearOnly([K.on(L, 134.4, 134.65, 3.0, 3.3, 0.2, '#3a3a3a')]),
  ];
};
const north = (): RoofPart[] => {
  const pitch = (C.west - C.east) / 7;
  return [
    slab(C.step - 0.8, C.east - 0.7, 139.35, C.west + 0.85, C.top - 0.1, C.top + 0.02, '#b8ab94'), slab(C.step - 0.85, C.east - 0.75, 139.4, C.west + 0.9, C.top, C.roof, CREAM), slab(C.step - 0.7, C.east - 0.6, 139.25, C.west + 0.75, C.roof, C.roof + 0.05, METAL), ...[-6, -13, -20, -27, -33].map((b) => slab(133.0, b - 0.6, 134.4, b + 0.6, C.roof, C.roof + 0.75, '#8f9292')),
    K.course([[C.a1, C.west], [C.a1, C.east]], X.y - 0.1, C.top, 0.03, CREAM, 'stucco'), K.course([[C.step, C.east], [C.step, C.west]], C.strip, C.top, 0.06, CREAM, 'stucco'), ...deck(K, C.a0, C.east, C.step, C.west, C.strip, '#8b8880', FLASH, 0.06),
    ...([[[C.a0, C.east], [C.a0, C.west]], [[C.a0, C.west], [C.step, C.west]], [[C.step, C.east], [C.a0, C.east]]] as const).map((q) => K.course(q, C.strip, C.parapet - 0.05, 0.02, BUFF, 'brick', SEAM, { depth: 0.24, closed: true })), slab(C.a0 - 0.05, C.east - 0.04, C.a0 + 0.26, C.west + 0.04, C.parapet - 0.06, C.parapet, FLASH), slab(C.a0, C.west - 0.24, C.step, C.west + 0.05, C.parapet - 0.06, C.parapet, FLASH), slab(C.a0, C.east - 0.05, C.step, C.east + 0.24, C.parapet - 0.06, C.parapet, FLASH),
    ...range(7).flatMap((i) => { const b = C.west - pitch * (i + 0.5); pane(N, b - 1.6, b - 0.1, 7.2, 8.6, { lights: 2, frame: PALE }); pane(N, b + 0.7, b + 1.6, 7.2, 8.6, { frame: PALE }); pane(N, b - 0.9, b + 0.9, 9.5, 10.6, { lights: 3, frame: PALE }); pane(N, b - 1.4, b + 0.5, 3.8, 6.0, { lights: 2, frame: PALE }); return i ? [slab(C.a0 + 0.24, b + pitch / 2 - 0.04, C.step, b + pitch / 2 + 0.04, C.strip, C.strip + 1.7, SHEDS)] : []; }),
    ...K.fence([[C.a0 + 0.12, C.west - 0.12, C.parapet], [C.step - 0.1, C.west - 0.12, C.parapet]], 0.4, STEEL, { pitch: 0.6, rail: 0.05 }), ...range(6).flatMap((i) => shrub(K, C.a0 + 0.7 + i * 0.6, C.west - 0.75, 0.27, 1.5 + (i % 3) * 0.15, 2070 + i, ['#2f4527', '#3a5230', '#263a20']).map((p) => lifted(p, C.strip))),
  ];
};
function lifted(p: RoofPart, up: number): RoofPart {
  const q = structuredClone(p) as unknown; const walk = (v: unknown): void => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'corners') (x as [number, number, number][]).forEach((c) => { c[1] += up; }); else walk(x); } }; walk(q); return q as RoofPart;
}
const yard = (): RoofPart[] => [
  ...range(7).flatMap((i) => shrub(K, 133.1 + i * 0.95, -0.05, 0.55, 0.75, 2080 + i, ['#3f5730', '#4d683b', '#314526'])), ...range(4).flatMap((i) => shrub(K, 125.4 + i * 0.95, -0.1, 0.5, 0.65, 2090 + i, ['#3f5730', '#4d683b', '#314526'])),
  ...[1, 3, 5].flatMap((i) => { const b = BOXES[i]! - 1.5; return [slab(140.5, b - 0.8, 141.35, b + 0.8, 0, 1.1, SHEDS), slab(140.44, b - 0.86, 141.41, b + 0.86, 1.1, 1.18, '#9c9281'), ...nearOnly(range(7).map((j) => slab(141.35, b - 0.72 + j * 0.24, 141.365, b - 0.7 + j * 0.24, 0.05, 1.08, '#5c4f40')))]; }), ...[0, 2, 4, 6].flatMap((i) => shrub(K, 140.9, BOXES[i]! - 1.4, 0.5, 0.95, 2100 + i, ['#7b8550', '#939a63', '#5e683c'])),
];
export default {
  osm: NO_207.osm, name: '207 Beverley Street', style: 'blank', wall: BUFF, roof: METAL, trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(131.5, C.west), width: 1.0, height: 2.0, shape: 'rect' }, ...BOXES.slice(0, 6).map((b) => ({ wall: K.ab(C.a1, b - X.wide - 0.63), width: 0.9, height: 2.1, shape: 'rect' as const })), { wall: K.ab(E, -34.7), width: 0.9, height: 2.2, shape: 'rect' }],
  roofParts: [...west(), ...BOXES.flatMap(unit), ...east(), ...north(), ...yard(), ...yards(K, NO_207, [EARTH, EARTH]), ...BOXES.slice(0, 6).map((b) => K.paving(C.face, b - X.wide - 1.1, 141.6, b - X.wide - 0.05, '#97948d', 0.125)), K.paving(130.9, -0.7, 132.2, 0.5, '#97948d', 0.125), K.paving(E, -35.4, 141.6, -34.2, '#97948d', 0.125), ...K.joinery()],
} satisfies BuildingProfile;
