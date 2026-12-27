import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, square } from './kit/baldwin-north-end.ts';
import { CONCRETE, GLASS, IRON, nearOnly, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { backWindows, bayRoof, deck, lowRoof, pickets, rod } from './kit/baldwin-south-east.ts';
import { ARCH, boardedHouse, boardedRoofs, chevrons, framed, newel } from './kit/baldwin-south-east-boards.ts';
import { BAY_87, PAIR_89 as T, SO_87 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const RENDER = '#827a6c', SEAM = '#766f62', TILES = '#7f6b5c', LINE = '#614f43', BOARD = '#c3c2b9', TRIM = '#bfbdb2', f = T.floor, end = T.end[0], P = T.balcony;
const h = boardedHouse(SO_87, T, -1, { brick: RENDER, mortar: SEAM, surface: 'painted-brick', frame: TRIM }), { K, X, slab, on, H } = h, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, BAY_87);

const front = (): RoofPart[] => {
  const q = { stone: TRIM, frame: '#a9a69b' };
  return [
    ...framed(h, wall, X(3.02), X(3.84), P.y1 + 0.14, 5.74, q), ...K.door(wall, X(0.48), X(1.32), P.y1, 5.7, { frame: TRIM, leaf: '#b7b4a8', panes: [[0.24, 0.3, 0.76, 0.9]], knob: 'l' }), ...nearOnly([on(wall, X(0.38), X(1.42), 5.74, 5.84, 0.09, TRIM)]), ...framed(h, bay.mid, X(3.25), X(4.03), 0.98, 2.85, { ...q, rail: 0 }), ...framed(h, bay.near, ...about(bay.near, 0.17), 1.05, 2.8, { ...q, rail: 0 }), ...framed(h, bay.far, ...about(bay.far, 0.17), 1.05, 2.8, { ...q, rail: 0 }),
    ...K.door(wall, X(0.66), X(1.46), f, 2.42, { frame: '#1f2122', leaf: '#232526', panes: [[0.14, 0.08, 0.86, 0.94]], knob: 'l' }), on(wall, X(0.52), X(1.6), 2.48, 2.98, 0.04, TRIM), on(wall, X(0.66), X(1.46), 2.56, 2.88, 0.07, GLASS), on(wall, X(0.52), X(0.64), f, 2.5, 0.04, TRIM), on(wall, X(1.48), X(1.6), f, 2.5, 0.04, TRIM), ...nearOnly([on(wall, X(1.06) - 0.08, X(1.06) + 0.08, 2.98, 3.14, 0.07, TRIM), on(wall, X(1.78), X(1.9), 1.55, 1.75, 0.08, '#2b2d2e')]),
    ...houseNumber(wall.F, wall.s(X(1.84)), 2.2, 0.13, '87', '#2b2a29', 0.03), ...K.pipe(wall, X(end - 0.12), P.y1, 6.4, TRIM, 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const e = P.b, r = end - 0.06, y1 = P.y1 + 1.08, b = e - 0.12;
  return [
    ...deck(h, 0, r, T.wall, e, P.y0, P.y1, { fascia: '#b3b0a4', edge: '#bbb8ac', floor: '#7f7b70', seam: '#a5a297' }), ...bayRoof(h, BAY_87, T.wall, 3.02, 3.3, 3.4, { cornice: RENDER, roof: '#6c675d', out: 0.05 }), ...[0.16, 2.8, r - 0.14].flatMap((d) => newel(h, d, b, P.y1, y1, TRIM, 0.13)), ...chevrons(K, ...h.span(0.3, 2.66), b, P.y1 + 0.12, y1 - 0.1, TRIM), ...chevrons(K, ...h.span(2.94, r - 0.28), b, P.y1 + 0.12, y1 - 0.1, TRIM), ...pickets(K, [[X(r - 0.08), T.wall + 0.1], [X(r - 0.08), b - 0.16]], P.y1, 0.95, TRIM, { pitch: 0.16 }),
    ...[0.32, r - 0.42].flatMap((d) => [...square(h, d, 6.4, f + 1.0, P.y0, 0.13, TRIM), slab(d - 0.2, 6.2, d + 0.2, 6.6, f, f + 0.96, TRIM), slab(d - 0.24, 6.16, d + 0.24, 6.64, f + 0.96, f + 1.03, '#c9c7bd')]), slab(0, T.wall - 0.05, end - 0.05, T.front, 0, f - 0.05, '#87827a'), slab(0, T.wall - 0.05, end - 0.03, T.front + 0.03, f - 0.05, f, CONCRETE), ...K.flight(...h.span(0.75, 2.0), T.front + 0.03, f, 2, 0.32, CONCRETE),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, B = T.block, e = W.end[0], N = h.backOf(0, B.d, B.b0), U = h.outside(B.d, B.b0, B.b1), white = '#b9b7af', line = '#94928b';
  backWindows(h, N, [[0.7, 0.9, 3.8, 5.2], [3.4, 0.9, 3.8, 5.2], [0.7, 1.0, 1.0, 2.4]]); for (const b of [-18.2, -14.6, -11.2]) K.sash(U, b, b + 0.9, 3.9, 5.3, { sill: WHITE }); K.sash(U, -16.4, -15.5, 1.0, 2.4, { sill: WHITE });
  return [
    ...h.wing({ end: e, b: W.b, eave: W.eave, y: W.y }, T.back, T.roof, TILES, LINE, '#a9a8a1', '#b5b4ad'), ...lowRoof(h, 0, B.d, B.b0, W.b + 0.2, B.top, '#3f4144', '#b5b4ad'), ...lowRoof(h, e - 0.1, B.d, W.b + 0.1, B.b1, B.top, '#3f4144', '#b5b4ad'), ...lowRoof(h, e - 0.1, 4.1, B.b1 - 0.1, T.back + 0.2, B.top, '#3f4144', '#b5b4ad'),
    K.course(h.line([B.d, B.b1], [B.d, B.b0], [0, B.b0]), 0, B.top - 0.1, 0.02, white, 'siding', line), ...K.door(N, X(3.4), X(4.3), 0.02, 2.1, { frame: WHITE, leaf: '#7d7f7c' }),
  ];
};
const yard = (): RoofPart[] => {
  const rock = (d: number, b: number, w: number, v: number, y: number): RoofPart => H('#a9a69e', ...([[-w, -v * 0.6, 0], [w * 0.9, -v, 0], [w, v * 0.8, 0], [-w * 0.8, v, 0], [-w * 0.8, -v * 0.5, y * 0.8], [w * 0.5, -v * 0.7, y], [w * 0.75, v * 0.5, y * 0.75], [-w * 0.5, v * 0.6, y * 0.95]] as const).map(([p, r, z]): P3 => [d + p, b + r, z]));
  const iron = (p: number, r: number, b0: number, b1: number): RoofPart[] => K.fence([[X(p), b0, 0.05], [X(r), b1, 0.05]], 1.05, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.04 }), chair = (d: number): RoofPart[] => nearOnly([slab(d - 0.27, 5.3, d + 0.27, 5.8, f + 0.38, f + 0.43, '#8d8466'), slab(d - 0.27, 5.22, d + 0.27, 5.28, f + 0.4, f + 1.0, '#8d8466'), rod(K, X(d) - 0.27, 5.25, X(d) - 0.24, 5.78, f, f + 0.6, IRON), rod(K, X(d) + 0.24, 5.25, X(d) + 0.27, 5.78, f, f + 0.6, IRON)]);
  return [
    ...[[0.8, 7.4, 1.35, 8.0], [1.4, 7.45, 2.05, 8.1], [0.75, 8.08, 1.5, 8.7], [1.56, 8.16, 2.1, 8.75], [0.8, 8.76, 2.0, 9.35]].map(([p, u, r, v]) => slab(p!, u!, r!, v!, 0, 0.05, '#93897a')), rock(4.35, 8.7, 0.7, 0.4, 0.8), rock(3.05, 8.75, 0.42, 0.36, 0.66), ...iron(2.45, 2.15, 9.1, 9.1), ...iron(0.62, 0.6, 9.12, 8.3), ...dustbin(K, X(0.42), 7.55, '#26364a'), ...chair(2.3), ...chair(4.6),
  ];
};

export default {
  osm: SO_87.osm, name: '87 Baldwin Street',
  style: 'blank', wall: RENDER, roof: TILES, trim: TRIM, glass: GLASS, surface: 'stucco', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.06), T.wall), width: 0.8, height: 2.4, shape: 'rect' }],
  roofParts: [...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: false, gutter: '#b1ae9f' }, ARCH, { free: { colour: '#b3b0a6', kind: 'siding', mortar: '#8f8c83' } }), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
