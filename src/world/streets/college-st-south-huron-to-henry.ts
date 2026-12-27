import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, StreetMaterial } from '../appearance/street-profile.ts';
import { lot, type AB, type House } from '../profiles/kit/baldwin-north-plan.ts';
import { CLAD, DECK, residence, SEAM } from '../profiles/kit/college-203.ts';
import { condominium, GLAZED, LINE, ROOF } from '../profiles/kit/college-231.ts';
import { MID, NO_191, NO_195, NO_199, NO_203, NO_231 } from '../profiles/kit/college-beverley-plan.ts';
import { BROWN, BROWN_MORTAR, buns, CREAM, CREAM_MORTAR, kitchens, pub, RED, RED_MORTAR } from '../profiles/kit/college-shops.ts';

const entry = (house: House, archetype: 'tower' | 'low-rise', at: AB, note: string, wall: string, roof: string, trim: string, material: StreetMaterial, parts: RoofPart[], mortar?: string): StreetEntry =>
  ({ osm: house.osm, archetype, front: lot(house).ab(...at), note, wall, roof, trim, material, bands: [{ material, window: 'none', ...(mortar ? { mortar } : {}) }], roofShape: { shape: 'flat' }, doors: [], parts }) as StreetEntry;

const entries: StreetEntry[] = [
  entry(NO_231, 'tower', [38, 0.3], '231 College Street, on the Huron Street corner', GLAZED, ROOF, LINE, 'metal', condominium()),
  entry(NO_203, 'tower', [60, -1.6], '203 College Street, on the Beverley Street corner', CLAD, DECK, SEAM, 'panel', residence(), SEAM),
  entry(NO_199, 'low-rise', [MID[199], -1.3], '199 College Street', CREAM, '#4c5057', '#aeb0ad', 'painted-brick', kitchens(), CREAM_MORTAR),
  entry(NO_195, 'low-rise', [MID[195], -1.3], '195 College Street', BROWN, '#6b6866', '#4b4139', 'brick', buns(), BROWN_MORTAR),
  entry(NO_191, 'low-rise', [MID[191], -1.3], '191 College Street, on the Henry Street corner', RED, '#7d4a3c', '#b9b2a2', 'brick', pub(), RED_MORTAR),
];

export default entries;
