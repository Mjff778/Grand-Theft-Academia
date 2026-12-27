import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, StreetMaterial } from '../appearance/street-profile.ts';
import { lot, type AB, type House } from '../profiles/kit/baldwin-north-plan.ts';
import { CONCRETE, east200, west222, WHITE } from '../profiles/kit/elm-place.ts';
import { BEIGE, corner } from '../profiles/kit/elm-street-corner.ts';
import { NO_180, NO_200, NO_222 } from '../profiles/kit/elm-street-plan.ts';

const tower = (house: House, at: AB, note: string, wall: string, roof: string, trim: string, material: StreetMaterial, parts: RoofPart[]): StreetEntry =>
  ({ osm: house.osm, archetype: 'tower', front: lot(house).ab(...at), note, wall, roof, trim, material, bands: [{ material, window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts });

const entries: StreetEntry[] = [
  tower(NO_222, [0, -30], '222 Elm Street, Elm Place West', WHITE, '#8f8b82', CONCRETE, 'concrete', west222()),
  tower(NO_200, [36, 0], '200 Elm Street, Elm Place East', CONCRETE, '#8f8b82', WHITE, 'concrete', east200()),
  tower(NO_180, [82, 3.4], '176 and 180 Elm Street, on the St. Patrick Street corner', BEIGE, '#85827a', '#a8a396', 'concrete', corner()),
];

export default entries;
