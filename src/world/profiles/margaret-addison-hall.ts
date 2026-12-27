import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { bar, BRICK, CONCRETE, course, FRAME, GRILLE, IRON, KERB, LINING, PANEL, pane, picket, STEEL, strip } from './kit/margaret-addison-hall-pieces.ts';
import { BACK, BED_TOP, BEDS, COURT, DEEP, EAVE, FLOORS, GATE, HALL, JOINTS_C, JOINTS_L, LANE, PENT, PH, PLATFORM, PORCH, range, REVEAL, ROOF, type Side, SOFFIT, SOUTH, TOP, TREAD, WEST } from './kit/margaret-addison-hall-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { wallFrame } from './kit/wall-frame.ts';


const GRAVEL = '#a19d93';
const L0 = FLOORS[0]!, WIN = 1.425, SILL = 0.78, HEAD = 2.18, EDGE = 0.28, HALF = 1.57;
const GLASSES = ['#a8a396', '#8f8b80', '#4d4f4f', '#b3aea2', '#6a6962', '#9a958a'] as const;
let turn = 7;
const glass = (): string => { turn = (turn * 31 + 17) % 101; return GLASSES[turn % GLASSES.length]!; };

type Air = '' | 'l' | 'r' | 'lr' | 'w';
interface Opening { S: Side; u0: number; u1: number; air: Air }
const between = (S: Side, joints: readonly number[], airs: readonly Air[]): Opening[] => [
  { S, u0: EDGE, u1: EDGE + HALF, air: 'w' },
  ...airs.map((air, i): Opening => { const m = (joints[i]! + joints[i + 1]!) / 2; return { S, u0: m - WIN, u1: m + WIN, air }; }),
  { S, u0: S.length - EDGE - HALF, u1: S.length - EDGE, air: 'w' },
];
const COURT_WINDOWS = between(COURT, JOINTS_C, ['lr', 'lr', 'lr', 'r', '', 'lr', 'lr', 'lr', 'r', 'l']);
const LANE_WINDOWS = between(LANE, JOINTS_L, ['r', '', 'r', 'lr', 'r', 'r', 'r', '', 'lr', 'l', 'l', 'l', '']);
const END = { u0: 4.2, u1: 8.72, cells: [[4.2, 5.62], [5.62, 7.3], [7.3, 8.72]] as const };

const round = (o: number): LocalXZ[] => [...COURT.path(12, COURT.length + o, o), ...LANE.path(-o, LANE.length + o, o), ...COURT.path(-o, 12, o)];

function brickwork(): RoofPart[] {
  const panel = (S: Side, u0: number, u1: number): RoofPart => course(S.path(u0, u1, 0), L0, EAVE, 0.4, BRICK, false);
  const panels = (w: readonly Opening[]): RoofPart[] => w.slice(1).map((next, i) => panel(next.S, w[i]!.u1, next.u0));
  const turned = (a: LocalXZ[], b: LocalXZ[]): RoofPart => course([...a, ...b.slice(1)], L0, EAVE, 0.4, BRICK, false);
  const joint = (S: Side) => (u: number): RoofPart => bar(S, u - 0.016, u + 0.016, L0, EAVE, -0.06, 0.012, '#bdb1a2');
  const jambs = (w: readonly Opening[]): RoofPart[] => w.flatMap(({ S, u0, u1 }) => [
    course([S.at(u0 + 0.004, 0), S.at(u0 + 0.004, -REVEAL - 0.05)], L0, EAVE, 0.06, BRICK, false), course([S.at(u1 - 0.004, -REVEAL - 0.05), S.at(u1 - 0.004, 0)], L0, EAVE, 0.06, BRICK, false),
  ]);
  const ends: Opening[] = [SOUTH, WEST].map((S) => ({ S, u0: END.u0, u1: END.u1, air: '' }));
  return [
    ...panels(COURT_WINDOWS), ...panels(LANE_WINDOWS),
    turned(COURT.path(COURT.length - EDGE, COURT.length, 0), SOUTH.path(0, END.u0, 0)), turned(SOUTH.path(END.u1, DEEP, 0), LANE.path(0, EDGE, 0)),
    turned(LANE.path(LANE.length - EDGE, LANE.length, 0), WEST.path(0, END.u0, 0)), turned(WEST.path(END.u1, DEEP, 0), COURT.path(0, EDGE, 0)),
    ...jambs([...COURT_WINDOWS, ...LANE_WINDOWS, ...ends]),
    ...nearOnly([...JOINTS_C.map(joint(COURT)), ...JOINTS_L.map(joint(LANE))]),
  ];
}

const slabs = (): RoofPart[] => [
  course(round(0.03), SOFFIT, L0, 0.8, CONCRETE),
  ...FLOORS.slice(1).map((y) => course(round(0.02), y - 0.29, y, 0.36, CONCRETE)),
  strip(COURT, 0.4, COURT.length - 0.4, -BACK + 0.02, -0.01, SOFFIT - 0.02, SOFFIT, LINING), strip(LANE, 0.4, LANE.length - 0.4, -BACK + 0.02, -0.01, SOFFIT - 0.02, SOFFIT, LINING),
  ...nearOnly([...COURT_WINDOWS, ...LANE_WINDOWS, { S: SOUTH, ...END }, { S: WEST, ...END }].flatMap(({ S, u0, u1 }) => [...FLOORS.slice(1).map((y) => y - 0.29), EAVE].map((y) => bar(S, u0, u1, y - 0.015, y + 0.005, -REVEAL, 0, LINING)))),
  course(round(0.04), EAVE, TOP, 0.36, CONCRETE), course(round(0.07), TOP - 0.05, TOP + 0.02, 0.34, '#d9d9d3'),
  course(round(-0.3), EAVE, ROOF + 0.01, 0.68, GRAVEL),
  course(round(-0.31).reverse(), ROOF - 0.05, TOP + 0.02, 0.05, '#d9d9d3'),
];

function windows(): RoofPart[] {
  const fill = ({ S, u0, u1 }: Opening): RoofPart => course(S.path(u0 - 0.02, u1 + 0.02, -REVEAL, 1.5), L0, EAVE, 0.45, PANEL, false);
  const all = [...COURT_WINDOWS, ...LANE_WINDOWS], panes: StripWindow[] = [], grilles: RoofPart[] = [], posts: RoofPart[] = [];
  const air = (S: Side, a: number, b: number, y: number): void => {
    grilles.push(bar(S, a, b, y + 0.17, y + 0.7, -REVEAL - 0.05, -REVEAL + 0.03, '#cbc4b3'), bar(S, a + 0.05, b - 0.05, y + 0.22, y + 0.65, -REVEAL - 0.05, -REVEAL + 0.045, GRILLE));
  };
  for (const { S, u0, u1, air: a } of all) for (const y of FLOORS) {
    const m = (u0 + u1) / 2, one = u1 - u0 < 2;
    for (const [p, q] of one ? [[u0, u1]] as const : [[u0, m], [m, u1]] as const) panes.push(pane(S, p, q, y + SILL, y + HEAD, -REVEAL, [1, 1], glass()));
    if (a === 'w') air(S, u0 + 0.2, u1 - 0.17, y);
    if (a.includes('l')) air(S, u0 + 0.13, m - 0.2, y);
    if (a.includes('r')) air(S, m + 0.2, u1 - 0.13, y);
  }
  for (const S of [SOUTH, WEST]) {
    for (const y of FLOORS) for (const [k, [p, q]] of END.cells.entries()) panes.push(pane(S, p, q, y + SILL, y + HEAD, -REVEAL, k === 1 ? [1, 1, 1] : [1, 1], k === 1 ? '#363a40' : glass()));
    for (const u of [END.u0 + 0.05, 5.62, 7.3, END.u1 - 0.05]) posts.push(bar(S, u - 0.05, u + 0.05, L0, EAVE, -REVEAL - 0.05, -REVEAL + 0.11, FRAME));
  }
  return [...all.map(fill), ...[SOUTH, WEST].map((S) => fill({ S, u0: END.u0, u1: END.u1, air: '' })), { type: 'stripWindows', windows: panes, bar: 0.07, deep: 0.08, out: 0.03, colour: FRAME }, ...nearOnly([...grilles, ...posts])];
}

const PIER = 0.31;
const piers = (): RoofPart[] => [
  ...([[COURT, JOINTS_C], [LANE, JOINTS_L]] as const).flatMap(([S, js]) => js.map((u) => bar(S, u - PIER, u + PIER, 0, SOFFIT + 0.02, -BACK - 0.12, -0.05, CONCRETE))),
  ...[[3.1, 3.85], [9.07, 9.82]].map(([a, b]) => bar(SOUTH, a!, b!, 0, SOFFIT + 0.02, -0.95, -0.3, CONCRETE)),
];

interface Bay { S: Side; u0: number; u1: number; sill: number; lights: number; bars: readonly number[]; air?: readonly [number, number] }
function groundFloor(): RoofPart[] {
  const panes: StripWindow[] = [], fine: RoofPart[] = [], walls: RoofPart[] = [], o = -BACK, H = SOFFIT;
  const bay = ({ S, u0, u1, sill, lights, bars, air }: Bay, glasses: readonly string[]): void => {
    if (sill > 0.2) walls.push(course(S.path(u0 - 0.05, u1 + 0.05, o + 0.02), 0, sill, 0.12, BRICK));
    else walls.push(course(S.path(u0 - 0.05, u1 + 0.05, o + 0.05), 0, sill, 0.15, KERB));
    const cut = Math.max(1, Math.min(lights, S.path(u0, u1, o, 2.2).length > 2 ? Math.ceil(lights / 2) : 1)), per = lights / cut;
    for (const i of range(cut)) {
      const a = u0 + (i * (u1 - u0)) / cut, b = u0 + ((i + 1) * (u1 - u0)) / cut;
      panes.push(pane(S, a, b, sill, H, o, range(Math.max(1, Math.round(per))).map(() => 1), glasses[i % glasses.length]!));
      for (const y of bars) fine.push(bar(S, a, b, y - 0.035, y + 0.035, o - 0.03, o + 0.1, FRAME));
    }
    if (air) fine.push(bar(S, air[0], air[1], 0.16, 0.62, o - 0.03, o + 0.05, '#cbc4b3'), bar(S, air[0] + 0.05, air[1] - 0.05, 0.21, 0.57, o - 0.03, o + 0.065, GRILLE));
  };
  const from = (J: readonly number[], i: number): readonly [number, number] => [J[i]! + PIER, J[i + 1]! - PIER];
  const DARK = '#2c3134', CURTAIN = '#b5b0a4', DIM = '#50524f';

  bay({ S: COURT, u0: 0.75, u1: JOINTS_C[0]! - PIER, sill: 1.22, lights: 3, bars: [2.02] }, [DIM]);
  for (const i of range(4)) { const [u0, u1] = from(JOINTS_C, i); bay({ S: COURT, u0, u1, sill: 1.22, lights: 6, bars: [2.02], ...(i === 0 ? {} : { air: i === 3 ? [u1 - 1.45, u1 - 0.5] : [u0 + 2.6, u0 + 3.7] }) }, i % 2 ? [CURTAIN, DIM, DARK] : [DIM, DARK, CURTAIN]); }
  for (const i of [5, 6, 7, 8, 9]) { const [u0, u1] = from(JOINTS_C, i); bay({ S: COURT, u0, u1, sill: 0.14, lights: 4, bars: [2.2] }, i === 9 ? [DIM] : [DARK]); }

  const [g0, g1] = [GATE[0] + PIER, GATE[1] - PIER], F = wallFrame(COURT.at(g0, -HALL), COURT.at(g1, -HALL), COURT.at((g0 + g1) / 2, -4)), c = F.length / 2;
  const glassed = (s0: number, s1: number, y0: number, y1: number, lights: number[], colour: string): void => { panes.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: +(y1 - y0).toFixed(3), lights, glass: colour }); };
  glassed(0, c - 1, 0.12, H - 0.06, [1, 1], DARK); glassed(c - 1, c + 1, 2.25, H - 0.06, [1], DARK); glassed(c + 1, F.length, 0.12, H - 0.06, [1, 1], DARK);
  glassed(c - 1, c + 1, 0.04, 2.25, [1, 1], '#3a4145');
  walls.push(F.slab(0, c - 1, -0.02, 0.1, 0, 0.14, KERB), F.slab(c + 1, F.length, -0.02, 0.1, 0, 0.14, KERB));
  for (const s of [c - 0.93, c - 0.07, c + 0.07, c + 0.93]) fine.push(F.slab(s - 0.06, s + 0.06, -0.02, 0.12, 0.02, 2.23, FRAME));
  for (const s of [c - 0.17, c + 0.17]) fine.push(F.slab(s - 0.03, s + 0.03, 0.1, 0.2, 0.85, 0.5, '#b9bcbe'));
  fine.push(F.slab(c - 0.93, c + 0.93, -0.02, 0.12, 0.02, 0.22, FRAME), F.slab(F.length - 0.95, F.length - 0.5, 0.02, 0.12, 1.35, 0.6, '#cfd9e2'));
  walls.push({ type: 'block', outline: [COURT.at(g0, -BACK), COURT.at(g1, -BACK), COURT.at(g1, -HALL), COURT.at(g0, -HALL)], y: H - 0.07, height: 0.07, colour: LINING });

  const J = JOINTS_L;
  walls.push(course(LANE.path(J[0]! + PIER - 0.05, 6.45, o + 0.02), 0, H, 0.12, BRICK));
  bay({ S: LANE, u0: 6.4, u1: J[1]! - PIER, sill: 0.55, lights: 2, bars: [], air: [7.6, 9] }, [DARK]);
  for (const i of [1, 2, 3, 4]) { const [u0, u1] = from(J, i); bay({ S: LANE, u0, u1, sill: 0.55, lights: 5, bars: [], air: [u0 + 3.1, u0 + 4.2] }, i % 2 ? [DIM] : [DARK]); fine.push(...sash(LANE, u0 + 3 * (u1 - u0) / 5, u0 + 4 * (u1 - u0) / 5, 0.55, 1.35, o)); }
  { const [u0, u1] = from(J, 5); bay({ S: LANE, u0, u1, sill: 0.55, lights: 4, bars: [] }, [DARK, DIM]); fine.push(bar(LANE, u1 - 1.25, u1 - 0.05, 1.7, H, o - 0.03, o + 0.12, '#5b574e'), ...range(6).map((k) => bar(LANE, u1 - 1.2, u1 - 0.1, 1.8 + k * 0.19, 1.86 + k * 0.19, o, o + 0.16, '#3b3833'))); }
  {
    const [u0, u1] = from(J, 6), d0 = u0 + 0.12, d1 = d0 + 0.95;
    walls.push(course(LANE.path(u0 - 0.05, u1 + 0.05, o + 0.02), 0, H, 0.12, BRICK));
    panes.push(pane(LANE, d0, d1, 0.04, 2.12, o + 0.04, [1], '#4b4f4c'));
    fine.push(bar(LANE, d0 + 0.05, d1 - 0.05, 0.02, 0.35, o, o + 0.14, FRAME), bar(LANE, d0 + 0.05, d1 - 0.05, 0.98, 1.12, o, o + 0.14, FRAME), bar(LANE, d0 + 0.3, d0 + 0.62, 1.2, 1.5, o, o + 0.135, '#e4e4de'),
      bar(LANE, d1 + 0.12, d1 + 0.36, 1.25, 1.72, o, o + 0.06, '#dcdcd6'), bar(LANE, d1 + 0.62, d1 + 1.42, 0.85, 1.95, o, o + 0.07, '#d8d8d2'), bar(LANE, d1 - 0.05, d1 + 0.25, 2.25, 2.5, o, o + 0.25, '#3c3a36'));
  }
  bay({ S: LANE, u0: from(J, 7)[0], u1: from(J, 7)[1], sill: 0.55, lights: 6, bars: [1.17, 1.8], air: [J[8]! - 1.85, J[8]! - 0.55] }, [DARK, DIM, CURTAIN]);
  bay({ S: LANE, u0: from(J, 8)[0], u1: from(J, 8)[1], sill: 0.55, lights: 6, bars: [1.17, 1.8], air: [J[8]! + 1.6, J[8]! + 2.7] }, [CURTAIN, DARK, CURTAIN]);
  for (const [i, k] of [[7, 1], [7, 4], [8, 1], [8, 4]] as const) { const [u0, u1] = from(J, i), w = (u1 - u0) / 6; fine.push(...sash(LANE, u0 + k * w, u0 + (k + 1) * w, 1.17, 1.8, o)); }
  for (const i of [9, 10, 11, 12]) { const [u0, u1] = from(J, i); bay({ S: LANE, u0, u1, sill: 1.18, lights: i === 12 ? 6 : 5, bars: [1.82], ...(i < 11 ? {} : { air: i === 11 ? [u0 + 0.25, u0 + 1.4] : [u1 - 2.2, u1 - 0.9] }) }, i % 2 ? [CURTAIN, DIM] : [DIM, CURTAIN]); }
  bay({ S: LANE, u0: J[13]! + PIER, u1: LANE.length - 0.75, sill: 1.18, lights: 3, bars: [1.82], air: [J[13]! + 0.5, J[13]! + 1.75] }, [CURTAIN]);

  walls.push(course([LANE.at(LANE.length - 0.8, o + 0.02), WEST.at(BACK - 0.02, -0.35), WEST.at(DEEP - BACK + 0.02, -0.35), COURT.at(0.8, o + 0.02)], 0, H, 0.12, BRICK));
  walls.push(course([SOUTH.at(BACK - 0.05, -PORCH), SOUTH.at(DEEP - BACK + 0.05, -PORCH)], 0, H, 0.12, BRICK));
  panes.push(pane(SOUTH, 5.2, 6.2, PLATFORM + 0.02, PLATFORM + 2.15, -PORCH + 0.02, [1], '#3a3a36'));
  fine.push(bar(SOUTH, 5.25, 6.15, PLATFORM + 0.02, PLATFORM + 0.95, -PORCH, -PORCH + 0.13, '#4a3a30'), bar(SOUTH, 10.2, 11, 0.55, 1.05, -PORCH - 0.03, -PORCH + 0.06, '#55595e'));
  walls.push({ type: 'block', outline: [SOUTH.at(0.6, -0.01), SOUTH.at(DEEP - 0.6, -0.01), SOUTH.at(DEEP - 0.6, -PORCH), SOUTH.at(0.6, -PORCH)], y: H - 0.07, height: 0.07, colour: LINING });
  walls.push(strip(WEST, 0.4, DEEP - 0.4, -0.36, -0.01, H - 0.02, H, LINING));
  return [...walls, { type: 'stripWindows', windows: panes, bar: 0.08, deep: 0.1, out: 0.03, colour: FRAME }, ...nearOnly(fine)];
}
function sash(S: Side, u0: number, u1: number, y0: number, y1: number, o: number): RoofPart[] {
  const b = 0.09, t = o + 0.12;
  return [bar(S, u0, u1, y1 - b, y1, o, t, FRAME), bar(S, u0, u1, y0, y0 + b, o, t, FRAME), bar(S, u0, u0 + b, y0, y1, o, t, FRAME), bar(S, u1 - b, u1, y0, y1, o, t, FRAME)];
}

function roofs(): RoofPart[] {
  const { u0, u1, d0, d1 } = PH, ring = (g: number): LocalXZ[] => [...COURT.path((u0 + u1) / 2, u1 + g, -d0 + g), ...COURT.path(u1 + g, u0 - g, -d1 - g), ...COURT.path(u0 - g, (u0 + u1) / 2, -d0 + g)];
  const pale = (y0: number, y1: number, g: number, colour: string, depth: number): RoofPart => ({ type: 'wallCourse', path: ring(g), y: y0, height: +(y1 - y0).toFixed(2), depth, colour, ...(g ? {} : { surface: 'brick' as const, mortar: '#b9b8b4' }) });
  const box = (u: number, d: number, w: number, l: number, h: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [ROOF - 0.05, ROOF + h].flatMap((y) => [[u - w / 2, d - l / 2], [u + w / 2, d - l / 2], [u + w / 2, d + l / 2], [u - w / 2, d + l / 2]].map(([a, b]) => { const [x, z] = COURT.at(a!, -b!); return [x, y, z] as const; })) });
  const E = COURT.length - 31.36;
  return [
    pale(ROOF - 0.2, PENT + 0.1, 0, '#c4c3bf', 0.4), pale(PENT + 0.02, PENT + 0.24, 0.05, '#dcdcd8', 0.4), { type: 'wallCourse', path: ring(-0.34).reverse(), y: PENT - 0.05, height: 0.29, depth: 0.05, colour: '#dcdcd8' },
    box(E + 1.7, 5.1, 1.1, 1.9, 1.15, '#cfd0cc'),
    ...nearOnly([
      ...[-0.45, 0.45].map((k) => box(E + 1.7, 5.1 + k, 0.75, 0.75, 1.2, '#33373a')), box(E + 1.7, 5.1, 0.9, 1.6, 0.25, '#55585a'),
      bar(COURT, u1 - 1.4, u1 - 0.95, PENT - 0.95, PENT - 0.6, -d0 - 0.05, -d0 + 0.05, '#2f3234'),
      ...[[12, 9.5], [4.6, 5.6], [E + 17, 9.2]].flatMap(([u, d]) => [box(u!, d!, 0.75, 0.75, 0.45, '#c9cac6'), box(u!, d!, 0.4, 0.4, 0.95, '#d6d7d3'), box(u! + 0.2, d!, 0.7, 0.42, 0.95, '#d6d7d3')]),
      ...[[7, 7.4], [16.2, 5.2], [21, 8.6], [E + 8, 3.6], [E + 13.5, 6.3], [E + 21, 7.7]].map(([u, d]) => box(u!, d!, 0.18, 0.18, 0.5, '#5b5e5f')),
    ]),
  ];
}

const planters = (): RoofPart[] => BEDS.flatMap(({ u, far = u, o }) => {
  const mid = (u[0] + u[1]) / 2, w = 0.24;
  const outline = (g: number): LocalXZ[] => [...COURT.path(far[0] + g, far[1] - g, o[1] - g), ...COURT.path(u[1] - g, mid, o[0] + g), ...COURT.path(mid, u[0] + g, o[0] + g)];
  const start = COURT.at((far[0] + far[1]) / 2, o[1]), line = [start, ...COURT.path((far[0] + far[1]) / 2, far[1], o[1]).slice(1), ...COURT.path(u[1], u[0], o[0]), ...COURT.path(far[0], (far[0] + far[1]) / 2, o[1])];
  return [course(line, 0, BED_TOP, w, KERB), { type: 'block', outline: outline(0.1), y: 0, height: BED_TOP - 0.03, colour: '#4b3f31' } satisfies RoofPart];
});

function fence(): RoofPart[] {
  const a = 7.3, b = 37.8, o = 1.7, y0 = 0.35, y1 = 1.95, step = 0.27, n = Math.round((b - a) / step), posts = Math.round((b - a) / 2.43);
  const back = (u: number): Side => ({ length: o + BACK, at: (v, t) => LANE.at(u + t, o - v), path: (p, q, t) => [LANE.at(u + t, o - p), LANE.at(u + t, o - q)] });
  const returns = [back(a), back(b)], reach = o - 0.02;
  return [
    strip(LANE, a - 0.12, b + 0.12, o - 0.15, o + 0.15, 0, y0, KERB),
    strip(LANE, a, b, -BACK + 0.05, o - 0.12, 0, 0.06, STEEL, 1.1),
    ...[y0 + 0.12, y1 - 0.14].map((y) => strip(LANE, a, b, o - 0.03, o + 0.03, y, y + 0.06, IRON, 1.1)),
    ...returns.flatMap((S) => [y0 + 0.12, y1 - 0.14].map((y) => bar(S, 0, reach, y, y + 0.06, -0.03, 0.03, IRON))),
    ...returns.map((S) => bar(S, 0, 0.12, 0, y1, -0.05, 0.05, IRON)),
    ...nearOnly([
      ...range(posts + 1).map((i) => bar(LANE, a + (i * (b - a)) / posts - 0.045, a + (i * (b - a)) / posts + 0.045, y0 - 0.02, y1 - 0.02, o - 0.045, o + 0.045, IRON)),
      ...range(n).flatMap((i) => { const u = a + (i + 0.5) * step; return [picket(LANE, u - 0.055, o, y0 + 0.06, y1, 0.035, IRON), picket(LANE, u + 0.055, o, y0 + 0.06, y1, 0.035, IRON)]; }),
      ...returns.flatMap((S) => range(12).map((i) => picket(S, 0.15 + i * 0.13, 0, y0 - 0.25, y1, 0.035, IRON))),
    ]),
  ];
}

function ground(): RoofPart[] {
  const flat = (u0: number, u1: number, o0: number, o1: number, h: number, colour: string): RoofPart => ({ type: 'block', outline: [SOUTH.at(u0, o0), SOUTH.at(u1, o0), SOUTH.at(u1, o1), SOUTH.at(u0, o1)], y: 0, height: h, colour });
  const e = DEEP - 0.12, rail = (S: Side, u0: number, u1: number, o: number, foot: number, top: number, n: number): RoofPart[] => [
    bar(S, u0, u1, top - 0.05, top, o - 0.03, o + 0.03, STEEL), bar(S, u0, u1, (top + foot) / 2 - 0.02, (top + foot) / 2 + 0.03, o - 0.025, o + 0.025, STEEL),
    ...nearOnly(range(n + 1).map((i) => { const u = u0 + 0.03 + (i * (u1 - u0 - 0.06)) / n; return bar(S, u - 0.03, u + 0.03, foot, top - 0.02, o - 0.03, o + 0.03, STEEL); })),
  ];
  const E: Side = { length: PORCH, at: (u, o) => SOUTH.at(DEEP + o, -u), path: (p, q, o) => [SOUTH.at(DEEP + o, -p), SOUTH.at(DEEP + o, -q)] };
  const n = LANE.length;
  return [
    flat(0.6, DEEP, -PORCH, 0, PLATFORM, KERB), flat(0.6 - TREAD, 0.7, -PORCH + 0.2, 0, PLATFORM / 2, KERB),
    ...rail(SOUTH, 8.4, e, -0.1, PLATFORM, PLATFORM + 0.95, 3), ...rail(E, 0.12, 2.95, -0.12, PLATFORM, PLATFORM + 0.95, 2),
    strip(LANE, n - 4.1, n - 0.3, -BACK + 0.1, 1.35, 0, 0.06, '#5d5a54', 9),
    bar(LANE, n - 4.1, n - 0.3, 0, 0.14, 1.35, 1.5, KERB), bar(LANE, n - 4.2, n - 4.05, 0, 0.14, -BACK + 0.1, 1.5, KERB),
    ...rail(LANE, n - 4.1, n - 0.3, 1.42, 0.14, 1.08, 12),
  ];
}

function fittings(): RoofPart[] {
  const F = wallFrame(SOUTH.at(0, 0), SOUTH.at(DEEP, 0), SOUTH.at(6, -4)), J = JOINTS_L, k = J[8]!, name = 'MARGARET ADDISON HALL';
  const conduit = LANE.path(3, 70, 0, 1.6).length;
  return nearOnly([
    ...[0, 2, 4, 6, 9, 11].map((i) => bar(LANE, J[i]! - 0.17, J[i]! + 0.17, 3.2, 3.42, 0, 0.24, '#4d4538')),
    ...range(conduit).map((i) => bar(LANE, 3 + (i * 67) / conduit, 3 + ((i + 1) * 67) / conduit, 3.3, 3.34, -0.02, 0.07, '#8b8a84')),
    bar(LANE, 40.86, 40.95, L0, TOP, -0.04, 0.09, '#453028'),
    bar(LANE, k - 0.54, k - 0.38, 0, 1.3, -0.4, -0.24, '#8a2c27'), ...range(3).map((i) => bar(LANE, k - 0.5, k - 0.42, 0.7 + i * 0.22, 0.78 + i * 0.22, -0.25, -0.22, '#c9c4ba')), bar(LANE, k - 1.4, k - 0.5, 0.1, 0.19, -0.42, -0.32, '#2a2a2a'),
    bar(LANE, k - 1.45, k - 1.3, 0, 0.28, -0.42, -0.28, '#8a2c27'), bar(LANE, k - 0.4, k + 0.18, 0.3, 0.38, -0.12, -0.04, '#2a2a2a'), bar(LANE, k + 0.1, k + 0.18, 0.3, 1.25, -0.07, 0.03, '#2a2a2a'),
    bar(LANE, J[7]! - 0.2, J[7]! + 0.2, 1.35, 1.9, -0.07, -0.03, '#e3e2dc'), bar(LANE, 26.5, 26.95, 1.05, 1.6, 1.72, 1.76, '#e6e5df'),
    bar(LANE, k - 0.18, k - 0.03, 1.32, 1.62, -0.07, 0.08, '#c9c8c2'), bar(LANE, k + 0.05, k + 0.3, 1.2, 1.42, -0.07, 0.1, '#8d9093'),
    ...lettering(F, 9.35, 3.2, 0.17, name, '#e8e6de', { bold: 0.18, t: 0.03, deep: 0.05 }),
    bar(SOUTH, 9.2, 9.7, 1.65, 1.95, -0.32, -0.24, '#d7e0e8'),
  ]);
}

export default {
  osm: 'w12873822',
  name: 'Margaret Addison Hall',
  style: 'blank', wall: BRICK, trim: CONCRETE, glass: '#4d4f4f',
  roof: GRAVEL,
  doors: [{ wall: COURT.at((GATE[0] + GATE[1]) / 2, -HALL - 0.2), width: 1.5, height: 2, shape: 'rect' }],
  roofParts: [...brickwork(), ...slabs(), ...windows(), ...piers(), ...groundFloor(), ...roofs(), ...planters(), ...fence(), ...ground(), ...fittings()],
} satisfies BuildingProfile;
