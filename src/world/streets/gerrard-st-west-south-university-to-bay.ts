import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { LU, LV, NO_LU, NO_LV } from '../profiles/kit/gerrard-south-plan.ts';
import { DARK, partsLivmore, ROOF as ROOF_LV, TRIM as TRIM_LV } from '../profiles/kit/livmore.ts';
import { CONCRETE, partsLucliff, ROOF, TRIM } from '../profiles/kit/lucliff-place.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_LU.osm, archetype: 'tower', front: lot(NO_LU).ab(90, LU.office.b0 + 0.1), note: '77 Gerrard Street West, LuCliff Place', wall: CONCRETE, roof: ROOF, trim: TRIM, material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: partsLucliff(),
  },
  {
    osm: NO_LV.osm, archetype: 'tower', front: lot(NO_LV).ab(16, LV.shop.b0 + 0.1), note: '55 Gerrard Street West, The Livmore', wall: DARK, roof: ROOF_LV, trim: TRIM_LV, material: 'metal',
    bands: [{ material: 'metal', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: partsLivmore(),
  },
];

export default entries;
