import type { BuildingProfile } from '../appearance/profile.ts';
import { blockHalf } from './kit/beverley-east-block.ts';

export default blockHalf({
  k: -1, no: '241', upper: [[8.5, 9.6], [11.64, 12.79]], attic: [[8.75, 9.6], [11.78, 12.63]], ground: [8.46, 9.55], cellar: [[8.0, 8.95], [9.65, 10.2]], doors: [[11.5, 12.3], [12.65, 13.45]], pipes: [7.32, 10.7],
}) satisfies BuildingProfile;
