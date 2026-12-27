/** The traffic module's public face (design doc 5.20.7): the cars that drive round the viewer. Other modules import only this file. */
import type { Car } from './cars.ts';

export type { Car } from './cars.ts';

export interface TrafficQuery {
  /** Every car on the road, where its front axle stands. */
  cars(): readonly Car[];
  /** The car whose body comes within `margin` metres of the point, null for none. */
  carAt(x: number, z: number, margin: number): Car | null;
}

declare module '../core/services.ts' {
  interface Services { traffic: TrafficQuery }
}
