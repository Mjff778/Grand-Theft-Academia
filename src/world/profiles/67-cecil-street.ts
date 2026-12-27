import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, disc, GLASS, nearOnly, painted, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { BAY_67, H67 as H, NO_67, TERRACE, TWO } from './kit/cecil-south-plan.ts';
import { balusters, bayEaves, canted, outhouse, pent, pillar, rowHouse, sharedGable, timbers } from './kit/cecil-south-row.ts';

const BRICK = '#6b3a3a', SEAM = '#5d3335', WHITE = '#c9cac5', BROWN = '#46322f', TILES = '#5b5e60', LINE = '#4a4d4f', GREEN = '#3e5f50', BOARD = '#6d3637', PORCH = H.porch;
const h = rowHouse(NO_67, { brick: BRICK, mortar: SEAM, frame: BROWN, sill: BROWN, surface: 'painted-brick', shade: '#40282a' }, [H.a0, H.a1], TWO, { tiles: TILES, line: LINE }), { K, slab, hull } = h, F = h.wall;

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, BAY_67), G = sharedGable(K, -1, TWO.gable, { tiles: TILES, line: LINE }, BOARD, BROWN), T = K.lift(G.S, 0.01);
  for (const [y0, y1] of [[1.42, 3.15], [4.37, 6.05]] as const) { K.sash(mid, 48.72, 49.68, y0, y1); for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.28, S.F.length / 2 + 0.28, y0, y1); }
  K.sash(F, 46.14, 46.97, 4.7, 6.45); K.sash(T, 49.98, 50.5, 7.52, 8.6, { frame: WHITE, sill: WHITE });
  return [
    ...h.slopes({ trim: BROWN, gutter: BROWN, eaves: [[H.a0, 47.95]], open: [47.98, H.a1, 1.35], ends: [[H.a0, -1, { colour: '#6a5550', kind: 'siding', mortar: '#5a4844' }]] }), ...G.parts, ...bayEaves(K, BAY_67, 7.34, 1.5, 7.5, BROWN, TILES),
    ...[[mid, 48.62, 49.78], [F, 46.04, 47.07]].flatMap(([S, p, q]) => ((S === F ? [[4.62, 6.55]] : [[1.34, 3.25], [4.29, 6.15]]) as [number, number][]).map(([y0, y1]) => K.on(S as typeof F, p as number, q as number, y0, y1, 0.02, BROWN))),
    ...timbers(T, [[48.25, 7.46, 50.6, 7.46, 0.1], [49.9, 7.4, 49.9, 8.9, 0.13], [50.56, 7.4, 50.56, 8.9, 0.1], [49.45, 7.4, 49.45, 8.9, 0.1], [48.6, 7.95, 49.9, 7.95, 0.09], [48.95, 7.4, 48.95, 8.3, 0.09], [48.85, 8.35, 49.45, 7.95, 0.09], [49.45, 7.95, 49.9, 8.5, 0.09], [49.0, 8.55, 49.9, 8.55, 0.09]], 0.045, WHITE),
    ...K.door(F, 46.02, 47.06, PORCH.floor, 3.3, { frame: BROWN, leaf: '#33292a', panes: [[0.16, 0.2, 0.84, 0.93]], light: 0.5, knob: 'l' }), ...K.pipe(F, 47.5, 3.9, 7.0, '#4f3c3a', 0.25),
  ];
};
const porch = (): RoofPart[] => {
  const b = PORCH.b - 0.12, pier = ['#7f4437', '#6e3c31', GREEN] as const, e = PORCH.b + 0.3, c = 46.7, half = 0.92, y = 4.4, S = K.front(45.7, 47.7, e + 0.02);
  return [
    ...pent(K, 45.72, 50.95, TERRACE.wall, PORCH.b, 3.62, 4.15, { tiles: TILES, line: LINE }, WHITE), ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * half, e + 0.08, 3.66], [c, e + 0.08, y], [c, 1.9, y], [c + k * half, 2.9, 3.66]], TILES, LINE, 0.07)), hull(WHITE, ...[e + 0.01, e - 0.2].flatMap((v): P3[] => [[c - half + 0.1, v, 3.64], [c + half - 0.1, v, 3.64], [c, v, y - 0.1]])),
    ...nearOnly(painted(S.F, [[0, 0.11], [0.1, 0], [-0.1, 0], [0, -0.13]].map(([u, v]) => disc(S.s(c) + u!, 3.95 + v!, 0.06, 7)), '#2f3a36', 0.02)),
    ...pillar(K, 45.9, b, 1.55, 3.3, WHITE, pier), ...pillar(K, 47.42, b, 1.15, 3.3, WHITE, pier, 0.12, 0.34), ...pillar(K, 50.45, b, 1.15, 3.3, WHITE, pier, 0.12, 0.34), slab(45.55, TERRACE.wall, 50.7, PORCH.b + 0.02, 0, PORCH.floor, CONCRETE), ...K.flight(46.1, 47.2, PORCH.b + 0.02, PORCH.floor, 2, 0.32, CONCRETE), ...balusters(K, 47.62, 50.25, b, 0.42, 1.15, WHITE, GREEN),
  ];
};
const back = (): RoofPart[] => {
  const B = K.lift(K.back(46.4, 49.0, -6.4), 0.02); K.sash(B, 47.25, 48.15, 8.25, 9.3, { frame: '#a3a39e', sill: false }); K.sash(K.lift(K.back(H.a0, 49.45, -17.8), 0.09), 45.8, 48.0, 0.9, 2.4, { lights: 3, rail: 0, frame: '#a3a39e', sill: false });
  return [
    ...K.pitched('b', 47.7, 46.3, 49.1, -6.65, -3.2, 10.45, 9.3, TILES, LINE, { thick: 0.12 }), hull('#7c5a4c', ...[-6.4, -4.5].flatMap((v): P3[] => [[46.45, v, 7.6], [48.95, v, 7.6], [46.45, v, 9.35], [48.95, v, 9.35], [47.7, v, 10.3]])),
    ...h.behind(H.wing, { deck: '#6b6d6f', rim: '#6a5a50', coat: { colour: '#85503f', kind: 'brick', mortar: '#744637' }, at: [46.6, 48.4], rows: [[4.2, 5.7]], frame: '#a3a39e' }), ...h.behind({ a0: H.a0, a1: 49.45, b: -17.8, top: 2.9 }, { deck: '#77797a', rim: '#9c9d99', from: H.wing.b, coat: { colour: '#a19e95', kind: 'siding', mortar: '#8f8c84' } }), ...K.door(K.lift(K.back(H.a0, 49.45, -17.8), 0.09), 48.3, 49.15, 0.1, 2.25, { frame: '#a3a39e', leaf: '#5f5d58' }),
    ...outhouse(K, H.shed.a0, H.shed.b0, H.shed.a1, H.shed.b1, H.shed.top, H.shed.top + 0.7, { tiles: '#6b5548', line: '#5a473c' }, '#8d877c', '#7f786c', { along: 'b' }), ...K.door(K.back(H.shed.a0, H.shed.a1, H.shed.b0), 47.2, 49.85, 0, 2.2, { frame: '#7f786c', leaf: '#a9a69c' }),
  ];
};
const yard = (): RoofPart[] => [K.bed(49.3, 5.1), K.paving(46.0, 3.5, 47.2, 7.6, CONCRETE), ...wireFence(K, [[47.3, 7.6], [50.6, 7.6]], 1.05, '#5d7468'), ...wireFence(K, [[47.3, 7.6], [47.3, 3.6]], 1.05, '#5d7468'), ...shrub(K, 49.3, 5.0, 0.6, 0.8, 671, ['#5a5140', '#6a6150', '#4b4436'])];

export default {
  osm: NO_67.osm, name: '67 Cecil Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(46.54, TERRACE.wall), width: 1.0, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
