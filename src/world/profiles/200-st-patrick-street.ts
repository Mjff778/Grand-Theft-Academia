import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, letters, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { CENTRE as H, NO_200 } from './kit/darcy-mccaul-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';

const BUFF = '#97815c', SEAM = '#847052', BROWN = '#4a3c30', PANEL = '#6a5a42', BRONZE = '#3a322b', STONE = '#8d8a83', METAL = { tiles: '#6f6a62', line: '#5c5851' }, IRON = '#26282a', TIP = '#2b3138';
const COAT = { colour: BUFF, kind: 'brick' as const, mortar: SEAM }, C = H.ridge, w = H.way;
const T = westHouse(NO_200, { brick: BUFF, mortar: SEAM, frame: BROWN, sill: '#8a7049' }, { front: [H.b1, H.eave], ridge: [C.b, C.y], back: [H.b0, H.eave] }, [H.back, H.face]), { K, slab, hull, skin } = T, E = T.right(H.face, 0.1), M = T.right(H.bay, 0.1);
const lancet = (S: Side, at: number, wide: number, y0: number, spring: number, top: number, panel?: readonly [number, number]): RoofPart[] => {
  const s = S.s(at), h = wide / 2, head = (g: number): Pt[] => [[s - h - g, spring], [s + h + g, spring], [s + (h + g) * 0.82, spring + (top + g - spring) * 0.42], [s + (h + g) * 0.46, spring + (top + g - spring) * 0.76], [s, top + g * 1.4], [s - (h + g) * 0.46, spring + (top + g - spring) * 0.76], [s - (h + g) * 0.82, spring + (top + g - spring) * 0.42]];
  if (panel) { K.sash(S, at - h, at + h, y0, panel[0], { sill: '#8a7049', rail: 0.3 }); K.sash(S, at - h, at + h, panel[1], spring, { sill: false, rail: 0 }); } else K.sash(S, at - h, at + h, y0, spring, { sill: '#8a7049', rail: 0 });
  return [...painted(S.F, [head(0.07)], BROWN, 0.02), ...painted(S.F, [head(0)], TIP, 0.035), ...(panel ? [K.on(S, at - h, at + h, panel[0], panel[1], 0.04, PANEL)] : [])];
};
const front = (): RoofPart[] => {
  for (const [p, q] of [[4.25, 6.65], [-7.9, -5.5]] as const) K.sash(E, p, q, 1.1, 3.0, { rail: 0, sill: '#8a7049' });
  for (const [p, q] of [[5.92, 6.66], [4.26, 5.0], [-6.24, -5.5], [-7.94, -7.2]] as const) K.sash(E, p, q, 4.88, 5.7, { rail: 0 });
  for (const b of [0.19, -1.5]) K.sash(M, b - 0.36, b + 0.36, 4.86, 5.66, { rail: 0 });
  const path: AB[] = [[H.back, H.b1], [H.face, H.b1], [H.face, H.bay1], [H.bay, H.bay1], [H.bay, w.b1]], rest: AB[] = [[H.bay, w.b0], [H.bay, H.bay0], [H.face, H.bay0], [H.face, H.b0], [H.back, H.b0]], y = M.s(C.b), leaf = (u: number, v: number): Pt[] => range(8).map((i): Pt => [y + u + 0.27 * Math.cos(i * 0.785), 6.45 + v + 0.27 * Math.sin(i * 0.785)]);
  return [
    skin(path, 0, H.eave, COAT), skin(rest, 0, H.eave, COAT), skin([[H.bay, w.b1], [H.bay, w.b0]], w.clear - 0.02, H.eave, COAT),
    ...[[6.33, 11.4], [5.45, 11.8], [4.57, 11.4], [-5.84, 11.4], [-6.72, 11.8], [-7.6, 11.4]].flatMap(([b, top]) => lancet(E, b!, 0.62, 7.35, top! - 0.72, top!, [9.04, 10.02])), ...[0.19, -1.45].flatMap((b) => [...lancet(M, b, 0.7, 10.05, 10.95, 11.7), ...lancet(M, b, 0.7, 7.23, 8.1, 8.85)]),
    ...painted(M.F, [leaf(0.27, 0), leaf(-0.27, 0), leaf(0, 0.29), leaf(0, -0.29)], BRONZE, 0.06), ...painted(M.F, [leaf(0, 0).map(([s, h]): Pt => [y + (s - y) * 0.35, 6.45 + (h - 6.45) * 0.35])], BUFF, 0.075), ...letters(M.F, M.s(-0.6), 3.4, 0.27, 'TORONTO CHINESE CATHOLIC CENTRE', BRONZE, 0.1, 4.7, 0.2),
    ...nearOnly([K.on(E, 7.45, 7.75, 2.2, 2.6, 0.03, '#c5c4be'), K.on(E, -8.9, -8.6, 2.2, 2.6, 0.03, '#c5c4be'), K.on(E, 5.35, 5.5, 4.0, 4.2, 0.12, '#b7b6b0')]), ...[H.b1 - 0.12, H.bay1 + 0.16, H.bay0 - 0.16, H.b0 + 0.12].map((b) => K.on(E, b - 0.05, b + 0.05, 0.3, H.eave, 0.12, BROWN)),
  ];
};
const way = (): RoofPart[] => {
  const D = K.lift(K.east(w.a, w.b0, w.b1), 0.02), y = H.floor, n = 4, a = 20.15;
  for (const [p, q] of [[1.85, 1.05], [-2.25, -3.05]] as const) K.sash(D, q, p, y + 0.08, 2.95, { rail: 0, sill: false, frame: BRONZE });
  for (const b of [0.6, -0.25, -1.1, -1.95]) K.sash(D, b - 0.38, b + 0.38, y + 0.08, 2.4, { rail: 0.42, sill: false, frame: BRONZE });
  K.sash(D, -2.2, 1.0, 2.48, 2.95, { rail: 0, sill: false, frame: BRONZE });
  return [
    K.on(D, w.b0, w.b1, y, w.clear, 0, BRONZE), slab(w.a, w.b0, H.bay, w.b1, 0, y, STONE), slab(H.bay, -4.0, a, 2.8, 0, y, STONE), ...range(n - 1).map((i) => slab(a, -4.0, a + 0.33 * (n - 1 - i), 2.8, 0, (y * (i + 1)) / n, '#95928b')), slab(H.bay - 0.2, w.b0 - 0.12, H.bay + 0.13, w.b1 + 0.12, w.clear, w.clear + 0.16, BROWN),
    ...nearOnly([0.17, -0.67, -1.52].map((b) => K.on(D, b - 0.02, b + 0.02, 1.4, 1.9, 0.14, '#a9a69d'))), slab(H.bay, -5.5, 20.9, -4.0, 0, y, STONE), hull(STONE, ...[19.4, 20.9].flatMap((v): P3[] => [[v, -5.5, 0], [v, -5.5, y], [v, -11.5, 0], [v, -11.5, 0.04]])),
    ...K.fence([[20.85, -11.2, 0.06], [20.85, -5.5, y], [20.85, -4.05, y]], 0.95, IRON, { pitch: 0.9 }), ...[2.7, -3.85].map((b) => slab(21.3, b - 0.09, 21.48, b + 0.09, 0, 1.0, IRON)),
    slab(17.5, 3.1, 19.1, 8.3, 0, 0.55, '#77736c'), slab(17.62, 3.22, 18.98, 8.18, 0.5, 0.57, '#4b4336'), ...range(7).flatMap((i) => shrub(K, 18.55, 3.6 + i * 0.7, 0.24, 0.9, 200 + i)),
  ];
};
const roofs = (): RoofPart[] => {
  const up = (b: number): number => (b > C.b ? C.y - ((b - C.b) / (H.b1 - C.b)) * (C.y - H.eave) : C.y - ((C.b - b) / (C.b - H.b0)) * (C.y - H.eave));
  const over = (a0: number, a1: number, l: number, r: number): RoofPart[] => { const e: P3[][] = ([[l, C.b], [C.b, r]] as const).map(([p, q]) => [[a0, p, up(p) + 0.08], [a1, p, up(p) + 0.08], [a1, q, up(q) + 0.08], [a0, q, up(q) + 0.08]]); return [hull(METAL.tiles, ...e.flat(), ...e.flat().map(([a, b, y]): P3 => [a, b, y - 0.14])), ...([1, -1] as const).map((): RoofPart => ({ type: 'scoreLines', dir: 'ribs', pitch: 0.45, width: 0.05, out: 0.02, colour: METAL.line, faces: e.map((q) => q.map(([a, b, y]) => K.at3(a, b, y))) })).slice(0, 1)]; };
  const wedge = (a0: number, a1: number, l: number, r: number): RoofPart => hull(BUFF, ...[a0, a1].flatMap((a): P3[] => [[a, l, H.eave - 0.12], [a, r, H.eave - 0.12], [a, l, up(l) - 0.02], [a, r, up(r) - 0.02], [a, C.b, C.y - 0.02]])), h = H.hall, s = H.side, t = H.step, S = T.face(h.b1), N = T.rearFace(H.b0), X = T.rearFace(s.b0), Z = T.left(h.a0, 0.1), U = T.face(t.b1);
  for (const a of [14.8, 12.4, 10.0, 7.6]) { K.sash(T.face(H.b1), a - 0.45, a + 0.45, 1.3, 2.7); K.sash(T.face(H.b1), a - 0.45, a + 0.45, 4.6, 5.9); K.sash(T.face(H.b1), a - 0.45, a + 0.45, 7.9, 9.2); K.sash(N, a - 0.45, a + 0.45, 4.6, 5.9); K.sash(N, a - 0.45, a + 0.45, 7.9, 9.2); }
  for (const a of [4.6, 1.4, -1.8, -5.0]) for (const y of [1.3, 4.6, 7.6]) K.sash(S, a - 0.6, a + 0.6, y, y + 1.3);
  for (const a of [3.8, 0.4, -3.0, -6.4, -9.8]) for (const y of [4.4, 7.2]) K.sash(X, a - 0.6, a + 0.6, y, y + 1.3);
  for (const b of [-4.0, 0, 4.0]) for (const y of [4.4, 7.4]) K.sash(Z, b - 0.6, b + 0.6, y, y + 1.3);
  for (const a of [-15.6, -12.6, -9.6]) for (const y of [1.3, 4.4]) K.sash(U, a - 0.6, a + 0.6, y, y + 1.3);
  return [
    ...over(H.back - 0.1, H.face + 0.22, H.b0 - 0.2, H.b1 + 0.2), ...over(H.face - 0.1, H.bay + 0.24, H.bay0 - 0.18, H.bay1 + 0.18), wedge(H.back, H.face + 0.07, H.b0 - 0.07, H.b1 + 0.07), wedge(H.face, H.bay + 0.07, H.bay0 - 0.07, H.bay1 + 0.07),
    skin([[h.a0, h.b0], [h.a0, h.b1], [t.a0, h.b1]], 0, h.top, COAT), skin([[t.a1, h.b1], [H.back, h.b1]], 0, h.top, COAT), skin([[t.a0, h.b1], [t.a1, h.b1]], t.top, h.top, COAT), skin([[H.back, s.b0], [s.a0, s.b0], [s.a0, h.b0], [h.a0, h.b0]], 0, s.top, COAT), skin([[t.a0, h.b1], [t.a0, t.b1], [t.a1, t.b1], [t.a1, h.b1]], 0, t.top, COAT), skin([[H.back, H.b0], [H.back, H.b1]], h.top - 0.6, H.eave, COAT),
    slab(h.a0 - 0.1, h.b0 - 0.1, H.back, h.b1 + 0.1, h.top - 0.02, h.top + 0.16, '#8b8a86'), slab(s.a0 - 0.1, s.b0 - 0.1, H.back, h.b0 - 0.1, s.top - 0.02, s.top + 0.14, '#85847f'), slab(t.a0 - 0.1, h.b1 + 0.1, t.a1 + 0.1, t.b1 + 0.1, t.top - 0.02, t.top + 0.14, '#85847f'),
    slab(-7, -2.4, -3, 0, h.top, h.top + 1.7, '#8f9293'), slab(2.8, -6.0, 4.8, -3.5, h.top, h.top + 2.4, BUFF), slab(-12.4, 2.4, -10.8, 4.0, h.top, h.top + 1.1, '#9a9d9e'), slab(-17.3, -5.7, -14.6, -2.3, h.top, h.top + 2.0, '#6d5747'), ...nearOnly([3.0, -0.2, -3.4].map((a) => K.on(S, a - 0.42, a + 0.42, 3.4, 4.0, 0.4, '#b4b6b4'))),
    ...T.door(S, 5.5, 6.4, 0.1, 2.3, { frame: BROWN, leaf: '#5a4c40' }), ...T.door(U, -8.9, -8.0, 0.1, 2.3, { frame: BROWN, leaf: '#5a4c40' }),
  ];
};
export default {
  osm: NO_200.osm, name: 'Toronto Chinese Catholic Centre, 200 St. Patrick Street', style: 'blank', wall: BUFF, roof: '#8b8a86', trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(w.a, C.b), width: 3.3, height: 2.4, shape: 'rect' }], roofParts: [...front(), ...way(), ...roofs(), ...K.joinery()],
} satisfies BuildingProfile;
