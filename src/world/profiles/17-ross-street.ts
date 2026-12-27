import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy, pent } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, filling, front, gableFace } from './kit/ross-gables.ts';
import { H17 as H, NO_17 } from './kit/ross-street-plan.ts';

const CREAM = '#b5ab93', CREAM_LINE = '#a29983', PURPLE = '#675a70', PURPLE_LINE = '#594d61', ORANGE = '#87513f', ORANGE_LINE = '#744536', WHITE = '#cdcbc4', RUST = '#7f4a34', TILES = '#66564a', LINE = '#56483e', SHINGLE = '#6a5444', WOOD = '#8a6b4e';
const CREAM_COAT: Skin = { colour: CREAM, kind: 'painted-brick', mortar: CREAM_LINE }, PURPLE_COAT: Skin = { colour: PURPLE, kind: 'painted-brick', mortar: PURPLE_LINE }, ORANGE_COAT: Skin = { colour: ORANGE, kind: 'brick', mortar: ORANGE_LINE };
const T = gabledKit(NO_17, { brick: ORANGE, mortar: ORANGE_LINE, frame: WHITE, sill: '#aaa292', shade: '#482a20' }, H.S), C = houseKit(NO_17, { brick: CREAM, mortar: CREAM_LINE, frame: '#4e3d34', sill: '#5d4538', shade: '#6c6555' }), { K } = T, { slab } = K, [A, B] = H.party, [G21, G19, G17] = H.gables, [B21, B17] = H.bays, [f17, f19, f21] = H.floors, tiles = { tiles: TILES, line: LINE };
const F = K.lift(K.front(H.a0, B, H.wall), 0.13), E = K.lift(K.front(B, H.a1, H.wall17), 0.13);

const seventeen = (): RoofPart[] => {
  const b = B17![1]![1] - 0.02, { a0, a1, b: p } = H.porch17, f = f17;
  C.sash(gableFace(K, G17, b), G17.a - 0.33, G17.a + 0.33, 7.9, 9.0); C.sash(E, -103.7, -102.95, 5.7, 6.75);
  return [
    ...front(T, B, H.a1, H.wall17, B17, 6.8, 7.1, CREAM_COAT), ...bayLights(C, B17!, [[1.5, 3.4], [4.75, 6.75]], { half: 0.48, side: 0.3, frame: '#4e3d34' }), ...T.crest(G17, b, tiles, { board: WHITE, deep: 0.24, over: 0.45, fill: CREAM_COAT }), ...K.door(E, -103.75, -102.85, f, 3.35, { frame: WHITE, leaf: '#4f4a44', panes: [[0.2, 0.45, 0.8, 0.92]], light: 0.4, knob: 'r' }),
    ...canopy(K, a0, a1, H.wall17, p, 3.45, 3.95, WHITE, '#a8a59d', '#5a5753'), slab(a0, H.wall17, a1, p, 0, f, '#8d8674'), ...[a0 + 0.16, -102.45, a1 - 0.16].flatMap((a) => [slab(a - 0.11, p - 0.3, a + 0.11, p - 0.08, f, 3.47, WHITE), slab(a - 0.2, p - 0.39, a + 0.2, p + 0.01, 0, f + 0.75, '#84503f'), slab(a - 0.23, p - 0.42, a + 0.23, p + 0.04, f + 0.75, f + 0.83, '#8f887a')]),
    ...K.fence([[-102.2, p - 0.19, f], [a1 - 0.4, p - 0.19, f]], 0.85, IRON, { pitch: 0.13 }), ...K.flight(-103.95, -102.65, p, f, 6, 0.29, '#989389', '#a39e94'), ...K.fence([[-104.0, p, f], [-104.0, p + 1.5, 0.2]], 0.88, IRON, { pitch: 0.13 }), ...nearOnly([K.on(K.front(a0, a1, p), -101.6, -100.6, 0.05, 0.95, 0.03, '#4a4640')]),
  ];
};
const nineteen = (): RoofPart[] => {
  const { a0, a1, b } = H.porch19, w = H.wall, g = G19, S = gableFace(K, g, w);
  K.sash(F, -108.4, -107.7, 4.95, 6.55); K.sash(F, -106.5, -105.2, 4.95, 6.55, { lights: 2 }); K.sash(F, -106.1, -105.2, 1.9, 3.7); K.sash(S, g.a - 0.24, g.a + 0.24, 7.45, 8.1, { sill: false });
  return [
    T.skin([[A, w], [B, w]], 0, 6.95, PURPLE_COAT), ...T.crest(g, w, tiles, { board: RUST, deep: 0.24, over: 0.36, fill: { colour: '#bcbab3', kind: 'siding', mortar: '#a4a29b' }, ledge: RUST }), filling(K, g, w, 8.3, 8.9, RUST, { out: 0.05, edge: 0.24 }), ...K.door(F, -108.25, -107.4, f19, 3.3, { frame: WHITE, leaf: '#a9a69e', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.35, knob: 'r' }),
    ...pent(K, a0 + 0.02, a1, w, b + 0.05, 3.5, 4.4, { tiles: SHINGLE, line: '#5a4739' }, WHITE), slab(a0, w, a1, b, 0, f19, '#8a857b'), ...[a0 + 0.2, a1 - 0.16].map((a) => slab(a - 0.08, b - 0.22, a + 0.08, b - 0.06, f19, 3.52, WHITE)), ...K.flight(-108.45, -107.05, b, f19, 5, 0.3, '#8f8c86', '#9c9992'), ...[-108.42, -107.08].flatMap((a) => K.fence([[a, b, f19], [a, b + 1.2, 0.2]], 0.88, '#7c8187', { pitch: 0.14, width: 0.04 })), ...spindles(K, -107.0, a1 - 0.25, b - 0.14, f19 + 0.1, f19 + 0.85, WHITE),
  ];
};
const twentyOne = (): RoofPart[] => {
  const D = H.deck21, w = H.wall, b = B21![1]![1] - 0.02, g = G21, d = K.lift(K.front(-110.25, -109.05, -12.5), 0.04);
  K.sash(gableFace(K, g, b), g.a - 0.3, g.a + 0.3, 7.95, 8.95); K.sash(F, -109.8, -108.98, 4.85, 6.55, { lintel: '#bdbab1' }); K.sash(d, -110.0, -109.3, 8.45, 9.6, { sill: false });
  return [
    ...front(T, H.a0, A, w, B21, 6.95, 7.1, ORANGE_COAT), ...bayLights(K, B21!, [[1.55, 3.45], [4.7, 6.7]], { half: 0.5, side: 0.28, frame: WHITE, stone: '#bdbab1' }), ...T.crest(g, b, tiles, { board: WHITE, deep: 0.24, over: 0.42, fill: ORANGE_COAT, ledge: false }),
    slab(-110.25, -15.4, -109.05, -12.5, 7.6, 9.85, '#8b877d'), ...K.pitched('b', -109.65, -110.45, -108.85, -15.6, -12.25, 10.55, 9.8, TILES, LINE, { thick: 0.08 }), ...K.barge(-110.45, -108.85, 9.8, [-109.65, 10.55], -12.2, WHITE, 0.14, 0.05), K.hull('#8b877d', [-110.3, -12.5, 9.8], [-109.0, -12.5, 9.8], [-109.65, -12.5, 10.42], [-110.3, -13.4, 9.8], [-109.0, -13.4, 9.8], [-109.65, -13.4, 10.42]), ...K.door(F, -109.88, -109.08, f21, 3.35, { frame: WHITE, leaf: '#5a3b2d', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'l' }),
    ...canopy(K, -110.9, -109.05, w, -9.6, 3.72, 4.05, WHITE, '#a8a59d', '#56524d'), ...[-110.75, -109.15].map((a) => slab(a - 0.05, -9.78, a + 0.05, -9.68, f21, 3.74, WHITE)),
    slab(D.a0, w, D.a1, D.b, 0, f21, WOOD), ...K.flight(-109.95, -109.06, D.b, f21, 5, 0.29, WOOD, '#97775a'), ...K.fence([[D.a0 + 0.06, w + 1.2, f21], [D.a0 + 0.06, D.b - 0.06, f21], [-110.02, D.b - 0.06, f21], [-110.02, D.b + 1.2, 0.2]], 0.85, WOOD, { pitch: 0.15, width: 0.04 }),
  ];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, w = H.wall, flat = { deck: '#4f5153', rim: '#8b8982' } as const;
  T.lights(K.lift(K.west(H.a0, H.back, w), 0.09), [[-14.4, 4.7, 6.3, 0.38], [-18.6, 4.7, 6.3, 0.38], [-16.4, 1.4, 3.0, 0.38]]); T.lights(K.lift(K.east(H.a1, H.back, H.wall17), 0.09), [[-14.4, 4.7, 6.3, 0.38], [-18.6, 4.7, 6.3, 0.38]]);
  return [
    ...T.slopes(H.a0 - 0.14, A, w, tiles, WHITE, WHITE, [H.a0 - 0.14, G21.a + G21.half, w + 0.1]), ...T.slopes(A, B, w, tiles, WHITE, WHITE, [G19.a - G19.half, B, w - 0.05]), ...T.slopes(B, H.a1 + 0.14, w, tiles, WHITE, WHITE, [G17.a - G17.half, G17.a + G17.half, w + 0.1]), ...T.end(H.a0, -1, back, w, ORANGE_COAT), ...T.end(H.a1, 1, back, w, CREAM_COAT), ...T.rake(H.a0 - 0.14, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, WHITE),
    T.skin([[H.a0, H.back], [H.a0, w]], 0, 6.85, ORANGE_COAT), T.skin([[H.a1, H.wall17], [H.a1, H.back]], 0, 6.85, CREAM_COAT), ...K.stack(B, -16.4, 0.55, 0.9, 9.4, 11.6, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...K.stack(H.a0 + 0.35, -15.6, 0.45, 0.7, 9.2, 11.3, '#7d4a3a', '#6b3e31', '#6d6a63', 1), ...T.vents([[-107.0, -19.4], [-111.4, -19.6]]),
    ...T.rear(-103.0, -97.5, -28.8, 9.85, CREAM_COAT, { ...flat, from: -21.9, at: [-101.6, -99.0], rows: [[7.6, 9.0], [4.7, 6.3]] }), ...T.rear(-102.8, -98.4, -35.2, 7.3, CREAM_COAT, { ...flat, from: -28.7, at: [-101.6, -99.6], rows: [[4.6, 6.2], [1.3, 2.9]] }), ...T.rear(-111.8, -103.05, -26.4, 7.4, ORANGE_COAT, { ...flat, from: -21.9, at: [-110.4, -108.6, -106.4, -104.6], rows: [[4.7, 6.3], [1.3, 2.9]] }),
  ];
};
const yard = (): RoofPart[] => [K.paving(-103.95, -6.3, -102.6, -4.4, CONCRETE), K.paving(-108.4, -7.3, -107.1, -4.4, CONCRETE), ...K.fence([[-102.3, -6.4, 0], [-98.4, -6.4, 0]], 0.9, IRON, { pitch: 0.14 }), ...shrub(K, -100.0, -7.1, 0.6, 0.8, 1701), ...shrub(K, -112.1, -7.8, 0.6, 1.0, 1702, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...dustbin(K, -105.7, -9.6), ...dustbin(K, -104.95, -9.6, '#2d3032')];
export default {
  osm: NO_17.osm, name: '17 to 21 Ross Street', style: 'blank', wall: ORANGE, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: ORANGE_LINE,
  doors: [{ wall: K.ab(-103.3, H.wall17), width: 0.9, height: 3.35, shape: 'rect' }, { wall: K.ab(-107.82, H.wall), width: 0.85, height: 3.3, shape: 'rect' }, { wall: K.ab(-109.48, H.wall), width: 0.8, height: 3.35, shape: 'rect' }],
  roofParts: [...seventeen(), ...nineteen(), ...twentyOne(), ...roof(), ...yard(), ...K.joinery(), ...C.joinery()],
} satisfies BuildingProfile;
