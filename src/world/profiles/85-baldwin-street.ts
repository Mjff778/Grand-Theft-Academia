import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { square, tall } from './kit/baldwin-north-end.ts';
import { bar, disc, GLASS, nearOnly, painted, range, WHITE } from './kit/baldwin-north-pieces.ts';
import { pickets } from './kit/baldwin-south-east.ts';
import { PAIR_85 as T, SO_85 } from './kit/baldwin-south-end-plan.ts';
import { scaleHouse } from './kit/baldwin-south-end-scales.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const CREAM = '#b5a48f', SEAM = '#9d8d79', BROWN = '#543f36', LINTEL = '#5b4037', RAIL = '#b3a48c', f = T.porch.floor;
const h = scaleHouse(SO_85, 1, {
  wall: CREAM, seam: SEAM, surface: 'painted-brick', scales: '#b09c8a', scaleSeam: '#8d7a69', board: BROWN, stone: LINTEL, tiles: '#5c5448', line: '#463f35', cornice: BROWN, block: '#6f594d', eaves: '#a9a79c',
  side: { colour: CREAM, kind: 'painted-brick', mortar: SEAM }, porch: { tiles: '#4d4b3d', line: '#3a392e' }, dormer: [1.35, 0.17, 0.83, WHITE],
}), { K, X, wall, bay, end, slab } = h;

const upper = (): RoofPart[] => {
  K.sash(K.lift(bay, 0.05), X(2.5), X(3.76), 7.84, 8.42, { rail: 0, lights: 2, sill: BROWN }); K.sash(wall, X(0.86), X(1.64), 5.02, 5.92, { rail: 0, lights: 2 });
  return [
    ...tall(h.h, bay, X(2.38), X(3.88), 4.57, 6.35, { transom: 5.2, frame: WHITE, plate: WHITE, sill: LINTEL }), bar(bay.F, bay.s(X(3.13)) - 0.04, bay.s(X(3.13)) + 0.04, 4.6, 5.18, 0.1, WHITE, 0), K.on(bay, X(2.2), X(4.05), 6.42, 6.68, 0.06, LINTEL), K.on(wall, X(0.7), X(1.75), 6.0, 6.24, 0.06, LINTEL),
    ...nearOnly([K.on(wall, X(0), X(0.33), 5.46, 6.56, 0.03, '#7d4635'), ...painted(wall.F, range(2).flatMap((i) => range(6).map((j) => disc(wall.s(X(0.09 + i * 0.16)), 5.56 + j * 0.18, 0.06, 6))), '#5c3125', 0.035), K.on(wall, X(0), X(1.9), 6.55, 6.63, 0.04, '#a5937e')]), ...K.pipe(wall, X(1.84), 4.6, 7.0, WHITE, 0.3), ...K.pipe(wall, X(end - 0.1), 4.6, 7.0, WHITE, 0.3),
  ];
};
const ground = (): RoofPart[] => {
  K.sash(wall, X(0.05), X(0.46), 2.02, 3.08, { rail: 0, sill: false });
  return [
    K.on(wall, X(0), X(0.62), 1.84, 1.98, 0.14, LINTEL), ...K.door(wall, X(0.72), X(1.46), f, 2.98, { frame: '#5b463b', leaf: '#c2c1ba', panes: range(9).map((i): [number, number, number, number] => { const u = 0.2 + (i % 3) * 0.21, v = 0.46 + Math.floor(i / 3) * 0.16; return [u, v, u + 0.18, v + 0.14]; }), knob: 'r' }),
    ...tall(h.h, bay, X(2.4), X(3.92), 1.4, 3.2, { transom: 2.0, frame: WHITE, plate: WHITE, sill: LINTEL }), ...nearOnly([...([[-1, 0.02], [1, 0.02]] as const).map(([j]) => bar(bay.F, bay.s(X(3.16)) + j * 0.36 - 0.26, bay.s(X(3.16)) + j * 0.36 + 0.26, 2.08, 3.1, 0.05, '#8f8c85', 0.03)), ...[[2.02, 2.3], [2.02, 1.75], [2.22, 1.75]].map(([d, y]) => K.on(wall, X(d! - 0.08), X(d! + 0.08), y!, y! + 0.28, 0.1, '#262728'))]),
    ...houseNumber(wall.F, wall.s(X(0.56)), 2.72, 0.17, '8', '#3a342f', 0.03), ...houseNumber(wall.F, wall.s(X(0.56)), 2.48, 0.17, '5', '#3a342f', 0.03),
  ];
};
const porch = (): RoofPart[] => {
  const S = h.frontOf(0, end, T.porch.b);
  return [
    ...h.porch('#a49a88', '#7d8482', '#a5a59d'), ...[1.78, 4.98].flatMap((d) => square(h.h, d, T.porch.post, f, 3.14, 0.085, BROWN)), ...square(h.h, 4.98, 2.7, f, 3.14, 0.085, BROWN), ...K.pipe(S, X(1.72), 0.1, 3.2, WHITE), ...K.pipe(S, X(end + 0.15), 0.1, 3.2, WHITE),
    ...pickets(K, [[X(1.95), T.porch.post], [X(4.85), T.porch.post]], f + 0.05, 0.7, RAIL, { pitch: 0.17, width: 0.055 }), ...pickets(K, [[X(4.98), T.porch.post - 0.15], [X(4.98), 2.9]], f + 0.05, 0.7, RAIL, { pitch: 0.17, width: 0.055 }),
  ];
};
const yard = (): RoofPart[] => {
  const S = h.frontOf(1.5, 5.5, 5.73), s = (d: number): number => S.s(X(d));
  return [slab(0, 6.5, 1.58, 9.42, 0, 0.12, '#98938a'), ...[2.1, 2.72, 3.34, 4.3].flatMap((d) => dustbin(K, X(d), 5.36)), ...houseNumber(S.F, s(3.34), 0.5, 0.26, '85', '#b7a53a', 0.02), ...houseNumber(S.F, s(2.1), 0.5, 0.24, '1', '#b7a53a', 0.02), ...houseNumber(S.F, s(2.72), 0.52, 0.24, '8', '#a9b88a', 0.02), ...houseNumber(S.F, s(4.3), 0.55, 0.24, '2', '#a9b88a', 0.02)];
};

export default {
  osm: SO_85.osm, name: '85 Baldwin Street',
  style: 'blank', wall: CREAM, roof: '#5c5448', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.09), T.wall), width: 0.7, height: 2.9, shape: 'rect' }],
  roofParts: [...h.roofs(), ...h.dormer(), ...upper(), ...ground(), ...porch(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
