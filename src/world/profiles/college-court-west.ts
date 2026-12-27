import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_WEST } from './kit/college-beverley-plan.ts';
import { flats } from './kit/college-court.ts';

export default flats(NO_WEST, 2, { east: true, steps: true, door: true, name: 'College and Beverley Flats, West Block' }) satisfies BuildingProfile;
