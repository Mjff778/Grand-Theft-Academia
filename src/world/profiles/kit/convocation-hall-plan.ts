import type { LocalXZ } from '../../appearance/profile.ts';

const DEG = Math.PI / 180, COS = Math.cos(16.5 * DEG), SIN = Math.sin(16.5 * DEG);
export const at = (a: number, b: number): LocalXZ => [a * COS + b * SIN, b * COS - a * SIN];
export const CENTRE = [-0.2, 2.4] as const;
export const polar = (deg: number, r: number): LocalXZ => at(CENTRE[0] + r * Math.cos(deg * DEG), CENTRE[1] - r * Math.sin(deg * DEG));

export const R_DRUM = 20, R_RING = 24.9, HALF = 5.9, FRONT = 24.8, R_BAY = 3.65;
export const FACETS = [Math.asin(HALF / R_DRUM) / DEG, 29.4, 39.8, 50.2, 60.6, 90 - Math.asin(HALF / R_DRUM) / DEG];
export const SOFFIT = 10, RING_TOP = 13, DRUM_TOP = 17.3;

export const pavilion = (deg: number) => (s: number, t: number): LocalXZ => {
  const c = Math.cos(deg * DEG), q = Math.sin(deg * DEG), r = FRONT + t;
  return at(CENTRE[0] + r * c - s * q, CENTRE[1] - r * q - s * c);
};
export const PAVILIONS = [0, 90, -90] as const;
