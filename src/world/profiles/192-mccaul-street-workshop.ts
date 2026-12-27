import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { NO_LANE, SHOP as H } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8a5a48', SEAM = '#77493a', PINK = '#bd737a', ROSE = '#ad6970', BLACK = '#242527', BLOCK = '#8b857a';
const T = westHouse(NO_LANE, { brick: BRICK, mortar: SEAM, frame: BLACK, sill: false }, { front: [0, 4], ridge: [-5, 4.2], back: [-10, 4] }, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.b1), L = K.lift(K.west(H.a0, H.b0, H.b1), 0.13);
const GATE = [-34.9, -30.9] as const, wall = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, pink = { colour: PINK, kind: 'painted-brick' as const, mortar: ROSE }, block = { colour: BLOCK, kind: 'brick' as const, mortar: '#7b756b' };

const body = (): RoofPart[] => [
  skin([[H.a0, H.b0], [H.a0, H.b1]], 0, H.paint, pink, 0.09), skin([[H.a0, H.b0], [H.a0, H.b1]], H.paint, H.top - 0.02, wall), skin([[H.a0, H.b1], [H.a1, H.b1]], 0, H.top - 0.02, pink), skin([[H.a1, H.b1], [H.a1, H.b0]], 0, H.top - 0.02, block), skin([[H.a1, H.b0], [H.a0, H.b0]], 0, H.top - 0.02, wall),
  ...deck(K, H.a0, H.b0, H.a1, H.b1, H.top, '#4d5257', BLACK, 0.16), K.course([[H.a1, H.b0], [H.a0, H.b0], [H.a0, H.b1], [H.a1, H.b1], [H.a1, H.b0]], H.top - 0.2, H.top + 0.06, 0.16, BLACK), slab(6.3, -20.6, 7.5, -19.6, H.top, H.top + 0.7, '#a5a8a8'),
];
const front = (): RoofPart[] => [
  K.on(F, 4.35, 8.15, 0.05, 2.75, 0.04, BLACK), ...range(4).map((i) => K.on(F, 4.45 + i * 0.92, 5.29 + i * 0.92, 0.95, 2.62, 0.055, GLASS)), ...range(4).map((i) => K.on(F, 4.45 + i * 0.92, 5.29 + i * 0.92, 0.15, 0.85, 0.055, '#33363a')), ...T.door(F, 8.75, 9.75, 0.05, 2.6, { frame: BLACK, leaf: BLACK, panes: [[0.12, 0.3, 0.88, 0.94]] }), ...nearOnly([K.on(F, 6.1, 6.5, 3.05, 3.25, 0.18, '#3a3c3e')]),
];
const lane = (): RoofPart[] => {
  const [p, q] = GATE, n = 11, w = (q - p) / n, bar = (a: number, y: number, c: number, z: number): RoofPart => { const s = L.s(a), t = L.s(c), l = Math.hypot(t - s, z - y), u = (-(z - y) / l) * 0.018, v = ((t - s) / l) * 0.018; return L.F.solid([[s + u, y + v], [t + u, z + v], [t - u, z - v], [s - u, y - v]], 0.06, 0.085, '#1c1d1f'); };
  K.sash(L, -20.2, -19.7, 2.75, 3.3, { rail: 0 });
  return [
    K.on(L, p - 0.14, q + 0.14, 0.02, 2.75, 0.03, BLACK), K.on(L, p - 0.5, q + 0.35, 2.72, 2.92, 0.09, BLACK), ...range(3).map((i) => K.on(L, p + 0.05 + i * 1.33, p + 1.29 + i * 1.33, 0.1, 2.6, 0.05, '#2f3338')), ...nearOnly([...range(n).flatMap((i) => { const a = p + i * w; return [0.1, 0.95, 1.8].flatMap((y) => [bar(a, y, a + w, y + 0.8), bar(a, y + 0.8, a + w, y)]); }), K.on(L, p, q, 0.88, 0.94, 0.09, '#1c1d1f'), K.on(L, p, q, 1.72, 1.78, 0.09, '#1c1d1f')]),
    K.hull('#4a4c4d', ...[-26.2, -26.0].flatMap((b): P3[] => [[H.a0 - 0.1, b, 3.2], [H.a0 - 0.32, b, 3.05], [H.a0 - 0.32, b, 3.16], [H.a0 - 0.1, b, 3.32]])),
  ];
};
export default {
  osm: NO_LANE.osm, name: 'Silverstein Lane Workshop', style: 'blank', wall: BRICK, roof: '#4d5257', trim: BLACK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(9.25, H.b1), width: 0.95, height: 2.5, shape: 'rect' }], roofParts: [...body(), ...front(), ...lane(), ...K.joinery()],
} satisfies BuildingProfile;
