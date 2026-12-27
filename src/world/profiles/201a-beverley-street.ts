import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_201A } from './kit/beverley-cecil-baldwin-plan.ts';
import { hoodedHalf } from './kit/beverley-round-hoods.ts';

export default hoodedHalf(NO_201A, 1, '201A Beverley Street', '#3a4a55') satisfies BuildingProfile;
