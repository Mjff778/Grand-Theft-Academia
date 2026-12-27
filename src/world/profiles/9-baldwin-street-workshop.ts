import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { WORKS as G, WORKSHOP } from './kit/baldwin-mccaul-plan.ts';
import { bar, disc, GLASS, houseKit, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';

const BLOCK = '#a39d90', JOINT = '#8d877b', VINE = '#5f4d40';
const K = houseKit(WORKSHOP, { brick: BLOCK, mortar: JOINT, frame: '#b5b2a8', sill: '#8f897d', surface: 'stone' }), { a0, a1, b0, b1, mid, step, top } = G, lane = K.back(a0, a1, b0), F = lane.F, L = F.length;
const roof = (): RoofPart[] => {
  const rim = (p: number, q: number, r: number, s: number): RoofPart => K.slab(p, q, r, s, top - 0.02, top + 0.3, '#b1aea4'), t = 0.22;
  return [
    K.slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, mid - 0.1, top - 0.02, top + 0.07, '#c2c1ba'), K.slab(a0 + 0.1, mid - 0.2, step - 0.1, b1 - 0.1, top - 0.02, top + 0.065, '#c2c1ba'), rim(a0, b0, a1, b0 + t), rim(a0, b0 + t, a0 + t, b1), rim(a0 + t, b1 - t, step, b1), rim(step - t, mid, step, b1 - t), rim(step, mid - t, a1, mid), rim(a1 - t, b0 + t, a1, mid - t), ...K.stack(step + 0.4, mid - 0.7, 0.6, 0.6, top, top + 1.5, '#8a6a52', '#9c7f69', '#77716a', 1),
  ];
};
const front = (): RoofPart[] => {
  const vines = range(26).flatMap((i): Pt[][] => { const s = 2.2 + ((i * 0.47) % 9.4), y = 0.3 + ((i * 0.83) % 2.2), d = i % 3 ? 1 : -0.8; return [stroke([s, y, s + 0.9 * d, y + 0.75, 0.035, 0.025]), stroke([s + 0.9 * d, y + 0.75, s + 1.5 * d, y + 1.7, 0.025, 0.015])]; });
  for (const [p, w] of [[34.2, 0.95], [38.0, 0.95], [42.4, 0.95]] as const) K.sash(lane, p, p + w, 2.55, 3.65, { rail: 0, tint: '#4a4e50' });
  return [
    ...K.door(lane, 36.2, 37.2, 0.03, 2.2, { frame: '#b5b2a8', leaf: '#4c5155', knob: 'l' }), bar(F, L - 4.6, L - 1.6, 0.02, 2.35, 0.05, '#7d7a72'), ...nearOnly(painted(F, vines.filter((v) => v.every(([s, y]) => s > 0.1 && s < L - 0.1 && y < top)), VINE, 0.03)),
    ...nearOnly([...painted(F, [stroke([5.6, 1.0, 5.6, 1.7, 0.09, 0.09]), stroke([5.6, 1.7, 6.0, 1.2, 0.09, 0.09]), stroke([6.0, 1.2, 6.4, 1.75, 0.09, 0.09]), stroke([6.4, 1.75, 6.5, 1.0, 0.09, 0.09])], '#2f3133', 0.036), ...painted(F, [disc(3.0, 1.2, 0.3, 8), disc(3.7, 1.35, 0.34, 8), disc(4.4, 1.2, 0.3, 8)], '#5f97a3', 0.034), ...painted(F, [disc(3.0, 1.2, 0.17, 8), disc(3.7, 1.35, 0.2, 8), disc(4.4, 1.2, 0.17, 8)], '#a4577a', 0.04)]),
  ];
};
const yard = (): RoofPart[] => { const S = K.front(a0, step, b1), W = K.west(a0, b0, b1); K.sash(S, 33.4, 34.4, 1.6, 2.7, { rail: 0 }); K.sash(W, -31.5, -30.5, 2.4, 3.4, { rail: 0 }); return [...K.door(S, 37.0, 38.0, 0.03, 2.15, { frame: '#b5b2a8', leaf: '#5d6165' }), K.hull(BLOCK, ...([[step + 0.02, mid], [step + 0.02, mid + 0.04]] as const).flatMap(([a, b]): P3[] => [[a, b, 0], [a + 0.06, b, 0], [a, b, 0.4], [a + 0.06, b, 0.4]]))]; };
export default { osm: WORKSHOP.osm, name: 'Workshop behind 9 Baldwin Street', style: 'blank', wall: BLOCK, roof: '#c2c1ba', trim: WHITE, glass: GLASS, surface: 'stone', mortar: JOINT, roofParts: [...roof(), ...front(), ...yard(), ...K.joinery()] } satisfies BuildingProfile;
