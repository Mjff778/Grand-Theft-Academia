import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, ATTIC, gridWall, HOUSE, LINK, SHED, SIDE, SLAB, TOWER, UPPER, WIDE, WING, WEST } from './loretto-college-plan.ts';
import { bar, box, BRICK, FASCIA, hull, lay, metalWindow, range, SHADE, STUCCO, windowParts, type Panes } from './loretto-college-pieces.ts';
import { nearOnly } from './near-only.ts';

const BALLAST = '#a39c90', PAVER = '#b5b0a5', TILE = '#9c5f48', METAL = '#8f928e', RIM = '#c3c5c2', SHEET = '#a4ad9f', WHITE = '#c9cccb', PANEL = '#34506f', GREEN = '#56645c';
const { w: W, e: E, n: N, s: S, top: T } = SLAB, D = 18.7;

function edges(): RoofPart[] {
  const o = 0.27, y = SLAB.brick - 0.02, parts: RoofPart[] = [];
  parts.push(box(W - o, S - 0.25, E + o, S + o, y, T, FASCIA), box(W - o, N - o, E + o, N + 0.25, y, T, FASCIA), box(W - o, N + 0.25, W + 0.25, S - 0.25, y, T, FASCIA), box(E - 0.25, N + 0.25, E + o, TOWER.n - 0.03, y, T, FASCIA), box(E - 0.25, TOWER.s + 0.03, E + o, S - 0.25, y, T, FASCIA));
  parts.push(box(W + 0.2, N + 0.2, E - 0.2, S - 0.2, 16.5, D, BALLAST), box(-29.6, -7.4, 28.6, 8.2, 16.4, D + 0.03, PAVER), box(-29.4, 4.1, -18.3, 8.05, 16.3, D + 0.06, TILE), box(28.2, -0.4, E + 0.1, 3.2, 16.3, D + 0.07, TILE));
  return parts;
}

function railing(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], y = D, h = 1.05;
  for (const [a, b] of [[[-29.6, 8.3], [28.6, 8.3]], [[28.6, 8.3], [28.6, 3.3]], [[28.6, -0.5], [28.6, -7.5]], [[28.6, -7.5], [-29.6, -7.5]], [[-29.6, -7.5], [-29.6, 8.3]]] as const) {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.45)), p = (k: number): readonly [number, number] => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
    parts.push(bar([a[0], a[1], y + h], [b[0], b[1], y + h], 0.03, GREEN));
    fine.push(...[0.3, 0.55, 0.8].map((v) => bar([a[0], a[1], y + v], [b[0], b[1], y + v], 0.014, GREEN)), ...range(n + 1).map((k) => { const [e, s] = p(k); return bar([e, s, y], [e, s, y + h], 0.022, GREEN); }));
  }
  return [...parts, ...nearOnly(fine)];
}

function upper(): RoofPart[] {
  const { w, e, n, s, top } = UPPER, parts: RoofPart[] = [], fine: RoofPart[] = [], P: Panes = { list: [], fine: [] }, o = 0.32;
  parts.push(box(w - o, n - o, e + o, s + o, top - 0.12, top + 0.1, RIM), box(w - 0.05, n - 0.05, e + 0.05, s + 0.05, top - 0.3, top + 0.13, METAL));
  const south = gridWall([w, s], [e, s], [0, 0]), north = gridWall([e, n], [w, n], [0, 0]), west = gridWall([w, n], [w, s], [0, 0]), sill = 19.55;
  for (const [k, x] of [1.7, 4.4, 9.8, 12.5].entries()) metalWindow(P, south, x, sill, WIDE, 1.5, 2, [0.27], k + 600);
  P.list.push({ left: south.at(6.5, 0.03), right: south.at(7.7, 0.03), y: D + 0.05, height: 2.3, lights: [1] });
  for (const k of range(19)) metalWindow(P, north, 2.2 + k * 2.9, sill, WIDE, 1.5, 2, [0.27], k + 620);
  metalWindow(P, west, 4.8, sill, 3.4, 1.5, 4, [0.27], 650);
  parts.push(...windowParts(P));
  const y = top + 0.1;
  parts.push(box(-2.9, -7.3, -0.3, -5.2, D + 0.5, 22.8, WHITE), box(0.3, -7, 1.5, -5, D + 0.4, 22.5, WHITE), box(-3.4, -7.2, -2.9, -4.8, D, 22.4, '#b4b8b7'), hull([[8.4, -0.3, 0], [11.3, -0.3, 0], [11.3, 0.9, 0], [8.4, 0.9, 0], [8.4, -0.3, 0.9], [10.9, -0.3, 0.9], [10.9, 0.9, 0.9], [8.4, 0.9, 0.9]].map(([a, b, v]): CrystalPoint => at3(a!, y + v!, b!)), WHITE));
  fine.push(box(-2.6, -7.05, -0.6, -5.5, 22.8, 22.84, '#4b5458'), bar([-2.7, -7.1, D], [-2.7, -7.1, 19.3], 0.05, SHADE), bar([-0.5, -7.1, D], [-0.5, -7.1, 19.3], 0.05, SHADE));
  for (const i of range(7)) fine.push(bar([-20.6 + i * 0.95, 0.9 + (i % 2) * 1.1, y], [-20.6 + i * 0.95, 0.9 + (i % 2) * 1.1, y + 0.55], 0.07, WHITE));
  parts.push(hull([[-0.16, 0], [0.16, 0]].flatMap(([a]) => [-0.16, 0.16].flatMap((b) => [0, 1.9].map((v): CrystalPoint => at3(-22.3 + a!, y + v, 0.9 + b)))), '#a7a9a5'));
  fine.push(box(-22.5, 1.4, -22.3, s, y, y + 0.12, WHITE), box(-22.4, 3.75, -14.9, 3.9, y, y + 0.12, WHITE), box(13.4, 1.9, 26.6, 2.02, y, y + 0.14, WHITE), box(12.6, 1.9, 12.75, s, y, y + 0.14, WHITE));
  fine.push(...[0.35, 0.52].map((v) => bar([-14.9, 3.86 - v * 0.3 + 0.2, y + v], [-1.2, 3.86 - v * 0.3 + 0.2, y + v], 0.035, '#b9a24c')));
  return [...parts, ...nearOnly(fine)];
}

function solar(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], y = UPPER.top + 0.1;
  const row = (e0: number, e1: number, s: number, depth: number, y0: number, low: number, high: number, n: number): void => {
    parts.push({ type: 'solarPanels', from: at(e0, s), to: at(e1, s), facing: 's', depth, low, high, y: y0, colour: PANEL });
    fine.push(...range(n + 1).map((i) => { const e = e0 + ((e1 - e0) * i) / n; return bar([e, s + 0.01, y0 + low + 0.03], [e, s - depth + 0.01, y0 + high + 0.03], 0.022, '#9aa7b2'); }));
  };
  row(-13.2, -0.4, 6.1, 1.75, D, 0.55, 3.25, 11); row(-0.1, 12.2, 6.1, 1.75, D, 0.55, 3.25, 11); row(12.5, 26.4, 6.1, 1.75, D, 0.55, 3.25, 12);
  row(13.7, 26.5, 1.7, 1.6, y, 0.25, 1.75, 11);
  parts.push(box(-15.8, 4.2, -14, 5.9, D, 20.25, BRICK), box(-15.88, 4.2, -13.92, 5.98, 20.25, 20.33, FASCIA));
  fine.push(...range(18).map((i) => bar([-12.5 + i * 2.25, 6.05, D], [-12.5 + i * 2.25, 6.05, D + 0.6], 0.04, WHITE)));
  return [...parts, ...nearOnly(fine)];
}

function attic(): RoofPart[] {
  const { w, e, n, s, top } = ATTIC, rise = 1.4, o = 0.35, mid = (n + s) / 2, half = (s - n) / 2, eave = top - (o * rise) / half, parts: RoofPart[] = [], fine: RoofPart[] = [];
  parts.push({ type: 'gableRoof', outline: [at(w, n), at(e, n), at(e, s), at(w, s)], height: rise, ridge: 'long', overhang: o, gable: BRICK, colour: SHEET, y: top });
  const slope = (side: number): CrystalPoint[] => { const c = [at3(w - o, eave, mid + side * (half + o)), at3(e + o, eave, mid + side * (half + o)), at3(e + o, top + rise, mid), at3(w - o, top + rise, mid)]; return side > 0 ? c : [c[1]!, c[0]!, c[3]!, c[2]!]; };
  parts.push({ type: 'scoreLines', faces: [slope(1), slope(-1)], dir: 'ribs', pitch: 0.62, width: 0.05, out: 0.035, colour: '#8b9588' });
  parts.push(box(HOUSE.w - 0.1, HOUSE.n - 0.1, w + 0.1, HOUSE.s + 0.1, HOUSE.top - 0.1, HOUSE.top + 0.06, RIM));
  const c = { e: -1.1, s: mid }, r0 = 0.62, r1 = 0.27, y0 = top + rise - 0.35, y1 = y0 + 1.7, y2 = y0 + 5.2, pale = '#b7bdbd';
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) parts.push(bar([c.e + a * r0, c.s + b * r0, y0], [c.e + a * r1, c.s + b * r1, y1], 0.07, pale));
  parts.push(box(c.e - r1, c.s - r1, c.e + r1, c.s + r1, y1 - 0.1, y2, pale), bar([c.e, c.s, y2], [c.e, c.s, y2 + 1.5], 0.05, '#d3d6d4'), bar([c.e - 0.42, c.s, y2 + 1], [c.e + 0.42, c.s, y2 + 1], 0.05, '#d3d6d4'));
  for (const v of range(12)) fine.push(box(c.e - r1 - 0.03, c.s - r1 - 0.03, c.e + r1 + 0.03, c.s + r1 + 0.03, y1 + 0.1 + v * 0.29, y1 + 0.16 + v * 0.29, '#848c8d'));
  const south = gridWall([w, s], [e, s], [0, 0]);
  for (const x of [5.2, 9.4, 13.6]) fine.push(lay(south, x - 0.3, x + 0.3, 0, 0.06, 22.4, 23, SHADE));
  return [...parts, ...nearOnly(fine)];
}

function tower(): RoofPart[] {
  const { e, n, s, top } = TOWER, parts: RoofPart[] = [], fine: RoofPart[] = [], o = 0.06, y = top + 0.03;
  parts.push(box(E - 0.05, n - o, e + o, s + o, -0.2, y, STUCCO), box(E - 0.1, n - o - 0.05, e + o + 0.05, n + 0.2, y, y + 0.16, FASCIA), box(E - 0.1, s - 0.2, e + o + 0.05, s + o + 0.05, y, y + 0.16, FASCIA), box(E - 0.1, n + 0.2, E + 0.2, s - 0.2, y, y + 0.16, FASCIA), box(e - 0.2, n + 0.2, e + o + 0.05, s - 0.2, y, y + 0.16, FASCIA), box(E + 0.2, n + 0.2, e - 0.2, s - 0.2, y - 0.02, y + 0.05, BALLAST));
  for (const v of [7.35, 17.25]) fine.push(box(E, n - o - 0.012, e + o + 0.012, s + o + 0.012, v, v + 0.035, '#5f5444'));
  const c = 1.45, F = gridWall([E - 0.05, n], [E - 0.05, s], [33, 1]), m = c - n;
  parts.push(hull([[0, 0], ...range(7).map((i) => [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)])].flatMap(([a, b], i) => (i === 0 ? [at3(E - 0.1, 21.75, c)] : [at3(E - 0.05 - a! * 1.1, 21.1, c + b! * 1.1)])), '#4f9a94'));
  fine.push(lay(F, m - 0.5, m + 0.5, 0, 0.05, D + 0.08, 20.85, '#5a5148'));
  return [...parts, ...nearOnly(fine)];
}

function court(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], o = 0.3, { w, e, n, s, top } = WING;
  parts.push(box(w - o, n - o, e + o, s + o, top - 0.05, top + 0.22, RIM), box(w - o + 0.12, n - o + 0.12, e + o - 0.12, s + o - 0.12, top, top + 0.25, '#aeb3a6'));
  parts.push(box(LINK.w - 0.05, s, LINK.e + 0.05, N + 0.05, LINK.top - 0.05, LINK.top + 0.18, FASCIA), box(SIDE.w - 0.12, s + 0.05, LINK.w + 0.05, N + 0.05, SIDE.top - 0.05, SIDE.top + 0.15, RIM));
  const a = LINK.w + 0.55, b = LINK.e - 0.55, c = (a + b) / 2, s0 = s + 0.35, s1 = N - 0.35, y0 = LINK.top + 0.18, y1 = y0 + 0.3, y2 = y0 + 0.85, L = (s1 - s0) / 4;
  parts.push({ type: 'crystal', colour: '#4c5355', glass: '#8fa4ad', corners: [s0, s1].flatMap((v): CrystalPoint[] => [at3(a, y0, v), at3(b, y0, v), at3(a, y1, v), at3(b, y1, v), at3(c, y2, v)]),
    bands: range(4).flatMap((i) => [a, b].map((x) => { const v = s0 + (i + 0.5) * L, up = (q: number): CrystalPoint => at3(x + (c - x) * q, y1 + (y2 - y1) * q, v); return { from: up(0.04), to: up(0.96), width: L - 0.14 }; })) });
  const q = SHED, m = (q.n + q.s) / 2;
  parts.push(box(q.w, q.n, q.e, q.s, -0.2, q.eaves, '#8d8a80'), hull([q.w - 0.15, q.e + 0.15].flatMap((x) => [at3(x, q.eaves - 0.05, q.n - 0.2), at3(x, q.eaves + 0.04, q.n - 0.2), at3(x, q.eaves - 0.05, q.s + 0.2), at3(x, q.eaves + 0.04, q.s + 0.2), at3(x, q.top, m)]), '#b3bdae'));
  fine.push(box(q.w - 0.04, m - 0.75, q.w + 0.02, m + 0.75, 0, 1.9, '#77746b'), box(q.w - 0.06, m - 0.02, q.w, m + 0.02, 0, 1.9, SHADE));
  const f0 = WEST.out - 0.1, f1 = W - 3.9, v = WEST.n - 0.75;
  parts.push(box(f1, v - 0.04, f0, v + 0.04, 0, 1.75, '#6f5a43'), box(f1 - 0.08, v - 0.08, f0 + 0.05, v + 0.08, 1.75, 1.84, '#5b4835'), box(f0 - 0.06, v - 0.07, f0 + 0.08, v + 0.07, -0.2, 1.95, '#7a634a'));
  fine.push(...range(13).map((i) => { const x = f1 + ((f0 - f1) * (i + 0.5)) / 13; return box(x - 0.012, v - 0.05, x + 0.012, v + 0.05, 0.02, 1.75, '#4c3c2c'); }));
  return [...parts, ...nearOnly(fine)];
}

export const roofs = (): RoofPart[] => [...edges(), ...railing(), ...upper(), ...solar(), ...attic(), ...tower(), ...court()];
