import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, BRICK, course4, forward, GUTTER, IRON, MORTAR, onEast, onPlain, onWest, outer, range, SASHES, SCALE_LINE, SCALES, SHINGLE, SHINGLE_LINE, SILL, SOFFIT, type P3 } from './windle-house-pieces.ts';
import { BREAST, E, STAIR, W, type AB } from './windle-house-plan.ts';

type Wing = typeof W | typeof E;
type Kit = typeof onWest | typeof onEast;
const slope = (o: Wing): number => (o.ridge - o.eave) / (o.mid - (o.b0 - o.over));
const height = (o: Wing, b: number): number => o.ridge - Math.abs(b - o.mid) * slope(o);

function end(K: Kit, o: Wing, k: -1 | 1): RoofPart[] {
  const a = k < 0 ? o.a0 : o.a1, n = o.b0 - o.over, s = o.b1 + o.over, foot = o.eave + o.over * slope(o), F = (k < 0 ? K.side([a, o.b0], [a, o.b1]) : K.side([a, o.b1], [a, o.b0])), G = F.F, c = F.s(o.mid), half = (y: number): number => (o.ridge - y) / slope(o);
  const y0 = foot - 0.03, y1 = o.ridge - 0.12, rows = 5, h = (y1 - y0 - 0.25) / rows;
  const pent: P3[] = [[a + k * o.over, n, o.eave], [a + k * o.over, s, o.eave], [a, s - o.over, foot], [a, n + o.over, foot]];
  return [
    K.hull(SHINGLE, ...pent, ...([[a, s, o.eave], [a, n, o.eave], [a - k * 0.5, s, o.eave], [a - k * 0.5, n, o.eave], [a - k * 0.5, s - o.over, foot], [a - k * 0.5, n + o.over, foot]] as P3[])), K.slates([pent], 0.15, SHINGLE_LINE),
    G.solid([[c - half(y0) + 0.12, y0], [c + half(y0) - 0.12, y0], [c, y1]], -0.3, 0.012, SCALES),
    ...range(rows).map((i): RoofPart => { const w = half(y0 + (i + 1) * h) - 0.1; return { type: 'wallCourse', path: [G.at(c - w, 0.03), G.at(c + w, 0.03)], y: y0 + i * h, height: h, depth: 0.12, surface: 'fishscale', mortar: SCALE_LINE, colour: SCALES, closed: false }; }),
    ...[-1, 1].flatMap((j): RoofPart[] => {
      const w = half(foot), edge = (t: number, top: number, low: number, colour: string): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: [[-0.4, 0], [0, 0], [t, t]].flatMap(([u, d]) => [[0, 0], [w + d!, -d! * slope(o)]].flatMap(([x, y]) => [top, low].map((v) => G.at3(c + j * x!, u!, (x ? foot : o.ridge) + y! + v)))) });
      return [
        edge(0.17, 0, -0.16, GUTTER), edge(0.18, 0.025, -0.02, SHINGLE),
        ...nearOnly([G.solid([[c, o.ridge - 0.16], [c + j * (w - 0.35), foot + 0.05], [c + j * (w - 0.7), foot + 0.05], [c, o.ridge - 0.34]], 0, 0.07, SCALES)]),
      ];
    }),
  ];
}
const attic = (): RoofPart[] => {
  const { F: wall, s } = onEast.side([E.a1, E.b1], [E.a1, E.b0]), F = forward(wall, 0.03), l = s(2.93), r = s(1.5);
  SASHES.add(F, l, r, 8.16, 8.95, { lights: 2, up: [2, 2], sill: false });
  return nearOnly([bar(F, l - 0.18, r + 0.18, 8.06, 8.16, 0.13, SCALE_LINE), bar(F, l - 0.1, l, 8.16, 9.02, 0.08, SCALES), bar(F, r, r + 0.1, 8.16, 9.02, 0.08, SCALES), bar(F, l - 0.1, r + 0.1, 8.95, 9.05, 0.08, SCALES),
    ...range(3).flatMap((i) => { const u = s(0.26) + i * 0.38; return [bar(F, u, u + 0.34, 7.88, 8.03, 0.05, SCALE_LINE), bar(F, u + 0.03, u + 0.31, 7.92, 7.99, 0.06, '#5d594f')]; })]);
};

const wings = (): RoofPart[] => {
  const w0 = W.b0 - W.over, w1 = W.b1 + W.over, e0 = E.b0 - E.over, e1 = E.b1 + E.over, wa = [W.a0 + 0.25, W.a1 - 0.25] as const, ea = E.a1 - 0.25, inner = -0.6;
  const west = (b: number): P3[] => [[wa[0], b, W.eave], [wa[1], b, W.eave], [wa[1], W.mid, W.ridge], [wa[0], W.mid, W.ridge]];
  const south: P3[] = [[1.5, e1, E.eave], [ea, e1, E.eave], [ea, E.mid, E.ridge], [inner, E.mid, E.ridge]], north: P3[] = [[inner, e0, E.eave], [ea, e0, E.eave], [ea, E.mid, E.ridge], [inner, E.mid, E.ridge]];
  return [
    onWest.hull(SHINGLE, ...west(w0), ...west(w1)), onEast.hull(SHINGLE, ...south, ...north),
    onWest.slates([west(w1), west(w0)], 0.15, SHINGLE_LINE), onEast.slates([south, north], 0.15, SHINGLE_LINE),
    ...nearOnly([onWest.hull(SHINGLE_LINE, ...wa.flatMap((a): P3[] => [[a, W.mid - 0.1, W.ridge - 0.04], [a, W.mid + 0.1, W.ridge - 0.04], [a, W.mid, W.ridge + 0.04]])), onEast.hull(SHINGLE_LINE, ...[inner, ea].flatMap((a): P3[] => [[a, E.mid - 0.1, E.ridge - 0.04], [a, E.mid + 0.1, E.ridge - 0.04], [a, E.mid, E.ridge + 0.04]]))]),
    ...end(onWest, W, -1), ...end(onWest, W, 1), ...end(onEast, E, 1),
    onWest.prism([[W.a0 - W.over + 0.05, w0 + 0.05], [W.a1 + W.over - 0.05, w0 + 0.05], [W.a1 + W.over - 0.05, w1 - 0.05], [W.a0 - W.over + 0.05, w1 - 0.05]], W.top - 0.04, W.top + 0.1, SOFFIT),
    onEast.prism([[2.2, e0 + 0.05], [E.a1 + E.over - 0.05, e0 + 0.05], [E.a1 + E.over - 0.05, e1 - 0.05], [2.2, e1 - 0.05]], E.top - 0.04, E.top + 0.08, SOFFIT),
    onWest.course([[9, w0], [W.a0 - W.over, w0], [W.a0 - W.over, w1], [W.a1 + W.over, w1], [W.a1 + W.over, -2.8]], W.eave - 0.17, W.eave + 0.02, 0, GUTTER, undefined, undefined, { depth: 0.13 }),
    onEast.course([[2, e1], [E.a1 + E.over, e1], [E.a1 + E.over, e0], [1.4, e0]], E.eave - 0.16, E.eave + 0.02, 0, GUTTER, undefined, undefined, { depth: 0.13 }),
  ];
};

const stairBay = (): RoofPart[] => {
  const ring = outer(STAIR.line, 0.46), eave = ring.map(([a, b]): P3 => [a, b, STAIR.eave]), tip: P3 = [...STAIR.apex, STAIR.tip], back = STAIR.back.map(([a, b]): P3 => [a, b, 8.6]);
  const faces = eave.slice(1).map((q, i): P3[] => [eave[i]!, q, tip]);
  return [
    onPlain.hull(SHINGLE, ...eave, tip, ...back), onPlain.slates(faces, 0.15, SHINGLE_LINE),
    onPlain.prism([...outer(STAIR.line, 0.42), [0, -1]], STAIR.top - 0.04, STAIR.top + 0.1, SOFFIT), onPlain.course(ring, STAIR.eave - 0.15, STAIR.eave + 0.02, 0, GUTTER, undefined, undefined, { depth: 0.12 }),
  ];
};

const chimneys = (): RoofPart[] => {
  const cap = '#6d665c', west = [0.36, -3.42, 1.2, -1.95] as const, low = [8.95, -4.6, 10.75, -3.72] as const, east = [3.86, 5.28, 4.56, 6.62] as const;
  const grown = (r: readonly [number, number, number, number], d: number): [number, number, number, number] => [r[0] - d, r[1] - d, r[2] + d, r[3] + d], S = onWest.side([west[2], west[3]], [west[2], west[1]]).F, X = onWest.side([west[0], west[1]], [west[0], west[3]]).F, Q = onWest.side([west[0], west[3]], [west[2], west[3]]).F;
  return [
    course4(onWest, ...west, 7.4, 11.1), course4(onWest, ...grown(west, 0.07), 11.1, 11.25), course4(onWest, ...grown(west, 0.14), 11.25, 11.55), onWest.slab(...grown(west, 0.1), 11.55, 11.63, cap),
    ...nearOnly([...[S, X].flatMap((F) => [0.14, 0.735, 1.33].map((s) => bar(F, s - 0.11, s + 0.11, 8.9, 11, 0.06, BRICK))), ...[0.12, 0.72].map((s) => bar(Q, s - 0.1, s + 0.1, 8.9, 11, 0.06, BRICK)), onWest.slab(...grown(west, 0.09), 8.75, 8.9, BRICK), ...[-3.1, -2.27].map((b) => onWest.prism([[0.6, b - 0.14], [0.96, b - 0.14], [0.96, b + 0.14], [0.6, b + 0.14]], 11.6, 11.92, '#7d4c3b'))]),
    course4(onWest, ...low, 8.8, 10.72), onWest.slab(...grown(low, 0.07), 10.72, 10.85, cap),
    course4(onEast, ...east, 6.9, 10.05), course4(onEast, ...grown(east, -0.04), 10.05, 10.62), ...nearOnly([onEast.slab(...grown(east, 0.05), 9.98, 10.08, BRICK)]), onEast.slab(...grown(east, 0.05), 10.62, 10.74, cap),
    ...nearOnly([onWest.slab(...grown(low, 0.05), 8.9, height(W, low[1]) + 0.18, GUTTER)]),
  ];
};
const vents = (): RoofPart[] => {
  const boxes = [2.05, 6.7, 11.5, 16.4].flatMap((a): RoofPart[] => { const b = -0.75, y = height(W, b), F = onWest.side([a - 0.3, b + 0.3], [a + 0.3, b + 0.3]).F; return [onWest.hull(GUTTER, ...[a - 0.3, a + 0.3].flatMap((u): P3[] => [[u, b + 0.3, y - 0.2], [u, b + 0.3, y + 0.17], [u, b - 0.3, y + 0.24], [u, b - 0.3, y - 0.1]])), ...range(3).map((i) => bar(F, 0.05, 0.55, y - 0.1 + i * 0.09, y - 0.05 + i * 0.09, 0.02, IRON, 0))]; });
  const round = (K: Kit, o: Wing, a: number, b: number, r: number, h: number): RoofPart[] => { const ring = (q: number): AB[] => range(8).map((i) => [a + q * Math.cos((i * Math.PI) / 4), b + q * Math.sin((i * Math.PI) / 4)]), y = height(o, b); return [K.prism(ring(r), y - 0.2, y + h, IRON), K.prism(ring(r * 1.5), y + h - 0.06, y + h + 0.08, IRON)]; };
  return nearOnly([...boxes, ...round(onWest, W, 3.4, -4.6, 0.12, 0.45), ...round(onWest, W, 5.9, -5.6, 0.09, 0.3), ...round(onWest, W, 7.4, -4.9, 0.09, 0.3), ...round(onWest, W, 2.4, -7.1, 0.13, 0.25), ...round(onWest, W, 6.6, -6.9, 0.13, 0.25), ...round(onEast, E, 2.2, 1.7, 0.12, 0.45), ...round(onEast, E, 9.8, 1.9, 0.12, 0.5), ...round(onEast, E, 6.4, -0.6, 0.1, 0.25)]);
};
const breast = (): RoofPart[] => [onWest.course([[W.a0, BREAST.b0], [BREAST.a0, BREAST.b0], [BREAST.a0, BREAST.b1], [W.a0, BREAST.b1]], 7.2, 8.1, 0.005, BRICK, 'brick', MORTAR, { depth: 0.3 }), onWest.hull(SILL, [BREAST.a0 - 0.02, -4.3, 8.1], [BREAST.a0 - 0.02, -1.62, 8.1], [1, -4.3, 8.1], [1, -1.62, 8.1], [BREAST.a0 + 0.02, -3.45, 8.45], [BREAST.a0 + 0.02, -1.93, 8.45], [1, -3.45, 8.45], [1, -1.93, 8.45])];

export const roofs = (): RoofPart[] => [...wings(), ...stairBay(), ...chimneys(), ...breast(), ...vents(), ...attic()];
