import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, forward, GLASS, nearOnly, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { cornice, fan } from './kit/spadina-crescent-pieces.ts';
import { archWall, cellar, lintel, porchBox, timberRails, voussoirs } from './kit/spadina-harbord-arches.ts';
import { gableKit } from './kit/spadina-harbord-gables.ts';
import { H604 as H, NO_604 } from './kit/spadina-harbord-plan.ts';

const BRICK = '#695143', SEAM = '#7d6c60', SAND = '#97694f', ROUGH = '#6a5c50', TRIM = '#574b40', HUNG = '#7a5143', TILES = '#4b4a49', LINE = '#393938', FRAME = '#4c3a31', WOOD = '#6c6656', WORN = '#7f796a', DOOR = '#6b6357';
const h = gableKit(NO_604, H, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: SAND, shade: '#3a2a22', tiles: TILES, line: LINE, hung: HUNG, joint: '#59392f', trim: TRIM, soffit: '#3f372f' }, 0.3), { K, W, canted: C } = h, { slab, hull, on } = K, A = H.arch;
const x0 = A.c - A.half, x1 = A.c + A.half, f = H.front, left: AB[] = [[H.a0, -2.4], [H.a0, f], [x0, f]], right: AB[] = [[x1, f], ...H.cut!, [H.a1, H.back]], M = { colour: BRICK, kind: 'brick', mortar: SEAM } as const, w = { c: 11.42, half: 0.74, spring: 3.05, top: 3.84 };

const walls = (): RoofPart[] => {
  K.sash(W, 8.66, 9.28, 5.08, 6.86, { sill: false }); K.sash(W, 10.76, 12.12, 5.12, 6.86, { sill: false }); K.sash(C, 0.42, 0.98, 5.12, 6.86, { sill: false }); K.sash(C, 0.42, 0.98, 1.95, 3.8);
  h.along(1, [-6.2, -14.6, -18.4], [[2.1, 3.7], [5.1, 6.6]]); h.along(-1, [-5.6, -9.2, -16.4], [[2.1, 3.6], [5.1, 6.6]]);
  return [
    ...[left, right].flatMap((p) => [K.course(p, 0, 1.08, 0.08, ROUGH, 'rough-stone', '#463b32'), K.course(p, 1.08, 1.34, 0.1, SAND)]), K.course([[H.a0, -2.4], ...h.path, [H.a1, -3]], 4.9, 5.06, 0.08, SAND), K.course([[H.a0, -2.4], ...h.path, [H.a1, -3]], 4.68, 4.9, 0.05, '#5a4436'), K.course([[H.a0, -2.4], ...h.path, [H.a1, -3]], 6.9, 7.16, 0.1, SAND),
    ...fan(W, w.c, 1.95, 2 * w.half, w.spring, w.top - w.spring, { frame: FRAME, sill: SAND }), ...voussoirs(W, w, [SAND, '#8a6049'], { deep: 0.2, k: 20, rows: 2, hood: '#5a4436' }), on(W, 10.2, 10.66, 2.9, 3.02, 0.07, SAND), on(W, 12.18, 12.64, 2.9, 3.02, 0.07, SAND), lintel(C, 0.42, 0.98, 3.84, 0.3, SAND),
    ...cellar(W, 10.72, 12.2, 0.3, 0.95, '#c4c1b8', '#4a4f50', '#c4c1b8', 6), ...cellar(C, 0.42, 0.98, 0.35, 0.95, '#5d5147', '#33393c', false), ...cornice(K, h.path, 7.66, 8.2, 0.42, TRIM, 9), K.course(h.path, 7.55, 7.68, 0.12, TRIM), hull(BRICK, ...[[H.a0 + 0.02, f - 0.02], [12.93, f - 0.02], [H.a1 - 0.02, -1.62], [H.a1 - 0.02, -2.4], [H.a0 + 0.02, -2.4]].flatMap(([a, b]): P3[] => [[a!, b!, 7.5], [a!, b!, 8.2]])), ...K.pipe(K.east(H.a1, H.back, -1.6), -2.0, 0.2, 7.9, '#40332c'),
    ...nearOnly([on(W, 10.22, 10.62, 1.55, 1.85, 0.03, '#d8d5cc'), on(W, 10.27, 10.57, 1.64, 1.76, 0.034, '#a8322c'), on(W, 10.02, 10.26, 2.68, 2.84, 0.03, '#2f3a44')]),
  ];
};
const entrance = (): RoofPart[] => {
  const B = K.front(x0, x1, A.b);
  K.sash(B, 9.3, 9.68, 1.95, 3.4, { sill: false });
  return [
    ...archWall(W, A, A.top + 0.04, M), ...voussoirs(W, A, [SAND, '#8a6049', '#8f5f49'], { deep: 0.21, k: 24, rows: 2, hood: '#5a4436' }), on(W, H.a0, x0, A.spring - 0.13, A.spring, 0.07, SAND), on(W, x1, x1 + 0.46, A.spring - 0.13, A.spring, 0.07, SAND),
    ...porchBox(K, x0, x1, A.b, f, H.floor, A.top + 0.03, '#7a5a49', '#463a32'), ...K.door(B, 8.1, 9.14, H.floor, 3.8, { frame: '#5b5449', leaf: DOOR, panes: [[0.24, 0.55, 0.76, 0.82]], light: 0.32, knob: 'r' }), ...houseNumber(forward(B.F, 0.09), B.s(8.62), 2.3, 0.13, '604', '#26221e', 0.004), ...nearOnly([on(B, 9.17, 9.25, 2.2, 2.42, 0.07, '#9a968c')]),
    ...K.flight(x0 - 0.05, x1 + 0.05, f, H.floor, 7, 0.29, WOOD, WORN), slab(x0 - 0.08, f, x1 + 0.08, f + 0.04, 0, H.floor, WOOD), ...timberRails(K, [x0 - 0.12, x1 + 0.12], f, f + 1.72, H.floor, WORN),
  ];
};
const roofs = (): RoofPart[] => {
  const S = K.east(H.a1 - 0.35, -13.4, -10.4), y = 10.65;
  K.sash(S, -12.9, -12.1, 9.3, 10.3, { sill: false }); K.sash(S, -11.7, -10.9, 9.3, 10.3, { sill: false });
  return [
    ...h.gable({ windows: [[9.72, 10.5], [10.74, 11.52]], y0: 8.52, y1: 9.42, frame: '#64574a', ledge: 9.72, boards: 0.26 }), ...h.roof(), ...h.backGable(), ...h.sideDormer(1, -8.2, 1.5, 9.65, 10.45),
    hull('#59564f', ...[-13.4, -10.4].flatMap((b): P3[] => [[H.a1 - 0.35, b, 8.2], [H.a1 - 0.35, b, y], [11.1, b, y + 0.18], [11.1, b, 10.4]])), ...K.slope([[H.a1 - 0.1, -13.6, y], [H.a1 - 0.1, -10.2, y], [11.0, -10.2, y + 0.3], [11.0, -13.6, y + 0.3]], TILES, LINE, 0.08), ...h.chimney(8.6, -11.6, 11.6, 0.55, 0.95, 2),
  ];
};
const yard = (): RoofPart[] => {
  const B = K.back(9.8, 13.45, -23.2), R = K.back(H.a0, H.a1, H.back);
  K.sash(B, 11.2, 12.1, 4.4, 5.9); K.sash(B, 11.9, 12.8, 1.5, 3.0); K.sash(R, 8.1, 8.9, 5.0, 6.5); K.sash(R, 8.1, 8.9, 1.9, 3.5);
  return [
    slab(9.7, -23.3, 13.55, H.back, 6.88, 7.0, '#55534f'), K.course([[13.45, H.back], [13.45, -23.2], [9.8, -23.2], [9.8, H.back]], 6.7, 6.98, 0.08, TRIM), ...K.door(B, 10.2, 11.1, 0.2, 2.3, { frame: FRAME, leaf: '#5a5a55' }), K.paving(8.0, 1.6, 9.8, 4.95, CONCRETE), ...shrub(K, 12.4, 0.35, 0.4, 0.45, 6041), ...shrub(K, 11.2, 0.3, 0.3, 0.35, 6042),
  ];
};

export default {
  osm: NO_604.osm, name: '604 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: SAND, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(8.62, A.b), width: 0.95, height: 3.6, shape: 'rect' }],
  roofParts: [...walls(), ...entrance(), ...roofs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
