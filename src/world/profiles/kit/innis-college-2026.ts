import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { CORNER, COURT, EAST, FORECOURT, GLASSBAY, HALL, HOUSE, JOINT, LINK, PENT, WING } from './innis-college-plan.ts';
import { bar, box, cap, glazier, hull, line, quad, rail, range, ring, skin, type Line } from './innis-college-parts.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';

export const WINGBRICK = '#87443a';
const TERRA = '#94493a', TERRADARK = '#5b2b23', BLACK = '#26282a', SLAT = '#3c4043', GLASS = '#3b4a52', CLEAR = '#4a5d66', SPANDREL = '#9aa0a1', ALU = '#bfc3c5', ALUJOINT = '#8f9497', COPING = '#a9adae', CONCRETE = '#a9a59b', DARKBED = '#2f3132', SOIL = '#4a3f2e', GRASS = '#6f7f45', DOOR = '#2e3133', BRONZE = '#a07b58';
const W = WING, G = W.belt, black = glazier(BLACK, GLASS, { deep: 0.08 }), LINES: RoofPart[] = [];
const lane = line([W.w, W.n], [W.w, W.s]), north = line([W.e, W.n], [W.w, W.n]), court = line([COURT.e, HALL.n], [COURT.e, COURT.n]), courtN = line([COURT.e, COURT.n], [PENT.e, COURT.n]), link = line([LINK.e, LINK.n], [COURT.e, LINK.n]);
const SCREENS: Record<string, CrystalPoint[][]> = { terra: [], slat: [], bars: [], joints: [] };

const screen = (L: Line, v0: number, v1: number, y0: number, y1: number, out: number): RoofPart => { SCREENS.terra!.push(quad(L, v0, v1, y0, y1, out)); return bar(L, v0, v1, y0, y1, out, TERRA, -0.02); };
const slatted = (L: Line, v0: number, v1: number, y0: number, y1: number, out: number): RoofPart => { SCREENS.slat!.push(quad(L, v0, v1, y0, y1, out)); return bar(L, v0, v1, y0, y1, out, BLACK, -0.05); };
const slats = (L: Line, v0: number, v1: number, y0: number, y1: number, pitch: number, out = 0.14): RoofPart[] => nearOnly(range(Math.round((y1 - y0) / pitch)).map((i) => bar(L, v0, v1, y0 + i * pitch, y0 + i * pitch + 0.09, out, TERRA, out - 0.06)));

const TALL = [[-26.75, -24.55], [-21.4, -19.25], [-16.15, -14.05], [-10.95, -8.9]] as const;
black.win(lane, -32.0, -31.1, G + 0.12, W.top - 0.25, [1], { bars: [6.2, 8.6, 10.6] });
for (const [v0, v1] of TALL) black.win(lane, v0, v1, 4.25, 10.65, [1, 2.4], { bars: [5.2, 7.0, 7.85] });
const SHOP = [-28.8, -13.8] as const;
for (const i of range(4)) { const w = (SHOP[1] - SHOP[0]) / 4; black.win(lane, SHOP[0] + i * w, SHOP[0] + (i + 1) * w, 0.6, 3.25, [1, 1]); }
black.win(north, -15.75, -13.95, G + 0.15, 12.2, [1, 1], { bars: [7.2, 9.9] }); black.win(north, -15.75, -13.95, 0.1, 3.2, [1, 1]);
const JOINTW = line([JOINT.w, W.s], [JOINT.w, HOUSE.n]);
black.win(JOINTW, W.s + 0.1, HOUSE.n - 0.3, G + 0.05, JOINT.top - 0.35, [1, 1], { bars: [4.6, 7.2, 9.6] }); black.win(JOINTW, W.s + 0.5, HOUSE.n - 0.6, 0.05, 2.6, [1, 1]);
const STREETSIDE: RoofPart[] = [
  ...TALL.flatMap(([v0, v1]) => [bar(lane, v0 + 0.06, v1 - 0.06, 4.3, 5.18, 0.045, SPANDREL), bar(lane, v0 + 0.06, v1 - 0.06, 7.03, 7.82, 0.045, SPANDREL), ...slats(lane, v0, v1, 9.55, 10.65, 0.2), ...slats(lane, v0, v1, 6.75, 7.75, 0.2)]),
  ...cap([[W.e, W.n], [W.w, W.n], [W.w, W.s]], G - 0.09, G + 0.05, BLACK, 0.02, 0.06), ...cap([[W.e, W.n], [W.w, W.n], [W.w, W.s], [PENT.w, W.s]], W.top, W.top + 0.2, COPING, 0.35, 0.08),
  bar(lane, SHOP[0] - 0.1, SHOP[1] + 0.1, 3.22, 3.4, 0.42, BLACK), bar(lane, SHOP[0], SHOP[1], 0, 0.5, 0.42, CONCRETE), bar(lane, -9.45, -7.85, 0.03, 2.5, 0.05, DOOR),
  ...nearOnly([bar(lane, W.n, SHOP[0], 0, 0.22, 0.03, CONCRETE), bar(lane, SHOP[1], W.s, 0, 0.22, 0.03, CONCRETE), bar(lane, -8.05, -7.98, 1.0, 1.2, 0.11, ALU)]),
  skin(JOINTW, 0, JOINT.top, SLAT, 0.02), ...cap([[JOINT.w, W.s], [JOINT.w, HOUSE.n]], JOINT.top, JOINT.top + 0.2, BLACK, 0.3, 0.06),
  bar(north, -15.84, -13.9, 0, W.top, 0.02, SLAT), ...slats(north, -15.8, -13.9, G + 0.2, 12.2, 0.34),
  box(W.w + 0.1, W.n - 1.35, -16.2, W.n, 0, 0.35, DARKBED), box(W.w + 0.22, W.n - 1.23, -16.32, W.n, 0.3, 0.38, SOIL),
  ...nearOnly(range(11).flatMap((k) => { const a = W.w + 0.85 + k * 0.87, b = W.n - 0.65 + 0.12 * (((k * 5) % 3) - 1); return range(9).map((i) => { const q = i * 0.7 + k, r = 0.28 + 0.1 * (i % 3), x = a + Math.cos(q) * r, z = b + Math.sin(q) * r, y = 0.95 + 0.14 * ((i * 4 + k) % 3), u = -Math.sin(q) * 0.06, v = Math.cos(q) * 0.06;
    return hull([[a + u, b + v, 0.36], [a - u, b - v, 0.36], [(a + x) / 2 + u * 1.6, (b + z) / 2 + v * 1.6, y * 0.85], [(a + x) / 2 - u * 1.6, (b + z) / 2 - v * 1.6, y * 0.85], [x, z, y], [(a + x) / 2, (b + z) / 2, y * 0.8]], (i + k) % 2 ? GRASS : '#7d8a4e'); }); })),
];

const pw = [line([PENT.w, PENT.s], [PENT.e, PENT.s]), line([PENT.e, PENT.s], [PENT.e, PENT.n]), line([PENT.e, PENT.n], [PENT.w, PENT.n]), line([PENT.w, PENT.n], [PENT.w, PENT.s])];
const PENTHOUSE: RoofPart[] = [
  ...pw.flatMap((L) => { SCREENS.slat!.push([L.F.at3(0, 0.03, W.top), L.F.at3(L.F.length, 0.03, W.top), L.F.at3(L.F.length, 0.03, PENT.louvre), L.F.at3(0, 0.03, PENT.louvre)]); SCREENS.joints!.push([L.F.at3(-PENT.over, PENT.over, PENT.louvre), L.F.at3(L.F.length + PENT.over, PENT.over, PENT.louvre), L.F.at3(L.F.length + PENT.over, PENT.over, PENT.top), L.F.at3(-PENT.over, PENT.over, PENT.top)]); return [skin(L, HOUSE.eaves, PENT.louvre + 0.05, BLACK, 0.03), skin(L, PENT.louvre, PENT.top + 0.05, ALU, PENT.over)]; }),
  ...cap(ring(PENT.w, PENT.n, PENT.e, PENT.s), PENT.louvre - 0.03, PENT.louvre, '#b8d4fa', 0.02, PENT.over),
  ...cap(ring(PENT.w, PENT.n, PENT.e, PENT.s), PENT.top + 0.02, PENT.top + 0.14, COPING, 0.3, PENT.over + 0.05),
];

const RIBBON = [[5.2, 7.05], [8.45, 10.35]] as const, OUT = 0.25, A0 = LINK.n - 0.02, A1 = COURT.n;
const TOPS = { court: COURT.top, link: LINK.top } as const;
const louvred = (L: Line, v0: number, v1: number, top: number, ends: readonly [number, number]): RoofPart[] => {
  const d = Math.sign(v1 - v0), rooms = Math.round(Math.abs(v1 - v0) / 5.8), a = v0 + d * 0.1, w = (v1 - v0 - d * 0.2) / rooms, lights = [1, 1, 1, 1];
  for (const i of range(rooms)) {
    for (const [y0, y1] of RIBBON) black.win(L, a + i * w, a + (i + 1) * w, y0, y1, lights, { t: 0.03 });
    black.win(L, a + i * w, a + (i + 1) * w, 0.12, 3.35, lights, { t: 0.03, bars: [0.6] });
  }
  const sheets: [number, number][] = [[G + 0.05, RIBBON[0][0]], [RIBBON[0][1], RIBBON[1][0]], ...(top > 14 ? [[RIBBON[1][1], 13.75], [14.4, top]] as [number, number][] : [[RIBBON[1][1], top]] as [number, number][])];
  return [skin(L, 0, top, BLACK, 0.02), ...sheets.map(([y0, y1]) => screen(L, v0, v1, y0, y1, OUT)), ...(top > 14 ? [slatted(L, v0 + d * 1.2, v1 - d * 0.6, 13.75, 14.4, 0.12), screen(L, v0, v0 + d * 1.2, 13.75, 14.4, OUT), screen(L, v1 - d * 0.6, v1, 13.75, 14.4, OUT)] : []),
    ...RIBBON.flatMap(([y0, y1]) => [...(ends[0] ? slats(L, v0, v0 + d * ends[0], y0 + 0.05, y1, 0.2, OUT) : []), ...(ends[1] ? slats(L, v1 - d * ends[1], v1, y0 + 0.05, y1, 0.2, OUT) : [])]),
    ...nearOnly(range(Math.round(Math.abs(v1 - v0) / 2.05) + 1).map((i, _, all) => { const v = v0 + ((v1 - v0) * i) / (all.length - 1); return bar(L, v - 0.02, v + 0.02, G + 0.05, top, OUT + 0.02, TERRADARK, OUT - 0.02); }))];
};
const stair = line([PENT.e, COURT.s], [COURT.e, COURT.s]);
black.win(stair, -13.75, -10.55, 8.95, 15.9, [1, 1, 1, 1], { t: 0.03, bars: [11.4, 12.3], glass: CLEAR });
const linkEast = line([COURT.e, COURT.s], [COURT.e, LINK.n]);
black.win(linkEast, -7.5, -13.4, LINK.top + 0.1, 15.6, [1, 1, 1, 1], { t: 0.03, bars: [14.2], glass: CLEAR });
const COURTSIDE: RoofPart[] = [
  ...louvred(court, A0, A1, TOPS.court, [0, 1.5]), ...louvred(link, LINK.e, COURT.e + OUT, TOPS.link, [1.0, 0]), skin(linkEast, LINK.top, COURT.top, SLAT, 0.02), skin(stair, 8.4, COURT.top, SLAT, 0.02),
  bar(courtN, COURT.e + OUT, COURT.e - 0.35, G, COURT.top, 0.3, TERRA), skin(courtN, 0, GLASSBAY.top, SLAT, 0.02), slatted(courtN, COURT.e - 0.35, PENT.e, GLASSBAY.top, COURT.top, 0.06),
  ...cap(ring(PENT.e, COURT.n, COURT.e, COURT.s), COURT.top, COURT.top + 0.2, COPING, 0.35, 0.1),
  box(-13.6, -14.6, -10.6, -7.7, COURT.top, 19.4, BLACK), ...rail([[-10.2, -29.2], [-10.2, -15.2]], COURT.top, [0.6, 1.1], ALU, 2.2),
];
for (const L of [line([-13.6, -7.7], [-10.6, -7.7], true), line([-10.6, -7.7], [-10.6, -14.6], true), line([-10.6, -14.6], [-13.6, -14.6], true)]) SCREENS.slat!.push([L.F.at3(0, 0, COURT.top + 0.2), L.F.at3(L.F.length, 0, COURT.top + 0.2), L.F.at3(L.F.length, 0, 19.35), L.F.at3(0, 0, 19.35)]);

const B = GLASSBAY, bayN = line([B.e, B.n], [B.w, B.n]), bayE = line([B.e, COURT.n], [B.e, B.n]), bayW = line([B.w, B.n], [B.w, COURT.n]);
for (const [L, v0, v1, lights] of [[bayN, B.e, B.w, [1, 1]], [bayE, COURT.n, B.n, [1, 1]], [bayW, B.n, COURT.n, [1, 1]]] as const) { const d = Math.sign(v1 - v0) * 0.04; black.win(L, v0 + d, v1 - d, B.clear + 0.35, 7.35, lights, { glass: CLEAR }); black.win(L, v0 + d, v1 - d, 7.75, 11.2, lights, { glass: CLEAR }); black.win(L, v0 + d, v1 - d, 11.2, B.top - 0.05, lights, { glass: CLEAR }); }
black.win(courtN, B.e - 0.1, B.w, 0.05, 3.3, [1, 1, 1], { t: 0.02, bars: [2.4] });
const BAYPARTS: RoofPart[] = [box(FORECOURT.w - 0.03, FORECOURT.n - 0.03, FORECOURT.e + 0.03, COURT.n, 0, FORECOURT.top + 0.02, '#7d7c7a'), ...cap(ring(B.w, B.n, B.e, COURT.n), B.clear - 0.05, B.clear + 0.35, BLACK, 0.3, 0.05), ...cap(ring(B.w, B.n, B.e, COURT.n), 7.35, 7.75, BLACK, 0.3, 0.04), ...cap(ring(B.w, B.n, B.e, COURT.n), B.top - 0.05, B.top + 0.15, BLACK, 0.3, 0.06), box(B.w + 0.05, B.n + 0.05, B.e - 0.05, COURT.n - 0.02, B.clear - 0.06, B.clear + 0.02, '#b8d4fa'),
  box(B.e - 0.22, B.n + 0.1, B.e - 0.06, B.n + 0.26, 0, B.clear, BLACK), ...nearOnly(lettering(bayN.F, 0.25, B.clear + 0.03, 0.26, 'INNIS', BRONZE, { bold: 0.17, t: 0.05, deep: 0.05 }))];

const corner = line([EAST.w, CORNER.n], [LINK.e, CORNER.n]), cornerW = line([LINK.e, CORNER.n], [LINK.e, LINK.n]);
black.win(corner, EAST.w - 0.1, LINK.e + 0.1, 4.55, 7.3, [1, 1, 1, 1], { bars: [6.6], glass: CLEAR }); black.win(corner, EAST.w - 0.1, LINK.e + 0.1, 7.6, CORNER.top - 0.05, [1, 1, 1, 1], { bars: [10.2], glass: CLEAR });
const guard = line([LINK.e, LINK.n + 0.3], [COURT.e, LINK.n + 0.3], true), back = line([COURT.e, HALL.n - 0.35], [LINK.e, HALL.n - 0.35], true), backN = line([LINK.e, HALL.n - 0.45], [COURT.e, HALL.n - 0.45], true);
const CORNERS: RoofPart[] = [
  bar(corner, EAST.w, LINK.e, 7.3, 7.6, 0.06, BLACK), bar(corner, EAST.w, LINK.e, 4.1, 4.55, 0.06, BLACK), skin(cornerW, 0, CORNER.top, BLACK, 0.03), ...cap([[EAST.w, CORNER.n], [LINK.e, CORNER.n], [LINK.e, HALL.n], [EAST.w, HALL.n]], CORNER.top, CORNER.top + 0.2, BLACK, 0.3, 0.08),
  ...cap([[LINK.e, LINK.n], [COURT.e, LINK.n]], LINK.top, LINK.top + 0.12, COPING, 0.3, OUT + 0.03), box(COURT.e, HALL.n - 0.45, LINK.e, HALL.n - 0.35, LINK.top, 13.5, BLACK), ...rail([[LINK.e, LINK.n + 0.3], [COURT.e, LINK.n + 0.3]], LINK.top, [1.1], ALU, 1.5),
  bar(guard, LINK.e, COURT.e, LINK.top + 0.1, LINK.top + 1.05, 0.0, '#8fa3a8', -0.02),
];
for (const L of [back, backN]) SCREENS.slat!.push([L.F.at3(0, 0, LINK.top + 0.2), L.F.at3(L.F.length, 0, LINK.top + 0.2), L.F.at3(L.F.length, 0, 13.45), L.F.at3(0, 0, 13.45)]);

LINES.push({ type: 'scoreLines', faces: SCREENS.terra!, dir: 'courses', pitch: 0.2, width: 0.07, out: 0.012, colour: TERRADARK }, { type: 'scoreLines', faces: SCREENS.slat!, dir: 'courses', pitch: 0.2, width: 0.07, out: 0.012, colour: '#4d5255' },
  { type: 'scoreLines', faces: SCREENS.joints!, dir: 'ribs', pitch: 1.35, width: 0.04, out: 0.012, colour: ALUJOINT });
export const RENEWAL: RoofPart[] = [...STREETSIDE, ...PENTHOUSE, ...COURTSIDE, ...BAYPARTS, ...CORNERS, ...black.parts(), ...LINES];
