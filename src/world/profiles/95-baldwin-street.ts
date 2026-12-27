import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about } from './kit/baldwin-north-end.ts';
import { GLASS, IRON, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { fan, pickets, rod } from './kit/baldwin-south-east.ts';
import { fretHouse } from './kit/baldwin-south-east-fret.ts';
import { BAY_95, PAIR_97 as T, SO_95 } from './kit/baldwin-south-east-plan.ts';
import { coat, dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const WINE = '#6b2a35', SEAM = '#521f29', TILES = '#5c453b', LINE = '#43322b', TIMBER = '#a38a68', BROWN = '#4b362d', f = T.porch.floor[0];
const h = fretHouse(SO_95, -1, BAY_95, { wall: WINE, seam: SEAM, hood: '#4a2428', tiles: TILES, line: LINE, side: { colour: '#7f7058', mortar: '#a0937d' }, back: '#a39c8c', rail: '#8d8a83' }, { mid: [3.29, 4.16] }), { K, X, wall, bay, end, slab } = h;

const ground = (): RoofPart[] => {
  const q = { frame: WHITE, sill: WHITE };
  K.sash(bay.mid, X(3.36), X(4.16), 1.55, 3.22, q); K.sash(bay.near, ...about(bay.near, 0.22), 1.55, 3.2, q); K.sash(bay.far, ...about(bay.far, 0.22), 1.55, 3.2, q);
  return [
    ...K.door(wall, X(0.62), X(1.62), f, 2.7, { frame: '#bfbeb7', leaf: '#c6c5be', knob: 'r' }), K.on(wall, X(0.54), X(1.7), 2.72, 3.26, 0.05, '#bfbeb7'), K.on(wall, X(0.66), X(1.58), 2.8, 3.14, 0.07, GLASS), ...fan(wall, X(1.12), 2.24, 0.25, 0.1, WHITE),
    ...h.headed(wall, X(0.45), X(1.35), T.porch.y1 + 0.08, 6.06, { fill: WHITE, plate: WHITE, ring: '#4a2428', rise: 0.3, rail: 0.5, sill: false }), ...nearOnly([K.on(wall, X(0.25), X(0.4), 6.3, 6.45, 0.05, '#a9a8a1')]), ...K.pipe(wall, X(0.12), T.porch.y1, 7.0, BROWN, 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const [p, q] = T.stairs[0], e = T.porch.front;
  return [
    slab(0, T.wall - 0.05, end - 0.06, e - 0.03, 0, f - 0.06, TIMBER), slab(0, T.wall - 0.05, end - 0.04, e, f - 0.06, f, '#8d7d68'), ...nearOnly([rod(K, X(end - 0.06), e - 0.04, X(q), e - 0.015, 0.28, 0.31, '#7d6547')]), ...K.flight(...h.span(p, q), e, f, 4, 0.28, '#94866f', '#7d6547'), ...h.post(-0.4, 0.42, 0), ...h.post(end - 0.52, end - 0.02, 0),
    ...pickets(K, [[X(end - 0.55), e - 0.1], [X(3.2), e - 0.1], [X(q + 0.04), e - 0.1]], f, 1.0, TIMBER, { pitch: 0.13 }), h.H(TIMBER, ...[q + 0.01, q + 0.08].flatMap((d): [number, number, number][] => [[d, e - 0.1, f + 0.9], [d, e + 0.9, 0.95], [d, e - 0.1, f + 1.0], [d, e + 0.9, 1.05]])), slab(q, e + 0.84, q + 0.09, e + 0.93, 0, 1.1, TIMBER),
    ...[-0.3, 0.05].map((d) => slab(d - 0.05, e + 0.01, d + 0.05, e + 0.1, 0.1, 3.4, BROWN)),
  ];
};
const side = (): RoofPart[] => { const S = h.outside(end, T.back, T.wall), [l, r] = h.line([end, T.wall], [end, T.back]); K.sash(S, 0.9, 1.35, 7.7, 8.6, { rail: 0, sill: '#a19d93' }); return [coat(K, l!, r!, 0, 7.0, '#7f7058', '#a0937d', 'brick', 0.012), ...K.pipe(S, T.wall - 0.3, 0.2, 7.0, '#b9b8b0', 0.2)]; };
const yard = (): RoofPart[] => {
  const iron = (l: readonly [number, number], r: readonly [number, number]): RoofPart[] => K.fence([[X(l[0]), l[1], 0.05], [X(r[0]), r[1], 0.05]], 0.95, IRON, { pitch: 0.16, width: 0.02, thick: 0.02, rail: 0.05 });
  return [K.paving(X(1.4), 7.0, X(0.42), 9.35, '#98938a'), ...iron([5.4, 9.12], [1.55, 9.12]), ...iron([5.4, 7.0], [5.4, 9.12]), ...iron([1.55, 8.2], [1.55, 9.12]), ...dustbin(K, X(4.7), 7.5, '#2b2d2f'), ...dustbin(K, X(4.1), 7.5, '#26364a'), ...dustbin(K, X(2.6), 7.45, '#3a6a35'), ...houseNumber(wall.F, wall.s(X(1.9)), 2.3, 0.14, '95', '#c4c3bc', 0.03)];
};

export default {
  osm: SO_95.osm, name: '95 Baldwin Street',
  style: 'blank', wall: WINE, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.12), T.wall), width: 0.8, height: 2.6, shape: 'rect' }],
  roofParts: [...h.bays(), ...h.fret(), ...h.roofs(), ...h.balcony(), ...ground(), ...porch(), ...side(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
