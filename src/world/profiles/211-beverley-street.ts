import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { dormer, turned } from './kit/baldwin-north-gables.ts';
import { GLASS, nearOnly, painted, range, stroke } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { F211, NO_211, PAIR_211 as P, REAR_211 as R } from './kit/beverley-east-south-plan.ts';
import { BOARD, DARK, FLOOR, frettedHalf, LINE, RED, SEAM, SHADE, TILES } from './kit/beverley-fretted.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const CAP = '#8f8b85', STEP = '#94918a', IRON = '#6f3029', PIER = '#7c3d30';
const T = frettedHalf(NO_211, F211), { K, M, B, lo, hi } = T, { slab } = K, b = P.porch, w = P.wall;
const front = (): RoofPart[] => {
  K.sash(M, 116.35, 117.05, 4.9, 5.9, {}); const c = P.party, V = K.front(116.5, 118.4, -4.02), up = (p: number, q: number): void => K.sash(V, p, q, 7.85, 9.0, { sill: false });
  up(116.72, 117.4); up(117.5, 118.18);
  return [
    ...T.windows(FLOOR, '#c6c4bd'), ...T.fret(true),
    ...dormer(K, 116.5, 118.4, -4.05, -7.2, 7.6, 9.08, 10.75, { side: '#8b8a86', tiles: TILES, line: LINE, trim: BOARD, over: 0.22, feet: 0.05, face: BOARD }), ...nearOnly([...painted(V.F, range(7).map((i) => { const t = ((i + 0.5) * Math.PI) / 7, u = Math.cos(t), v = Math.sin(t); return stroke([0.95 + u * 0.14, 9.55 + v * 0.14, 0.95 + u * 0.36, 9.55 + v * 0.36, 0.02, 0.05]); }), SHADE, 0.03), ...range(9).map((i) => K.on(V, 116.72 + i * 0.18, 116.78 + i * 0.18, 9.12, 9.36, 0.05, SHADE))]),
    ...K.door(M, 116.05, 117.1, FLOOR, 2.95, { frame: '#53423a', leaf: '#33251f', panes: [[0.2, 0.42, 0.8, 0.92]], light: 0.4, knob: 'r' }), ...houseNumber(M.F, M.s(c - 0.2), 2.1, 0.13, '211', '#c9c6bd', 0.02), ...K.pipe(M, 111.05, 0.3, 7.5, '#5a4c46', 0.3),
  ];
};
const porch = (): RoofPart[] => {
  const l = 111.25, r = hi, frieze = (p: number, q: number): RoofPart[] => [...nearOnly(range(Math.round((q - p) / 0.2)).flatMap((i) => { const a = p + 0.1 + i * 0.2; return turned(K, a, b - 0.08, [[3.0, 0.045], [3.2, 0.08], [3.45, 0.035], [3.66, 0.05]], BOARD, 6); }))], thin = (a: number): RoofPart => slab(a - 0.045, b - 0.13, a + 0.045, b - 0.04, FLOOR, 2.92, '#7a342b');
  return [
    slab(l, w, r, b + 0.1, 0, FLOOR - 0.05, '#6b2f27'), slab(l - 0.04, w, r, b + 0.14, FLOOR - 0.06, FLOOR, STEP), slab(l - 0.3, w, r, b + 0.32, 3.98, 4.14, '#4a3b36'), slab(l - 0.22, w, r, b + 0.24, 4.14, 4.2, '#55504c'), slab(l, w, r, b - 0.16, 3.86, 3.92, '#a6a9ad'),
    slab(l, b - 0.14, r, b, 2.86, 3.0, BOARD), slab(l, b - 0.14, r, b, 3.68, 3.98, BOARD), ...[[l, 111.95], [114.65, 115.55], [117.15, r]].map(([p, q]) => slab(p!, b - 0.12, q!, b - 0.02, 2.95, 3.72, BOARD)), ...frieze(111.95, 114.65), ...frieze(115.55, 117.15), slab(l, w, l + 0.12, b - 0.1, 2.86, 3.98, BOARD),
    ...nearOnly([114.8, 114.95, 115.1, 115.25, 115.4, 111.45, 111.6, 111.75].map((a) => slab(a - 0.01, b - 0.03, a + 0.01, b - 0.005, 3.02, 3.66, SHADE))), ...[111.35, 114.95, 117.3].map(thin),
    ...[[117.0, 117.42, b - 0.2, b + 0.24, 1.35], [117.0, 117.42, b + 0.24, 0.3, 0.72], [111.25, 111.65, b - 0.2, b + 0.2, 1.35]].flatMap(([p, q, c, d, y]) => [K.block4(p!, c!, q!, d!, 0, y! - 0.1, PIER, 'brick', SEAM), slab(p! - 0.04, c! - 0.04, q! + 0.04, d! + 0.04, y! - 0.1, y!, CAP)]),
    ...K.flight(115.02, 116.96, b + 0.14, FLOOR, 3, 0.34, STEP, '#a5a29a'), ...K.fence([[115.0, b + 0.1, FLOOR], [115.0, 0.02, 0.18]], 0.9, IRON, { pitch: 0.2 }), ...K.fence([[111.7, b, FLOOR], [114.9, b, FLOOR]], 0.95, IRON, { pitch: 0.14 }),
    ...K.fence([[111.0, b + 0.2, 0.05], [111.0, 0.72, 0.05], [114.7, 0.72, 0.05], [114.7, b + 0.2, 0.05]], 1.0, IRON, { pitch: 0.14 }), slab(111.1, -0.5, 114.6, 0.6, 0, 0.13, '#77736b'), K.on(K.front(111.3, 115, b + 0.1), 112.0, 113.4, 0.06, 0.44, 0.02, DARK),
  ];
};
const rest = (): RoofPart[] => {
  const W = K.lift(K.back(R.a0, R.a1, R.b), 0.1), L = K.lift(K.back(R.a0, R.a1, R.end), 0.1), O = K.lift(K.west(lo, P.back, w), 0.09);
  for (const a of [112.6, 115.6]) K.sash(W, a - 0.45, a + 0.45, 4.9, 6.5); K.sash(L, 112.0, 113.6, 1.0, 2.5, { rail: 0, lights: 2 }); for (const a of [112.4, 115.6]) K.sash(B, a - 0.4, a + 0.4, 7.75, 8.1, { rail: 0 }); for (const c of [-7.4, -11.8]) for (const [y0, y1] of [[1.7, 3.3], [4.9, 6.5]] as const) K.sash(O, c - 0.4, c + 0.4, y0, y1);
  return [...deck(K, R.a0, R.b, R.a1, P.back, R.y, '#6f6e6b', '#5c4a42', 0.12), ...deck(K, R.a0, R.end, R.a1, R.b, R.low, '#7a7874', '#5c4a42', 0.1), ...K.door(L, 114.8, 115.7, 0.1, 2.2, { frame: '#c6c4bd', leaf: '#5a6166' }), ...K.stack(lo + 0.5, -9.4, 0.5, 0.9, 11.6, 14.0, PIER, SEAM, CAP, 2)];
};
export default {
  osm: NO_211.osm, name: '211 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: BOARD, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(116.55, w), width: 0.95, height: 2.1, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_211, ['#837e75', '#8f8b83']), ...K.joinery()],
} satisfies BuildingProfile;
