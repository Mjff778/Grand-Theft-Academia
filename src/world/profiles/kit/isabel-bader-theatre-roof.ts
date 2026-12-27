import type { RoofPart } from '../../appearance/profile.ts';
import { AUD, bar, box, DECK, drawn, EAST, glazed, HALL, hull, LIFT, lines, onWall, range, skin, STAGE, stretch, WELL, type UV } from './isabel-bader-theatre-plan.ts';
import { EDGE, STEEL } from './isabel-bader-theatre-street.ts';
import { nearOnly } from './near-only.ts';

export const GRAVEL = '#a29c90';
const METAL = '#514b4a', RIB = '#38343a', SOFFIT = '#a19fb0', BAND = '#7f8f8b';
const UNIT = '#cfcdc6', GRILLE = '#4b4e50', BOARD = '#61666b', POST = '#4d535a';

export function auditorium(): RoofPart[] {
  const A = AUD, y0 = 10.3, faces: readonly (readonly [UV, UV])[] = [[[A.e, A.n2], [A.mid, A.n2]], [[A.e, A.s2], [A.e, A.n2]], [[A.mid, A.s2], [A.e, A.s2]], [[A.mid, A.n], [A.w, A.n]], [[A.w, A.n], [A.w, A.s]], [[STAGE.e, A.s], [A.mid, A.s]]];
  const fronts = faces.map(([l, r]) => onWall(l, r)), N = fronts[3]!, W = fronts[4]!, top = HALL + 0.2, thin = HALL + 0.06, low = HALL - 0.65, s = A.s2 - 0.1;
  const panes = (from: number, to: number, n: number) => range(n).map((i) => { const d = (to - from) / n; return { w0: from + i * d, w1: from + (i + 1) * d, y0: 12.5, y1: low + 0.05 }; });
  return [
    ...faces.flatMap(([l, r], i) => { const k = Math.abs(l[0] - r[0]) > 0.1 ? 0 : 1; return skin(fronts[i]!, l[k], r[k], y0, HALL, METAL, [], 0.07); }),
    lines(faces.map(([l, r], i) => { const k = Math.abs(l[0] - r[0]) > 0.1 ? 0 : 1; return stretch(fronts[i]!, l[k], r[k], y0, i === 3 || i === 4 ? 12.5 : HALL, 0.07); }), 'ribs', 0.46, 0.05, RIB),
    ...glazed(N, panes(LIFT.w, A.w + 0.1, 8), '#7f9da3', STEEL, { out: 0.09 }), ...glazed(W, panes(A.n + 0.1, 4.7, 7), '#7f9da3', STEEL, { out: 0.09 }),
    hull([[A.out, A.n2, thin], [A.mid, A.n2, thin], [A.mid, A.n + 0.1, thin], [A.w - 0.1, A.n + 0.1, thin], [A.mid, A.n + 0.1, low], [A.w - 0.1, A.n + 0.1, low]], SOFFIT), hull([[A.out, A.n2, thin], [A.out, s, thin], [A.w + 0.1, s, thin], [A.w + 0.1, A.n, thin], [A.w + 0.1, s, low], [A.w + 0.1, A.n, low]], SOFFIT),
    hull([[STAGE.e, A.s2, thin], [A.mid + 0.1, A.s2, thin], [A.mid + 0.1, A.s - 0.1, thin], [STAGE.e, A.s - 0.1, thin], [STAGE.e, A.s - 0.1, low], [A.mid + 0.1, A.s - 0.1, low]], SOFFIT),
    box(A.out, A.n2, A.mid, A.n + 0.1, thin, top, BAND), box(A.out, A.n + 0.1, A.w + 0.1, s, thin, top, BAND), box(STAGE.e, A.s - 0.1, A.mid, A.s2, thin, top, BAND),
    box(A.mid, A.n2 - 0.12, A.e + 0.12, A.n2 + 0.25, HALL - 0.05, top, EDGE), box(A.e - 0.25, A.n2 + 0.25, A.e + 0.12, A.s2 - 0.25, HALL - 0.05, top, EDGE), box(A.mid, A.s2 - 0.25, A.e + 0.12, A.s2 + 0.12, HALL - 0.05, top, EDGE),
    ...nearOnly([box(A.out - 0.03, A.n2 - 0.03, A.mid, A.n2, thin - 0.02, top - 0.02, EDGE), box(A.out - 0.03, A.n2, A.out, s, thin - 0.02, top - 0.02, EDGE)]),
    ...lift(),
  ];
}
function lift(): RoofPart[] {
  const L = LIFT, sides: readonly (readonly [UV, UV])[] = [[[L.e, L.n], [L.w, L.n]], [[L.w, L.n], [L.w, L.s]], [[L.e, L.s], [L.e, L.n]]];
  return [...sides.flatMap(([l, r], i) => skin(onWall(l, r), l[i ? 1 : 0], r[i ? 1 : 0], DECK - 0.5, L.top, '#8b857c', [], 0.07)), box(L.w - 0.12, L.n - 0.12, L.e + 0.12, L.n + 0.2, L.top - 0.02, L.top + 0.09, EDGE), box(L.w - 0.12, L.n + 0.2, L.w + 0.2, -8.5, L.top - 0.02, L.top + 0.09, EDGE), box(L.e - 0.2, L.n + 0.2, L.e + 0.12, -8.5, L.top - 0.02, L.top + 0.09, EDGE)];
}

const unit = (u: number, v: number, w: number, d: number, y: number, h: number, fans: readonly (readonly [number, number])[]): RoofPart[] => [
  box(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y - 0.3, y + h, UNIT),
  ...nearOnly(fans.map(([a, b]) => ({ type: 'crystal' as const, colour: GRILLE, corners: [y + h - 0.05, y + h + 0.04].flatMap((t) => range(8).map((i) => { const q = (i * Math.PI) / 4; return hull([[u + a + 0.36 * Math.cos(q), v + b + 0.36 * Math.sin(q), t]], GRILLE).corners[0]!; })) }))),
];
export function plant(): RoofPart[] {
  const wall = (u0: number, v0: number, u1: number, v1: number, y: number): RoofPart => box(u0 - 0.03, v0 - 0.03, u1 + 0.03, v1 + 0.03, WELL, y, '#aba398');
  return [
    ...[[-4.2, -1.4], [-0.1, -1.4], [4.6, -1.4]].flatMap(([u, v]) => unit(u!, v!, 2.5, 1.2, HALL, 1, [[-0.75, 0.1]])), box(7.2, -0.6, 8.1, 0.3, HALL - 0.2, HALL + 0.8, UNIT), box(7.1, -6.7, 8.3, -5.8, HALL - 0.2, HALL + 0.45, UNIT),
    ...[-3.7, -1.3, 1.2].flatMap((v) => unit(-15.3, v, 3.1, 1.25, WELL, 1.2, [[0.75, -0.25], [0.95, 0.3]])),
    ...unit(2.55, -12.1, 1.5, 2.6, DECK, 1, [[-0.35, 0.8], [0.35, 0.8]]), ...unit(11.05, -12.3, 1, 2.2, DECK, 1, [[0, 0.7]]),
    box(5.7, 9.5, 7.9, 12.3, WELL - 0.2, WELL + 1.75, UNIT), box(7.9, 9.7, 12, 12.1, WELL - 0.2, WELL + 1.4, '#dcdad4'),
    ...nearOnly([...range(3).flatMap((i) => range(2).map((j) => box(6.05 + j * 0.85, 9.75 + i * 0.85, 6.7 + j * 0.85, 10.4 + i * 0.85, WELL + 1.7, WELL + 1.79, GRILLE))), ...range(7).map((i) => box(8.3 + i * 0.52, 9.68, 8.34 + i * 0.52, 12.12, WELL, WELL + 1.43, '#a9a8a3')),
      ...([[-7.5, 2.5], [-2, 3.5], [12, 2], [14.5, -4], [11, -6.5], [3, 3]] as const).map(([u, v]) => box(u, v, u + 0.35, v + 0.35, HALL - 0.1, HALL + 0.25, '#6d6962'))]),
    box(-0.9, 12.1, 1, 13.6, 14.2, 14.62, '#9aa4a8'), box(-0.75, 12.25, 0.85, 13.45, 14.6, 14.68, '#56718a'), box(-2.1, 8.2, -1.6, 8.7, 14.2, 15.1, UNIT),
    wall(-11.55, -9.9, -11.15, 7.8, 12.27), wall(-11.15, -9.9, LIFT.w - 0.03, -9.5, 12.17), wall(-11.15, 7.4, STAGE.w - 0.03, 7.8, 12.17), wall(STAGE.e + 0.03, 7.6, AUD.e, 8, 12.27), wall(AUD.e - 0.4, AUD.s2 + 0.15, AUD.e, 7.6, 12.17),
    box(8.6, 6.4, 17.1, 7.2, 10.5, 11.6, '#a88f70'), box(-10.9, -9.3, -8.6, -8.6, 10.5, 11.7, '#a3917a'),
  ];
}

export function yard(): RoofPart[] {
  const w = EAST.e + 0.16, e = EAST.e + 2.78, n = 1.15, s = 8.3, h = 2.55, S = drawn([w, s], [e, s]), L = drawn([e, s], [e, n]), N = drawn([e, n], [w, n]), mid = (w + e) / 2;
  const post = (u: number, v: number, top = h + 0.12): RoofPart => box(u - 0.06, v - 0.06, u + 0.06, v + 0.06, 0, top, POST);
  const boards = (W: typeof S, a: number, b: number, y0: number, y1: number): RoofPart[] => { const lo = Math.min(a, b), hi = Math.max(a, b); return [bar(W, lo, hi, y0, y1, 0.02, BOARD, -0.03), lines([stretch(W, lo, hi, y0, y1, 0.02)], 'ribs', 0.21, 0.03, '#45494e')]; };
  const frame = (W: typeof S, a: number, b: number, y0: number, y1: number): RoofPart[] => { const lo = Math.min(a, b), hi = Math.max(a, b); return [bar(W, lo, hi, y1 - 0.08, y1, 0.05, POST), bar(W, lo, hi, y0, y0 + 0.08, 0.05, POST), bar(W, lo, lo + 0.08, y0, y1, 0.05, POST), bar(W, hi - 0.08, hi, y0, y1, 0.05, POST)]; };
  return [
    ...boards(S, w + 0.1, mid - 0.03, 0.12, h - 0.2), ...boards(S, mid + 0.03, e - 0.08, 0.12, h - 0.2), ...boards(L, s - 0.1, 4.7, 0.2, h - 0.12), ...boards(N, w + 0.05, e - 0.05, 0.3, h - 0.3),
    ...[[w, s], [e, s], [e, 6.5], [e, 4.7], [e, n], [w, n]].map(([u, v]) => post(u!, v!)), box(w, s - 0.04, e, s + 0.04, h - 0.1, h, POST), box(e - 0.04, n, e + 0.04, s, h - 0.1, h, POST), box(w, n - 0.04, e, n + 0.04, h - 0.1, h, POST),
    box(e + 0.03, 4.2, e + 0.16, 7.9, 0.95, 1.12, '#7d7c78'),
    box(w + 0.6, 1.9, e - 0.35, 4.6, 0.15, 1.35, '#a05f38'), box(w + 0.9, 2.4, e - 0.5, 3.9, 1.35, 2.1, '#b9bcba'),
    ...nearOnly([...frame(S, w + 0.1, mid - 0.02, 0.1, h - 0.18), ...frame(S, mid + 0.02, e - 0.08, 0.1, h - 0.18), bar(S, mid - 0.16, mid + 0.16, 1.1, 1.2, 0.09, '#8b8f92'), ...[7.6, 6.2, 4.5].map((v) => box(e + 0.03, v - 0.05, e + 0.13, v + 0.05, 0, 1, POST))]),
  ];
}
