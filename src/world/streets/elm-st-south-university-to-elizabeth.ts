import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { GREY, LEDGE, ROOF, tower525 } from '../profiles/kit/university-525.ts';
import { NO_U5, U5 } from '../profiles/kit/university-east-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_U5.osm, archetype: 'tower', front: lot(NO_U5).ab(24, U5.b0), note: '525 University Avenue, on the Elm Street corner', wall: GREY, roof: ROOF, trim: LEDGE, material: 'plain',
    bands: [{ material: 'plain', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: tower525(),
  },
];

export default entries;
