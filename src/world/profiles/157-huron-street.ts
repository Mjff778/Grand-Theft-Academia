import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, painted, shrub, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { H159 as H, NO_159 } from './kit/huron-college-plan.ts';
import { facade, gabledKit, type Skin } from './kit/huron-gabled.ts';

const LEFT = '#b1ada3', RIGHT = '#b8b6b0', SEAM = '#9f9b91', WHITE_ = '#cfccc3', NAVY = '#343946', TAN = '#8b7358', TAN_LINE = '#765f48', GREY = '#717477', GREY_LINE = '#5d6063', WOOD = '#8d8579', L: Skin = { colour: LEFT, kind: 'painted-brick', mortar: SEAM }, R: Skin = { colour: RIGHT, kind: 'painted-brick', mortar: SEAM }, BOARDS: Skin = { colour: '#c4c3be', kind: 'siding', mortar: '#a9a8a3' };
const T = gabledKit(NO_159, { brick: LEFT, mortar: SEAM, frame: WHITE_, sill: WHITE_, shade: '#57534b' }, H.S), { K } = T, { slab, hull } = K, F = facade(T, H), grey = { tiles: GREY, line: GREY_LINE }, tan = { tiles: TAN, line: TAN_LINE };
const EDGE = -15.35, DECK = 4.1;

const scrolls = (a: number, colour: string): RoofPart[] => nearOnly([-0.11, 0.11].flatMap((d) => [hull(colour, ...[a + d - 0.045, a + d + 0.045].flatMap((x): P3[] => [[x, H.wall + 0.08, 6.12], [x, H.wall + 0.2, 6.2], [x, H.wall + 0.16, 6.42], [x, H.wall + 0.08, 6.42]])), hull(colour, ...[a + d - 0.045, a + d + 0.045].flatMap((x): P3[] => [[x, H.wall + 0.08, 6.4], [x, H.wall + 0.18, 6.4], [x, H.wall + 0.36, 6.62], [x, H.wall + 0.36, 6.72], [x, H.wall + 0.08, 6.72]]))]));
const front = (): RoofPart[] => {
  K.sash(F, -73.6, -71.9, 1.3, 2.95, { lights: 2 }); K.sash(F, -64.2, -62.5, 1.3, 2.95, { lights: 2, frame: NAVY, sill: NAVY });
  return [
    T.skin([[H.a0, H.wall], [H.party, H.wall]], 0, 6.95, L), T.skin([[H.party, H.wall], [H.a1, H.wall]], 0, 6.95, R), T.skin([[H.a0, H.S.back[0]], [H.a0, H.wall]], 0, 6.4, L), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 6.4, BOARDS),
    ...[-72.75, -68.95].flatMap((a) => T.pane(F, a - 0.4, a + 0.4, 4.6, 5.95, { fill: WHITE_, rise: 0.26 })), ...[-66.75, -62.95].flatMap((a) => T.pane(F, a - 0.42, a + 0.42, 4.6, 6.0, { fill: NAVY, ring: NAVY, deep: 0.1, rise: 0.24, frame: NAVY, plate: NAVY })),
    ...([[-70.45, WHITE_, WHITE_], [-64.85, NAVY, '#a9a69c']] as const).flatMap(([a, frame, leaf]) => K.door(F, a - 0.47, a + 0.47, DECK, 6.1, { frame, leaf, panes: [[0.16, 0.2, 0.84, 0.94]], knob: 'r' })),
    ...K.door(F, -70.0, -69.05, H.floor, 2.95, { frame: WHITE_, leaf: '#5d6a6c', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.35, knob: 'r' }), ...K.door(F, -67.1, -66.15, H.floor, 2.95, { frame: NAVY, leaf: '#6a4a38', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.35, knob: 'l' }),
    ...[-74.5, -71.75, -69.65].flatMap((a) => scrolls(a, WHITE_)), ...[-67.75, -65.85, -63.9, -61.65].flatMap((a) => scrolls(a, NAVY)),
  ];
};
const top = (): RoofPart[] => {
  const [g, h] = H.gables, at = (c: number) => K.lift(K.front(c - 1.7, c + 1.7, H.wall + 0.1), 0.05), G = at(g.a), D = at(h.a), s = G.s(g.a), u = D.s(h.a), m = (g.y - g.foot) / g.half, pane = (x0: number, x1: number, y0: number): Pt[] => [[s + x0, y0], [s + x1, y0], [s + x1, 9.0 - m * Math.abs(x1) * 0.92], [s + x0, 9.0 - m * Math.abs(x0) * 0.92]];
  const back = H.S.back[0], [rb, ry] = H.S.ridge, slope = (p: number, q: number, b: number, y: number, t: { tiles: string; line: string }): RoofPart[] => K.slope([[p, b, y], [q, b, y], [q, rb, ry], [p, rb, ry]], t.tiles, t.line, 0.18), [e, ey] = H.S.front;
  return [
    ...slope(H.a0 - 0.12, H.party, e, ey, grey), ...T.rear(H.a0, H.party, -30.2, 9.35, undefined, { deck: '#4c5054', rim: '#8e8f8c', from: rb + 0.2 }), T.skin([[H.party, rb], [H.party, -30.2], [H.a0, -30.2], [H.a0, rb]], 6.3, 9.3, BOARDS), hull(LEFT, [H.a0 - 0.06, H.wall, 6.4], [H.a0 - 0.06, rb, 6.4], [H.a0 - 0.06, rb, 9.4], [H.a0 - 0.06, H.wall, 7.0], [H.a0 + 0.1, H.wall, 6.4], [H.a0 + 0.1, rb, 6.4], [H.a0 + 0.1, rb, 9.4], [H.a0 + 0.1, H.wall, 7.0]),
    ...slope(H.party, H.a1 + 0.12, e, ey, tan), ...slope(H.party, H.a1 + 0.12, back, H.S.back[1], tan), ...T.end(H.a1, 1, back, H.wall, BOARDS), ...T.rake(H.a1 + 0.12, 1, NAVY),
    ...([[H.a0 - 0.12, H.party, WHITE_], [H.party, H.a1 + 0.12, NAVY]] as const).flatMap(([p, q, c]) => [slab(p, H.wall - 0.05, q, e - 0.04, ey - 0.3, ey - 0.16, c), slab(p, e - 0.06, q, e - 0.01, ey - 0.34, ey - 0.02, c), K.gutter(p, q, e, ey + 0.02, c)]),
    ...T.crest(g, H.wall + 0.1, grey, { board: WHITE_, deep: 0.3, fill: L }), ...T.crest(h, H.wall + 0.1, tan, { board: NAVY, deep: 0.36, fill: { colour: '#a9a79f', kind: 'fishscale', mortar: '#918f87' }, lining: '#4a4f5c' }),
    ...painted(G.F, [[[s - 0.98, 7.3], [s + 0.98, 7.3], [s, 9.2]]], WHITE_, 0.02), ...painted(G.F, [pane(-0.62, -0.1, 7.95), pane(0.1, 0.62, 7.95), ...[-0.72, -0.24, 0.24].map((x): Pt[] => [[s + x, 7.42], [s + x + 0.44, 7.42], [s + x + 0.44, 7.75], [s + x, 7.75]])], GLASS, 0.035),
    ...painted(D.F, [[[u - 0.4, 7.55], [u + 0.4, 7.55], [u + 0.4, 8.3], [u - 0.4, 8.3]]], NAVY, 0.03), ...painted(D.F, [[[u, 7.6], [u + 0.34, 7.925], [u, 8.25], [u - 0.34, 7.925]]], WHITE_, 0.04), ...painted(D.F, [[[u, 7.76], [u + 0.17, 7.925], [u, 8.09], [u - 0.17, 7.925]]], NAVY, 0.05),
    ...K.stack(H.party, rb - 0.6, 0.55, 0.85, 8.8, 10.8, '#8a5a45', '#77503f', '#6d6a63', 2), ...T.vents([[-66.6, -25.4], [-65.0, -25.6], [-63.2, -25.4]]), slab(-72.4, -28.6, -71.3, -27.6, 9.35, 9.75, '#7e8284'),
  ];
};
const porch = (): RoofPart[] => {
  const b = -15.75, p1 = H.a1 - 0.02, stone = ['#a9a498', '#958f83', '#c4bfb2', 'rough-stone'] as const;
  const rail = (path: readonly P3[]): RoofPart[] => [...K.fence(path, 1.0, WOOD, { pitch: 0.17, width: 0.055, thick: 0.03, rail: 0.08 }), ...path.map(([a, v]) => slab(a - 0.06, v - 0.06, a + 0.06, v + 0.06, DECK, DECK + 1.12, WOOD))];
  return [
    slab(H.a0 - 0.25, H.wall, H.party, EDGE, 3.72, DECK - 0.03, WHITE_), slab(H.party, H.wall, H.a1 + 0.25, EDGE, 3.72, DECK - 0.03, NAVY), slab(H.a0 - 0.3, H.wall, H.a1 + 0.3, EDGE + 0.06, DECK - 0.06, DECK, '#c2beb4'),
    ...rail([[H.a0 - 0.05, H.wall + 0.15, DECK], [H.a0 - 0.05, EDGE - 0.12, DECK], [-71.4, EDGE - 0.12, DECK], [H.party, EDGE - 0.12, DECK], [-64.6, EDGE - 0.12, DECK], [-61.95, EDGE - 0.12, DECK], [-61.3, H.wall + 0.15, DECK]]),
    ...[-74.6, -71.3, -68.4].flatMap((a) => pillar(K, a, b, 1.7, 3.74, WHITE_, stone, 0.14, 0.48)), ...[-66.0, -61.75].flatMap((a) => pillar(K, a, b, 1.7, 3.74, NAVY, stone, 0.15, 0.48)),
    slab(H.a0 + 0.05, H.wall, p1, H.porch, H.floor - 0.12, H.floor, '#84807a'), slab(H.a0 + 0.1, H.wall, p1 - 0.05, H.porch - 0.1, 0, H.floor - 0.1, '#77726a'), ...K.fence([[-74.3, b, H.floor], [-71.6, b, H.floor]], 0.9, WHITE_, { pitch: 0.13, width: 0.04 }), ...K.fence([[-65.7, b, H.floor], [-62.05, b, H.floor]], 0.9, NAVY, { pitch: 0.13, width: 0.04 }), ...K.flight(-70.3, -67.0, H.porch, H.floor, 4, 0.28, CONCRETE),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), U = K.lift(K.back(H.a0, H.party, -30.2), 0.1);
  T.lights(E, [[-21.4, 4.5, 6.0, 0.4], [-26.6, 4.5, 6.0, 0.4], [-20.2, 1.4, 2.9, 0.4], [-25.4, 1.4, 2.9, 0.4], [-23.8, 7.6, 8.7, 0.32]]); for (const a of [-73.4, -69.8]) K.sash(U, a - 0.5, a + 0.5, 7.3, 8.8);
  return [
    ...T.rear(H.a0, H.party, H.rear, H.flat, BOARDS, { deck: '#5a5d60', rim: '#8e8f8c', at: [-73.4, -70.0], rows: [[4.1, 5.6]], right: false }), ...T.rear(H.party, H.a1, H.rear, H.flat, BOARDS, { deck: '#4f5255', rim: '#8e8f8c', at: [-66.6, -63.0], rows: [[4.1, 5.6]], left: false }),
    ...T.shed(-68.4, -64.2, -37.35, H.rear, 2.6, 3.3, BOARDS, grey, WHITE), ...K.fence([[-67.8, -33.1, 6.4], [-61.4, -33.1, 6.4], [-61.4, -30.2, 6.4]], 1.0, '#6f675b', { pitch: 0.16, width: 0.04 }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-69.6, -14.4, -67.0, -9.5, CONCRETE), K.bed(-62.6, -10.1, '#4b4635'), ...[-66.0, -64.6, -63.2].flatMap((a, i) => shrub(K, a, -12.4, 0.8, 2.1 - 0.2 * i, 1570 + i)), ...[-70.4, -71.8].flatMap((a, i) => shrub(K, a, -12.6, 0.8, 1.9 - 0.2 * i, 1575 + i, ['#3f5532', '#4e663c', '#33462a'])), ...dustbin(K, -60.6, -17.6),
];

export default {
  osm: NO_159.osm, name: '157 and 159 Huron Street', style: 'blank', wall: LEFT, roof: GREY, trim: WHITE_, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-69.52, H.wall), width: 0.95, height: 2.95, shape: 'rect' }, { wall: K.ab(-66.62, H.wall), width: 0.95, height: 2.95, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
