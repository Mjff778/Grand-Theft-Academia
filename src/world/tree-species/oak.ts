/** Red and white oak: a heavy, broad crown on thick limbs, long lobed leaves; turns late, to russet. */
import type { TreeModel } from '../tree-registry.ts';

const oak: TreeModel = {
  species: 'oak',
  shape: {
    seed: 53, clumps: 42, clumpSize: 0.33, leaves: 8800, limbs: 9, leader: 0.5, litter: 160,
    envelope: (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.45) / 0.58) ** 2)) ** 0.7,
    leaf: { length: 0.25, width: 0.165, half: [[0.38, 0.85], [0.6, 0.6]], droop: 0.3 },
  },
  colours: { summer: '#4d672d', autumn: ['#9a5a2c', '#a8712f', '#8e4329'], turned: [0, 0.5, 2.6], bark: '#5a534c' },
  trunk: 0.022,
};
export default oak;
