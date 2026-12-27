import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { CONCRETE, courses, FRAME, GLASS, LOBBY_FLOOR, SMOOTH, type Shell } from './robarts-base.ts';
import { LINK_ROOF, type Side, type ST } from './robarts-plan.ts';

export const ZINC = '#737f8a';
const OUT = 1.1;

export function linkFront(S: Shell, k: Side, l: ST, r: ST, doors: readonly number[] = []): void {
  const F = S.frame(k, l, r), L = F.length, inside: ST = [0, 36];
  const on = (s: number): ST => [l[0] + ((r[0] - l[0]) * s) / L, l[1] + ((r[1] - l[1]) * s) / L];
  const slab = (t: number, y0: number, y1: number, colour: string, lined = false): RoofPart[] => [F.slab(0, L, -0.05, t, y0, y1 - y0, colour), ...(lined ? [courses(F, 0, L, y0, y1, t)] : [])];
  S.push(...slab(0.12, 0, 1.9, CONCRETE, true), ...slab(0.12, 3.3, LOBBY_FLOOR, CONCRETE, true), ...slab(0.35, 11, 12.05, CONCRETE), ...slab(OUT, 12, 14.1, SMOOTH, true), ...slab(OUT, 17.9, 20.4, SMOOTH, true));
  const n = Math.round(L / 2.3), w = L / n;
  for (let i = 0; i < n; i++) {
    S.pane(k, on(i * w), on((i + 1) * w), LOBBY_FLOOR + 0.02, 11, { bars: 1, rails: 2, bar: 0.07, inside });
    S.pane(k, on(i * w + 0.35), on((i + 1) * w - 0.35), 1.9, 3.3, { inside });
  }
  const m = Math.round(L / 1.5), v = L / m, d = OUT - 0.35;
  S.push({ type: 'crystal', colour: FRAME, glass: GLASS, corners: [14.05, 17.95].flatMap((y): CrystalPoint[] => [F.at3(0, -0.02, y), F.at3(L, -0.02, y), F.at3(L, d, y), F.at3(0, d, y)]),
    bands: Array.from({ length: m }, (_, i) => ({ from: F.at3((i + 0.5) * v, d, 14.15), to: F.at3((i + 0.5) * v, d, 17.85), width: v - 0.14 })) });
  S.push(...nearOnly([...Array.from({ length: m - 1 }, (_, i) => F.slab((i + 1) * v - 0.06, (i + 1) * v + 0.06, d, d + 0.2, 14.1, 3.8, FRAME)), F.slab(0, L, d, d + 0.1, 15.9, 0.08, FRAME)]));
  S.push(F.slab(0, L, -0.4, OUT - 0.25, 20.4, 1.2, ZINC), { type: 'scoreLines', dir: 'ribs', pitch: 0.45, width: 0.05, colour: '#5b6670', faces: [[F.at3(0, OUT - 0.25, 20.4), F.at3(L, OUT - 0.25, 20.4), F.at3(L, OUT - 0.25, 21.6), F.at3(0, OUT - 0.25, 21.6)]] });
  for (const s of doors) S.push(
    F.window(s - 0.55, LOBBY_FLOOR + 0.05, 1.05, 2.4, FRAME, GLASS, { depth: 0.2, bar: 0.1 }), F.window(s + 0.55, LOBBY_FLOOR + 0.05, 1.05, 2.4, FRAME, GLASS, { depth: 0.2, bar: 0.1 }),
    F.slab(s - 1.2, s + 1.2, -0.02, 0.5, LOBBY_FLOOR + 2.5, 0.22, FRAME),
    ...nearOnly([-0.12, 0.07].map((e) => F.slab(s + e, s + e + 0.05, 0.24, 0.32, LOBBY_FLOOR + 0.75, 0.9, '#b9bec1'))));
}

export function linkRoof(S: Shell, k: Side, outline: readonly ST[], mid: readonly [t0: number, t1: number]): void {
  S.block(k, outline, LINK_ROOF - 0.05, 21.5, ZINC);
  S.block(k, [[-2.6, mid[0]], [2.6, mid[0]], [2.6, mid[1]], [-2.6, mid[1]]], 21.4, 23, '#8b9196');
}
