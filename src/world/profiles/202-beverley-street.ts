import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { DARK, disc, GLASS, houseKit, IRON, LINING, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { hipped, scrolled } from './kit/beverley-south-pieces.ts';
import { H202 as H, NO_202 } from './kit/beverley-south-plan.ts';
import { EARTH, yards } from './kit/beverley-west-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';

const BRICK = '#9b583f', SEAM = '#8a4d39', DUSK = '#745044', WHITE = '#cbcac5', TILES = '#66493d', LINE = '#543b31', TILE = '#8f4f3c', WORN = '#a5644c';
const K = houseKit(NO_202, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: DUSK, shade: '#5b3428' }), { slab, hull } = K, { a0, a1, wall: w, back, porch: P, eave: E } = H, f = P.floor;
const F = K.lift(K.front(a0, a1, w), 0.03), N = K.lift(K.east(a1, back, w), 0.03), S = K.lift(K.west(a0, back, w), 0.03);

const roof = (): RoofPart[] => [
  ...hipped(K, { ...E, ridge: { ...H.ridge, y: H.ridge.y } }, TILES, LINE, '#4b3830', LINING, 0.2),
  ...K.pitched('b', -45.0, -46.6, -43.4, -1.7, 1.2, 10.75, 9.85, TILES, LINE, { thick: 0.08, pitch: 0.2 }), hull('#a19a8b', [-46.4, 1.0, 9.8], [-43.6, 1.0, 9.8], [-45.0, 1.0, 10.66], [-46.4, 0.8, 9.8], [-43.6, 0.8, 9.8], [-45.0, 0.8, 10.66]),
  ...K.stack(-48.2, -2.6, 0.5, 0.5, 9.9, 12.0, '#8d4d3a', '#774131', '#8a877f', 1), ...nearOnly([-5, -7.2, -9.4].map((b) => slab(-45.6, b, -45.3, b + 0.3, 11.2, 11.6, '#4a4746'))), ...[a0 + 0.02, a1 - 0.02].flatMap((a) => K.pipe(K.lift(K.front(a0, a1, w), 0), a + (a < -45 ? 0.12 : -0.12), 1.3, 9.5, WHITE)),
];
const front = (): RoofPart[] => {
  const quoins = [a0, a1].flatMap((a) => range(14).map((i) => { const k = a < -45 ? 1 : -1, t = i % 2 ? 0.42 : 0.62; return K.course(k > 0 ? [[a, w], [a + t, w]] : [[a - t, w], [a, w]], 1.35 + i * 0.6, 1.75 + i * 0.6, 0.025, DUSK, 'brick', '#5e4036'); }));
  const bay = (y0: number, y1: number): RoofPart[] => {
    const path = [[-48.25, w], [-47.75, 1.75], [-46.2, 1.75], [-45.7, w]] as const, { near, mid, far } = canted(K, path, 0.02);
    K.sash(mid, -47.65, -46.3, y0 + 0.28, y1 - 0.25, { sill: false, rail: 0, tint: '#39434a' }); for (const s of [near, far]) K.sash(s, 0.1, s.F.length - 0.1, y0 + 0.28, y1 - 0.25, { sill: false, rail: 0 });
    return [K.prism([...path, [-45.7, w - 0.1], [-48.25, w - 0.1]], y0, y1, WHITE), hull('#aeb0ae', [-48.3, w, y1], [-47.78, 1.82, y1], [-46.17, 1.82, y1], [-45.65, w, y1], [-48.0, w, y1 + 0.22], [-46.0, w, y1 + 0.22]), K.course(path, y0 - 0.02, y0 + 0.14, 0.04, WHITE), hull(WHITE, [-48.1, w, y0], [-47.7, 1.65, y0], [-46.25, 1.65, y0], [-45.85, w, y0], [-47.6, w, y0 - 0.2], [-46.3, w, y0 - 0.2])];
  };
  for (const [y0, y1] of [[8.0, 9.05], [5.1, 6.2]] as const) K.sash(F, -43.95, -42.3, y0, y1, { lights: 2, rail: 0 });
  return [...quoins, K.course([[a0, w], [a1, w]], 6.42, 6.85, 0.02, DUSK, 'brick', '#5e4036'), ...bay(7.35, 9.55), ...bay(4.45, 6.7)];
};
const porch = (): RoofPart[] => {
  const Q = K.lift(K.front(P.a0, P.a1, P.b), 0.03), c = -43.25, top = 4.45, edge = 3.62, D = K.lift(K.front(a0, a1, w), 0.02);
  K.sash(Q, -47.4, -46.4, 0.5, 0.98, { rail: 0, sill: false }); K.sash(D, -48.0, -45.9, f + 0.75, 3.35, { lights: 2, rail: 0 });
  const basket = (a: number, tint: readonly [string, string, string], i: number): RoofPart[] => nearOnly([...range(11).map((k) => { const t = k * 2.4 + i, r = 0.07 + (k % 3) * 0.06, x = a + r * Math.cos(t), z = P.b - 0.1 + r * Math.sin(t), y = 2.78 + ((k * 5) % 7) * 0.035 - r * 0.4; return hull(tint[k % 3]!, [x - 0.09, z, y], [x + 0.09, z, y + 0.02], [x, z - 0.09, y], [x, z + 0.09, y + 0.02], [x, z, y + 0.1], [x, z, y - 0.07]); }), slab(a - 0.008, P.b - 0.11, a + 0.008, P.b - 0.09, 2.9, 3.5, DARK)]);
  return [
    K.course([[P.a0, w], [P.a0, P.b], [P.a1, P.b], [P.a1, w]], 0, f - 0.08, 0.02, BRICK, 'brick', SEAM), slab(P.a0 - 0.06, w, P.a1 + 0.06, P.b + 0.08, f - 0.1, f, TILE),
    hull('#554038', ...[-49.65, -40.15].flatMap((a): P3[] => [[a, w, top], [a, P.b + 0.35, edge + 0.12], [a, P.b + 0.35, edge + 0.04], [a, w, edge + 0.04]])), slab(-49.6, P.b + 0.28, -40.2, P.b + 0.4, edge - 0.14, edge + 0.08, WHITE), slab(-49.55, w, -40.25, P.b + 0.3, edge - 0.02, edge + 0.05, LINING), ...[-49.6, -40.2].map((a) => slab(a - 0.04, w, a + 0.04, P.b + 0.38, edge - 0.12, edge + 0.08, WHITE)),
    ...K.pitched('b', c, c - 1.55, c + 1.55, w, P.b + 0.55, 4.72, 3.72, '#554038', LINE, { thick: 0.07, pitch: 0.2 }), hull('#c1b89f', ...[P.b + 0.42, P.b + 0.3].flatMap((b): P3[] => [[c - 1.4, b, 3.7], [c + 1.4, b, 3.7], [c, b, 4.62]])), ...K.barge(c - 1.6, c + 1.6, 3.76, [c, 4.76], P.b + 0.62, WHITE, 0.16), slab(c - 1.5, P.b + 0.3, c + 1.5, P.b + 0.46, 3.55, 3.7, WHITE),
    ...[P.a0 + 0.1, -45.9, -44.3, -42.2, P.a1 - 0.1].map((a) => slab(a - 0.025, P.b - 0.13, a + 0.025, P.b - 0.08, f, edge, a > -44.5 && a < -42 ? DARK : WHITE)),
    ...K.fence([[-44.3, P.b - 0.1, f], [P.a0 + 0.05, P.b - 0.1, f], [P.a0 + 0.05, w + 0.05, f]], 0.85, IRON, { pitch: 0.13 }), ...K.fence([[-42.2, P.b - 0.1, f], [P.a1 - 0.05, P.b - 0.1, f], [P.a1 - 0.05, w + 0.05, f]], 0.85, IRON, { pitch: 0.13 }),
    ...([[-48.3, ['#7a62a0', '#5a7040', '#9080b4']], [-47.0, ['#c8c4c0', '#5a7040', '#d6cfcf']], [-45.6, ['#b04a5c', '#5a7040', '#c08a48']], [-44.7, ['#b0508a', '#5a7040', '#a83c68']]] as const).flatMap(([a, t], i) => basket(a, t, i)),
    K.on(D, -44.35, -42.15, f, 3.45, 0.04, WHITE), ...K.door(D, -43.75, -42.75, f, 3.4, { frame: WHITE, leaf: '#c2c1bc', panes: [[0.1, 0.42, 0.9, 0.94], [0.1, 0.06, 0.9, 0.34]], knob: 'l', out: 0.07 }), ...[-44.05, -42.45].map((a) => K.on(D, a - 0.18, a + 0.18, f + 0.35, 3.3, 0.055, '#39434a')), ...houseNumber(D.F, D.s(-44.7), 2.75, 0.15, '202', '#d0cfc9', 0.03),
    ...K.flight(-43.98, -42.45, P.b + 0.08, f, 6, 0.28, TILE, WORN), ...[-44.0, -42.4].flatMap((a) => [...K.fence([[a, P.b, f], [a, 4.6, 0.2]], 0.9, IRON, { pitch: 0.13 }), slab(a - 0.03, P.b + 0.02, a + 0.03, P.b + 0.08, f, 3.05, '#c5c4bf'), ...nearOnly([hull('#e4e2da', ...[[0.05, 3.02], [0.13, 3.12], [0.13, 3.24], [0.05, 3.34]].flatMap(([r, y]) => disc(a, P.b + 0.05, r!, 7).map(([p, b]): P3 => [p, b, y!])))])]),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(a0, a1, back), 0.03), W = K.lift(K.back(a0, a1, H.wing.b), 0.03), pot = (a: number, b: number, i: number): RoofPart[] => nearOnly([slab(a - 0.16, b - 0.16, a + 0.16, b + 0.16, 0.1, 0.42, '#8f4f38'), ...shrub(K, a, b, 0.24, 0.85, 2100 + i, ['#5d7a3e', '#c39a3c', '#4c6733'])]);
  for (const [p, q] of [[-48.3, -46.3], [-43.6, -41.6]] as const) K.sash(B, p, q, 7.75, 9.05, { lights: 2, rail: 0 }); for (const a of [-47.4, -42.5]) K.sash(W, a - 0.8, a + 0.8, 4.4, 5.8, { lights: 2, rail: 0 });
  for (const q of [N, S]) for (const b of [-3.2, -7.4, -11.4]) for (const y of [2.0, 5.0, 7.7]) K.sash(q, b - 0.45, b + 0.45, y, y + 1.25);
  return [
    hull('#4c4a49', ...[a0 - 0.15, a1 + 0.15].flatMap((a): P3[] => [[a, back, 7.75], [a, H.wing.b - 0.25, 7.05], [a, H.wing.b - 0.25, 6.95], [a, back, 6.95]])), ...[-47.6, -42.6].map((a) => hull('#7f8a92', ...[a - 0.35, a + 0.35].flatMap((p): P3[] => [[p, -15.6, 7.62], [p, -16.5, 7.38], [p, -15.6, 7.5], [p, -16.5, 7.22]]))),
    slab(a0 + 0.1, -20.2, a1 - 0.1, H.wing.b, 2.65, 2.78, '#c5c5c1'), ...[a0 + 0.2, -44.8, a1 - 0.3].map((a) => slab(a, -20.15, a + 0.1, -20.05, 0, 2.65, WHITE)), ...K.door(W, -45.4, -44.5, 0.05, 2.1, { frame: WHITE, leaf: '#8a6a55' }),
    K.paving(-49.2, 3.2, -44.1, 7.3, '#8d6a5b', 0.112), K.paving(-44.0, 4.4, -42.4, 7.3, '#8d6a5b', 0.114), K.paving(-42.2, 3.2, -40.7, 7.2, EARTH, 0.108), ...scrolled(K, [[-49.3, 7.25, 0.1], [-44.0, 7.25, 0.1]], 1.0), ...scrolled(K, [[-42.4, 7.25, 0.1], [-40.65, 7.25, 0.1]], 1.0), ...scrolled(K, [[-49.3, 3.3, 0.1], [-49.3, 7.25, 0.1]], 1.0),
    ...pot(-46.2, 4.0, 1), ...pot(-45.2, 4.3, 2), ...pot(-47.8, 4.1, 3), ...pot(-44.5, 5.6, 4), ...shrub(K, -41.3, 4.5, 0.95, 2.6, 2202, ['#4a5c36', '#5a6e42', '#3b4a2b']), ...dustbin(K, -48.6, 6.6, '#2e3338'), ...dustbin(K, -47.9, 6.6, '#2f4a35'),
    ...K.boards([-40.1, 0.4], [-40.1, 6.9], 1.75, '#9c6248', '#7d4b36'),
  ];
};
export default {
  osm: NO_202.osm, name: '202 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-43.25, w), width: 1.0, height: 2.2, shape: 'rect' }], roofParts: [...roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_202, [false, false, false]), ...K.joinery()],
} satisfies BuildingProfile;
