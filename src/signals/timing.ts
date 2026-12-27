/** What the traffic lights show at a moment (design doc 5.23): functions of the time alone. `t`: seconds the lights have run. */
import type { Axis, PackSignal, PackWalk } from './signal-format.ts';

export type Light = 'green' | 'amber' | 'red';
export interface WalkLight { show: 'walk' | 'countdown' | 'hand'; /** Whole seconds the countdown shows; 0 when it does not. */ left: number }

/** Seconds into the signal's round. */
export function clockAt(signal: PackSignal, t: number): number {
  const c = (t - signal.offset) % signal.cycle;
  return c < 0 ? c + signal.cycle : c;
}

/** What the cars of a street see. */
export function carsAt(signal: PackSignal, axis: Axis, t: number): Light {
  const { green, amber, red } = signal.phases[axis], c = clockAt(signal, t);
  return c >= green && c < amber ? 'green' : c >= amber && c < red ? 'amber' : 'red';
}

/** What people at either end of a walk see. */
export function peopleAt(signal: PackSignal, walk: PackWalk, t: number): WalkLight {
  const c = clockAt(signal, t) - signal.phases[walk.phase].start;
  if (c < 0 || c >= walk.walk + walk.count) return { show: 'hand', left: 0 };
  return c < walk.walk ? { show: 'walk', left: 0 } : { show: 'countdown', left: Math.ceil(walk.walk + walk.count - c) };
}
