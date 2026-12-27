import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { bar, houseKit, LINING, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { C229 as C, NO_229 } from './kit/college-beverley-plan.ts';
import { len, sheet } from './kit/elm-street-pieces.ts';
import { letters } from './kit/shop-walls.ts';
import { archOutline, corbels, face } from './kit/stonework.ts';

const BRICK = '#6f594c', MORTAR = '#604f46', STONE = '#a49b8b', PALE = '#aea697', SILL = '#968e80', FRAME = '#b9b4a8', GLASS = '#43525e', DARK = '#24282b', CORNICE = '#aba493';
const K = houseKit(NO_229, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: false }), { slab, course } = K, N = K.front(0, C.a1, 0), E = K.west(0, C.front, 0), W = K.east(C.a1, C.front, 0), F = N.F, W1 = C.wing;
const BAYS = [[2.35, 4.25, 6.1], [9.35, 11, 12.65], [15.45, 17.35, 19.25]] as const, WIDE = [0.92, 1.5, 0.92] as const, QUOINS = [0.33, 7.55, 14.4, 21.37] as const, ROWS = [[6.7, 8.9], [10.4, 12.6], [14.1, 16.3]] as const, at = (S: Side): Side => ({ F: S.F, s: (x) => x });
const path: AB[] = [[0, C.front], [0, 0], [C.a1, 0], [C.a1, C.front]];
const trapeze = (s: number, w: number, y: number, h: number): Pt[] => [[s - w / 2 - 0.08, y], [s + w / 2 + 0.08, y], [s + w / 2 + 0.3, y + h], [s - w / 2 - 0.3, y + h]];
const front = (): RoofPart[] => {
  const stones: Pt[][] = [], pale: Pt[][] = [], ledges: RoofPart[] = [], box = (p: number, q: number, y0: number, y1: number): Pt[] => [[p, y0], [q, y0], [q, y1], [p, y1]], round = (s: number, y: number, r: number, n: number): Pt[] => range(n).map((i): Pt => [s + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)]);
  BAYS.forEach((bay, b) => {
    const l = bay[0] - 0.75, r = bay[2] + 0.75;
    bay.forEach((s, i) => {
      const w = WIDE[i]!;
      for (const [y0, y1] of ROWS) K.sash(at(N), s - w / 2, s + w / 2, y0, y1, { rail: 0 });
      K.sash(at(N), s - w / 2, s + w / 2, 18.5, 20.15, { rail: 0 }); K.sash(at(N), s - w / 2, s + w / 2, 20.5, 21.0, { rail: 0 });
      if (b !== 1) { K.sash(at(N), s - w / 2, s + w / 2, 2.75, 4.95, { rail: 0.62 }); stones.push(trapeze(s, w, 5.02, 0.52)); }
      stones.push(trapeze(s, w, 16.36, 0.55)); pale.push(...(b === 1 ? [9.72, 13.42].map((y) => round(s, y, i === 1 ? 0.33 : 0.17, 9)) : [9.72, 13.42].map((y) => round(s, y, i === 1 ? 0.36 : 0.25, 4))));
      pale.push(round(s, 17.6, 0.44, 4), box(s - 0.4, s + 0.4, 17.52, 17.68), box(s - 0.08, s + 0.08, 17.2, 18.0));
    });
    for (const y of [8.98, 12.68]) stones.push(box(l, r, y, y + 0.3));
    for (const [y0, y1] of ROWS) for (const y of [y0 + (y1 - y0) * 0.62]) stones.push(box(l + 0.02, bay[0] - 0.5, y, y + 0.2), box(bay[0] + 0.5, bay[1] - 0.8, y, y + 0.2), box(bay[1] + 0.8, bay[2] - 0.5, y, y + 0.2), box(bay[2] + 0.5, r - 0.02, y, y + 0.2));
    for (const [y, d] of [[10.24, 0.1], [13.94, 0.1], [18.3, 0.2]] as const) ledges.push(bar(F, l, r, y, y + 0.16, d, SILL));
    if (b !== 1) ledges.push(bar(F, l, r, 2.55, 2.75, 0.14, SILL), bar(F, l, r, 6.42, 6.66, 0.24, SILL)); 
    ledges.push(bar(F, l, r, 20.2, 20.48, 0.06, PALE));
  });
  return [...ledges, ...painted(F, stones, STONE, 0.03), ...painted(F, pale, PALE, 0.04), ...painted(F, BAYS.flatMap((bay) => bay.map((s) => round(s, 17.6, 0.13, 4))), BRICK, 0.05)];
};
const stone = (): RoofPart[] => {
  const strip = (S: Side, c: number, k: 0 | 1 | -1): Pt[][] => range(42).map((i) => { const y = C.base + 0.1 + i * 0.45, w = i % 2 ? 0.3 : 0.2, p = k ? (k > 0 ? 0 : c - 0.36) : c - w, q = k ? (k > 0 ? w + 0.24 : c + 0.33) : c + w; return [[k < 0 ? q - w - 0.28 : p, y], [q, y], [q, y + 0.39], [k < 0 ? q - w - 0.28 : p, y + 0.39]]; });
  const L = len(N);
  return [
    ...painted(F, [...strip(N, 0, 1), ...strip(N, QUOINS[1], 0), ...strip(N, QUOINS[2], 0), ...strip(N, L - 0.33, -1)], STONE, 0.045), ...painted(E.F, strip(E, len(E) - 0.33, -1), STONE, 0.045), ...painted(W.F, strip(W, 0, 1), STONE, 0.045),
    course(path, 0, C.base, 0.1, STONE, 'stone', '#8a8172'), course(path, C.base, C.base + 0.22, 0.18, PALE), course(path, 21.1, 21.85, 0.1, CORNICE), course(path, 21.85, 22.0, 0.24, PALE), ...[N, E, W].flatMap((S) => corbels(S.F, 0.15, len(S) - 0.15, 22.0, 0.34, 0.2, 0.62, 0.56, CORNICE)), course(path, 22.32, 22.4, 0.7, LINING), course(path, 22.4, 22.82, 0.85, CORNICE, undefined, undefined, { depth: 1.1 }),
    course(path, 22.4, 23.45, -0.2, BRICK, 'brick', MORTAR, { depth: 0.4 }), course(path, 23.45, 23.6, -0.14, PALE, undefined, undefined, { depth: 0.5 }), ...[0.9, 6.4, 15.3, 20.8].map((a) => slab(a - 0.7, -0.65, a + 0.7, -0.12, 23.4, 24.0, STONE)), slab(7.6, -0.7, 14.4, -0.1, 23.3, 24.15, STONE), F.solid(archOutline(11, 24.1, 4.3, 24.15, 0.95, 8), -0.65, -0.12, PALE), ...nearOnly([F.solid(archOutline(11, 24.15, 3.6, 24.16, 0.68, 8), -0.2, -0.08, STONE)]),
  ];
};
const porch = (): RoofPart[] => {
  const m = C.mid, y = C.floor, n = 8, up = y / n, B = face(K.ab(m - 3.5, 1.62), K.ab(m + 3.5, 1.62), K.ab(m, -2)), cols = [-2.85, -2.05, 2.05, 2.85];
  return [
    ...([-1, 1] as const).flatMap((k) => { const p = m + k * 1.65, q = m + k * 3.4; return [slab(Math.min(p, q), 0, Math.max(p, q), 1.7, 0, 2.05, STONE), slab(Math.min(p, q) - 0.06, 0, Math.max(p, q) + 0.06, 1.76, 2.05, 2.2, PALE), bar(F, m + k * 2.45 - 0.75, m + k * 2.45 + 0.75, 2.2, 5.2, 0.25, STONE)]; }),
    ...cols.flatMap((d) => turned(K, m + d, 1.2, [[2.2, 0.3], [2.32, 0.3], [2.38, 0.24], [4.95, 0.2], [5.0, 0.27], [5.15, 0.3]], PALE, 10)), slab(m - 3.4, 0, m + 3.4, 1.55, 5.15, 5.95, PALE), slab(m - 3.65, 0, m + 3.65, 1.85, 6.12, 6.5, PALE), slab(m - 3.5, 0, m + 3.5, 1.7, 5.95, 6.12, '#918a7c'), slab(m - 3.3, 0.02, m + 3.3, 1.5, 5.08, 5.16, LINING),
    ...nearOnly(range(19).map((i) => slab(m - 3.4 + i * 0.36, 1.68, m - 3.24 + i * 0.36, 1.8, 5.98, 6.12, PALE))), bar(B, 1.6, 6.9, 5.3, 5.82, 0.03, '#c7c8c3', -0.1), ...letters(B, 4.25, 5.44, 0.24, 'INSTITUTE FOR CHRISTIAN STUDIES', '#2c4a63', 0.05, 5.0, 0.17),
    bar(F, m - 1.35, m + 1.35, y, 5.1, 0.06, STONE), bar(F, m - 1.05, m + 1.05, y, 4.85, 0.1, DARK), bar(F, m - 0.95, m + 0.95, 3.95, 4.7, 0.12, GLASS), ...nearOnly([-0.47, 0.47].flatMap((d) => [bar(F, m + d - 0.36, m + d + 0.36, y + 0.2, 3.7, 0.12, '#3d4a53'), bar(F, m + d - (d > 0 ? 0.33 : -0.29), m + d - (d > 0 ? 0.29 : -0.33), y + 0.95, y + 1.5, 0.18, '#a99a6a')])),
    slab(m - 1.68, 0, m + 1.68, 0.7, 0, y, '#98948a'), ...range(n - 1).map((i) => slab(m - 1.64, 0.6, m + 1.64, 0.7 + 0.29 * (i + 1), 0, y - up * (i + 1), i % 2 ? '#a19d93' : '#98948a')), ...K.fence([[m, 0.7, y], [m, 0.7 + 0.29 * (n - 1), up]], 0.92, '#2b2e30', { posts: true, pitch: 0.5 }),
    ...((): RoofPart[] => { const a0 = 3.1, a1 = 5.7, r = (a1 - a0) / 2, c = (a0 + a1) / 2, H = face(K.ab(a0, 2.42), K.ab(a1, 2.42), K.ab(c, 0)), arc = (b: number): P3[] => range(8).map((i): P3 => [c - r * Math.cos((i * Math.PI) / 7), b, 2.35 + 1.15 * Math.sin((i * Math.PI) / 7)]); return [K.hull('#26282b', ...arc(0.05), ...arc(2.4)), ...[a0 + 0.05, a1 - 0.05].map((a) => slab(a - 0.04, 2.3, a + 0.04, 2.38, 0, 2.4, '#33363a')), ...letters(H, r, 2.62, 0.36, 'E EQUALS MC', '#d9d6cc', 0.02, 1.9, 0.18), bar(F, 3.7, 5.1, 0.05, 2.0, 0.16, '#33302c')]; })(),
    ...nearOnly(([1.6, 16.2, 19.4] as const).map((s) => bar(F, s, s + 1.1, 0.7, 1.55, 0.12, '#3a4248'))),
  ];
};
const sides = (): RoofPart[] => {
  const e = K.west(0, W1.b0, C.front), w = K.east(W1.a1, W1.b0, C.front), B = K.back(0, W1.a1, W1.b0), R = K.back(0, C.a1, C.front), t = C.stair, P = K.back(t.a0, t.a1, t.b0), rows = [2.75, 6.7, 10.4, 14.1, 18.2], heads: Pt[][] = [], q = { w: 1.0, h: 1.95, every: 2.88, floor: 3.72, sill: 0.35 } as const;
  for (const y of rows) for (const b of [-2.6, -6.3, -9.4]) { K.sash(E, b - 0.42, b + 0.42, y, y + 2.1, { sill: SILL }); heads.push(trapeze(E.s(b), 0.84, y + 2.16, 0.4)); if (b < -3) K.sash(W, b - 0.42, b + 0.42, y, y + 2.1, { sill: SILL }); }
  return [
    ...painted(E.F, heads, STONE, 0.03), sheet(e, 0, len(e), 1.9, 19.3, { ...q, surface: 'brick', mortar: MORTAR, out: 0.03 }, '#6b564a'), sheet(w, 0, len(w), 1.9, 19.3, { ...q, surface: 'brick', mortar: MORTAR, out: 0.03 }, '#6b564a'), ...[e, w].flatMap((S) => range(9).map((i) => bar(S.F, i * 2.88 + 1.44 - 0.25 + 1.44, i * 2.88 + 1.44 + 0.25 + 1.44, 0, 19.0, 0.22, '#665145'))),
    sheet(B, 0.3, 7.9, 1.9, 19.3, { ...q, every: 2.5, surface: 'brick', mortar: MORTAR, out: 0.03 }, '#6b564a'), sheet(B, 12.3, W1.a1 - 0.3, 1.9, 19.3, { ...q, every: 2.5, surface: 'brick', mortar: MORTAR, out: 0.03 }, '#6b564a'), sheet(P, 0, len(P), 3, 18.5, { w: 0.8, h: 1.5, every: 3.3, floor: 3.72, sill: 1.6, surface: 'brick', mortar: MORTAR, out: 0.03 }, '#6b564a'), bar(P.F, 1.1, 2.2, 0.05, 2.3, 0.08, '#565a5c'),
    course([[W1.a1, C.front], [W1.a1, W1.b0], [t.a1, W1.b0]], W1.top - 0.15, W1.top + 0.55, 0.08, STONE, undefined, undefined, { depth: 0.4 }), course([[t.a0, W1.b0], [0, W1.b0], [0, C.front]], W1.top - 0.15, W1.top + 0.55, 0.08, STONE, undefined, undefined, { depth: 0.4 }), course([[t.a1, W1.b0], [t.a1, t.b0], [t.a0, t.b0], [t.a0, W1.b0]], t.top - 0.15, t.top + 0.3, 0.08, STONE, undefined, undefined, { depth: 0.35 }),
    slab(0.3, W1.b0 + 0.3, W1.a1 - 0.3, C.front, W1.top, W1.top + 0.08, '#8a7768'), slab(0.3, C.front, C.a1 - 0.3, -0.3, C.top, C.top + 0.08, '#8a7768'), bar(R.F, 2, 4.4, W1.top + 0.6, W1.top + 2.2, 0.06, GLASS), slab(t.a0 + 0.2, t.b0 + 0.2, t.a1 - 0.2, W1.b0, t.top, t.top + 0.06, '#7e6d60'),
    ...([[3.5, -22, 6, -19.5, 1.3], [12, -30, 14.6, -27, 1.5], [6, -36, 8, -34, 1.1], [15, -20, 17, -18, 1.2]] as const).map(([a0, b0, a1, b1, h]) => slab(a0, b0, a1, b1, W1.top, W1.top + h, '#a5a8a7')), slab(4, -26.5, 9, -25.7, W1.top + 0.4, W1.top + 1.2, '#c3c5c4'), slab(8.2, -25.7, 9, -21, W1.top + 0.4, W1.top + 1.2, '#c3c5c4'), ...nearOnly(K.stack(18.2, -9, 1.0, 1.0, C.top, 25.4, BRICK, MORTAR, STONE, 0)), slab(C.room.a0 - 0.05, C.room.b0 - 0.05, C.room.a1 + 0.05, C.room.b1 + 0.05, C.room.top, C.room.top + 0.12, STONE),
  ];
};
export default {
  osm: NO_229.osm, name: '229 College Street', style: 'blank', wall: BRICK, roof: '#8a7768', trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(C.mid, 0), width: 1.9, height: 4.8, shape: 'rect' }],
  roofParts: [...front(), ...stone(), ...porch(), ...sides(), ...K.joinery()],
} satisfies BuildingProfile;
