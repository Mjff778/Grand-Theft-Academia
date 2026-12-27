import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { H175 as H, NO_159, NO_175, NO_OPL, OPL as O, S159 as M } from './elm-street-plan.ts';
import { letters, numerals, panes, type Light } from './shop-walls.ts';

export const SAND = '#afa38c', BROWN = '#40342c', PALE = '#c2b8a4', METAL = '#4a4e55', BLOCK = '#8d8478', CLAD = '#353431';
const SAND_BRICK = { surface: 'brick', mortar: '#c1b69e' } as const, PALE_BRICK = { surface: 'brick', mortar: '#d6ccb6' } as const, GLASS = '#535f68', SMOKE = '#574f4a', CONCRETE = '#a49e92';

const K = houseKit(NO_175, { brick: SAND, mortar: SAND_BRICK.mortar, frame: BROWN, sill: false });
function balcony(S: Side, c: number, w: number, y: number): RoofPart {
  const F = S.F, plan: Pt[] = [[c - w / 2, 0], [c - w / 2 + 0.55, 1.35], [c + w / 2 - 0.55, 1.35], [c + w / 2, 0]], face = (i: number): { from: P3; to: P3; width: number } => {
    const [p, t] = plan[i]!, [q, u] = plan[i + 1]!, m = (y0: number): P3 => F.at3((p + q) / 2, (t + u) / 2, y0); return { from: m(y + 0.1), to: m(y + 1.0), width: Math.hypot(q - p, u - t) - 0.12 };
  };
  return { type: 'crystal', colour: BROWN, glass: SMOKE, corners: [y - 0.18, y + 1.08].flatMap((h) => plan.map(([s, t]) => F.at3(s, t, h))), bands: [face(0), face(1), face(2)] };
}
interface Column { at: number; w: number; pair?: boolean }
function side175(S: Side, balconies: readonly Column[], windows: readonly Column[], real: number): RoofPart[] {
  const L = len(S), n = 12, y = (k: number): number => H.first + H.floor * k, top = y(n), up = y(real);
  const strip = (c: number, w: number, y0: number, o: { w: number; h: number; every: number; sill: number; start?: number }, colour: string, masonry = true): RoofPart => sheet(S, c - w / 2, c + w / 2, y0, top, { ...o, floor: H.floor, ...(masonry ? SAND_BRICK : {}) }, colour);
  return [
    ...balconies.flatMap(({ at, w }) => [...range(n).map((k) => balcony(S, at, w, y(k))), strip(at, w - 0.7, H.first, { w: 1.5, h: 2.1, every: 1.6, sill: 0.15 }, '#574a40', false)]),
    ...windows.flatMap(({ at, w, pair }) => [
      ...range(real).map((k) => (pair ? [[at - w / 2 + 0.55, 1.1], [at + w / 2 - 0.55, 1.1]] : [[at, w]]).map(([s, v]): Light => [s!, v!, y(k) + 0.85, y(k) + 2.75])).map((l) => panes(S.F, l, BROWN, GLASS, [1], 0.14)),
      ...(pair && real ? [bar(S.F, at - w / 2 + 1.1, at + w / 2 - 1.1, y(0) + 0.85, y(real - 1) + 2.75, 0.13, '#6d5a4c')] : []), ...(pair && real ? range(real - 1).map((k) => band(S, at - w / 2 + 1, at + w / 2 - 1, y(k) + 2.75, y(k + 1) + 0.85, 0.16, SAND, { ...SAND_BRICK, closed: false })) : []),
      ...(pair ? [strip(at, w + 0.5, up, { w: 1.1, h: 1.9, every: w - 1.1, sill: 0.85, start: 0.8 }, SAND)] : [strip(at, w + 0.4, up, { w, h: 1.9, every: w + 0.4, sill: 0.85 }, SAND)]),
    ]),
    band(S, 0, L, H.top - 0.5, H.top + 0.35, 0.12, SAND, SAND_BRICK), band(S, -0.1, L + 0.1, H.top + 0.3, H.top + 0.5, 0.2, BROWN),
  ];
}
export function coop(): RoofPart[] {
  const N = K.back(H.a0, H.a1, H.b0), S = K.front(H.a0, H.a1, H.b1), W = K.west(H.a0, H.b0, H.b1), E = K.east(H.a1, H.b0, H.b1), { slab } = K, at = (s: number): number => H.a1 - s;
  const long: [Column[], Column[]] = [[{ at: 7, w: 4 }, { at: 16.9, w: 4 }, { at: 26.3, w: 4 }], [{ at: 3.4, w: 1.4 }, { at: 11.45, w: 3.1, pair: true }, { at: 21.3, w: 3.1, pair: true }]], short: [Column[], Column[]] = [[{ at: 12.9, w: 6.4 }], [{ at: 4.7, w: 1.4 }]];
  return [
    ...side175(N, ...long, 4), ...side175(S, ...long, 0), ...side175(W, ...short, 4), ...side175(E, ...short, 0),
    ...[7, 26.3].flatMap((s) => [bar(N.F, s - 1.95, s + 1.95, 0.4, 4.2, 0.45, BROWN), panes(N.F, [[s, 3.6, 0.9, 3.2]] as Light[], BROWN, '#8b9296', [1, 1, 1], 0.5)]), panes(N.F, [[3.4, 1.4, 1.9, 3.2], [10.6, 1.4, 1.9, 3.2], [12.3, 1.4, 1.9, 3.2], [20.6, 1.4, 1.9, 3.2], [22.2, 1.4, 1.9, 3.2]] as Light[], BROWN, GLASS, [1], 0.12),
    bar(N.F, 15, 18.9, 3.1, 4.25, 1.2, '#5b4a3f'), bar(N.F, 15.2, 16.6, 0.05, 3.1, 0.12, '#6b5a4c'), panes(N.F, [[17.6, 1.9, 0.1, 3.0]] as Light[], BROWN, GLASS, [1, 1], 0.14), ...numerals(N.F, 16.7, 3.5, 0.32, '175', '#d5cbb5', 1.22), slab(at(24.4), 17.7, at(20.4), 18.1, 0, 1.2, SAND), ...letters(K.back(at(24.4), at(20.4), 17.7).F, 2, 0.55, 0.34, 'HASTINGS CO-OP', '#efe9da', 0.03, 3.5),
    bar(W.F, 8.5, 9.4, 0.1, 2.9, 0.1, BROWN), bar(W.F, 10, 11, 0.1, 2.9, 0.1, BROWN), panes(W.F, [[13.4, 3.4, 1.9, 3.0], [4.7, 1.4, 2.0, 3.1]] as Light[], BROWN, GLASS, [1, 1], 0.12), bar(W.F, 11.7, 15.1, 3.0, 4.2, 0.13, '#54463c'), slab(H.a0 - 2.2, H.b0 + 12.3, H.a0 - 1.95, H.b0 + 17, 0, 1.6, SAND),
    ...[S, E].map((F) => panes(F.F, (F === S ? [3.4, 7, 11.5, 16.9, 21.3, 26.3] : [4.7, 12.9]).map((s): Light => [s, 1.8, 1.0, 3.1]), BROWN, GLASS, [1, 1], 0.12)),
  ];
}

const Q = houseKit(NO_159, { brick: BLOCK, mortar: '#a39a8d', frame: '#1e2023', sill: false });
export function market(): RoofPart[] {
  const E = Q.east(M.a1, M.b0, M.b1), N = Q.back(M.a0, M.a1, M.b0), S = Q.front(M.wing, M.a1, M.b1), W = Q.west(M.a0, M.b0, M.back), B = Q.front(M.a0, M.wing, M.back), L = len(N), BLOCKS = { surface: 'stone', mortar: '#a39a8d' } as const, INK = '#1e2023', LIT = '#6a7276';
  const at = (s: number): number => (s * L) / 37.2, window = (s: number, w: number): Light => [at(s), w, 5.3, 6.75];
  return [
    band(E, 0, len(E) + 0.12, M.shop, M.top + 0.1, 0.12, BLOCK, BLOCKS), band(E, 0, 1.6, 0, M.shop, 0.1, '#3c3a38', { closed: false }), bar(E.F, 1.9, len(E) - 0.05, 5.2, 6.8, 0.22, INK), panes(E.F, [[(1.9 + len(E)) / 2 - 0.03, len(E) - 2.2, 5.32, 6.68]] as Light[], INK, LIT, [1, 1, 1, 1], 0.24),
    bar(E.F, 1.6, 2.5, 0.1, 2.5, 0.08, '#8f8d86'), panes(E.F, [[4.65, 4.05, 0.15, 3.6]] as Light[], INK, LIT, [1, 1, 1, 1], 0.12), bar(E.F, 2.62, 6.68, 2.6, 2.72, 0.24, INK), panes(N.F, [[0.75, 1.35, 0.15, 3.6]] as Light[], INK, LIT, [1, 1], 0.12), ...letters(E.F, 3.2, 4.15, 0.72, 'HASSLE MARKET', '#c8322a', 0.16, 5.6, 0.2),
    band(N, 1.6, at(32.3), 0, M.shop + 0.1, 0.1, '#a89c88', { surface: 'stone', mortar: '#bdb29f', closed: false }), band(N, 0, L, M.shop + 0.1, M.top + 0.1, 0.22, CLAD, { surface: 'metal' }), band(N, at(2), at(37.1), 5.15, 6.9, 0.24, '#232321', { surface: 'metal' }), panes(N.F, [[3, 0.9], [6.1, 1.3], [10.4, 1], [13.4, 1.4], [17.7, 1], [20.8, 1.5], [25.2, 1], [28.3, 1.5], [32.6, 1], [35.7, 1.3]].map(([s, w]) => window(s!, w!)), INK, LIT, [1], 0.28),
    band(N, at(32.3), L, 0, M.shop + 0.1, 0.12, CLAD, { surface: 'metal' }), bar(N.F, at(32.5), at(34), 0.1, 3.4, 0.16, INK), ...letters(N.F, at(30.2), 3.15, 0.42, 'HASSLE MARKET', '#c8322a', 0.14, 3.8, 0.2), ...numerals(N.F, at(34.6), 2.4, 0.4, '159', '#c9c9c4', 0.16), bar(N.F, at(4.1), at(6.9), 2.4, 3.6, 0.12, '#d3bc3c'), ...letters(N.F, at(5.5), 3.1, 0.26, 'NOW OPEN', '#2a2a28', 0.14, 2.4), ...letters(N.F, at(5.5), 2.62, 0.2, 'SAME OLD HASSLE', '#a3302a', 0.14, 2.5),
    band(S, 0, len(S), 0, M.top + 0.1, 0.1, BLOCK, BLOCKS), panes(S.F, range(6).map((i): Light => [2.4 + i * 3.6, 1.3, 5.3, 6.7]), INK, LIT, [1], 0.13), band(W, 0, len(W), 0, 7.9, 0.1, CLAD, { surface: 'metal' }), band(B, 0, len(B), 0, 7.95, 0.1, BLOCK, BLOCKS), panes(B.F, range(4).map((i): Light => [2 + i * 3.4, 1.4, 4.9, 6.3]), INK, LIT, [1], 0.13), Q.slab(134, 21.5, 137, 24.5, M.top, M.top + 1.5, '#7d7f80'), Q.slab(148, 22, 150.5, 24.5, M.top, M.top + 1.2, '#8a8c8c'),
  ];
}

const Z = houseKit(NO_OPL, { brick: PALE, mortar: PALE_BRICK.mortar, frame: METAL, sill: false });
function turret(c: AB, x: 1 | -1, y: 1 | -1, floors: number, top: number): RoofPart {
  const [a, b] = c, d = 0.85, w = 1.9, plan: AB[] = [[a - x * w, b + y * 0.05], [a - x * (w - 0.5), b + y * d], [a + x * 0.25, b + y * d], [a + x * d, b + y * 0.25], [a + x * d, b - y * (w - 0.5)], [a + x * 0.05, b - y * w], [a - x * 1, b - y * 1]], y0 = O.first + 0.85;
  const m = (i: number, h: number): P3 => { const p = plan[i]!, q = plan[i + 1]!, l = Z.ab((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); return [l[0], h, l[1]]; }, wide = (i: number): number => Math.hypot(plan[i + 1]![0] - plan[i]![0], plan[i + 1]![1] - plan[i]![1]);
  return { ...Z.hull(METAL, ...plan.flatMap(([p, q]): P3[] => [[p, q, y0], [p, q, top]])), glass: '#6a7680', bands: range(floors).flatMap((k) => range(5).map((i) => ({ from: m(i, y0 + 0.75 + O.floor * k), to: m(i, y0 + 2.6 + O.floor * k), width: wide(i) - 0.14 }))) };
}
function bays(S: Side, cs: readonly number[], floors: number, real: number, top: number, w = 2.3): RoofPart[] {
  const y = (k: number): number => O.first + O.floor * k, h = 2.0;
  return [
    ...cs.flatMap((c) => [
      ...range(real).map((k): RoofPart => ({ ...S.F.solid([[c - w / 2, y(k) + 0.45], [c + w / 2, y(k) + 0.45], [c + w / 2, y(k) + 2.3], [c + w / 2 - 0.22, y(k) + 2.52], [c - w / 2 + 0.22, y(k) + 2.52], [c - w / 2, y(k) + 2.3]], -0.05, 0.16, '#3b3f45'), glass: GLASS, bands: [[-w / 4 + 0.03, w / 2 - 0.2], [w / 4 - 0.03, w / 2 - 0.2]].map(([d, v]) => ({ from: S.F.at3(c + d!, 0.16, y(k) + 0.8), to: S.F.at3(c + d!, 0.16, y(k) + 2.25), width: v! })) })),
      sheet(S, c - w / 2 - 0.2, c + w / 2 + 0.2, y(real), y(floors), { w, h, every: w + 0.4, floor: O.floor, sill: 0.5, ...PALE_BRICK }, PALE),
    ]), panes(S.F, cs.map((c): Light => [c, w - 0.1, 0.9, 2.8]), METAL, GLASS, [1, 1], 0.12), band(S, -0.1, len(S) + 0.1, top - 0.9, top + 0.3, 0.3, METAL, { surface: 'metal' }),
  ];
}
export function park(): RoofPart[] {
  const side = (ring: readonly AB[], i: number): Side => Z.side(ring[(i + 1) % ring.length]!, ring[i]!), W = (i: number): Side => side(O.westRing, i), E = (i: number): Side => side(O.eastRing, i), T = (i: number): Side => side(O.turretRing, i), lw = 12, le = 15, WR = O.westRing, ER = O.eastRing, { slab } = Z;
  const spread = (S: Side, n: number): number[] => range(n).map((i) => ((i + 0.5) * len(S)) / n), slit = (S: Side, s0: number, s1: number, top: number): RoofPart[] => [sheet(S, s0, s1, O.first, top - 0.6, { w: s1 - s0 - 0.25, h: 2.3, every: s1 - s0, floor: O.floor, sill: 0.25 }, METAL)];
  const west = W(11), east = E(7);
  return [
    ...bays(west, [7.2, 14.9], lw, 4, O.west), ...bays(W(0), [6.6], lw, 4, O.west), ...bays(W(2), [3.1, 7.6], lw, 2, O.west), ...bays(W(4), [3.6], lw, 0, O.west), ...bays(W(6), spread(W(6), 2), lw, 0, O.west), ...bays(W(8), spread(W(8), 2), lw, 0, O.west), ...bays(W(10), [4.4], lw, 0, O.west), ...[1, 3, 5, 7, 9].flatMap((i) => (len(W(i)) > 1.2 ? [band(W(i), 0, len(W(i)), O.west - 0.9, O.west + 0.3, 0.3, METAL, { surface: 'metal' })] : [])),
    turret(WR[0]!, -1, -1, lw - 1, O.west), turret(WR[11]!, -1, 1, lw - 1, O.west),
    ...slit(T(5), 1.6, len(T(5)) - 1.6, O.turret), ...slit(T(4), 1.5, len(T(4)) - 1.5, O.turret), ...slit(T(6), 5, 8.4, O.turret), ...slit(T(2), 2.6, 5.4, O.turret),
    ...bays(east, [7.1, 13.8], le, 4, O.east), ...bays(E(4), [2.4, 5.6], le, 4, O.east, 1.9), ...bays(E(2), [2.4, 6.2], le, 3, O.east), ...bays(E(0), [2.6, 6.8], le, 3, O.east), ...bays(E(8), spread(E(8), 3), le, 0, O.east), ...bays(E(10), spread(E(10), 2), le, 0, O.east), ...bays(E(12), spread(E(12), 2), le, 0, O.east), ...bays(E(13), spread(E(13), 3), le, 0, O.east),
    turret(ER[7]!, 1, -1, le - 1, O.east), turret(ER[8]!, 1, 1, le - 1, O.east),
    ...[west, east].flatMap((S, i) => { const c = i ? 10.6 : 10.9; return [bar(S.F, c - 0.5, c + 0.5, 0.1, 2.6, 0.1, '#3d342c'), S.F.solid([[c - 0.95, 2.7], [c + 0.95, 2.7], [c + 0.75, 2.95], [c, 3.1], [c - 0.75, 2.95]], 0, 0.7, METAL)]; }),
    slab(90.9, 62.2, 91.15, 65.3, 0, 1.6, PALE), slab(90.9, 57.5, 91.15, 60.4, 0, 1.6, PALE), slab(160.4, 41, 160.9, 48.9, 0, 0.9, '#3d4f2f'), slab(160.4, 51.4, 160.9, 61, 0, 0.9, '#3d4f2f'),
    slab(133, 46, 136.5, 50, O.east, O.east + 2.6, PALE), slab(107, 60, 111, 65, O.west, O.west + 2.4, PALE), ...([[97, 55, O.west], [119, 65, O.west], [131, 56, O.east], [155, 44, O.east], [144, 58, O.east]] as const).map(([a, b, y]) => slab(a, b, a + 0.9, b + 0.6, y, y + 2.6, SAND)),
  ];
}
