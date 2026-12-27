import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { bar, disc, GLASS, houseKit, letters, painted, range, stroke, type P3, type Pt, type Side } from '../profiles/kit/baldwin-north-pieces.ts';
import { B, BANK, T, TOWER } from '../profiles/kit/spadina-college-corner-plan.ts';
import { panes, type Light } from '../profiles/kit/shop-walls.ts';

const PRECAST = '#a39c92', SLATE = '#46474b', SEAM = '#5b5c60', BRONZE = '#4b3a34', PANEL = '#5a5c60', FRAME = '#2a2d31', GOLD = '#b08d4a', PALE = '#b8b29c';
const K = houseKit(TOWER, { brick: SLATE, mortar: SEAM, frame: FRAME, sill: SEAM }), F = K.front(T.low.a0, T.north.a1, T.base), S = K.front(T.a0, T.a1, 0), { slab, hull } = K;
const WIDE = [2.2, 6.6, 11, 15.4], FLOOR = 2.95;
const base = (): RoofPart[] => {
  const p0 = T.low.a0, p1 = -67.2, pier = -61.9, h = 8.2, d = 1.35, lights = (y0: number, y1: number): Light[] => range(8).map((i) => [F.s(p0 + 1.75 + i * 1.72), 1.6, y0, y1]);
  const w = F.s(-64.5), W: Pt[][] = ([[-0.62, 1, -0.24, 0], [-0.24, 0, 0.06, 0.8], [-0.12, 0.8, 0.2, 0], [0.2, 0, 0.62, 1], [-0.62, 1, 0.62, 1]] as const).map(([a, y, b, z]) => stroke([w + a, 3.5 + y * 0.85, w + b, 3.5 + z * 0.85, 0.09, 0.09], 0.02));
  return [
    K.course([[T.a0, T.base], [T.a1, T.base], [T.a1, T.back]], 0, T.lift, 0.05, SLATE, 'brick', SEAM), K.course([[T.low.a0, -39.1], [T.low.a0, T.low.back]], 0, 8.1, 0.05, SLATE, 'brick', SEAM), K.course([[T.low.a0, T.low.back], [T.low.a0, T.base], [T.a0, T.base]], 0, T.low.top, 0.05, SLATE, 'brick', SEAM), K.course([[T.a1, T.base], [T.north.a1, T.base], [T.north.a1, T.north.back]], 0, T.north.top, 0.05, PANEL),
    slab(T.a0, T.base - 0.1, T.a1, 0, T.lift - 0.08, T.lift, PRECAST), slab(p0, T.base, p0 + 0.75, T.base + d, 0, h, BRONZE), slab(p1 - 0.75, T.base, p1, T.base + d, 0, h, BRONZE), slab(p0, T.base, p1, T.base + d + 0.05, h - 0.75, h, BRONZE), slab(p0 + 0.75, T.base, p1 - 0.75, T.base + d - 0.1, h - 0.8, h - 0.74, '#6d4a35'),
    panes(F.F, [...lights(0.15, 2.75), ...lights(2.85, 4.0), ...lights(4.1, 5.7), ...lights(5.8, 7.35)], FRAME, GLASS, [1], 0.08), bar(F.F, F.s(-74.6), F.s(-72.4), 0.05, 2.6, 0.14, FRAME), bar(F.F, F.s(-74.45), F.s(-73.55), 0.12, 2.45, 0.17, GLASS), bar(F.F, F.s(-73.45), F.s(-72.55), 0.12, 2.45, 0.17, GLASS),
    panes(F.F, [[F.s(-79.6), 3.6, 8.8, 10.2], [F.s(-76.2), 1.8, 8.8, 10.2], [F.s(-72.5), 2.2, 8.55, 9.8], [F.s(-69), 2.6, 8.55, 9.8]], '#a9a48f', GLASS, [1, 1], 0.08),
    slab(p0 - 0.03, T.base - 0.3, T.a0, T.base + 0.06, T.low.top, T.low.top + 0.12, '#3a3b3e'), ...range(6).map((i) => slab(p0 + 0.2 + i * 1.5, T.base - 0.35, p0 + 0.24 + i * 1.5, T.base - 0.31, T.low.top, T.low.top + 1.05, FRAME)), slab(p0 + 0.2, T.base - 0.36, T.a0, T.base - 0.3, T.low.top + 1.0, T.low.top + 1.06, FRAME),
    K.block4(p1, T.base, pier, T.base + d, 0, T.lift - 0.08, SLATE, 'brick', SEAM), ...painted(K.front(T.low.a0, T.north.a1, T.base + d).F, W, GOLD, 0.05), ...letters(K.front(T.low.a0, T.north.a1, T.base + d).F, w, 3.05, 0.24, 'THE WAVERLEY', GOLD, 0.05, 2.7, 0.16),
    K.on(F, pier, T.north.a1, T.north.top - 0.12, T.north.top + 0.12, 0.25, '#3b3c3f'), K.on(F, pier + 0.35, pier + 1.3, 0.05, 2.25, 0.1, '#8a2630'), K.on(F, pier + 0.2, pier + 1.3, 2.75, 3.15, 0.18, '#221c1e'), ...[1.7, 3.1, 4.6].map((s) => K.on(F, pier + s, pier + s + 0.05, 0.1, T.north.top - 0.2, 0.08, '#4a4c50')),
    F.F.solid(disc(F.s(-58.6), 3.6, 1.35, 14), 0.1, 0.42, '#3c3f45'), F.F.solid(disc(F.s(-58.6), 3.6, 1.05, 14), 0.4, 0.55, '#454950'),
    ...([[-81.9, -76], [-71.8, -69]] as const).flatMap(([a0, a1]): RoofPart[] => [slab(a0, T.base + 0.45, a1, T.base + 0.95, 0, 0.75, '#222426'), ...range(Math.round((a1 - a0) / 0.6)).map((i) => { const a = a0 + 0.3 + i * 0.6, y = 1.1 + (i % 3) * 0.1; return hull(i % 2 ? '#a4552a' : '#8c4a28', ...([[-0.32, 0.5], [0.32, 0.55], [0, 0.95]] as const).map(([u, b]): P3 => [a + u, T.base + b, 0.72]), [a - 0.2, T.base + 0.6, y], [a + 0.22, T.base + 0.8, y + 0.08]); })]),
  ];
};
const shaft = (): RoofPart[] => {
  const slim = (y0: number, n: number): Light[] => range(n).flatMap((i) => [4.4, 13.2].map((s): Light => [s, 0.75, y0 + i * FLOOR, y0 + i * FLOOR + 2.15])), up = K.front(T.a0, T.a1, T.base);
  return [
    panes(S.F, slim(T.lift + 0.45, 6), FRAME, GLASS), panes(up.F, slim(29.5 + 0.45, 7), FRAME, GLASS), slab(T.a0 + 0.05, -0.12, T.a1 - 0.05, -0.05, 29.5, 30.5, '#7f8d92'), slab(-74.95, T.base - 0.15, -57.6, T.base - 0.08, 51, 52, '#7f8d92'),
    slab(-70, -28, -62, -14, 57.1, 59, '#6b6d70'), slab(-68, -45.8, -62, -42, 44.8, 46.4, '#8a8c8e'),
  ];
};

const N = houseKit(BANK, { brick: PALE, mortar: '#8d886f', frame: FRAME, sill: PALE }), east = N.front(B.a0, B.a1, B.b1), south = N.west(B.a0, B.b0, B.b1), RED = '#a3202c', CAP = '#4a3630', GRANITE = '#4b342d';
function hall(S: Side, bays: readonly (readonly [number, number])[], door: number): RoofPart[] {
  const F = S.F, top = 7.75, box = (s0: number, s1: number, y0: number, y1: number, out: number, c: string): RoofPart => bar(F, s0, s1, y0, y1, out, c), L = bays[0]![0], R = bays[bays.length - 1]![1], [d0, d1] = bays[door]!, m = (d0 + d1) / 2;
  const light = ([a, b]: readonly [number, number], y0: number, y1: number, n: number): Light[] => range(n).map((i) => [a + ((i + 0.5) * (b - a)) / n, (b - a) / n - 0.06, y0, y1]);
  return [
    box(L - 0.12, R + 0.12, top - 0.02, top + 0.16, 0.12, CAP), ...bays.slice(1).flatMap(([a], i): RoofPart[] => { const p = bays[i]![1], c = (a + p) / 2, w = (a - p) / 2; return [box(p, a, 0, top, 0.05, CAP), box(p + 0.05, c - w * 0.22, 0.3, top - 0.1, 0.2, PALE), box(c + w * 0.22, a - 0.05, 0.3, top - 0.1, 0.2, PALE)]; }),
    panes(F, bays.flatMap((q, i) => [...light(q, 4.0, top - 0.05, 3), ...(i === door ? [] : light(q, 0.95, 3.5, 2))]), '#8f8b82', GLASS, [1], 0.06), ...bays.flatMap(([a, b], i) => (i === door ? [] : [box(a, b, 3.5, 4.0, 0.09, '#a09c92')])),
    box(m - 1.75, m + 1.75, 7.95, 9.2, 0.3, RED), ...letters(F, m, 8.33, 0.5, 'CIBBY BANK', '#d8d6d0', 0.32, 3.1, 0.2), box(d0 - 0.05, d1 + 0.05, 3.05, 3.7, 0.55, RED), ...letters(F, m, 3.25, 0.25, 'BANKING HALL', '#d8d6d0', 0.57, 2.4, 0.17), box(d0, d1, 2.95, 3.05, 0.55, '#a09c92'),
    box(d0, d1, 0, 2.95, 0.04, '#8f8b82'), panes(F, light([d0 + 0.1, d1 - 0.1], 0.12, 2.35, 4), '#a09c92', GLASS, [1], 0.08), panes(F, light([d0 + 0.1, d1 - 0.1], 2.45, 2.88, 2), '#a09c92', GLASS, [1], 0.08),
  ];
}
const bank = (): RoofPart[] => [
  N.course([[B.a0, B.b0], [B.a0, B.b1], [B.a1, B.b1]], 0, 0.9, 0.05, GRANITE), N.course([[B.a0, B.b0], [B.a0, B.b1], [B.a1, B.b1]], 9.3, B.top + 0.12, 0.1, CAP), N.course([[B.a1, B.b1], [B.a1, B.b0], [B.a0, B.b0]], 0, B.top + 0.02, 0.05, '#8a7058', 'brick', '#9a8a76'),
  ...hall(east, [[3.8, 6.5], [7.7, 11.6], [12.6, 15.3]], 1), ...hall(south, [7.6, 12.1, 16.6, 21.1, 25.6].map((c) => [c - 1.7, c + 1.7] as const), 2),
  bar(east.F, 12.75, 13.75, 0.9, 2.4, 0.14, '#8d9092'), bar(east.F, 12.9, 13.6, 1.45, 2.05, 0.17, '#33465e'), bar(east.F, 12.8, 13.7, 2.4, 2.75, 0.2, RED),
  N.slab(-97, -20, -91, -14, B.top, B.top + 1.5, '#8f918f'), N.slab(-90, -9, -87.5, -6, B.top, B.top + 1.1, '#9c9e9b'),
];

const entries: StreetEntry[] = [
  {
    osm: TOWER.osm, archetype: 'tower', front: K.ab(-66.3, 0.4), note: '484 Spadina Avenue, The Waverley', wall: PRECAST, roof: '#6a6865', trim: FRAME, glass: '#39454d', material: 'panel', bays: 4,
    bands: [{ material: 'panel', mortar: '#8a847b', window: { width: 2.3, height: 2.15 }, floor: FLOOR, spacing: 4.4, firstSill: 0.45 }], roofShape: { shape: 'flat' },
    floors: range(2).map(() => ({ height: FLOOR, sill: 0.45, frame: FRAME, lintel: 'none' as const, windows: WIDE.map((at) => ({ at, width: 2.3, height: 2.15, panes: [2, 1] as [number, number] })) })),
    parts: [...base(), ...shaft()],
  },
  {
    osm: BANK.osm, archetype: 'low-rise', front: N.ab((B.a0 + B.a1) / 2, B.b1), note: '480 Spadina Avenue, on the College Street corner', wall: PALE, roof: '#6d6a65', trim: CAP, glass: GLASS, material: 'panel',
    bands: [{ material: 'panel', mortar: '#8f8a76', window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts: bank(),
  },
];

export default entries;
