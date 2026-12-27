import type { BuildingProfile } from '../appearance/profile.ts';
import { blockHalf } from './kit/beverley-east-block.ts';

export default blockHalf({
  k: 1, no: '239', upper: [[14.45, 15.6], [17.7, 18.85]], attic: [[14.68, 15.53], [17.78, 18.63]], ground: [17.68, 18.84], cellar: [[16.9, 17.5], [18.1, 19.1]], doors: [[13.9, 14.7], [14.95, 15.7]], pipes: [13.7, 16.68, 19.9], flat: '#7a7870',
}) satisfies BuildingProfile;
