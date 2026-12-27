import { PITCH_LIMIT, type FlyState } from './fly-camera.ts';

/**
 * The start camera from a `cam=x,y,z,yaw,pitch` query parameter (world metres, radians; yaw 0 looks north and grows
 * turning left; pitch clamped to ±PITCH_LIMIT), or `fallback` when the parameter is missing or not five finite numbers.
 */
export function startFromQuery(search: string, fallback: FlyState): FlyState {
  const raw = new URLSearchParams(search).get('cam');
  if (raw === null) return fallback;
  const parts = raw.split(',');
  if (parts.length !== 5 || parts.some((p) => p.trim() === '')) return fallback;
  const n = parts.map(Number);
  if (!n.every(Number.isFinite)) return fallback;
  const [x, y, z, yaw, pitch] = n as [number, number, number, number, number];
  return { x, y, z, yaw, pitch: Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, pitch)) };
}
