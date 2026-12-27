import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { peak, verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { H580 as H, NO_580 } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#7b4032', SEAM = '#6a4034', SOFT = '#6a3529', PAINT = '#6f7678', SHADE = '#5b6163', DARK = '#3a3937', SLATE = '#85847b', LINE = '#6b6a62', STONE = '#8c877b';
const K = houseKit(NO_580, { brick: BRICK, mortar: SEAM, frame: PAINT, sill: '#6d6a62', shade: '#43251e' }), { slab, hull, on } = K, P = H.porch, O = H.oriel, W = K.front(H.a0, H.a1, H.wall), S = { front: [-1.95, 6.95], back: [-9.9, 6.95], ridge: [H.ridge.b, H.ridge.y] } as const;

const front = (): RoofPart[] => {
  for (const [a, w] of [[-11.45, 0.62], [-9.8, 0.62]] as const) { K.sash(W, a - w / 2, a + w / 2, 4.4, 6.2, { lintel: SOFT }); K.sash(W, a - w / 2, a + w / 2, 1.5, 3.1); }
  return [
    ...K.arched(W, H.gable.a, 7.35, 0.5, 1.1, { ring: SOFT, sill: '#6d6a62' }), ...K.door(W, -8.4, -7.25, H.floor, 3.15, { frame: PAINT, leaf: '#5c2c26', panes: [[0.2, 0.55, 0.8, 0.92]], light: 0.35, knob: 'l' }), on(W, -8.75, -8.45, H.floor, 3.1, 0.07, PAINT), on(W, -7.2, -6.95, H.floor, 3.1, 0.07, PAINT),
    K.course([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.5, 0.05, STONE), ...nearOnly([on(W, H.a0, -8.9, 6.5, 6.58, 0.035, SOFT)]),
  ];
};
const roofs = (): RoofPart[] => {
  const G = H.gable, w = H.wing, c = (w.a0 + w.a1) / 2;
  return [
    ...gable(K, G, H.wall, H.eave - 0.1, [H.a0, H.a1], S, SLATE, LINE, 0.42), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, H.wall + 0.46, H.wall, DARK, 0.34, '#4b4744'), ...mainRoof(K, H.a0 - 0.1, H.a1 + 0.1, S, SLATE, LINE, [H.a0 - 0.1, G.a + G.half, H.wall + 0.02]),
    ...endWall(K, H.a0, -1, H.back, H.wall, H.eave - 0.15, S), ...endWall(K, H.a1, 1, H.back, H.wall, H.eave - 0.15, S), K.gutter(G.a + G.half, H.a1 + 0.1, S.front[0], 6.97, DARK), ...K.stack(H.a1 - 0.35, H.ridge.b, 0.5, 0.9, 9.4, 11.7, BRICK, SEAM, '#5f5a52'),
    ...deck(K, H.a0, -12.05, H.a1, H.back + 0.1, 6.2, '#55585a', '#4a4744'), ...K.pitched('b', c, w.a0 - 0.18, w.a1 + 0.18, w.b - 0.2, -11.9, w.ridge, w.eave, '#5b5e60', '#4a4d4f', { thick: 0.15, pitch: 0.2 }), ...peak(K, [w.a1, w.b], [w.a0, w.b], { at: c, half: (w.a1 - w.a0) / 2 + 0.18, foot: w.eave, y: w.ridge }, w.eave - 0.1, BRICK, 'brick', SEAM),
  ];
};
const porch = (): RoofPart[] => {
  const F = K.front(P.a0, P.a1, P.b), T = K.front(O.a0, O.a1, -0.05), m = (O.a0 + O.a1) / 2, roofAt = (g: number, y: number): P3[] => [[O.a0 - g, P.b + g, y], [O.a1 + g, P.b + g, y], [O.a1 + g, H.wall, y], [O.a0 - g, H.wall, y]];
  const pier = (a: number): RoofPart[] => [K.block4(a, P.b - 0.4, a + 0.4, P.b, 0, 1.4, BRICK, 'brick', SEAM), slab(a - 0.04, P.b - 0.44, a + 0.44, P.b + 0.04, 1.4, 1.5, STONE), slab(a + 0.1, P.b - 0.3, a + 0.3, P.b - 0.1, 1.5, 3.32, PAINT), ...nearOnly([slab(a + 0.05, P.b - 0.35, a + 0.35, P.b - 0.05, 3.2, 3.32, PAINT)])];
  const rail = (y: number, h: number, a0: number, a1: number, b = P.b - 0.2): RoofPart[] => K.fence([[a0, b, y], [a1, b, y]], h, PAINT, { pitch: 0.16, width: 0.07, thick: 0.05, rail: 0.08 });
  const scroll = (k: 1 | -1): RoofPart[] => { const c = F.s(m), at = (d: number): number => c + k * d, q: Pt[][] = [[[at(1.05), 3.85], [at(1.05), 3.95], [at(0.75), 4.12], [at(0.62), 3.98], [at(0.8), 3.85]], [[at(0.75), 4.12], [at(0.42), 4.42], [at(0.3), 4.28], [at(0.62), 3.98]], [[at(0.42), 4.42], [at(0.24), 4.46], [at(0.16), 4.34], [at(0.22), 4.22], [at(0.34), 4.22]]]; return q.map((p) => F.F.solid(k > 0 ? p : [...p].reverse(), 0.0, 0.14, PAINT)); };
  K.sash(T, m - 0.82, m + 0.82, 4.75, 5.65, { lights: 2, rail: 0, sill: PAINT });
  return [
    slab(P.a0, H.wall - 0.02, P.a1, P.b, 0, H.floor, '#6e7476'), ...pier(P.a0), ...pier(P.mid - 0.05), slab(P.a1 - 0.3, P.b - 0.3, P.a1 - 0.1, P.b - 0.1, H.floor, 3.32, PAINT), slab(P.a0 - 0.1, H.wall, P.a1 + 0.08, P.b + 0.08, 3.3, 3.72, PAINT), slab(P.a0 - 0.2, H.wall, P.a1 + 0.14, P.b + 0.18, 3.72, P.deck, SHADE), slab(P.a0, H.wall, P.a1, P.b - 0.05, 3.24, 3.31, '#a9b3bd'),
    ...rail(H.floor, 0.85, P.a0 + 0.4, P.mid - 0.05), ...rail(P.deck, 0.95, P.a0 + 0.1, O.a0), ...K.fence([[P.a0 + 0.12, H.wall, P.deck], [P.a0 + 0.12, P.b - 0.2, P.deck]], 0.95, PAINT, { pitch: 0.16, width: 0.07, thick: 0.05, rail: 0.08 }), ...K.fence([[P.a0 + 0.12, H.wall, H.floor], [P.a0 + 0.12, P.b - 0.4, H.floor]], 0.85, PAINT, { pitch: 0.16, width: 0.07, thick: 0.05, rail: 0.08 }),
    slab(O.a0, H.wall, O.a1, -0.05, 3.8, O.y0 + 0.15, PAINT), on(T, O.a0, O.a1, 4.68, O.y1, 0.03, '#6f6a60'), on(K.west(O.a0, H.wall, -0.05), -2.2, -0.05, 4.68, O.y1, 0.03, '#6f6a60'), on(K.east(O.a1, H.wall, -0.05), -2.2, -0.05, 4.68, O.y1, 0.03, '#6f6a60'), hull(SLATE, ...roofAt(0.42, 6.0), ...roofAt(0.1, 6.17)), hull(SLATE, ...roofAt(0.1, 6.16), [m, -1.1, O.peak], [m, H.wall, O.peak]), slab(O.a0 - 0.42, H.wall, O.a1 + 0.42, P.b + 0.42, 5.88, 6.01, DARK),
    ...scroll(1), ...scroll(-1), ...K.flight(-8.5, P.a1 - 0.35, P.b, H.floor, 3, 0.32, STONE), ...nearOnly(range(4).map((i) => slab(P.a0 + 0.5 + i * 0.75, P.b - 0.1, P.a0 + 0.56 + i * 0.75, P.b + 0.1, 3.38, 3.68, SHADE))),
  ];
};
const yard = (): RoofPart[] => {
  const w = H.wing, B = K.back(w.a0, w.a1, H.shed.b), C = K.back(w.a0, w.a1, w.b);
  K.sash(C, -10.6, -9.7, 4.4, 5.9); K.sash(C, -8.4, -7.5, 4.4, 5.9); K.sash(B, -10.6, -9.4, 1.2, 2.4);
  return [
    ...deck(K, w.a0, H.shed.b, w.a1, w.b - 0.05, H.shed.top, '#8a8275', '#5b4a40'), ...K.door(B, -8.3, -7.4, 0.1, 2.2, { frame: '#a8a59a', leaf: '#8f3f33' }), hull('#2f5a49', ...[w.a0 + 0.2, w.a1 - 0.2].flatMap((a): P3[] => [[a, H.shed.b, 3.2], [a, H.shed.b - 0.9, 2.65], [a, H.shed.b, 2.65]])),
    K.paving(-8.6, 1.0, -7.1, 6.6, CONCRETE), slab(-8.6, 0.55, -7.1, 1.1, 0, 0.04, CONCRETE), K.bed(-11.1, 3.3), ...shrub(K, -11.0, 3.2, 0.6, 0.8, 5801), ...shrub(K, -9.6, 1.0, 0.45, 0.6, 5802), ...shrub(K, -6.7, 1.2, 0.4, 1.5, 5803, ['#77663a', '#5f6b34', '#4b5a2b']), ...dustbin(K, -12.75, 0.9, '#26324a'),
  ];
};

export default {
  osm: NO_580.osm, name: '580 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: SLATE, trim: PAINT, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-7.82, H.wall), width: 1.0, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
