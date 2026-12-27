/**
 * Street furniture placed by rule (design doc 5.21): what street-furniture.ts returns and furniture-mesh.ts draws.
 * Plain TypeScript: no three.js, so that tools/ can call the placement too.
 */

/**
 * street-lamp: a tall lamp on an arm, over a road; path-lamp: a short post-top lamp on campus and in parks;
 * bench; bin; bike-rack: a row of inverted-U hoops side by side (by building doors); bike-ring: one post-and-ring stand at the kerb.
 */
export const FURNITURE_KINDS = ['street-lamp', 'path-lamp', 'bench', 'bin', 'bike-rack', 'bike-ring'] as const;
export type FurnitureKind = (typeof FURNITURE_KINDS)[number];

export interface FurnitureItem {
  kind: FurnitureKind;
  /** Metres: the foot of a lamp, bin or ring; the middle of a bench or a row of hoops. */
  x: number; z: number;
  /** Radians, 0 faces north (-z), counter-clockwise seen from above: the item faces (-sin yaw, -cos yaw). A lamp's arm reaches, a bench's sitter looks, that way; hoops stand side by side across it, the bikes along it. */
  yaw: number;
  /** Hoops in a bike-rack; 1 for everything else. */
  count: number;
  /** One entry a parked bike: which hoop (0 for a ring) and which side of it. Empty for other kinds. */
  bikes: readonly { hoop: number; side: -1 | 1 }[];
  /** 0 to 1, the same on every run: for picking colours and small turns. */
  seed: number;
}

/**
 * Sizes the placement and the models must agree on, metres. A street lamp's light hangs `reach` out from its foot at
 * `headY`; a path lamp's sits on its post. `length` runs across the facing, `depth` along it.
 */
export const FURNITURE_DIMS = {
  streetLamp: { headY: 8.6, reach: 2.3, foot: 0.4 },
  pathLamp: { headY: 3.9, foot: 0.35 },
  bench: { length: 1.8, depth: 0.65 },
  bin: { length: 0.65, depth: 0.6 },
  /** Hoops `gap` apart; with bikes a rack is `depth` deep. */
  rack: { gap: 0.9, depth: 1.8 },
  /** A ring with bikes on both sides: the bikes stand along the kerb, across the facing. */
  ring: { length: 1.8, depth: 1.1 },
  /** The square cut in the paving round a tree in a pit. */
  pit: { side: 1.5 },
} as const;
