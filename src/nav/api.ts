/** The nav module's public face (design doc 5.20.9): the walk graph, the places where people stand and sit, and the lanes cars drive; path finding later. Other modules import only this file. */
import type { DriveGraph } from './drive-graph.ts';
import type { Spot } from './spots.ts';
import type { WalkGraph } from './walk-graph.ts';

export { DriveGraph, type Crossing, type DriveLane, type DrivePath, type DriveTurn } from './drive-graph.ts';
export { roomRight, TURNING, WalkGraph, type WalkEdge } from './walk-graph.ts';
export { readSpots, type Spot } from './spots.ts';
export type { WalkKind, WalkZone } from './nav-format.ts';

export interface NavService { readonly walk: WalkGraph; readonly drive: DriveGraph; readonly spots: readonly Spot[] }

declare module '../core/services.ts' {
  interface Services { nav: NavService }
}
