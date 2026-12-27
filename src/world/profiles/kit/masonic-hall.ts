import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, painted, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band } from './elm-street-pieces.ts';
import { panes, patch, tag, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { archOutline, type Face } from './stonework.ts';
import { board, flatRoof, gate, lit, plant, rowlock, spot } from './yonge-isabella-pieces.ts';
import { glassDoor, lunette, shopfront } from './yonge-wellesley-pieces.ts';
import { N601, NO_601 } from './yonge-gloucester-plan.ts';

export const BRICK_601 = '#825844', SEAM_601 = '#6b493a';
const STONE = '#978874', BUFF = '#9c8c76', IRON = '#2c3035', DEEP = '#1f2226', EDGE = '#3c4147', PANE = '#59646c', CLEAR = '#7d8a93', DIM = '#70493b', SLATE = '#34373b', WHITE = '#c9c9c4', PAPER = '#a9b3b5';
const H = N601, K = houseKit(NO_601, { brick: BRICK_601, mortar: SEAM_601, frame: IRON, sill: STONE }), { slab, hull } = K;
const W = K.west(H.front, H.b0, H.b1), F = W.F, L = F.length, S = (b: number): number => W.s(b), G = K.lift(W, H.front - H.shop).F;
const SO = K.front(H.front, H.end, H.b1), Q = SO.F, mid = range(7).map((i) => (H.bays[i]! + H.bays[i + 1]!) / 2);

const rings = (T: Face, s: number, w: number, spring: number, stone: string, key = 0.62): RoofPart[] => [
  ...rowlock(T, s, w, spring, w / 2, 0.24, DIM, { n: 9, out: 0.03 }), ...rowlock(T, s, w + 0.52, spring, w / 2 + 0.26, 0.26, '#8a5c4b', { n: 11, out: 0.05 }), ...rowlock(T, s, w + 1.08, spring, w / 2 + 0.54, 0.09, DIM, { n: 11, out: 0.07 }),
  T.solid([[s - 0.11, spring + w / 2 + 0.02], [s + 0.11, spring + w / 2 + 0.02], [s + 0.17, spring + w / 2 + key], [s - 0.17, spring + w / 2 + key]], 0, 0.12, stone),
];
const round = (T: Face, s: number, y0: number, y1: number, w: number, glass: string): RoofPart[] => [...lit(T, s, y0, w, y1, w / 2, IRON, { glass, k: 8, bar: 0.08 }), bar(T, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.14, y0, 0.13, STONE)];
const bars = (T: Face, up: readonly (readonly [number, number, number, number])[], out = 0.14): RoofPart[] => patch(T, up as readonly Box[], EDGE, out);

function second(s: number, kind: 'stone' | 'iron', glass: string): RoofPart[] {
  const lights: Light[] = [[s - 1.02, 0.56, 5.15, 7.35], [s, 1.24, 5.15, 7.35], [s + 1.02, 0.56, 5.15, 7.35]], common = [
    ...bars(F, [[s - 1.3, s - 0.74, 6.62, 6.76], [s - 0.62, s + 0.62, 6.62, 6.76], [s + 0.74, s + 1.3, 6.62, 6.76]], 0.12), ...patch(F, [[s - 0.44, s + 0.44, 6.85, 7.22]], '#7f8f8a', 0.075), ...[-0.24, 0.24].flatMap((u) => spot(F, s + u, 7.03, 0.11, '#a8b3a6', 0.085, 4)),
  ];
  if (kind === 'stone') return [panes(F, lights, IRON, glass, [1], 0.06), ...common, ...[-0.68, 0.68].flatMap((u) => [bar(F, s + u - 0.06, s + u + 0.06, 5.15, 7.0, 0.14, BRICK_601), bar(F, s + u - 0.1, s + u + 0.1, 7.0, 7.95, 0.18, STONE)]), bar(F, s - 1.42, s + 1.42, 7.42, 7.86, 0.08, BUFF), bar(F, s - 1.5, s + 1.5, 7.86, 8.0, 0.22, STONE)];
  return [
    bar(F, s - 1.55, s + 1.55, 5.12, 8.5, 0.05, IRON), panes(F, lights, DEEP, glass, [1], 0.08), ...common.slice(0, 1), ...patch(F, [[s - 0.44, s + 0.44, 6.85, 7.22]], '#7f8f8a', 0.1), ...[-0.68, 0.68, -1.42, 1.42].map((u) => bar(F, s + u - 0.07, s + u + 0.07, 5.12, 7.38, 0.17, IRON)),
    bar(F, s - 1.6, s + 1.6, 7.38, 7.56, 0.3, EDGE), ...[-0.92, 0, 0.92].flatMap((u) => painted(F, [archOutline(s + u, 7.68, 0.66, 7.95, 0.24, 6)], EDGE, 0.06)), ...[-1.4, -0.46, 0.46, 1.4].map((u) => bar(F, s + u - 0.08, s + u + 0.08, 7.56, 8.38, 0.16, EDGE)), bar(F, s - 1.65, s + 1.65, 8.38, 8.56, 0.36, EDGE),
  ];
}
const third = (s: number, glass: string, sill: boolean): RoofPart[] => [
  ...lit(F, s, 8.62, 2.7, 10.85, 0.5, IRON, { glass, rail: false, k: 8 }), ...bars(F, [[s - 0.78, s - 0.62, 8.62, 10.72], [s + 0.62, s + 0.78, 8.62, 10.72], [s - 1.35, s + 1.35, 10.05, 10.2]]), bar(F, s - 1.32, s + 1.32, 10.08, 10.18, 0.18, EDGE),
  ...rowlock(F, s, 2.86, 10.35, 0.56, 0.52, BUFF, { n: 11, other: '#956553', out: 0.05 }), ...rowlock(F, s, 3.96, 10.35, 1.12, 0.1, STONE, { n: 9, out: 0.08 }), F.solid([[s - 0.13, 10.95], [s + 0.13, 10.95], [s + 0.2, 11.75], [s - 0.2, 11.75]], 0, 0.2, STONE), bar(F, s - 0.3, s + 0.3, 11.75, 11.88, 0.26, STONE),
  ...(sill ? [bar(F, s - 1.5, s + 1.5, 8.42, 8.58, 0.18, STONE), ...patch(F, range(10).map((i): Box => [s - 1.4 + i * 0.29, s - 1.24 + i * 0.29, 8.28, 8.42]), STONE, 0.1)] : []),
];

function yonge(): RoofPart[] {
  const c = mid.map(S), glassOf = [PANE, CLEAR, PANE, CLEAR, CLEAR, PANE];
  return [
    ...H.bays.slice(1, 7).flatMap((b) => { const s = S(b); return [band(W, s - 0.38, s + 0.38, 5.12, 12.45, 0.12, BRICK_601, { surface: 'brick', mortar: SEAM_601 }), bar(F, s - 0.44, s + 0.44, 10.3, 10.62, 0.2, STONE), bar(F, s - 0.42, s + 0.42, 10.98, 11.12, 0.18, STONE), ...patch(F, [[s - 0.38, s + 0.38, 7.3, 7.6], [s - 0.38, s + 0.38, 8.4, 8.62]], STONE, 0.13)]; }),
    bar(F, 0, L, 12.42, 12.56, 0.15, STONE), ...c.slice(1, 6).flatMap((s) => [third(s, glassOf[c.indexOf(s)]!, c.indexOf(s) !== 2 && c.indexOf(s) !== 3), second(s, c.indexOf(s) === 2 || c.indexOf(s) === 3 ? 'iron' : 'stone', glassOf[(c.indexOf(s) + 2) % 6]!)].flat()),
    ...c.slice(1, 6).flatMap((s, i) => [-1.08, 1.08].flatMap((u, j) => [...round(F, s + u, 12.62, 14.78, 0.98, (i + j) % 3 ? CLEAR : PANE), ...rings(F, s + u, 1.02, 14.28, BUFF)])), ...c.slice(1, 6).flatMap((s) => [-2.13, 0, 2.13].flatMap((u) => patch(F, [[s + u - 0.36, s + u + 0.36, 14.12, 14.26]], DIM, 0.085))),
    ...lit(F, c[0]!, 5.15, 2.2, 7.5, 0.55, IRON, { glass: PANE, rail: false, k: 8 }), ...bars(F, [[c[0]! - 0.7, c[0]! - 0.58, 5.2, 6.76], [c[0]! + 0.58, c[0]! + 0.7, 5.2, 6.76], [c[0]! - 1.06, c[0]! + 1.06, 6.76, 6.88]]), ...rowlock(F, c[0]!, 2.26, 6.95, 0.6, 0.46, DIM, { n: 15, out: 0.05 }), F.solid([[c[0]! - 0.12, 7.55], [c[0]! + 0.12, 7.55], [c[0]! + 0.18, 8.2], [c[0]! - 0.18, 8.2]], 0, 0.16, STONE),
    ...[c[0]!].flatMap((s) => [panes(F, [[s - 0.66, 0.96, 8.62, 10.75], [s + 0.66, 0.96, 8.62, 10.75]], IRON, CLEAR, [1], 0.06), ...bars(F, [[s - 1.14, s - 0.18, 9.62, 9.7], [s + 0.18, s + 1.14, 9.62, 9.7]], 0.12), bar(F, s - 1.28, s + 1.28, 10.78, 11.2, 0.08, BUFF), bar(F, s - 1.28, s + 1.28, 8.44, 8.6, 0.17, STONE), ...patch(F, range(9).map((i): Box => [s - 1.2 + i * 0.28, s - 1.05 + i * 0.28, 8.3, 8.44]), STONE, 0.1),
      ...range(4).map((j) => bar(F, 0.1, S(H.bays[1]) - 0.4, 11.5 + j * 0.2, 11.6 + j * 0.2, 0.05, DIM)), panes(F, [[s - 0.45, 0.82, 12.62, 14.2], [s + 0.45, 0.82, 12.62, 14.2]], IRON, PANE, [1], 0.06), bar(F, s - 1.02, s + 1.02, 14.22, 14.46, 0.1, BUFF), ...rings(F, s, 2.1, 14.5, BUFF, 0.85)]),
    ...[c[6]!].flatMap((s) => [
      ...[-0.98, 0.98].flatMap((u, i) => [...lit(F, s + u, 5.15, 1.2, 7.35, 0.28, IRON, { glass: i ? '#4b545a' : PANE }), ...rowlock(F, s + u, 1.24, 7.08, 0.3, 0.34, BUFF, { n: 7, other: '#956553', out: 0.05 })]), bar(F, s - 0.3, s + 0.3, 6.9, 7.05, 0.14, STONE),
      panes(F, [[s - 1.2, 0.52, 8.62, 10.75], [s, 1.4, 8.62, 10.75], [s + 1.2, 0.52, 8.62, 10.75]], IRON, CLEAR, [1], 0.06), ...[-0.83, 0.83].map((u) => bar(F, s + u - 0.08, s + u + 0.08, 8.62, 10.76, 0.16, STONE)), bar(F, s - 1.6, s + 1.6, 10.76, 11.2, 0.09, BUFF), bar(F, s - 1.55, s + 1.55, 8.44, 8.6, 0.17, STONE), bar(F, S(H.bays[6]) + 0.4, L, 7.75, 7.92, 0.12, STONE),
      ...range(4).map((j) => bar(F, S(H.bays[6]) + 0.35, L - 0.1, 11.5 + j * 0.2, 11.6 + j * 0.2, 0.05, DIM)), ...[-0.98, 0.98].flatMap((u) => [...round(F, s + u, 12.62, 14.7, 0.92, PANE), ...rowlock(F, s + u, 0.96, 14.24, 0.48, 0.34, DIM, { n: 9, out: 0.05 })]),
      ...rowlock(F, s, 3.9, 14.3, 1.95, 0.36, DIM, { n: 21, out: 0.05 }), ...rowlock(F, s, 4.64, 14.3, 2.32, 0.1, STONE, { n: 17, out: 0.07 }), F.solid([[s - 0.16, 16.2], [s + 0.16, 16.2], [s + 0.24, 16.95], [s - 0.24, 16.95]], 0, 0.14, BUFF),
      ...painted(F, [lunette(s, 15.05, 1.18, 10)], BUFF, 0.035), ...letters(F, s, 15.62, 0.26, 'MASONIC', '#5f5442', 0.045, 1.45), ...letters(F, s, 15.25, 0.26, 'HALL', '#5f5442', 0.045, 1.0),
    ]),
    F.solid([[L - 0.16, 5.5], [L - 0.02, 5.5], [L - 0.02, 12.0], [L - 0.16, 12.0]], 0.1, 0.72, WHITE),
  ];
}

function shops(): RoofPart[] {
  const bay = (i: number): readonly [number, number] => [S(H.bays[i]!) + 0.32, S(H.bays[i + 1]!) - 0.32], riser = '#6a463c', wine = '#a3473a';
  const [a, b, c, d, e, f, g] = range(7).map(bay) as unknown as readonly (readonly [number, number])[], front = (s0: number, s1: number, n: number, glass: string): RoofPart[] => shopfront(G, s0, s1, [0.5, 2.85], n, { frame: IRON, glass, stall: riser, out: 0.05 });
  return [
    slab(H.shop, H.b0, H.front + 0.05, H.b1, 0, 4.6, IRON), ...H.bays.flatMap((v, i) => { const s = Math.min(L - 0.28, Math.max(0.28, S(v))); return [bar(G, s - 0.26, s + 0.26, 0, 4.5, 0.09, EDGE), ...patch(G, [[s - 0.14, s + 0.14, 0.5, 2.5], [s - 0.14, s + 0.14, 2.75, 3.5]], DEEP, 0.1), bar(G, s - 0.32, s + 0.32, 3.75, 3.92, 0.2, EDGE), bar(G, s - 0.32, s + 0.32, 4.2, 4.62, 0.26, EDGE), ...(i < 7 ? [G.solid([[s - 0.72, 5.12], [s + 0.72, 5.12], [s, 5.72]], -0.3, 0.42, EDGE), G.solid([[s - 0.4, 5.16], [s + 0.4, 5.16], [s, 5.5]], 0.3, 0.44, DEEP)] : [])]; }),
    K.course([[H.shop, H.b0], [H.shop, H.b1 + 0.25], [4.5, H.b1 + 0.25]], 4.6, 4.86, 0.2, IRON), K.course([[H.shop, H.b0], [H.shop, H.b1 + 0.25], [4.5, H.b1 + 0.25]], 4.86, 5.12, 0.4, EDGE),
    ...painted(G, [[[a![0], 3.0], [a![1] - 0.05, 3.15], [a![1], 4.38], [a![0] + 0.4, 4.2], [a![0] + 0.02, 4.02]]], wine, 0.09), ...letters(G, (a![0] + a![1]) / 2 - 0.35, 3.66, 0.46, 'CRACKED', WHITE, 0.1, 2.2, 0.24), ...letters(G, (a![0] + a![1]) / 2 - 0.35, 3.16, 0.42, 'GRAIN', WHITE, 0.1, 1.6, 0.24), ...letters(G, a![1] - 0.38, 3.85, 0.15, 'RICE', WHITE, 0.1, 0.5), ...letters(G, a![1] - 0.38, 3.6, 0.15, 'ROLL', WHITE, 0.1, 0.5), ...letters(G, a![1] - 0.38, 3.35, 0.15, 'BOWL', WHITE, 0.1, 0.5),
    ...front(a![0], a![0] + 1.85, 2, '#33302d'), ...spot(G, a![0] + 1.2, 1.75, 0.3, WHITE, 0.07, 10), ...spot(G, a![0] + 1.1, 1.8, 0.08, DEEP, 0.08, 6), ...spot(G, a![0] + 1.3, 1.8, 0.08, DEEP, 0.08, 6), ...glassDoor(G, a![1] - 0.62, 1.0, 2.6, DEEP, '#2b2826', 0.05), ...letters(G, a![0] + 0.45, 2.4, 0.16, 'OPEN', '#a8534d', 0.075, 0.5),
    ...board(G, { s0: b![0], s1: b![1], y0: 3.05, y1: 4.0, out: 0.09, ground: '#24262a' }, [{ text: 'VEXL', size: 0.52, y: 3.27, ink: WHITE, room: 3.1, bold: 0.24 }]), ...front(b![0], b![0] + 2.05, 1, '#a3aeb0'), ...board(G, { s0: b![0] + 0.08, s1: b![0] + 1.95, y0: 2.2, y1: 2.8, out: 0.075, ground: '#26262c', edge: '#8c8a4e' }, [{ text: 'VAPE SHOP', size: 0.17, y: 2.54, ink: '#6f8fc0', room: 1.6 }, { text: 'OPEN NOW', size: 0.17, y: 2.28, ink: '#a77f9a', room: 1.6 }]),
    ...patch(G, [[b![0] + 2.15, b![0] + 2.75, 0.3, 2.8]], '#3b4042', 0.04), ...gate(G, b![0] + 2.15, b![0] + 2.75, 0.3, 2.8, '#7d8286', 0.055, { step: 0.2 }), ...glassDoor(G, b![1] - 0.48, 0.85, 2.4, DEEP, '#5c6769', 0.05),
    ...board(G, { s0: c![0], s1: c![1], y0: 3.12, y1: 3.86, out: 0.1, ground: '#bfc6c1' }, [{ text: 'SPUR AND HEEL', size: 0.42, y: 3.28, ink: '#2f5a49', room: 3.3, bold: 0.24 }]), ...front(c![0], c![0] + 2.0, 1, '#4a4336'), ...patch(G, range(4).map((i): Box => [c![0] + 0.18 + i * 0.44, c![0] + 0.44 + i * 0.44, 1.75, 2.25]), '#8b7350', 0.07), ...patch(G, range(6).map((i): Box => [c![0] + 0.14 + i * 0.3, c![0] + 0.3 + i * 0.3, 0.75, 1.05]), '#6e4530', 0.07), ...patch(G, [[c![0] + 0.1, c![0] + 1.9, 1.32, 1.38]], '#4f7a5b', 0.07),
    ...glassDoor(G, c![1] - 0.6, 1.0, 2.6, DEEP, '#38352f', 0.05), ...painted(G, [[[c![0] + 2.12, 0.42], [c![0] + 2.42, 0.42], [c![0] + 2.45, 1.45], [c![0] + 2.08, 1.45]], [[c![0] + 1.85, 0.06], [c![0] + 2.42, 0.06], [c![0] + 2.42, 0.45], [c![0] + 2.1, 0.45], [c![0] + 1.85, 0.22]]], '#9c2f33', 0.09),
    ...board(G, { s0: d![0], s1: d![1], y0: 3.1, y1: 4.18, out: 0.09, ground: '#beb8a5' }, [{ text: 'GILDED', size: 0.26, y: 3.8, ink: '#a78d4c', room: 2.2 }, { text: 'NAIL ROOM', size: 0.42, y: 3.26, ink: '#99803f', room: 2.9, bold: 0.24 }]), ...front(d![0], d![0] + 2.1, 1, '#6d716a'), ...patch(G, [[d![0] + 0.08, d![0] + 2.02, 1.0, 1.35]], '#a4a9a6', 0.07), ...patch(G, [[d![0] + 2.2, d![1], 0.05, 2.9]], DEEP, 0.04), ...glassDoor(G, d![0] + 2.75, 0.9, 2.3, '#4a4d50', '#8a8f8d', 0.055), ...number(G, d![0] + 2.6, 2.52, 0.18, '607', WHITE, 0.06),
    ...board(G, { s0: e![0], s1: e![1], y0: 3.1, y1: 4.0, out: 0.09, ground: '#3b3e44' }, [{ text: 'FORK AND FLOUR', size: 0.32, y: 3.5, ink: WHITE, c: (e![0] + e![1]) / 2 + 0.35, room: 2.75, bold: 0.2 }, { text: 'FRESH PASTA TO GO', size: 0.16, y: 3.23, ink: '#b0574f', c: (e![0] + e![1]) / 2 + 0.35, room: 2.2 }]), ...painted(G, [[[e![0] + 0.24, 3.24], [e![0] + 0.52, 3.24], [e![0] + 0.68, 3.88], [e![0] + 0.1, 3.88]]], '#b9a5a3', 0.105),
    ...front(e![0], e![0] + 2.1, 2, '#584733'), ...patch(G, [[e![0] + 0.15, e![0] + 1.95, 0.6, 1.1]], '#9b7043', 0.07), ...patch(G, range(4).map((i): Box => [e![0] + 0.2 + i * 0.45, e![0] + 0.5 + i * 0.45, 2.1, 2.5]), '#84404a', 0.07), ...glassDoor(G, e![1] - 0.7, 0.95, 2.3, DEEP, '#38342f', 0.05), ...number(G, e![1] - 0.9, 2.5, 0.3, '605', '#a79b86', 0.06), ...tag(G, e![0] + 0.7, 0.12, 2, 0.28, '#9ea2a2', '', 3, 0.1, 0.1),
    ...front(f![0], f![0] + 2.0, 1, PAPER), ...patch(G, [[f![0] + 2.1, f![1], 0.05, 4.3]], DEEP, 0.04), ...patch(G, [[f![0] + 2.15, f![0] + 2.6, 0.5, 2.3]], PAPER, 0.05), ...glassDoor(G, f![1] - 0.65, 0.9, 2.35, IRON, '#3a3e41', 0.055), ...number(G, f![0] + 2.22, 2.5, 0.18, '603', WHITE, 0.06), ...tag(G, f![1] - 0.62, 1.3, 1, 0.3, '#8c9092', '', 5, 0.07, 0.1),
    ...front(g![0], g![0] + 1.35, 1, PAPER), ...front(g![0] + 2.75, g![1], 1, PAPER), ...glassDoor(G, g![0] + 2.05, 1.05, 2.6, IRON, '#9aa4a6', 0.05), ...number(G, g![0] + 1.85, 2.72, 0.2, '601', WHITE, 0.06), ...patch(G, [f, g].flatMap((q): Box[] => [[q![0], q![1], 2.95, 3.02], [q![0], q![1], 3.95, 4.0]]), EDGE, 0.05),
  ];
}

function gloucester(): RoofPart[] {
  const at = [1.45, 4.85, 7.2, 11.45, 13.4], sq = (s: number): RoofPart[] => [panes(Q, [[s, 1.1, 5.15, 7.4]], IRON, '#434b50', [1], 0.05), ...patch(Q, [[s - 0.55, s + 0.55, 6.85, 6.93]], IRON, 0.11), bar(Q, s - 0.85, s + 0.85, 7.42, 7.8, 0.08, BUFF), bar(Q, s - 0.68, s + 0.68, 5.0, 5.14, 0.13, STONE)];
  const T = K.front(H.shop, 4.5, H.b1 + 0.25), P = T.F, blade = K.side([H.shop - 0.4, H.b1 - 0.02], [H.front - 0.08, H.b1 - 0.02]);
  return [
    ...at.flatMap((s, i) => [...round(Q, s, 12.62, 14.85, 1.06, i % 2 ? CLEAR : PANE), ...rings(Q, s, 1.1, 14.32, DIM, 0.4)]), ...at.slice(0, 4).flatMap((s, i) => [...round(Q, s, 8.62, 10.8, 1.06, i === 2 ? CLEAR : PANE), ...rings(Q, s, 1.1, 10.27, STONE)]), ...sq(at[0]!), ...sq(at[1]!),
    ...at.slice(2, 4).flatMap((s) => [...round(Q, s, 5.15, 7.3, 1.06, '#78817f'), ...rings(Q, s, 1.1, 6.77, DIM, 0.35)]), ...round(Q, at[4]!, 5.15, 10.8, 1.06, PANE), ...rings(Q, at[4]!, 1.1, 10.27, DIM, 0.4), bar(Q, at[4]! - 0.53, at[4]! + 0.53, 7.45, 8.5, 0.12, IRON),
    ...[10.0, 14.05].flatMap((y) => [[0, at[0]! - 0.95], [at[0]! + 0.95, at[1]! - 0.95], [at[1]! + 0.95, at[2]! - 0.95], [at[2]! + 0.95, at[3]! - 0.95]].map(([p, q]) => bar(Q, p!, q!, y, y + 0.14, 0.08, DIM))), ...[8.55, 10.25].map((s) => band(SO, s - 0.22, s + 0.22, 6.4, 16.5, 0.16, BRICK_601, { surface: 'brick', mortar: SEAM_601 })), ...[7.9, 11.4, 12.2].map((y) => bar(Q, 8.85, 9.95, y, y + 0.12, 0.08, DIM)),
    slab(H.shop, H.b1 - 0.1, 4.5, H.b1 + 0.25, 0, 4.6, IRON), ...shopfront(P, 0.45, 3.1, [0.5, 2.85], 2, { frame: IRON, glass: PAPER, stall: '#6a463c', out: 0.05 }), bar(P, 0.02, 0.4, 0, 4.5, 0.09, EDGE), bar(P, 3.12, 3.48, 0, 4.5, 0.09, EDGE), ...patch(P, [[0.45, 3.1, 3.0, 4.3]], DEEP, 0.04),
    panes(Q, [[4.95, 1.3, 0.45, 2.9]], IRON, PAPER, [1], 0.05), ...tag(Q, 5.75, 0.3, 2, 1.25, '#a8757f', '#8e4754', 4, 0.03, 0.12), ...patch(Q, [[8.35, 9.85, 0.05, 2.85]], '#24211f', 0.03), ...gate(Q, 8.4, 9.8, 0.1, 2.1, '#6a5d50', 0.05, { step: 0.24 }), ...rowlock(Q, 9.1, 1.6, 3.5, 0.8, 0.34, DIM, { n: 13, out: 0.05 }), ...painted(Q, [lunette(9.1, 3.5, 0.78, 8)], '#7b4b3d', 0.02),
    bar(Q, 3.55, 10.75, 2.98, 3.14, 0.34, '#b9b9b2'), bar(Q, 3.55, 10.75, 3.14, 3.22, 0.16, IRON), ...rowlock(Q, 13.2, 1.5, 2.6, 0.75, 0.32, DIM, { n: 13, out: 0.05 }), ...painted(Q, [archOutline(13.2, 0.1, 1.46, 2.6, 0.73, 8)], '#7a5c4c', 0.02), Q.solid([[12.95, 3.6], [13.45, 3.6], [13.45, 4.1], [13.2, 4.35], [12.95, 4.1]], 0, 0.12, STONE), ...patch(Q, [[11.05, 11.6, 1.2, 1.45]], '#9f3a3c', 0.03), ...spot(Q, 11.75, 1.55, 0.13, '#8c3033', 0.06, 8), ...patch(Q, range(4).map((i): Box => [10.2 + i * 0.5, 10.32 + i * 0.5, 2.35, 2.47]), DEEP, 0.06),
    ...range(10).flatMap((i) => letters(blade.F, blade.F.length / 2, 11.2 - i * 0.6, 0.42, 'GLOUCESTER'[i]!, '#2e3b36', 0.07, 0.44, 0.24)),
  ];
}

function roofs(): RoofPart[] {
  const round3: readonly (readonly [number, number])[] = [[H.front, H.b0], [H.front, H.b1], [H.end, H.b1]], s = H.south, n = H.north, c: readonly [number, number] = [(H.front + s.a1) / 2, (s.b0 + H.b1) / 2], d: readonly [number, number] = [(H.front + n.a1) / 2, (H.b0 + n.b1) / 2];
  const tier = (m: readonly [number, number], y0: number, h0: readonly [number, number], y1: number, h1: readonly [number, number], colour: string): RoofPart => hull(colour, ...([[y0, h0], [y1, h1]] as const).flatMap(([y, [p, q]]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [m[0] + u! * p, m[1] + v! * q, y])));
  const hs: readonly [number, number] = [(s.a1 - H.front) / 2, (H.b1 - s.b0) / 2], hn: readonly [number, number] = [(n.a1 - H.front) / 2, (n.b1 - H.b0) / 2], more = (h: readonly [number, number], k: number): [number, number] => [h[0] + k, h[1] + k];
  const TS = K.front(H.front, s.a1, H.b1 + 0.05), TW = K.west(H.front - 0.05, s.b0, H.b1), NW = K.west(H.front, H.b0, n.b1), eyes = (T: Side, k: number): RoofPart[] => range(k).flatMap((i) => { const u = (T.F.length * (i + 0.5)) / k; return [...spot(T.F, u, 20.0, 0.46, '#7d766b', 0.03, 12), ...spot(T.F, u, 20.0, 0.32, '#1b1d20', 0.045, 12)]; });
  return [
    K.course(round3, 16.55, 17.3, 0.1, IRON), K.course(round3, 17.3, 17.42, 0.22, EDGE), K.course(round3, 17.95, 18.35, 0.62, IRON), K.course(round3, 18.35, 18.72, 0.85, EDGE), ...range(29).map((i) => bar(F, 0.35 + i * 1.12, 0.57 + i * 1.12, 17.42, 17.95, 0.5, EDGE)), ...range(13).map((i) => bar(Q, 0.4 + i * 1.12, 0.62 + i * 1.12, 17.42, 17.95, 0.5, EDGE)), ...H.bays.slice(1, 7).map((b) => bar(F, S(b) - 0.2, S(b) + 0.2, 16.3, 18.3, 0.66, IRON)),
    slab(H.front - 0.05, s.b0 - 0.05, s.a1 + 0.05, H.b1 + 0.05, 18.7, 21.3, '#3a3835'), ...eyes(TW, 3), ...eyes(TS, 3), tier(c, 21.25, more(hs, 0.18), 21.45, more(hs, 0.5), EDGE), tier(c, 21.45, more(hs, 0.5), 21.75, more(hs, 0.42), IRON),
    tier(c, 21.75, more(hs, 0.3), 23.2, more(hs, -0.85), SLATE), tier(c, 23.2, more(hs, -0.85), 25.0, more(hs, -1.55), SLATE), tier(c, 25.0, more(hs, -1.55), 26.8, more(hs, -1.9), SLATE), tier(c, 26.8, more(hs, -1.72), 26.95, more(hs, -1.72), EDGE), tier(c, 26.95, more(hs, -1.95), 27.75, more(hs, -1.95), DEEP), tier(c, 27.75, more(hs, -1.66), 28.2, more(hs, -1.9), IRON),
    ...range(5).flatMap((i) => { const u = NW.F.length * ((i + 0.5) / 5); return [...painted(NW.F, [archOutline(u, 18.95, 0.5, 19.35, 0.25, 6)], '#4d3029', 0.02), ...rowlock(NW.F, u, 0.52, 19.35, 0.26, 0.14, '#8a5c4b', { n: 7, out: 0.04 })]; }), bar(NW.F, 0, NW.F.length, 19.95, 20.1, 0.1, DIM), tier(d, 20.45, more(hn, 0.1), 20.7, more(hn, 0.5), EDGE), tier(d, 20.7, more(hn, 0.5), 20.95, more(hn, 0.45), IRON), tier(d, 20.95, more(hn, 0.3), 23.7, [0.5, 0.5], SLATE), tier(d, 23.7, [0.62, 0.62], 23.95, [0.62, 0.62], EDGE),
    ...flatRoof(K, [H.front + 0.2, n.b1, H.end, s.b0], H.roof, '#55524d', '#4a4c4f', 'e', 0.3), ...flatRoof(K, [s.a1, s.b0, H.end, H.b1], H.roof, '#55524d', '#4a4c4f', 'es', 0.3), ...flatRoof(K, [n.a1, H.b0, H.end, n.b1], H.roof, '#55524d', '#4a4c4f', 'e', 0.3), ...plant(K, 11, 30, 2.2, 1.6, H.roof, 1.2), ...plant(K, 11.5, 22, 1.5, 1.2, H.roof, 0.9), slab(12.2, 34, 14.4, 36.6, H.roof, 21.0, '#7a4a3b'),
    panes(K.east(H.end, H.b0, H.b1).F, [5, 9.5, 14, 24, 28].flatMap((u): Light[] => [[u, 1.1, 15.0, 16.9]]), IRON, PANE, [1], 0.04),
  ];
}
export const parts601 = (): RoofPart[] => [...yonge(), ...shops(), ...gloucester(), ...roofs()];
export const spot601 = K.ab(H.front, 27);
