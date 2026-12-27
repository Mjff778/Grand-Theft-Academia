import type { RoofPart } from '../../appearance/profile.ts';
import { BACK, GABLE, HOUSE, LINK, PITCH, ROOF, side } from './gilson-house-plan.ts';
import { BRICK, EAVES, GLASS, hull, LEAD, MORTAR, prism, RIDGE, SASH, SASHES, SHINGLE, SLATE, slates, SLATE_LINE, SOFFIT, type P } from './gilson-house-pieces.ts';
import { nearOnly } from './near-only.ts';
import { bar, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

const { ridge, eave, foot, n, w, w2, wall } = ROOF, RIDGE_B = GABLE.b, FRONT = HOUSE.front - GABLE.thick;
const slope = (b: number): number => ridge - PITCH * Math.abs(b - RIDGE_B);
const FOOT_B = RIDGE_B + (ridge - foot) / PITCH;

function pointed(F: Face, c: number, halves: readonly [number, number], y0: number, y1: number, deep: number, within: readonly [number, number] = [-99, 99]): RoofPart[] {
  const k = Math.ceil((y1 - y0) / 0.15), at = (i: number): number => y0 + ((y1 - y0) * i) / k;
  return range(k).flatMap((i): RoofPart[] => {
    const q = 1 - (i + 0.5) / k, s0 = Math.max(within[0], c - halves[0] * q), s1 = Math.min(within[1], c + halves[1] * q), make = (p: number, r: number, t: number, d: number): RoofPart => ({ type: 'wallCourse', path: [F.at(p, t), F.at(r, t)], y: at(i), height: at(i + 1) - at(i) + 0.004, depth: d, surface: 'brick', mortar: MORTAR, colour: BRICK, closed: false });
    return s1 - s0 < 0.1 ? [] : [make(s0, s1, 0, deep), ...(deep > 0.3 ? [make(s1, s0, -deep, 0.1)] : [])];
  });
}
const gable = (): RoofPart[] => {
  const S = side([HOUSE.front, GABLE.b + GABLE.low[0]], [HOUSE.front, GABLE.b - GABLE.low[0]]), F = S.F, c = S.s(GABLE.b), { foot: h, peak, thick } = GABLE, y0 = GABLE.high[1];
  const span = (p: number, q: number, k: number): [number, number] => [c + k * p, c + k * q].sort((m, r) => m - r) as [number, number];
  const rake = (k: number, lo: number, hi: number, t0: number, t1: number, colour: string): RoofPart => { const d = Math.hypot(h, peak - y0), nx = (peak - y0) / d, ny = h / d, at = (s: number, y: number, o: number): Pt => [c + k * Math.max(0, s + nx * o), y + ny * o]; return F.solid([at(h, y0, lo), at(h, y0, hi), [c, peak + hi / ny], [c, peak + lo / ny]], t0, t1, colour); };
  SASHES.add(F, c - 0.7, c + 0.7, 8.56, 9.46, { lights: 2 });
  return [
    ...pointed(F, c, [h, h], y0, peak, thick),
    ...[1, -1].flatMap((k) => [rake(k, -0.14, 0.05, -thick - 0.05, 0.1, EAVES), rake(k, 0.05, 0.15, -thick - 0.05, 0.17, SLATE)]),
    ...[1, -1].flatMap((k) => ([[1.92, GABLE.high[0] + 0.17, GABLE.high[1]], [GABLE.high[0] - 0.06, GABLE.low[0] + 0.17, GABLE.low[1]]] as const).flatMap(([p, q, y]) => [bar(F, ...span(p, q - 0.05, k), y - 0.02, y + 0.06, 0.1, EAVES, -thick - 0.1), bar(F, ...span(p, q, k), y + 0.06, y + 0.15, 0.17, EAVES, -thick - 0.16), ...nearOnly([bar(F, ...span(p + 0.03, q - 0.03, k), y + 0.15, y + 0.165, 0.14, LEAD, -thick - 0.13)])])),
    ...nearOnly([bar(F, c - 0.8, c + 0.8, 9.46, 9.55, 0.07, SASH), bar(F, c - 0.8, c - 0.7, 8.5, 9.46, 0.07, SASH), bar(F, c + 0.7, c + 0.8, 8.5, 9.46, 0.07, SASH)]),
  ];
};

const slopes = (): RoofPart[] => {
  const over = HOUSE.back + 0.14, step = BACK.b - 0.35;
  const north = (a0: number, a1: number): P[] => [[a0, n, eave], [a1, n, eave], [a1, RIDGE_B, ridge], [a0, RIDGE_B, ridge]], south = (a0: number, a1: number, b: number = RIDGE_B): P[] => [[a0, b, slope(b)], [a1, b, slope(b)], [a1, FOOT_B, foot], [a0, FOOT_B, foot]];
  const solid = (q: readonly P[]): RoofPart => hull(SLATE, ...q, ...q.map(([a, b]): P => [a, b, wall - 0.02])), sheet = (q: readonly P[]): RoofPart => hull(SLATE, ...q, ...q.map(([a, b, y]): P => [a, b, y - 0.22]));
  return [
    solid(north(over, FRONT)), solid(south(over, FRONT)), sheet(north(w, over)), sheet(south(w, over)), sheet(south(w2, w, step)),
    hull(SLATE, [FRONT - 0.02, n, eave], [5.55, n, eave], [5.55, HOUSE.n - 0.02, slope(HOUSE.n)], [FRONT - 0.02, HOUSE.n - 0.02, slope(HOUSE.n)], [FRONT - 0.02, n, wall - 0.02], [5.55, n, wall - 0.02], [5.55, HOUSE.n - 0.02, wall - 0.02], [FRONT - 0.02, HOUSE.n - 0.02, wall - 0.02]),
    slates([north(w, FRONT), south(w, FRONT), south(w2, w, step)], 0.2, SLATE_LINE),
    ...nearOnly([hull(RIDGE, ...[w, FRONT].flatMap((a): P[] => [[a, RIDGE_B - 0.1, ridge - 0.06], [a, RIDGE_B + 0.1, ridge - 0.06], [a, RIDGE_B, ridge + 0.06]]))]),
    prism([[w - 0.05, n - 0.1], [5.6, n - 0.1], [5.6, n + 0.02], [w - 0.05, n + 0.02]], eave - 0.12, eave + 0.01, EAVES), prism([[w + 0.05, n + 0.02], [5.5, n + 0.02], [5.5, HOUSE.n + 0.02], [w + 0.05, HOUSE.n + 0.02]], wall - 0.06, wall - 0.01, SOFFIT),
    ...([[w, n, RIDGE_B], [w, RIDGE_B, step], [w2, step, FOOT_B]] as const).map(([a, p, q]) => hull(EAVES, ...[p, q].flatMap((b): P[] => [-0.05, 0.05].flatMap((d): P[] => [[a + d, b, slope(b) + 0.03], [a + d, b, slope(b) - 0.24]])))),
    prism([[w2, FOOT_B - 0.05], [LINK.front - 0.3, FOOT_B - 0.05], [LINK.front - 0.3, HOUSE.party], [w2, HOUSE.party]], wall - 0.02, foot - 0.02, LEAD), prism([[LINK.front - 0.32, HOUSE.s], [LINK.eave, HOUSE.s], [LINK.eave, HOUSE.party], [LINK.front - 0.32, HOUSE.party]], LINK.y - 0.16, LINK.y - 0.03, LEAD),
    prism([[LINK.eave, HOUSE.s], [LINK.eave + 0.1, HOUSE.s], [LINK.eave + 0.1, HOUSE.party - 0.45], [LINK.eave, HOUSE.party - 0.45]], LINK.y - 0.14, LINK.y + 0.02, EAVES), prism([[LINK.front, HOUSE.s], [LINK.eave, HOUSE.s], [LINK.eave, HOUSE.party], [LINK.front, HOUSE.party]], LINK.y - 0.2, LINK.y - 0.15, SOFFIT),
    ...cross(),
    ...nearOnly([-3.9, 2.6].map((a) => prism([[a - 0.06, -1.5], [a + 0.06, -1.5], [a + 0.06, -1.38], [a - 0.06, -1.38]], 10.3, 10.95, LEAD))),
  ];
};
const cross = (): RoofPart[] => {
  const e = LINK.eave, b1 = HOUSE.party - 0.45, a = -0.9, ye = LINK.y, y = ye + 0.593 * (e - a), top = RIDGE_B + (ridge - y) / PITCH, end = 2.35;
  const east: readonly P[] = [[e, HOUSE.s, ye], [e, b1, ye], [a, end, y], [a, top, y]], back: readonly P[] = [[w2, FOOT_B - 0.2, foot], [w2, b1, foot], [a, end, y], [a, top, y]], south: readonly P[] = [[e, b1, ye], [w2, b1, foot], [a, end, y]];
  const D = { a0: -3.9, a1: -1.15, b0: 1.55, b1: 3.75, top: y - 0.12 }, F = side([D.a0, D.b0], [D.a0, D.b1]).F, L = F.length;
  SASHES.add(F, 0.3, L - 0.3, D.top - 0.95, D.top - 0.25, { lights: 3 });
  return [
    hull(SLATE, ...east, ...back, [e, HOUSE.s, wall], [e, b1, wall], [w2, b1, wall]), slates([east, back, south], 0.2, SLATE_LINE),
    ...nearOnly([hull(RIDGE, ...[top, end].flatMap((b): P[] => [[a - 0.1, b, y - 0.05], [a + 0.1, b, y - 0.05], [a, b, y + 0.06]]))]),
    prism([[D.a0, D.b0], [D.a1, D.b0], [D.a1, D.b1], [D.a0, D.b1]], 8, D.top, '#45494e'), prism([[D.a0 - 0.25, D.b0 - 0.12], [D.a1 + 0.2, D.b0 - 0.12], [D.a1 + 0.2, D.b1 + 0.12], [D.a0 - 0.25, D.b1 + 0.12]], D.top, D.top + 0.12, LEAD),
  ];
};
const westGable = (): RoofPart[] => {
  const S = side([HOUSE.back, HOUSE.n], [HOUSE.back, BACK.b]), F = S.F, c = S.s(RIDGE_B), y = wall - 0.02, L = F.length, at = (s: number): number => slope(HOUSE.n + s) - 0.2;
  const face: Pt[] = [[0, y], [L, y], [L, at(L)], [c, at(c)], [0, at(0)]], T = side([BACK.a, BACK.b], [BACK.a, HOUSE.party]).F, end = FOOT_B - BACK.b;
  const skirt: readonly P[] = [[-8.22, n + 0.05, eave + 0.02], [-8.22, BACK.b, eave + 0.02], [HOUSE.back, BACK.b, 7.72], [HOUSE.back, n + 0.75, 7.72]];
  const x = -9.0, low: readonly P[] = [[x, BACK.b, eave + 0.02], [x, FOOT_B, eave + 0.02], [BACK.a, FOOT_B - 0.5, 7.72], [BACK.a, BACK.b, 7.72]];
  SASHES.add(F, c - 1.3, c + 1.3, 8.08, 9.02, { lights: 3 });
  return [
    F.solid(face, -0.12, 0, SHINGLE), T.solid([[0, y], [end, y], [end, foot - 0.1], [0, slope(BACK.b) - 0.25]], -0.12, 0, SHINGLE),
    prism([[HOUSE.back - 0.01, BACK.b - 0.12], [BACK.a, BACK.b - 0.12], [BACK.a, BACK.b], [HOUSE.back - 0.01, BACK.b]], y, slope(BACK.b) - 0.25, SHINGLE),
    ...nearOnly([{ type: 'scoreLines', faces: [face.map(([s, h]) => F.at3(s, 0, h)).map((q): [number, number, number] => [q[0], q[1], q[2]])], dir: 'courses', pitch: 0.17, width: 0.02, out: 0.015, colour: '#35332f' }, bar(F, c - 1.4, c + 1.4, 7.98, 8.08, 0.09, SASH)]),
    hull(SLATE, ...skirt, [-8.22, n + 0.05, eave - 0.1], [-8.22, BACK.b, eave - 0.1], [HOUSE.back, BACK.b, eave - 0.1], [HOUSE.back, n + 0.75, eave - 0.1]), slates([skirt], 0.2, SLATE_LINE),
    prism([[-8.3, n], [-8.2, n], [-8.2, BACK.b], [-8.3, BACK.b]], eave - 0.13, eave + 0.03, EAVES), prism([[-8.2, n + 0.05], [HOUSE.back, n + 0.05], [HOUSE.back, BACK.b], [-8.2, BACK.b]], wall - 0.08, wall - 0.03, SOFFIT),
    hull(SLATE, ...low, ...low.map(([a, b]): P => [a, b, eave - 0.1])), slates([low], 0.2, SLATE_LINE),
    prism([[x - 0.08, BACK.b], [x + 0.02, BACK.b], [x + 0.02, HOUSE.party], [x - 0.08, HOUSE.party]], eave - 0.13, foot - 0.01, EAVES), prism([[x, BACK.b], [BACK.a, BACK.b], [BACK.a, HOUSE.party], [x, HOUSE.party]], wall - 0.08, wall - 0.03, SOFFIT),
  ];
};

const EYE = { c: -1.4, half: 3.2, b: RIDGE_B - 2.5, rise: 1.1 } as const, TILT = 0.15;
const eyebrow = (): RoofPart[] => {
  const base = slope(EYE.b), r = (EYE.half ** 2 + EYE.rise ** 2) / (2 * EYE.rise), up = (d: number): number => Math.sqrt(r * r - d * d) - (r - EYE.rise);
  const ds = range(13).map((i) => -EYE.half + (i * EYE.half) / 6);
  const S = side([EYE.c + EYE.half, EYE.b], [EYE.c - EYE.half, EYE.b]), F = S.F, m = EYE.half, white = '#cfd2ce', over = 0.16;
  const strip = (i: number, t: number): P[] => { const [p, q] = [ds[i]!, ds[i + 1]!]; return [p, q].flatMap((d): P[] => [[EYE.c + d, EYE.b - over, base + up(d) + t], [EYE.c + d, EYE.b + up(d) / (PITCH - TILT) + 0.1, base + up(d) + (up(d) * TILT) / (PITCH - TILT) + t]]); };
  return [
    F.solid(ds.map((d): Pt => [m - d, base + up(d)]), -0.5, 0, '#8b8a80'),
    ...range(12).map((i) => hull(white, ...strip(i, 0), ...strip(i, 0.07))),
    ...range(12).map((i) => { const [p, q] = [ds[i]!, ds[i + 1]!]; return F.solid([[m - p, base + up(p) - 0.12], [m - q, base + up(q) - 0.12], [m - q, base + up(q) + 0.01], [m - p, base + up(p) + 0.01]], -0.05, 0.1, SASH); }),
    { type: 'stripWindows', windows: ([[-1.72, 0.84, 0.62], [0, 2.3, 0.92], [1.72, 0.84, 0.62]] as const).map(([d, wide, h]) => ({ left: F.at(m - d - wide / 2, 0), right: F.at(m - d + wide / 2, 0), y: base + 0.1, height: h, ...(wide > 1 ? { lights: [1, 1, 1] } : {}) })), bar: 0.08, deep: 0.08, out: 0.04, glass: GLASS, colour: SASH },
    ...nearOnly([bar(F, 0.35, 2 * m - 0.35, base - 0.02, base + 0.08, 0.1, SASH)]),
  ];
};
export const roofs = (): RoofPart[] => [...gable(), ...slopes(), ...westGable(), ...eyebrow()];
