import type { RoofPart } from '../../appearance/profile.ts';
import { BAY, FLAT_LINK, KIOSK, LINK, PAV, polar, side, type AB } from './wycliffe-college-plan.ts';
import { along, bar, BROWN, buttress, column, COPPER, course, FLAT, FRAME, gutter, nearOnly, pane, pier, pipe, prism, range, ridged, roof, slab, stack, strip, TRIM, wall, wallDormer, win, type P3, type Win } from './wycliffe-college-pieces.ts';

const { a0, a1, b0, b1, mid, eave, ridge } = PAV, BASE = 1.45, APEX = ridge + 0.15, SHOULDER = eave + 0.1;

function north(): RoofPart[] {
  const l: AB = [a1, b0], r: AB = [a0, b0], S = side(l, r), F = S.F, s = S.s, xs = [2.3, 0, -2.3].map((d) => mid + d), out: RoofPart[] = [];
  out.push(...wall(l, r, SHOULDER, [...xs.flatMap((a, i) => [win(a, i === 1 ? 1.35 : 1.1, 8, 10.15, i === 1 ? { lights: 2 } : {}), win(a, i === 1 ? 1.35 : 1.1, 11.5, i === 1 ? 13.75 : 13.2, { head: 'round', ring: 0.3, hood: true })]), win(mid, 0.4, 15, 16.5, { head: 'round', ring: 0.16, rail: 0, blind: 0 })], { base: BASE, bands: [[10.4, 10.7]], strings: [7.85], gable: { mid, shoulder: SHOULDER, apex: APEX } }));
  for (const a of [3.5, 1.2, -1.2, -3.5]) out.push(strip(F, s(mid + a) - 0.3, s(mid + a) + 0.3, 7.98, 10.4, 0.06), strip(F, s(mid + a) - 0.3, s(mid + a) + 0.3, 10.7, 12.6, 0.06));
  out.push(...buttress(S, 0.05, 0.85, 0.6, BASE, 3.6, 7.6, { cap: COPPER }), ...buttress(S, F.length - 0.85, F.length - 0.05, 0.6, BASE, 3.6, 7.6, { cap: COPPER }), ...buttress(side([a1, b1], [a1, b0]), b1 - b0 - 0.85, b1 - b0 - 0.05, 0.6, BASE, 3.6, 7.6, { cap: COPPER }));
  return out;
}
function bay(): RoofPart[] {
  const { a0: p, a1: q, b, top } = BAY, l: AB = [q, b], r: AB = [p, b], S = side(l, r), F = S.F, m = F.length / 2, out: RoofPart[] = [], xs = [1.72, 0.575, -0.575, -1.72];
  out.push(...wall(l, r, top, xs.map((d) => win((p + q) / 2 + d, 0.82, 3.05, 6, { head: 'round', ring: 0.28, hood: true, rail: 0, blind: 0, glass: '#33393a' })), { base: BASE, strings: [2.9] }));
  for (const d of [-1.15, 0, 1.15]) out.push(...column(F, m + d, 0.03, 0.1, 3.05, 5.6, { colour: '#a88460', cap: 0.3 }));
  for (const [e, f] of [[[q, b0], [q, b]], [[p, b], [p, b0]]] as [AB, AB][]) out.push(...wall(e, f, top, [], { base: BASE, strings: [2.9] }));
  for (const u of [0.3, F.length - 0.3]) out.push(F.solid([[u - 0.12, 4.75], [u + 0.12, 4.75], [u + 0.42, 5.55], [u - 0.42, 5.55]], -0.05, 0.2, '#a58661'), pier(S, u - 0.38, u + 0.38, 5.55, 8.05, 0.2), bar(F, u - 0.44, u + 0.44, 8.05, 8.16, 0.26, BROWN));
  out.push(...gutter([[q, b0], [q, b], [p, b], [p, b0]], top, { out: 0.3 }), slab(p, b, q, b0, top - 0.1, top + 0.06, FLAT));
  for (const E of [side(l, r), side([q, b0], [q, b]), side([p, b], [p, b0])]) {
    const L = E.F.length, n = Math.round((L - 0.4) / 0.74); out.push(strip(E.F, 0.02, L - 0.02, top + 0.02, top + 0.46, 0));
    for (const i of range(n)) { const s = 0.2 + ((i + 0.5) * (L - 0.4)) / n; out.push(strip(E.F, s - 0.2, s + 0.2, top + 0.44, top + 0.74, 0), ...nearOnly([bar(E.F, s - 0.24, s + 0.24, top + 0.72, top + 0.82, 0.02, '#a08f84', -0.3)])); }
    out.push(...nearOnly([bar(E.F, 0, L, top + 0.42, top + 0.5, 0.02, '#a08f84', -0.3)]));
  }
  return out;
}

const BAYS = [-12.2, -8.9, -5.6, -2.2, 1.1] as const;
function east(): RoofPart[] {
  const l: AB = [a1, b1], r: AB = [a1, b0], S = side(l, r), F = S.F, s = S.s, out: RoofPart[] = [], fine: RoofPart[] = [], slope = (ridge - eave) / (a1 - mid);
  const third = BAYS.map((b) => win(b, 1.25, 11.5, 13.3));
  out.push(...wall(l, r, eave, BAYS.flatMap((b) => [win(b - 0.72, 1.05, 8, 9.9), win(b + 0.72, 1.05, 8, 9.9)]), { base: BASE, bands: [[10.3, 10.6]], strings: [7.8], holes: third.map((q) => ({ s0: s(q.at) - 0.625, s1: s(q.at) + 0.625, y0: q.y0, y1: q.y1 })) }));
  for (const q of third) { pane(F, s(q.at) - 0.625, s(q.at) + 0.625, q.y0, q.y1, { lights: 2 }); out.push(...wallDormer(S, { ...q, y1: 13.4 }, eave, { half: 0.95, head: 14, apex: 15.4, rise: slope })); fine.push(bar(F, s(q.at) - 0.73, s(q.at) + 0.73, 11.36, 11.51, 0.075, BROWN, -0.2)); }
  for (const b of BAYS) {
    const m = s(b), w = 1.18, t = 0.48, o = 0.3, P: [number, number][] = [[m - w, 0], [m - w + o, t], [m + w - o, t], [m + w, 0]], ring = (d: number): [number, number][] => [[m - w - d, 0], [m - w + o - d * 0.5, t + d], [m + w - o + d * 0.5, t + d], [m + w + d, 0]];
    const solid = (d: number, y0: number, y1: number, c: string): RoofPart => ({ type: 'crystal', colour: c, corners: [y0, y1].flatMap((y) => [...ring(d), [m - w, -0.1] as [number, number], [m + w, -0.1] as [number, number]].map(([u, v]) => F.at3(u, v, y))) });
    out.push(solid(0, 1.5, 2.5, '#2d4a40'), solid(0.06, 2.42, 2.58, FRAME), solid(-0.03, 2.56, 5.55, FRAME), solid(0.1, 5.5, 5.72, TRIM), { type: 'crystal', colour: TRIM, corners: [...ring(0.06).map(([u, v]) => F.at3(u, v, 5.7)), F.at3(m - w, -0.05, 5.7), F.at3(m + w, -0.05, 5.7), F.at3(m - w + 0.2, 0.02, 6.05), F.at3(m + w - 0.2, 0.02, 6.05), F.at3(m, -0.05, 6.05)] });
    for (const i of [0, 1, 2]) { const A = F.at(...P[i]!), B = F.at(...P[i + 1]!), n = i === 1 ? 3 : 1, L = Math.hypot(B[0] - A[0], B[1] - A[1]), at = (u: number): [number, number] => [A[0] + ((B[0] - A[0]) * u) / L, A[1] + ((B[1] - A[1]) * u) / L]; BAYPANES.push({ left: at(0.05), right: at(L - 0.05), y: 2.66, height: 1.95, lights: range(n).map(() => 1) }, { left: at(0.05), right: at(L - 0.05), y: 4.72, height: 0.74, lights: range(n).map(() => 1) }); fine.push(bar(F, m - w + o + 0.1, m + w - o - 0.1, 1.68, 2.34, t + 0.02, '#3c5d50', t - 0.05)); }
  }
  for (const b of [-10.55, -7.25, -3.9, -0.55, 2.9]) out.push(...buttress(S, s(b) - 0.36, s(b) + 0.36, 0.55, BASE, 3.6, 6.7));
  const ends = [b1, ...[...BAYS].reverse().flatMap((b) => [b + 1.1, b - 1.1]), b0], at = (t: number): number => eave + 0.02 + t * slope;
  for (const i of range(BAYS.length + 1)) { const [p, q] = [ends[2 * i]!, ends[2 * i + 1]!]; const f: P3[] = [[a1 + 0.12, p, at(-0.12)], [a1 + 0.12, q, at(-0.12)]], g: P3[] = [[a1 - 0.6, p, at(0.6)], [a1 - 0.6, q, at(0.6)]]; out.push(roof([...f, ...g, ...[...f, ...g].map(([a, b]): P3 => [a, b, eave - 0.14])], [[f[0]!, f[1]!, g[1]!, g[0]!]]), ...gutter([[a1, p], [a1, q]], eave + 0.03)); }
  for (const b of [-10.55, -3.9, 2.6]) out.push(...pipe(F, s(b) + 0.5, eave - 0.35));
  return [...out, ...nearOnly(fine)];
}
type BayPane = { left: [number, number]; right: [number, number]; y: number; height: number; lights: number[] };
const BAYPANES: BayPane[] = [];

function south(): RoofPart[] {
  const l: AB = [a0, b1], r: AB = [a1, b1], out: RoofPart[] = [], xs = [-2.5, 0, 2.5].map((d) => mid + d);
  out.push(...wall(l, r, SHOULDER, [...xs.map((a) => win(a, 1.05, 5.25, 6.65, { head: 'round', ring: 0.26 })), ...xs.map((a, i) => win(a, 1.15, 8, i === 1 ? 10.3 : 10.1)), ...xs.map((a) => win(a, 1.15, 11.4, 13.3, { head: 'round', ring: 0.28 })), win(mid, 0.4, 15.1, 16.4, { head: 'round', ring: 0.16, rail: 0, blind: 0 })], { from: 4.4, gable: { mid, shoulder: SHOULDER, apex: APEX, coping: COPPER } }));
  out.push(...wall([a0, -1], [a0, b1], eave, [win(1.6, 1.1, 5.3, 7), win(1.6, 1.1, 8, 9.9), win(1.6, 1.1, 11.3, 13)], {}), ...gutter([[a0, -1], [a0, b1]], eave + 0.03, { out: 0.26 }));
  const N = side([a1, b0], [a0, b0]); out.push(ridged(N, 0.55, N.F.length + 0.1, N.F.length / 2, eave + 0.02 + 0.55 * ((ridge - eave) / (a1 - mid)), ridge, 0.3, b1 - b0 - 0.3, { y0r: eave }), ...stack(a0 + 0.1, b1 - 1.3, a0 + 1.25, b1 - 0.1, 13, 19));
  out.push(slab(a0 + 0.6, -6.9, mid - 0.4, -4.5, 15, 16.9, '#7c9b8c'), slab(a0 + 0.4, -7.1, mid - 0.2, -4.3, 16.9, 17.05, COPPER)); { const D = side([a0 + 0.6, -6.9], [a0 + 0.6, -4.5]); for (const s of [0.65, 1.75]) pane(D.F, s - 0.4, s + 0.4, 15.6, 16.7, { t: 0.02 }); }
  return out;
}

function link(): RoofPart[] {
  const { a0: p, a1: q, b1: s1, top } = FLAT_LINK, out: RoofPart[] = [], L = LINK;
  const small = (a: number, w = 0.8): Win => win(a, w, 1.6, 2.75, { rail: 0, blind: 0 });
  out.push(...wall([p, s1], [q, s1], top, [17.4, 20.3, 23.2, 26.2].map((a) => win(a, 0.95, 1.5, 3, { rail: 0.5 })), { base: 0.5 }), ...wall([p, 1.8], [p, s1], top, [win(4.2, 1.4, 1.2, 2.9, { lights: 2, rail: 0 })], { base: 0.5 }));
  { const N = side([a0 + 0.1, 1.8], [p, 1.8]); out.push(...[strip(N.F, 0, N.F.length, 0, top, 0)]); }
  out.push(...wall([q, s1], [q, b1], top, [], { base: 0.5 }));
  out.push(slab(p + 0.2, 1.95, a0 + 0.1, s1 - 0.2, top - 0.12, top + 0.04, '#6a4a43'), slab(a0, b1, q - 0.2, s1 - 0.2, top - 0.12, top + 0.04, '#6a4a43'), course([[a0, 1.8], [p, 1.8], [p, s1], [q, s1], [q, b1]], top - 0.04, top + 0.12, 0.1, BROWN, undefined, undefined, { depth: 0.36 }));
  const S = side([q, L.b1], [L.a1, L.b1]), N = side([L.a1, L.b0], [q, L.b0]);
  out.push(...wall([q, L.b1], [L.a1, L.b1], L.eave, [30.2, 33.3, 36.4, 39.5, 42.6, 45.6].map((a) => small(a)), { base: 0.5 }), ...wall([41.9, L.b0], [q, L.b0], L.eave, [31, 34.5, 38].map((a) => win(a, 0.75, 1.75, 2.75, { head: 'round', ring: 0.2, rail: 0, blind: 0 })), { base: 0.9 }));
  for (const a of [31.75, 34.85, 37.95, 41.05, 44.1]) out.push(...buttress(S, S.s(a) - 0.22, S.s(a) + 0.22, 0.38, 0.5, 1.6, 2.7, { gable: false }));
  out.push(along(S, 0, S.F.length + 0.4, -0.16, L.eave + 0.02, (L.b1 - L.b0) / 2, L.ridge, L.b1 - L.b0 + 0.16, L.eave + 0.02), ...gutter([[q, L.b1], [L.a1, L.b1]], L.eave + 0.04, { out: 0.2, dentils: false }), ...gutter([[41.9, L.b0], [q, L.b0]], L.eave + 0.04, { out: 0.2, dentils: false }));
  const T = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5], c = polar(KIOSK.c, KIOSK.r, T);
  for (const i of [1, 2, 3, 0, 4, 7]) { const e = c[(i + 1) % 8]!, f = c[i]!, K = side(e, f), w = K.F.length, door = i === 2; out.push(...wall(e, f, KIOSK.eave, [], { base: 0.5, depth: 0.24, holes: [{ s0: w / 2 - 0.5, s1: w / 2 + 0.5, y0: door ? 0 : 1.1, y1: 2.6 }] })); pane(K.F, w / 2 - 0.5, w / 2 + 0.5, door ? 0.1 : 1.1, 2.6, { t: -0.12, frame: door ? '#38281f' : FRAME }); }
  const lip = polar(KIOSK.c, KIOSK.r + 0.3, T), tip: P3 = [...KIOSK.c, KIOSK.tip];
  out.push(roof([...lip.map(([a, b]): P3 => [a, b, KIOSK.eave]), ...lip.map(([a, b]): P3 => [a, b, KIOSK.eave - 0.16]), tip], range(8).map((i): P3[] => [[...lip[i]!, KIOSK.eave], [...lip[(i + 1) % 8]!, KIOSK.eave], tip])), prism(polar(KIOSK.c, 0.09, T), KIOSK.tip - 0.2, KIOSK.tip + 0.6, COPPER));
  return out;
}
export function pavilion(): RoofPart[] {
  const parts = [...north(), ...bay(), ...east(), ...south(), ...link()];
  return [...parts, { type: 'stripWindows', windows: BAYPANES, bar: 0.07, deep: 0.05, out: 0.015, glass: '#39434a', colour: FRAME }];
}
