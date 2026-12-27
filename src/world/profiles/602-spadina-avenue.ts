import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { cornice } from './kit/spadina-crescent-pieces.ts';
import { archWall, cellar, cheeks, lintel, porchBox, voussoirs } from './kit/spadina-harbord-arches.ts';
import { gableKit } from './kit/spadina-harbord-gables.ts';
import { H602 as H, LOGGIA_602 as L, NO_602 } from './kit/spadina-harbord-plan.ts';

const BRICK = '#6d4c3e', SEAM = '#8b7668', DEEP = '#6a4537', STONE = '#8b7768', ROUGH = '#6f6053', TRIM = '#6d6052', HUNG = '#7d5243', TILES = '#4d4b49', LINE = '#3b3a39', FRAME = '#54463c', GREY = '#8d8e8b';
const h = gableKit(NO_602, H, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#432c24', tiles: TILES, line: LINE, hung: HUNG, joint: '#5c3a30', trim: TRIM, soffit: '#4c443c' }), { K, W, canted: C } = h, { slab, hull, on } = K, A = H.arch;
const x0 = A.c - A.half, x1 = A.c + A.half, left: AB[] = [[H.a0, -2], [H.a0, 0], [x0, 0]], right: AB[] = [[x1, 0], ...H.cut!, [H.a1, H.back]], M = { colour: BRICK, kind: 'brick', mortar: SEAM } as const;

const walls = (): RoofPart[] => {
  for (const [y0, y1] of [[2.0, 3.72], [5.02, 6.62]] as const) { K.sash(W, 3.42, 4.66, y0, y1, { rail: 0.28, sill: false }); K.sash(C, 0.56, 1.18, y0, y1, { sill: false }); }
  h.along(1, [-6.3, -12.4, -16.6], [[2.1, 3.7], [5.1, 6.6]]); h.along(-1, [-5.2, -13.8, -17.2], [[2.1, 3.6], [5.1, 6.5]]);
  return [
    ...[left, right].flatMap((p) => [K.course(p, 0, 1.12, 0.08, ROUGH, 'rough-stone', '#4d423a'), K.course(p, 1.12, 1.4, 0.1, STONE)]), K.course(h.path, 4.68, 4.88, 0.12, STONE), ...h.teeth(4.5, 0.18, STONE, 0.09, 0.2),
    lintel(W, 3.42, 4.66, 3.74, 0.32, STONE, 0.22), lintel(C, 0.56, 1.18, 3.74, 0.32, STONE), lintel(W, 3.42, 4.66, 6.66, 0.34, STONE, 0.22), lintel(C, 0.56, 1.18, 6.66, 0.34, STONE), on(W, 3.24, 4.84, 1.82, 1.99, 0.12, STONE), on(C, 0.44, 1.3, 1.82, 1.99, 0.12, STONE),
    ...cellar(W, 3.35, 4.62, 0.35, 0.95, '#5d5147', '#4a5257', '#2c2624', 6), ...cellar(C, 0.55, 1.1, 0.35, 0.95, '#5d5147', '#3b4247', '#2c2624', 3), ...cornice(K, h.path, 7.22, 7.6, 0.3, TRIM, 6), ...K.pipe(K.east(H.a1, H.back, H.cut![1][1]), -1.55, 0.2, 7.9, '#4c3a33'),
  ];
};
const entrance = (): RoofPart[] => {
  const B = K.front(x0, x1, A.b), V = K.front(L.a0, L.a1, L.b), E = K.west(L.a1, L.b, 0), y = L.head;
  K.sash(V, 1.75, 2.35, L.floor + 0.25, y - 0.3, { sill: false });
  return [
    ...archWall(W, A, A.top + 0.04, M), ...voussoirs(W, A, [BRICK, DEEP], { deep: 0.2, k: 26, rows: 2, hood: DEEP }), on(W, H.a0, x0, A.spring - 0.12, A.spring, 0.07, DEEP), on(W, x1, x1 + 0.52, A.spring - 0.12, A.spring, 0.07, DEEP),
    ...porchBox(K, x0, x1, A.b, 0, H.floor, A.top + 0.03, GREY, '#4b4038'), ...K.door(B, 1.45, 2.42, H.floor, 3.42, { frame: '#4c3c33', leaf: '#5d4437', panes: [[0.2, 0.62, 0.8, 0.93]], light: 0.2, knob: 'l' }),
    ...K.flight(x0 - 0.1, x1 + 0.1, 0, H.floor, 6, 0.3, GREY, '#a3a4a0'), slab(x0 - 0.12, 0, x1 + 0.12, 0.05, 0, H.floor, GREY), ...cheeks(K, [[x0 - 0.42, x0 - 0.1], [x1 + 0.1, x1 + 0.42]], 0, 1.75, H.floor + 0.1, 0.35, GREY),
    hull(BRICK, ...[L.b, -0.02].flatMap((b): P3[] => [[L.a0 + 0.02, b, y], [L.a1, b, y], [L.a0 + 0.02, b, H.top], [L.a1, b, H.top]])), K.course([[L.a0, L.b], [L.a0, 0], [L.a1, 0]], y + 0.02, H.top - 0.3, 0.01, BRICK, 'brick', SEAM), K.course([[L.a0, L.b], [L.a0, 0], [L.a1, 0]], y, y + 0.16, 0.05, TRIM),
    slab(L.a0, L.b, L.a1, 0.02, L.floor - 0.02, L.floor + 0.05, '#6d655c'), ...turned(K, 0.74, -0.27, [[L.floor + 0.05, 0.2], [L.floor + 0.2, 0.19], [L.floor + 0.24, 0.13], [y - 0.3, 0.115], [y - 0.24, 0.16], [y, 0.21]], STONE), on(E, L.b + 0.05, -0.05, L.floor, y, 0.01, DEEP), on(V, 0.75, 1.55, L.floor + 0.06, y - 0.25, 0.05, '#5a4438'),
    ...K.fence([[L.a0 + 0.1, -0.1, L.floor], [L.a1, -0.1, L.floor]], 0.75, '#3d342e', { pitch: 0.14 }), ...nearOnly([on(B, x0 + 0.06, x0 + 0.34, 2.3, 2.62, 0.09, '#8f8c84')]),
  ];
};
const roofs = (): RoofPart[] => {
  const F = h.T.F, s = h.T.s(3.2), y = 9.36;
  return [
    ...h.gable({ windows: [[2.12, 2.78], [2.86, 3.54], [3.62, 4.28]], y0: 8.28, y1: 9.18, frame: '#756859', boards: 0.3 }), ...h.roof(), ...h.backGable(),
    F.solid(range(9).map((i): [number, number] => { const t = (i * Math.PI) / 8; return [s - 0.62 * Math.cos(t), y + 0.5 * Math.sin(t)]; }), 0, 0.07, '#756859'), ...nearOnly(range(7).map((i) => { const t = ((i + 0.5) * Math.PI) / 7; return F.solid([[s - 0.03, y + 0.02], [s + 0.03, y + 0.02], [s - 0.52 * Math.cos(t) + 0.03, y + 0.42 * Math.sin(t)], [s - 0.52 * Math.cos(t) - 0.03, y + 0.42 * Math.sin(t)]], 0.06, 0.1, '#8b7c6a'); })),
    ...h.sideDormer(1, -7.6, 1.5, 9.7, 10.5), ...h.sideDormer(-1, -8.9, 2.4, 10.4, 11.15, { side: '#6b5145' }), ...h.chimney(6.05, -2.6, 9.95, 0.45, 0.75, 1, '#5f4337'), ...h.chimney(0.85, -11.2, 11.9, 0.55, 0.9, 1),
  ];
};
const yard = (): RoofPart[] => {
  const B = K.back(H.a0, H.a1, H.back);
  for (const a of [1.9, 4.8]) for (const [y0, y1] of [[2.0, 3.6], [5.0, 6.6]] as const) K.sash(B, a - 0.45, a + 0.45, y0, y1);
  return [
    K.paving(0.9, 1.6, 2.7, 4.95, CONCRETE), ...K.door(B, 2.9, 3.8, 0.35, 2.5, { frame: FRAME, leaf: '#5d4437' }), slab(2.7, H.back - 1.1, 4.0, H.back, 0, 0.3, '#8a857b'), K.bed(4.1, 1.45), ...shrub(K, 4.7, 1.2, 0.35, 0.4, 6021), ...shrub(K, 3.6, 1.3, 0.3, 0.35, 6022, ['#5f7a35', '#c98a3a', '#4a612b']),
  ];
};

export default {
  osm: NO_602.osm, name: '602 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(1.93, A.b), width: 0.9, height: 3.3, shape: 'rect' }],
  roofParts: [...walls(), ...entrance(), ...roofs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
