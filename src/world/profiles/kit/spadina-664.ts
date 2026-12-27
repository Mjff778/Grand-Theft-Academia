import type { RoofPart } from '../../appearance/profile.ts';
import { bar, forward, houseKit, letters, range, type Face, type Kit, type Side } from './baldwin-north-pieces.ts';
import { P664 } from './spadina-sussex-plan.ts';
import { numerals, panes, type Light } from './shop-walls.ts';

export const PANEL = '#c9cac6', JOINT = '#a3a5a2', BRICK = '#6a4133', MORTAR = '#573a2f', FRAME = '#2b2e33', DEEP = '#2e3135', PANE = '#4b5a66', GLAZE = '#66767d', GREEN = '#5b6240', SCREEN = '#4c5055';
const SILL = 5.25, RISE = 3.02, TALL = 1.76, FINE = 15;
type Kind = 'W' | 'WL' | 'LW' | 'WPW';
type Run = readonly [from: number, to: number, kind: Kind];
const kit = (h: (typeof P664)[keyof typeof P664]): Kit => houseKit(h, { brick: PANEL, mortar: JOINT, frame: FRAME, sill: false, surface: 'panel' });
const levels = (y0: number, y1: number): number[] => range(13).map((i) => i).filter((i) => SILL + i * RISE >= y0 && SILL + i * RISE + TALL <= y1);

function opening(F: Face, s0: number, s1: number, y: number, kind: Kind, tall = TALL): RoofPart[] {
  const w = s1 - s0, spans: [number, number][] = kind === 'W' ? [[0, 1]] : kind === 'WL' ? [[0, 0.47]] : kind === 'LW' ? [[0.53, 1]] : [[0, 0.4], [0.6, 1]], out = 0.05, low = y < FINE;
  const bands = spans.flatMap(([p, q]) => { const n = (q - p) * w > 1.6 ? 2 : 1, g = ((q - p) * w) / n; return range(n).map((i) => { const c = s0 + p * w + (i + 0.5) * g; return { from: F.at3(c, out, y + 0.08), to: F.at3(c, out, y + tall - 0.08), width: g - 0.12 }; }); });
  const l0 = kind === 'WL' ? s0 + 0.58 * w : s0, l1 = kind === 'WL' ? s1 : s0 + 0.42 * w;
  return [{ ...bar(F, s0, s1, y, y + tall, out, DEEP), glass: PANE, bands }, ...(low && (kind === 'WL' || kind === 'LW') ? [bar(F, l0, l1, y + 0.03, y + 0.95, 0.1, GLAZE)] : []),
    ...(low ? [bar(F, s0 - 0.04, s1 + 0.04, y - 0.07, y, 0.13, '#dddeda'), bar(F, s0 - 0.04, s1 + 0.04, y + tall, y + tall + 0.07, 0.13, '#dddeda')] : [])];
}
function staggered(S: Side, p: number, q: number, y0: number, y1: number, turn = 0): RoofPart[] {
  const a = Math.min(S.s(p), S.s(q)) + 0.75, b = Math.max(S.s(p), S.s(q)) - 0.75, L = b - a, n = Math.max(1, Math.round((L + 1.15) / 6.9)), pitch = (L + 1.15) / n, w = pitch - 1.15, half = pitch / 2;
  return levels(y0, y1).flatMap((i) => {
    const y = SILL + i * RISE, odd = (i + turn) % 2 !== 0;
    if (!odd || w < 3.4) return range(n).flatMap((k) => opening(S.F, a + k * pitch, a + k * pitch + w, y, odd ? 'LW' : w < 3.4 ? 'W' : 'WL'));
    return [...opening(S.F, a, a + half - 1.15, y, 'W'), ...range(n - 1).flatMap((k) => opening(S.F, a + half + k * pitch, a + half + k * pitch + w, y, 'LW')), ...opening(S.F, b - half + 1.15, b, y, 'W')];
  });
}
function curtain(S: Side, p: number, q: number, y0: number, y1: number, n: number, step = RISE): RoofPart[] {
  const a = Math.min(S.s(p), S.s(q)), b = Math.max(S.s(p), S.s(q)), g = (b - a) / n, rows = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / rows, out = 0.06;
  return [{ ...bar(S.F, a, b, y0, y1, out, DEEP), glass: PANE, bands: range(rows * n).map((i) => { const c = a + ((i % n) + 0.5) * g, y = y0 + Math.floor(i / n) * h; return { from: S.F.at3(c, out, y + 0.42), to: S.F.at3(c, out, y + h - 0.08), width: g - 0.1 }; }) }];
}
const deck = (K: Kit, a0: number, b0: number, a1: number, b1: number, y: number, colour: string): RoofPart => K.slab(a0, b0, a1, b1, y - 0.05, y + 0.09, colour);

const BAYS: readonly (readonly [number, number, 'G' | 'L'])[] = [[31.25, 32.75, 'G'], [33.9, 35.7, 'L'], [36.9, 39.6, 'G'], [41.15, 42.95, 'L'], [44.1, 46.8, 'G'], [48.05, 49.9, 'L'], [51.1, 53.8, 'G'], [55.05, 56.85, 'L']];
export function podium(): RoofPart[] {
  const K = kit(P664.podium), S = K.side([30.56, -0.34], [57.62, -0.43]), F = S.F, G = forward(F, 0.11), OUT = 0.45, L = F.length, top = 11.3;
  const brick = (path: readonly (readonly [number, number])[], y0: number, y1: number, depth = 0.06): RoofPart => ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: +(y1 - y0).toFixed(2), depth, colour: BRICK, surface: 'brick', mortar: MORTAR, closed: true });
  const at = BAYS.map(([p, q, k]) => [S.s(p), S.s(q), k] as const), edges = [0, ...at.flatMap(([p, q]) => [p, q]), L];
  const piers = range(at.length + 1).map((i): [number, number] => [edges[2 * i]!, edges[2 * i + 1]!]);
  const pier = ([a, b]: [number, number], i: number, y0: number, y1: number): RoofPart => { const w = Math.min(0.62, (b - a) * 0.55); return brick(i === 0 ? [[a, OUT], [b, OUT], [b, 0]] : i === at.length ? [[a, 0], [a + w, OUT], [b, OUT]] : (i + (y0 > 1 ? 1 : 0)) % 2 ? [[a, 0], [a + w, OUT], [b, OUT], [b, 0]] : [[a, 0], [a, OUT], [b - w, OUT], [b, 0]], y0, y1); };
  const door = [2, 5, 7], paper = '#77764f', ground: Light[] = [], heads: Light[] = [], upper: Light[] = [], parts: RoofPart[] = [];
  at.forEach(([a, b, k], i) => {
    const w = b - a, c = (a + b) / 2, d = door.includes(i) ? 1.05 : 0;
    parts.push(bar(G, a, b, 0, 0.28, 0.12, '#1f2123'), bar(G, a, b, 3.25, 4.25, 0.05, SCREEN), ...range(4).map((j) => bar(G, a, b, 3.4 + j * 0.22, 3.44 + j * 0.22, 0.08, '#393c41')));
    ground.push([a + d + (w - d) / 2, w - d, 0.28, 2.6]); heads.push([c, w, 2.62, 3.25]);
    if (d) parts.push(bar(G, a, a + d, 0.05, 2.6, 0.12, FRAME), bar(G, a + 0.13, a + d - 0.13, 0.25, 2.45, 0.14, paper), bar(G, a + d - 0.2, a + d - 0.16, 0.8, 1.5, 0.2, '#8f9496'));
    if (k === 'G') { upper.push([c, w, 5.3, 6.95], [c, w, 7.2, 8.25], [c, w, 8.27, 10.2]); parts.push(bar(G, a, b, 6.93, 7.22, 0.08, FRAME)); }
    else parts.push(bar(G, a, b, 5.3, 10.2, 0.03, '#26282b'), bar(G, a, b, 6.75, 7.05, 0.2, '#6f716f'), bar(G, a + 0.03, b - 0.03, 7.05, 8.15, 0.24, GLAZE), bar(G, a + 0.03, b - 0.03, 5.35, 5.9, 0.24, GLAZE), bar(G, a + 0.25, b - 0.5, 7.1, 9.6, 0.06, '#3f4a52'), bar(G, a + 0.25, b - 0.5, 5.4, 6.7, 0.06, '#3f4a52'));
  });
  const south = K.side([30.45, -26.58], [30.56, -0.34]), north = K.side([57.62, -0.43], [57.65, -2.71]);
  return [
    ...piers.flatMap((p, i) => [pier(p, i, 0, 4.25), pier(p, i, 5.12, 10.2)]), brick([[0, OUT], [L, OUT]], 4.25, 5.12, 0.4), brick([[0, OUT], [L, OUT]], 10.2, top, 0.5), K.slab(30.5, -0.42, 57.65, 0.12, 5.06, 5.14, '#8d6552'), K.slab(30.4, -0.9, 57.7, 0.12, top, top + 0.08, '#54433c'),
    panes(G, ground, FRAME, paper, [1, 1], 0.05), panes(G, heads, FRAME, PANE, [1, 1], 0.05), panes(G, upper, FRAME, PANE, [1, 1], 0.05), ...parts,
    K.course([[57.62, 0.02], [57.65, -2.71]], 0, top, 0.05, BRICK, 'brick', MORTAR), bar(north.F, 0, 2.2, top - 0.02, top + 0.06, 0.08, '#54433c'), K.course([[35.95, -26.57], [30.45, -26.58], [30.56, -0.34]], 0, 10.75, 0.13, '#666b70', 'panel', '#565a5e'),
    ...range(5).map((i) => bar(south.F, 0.05, 26.1, 2.1 * (i + 1), 2.1 * (i + 1) + 0.05, 0.15, '#565a5e')), bar(F, 0, L, 0, 0.12, 0.5, '#7d766a'),
  ];
}
export function front(): RoofPart[] {
  const K = kit(P664.front), S = K.side([36.1, -2.61], [63.06, -2.73]), at = (a: number): number => S.s(a);
  const A: Run[] = [[36.8, 39.6, 'W'], [40.9, 46.8, 'LW'], [48, 53.6, 'LW'], [54.7, 59.1, 'LW'], [60.3, 62.4, 'W']], B: Run[] = [[36.8, 42.9, 'WL'], [44, 49.9, 'WL'], [51, 56.8, 'WL'], [57.95, 62.4, 'WPW']];
  const rows = range(8).flatMap((i) => (i % 2 ? A : B).filter(([p]) => i > 1 || p > 57).concat(i === 1 ? [[57.95, 59.1, 'W']] : []).flatMap(([p, q, k]) => opening(S.F, at(p), at(q), SILL + i * RISE, k)));
  const F = S.F, a = at(57.9), b = at(63);
  return [
    ...rows, bar(F, a, b, 0, 4.2, 0.1, '#1d1f22'), bar(F, a + 0.25, b - 1.5, 0.35, 3.1, 0.14, '#8e8a7c'), bar(F, a + 0.4, a + 1.7, 0.9, 2.7, 0.16, '#b7a78a'), bar(F, a + 1.9, b - 1.65, 0.9, 2.7, 0.16, '#5f7f86'), bar(F, b - 1.3, b - 0.25, 0.1, 2.5, 0.14, PANE),
    ...numerals(F, b - 1.25, 3.0, 0.62, '66', '#d8d8d4', 0.13), ...letters(F, b - 0.05, 3.0, 0.62, '4', '#d8d8d4', 0.13, 0.5, 0.17),
    K.slab(36.1, -3.1, 63.1, -2.68, 28.55, 29.2, PANEL), deck(K, 36.3, -6.4, 63, -3.1, 28.6, GREEN),
    ...staggered(K.west(36.07, -6.47, -2.61), -6.47, -2.61, 11, 28.6, 1),
  ];
}
export function upper(): RoofPart[] {
  const K = kit(P664.upper), corner = K.side([63.41, -6.16], [66.11, -6.12]), north = K.side([66.11, -6.12], [66.05, -13.21]);
  return [
    ...curtain(corner, 63.45, 66.11, 0.1, 35.1, 2), ...curtain(north, -6.12, -13.2, 0.1, 35.1, 4), K.slab(63.3, -7, 66.2, -6.02, 35.05, 35.35, SCREEN), ...range(10).map((i) => K.slab(63.4, -6.1, 66.3, -5.98, 5.05 + i * RISE, 5.25 + i * RISE, SCREEN)),
    ...staggered(K.side([36.05, -13.02], [36.05, -6.47]), -13.02, -6.47, 11, 35.2, 0), ...staggered(K.side([36.05, -6.47], [63.43, -6.57]), 36.05, 63.43, 28.7, 35.2, 1), K.slab(36.05, -6.9, 63.4, -6.42, 35.15, 35.7, PANEL), deck(K, 36.3, -13, 66, -6.9, 35.2, GREEN),
  ];
}
export function crown(): RoofPart[] {
  const K = kit(P664.crown), y = 40.7;
  return [
    ...curtain(K.side([36.05, -13.02], [66.05, -13.21]), 36.4, 65.8, 35.3, 40.2, 14, 2.45), ...curtain(K.side([65.98, -22.48], [35.98, -22.29]), 36.4, 65.7, 35.3, 40.2, 14, 2.45),
    ...staggered(K.side([35.98, -22.29], [36.05, -13.02]), -19.2, -13.02, 11, 40.7, 1), ...curtain(K.side([35.98, -22.29], [36.05, -13.02]), -22.29, -19.6, 10.6, 40.2, 2), ...staggered(K.side([66.05, -13.21], [65.98, -22.48]), -13.6, -22.48, 5, 40.7, 0),
    deck(K, 36.6, -21.8, 65.5, -13.8, y, GREEN), K.slab(35.95, -22.4, 66.1, -21.9, y - 0.05, y + 0.45, PANEL), K.slab(35.95, -13.6, 66.1, -13.0, y - 0.05, y + 0.45, PANEL),
    K.slab(58.5, -20.8, 64.6, -15.2, y, y + 2.3, '#8b9091'), K.slab(52.5, -19, 56, -16.2, y, y + 1.5, '#9da1a1'), K.slab(39.5, -18.8, 42.2, -16.4, y, y + 1.7, '#9da1a1'),
  ];
}
export function step4(): RoofPart[] {
  const K = kit(P664.step4), y = 35.2;
  return [
    ...curtain(K.side([45.01, -26.59], [35.95, -26.57]), 36, 45, 0.2, y - 0.1, 5), ...curtain(K.side([35.95, -26.57], [35.98, -22.29]), -26.57, -22.3, 10.6, y - 0.1, 3), ...curtain(K.side([65.97, -27.9], [45.02, -27.73]), 45.1, 65.8, 28.8, y - 0.15, 10),
    ...staggered(K.side([65.98, -22.48], [65.97, -27.9]), -22.48, -27.9, 5, y, 1), deck(K, 36.2, -26.3, 65.8, -22.4, y, GREEN),
  ];
}
export function step3(): RoofPart[] {
  const K = kit(P664.step3), y = 28.6;
  return [...curtain(K.side([65.93, -34.35], [44.99, -34.18]), 45.1, 65.8, 22.8, y - 0.15, 10), ...staggered(K.side([44.99, -34.18], [45.02, -27.73]), -34.18, -27.73, 5, y, 0), ...curtain(K.side([65.97, -27.9], [65.95, -29.67]), -27.9, -29.3, 5, y - 0.1, 1), K.slab(45, -34.4, 66, -34.1, y - 0.05, y + 0.5, PANEL)];
}
export function step2(): RoofPart[] {
  const K = kit(P664.step2), y = 22.6;
  return [...curtain(K.side([66.71, -40.37], [44.97, -40.32]), 45.1, 66.5, 16.7, y - 0.15, 10), ...staggered(K.side([44.97, -40.32], [44.99, -34.18]), -40.32, -34.18, 5, y, 1), ...staggered(K.side([66.79, -29.32], [66.74, -33.18]), -29.32, -40.3, 5, y, 1), K.slab(45, -40.5, 66.7, -40.2, y - 0.05, y + 0.5, PANEL)];
}
export function step1(): RoofPart[] {
  const K = kit(P664.step1), y = 16.5;
  return [...curtain(K.side([67.2, -46.47], [44.92, -46.37]), 45.1, 67, 10.7, y - 0.15, 10), ...staggered(K.side([44.92, -46.37], [44.97, -40.32]), -46.37, -40.32, 5, y, 0), ...staggered(K.side([67.21, -39.19], [67.2, -46.47]), -39.19, -46.47, 5, y, 0), K.slab(45, -46.6, 67.2, -46.3, y - 0.05, y + 0.5, PANEL)];
}
export function lane(): RoofPart[] {
  const K = kit(P664.lane), S = K.side([67.16, -52.51], [44.88, -52.41]), F = S.F, y = 10.5, run = (p: number, q: number): [number, number] => [S.s(q), S.s(p)];
  const glass = ([[46.1, 51.4], [52.3, 58.4], [59.5, 66.2]] as const).flatMap(([p, q]): RoofPart[] => { const [a, b] = run(p, q), n = 5, g = (b - a) / n; return [{ ...bar(F, a, b, 0.05, 4, 0.05, DEEP), glass: PANE, bands: range(n).map((i) => { const c = a + (i + 0.5) * g; return { from: F.at3(c, 0.05, 0.2), to: F.at3(c, 0.05, 2.95), width: g - 0.1 }; }) }]; });
  return [
    ...glass, ...([[46.2, 48, 'W'], [49, 54.9, 'WL'], [55.9, 62.3, 'WL'], [63.5, 65.9, 'W']] as const).flatMap(([p, q, k]) => opening(F, ...run(p, q), 5.0, k, 1.65)), ...([[46.5, 51.7, 'LW'], [52.6, 58.4, 'LW'], [59.4, 65.6, 'LW']] as const).flatMap(([p, q, k]) => opening(F, ...run(p, q), 7.85, k, 1.7)),
    ...([[K.side([44.88, -52.41], [44.92, -46.37]), -52.41, -46.37], [K.side([67.2, -46.47], [67.16, -52.51]), -46.47, -52.51]] as const).flatMap(([W, p, q]) => [...curtain(W, p + Math.sign(q - p) * 1, q - Math.sign(q - p), 0.05, 3.9, 3, 4), ...staggered(W, p, q, 5, y, 1)]), K.slab(44.9, -52.55, 67.2, -52.25, y - 0.05, y + 0.55, PANEL),
  ];
}
