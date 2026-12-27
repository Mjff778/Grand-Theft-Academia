import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, CONCRETE, GLASS, IRON, nearOnly, painted, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { BAY_69, H69 as H, NO_69, TERRACE, TWO } from './kit/cecil-south-plan.ts';
import { bayEaves, canopy, canted, outhouse, pillar, rowHouse, sharedGable, timbers } from './kit/cecil-south-row.ts';

const PAINT = '#b39e7e', SEAM = '#a18e70', BROWN = '#46322f', BLUE = '#3c6596', RED = '#7c3c42', TILES = '#565a5b', LINE = '#454949', SIDING = '#55423f', PORCH = H.porch;
const h = rowHouse(NO_69, { brick: PAINT, mortar: SEAM, frame: BROWN, sill: BROWN, surface: 'painted-brick', shade: '#6b5a40' }, [H.a0, H.a1], TWO, { tiles: TILES, line: LINE }), { K, slab, hull } = h, F = h.wall;

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, BAY_69), G = sharedGable(K, 1, TWO.gable, { tiles: TILES, line: LINE }, PAINT, BROWN), T = K.lift(G.S, 0.01), D = K.lift(K.front(52.6, 55.2, 1.0), 0.02);
  for (const [y0, y1] of [[1.33, 3.15], [4.4, 6.08]] as const) { K.sash(mid, 51.75, 52.7, y0, y1); for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.28, S.F.length / 2 + 0.28, y0, y1); }
  K.sash(F, 54.2, 55.2, 4.6, 6.4); K.sash(T, 50.98, 51.48, 7.52, 8.6, { frame: '#54463f', sill: false }); K.sash(D, 53.55, 54.4, 7.65, 8.55, { frame: '#54463f', sill: false });
  return [
    ...h.slopes({ trim: BROWN, gutter: BROWN, eaves: [[53.3, H.a1 + 0.15]], open: [H.a0, 53.22, 1.35], ends: [[H.a1, 1]] }), ...G.parts, ...bayEaves(K, BAY_69, 7.34, 1.5, 7.5, BROWN, TILES),
    ...([[mid, 51.62, 52.83, 1.24, 3.27], [mid, 51.62, 52.83, 4.3, 6.2], [F, 54.05, 55.35, 4.48, 6.53]] as const).map(([S, p, q, y0, y1]) => K.on(S, p, q, y0, y1, 0.02, BROWN)), ...[near, far].flatMap((S) => [[1.24, 3.27], [4.3, 6.2]].map(([y0, y1]) => K.on(S, S.F.length / 2 - 0.4, S.F.length / 2 + 0.4, y0!, y1!, 0.02, BROWN))),
    ...timbers(T, [[50.75, 7.46, 53.0, 7.46, 0.1], [50.88, 7.4, 50.88, 8.9, 0.14], [51.58, 7.4, 51.58, 8.9, 0.14], [50.8, 8.72, 51.65, 8.72, 0.12], [51.95, 7.4, 51.95, 8.9, 0.11], [52.4, 7.4, 52.4, 8.3, 0.1], [51.58, 7.98, 52.75, 7.98, 0.1], [51.95, 7.98, 52.4, 8.4, 0.1], [51.6, 8.35, 52.4, 8.35, 0.1]], 0.045, BLUE),
    hull(SIDING, ...[1.0, -2.4].flatMap((v): P3[] => [[52.6, v, 7.3], [55.2, v, 7.3], [52.6, v, 9.0], [55.2, v, 9.0]])), K.course([[52.6, 1.0], [55.2, 1.0], [55.2, -2.2]], 7.4, 8.98, 0.02, SIDING, 'siding', '#463634'), hull(TILES, [52.3, 1.35, 8.98], [55.45, 1.35, 8.98], [55.45, 1.35, 9.1], [52.3, 1.35, 9.1], [52.3, -2.7, 9.9], [55.45, -2.7, 9.9], [52.3, -2.7, 9.2], [55.45, -2.7, 9.2]), slab(52.25, 1.3, 55.5, 1.39, 8.9, 9.1, BROWN), K.on(D, 53.42, 54.53, 7.52, 8.68, 0.02, BLUE),
    ...K.door(F, 54.15, 55.1, PORCH.floor, 3.0, { frame: BLUE, leaf: '#c6c7c2', knob: 'l' }), ...nearOnly(painted(K.lift(F, 0.02).F, [disc(F.s(54.62), 2.45, 0.27, 12).filter(([, y]) => y >= 2.44)], '#93825a', 0.09)), ...K.pipe(F, 53.95, 0.3, 7.0, '#6a3f3c', 0.25),
  ];
};
const porch = (): RoofPart[] => {
  const b = PORCH.b - 0.1, pier = [PAINT, SEAM, BLUE, 'painted-brick'] as const;
  return [
    ...canopy(K, PORCH.a0, PORCH.a1, TERRACE.wall, PORCH.b, 3.13, 3.8, RED, BROWN, '#4c4f51'), ...[53.8, 55.35].flatMap((a) => [...pillar(K, a, b, 1.95, 3.15, RED, pier, 0.11, 0.38), slab(a - 0.17, b - 0.17, a + 0.17, b + 0.17, 2.98, 3.14, BLUE)]), slab(53.6, TERRACE.wall, H.a1, PORCH.b, 0, PORCH.floor, CONCRETE), ...K.flight(54.0, 55.15, PORCH.b, PORCH.floor, 4, 0.3, CONCRETE),
    ...K.boards([55.62, 5.6], [55.62, 2.7], 1.45, '#46614f', '#37503f'),
  ];
};
const back = (): RoofPart[] => {
  const w = H.wing, tail = { a0: 51.85, a1: 55.65, b: -16.25, top: 2.8 }, tiles = { colour: '#94806a', kind: 'siding', mortar: '#837059' } as const;
  return [
    ...h.behind({ a0: w.a0, a1: w.a1, b: w.b, top: w.top }, { deck: '#6b5548', rim: '#6a5a50', coat: tiles, at: [], rows: [] }), ...h.behind({ a0: w.a0, a1: w.a1, b: w.b2, top: w.low }, { deck: '#6b5548', rim: '#6a5a50', from: w.b, coat: tiles, at: [52.8, 54.6], rows: [[3.4, 4.6]], frame: '#a3a39e' }), ...h.behind(tail, { deck: '#6b5548', rim: '#6a5a50', from: w.b2, coat: tiles }),
    ...K.door(K.lift(K.back(tail.a0, tail.a1, tail.b), 0.09), 52.3, 53.2, 0.1, 2.2, { frame: '#a3a39e', leaf: '#5f5d58' }), ...h.light('back', 53.4, 54.2, 8.2, 9.4), ...K.stack(H.a1 - 0.3, -3.6, 0.5, 0.7, 9.6, 11.3, '#7d4a3c', '#6c4034', '#5c3a32', 2),
    ...outhouse(K, H.shed.a0, H.shed.b0, H.shed.a1, H.shed.b1, H.shed.top, H.shed.top + 0.8, { tiles: '#6b5548', line: '#5a473c' }, '#8d877c', '#7f786c', { along: 'b' }), ...K.door(K.back(H.shed.a0, H.shed.a1, H.shed.b0), 51.1, 54.7, 0, 2.2, { frame: '#7f786c', leaf: '#b3b0a6' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(50.9, 3.5, 55.4, 5.5, '#9d998f'), ...dustbin(K, 51.4, 4.5, '#2b2f31'), ...dustbin(K, 52.15, 4.5, '#26364a'), ...dustbin(K, 52.9, 4.5, '#3d5a3a'), ...[[[50.75, 5.6], [53.85, 5.6]], [[55.25, 5.6], [55.55, 5.6]], [[53.85, 5.6], [53.85, 4.55]]].flatMap((q) => K.fence(q.map(([a, b]) => [a!, b!, 0.02] as const), 1.1, IRON, { pitch: 0.12 }))];

export default {
  osm: NO_69.osm, name: '69 Cecil Street', style: 'blank', wall: PAINT, roof: TILES, trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(54.62, TERRACE.wall), width: 0.95, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
