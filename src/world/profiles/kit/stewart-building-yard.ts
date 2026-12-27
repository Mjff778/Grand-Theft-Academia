import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { ANNEX, BED, E2, LANE, side, SIDE, W1, type AB, type Side } from './stewart-building-plan.ts';
import { at3, bar, chance, CONCRETE, fence, flat, hole, hull, pane, prism, range, skin, slab, type Hole } from './stewart-building-pieces.ts';

export const RED = '#7d6b5a', RED_MORTAR = '#6c5849', COPING = '#a9a496';
const { a0, a1, b0, b1, west, east, mid } = ANNEX;

export function annex(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], T = 0.1;
  const wall = (S: Side, top: number, holes: Hole[]): void => { out.push(...skin(flat(S, T), 0, S.F.length, 0, top, holes, { colour: RED, mortar: RED_MORTAR, depth: 0.12 })); };
  const north = side([mid, b0], [a0, b0]), n = (p: number, q: number, y0: number, y1: number): Hole => hole(north, p, q, y0, y1), wide = n(-18.45, -16.35, 1.05, 2.6), door = n(-15.95, -14.1, 0, 2.3), little = n(-12.4, -11.1, 1.2, 2.6);
  wall(north, west, [wide, door, little]); pane(north.F, wide.s0, wide.s1, wide.y0, wide.y1, { t: 0.02, frame: '#a5a69f', lights: 3 }); pane(north.F, little.s0, little.s1, little.y0, little.y1, { t: 0.02, frame: '#a5a69f', lights: 2 });
  out.push(bar(north.F, door.s0, door.s1, 0, 2.3, 0.03, '#8c8f8c')); fine.push(bar(north.F, (door.s0 + door.s1) / 2 - 0.015, (door.s0 + door.s1) / 2 + 0.015, 0.02, 2.26, 0.04, '#5a5c5a'));
  wall(side([a0, b0], [a0, b1]), west, []);
  const E = side([a1, b1], [a1, 11.95]), e = (p: number, q: number, y0: number, y1: number): Hole => hole(E, p, q, y0, y1), roller = e(18.45, 21, 0, 2.7), glazed = e(14.2, 15.85, 0, 2.35);
  wall(E, east, [roller, glazed]); out.push(bar(E.F, roller.s0, roller.s1, 0, 2.7, 0.03, '#5b4a3c')); fine.push(...range(9).map((i) => bar(E.F, roller.s0, roller.s1, 0.28 + i * 0.27, 0.3 + i * 0.27, 0.045, '#48392e')));
  pane(E.F, glazed.s0 + 0.05, glazed.s1 - 0.05, 0.06, 2.3, { t: 0.02, frame: '#4a4640', lights: 2 });
  fine.push(...[14, 17.2].map((b) => bar(E.F, E.s(b) - 0.16, E.s(b) + 0.16, 2.75, 2.95, 0.34, '#e9dcb8')));
  const S = side([a0, b1], [a1, b1]), F = S.F, L = F.length, sea = ['#5f97a8', '#6ea6b2', '#4f8699', '#7fb3ba'];
  out.push(bar(F, 0, L, 0, west - 0.12, T, '#9cc0c6', -0.02));
  for (const i of range(23)) { const s0 = (i * L) / 23, w = L / 23, h = 1.25 + 0.55 * Math.sin(i * 1.3) + 0.3 * chance(); fine.push(F.solid([[s0, 0.02], [s0 + w * 1.25 > L ? L : s0 + w * 1.25, 0.02], [Math.min(L, s0 + w * 1.05), h * 0.82], [s0 + w * 0.45, h], [s0, h * 0.7]], 0, T + 0.03 + (i % 3) * 0.012, sea[i % 4]!)); }
  for (const i of range(11)) { const s = 1.2 + i * 2, y = 0.7 + 1.9 * chance(), k = i % 2 ? 1 : -1, r = 0.16 + 0.14 * chance(), c = ['#d9dcd4', '#2f4f5c', '#c98a4a', '#e2c36a'][i % 4]!; fine.push(F.solid([[s - r, y], [s, y + r * 0.5], [s + r, y], [s, y - r * 0.5]], 0, T + 0.075, c), F.solid([[s + k * r * 0.8, y], [s + k * r * 1.6, y + r * 0.5], [s + k * r * 1.6, y - r * 0.5]], 0, T + 0.075, c)); }
  out.push(bar(F, S.s(mid) + 0.02, L, west - 0.12, east, T, RED, -0.02));
  const cope = (p: AB, q: AB, y: number): RoofPart => prism([[Math.min(p[0], q[0]) - 0.16, Math.min(p[1], q[1]) - 0.16], [Math.max(p[0], q[0]) + 0.16, Math.min(p[1], q[1]) - 0.16], [Math.max(p[0], q[0]) + 0.16, Math.max(p[1], q[1]) + 0.16], [Math.min(p[0], q[0]) - 0.16, Math.max(p[1], q[1]) + 0.16]], y - 0.03, y + 0.16, COPING);
  out.push(cope([a0, b0 + 0.02], [mid, b0 + 0.02], west + 0.12), cope([a0, b1], [mid, b1], west + 0.12), cope([a0, b0], [a0, b1], west + 0.121), cope([mid, b0], [mid, b1], east + 0.121), cope([mid, b1], [a1, b1], east + 0.12), cope([a1, 12.1], [a1, b1], east + 0.121));
  out.push(slab(a0, b0, mid, b1, west - 0.3, west + 0.11, '#857f72'), slab(mid, b0, a1, b1, east - 0.3, east + 0.09, '#7d776b'));
  for (const a of [-15.9, -12.5, -9.1]) { const y = west; out.push({ ...hull('#b3b1a8', ...([[a - 1.25, 17.7], [a + 1.25, 17.7], [a + 1.25, 19.7], [a - 1.25, 19.7]] as const).flatMap(([p, q]) => [[p, q, y - 0.05], [p, q, q < 18 ? y + 0.55 : y + 0.35]] as const)), glass: '#4b5a62', bands: range(3).map((i) => ({ from: at3(a - 0.78 + i * 0.78, 17.85, y + 0.535), to: at3(a - 0.78 + i * 0.78, 19.55, y + 0.365), width: 0.7 })) } as RoofPart); }
  out.push(slab(-14.1, 20.4, -13.2, 21.3, west, west + 0.6, '#b9b7af'), slab(-5, 14.6, -2.7, 16.4, east, east + 1.5, '#a5a297'), slab(-4.6, 16.6, -2.3, 20.4, east, east + 1.9, '#8e8a7e'), hull('#8d5e42', [-4.7, 17.4, east + 1.88], [-2.2, 17.4, east + 1.88], [-4.7, 19, east + 1.88], [-2.2, 19, east + 1.88], [-4.7, 17.4, east + 1.96], [-2.2, 17.4, east + 1.96], [-4.7, 19, east + 1.93], [-2.2, 19, east + 1.93]));
  out.push(slab(-1.6, 15.8, 1.2, 19.6, east + 0.35, east + 2.1, '#a39e92'), ...range(6).map((i) => { const a = -0.9 + (i % 2) * 1.4, b = 16.5 + Math.floor(i / 2) * 1.2; return prism(range(8).map((j): AB => [a + 0.5 * Math.cos((j * Math.PI) / 4), b + 0.5 * Math.sin((j * Math.PI) / 4)]), east + 2.05, east + 2.2, '#3c3a37'); }));
  out.push(slab(0.1, 13.1, 0.95, 15.9, east + 0.4, east + 1.25, '#b6b8b6'), slab(1.6, 14.5, 3.4, 15.2, east + 0.2, east + 0.8, '#8f8d85'));
  for (const [p, q] of [[[-0.6, b1 - 0.35], [a1 - 0.3, b1 - 0.35]], [[a1 - 0.3, b1 - 0.35], [a1 - 0.3, 14.3]]] as const) {
    const G = side(p, q), n = Math.round(G.F.length / 1.6);
    out.push(...range(7).map((i) => bar(G.F, 0, G.F.length, east + 0.16 + i * 0.32, east + 0.42 + i * 0.32, 0.03, i % 2 ? '#5a4a3a' : '#64533f', 0)));
    fine.push(...range(n + 1).map((i) => bar(G.F, Math.max(0, (i * G.F.length) / n - 0.05), Math.min(G.F.length, (i * G.F.length) / n + 0.05), east + 0.1, east + 2.45, 0.1, '#54452f', -0.08)));
  }
  return [...out, ...nearOnly(fine)];
}

function bed(): RoofPart[] {
  const out: RoofPart[] = [prism(BED, 0, 0.17, '#5b5340')], fine: RoofPart[] = [];
  for (const [p, q] of [[BED[1]!, BED[0]!], [BED[0]!, BED[4]!]] as const) { const F = side(p, q).F; out.push(bar(F, -0.02, F.length + 0.02, 0, 0.21, 0.12, CONCRETE, -0.06)); }
  for (const i of range(130)) {
    const u = chance(), v = chance(), [p, q, r] = i % 3 ? [BED[0]!, BED[1]!, BED[3]!] : [BED[0]!, BED[3]!, BED[4]!], [s, t] = u + v > 1 ? [1 - u, 1 - v] : [u, v], a = p![0] + (q![0] - p![0]) * s * 0.92 + (r![0] - p![0]) * t * 0.92 + 0.1, b = p![1] + (q![1] - p![1]) * s * 0.92 + (r![1] - p![1]) * t * 0.92 + 0.08, h = 0.06 + 0.16 * chance(), d = 0.12 + 0.12 * chance();
    fine.push(hull(['#5d6a38', '#6d7540', '#4d5a30', '#8a7f4a'][i % 4]!, [a - d, b, 0.14], [a + d * 0.5, b + d, 0.14], [a + d * 0.5, b - d, 0.14], [a + (chance() - 0.5) * 0.2, b + (chance() - 0.5) * 0.2, 0.17 + h]));
  }
  return [...out, ...nearOnly(fine)];
}
const post = (a: number, b: number, r: number, h: number, colour: string): RoofPart => prism(range(8).map((j): AB => [a + r * Math.cos((j * Math.PI) / 4), b + r * Math.sin((j * Math.PI) / 4)]), 0, h, colour);

export function yard(): RoofPart[] {
  const out: RoofPart[] = [...bed()], fine: RoofPart[] = [];
  out.push(slab(SIDE.a, SIDE.b0, W1 - 0.03, SIDE.b1, 0, 0.03, CONCRETE), slab(SIDE.a - 0.18, SIDE.b0 - 0.18, SIDE.a, SIDE.b1, 0, 1.0, '#99958b'), slab(SIDE.a, SIDE.b0 - 0.18, W1 + 0.05, SIDE.b0, 0, 1.0, '#99958b'));
  for (const [a, b] of [[-15.1, -19.4], [-14.55, -18.1], [-14.1, -16.7]] as const) out.push(post(a, b, 0.07, 1.15, '#c9a52f'));
  out.push(slab(-14.75, -15.75, -14.4, -15.4, 0, 1.15, '#8c9092'), prism([[-14.66, -15.32], [-14.56, -15.32], [-14.56, -15.24], [-14.66, -15.24]], 0.85, 4.6, '#d9d8d2')); fine.push(...range(4).map((i) => prism([[-14.67, -15.33], [-14.55, -15.33], [-14.55, -15.23], [-14.67, -15.23]], 1.35 + i * 0.85, 1.75 + i * 0.85, '#a93a30')));
  const { a, b0: s, b1: e } = LANE, n = 10, y = 0.3;
  out.push(slab(a - 0.21, s, a + 0.21, e, 0, y, '#8f8c84'), ...fence(range(n + 1).map((i) => [a, s + ((e - s) * i) / n, y] as const), 1.75, '#a7aaa8', { pitch: 0.14, foot: 0.06, thick: 0.025, width: 0.012 }));
  const P = [[a, s, y + 0.1], [a, e, y + 0.1], [a, e, y + 1.7], [a, s, y + 1.7]].map(([p, q, v]): CrystalPoint => at3(p!, q!, v!)); out.push({ type: 'scoreLines', faces: [P, [...P].reverse()], dir: 'courses', pitch: 0.14, width: 0.012, out: 0.003, colour: '#a7aaa8' });
  for (const b of [8.65, 9.9]) out.push(post(14.1, b, 0.05, 1.02, '#8f7d5c')); out.push(hull('#8f7d5c', ...[8.6, 9.95].flatMap((b) => [14.05, 14.15].flatMap((p) => [[p, b, 0.95], [p, b, 1.05]] as const))));
  for (const [p, q, off] of [[2.2, -0.45, 0], [-3.4, -6, 0], [-8.87, -9.8, 0], [6.6, 5.3, 0]] as const) { const k = Math.max(1, Math.round((p - q) / 0.9)); for (const i of range(k)) { const z0 = p - ((p - q) * i) / k - 0.02, z1 = p - ((p - q) * (i + 1)) / k + 0.02, u = 0.3 + 0.05 * chance(); out.push(hull(['#cbc6b8', '#c2bdaf', '#d2cdc0'][i % 3]!, [E2 + off, z0, 0], [E2 + 0.42, z0, 0], [E2 + off, z1, 0], [E2 + 0.42, z1, 0], [E2, z0, u], [E2 + 0.3, z0, u - 0.05], [E2, z1, u], [E2 + 0.33, z1, u - 0.03])); } }
  return [...out, ...nearOnly(fine)];
}
