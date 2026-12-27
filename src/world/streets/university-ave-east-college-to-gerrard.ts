import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, StreetMaterial } from '../appearance/street-profile.ts';
import { lot, type AB, type House } from '../profiles/kit/baldwin-north-plan.ts';
import { bridge, GREEN, ROOF, SILVER, westTower } from '../profiles/kit/mars-tower.ts';
import { NO_BR, NO_MT } from '../profiles/kit/university-east-plan.ts';

const tower = (house: House, at: AB, note: string, wall: string, roof: string, trim: string, material: StreetMaterial, parts: RoofPart[]): StreetEntry =>
  ({ osm: house.osm, archetype: 'tower', front: lot(house).ab(...at), note, wall, roof, trim, material, bands: [{ material, window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts });

const entries: StreetEntry[] = [
  tower(NO_MT, [1.4, 50], '661 University Avenue, the west tower of MaRS', GREEN, ROOF, SILVER, 'plain', westTower()),
  tower(NO_BR, [41.6, 92], 'The bridge from MaRS to the hospital', '#8f9da2', '#a5a8a6', SILVER, 'plain', bridge()),
];

export default entries;
