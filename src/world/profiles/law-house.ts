import type { BuildingProfile } from '../appearance/profile.ts';
import { at65 } from './kit/charles-corner-plan.ts';
import { charlesStreetHouse, HOUSE_LOOK } from './kit/charles-street-house.ts';

export default { osm: 'w30430627', name: 'Law House', ...HOUSE_LOOK, roofParts: charlesStreetHouse(at65) } satisfies BuildingProfile;
