import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { bayLights, gableFace, skirt } from './kit/ross-gables.ts';
import { H24 as H, NO_24 } from './kit/ross-street-plan.ts';

const RED = '#653b39', SEAM = '#56302f', WHITE = '#cfcdc6', GREY = '#85877f', GREY_LINE = '#73756d', GREEN = '#54625a', GREEN_LINE = '#46524b', CREAM = '#bdbab0', COAT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM }, BOARDED: Skin = { colour: CREAM, kind: 'siding', mortar: '#a5a298' };
const T = gabledKit(NO_24, { brick: RED, mortar: SEAM, frame: WHITE, sill: WHITE, shade: '#381b1a' }, H.S), { K } = T, { slab } = K, w = H.wall, F = K.lift(K.front(H.a0, H.a1, w), 0.12), f = H.floor;

const face = (): RoofPart[] => {
  const sash = (p: number, q: number, y0: number, y1: number): RoofPart[] => T.pane(F, p, q, y0, y1, { fill: WHITE, rise: 0.1 });
  return [
    T.skin([[H.a0, w], [H.a1, w]], 0, 6.95, COAT), ...H.gables.map((g) => T.skin([[Math.max(H.a0, g.a - g.half), w], [Math.min(H.a1, g.a + g.half), w]], 6.9, 7.27, COAT)), ...[[116.55, 117.15], [117.8, 118.4], [123.55, 124.15], [124.85, 125.45]].flatMap(([p, q]) => sash(p!, q!, 4.55, 6.35)), ...[[119.5, 120.25], [121.2, 121.95]].flatMap(([p, q]) => sash(p!, q!, 4.45, 5.95)),
    ...H.gables.flatMap((g, i) => {
      const S = gableFace(K, g, w, 0.04), s = S.s(g.a), n = 6, arc = range(n + 1).map((j): [number, number] => [s + 0.23 * Math.cos((j * Math.PI) / n), 8.4 + 0.23 * Math.sin((j * Math.PI) / n)]);
      return [...T.crest(g, w, i ? { tiles: GREY, line: GREY_LINE } : { tiles: GREEN, line: GREEN_LINE }, { board: WHITE, deep: 0.3, over: 0.42, fill: COAT, ledge: false }), S.F.solid([[s - 0.23, 7.7], [s + 0.23, 7.7], ...arc], -0.03, 0.05, WHITE), K.on(S, g.a - 0.32, g.a + 0.32, 7.58, 7.7, 0.09, WHITE)];
    }),
    ...H.bays.flatMap((q) => [T.skin(q, 0, H.bayTop, COAT), ...bayLights(K, q, [[1.05, 2.95]], { half: 0.42, side: 0.3, frame: WHITE, arch: [WHITE, false] }), ...skirt(K, q, w, 3.55, 4.15, { tiles: '#35373a', line: '#2a2c2e' }, WHITE)]),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, leaf = (p: number, q: number, knob: 'l' | 'r'): RoofPart[] => K.door(F, p, q, f, 3.2, { frame: '#7d5a34', leaf: '#96693a', panes: [[0.2, 0.55, 0.8, 0.92]], light: 0.6, knob });
  const post = (a: number): RoofPart[] => [slab(a - 0.14, b - 0.16, a - 0.11, b - 0.12, f, 3.32, IRON), slab(a + 0.11, b - 0.16, a + 0.14, b - 0.12, f, 3.32, IRON), ...nearOnly(range(9).map((i) => K.hull(IRON, ...[b - 0.15, b - 0.13].flatMap((v): [number, number, number][] => [[a - 0.12, v, f + 0.1 + i * 0.32], [a - 0.12, v, f + 0.13 + i * 0.32], [a + 0.12, v, f + (i % 2 ? 0.1 : 0.36) + i * 0.32], [a + 0.12, v, f + (i % 2 ? 0.13 : 0.39) + i * 0.32]]))))];
  return [...leaf(119.3, 120.25, 'r'), ...leaf(121.35, 122.3, 'l'), ...canopy(K, a0, a1, w, b, 3.3, 3.62, WHITE, '#8f3f38', '#4a4c4e'), slab(a0, w, a1, b, 0, f, '#807b73'), slab(119.2, b, 120.75, b + 0.35, 0, f / 2, '#8f8b82'), ...[a0 + 0.25, 121.0, a1 - 0.25].flatMap(post), ...K.fence([[121.2, b - 0.1, f], [a1 - 0.4, b - 0.1, f]], 0.75, IRON, { pitch: 0.12 })];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, [g, h] = H.gables, green = { tiles: GREEN, line: GREEN_LINE }, grey = { tiles: GREY, line: GREY_LINE }, W = K.lift(K.west(H.a0, H.back, w), 0.09), E = K.lift(K.east(H.a1, H.back, w), 0.09);
  T.lights(W, [[-17.0, 4.5, 6.1, 0.38], [-21.0, 4.5, 6.1, 0.38]]); T.lights(E, [[-16.4, 4.5, 6.1, 0.38], [-20.6, 4.5, 6.1, 0.38], [-18.6, 1.2, 2.8, 0.38]]);
  const N = K.lift(K.back(116.7, 125.4, -34.2), 0.11); K.sash(N, 117.6, 118.6, 1.1, 2.3); K.sash(N, 123.4, 124.4, 1.1, 2.3);
  return [
    ...K.door(N, 119.6, 120.5, 0.1, 2.2, { frame: WHITE, leaf: '#6b6d6c', panes: [[0.2, 0.5, 0.8, 0.92]] }), ...K.door(N, 121.5, 122.4, 0.1, 2.2, { frame: WHITE, leaf: '#6e4a35', panes: [[0.2, 0.5, 0.8, 0.92]] }),
    ...T.slopes(H.a0 - 0.14, H.party, w, green, WHITE, WHITE, [H.a0 - 0.14, g.a + g.half, w - 0.05]), ...T.slopes(H.party, H.a1 + 0.14, w, grey, WHITE, WHITE, [h.a - h.half, H.a1 + 0.14, w - 0.05]), ...T.end(H.a0, -1, back, w, COAT), ...T.end(H.a1, 1, back, w, COAT), ...T.rake(H.a0 - 0.14, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, WHITE), T.skin([[H.a0, H.back], [H.a0, w]], 0, 6.7, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 6.7, COAT),
    ...K.stack(H.party + 0.1, -18.8, 0.5, 0.8, 9.2, 11.1, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...K.stack(H.a0 + 0.3, -20.4, 0.45, 0.6, 8.4, 10.6, '#7d4a3a', '#6b3e31', '#6d6a63', 1), ...T.vents([[118.9, -21.0], [123.6, -21.2]]),
    ...T.rear(116.7, 125.4, -30.2, 6.5, BOARDED, { deck: '#6f7274', rim: CREAM, from: -23.5, at: [119.4, 122.8], rows: [[4.5, 5.9]] }), K.on(K.lift(K.back(116.7, 125.4, -30.2), 0.1), 120.99, 121.11, 3.0, 6.4, 0.03, '#a5a298'),
    ...T.shed(116.7, 125.4, -34.2, -30.1, 2.9, 4.1, { colour: '#6f4a40', kind: 'brick', mortar: '#5d3d35' }, grey, CREAM),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(119.3, -11.4, 120.6, -6.4, CONCRETE), slab(123.9, -11.2, 126.1, -10.0, 0, 1.15, '#4a4540'), slab(123.8, -11.3, 126.2, -9.9, 1.15, 1.25, '#3c3834'), ...nearOnly(range(5).map((i) => slab(123.9, -10.01, 126.1, -9.985, 0.16 + i * 0.2, 0.18 + i * 0.2, '#35312d'))), ...shrub(K, 121.9, -10.3, 0.75, 1.2, 2401, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...dustbin(K, 116.4, -11.4), ...dustbin(K, 117.2, -11.4), ...dustbin(K, 118.0, -11.4, '#2d3032'), ...shrub(K, 122.0, -8.4, 0.6, 0.5, 2402),
];
export default {
  osm: NO_24.osm, name: '24 and 26 Ross Street', style: 'blank', wall: RED, roof: GREEN, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(119.78, w), width: 0.95, height: 3.2, shape: 'rect' }, { wall: K.ab(121.83, w), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...face(), ...porch(), ...roof(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
