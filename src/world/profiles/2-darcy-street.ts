import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { grilles, hooded, railing, steep, timberPosts } from './kit/darcy-mansards.ts';
import { MANSARD as M, NO_2, P2 as H } from './kit/darcy-mccaul-plan.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { doubleDoor } from './kit/ross-gables.ts';

const SALMON = '#a06f5d', SEAM = '#8d5f50', MAROON = '#5e333a', DARK_SEAM = '#4e2a31', RED = '#a23a30', WHITE = '#cdccc6', GREEN = { tiles: '#3f6d50', line: '#335a42' }, SLATE = { tiles: '#6b5044', line: '#533d34' }, BROWN = '#3a302d', TIMBER = '#8c6646', VINYL = '#a3a6a8', RUST = '#8b5748';
const COAT = { colour: SALMON, kind: 'painted-brick' as const, mortar: SEAM }, WINE = { colour: MAROON, kind: 'painted-brick' as const, mortar: DARK_SEAM }, REAR = { colour: '#8a4a3f', kind: 'painted-brick' as const, mortar: '#76403a' };
const T = westHouse(NO_2, { brick: SALMON, mortar: SEAM, frame: WHITE, sill: RUST, surface: 'painted-brick' }, { front: [H.wall4, M.wall], ridge: [-7, M.curb], back: [M.back, M.wall] }, [H.a0, H.a1]), { K, slab, hull, skin } = T;
const S2 = T.face(H.wall2), E = T.right(H.a1, 0.1), [b0, b1, bf] = H.bay4;

const corner = (): RoofPart[] => {
  const at = { frame: WHITE, ring: '#94604f', sill: RUST }, { notch: N, shop } = H, D = K.lift(K.front(N.a, H.a1, N.b), 0.02), y = 0.6;
  K.sash(S2, 11.55, 12.7, 1.65, 2.95, { sill: WHITE }); K.sash(S2, 13.4, 14.5, 1.65, 2.95, { sill: WHITE });
  K.sash(E, -14.16, -13.62, 5.15, 5.95, { sill: false }); K.sash(E, -14.55, -13.88, 2.0, 2.85, { sill: WHITE }); K.sash(E, -16.4, -15.55, 1.2, 2.8, { sill: '#9a958b' });
  const skirtRing = (y0: number, out: number): P3[] => [[H.party, H.wall2 - 0.05, y0], [H.party, H.wall2 + out, y0], [H.a1 + out, H.wall2 + out, y0], [H.a1 + out, shop.b, y0], [H.a1 - 0.05, shop.b, y0]];
  const ribs = (l: readonly [number, number], r: readonly [number, number]): RoofPart => ({ type: 'scoreLines', dir: 'ribs', pitch: 0.17, width: 0.05, out: 0.012, colour: '#9c9b95', faces: [[K.at3(l[0], l[1], shop.y0 + 0.02), K.at3(r[0], r[1], shop.y0 + 0.02), K.at3(r[0], r[1], shop.y0 + 0.25), K.at3(l[0], l[1], shop.y0 + 0.25)]] });
  return [
    skin([[H.party, H.wall2], [H.a1, H.wall2], [H.a1, H.back2]], shop.y1 - 0.2, M.wall, COAT), skin([[H.party, H.wall2], [N.a, H.wall2]], 0, shop.y0 + 0.05, { colour: RED, kind: 'stucco', mortar: RED }), skin([[H.a1, N.b], [H.a1, shop.b]], 0, shop.y0 + 0.05, { colour: RED, kind: 'stucco', mortar: RED }), skin([[H.a1, shop.b], [H.a1, H.back2]], 0, shop.y1, COAT),
    ...painted(S2.F, [[[S2.s(12.75), 1.95], [S2.s(13.35), 1.95], [S2.s(13.35), 3.1], [S2.s(12.75), 3.1]]], SALMON, 0.012), ...[11.9, 13.7].map((a) => K.on(S2, a, a + 0.85, 0.08, 0.42, 0.02, '#3a3d40')),
    ...low(K, S2, 11.17, 12.03, 4.4, 6.1, at), ...low(K, S2, 14.5, 15.34, 4.4, 6.1, at), K.on(S2, 12.3, 13.7, 4.22, 4.34, 0.08, RUST), ...grilles(S2, [11.35, 12.6, 13.85, 15.1], 0.8, 6.95, 7.18, '#6f4a3e', '#93604f'),
    ...low(K, E, -9.65, -8.82, 4.75, 6.4, at), ...T.arched(E, -11.75, 3.85, 0.86, 2.05, { ring: '#94604f', sill: RUST, frame: WHITE }), ...low(K, E, -16.5, -15.65, 4.8, 5.9, at), ...[[-14.2, -13.58, 4.35, 5.12], [-16.5, -15.65, 4.1, 4.78]].map(([p, q, u, v]) => K.on(E, p!, q!, u!, v!, 0.012, '#8f5c4c')), ...grilles(E, [-4.0, -5.35, -6.7, -8.05, -9.4, -10.75, -12.0], 0.85, 6.95, 7.18, '#6f4a3e', '#93604f'),
    ...T.door(E, -11.55, -10.72, 0.3, 2.4, { frame: WHITE, leaf: '#c4c2bb', knob: 'l' }), ...T.fanlight(E, -11.13, 1.86, 0.27, GLASS), K.on(E, -11.65, -10.62, 0.05, 0.3, 0.16, '#9a958b'), ...painted(E.F, [[-10.55, -8.8, 1.2, 1.75], [-13.6, -11.9, 3.05, 3.45], [-13.2, -12.5, 1.35, 2.1]].map(([p, q, u, v]) => [[E.s(p!), u!], [E.s(q!), u! + 0.05], [E.s(q!), v!], [E.s(p!), v! - 0.06]]), RED, 0.012),
    ...K.pipe(E, -8.62, 0.4, 6.6, WHITE, 0), ...K.pipe(S2, 10.62, 0.3, 7.2, WHITE, 0.4), K.on(E, -13.0, -12.75, 1.55, 1.75, 0.12, '#2b2d30'),
    hull(WHITE, ...skirtRing(shop.y0 + 0.22, 0.42), ...skirtRing(shop.y1, 0.46), ...skirtRing(shop.y0, 0.14)), ribs([H.party, H.wall2 + 0.3], [H.a1 + 0.3, H.wall2 + 0.3]), ribs([H.a1 + 0.3, H.wall2 + 0.3], [H.a1 + 0.3, shop.b]),
    slab(N.a + 0.02, N.b, H.a1 - 0.02, -3.62, 0, y, '#9b978e'), slab(N.a + 0.02, N.b, H.a1 - 0.02, -3.3, 0, 0.4, '#9b978e'), slab(N.a + 0.02, N.b, H.a1 - 0.02, -2.98, 0, 0.2, '#9b978e'), ...T.door(D, 15.0, 15.92, y, 2.75, { frame: WHITE, leaf: '#c9c8c2' }), ...nearOnly([0, 1].flatMap((i) => [0, 1, 2].map((j) => K.on(D, 15.16 + i * 0.32, 15.42 + i * 0.32, y + 0.2 + j * 0.62, y + 0.68 + j * 0.62, 0.09, '#bdbcb6')))),
  ];
};
const green = (): RoofPart[] => {
  const foot = 7.6, y = H.top2, f: P3[] = [[H.party, H.wall2 + 0.1, foot], [H.a1 + 0.1, H.wall2 + 0.1, foot], [H.a1 + 0.1, H.back2 - 0.1, foot], [H.party, H.back2 - 0.1, foot]], t: P3[] = [[H.party, H.wall2 - 0.9, y + 0.02], [H.a1 - 0.85, H.wall2 - 0.9, y + 0.02], [H.a1 - 0.85, H.back2 + 0.85, y + 0.02], [H.party, H.back2 + 0.85, y + 0.02]];
  const hood = { side: WHITE, tiles: WHITE, line: '#b4b3ad', trim: WHITE, frame: WHITE }, side = (b: number): RoofPart[] => {
    const w = 0.5, a = H.a1 - 0.22, Y = 9.55, c = H.a1 - 1.2, h = w + 0.24; K.sash(K.lift(K.east(a, b - w, b + w), 0.02), b - 0.33, b + 0.33, 8.02, 9.45, { sill: WHITE });
    return [hull(WHITE, ...[a, c].flatMap((v): P3[] => [[v, b - w, 7.85], [v, b + w, 7.85], [v, b - w, Y], [v, b + w, Y]])), hull(WHITE, ...[a + 0.26, c].flatMap((v): P3[] => [[v, b - h, Y - 0.04], [v, b + h, Y - 0.04], [v, b - h, Y + 0.06], [v, b + h, Y + 0.06], [v, b, Y + 0.6]]))];
  };
  return [
    hull(GREEN.tiles, ...f, ...t), K.slates([[f[0]!, f[1]!, t[1]!, t[0]!], [f[1]!, f[2]!, t[2]!, t[1]!], [f[2]!, f[3]!, t[3]!, t[2]!]], 0.2, GREEN.line), slab(H.party, H.back2 + 0.75, H.a1 - 0.75, H.wall2 - 0.8, y, y + 0.1, '#54585b'),
    slab(H.party, H.wall2 - 0.05, H.a1 + 0.42, H.wall2 + 0.42, 7.34, 7.62, WHITE), slab(H.a1 - 0.05, H.back2 - 0.3, H.a1 + 0.42, H.wall2, 7.34, 7.62, WHITE), slab(H.party + 1.6, H.back2 - 0.35, H.a1, H.back2 + 0.05, 7.36, 7.62, WHITE),
    ...[12.3, 14.65].flatMap((a) => hooded(K, { a, w: 0.5, b: -3.12, back: -4.2, y0: 7.85, y1: 9.55, peak: 10.15 }, hood)), ...side(-5.35), ...side(-8.35),
  ];
};
const maroon = (): RoofPart[] => {
  const F = T.face(H.wall4), B = T.face(bf, 0.14), at = { frame: WHITE, ring: '#6d3d44', sill: '#4b282e' }, y = H.floor4, P = H.porch4, hood = { side: '#8e8a83', tiles: BROWN, line: '#2c2422', trim: BROWN, frame: WHITE };
  return [
    skin([[H.a0, H.wall4], [b0, H.wall4], [b0, bf], [b1, bf], [b1, H.wall4], [H.party, H.wall4]], 0, M.wall, WINE), ...[[6.27, 7.0], [7.17, 7.9]].flatMap(([p, q]) => [...low(K, B, p!, q!, 4.4, 6.08, { ...at, sill: false }), ...low(K, B, p!, q!, 1.47, 3.13, at)]), K.on(B, 6.15, 8.02, 4.26, 4.4, 0.1, at.sill), ...low(K, F, 9.18, 9.8, 4.4, 6.08, at),
    ...grilles(B, [6.65, 7.6], 0.72, 6.92, 7.12, '#43242a', '#64383f'), ...grilles(F, [8.75, 9.75], 0.72, 6.92, 7.12, '#43242a', '#64383f'), K.on(B, 6.6, 7.4, 0.1, 0.42, 0.02, '#3a3d40'),
    ...doubleDoor(K, F, 8.98, 10.12, y, 2.85, 0, '#55585b', '#6e7275'), ...low(K, F, 9.0, 10.1, 2.92, 3.3, { frame: WHITE, ring: '#6d3d44', sill: false, fill: '#59646a' }), ...houseNumber(F.F, F.s(9.55), 3.02, 0.2, '4', '#d8d5cc', 0.1), ...K.pipe(F, 8.4, 3.6, 7.0, BROWN),
    ...steep(K, { a0: b0 - 0.05, a1: b1 + 0.05, b: bf, y0: M.eave, y1: M.curb, set: M.set, in0: 0.42, in1: 0.42, back: M.attic - 0.3 }, SLATE, BROWN), ...steep(K, { a0: H.a0, a1: H.party, b: H.wall4, y0: M.eave, y1: M.curb - 0.12, set: 0.7, back: M.attic - 0.3 }, SLATE, BROWN),
    ...hooded(K, { a: 7.05, w: 0.48, b: bf - 0.2, back: M.attic, y0: 7.8, y1: 9.4, peak: 9.85 }, hood), ...hooded(K, { a: 9.35, w: 0.48, b: H.wall4 - 0.15, back: M.attic, y0: 7.8, y1: 9.3, peak: 9.7 }, hood), slab(H.a0, M.back, H.party, M.attic - 0.2, M.curb - 0.02, M.curb + 0.05, '#a9aaa8'),
    ...pent(K, P.a0, P.a1, H.wall4, P.b, 3.45, 3.95, GREEN, TIMBER, [0.45, 0]), ...timberPosts(K, [P.a0 + 0.15, P.a1 - 0.18], P.b - 0.08, 0, 3.15, 0.17, TIMBER), slab(P.a0 + 0.05, H.wall4, P.a1 - 0.02, P.b, y - 0.12, y, '#8f8a80'), slab(P.a0 + 0.08, P.b - 0.06, 9.15, P.b, 0, y - 0.1, '#5c4433'),
    ...railing(K, [P.a0 + 0.2, P.b - 0.08], [9.1, P.b - 0.08], y, 0.9, TIMBER), ...railing(K, [P.a0 + 0.1, -3.4], [P.a0 + 0.1, P.b - 0.1], y, 0.9, TIMBER), ...T.flight(9.2, 10.22, P.b, y, 4, 0.28, '#8f7a5e', '#a08d72'),
    ...wireFence(K, [[5.85, -1.5], [5.85, 1.72], [9.1, 1.72]], 1.05), ...wireFence(K, [[9.1, 1.72], [9.1, -0.9]], 1.05), slab(5.8, -1.7, 9.05, 1.8, 0, 0.1, '#565a3c'), slab(9.05, -1.75, 10.28, 1.88, 0, 0.12, '#97938a'), ...dustbin(K, 8.5, -1.1, '#2f5a3e'), ...dustbin(K, 8.5, 0.4, '#26364a'), ...shrub(K, 6.7, -0.2, 0.34, 0.55, 2024), ...shrub(K, 7.2, 1.0, 0.28, 0.42, 2025),
  ];
};
const behind = (): RoofPart[] => {
  const W = H.brick, V = H.vinyl, L = H.low, R = H.rear4, lowE = T.right(L.a1, 0.1), siding = { colour: VINYL, kind: 'siding' as const, mortar: '#8c8f91' };
  K.sash(lowE, -21.36, -20.4, 4.5, 5.6, { sill: false }); K.sash(lowE, -21.32, -20.4, 1.7, 2.5, { sill: '#7a4038' }); T.lights(T.right(V.a1, 0.1), []);
  return [
    skin([[W.a1, H.back2], [W.a1, W.b], [W.a0, W.b]], 0, W.top - 0.02, COAT), slab(W.a0, W.b, W.a1, H.back2, W.top - 0.02, W.top + 0.05, '#55585a'), slab(W.a1 - 0.25, W.b, W.a1 + 0.12, H.back2, W.top, W.top + 0.1, '#8b5748'), ...painted(T.right(W.a1, 0.1).F, [[[-18.45, 3.6], [-17.75, 3.4], [-17.9, 5.0], [-18.45, 5.2]].map(([b, y]) => [T.right(W.a1, 0.1).s(b!), y!] as const)], '#8f8b83', 0.012),
    skin([[V.a1, H.back2 + 0.1], [V.a1, V.b], [V.a0, V.b], [V.a0, H.back2 + 0.1]], W.top, V.top, siding), slab(V.a0 - 0.08, V.b - 0.12, V.a1 + 0.12, H.back2 + 0.5, V.top, V.top + 0.1, '#5e6164'), slab(V.a1 + 0.04, V.b - 0.1, V.a1 + 0.16, H.back2, V.top - 0.1, V.top + 0.02, WHITE),
    skin([[L.a1, W.b], [L.a1, L.b], [L.a0, L.b], [L.a0, W.b]], 0, L.top, REAR), slab(L.a0, L.b - 0.12, L.a1 + 0.2, W.b, L.top - 0.02, L.top + 0.08, '#8d8e8b'), K.on(lowE, -21.36, -20.4, 4.1, 4.5, 0.012, '#965347'), K.on(lowE, -21.5, -20.3, 3.98, 4.1, 0.08, '#7a4038'), K.gutter(L.a0, L.a1, L.b, L.top, WHITE, -1), K.on(lowE, L.b, W.b, L.top - 0.16, L.top + 0.02, 0.18, WHITE),
    ...T.rear(R.a0, R.a1, R.b, R.top, WINE, { deck: '#b9bbb9', rim: '#8f8d88', from: M.back, at: [8.4, 10.4], rows: [[3.9, 5.3], [1.0, 2.5]] }),
  ];
};
export default {
  osm: NO_2.osm, name: "2 and 4 D'Arcy Street", style: 'blank', wall: SALMON, roof: '#54585b', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(9.55, H.wall4), width: 1.1, height: 2.85, shape: 'rect' }], roofParts: [...corner(), ...green(), ...maroon(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
