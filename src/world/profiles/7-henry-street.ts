import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, painted, nearOnly, shrub, type Pt } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { LOOK, pairHouse } from './kit/henry-east-pair.ts';
import { NO_7 } from './kit/henry-east-south-plan.ts';

const h = pairHouse(NO_7, 1, { number: '7', door: '#6b4a3a', siding: { colour: '#7a3532', kind: 'siding', mortar: '#682d2a' } }), { K, B, G } = h;
const lozenges = nearOnly(painted(K.lift(B, 0.05).F, [-0.26, 0, 0.26].map((d): Pt[] => { const s = B.s(G.a + d), y = 2.45, r = 0.13; return [[s - r, y], [s, y - r], [s + r, y], [s, y + r]]; }), '#4a6f9a', 0.01));
export default {
  osm: NO_7.osm, name: '7 Henry Street', style: 'blank', wall: LOOK.paint, roof: LOOK.tiles, trim: LOOK.white, glass: GLASS, surface: 'painted-brick', mortar: LOOK.seam,
  doors: [{ wall: h.doorAt, width: 0.92, height: 2.2, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...lozenges, ...h.porch(), ...h.behind(), K.paving(157.05, 7.1, 158.2, 11.9, '#918d86'), K.slab(158.5, 6.7, 161.0, 9.0, 0, 0.11, '#5d5440'), ...shrub(K, 159.5, 8.0, 0.95, 2.9, 701, ['#3d5233', '#495f3d', '#31432a']), ...wireFence(K, [[158.4, 7.3], [158.4, 10.9], [161.2, 10.9]], 1.05, '#454c48'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
