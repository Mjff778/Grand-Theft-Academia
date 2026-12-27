import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { BRICK, flats, GREY, JOINT, ROOF } from '../profiles/kit/spadina-710.ts';
import { BROWN, CONCRETE, GLASS, tower, wing } from '../profiles/kit/spadina-720.ts';
import { GLASS as BLUE, GREY as PANEL, mosaic, PALE } from '../profiles/kit/spadina-736.ts';
import { NO_710, NO_720, NO_720N, NO_736, T710, T720, T736 } from '../profiles/kit/spadina-bloor-plan.ts';

const entries: StreetEntry[] = [
  {
    osm: NO_710.osm, archetype: 'low-rise', front: lot(NO_710).ab(233, T710.b1), note: '710 Spadina Avenue', wall: BRICK, roof: ROOF, trim: GREY, material: 'brick', doors: [], roofShape: { shape: 'flat' },
    bands: [{ to: T710.first, material: 'brick', mortar: JOINT, window: 'none' }, { material: 'brick', mortar: JOINT, window: { width: 1.5, height: 1.25 }, floor: T710.floor, spacing: 3.3, firstSill: 0.95 }], parts: flats(),
  },
  {
    osm: NO_720.osm, archetype: 'tower', front: lot(NO_720).ab(275, T720.tower.b1), note: '720 Spadina Avenue', wall: BROWN, roof: '#8d877b', trim: CONCRETE, glass: GLASS, material: 'concrete', roofShape: { shape: 'flat' },
    bands: [{ to: 17.2, material: 'concrete', window: 'none' }, { material: 'concrete', window: { width: 2.4, height: 1.9 }, floor: 2.677, spacing: 3.0, firstSill: 0.2 }], parts: tower(),
  },
  { osm: NO_720N.osm, archetype: 'low-rise', front: lot(NO_720N).ab(291, T720.wing.b1), note: '720 Spadina Avenue, the north wing', wall: CONCRETE, roof: '#8d877b', trim: BROWN, material: 'concrete', bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: wing() },
  {
    osm: NO_736.osm, archetype: 'tower', front: lot(NO_736).ab(319, T736.front), note: '736 Spadina Avenue', wall: PANEL, roof: '#8b857b', trim: PALE, glass: BLUE, material: 'panel', roofShape: { shape: 'flat' },
    bands: [{ to: T736.first, material: 'panel', mortar: '#3e444d', window: 'none' }, { material: 'panel', mortar: '#3e444d', window: { width: 2.2, height: 1.75 }, floor: T736.floor, spacing: 2.75, firstSill: 1 }], parts: mosaic(),
  },
];

export default entries;
