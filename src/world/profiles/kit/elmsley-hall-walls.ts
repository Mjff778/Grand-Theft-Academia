import type { RoofPart } from '../../appearance/profile.ts';
import { ANNEX, GARDEN, HATCH, LIFT, LIFTS, NORTH_BAY, PORCH, RIM, SHEET, SILLS, SLAB, SOUTH_BAY, STACK, STREET, STRING, SUNK, TALL, TOP, rect, corner, exact, type UV } from './elmsley-hall-plan.ts';
import { COPING, FRAME, front, GLASS, GRANITE, grow, JOINT, Masonry, parapet, quad, raised, range, round, SEAM, slab, SMOOTH, STRINGS, WALL, words, type Front, type Hole } from './elmsley-hall-stone.ts';
import { nearOnly } from './near-only.ts';


const PANEL = '#c9cac5', BROWN = '#4a3a2e', PALE = '#d5d4cb', STEEL = '#a9b2b6', CREAM = '#c9c3b2', DARK = '#33363a';
const HEAD = 2.25, LOW = 0.45, HIGH = 1.1;
const ROOFS = { slab: TOP.slab - RIM, lift: TOP.lift - RIM, street: TOP.street - RIM, garden: TOP.garden - RIM };

export function walls(M: Masonry): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [];
  const rows = (W: Front, x: number, w = 1.6, lights?: readonly number[]): Hole[] => SILLS.map((y) => M.window(W, x, w, y, TALL, lights));

  const E = front('e', 0, -21.1, 38.75), col = (k: number): number => 32.44 - 3.68 * k, east: Hole[] = [];
  for (const k of range(14)) east.push(...rows(E, col(k)));
  const bay = (W: Front, x: number, half = 1.46): void => {
    parts.push(slab(W, x - half, x + half, 0, STRING[0] + 0.02, 0.03, SMOOTH));
    M.seams(W, x - half, x + half, 0.05, STRING[0], 0.03);
    near.push(...[-1, 1].map((k) => slab(W, x + k * half - 0.012, x + k * half + 0.012, 0, STRING[0], 0.036, SEAM, 0)));
  };
  const bars = (W: Front, x: number, w: number, y: number, t = 0.03, colour = FRAME): RoofPart => slab(W, x - w / 2, x + w / 2, y - 0.035, y + 0.035, t + 0.05, colour, t);
  const sill = (W: Front, x: number, w: number, y: number, out = 0.1): RoofPart => slab(W, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.1, y, out, SMOOTH);
  const wide = (W: Front, x: number): void => { bay(W, x); M.window(W, x, 2.42, HIGH, HEAD - HIGH, [1, 1, 1], { t: 0.03 }); near.push(bars(W, x, 2.4, (HIGH + HEAD) / 2), sill(W, x, 2.42, HIGH)); };
  for (const k of range(5)) { const x = col(k + 1); bay(E, x); M.window(E, x, 2.36, LOW, HEAD - LOW, [1, 1, 1], { t: 0.03 }); near.push(bars(E, x, 2.36, 1.72), sill(E, x, 2.36, LOW)); }
  wide(E, col(7)); wide(E, col(8));
  const D = col(6);
  bay(E, D);
  M.window(E, D + 0.86, 0.66, LOW, HEAD - LOW, [1], { t: 0.03 }); M.window(E, D - 0.86, 0.66, LOW, HEAD - LOW, [1], { t: 0.03 });
  M.window(E, D, 0.98, 0.04, 1.96, [1], { t: 0.05 });
  parts.push(slab(E, D - 0.53, D + 0.53, 1.98, HEAD, 0.1, PANEL));
  near.push(bars(E, D + 0.86, 0.66, 1.72), bars(E, D - 0.86, 0.66, 1.72), slab(E, D - 0.44, D + 0.44, 0.04, 0.26, 0.115, FRAME, 0.05), slab(E, D - 0.44, D - 0.36, 0.9, 1.25, 0.17, STEEL, 0.1), ...range(3).map((i) => slab(E, D + 0.02, D + 0.36, 2.02 + i * 0.07, 2.05 + i * 0.07, 0.115, '#5a5c5b', 0.05)));
  near.push(slab(E, -16, 36, STRING[0] - 0.06, STRING[0] - 0.035, 0.06, '#77756f', 0), ...[19.3, 11.8, 4.2, -3.4].map((v) => slab(E, v - 0.12, v + 0.12, STRING[0] - 0.12, STRING[0] + 0.03, 0.26, '#55534e', 0.05)));
  M.stone(E, -15.7, 38.75, STRING[1], ROOFS.slab, east); M.stone(E, -21.1, -15.7, ROOFS.street, ROOFS.slab, east);
  for (const k of range(8)) M.stone(E, col(k + 1) + 1.46, col(k + 1) + 2.22, 0.1, STRING[0], [], { share: 1 });
  M.stone(E, 32.5, 38.75, 0.1, STRING[0]); M.stone(E, -15.7, col(8) - 1.5, 0.1, STRING[0]);

  const WN = front('w', -14.5, -22.2, -3.8), WS = front('w', -14.5, 8.2, 38.6), wn: Hole[] = [], ws: Hole[] = [];
  for (const k of range(5)) {
    const x = -20.15 + 3.655 * k;
    wn.push(...rows(WN, x));
    parts.push(slab(WN, x - 1.12, x + 1.12, 0.38, 1.5, 0.04, SMOOTH)); M.window(WN, x, 1.86, 0.5, 0.86, [1, 1, 1], { t: 0.04 });
    wn.push({ x0: x - 1.12, x1: x + 1.12, y0: 0.38, y1: 1.5 });
  }
  for (const k of range(8)) ws.push(...rows(WS, 10.05 + 3.7 * k));
  const wd = 9.35;
  parts.push(slab(WS, wd - 0.62, wd + 0.62, 0, 2.2, 0.03, SMOOTH), slab(WS, wd - 0.48, wd + 0.48, 0.02, 2.06, 0.08, BROWN));
  near.push(slab(WS, wd - 0.03, wd + 0.03, 0.03, 2.05, 0.1, '#392c23', 0.05), slab(WS, wd + 0.28, wd + 0.36, 0.95, 1.12, 0.14, STEEL, 0.05));
  for (const k of range(7)) wide(WS, 13.5 + 3.65 * k);
  M.stone(WN, -22.2, -3.8, STRING[1], ROOFS.slab, wn); M.stone(WN, -22.2, -3.8, 0.1, STRING[0], wn); M.stone(WS, 8.2, 38.6, STRING[1], ROOFS.slab, ws);
  for (const k of range(7)) M.stone(WS, 13.5 + 3.65 * k - 2.18, 13.5 + 3.65 * k - 1.48, 0.1, STRING[0], [], { share: 1 });
  const NW = front('n', -22.2, -14.5, -11);
  parts.push(slab(NW, -13.75, -12.85, 0.42, 1.2, 0.75, PALE, 0.35), slab(WN, -22.1, -17.2, 1.62, 1.72, 0.12, PALE, 0));
  near.push(slab(NW, -13.56, -13.06, 0.56, 1.06, 0.765, '#4b4d4c', 0.7), ...[-13.7, -12.95].map((u) => slab(NW, u, u + 0.05, 0, 0.42, 0.72, PALE, 0.4)), slab(NW, -14.5, -13.6, 1.4, 1.5, 0.2, PALE, 0.02), slab(NW, -14.5, -14.4, 1.4, 1.72, 0.12, PALE, 0.02));
  M.stone(NW, -14.5, -11, STRING[1], ROOFS.slab); M.stone(NW, -14.5, -11, 0.1, STRING[0]);

  for (const north of [true, false]) {
    const B = north ? NORTH_BAY : SOUTH_BAY, [a, b] = B.strip, line = north ? B.v + SUNK : B.v - SUNK, side = north ? 'n' : 's';
    const K = front(side, line, a, b), L = front(side, B.v, B.w, a), R = front(side, B.v, b, B.e), piers = [a + 0.5, b - 0.55];
    for (const y of SILLS) {
      M.window(K, a + 0.25, 0.5, y, TALL, [1], { t: 0.02 }); M.window(K, (piers[0]! + 0.25 + piers[1]!) / 2, piers[1]! - piers[0]! - 0.25, y, TALL, [1, 1], { t: 0.02 }); M.window(K, b - 0.15 - 0.075, 0.45, y, TALL, [1], { t: 0.02 });
      parts.push(slab(K, a, b, y - 0.1, y, 0.12, SMOOTH));
    }
    [0, ...SILLS.slice(1).map((y) => y - 1.16)].forEach((y, i) => { const top = SILLS[i]!; parts.push(slab(K, a, b, i === 0 ? (north ? 1.75 : 0) : y, top - 0.02, 0.03, SMOOTH)); });
    const top = SILLS[3]! + TALL, P = front(side, B.v, a, b);
    parts.push({ type: 'wallCourse', path: [P.F.at(0, 0), P.F.at(P.F.length, 0)], y: top, height: ROOFS.slab - top + 0.1, depth: SUNK + 0.05, colour: WALL, surface: 'stone', mortar: JOINT });
    for (const x of piers) parts.push(slab(K, x, x + 0.25, 0, top, SUNK, SMOOTH));
    if (north) { parts.push(slab(K, a, b, 0, 1.75, 0.02, DARK)); near.push(slab(K, a, b, 1.7, 1.8, 0.08, SMOOTH)); }
    M.stone(P, a, b, top, ROOFS.slab, [], { share: 0.4 });
    for (const S of [L, R]) { M.stone(S, S.a, S.b, STRING[1], ROOFS.slab, [], { share: 0.7 }); M.stone(S, S.a, S.b, 0.1, STRING[0], [], { share: 0.6 }); }
    const W = front(side, north ? -24.6 : 42.3, north ? -11 : -12.6, B.w), V = front(side, north ? -24.7 : 42.3, B.e, north ? -2 : -2.1);
    for (const S of [W, V]) { const y = north && S === V ? ROOFS.street : STRING[1]; M.stone(S, S.a, S.b, y, ROOFS.slab); if (y === STRING[1]) M.stone(S, S.a, S.b, 0.1, STRING[0]); }
    const T = north ? front('w', -11, -24.6, -22.2) : front('w', -12.6, 38.6, 42.3), at = north ? -22.95 : 40.45, w = north ? 0.85 : 1.2;
    const small = SILLS.map((y) => M.window(T, at, w, y + 0.55, TALL - 0.55, north ? [1] : [1, 1]));
    M.stone(T, T.a, T.b, STRING[1], ROOFS.slab, small); M.stone(T, T.a, T.b, 0.1, STRING[0]);
    const I = north ? front('n', -21.1, -2, 0) : front('s', 38.75, -2.1, 0), x = north ? -1.2 : -1.05, stair = north ? [9.9, 7.04] : [9.9, 7.04, 4.18];
    parts.push(slab(I, x - 0.56, x + 0.56, north ? ROOFS.street : STRING[1], 12.25 + LIFT, 0.03, SMOOTH));
    for (const y of stair) { M.window(I, x, 1, y + LIFT, 1.17, [1, 1], { t: 0.03 }); near.push(slab(I, x - 0.56, x + 0.56, y + LIFT - 0.1, y + LIFT, 0.12, SMOOTH)); }
    const J = north ? front('e', -2, -24.7, -21.1) : front('e', -2.1, 38.75, 42.3);
    M.stone(J, J.a, J.b, north ? ROOFS.street : STRING[1], ROOFS.slab); if (!north) M.stone(J, J.a, J.b, 0.1, STRING[0]);
  }

  const BW = front('w', -16.6, -3.8, 3.9), BN = front('n', -3.8, -16.6, -14.5), BR = front('w', -15.6, 3.9, 6.5), holes = [-2.03, 0.22, 2.47].flatMap((v) => [3.2, 5.95, 8.7, 11.4, 14.1].map((y) => M.window(BW, v, 1.3, y + LIFT, 1, [1, 1])));
  M.stone(BW, -3.8, 3.9, 0.1, ROOFS.lift, holes); M.stone(BN, -16.6, -14.5, 0.1, ROOFS.lift); M.stone(BR, 3.9, 6.5, TOP.annex, ROOFS.lift);
  for (const S of [front('n', -3.8, -14.5, -8.1), front('e', -8.1, -3.8, 8.2), front('s', 8.2, -12.8, -8.1)]) M.stone(S, S.a, S.b, ROOFS.slab, ROOFS.lift, [], { high: 0 });
  const SW = front('w', -15, 6.5, 8.2), SS = front('s', 8.2, -15, -12.8);
  M.stone(SW, 6.5, 8.2, TOP.annex, TOP.stack - 0.1); M.stone(SS, -15, -14.5, 0.1, TOP.stack - 0.1); M.stone(SS, -14.5, -12.8, ROOFS.slab, TOP.stack - 0.1, [], { high: 0 });

  const AN = front('n', ANNEX.n, ANNEX.w, -16.6), AW = front('w', ANNEX.w, ANNEX.n, ANNEX.s), AS = front('s', ANNEX.s, ANNEX.w, -15);
  M.stone(AN, ANNEX.w, -16.6, 0.1, TOP.annex); M.stone(AW, ANNEX.n, ANNEX.s, 0.1, TOP.annex);
  parts.push(slab(AS, -18.9, -15.6, 0, 2.3, 0.05, DARK), slab(AS, -19.05, -15.45, 2.3, 2.5, 0.1, SMOOTH));
  near.push(...range(9).map((i) => slab(AS, -18.9, -15.6, 0.2 + i * 0.24, 0.23 + i * 0.24, 0.07, '#4a4e52', 0.03)));
  const roof = (u0: number, v0: number, u1: number, v1: number, y: number, h: number, colour: string): RoofPart => ({ type: 'block', outline: rect(u0, v0, u1, v1).map(([u, v]) => exact(u, v)), y, height: h, colour });
  parts.push(roof(ANNEX.w + 0.3, ANNEX.n + 0.3, -15.65, ANNEX.s + 0.06, TOP.annex - 0.1, 0.2, '#5f7d68'), roof(ANNEX.w - 0.05, ANNEX.n - 0.05, -15.65, ANNEX.n + 0.35, TOP.annex - 0.02, 0.2, COPING), roof(ANNEX.w - 0.05, ANNEX.n + 0.3, ANNEX.w + 0.35, ANNEX.s, TOP.annex - 0.02, 0.2, COPING));

  const N = raised(front('n', -26, -2.6, 24.5), SHEET), upper = [-0.1, 3.52, 7.17, 10.78, 14.4, 18.05, 21.65], street: Hole[] = upper.map((u) => M.window(N, u, 1.62, 4, 1.68));
  for (const u of upper.slice(3)) street.push(M.window(N, u, 1.62, 1.18, 1.62));
  street.push({ x0: PORCH.w - 0.1, x1: PORCH.e + 0.1, y0: 0, y1: 3.55 });
  M.stone(N, PORCH.e + 0.12, 24.5, 0.1, ROOFS.street, street); M.stone(N, PORCH.w - 0.12, PORCH.e + 0.12, 3.5, ROOFS.street, street); M.stone(N, -2.6, PORCH.w - 0.12, 0.1, ROOFS.street, street);
  const sheet = (x0: number, x1: number, y0: number, y1: number): RoofPart => ({ type: 'wallCourse', path: [x1, x0].map((x) => { const p = N.F.at3(N.q(x), 0, 0); return [p[0], p[2]]; }), y: y0, height: y1 - y0, depth: 0.2, colour: WALL, surface: 'stone', mortar: JOINT, closed: false });
  parts.push(sheet(-2.6, 24.5, 3.2, ROOFS.street), sheet(PORCH.e - 0.1, 24.5, 0, 3.2), sheet(-2.6, PORCH.w + 0.1, 0, 3.2));
  const NE = front('n', -24.3, 24.5, 28.2), NR = front('e', 24.5, -26, -24.3), EE = front('e', 28.2, -24.3, -18.4);
  M.stone(NE, 24.5, 28.2, 0.1, ROOFS.street); M.stone(NR, -26, -24.3, 0.1, ROOFS.street);
  const ee = [M.window(EE, -23.6, 0.95, 2.15, 1.7), M.window(EE, -19.25, 0.95, 0.04, 2.1, [1], { frame: '#5b5a55' })];
  near.push(slab(EE, -24.15, -23.05, 2.03, 2.13, 0.14, STRINGS));
  M.stone(EE, -24.3, -18.4, 0.1, ROOFS.street, ee); M.stone(front('e', 28.2, -18.4, -15.7), -18.4, -15.7, ROOFS.garden, ROOFS.street);
  const NS = front('s', -15.7, 0, 7.3), ns = [M.window(NS, 3.7, 1.62, 4, 1.68), M.window(NS, 4.4, 1.9, 0.04, 2.3, [1, 1], { frame: PALE })];
  near.push(bars(NS, 4.4, 1.9, 1.05, 0, PALE), slab(NS, 3.4, 5.4, 2.34, 2.5, 0.1, SMOOTH));
  M.stone(NS, 0, 7.3, 0.1, ROOFS.street, ns); M.stone(front('s', -15.7, 7.3, 28.2), 7.3, 28.2, ROOFS.garden, ROOFS.street);

  const G = front('s', -7.2, 7.3, 29.5), garden: Hole[] = [];
  for (const u of [11.3, 25.5]) {
    parts.push(slab(G, u - 1.85, u + 1.85, 0, 3.9, 0.04, SMOOTH), slab(G, u - 2, u + 2, 3.9, 4.06, 0.22, STRINGS));
    for (const k of [-1, 1]) M.window(G, u + k * 1.21, 0.42, 0.04, 2.5, [1], { t: 0.04 });
    M.window(G, u, 2.84, 2.54, 0.52, [0.42, 2, 0.42], { t: 0.04 });
    M.window(G, u, 1.96, 0.04, 2.48, [1, 1], { t: 0.05 });
    near.push(...[-1, 1].flatMap((k) => [slab(G, u + k * 0.49 - 0.44, u + k * 0.49 + 0.44, 0.04, 0.26, 0.12, FRAME, 0.05), slab(G, u + k * 0.49 - 0.44, u + k * 0.49 - 0.33, 0.1, 2.4, 0.115, FRAME, 0.05), slab(G, u + k * 0.49 + 0.33, u + k * 0.49 + 0.44, 0.1, 2.4, 0.115, FRAME, 0.05), slab(G, u + k * 0.12 - 0.02, u + k * 0.12 + 0.02, 0.9, 1.3, 0.18, STEEL, 0.1)]));
    garden.push({ x0: u - 1.95, x1: u + 1.95, y0: 0, y1: 4.1 });
  }
  for (const u of [14.9, 18.4, 21.9]) {
    garden.push(M.window(G, u, 2.45, LOW, 2.6, [1.25, 1]));
    near.push(bars(G, u, 2.45, 2.5, 0), sill(G, u, 2.45, LOW));
  }
  M.stone(G, 7.3, 29.5, 0.1, ROOFS.garden, garden);
  for (const S of [front('w', 7.3, -15.7, -7.2), front('e', 29.5, -18.4, -7.2)]) M.stone(S, S.a, S.b, 0.1, ROOFS.garden);
  const GN = front('n', -18.4, 28.2, 29.5); M.stone(GN, 28.2, 29.5, 0.1, ROOFS.garden);

  const out = grow(SLAB, 0.1), run = (ring: UV[]): RoofPart => ({ type: 'wallCourse', path: ring.slice().reverse().map((p) => corner(p)), y: STRING[0], height: STRING[1] - STRING[0], depth: 0.22, colour: STRINGS });
  const [c0, c1] = [out[4]!, out[5]!], [d0, d1] = [out[19]!, out[22]!];
  parts.push(run([out[27]!, out[0]!, out[1]!, out[2]!, out[3]!, c0, [c1[0] - 0.1, c1[1]]]), run([[NORTH_BAY.strip[1], out[9]![1]], out[9]!, out[10]!, [-2.5, out[10]![1]]]), run([[0.1, -15.7], out[14]!, out[15]!, out[16]!, out[17]!, out[18]!, [SOUTH_BAY.strip[1], d0[1]]]), run([[SOUTH_BAY.strip[0], d1[1]], out[23]!, out[24]!, out[25]!, out[26]!, out[27]!, [-14.6, 8.2]]));
  const whole = SLAB.filter((_, i) => ![5, 6, 7, 8, 19, 20, 21, 22].includes(i));
  parts.push(...parapet(whole, ROOFS.slab, TOP.slab), ...parapet(LIFTS, ROOFS.lift, TOP.lift));
  const streetRing: UV[] = [[-2.6, -26 - SHEET], [24.5, -26 - SHEET], [24.5, -24.3], [28.2, -24.3], [28.2, -15.7], [0, -15.7], [0, -21.1], [-2, -21.1], [-2, -24.7], [-2.6, -24.7]];
  parts.push(...parapet(streetRing, ROOFS.street, TOP.street), ...parapet(GARDEN, ROOFS.garden, TOP.garden));
  parts.push(round(grow(STACK, 0.05), TOP.stack - 0.1, TOP.stack, 0.5, COPING), round(grow(HATCH, 0.05), TOP.hatch - 0.02, TOP.hatch + 0.08, 0.3, COPING), roof(-14.2, 7.05, -13.6, 7.65, TOP.stack - 0.1, 0.14, DARK));

  const y = ROOFS.slab;
  parts.push(roof(-8, -14.8, -5.2, -5.9, y, 1.9, CREAM), roof(-9.4, -13, -7.9, -11.2, y, 1.1, STEEL), roof(-9.6, -11.4, -8.8, -4.6, y, 0.9, STEEL), roof(-10.8, -5.4, -8.6, -3.7, y, 1.5, STEEL), roof(-11.6, -14.2, -8, -13.5, y, 0.5, STEEL), roof(-5.3, -14, -3, -13.4, y, 0.5, STEEL));
  for (const v of [-2.6, -0.6, 1.6, 3.6, 5.8]) parts.push(roof(-6.4, v, -5.4, v + 1.1, y, 1.3, PALE));
  near.push(...range(8).map((i) => roof(-8.03, -14.2 + i * 1.1, -5.17, -14.16 + i * 1.1, y + 0.1, 1.82, '#aaa391')), roof(-6.9, 33.9, -6.1, 34.7, y, 0.7, PALE), roof(-7.8, 34.2, -7.2, 34.8, y, 0.45, STEEL), roof(-10.4, 33.6, -10.1, 33.9, y, 0.6, STEEL), roof(-9.5, -18.6, -9.2, -18.3, y, 0.5, STEEL));
  near.push(...[[3.4, 0.2], [-10.6, 2.6], [-11.8, 4.6]].map(([, v], i) => roof(-10 - i * 0.7, v!, -9.75 - i * 0.7, v! + 0.25, ROOFS.lift, 0.5, STEEL)), roof(-9.1, -0.6, -8.4, 0.4, ROOFS.lift, 0.8, PALE));
  near.push(...([[8.3, -13.2], [18.4, -9], [27, -10.8]] as const).map(([u, v]) => roof(u, v, u + 0.55, v + 0.55, ROOFS.garden, 0.75, PALE)), ...([[6.4, -21.4], [14.2, -19.6], [20.8, -22.6]] as const).map(([u, v]) => roof(u, v, u + 0.3, v + 0.3, ROOFS.street, 0.5, STEEL)));
  return [...parts, ...nearOnly(near)];
}

export function porch(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], { u0, u1, w, e, back, soffit, floor, head, foot, door } = PORCH;
  const N = raised(front('n', -26, -2.6, 24.5), SHEET), B = front('n', back, u0, u1);
  parts.push(slab(N, w, u0, 0, 3.22, 0.05, SMOOTH, -0.3), slab(N, u1, e, 0, 3.22, 0.05, SMOOTH, -0.3), slab(N, u0, u1, soffit, 3.22, 0.05, SMOOTH, -0.3));
  parts.push(slab(N, w - 0.12, e + 0.12, 3.2, 3.3, 0.12, SMOOTH), slab(N, w - 0.16, e + 0.16, 3.3, 3.4, 0.21, SMOOTH), slab(N, w - 0.2, e + 0.2, 3.4, 3.46, 0.27, STRINGS));
  near.push(...[w - 0.12, e - 0.08].flatMap((u) => [slab(N, u, u + 0.2, 2.96, 3.2, 0.16, SMOOTH), slab(N, u + 0.03, u + 0.17, 2.86, 2.96, 0.1, SMOOTH)]), slab(N, u0 - 0.12, u0 - 0.06, floor, soffit + 0.12, 0.06, SEAM, 0.03), slab(N, u1 + 0.06, u1 + 0.12, floor, soffit + 0.12, 0.06, SEAM, 0.03), slab(N, u0 - 0.12, u1 + 0.12, soffit + 0.09, soffit + 0.13, 0.06, SEAM, 0.03));
  parts.push({ type: 'scoreLines', faces: [quad(N, w, u0 - 0.13, 0, 3.2, 0.05), quad(N, u1 + 0.13, e, 0, 3.2, 0.05)], dir: 'courses', pitch: 0.8, width: 0.012, out: 0.01, colour: SEAM });
  const L = front('e', u0, -26, back), R = front('w', u1, -26, back);
  for (const [F, a, b] of [[B, u0, door - 1.12], [B, door + 1.12, u1], [L, -26, back], [R, -26, back]] as const) {
    parts.push(slab(F, a, b, floor - 0.1, soffit, 0.09, SMOOTH));
    near.push(slab(F, a, b, floor, floor + 0.36, 0.105, '#8f8d87'));
    parts.push({ type: 'scoreLines', faces: [quad(F, a, b, floor + 0.36, soffit, 0.09)], dir: 'courses', pitch: 0.72, start: floor + 0.36, width: 0.014, out: 0.01, colour: SEAM }, { type: 'scoreLines', faces: [quad(F, a, b, floor + 0.36, soffit, 0.09)], dir: 'ribs', pitch: 1.35, width: 0.014, out: 0.01, colour: SEAM });
  }
  const flat = (v0: number, v1: number, y0: number, y1: number, colour: string, a: number = u0, b: number = u1): RoofPart => ({ type: 'block', outline: rect(a, v0, b, v1).map(([u, v]) => exact(u, v)), y: y0, height: y1 - y0, colour });
  parts.push(flat(-25.98, back, soffit - 0.03, soffit + 0.08, '#c1bdca'), flat(head, back, 0, floor, '#a19d94'), flat(foot, head + 0.02, 0, floor / 2, '#a19d94'));
  near.push(slab(front('n', head, u0, u1), u0, u1, floor - 0.05, floor + 0.005, 0.012, '#bcb8ae', 0), slab(front('n', foot, u0, u1), u0, u1, floor / 2 - 0.05, floor / 2 + 0.005, 0.012, '#bcb8ae', 0));
  parts.push(slab(B, door - 1.15, door + 1.15, floor, soffit, 0.09, SMOOTH));
  const y0 = floor;
  parts.push(slab(B, door - 1.1, door - 0.95, y0, y0 + 2.32, 0.2, GRANITE), slab(B, door + 0.95, door + 1.1, y0, y0 + 2.32, 0.2, GRANITE), slab(B, door - 1.1, door + 1.1, y0 + 2.18, y0 + 2.32, 0.2, GRANITE));
  const M = B.F, pane = (u: number): RoofPart => ({ type: 'stripWindows', windows: [{ left: M.at(B.q(u) - 0.475, 0.09), right: M.at(B.q(u) + 0.475, 0.09), y: y0 + 0.02, height: 2.16, glass: GLASS }], bar: 0.09, deep: 0.06, out: 0.02, colour: '#b9bbb8' });
  parts.push(pane(door - 0.475), pane(door + 0.475));
  near.push(...[-1, 1].flatMap((k) => { const u = door + k * 0.475; return [slab(B, u - 0.45, u + 0.45, y0 + 0.02, y0 + 0.22, 0.16, '#b9bbb8', 0.06), slab(B, u - 0.4, u + 0.4, y0 + 0.93, y0 + 0.98, 0.19, STEEL, 0.1), slab(B, door + k * 0.09 - 0.02, door + k * 0.09 + 0.02, y0 + 1, y0 + 1.32, 0.21, STEEL, 0.1)]; }));
  const right = B.q(1.8);
  near.push(...words(M, right, 1.62, 0.115, 'ELMSLEY HALL', '#3e3a34', 0.135, 0.2), ...words(M, right, 1.41, 0.115, '81 ST. MARY', '#3e3a34', 0.135, 0.2));
  parts.push(slab(B, 4.86, 5.74, 1.05, 2.42, 0.13, '#dddcd6'));
  near.push(...words(M, B.q(5.5), 2.2, 0.13, 'EH', '#2c5f9c', 0.145, 0.25), ...range(6).map((i) => slab(B, 5.64 - (i % 3) * 0.12, 5, 2.02 - i * 0.13, 2.045 - i * 0.13, 0.138, '#8d9296', 0.05)));
  near.push(slab(B, 1.86, 2.2, 2.1, 2.42, 0.11, '#8f897c'));
  const arms = (u: number, own: boolean): RoofPart[] => {
    const c = N.q(u), k = 0.31, top = 2.5, P = (x: number, y: number): [number, number] => [c + x * k, top + y * k], F = N.F;
    const rim: [number, number][] = [[-1, 0], [1, 0], [1, -1.3], [0.62, -1.95], [0, -2.35], [-0.62, -1.95], [-1, -1.3]];
    const field = (pts: [number, number][], colour: string, out: number): RoofPart => F.solid(pts.map(([x, y]) => P(x, y)), 0.02, out - 0.07, colour), inner = rim.map(([x, y]): [number, number] => [x * 0.9, -0.1 + y * 0.92]);
    if (own) return [field(rim, '#4e4c48', 0.16), field(inner, '#deddd6', 0.18), field([[-0.88, -0.35], [-0.88, -0.95], [0.72, -1.75], [0.88, -1.4]], '#262626', 0.2), ...[-0.5, 0, 0.45].map((x) => field([[x - 0.12, -0.86 - x * 0.5], [x + 0.12, -0.98 - x * 0.5], [x + 0.02, -1.2 - x * 0.5], [x - 0.2, -1.08 - x * 0.5]], '#c9c8c0', 0.215))];
    return [field(rim, '#2d2f31', 0.16), field(inner, '#e6e6e2', 0.18), field([[-0.9, -1.05], [0, -1.05], [0, -2.2], [-0.56, -1.85], [-0.9, -1.28]], '#2d6fae', 0.2), field([[0, -0.1], [0.9, -0.1], [0.9, -1.05], [0, -1.05]], '#2d6fae', 0.2),
      field([[-0.52, -0.2], [-0.38, -0.2], [-0.38, -0.95], [-0.52, -0.95]], '#2d6fae', 0.215), field([[-0.72, -0.42], [-0.18, -0.42], [-0.18, -0.55], [-0.72, -0.55]], '#2d6fae', 0.215), field([[0.2, -0.28], [0.7, -0.28], [0.7, -0.88], [0.2, -0.88]], '#ddd9cc', 0.215),
      field([[-0.66, -1.35], [-0.45, -1.2], [-0.24, -1.35], [-0.24, -1.65], [-0.45, -1.82], [-0.66, -1.65]], '#b89a4e', 0.215), field([[0.18, -1.35], [0.45, -1.18], [0.74, -1.35], [0.6, -1.6], [0.25, -1.6]], '#26301f', 0.215), field([[0.4, -1.5], [0.5, -1.5], [0.52, -1.95], [0.36, -1.95]], '#26301f', 0.215)];
  };
  near.push(...arms(7.1, false), ...arms(-0.2, true));
  return [...parts, ...nearOnly(near)];
}
