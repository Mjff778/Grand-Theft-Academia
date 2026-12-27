import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { gable, mainRoof, endWall, type Slopes } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { BROWN as B, NO_21, PAIR as P, SUNROOM as R } from './kit/cecil-north-plan.ts';
import { pent } from './kit/cecil-south-row.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#99472f', SEAM = '#8a3f2a', WHITE = '#cbccc9', GREEN = '#47685b', SHINGLE = '#55685c', LINE = '#46574d', TILES = '#5d5a55', ROWS = '#4c4945', BRICK = '#5a4034', MORTAR = '#6d5648', BAND = '#c2c2bd', IRON = '#26282a', RUST = '#7a4a3c', DECK = '#54575a';
const h = glasgow(NO_21, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: WHITE, shade: '#3d2b23' }), { K, slab, on, hull } = h;
const paint = { colour: RED, kind: 'painted-brick' as const, line: SEAM };

const pair = (): RoofPart[] => {
  const { S, parts } = h.skin(P.a0, P.a1, P.wall, 0, P.eave - 0.05, paint, 0.06), E = K.lift(K.east(P.a1, P.back, P.wall), 0.09), f = P.floor, b = -5.15, W = P.wall;
  for (const [a, w, dark] of [[-96.28, 0.56, 1], [-93.3, 0.54, 1], [-90.55, 0.6, 0], [-87.35, 0.62, 0]] as const) K.sash(S, a - w, a + w, 4.72, 6.15, dark ? { frame: '#4d3a33' } : {});
  K.sash(S, -96.9, -95.8, 1.6, 3.15, { frame: '#4d3a33' }); K.sash(S, -88.2, -87.0, 1.7, 3.2); K.sash(S, -88.2, -87.0, 0.12, 0.72, { rail: 0, lights: 2, sill: false });
  for (const v of [-9.0, -12.9]) K.sash(E, v - 0.4, v + 0.4, 4.8, 6.2); for (const v of [-9.2, -11.4, -13.6]) K.sash(E, v - 0.36, v + 0.36, 1.7, 3.1);
  const brace = (a: number): RoofPart[] => range(4).map((i) => { const q = (j: number, g: number): P3 => { const t = (j * Math.PI) / 8; return [a, W + 0.1 + (1.7 - g) * Math.sin(t) * 0.95, 2.5 - (1.15 - g) * (1 - Math.sin(t) * 0.05) * Math.cos(t)]; }; return hull(GREEN, ...[-0.05, 0.05].flatMap((d): P3[] => [q(i, 0), q(i + 1, 0), q(i, 0.16), q(i + 1, 0.16)].map(([x, u, y]): P3 => [x + d, u, y]))); });
  return [
    ...parts, h.round([[P.a1, P.wall], [P.a1, P.back]], 0, 6.95, paint, 0.075), h.round([[-86.5, -14.4], [-86.5, -23.0], [-92.4, -23.0], [-92.4, -18.8]], 0, 6.55, paint, 0.03), K.course([[P.a0, W], [P.a1, W], [P.a1, P.back]], 4.36, 4.5, 0.07, BAND),
    ...([[-96.9, -95.8], [-88.2, -87.0]] as const).flatMap(([p, q]) => [on(S, p - 0.15, q + 0.15, p < -90 ? 3.2 : 3.25, 3.52, 0.04, BAND)]), on(S, -88.35, -86.85, 0.76, 1.02, 0.04, BAND), ...[[-96.28, 0.56], [-93.3, 0.54], [-90.55, 0.6], [-87.35, 0.62]].map(([a, w]) => on(S, a! - w! - 0.1, a! + w! + 0.1, 6.18, 6.4, 0.03, BAND)),
    hull(SHINGLE, ...[P.a0, P.a1].flatMap((a): P3[] => [[a, W + 0.75, P.eave], [a, W + 0.75, P.eave - 0.08], [a, -8.2, P.eave - 0.08], [a, -8.2, 7.4], [a, -8.0, 7.4]])), K.slates([[[P.a0, W + 0.75, P.eave], [P.a1, W + 0.75, P.eave], [P.a1, -8.0, 7.4], [P.a0, -8.0, 7.4]]], 0.18, LINE), slab(P.a0, W + 0.68, P.a1, W + 0.78, P.eave - 0.16, P.eave + 0.02, RUST), slab(P.a0, W, P.a1, W + 0.7, P.eave - 0.14, P.eave - 0.08, GREEN),
    ...nearOnly(range(23).map((i) => slab(P.a0 + 0.2 + i * 0.5, W, P.a0 + 0.3 + i * 0.5, W + 0.62, P.eave - 0.3, P.eave - 0.14, GREEN))),
    ...[P.a1 - 0.25, P.a0 + 0.02].flatMap((a) => [K.course([[a, W + 0.06], [a, -8.6]], 6.35, 7.5, 0.12, RED, 'painted-brick', SEAM, { depth: 0.24 })]), K.block4(P.a1 - 0.62, -9.4, P.a1 + 0.02, -7.7, 6.8, 8.5, RED, 'painted-brick', SEAM), slab(P.a1 - 0.68, -9.46, P.a1 + 0.08, -7.64, 8.5, 8.64, '#6d6f6e'), K.block4(P.a0 - 0.3, -9.6, P.a0 + 0.4, -8.2, 6.8, 8.3, RED, 'painted-brick', SEAM), slab(P.a0 - 0.36, -9.66, P.a0 + 0.46, -8.14, 8.3, 8.44, '#6d6f6e'),
    ...pent(K, -96.4, -88.4, W + 0.02, b - 0.25, 2.62, 3.55, { tiles: '#6b4a3e', line: '#573b31' }, GREEN, [0.9, 0.9]), hull(GREEN, [-91.9, b + 0.02, 2.62], [-89.5, b + 0.02, 2.62], [-90.7, b + 0.02, 3.6], [-91.9, W, 2.62], [-89.5, W, 2.62], [-90.7, W, 3.6]), hull('#6f8f83', [-91.55, b + 0.05, 2.7], [-89.85, b + 0.05, 2.7], [-90.7, b + 0.05, 3.4], [-91.55, b, 2.7], [-89.85, b, 2.7], [-90.7, b, 3.4]),
    ...([-1, 1] as const).map((j) => hull('#6b4a3e', [-90.7 + j * 1.35, b + 0.14, 2.6], [-90.7, b + 0.14, 3.68], [-90.7 + j * 1.35, W, 2.6], [-90.7, W, 3.68], [-90.7 + j * 1.35, b + 0.14, 2.7], [-90.7, b + 0.14, 3.78], [-90.7 + j * 1.35, W, 2.7], [-90.7, W, 3.78])), ...[-94.4, -92.05, -90.7, -89.0].flatMap(brace), ...[-94.4, -92.05, -90.7, -89.0].map((a) => slab(a - 0.12, W, a + 0.12, W + 0.24, 0, 2.5, RED)),
    ...([[-93.65, -92.8], [-91.85, -91.0], [-90.4, -89.55]] as const).flatMap(([p, q]) => K.door(S, p, q, f, 2.4, { frame: GREEN, leaf: '#2f4a40', panes: [[0.14, 0.42, 0.86, 0.94]], knob: 'r', out: 0.04 })), slab(-94.5, W, -88.9, b - 0.3, 0, f, CONCRETE), slab(-88.75, W + 0.02, -88.63, W + 0.14, 0.1, 4.2, '#8b8f8e'), ...K.pipe(S, -86.6, 0.2, 6.0, RUST),
    ...h.rail([[-96.2, b, 0], [-94.6, b, 0]], 0.95, IRON, 0.18), ...shrub(K, -95.6, -5.9, 0.7, 1.1, 211, ['#4a5232', '#59613c', '#3b4228']), ...shrub(K, -97.0, -6.1, 0.55, 0.9, 212), ...dustbin(K, -88.45, -6.6, '#2c2e30'),
  ];
};
const brown = (): RoofPart[] => {
  const W = B.wall, S = K.lift(K.front(B.a0, B.a1, W), 0.04), M: Slopes = { front: [W + 0.35, B.eave], back: [B.back - 0.3, 6.5], ridge: [B.ridge.b, B.ridge.y] }, G = { a: -105.7, half: 1.75, y: 7.95, foot: 6.75 }, f = B.floor, X = K.lift(K.front(R.a0, R.a1, R.b), 0.06), t = { d: 0.12 };
  for (const a of [-103.0, -102.05, -101.1]) K.sash(X, a - 0.38, a + 0.38, 1.45, 2.85, { lights: 1, rail: 0.35, sill: false });
  return [
    ...mainRoof(K, B.a0 - 0.05, B.a1, M, TILES, ROWS, [G.a - G.half, G.a + G.half, W + 0.1]), ...endWall(K, B.a0, -1, B.back, W, 6.6, M, { out: 0.02 }), ...endWall(K, B.a1, 1, B.back, W, 6.6, M, { out: 0.02 }), ...gable(K, G, W, 6.65, [G.a - G.half, G.a + G.half], M, TILES, ROWS, 0.3), ...verge(K, G.a, G.half + 0.05, G.foot, G.y, W + 0.34, W, '#4a3329', 0.18, '#7d6a5c'),
    S.F.solid([[S.s(-106.1), 7.05], [S.s(-105.3), 7.05], [S.s(-105.7), 7.58]], -0.02, 0.05, WHITE), S.F.solid([[S.s(-105.98), 7.1], [S.s(-105.42), 7.1], [S.s(-105.7), 7.47]], 0, 0.06, GLASS), ...([[B.a0, G.a - G.half], [G.a + G.half, B.a1]] as const).flatMap(([p, q]) => [slab(p, W - 0.02, q, W + 0.33, B.eave - 0.2, B.eave - 0.12, '#6d6a66'), slab(p, W + 0.28, q, W + 0.35, B.eave - 0.24, B.eave - 0.02, p < -110 ? '#4a3329' : WHITE), K.gutter(p, q, W + 0.35, B.eave, p < -110 ? '#4a3329' : WHITE)]),
    ...([[-111.62, -110.65], [-109.45, -108.55], [-102.7, -101.8], [-100.2, -99.35]] as const).flatMap(([p, q]) => h.framed(S, p, q, 4.75, 6.15, WHITE, t)), ...h.framed(S, -106.42, -105.0, 4.8, 6.15, WHITE, { ...t, rail: 0.28 }), ...h.framed(S, -111.5, -110.7, 1.75, 3.05, WHITE, t), ...h.framed(S, -107.05, -106.45, 1.6, 3.15, WHITE, t),
    ...K.door(S, -109.35, -108.45, f, 3.0, { frame: WHITE, leaf: '#9aa09f', panes: [[0.14, 0.1, 0.86, 0.94]], light: 0.35, knob: 'r' }), ...K.door(S, -105.25, -104.4, f, 3.0, { frame: WHITE, leaf: '#8a2727', panes: [[0.25, 0.62, 0.75, 0.82]], light: 0.4, knob: 'r' }), ...houseNumber(S.F, S.s(-105.75), 2.15, 0.2, '27', WHITE, 0.02),
    slab(-111.8, W, -108.0, -5.65, 0, f, '#a19d93'), ...h.awning(-112.0, -107.35, W, -5.4, 2.92, 3.42, { sheet: WHITE, rib: '#a9aaa8', edge: WHITE, posts: [-111.75, -110.9, -108.95, -108.1], floor: f, post: WHITE }), ...K.fence([[-111.7, -5.55, f], [-109.0, -5.55, f]], 0.85, WHITE, { pitch: 0.13, width: 0.035 }), ...K.fence([[-111.75, W, f], [-111.75, -5.55, f]], 0.85, WHITE, { pitch: 0.13, width: 0.035 }), ...K.flight(-108.9, -108.05, -5.65, f, 3, 0.28, CONCRETE),
    ...pent(K, -107.0, -99.15, W + 0.02, -5.5, 3.42, 4.05, { tiles: '#4a4b4d', line: '#3b3c3e' }, WHITE), slab(-106.8, W, R.a0, -5.4, 0, f, '#8d877c'), ...[-106.65, -104.0].flatMap((a) => [slab(a - 0.04, -5.6, a + 0.04, -5.52, f, 3.2, IRON), slab(a - 0.2, -5.6, a - 0.14, -5.52, f, 3.2, IRON)]), ...h.rail([[-106.7, -5.55, f], [-105.5, -5.55, f]], 0.8, IRON), ...K.flight(-105.35, -104.25, -5.4, f, 3, 0.28, '#8d877c'),
    h.round([[R.a0, W], [R.a0, R.b], [R.a1, R.b], [R.a1, W]], 0, R.top - 0.05, { colour: WHITE, kind: 'siding', line: '#a9aaa8' }, 0.05), on(X, R.a0 + 0.05, R.a1 - 0.05, 1.3, 1.4, 0.08, WHITE), ...K.door(K.lift(S, 0.02), -100.5, -99.65, 0.3, 2.75, { frame: WHITE, leaf: '#b9bab7', panes: [[0.14, 0.1, 0.86, 0.94]], knob: 'l' }), slab(-100.6, W, -99.4, W + 1.0, 0, 0.3, CONCRETE), slab(-100.6, W, -99.4, W + 1.35, 0, 0.06, CONCRETE), slab(-99.35, -5.72, -99.25, -5.62, 0, 3.25, WHITE),
    ...K.pipe(S, -107.55, 0.2, 6.5, '#8b8f8e'), ...K.pipe(S, -97.85, 0.2, 6.5, WHITE), ...K.stack(-112.5, B.ridge.b + 0.6, 0.6, 0.6, 7.3, 9.1, '#7a4a3a', '#68402f', '#4f372c', 1), slab(-106.9, -5.1, -105.5, -4.9, 0, 0.32, '#7a4536'), slab(-104.1, -5.1, -100.8, -4.9, 0, 0.32, '#7a4536'), h.foot(-105.35, -104.25, -4.84), ...shrub(K, -107.3, -5.3, 0.4, 1.7, 271, ['#33452c', '#3f5335', '#2a3a26']), ...dustbin(K, -98.6, -6.3, '#3f6b3a'), ...dustbin(K, -107.55, -4.8),
  ];
};
const back = (): RoofPart[] => {
  const wing = (a0: number, a1: number, b: number, top: number, from = -14.5): RoofPart[] => { h.rows(K.lift(K.back(a0, a1, b), 0.05), [a0 + 1, a1 - 1], [1.4, top > 6 ? 4.4 : 3.6], 0.42, 1.25); return deck(K, a0, b, a1, from, top, DECK, '#6b6d6e'); }, L = K.lift(K.east(-86.5, -23, -14.4), 0.05);
  for (const b of [-16.4, -19.0, -21.4]) { K.sash(L, b - 0.38, b + 0.38, 4.6, 5.9); K.sash(L, b - 0.36, b + 0.36, 1.8, 3.0); }
  return [...deck(K, P.a0, P.back, P.a1, -8.1, P.flat, '#a9a9a4', '#6b6d6e'), ...wing(-92.4, -86.5, -23.0, 6.6), ...wing(-95.9, -92.4, -18.9, 6.0), ...wing(-106.4, -98.6, -18.6, 5.2), ...wing(-111.5, -107.3, -18.3, 5.2), slab(-90.4, -12.4, -89.4, -11.4, P.flat, P.flat + 0.3, '#74787a')];
};

export default {
  osm: NO_21.osm, name: '21 to 29 Glasgow Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [[-93.22, P.wall, 2.3], [-91.42, P.wall, 2.3], [-89.97, P.wall, 2.3], [-108.9, B.wall, 2.6], [-104.82, B.wall, 2.6], [-100.07, B.wall, 2.4]].map(([a, b, height]) => ({ wall: K.ab(a!, b!), width: 0.85, height: height!, shape: 'rect' as const })),
  roofParts: [...pair(), ...brown(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
