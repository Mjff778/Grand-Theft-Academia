import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_201 } from './kit/beverley-cecil-baldwin-plan.ts';
import { fannedHalf } from './kit/beverley-fan-gables.ts';

const h = fannedHalf(NO_201, -1);

export default h.profile('201 Beverley Street', h.back(1, 7.3, -25.9)) satisfies BuildingProfile;
