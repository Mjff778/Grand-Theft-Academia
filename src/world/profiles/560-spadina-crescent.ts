import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, column, flat, pier } from './kit/baldwin-north-end.ts';
import { dormer, endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { GLASS, nearOnly, painted, range, shrub, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { peak, railing, verge } from './kit/spadina-crescent-pieces.ts';
import { BAY_560 as BAY, H560 as H, NO_560 } from './kit/spadina-crescent-plan.ts';

const BRICK = '#8a4c37', SEAM = '#8a7160', RING = '#7a3f2d', RED = '#643029', TILES = '#4b4d4a', LINE = '#393b39', FRAME = '#34302c', STONE = '#8d8474', CAP = '#a59c8a', SUN = '#b99a3f', POST = '#7c4440', G = H.gable, P = H.porch;
const h = halfHouse(NO_560, 0, 1, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4a2a20' }), { K } = h, { hull, slab } = K;
const wall = K.front(-11.1, H.a1, H.wall), mid = K.side(BAY[1]!, BAY[2]!), free = (S: Side): Side => ({ F: S.F, s: (x) => x }), near = free(K.side(BAY[0]!, BAY[1]!)), far = free(K.side(BAY[2]!, BAY[3]!)), path = [[H.a0, H.wall], ...BAY, [H.a1, H.wall]] as AB[];

const front = (): RoofPart[] => {
  const head = { fill: FRAME, plate: false, ring: RING, rise: 0.16, d: 0.0 } as const, m = (G.y - G.foot) / G.half;
  K.sash(mid, -13.5, -12.6, 7.85, 8.75, { rail: 0 });
  const sun = (k: 1 | -1): RoofPart[] => {
    const S = K.front(G.a - 3, G.a + 3, H.over - 0.32), c = S.s(G.a), foot = 7.62, x0 = 1.0, x1 = G.half - 0.18, top = (x: number): number => G.y - 0.42 - m * x, o: Pt = [c + k * (x0 + 0.1), foot + 0.08];
    return [
      S.F.solid([[c + k * x0, foot], [c + k * x1, foot], [c + k * x1, Math.max(foot + 0.02, top(x1))], [c + k * x0, top(x0)]], -0.1, 0, '#6a3a2c'), S.F.solid([[c + k * (x0 - 0.02), foot - 0.22], [c + k * (x1 + 0.12), foot - 0.22], [c + k * (x1 + 0.12), foot + 0.02], [c + k * (x0 - 0.02), foot + 0.02]], -0.35, 0.04, RED),
      ...nearOnly([...painted(S.F, range(6).map((i): Pt[] => { const t = 0.1 + i * 0.27, r = 0.92 - i * 0.02, w = 0.035, u = k * Math.cos(t), v = Math.sin(t), lim = Math.min(r, (top(x0 + 0.1) - foot) / (v + m * Math.abs(u)) - 0.16); return [[o[0] + u * 0.2 - v * w * 0.4, o[1] + v * 0.2 + u * w * 0.4], [o[0] + u * 0.2 + v * w * 0.4, o[1] + v * 0.2 - u * w * 0.4], [o[0] + u * lim + v * w, o[1] + v * lim - u * w], [o[0] + u * lim - v * w, o[1] + v * lim + u * w]]; }), SUN, 0.012), ...range(4).map((i) => S.F.solid([[c + k * (x0 + 0.16 + i * 0.24), foot - 0.17], [c + k * (x0 + 0.3 + i * 0.24), foot - 0.17], [c + k * (x0 + 0.3 + i * 0.24), foot - 0.04], [c + k * (x0 + 0.16 + i * 0.24), foot - 0.04]], 0.03, 0.05, '#2c1916'))]),
    ];
  };
  return [
    ...h.headed(mid, -13.55, -12.55, 4.35, 6.65, { ...head, rail: 0.45 }), ...h.headed(mid, -13.55, -12.65, 1.25, 3.3, { ...head, rail: 0.5 }), ...([near, far] as const).flatMap((S) => [...h.headed(S, ...about(S, 0.27), 4.75, 6.55, { ...head, rail: 0.5 }), ...h.headed(S, ...about(S, 0.27), 1.25, 3.25, { ...head, rail: 0.5 })]), ...h.headed(wall, -10.4, -9.5, 4.35, 6.45, { ...head, rail: 0.75 }),
    K.course(path, 0, 0.45, 0.05, '#7d7262', 'rough-stone', '#544c40'), ...[3.72, 5.55, 6.98].map((y) => K.course(path, y, y + 0.07, 0.045, RING)), K.on(mid, -13.65, -12.45, 7.67, 7.83, 0.1, STONE), ...sun(-1), ...sun(1), ...K.pipe(wall, H.a1 - 0.12, 0.4, 7.1, '#4a2b25', 0.35), ...K.pipe(K.front(H.a0, -15.0, H.wall), -15.65, 0.4, 7.1, '#4a2b25', 0.35),
    ...K.door(wall, -10.5, -9.3, H.floor, 3.42, { frame: '#33241f', leaf: '#3a2b25', light: 0.62, panes: [[0.24, 0.3, 0.76, 0.93]], knob: 'r' }), ...houseNumber(K.front(-9.2, -8.8, H.wall + 0.03).F, 0.2, 1.85, 0.14, '560', '#1f1c1b', 0.012, 0.2),
  ];
};
const roofs = (): RoofPart[] => {
  const S = H.roof, W = H.wing, c = (W.a0 + W.a1) / 2, D = K.front(-10.55, -9.4, 1.32);
  K.sash(D, -10.27, -9.72, 8.0, 9.25, { rail: 0, sill: false, frame: '#8d8b85' });
  return [
    ...mainRoof(K, H.a0 - 0.12, H.a1 + 0.12, S, TILES, LINE, [G.a - G.half, G.a + G.half, 1.5]), ...endWall(K, H.a0, -1, H.back, H.wall, 7.2, S), ...endWall(K, H.a1, 1, H.back, H.wall, 7.2, S), K.gutter(G.a + G.half, H.a1 + 0.15, 2.05, 7.38, '#4a2b25'), slab(G.a + G.half - 0.1, 1.6, H.a1 + 0.1, 2.03, 7.1, 7.24, RED),
    ...gable(K, { a: G.a, half: G.half, y: G.y, foot: G.foot }, H.over, 7.05, [-14.0, -12.05], S, TILES, LINE, 0.42), hull(BRICK, ...[H.over - 0.05, 1.4].flatMap((b): P3[] => [[-14.0, b, 7.1], [-12.05, b, 7.1], [-14.0, b, G.y - 0.35 - ((G.y - G.foot) / G.half) * 0.97], [-12.05, b, G.y - 0.35 - ((G.y - G.foot) / G.half) * 0.97], [G.a, b, G.y - 0.3]])), hull(RED, ...[1.7, 2.55].flatMap((b): P3[] => [[-14.85, b, 7.25], [-11.25, b, 7.25], [-14.85, b, 7.4], [-11.25, b, 7.4]])),
    ...verge(K, G.a, G.half + 0.05, G.foot, G.y, H.over + 0.46, H.over, RED, 0.42, '#5a2f28'), hull('#2f2a27', ...[H.over + 0.1, H.over + 0.5].flatMap((b): P3[] => [[G.a - 0.08, b, G.y], [G.a + 0.08, b, G.y], [G.a - 0.05, b, G.y + 0.14], [G.a + 0.05, b, G.y + 0.14]])),
    ...dormer(K, -10.6, -9.38, 1.3, -1.6, 7.75, 9.25, 10.4, { side: '#5a4a44', tiles: TILES, line: LINE, trim: RED, over: 0.3, feet: 0.3, face: RED }), ...K.stack(-14.9, -3.3, 0.5, 0.75, 9.3, 11.3, '#7a5644', '#8a7768', '#6f6558', 2),
    ...K.pitched('b', c, W.a0 - 0.25, W.a1 + 0.25, W.b - 0.2, -5.5, W.ridge, W.eave - 0.02, TILES, LINE, { thick: 0.14, pitch: 0.2 }), ...peak(K, [W.a1, W.b], [W.a0, W.b], { at: c, half: (W.a1 - W.a0) / 2 + 0.25, foot: W.eave, y: W.ridge }, W.eave - 0.08, BRICK, 'brick', SEAM),
    ...([[-10.9, -12.6], [-13.7, -12.6], [-13.6, -4.7]] as const).flatMap(([a, b]) => { const y = W.eave + (1 - Math.abs(a - c) / 3.45) * (W.ridge - W.eave); return [hull('#8d9298', ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([i, j]): P3[] => { const z = y + (a < c ? i : -i) * 0.24; return [[a + i * 0.5, b + j * 0.42, z - 0.1], [a + i * 0.5, b + j * 0.42, z + 0.12]]; }))]; }),
    ...flat(h, W.a0, H.tail.b, W.a1, W.b, H.tail.top, '#8d8678', '#6d5546'), ...railing(K, [[W.a0 + 0.1, W.b, H.tail.top + 0.1], [W.a0 + 0.1, H.tail.b + 0.1, H.tail.top + 0.1], [W.a1 - 0.1, H.tail.b + 0.1, H.tail.top + 0.1], [W.a1 - 0.1, W.b, H.tail.top + 0.1]], 1.0, '#6d5546'),
  ];
};
const porch = (): RoofPart[] => {
  const e = P.b, y = P.top, at = [-15.5, -10.95, -8.85] as const;
  return [
    slab(P.a0, H.wall - 0.05, P.a1, e, 0, H.floor, '#6d5a4c'), slab(P.a0 - 0.3, H.wall - 0.05, P.a1 + 0.25, e + 0.3, y + 0.02, y + 0.26, '#1f1f20'), slab(P.a0 + 0.02, e - 0.42, P.a1 - 0.05, e - 0.12, y - 0.22, y + 0.04, '#2a2424'), ...nearOnly([slab(P.a0 - 0.2, H.wall, P.a1 + 0.15, e + 0.2, y, y + 0.03, '#7a5a58')]),
    ...at.flatMap((d) => [...pier(h, d, e - 0.27, 0.56, 1.52, BRICK, SEAM, CAP), ...column(h, d, e - 0.27, 1.52, y - 0.2, 0.17, POST)]), ...railing(K, [[-15.2, e - 0.27, H.floor], [-11.25, e - 0.27, H.floor]], 0.95, POST), slab(-15.2, e - 0.3, -11.25, e - 0.22, 0.05, H.floor, POST),
    ...railing(K, [[P.a0 + 0.1, H.wall + 0.05, y + 0.24], [P.a0 + 0.1, e + 0.1, y + 0.24], [P.a1 - 0.05, e + 0.1, y + 0.24], [P.a1 - 0.05, H.wall + 0.05, y + 0.24]], 1.12, POST), ...[P.a0 + 0.1, -13.6, -11.7, P.a1 - 0.05].map((a) => slab(a - 0.05, e + 0.05, a + 0.05, e + 0.15, y + 0.2, y + 1.42, POST)),
    ...K.flight(-10.6, -9.15, e, H.floor, 3, 0.3, '#7b5b50', '#8d7467'), ...nearOnly([slab(-14.2, e - 1.15, -13.6, e - 0.75, H.floor, H.floor + 0.95, '#1d1e1f')]),
  ];
};
const yard = (): RoofPart[] => {
  const W = H.wing, L = K.west(W.a0, W.b, H.back), R = K.east(W.a1, W.b, H.back), B = K.back(W.a0, W.a1, W.b), T = K.back(W.a0, W.a1, H.tail.b), q = { rail: 0.5, sill: STONE };
  for (const y of [1.4, 4.3, 6.7]) for (const b of [-9.2, -13.0, -17.2]) { K.sash(L, b - 0.45, b + 0.45, y, y + 1.5, q); K.sash(R, b - 0.45, b + 0.45, y, y + 1.5, q); }
  for (const a of [-14.0, -10.4]) { K.sash(T, a - 0.5, a + 0.5, 1.2, 2.7, q); K.sash(T, a - 0.5, a + 0.5, 4.1, 5.5, q); }
  return [
    ...K.door(B, -12.7, -11.7, H.tail.top + 0.1, H.tail.top + 2.2, { frame: WHITE, leaf: '#7b7a73', panes: [[0.15, 0.1, 0.85, 0.92]] }), K.paving(-11.4, 5.6, -10.1, 7.0, '#8a7a69'), slab(-11.0, 4.6, -9.3, 5.7, 0, 0.05, '#8a7a69'), ...shrub(K, -14.6, 4.5, 0.4, 0.35, 11), ...shrub(K, -13.0, 4.45, 0.45, 0.3, 12), ...shrub(K, -8.95, 4.75, 0.3, 0.35, 13),
    ...dustbin(K, -8.35, 1.2, '#26364a'),
  ];
};

export default {
  osm: NO_560.osm, name: '560 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-9.9, H.wall), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
