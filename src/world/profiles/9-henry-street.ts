import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { LOOK, pairHouse } from './kit/henry-east-pair.ts';
import { NO_9 } from './kit/henry-east-south-plan.ts';

const h = pairHouse(NO_9, -1, { number: '9', door: '#4a5a50', siding: { colour: '#5f3a30', kind: 'siding', mortar: '#513128' } }), { K } = h;
export default {
  osm: NO_9.osm, name: '9 Henry Street', style: 'blank', wall: LOOK.paint, roof: LOOK.tiles, trim: LOOK.white, glass: GLASS, surface: 'painted-brick', mortar: LOOK.seam,
  doors: [{ wall: h.doorAt, width: 0.92, height: 2.2, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.porch(), ...h.behind(), K.paving(155.35, 7.1, 156.5, 11.9, '#918d86'), K.slab(152.35, 5.4, 154.35, 9.0, 0, 0.11, '#625441'), ...wireFence(K, [[152.3, 10.9], [155.2, 10.9], [155.2, 7.3]], 1.05, '#454c48'), ...shrub(K, 153.0, 9.9, 0.55, 1.15, 901, ['#6b5d45', '#77684e', '#5c4f3b']), ...shrub(K, 154.2, 9.9, 0.55, 1.05, 902, ['#6b5d45', '#77684e', '#5c4f3b']), ...K.joinery(),
  ],
} satisfies BuildingProfile;
