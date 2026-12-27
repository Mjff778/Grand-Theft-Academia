import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { columnCentres } from '../appearance/windows.ts';
import { wallFrame } from './kit/wall-frame.ts';
import {
  A_NORTH, A_SETBACK, A_SOUTH, BODY_ANGLES, JOINTS, R_BODY_E, R_BODY_W, R_EAST, R_SLOT, R_WEST, SLOT_RING, corePoint, polar, sector,
} from './kit/frost-south-plan.ts';


const STONE = '#b4aa9c';
const ENDS = '#b9ae9a';
const WHITE = '#d6d1c6';
const GRANITE = '#2c2827';
const BRONZE = '#3d3935';
const SOFFIT = '#cfcac0';
const TERRACE = '#a59d90';
const FINS = '#c6cacc';
const IRON = '#232424';

const UPPER: LocalXZ = polar(127.25, 20);
const UPPER_S: LocalXZ = polar(143.65, 40);
const BODY: LocalXZ = polar(129.3, 25);
const PLANT: LocalXZ = polar(135, 25);
const CORE: LocalXZ = corePoint(147, 0);

const FLOOR = 3.716;
const SOFFIT_Y = 5.9, TERRACE_Y = 1.5;
const r2 = (n: number): number => Math.round(n * 100) / 100;

const mid = (p: LocalXZ, q: LocalXZ): LocalXZ => [r2((p[0] + q[0]) / 2), r2((p[1] + q[1]) / 2)];
const mids = (r: number, angles: readonly number[]): LocalXZ[] => angles.slice(1).map((a, i) => mid(polar(r, angles[i]!), polar(r, a)));
const WEST_MIDS = mids(R_WEST, JOINTS);
const EAST_MIDS = mids(R_EAST, JOINTS);
const STUB = mid(polar(R_EAST, 28.46), polar(R_EAST, JOINTS[9]!));
const EAST_N = EAST_MIDS.slice(0, 6), EAST_S = [STUB, ...EAST_MIDS.slice(9)];
const BODY_W = mids(R_BODY_W, BODY_ANGLES), BODY_E = mids(R_BODY_E, BODY_ANGLES);
const BODY_YARD = BODY_E.filter((_, i) => i < 6 || i > 8);
const NORTH_END = polar(135.45, A_NORTH), SOUTH_W = polar(129.9, A_SOUTH), SOUTH_E = polar(141, A_SOUTH);
const BODY_N = polar(135.45, A_NORTH + A_SETBACK), BODY_S = polar(135.45, A_SOUTH - A_SETBACK);
const LOBBY = [6, 7, 8];

const grid = { firstSill: 1.6, floorHeight: FLOOR, rows: 6, datum: 'base' } as const;
const facades: FacadeRule[] = [
  { parts: [UPPER], walls: WEST_MIDS, window: { shape: 'rect', width: 1.4, height: 3.0, spacing: 2.0, margin: 0.2 }, ...grid },
  { parts: [UPPER], walls: EAST_N, window: { shape: 'rect', width: 1.65, height: 3.0, spacing: 2.28, margin: 0.2 }, ...grid },
  { parts: [UPPER_S], walls: EAST_S, window: { shape: 'rect', width: 1.65, height: 3.0, spacing: 2.28, margin: 0.2 }, ...grid },
  { parts: [BODY], walls: BODY_W.filter((_, i) => i > 0 && i < 14 && !LOBBY.includes(i)), window: { shape: 'rect', width: 1.75, height: 3.6, spacing: 3.3, margin: 0.3 }, firstSill: 1.75, floorHeight: 30, rows: 1 },
  { parts: [BODY], walls: LOBBY.map((i) => BODY_W[i]!), window: { shape: 'rect', width: 5.2, height: 3.9, spacing: 100, margin: 0.1 }, firstSill: 1.55, floorHeight: 30, rows: 1 },
  { parts: [BODY], walls: BODY_E.filter((_, i) => i > 0 && i < 14 && (i < 6 || i > 8)), window: { shape: 'rect', width: 2.0, height: 3.6, spacing: 3.7, margin: 0.3 }, firstSill: 1.75, floorHeight: 30, rows: 1 },
  { parts: [BODY], walls: [BODY_S], window: { shape: 'rect', width: 4.1, height: 2.85, spacing: 100, margin: 0.2 }, firstSill: 6.5, floorHeight: FLOOR, rows: 6 },
  { parts: [BODY], walls: [BODY_S], window: { shape: 'rect', width: 4.4, height: 3.7, spacing: 100, margin: 0.2 }, firstSill: 1.6, floorHeight: 30, rows: 1, add: true },
];

const piers: RoofPart[] = JOINTS.slice(1, -1).flatMap((a, i): RoofPart[] => {
  const pier = (r0: number, r1: number): RoofPart => {
    const h = (0.36 / r0) * (180 / Math.PI);
    return { type: 'block', outline: [polar(r0, a - h), polar(r0, a + h), polar(r1, a + h), polar(r1, a - h)], y: TERRACE_Y, height: SOFFIT_Y - TERRACE_Y, colour: GRANITE };
  };
  return i > 5 && i < 9 ? [pier(126.85, 128)] : [pier(126.85, 128), pier(142.9, 144.05)];
});

const lobby: RoofPart[] = LOBBY.flatMap((i) => {
  const F = wallFrame(polar(R_BODY_W, BODY_ANGLES[i]!), polar(R_BODY_W, BODY_ANGLES[i + 1]!), polar(135, 25));
  const c = F.length / 2, bar = (s: number, y0: number, y1: number): RoofPart => F.slab(s - 0.04, s + 0.04, -0.28, 0.02, y0, y1 - y0, BRONZE);
  return [
    F.slab(c - 2.6, c + 2.6, -0.28, 0.02, 4.0, 0.08, BRONZE),
    ...(i === 7
      ? [bar(c - 1.5, 1.55, 5.45), bar(c + 1.5, 1.55, 5.45), bar(c, 1.55, 4.0), bar(c - 0.75, 1.55, 4.0), bar(c + 0.75, 1.55, 4.0), F.slab(c - 1.5, c + 1.5, -0.28, 0.02, 3.65, 0.35, '#4a453f')]
      : [bar(c - 0.87, 1.55, 5.45), bar(c + 0.87, 1.55, 5.45)]),
  ];
});

const SLOT = wallFrame(polar(R_SLOT[0], A_SOUTH), polar(R_SLOT[1], A_SOUTH), polar(135, 40));
const balconies: RoofPart[] = [
  ...Array.from({ length: 6 }, (_, k) => r2(SOFFIT_Y + 0.05 + k * FLOOR)).flatMap((y): RoofPart[] => [
    { type: 'block', outline: SLOT_RING, y: r2(y + 0.02), height: 0.4, colour: SOFFIT },
    SLOT.slab(0, SLOT.length, -0.16, 0.02, y, 0.46, '#4b443f'),
    SLOT.slab(0, SLOT.length, -0.12, -0.05, y + 1.42, 0.06, IRON),
    SLOT.slab(0, SLOT.length, -0.12, -0.05, y + 0.58, 0.06, IRON),
    ...columnCentres(SLOT.length, 0.06, 0.42, 0.05).map((s) => SLOT.slab(s - 0.03, s + 0.03, -0.12, -0.05, y + 0.46, 0.98, IRON)),
  ]),
  { type: 'block', outline: SLOT_RING, y: 29.55, height: 0.6, colour: '#4b443f' },
];

const ring = (r0: number, r1: number, i: number): LocalXZ[] => sector(r0, r1, [JOINTS[i]!, JOINTS[i + 1]!]);
const southEnd: LocalXZ[] = (() => {
  const F = wallFrame(polar(124.9, A_SOUTH), polar(146, A_SOUTH), polar(135, 40));
  return F.rect(0, F.length, -2.1, 2.2);
})();
const STAIR = wallFrame(polar(R_WEST, JOINTS[6]!), polar(R_WEST, JOINTS[9]!), polar(135, 25));
const FLIGHT = { from: STAIR.length / 2 - 6.6, to: STAIR.length / 2 + 6.6, n: 8, run: 2.4 };
const terrace: RoofPart[] = [
  ...JOINTS.slice(0, -1).flatMap((_, i): RoofPart[] => [
    { type: 'block', outline: ring(LOBBY.includes(i) ? 126.3 : 124.1, 128, i), y: 0, height: TERRACE_Y, colour: TERRACE },
    ...(i < 6 || i > 8 ? [{ type: 'block', outline: ring(142.9, 146.8, i), y: 0, height: TERRACE_Y, colour: TERRACE } as RoofPart] : []),
  ]),
  { type: 'block', outline: southEnd, y: 0, height: TERRACE_Y - 0.01, colour: TERRACE },
  STAIR.slab(0, FLIGHT.from, -0.4, 2.6, 0, TERRACE_Y, TERRACE),
  STAIR.slab(FLIGHT.to, STAIR.length, -0.4, 2.6, 0, TERRACE_Y, TERRACE),
  ...Array.from({ length: FLIGHT.n }, (_, k) => STAIR.slab(
    FLIGHT.from, FLIGHT.to, (k * FLIGHT.run) / FLIGHT.n, ((k + 1) * FLIGHT.run) / FLIGHT.n, 0, TERRACE_Y * (1 - (k + 1) / (FLIGHT.n + 1)), '#b9b1a2',
  )),
  ...[FLIGHT.from, FLIGHT.from + 4.4, FLIGHT.to - 4.4, FLIGHT.to].flatMap((s) => [0, 1, 2, 3].map((k) =>
    STAIR.slab(s - 0.04, s + 0.04, k * 0.6, k * 0.6 + 0.6, r2(2.15 - k * 0.37), 0.14, IRON))),
  ...[FLIGHT.from, FLIGHT.from + 4.4, FLIGHT.to - 4.4, FLIGHT.to].flatMap((s) => [0.04, 2.3].map((t) =>
    STAIR.slab(s - 0.04, s + 0.04, t, t + 0.08, 0, t < 1 ? 2.2 : 1.1, IRON))),
];
const railing: RoofPart[] = JOINTS.slice(0, -1).flatMap((a, i): RoofPart[] => {
  if (LOBBY.includes(i)) return [];
  const F = wallFrame(polar(124.2, a), polar(124.2, JOINTS[i + 1]!), polar(135, 25));
  return [
    F.slab(0, F.length, -0.07, 0, 2.45, 0.06, IRON), F.slab(0, F.length, -0.07, 0, 1.65, 0.06, IRON),
    ...columnCentres(F.length, 0.07, 0.75, 0.02).map((s) => F.slab(s - 0.035, s + 0.035, -0.07, 0, TERRACE_Y, 0.98, IRON)),
  ];
});

const antennas: RoofPart[] = [SOUTH_W, SOUTH_E, polar(142.6, A_SOUTH)].map((p) => ({ type: 'block', outline: [[p[0] - 0.2, p[1] - 1], [p[0] + 0.2, p[1] - 1], [p[0] + 0.2, p[1] - 0.7], [p[0] - 0.2, p[1] - 0.7]], y: 30, height: 2.6, colour: '#dfe0df' }));

const UPPER_WALLS = [...WEST_MIDS, ...EAST_N, NORTH_END, SOUTH_W];
const coping: [number, number][] = [[r2(30.2 - SOFFIT_Y - 0.28), r2(30.2 - SOFFIT_Y)]];

export default {
  osm: 'w23437176',
  name: 'Frost Building South',
  wall: STONE,
  roof: '#87837a',
  trim: '#6d6963',
  glass: '#66717a',
  style: 'blank',
  surface: 'stone',
  wallColours: [
    { parts: [UPPER], walls: [NORTH_END, SOUTH_W], colour: ENDS },
    { parts: [UPPER_S], walls: [SOUTH_E], colour: ENDS },
    { parts: [CORE], colour: STONE },
    { parts: [BODY], walls: [...BODY_W, ...BODY_YARD], colour: WHITE },
    { parts: [BODY], walls: [BODY_N, BODY_S], colour: GRANITE },
    { parts: [PLANT], colour: '#6f7274' },
  ],
  facades,
  roofParts: [
    ...piers, ...lobby, ...balconies, ...terrace, ...railing, ...antennas,
    { type: 'wallBands', parts: [UPPER], walls: UPPER_WALLS, bands: coping, depth: 0.08, colour: BRONZE, datum: 'base' },
    { type: 'wallBands', parts: [UPPER_S], walls: [...EAST_S, SOUTH_E], bands: coping, depth: 0.08, colour: BRONZE, datum: 'base' },
    { type: 'wallBands', parts: [CORE], bands: [[35.0, 35.3]], depth: 0.08, colour: BRONZE },
    { type: 'wallRibs', parts: [PLANT], width: 0.16, depth: 0.28, spacing: 0.6, margin: 0.1, from: 30.2, colour: FINS },
    { type: 'wallBands', parts: [PLANT], bands: [[34.4, 34.6]], depth: 0.12, colour: '#55575a' },
  ],
} satisfies BuildingProfile;
