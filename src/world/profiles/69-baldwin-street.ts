import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, key, tall } from './kit/baldwin-north-end.ts';
import type { Bay } from './kit/baldwin-north-end-plan.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, disc, GLASS, IRON, nearOnly, painted, range, ringStones, stroke, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { backWindows } from './kit/baldwin-south-east.ts';
import { BAY_69L, BAY_69R, H69 as T, SO_69 } from './kit/baldwin-south-end-plan.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';

const BRICK = '#84634a', SEAM = '#a08a6e', STONE = '#b0b4af', PAINT = '#c1c2be', LEAF = '#44574d', DOOR = '#4b2f29', c = T.c, W = T.wall;
const h = halfHouse(SO_69, 0, 1, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'brick' }), { K, slab, H } = h, wall = h.frontOf(T.a0, T.a1, W), other = (a: number): number => 2 * c - a;
const path = h.line([T.a0, W], ...BAY_69L, ...BAY_69R, [T.a1, W]);

const bay = (Y: Bay, inner: 'near' | 'far'): RoofPart[] => {
  const B = bayOf(h, Y), m = (Y[1][0] + Y[2][0]) / 2, out = inner === 'far' ? B.near : B.far, S = inner === 'far' ? B.far : B.near, line = h.line(...Y), [p, q] = about(S, 0.36), [u, v] = about(out, 0.27), dark = inner === 'far' ? DOOR : '#26282a';
  for (const [y0, y1] of [[6.12, 7.82], [2.92, 4.62], [0.55, 1.88]] as const) K.sash(out, u, v, y0, y1, { sill: false });
  K.sash(S, p + 0.06, q - 0.06, 0.55, 1.88, { sill: false });
  return [
    ...[[6.12, 7.82, 7.18], [2.92, 4.62, 3.98]].flatMap(([y0, y1, t]) => tall(h, B.mid, m - 0.52, m + 0.52, y0!, y1!, { transom: t!, rail: (y0! + t!) / 2, frame: WHITE, plate: WHITE, sill: false, stained: true })), ...tall(h, B.mid, m - 0.52, m + 0.52, 0.5, 1.88, { transom: 1.42, frame: WHITE, plate: WHITE, sill: STONE, stained: inner === 'far' }),
    ...[[7.86, 8.18], [4.66, 4.98], [1.92, 2.2]].map(([y0, y1]) => K.course(line, y0!, y1!, 0.05, STONE)), ...[[5.98, 6.1], [2.78, 2.9]].map(([y0, y1]) => K.course(line, y0!, y1!, 0.09, STONE)),
    ...T.floors.flatMap((y) => K.door(S, p, q, y, y + 2.32, { frame: dark, leaf: dark, panes: [[0.2, 0.12, 0.8, 0.52], [0.2, 0.58, 0.8, 0.92]] })),
  ];
};
const middle = (): RoofPart[] => {
  const F = wall.F, s = wall.s(c), spring = 7.05, r = 0.97;
  return [
    ...[-144.76, other(-143.79)].flatMap((p, i) => { const q = p + 0.97; return [...tall(h, wall, p, q, 6.12, 7.86, { transom: 7.25, frame: WHITE, plate: WHITE, sill: STONE }), ...tall(h, wall, p, q, 2.92, 4.66, { transom: 4.02, frame: WHITE, plate: WHITE, sill: STONE, stained: i === 0 }), ...(i ? K.door(wall, p + 0.06, q, 0.05, 1.86, { frame: WHITE, leaf: '#aaa695', light: 0.5 }) : tall(h, wall, p, q, 0.55, 1.86, { transom: 0.98, frame: WHITE, plate: WHITE, sill: STONE })), ...[[7.92, 8.2], [4.72, 4.98], [1.92, 2.18]].map(([y0, y1]) => K.on(wall, p - 0.14, q + 0.14, y0!, y1!, 0.06, STONE))]; }),
    ...K.arched(wall, c, 6.45, 1.94, spring + r - 6.45, { ring: BRICK, sill: STONE, frame: WHITE }), ...[-0.33, 0.33].map((d) => bar(F, s + d - 0.06, s + d + 0.06, 6.5, spring + 0.86, 0.14, WHITE)), bar(F, s - r, s + r, 7.0, 7.07, 0.13, WHITE), ...nearOnly(ringStones(F, s, 2.4, spring, '#94694a', { deep: 0.2, out: 0.05, k: 13, t0: 0 })), key(wall, c, 7.98, 8.5, '#c9cac5', 0.1), ...[-1, 1].map((j) => bar(F, s + j * 1.2 - 0.17, s + j * 1.2 + 0.17, 6.95, 7.08, 0.09, '#c9cac5')),
    ...tall(h, wall, c - 0.95, c + 0.95, 3.8, 5.42, { transom: 4.6, frame: WHITE, plate: WHITE, sill: STONE }), ...[-0.32, 0.32].map((d) => bar(F, s + d - 0.05, s + d + 0.05, 3.85, 5.36, 0.11, WHITE, 0)),
  ];
};
const head = (): RoofPart[] => [
  K.course(path, 8.52, 8.74, 0.07, '#c0c1bc'), K.course(path, 9.0, 9.2, 0.16, '#a7a8a4'), K.course(path, 9.2, 9.46, 0.34, '#bdbeba'), K.course(path, 9.46, 9.76, 0.5, '#cbccc7'), K.course(path, 9.76, 10.44, 0.03, '#b6b7b3', 'siding', '#8f908c'), K.course(path, 10.44, 10.58, 0.1, '#c3c4bf'),
  ...[...BAY_69L, ...BAY_69R].map(([a, b]) => K.block4(a - 0.2, b - 0.34, a + 0.2, b + 0.06, 9.76, 10.46, BRICK, 'brick', SEAM)), ...[T.a0, T.a1 - 0.25].map((a) => slab(a, T.back + 0.1, a + 0.25, 3.35, T.roof - 0.05, T.roof + 0.28, '#a9aaa6')), slab(T.a0, T.back - 0.04, T.a1, T.back + 0.2, T.roof - 0.1, T.roof + 0.12, '#a9aaa6'),
];
const doorway = (): RoofPart[] => {
  const S = h.frontOf(c - 2, c + 2, 4.12), F = S.F, s = 2, arc = (q: number, y: number, rise: number): Pt[] => range(13).map((i): Pt => { const u = (i / 12) * 2 - 1; return [s + u * q, y + rise * Math.sqrt(Math.max(0, 1 - u * u * 0.96))]; });
  const bough = (j: number): Pt[][] => range(7).map((i) => { const x = s + j * (0.36 + i * 0.105), y = 3.06 - i * 0.03 + (i % 2 ? 0.08 : -0.03), r = 0.095 - i * 0.004; return [[x - r, y], [x, y - r * 0.55], [x + r, y + 0.03], [x, y + r * 0.7]]; });
  return [
    ...[-1, 1].flatMap((j) => [slab(Math.min(c + j * 1.72, c + j * 1.3), W - 0.05, Math.max(c + j * 1.72, c + j * 1.3), 4.06, 0, 2.56, PAINT), slab(Math.min(c + j * 1.3, c + j * 0.98), W - 0.05, Math.max(c + j * 1.3, c + j * 0.98), 3.92, 0, 2.1, '#b7b8b4'), ...nearOnly([slab(Math.min(c + j * 1.66, c + j * 1.42), 4.06, Math.max(c + j * 1.66, c + j * 1.42), 4.2, 2.1, 2.5, '#c9cac5'), slab(Math.min(c + j * 1.62, c + j * 1.46), 4.06, Math.max(c + j * 1.62, c + j * 1.46), 4.14, 1.85, 2.1, '#c9cac5'), K.slab(c + j * 1.2 - 0.07, 3.96, c + j * 1.2 + 0.07, 4.12, 1.72, 1.98, '#2a2c2c')])]),
    slab(c - 1.3, W - 0.05, c + 1.3, 3.98, 2.08, 2.56, PAINT), slab(c - 1.92, W - 0.05, c + 1.92, 4.26, 2.56, 2.76, '#cbccc7'), F.solid([[s - 1.3, 2.74], [s + 1.3, 2.74], ...arc(1.3, 2.74, 0.82).reverse()], -0.4, -0.02, PAINT), ...nearOnly(range(12).map((i) => { const o = arc(1.42, 2.74, 0.94), n = arc(1.2, 2.74, 0.72); return F.solid([n[i]!, n[i + 1]!, o[i + 1]!, o[i]!], -0.38, 0.12, '#cbccc7'); })),
    ...nearOnly([...painted(F, [...bough(-1), ...bough(1)], LEAF, 0.0051), ...painted(F, [disc(s, 3.06, 0.33, 12)], LEAF, 0.0051), ...painted(F, [disc(s, 3.05, 0.22, 12)], '#c6c7c2', 0.012)]),
    ...K.door(wall, c - 0.97, c + 0.97, 0.04, 2.02, { frame: '#b7b8b4', leaf: '#1f2223', out: 0.08 }), ...nearOnly([K.on(wall, c - 0.012, c + 0.012, 0.08, 1.94, 0.125, '#0f1011'), ...[-0.45, 0.45].map((d) => K.on(wall, c + d - 0.05, c + d + 0.05, 0.9, 1.5, 0.12, GLASS)), K.on(wall, c + 0.55, c + 0.9, 1.78, 1.88, 0.125, '#b9bab6')]), slab(c - 1.2, 3.9, c + 1.2, 4.9, 0, 0.1, '#8f8a80'),
  ];
};
const balconies = (): RoofPart[] => [1, -1].flatMap((j) => T.floors.flatMap((y): RoofPart[] => {
  const at = (a: number): number => (j > 0 ? a : other(a)), rim: AB[] = [[-146.0, 4.78], [-145.55, 5.15], [-144.6, T.balcony], [-143.65, 5.05], [-143.18, 4.5], [-143.18, W + 0.04]], q = rim.map(([a, b]): AB => [at(a), b]), floor: AB[] = [...q, [at(-145.42), W]];
  const belly = (k: number): P3[] => q.map(([a, b]): P3 => [a + (at(-144.6) - a) * -k * 0.05, b + k * 0.05, y]);
  return [K.hull('#212325', ...floor.flatMap(([a, b]): P3[] => [[a, b, y - 0.2], [a, b, y]])), ...K.fence(belly(1), 0.98, IRON, { pitch: 0.12, width: 0.02, thick: 0.018, rail: 0.04, posts: false }), slab(at(-144.6) - 0.045, 5.0, at(-144.6) + 0.045, 5.09, y > 3 ? T.floors[0] : 0, y - 0.1, IRON)];
}));
const rear = (): RoofPart[] => {
  const N = h.backOf(-148.2, -135.0, T.back), U = h.inside(T.a0, -4.0, W), V = h.inside(-148.2, T.back, -11.0), R = h.outside(-135.0, T.back, -10.7);
  for (const y of [6.1, 2.9]) { backWindows(h, N, [-147.4, -144.4, -141.0, -137.8].map((a) => [a, 1.0, y, y + 1.6] as const), { sill: STONE }); for (const b of [-19.2, -15.6, -12.6]) K.sash(V, b, b + 0.9, y, y + 1.5); for (const b of [-18.6, -12.4]) K.sash(R, b, b + 0.9, y, y + 1.5); K.sash(U, -2.4, -1.5, y, y + 1.5); }
  backWindows(h, N, [[-147.4, 1.0, 0.7, 1.9], [-141.0, 1.0, 0.7, 1.9]], { sill: STONE });
  return [
    ...T.hut.flatMap(([p, b0, q, b1]): RoofPart[] => { const B = h.backOf(p, q, b0), m = (p + q) / 2; K.sash(B, m - 1.0, m - 0.2, 9.3, 10.0, { sill: false }); K.sash(B, m + 0.2, m + 1.0, 9.3, 10.0, { sill: false }); return [K.course(h.line([p, b0], [p, b1], [q, b1], [q, b0], [p, b0]), T.roof, 10.3, 0.015, '#b9bab6', 'siding', '#92938f'), H('#7a7f83', ...([[p, b0], [q, b0], [q, b1], [p, b1]] as const).flatMap(([a, b]): P3[] => { const y = b === b1 ? 10.28 : 10.5, g = 0.15; return [[a + (a === p ? -g : g), b + (b === b0 ? -g : g), y], [a + (a === p ? -g : g), b + (b === b0 ? -g : g), y + 0.1]]; }))]; }),
    ...K.stack(-135.7, -14.0, 0.85, 1.2, T.roof - 0.1, 10.55, '#7e5644', '#a08a78', '#6d4b3c', 2), ...K.door(N, -139.3, -138.4, 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c' }), ...K.pipe(wall, T.a0 + 0.12, 0.1, 9.0, '#5a3d33'), ...K.pipe(wall, T.a1 - 0.2, 0.1, 9.0, '#5a3d33'),
  ];
};
const yard = (): RoofPart[] => [
  slab(-142.75, 4.8, -140.7, 9.42, 0, 0.12, '#918b80'), K.bed(-146.6, 7.0), K.bed(-136.8, 7.0), ...wireFence(K, [[-148.5, 9.05], [-145.6, 9.05], [-142.95, 9.05]], 1.25, IRON),
  ...nearOnly([-139.3, -138.5, -137.8].flatMap((a, i): RoofPart[] => { const S = h.outside(a, 5.4, 7.2), F = S.F, col = ['#4d6a80', '#7a3a35', '#2f3233'][i]!; return [...[0.36, 1.36].flatMap((s) => range(8).map((k) => { const t = (k * Math.PI) / 4, u = ((k + 1) * Math.PI) / 4; return F.solid(stroke([s + 0.31 * Math.cos(t), 0.34 + 0.31 * Math.sin(t), s + 0.31 * Math.cos(u), 0.34 + 0.31 * Math.sin(u), 0.035, 0.035]), -0.015, 0.015, '#2a2b2c'); })), ...([[0.36, 0.34, 0.62, 0.85], [0.62, 0.85, 1.2, 0.85], [0.62, 0.85, 0.86, 0.34], [0.86, 0.34, 1.2, 0.85], [0.36, 0.34, 0.86, 0.34], [1.36, 0.34, 1.18, 1.0]] as const).map((q) => F.solid(stroke([...q, 0.035, 0.035]), -0.015, 0.015, col))]; })),
];

export default {
  osm: SO_69.osm, name: '69 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#63686d', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(c, W), width: 1.8, height: 2.0, shape: 'rect' }],
  roofParts: [...bay(BAY_69L, 'far'), ...bay(BAY_69R, 'near'), ...middle(), ...head(), ...doorway(), ...balconies(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
