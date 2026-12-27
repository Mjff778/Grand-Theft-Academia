/** Elm: a vase, narrow below and arching out to a broad top; small leaves, late to turn. */
import type { TreeModel } from '../tree-registry.ts';

const elm: TreeModel = {
  species: 'elm',
  shape: {
    seed: 37, clumps: 44, clumpSize: 0.28, leaves: 9600, limbs: 9, leader: 0.35, litter: 130,
    envelope: (y) => Math.min(1, 0.42 + 0.95 * y) * Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 0.66) / 0.36) ** 2)),
    leaf: { length: 0.18, width: 0.115, half: [[0.3, 1], [0.65, 0.8]], droop: 0.5 },
  },
  colours: { summer: '#5a7333', autumn: ['#b9a03a', '#a98f36'], turned: [0, 0.5, 2.2], bark: '#6a6058' },
  trunk: 0.018,
};
export default elm;
