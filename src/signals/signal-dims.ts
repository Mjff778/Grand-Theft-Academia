/**
 * The measures of the traffic lights (design doc 5.23) that the models (signal-models.ts) and the rule that places the
 * poles (tools/world-pipeline/signals/poles.ts) must agree on. Plain TypeScript: no three.js, so that tools/ can load it.
 */
/** Metres. */
export const SIGNAL_DIMS = {
  pole: { height: 6.4, foot: 0.36, r0: 0.1, r1: 0.075 },
  /** Mast arms come in these lengths; the tip stands so much higher than where the arm leaves the pole. */
  arms: [2.4, 4.6, 6.7],
  rise: { 2.4: 0.6, 4.6: 0.85, 6.7: 1.1 },
  /** The lowest point of a head over the road, of one beside it, and of a head for people: the last two hang one over the other on a pole. */
  clear: { road: 4.9, side: 3.75, people: 2.75 },
  /** From the middle of the housing: its size, and each lens's height and width. Red is the larger. */
  cars: { width: 0.36, height: 0.92, depth: 0.2, board: 0.125, lens: [{ y: 0.27, size: 0.3 }, { y: -0.05, size: 0.2 }, { y: -0.325, size: 0.2 }] },
  people: { width: 0.4, height: 0.82, depth: 0.22, lens: [{ y: 0.205, size: 0.3 }, { y: -0.205, size: 0.3 }] },
} as const;
