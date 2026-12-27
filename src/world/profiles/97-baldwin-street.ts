import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about } from './kit/baldwin-north-end.ts';
import { CONCRETE, GLASS, IRON, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { fretHouse } from './kit/baldwin-south-east-fret.ts';
import { BAY_97, PAIR_97 as T, SO_97 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const GREEN = '#8caa8e', SEAM = '#749077', HOOD = '#647f69', TILES = '#5c453b', LINE = '#43322b', f = T.porch.floor[1];
const h = fretHouse(SO_97, 1, BAY_97, { wall: GREEN, seam: SEAM, hood: HOOD, tiles: TILES, line: LINE, side: { colour: GREEN, mortar: SEAM }, back: '#b1a78e', rail: '#7f7b67' }, { mid: [2.98, 3.86] }), { K, X, wall, bay, end, slab } = h;

const ground = (): RoofPart[] => {
  const q = { frame: WHITE, sill: '#8d8a80' };
  K.sash(bay.mid, X(2.94), X(3.9), 1.75, 3.2, q); K.sash(bay.near, ...about(bay.near, 0.27), 1.75, 3.15, q); K.sash(bay.far, ...about(bay.far, 0.24), 1.75, 3.15, q);
  return [
    ...K.door(wall, X(0.55), X(1.5), f, 2.62, { frame: '#bfbeb7', leaf: '#a9aaa4', panes: [[0.2, 0.45, 0.8, 0.92]], knob: 'l' }), K.on(wall, X(0.47), X(1.58), 2.64, 3.2, 0.05, '#bfbeb7'), K.on(wall, X(0.59), X(1.46), 2.72, 3.1, 0.07, GLASS),
    ...h.headed(wall, X(0.44), X(1.36), T.porch.y1 + 0.08, 6.1, { fill: WHITE, plate: WHITE, ring: HOOD, rise: 0.1, rail: 0.5, sill: false }), ...houseNumber(bay.near.F, 0.17, 2.75, 0.13, '97', '#2b2d2c', 0.03), ...nearOnly([K.on(wall, X(0.12), X(0.3), 2.0, 2.3, 0.1, '#8b8e8d')]), ...K.pipe(wall, X(end - 0.12), T.porch.y1, 7.0, '#b9b8b0', 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const [p, q] = T.stairs[1], e = T.porch.front, iron = (l: readonly [number, number], r: readonly [number, number], y = f): RoofPart[] => K.fence([[X(l[0]), l[1], y], [X(r[0]), r[1], y]], 0.85, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.04 });
  return [slab(0, T.wall - 0.05, end - 0.06, e, 0, f - 0.05, '#8a857b'), slab(0, T.wall - 0.05, end - 0.04, e + 0.03, f - 0.05, f, CONCRETE), ...K.flight(...h.span(p, q), e + 0.03, f, 3, 0.3, CONCRETE), ...h.post(end - 0.52, end - 0.02, f), ...iron([q + 0.08, e - 0.08], [end - 0.55, e - 0.08])];
};
const yard = (): RoofPart[] => {
  const iron = (l: readonly [number, number], r: readonly [number, number]): RoofPart[] => K.fence([[X(l[0]), l[1], 0.05], [X(r[0]), r[1], 0.05]], 0.9, IRON, { pitch: 0.16, width: 0.02, thick: 0.02, rail: 0.05 });
  return [K.paving(X(0.45), 6.9, X(1.65), 9.35, '#98938a'), ...iron([1.8, 9.12], [5.5, 9.12]), ...iron([0.3, 7.0], [0.3, 9.12]), ...[2.5, 3.1, 3.7, 4.3].flatMap((d, i) => dustbin(K, X(d), 7.35, i === 0 ? '#3a6a35' : i === 1 ? '#26364a' : '#2b2d2f'))];
};

export default {
  osm: SO_97.osm, name: '97 Baldwin Street',
  style: 'blank', wall: GREEN, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.02), T.wall), width: 0.8, height: 2.6, shape: 'rect' }],
  roofParts: [...h.bays(), ...h.fret(), ...h.roofs(), ...h.balcony(), ...ground(), ...porch(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
