import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const DEG = 17.75, O: LocalXZ = [-18.8, 15.8];
const C = Math.cos((DEG * Math.PI) / 180), S = Math.sin((DEG * Math.PI) / 180);
const CENTRE = [423.7842, -259.6185] as const, GRID = packGrid(DEG, CENTRE);
const A0 = O[0] * C - O[1] * S, B0 = O[0] * S + O[1] * C;
export const corner = (p: UV): LocalXZ => GRID.corner(A0 + p[0], B0 + p[1]);
export const exact = (u: number, v: number): LocalXZ => [O[0] + u * C + v * S, O[1] + v * C - u * S];
export const at3 = (u: number, v: number, y: number): CrystalPoint => { const p = exact(u, v); return [p[0], y, p[1]]; };
export const wall = (left: UV, right: UV): Face => {
  const du = right[0] - left[0], dv = right[1] - left[1], l = Math.hypot(du, dv), m: UV = [(left[0] + right[0]) / 2 + (dv / l) * 0.5, (left[1] + right[1]) / 2 - (du / l) * 0.5];
  return GRID.wall([A0 + left[0], B0 + left[1]], [A0 + right[0], B0 + right[1]], [A0 + m[0], B0 + m[1]]);
};
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const TOP = { wing: 13.9, hall: 10.35, tower: 16.8, stage: 20.2, lantern: 22.2 } as const;
export const CAP = 0.14;

export const WING = { w: 3.6, e: 52.2, s: -3.75, n: -15.25 } as const;
export const HALL = { w: 0, e: 19, s: 0, n: -18.5 } as const;
export const PART = 1.15;
export const HALLS: readonly (readonly UV[])[] = [[[PART, HALL.s], [4.6, -6], [HALL.e, -6], [HALL.e, HALL.s], [11.2, HALL.s]], [[HALL.w, HALL.n], [HALL.e, HALL.n], [HALL.e, WING.n], [HALL.e, -6], [4.6, -6], [PART, HALL.s], [HALL.w, HALL.s]]];
export const MODULE = 1.82, WEST = 1.746, END = 49.22;
export const ENDS = [-3.75, -7.45, -11.55, -15.25] as const;

export const TOWER = { u: 15.2, v: -0.45 } as const;
export const octagon = (r: number, half: number): UV[] =>
  ([[half, -r], [r, -half], [r, half], [half, r], [-half, r], [-r, half], [-r, -half], [-half, -r]] as const).map(([a, b]) => [TOWER.u + a, TOWER.v + b]);
export const BODY = { r: 4, half: 2.08 } as const, STAGE = { r: 2.16, half: 1.14 } as const, LANTERN = { r: 1.2, half: 0.66 } as const;
const back = TOWER.v - BODY.r - WING.s;
export const JOIN = { w: TOWER.u - BODY.half + back, e: TOWER.u + BODY.half - back } as const;
export const WINGS: readonly (readonly UV[])[] = [[[WING.w, WING.n], [HALL.e, WING.n], [JOIN.e, WING.s], [JOIN.w, WING.s], [WING.w, WING.s]], [[HALL.e, WING.n], [END, WING.n], [END, WING.s], [JOIN.e, WING.s]],
  ...[0, 1, 2].map((i) => rect(END, ENDS[i + 1]!, WING.e, ENDS[i]!))];

export const APPROACH = { wall: 22.1, thick: 0.45, v0: -2.45, v1: 3.9, top: 0.82 } as const;
export const LAMP: UV = [22.32, -2.85];
export const PLAQUE: UV = [25.6, 3.2];
export const HEDGE = { u0: 0.9, u1: 11.6, v0: 0.35, v1: 1.65, top: 1.3 } as const;

export const place = (x: number, z: number): UV => { const dx = x - CENTRE[0] - O[0], dz = z - CENTRE[1] - O[1]; return [dx * C - dz * S, dx * S + dz * C]; };
export const GARDEN: UV = place(389.5, -245.0);
const spot = (r: number, a: number): UV => [GARDEN[0] + r * Math.cos(a), GARDEN[1] + r * Math.sin(a)];
export const eight = (r: number): UV[] => Array.from({ length: 8 }, (_, i): UV => spot(r, (Math.PI * i) / 4));
export const FLAGS = eight(7.15), HEART = eight(1.2);
export const BEDS: readonly (readonly UV[])[] = [0, 1, 2, 3].map((k) => ([[2.55, 2.95], [2.6, 3.8], [0, 5.05], [-2.6, 3.8], [-2.55, 2.95]] as const).map(([a, b]): UV => { const [x, y] = ([[a, b], [-b, a], [-a, -b], [b, -a]] as const)[k]!; return [GARDEN[0] + x, GARDEN[1] + y]; }));
export const BED_WALL = 1.1;
export const BEECH = { r: 7.7, half: 0.32, top: 0.95 } as const;
const HEDGE_FEET: UV[][] = Array.from({ length: 8 }, (_, i) => i).flatMap((i) => { const p = spot(BEECH.r, (Math.PI * i) / 4), q = spot(BEECH.r, (Math.PI * (i + 1)) / 4), l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: UV = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  return [0.36, 0.64].map((t) => ([[-0.6, -0.25], [0.6, -0.25], [0.6, 0.25], [-0.6, 0.25]] as const).map(([a, b]): UV => [p[0] + d[0] * (l * t + a) - d[1] * b, p[1] + d[1] * (l * t + a) + d[0] * b])); });
export const BUSHES: readonly (readonly [p: UV, r: number, h: number])[] = [[[-4.4, -2.6], 1.15, 1.35], [[-1.5, -17], 0.95, 1.25], [[-10.6, -16.6], 0.7, 0.8], [[-15, -16.4], 0.75, 0.9]];
export const GATE: readonly UV[] = [[54.45, 4.3], [57.25, 4.5]], GUIDE: UV = [53.2, 5];

export const FENCE = { u0: -29.85, u1: -1.6, v: 4.3, h: 1.15 } as const;

export const BASIN: UV = place(420.5, -300.3);
export const BOWL = { r: 2.64, thick: 0.34, top: 0.5 } as const;

const about = (p: UV, r: number): UV[] => rect(p[0] - r, p[1] - r, p[0] + r, p[1] + r);
export interface Piece { outline: readonly UV[]; top: number }
const low = (outline: readonly UV[], top: number): Piece => ({ outline, top });
export const FEET: readonly UV[] = Array.from({ length: 7 }, (_, i): UV => [FENCE.u0 + 1.2 + (i * (FENCE.u1 - FENCE.u0 - 2.4)) / 6, FENCE.v]);
export const PIECES: readonly Piece[] = [
  low(octagon(LANTERN.r, LANTERN.half), TOP.lantern), low(octagon(STAGE.r, STAGE.half), TOP.stage - CAP), low(octagon(BODY.r, BODY.half), TOP.tower - CAP),
  ...WINGS.map((w) => low(w, TOP.wing - CAP)), ...HALLS.map((h) => low(h, TOP.hall - CAP)),
  low(rect(APPROACH.wall, APPROACH.v0 + 0.02, APPROACH.wall + APPROACH.thick, APPROACH.v1), APPROACH.top - 0.12),
  low(about(PLAQUE, 0.4), 0.1), low(HEART, 0.3), ...BEDS.map((b) => low(b, 0.3)), ...HEDGE_FEET.map((f) => low(f, 0.5)), ...BUSHES.map(([p, , h]) => low(about(p, 0.37), h * 0.4)), ...[...GATE, GUIDE].map((p) => low(about(p, 0.36), 0.1)), ...FEET.map((p) => low(about(p, 0.4), 0.1)),
  low(rect(HEDGE.u0 + 0.2, HEDGE.v0 + 0.25, HEDGE.u1 - 1.2, HEDGE.v1 - 0.25), 0.9),
  low(Array.from({ length: 12 }, (_, i): UV => { const a = (Math.PI * i) / 6; return [BASIN[0] + 2.1 * Math.cos(a), BASIN[1] + 2.1 * Math.sin(a)]; }), 0.3),
];
