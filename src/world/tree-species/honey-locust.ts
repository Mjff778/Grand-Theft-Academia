/** Honey locust: an airy, spreading, flat-topped crown of fine leaflets that lets the light through; turns clear yellow. */
import type { TreeModel } from '../tree-registry.ts';

const honeyLocust: TreeModel = {
  species: 'honey-locust',
  shape: {
    seed: 23, clumps: 34, clumpSize: 0.3, leaves: 9000, limbs: 7, leader: 0.45, litter: 160,
    envelope: (y) => Math.min(1, 0.5 + 0.75 * y) * Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 0.62) / 0.4) ** 2)),
    leaf: { length: 0.24, width: 0.085, half: [[0.3, 1], [0.7, 0.8]], droop: 0.45 },
  },
  colours: { summer: '#7c8c3a', autumn: ['#d2b23c', '#cda83a'], turned: [0.03, 0.85, 2.1], bark: '#5d5249' },
  trunk: 0.015,
};
export default honeyLocust;
