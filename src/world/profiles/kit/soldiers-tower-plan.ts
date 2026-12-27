import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';

export const uv = rotatedPlan(16.6);
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];

export const CORE = { hu: 4.6, hv: 4.65, top: 33.6 } as const;

export const FACES = {
  s: { n: [0, 1], r: [1, 0], half: CORE.hv },
  n: { n: [0, -1], r: [-1, 0], half: CORE.hv },
  e: { n: [1, 0], r: [0, -1], half: CORE.hu },
  w: { n: [-1, 0], r: [0, 1], half: CORE.hu },
} as const;
export type FaceKey = keyof typeof FACES;
export const FACE_KEYS = Object.keys(FACES) as FaceKey[];

export const onFace = (k: FaceKey, s: number, t: number): LocalXZ => {
  const { n, r, half } = FACES[k];
  return uv(r[0] * s + n[0] * (half + t), r[1] * s + n[1] * (half + t));
};

export const BUTTRESS = { at: 3.65, w: 1.3, rubble: [[1.5, 13.0], [1.1, 18.2], [0.7, 28.6]], pale: [0.45, 33.6] } as const;

export const PASSAGE = { half: 2.9, lifts: [[1.2, 6.65], [2.2, 6.05], [2.6, 5.05], [2.9, 4.35]] } as const;

export const DOOR_WALL = { v0: 1.95, v1: 2.7, top: 4.2, u0: -8.3, u1: -6.9, clear: 2.75 } as const;

export const SCREEN = {
  front: -10.0, back: -12.2, recess: -11.15, top: 5.55,
  north: 2.0, bays: [5.025, 8.175, 11.325], bay: 3.15, south: 15.2,
  arch: { v0: 15.2, v1: 18.9, top: 5.3, clear: 4.6 },
  end: 19.9,
} as const;

export interface Piece { outline: LocalXZ[]; top: number }

const BAY0 = SCREEN.bays[0] - SCREEN.bay / 2, BAY1 = SCREEN.bays[2] + SCREEN.bay / 2;

export const MASSING: Piece[] = [
  { outline: rect(-CORE.hu, -CORE.hv, CORE.hu, CORE.hv), top: CORE.top },
  ...[...BUTTRESS.rubble].reverse().flatMap(([out, top]) => FACE_KEYS.flatMap((k) => [-1, 1].map((d) => {
    const c = d * BUTTRESS.at, w = BUTTRESS.w / 2;
    return { outline: [onFace(k, c - w, -0.3), onFace(k, c + w, -0.3), onFace(k, c + w, out), onFace(k, c - w, out)], top };
  }))),
  { outline: rect(SCREEN.back, SCREEN.north, SCREEN.recess, SCREEN.south), top: SCREEN.top },
  { outline: rect(SCREEN.recess, SCREEN.north, SCREEN.front, BAY0), top: SCREEN.top },
  { outline: rect(SCREEN.recess, BAY0, SCREEN.front, BAY1), top: SCREEN.top },
  { outline: rect(SCREEN.recess, BAY1, SCREEN.front, SCREEN.south), top: SCREEN.top },
  { outline: rect(SCREEN.back, SCREEN.arch.v0, SCREEN.front, SCREEN.arch.v1), top: SCREEN.arch.top },
  { outline: rect(SCREEN.back, SCREEN.arch.v1, SCREEN.front, SCREEN.end), top: 5.0 },
  { outline: rect(SCREEN.front, DOOR_WALL.v0, -CORE.hu + 0.1, DOOR_WALL.v1), top: DOOR_WALL.top },
];

export interface Lift { at: LocalXZ; clear: number; outline: LocalXZ[] }
const lift = (at: UV, clear: number, u0: number, v0: number, u1: number, v1: number): Lift => ({ at: uv(...at), clear, outline: rect(u0, v0, u1, v1) });

export const LIFTS: Lift[] = [
  ...PASSAGE.lifts.flatMap(([half, clear], i) => {
    const inner = i ? PASSAGE.lifts[i - 1]![0] : 0, v = CORE.hv + 0.1;
    if (!i) return [lift([0, 0], clear, -half, -v, half, v)];
    return [-1, 1].map((d) => lift([d * (inner + half) / 2, 0], clear, Math.min(d * (inner - 0.3), d * half), -v, Math.max(d * (inner - 0.3), d * half), v));
  }),
  lift([SCREEN.front - 0.5, SCREEN.bays[1]], 4.7, SCREEN.recess, BAY0, SCREEN.front + 0.1, BAY1),
  lift([SCREEN.front - 1, (SCREEN.arch.v0 + SCREEN.arch.v1) / 2], SCREEN.arch.clear, SCREEN.back - 0.1, SCREEN.arch.v0, SCREEN.front + 0.1, SCREEN.arch.v1),
  lift([(DOOR_WALL.u0 + DOOR_WALL.u1) / 2, (DOOR_WALL.v0 + DOOR_WALL.v1) / 2], DOOR_WALL.clear, DOOR_WALL.u0, DOOR_WALL.v0 - 0.1, DOOR_WALL.u1, DOOR_WALL.v1 + 0.1),
];
