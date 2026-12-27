import type { BuildingProfile } from '../appearance/profile.ts';
import { at63 } from './kit/charles-corner-plan.ts';
import { charlesStreetHouse, HOUSE_LOOK } from './kit/charles-street-house.ts';

export default { osm: 'w30430628', name: 'Stephenson House', ...HOUSE_LOOK, roofParts: charlesStreetHouse(at63) } satisfies BuildingProfile;
