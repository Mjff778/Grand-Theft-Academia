import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly } from './kit/baldwin-north-pieces.ts';
import { ANNEX as X, NO_ANNEX } from './kit/lansdowne-annex-plan.ts';

const BRICK = '#564c45', SEAM = '#6d625a', TRIM = '#8d8c86';
const K = houseKit(NO_ANNEX, { brick: BRICK, mortar: SEAM, frame: TRIM, sill: TRIM }), E = K.east(0, 0, X.l), N = K.back(-X.w, 0, 0);
for (const b of [1.6, 6.6]) for (const y of [1.0, 4.1]) K.sash(E, b - 0.7, b + 0.7, y, y + 1.5);
K.sash(N, -2.6, -1.2, 4.1, 5.6);

export default {
  osm: NO_ANNEX.osm, name: 'Lord Lansdowne Public School, annex',
  style: 'blank', wall: BRICK, roof: '#6e6b66', trim: TRIM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(0, 4.1), width: 1, height: 2.2, shape: 'rect' }],
  roofParts: [K.course([[-X.w, 0], [0, 0], [0, X.l], [-X.w, X.l]], X.top - 0.25, X.top + 0.12, 0.06, TRIM, undefined, undefined, { closed: true }), ...K.door(E, 3.6, 4.6, 0.02, 2.2, { frame: TRIM, leaf: '#3c4448', light: 0.4, panes: [], knob: 'r' }), ...nearOnly([K.on(E, 3.4, 4.8, 2.6, 2.7, 0.5, TRIM)]), ...K.joinery()],
} satisfies BuildingProfile;
