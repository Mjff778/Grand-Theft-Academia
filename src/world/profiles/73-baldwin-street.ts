import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { column } from './kit/baldwin-north-end.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { GLASS, IRON, LINING, nearOnly, painted, range, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { backWindows, pickets } from './kit/baldwin-south-east.ts';
import { H73 as T, SO_73 } from './kit/baldwin-south-end-plan.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';

const YELLOW = '#968668', SEAM = '#b0a48a', BROWN = '#3f2f2b', DECK = '#80604a', PAINT = '#c0c1bd', TILES = '#6e7074', LINE = '#595b5f', CREAM = '#b3a58a', { a0, a1 } = T;
const h = halfHouse(SO_73, 0, 1, { brick: YELLOW, mortar: SEAM, frame: WHITE, sill: false, surface: 'brick', shade: '#8d8c86' }), { K, slab, H } = h, P = T.porch, D = T.deck;

const boxes = (): RoofPart[] => T.bay.at.flatMap(([p, q], i): RoofPart[] => {
  const S = h.frontOf(p, q, T.bay.b), m = (p + q) / 2, j = i ? -1 : 1, at = (d: number): number => m + j * d;
  K.sash(S, Math.min(at(0.12), at(1.0)), Math.max(at(0.12), at(1.0)), 5.2, 6.7, { rail: 0.4 });
  return [K.course(h.line([p, T.wall], [p, T.bay.b], [q, T.bay.b], [q, T.wall]), T.deck.y, 8.0, 0.02, PAINT), K.course(h.line([p, T.wall], [p, T.bay.b], [q, T.bay.b], [q, T.wall]), 7.72, 7.86, 0.07, '#b4b5b1'), ...nearOnly(painted(S.F, range(11).map((n): Pt[] => [[0.2 + n * 0.21, 4.6], [0.215 + n * 0.21, 4.6], [0.215 + n * 0.21, 7.7], [0.2 + n * 0.21, 7.7]]), '#9b9c98', 0.022)), ...K.door(S, at(-0.95), at(-0.05), D.y, 6.72, { frame: WHITE, leaf: '#bdbdb8', panes: [[0.16, 0.1, 0.84, 0.92]], out: 0.07 }), ...nearOnly([K.on(S, m - 0.12, m + 0.12, 7.35, 7.55, 0.14, '#4a4b4b')])];
});
const roofs = (): RoofPart[] => {
  const R = T.roof, B = T.box, e = 0.5, y = R.y, ring = (g: number, up: number): P3[] => [[a0 - e + g, R.back[0], R.back[1] + up], [a1 + e - g, R.back[0], R.back[1] + up], [a1 + e - g, -10.3, y - 0.1 + up], [a1 + e - g, R.front, y + up], [a0 - e + g, R.front, y + up], [a0 - e + g, -10.3, y - 0.1 + up]], top: P3[] = [[B.a0, B.b0, 9.15], [B.a1, B.b0, 9.15], [B.a1, B.b1, 9.15], [B.a0, B.b1, 9.15]], [b0, b1, c1, d1, d0, c0] = ring(0, 0) as [P3, P3, P3, P3, P3, P3];
  return [
    H(TILES, ...ring(0, 0), ...ring(0, -0.12), ...top), K.slates([[d0, d1, top[2]!, top[3]!], [c1, d1, top[2]!, top[1]!], [d0, c0, top[0]!, top[3]!], [b0, b1, top[1]!, top[0]!]], 0.24, LINE),
    slab(a0 - e, T.wall, a1 + e, R.front, y - 0.5, y - 0.34, '#a9aaa5'), slab(a0 - e, R.front - 0.08, a1 + e, R.front + 0.02, y - 0.52, y + 0.03, BROWN), slab(a1 + e - 0.08, -10.3, a1 + e, R.front, y - 0.42, y - 0.02, BROWN), slab(a0 - e, -10.3, a0 - e + 0.08, R.front, y - 0.42, y - 0.02, BROWN),
    K.course(h.line([a0, T.wall], [a1, T.wall]), 7.66, y - 0.5, 0.04, '#b9bab5'), ...T.bay.at.flatMap(([p, q]) => [slab(p - 0.35, T.wall, q + 0.35, T.bay.b + 0.62, y - 0.5, y - 0.36, '#a9aaa5'), slab(p - 0.4, R.front, q + 0.4, T.bay.b + 0.66, y - 0.36, y + 0.04, BROWN)]),
    K.course(h.line([B.a0, B.b0 + 0.02], [B.a0, B.b1], [B.a1, B.b1], [B.a1, B.b0 + 0.02]), 9.0, T.box.top - 0.1, 0.02, PAINT), slab(B.a0 - 0.1, B.b0 - 0.1, B.a1 + 0.1, B.b1 + 0.1, T.box.top - 0.14, T.box.top + 0.02, '#a6a8a7'), slab(B.a0 + 0.05, B.b0 + 0.05, B.a1 - 0.05, B.b1 - 0.05, T.box.top, T.box.top + 0.04, '#45484d'),
  ];
};
const porch = (): RoofPart[] => {
  const S = h.frontOf(P.a0, P.a1, P.b), f = P.floor, o = { rail: 0 };
  for (const [p, q] of [[-133.76, -132.77], [-132.65, -132.09], [-131.93, -130.95], [-127.02, -126.1], [-125.86, -125.38], [-125.12, -124.21]] as const) K.sash(S, p, q, 3.06, 3.74, o);
  K.sash(S, -133.76, -132.77, 1.35, 2.85, { rail: 0.36 }); K.sash(S, -132.65, -132.09, 1.0, 2.85, o); K.sash(S, -125.12, -124.21, 1.3, 2.85, o); K.sash(S, -125.86, -125.38, 1.0, 2.85, o); K.sash(S, -130.0, -128.08, 2.96, 3.46, { rail: 0, lights: 2 }); K.sash(S, -128.52, -128.1, 1.5, 2.82, o); K.sash(S, -130.0, -129.62, 1.0, 2.82, o);
  return [
    K.course(h.line([P.a0, T.wall], [P.a0, P.b], [P.a1, P.b], [P.a1, T.wall]), 0, P.top, 0.012, PAINT, 'siding', '#a5a6a2'), slab(P.a0 - 0.02, P.b, P.a1 + 0.02, 4.82, 0, f, '#b4b5b0'), K.on(S, P.a0 + 0.2, P.a1 - 0.2, 2.88, 3.0, 0.07, WHITE), K.on(S, P.a0 + 0.2, P.a1 - 0.2, 3.76, 3.86, 0.09, WHITE),
    ...K.door(S, -131.9, -130.98, f, 2.84, { frame: WHITE, leaf: '#c6c6c1', panes: [[0.22, 0.44, 0.78, 0.9]], out: 0.06 }), ...K.door(S, -127.02, -126.12, f, 2.84, { frame: WHITE, leaf: '#c6c6c1', panes: [[0.22, 0.44, 0.78, 0.9]], out: 0.06 }), ...K.door(S, T.door[0] - 0.06, T.door[1] + 0.04, f, 2.86, { frame: WHITE, leaf: '#bfc3c6', out: 0.06, knob: 'r' }),
    ...[-133.92, -130.62, -130.17, -127.8, -127.28, -123.92].flatMap((a) => column(h, a, 4.64, f, 3.78, 0.13, '#c4c5c0')), ...h.flight(-129.85, -128.3, 4.82, f, 3, 0.3, '#8d6a48', '#a98a60'),
    slab(-134.9, 2.9, -122.9, P.eave, 4.2, 4.38, '#38302d'), slab(-134.8, 2.95, -123.0, P.eave - 0.08, 4.17, 4.2, LINING), ...nearOnly([K.gutter(-134.9, -122.9, P.eave, 4.36, '#5a3f36')]),
  ];
};
const deck = (): RoofPart[] => [
  slab(D.a0, T.wall - 0.02, D.a1, D.b, 4.38, D.y, '#8a7462'), ...pickets(K, [[D.a0 + 0.06, T.wall], [D.a0 + 0.06, D.b - 0.08], [-130.42, D.b - 0.08], [-127.71, D.b - 0.08], [D.a1 - 0.06, D.b - 0.08], [D.a1 - 0.06, T.wall]], D.y, 1.42, DECK, { pitch: 0.13, width: 0.085, post: 0.06 }),
  ...[-130.42, -127.71].map((a) => H(DECK, ...[a - 0.03, a + 0.03].flatMap((d): P3[] => [[d, D.b - 0.1, 4.6], [d, 3.55, 4.6], [d, D.b - 0.1, 6.5], [d, 3.55, 6.95]]))),
];
const rear = (): RoofPart[] => {
  const N = h.backOf(a0, a1, T.back), U = h.outside(a1, T.back, T.wall), V = h.inside(a0, T.back, T.wall);
  backWindows(h, N, [[-133.4, 1.0, 4.2, 5.7], [-130.9, 1.0, 4.2, 5.7], [-128.2, 1.0, 4.2, 5.7], [-125.6, 1.0, 4.2, 5.7], [-133.4, 1.0, 1.0, 2.5], [-127.6, 1.4, 1.0, 2.5]]); for (const S of [U, V]) for (const b of [-9.6, -6.0, -2.2]) { K.sash(S, b, b + 0.9, 4.7, 6.2); K.sash(S, b, b + 0.9, 1.4, 2.9); }
  return [
    K.course(h.line([a1, T.wall], [a1, -10.3]), 0, T.eave - 0.02, 0.012, '#765646', 'brick', '#8f7767'), K.course(h.line([a0, -10.3], [a0, T.wall]), 0, T.eave - 0.02, 0.012, '#765646', 'brick', '#8f7767'), K.course(h.line([a1, -10.3], [a1, T.back], [a0, T.back], [a0, -10.3]), 0, 6.75, 0.012, CREAM, 'painted-brick', '#998c73'),
    ...K.door(N, -131.6, -130.7, 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] }), ...K.pipe(U, 1.6, 0.1, 7.9, BROWN), ...K.pipe(V, 1.6, 0.1, 7.9, BROWN),
  ];
};
const screen = (): RoofPart[] => [[-134.05, -129.95], [-128.1, -123.7]].flatMap(([p, q], i): RoofPart[] => {
  const S = h.frontOf(p!, q!, 8.93), L = q! - p!, chance = (v: number): number => { const x = Math.sin(v * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const leaf = (n: number, seed: number): Pt[][] => range(n).map((k) => { const s = 0.15 + chance(k + seed) * (L - 0.3), y = 0.16 + chance(k * 1.7 + seed + 50) * 1.56, r = 0.045 + chance(k + seed + 9) * 0.05, t = chance(k + seed + 20) * 0.05; return [[s - r, y - t], [s + t, y - r * 0.8], [s + r, y + t], [s - t, y + r * 0.8]]; });
  return [...wireFence(K, [[p!, 8.9], [(p! + q!) / 2, 8.9], [q!, 8.9]], 2.15, IRON), S.F.solid([[0.05, 0.05], [L - 0.05, 0.05], [L - 0.05, 1.86], [0.05, 1.86]], -0.06, 0, '#5c6834'), ...nearOnly([...painted(S.F, leaf(95, 0.13 + i), '#7a8749', 0.008), ...painted(S.F, leaf(85, 200.37 + i), '#414d24', 0.012), ...painted(S.F, leaf(22, 400.71 + i), '#a5a896', 0.016)])];
});

export default {
  osm: SO_73.osm, name: '73 Baldwin Street',
  style: 'blank', wall: YELLOW, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-129.05, P.b), width: 0.9, height: 2.8, shape: 'rect' }],
  roofParts: [...boxes(), ...roofs(), ...porch(), ...deck(), ...rear(), ...screen(), slab(-129.72, 5.9, -128.38, 9.42, 0, 0.12, '#918b80'), K.bed(-132.2, 7.4), K.bed(-125.8, 7.4), ...K.joinery()],
} satisfies BuildingProfile;
