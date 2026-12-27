import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, stroke } from './kit/baldwin-north-pieces.ts';
import { chance, garageKit } from './kit/cecil-south-lane.ts';
import { G1 } from './kit/henry-east-south-plan.ts';

const RED = '#8c3f31', SEAM = '#78362a', FASCIA = '#a2512f', LEAF = '#5f4636', DARK = '#33302e';
const { K, around } = garageKit(G1, { brick: RED, mortar: SEAM, frame: '#8a8780', sill: false }), { a0, a1, b0, b1, top } = G1, F = K.lift(K.front(a0, a1, b1), 0.05), N = K.lift(K.west(a0, b0, b1), 0.09);
const front = (): RoofPart[] => {
  const w = (a1 - a0 - 0.8) / 3;
  return [
    ...range(3).flatMap((i): RoofPart[] => { const p = a0 + 0.2 + i * (w + 0.2), q = p + w; return [K.on(F, p, q, 0.02, 2.2, 0.06, LEAF), ...nearOnly([0.55, 1.1, 1.65].map((y) => K.on(F, p, q, y - 0.012, y + 0.012, 0.066, '#4b372a'))), ...nearOnly(range(3).map((j) => K.on(F, p + ((j + 1) * w) / 4 - 0.01, p + ((j + 1) * w) / 4 + 0.01, 0.05, 2.17, 0.066, '#4b372a')))]; }),
    ...range(4).map((i) => K.on(F, a0 + i * (w + 0.2), a0 + 0.2 + i * (w + 0.2), 0, 2.3, 0.1, DARK)), K.slab(a0 - 0.05, b1, a1 + 0.05, b1 + 0.16, 2.28, 3.0, FASCIA), ...nearOnly(range(34).map((i) => K.on(K.front(a0, a1, b1 + 0.16), a0 + i * 0.207, a0 + 0.012 + i * 0.207, 2.3, 2.98, 0.006, '#874327', 0))),
  ];
};
const mural = (): RoofPart[] => nearOnly([K.on(N, b0 + 0.4, b1 - 0.4, 0.25, 2.2, 0.012, '#8d8f90'), ...painted(N.F, range(9).map((i) => { const s = 0.8 + i * 0.52, h = 0.6 + chance(i) * 0.9; return stroke([s, 0.5 + chance(i + 20) * 0.4, s + 0.35 * (chance(i + 40) - 0.3), 0.9 + h, 0.2, 0.13]); }), '#2b2c2e', 0.02), ...painted(N.F, range(6).map((i) => { const s = 1.0 + i * 0.75; return stroke([s, 1.0 + chance(i + 7) * 0.7, s + 0.5, 0.8 + chance(i + 11) * 0.9, 0.09, 0.07]); }), '#c9c8c3', 0.028)]);
export default {
  osm: G1.osm, name: 'Garage beside 1 Henry Street', style: 'blank', wall: RED, roof: '#4a4848', trim: FASCIA, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [around(0, top - 0.05, 0.07, RED), ...front(), ...mural(), K.slab(a0 - 0.08, b0 - 0.08, a1 + 0.08, b1 + 0.1, top - 0.02, top + 0.08, '#4a4848'), ...K.joinery()],
} satisfies BuildingProfile;
