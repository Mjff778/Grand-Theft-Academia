import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { G_LINK, LINK as L } from './kit/west-edge-plan.ts';

const METAL = '#8d959c', RIB = '#7a828a', DOOR = '#6d757c', EDGE = '#b9bcbb';
const K = houseKit(G_LINK, { brick: METAL, mortar: RIB, frame: '#5d646a', sill: false, surface: 'metal' }), P = L.path as readonly AB[], N = K.lift(K.back(P[0]![0], P[1]![0], P[0]![1]), 0.04);
const ribs = (l: AB, r: AB): RoofPart[] => { const S = K.lift(K.side(l, r), 0.03), n = Math.floor(S.F.length / 0.3); return nearOnly(range(n).map((i) => S.F.solid([[(i + 0.5) * 0.3 - 0.03, 0.12], [(i + 0.5) * 0.3 + 0.03, 0.12], [(i + 0.5) * 0.3 + 0.03, L.top - 0.2], [(i + 0.5) * 0.3 - 0.03, L.top - 0.2]], 0, 0.035, RIB))); };
export default {
  osm: G_LINK.osm, name: '21 Nassau Street, the link',
  style: 'blank', wall: METAL, roof: '#4c4f52', trim: EDGE, glass: GLASS, surface: 'metal', mortar: RIB,
  roofParts: [
    ...ribs(P[1]!, P[0]!), ...ribs(P[2]!, P[1]!), ...ribs(P[3]!, P[2]!), ...ribs(P[4]!, P[3]!), ...[[P[1]!, P[0]!], [P[2]!, P[1]!], [P[3]!, P[2]!], [P[4]!, P[3]!], [P[5]!, P[4]!], [P[0]!, P[5]!]].map(([l, r]) => K.course([l!, r!], L.top - 0.2, L.top + 0.14, 0.09, EDGE)),
    ...K.door(N, 23.4, 24.35, 0.02, 2.15, { frame: '#5d646a', leaf: DOOR, out: 0.07 }), K.on(N, 24.75, 25.3, 2.5, 2.95, 0.08, '#5a6066'), ...nearOnly([...range(4).map((i) => K.on(N, 24.8, 25.25, 2.56 + i * 0.1, 2.6 + i * 0.1, 0.1, '#8d959c')), K.on(N, 23.75, 24.0, 2.35, 2.5, 0.2, '#c9c9c2'), K.on(N, 24.5, 24.66, 1.2, 1.5, 0.09, '#b9bcbb')]), K.on(N, 15.3, 26.1, 0, 0.12, 0.07, '#6b6f72'),
    ...K.pipe(N, 22.9, 0.1, L.top - 0.2, '#7a828a'), K.slab(18, 124, 19.4, 125.2, L.top, L.top + 0.8, '#a4a7a6'),
  ],
} satisfies BuildingProfile;
