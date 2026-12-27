/**
 * The traffic lights' file, public/data/world/signals.json (design doc 5.23): which junctions have lights, when each goes
 * green, and where the poles stand. Written by `npm run world:nav` in the same run as nav.json, whose lane and edge numbers
 * it uses. Plain TypeScript, shared by the game and the pipeline.
 */
export const SIGNAL_PACK_VERSION = 1;

/** 0: north–south, 1: east–west, by the street grid. */
export type Axis = 0 | 1;
export type Side = 'N' | 'E' | 'S' | 'W' | 'middle';

/** One way over the road, kerb to kerb; over a median it is several edges of the walk graph. */
export interface PackWalk {
  /** Walk graph edges in order. */
  edges: number[];
  /** Which arm it crosses. */
  side: Side;
  /** The street whose cars drive beside it, not across it. */
  phase: Axis;
  /** Seconds of the walking person, then of the countdown. */
  walk: number; count: number;
}

/** One street's turn. Seconds from the start of the cycle. */
export interface PackPhase {
  /** The lanes that end here with this light. */
  lanes: number[];
  /** The walk lights start; the cars' green, amber and red. A street no car comes on has all three at the same second. */
  start: number; green: number; amber: number; red: number;
}

export interface PackSignal {
  /** The City's number of the real one, and its name. */
  px: number; name: string;
  /** Its middle, metres. */
  x: number; z: number;
  /** The drive graph's junction. */
  junction: number;
  /** Seconds one round takes, and how far into the game's time it starts. */
  cycle: number; offset: number;
  phases: [PackPhase, PackPhase];
  walks: PackWalk[];
}

/** A pole: its foot in centimetres, the arm it carries, and its heads. Yaw as FurnitureItem.yaw, in hundredths of a radian. */
export interface PackPost {
  /** Index into `signals`. */
  signal: number;
  x: number; z: number;
  /** One of SIGNAL_DIMS.arms, and which way it reaches. */
  arm?: { yaw: number; length: number };
  heads: PackHead[];
}
export interface PackHead {
  yaw: number;
  /** For cars: whose light it shows; for people: which of the signal's walks. */
  phase?: Axis; walk?: number;
  /** At the arm's tip. */
  arm?: 1;
}

export interface SignalPack {
  version: typeof SIGNAL_PACK_VERSION;
  /** How many edges and lanes the nav.json has whose numbers are used here: another one's would mean other places. */
  nav: { edges: number; lanes: number };
  signals: PackSignal[];
  posts: PackPost[];
  /** Walk graph edges nobody takes: ways over the middle of a junction. */
  closed: number[];
}
