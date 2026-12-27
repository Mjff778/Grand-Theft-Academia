import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_203A } from './kit/beverley-cecil-baldwin-plan.ts';
import { hoodedHalf } from './kit/beverley-round-hoods.ts';

export default hoodedHalf(NO_203A, -1, '203A Beverley Street', '#35465a') satisfies BuildingProfile;
