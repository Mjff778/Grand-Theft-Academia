import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { carved, dormer, dots } from './kit/baldwin-north-gables.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { doubleDoor, gableFace } from './kit/ross-gables.ts';
import { H34 as H, NO_34 } from './kit/ross-street-plan.ts';
import { cornice, cutRoof } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#8a5844', SEAM = '#774b3a', STONE = '#a99e8a', CREAM = '#b9ae93', BUFF = '#b09c7e', SLATE = '#6b6860', SLATE_LINE = '#5b5851', PLUM = '#5b4a46', PLUM_LINE = '#4d3e3b', WHITE = '#cdcbc3', BLUE = '#35697a', COAT: Skin = { colour: BRICK, kind: 'brick', mortar: SEAM };
const T = gabledKit(NO_34, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#4b2b22' }, H.S), { K } = T, { slab, hull } = K, slates = { tiles: SLATE, line: SLATE_LINE }, [L, R] = H.gables, C = H.centre, UP = [5.7, 7.65] as const, LOW = [1.7, 4.05] as const;
const faces = range(5).map((i): Side => { const p = H.bow[i]!, q = H.bow[i + 1]!; return K.lift({ F: K.side(p, q).F, s: (x) => x }, 0.09); }), right = K.lift(K.front(H.split, H.a1, H.right), 0.09);
const head = (S: Side, m: number, w: number, y: number): RoofPart => { const s = S.s(m); return S.F.solid([[s - w - 0.16, y], [s + w + 0.16, y], [s + w + 0.16, y + 0.26], [s, y + 0.42], [s - w - 0.16, y + 0.26]], -0.03, 0.06, STONE); };
const keys = (path: readonly AB[], y: number): RoofPart[] => [
  ...nearOnly(path.slice(1).flatMap((q, i) => { const p = path[i]!, S = K.side(p, q), n = Math.max(1, Math.round(S.F.length / 0.42)), u = S.F.length / n; return painted(S.F, range(n).flatMap((j): Pt[][] => { const s = j * u; return [[[s + 0.04, y + 0.12], [s + u - 0.04, y + 0.12], [s + u - 0.04, y + 0.2], [s + 0.04, y + 0.2]], [[s + u / 2 - 0.05, y], [s + u / 2 + 0.05, y], [s + u / 2 + 0.05, y + 0.32], [s + u / 2 - 0.05, y + 0.32]]]; }), BUFF, 0.1); })),
];
const left = (): RoofPart[] => {
  const g = L, b = H.wall, over = 0.75, tip = 12.55, m = (g.y - g.foot) / g.half, t = (g.y - tip) / m, M = gableFace(K, g, b, 0.05), S = H.S, back = S.ridge[0], e = b + over, ry = S.ridge[1];
  for (const [i, w] of [[1, 0.3], [2, 0.34], [3, 0.3]] as const) { const s = faces[i]!, c = s.F.length / 2; K.sash(s, c - w, c + w, ...UP); K.sash(s, c - w, c + w, ...LOW); }
  for (const [d, w, y1] of [[-0.72, 0.2, 10.75], [0, 0.26, 10.9], [0.72, 0.2, 10.75]] as const) K.sash(M, g.a + d - w, g.a + d + w, 9.85, y1);
  const eaves = (k: 1 | -1): P3 => [g.a + k * g.half, e, g.foot], edge = (k: 1 | -1): P3 => [g.a + k * t, e, tip];
  return [
    T.skin(H.bow, 0, 7.95, COAT), T.skin([[H.a0, H.wall], H.bow[0]!], 0, 7.85, COAT), T.skin([H.bow[5]!, [C.a0 + 0.1, H.wall]], 0, 7.85, COAT), ...[1, 2, 3].flatMap((i) => [head(faces[i]!, faces[i]!.F.length / 2, 0.32, UP[1] + 0.03), head(faces[i]!, faces[i]!.F.length / 2, 0.32, LOW[1] + 0.03)]), ...cornice(K, H.bow, 7.95, 8.55, 0.3, STONE, 12), ...keys(H.bow, 5.1), K.course(H.bow, 5.52, 5.66, 0.14, STONE), K.course(H.bow, 1.5, 1.66, 0.14, STONE),
    ...([-1, 1] as const).flatMap((k) => [...K.slope([eaves(k), edge(k), [g.a, e - 0.9, 13.25], [g.a, back, ry]], SLATE, SLATE_LINE, 0.12), ...K.slope([eaves(k), [g.a, back, ry], [g.a + k * g.half, b - 0.2, g.foot]], SLATE, SLATE_LINE, 0.12)]), hull(SLATE, edge(-1), edge(1), [g.a, e - 0.9, 13.27], [g.a - t, e, tip - 0.1], [g.a + t, e, tip - 0.1], [g.a, e - 0.9, 13.1]),
    M.F.solid([[M.s(g.a - g.half + 0.2), g.foot - 0.1], [M.s(g.a + g.half - 0.2), g.foot - 0.1], [M.s(g.a + t + 0.1), tip - 0.35], [M.s(g.a - t - 0.1), tip - 0.35]], -0.3, -0.06, BRICK), ...K.rows([H.a0, b], [153.4, b], g.foot, 12.0, 14, (y) => { const h = Math.max(0.2, (g.y - 0.35 - y) / m); return [Math.max(H.a0, g.a - h), Math.min(153.4, g.a + h)]; }, { out: 0.02, depth: 0.12 }),
    K.on(M, g.a - 1.05, g.a + 1.05, 11.05, 11.3, 0.05, STONE),
    ...range(4).map((i) => { const u = -t + (i * t) / 2, v = u + t / 2, s = M.s(g.a), y = (x: number): number => g.y - 1.62 - 0.36 * x * x; return K.lift(M, over - 0.08).F.solid([[s + u, y(u)], [s + v, y(v)], [s + v, tip - 0.02], [s + u, tip - 0.02]], 0, 0.08, CREAM); }),
    ...carved(K.lift(M, over - 0.08).F, M.s(g.a), { a: g.a, half: g.half, foot: g.foot, y: g.y }, 0.05, [[t, 1.74], [0.9, 1.9], [1.3, 2.35], [1.62, 2.95], [1.95, 3.7], [2.3, 4.55], [2.72, 5.3]], 0, 0.08, CREAM),
  ];
};
const centre = (): RoofPart[] => {
  const S = K.lift(K.front(C.a0, C.a1, C.b), 0.09), o = 0.06, box: readonly AB[] = [[C.a0 + o, H.wall], [C.a0 + o, C.b + 0.04], [C.a1 - o, C.b + 0.04], [C.a1 - o, H.wall]], O = K.lift(K.front(C.a0, C.a1, C.b + 0.04), 0.02), { a0, a1, b } = H.steps, f = H.floor;
  K.sash(O, 153.15, 154.45, 5.95, 7.6, { frame: WHITE, sill: false }); K.sash(O, 154.85, 156.15, 5.95, 7.6, { frame: WHITE, sill: false });
  return [
    T.skin([[C.a0, H.wall], [C.a0, C.b], [C.a1, C.b], [C.a1, H.wall]], 0, 5.0, COAT), K.course([[C.a0, H.wall], [C.a0, C.b], [C.a1, C.b], [C.a1, H.wall]], 4.85, 5.35, 0.2, STONE), ...keys([[C.a0, C.b], [C.a1, C.b]], 4.5),
    slab(C.a0 + o, H.wall - 0.2, C.a1 - o, C.b + 0.04, 5.3, 8.0, CREAM), ...cornice(K, box, 7.75, 8.45, 0.42, CREAM, 16), K.course(box, 5.35, 5.62, 0.1, '#a99e84'), ...nearOnly([152.98, 154.65, 156.32].flatMap((a) => [K.on(O, a - 0.12, a + 0.12, 5.62, 7.75, 0.07, '#a99e84')])), slab(C.a0 - 0.2, H.wall - 0.3, C.a1 + 0.2, C.b + 0.42, 8.43, 8.5, '#7f7a6d'),
    ...doubleDoor(K, S, 153.75, 155.1, f, 4.15, 0.6, WHITE, BLUE), K.on(S, 153.55, 155.3, 4.18, 4.42, 0.12, STONE), ...nearOnly([153.35, 155.5].map((a) => K.on(S, a - 0.07, a + 0.07, 2.75, 3.1, 0.16, '#8f8d86'))),
    slab(a0, C.b, a1, b, 0, f, '#6b3a34'), ...K.flight(a0, a1, b, f, 5, 0.31, '#6b3a34', '#74423b'), ...[a0 + 0.04, a1 - 0.04].flatMap((a) => K.fence([[a, C.b + 0.15, f], [a, b, f], [a, b + 1.2, 0.18]], 0.92, CREAM, { pitch: 0.13, width: 0.06 })),
    ...dormer(K, 153.45, 155.6, -15.15, -17.6, 8.6, 11.2, 11.95, { side: '#5f5c55', tiles: SLATE, line: SLATE_LINE, trim: CREAM, face: CREAM }), ...((): RoofPart[] => { K.sash(K.lift(K.front(153.45, 155.6, -15.15), 0.05), 153.95, 155.1, 10.05, 11.05, { lights: 2 }); return []; })(),
  ];
};
const rightSide = (): RoofPart[] => {
  const g = R, b = H.right, M = gableFace(K, g, b, 0.05), line: readonly AB[] = [[H.split, b], [H.a1, b]];
  for (const m of [157.6, 159.0]) { K.sash(right, m - 0.34, m + 0.34, ...UP); K.sash(right, m - 0.34, m + 0.34, ...LOW); }
  for (const [d, w, y1] of [[-0.66, 0.2, 10.2], [0, 0.22, 10.85], [0.66, 0.2, 10.2]] as const) K.sash(M, g.a + d - w, g.a + d + w, 9.6, y1);
  return [
    T.skin([[H.split, H.wall], ...line], 0, 7.85, COAT), ...[157.6, 159.0].flatMap((m) => [head(right, m, 0.34, UP[1] + 0.03), head(right, m, 0.34, LOW[1] + 0.03)]), ...keys(line, 5.1), K.course(line, 5.52, 5.66, 0.14, STONE), K.course(line, 1.5, 1.66, 0.14, STONE), ...nearOnly([K.course(line, 7.95, 8.05, 0.1, BUFF)]),
    ...T.crest(g, b, slates, { board: CREAM, deep: 0.3, over: 0.6, fill: COAT, ledge: false }), K.on(M, g.a - 0.32, g.a + 0.32, 10.9, 11.12, 0.05, STONE), slab(H.split - 0.05, b, H.a1 + 0.1, b + 0.3, 8.2, 8.42, CREAM),
    ...carved(K.lift(M, 0.47).F, M.s(g.a), g, 0.1, [[0, 1.0], [0.22, 1.12], [0.34, 1.42], [0.5, 1.55], [0.72, 1.7], [0.86, 2.0]], 0, 0.07, CREAM), ...dots(K.lift(M, 0.47).F, M.s(g.a), g.y, [[0, 0.72, 0.09], [0.1, 0.88, 0.09]], '#5a3a30', 0.08), ...carved(K.lift(M, 0.47).F, M.s(g.a), g, 0.1, [[1.6, 3.4], [1.8, 3.95], [2.0, 4.3], [2.3, 4.55]], 0, 0.07, CREAM),
  ];
};
const roof = (): RoofPart[] => {
  const side = K.lift(K.west(H.a0, H.back, H.wall), 0.09), E = K.lift(K.east(H.a1, H.back, H.right), 0.09), bay = K.lift(K.west(146.3, -25.0, -21.7), 0.09), back = K.lift(K.back(147.3, 156.6, -33.4), 0.09);
  T.lights(E, [[-16.8, 5.7, 7.5, 0.42], [-20.4, 5.7, 7.5, 0.42], [-24.6, 5.7, 7.5, 0.42], [-18.4, 1.7, 3.9, 0.42], [-23.2, 1.7, 3.9, 0.42]]); T.lights(side, [[-17.4, 5.7, 7.5, 0.4], [-17.4, 1.7, 3.9, 0.4]]); T.lights(bay, [[-23.35, 5.7, 7.5, 0.5], [-23.35, 1.7, 3.9, 0.5]]); for (const a of [148.8, 151.4, 154.4]) for (const y of [1.6, 5.6]) K.sash(back, a - 0.42, a + 0.42, y, y + 1.7);
  return [
    ...cutRoof(K, H.roof, SLATE, SLATE_LINE, PLUM), ...cutRoof(K, H.wing, SLATE, SLATE_LINE, '#5f5d57'), K.hull(PLUM, [152.4, -23.0, 13.33], [157.0, -23.0, 13.33], [157.0, -18.0, 13.33], [152.4, -18.0, 13.33], [153.6, -21.4, 13.7], [155.8, -21.4, 13.7], [155.8, -19.6, 13.7], [153.6, -19.6, 13.7]), K.slates([[[152.4, -18.0, 13.33], [157.0, -18.0, 13.33], [155.8, -19.6, 13.7], [153.6, -19.6, 13.7]]], 0.2, PLUM_LINE),
    T.skin([[H.a0, H.back], [H.a0, -26.4], H.side[2]!, H.side[1]!, [H.a0, -20.4], [H.a0, H.wall]], 0, 7.65, COAT), T.skin([[H.a1, H.right], [H.a1, H.back], [156.6, H.back], [156.6, -33.4], [147.3, -33.4], [147.3, H.back]], 0, 7.75, COAT), slab(147.9, H.right + 0.02, 153.0, H.right + 0.12, 7.72, 7.94, CREAM),
    ...cutRoof(K, { eaves: [146.0, -26.9, 149.5, -19.9], y0: 7.75, deck: [148.4, -24.6, 149.4, -22.2], y1: 10.2 }, SLATE, SLATE_LINE, SLATE),
    ...K.stack(151.4, -21.0, 0.7, 1.2, 11.4, 14.4, '#7d4a3a', '#6b3e31', '#6d6a63', 3), ...K.stack(158.6, -21.4, 0.6, 1.0, 11.0, 14.2, '#7d4a3a', '#6b3e31', '#6d6a63', 2), slab(154.6, -22.3, 155.3, -21.6, 13.4, 13.9, '#55585a'),
  ];
};
const yard = (): RoofPart[] => [K.paving(153.5, -11.1, 155.4, -6.4, '#7d6253')];

export default {
  osm: NO_34.osm, name: '34 Ross Street', style: 'blank', wall: BRICK, roof: SLATE, trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(154.42, C.b), width: 1.35, height: 4.15, shape: 'rect' }],
  roofParts: [...left(), ...centre(), ...rightSide(), ...roof(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
