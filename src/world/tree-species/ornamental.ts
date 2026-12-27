/** Small garden trees (serviceberry, crabapple, pear, lilac): low, round, fine-leaved; orange and wine red by October. */
import type { TreeModel } from '../tree-registry.ts';

const ornamental: TreeModel = {
  species: 'ornamental',
  shape: {
    seed: 97, clumps: 26, clumpSize: 0.36, leaves: 6500, limbs: 7, leader: 0.4, litter: 110,
    envelope: (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.45) / 0.58) ** 2)),
    leaf: { length: 0.13, width: 0.075, half: [[0.32, 1], [0.68, 0.8]], droop: 0.25 },
  },
  colours: { summer: '#5f7536', autumn: ['#a34a28', '#7d3230', '#b37c30'], turned: [0.02, 0.9, 1.7], bark: '#5c5149' },
  trunk: 0.016,
};
export default ornamental;
