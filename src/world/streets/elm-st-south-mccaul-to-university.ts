import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, StreetMaterial } from '../appearance/street-profile.ts';
import { lot, type AB, type House } from '../profiles/kit/baldwin-north-plan.ts';
import { BLOCK, BROWN, CLAD, coop, market, METAL, PALE as PARK, park, SAND } from '../profiles/kit/elm-street-south.ts';
import { NO_159, NO_175, NO_522, NO_MI, NO_OPL } from '../profiles/kit/elm-street-plan.ts';
import { BLUE, institute, PALE, ROOF } from '../profiles/kit/michener.ts';
import { CONCRETE, FRAME, ROOF as DECK, university } from '../profiles/kit/university-522.ts';

const tower = (house: House, at: AB, note: string, wall: string, roof: string, trim: string, material: StreetMaterial, parts: RoofPart[], mortar?: string): StreetEntry =>
  ({ osm: house.osm, archetype: 'tower', front: lot(house).ab(...at), note, wall, roof, trim, material, bands: [{ material, window: 'none', ...(mortar ? { mortar } : {}) }], roofShape: { shape: 'flat' }, doors: [], parts });

const entries: StreetEntry[] = [
  tower(NO_MI, [33, 20.9], '222 St. Patrick Street, the Michener Institute', PALE, ROOF, BLUE, 'concrete', institute()),
  tower(NO_175, [107, 20.4], '175 Elm Street, Hastings Co-op', SAND, '#8d877c', BROWN, 'brick', coop(), '#c1b69e'),
  { ...tower(NO_159, [150, 19.4], '159 Elm Street, on the Simcoe Street corner', BLOCK, '#74736f', CLAD, 'stone', market(), '#a39a8d'), archetype: 'low-rise' } as StreetEntry,
  tower(NO_OPL, [158, 50], 'One Park Lane, the north-west tower', PARK, '#8f8a80', METAL, 'brick', park(), '#d6ccb6'),
  tower(NO_522, [217, 60], '522 University Avenue', FRAME, DECK, CONCRETE, 'concrete', university()),
];

export default entries;
