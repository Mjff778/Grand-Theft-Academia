import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { chelsea, CONCRETE, RAIL, ROOF } from '../profiles/kit/chelsea-hotel.ts';
import { NO_CH } from '../profiles/kit/university-east-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_CH.osm, archetype: 'tower', front: lot(NO_CH).ab(24, 0.1), note: '33 Gerrard Street West and 22 Elm Street, the Chelsea Hotel', wall: CONCRETE, roof: ROOF, trim: RAIL, material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: chelsea(),
  },
];

export default entries;
