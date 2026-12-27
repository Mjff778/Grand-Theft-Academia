import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, painted, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { lone } from './kit/cecil-south-plan.ts';
import { LONG as G } from './kit/henry-west-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const CONC = '#8f8a7d', TAN = '#9c9079', GREEN = '#5d6358', MAROON = '#5a4544', DARK = '#3b4440', WHITE = '#aeb2ab', LEAF = '#66806b', RED = '#a4523f';
const K = houseKit(lone(G), { brick: CONC, mortar: '#7e796d', frame: GREEN, sill: false, surface: 'stone' }), { a0, a1, b0, b1, middle: m, top } = G, S = K.lift(K.front(a0, a1, b1), 0.02);
const door = (p: number, q: number, y: number, leaf: string, seam: string) => [K.on(S, p, q, 0.02, y, 0.03, leaf), ...nearOnly(range(6).map((i) => K.on(S, p, q, 0.25 + i * 0.32, 0.27 + i * 0.32, 0.037, seam)))];

export default {
  osm: G.osm, name: 'Garages west of the lane behind Henry Street', style: 'blank', wall: CONC, roof: '#7b766c', trim: GREEN, glass: GLASS, surface: 'stone', mortar: '#7e796d',
  roofParts: [
    ...([[a0 - 0.15, m, 0.3, 3.2, '#7b766c'], [m, a1 + 0.1, 0.25, 3.0, '#5f625d']] as const).map(([p, q, over, y, colour]) => K.hull(colour, ...[0, 0.12].flatMap((t): P3[] => [[p, b1 + over, y - t], [q, b1 + over, y - t], [q, b0 - 0.1, top + 0.08 - t], [p, b0 - 0.1, top + 0.08 - t]]))),
    K.hull(TAN, ...[b1, b1 - 0.2].flatMap((b): P3[] => [[a0, b, 2.3], [m, b, 2.3], [a0, b, 3.1], [m, b, 3.1]])), ...nearOnly(range(26).map((i) => { const a = a0 + ((i + 0.5) * (m - a0)) / 26; return K.on(S, a - 0.008, a + 0.008, 2.42, 3.05, 0.02, '#81765f'); })), K.on(S, a0, m, 2.2, 2.42, 0.1, CONC), K.on(S, m, a1, 2.3, 2.94, 0.08, GREEN),
    ...[a0 + 0.2, a0 + 3.75, m - 0.2].map((a) => K.slab(a - 0.2, b1 - 0.1, a + 0.2, b1 + 0.12, 0, 2.3, '#9a9588')), ...[m + 0.35, m + 3.9, a1 - 0.12].map((a) => K.slab(a - 0.1, b1 - 0.1, a + 0.1, b1 + 0.08, 0, 2.35, GREEN)),
    ...door(a0 + 0.45, a0 + 3.5, 2.15, WHITE, '#969a93'), ...door(a0 + 4.0, m - 0.45, 2.15, WHITE, '#969a93'), K.on(S, a0 + 0.5, a0 + 3.45, 1.75, 2.1, 0.036, LEAF), K.on(S, a0 + 4.05, m - 0.5, 0.2, 0.9, 0.036, LEAF), ...door(m + 0.5, m + 3.75, 2.25, MAROON, '#4a3837'), ...door(m + 4.05, a1 - 0.25, 2.25, DARK, '#2f3633'),
    ...nearOnly([...painted(S.F, [...scrawl(S.s(a0 + 0.7), S.s(a0 + 3.3), 0.9, 1.6, 4, 0.08, 11), ...scrawl(S.s(a0 + 4.2), S.s(m - 0.7), 1.0, 1.9, 4, 0.08, 23)], RED, 0.05), ...painted(S.F, [...scrawl(S.s(m + 0.6), S.s(m + 3.6), 0.4, 1.8, 6, 0.06, 37), ...scrawl(S.s(m + 4.2), S.s(a1 - 0.4), 0.7, 1.9, 4, 0.09, 53)], '#9ea1a0', 0.05)]),
  ],
} satisfies BuildingProfile;
