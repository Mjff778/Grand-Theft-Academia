import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { GLASS, METAL, parts195 } from '../profiles/kit/mccaul-195-tower.ts';
import { NO_195 } from '../profiles/kit/orde-murray-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_195.osm, archetype: 'tower', front: lot(NO_195).ab(0.1, 20), note: '195 McCaul Street', wall: METAL, roof: '#8c8e8b', trim: '#565b61', glass: GLASS, material: 'metal',
    bands: [{ material: 'metal', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: parts195(),
  },
];

export default entries;
