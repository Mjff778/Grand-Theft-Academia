import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, frieze, houseNumber } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { grilles, hooded, railing, shoulder, steep } from './kit/darcy-mansards.ts';
import { MANSARD as M, NO_6, P6 as H } from './kit/darcy-mccaul-plan.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { pickets, westHouse } from './kit/mccaul-west-pieces.ts';
import { archway } from './kit/ross-gables.ts';

const BRICK = '#8d5440', SEAM = '#9a7c6b', STUCCO = '#a49d99', PALE = '#b5b0aa', BLACK = '#2b2e33', BROWN = '#46373a', SLATE = { tiles: '#3d4145', line: '#303337' }, WHITE = '#c6c4be', PINE = '#a27f55', DECK = '#8f7a5e', IRON = '#26282a';
const GREY = { colour: STUCCO, kind: 'stucco' as const, mortar: STUCCO }, RED = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, [g0, g1, gf] = H.bay8, [r0, r1, rf] = H.bay6;
const T = westHouse(NO_6, { brick: BRICK, mortar: SEAM, frame: BLACK, sill: BLACK }, { front: [H.wall8, M.wall], ridge: [-7, M.curb], back: [M.back, M.wall] }, [H.a0, H.a1]), { K, slab, hull, skin } = T;

const eight = (): RoofPart[] => {
  const F = T.face(H.wall8), B = T.face(gf), at = { frame: BROWN, ring: false as const, sill: BROWN }, y = H.floor8, P = H.porch8, tiles = { tiles: STUCCO, line: '#9f9894' }, hood = { side: STUCCO, tiles: BROWN, line: '#372b2d', trim: BROWN, frame: BROWN }, W = T.left(H.a0, 0.1), A = K.front(P.a0, P.a1, P.b - 0.06).F;
  return [
    skin([[H.a0, M.back], [H.a0, H.wall8], [g0, H.wall8], [g0, gf], [g1, gf], [g1, H.wall8], [H.party, H.wall8]], 0, M.wall, GREY), ...[[-2.77, -2.03], [-1.86, -1.12]].flatMap(([p, q]) => low(K, B, p!, q!, 4.5, 6.27, at)), ...low(K, F, 0.05, 0.62, 4.45, 6.25, at), ...low(K, B, -2.68, -1.2, 1.3, 2.9, { ...at, rise: 0.22 }), K.on(B, -2.6, -1.28, 2.42, 2.5, 0.1, BROWN),
    ...T.door(F, -0.18, 0.75, y, 3.2, { frame: BROWN, leaf: '#33363a', light: 0.5, knob: 'l' }), K.on(F, 0.34, 0.46, y + 0.45, 2.45, 0.095, '#8f989a'), ...houseNumber(F.F, F.s(-0.42), 2.5, 0.2, '8', '#33363a', 0.02),
    ...steep(K, { a0: g0 - 0.05, a1: g1 + 0.05, b: gf, y0: M.eave + 0.1, y1: M.curb, set: M.set, in0: 0.35, in1: 0.35, back: M.attic - 0.3 }, tiles, BROWN), ...steep(K, { a0: H.a0 + 0.3, a1: H.party, b: H.wall8, y0: M.eave + 0.1, y1: M.curb - 0.1, set: 0.7, back: M.attic - 0.3 }, tiles, BROWN),
    ...hooded(K, { a: -2.02, w: 0.5, b: gf - 0.2, back: M.attic, y0: 7.85, y1: 9.45, peak: 9.95 }, hood), ...hooded(K, { a: 0.35, w: 0.5, b: H.wall8 - 0.15, back: M.attic, y0: 7.85, y1: 9.35, peak: 9.8 }, hood),
    ...shoulder(K, H.a0, -1, [[H.wall8 + 0.3, 8.0], [H.wall8 - 0.55, 10.35], [M.back, 10.35]], M.wall - 0.1, 0.3, STUCCO, PALE), ...K.stack(-3.55, -8.4, 0.55, 0.75, 9.9, 11.4, STUCCO, STUCCO, PALE, 1), K.on(W, -6.4, -6.32, 2.6, 5.7, 0.08, PALE), K.on(W, -6.35, -5.0, 2.55, 2.63, 0.08, PALE), K.on(W, -5.35, -5.0, 1.9, 2.4, 0.16, '#8f9291'),
    ...canopy(K, P.a0, P.a1, H.wall8, P.b, 3.18, 3.62, WHITE, BROWN, '#4b4e50'), ...archway(A, 0.3, 4.65, 2.72, 3.22, WHITE), hull(WHITE, ...([[0.2, 1.5], [0.13, 3.2]] as const).flatMap(([r, v]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P3 => [-3.68 + i! * r, P.b - 0.14 + j! * r, v]))), slab(-3.95, P.b - 0.4, -3.4, P.b + 0.06, 0, 1.42, STUCCO), slab(-4.0, P.b - 0.45, -3.35, P.b + 0.1, 1.42, 1.52, PALE), slab(0.68, P.b - 0.24, 0.92, P.b - 0.02, y, 3.2, WHITE),
    slab(-3.38, H.wall8, 0.95, H.deck8, 0, y, DECK), ...railing(K, [-3.3, H.deck8 - 0.08], [-0.95, H.deck8 - 0.08], y, 0.9, PINE), ...T.flight(-0.75, 0.9, H.deck8, y, 3, 0.29, '#85745c', DECK), slab(-3.3, H.deck8 - 0.02, -0.95, H.deck8 + 0.02, 0.05, y - 0.05, '#6d5a43'),
    ...pickets(K, [-3.75, 1.75], [-0.45, 1.75], 0.95, PINE), ...pickets(K, [-3.75, -0.6], [-3.75, 1.7], 0.95, PINE), slab(-3.85, -1.25, -0.35, 1.88, 0, 0.1, '#55613c'), slab(-3.4, -0.4, -1.6, 1.0, 0, 0.16, '#8a7558'), K.paving(-0.1, -0.9, 0.9, 1.8, '#98948b'), ...dustbin(K, -3.3, 0.9), ...dustbin(K, -2.6, 0.9), ...shrub(K, -1.2, 0.5, 0.32, 0.5, 808),
  ];
};
const six = (): RoofPart[] => {
  const F = T.face(H.wall6), B = T.face(rf), at = { frame: BLACK, ring: '#7a4636', sill: BLACK }, y = H.floor6, P = H.porch6, hood = { side: SLATE.tiles, tiles: BLACK, line: '#212428', trim: BLACK, frame: BLACK, rail: 0 }, A = K.front(P.a0, P.a1, P.b);
  return [
    skin([[H.party, H.wall6], [r0, H.wall6], [r0, rf], [r1, rf], [r1, H.wall6], [H.a1, H.wall6]], 0, M.wall, RED), ...[[2.93, 3.6], [3.85, 4.52]].flatMap(([p, q]) => [...low(K, B, p!, q!, 4.4, 6.1, at), ...low(K, B, p!, q!, 1.35, 3.12, at)]), ...low(K, F, 1.4, 2.0, 4.4, 6.1, at), ...grilles(B, [3.2, 4.25], 0.72, 6.92, 7.12, '#5f382b', '#935a46'), ...grilles(F, [1.65], 0.72, 6.92, 7.12, '#5f382b', '#935a46'), K.on(B, 3.0, 3.8, 0.1, 0.42, 0.02, '#6a7074'),
    ...T.door(F, 1.3, 2.18, y, 3.1, { frame: BLACK, leaf: '#4b4844', light: 0.45, panes: [[0.12, 0.08, 0.88, 0.94]] }), ...K.pipe(F, 2.3, 0.2, 7.1, BLACK), ...K.pipe(F, 5.25, 0.2, 7.1, WHITE), ...houseNumber(B.F, B.s(2.66), 2.5, 0.16, '6', '#2b2e33', 0.02),
    ...steep(K, { a0: r0 - 0.05, a1: r1 + 0.05, b: rf, y0: M.eave, y1: M.curb, set: M.set, in0: 0.42, in1: 0.42, back: M.attic - 0.3 }, SLATE, BLACK), ...steep(K, { a0: H.party, a1: H.a1, b: H.wall6, y0: M.eave, y1: M.curb - 0.12, set: 0.7, back: M.attic - 0.3 }, SLATE, BLACK),
    ...hooded(K, { a: 3.85, w: 0.5, b: rf - 0.2, back: M.attic, y0: 7.75, y1: 9.35, peak: 9.8 }, hood), ...hooded(K, { a: 1.72, w: 0.5, b: H.wall6 - 0.15, back: M.attic, y0: 7.75, y1: 9.3, peak: 9.7 }, hood),
    ...canopy(K, P.a0, P.a1, H.wall6, P.b, 3.12, 3.52, BLACK, BLACK, '#3a3d40'), ...frieze(K.lift(A, -0.1), P.a0 + 0.2, P.a1 - 0.2, 2.72, 3.14, BLACK, { pitch: 0.09, bracket: 0.3 }), ...[P.a0 + 0.2, P.a1 - 0.22].flatMap((a) => [K.block4(a - 0.2, P.b - 0.42, a + 0.2, P.b - 0.02, 0, 1.4, BRICK, 'brick', SEAM), slab(a - 0.25, P.b - 0.47, a + 0.25, P.b + 0.03, 1.4, 1.52, '#a39a88'), slab(a - 0.08, P.b - 0.3, a + 0.08, P.b - 0.14, 1.5, 3.14, BLACK)]),
    slab(P.a0 + 0.02, H.wall6, P.a1 - 0.02, P.b, 0, y, '#8d877c'), ...T.flight(1.48, 2.62, P.b, y, 3, 0.29, '#8a7a62', '#9d8d74'), K.paving(1.3, -1.1, 5.4, 1.75, '#8f8a80', 0.15),
    ...K.fence([[1.2, -0.9, 0], [1.2, 1.7, 0], [2.0, 1.7, 0]], 1.15, IRON), ...K.fence([[2.9, 1.7, 0], [5.6, 1.7, 0], [5.6, -2.6, 0]], 1.15, IRON), slab(3.4, -2.6, 4.2, -1.9, 0, 0.75, '#7d8285'), hull('#33363a', ...range8(3.35, 0.9, 0.24, 0), ...range8(3.35, 0.9, 0.3, 0.5)),
  ];
};
const range8 = (a: number, b: number, r: number, y: number): P3[] => Array.from({ length: 8 }, (_, i): P3 => [a + r * Math.cos(i * 0.785), b + r * Math.sin(i * 0.785), y]);
const behind = (): RoofPart[] => {
  const R = H.rear, L = H.low;
  return [
    slab(H.a0 + 0.3, M.back, H.a1, M.attic - 0.2, M.curb - 0.02, M.curb + 0.05, '#4c5053'), skin([[H.a1, M.back], [H.a0, M.back]], 0, M.curb, RED), slab(H.a0, M.back - 0.06, H.a1, M.back + 0.12, M.curb - 0.05, M.curb + 0.16, '#5b5d5e'),
    ...T.rear(R.a0, R.a1, R.b, R.top, RED, { deck: '#474b4e', rim: '#6a6661', from: M.back, at: [-1.2, 3.2], rows: [[4.0, 5.5]] }), ...T.rear(L.a0, L.a1, L.b, L.top, { colour: '#8f8c86', kind: 'siding', mortar: '#7d7a75' }, { deck: '#53575a', rim: '#7a7772', from: R.b, at: [-1.6, 1.0, 3.4], rows: [[1.0, 2.5]] }), ...K.stack(4.9, -9.8, 0.5, 0.7, 9.9, 11.1, BRICK, SEAM, '#8d877c', 2),
  ];
};
export default {
  osm: NO_6.osm, name: "6 and 8 D'Arcy Street", style: 'blank', wall: BRICK, roof: '#4c5053', trim: BLACK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(0.28, H.wall8), width: 0.95, height: 3.2, shape: 'rect' }, { wall: K.ab(1.74, H.wall6), width: 0.9, height: 3.1, shape: 'rect' }], roofParts: [...eight(), ...six(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
