import type { LocalXZ } from '../../appearance/profile.ts';

const TURN = (17 * Math.PI) / 180, COS = Math.cos(TURN), SIN = Math.sin(TURN);
export const BOX = { a: 41.6, b: 34.5, soffit: 18.5, roof: 55.2, rim: 56 } as const;
const MIDDLE: LocalXZ = [2.25, 1];
const SOURCE: LocalXZ = [316.4513, 327.8242], PACK: LocalXZ = [316.4224, 327.8127];

export type AB = readonly [a: number, b: number];
export const at = (a: number, b: number): LocalXZ => {
  const u = a - BOX.a / 2, v = b - BOX.b / 2;
  return [MIDDLE[0] + u * COS + v * SIN, MIDDLE[1] + v * COS - u * SIN];
};
export const corner = (a: number, b: number): LocalXZ => {
  const p = at(a, b);
  return [Math.round((p[0] + SOURCE[0]) * 10) / 10 - PACK[0], Math.round((p[1] + SOURCE[1]) * 10) / 10 - PACK[1]];
};
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const LOBBY = { a0: 3.9, b0: 3.9, a1: 35.3, b1: 30.6 } as const;
export const WELL = { a0: 17, b0: 13.5, a1: 27.4, b1: 20.6, floor: 52 } as const;
export const SIGN = { a0: 17.5, a1: 31.5, b0: 38.3, b1: 38.8, top: 0.8 } as const;
