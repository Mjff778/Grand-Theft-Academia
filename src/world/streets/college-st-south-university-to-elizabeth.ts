import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { BRICK, LIME, MORTAR, oldFront, ROOF } from '../profiles/kit/mars-hospital.ts';
import { laboratories } from '../profiles/kit/mars-labs.ts';
import { MD, NO_MD } from '../profiles/kit/university-east-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_MD.osm, archetype: 'tower', front: lot(NO_MD).ab(MD.mid + 12, MD.base), note: '101 College Street, MaRS Discovery District', wall: BRICK, roof: ROOF, trim: LIME, material: 'brick',
    bands: [{ material: 'brick', mortar: MORTAR, window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: [...oldFront(), ...laboratories()],
  },
];

export default entries;
