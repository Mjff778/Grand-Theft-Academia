import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { CROSSES, east, FRONTS, HOUSE_GABLES, north, NORTH, NORTH_X, on, RANGE, side, south, SOUTH, SOUTH_X, WALL_GABLE, west, type AB, type Side } from './teefy-hall-plan.ts';
import { at3, bar, box, CHEEK, COPPER, COPPER2, gable, gutter, hull, IRON, range, regrain, roll, SLATE, slope, span, strap, VOID, WALL, WHITE, win, type P3 } from './teefy-hall-walls.ts';

const out: RoofPart[] = [];
regrain(101);
type Reach = (y: number) => number;
const pitch = (wall: number, eave: number, crest: number, ridge: number): Reach => (y) => wall + ((y - eave) * (crest - wall)) / (ridge - eave);
const R = RANGE, QUAD = pitch(R.east, R.eave, R.crest, R.ridge), COURT = pitch(R.west, R.eave, R.crest, R.ridge);
const N_N = pitch(NORTH.b0, NORTH.eave, NORTH.crest, NORTH.ridge), N_S = pitch(NORTH.b1, NORTH.eave, NORTH.crest, NORTH.ridge);
const S_N = pitch(SOUTH.b0, SOUTH.eave, SOUTH.crest, SOUTH.ridge), S_S = pitch(SOUTH.b1, SOUTH.eave, SOUTH.crest, SOUTH.ridge);

const plain = (e0: number, e1: number, eave: number, c: number, ridge: number, l0: number, l1: number, turn = false): void => {
  const q = (x: number, l: number, y: number): P3 => (turn ? [l, x, y] : [x, l, y]);
  for (const e of [e0, e1]) slope(q(e, l0, eave), q(e, l1, eave), q(c, l1, ridge), q(c, l0, ridge));
  out.push(hull(SLATE, ...[l0, l1].flatMap((l) => [q(e0, l, eave - 0.15), q(e1, l, eave - 0.15), q(e0, l, eave), q(e1, l, eave), q(c, l, ridge)])));
};
plain(R.west, R.east, R.eave, R.crest, R.ridge, R.b0 + 0.2, R.b1 - 0.2); out.push(roll([R.crest, R.b0 + 0.4, R.ridge], [R.crest, R.b1 - 0.4, R.ridge]));

const cross = (l: number, m: number, r: number, face: number, foot: number, apex: number, reach: Reach, turn = false): void => {
  const q = (u: number, v: number, y: number): P3 => (turn ? [u, v, y] : [v, u, y]), f = reach(foot), p = reach(apex);
  out.push(hull(SLATE, ...[l, r].flatMap((u) => [q(u, face, foot), q(u, f, foot), q(u, face, foot - 0.12), q(u, f, foot - 0.12)]), q(m, face, apex), q(m, p, apex)), roll(q(m, face, apex), q(m, p, apex), 0.2));
  for (const u of [l, r]) slope(q(u, face, foot), q(u, f, foot), q(m, p, apex), q(m, face, apex));
};
for (const c of Object.values(CROSSES)) {
  const m = c === CROSSES.middle ? 16.45 : (c.b0 + c.b1) / 2, apex = Math.min(c.apex, R.ridge - 0.04);
  cross(c.b0, m, c.b1, c.east - 0.2, c.foot, apex, QUAD); cross(c.b0, m, c.b1, c.west + 0.2, c.foot, apex, COURT);
  out.push(...gable(east(c.east, c.b0, c.b1), c.b0, m, c.b1, c.foot, c.apex), ...gable(west(c.west, c.b0, c.b1), c.b0, m, c.b1, c.foot, c.apex));
}
{
  const h = HOUSE_GABLES;
  for (const m of [h.fisher, h.more]) {
    const Q = on(FRONTS.quad, m);
    out.push(...gable(Q, m - h.half, m, m + h.half, h.foot, h.apex, { from: R.eave - 0.12 }), box(QUAD(h.foot) - 0.1, m - h.half + 0.01, R.east - 0.2, m + h.half - 0.01, R.eave - 0.1, h.foot, WALL));
    cross(m - h.half, m, m + h.half, R.east - 0.2, h.foot, h.apex, QUAD);
  }
}
out.push(...gable(north(R.b0, R.west, R.east), R.west, R.crest, R.east, R.eave, R.ridge), ...gable(south(R.b1, R.west, R.east), R.west, R.crest, R.east, R.eave, R.ridge));

{
  const { b0, b1, inner, neck, west: w, eave, ridge, crest, hip, low, lowCrest } = NORTH, e = neck - 0.02;
  out.push(hull(SLATE, ...[eave - 0.15, eave].flatMap((y): P3[] => [[e, b0, y], [e, b1, y], [1.5, b0, y], [1.5, b1, y]]), [hip, crest, ridge], [3.9, crest, ridge]));
  slope([e, b0, eave], [R.west, b0, eave], [R.west, crest, ridge], [hip, crest, ridge]); slope([e, b1, eave], [R.west, b1, eave], [R.west, crest, ridge], [hip, crest, ridge]); slope([e, b0, eave], [e, b1, eave], [hip, crest, ridge]);
  out.push(roll([hip, crest, ridge], [3.8, crest, ridge]), roll([hip, crest, ridge], [e, b1, eave], 0.16));
  const end = neck + ((low - eave) * (hip - neck)) / (ridge - eave);
  out.push(hull(SLATE, ...[w + 0.2, neck + 0.3].flatMap((a): P3[] => [eave - 0.15, eave].flatMap((y): P3[] => [[a, b0, y], [a, inner, y]])), [w + 0.2, lowCrest, low], [end, lowCrest, low]), roll([w + 0.3, lowCrest, low], [end, lowCrest, low]));
  for (const b of [b0, inner]) slope([w, b, eave], [neck, b, eave], [end, lowCrest, low], [w, lowCrest, low]);
  out.push(...gable(west(w, b0, inner), b0, lowCrest, inner, eave, low));
  const x = NORTH_X;
  out.push(hull(SLATE, ...[x.eave - 0.15, x.eave].flatMap((y): P3[] => [[x.a0, b0 + 0.2, y], [x.a1, b0 + 0.2, y], [x.a0, x.b1, y], [x.a1, x.b1, y]]), [x.crest, b0 + 0.2, x.ridge], [x.crest, x.hip, x.ridge]), roll([x.crest, b0 + 0.3, x.ridge], [x.crest, x.hip, x.ridge]));
  slope([x.a0, b0, x.eave], [x.a0, x.b1, x.eave], [x.crest, x.hip, x.ridge], [x.crest, b0, x.ridge]); slope([x.a1, b0, x.eave], [x.a1, x.b1, x.eave], [x.crest, x.hip, x.ridge], [x.crest, b0, x.ridge]); slope([x.a0, x.b1, x.eave], [x.a1, x.b1, x.eave], [x.crest, x.hip, x.ridge]);
  out.push(...gable(north(b0, x.a0, x.a1), x.a0, x.crest, x.a1, x.eave, x.ridge));
}
{
  const s = SOUTH, x = SOUTH_X;
  plain(s.b0, s.b1, s.eave, s.crest, s.ridge, s.west + 0.2, 2.6, true); out.push(roll([s.west + 0.3, s.crest, s.ridge], [4.6, s.crest, s.ridge]), ...gable(west(s.west, s.b0, s.b1), s.b0, s.crest, s.b1, s.eave, s.ridge));
  out.push(hull(SLATE, ...[-0.15, 0].flatMap((d): P3[] => [[x.a0, s.b1 - 0.2, x.eave + d], [x.a1, s.b1 - 0.2, x.eave + d], [x.a0, 37.7, x.eave + d], [x.n0, s.b0, x.eaveN + d], [x.a1, s.b0, x.eaveN + d]]), [x.crest, s.b1 - 0.2, x.ridge], [x.crest, x.hip, x.ridge]), roll([x.crest, s.b1 - 0.3, x.ridge], [x.crest, x.hip, x.ridge]));
  slope([x.a0, s.b1, x.eave], [x.a0, 37.7, x.eave], [x.crest, 37.7, x.ridge], [x.crest, s.b1, x.ridge]); slope([x.a1, s.b1, x.eave], [x.a1, 37.7, x.eave], [x.crest, 37.7, x.ridge], [x.crest, s.b1, x.ridge]); slope([x.n0, s.b0, x.eaveN], [x.a1, s.b0, x.eaveN], [x.crest, x.hip, x.ridge]);
  out.push(...gable(south(s.b1, x.a0, x.a1), x.a0, x.crest, x.a1, x.eave, x.ridge));
  const g = WALL_GABLE;
  out.push(...gable(FRONTS.south[0]!, g.a - g.half, g.a, g.a + g.half, g.foot, g.apex, { from: s.eave - 0.12 }), box(g.a - g.half + 0.01, S_S(g.foot) - 0.1, g.a + g.half - 0.01, s.b1 - 0.2, s.eave - 0.1, g.foot, WALL));
  cross(g.a - g.half, g.a, g.a + g.half, s.b1 - 0.2, g.foot, g.apex, S_S, true);
}

interface Dormer { w: (line: number, p: number, q: number) => Side; line: number; reach: Reach; turn?: boolean; at: number; half: number; foot: number; head: number; n: number; peak?: number }
function dormer({ w, line, reach, turn = false, at, half, foot, head, n, peak }: Dormer): void {
  const q = (u: number, v: number, y: number): P3 => (turn ? [u, v, y] : [v, u, y]), l = at - half, r = at + half, d = Math.sign(line - reach(20)), top = head + 0.16, y0 = foot - 0.35, back = reach(top);
  out.push(hull(CHEEK, ...[l, r].flatMap((u) => [q(u, line, y0), q(u, reach(y0), y0), q(u, line, top), q(u, back, top)])));
  for (const u of [l, r]) { const f = [q(u, line, y0), q(u, reach(y0), y0), q(u, back, top), q(u, line, top)].map((p) => at3(...p)); cheeks.push(f, [...f].reverse()); }
  const S = w(line, l, r), F = S.F, [s0, s1] = span(S, l, r), e = 0.14, W = half - 0.17;
  out.push(...win(S, at - W, at + W, foot, head, n, { bare: true, white: true }));
  out.push(...nearOnly([bar(F, s0 + 0.03, s1 - 0.03, foot - 0.12, foot - 0.02, 0.12, WHITE), bar(F, s0 + 0.03, s1 - 0.03, head + 0.02, top, 0.09, WHITE), ...[s0 + 0.03, s1 - 0.15].map((s) => bar(F, s, s + 0.12, foot, head, 0.09, WHITE)), ...range(n - 1).map((i) => { const c = s0 + 0.17 + ((i + 1) * (2 * W + 0.17)) / n - 0.085; return bar(F, c - 0.07, c + 0.07, foot, head, 0.09, WHITE); })]));
  if (peak === undefined) {
    const h = top + 0.42, tip = reach(h), eave = [q(l - e, line + d * e, top), q(r + e, line + d * e, top), q(l - e, back, top), q(r + e, back, top)], a = q(l + half * 0.6, line - d * 0.75, h), b = q(r - half * 0.6, line - d * 0.75, h), a2 = q(l + half * 0.6, tip, h), b2 = q(r - half * 0.6, tip, h);
    out.push(hull(SLATE, ...eave, ...eave.map(([x, y, z]): P3 => [x, y, z + 0.09]), a, b, a2, b2));
    const [p0, p1, p2, p3] = eave.map(([x, y, z]): P3 => [x, y, z + 0.09]) as [P3, P3, P3, P3]; slope(p0, p1, b, a); slope(p0, p2, a2, a); slope(p1, p3, b2, b);
  } else {
    out.push(hull(CHEEK, q(l, line, top - 0.05), q(r, line, top - 0.05), q(at, line, peak), q(l, line - d * 0.12, top - 0.05), q(r, line - d * 0.12, top - 0.05), q(at, line - d * 0.12, peak)));
    const k = (peak + 0.1 - top) / half, el = q(l - 0.1, line + d * 0.1, top + 0.1 - 0.1 * k), er = q(r + 0.1, line + d * 0.1, top + 0.1 - 0.1 * k), tip = q(at, line + d * 0.1, peak + 0.1), hind = q(at, reach(peak + 0.1), peak + 0.1), bl = q(l - 0.1, back, top + 0.1 - 0.1 * k), br = q(r + 0.1, back, top + 0.1 - 0.1 * k);
    for (const [x, y] of [[el, bl], [er, br]] as const) { slope(x, tip, hind, y); out.push(hull(SLATE, x, tip, hind, y, ...[x, tip, hind, y].map(([u, v, z]): P3 => [u, v, z - 0.1]))); }
    out.push(roll(tip, hind, 0.14));
  }
}
const cheeks: ReturnType<typeof at3>[][] = [];
const quadD = (at: number, half: number, n: number, foot = 10.67, head = 11.95): void => dormer({ w: east, line: R.east - 0.3, reach: QUAD, at, half, foot, head, n });
const courtD = (at: number, half: number, n: number): void => dormer({ w: west, line: R.west + 0.3, reach: COURT, at, half, foot: 10.67, head: 11.95, n });
quadD(20.93, 0.93, 2); quadD(11.96, 0.85, 2); quadD(-7.3, 0.92, 2); quadD(-4.3, 0.92, 2); quadD(-1.15, 0.85, 2); quadD(35.35, 0.8, 2); quadD(41.0, 1.35, 4);
out.push(hull(CHEEK, [R.east - 0.26, 40.3, 12.1], [R.east - 0.26, 41.7, 12.1], [R.east - 0.26, 41, 12.85], [9.1, 40.3, 12.1], [9.1, 41.7, 12.1], [8.15, 41, 12.85]));
for (const b of [40.2, 41.8]) { out.push(hull(SLATE, ...[0, 0.09].flatMap((h): P3[] => [[R.east - 0.14, b, 12.06 + h], [R.east - 0.14, 41, 12.88 + h], [8.1, 41, 12.88 + h], [8.95, b, 12.06 + h]]))); slope([R.east - 0.14, b, 12.15], [R.east - 0.14, 41, 12.97], [8.1, 41, 12.97], [8.95, b, 12.15]); }
courtD(7.95, 0.95, 2); courtD(11.45, 0.95, 2); courtD(21.55, 0.85, 2); courtD(24.9, 0.85, 2);
for (const a of [-10.6, -6.97]) dormer({ w: south, line: NORTH.b1 - 0.3, reach: N_S, turn: true, at: a, half: 0.88, foot: 8.15, head: 9.4, n: 2 });
for (const a of [-12.55, -9.5, -6.45]) dormer({ w: north, line: NORTH.b0 + 0.3, reach: N_N, turn: true, at: a, half: 0.88, foot: 8.15, head: 9.4, n: 2 });
for (const a of [-16.52, -8.25]) dormer({ w: south, line: SOUTH.b1 - 0.35, reach: S_S, turn: true, at: a, half: 0.95, foot: 8.5, head: 9.72, n: 2, peak: 11.05 });
for (const a of [-15.15, -11.5, -7.9]) dormer({ w: north, line: SOUTH.b0 + 0.35, reach: S_N, turn: true, at: a, half: 0.95, foot: 8.5, head: 9.72, n: 2, peak: 11.05 });
out.push({ type: 'scoreLines', faces: cheeks, dir: 'courses', pitch: 0.26, width: 0.03, out: 0.014, colour: '#6f7471' });

{
  const Q = FRONTS.quad, C = FRONTS.court, h = HOUSE_GABLES, c = CROSSES;
  for (const [p, q] of [[R.b0 + 0.1, c.north.b0], [c.north.b1, h.more - h.half], [h.more + h.half, c.middle.b0], [c.middle.b1, h.fisher - h.half], [h.fisher + h.half, c.south.b0], [c.south.b1, R.b1 - 0.1]] as const) out.push(...gutter(Q, p, q, R.eave));
  for (const [p, q] of [[c.north.b1, c.middle.b0], [c.middle.b1, c.south.b0]] as const) out.push(...gutter(C, p, q, R.eave));
  out.push(...gutter(FRONTS.north, NORTH.west + 0.1, NORTH.neck, NORTH.eave), ...gutter(FRONTS.north, NORTH.neck, NORTH_X.a0, NORTH.eave), ...gutter(south(NORTH.b1, NORTH.neck, NORTH_X.a0), NORTH.neck, NORTH_X.a0, NORTH.eave), ...gutter(south(NORTH.inner, NORTH.west, NORTH.neck), NORTH.west + 0.1, NORTH.neck, NORTH.eave), ...gutter(west(NORTH.neck, -3, 1), NORTH.inner, NORTH.b1, NORTH.eave));
  out.push(...gutter(south(NORTH_X.b1, -6, 1), NORTH_X.a0, 0.6, NORTH_X.eave), ...gutter(west(NORTH_X.a0, -1, 1), NORTH.b1, NORTH_X.b1, NORTH_X.eave));
  const g = WALL_GABLE, B = FRONTS.south;
  out.push(...gutter(B, SOUTH.west + 0.1, g.a - g.half, SOUTH.eave), ...gutter(B, g.a + g.half, SOUTH_X.a0, SOUTH.eave), ...gutter(FRONTS.southIn, SOUTH.west + 0.1, SOUTH_X.n0, SOUTH.eave), ...gutter(FRONTS.southIn, SOUTH_X.n0, 0.6, SOUTH_X.eaveN));
}
const hatch = (a0: number, a1: number, b0: number, b1: number, y: number, low: number): void => { out.push(box(a0, b0, a1, b1, low, y, COPPER2), box(a0 - 0.08, b0 - 0.08, a1 + 0.08, b1 + 0.08, y - 0.02, y + 0.09, COPPER)); };
hatch(2.0, 3.4, -3.0, -0.8, 12.8, 10.6); hatch(1.8, 3.2, 33.1, 34.7, 12.6, 10.6);
out.push(hull('#5c6463', [-0.4, 39.7, 10.8], [2.6, 39.7, 10.8], [-0.4, 42, 10.8], [2.6, 42, 10.8], [-0.4, 39.7, 11.3], [-0.4, 42, 11.3], [2.6, 39.7, 12.5], [2.6, 42, 12.5]));

{
  const [a, b] = [6, 16.45], K = '#7fae9b', K2 = '#6a9886', ringAt = (r: number, y: number): P3[] => range(8).map((i): P3 => { const q = ((i + 0.5) * Math.PI) / 4; return [a + r * Math.cos(q), b + r * Math.sin(q), y]; });
  const drum = (y0: number, r0: number, y1: number, r1: number, c: string): RoofPart => hull(c, ...ringAt(r0, y0), ...ringAt(r1, y1));
  out.push(hull('#6b716e', [a - 1.15, b - 1.15, 13.8], [a + 1.15, b - 1.15, 13.8], [a - 1.15, b + 1.15, 13.8], [a + 1.15, b + 1.15, 13.8], ...ringAt(0.92, 15.6)));
  out.push(drum(15.5, 0.98, 15.75, 0.92, K), drum(15.7, 0.82, 17.75, 0.82, K2), drum(17.55, 0.8, 22.65, 0.05, K));
  const f = 0.82 * Math.cos(Math.PI / 8), face = (i: number): Side => { const q = (i * Math.PI) / 4, at = (d: number): AB => [a + f * Math.cos(q) - d * Math.sin(q), b + f * Math.sin(q) + d * Math.cos(q)]; return side(at(0.314), at(-0.314)); };
  for (const i of range(8)) {
    const F = face(i).F, m = F.length / 2;
    out.push(F.solid([[m - 0.17, 16.0], [m + 0.17, 16.0], [m + 0.17, 17.1], [m, 17.42], [m - 0.17, 17.1]], -0.05, 0.02, VOID));
    out.push(...nearOnly([...range(6).map((k) => bar(F, m - 0.17, m + 0.17, 16.08 + k * 0.17, 16.14 + k * 0.17, 0.05, K2)), F.solid([[m - 0.33, 17.45], [m + 0.33, 17.45], [m, 18.25]], -0.1, 0.09, K), F.solid([[m - 0.03, 18.2], [m + 0.03, 18.2], [m, 18.5]], 0, 0.06, K), bar(F, 0, F.length, 15.86, 15.96, 0.06, K)]));
  }
  out.push(...nearOnly(ringAt(0.86, 0).map(([p, q]) => hull(K, ...[-0.06, 0.06].flatMap((d): P3[] => [[p + d, q - 0.06, 15.7], [p + d, q + 0.06, 15.7], [p + d, q - 0.06, 17.7], [p + d, q + 0.06, 17.7]]), [p, q, 18.35]))));
  for (const [p, q] of range(8).map((i) => [ringAt(0.8, 17.6)[i]!, ringAt(0.05, 22.6)[i]!] as const)) out.push(...nearOnly([strap(at3(p[0], p[1], p[2] + 0.02), at3(q[0], q[1], q[2] + 0.02), 0.05, 0.05, K2)]));
  out.push(box(a - 0.03, b - 0.03, a + 0.03, b + 0.03, 22.5, 23.6, IRON), box(a - 0.03, b - 0.27, a + 0.03, b + 0.27, 23.2, 23.27, IRON), ...nearOnly([box(a - 0.04, b - 0.08, a + 0.04, b + 0.08, 23.5, 23.63, IRON), ...[-0.27, 0.27].map((d) => box(a - 0.04, b + d - 0.05, a + 0.04, b + d + 0.05, 23.15, 23.32, IRON)), box(a - 0.09, b - 0.09, a + 0.09, b + 0.09, 22.62, 22.76, K)]));
}

export const ROOF_PARTS: readonly RoofPart[] = out;
