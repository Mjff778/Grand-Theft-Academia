import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import type { AB, House } from '../profiles/kit/baldwin-north-plan.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { BRICK, crown, front, JOINT, lane, MORTAR, PANEL, podium, step1, step2, step3, step4, upper } from '../profiles/kit/spadina-664.ts';
import { BROWN, CONCRETE as PRECAST, GLASS, tower } from '../profiles/kit/spadina-666.ts';
import { NO_648, NO_650, NO_652, NO_654, NO_656, NO_666, P664, T666 } from '../profiles/kit/spadina-sussex-plan.ts';
import { barbecue, BLACK, CONCRETE, frame, hall, leaf, pair, RED_BRICK, RED_MORTAR, RENDER } from '../profiles/kit/spadina-sussex-shops.ts';

type Look = Pick<StreetEntry, 'wall' | 'roof' | 'trim' | 'material'> & { mortar?: string };
const drawn = (house: House, at: AB, note: string, { mortar, ...look }: Look, parts: RoofPart[]): StreetEntry =>
  ({ osm: house.osm, archetype: 'low-rise', front: lot(house).ab(...at), note, ...look, bands: [{ material: look.material ?? 'brick', ...(mortar ? { mortar } : {}), window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts });
const WHITE: Look = { wall: PANEL, roof: '#a3a29c', trim: '#2b2e33', material: 'panel', mortar: JOINT };
const DARK: Look = { ...WHITE, wall: BRICK, material: 'brick', mortar: MORTAR };
const piece = (key: keyof typeof P664, at: AB, what: string, parts: RoofPart[], look = WHITE): StreetEntry => drawn(P664[key], at, `664 Spadina Avenue, ${what} (orphan massing)`, look, parts);

const entries: StreetEntry[] = [
  drawn(NO_648, [5.8, 0], '648 Spadina Avenue, on the Harbord Street corner', { wall: RED_BRICK, roof: '#5b4c41', trim: '#4f463d', material: 'brick', mortar: RED_MORTAR }, hall()),
  drawn(NO_650, [10.8, 0], '650 Spadina Avenue', { wall: '#6b4a3d', roof: '#5a5a5a', trim: '#bfbbb0', material: 'brick', mortar: '#8c8073' }, barbecue()),
  drawn(NO_652, [16.1, -2], '652 Spadina Avenue', { wall: CONCRETE, roof: '#77756f', trim: '#a9adae', material: 'concrete' }, frame()),
  drawn(NO_654, [21.1, 0], '654 Spadina Avenue', { wall: BLACK, roof: '#5a5a5a', trim: '#232f44', material: 'siding' }, leaf()),
  drawn(NO_656, [27, 0], '656 and 658 Spadina Avenue', { wall: RENDER, roof: '#6d6a64', trim: '#8d9092', material: 'stucco' }, pair()),
  piece('podium', [44, -0.4], 'the brick podium', podium(), DARK),
  piece('front', [45, -2.68], 'the white front', front()),
  piece('upper', [64.8, -6.14], 'the range behind it and the glass corner', upper()),
  piece('crown', [51, -13.1], 'the top', crown()),
  piece('step4', [51, -22.4], 'the south-west corner', step4()),
  piece('step3', [55, -27.8], 'the third step of the back', step3()),
  piece('step2', [55, -34.3], 'the second step of the back', step2()),
  piece('step1', [55, -40.35], 'the first step of the back', step1()),
  piece('lane', [56, -46.42], 'the floors on the lane', lane()),
  {
    osm: NO_666.osm, archetype: 'tower', front: lot(NO_666).ab(105, T666.front), note: '666 Spadina Avenue, Spadina Towers', wall: BROWN, roof: '#7d7a74', trim: PRECAST, glass: GLASS, material: 'brick',
    bands: [{ to: T666.first, material: 'brick', mortar: '#6a554b', window: 'none' }, { material: 'brick', mortar: '#6a554b', window: { width: 2.5, height: 1.95 }, floor: T666.floor, spacing: 3.05, firstSill: 0.25 }], roofShape: { shape: 'flat' }, parts: tower(),
  },
];

export default entries;
