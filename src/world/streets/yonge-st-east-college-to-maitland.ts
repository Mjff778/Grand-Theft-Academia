import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { CONCRETE, partsCarlton, ROOF as ROOF_CT } from '../profiles/kit/carlton-tower.ts';
import { lot, type AB, type House } from '../profiles/kit/baldwin-north-plan.ts';
import { FIN, parts501, ROOF as ROOF_Y5 } from '../profiles/kit/yonge-501.ts';
import { CT, HO, NO_CT, NO_HN, NO_HP, NO_HS, NO_Y5, Y5 } from '../profiles/kit/yonge-college-plan.ts';
import { JOINT, partsBlock, partsShops, partsTower, PRECAST, ROOF } from '../profiles/kit/yonge-wood-hotel.ts';

const at = (h: House, ...p: AB) => lot(h).ab(...p);
const hotel = (h: House, b: number, note: string, parts: RoofPart[]): StreetEntry => ({
  osm: h.osm, archetype: 'tower', front: at(h, HO.front, b), note, wall: PRECAST, roof: ROOF, trim: JOINT, material: 'panel', bands: [{ material: 'panel', mortar: JOINT, window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts,
});

const entries: StreetEntry[] = [
  {
    osm: NO_CT.osm, archetype: 'tower', front: at(NO_CT, CT.front, 105), note: '2 Carlton Street, Carlton Tower', wall: CONCRETE, roof: ROOF_CT, trim: '#bcbcb7', material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: partsCarlton(),
  },
  hotel(NO_HS, 37, '475 Yonge Street, the tower on Wood Street', partsTower()),
  hotel(NO_HP, 8.8, '475 Yonge Street, the shops', partsShops()),
  hotel(NO_HN, -11, '475 Yonge Street, the block on Alexander Street', partsBlock()),
  {
    osm: NO_Y5.osm, archetype: 'tower', front: at(NO_Y5, Y5.front, -60), note: '501 Yonge Street', wall: '#5d666e', roof: ROOF_Y5, trim: FIN, material: 'metal',
    bands: [{ material: 'metal', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: parts501(),
  },
];

export default entries;
