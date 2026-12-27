import type { RoofPart } from '../appearance/profile.ts';
import type { BandSpec, FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const PRECAST = '#a6978b', JOINT = '#887a70';
const PALE = '#bcae9f';
const GRANITE = '#8f7063', GRANITE_DARK = '#836557';
const FRAME = '#7d6a5e';
const RAIL = '#93a5a8';
const PANE = '#39434a';
const CANOPY = '#48685c', CANOPY_GLASS = '#8aa69c';
const ROOF = '#79726a';
const DOOR = '#2b2d2e';

const BASE = 8.1, BAND = 8.9, FLOOR = 2.7;
const SILL = 0.325, WINDOW = { width: 2.5, height: 2.05 };

const r2 = (n: number): number => Math.round(n * 100) / 100;
const at = (u: number, v: number): [number, number] => [r2(u * 0.9578 + v * 0.2875), r2(v * 0.9578 - u * 0.2875)];
const prism = (outline: readonly (readonly [number, number])[], y0: number, y1: number, colour: string): RoofPart => ({
  type: 'block', outline: outline.map(([u, v]) => at(u, v)), y: y0, height: r2(y1 - y0), colour,
});
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, colour);

interface Face { side: 'n' | 'e' | 's' | 'w'; line: number; from: number; to: number }
const lengthOf = (f: Face): number => Math.abs(f.to - f.from);
function on(f: Face, a: number, b: number, y0: number, y1: number, out: number, colour: string): RoofPart {
  const step = Math.sign(f.to - f.from);
  const [p, q] = [f.from + a * step, f.from + b * step];
  const outer = f.side === 'e' || f.side === 's' ? f.line + out : f.line - out;
  const inner = f.side === 'e' || f.side === 's' ? f.line - 0.1 : f.line + 0.1;
  return f.side === 'e' || f.side === 'w' ? box(inner, p, outer, q, y0, y1, colour) : box(p, inner, q, outer, y0, y1, colour);
}
const columnsOf = (f: Face, spacing: number): number[] => {
  const n = Math.floor(lengthOf(f) / spacing + 1e-9), start = (lengthOf(f) - n * spacing) / 2;
  return Array.from({ length: n }, (_, i) => r2(start + (i + 0.5) * spacing));
};
const piersOf = (f: Face, spacing: number, width: number): number[] => {
  const centres = columnsOf(f, spacing), half = width / 2;
  return [centres[0]! - spacing / 2, ...centres.map((c) => c + spacing / 2)].map((p) => r2(Math.min(lengthOf(f) - half, Math.max(half, p))));
};

type Column = 'window' | 'balcony' | 'plain';
const opening = (f: Face, kind: Column, c: number, y: number): RoofPart[] => kind === 'plain' ? [] : kind === 'balcony'
  ? [on(f, c - 1.28, c + 1.28, y + 0.1, y + 1.2, 0.16, RAIL)]
  : [
    ...[-0.45, 0.45].map((d) => on(f, c + d - 0.04, c + d + 0.04, y + SILL, y + SILL + WINDOW.height, 0.05, FRAME)),
    on(f, c - 1.25, c + 1.25, y + SILL + 0.62, y + SILL + 0.7, 0.05, FRAME),
  ];
function precast(f: Face, spacing: number, top: number, kinds: readonly Column[], floors = 3): RoofPart[] {
  return [
    on(f, 0, lengthOf(f), BASE, BAND, 0.3, PALE),
    ...piersOf(f, spacing, 0.8).map((p) => on(f, p - 0.4, p + 0.4, BAND, top, 0.22, PRECAST)),
    ...(top > 30 ? [on(f, 0, lengthOf(f), top - 2 * FLOOR - 0.35, top - 2 * FLOOR, 0.28, PALE)] : []),
    ...columnsOf(f, spacing).flatMap((c, i) => Array.from({ length: floors }, (_, k) => opening(f, kinds[i] ?? 'plain', c, BAND + k * FLOOR)).flat()),
  ];
}
const pier = (u: number, v: number, top: number, width = 1.1): RoofPart[] => [
  box(u - width / 2, v - width / 2, u + width / 2, v + width / 2, 1.5, top, GRANITE),
  box(u - width / 2 - 0.04, v - width / 2 - 0.04, u + width / 2 + 0.04, v + width / 2 + 0.04, -0.4, 1.5, PALE),
];
const granite = (f: Face, windows: readonly (readonly [a: number, b: number, y0: number, y1: number])[] = []): RoofPart[] => [
  on(f, 0, lengthOf(f), 1.5, BASE, 0.06, GRANITE),
  on(f, 0, lengthOf(f), -0.4, 1.5, 0.09, PALE),
  ...windows.flatMap(([a, b, y0, y1]) => [
    on(f, a, b, y0, y1, 0.12, PANE),
    ...(b - a > 1.5 ? [0.33, 0.67].map((t) => on(f, a + (b - a) * t - 0.04, a + (b - a) * t + 0.04, y0, y1, 0.15, FRAME)) : []),
  ]),
];
const SECOND = 2.3;
const streetGranite = (f: Face, piers: readonly number[], second: readonly number[]): RoofPart[] => [
  ...[-SECOND / 2, ...second].map((c, i, all) => [c + SECOND / 2, (all[i + 1] ?? lengthOf(f) + SECOND / 2) - SECOND / 2] as const)
    .filter(([a, b]) => b - a > 0.1).map(([a, b]) => on(f, a, b, 5.2, 6.95, 0.06, GRANITE)),
  on(f, 0, lengthOf(f), 4.55, 5.2, 0.06, GRANITE),
  on(f, 0, lengthOf(f), 6.95, BASE, 0.06, GRANITE),
  ...piers.map((p) => on(f, Math.max(0, p - 0.45), Math.min(lengthOf(f), p + 0.45), -0.4, 6.95, 0.14, GRANITE_DARK)),
];
function canopy(f: Face, a: number, b: number, out = 1.4): RoofPart {
  const step = Math.sign(f.to - f.from), away = f.side === 'e' || f.side === 's' ? 1 : -1;
  const p = (along: number, y: number, o: number): [number, number, number] => {
    const line = f.line + away * o, run = f.from + along * step;
    const [x, z] = f.side === 'e' || f.side === 'w' ? at(line, run) : at(run, line);
    return [x, y, z];
  };
  const n = Math.max(1, Math.round((b - a) / 1.2)), w = (b - a) / n;
  return {
    type: 'crystal', colour: CANOPY, glass: CANOPY_GLASS,
    corners: [a, b].flatMap((s) => [p(s, 4.5, 0.05), p(s, 5.15, 0.05), p(s, 4.5, out), p(s, 4.68, out)]),
    bands: Array.from({ length: n }, (_, i) => ({ from: p(a + (i + 0.5) * w, 5.1, 0.2), to: p(a + (i + 0.5) * w, 4.72, out - 0.12), width: r2(w - 0.14) })),
  };
}
function lobbyCanopy(wall: number, v: number): RoofPart {
  const ring = Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 8);
  const p = (angle: number, radius: number, y: number): [number, number, number] => {
    const [x, z] = at(wall - 0.05 - Math.sin(angle) * radius * 1.5, v - Math.cos(angle) * radius);
    return [x, y, z];
  };
  return { type: 'crystal', colour: CANOPY, corners: [...ring.flatMap((t) => [p(t, 2.75, 4.6), p(t, 2.75, 5.1)]), ...[0, Math.PI / 2, Math.PI].map((t) => p(t, 0.5, 6.1))] };
}
const balconies = (outline: readonly (readonly [number, number])[], top: number): RoofPart[] => [
  prism(outline, BASE, BAND, PALE),
  ...Array.from({ length: Math.floor((top - BAND) / FLOOR) }, (_, k) => BAND + k * FLOOR).flatMap((y, k) => [
    ...(k > 0 ? [prism(outline, y - 0.3, y, PRECAST)] : []),
    prism(outline, y, y + 1.0, RAIL),
  ]),
];
function lobbyBay(u: number, wall: number, v0: number, v1: number, spacing: number, top: number): RoofPart[] {
  const front: Face = { side: 'w', line: u, from: v0, to: v1 };
  const sides: Face[] = [{ side: 'n', line: v0, from: wall, to: u }, { side: 's', line: v1, from: u, to: wall }];
  const feet = [v0 + 0.55, v0 + (v1 - v0) * 0.265, v0 + (v1 - v0) * 0.735, v1 - 0.55];
  return [
    ...precast(front, spacing, top, ['window', 'balcony', 'balcony', 'window']),
    ...sides.map((f) => on(f, 0, lengthOf(f), BASE, BAND, 0.3, PALE)),
    box(u, v0, u + 1.1, v1, 7.0, BASE, GRANITE), box(u + 1.1, v0, wall, v0 + 1.1, 7.0, BASE, GRANITE), box(u + 1.1, v1 - 1.1, wall, v1, 7.0, BASE, GRANITE),
    ...feet.flatMap((v) => [...pier(u + 0.55, v, 7.0), box(u - 0.04, v - 0.3, u + 0.1, v + 0.3, 7.3, 7.9, PALE)]),
    lobbyCanopy(wall, (v0 + v1) / 2),
  ];
}

const bands = (spacing: number): BandSpec[] => [
  { to: 0.8, material: 'panel', mortar: JOINT, window: 'none' },
  { material: 'panel', mortar: JOINT, window: WINDOW, floor: FLOOR, spacing },
];
const floors = (centres: readonly number[], second: readonly number[], kinds: readonly Column[]): FloorSpec[] => [
  { height: 4.6, windows: [] },
  { height: BAND - 4.6, sill: 0.65, frame: FRAME, lintel: 'none', windows: second.map((c): WindowAt => ({ at: c, width: SECOND, height: 1.65, panes: [3, 1] })) },
  ...[0, 1, 2].map((): FloorSpec => ({
    height: FLOOR, sill: SILL, frame: FRAME, lintel: 'none',
    windows: centres.flatMap((c, i): WindowAt[] => (kinds[i] === 'plain' ? [] : [{ at: c, ...WINDOW, ...(kinds[i] === 'window' ? { panes: [3, 2] as [number, number] } : {}) }])),
  })),
];
const shop = { height: 4.5, frame: FRAME, riser: { height: 0.35, material: 'stone' as const, colour: PALE }, mullions: { count: 2, colour: FRAME } };
const look = { roof: ROOF, trim: PRECAST, glass: '#333c42', material: 'panel' as const, roofShape: { shape: 'flat' as const } };

const CLUB = 3.45, CLUB_TOP = 30.5;
const clubWest: Face = { side: 'w', line: -12.4, from: -13.8, to: 17.75 };
const clubArcade: Face = { side: 'n', line: -13.8, from: 14, to: -12.4 };
const clubNorth: Face = { side: 'n', line: -18.25, from: 11, to: -4.5 };
const clubEast: Face[] = [{ side: 'e', line: 14, from: 11.6, to: -13.8 }, { side: 'e', line: 12, from: 17.75, to: 11.6 }];
const clubColumns = columnsOf(clubWest, CLUB);
const clubSecond = [2.05, 6.0, 10.4, 15.35, 20.3, 25.1, 29.5];
const clubKinds: Column[] = clubColumns.map((_, i) => (i < 2 ? 'window' : i < 7 ? 'plain' : 'balcony'));
const club: RoofPart[] = [
  ...lobbyBay(-17.7, -12.4, -5.4, 8.5, CLUB, CLUB_TOP),
  ...streetGranite(clubWest, [0.45, 3.7, 8.4, 12.4, 18.3, 22.3, 27.85, 31.1], clubSecond),
  on(clubWest, 0, 8.4, BASE, BAND, 0.3, PALE), on(clubWest, 22.3, 31.55, BASE, BAND, 0.3, PALE),
  ...[0.4, 3.7, 27.85, 31.15].map((p) => on(clubWest, p - 0.4, p + 0.4, BAND, CLUB_TOP, 0.22, PRECAST)),
  ...[7, 8].flatMap((i) => [0, 1, 2].flatMap((k) => opening(clubWest, 'balcony', clubColumns[i]!, BAND + k * FLOOR))),
  ...balconies([[-17.4, -5.4], [-17.4, -7.4], [-12.4, -8.9], [-12.4, -5.4]], CLUB_TOP),
  ...balconies([[-17.4, 8.5], [-17.4, 10.5], [-12.4, 12.0], [-12.4, 8.5]], CLUB_TOP),
  ...balconies([[-7.4, -13.8], [-7.4, -16.6], [-4.5, -16.6], [-4.5, -13.8]], CLUB_TOP),
  ...precast(clubNorth, CLUB, CLUB_TOP, ['window', 'plain', 'plain', 'balcony']),
  on(clubNorth, 4.7, 10.8, BAND, BAND + FLOOR, 0.16, PRECAST),
  ...[1, 2].flatMap((i) => [1, 2].flatMap((k) => opening(clubNorth, 'balcony', columnsOf(clubNorth, CLUB)[i]!, BAND + k * FLOOR))),
  box(-4.56, -18.25, -4.4, -13.8, BAND, CLUB_TOP, PRECAST),
  box(-4.62, -18.25, -4.4, -13.8, BASE, BAND, PALE), box(-4.62, -18.3, -4.4, -13.8, 19.4, 19.7, PALE),
  box(-4.5, -18.25, 11, -17.15, 7.0, BASE, GRANITE), box(-4.5, -17.15, -3.4, -13.8, 7.0, BASE, GRANITE), box(9.9, -17.15, 11, -13.8, 7.0, BASE, GRANITE),
  ...[[10.45, -17.7], [6.9, -17.7], [-0.4, -17.7], [-3.95, -17.7], [-3.95, -14.4]].flatMap(([u, v]) => pier(u!, v!, 7.0)),
  ...[[10.45], [6.9], [-0.4], [-3.95]].map(([u]) => box(u! - 0.3, -18.29, u! + 0.3, -18.1, 7.3, 7.9, PALE)),
  ...[[5.0, 0], [1.5, 0]].map(([u]): RoofPart => ({ type: 'colonnade', from: at(u!, -15.4), to: at(u! + 0.2, -15.4), count: 1, radius: 0.42, height: 8.08, y: 0, beam: 0.02, colour: PALE })),
  on(clubArcade, 0, 26.4, 4.55, BASE, 0.06, GRANITE), on(clubArcade, 0, 12.7, -0.4, 4.55, 0.06, GRANITE),
  ...[[4.2, 7.0], [8.0, 10.8]].map(([a, b]) => on(clubArcade, a!, b!, 0.3, 3.6, 0.1, PANE)),
  ...[[13.8, 16.2], [17.2, 19.6], [21.2, 23.6]].map(([a, b]) => on(clubArcade, a!, b!, 5.3, 6.9, 0.1, PANE)),
  canopy(clubWest, 22.4, 31.5),
  ...clubEast.flatMap((f) => precast(f, CLUB, CLUB_TOP, ['balcony', 'window', 'window', 'balcony', 'balcony', 'window', 'balcony'], 1)),
  ...granite(clubEast[1]!, [[1.2, 4.6, 5.2, 6.9]]),
];

const SOUTH = 3.25, SOUTH_TOP = 25.2;
const southWest: Face = { side: 'w', line: -10.4, from: -9.75, to: 9.8 };
const southEast: Face = { side: 'e', line: 14.1, from: 9.8, to: -9.75 };
const southColumns = columnsOf(southWest, SOUTH);
const southKinds: Column[] = ['balcony', 'balcony', 'balcony', 'window', 'balcony', 'window'];
const portico: Face[] = [
  { side: 'w', line: -15.6, from: -6.95, to: 6.7 }, { side: 'n', line: -6.95, from: -10.4, to: -15.6 }, { side: 's', line: 6.7, from: -15.6, to: -10.4 },
];
const south: RoofPart[] = [
  ...streetGranite(southWest, [0.45, 3.2, 6.7, 12.9, 16.1, 19.1], southColumns),
  on(southWest, 0, 19.55, BASE, BAND, 0.3, PALE),
  ...piersOf(southWest, SOUTH, 0.8).map((p) => on(southWest, p - 0.4, p + 0.4, BAND, SOUTH_TOP, 0.22, PRECAST)),
  ...southColumns.flatMap((c, i) => (southKinds[i] === 'balcony' ? [0, 1, 2].flatMap((k) => opening(southWest, 'balcony', c, BAND + k * FLOOR)) : [])),
  ...portico.flatMap((f) => [on(f, 0, lengthOf(f), 7.15, 8.5, 0.08, GRANITE), on(f, 0, lengthOf(f), 8.5, 9.3, 0.14, PALE), on(f, 0, lengthOf(f), 9.3, 9.65, 0.3, PALE)]),
  ...[-6.4, -3.0, 3.2, 6.15].flatMap((v) => [...pier(-15.05, v, 7.2), box(-15.74, v - 0.3, -15.5, v + 0.3, 7.6, 8.2, PALE)]),
  canopy(southWest, 0, 19.55),
  ...granite(southEast, columnsOf(southEast, SOUTH).map((c) => [c - 1.1, c + 1.1, 5.3, 6.9] as const)),
  ...precast(southEast, SOUTH, SOUTH_TOP, ['balcony', 'window', 'balcony', 'balcony', 'window', 'balcony'], 1),
];

const ALLEGRO = 3.37, ALLEGRO_TOP = 30.5;
const allegroWest: Face = { side: 'w', line: -12.4, from: -18.1, to: 16.2 };
const allegroCorner: Face = { side: 'w', line: -10.6, from: 16.2, to: 20.5 };
const allegroSouth: Face = { side: 's', line: 20.5, from: -10.6, to: 11.5 };
const allegroEast: Face[] = [{ side: 'e', line: 15.2, from: 9.7, to: -10.8 }, { side: 'e', line: 13.2, from: 16.2, to: 9.7 }, { side: 'e', line: 13.2, from: -10.8, to: -18.1 }];
const allegroColumns = columnsOf(allegroWest, ALLEGRO);
const allegroSecond = [2.05, 5.3, 8.3, 11.3, 16.4, 21.45, 25.15, 28.9, 32.2];
const allegroKinds: Column[] = ['balcony', 'balcony', 'plain', 'plain', 'plain', 'plain', 'plain', 'window', 'window', 'window'];
const balconyColumn = (u: number, v: number): RoofPart => ({ type: 'colonnade', from: at(u, v), to: at(u + 0.1, v), count: 1, radius: 0.2, height: r2(ALLEGRO_TOP - BAND), y: BAND, beam: 0.02, colour: PALE });
const southFoot = (a: number, b: number, y0: number, y1: number, colour: string, out = 0.12): RoofPart => on(allegroSouth, a, b, y0, y1, out, colour);
const allegro: RoofPart[] = [
  ...lobbyBay(-16.7, -12.4, -8.5, 5, ALLEGRO, ALLEGRO_TOP),
  ...streetGranite(allegroWest, [0.45, 3.65, 7.0, 9.6, 13.0, 19.8, 23.1, 27.2, 33.85], allegroSecond),
  on(allegroWest, 0, 9.6, BASE, BAND, 0.3, PALE), on(allegroWest, 23.1, 34.3, BASE, BAND, 0.3, PALE),
  ...[0.4, 3.67, 27.26, 30.63, 33.9].map((p) => on(allegroWest, p - 0.4, p + 0.4, BAND, ALLEGRO_TOP, 0.22, PRECAST)),
  ...[0, 1].flatMap((i) => [0, 1, 2].flatMap((k) => opening(allegroWest, 'balcony', allegroColumns[i]!, BAND + k * FLOOR))),
  ...balconies([[-16.4, -8.5], [-16.4, -10.6], [-15.6, -11.4], [-12.4, -11.4], [-12.4, -8.5]], ALLEGRO_TOP),
  ...balconies([[-16.4, 5], [-16.4, 7.1], [-15.6, 7.9], [-12.4, 7.9], [-12.4, 5]], ALLEGRO_TOP),
  balconyColumn(-15.9, -10.6), balconyColumn(-15.9, 7.1),
  canopy(allegroWest, 0, 9.5), canopy(allegroWest, 23.2, 34.3),
  ...precast(allegroCorner, ALLEGRO, ALLEGRO_TOP, ['window']),
  ...precast(allegroSouth, ALLEGRO, ALLEGRO_TOP, ['balcony', 'window', 'balcony', 'balcony', 'balcony', 'window']),
  box(-10.6, 19.4, -6.9, 20.5, 7.0, BASE, GRANITE), box(-10.6, 16.2, -9.5, 19.4, 7.0, BASE, GRANITE),
  ...pier(-10.05, 19.95, 7.0), ...pier(-7.35, 19.95, 7.0, 0.9),
  box(-10.3, 17.0, -6.9, 20.3, -0.4, 0.3, PALE), box(-10.0, 17.6, -6.9, 20.0, 0.3, 0.45, PALE),
  on({ side: 'w', line: -6.9, from: 16.25, to: 20.5 }, 0, 4.25, -0.4, BASE, 0.06, GRANITE),
  on({ side: 'w', line: -6.9, from: 16.25, to: 20.5 }, 0.6, 3.0, 0.5, 3.4, 0.1, PANE), on({ side: 'w', line: -6.9, from: 16.25, to: 20.5 }, 0.6, 3.0, 4.9, 6.8, 0.1, PANE),
  on(allegroSouth, 3.7, 22.1, -0.4, BASE, 0.06, GRANITE), southFoot(3.7, 22.1, -0.4, 1.5, PALE, 0.09), southFoot(3.7, 22.1, 4.4, 5.0, PALE, 0.09),
  ...[7.68, 11.05, 14.42, 17.79, 21.6].flatMap((p) => [southFoot(p - 0.45, p + 0.45, 1.5, BASE, GRANITE, 0.25), southFoot(p - 0.49, p + 0.49, -0.4, 1.5, PALE, 0.29)]),
  ...[[4.5, 7.1], [8.3, 10.5]].flatMap(([a, b]) => [
    southFoot(a!, b!, 0.6, 4.3, '#5d6f70', 0.14),
    ...[1 / 3, 2 / 3].map((t) => southFoot(a! + (b! - a!) * t - 0.04, a! + (b! - a!) * t + 0.04, 0.6, 4.3, FRAME, 0.18)),
    ...[2.9, 3.7].map((y) => southFoot(a!, b!, y, y + 0.08, FRAME, 0.18)),
  ]),
  southFoot(11.7, 12.7, -0.2, 2.3, '#8f8c88', 0.14), southFoot(13.0, 13.5, 1.7, 1.95, '#b8322c', 0.16),
  southFoot(15.0, 17.2, -0.2, 3.1, '#8b9196', 0.14), southFoot(15.0, 17.2, 3.2, 4.2, '#77736c', 0.14),
  southFoot(16.07, 16.13, -0.2, 3.1, '#5c6064', 0.16),
  southFoot(18.5, 21.0, 1.3, 4.2, '#2f3234', 0.14), southFoot(18.3, 21.1, -0.4, 1.3, GRANITE, 0.2),
  ...[[4.4, 7.1], [8.2, 10.6], [14.95, 17.3]].flatMap(([a, b]) => [
    southFoot(a!, b!, 5.2, 6.9, PANE, 0.14), ...[1 / 3, 2 / 3].map((t) => southFoot(a! + (b! - a!) * t - 0.04, a! + (b! - a!) * t + 0.04, 5.2, 6.9, FRAME, 0.18)),
  ]),
  ...[[11.6, 13.9], [18.4, 21.1]].flatMap(([a, b]) => [southFoot(a!, b!, 5.1, 7.0, '#2f3234', 0.14), southFoot(a!, b!, 5.1, 6.0, RAIL, 0.2)]),
  ...granite(allegroEast[0]!, [[1.0, 5.4, 0, 4.6], [7.8, 12.4, 0, 4.2], [14.4, 19.2, 5.2, 6.9], [7.8, 12.4, 5.2, 6.9]]),
  ...granite(allegroEast[1]!, [[1.2, 2.4, 0, 2.4], [3.4, 5.6, 5.2, 6.9]]), ...granite(allegroEast[2]!),
  canopy(allegroEast[0]!, 7.4, 12.8),
  ...allegroEast.flatMap((f) => precast(f, ALLEGRO, ALLEGRO_TOP, ['balcony', 'window', 'balcony', 'balcony', 'window', 'balcony'], 1)),
];

const entries: StreetEntry[] = [
  {
    osm: 'w33822364', archetype: 'shop-row', front: at(-12.4, 14), note: '925 Bay Street, The Bay Club',
    wall: PRECAST, ...look,
    bands: bands(CLUB), floorsFrom: 0,
    floors: floors(clubColumns, clubSecond, clubKinds),
    shop,
    shops: [
      { from: 0.9, to: 3.25, mullions: { count: 1, colour: FRAME } },
      { from: 4.15, to: 7.95, signHeight: 0.8, sign: { text: 'ISLE OF ROAST COFFEE', colour: '#4a3226', textColour: '#f0e4cf', weight: 'bold' }, door: { at: 2.9, width: 1.0 } },
      { from: 8.85, to: 11.95, door: { at: 2.1, width: 1.1 } },
      { from: 12.85, to: 17.85, height: 4.2, frame: DOOR, mullions: { count: 4, colour: DOOR }, door: { at: 2.5, width: 2.0, height: 2.6, colour: DOOR } },
      { from: 18.75, to: 21.85, door: { at: 1.0, width: 1.1 } },
      { from: 22.75, to: 27.4, signHeight: 0.8, fascia: '#c0392f', mullions: { count: 3, colour: FRAME }, door: { at: 1.2, width: 1.0 } },
      { from: 28.3, to: 30.65, signHeight: 0.8, sign: { text: 'RED MAPLE REALTY', colour: '#c0392f', textColour: '#ffffff', weight: 'bold' } },
      { wall: at(-5, -13.8), from: 12.8, to: 22.2, mullions: { count: 6, colour: FRAME } },
      { wall: at(-5, -13.8), from: 22.4, to: 25.2, mullions: { count: 1, colour: FRAME } },
    ],
    parts: club,
  },
  {
    osm: 'w61592387', archetype: 'shop-row', front: at(-10.4, 8.4), note: 'The Bay Club, south block',
    wall: PRECAST, ...look,
    bands: bands(SOUTH), floorsFrom: 0,
    floors: floors(southColumns, southColumns, southKinds),
    shop,
    shops: [
      { from: 0.9, to: 2.75, signHeight: 0.8, sign: { text: 'JADE PARCELS', colour: '#c92a2a', textColour: '#ffffff', weight: 'bold' }, mullions: { count: 1, colour: FRAME } },
      { from: 3.65, to: 6.25, signHeight: 0.8, fascia: '#c92a2a', door: { at: 1.3, width: 1.0 } },
      { from: 7.15, to: 12.45, signHeight: 0.85, sign: { text: 'SUBWHERE', colour: '#0f3d2c', textColour: '#f6d13a', weight: 'bold' }, mullions: { count: 4, colour: FRAME }, door: { at: 0.8, width: 1.0 } },
      { from: 13.35, to: 15.65, signHeight: 0.8, sign: { text: 'HOT PEPPER HALL', colour: '#171514', textColour: '#e8402f', weight: 'bold' }, door: { at: 1.1, width: 1.0 } },
      { from: 16.55, to: 18.65, signHeight: 0.8, sign: { text: 'NOODLES', colour: '#171514', textColour: '#f2efe8', weight: 'bold' }, mullions: { count: 1, colour: FRAME } },
    ],
    parts: south,
  },
  {
    osm: 'w33822365', archetype: 'shop-row', front: at(-12.4, 12), note: '909 Bay Street, The Allegro',
    wall: PRECAST, ...look,
    bands: bands(ALLEGRO), floorsFrom: 0,
    floors: floors(allegroColumns, allegroSecond, allegroKinds),
    shop,
    shops: [
      { from: 0.9, to: 3.2, signHeight: 0.8, sign: { text: 'GILDED NAILS', colour: '#e9e4da', textColour: '#2e2a26' }, door: { at: 1.0, width: 0.95 } },
      { from: 4.1, to: 6.55, signHeight: 0.8, sign: { text: 'BEAUTY STUDIO', colour: '#e9e4da', textColour: '#2e2a26' }, riser: { height: 0.7, colour: '#b08a3a' } },
      { from: 7.45, to: 9.15, fill: '#c3ccc4', mullions: { count: 1, colour: FRAME } },
      { from: 10.05, to: 12.55 },
      { from: 13.45, to: 19.35, height: 4.2, frame: DOOR, mullions: { count: 5, colour: DOOR }, door: { at: 2.95, width: 2.0, height: 2.6, colour: DOOR } },
      { from: 20.25, to: 22.65, door: { at: 1.2, width: 1.1 } },
      { from: 23.55, to: 26.75, door: { at: 1.0, width: 1.0 } },
      { from: 27.65, to: 33.4, signHeight: 0.75, sign: { text: 'HAPPY FEET CLINIC', colour: '#f2f4f4', textColour: '#20356e', font: 'serif', weight: 'bold' }, mullions: { count: 4, colour: FRAME }, door: { at: 0.8, width: 1.0 } },
      { wall: at(-11.5, 16.2), from: 0.1, to: 1.6, fill: '#c3ccc4' },
    ],
    parts: allegro,
  },
];

export default entries;
