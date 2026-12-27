import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, houseKit, IRON, nearOnly, ringStones, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { H126, NO_126 } from './kit/baldwin-north-plan.ts';

const PAINT = '#cfcbc1', TILES = '#8b968c', LINE = '#6f7a71', RED = '#a8392f', K = houseKit(NO_126, { brick: PAINT, mortar: '#b5b1a6', frame: '#c9c7c0', sill: '#c4c0b6', surface: 'painted-brick', shade: '#6d6a64' });
const { front, back, west, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, eave, ridge, gable: G } = H126, wall = front(a0, a1, b1), FLOOR = 0.6, PORCH = { a0: -14.7, b: 4.05, eave: 3.62 } as const;
const SLOPE = (G.y - eave) / G.half;

const gable = (): RoofPart[] => {
  const s = wall.s(G.a), y = 7.75;
  return [
    hull(PAINT, ...[b1, b1 - 0.2].flatMap((v): P3[] => [[G.a - G.half, v, eave - 0.05], [G.a + G.half, v, eave - 0.05], [G.a, v, G.y - 0.02]])),
    ...K.rows([a0, b1], [a1, b1], eave - 0.05, G.y - 0.1, 9, (v) => { const h = (G.y - 0.13 - v) / SLOPE; return [G.a - h, G.a + h]; }),
    ...nearOnly([...ringStones(wall.F, s, 0.62, y, PAINT, { deep: 0.14, out: 0.06, k: 8, t0: 0 }), wall.F.solid([[s - 0.3, y - 0.55], [s + 0.3, y - 0.55], [s + 0.3, y], [s, y + 0.3], [s - 0.3, y]], -0.02, 0.012, '#bdb8ad'), on(wall, G.a - 0.22, G.a + 0.22, y - 0.25, y - 0.05, 0.03, '#77736b')]),
    ...([-1, 1] as const).flatMap((k) => { const [f0, f1] = [G.a + k * (G.half + 0.14), G.a]; return K.slope([[f0, b1 + 0.2, eave - 0.14], [f1, b1 + 0.2, G.y + 0.12], [f1, ridge.b, G.y + 0.12], [f0, ridge.b, eave - 0.14]], TILES, LINE, 0.12); }),
    ...K.barge(G.a - G.half - 0.14, G.a + G.half + 0.14, eave - 0.16, [G.a, G.y + 0.1], b1 + 0.22, WHITE, 0.2),
  ];
};
const awning = (c: number): RoofPart[] => {
  const w = 0.56, y = 5.98, q = (a: number, t: number, v: number): P3 => [a, b1 + t, v], sheet: P3[] = [q(c - w, 0.02, y + 0.58), q(c + w, 0.02, y + 0.58), q(c + w + 0.05, 0.72, y), q(c - w - 0.05, 0.72, y)];
  return [
    hull(RED, ...sheet, ...sheet.map(([a, b, v]): P3 => [a, b, v - 0.04])), ...nearOnly([hull(WHITE, q(c - w - 0.06, 0.7, y - 0.12), q(c + w + 0.06, 0.7, y - 0.12), q(c - w - 0.06, 0.74, y + 0.01), q(c + w + 0.06, 0.74, y + 0.01), q(c - w - 0.06, 0.74, y - 0.12), q(c + w + 0.06, 0.74, y - 0.12))]),
    K.slates([sheet], 0.12, '#8e2d26', { dir: 'ribs', width: 0.02, out: 0.01 }),
  ];
};
const upper = (): RoofPart[] => { const at = [-12.9, -11.1, -9.4]; for (const c of at) sash(wall, c - 0.36, c + 0.36, 4.65, 6.05); return at.flatMap(awning); };
const porch = (): RoofPart[] => {
  const { a0: l, b, eave: e } = PORCH, r = a1 + 0.02, o = 0.25, top = 4.42, roof: P3[] = [[l, b1, top], [r, b1, top], [r, b + o, e + 0.3], [l, b + o, e + 0.3]];
  sash(wall, -11.45, -10.65, 1.2, 3.1); sash(wall, -13.6, -12.8, 1.2, 3.1);
  return [
    hull(TILES, ...roof, ...roof.map(([p, q, y]): P3 => [p, q, y - 0.1])), K.slates([roof], 0.2, LINE), slab(l, b1, r, b + o - 0.04, e + 0.05, e + 0.22, '#d9d6ce'), K.gutter(l, r, b + o, e + 0.3, '#5b2f33'), slab(l + 0.1, b - 0.2, r - 0.05, b, e - 0.2, e + 0.06, WHITE),
    slab(l + 0.05, b1 - 0.05, r - 0.02, b, 0, FLOOR, '#8f8a80'), slab(l + 0.05, b1, r - 0.02, b + 0.03, FLOOR - 0.05, FLOOR + 0.004, CONCRETE),
    K.block4(-10.25, b - 0.48, -9.82, b - 0.02, 0, 2.1, PAINT, 'painted-brick', '#b5b1a6'), slab(-10.3, b - 0.53, -9.77, b + 0.03, 2.1, 2.2, WHITE), slab(-10.11, b - 0.32, -9.95, b - 0.16, 2.2, e - 0.18, WHITE), slab(l + 0.1, b - 0.2, l + 0.26, b - 0.04, FLOOR, e - 0.18, WHITE),
    ...K.pipe(front(a0, a1, b), -10.0, 0.3, e, '#5b2f33'), ...K.flight(-9.78, a1 - 0.03, b, FLOOR, 4, 0.29, CONCRETE),
    ...K.fence([[l + 0.2, b - 0.1, FLOOR], [-10.3, b - 0.1, FLOOR]], 0.9, IRON, { pitch: 0.13, width: 0.018 }),
    ...K.door(wall, -9.62, -8.65, FLOOR, 3.2, { frame: '#bdb9ae', leaf: '#8a8b88', light: 0.5, panes: [[0.12, 0.4, 0.42, 0.9], [0.58, 0.4, 0.88, 0.9]], knob: 'l' }), ...nearOnly([on(wall, -10.35, -10.05, 1.7, 1.88, 0.1, IRON), on(wall, -10.0, -9.9, 2.2, 2.55, 0.16, IRON)]),
  ];
};
const roofs = (): RoofPart[] => {
  const w = { a0: -13.15, a1: -8.95, b: -17.84, eave: 5.5, ridge: 7.25 }, c = (w.a0 + w.a1) / 2 + 0.35, N = back(w.a0, w.a1, w.b);
  sash(N, c - 0.45, c + 0.45, 3.6, 5.1); sash(back(a0, w.a0, b0), -14.4, -13.6, 4.4, 5.9); sash(back(a0, w.a0, b0), -14.5, -13.5, 1.1, 2.7); const W = west(w.a0, w.b, b0); for (const b of [-10.2, -13.2, -16]) sash(W, b - 0.4, b + 0.4, 3.2, 4.6);
  sash(back(-12.46, -8.95, -21.06), -11.8, -10.8, 1.0, 2.0, { rail: 0 });
  return [
    ...K.pitched('a', ridge.b, b1 + 0.28, b0 - 0.25, a0 - 0.02, a1 + 0.02, ridge.y, eave + 0.02, TILES, LINE, { thick: 0.18, pitch: 0.2 }), K.gutter(G.a + G.half + 0.1, a1, b1 + 0.28, eave + 0.03, '#5b2f33'), K.gutter(a0, G.a - G.half - 0.1, b1 + 0.28, eave + 0.03, '#5b2f33'),
    hull(PAINT, ...[a1 - 0.2, a1 - 0.02].flatMap((a): P3[] => [[a, b1, eave - 0.1], [a, b0, eave - 0.1], [a, ridge.b, ridge.y - 0.15]])),
    ...K.stack(-13.5, 0, 0.75, 0.55, 8.3, 11.0, '#a5603f', '#b89a86', '#8f5238', 2),
    ...K.pitched('b', c, w.a0 - 0.2, w.a1 + 0.02, w.b - 0.2, b0 + 0.5, w.ridge, w.eave + 0.02, TILES, LINE, { thick: 0.14, pitch: 0.2 }),
    hull('#7e4736', ...[w.b, w.b + 0.2].flatMap((v): P3[] => [[w.a0, v, w.eave - 0.05], [w.a1, v, w.eave - 0.05], [c, v, w.ridge - 0.1]])),
    ...K.rows([w.a1, w.b], [w.a0, w.b], w.eave - 0.05, w.ridge - 0.12, 6, (y) => { const f = (w.ridge - 0.2 - y) / (w.ridge - w.eave); return [c - f * (c - w.a0), c + f * (w.a1 - c)]; }, { colour: '#8a4f3d', kind: 'brick', mortar: '#a08474' }),
    hull(TILES, [-12.6, -17.8, 3.3], [-8.9, -17.8, 3.3], [-12.6, -21.3, 2.45], [-8.9, -21.3, 2.45], [-12.6, -17.8, 2.4], [-8.9, -17.8, 2.4], [-12.6, -21.3, 2.35], [-8.9, -21.3, 2.35]),
    ...K.door(back(-12.46, -8.95, -21.06), -10.4, -9.5, 0.02, 2.05, { frame: WHITE, leaf: '#6f746f' }),
  ];
};
const yard = (): RoofPart[] => [
  K.bed(-13.6, 7.8), K.paving(-9.75, 6.3, -8.5, 9.35, '#8f8579'), ...K.fence([[-14.7, 9.1, 0], [-9.9, 9.1, 0], [-9.9, 5.4, 0]], 1.0, IRON, { pitch: 0.13, width: 0.02 }),
  ...shrub(K, -13.6, 7.7, 0.95, 1.5, 1), ...shrub(K, -12.1, 8.1, 0.8, 1.1, 2), ...shrub(K, -10.9, 7.9, 0.65, 0.9, 3), ...shrub(K, -13.2, 5.6, 0.8, 1.2, 4), ...shrub(K, -11.4, 5.5, 0.6, 0.8, 5),
];

export default {
  osm: NO_126.osm, name: '126 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: '#2b3138', surface: 'painted-brick', mortar: '#b5b1a6',
  wallColours: [{ parts: [K.ab(-11, -12), K.ab(-11, -19.5)], colour: '#8a4f3d' }],
  doors: [{ wall: K.ab(-9.13, b1), width: 0.85, height: 2.9, shape: 'rect' }],
  roofParts: [...gable(), ...upper(), ...porch(), ...roofs(), ...yard(), course([[a0, b1], [a1, b1]], 0, 0.5, 0.03, '#b0aca2'), ...K.joinery()],
} satisfies BuildingProfile;
