import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.6 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
const CENTRE: LocalXZ = [226.7, -467.7];
export type UV = readonly [u: number, v: number];
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export const corner = ([u, v]: UV): LocalXZ => { const [x, z] = uv(u, v); return [Math.round((x + CENTRE[0]) * 10) / 10 - CENTRE[0], Math.round((z + CENTRE[1]) * 10) / 10 - CENTRE[1]]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const PORCH = { half: 3, flat: 2.3, cant: 0.75, out: 1.55, arch: 1.3, ledge: 3.85, clear: 3.75, wall: 10.1, top: 11.85 } as const;
export const NORTH = { along: 0.6, wall: -15.6, out: 1.55, deep: 1.55 } as const;
export const WEST = { along: 16.2, wall: -6.95, out: 3.2, deep: 1.9 } as const;
const north = (s: number, t: number): UV => [NORTH.along + s, NORTH.wall - t];
const west = (s: number, t: number): UV => [WEST.wall - t, WEST.along + s];

export interface Piece { outline: readonly UV[]; top: number;  lift?: { at: UV; clear: number } }
const piece = (outline: readonly UV[], top: number): Piece => ({ outline, top });
const porch = (at: (s: number, t: number) => UV, out: number, deep: number): Piece[] => {
  const { half, flat, cant, arch, wall, clear } = PORCH, back = out - deep, foot = back < 0.3 ? -0.2 : back;
  return [
    ...[-1, 1].map((d) => piece([at(d * arch, -0.2), at(d * half, -0.2), at(d * half, out - cant), at(d * flat, out), at(d * arch, out)], wall)),
    { outline: [at(-arch, foot), at(arch, foot), at(arch, out), at(-arch, out)], top: wall + 0.01, lift: { at: at(0, out - 0.5), clear } },
    ...(foot > 0 ? [piece([at(-arch, -0.2), at(arch, -0.2), at(arch, foot), at(-arch, foot)], wall + 0.02)] : []),
  ];
};

export const FRONT = { u0: -3.45, u1: 4.95, v: -15.6 } as const;
export const ARM = { u0: -22.4, u1: -3.45, v0: -9.6, v1: 0.8 } as const;
export const RANGE = { u0: -6.95, u1: 9.05, v0: 0.8, v1: 19.25 } as const;
export const NE = { u1: 11.15, v0: -13.9, v1: -6.4 } as const;
export const SE = { u1: 10.95, v0: -1.3, v1: 4.95 } as const;
export const EAST = { u0: 11.15, u1: 21.4, v0: -10.1, v1: 0.8, bay: { u1: 22, v0: -6.9, v1: -2.7 } } as const;
export const MIDDLE = 10.6;
export const LANTERN: UV = [-10.3, -15.5];
export const RAMP = { u0: 9.05, u1: 12.1, foot: 19.6, v0: 9.25, v1: 11.35, y: 0.9 } as const;
const T = 0.45;

export const PIECES: Piece[] = [
  piece(rect(FRONT.u0, FRONT.v, FRONT.u1, FRONT.v + T), 13.2),
  piece(rect(FRONT.u0, -15.2, FRONT.u0 + T, -6.6), 12.1), piece(rect(FRONT.u1 - T, -15.2, FRONT.u1, -12.4), 12.1),
  piece(rect(FRONT.u0, -15.2, FRONT.u1, 1.2), 11.6),
  ...porch(north, NORTH.out, NORTH.deep),
  piece(rect(ARM.u0, ARM.v0, ARM.u0 + T, ARM.v1), 11.6),
  piece(rect(ARM.u0, ARM.v0, ARM.u1 + 0.2, ARM.v0 + T), 10.9), piece(rect(ARM.u0, ARM.v1 - T, RANGE.u0 + T, ARM.v1), 10.9),
  piece(rect(ARM.u0 + 0.2, ARM.v0 + 0.2, ARM.u1 + 0.2, ARM.v1 - 0.2), 10.3),
  piece(rect(RANGE.u0, ARM.v1 - T, RANGE.u0 + T, RANGE.v1), 10.86), piece(rect(RANGE.u0 + 0.2, 0.6, -1, RANGE.v1), 10.2), piece(rect(-1.2, 0.6, RANGE.u1, RANGE.v1), 9.2),
  ...porch(west, WEST.out, WEST.deep),
  piece(rect(NE.u1 - T, NE.v0, NE.u1, NE.v1), 10.9), piece(rect(4.7, NE.v0, NE.u1 - 0.2, NE.v1), 10.3),
  piece(rect(4.7, NE.v1 - 0.3, MIDDLE, SE.v0 + 0.3), 10.2),
  piece(rect(SE.u1 - T, SE.v0, SE.u1, SE.v1), 10.85), piece(rect(4.7, SE.v0, SE.u1 - 0.2, SE.v1), 10.29),
  piece(rect(10.36, -7.7, NE.u1 + 0.02, -6.3), 13.4),
  piece(rect(MIDDLE - 0.2, EAST.v0 + 0.2, EAST.u1 - 0.2, EAST.v1 - 0.2), 6.5),
  piece(rect(EAST.u0 - 0.2, EAST.v0, EAST.u1, EAST.v0 + T), 7), piece(rect(MIDDLE - 0.2, EAST.v1 - T, EAST.u1, EAST.v1), 7.01), piece(rect(EAST.u1 - T, EAST.v0, EAST.u1, EAST.v1), 7.02),
  piece(rect(EAST.u1 - 0.2, EAST.bay.v0, EAST.bay.u1, EAST.bay.v1), 7.2),
  piece(rect(LANTERN[0] - 0.9, LANTERN[1] - 0.9, LANTERN[0] + 0.9, LANTERN[1] + 0.9), 1.2),
  piece(rect(RAMP.u1 + 2, RAMP.v0 + 0.2, RAMP.u1 + 5.5, RAMP.v1 - 0.2), 0.1),
];
