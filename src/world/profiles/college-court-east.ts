import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_EAST } from './kit/college-beverley-plan.ts';
import { flats } from './kit/college-court.ts';

export default flats(NO_EAST, 0, { east: false, steps: true, name: 'College and Beverley Flats, East Block' }) satisfies BuildingProfile;
