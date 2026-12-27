import type { BuildingProfile } from '../appearance/profile.ts';
import { duo, pairHouse, profileOf } from './kit/baldwin-henry-pair.ts';
import { NO_42 } from './kit/baldwin-henry-plan.ts';

const h = pairHouse(NO_42, -1);

export default profileOf(h, NO_42.osm, '42 Baldwin Street', duo(h, { number: '42', door: '#2f5f86', light: '#d8c79a' })) satisfies BuildingProfile;
