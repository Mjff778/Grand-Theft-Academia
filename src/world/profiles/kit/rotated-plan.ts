import type { LocalXZ } from '../../appearance/profile.ts';

export const rotatedPlan = (deg: number): ((a: number, b: number) => LocalXZ) => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return (a, b) => [Math.round((a * c + b * s) * 100) / 100, Math.round((b * c - a * s) * 100) / 100];
};
