/** Linden: a dense egg-shaped crown, taller than wide, round leaves; turns soft yellow. */
import type { TreeModel } from '../tree-registry.ts';

const linden: TreeModel = {
  species: 'linden',
  shape: {
    seed: 71, clumps: 48, clumpSize: 0.3, leaves: 9400, limbs: 8, leader: 0.75, litter: 160,
    envelope: (y) => (y < 0.35 ? 0.72 + 0.28 * Math.sin((y / 0.35) * (Math.PI / 2)) : Math.cos(((y - 0.35) / 0.67) * (Math.PI / 2)) ** 0.75),
    leaf: { length: 0.175, width: 0.16, half: [[0.15, 0.85], [0.5, 0.95]], droop: 0.45 },
  },
  colours: { summer: '#587434', autumn: ['#c4a83c', '#b99c38'], turned: [0, 0.7, 2.2], bark: '#625a51' },
  trunk: 0.019,
};
export default linden;
