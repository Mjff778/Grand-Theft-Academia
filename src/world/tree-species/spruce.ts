/** Spruce, white and Colorado blue: a cone of drooping boughs in whorls, down to near the ground. Evergreen. */
import type { TreeModel } from '../tree-registry.ts';

const spruce: TreeModel = {
  species: 'spruce',
  shape: {
    seed: 89, whorled: true, clumps: 24, clumpSize: 0, leaves: 9500, limbs: 9, leader: 1, litter: 0,
    envelope: (y) => Math.max(0.02, (1 - y) ** 0.88),
    leaf: { length: 0.36, width: 0.085, half: [[0.3, 1], [0.75, 0.6]], droop: 0.3 },
  },
  colours: { summer: '#34492f', autumn: ['#4d6660'], turned: [0, 1, 2.2], bark: '#5f5048' },
  trunk: 0.014,
};
export default spruce;
