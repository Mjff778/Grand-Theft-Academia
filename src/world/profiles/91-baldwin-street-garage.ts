import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, houseKit, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { GARAGE_91 as G, SO_GARAGE_91 } from './kit/baldwin-south-east-plan.ts';

const BLOCK = '#a09b90', JOINT = '#837e74', ORANGE = '#c07a35', BLACK = '#26282a';
const K = houseKit(SO_GARAGE_91, { brick: BLOCK, mortar: JOINT, frame: WHITE, sill: '#a5a198', surface: 'stone' }), { a0, a1, b0, b1 } = G, lane = K.back(a0, a1, b0), F = lane.F, L = F.length;

const roof = (): RoofPart[] => [
  K.hull('#77797a', ...[a0 - 0.1, a1 + 0.1].flatMap((a): P3[] => [[a, b0 - 0.15, G.front], [a, b1 + 0.1, G.back], [a, b0 - 0.15, 3.3], [a, b1 + 0.1, 3.3]])), K.slab(a0 - 0.12, b0 - 0.22, a1 + 0.12, b0 - 0.12, 3.62, G.front + 0.05, BLACK), ...[a0 - 0.12, a1 + 0.06].map((a) => K.hull(BLACK, ...[a, a + 0.06].flatMap((p): P3[] => [[p, b0 - 0.2, G.front + 0.03], [p, b1 + 0.12, G.back + 0.03], [p, b0 - 0.2, G.front - 0.2], [p, b1 + 0.12, G.back - 0.2]]))),
];
const painting = (): RoofPart[] => {
  const spine = range(19).map((i): readonly [number, number, number] => { const u = i / 18; return [0.95 + u * (L - 1.6), 2.15 + 0.62 * Math.sin(u * 8.2 + 0.6), 0.52 - 0.4 * u]; }), body = spine.slice(1).map(([s1, y1, w1], i): Pt[] => { const [s0, y0, w0] = spine[i]!; return stroke([s0, y0, s1, y1, w0, w1]); }), [hs, hy] = spine[0]!;
  const crest = spine.slice(1, 17).map(([s, y, w], i): Pt[] => { const [p, q] = spine[i + 2]!, l = Math.hypot(p - s, q - y), n: Pt = [-(q - y) / l, (p - s) / l]; return [[s + n[0] * w * 0.45, y + n[1] * w * 0.45], [p + n[0] * w * 0.42, q + n[1] * w * 0.42], [(s + p) / 2 + n[0] * (w * 0.5 + 0.2), (y + q) / 2 + n[1] * (w * 0.5 + 0.2)]]; });
  const mask = (s: number, y: number, r: number): RoofPart[] => [...painted(F, [disc(s, y, r, 10), [[s - r * 0.75, y - r * 0.55], [s + r * 0.75, y - r * 0.55], [s, y - r * 1.7]]], '#cfcabb', 0.045), ...painted(F, [stroke([s - r * 0.6, y + r * 0.12, s - r * 0.15, y - 0.02, 0.09, 0.05]), stroke([s + r * 0.6, y + r * 0.12, s + r * 0.15, y - 0.02, 0.09, 0.05]), stroke([s - r * 0.3, y - r * 0.85, s + r * 0.3, y - r * 0.85, 0.09, 0.09])], '#2b2422', 0.055), ...painted(F, [disc(s, y + r * 0.62, r * 0.18, 6)], '#a3402f', 0.055)];
  const crests = range(9).map((i): Pt[] => { const s = 0.15 + (i * (L - 0.3)) / 9, w = (L - 0.3) / 9; return [[s, 0.08], [s + w, 0.08], [s + w, 0.42], [s + w * 0.6, 0.62 + 0.14 * (i % 2)], [s + w * 0.25, 0.5], [s, 0.36]]; });
  return [
    bar(F, 0.03, L - 0.03, 0.05, 3.6, 0.03, ORANGE), ...painted(F, range(9).map((i): Pt[] => { const t = 0.2 + i * 0.34; return stroke([L * 0.55 + 0.5 * Math.cos(t), 3.0 + 0.1 * Math.sin(t), L * 0.55 + 2.2 * Math.cos(t), Math.min(3.5, 3.0 + 0.5 * Math.sin(t)), 0.05, 0.12]); }), '#d39a4a', 0.036),
    ...painted(F, crests, '#3f6d94', 0.042), ...nearOnly(painted(F, range(9).map((i) => stroke([0.3 + (i * (L - 0.3)) / 9, 0.4, 0.62 + (i * (L - 0.3)) / 9, 0.56, 0.05, 0.03])), '#b9c6cc', 0.05)), ...painted(F, body, '#4f8a4a', 0.045), ...painted(F, crest, '#2f5c3a', 0.045), ...nearOnly(painted(F, spine.slice(1, 16).map(([s, y, w]) => stroke([s - w * 0.2, y - w * 0.3, s + w * 0.2, y - w * 0.22, 0.05, 0.05])), '#b5b45a', 0.055)),
    ...painted(F, [[[hs - 0.55, hy - 0.05], [hs - 0.1, hy - 0.38], [hs + 0.3, hy - 0.2], [hs + 0.35, hy + 0.3], [hs, hy + 0.42], [hs - 0.45, hy + 0.2]]], '#5c9a52', 0.055), ...painted(F, [stroke([hs - 0.5, hy, hs - 0.05, hy - 0.1, 0.07, 0.03])], '#a3402f', 0.065), ...painted(F, [disc(hs - 0.05, hy + 0.18, 0.08, 8)], '#d8cf8a', 0.065), ...painted(F, [disc(hs - 0.06, hy + 0.18, 0.035, 6)], BLACK, 0.072), ...painted(F, [stroke([hs + 0.1, hy + 0.35, hs + 0.42, hy + 0.85, 0.09, 0.03]), stroke([hs - 0.08, hy + 0.38, hs + 0.1, hy + 0.92, 0.08, 0.03])], '#cfcabb', 0.055),
    ...mask(L * 0.44, 1.12, 0.3), ...mask(L * 0.8, 1.2, 0.27),
  ];
};
const yard = (): RoofPart[] => { const S = K.front(a0, a1, b1); K.sash(S, -74.4, -73.5, 1.2, 2.1, { rail: 0, lights: 2 }); return K.door(S, -71.8, -70.9, 0.02, 2.05, { frame: '#77716a', leaf: '#6b645a' }); };

export default {
  osm: SO_GARAGE_91.osm, name: 'Garage behind 91 Baldwin Street',
  style: 'blank', wall: BLOCK, roof: '#77797a', trim: BLACK, glass: GLASS, surface: 'stone', mortar: JOINT,
  roofParts: [...roof(), ...painting(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
