import type { RoofPart } from '../../appearance/profile.ts';
import type { Kit, P3 } from './baldwin-north-pieces.ts';

export const chainLink = (K: Kit, path: readonly P3[]): RoofPart[] => path.slice(1).flatMap((q, i) => {
  const p = path[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.4)), at = (t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  return K.fence(Array.from({ length: n + 1 }, (_, j) => at(j / n)), 1.05, '#7d8483', { pitch: 0.12, width: 0.012, thick: 0.02 });
});
