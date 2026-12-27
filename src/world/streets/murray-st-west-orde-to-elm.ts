import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { BEIGE, DECK, partsGarage } from '../profiles/kit/murray-garage.ts';
import { NO_40 } from '../profiles/kit/orde-murray-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_40.osm, archetype: 'tower', front: lot(NO_40).ab(78.2, 60), note: '40 Murray Street, parking garage', wall: BEIGE, roof: DECK, trim: '#bdb7ac', material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: partsGarage(),
  },
];

export default entries;
