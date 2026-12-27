import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { BAY, DOOR, HOUSE, PORCH, STAIR, TOWER, type AB } from './innis-college-plan.ts';
import { bar, box, brick, cap, glazier, hull, line, p3, rail, range, skin, solid, type Line } from './innis-college-parts.ts';
import { nearOnly } from './near-only.ts';
import { ringStones } from './stonework.ts';

export const HOUSEBRICK = '#8f4632';
const STRING = '#7d3b2a', TIMBER = '#3d4042', TRIM = '#4a4e50', SASH = '#b7a78f', GLASS = '#333c41', STONE = '#857b70', STONEJOINT = '#6d655c', SLATE = '#56595b', SLATELINE = '#45484a', STEP = '#9d978b', IRON = '#26282a', DARKDOOR = '#2c2826', CEILING = '#b8d4fa', SILVER = '#b2b7b9', CAPSTONE = '#c9c3b6';
const H = HOUSE, g = glazier(SASH, GLASS, { bar: 0.075, deep: 0.08 }), dark = glazier(TIMBER, GLASS, { bar: 0.07, deep: 0.08 });
const tower = line([TOWER.a0, TOWER.b], [TOWER.a1, TOWER.b]), towerE = line([TOWER.a1, TOWER.b], [TOWER.a1, H.s]), entry = line([H.w, H.s], [H.e, H.s]), front = line([BAY.a0, BAY.b], [H.e, BAY.b]), bayW = line([BAY.a0, H.s], [BAY.a0, BAY.b]), lane = line([H.w, H.n], [H.w, H.s]);

const foot = (L: Line, v0: number, v1: number, y = 1.4): RoofPart[] => [brick(L, v0, v1, 0, y, 0.07, STONE, 'rough-stone', STONEJOINT), bar(L, v0, v1, y, y + 0.1, 0.09, CAPSTONE)];
const sash = (L: Line, v0: number, v1: number, y0: number, y1: number, o: { rise?: number; lights?: readonly number[]; t?: number } = {}): RoofPart[] => {
  const { rise = 0, lights = [1], t = 0 } = o, m = (v0 + v1) / 2, w = Math.abs(v1 - v0);
  g.win(L, v0, v1, y0, y1, lights, { t, bars: [y0 + (y1 - y0) * 0.52] });
  return [...nearOnly([bar(L, Math.min(v0, v1) - 0.08, Math.max(v0, v1) + 0.08, y0 - 0.14, y0, t + 0.1, CAPSTONE)]), ...(rise ? nearOnly([...ringStones(L.F, L.s(m), w, y1, STRING, { deep: 0.3, out: t + 0.05, rise, k: 6 }), solid(L, [[v0, y1], [v1, y1], [m + w * 0.25, y1 + rise * 0.86], [m, y1 + rise], [m - w * 0.25, y1 + rise * 0.86]].map(([v, y]) => [v!, y!] as const), -0.05, t + 0.03, GLASS)]) : [])];
};
const string = (L: Line, v0: number, v1: number, y: number): RoofPart => bar(L, v0, v1, y, y + 0.12, 0.05, STRING);

const TOWERPARTS: RoofPart[] = [
  ...foot(tower, TOWER.a0 - 0.07, TOWER.a1 + 0.07), ...sash(tower, -23.85, -22.25, 2.45, 4.75, { rise: 0.45, lights: [1, 1] }), ...sash(tower, -23.72, -22.38, 6.2, 8.1, { rise: 0.32 }), ...sash(tower, -23.8, -22.3, 9.0, 10.25, { lights: [1, 1] }),
  ...[5.45, 8.75].map((y) => skin(tower, y, y + 0.12, STRING, 0.05)), skin(towerE, 0, 1.4, STONE, 0.05),
  box(TOWER.a0 - 0.5, TOWER.back - 0.3, TOWER.a1 + 0.5, TOWER.b + 0.5, 10.7, 10.95, TIMBER), hull([[TOWER.a0 - 0.55, TOWER.back - 0.3, 10.95], [TOWER.a1 + 0.55, TOWER.back - 0.3, 10.95], [TOWER.a0 - 0.55, TOWER.b + 0.55, 10.95], [TOWER.a1 + 0.55, TOWER.b + 0.55, 10.95], [TOWER.a0 + 0.9, TOWER.b - 0.9, 11.3], [TOWER.a1 - 0.9, TOWER.b - 0.9, 11.3], [TOWER.a0 + 0.9, TOWER.back + 0.6, 11.3], [TOWER.a1 - 0.9, TOWER.back + 0.6, 11.3]], SLATE),
];

const m = (DOOR.a0 + DOOR.a1) / 2, half = (DOOR.a1 - DOOR.a0) / 2, SPRING = DOOR.clear - half - 0.02, back = line([DOOR.a0, DOOR.back], [DOOR.a1, DOOR.back]);
const arch = (q: number): readonly [number, number] => [m - half * Math.cos(q), SPRING + half * Math.sin(q)];
const riser = DOOR.floor / STAIR.risers;
const ENTRY: RoofPart[] = [
  ...range(8).map((i) => { const p = arch((Math.PI * i) / 8), q = arch((Math.PI * (i + 1)) / 8); return solid(entry, [p, q, [q[0], DOOR.clear + 0.02], [p[0], DOOR.clear + 0.02]], -0.45, 0, HOUSEBRICK); }),
  ...ringStones(entry.F, entry.s(m), 2 * half, SPRING, STRING, { deep: 0.32, out: 0.07, k: 9 }),
  box(DOOR.a0, DOOR.back, DOOR.a1, H.s, 0, DOOR.floor, STEP), bar(back, m - 0.5, m + 0.5, DOOR.floor, 3.55, 0.06, DARKDOOR), ...nearOnly([bar(back, m - 0.62, m + 0.62, 3.55, 3.65, 0.1, SASH), bar(back, m - 0.62, m - 0.5, DOOR.floor, 4.2, 0.1, SASH), bar(back, m + 0.5, m + 0.62, DOOR.floor, 4.2, 0.1, SASH)]),
  ...sash(entry, -20.6, -19.35, 5.95, 7.7, { t: 0.05 }), bar(entry, TOWER.a1, BAY.a0, 5.45, 5.57, 0.05, STRING), brick(entry, TOWER.a1, DOOR.a0 - 0.02, 0, 1.4, 0.05, STONE, 'rough-stone', STONEJOINT), brick(entry, DOOR.a1 + 0.02, BAY.a0, 0, 1.4, 0.05, STONE, 'rough-stone', STONEJOINT),
  ...range(STAIR.risers).map((i) => box(STAIR.a0, H.s, STAIR.a1, STAIR.edge + (STAIR.risers - 1 - i) * STAIR.tread, 0, +((i + 1) * riser).toFixed(3), STEP)),
  ...[STAIR.a0 + 0.06, STAIR.a1 - 0.06].flatMap((a): RoofPart[] => { const e = STAIR.edge, f = e + (STAIR.risers - 1) * STAIR.tread; return [
    ...rail([[a, H.s + 0.75], [a, e - 0.05]], DOOR.floor, [0.12, 0.92], IRON, 0.4, 0.016),
    ...nearOnly([0.9, 0.12].map((v) => hull([-0.018, 0.018].flatMap((d): [number, number, number][] => [[a + d, e - 0.05, DOOR.floor + v], [a + d, e - 0.05, DOOR.floor + v + 0.035], [a + d, f - 0.05, riser + v], [a + d, f - 0.05, riser + v + 0.035]]), IRON))),
    ...nearOnly(range(STAIR.risers - 1).map((i) => { const b = e + (i + 0.6) * STAIR.tread, y = DOOR.floor - (i + 1) * riser; return box(a - 0.012, b - 0.012, a + 0.012, b + 0.012, y, y + 0.98, IRON); }))]; }),
];

const O = { y0: 5.0, y1: 7.75, b: 20.4 } as const, canted = (a: number, d = 0): AB[] => [[-18.1 - d, a], [-17.45 - d, O.b + d], [-15.45 + d, O.b + d], [-14.8 + d, a]];
const oriel = canted(BAY.b), oF = line(oriel[1]!, oriel[2]!, true), oW = line(oriel[0]!, oriel[1]!, true), oE = line(oriel[2]!, oriel[3]!, true);
g.win(oF, -17.05, -15.85, 5.55, 7.45, [1], { bars: [6.55] });
for (const L of [oW, oE]) g.win(L, 0.2, L.F.length - 0.2, 5.55, 7.45, [1], { bars: [6.55] });
const R = BAY, EAVE = 8.55, RUN = 2.92, gable = (y: number): number => (R.apex - y) * (RUN / (R.apex - EAVE));
const rake = (d: number): RoofPart => { const e = R.ridge + d * RUN; return hull([[R.ridge, 20.2, R.apex], [e, 20.2, EAVE], [R.ridge, 20.2, R.apex - 0.24], [e, 20.2, EAVE - 0.2], [R.ridge, 13.4, R.apex], [e, 13.4, EAVE], [R.ridge, 13.4, R.apex - 0.24], [e, 13.4, EAVE - 0.2]], SLATE); };
const GABLE: RoofPart[] = [
  ...foot(front, BAY.a0 - 0.07, H.e + 0.07, 1.75), brick(bayW, H.s, BAY.b, 0, 1.75, 0.05, STONE, 'rough-stone', STONEJOINT), bar(front, -16.55, -15.55, 0.05, 1.55, 0.09, TRIM),
  ...sash(front, -18.1, -16.85, 2.25, 4.45), ...sash(front, -16.35, -15.1, 2.25, 4.45), bar(front, BAY.a0, H.e, 4.45, 4.75, 0.05, STRING),
  hull([...oriel.map(([a, b]): [number, number, number] => [a, b, O.y0]), ...oriel.map(([a, b]): [number, number, number] => [a, b, O.y1])], TIMBER), hull([...canted(BAY.b, -0.35).map(([a, b]): [number, number, number] => [a, Math.min(b, 20.0), O.y0 - 0.32]), ...canted(BAY.b, 0.06).map(([a, b]): [number, number, number] => [a, b, O.y0 + 0.05])], TRIM),
  box(BAY.a0 - 0.55, H.s + 0.1, H.e + 0.45, 20.15, 8.12, 8.52, TRIM), box(BAY.a0 - 0.35, H.s + 0.1, H.e + 0.3, 19.95, 7.72, 8.12, TIMBER),
  ...nearOnly(range(15).map((i) => box(BAY.a0 - 0.3 + i * 0.36, 19.95, BAY.a0 - 0.14 + i * 0.36, 20.08, 7.92, 8.12, TRIM))),
  ...[-18.72, -14.35].map((a) => hull([[a, BAY.b, 6.9], [a + 0.18, BAY.b, 6.9], [a, BAY.b, 7.75], [a + 0.18, BAY.b, 7.75], [a, 20.1, 7.75], [a + 0.18, 20.1, 7.75], [a, 20.1, 7.55], [a + 0.18, 20.1, 7.55]], TRIM)),
  hull([[R.ridge - gable(8.52) + 0.25, 19.85, 8.5], [R.ridge + gable(8.52) - 0.25, 19.85, 8.5], [R.ridge, 19.85, R.apex - 0.2], [R.ridge - gable(8.52) + 0.25, 15, 8.5], [R.ridge + gable(8.52) - 0.25, 15, 8.5], [R.ridge, 15, R.apex - 0.2]], TIMBER), rake(-1), rake(1),
];
const gableFace = line([R.ridge - 2, 19.85], [R.ridge + 2, 19.85], true);
g.win(gableFace, -17.25, -15.95, 9.15, 10.15, [1, 1]);
const BOARDS: CrystalPoint[][] = [[p3(R.ridge - gable(8.6) + 0.3, 19.85, 8.55), p3(R.ridge + gable(8.6) - 0.3, 19.85, 8.55), p3(R.ridge, 19.85, R.apex - 0.3)]];

const P = PORCH, roomW = line([H.w, P.b0], [H.w, H.s]), roomS = line([H.w, H.s], [TOWER.a0, H.s]), inW = line([TOWER.a0, H.s], [TOWER.a0, P.b0]);
const slats = (p: AB, q: AB): RoofPart[] => { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.13); return nearOnly(range(n).map((i) => { const a = p[0] + ((q[0] - p[0]) * (i + 0.5)) / n, b = p[1] + ((q[1] - p[1]) * (i + 0.5)) / n; return box(a - 0.03, b - 0.03, a + 0.03, b + 0.03, P.floor, P.floor + 0.92, TIMBER); })); };
const w = H.w + 0.08, s = H.s - 0.08, e = TOWER.a0;
const CORNERROOM: RoofPart[] = [
  box(H.w, P.b0, e, H.s, 0, P.floor - 0.2, STONE), brick(roomW, P.b0, H.s, 0, P.floor - 0.2, 0.05, STONE, 'rough-stone', STONEJOINT), brick(roomS, H.w, e, 0, P.floor - 0.2, 0.05, STONE, 'rough-stone', STONEJOINT), box(H.w - 0.08, P.b0, e, H.s + 0.08, P.floor - 0.2, P.floor, TIMBER), ...foot(lane, H.n, P.b0),
  ...([[w, P.b0 + 0.08], [w, 16.65], [w, s], [e - 0.08, s]] as AB[]).map(([a, b]) => box(a - 0.08, b - 0.08, a + 0.08, b + 0.08, P.floor, P.clear, TIMBER)),
  ...cap([[w, P.b0], [w, s], [e, s]], P.floor + 0.92, P.floor + 1.02, TIMBER, 0.06, 0.06), ...cap([[w, P.b0], [w, s], [e, s]], P.floor + 2.3, P.floor + 2.38, TIMBER, 0.04, 0.04), ...slats([w, P.b0], [w, s]), ...slats([w, s], [e, s]),
  box(H.w + 0.02, P.b0 + 0.02, e, H.s - 0.02, P.clear - 0.06, P.clear + 0.02, CEILING), skin(inW, P.floor, P.clear, TRIM, 0.03), skin(line([H.w, P.b0], [TOWER.a0, P.b0]), P.floor, P.clear, TRIM, 0.03),
  brick(roomW, P.b0, H.s, P.clear + 0.5, 8.15, 0.05, TIMBER, 'fishscale', '#2f3234'), brick(roomS, H.w, e, P.clear + 0.5, 8.15, 0.05, TIMBER, 'fishscale', '#2f3234'),
  hull([[H.w - 0.3, P.b0, P.clear], [H.w - 0.3, H.s + 0.3, P.clear], [e, H.s + 0.3, P.clear], [e, P.b0, P.clear], [H.w - 0.3, P.b0, P.clear + 0.14], [H.w - 0.3, H.s + 0.3, P.clear + 0.14], [e, H.s + 0.3, P.clear + 0.14], [H.w - 0.05, P.b0, P.clear + 0.75], [H.w - 0.05, H.s + 0.05, P.clear + 0.75], [e, H.s + 0.05, P.clear + 0.75], [e, P.b0, P.clear + 0.75]], TIMBER),
  ...sash(roomW, 16.0, 17.0, 6.2, 7.75, { t: 0.05 }),
  ...sash(lane, 11.0, 12.0, 6.15, 7.75), ...sash(lane, 6.7, 7.7, 6.15, 7.75), ...sash(lane, 10.2, 11.5, 2.5, 4.55, { rise: 0.25 }), ...sash(lane, 5.6, 6.3, 2.7, 4.2), ...sash(lane, 3.5, 4.0, 2.9, 4.2), bar(lane, H.n, P.b0, 5.45, 5.57, 0.05, STRING), bar(lane, 9.5, 10.6, 0.1, 1.45, 0.1, TRIM), bar(lane, 5.2, 5.9, 1.0, 1.4, 0.1, TRIM),
];
dark.win(back, m - 0.5, m + 0.5, 3.65, 4.25, [1], { t: 0.05 });
dark.win(inW, 17.6, 15.6, P.floor + 0.7, P.floor + 2.4, [1, 1], { t: 0.03 });

const eaves = [[-27, 19.1], [-13.75, 19.1], [-13.75, H.n], [-27, H.n]] as const, deck = [[H.d0, H.d2], [H.d1, H.d2], [H.d1, H.n], [H.d0, H.n]] as const, Y = 8.42;
const plane = (i: number, j: number): CrystalPoint[] => [p3(eaves[i]![0], eaves[i]![1], Y), p3(eaves[j]![0], eaves[j]![1], Y), p3(deck[j]![0], deck[j]![1], H.deck), p3(deck[i]![0], deck[i]![1], H.deck)];
const SLATES: CrystalPoint[][] = [plane(0, 1), plane(1, 2), plane(3, 0)];
const ROOF: RoofPart[] = [
  hull([...eaves.map(([a, b]): [number, number, number] => [a, b, Y]), ...deck.map(([a, b]): [number, number, number] => [a, b, H.deck])], SLATE), box(-27, H.n, -13.75, 19.1, Y - 0.26, Y - 0.01, TIMBER),
  hull([[-26.3, 9.2, 9.0], [-26.3, 12.1, 9.0], [-26.3, 9.2, 10.0], [-26.3, 12.1, 10.0], [-23.9, 9.2, 11.15], [-23.9, 12.1, 11.15], [-23.9, 9.2, 9], [-23.9, 12.1, 9]], TIMBER), hull([[-26.65, 9.0, 9.95], [-26.65, 12.3, 9.95], [-23.9, 9.0, 11.25], [-23.9, 12.3, 11.25], [-26.65, 9.0, 10.08], [-26.65, 12.3, 10.08], [-23.9, 9.0, 11.38], [-23.9, 12.3, 11.38]], SLATE),
  hull([[-14.3, 10, 8.9], [-14.3, 12.4, 8.9], [-14.3, 10, 9.7], [-14.3, 12.4, 9.7], [-16.8, 10, 11.1], [-16.8, 12.4, 11.1], [-16.8, 10, 9], [-16.8, 12.4, 9]], SLATE),
  box(-14.75, 16.0, -14.1, 16.9, 8.2, 10.75, HOUSEBRICK), box(-14.85, 15.9, -14.0, 17.0, 10.55, 10.75, CAPSTONE), box(-14.6, 16.2, -14.25, 16.7, 10.75, 11.15, STRING), box(-20.95, 15.3, -20.2, 16.0, 9.5, 11.7, HOUSEBRICK), box(-21.05, 15.2, -20.1, 16.1, 11.5, 11.68, CAPSTONE),
  box(-21.6, 4.5, -19.4, 13.0, 11.2, 12.55, '#c4c7c5'), box(-23.4, 5.5, -22.7, 14.6, 11.2, 11.9, SILVER), box(-23.4, 14.0, -19.4, 14.7, 11.2, 11.9, SILVER), ...cap([[H.d0, H.d2], [H.d1, H.d2], [H.d1, H.n]], H.deck, H.deck + 0.14, TRIM, 0.25, 0.08),
];
const shed = line([-26.3, 9.2], [-26.3, 12.1], true);
dark.win(shed, 9.5, 11.8, 9.2, 9.85, [1, 1, 1]);

export const OLDHOUSE: RoofPart[] = [...TOWERPARTS, ...ENTRY, ...GABLE, ...CORNERROOM, ...ROOF, ...g.parts(), ...dark.parts(),
  { type: 'scoreLines', faces: SLATES, dir: 'courses', pitch: 0.2, width: 0.025, out: 0.015, colour: SLATELINE }, { type: 'scoreLines', faces: BOARDS, dir: 'courses', pitch: 0.16, width: 0.03, out: 0.015, colour: '#2f3234' }];
