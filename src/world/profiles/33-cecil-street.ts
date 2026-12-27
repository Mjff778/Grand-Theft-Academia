import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, letters, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { LYCEUM as H, NO_33 } from './kit/cecil-east-plan.ts';
import { boulder } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BUFF = '#8b7a62', SEAM = '#786953', PANEL = '#70757a', LIME = '#8a9a45', PALE = '#a3a299', FLAT = '#4c5054';
const K = houseKit(NO_33, { brick: BUFF, mortar: SEAM, frame: '#c2c1ba', sill: '#8f8876' }), { slab, hull, on } = K, N = K.lift(K.front(H.a0, H.a1, H.front), 0.02), F = K.lift(N, 0.1);

const front = (): RoofPart[] => {
  const p = H.a0, q = H.a1, c = 104.75, n = 3, u = (q - c) / n;
  for (const i of range(n)) { const a = c + u * i; K.sash(F, a + 0.12, a + u - 0.12, 5.55, 7.72, { lights: 2, rail: 0, sill: false, frame: LIME }); K.sash(F, a + 0.12, a + u - 0.12, 1.35, 4.0, { lights: i === 1 ? 3 : 2, rail: 0.7, sill: false, frame: LIME }); }
  return [
    on(N, p, q, 0, 8.3, 0.1, PANEL), on(F, c, q, 4.62, 5.45, 0.02, PALE), on(F, c, q, 0.35, 1.28, 0.02, PALE), on(F, p, q, 7.8, 8.12, 0.07, LIME), on(F, p, q, 4.12, 4.5, 0.07, LIME), ...[p + 0.06, c, c + u, c + 2 * u, q - 0.06].map((a) => on(F, a - 0.07, a + 0.07, 0.3, 8.1, 0.09, LIME)),
    ...nearOnly([...range(3).map((i) => on(F, p + 0.1, c, 1.6 + i * 2.1 - 0.012, 1.6 + i * 2.1 + 0.012, 0.012, '#5c6165')), on(F, p + 2.2, p + 2.224, 0.3, 7.8, 0.012, '#5c6165')]), ...letters(F.F, F.s(102.55), 6.65, 0.42, 'LABOR', '#c9cac4', 0.014, 3), ...letters(F.F, F.s(102.55), 5.95, 0.42, 'LYCEUM', '#c9cac4', 0.014, 3.2),
    ...K.door(F, 109.9, 111.0, 0.36, 2.75, { frame: LIME, leaf: '#3c4448', panes: [[0.12, 0.08, 0.88, 0.94]], out: 0.12 }), slab(103.0, H.front, 112.6, -15.9, 0, 0.35, '#97938a'), hull('#97938a', [103.0, H.front, 0], [103.0, -15.9, 0], [103.0, H.front, 0.35], [103.0, -15.9, 0.35], [100.5, H.front, 0.02], [100.5, -15.9, 0.02], [100.5, H.front, 0], [100.5, -15.9, 0]),
    ...K.fence([[103.0, -15.96, 0.35], [109.6, -15.96, 0.35]], 0.95, IRON, { pitch: 0.2 }), ...K.fence([[111.4, -15.96, 0.35], [112.5, -15.96, 0.35], [112.5, H.front + 0.1, 0.35]], 0.95, IRON, { pitch: 0.2 }), slab(109.7, -15.92, 111.3, -15.5, 0, 0.175, '#a19d93'),
  ];
};
const sides = (): RoofPart[] => {
  for (const S of [K.lift(K.west(H.a0, H.back, H.front), 0.02), K.lift(K.east(H.a1, H.back, H.front), 0.02)]) for (const i of range(9)) { const b = -20.6 - i * 3.75; for (const [y0, y1] of [[1.5, 3.2], [5.0, 6.9]] as const) K.sash(S, b - 1.15, b + 1.15, y0, y1, { lights: 3, rail: 0.35 }); }
  const B = K.lift(K.back(H.a0, H.a1, H.back), 0.02); for (const a of [102.8, 106.5, 110.2]) K.sash(B, a - 1, a + 1, 5.0, 6.9, { lights: 2 });
  return [...K.door(B, 105.6, 107.4, 0.05, 2.4, { frame: '#5c6064', leaf: '#6b6f72' }), ...K.stack(100.0, -26.2, 0.9, 1.5, 0, 10.2, '#a89f8c', '#948b79', '#8b867b', 0)];
};
const roof = (): RoofPart[] => [
  ...deck(K, H.a0, H.back, H.a1, H.front, H.top, FLAT, '#c3c2bb', 0.14), slab(104.0, -41.0, 107.4, -36.6, H.top, H.top + 1.7, '#8d8f8e'), slab(108.6, -30.0, 110.4, -28.0, H.top, H.top + 0.9, '#b1b1ab'), ...[-22, -25.5, -46, -49.5].flatMap((b) => [slab(105.4, b - 0.7, 107.8, b + 0.7, H.top, H.top + 0.32, '#c3c2bb'), slab(105.55, b - 0.55, 107.65, b + 0.55, H.top + 0.31, H.top + 0.36, '#6d7f88')]),
];
const court = (): RoofPart[] => {
  const n = 14, at = (r: number, i: number): [number, number] => [106.0 + r * 1.35 * Math.cos((i * 2 * Math.PI) / n), -6.4 + r * Math.sin((i * 2 * Math.PI) / n)], ring = (r: number, y: number): P3[] => range(n).map((i) => [...at(r, i), y]);
  return [hull('#847f75', ...ring(2.0, 0), ...ring(2.0, 0.42)), hull('#a7a298', ...ring(2.08, 0.42), ...ring(2.08, 0.5)), hull('#5c5140', ...ring(1.72, 0.3), ...ring(1.65, 0.54), [106, -6.4, 0.72]), ...shrub(K, 105.0, -6.8, 0.6, 1.5, 81, ['#6b4a3a', '#7a5a42', '#5a4032']), ...shrub(K, 106.9, -5.9, 0.7, 1.7, 83), ...shrub(K, 106.6, -7.3, 0.45, 1.1, 85), boulder(K, 109.6, -6.0, 0.55, 0.7, '#7d776d')];
};

export default {
  osm: NO_33.osm, name: 'Labor Lyceum', style: 'blank', wall: BUFF, roof: FLAT, trim: LIME, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(110.45, H.front), width: 1.1, height: 2.7, shape: 'rect' }],
  roofParts: [...front(), ...sides(), ...roof(), ...court(), ...K.joinery()],
} satisfies BuildingProfile;
