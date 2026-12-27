import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { ANNEX, ARCADE, BED, EAST, GALLERY, HALL, HOUSE, TERRACE } from './innis-college-plan.ts';
import { bar, box, brick, BRICK, cap, glazier, hull, line, p3, pier, rail, range, skin, solid, type Line } from './innis-college-parts.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const RED = '#92462f', CORBEL = '#884831', COPING = '#d2d3ce', METAL = '#cfd2d0', SEAM = '#a4a9a8', WHITE = '#e6e6e0', FRAME = '#d9dad4';
const GLASS = '#36424a', BLIND = '#8f9691', PANEL = '#55585a', TILE = '#a8623f', TILELINE = '#8c4e33', CONCRETE = '#a8a49a', PAVING = '#8e6357', GRANITE = '#4c4b4a';
const HEDGE = '#3f5a2c', SOIL = '#54452f', SILVER = '#b4b9bb', UNIT = '#c4c7c5', BLACK = '#2b2c2d', STEEL = '#6a7074', WOOD = '#a98a60', SOFFIT = '#b8d4fa', PLAQUE = '#54302a';
const E = EAST, A = ARCADE;
const old = glazier(FRAME, GLASS, { bar: 0.08, blind: BLIND }), black = glazier(BLACK, GLASS);
const front = line([E.e, E.s], [E.e, E.n]), south = line([E.w, E.s], [E.e, E.s]), west = line([E.w, E.notch], [E.w, E.hall]);

const ROWS = [[2.1, 3.85], [5.48, 7.22], [8.74, 10.53]] as const, CORNERROWS = [[4.66, 7.22], [8.02, 10.53]] as const;
const COLUMNS = [[-2.11, -3.89], [-4.55, -6.35], [-7.81, -9.61], [-10.27, -12.04], [-13.53, -15.3], [-16, -17.8], [-19.24, -21.06], [-21.71, -23.51]] as const;
const PIERS = [[18.75, 18.2], [13.2, 12.21], [4.75, 3.9], [-0.86, -1.8], [-6.62, -7.54], [-12.32, -13.25], [-18.08, -18.96], [-23.85, -24.95], [-26.45, -27.25]] as const;
const RELIEF = 0.07;
const head = (L: Line, v0: number, v1: number, y: number, up = 0.29): RoofPart[] => [bar(L, v0, v1, y, y + up, 0.015, RED), ...range(3).map((i) => bar(L, v0, v1, y + up + i * 0.075, y + up + (i + 1) * 0.075, 0.025 + i * 0.02, i === 1 ? CORBEL : BRICK))];
const bay = (L: Line, v0: number, v1: number, bands: readonly (readonly [number, number])[]): RoofPart[] => bands.map(([y0, y1]) => brick(L, v0, v1, y0, y1, RELIEF));
const BANDS = [[4.36, 5.0], [7.74, 8.3], [11.02, E.brick]] as const;
const EASTFRONT: RoofPart[] = [
  ...PIERS.map(([v0, v1], i) => brick(front, v0, v1, i < 2 ? A.clear : 0, E.brick, RELIEF)),
  ...PIERS.slice(0, -1).flatMap(([, v], i) => bay(front, v, PIERS[i + 1]![0], i === 0 ? [[A.clear, 4.45], [7.55, 7.95], [11.02, E.brick]] : BANDS)),
  ...nearOnly(PIERS.slice(0, -1).flatMap(([, v], i) => (i === 0 ? [10.53] : i === 7 ? [] : [3.85, 7.22, 10.53]).flatMap((y) => head(front, v, PIERS[i + 1]![0], y, y > 10 ? 0.27 : 0.29)))),
];
for (const [i, [v0, v1]] of COLUMNS.entries()) for (const [n, [y0, y1]] of ROWS.entries()) if (!(n === 0 && i === 7)) old.win(front, v0, v1, y0, y1, [1, 1]);
old.win(front, 1.16, -0.58, ROWS[0][0], ROWS[0][1], [1, 1]);
for (const [y0, y1] of CORNERROWS) { old.win(front, 18.1, 13.28, y0, y1, [1, 1, 1, 1], { bars: [y0 + 0.5] }); old.win(south, 16.1, 20.12, y0, y1, [1, 1, 1], { bars: [y0 + 0.5] }); }
for (const [v0, v1] of [[-23.5, -21.7], [-21.05, -19.25], [-17.9, -16.1], [-15.45, -14.1]] as const) for (const [y0, y1] of ROWS.slice(1)) old.win(west, v0, v1, y0, y1, [1, 1]);

const SOUTHFRONT: RoofPart[] = [
  ...[[E.w, 11.03], [15.25, 16.06], [20.15, E.e + RELIEF]].map(([v0, v1]) => brick(south, v0!, v1!, A.clear, v0 === E.w ? E.eaves : E.brick, RELIEF)),
  ...bay(south, 16.06, 20.15, [[A.clear, 4.45], [7.55, 7.95], [11.02, E.brick]]), brick(south, 11.03, 15.25, A.clear, 4.45, RELIEF), brick(south, 13.3, 15.25, 11.02, E.brick, RELIEF),
];
const south1 = line([E.w, A.s], [A.e, A.s]), east1 = line([A.e, A.s], [A.e, A.end]), nook = line([E.e, A.ns], [A.nw, A.ns]), nookW = line([A.nw, A.ns], [A.nw, E.n]);
const GROUND: RoofPart[] = [
  pier(20.15, 17.75, E.e, E.s, 0, A.clear), pier(E.w, 17.9, 11.03, E.s, 0, A.clear), pier(15.25, 17.9, 16.06, E.s, 0, A.clear), pier(20.3, 12.21, E.e, 13.33, 0, A.clear), pier(20.3, 6.24, E.e, 7.0, 0, A.clear),
  pier(20.3, -24.95, E.e, -23.76, 0, A.clear), pier(20.2, E.n, E.e, -26.4, 0, A.clear), pier(A.nw, E.n, 18.4, -26.4, 0, A.clear),
  skin(south1, 0, A.clear, PANEL, 0.03), skin(east1, 0, A.clear, PANEL, 0.03),
  bar(nookW, E.n + 0.9, A.ns, 0, A.clear, 0.03, PANEL), bar(nook, A.nw, E.e, 0, A.clear, 0.03, PANEL),
  box(E.w + 0.02, A.s + 0.05, A.e, E.s - 0.05, A.clear - 0.05, A.clear + 0.02, SOFFIT), box(A.e - 0.05, A.end + 0.02, E.e - 0.05, E.s - 0.05, A.clear - 0.05, A.clear + 0.02, SOFFIT), box(A.nw + 0.02, E.n + 0.05, E.e - 0.05, A.ns, A.clear - 0.05, A.clear + 0.02, SOFFIT),
];
black.win(south1, 11.2, 18.9, 0.1, 3.5, [1, 1, 1, 1, 1], { t: 0.03, bars: [2.6] }); black.win(east1, 15.2, 13.4, 0.1, 3.5, [1], { t: 0.03, bars: [2.6] });
black.win(east1, 12.1, 7.1, 0.12, 3.6, [1, 1, 1, 1], { t: 0.03, bars: [2.75] });
old.win(east1, 6.35, 4.8, TERRACE.top, 3.6, [1, 1], { t: 0.03, bars: [2.75, 0.9] });
black.win(nookW, -24.6, -23.4, 0.05, 2.4, [1], { t: 0.03 });
const NAME = nearOnly([['INNIS', 6.06], ['COLLEGE', 5.54]].flatMap(([t, y]) => lettering(front.F, front.s(6.95), y as number, 0.38, t as string, WHITE, { bold: 0.15, t: 0.02, deep: 0.07 }))).concat(bar(front, 3.3, 2.5, 1.95, 2.8, 0.05, PLAQUE));

const SEAMS: CrystalPoint[][] = [];
const slope = (lo: number, y0: number, hi: number, y1: number, b0: number, b1: number, body: string): RoofPart[] => {
  const d = Math.sign(hi - lo), top: [number, number, number][] = [[lo - d * 0.12, b0 - 0.08, y0 + 0.06], [lo - d * 0.12, b1 + 0.08, y0 + 0.06], [hi, b1 + 0.08, y1], [hi, b0 - 0.08, y1]];
  const f = top.map(([a, b, y]) => p3(a, b, y)); SEAMS.push(d > 0 ? f : [...f].reverse());
  return [hull([[lo, b0, y0], [hi, b0, y0], [hi, b0, y1 - 0.12], [lo, b1, y0], [hi, b1, y0], [hi, b1, y1 - 0.12]], body), { ...hull([...top, ...top.map(([a, b, y]): [number, number, number] => [a, b, y - 0.16])], METAL) }];
};
const EASTROOF: RoofPart[] = [
  ...slope(E.w, E.eaves, E.slope, E.top, E.hall, E.s, BRICK), ...slope(E.w, E.eaves, E.slope, E.top, E.n, E.notch, BRICK),
  ...cap([[E.slope, E.s], [E.e, E.s], [E.e, E.n], [E.slope, E.n]], E.brick, E.top, COPING, 0.3, 0.12), ...cap([[E.slope, E.notch], [E.w, E.notch], [E.w, E.hall], [E.slope, E.hall]], E.brick, E.top, COPING, 0.3, 0.1),
  box(13.8, 13.9, 17.4, 18.0, 11.2, 13.55, UNIT), box(14.6, 15.9, 15.3, 16.6, 13.55, 15.1, WHITE), box(14.6, 17.0, 15.3, 17.7, 13.55, 15.1, WHITE),
  box(13.9, 5.0, 14.8, 12.6, 11.3, 12.9, SILVER), box(15.2, 4.6, 16.1, 11.4, 11.3, 12.4, SILVER), box(16.4, 6.0, 17.1, 12.2, 11.3, 12.1, SILVER), box(13.8, -7.0, 16.6, 3.9, 11.4, 13.95, UNIT), box(13.9, -15.6, 16.2, -7.4, 11.4, 13.4, UNIT),
  ...nearOnly(range(6).map((i) => box(16.6, -6.6 + i * 1.75, 16.65, -5.2 + i * 1.75, 11.7, 13.7, SEAM))), box(18.2, -23.4, 18.9, -22.7, 11.2, 12.1, SILVER),
  hull([[17.3, -0.8, 11.2], [20, -0.8, 11.2], [17.3, 12, 11.2], [20, 12, 11.2], [17.3, -0.8, 12.1], [17.3, 12, 12.1]], STEEL),
  ...rail([[E.e - 0.7, E.s - 0.7], [E.e - 0.7, E.n + 0.7], [E.slope + 0.4, E.n + 0.7]], E.brick, [0.75, 1.25], SILVER, 2.4),
];
const ANNEXTOP: RoofPart[] = [...cap([[E.w, ANNEX.s], [ANNEX.w, ANNEX.s], [ANNEX.w, ANNEX.n], [E.w, ANNEX.n]].reverse() as [number, number][], ANNEX.top, ANNEX.top + 0.3, COPING), box(6.1, -18.4, 9.8, ANNEX.s, ANNEX.top, ANNEX.top + 0.42, PANEL)];

const H = HALL, hall = line([H.w, H.s], [H.e, H.s]), inner = line([H.a0, H.back], [H.a1, H.back]);
const OPENINGS = [[H.a0, -5.3], [-4.34, 0.23], [1.37, H.a1]] as const;
for (const [v0, v1] of OPENINGS) black.win(inner, v0 + 0.03, v1 - 0.03, 0.55, 3.8, [1, 1, 1], { t: 0.07, bars: [2.95] });
const TILES = [[H.w + 0.1, 8.6], [H.e - 0.1, 8.6], [H.f1, 11.2], [H.f0, 11.2]] as const;
const MIDDLE: RoofPart[] = [
  pier(-5.3, H.back, -4.34, H.s, 0, H.clear), pier(0.23, H.back, 1.37, H.s, 0, H.clear), ...OPENINGS.map(([v0, v1]) => bar(inner, v0, v1, 0, 0.55, 0.22, WOOD)),
  ...nearOnly(OPENINGS.flatMap(([v0, v1]) => head(hall, v0, v1, H.clear + 0.02))), box(H.a0, H.back + 0.03, H.a1, H.s - 0.04, H.clear - 0.03, H.clear + 0.03, SOFFIT),
  ...slope(H.w, H.eaves, H.f0, 11.4, H.n, H.s, TILE), ...slope(H.e, H.eaves, H.f1, 11.4, H.n, H.s, TILE),
  solid(hall, TILES, -0.05, 0.04, TILE), bar(hall, H.w - 0.04, H.e + 0.04, 8.42, 8.6, 0.1, WHITE),
  ...cap([[H.f0, H.s], [H.f1, H.s]], 11.2, 11.45, COPING, 0.3, 0.12), ...cap([[H.f1, H.n], [H.f0, H.n]], 11.2, 11.45, COPING, 0.3, 0.1),
  box(-3.2, 1.0, -0.8, 12.5, 11.2, 13.1, UNIT), box(-6.4, 14.4, 1.8, 15.2, 11.4, 12.15, SILVER), box(-6.4, 6.0, -5.7, 15.2, 11.4, 12.1, SILVER), box(1.1, 12.0, 1.8, 14.4, 11.4, 12.1, SILVER), box(-3.4, -3.2, -0.9, -0.4, 11.2, 12.6, PANEL),
  ...rail([[H.f0 + 0.5, H.s - 0.6], [H.f0 + 0.5, H.n + 0.5]], 11.2, [0.6, 1.1], SILVER, 2.4), ...rail([[H.f1 - 0.4, H.s - 0.6], [H.f1 - 0.4, H.n + 0.5]], 11.2, [0.6, 1.1], SILVER, 2.4),
];
const TILEFACE: CrystalPoint[][] = [TILES.map(([v, y]) => hall.F.at3(hall.s(v), 0.04, y))];
const GRIDS: CrystalPoint[][] = [];
const gallery = (a0: number, a1: number): RoofPart[] => {
  const g = line([a0, GALLERY.s], [a1, GALLERY.s]), v = line([a0, GALLERY.out], [a1, GALLERY.out]), m = (a0 + a1) / 2, n = H.n + 0.05, s = GALLERY.s + 0.1, y0 = GALLERY.eaves, y1 = GALLERY.ridge;
  black.win(g, a0 + 0.05, a1 - 0.05, GALLERY.lobby + 0.05, y0 - 0.05, [1, 1.3, 1.3, 1], { bars: [5.15] });
  black.win(v, a0 + 0.05, a1 - 0.05, 0.04, 2.95, [1.1, 0.9, 0.9, 1.1], { bars: [2.3] });
  const w = [p3(a0, s, y0), p3(m, s, y1), p3(m, n, y1), p3(a0, n, y0)], e = [p3(a1, n, y0), p3(m, n, y1), p3(m, s, y1), p3(a1, s, y0)], span = Math.hypot((a1 - a0) / 2, y1 - y0);
  GRIDS.push([...w].reverse(), [...e].reverse());
  const mid = (u: number): [number, number] => [(u + m) / 2, (y0 + y1) / 2];
  return [
    { ...hull([[a0, s, y0], [a1, s, y0], [m, s, y1], [a0, n, y0], [a1, n, y0], [m, n, y1]], STEEL), glass: '#5b7078', bands: [a0, a1].map((u) => ({ from: p3(mid(u)[0], n + 0.1, mid(u)[1]), to: p3(mid(u)[0], s - 0.1, mid(u)[1]), width: span - 0.12 })) },
    bar(g, a0, a1, y0 - 0.12, y0 + 0.06, 0.12, BLACK), skin(v, 2.95, GALLERY.lobby + 0.04, BLACK, 0.08), ...nearOnly([0.92, 1.08].map((k) => bar(v, m + (k - 1) * 1.2 - 0.02, m + (k - 1) * 1.2 + 0.02, 0.9, 1.4, 0.13, SILVER, 0.03))),
  ];
};
const side = line([E.w, GALLERY.out], [E.w, GALLERY.s]);
black.win(side, GALLERY.out - 0.05, GALLERY.s + 0.05, 0.04, 2.95, [1, 1], { t: 0.04, bars: [2.3] });
const GALLERIES: RoofPart[] = [skin(side, 0, GALLERY.lobby, BLACK, 0.03), ...gallery(HOUSE.e, H.w), ...gallery(H.e, E.w),
  ...nearOnly(lettering(line([HOUSE.e, GALLERY.out], [H.w, GALLERY.out]).F, 1.05, GALLERY.lobby + 0.05, 0.42, 'INNIS', '#a07b58', { bold: 0.17, t: -0.02, deep: 0.07 }))];

const T = TERRACE, riser = T.top / T.risers;
const FRONTGARDEN: RoofPart[] = [
  ...range(T.risers).map((i) => { const d = (T.risers - 1 - i) * T.tread; return box(E.e - 0.02, T.n, T.e + d, T.s + d, 0, +((i + 1) * riser).toFixed(3), i === T.risers - 1 ? PAVING : CONCRETE); }),
  box(A.e, A.end, E.e, 6.4, 0, T.top, PAVING), ...cap([[E.e, T.s], [T.e, T.s], [T.e, T.n]], T.top - riser, T.top + 0.012, CONCRETE, 0.3, 0.004),
  ...rail([[22.7, T.s - 0.1], [22.7, T.s - 0.9]], T.top, [0.95], BLACK, 1),
  hull([[22.68, T.s - 0.1, T.top + 0.95], [22.72, T.s - 0.1, T.top + 0.95], [22.68, T.s + 0.98, 0.95], [22.72, T.s + 0.98, 0.95], [22.68, T.s - 0.1, T.top + 0.9], [22.72, T.s - 0.1, T.top + 0.9], [22.68, T.s + 0.98, 0.9], [22.72, T.s + 0.98, 0.9]], BLACK), box(22.68, T.s + 0.94, 22.72, T.s + 0.98, 0, 0.93, BLACK),
  ...cap([[E.e, BED.s], [BED.e, BED.s], [BED.e, BED.n], [E.e, BED.n]], 0, 0.72, CONCRETE, 0.25, 0), box(E.e, BED.n + 0.2, BED.e - 0.2, BED.s - 0.2, 0, 0.62, SOIL), box(E.e + 0.35, BED.n + 0.5, BED.e - 0.75, BED.s - 0.6, 0.6, 1.45, HEDGE),
  ...nearOnly(range(17).map((i) => { const b = BED.n + 0.9 + i * 1.15, r = 0.45 + 0.09 * ((i * 7) % 4); return hull([[21.7, b - r, 1.4], [22.9, b - r, 1.4], [22.9, b + r, 1.4], [21.7, b + r, 1.4], [22.0, b - r / 2, 1.62], [22.6, b + r / 2, 1.6 + 0.03 * (i % 3)]], i % 2 ? '#48642f' : HEDGE); })),
];
const SIGN: RoofPart[] = [box(9.0, -30.0, 21.7, -29.3, 0, 0.55, GRANITE), ...nearOnly(lettering(line([21.7, -30.0], [9.0, -30.0], true).F, 0.7, 0.13, 0.3, 'INNIS COLLEGE', '#d8d8d2', { bold: 0.16, t: 0, deep: 0.03 }))];

export const COLLEGE: RoofPart[] = [...EASTFRONT, ...SOUTHFRONT, ...GROUND, ...NAME, ...EASTROOF, ...ANNEXTOP, ...MIDDLE, ...GALLERIES, ...FRONTGARDEN, ...SIGN, ...old.parts(), ...black.parts(),
  { type: 'scoreLines', faces: SEAMS, dir: 'ribs', pitch: 0.42, width: 0.04, out: 0.02, colour: SEAM }, { type: 'scoreLines', faces: GRIDS, dir: 'ribs', pitch: 0.75, width: 0.07, out: 0.06, colour: FRAME },
  { type: 'scoreLines', faces: GRIDS, dir: 'courses', pitch: 0.55, width: 0.05, out: 0.06, colour: FRAME }, { type: 'scoreLines', faces: TILEFACE, dir: 'courses', pitch: 0.3, width: 0.02, out: 0.01, colour: TILELINE },
  { type: 'scoreLines', faces: TILEFACE, dir: 'ribs', pitch: 0.45, width: 0.015, out: 0.01, colour: TILELINE }];
