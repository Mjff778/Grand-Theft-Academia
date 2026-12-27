import type { RoofPart } from '../../appearance/profile.ts';
import { bar, BRICK, brick, course, CREAM, DECK, disc, fence, ESCAPE, GUTTER, hull, METAL, prism, range, RED, SASH, SASHES, SHINGLE, SHINGLE_LINE, SLATE, SLATE_LINE, slab, slates, SOFFIT, STONE, type Pt } from './founders-house-pieces.ts';
import { CHIMNEY, EAST_DORMER, HOUSE, MID, NORTH, rect, ROOF, side, SOUTH_DORMER, SUN, type AB } from './founders-house-plan.ts';
import { EAST, END, FRONT } from './founders-house-walls.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

type P = readonly [a: number, b: number, y: number];
const { eave, out, ridgeA, ridge, northA, north, gable } = ROOF, FOOT = 8.2;
const W = HOUSE.a0 - out, E = HOUSE.a1 + out, S = HOUSE.b1 + out, N = HOUSE.b0 - out, SLOPE = (ridge - eave) / (E - ridgeA);
const IN = HOUSE.a0 + 0.2, inY = eave + (IN - W) * SLOPE, HALF = 3.7;
const CROSS = '#80604e';
const FRONT_SLOPE = 0.98;
const RUN = E - ridgeA, apexS = S - RUN, apexN = N + RUN;

function slopes(): RoofPart[] {
  const NW = northA - (E - northA), low = 0.015, foot = (pts: readonly P[]): P[] => [...pts, ...pts.filter(([, , y]) => y < eave + 0.02).map(([a, b]): P => [a, b, FOOT])];
  const strip = (b0: number, b1: number, hip: -1 | 1): RoofPart => hull(SLATE, ...foot([[W, b0, eave], [W, b1, eave], [IN, hip < 0 ? b0 : b1, eave], [IN, hip < 0 ? b0 + (IN - W) : b0, inY], [IN, hip < 0 ? b1 : b1 - (IN - W), inY]]), [IN, hip < 0 ? b1 : b0, FOOT]);
  const g = (a: number): P[] => [[a, MID, gable], [a, MID - 4.95, gable - 4.95 * FRONT_SLOPE], [a, MID + 4.95, gable - 4.95 * FRONT_SLOPE]];
  const vN = MID - HALF, vS = MID + HALF, wingB = N + (E - northA);
  return [
    hull(SLATE, ...foot([[IN, N, eave], [IN, S, eave], [E, N, eave], [E, S, eave]]), [IN, N + (IN - W), inY], [IN, S - (IN - W), inY], [ridgeA, apexN, ridge], [ridgeA, apexS, ridge]),
    strip(N, vN, -1), strip(vS, S, 1),
    hull(SLATE, ...foot([[NW, NORTH.b0 + 0.2, eave - low], [E, NORTH.b0 + 0.2, eave - low], [NW, -4.2, eave - low], [E, -4.2, eave - low]]), [northA, NORTH.b0 + 0.2, north - low], [northA, -4.2, north - low]),
    hull(SLATE, ...g(IN + 0.05), ...g(ridgeA + 0.1)),
    slates([
      [[W, N, eave], [W, vN, eave], [IN, vN, inY], [ridgeA, MID, ridge], [ridgeA, apexN, ridge]], [[W, vS, eave], [W, S, eave], [ridgeA, apexS, ridge], [ridgeA, MID, ridge], [IN, vS, inY]],
      [[W, S, eave], [E, S, eave], [ridgeA, apexS, ridge]], [[W, N, eave], [NW + 0.2, N, eave], [ridgeA, apexN, ridge]],
      [[E, S, eave], [E, wingB, eave], [northA, wingB, north], [ridgeA, apexN, ridge], [ridgeA, apexS, ridge]], [[E, wingB, eave], [E, NORTH.b0 - out, eave], [northA, NORTH.b0 - out, north], [northA, wingB, north]],
      [[NW, NORTH.b0 - out, eave], [NW, -6, eave], [northA, -6, north], [northA, NORTH.b0 - out, north]],
      ...[-1, 1].map((k): P[] => [[IN, MID, gable], [ridgeA, MID, gable], [ridgeA, MID + k * 4.6, gable - 4.6 * FRONT_SLOPE], [IN, MID + k * 4.6, gable - 4.6 * FRONT_SLOPE]]),
    ], 0.21, SLATE_LINE, { width: 0.024 }),
    ...nearOnly([cap([W, S, eave], [ridgeA, apexS, ridge]), cap([E, S, eave], [ridgeA, apexS, ridge]), cap([W, N, eave], [ridgeA, apexN, ridge]), cap([ridgeA, apexS, ridge], [ridgeA, apexN, ridge]), cap([northA, NORTH.b0 - out, north], [northA, wingB, north]), cap([W - 0.02, MID, gable], [ridgeA, MID, gable])]),
    ...nearOnly([-8.6, -10.9].flatMap((b) => [slab(northA - 0.18, b - 0.18, northA + 0.18, b + 0.18, north - 0.3, north + 0.42, GUTTER), slab(northA - 0.28, b - 0.28, northA + 0.28, b + 0.28, north + 0.42, north + 0.52, GUTTER)])),
  ];
}
function cap(p: P, q: P): RoofPart {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (-(q[1] - p[1]) * 0.1) / l, v = ((q[0] - p[0]) * 0.1) / l;
  return hull(SLATE_LINE, ...[p, q].flatMap(([a, b, y]): P[] => [[a + u, b + v, y - 0.05], [a - u, b - v, y - 0.05], [a, b, y + 0.05]]));
}

const edge = (peak: number, half: number, slope: number): Pt[] => [[0, peak], [half - 0.7, peak - (half - 0.7) * slope], [half, eave - 0.02]];
function gableEnd(F: Face, c: number, half: number, peak: number, top: number, slope: number): RoofPart[] {
  const D = 0.66, line = edge(peak, half, slope), step = 0.3, wide = (y: number): number => Math.min(half - 0.42, (peak - 0.26 - y) / slope), n = Math.round((top - FOOT) / step);
  const sheet = (k: number, colour: string, t0: number, t1: number, up: number, down: number): RoofPart[] => line.slice(1).map((q, i) => { const p = line[i]!; return F.solid([[c + k * p[0], p[1] + up], [c + k * q[0], q[1] + up], [c + k * q[0], q[1] - down], [c + k * p[0], p[1] - down]], t0, t1, colour); });
  return [
    ...[-1, 1].flatMap((k) => [...sheet(k, SLATE, -0.32, D, 0, 0.16), ...sheet(k, SOFFIT, -0.05, D - 0.02, -0.17, 0.25), ...sheet(k, METAL, D, D + 0.07, 0.05, 0.4)]),
    ...range(n).map((i) => { const y = FOOT + i * step, w = wide(y + step); return brick(F, [[c - w, 0], [c + w, 0]], y, y + step, 0.24, false); }),
    F.solid([[c - wide(FOOT), FOOT], [c + wide(FOOT), FOOT], [c + wide(top), top], [c - wide(top), top]], -0.3, -0.03, BRICK),
  ];
}
function shingles(F: Face, c: number): RoofPart[] {
  const y0 = 10.6, t = 0.46, peak = gable - 0.28, half = (y: number): number => (peak - y) / FRONT_SLOPE, row = 0.155, rows = Math.floor((peak - 0.35 - y0) / row);
  const tabs = (odd: 0 | 1): RoofPart => ({ type: 'scoreLines', dir: 'ribs', pitch: 0.17, width: 0.02, out: 0.012, colour: SHINGLE_LINE, faces: range(rows).filter((i) => i % 2 === odd).map((i) => { const y = y0 + i * row, w = half(y + row), d = odd * 0.17; return [F.at3(c - w + d, t, y), F.at3(c + w, t, y), F.at3(c + w, t, y + row * 0.8), F.at3(c - w + d, t, y + row * 0.8)]; }) });
  const w = half(y0);
  return [
    F.solid([[c - w, y0], [c + w, y0], [c, peak]], -0.1, t, SHINGLE), tabs(0), tabs(1),
    { type: 'scoreLines', dir: 'courses', pitch: row, start: y0 - Math.floor(y0 / row) * row, width: 0.022, out: 0.014, colour: SHINGLE_LINE, faces: [[F.at3(c - w, t, y0), F.at3(c + w, t, y0), F.at3(c, t, peak)]] },
    bar(F, c - w - 0.25, c + w + 0.25, y0 - 0.1, y0 + 0.02, t + 0.06, SASH), bar(F, c - w - 0.2, c + w + 0.2, 10.18, 10.34, 0.09, CREAM),
    ...nearOnly([...range(10).map((i) => bar(F, c - 2.34 + i * 0.52 - 0.08, c - 2.34 + i * 0.52 + 0.08, 10.24, y0 - 0.1, t - 0.04, SASH)),
      F.solid(disc(c + 0.04, 11.95, 1, 10).map(([s, y]): Pt => [c + 0.04 + (s - c - 0.04) * 0.2, 11.95 + (y - 11.95) * 0.46]), 0.3, t + 0.05, CROSS), ...range(6).map((i) => bar(F, c - 0.1, c + 0.18, 11.62 + i * 0.12, 11.66 + i * 0.12, t + 0.075, CREAM)),
      bar(F, c + 0.01, c + 0.07, 11.3, 12.6, t + 0.04, CROSS), bar(F, c - 0.48, c + 0.56, 11.925, 11.975, t + 0.035, CROSS), ...[[c - 0.48, 11.95], [c + 0.56, 11.95], [c + 0.04, 11.3], [c + 0.04, 12.6]].map(([s, y]) => F.solid(disc(s!, y!, 0.065, 4), 0.3, t + 0.05, CROSS))]),
  ];
}

function dormerRoof(axis: 'a' | 'b', f: number, g: number, h0: number, h1: number, y: number, rise: number, back: number, o = 0.55): RoofPart[] {
  const p = (d: number, h: number, v: number): P => (axis === 'a' ? [d, h, v] : [h, d, v]), c = (h0 + h1) / 2, half = (h1 - h0) / 2 + o, F = f + o, top = y + rise;
  const [l, r, k, m]: P[] = [p(F, c - half, y), p(F, c + half, y), p(F - half * 0.95, c, top), p(back, c, top)], [bl, br]: P[] = [p(g, c - half, y), p(g, c + half, y)];
  const low = (d: number, v: number): P[] => [p(F - d, c - half + d, v), p(F - d, c + half - d, v), p(g, c - half + d, v), p(g, c + half - d, v)];
  return [
    hull(SLATE, l!, r!, k!, m!, bl!, br!, ...low(0, y - 0.05)), hull(SOFFIT, ...low(0.08, y - 0.05), ...low(0.08, y - 0.13)), ...nearOnly([hull(GUTTER, p(F + 0.07, c - half - 0.05, y - 0.1), p(F + 0.07, c + half + 0.05, y - 0.1), p(F, c - half, y - 0.1), p(F, c + half, y - 0.1), p(F + 0.07, c - half - 0.05, y + 0.03), p(F + 0.07, c + half + 0.05, y + 0.03), p(F, c - half, y + 0.03), p(F, c + half, y + 0.03))]),
    slates([[l!, r!, k!], [l!, k!, m!, bl!], [r!, k!, m!, br!]], 0.21, SLATE_LINE, { width: 0.024 }),
  ];
}
function dormers(): RoofPart[] {
  const D = EAST_DORMER, G = SOUTH_DORMER, e = side([D.a1, D.b1], [D.a1, D.b0]), g = side([G.a0, G.b1], [G.a1, G.b1]);
  SASHES.add(e.F, e.s(-1.14), e.s(-1.72), 8.85, 10.45, { rail: 9.65 }); SASHES.add(g.F, g.s(-0.98), g.s(-0.32), 9.62, 10.5, { rail: 10.05 }); SASHES.add(g.F, g.s(-0.28), g.s(0.38), 9.62, 10.5, { rail: 10.05 });
  const small = side([1.6, 5.35], [2.4, 5.35]); SASHES.add(small.F, 0.1, 0.7, 9.56, 10.02);
  return [
    ...dormerRoof('a', D.a1, 2.2, D.b0, D.b1, D.top + 0.06, 1.05, 1.45), ...dormerRoof('b', G.b1, 2.7, G.a0, G.a1, G.top + 0.02, 1.05, 2.5),
    hull(SASH, [1.6, 5.35, 9.35], [2.4, 5.35, 9.35], [1.6, 5.35, 10.1], [2.4, 5.35, 10.1], [1.6, 4.4, 10.1], [2.4, 4.4, 10.1], [1.6, 4.9, 9.35], [2.4, 4.9, 9.35]), ...dormerRoof('b', 5.35, 4.3, 1.6, 2.4, 10.14, 0.42, 4.1, 0.26),
    ...nearOnly([bar(e.F, e.s(-0.24) - 0.06, e.s(-1.08) + 0.03, 8.4, 10.55, 0.06, SASH), bar(e.F, e.s(-0.24), e.s(-1.06), 8.44, 10.45, 0.085, '#e8e5dd'), bar(e.F, e.s(-0.36), e.s(-0.94), 9.3, 10.25, 0.1, '#aeb4b4'), bar(e.F, e.s(-1.12), e.s(-1.74), 8.4, 8.85, 0.06, SASH), bar(g.F, 0.35, 2.05, 9.5, 9.62, 0.16, STONE)]),
  ];
}
function escape(): RoofPart[] {
  const a0 = HOUSE.a1 - 0.15, a1 = 5.62, b0 = -3.45, b1 = 0.25, y = 8.42, { F, s } = EAST;
  return [
    slab(a0, b0, a1, b1, y - 0.06, y, ESCAPE), ...fence([[a0 + 0.55, b1 - 0.03, y], [a1 - 0.03, b1 - 0.03, y], [a1 - 0.03, b0 + 0.03, y], [a0 + 0.55, b0 + 0.03, y]], 1.02, ESCAPE, { pitch: 0.19, width: 0.03, rail: 0.05 }),
    ...[-0.35, -2.75].map((b) => prism(rect(a1 - 0.14, b - 0.045, a1 - 0.05, b + 0.045), 0, y - 0.06, ESCAPE)), ...nearOnly([slab(a0, b0 + 0.05, a1, b0 + 0.12, y - 0.18, y - 0.06, ESCAPE), slab(a0, b1 - 0.12, a1, b1 - 0.05, y - 0.18, y - 0.06, ESCAPE), slab(a1 - 0.08, b0, a1, b1, y - 0.18, y - 0.06, ESCAPE)]),
    ...nearOnly([b0 + 0.35, b1 - 0.35].flatMap((b) => [bar(F, s(b) - 0.03, s(b) + 0.03, 6.7, 7.45, 0.12, ESCAPE), hull(ESCAPE, [4.56, b - 0.03, 6.85], [4.56, b + 0.03, 6.85], [4.56, b - 0.03, 6.95], [4.56, b + 0.03, 6.95], [5.45, b - 0.03, y - 0.2], [5.45, b + 0.03, y - 0.2], [5.45, b - 0.03, y - 0.1], [5.45, b + 0.03, y - 0.1])])),
  ];
}
function chimney(): RoofPart[] {
  const { a0, a1, b0, b1, top } = CHIMNEY, ring: AB[] = [[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]], d = (a1 - a0) / 2 - 0.02;
  return [
    course(ring, top - 0.55, top - 0.02, 0.07, BRICK, 'brick', { depth: d }), slab(a0 - 0.13, b0 - 0.13, a1 + 0.13, b1 + 0.13, top - 0.02, top + 0.1, STONE),
    ...nearOnly([slab(a0 - 0.1, b0 - 0.1, a1 + 0.1, b1 + 0.1, top - 0.66, top - 0.55, RED), ...range(4).map((i) => prism(range(8).map((k): AB => [(a0 + a1) / 2 + 0.17 * Math.cos((k * Math.PI) / 4), b0 + 0.24 + i * 0.457 + 0.17 * Math.sin((k * Math.PI) / 4)]), top + 0.1, top + 0.26, '#8d6a58'))]),
  ];
}
export function roofs(): RoofPart[] {
  return [
    ...slopes(), ...gableEnd(FRONT.F, FRONT.s(MID), 5.35, gable, 10.6, FRONT_SLOPE), ...shingles(FRONT.F, FRONT.s(MID)), ...gableEnd(END.F, END.s(northA), E - northA, north, 12.8, SLOPE + 0.02),
    ...dormers(), ...escape(), ...chimney(),
    slab(SUN.a0 - 0.4, HOUSE.b1 + 0.02, SUN.a1 + 0.4, SUN.b1 + 0.4, 4.92, 5.07, DECK),
  ];
}
