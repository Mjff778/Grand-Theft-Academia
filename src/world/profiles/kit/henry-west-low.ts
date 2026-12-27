import type { RoofPart } from '../../appearance/profile.ts';
import { bayOf, about } from './baldwin-north-end.ts';
import { crown, endWall, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { LINING, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { halfGable } from './baldwin-south-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { along, LOW as L, type Low } from './henry-west-plan.ts';

export const ORANGE = '#8c6854', JOINT = '#7c5b49', BUFF = '#a18d78', WHITE = '#bdbab3', GREEN = '#56685a', GREEN_LINE = '#465649', PLASTER = '#b3b5b7', INK = '#2c2d2f', BROWN = '#7b6552';
export function lowHouse(house: House, h: Low, narrow: number, look: { rim: string; deck: string; back: string; backSeam: string }) {
  const T = halfHouse(house, h.party, h.k, { brick: ORANGE, mortar: JOINT, frame: WHITE, sill: '#9d968a', shade: '#6f4a3b' }), { K, X, H, slab, span, line } = T, { on, course } = K, at = (S: Side, t = 0.06): Side => K.lift(S, t), B = L.bay, G = L.gable, O = L.oriel, Q = L.porch;
  const P = bayOf(T, [[B.in, L.wall], [B.f0, B.b], [B.f1, B.b], [B.out, L.wall]]), near = at(P.near), mid = at(P.mid), far = at(P.far), entry = at(T.frontOf(0, h.end, L.wall));
  const S: Slopes = { front: [L.wall + 0.32, L.eave], back: [L.ridge.b - 0.35, L.ridge.y - 0.1], ridge: [L.ridge.b, L.ridge.y] };
  const path = line([0, L.wall], [B.in, L.wall], [B.f0, B.b], [B.f1, B.b], [B.out, L.wall], [h.end, L.wall]), wall = line([0, L.wall], [h.end, L.wall]);

  const barred = (F: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => {
    const s0 = Math.min(F.s(p), F.s(q)), s1 = Math.max(F.s(p), F.s(q)), n = Math.round((s1 - s0) / 0.13), U: Side = { F: F.F, s: (x) => x };
    K.sash(F, p, q, y0, y1); return [...crown(F, p, q, y1, 0.13, WHITE, BUFF), ...nearOnly([...range(n + 1).map((i) => { const s = s0 + (i * (s1 - s0)) / n; return on(U, s - 0.01, s + 0.01, y0 + 0.02, y1 + 0.02, 0.17, '#d2d2cd', 0.15); }), ...[0.3, 0.72].map((t) => on(U, s0, s1, y0 + (y1 - y0) * t, y0 + (y1 - y0) * t + 0.025, 0.17, '#d2d2cd', 0.15))])];
  };
  function front(o: { door: readonly [number, number]; over: readonly [number, number] }): RoofPart[] {
    const quoins = range(17).flatMap((i) => { const y = 0.5 + i * 0.39, w = i % 2 ? 0.24 : 0.42; return y > 6.9 ? [] : [on(entry, X(h.end - w), X(h.end + 0.05), y, y + 0.37, 0.02, BUFF)]; }), F = K.lift(T.outside(h.end, L.wall - 1, L.wall), 0.02);
    const [d0, d1] = o.door, [u0, u1] = o.over;
    K.sash(entry, X(u0), X(u1), Q.top + 0.1, 6.15, { rail: 0, sill: false });
    return [
      course(path, 0.4, B.top, 0.06, ORANGE, 'brick', JOINT), course(wall, B.top - 0.1, 7.1, 0.06, ORANGE, 'brick', JOINT), course(path, 0, 0.45, 0.09, '#8d857a', 'stone', '#7d766c'), slab(B.in - 0.05, L.wall, B.out + 0.05, B.b + 0.12, B.top - 0.04, B.top + 0.1, WHITE),
      ...quoins, ...nearOnly(range(17).flatMap((i) => { const y = 0.5 + i * 0.39, w = i % 2 ? 0.42 : 0.24; return y > 6.9 ? [] : [on(F, L.wall - w, L.wall + 0.05, y, y + 0.37, 0.02, BUFF)]; })), ...([[2.85, 2.93], [5.6, 5.7], [6.5, 6.56]] as const).map(([y0, y1]) => course(y0 < 4 ? path : wall, y0, y1, 0.075, BUFF)),
      ...barred(mid, X((B.f0 + B.f1) / 2 - 0.5), X((B.f0 + B.f1) / 2 + 0.5), 1.35, 3.12), ...[near, far].flatMap((q) => { const [p, r] = about(q, 0.24); return barred(q, p, r, 1.35, 3.12); }), ...crown(entry, X(u0), X(u1), 6.15, 0.14, WHITE, BUFF, { deep: 0.28 }), ...nearOnly(range(Math.floor((h.end - 2.2) / 0.11)).map((i) => on(entry, X(2.1 + i * 0.11), X(2.17 + i * 0.11), 6.64, 6.86, 0.02, '#6f4a3b'))),
      ...K.door(entry, X(d0), X(d1), Q.floor, 3.12, { frame: INK, leaf: '#34363a', panes: [[0.14, 0.55, 0.46, 0.78], [0.54, 0.55, 0.86, 0.78]], knob: h.k > 0 ? 'l' : 'r' }), ...crown(entry, X(d0), X(d1), 3.12, 0.34, INK, BUFF, { deep: 0.26 }),
    ];
  }
  function roof(): RoofPart[] {
    const [p, q] = span(0, h.end + 0.2), [e, y] = S.front, D = K.lift(T.frontOf(0, O.half, O.b), 0.03), m = (G.y - G.foot) / G.half, Z = K.lift(T.frontOf(0, G.half, L.wall + 0.25), 0.04), z = (d: number): number => G.y - 0.05 - m * d;
    for (const [a, b] of [[0.1, 0.86], [0.98, 1.72]] as const) K.sash(D, X(a), X(b), O.y0 + 0.42, O.y1 - 0.22, { rail: 0, sill: false });
    K.sash(K.lift(T.outside(O.half, L.wall, O.b), 0.03), L.wall + 0.3, O.b - 0.2, O.y0 + 0.42, O.y1 - 0.22, { rail: 0, sill: false });
    return [
      ...mainRoof(K, p, q, S, GREEN, GREEN_LINE, [...span(0, G.half), L.wall]), ...endWall(K, X(h.end), h.k, L.ridge.b - 0.2, L.wall, 7.1, S, { out: 0.02 }), H(WHITE, ...[h.end + 0.2, h.end + 0.25].flatMap((d): P3[] => [[d, e + 0.02, y + 0.01], [d, L.ridge.b, L.ridge.y + 0.02], [d, e + 0.02, y - 0.2], [d, L.ridge.b, L.ridge.y - 0.22]])),
      slab(G.half, L.wall - 0.1, h.end + 0.2, e - 0.02, y - 0.26, y - 0.14, WHITE), slab(G.half, e - 0.05, h.end + 0.2, e, y - 0.26, y + 0.01, WHITE), K.gutter(...span(G.half + 0.05, h.end + 0.2), e, y + 0.02, '#8d8f8a'),
      ...halfGable(K, h.k, { a: X(0), half: G.half, y: G.y, foot: G.foot }, L.wall + 0.25, 6.9, G.half - 0.1, S, { tiles: GREEN, line: GREEN_LINE, board: WHITE, deep: 0.36, over: 0.3 }),
      H(PLASTER, ...[L.wall + 0.2, L.wall + 0.29].flatMap((b): P3[] => [[0, b, 7.95], [(z(0) - 7.95) / m, b, 7.95], [0, b, z(0)]])), H(ORANGE, ...[L.wall + 0.2, L.wall + 0.28].flatMap((b): P3[] => [[0, b, 7.05], [G.half - 0.15, b, 7.05], [G.half - 0.3, b, 7.35], [0, b, 7.35]])), on(Z, X(0), X(1.62), 7.36, 7.92, 0.05, WHITE), on(Z, X(0), X(1.5), 7.42, 7.8, 0.06, PLASTER),
      ...nearOnly([on(Z, X(0), X(0.04), 7.95, z(0) - 0.05, 0.1, WHITE), ...([[0.04, 7.98, 0.75, 8.35], [0.75, 8.35, 0.1, 9.0], [0.04, 8.6, 0.5, 8.75]] as const).map(([u, a, v, b]) => H('#a3a6a8', ...[L.wall + 0.3, L.wall + 0.33].flatMap((w): P3[] => [[u, w, a], [v, w, b], [u, w, a + 0.06], [v, w, b + 0.06]])))]),
      slab(0, L.wall, O.half, O.b, O.y0, O.y1, WHITE), slab(0, L.wall, O.half + 0.14, O.b + 0.14, O.y1, O.y1 + 0.14, WHITE), H('#8b8d8c', ...[[0, L.wall, O.y1 + 0.14], [O.half + 0.14, L.wall, O.y1 + 0.14], [0, O.b + 0.14, O.y1 + 0.14], [O.half + 0.14, O.b + 0.14, O.y1 + 0.14], [0, L.wall + 0.2, O.y1 + 0.42], [O.half, L.wall + 0.2, O.y1 + 0.42]] as P3[]), ...nearOnly([on(D, X(0), X(O.half), O.y0 + 0.3, O.y0 + 0.38, 0.05, WHITE)]),
    ];
  }
  function porch(o: { rail: (d0: number, d1: number, y: number) => RoofPart[]; posts: RoofPart[]; floor: string }): RoofPart[] {
    const d1 = h.end + 0.1, y = Q.beam;
    return [
      slab(0, L.wall, d1, Q.b + 0.1, 0, Q.floor, o.floor), slab(0, Q.b - 0.16, d1, Q.b, y, Q.top - 0.16, WHITE), slab(d1 - 0.16, L.wall, d1, Q.b - 0.1, y, Q.top - 0.16, WHITE), slab(0, L.wall, d1 - 0.1, Q.b - 0.12, y + 0.24, y + 0.3, LINING), slab(0, L.wall, d1 + 0.15, Q.b + 0.2, Q.top - 0.2, Q.top - 0.04, WHITE), slab(0, L.wall, d1 + 0.06, Q.b + 0.1, Q.top - 0.05, Q.top + 0.02, '#77736c'),
      ...o.posts, ...o.rail(O.half + 0.05, d1 - 0.05, Q.top),
    ];
  }
  function behind(o: { rail: string; mast?: boolean }): RoofPart[] {
    const flat = (d0: number, b0: number, d1: number, b1: number, y: number, up = 0.14): RoofPart[] => { const [p, q] = span(d0, d1); return [K.slab(p + 0.08, b0 + 0.08, q - 0.08, b1 - 0.02, y - 0.02, y + 0.05, look.deck), K.slab(p - 0.05, b0 - 0.05, q + 0.05, b0 + 0.12, y - 0.14, y + up, look.rim), K.slab(p - 0.05, b0, p + 0.12, b1, y - 0.14, y + up, look.rim), K.slab(q - 0.12, b0, q + 0.05, b1, y - 0.14, y + up, look.rim)]; };
    const R = K.lift(T.backOf(0, h.end, L.back), 0.09), Y = K.lift(T.backOf(0, h.end, L.second.b), 0.03), W = K.lift(T.outside(narrow, -20, 0), 0.03), y = L.second.top, E = K.lift(T.outside(h.end, -5, 5), 0.03);
    K.sash(R, X(3.0), X(4.1), y + 0.9, y + 2.4); for (const d of [1.2, 3.5]) K.sash(Y, X(d - 0.42), X(d + 0.42), 4.3, 5.7); for (const b of [-5.8, -10.4]) { K.sash(W, b - 0.4, b + 0.4, 4.2, 5.8); K.sash(W, b - 0.4, b + 0.4, 1.3, 2.9); } K.sash(E, -1.6, -0.8, 4.3, 5.9); K.sash(E, -1.6, -0.8, 7.5, 8.8);
    return [
      ...flat(0, L.step, h.end, 0.95, L.flat, 0.1), ...flat(0, L.back, narrow, L.step, L.flat), ...flat(0, L.second.b, narrow, L.back, y, 0.1), course(line([0, L.back], [narrow, L.back]).slice().reverse(), y, L.flat - 0.1, 0.08, look.back, 'stucco', look.backSeam),
      ...K.door(R, X(1.2), X(2.2), y + 0.1, y + 2.25, { frame: WHITE, leaf: '#8d9294', panes: [[0.12, 0.08, 0.88, 0.94]] }), ...K.fence([[X(0.1), L.back, y], [X(0.1), L.second.b + 0.1, y], [X(narrow - 0.1), L.second.b + 0.1, y], [X(narrow - 0.1), L.back, y]], 1.05, o.rail, { pitch: 0.13, width: 0.05 }),
    ];
  }
  const light = (d0: number, d1: number, y0: number, y1: number, up: number, colour: string): RoofPart => { const z = (v: number): number => S.front[0] + ((v - S.front[1]) / (S.ridge[1] - S.front[1])) * (S.ridge[0] - S.front[0]), c = (d0 + d1) / 2, w = (d1 - d0) / 4, v = (y0 + y1) / 2; return H(colour, ...([[d0, y0], [d1, y0], [d1, y1], [d0, y1]] as const).map(([d, u]): P3 => [d, z(u), u + 0.06]), ...([[c - w, v], [c + w, v]] as const).map(([d, u]): P3 => [d, z(u), u + 0.06 + up])); };
  return { ...T, T, S, entry, near, mid, far, front, roof, porch, behind, light, doorAt: (d: number) => K.ab(along(h, d), L.wall) };
}
