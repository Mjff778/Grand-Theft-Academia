import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, painted, range, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { SHOP as H, WORKSHOP } from './kit/cecil-east-plan.ts';
import { chance } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const CREAM = '#a5a190', SEAM = '#928e7e', RED = '#7b4a3c', SKY = '#8aa0b4', RENDER = '#908e88', WHITE = '#c9c7bf';
const K = houseKit(WORKSHOP, { brick: CREAM, mortar: SEAM, surface: 'painted-brick', frame: WHITE, sill: '#8f8b80' }), { slab } = K, W = K.lift(K.east(H.a1, H.b0, H.b1), 0.02), S = K.lift(K.back(H.a0, H.a1, H.b0), 0.02);

const ragged = (F: Side, y0: number, y1: number, k: 1 | -1, amp: number, seed: number, n = 46): Pt[][] => {
  const L = F.F.length, edge = (i: number): number => (k > 0 ? y1 : y0) + amp * ((chance(i + seed * 31) - 0.5) * 0.9 + Math.sin(i * 0.31 + seed) * 0.7 + Math.sin(i * 0.83 + seed * 2.1) * 0.4);
  return range(n).map((i): Pt[] => { const s = (i * L) / n, t = ((i + 1) * L) / n; return k > 0 ? [[s, y0], [t, y0], [t, edge(i + 1)], [s, edge(i)]] : [[s, edge(i)], [t, edge(i + 1)], [t, y1], [s, y1]]; });
};
const flakes = (F: Side, y0: number, y1: number, n: number, seed: number): Pt[][] => range(n).map((i): Pt[] => { const L = F.F.length, s = 0.2 + chance(seed + i) * (L - 0.9), y = y0 + chance(seed + i + 90) * (y1 - y0), w = 0.16 + chance(seed + i + 180) * 0.42, h = 0.05 + chance(seed + i + 270) * 0.1; return [[s, y], [s + w * 0.8, y], [s + w, y + h * 0.6], [s + w * 0.7, y + h], [s + w * 0.1, y + h]]; });
const blob = (c: number, y: number, w: number, h: number, seed: number): Pt[] => range(14).map((i) => { const t = (i * 2 * Math.PI) / 14, r = 1 + 0.05 * Math.sin(i * 1.6 + seed); return [c + w * r * Math.cos(t), y + h * r * Math.sin(t)]; });
const west = (): RoofPart[] => {
  const at = [-26.1, -29.55, -33.0];
  for (const b of at) { K.sash(W, b - 0.55, b + 0.55, 4.2, 5.12, { lights: 2 }); K.sash(W, b - 0.58, b + 0.58, 1.25, 2.3, { lights: 3, sill: false }); }
  return [
    K.course([[H.a1, H.b1], [H.a1, H.b0]], 5.3, 6.14, 0.012, RED, 'brick', '#94705f'), ...painted(W.F, ragged(W, 4.95, 5.32, -1, 0.4, 2), RED, 0.004), ...nearOnly([...painted(W.F, flakes(W, 3.4, 4.9, 34, 7), RED, 0.006), ...painted(W.F, flakes(W, 5.1, 6.0, 30, 400), CREAM, 0.006)]), ...painted(W.F, ragged(W, 0, 2.75, 1, 0.3, 5), SKY, 0.004), ...at.flatMap((b) => [...crown(W, b - 0.55, b + 0.55, 5.12, 0.16, WHITE, '#84523f', { deep: 0.22 }), ...crown(W, b - 0.58, b + 0.58, 2.3, 0.18, WHITE, '#8c9fb0', { deep: 0.22 })]),
    ...nearOnly([...[[-25.0, 0.75, 1.0, 0.55], [-28.0, 0.8, 1.2, 0.5], [-31.5, 0.7, 1.0, 0.45], [-34.0, 0.75, 0.85, 0.5]].flatMap(([b, y, w, h], i) => [...painted(W.F, [blob(W.s(b!), y!, w! + 0.07, h! + 0.07, i)], '#26282a', 0.008), ...painted(W.F, [blob(W.s(b!), y!, w!, h!, i)], i % 2 ? '#b5b2a6' : '#a58a6c', 0.012)]), ...painted(W.F, range(4).flatMap((i) => scrawl(0.5 + i * 2.9, 2.6 + i * 2.9, 0.35, 1.15, 4, 0.06, 3 + i)), '#26282a', 0.018)]), ...K.pipe(W, -34.7, 0.2, 5.4, '#7f8283'),
  ];
};
const lane = (): RoofPart[] => {
  for (const a of [169.0, 173.2, 177.4]) K.sash(S, a - 0.5, a + 0.5, 4.2, 5.3);
  return [K.course([[H.a1, H.b0], [H.a0, H.b0], [H.a0, H.b1]], 0, 6.05, 0.05, RENDER, 'stucco'), ...K.door(K.lift(S, 0.05), 170.6, 173.0, 0.05, 2.5, { frame: '#5c6064', leaf: '#6d6f70' }), ...nearOnly(painted(K.lift(S, 0.05).F, [...ragged(S, 0, 1.6, 1, 0.3, 9, 12)], '#7e93a6', 0.004)), ...nearOnly(painted(K.lift(S, 0.05).F, [...scrawl(1.0, 5.2, 0.5, 2.0, 5, 0.09, 21), ...scrawl(8.4, 12.4, 0.5, 2.0, 5, 0.09, 24)], '#33363a', 0.012))];
};
const north = (): RoofPart[] => {
  const y = 2.95, a0 = 170.5, a1 = 179.0, b = -21.9, N = K.lift(K.front(H.a0, H.a1, H.b1), 0.02), G = K.lift(K.east(a1, H.b1, b), 0.07);
  return [K.course([[a0, H.b1], [a0, b], [a1, b], [a1, H.b1]], 0, y, 0.05, RENDER, 'stucco'), ...deck(K, a0, H.b1, a1, b, y, '#77716a', '#4a4c4e', 0.06), ...K.fence([[a0 + 0.1, H.b1 + 0.1, y], [a0 + 0.1, b - 0.1, y], [a1 - 0.1, b - 0.1, y], [a1 - 0.1, H.b1 + 0.1, y]], 1.0, IRON, { pitch: 0.13 }), ...K.door(N, 175.8, 176.7, y + 0.05, 5.05, { frame: WHITE, leaf: '#8a8c8a', panes: [[0.15, 0.45, 0.85, 0.92]] }), ...nearOnly(painted(G.F, scrawl(0.2, 1.6, 0.6, 2.0, 3, 0.08, 31), '#33363a', 0.01))];
};
const roof = (): RoofPart[] => [slab(H.a0 - 0.1, H.b0 - 0.1, H.a1 + 0.1, H.b1 + 0.1, H.top - 0.12, H.top + 0.06, '#6c6f70'), slab(H.a0 + 0.1, H.b0 + 0.1, H.a1 - 0.1, H.b1 - 0.1, H.top + 0.05, H.top + 0.1, '#a5a89d'), ...nearOnly(range(17).map((i) => slab(H.a0 + 0.6 + i * 0.75, H.b0 + 0.15, H.a0 + 0.65 + i * 0.75, H.b1 - 0.15, H.top + 0.09, H.top + 0.14, '#94978d')))];

export default {
  osm: WORKSHOP.osm, name: 'Workshop on Huron Street', style: 'blank', wall: CREAM, roof: '#a5a89d', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  roofParts: [...west(), ...lane(), ...north(), ...roof(), ...K.joinery()],
} satisfies BuildingProfile;
