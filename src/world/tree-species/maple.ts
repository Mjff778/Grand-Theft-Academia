/** Norway and sugar maple: a dense round crown, broad lobed leaves; the first to turn, yellow to red. */
import type { TreeModel } from '../tree-registry.ts';

const maple: TreeModel = {
  species: 'maple',
  shape: {
    seed: 11, clumps: 46, clumpSize: 0.31, leaves: 9200, limbs: 8, leader: 0.6, litter: 260,
    envelope: (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.42) / 0.6) ** 2)) ** 0.85,
    leaf: { length: 0.2, width: 0.21, half: [[0.3, 0.95], [0.5, 0.5]], droop: 0.35 },
  },
  colours: { summer: '#54702f', autumn: ['#b98a2a', '#b8692a', '#8f3524', '#bd9a35'], turned: [0, 0.9, 3], bark: '#6b6259' },
  trunk: 0.019,
};
export default maple;
