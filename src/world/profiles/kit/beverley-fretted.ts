import type { RoofPart } from '../../appearance/profile.ts';
import { crown, endWall, gable, mainRoof } from './baldwin-north-gables.ts';
import { houseKit, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { PAIR_211 as P, type Fretted } from './beverley-east-south-plan.ts';
import { row } from './beverley-south-pieces.ts';
import { canted } from './cecil-south-row.ts';
import { verge } from './spadina-crescent-pieces.ts';

export const RED = '#652b23', SEAM = '#56251e', DARK = '#401915', TILES = '#5a5b5b', LINE = '#4a4b4c', BOARD = '#c3c2bc', SHADE = '#85847e', FLOOR = 0.54;
export function frettedHalf(house: House, h: Fretted) {
  const K = houseKit(house, { brick: RED, mortar: SEAM, frame: '#c6c4bd', sill: WHITE, surface: 'painted-brick', shade: DARK }), { slab, hull } = K, { k, end, bay, gable: G } = h, party = P.party, c = G.a, lo = Math.min(end, party), hi = Math.max(end, party), { near, mid, far } = canted(K, bay, 0.09), S = P.slopes, V = K.front(c - G.half, c + G.half, P.tip - 0.08), s = V.s(c), m = (G.y - G.foot) / G.half;
  const M = K.lift(K.front(lo, hi, P.wall), 0.09), B = K.lift(K.back(lo, hi, P.back), 0.09), len = Math.hypot(1.15, 1.05);
  const roof = (): RoofPart[] => {
    const e = end + k * 0.3, p = k > 0 ? party : e, q = k > 0 ? e : party, g0 = c - G.half, g1 = c + G.half, [eb, ey] = S.front, a = e;
    return [
      ...mainRoof(K, p, q, S, TILES, LINE, [g0, g1, P.wall]), ...gable(K, G, P.face + 0.06, 8.05, [c - 1.2, c + 1.2], S, TILES, LINE, P.tip - P.face), ...verge(K, c, G.half + 0.04, G.foot, G.y + 0.02, P.tip + 0.09, P.wall, BOARD, 0.26, '#9aa1ad'), ...endWall(K, end, k, P.back, P.wall, 7.5, S, { out: 0.02 }),
      ...([[p, g0], [g1, q]] as const).flatMap(([l, r]) => (r - l < 0.15 ? [] : [slab(l, P.wall - 0.05, r, eb - 0.03, ey - 0.3, ey - 0.18, '#7c8088'), slab(l, eb - 0.05, r, eb + 0.01, ey - 0.3, ey + 0.01, '#5a4c46'), K.gutter(l, r, eb, ey + 0.02, '#4a403c')])), slab(lo, S.back[0] - 0.02, hi, S.back[0] + 0.05, S.back[1] - 0.22, S.back[1], BOARD),
      ...([S.front, S.back] as const).map((u) => hull(BOARD, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, u[0], u[1] + 0.02], [v, S.ridge[0], S.ridge[1] + 0.02], [v, u[0], u[1] - 0.22], [v, S.ridge[0], S.ridge[1] - 0.24]]))),
    ];
  };
  const fret = (full: boolean): RoofPart[] => {
    const F = V.F, top = 8.75, r = 1.02, x0 = 1.2, slope = (x: number, d = 0.2): number => G.y - d - m * x, bar = 9.95, half = (G.y - 0.2 - bar - 0.36) / m;
    return [
      K.on(V, c - 1.36, c + 1.36, bar, bar + 0.07, 0.03, BOARD, -0.12), K.on(V, c - 1.2, c + 1.2, bar + 0.32, bar + 0.4, 0.02, BOARD, -0.12), ...row(F, s - 1.2, s + 1.2, bar + 0.05, bar + 0.34, 0.15, 0.075, 0, BOARD),
      ...(full ? [F.solid([[s - half, bar + 0.38], [s + half, bar + 0.38], [s, slope(0)]], -0.08, -0.02, BOARD), ...nearOnly(painted(F, range(11).map((i) => { const t = ((i + 0.5) * Math.PI) / 11, u = Math.cos(t), v = Math.sin(t); return stroke([s + u * 0.28, bar + 0.55 + v * 0.28, s + u * 0.62, bar + 0.55 + v * 0.62, 0.02, 0.06]); }), SHADE, 0.004)), K.on(V, c - 0.24, c + 0.24, bar + 0.4, bar + 0.55, 0.0, BOARD, -0.05)] : []),
      ...([-1, 1] as const).flatMap((j): RoofPart[] => {
        const at = (x: number, y: number): Pt => [s + j * x, y], arc = range(8).map((i): Pt => { const t = (i * Math.PI) / 14; return at(x0 + r * Math.cos(t), top - r * Math.sin(t)); });
        return [
          F.solid([at(x0, top), at((G.y - 0.24 - top) / m, top), at(x0, slope(x0, 0.24))], -0.07, 0, BOARD), F.solid([at(x0, top), ...arc], -0.07, 0, BOARD), F.solid([at(x0 - 0.06, top - r - 0.24), at(x0 + 0.1, top - r - 0.24), at(x0 + 0.1, slope(x0 + 0.1, 0.24)), at(x0 - 0.06, slope(x0 + 0.1, 0.24))], -0.09, 0.02, BOARD),
          ...nearOnly([
            ...painted(F, range(7).map((i) => { const t = ((i + 0.5) * Math.PI) / 14, u = Math.cos(t), v = -Math.sin(t); return stroke([s + j * (x0 + u * 0.3), top + v * 0.3, s + j * (x0 + u * 0.86), top + v * 0.86, 0.03, 0.12]); }), DARK, 0.006),
            ...painted(F, range(9).flatMap((i): Pt[][] => { const x = x0 + 0.24 + (i % 3) * 0.24, y = top + 0.16 + Math.floor(i / 3) * 0.24; return y + 0.2 > slope(x + 0.14, 0.24) ? [] : [[at(x - 0.06, y), at(x + 0.06, y), at(x + 0.06, y + 0.12), at(x - 0.06, y + 0.12)]]; }), '#8f8b85', 0.006),
            ...[0.95, 1.12].map((x) => F.solid([at(x, bar), at(x + 0.09, bar), at(x + 0.09, bar - 0.42), at(x + 0.03, bar - 0.62), at(x, bar - 0.3)], -0.1, 0.01, BOARD)),
            K.hull(BOARD, ...([[P.wall + 0.05, 7.1], [P.wall + 0.05, 7.5], [P.tip - 0.2, 8.32], [P.tip - 0.2, 8.5], [P.wall + 0.6, 7.75]] as const).flatMap(([b, y]): P3[] => [[c + j * 2.36, b, y], [c + j * 2.44, b, y]])),
          ]),
        ];
      }),
    ];
  };
  const windows = (first: number, frame: string): RoofPart[] => {
    K.sash(mid, c - 0.55, c + 0.55, first + 0.34, 2.9, { frame, sill: '#5b2620' }); K.sash(mid, c - 0.56, c + 0.56, 4.78, 6.4, { rail: 0.42, frame }); K.sash(K.lift(mid, 0.05), c - 0.56, c + 0.56, 8.0, 9.12, { frame });
    for (const W of [near, far]) { K.sash(W, len / 2 - 0.36, len / 2 + 0.36, first + 0.34, 2.9, { frame, sill: '#5b2620' }); K.sash(W, len / 2 - 0.36, len / 2 + 0.36, 4.78, 6.4, { rail: 0.42, frame }); }
    return [
      ...crown(mid, c - 0.56, c + 0.56, 6.4, 0.18, frame, '#75302a', { shade: DARK, deep: 0.24 }), ...crown(K.lift(mid, 0.05), c - 0.56, c + 0.56, 9.12, 0.26, frame, '#75302a', { shade: DARK, deep: 0.24 }), ...[near, far].flatMap((W) => crown(W, len / 2 - 0.36, len / 2 + 0.36, 6.4, 0.1, frame, '#75302a', { shade: DARK })), ...crown(mid, c - 0.55, c + 0.55, 2.9, 0.12, frame, '#75302a'),
      K.course(bay, 6.0, 6.07, 0.04, '#5b2620'), K.course(bay, 6.86, 6.96, 0.05, '#75302a'), K.course(bay, 7.2, 7.28, 0.04, '#5b2620'), K.course(bay, 0, 0.5, 0.05, '#64514a', 'rough-stone'),
    ];
  };
  return { ...K, K, near, mid, far, M, B, V, lo, hi, roof, fret, windows };
}
