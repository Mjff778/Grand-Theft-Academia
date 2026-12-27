import type { BuildingProfile } from '../appearance/profile.ts';
import { duo, pairHouse, profileOf } from './kit/baldwin-henry-pair.ts';
import { NO_40 } from './kit/baldwin-henry-plan.ts';

const h = pairHouse(NO_40, 1);

export default profileOf(h, NO_40.osm, '40 Baldwin Street', duo(h, { number: '40', door: '#5a5850', light: '#d8c79a' })) satisfies BuildingProfile;
