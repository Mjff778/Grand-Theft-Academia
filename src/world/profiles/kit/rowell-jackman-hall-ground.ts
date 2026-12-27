import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, BENCH, CONCRETE, JOINT, LEAF, LEAF2, LEAF3, LETTER, northWall, on3, prism, range, run, slab, STEEL } from './rowell-jackman-hall-pieces.ts';
import { BOARD, HEDGES, N, SOUTH, WAYS, type Hedge } from './rowell-jackman-hall-plan.ts';

const rand = (i: number, k: number): number => { const x = Math.sin(i * 127.1 + k * 311.7 + 9.3) * 43758.5453; return x - Math.floor(x); };
const hedge = ({ a0, b0, a1, b1, top }: Hedge, k: number): RoofPart[] => {
  const ring = (g: number, y: number): CrystalPoint[] => [on3(a0 + g, b0 + g, y), on3(a1 - g, b0 + g, y), on3(a1 - g, b1 - g, y), on3(a0 + g, b1 - g, y)], wide = a1 - a0, long = b1 - b0;
  return [
    { type: 'crystal', colour: LEAF, corners: [...ring(0.05, 0), ...ring(0, top * 0.5), ...ring(0, top - 0.12), ...ring(0.1, top)] },
    ...nearOnly(range(Math.round((wide + long) * 7)).map((i): RoofPart => {
      const f = (q: number): number => rand(i + 97 * k, q), r = 0.12 + 0.1 * f(3), on = i % 5 < 2, edge = i % 2 ? 0 : 1, along = f(1) * (wide + long) < long;
      const a = on ? a0 + f(2) * wide : along ? (edge ? a0 : a1) : a0 + f(2) * wide, b = on ? b0 + f(4) * long : along ? b0 + f(4) * long : (edge ? b0 : b1), y = on ? top - 0.03 : 0.15 + f(5) * (top - 0.3);
      return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3][i % 3]!, corners: [...range(4).map((j) => on3(a + r * Math.cos(j * 1.57 + 6 * f(6)), b + r * Math.sin(j * 1.57 + 6 * f(6)), y - 0.05 + 0.1 * f(7 + j))), on3(a, b, y + 0.06 + 0.05 * f(12)), on3(a, b, y - 0.1)] };
    })),
  ];
};
const bench = (a0: number, a1: number, b0: number, b1: number): RoofPart[] => [slab(a0, b0, a1, b1, 0.33, 0.47, BENCH), ...[b0 + 0.35, b1 - 0.75].map((b) => slab(a0 + 0.08, b, a1 - 0.08, b + 0.4, 0, 0.34, BENCH))];

export function grounds(): RoofPart[] {
  const board = northWall(BOARD.b, BOARD.a - 0.6, BOARD.a + 0.6), F = board.F, size = 0.13;
  return [
    prism(WAYS.s, 0, 0.03, CONCRETE), prism(WAYS.n, 0, 0.03, CONCRETE),
    ...nearOnly([...range(5).map((i) => slab(-2.15, SOUTH + 1.95 + i * 1.75, 2.15, SOUTH + 1.98 + i * 1.75, 0.02, 0.036, JOINT)), ...[-0.72, 0.72].map((a) => slab(a - 0.015, SOUTH + 0.9, a + 0.015, 43.9, 0.02, 0.036, JOINT)), ...range(6).map((i) => slab(-2.35, N - 1.9 - i * 1.5, 2.35, N - 1.87 - i * 1.5, 0.02, 0.036, JOINT)), ...[-0.8, 0.8].map((a) => slab(a - 0.015, -35.2, a + 0.015, N - 0.9, 0.02, 0.036, JOINT))]),
    ...[-1, 1].flatMap((k) => [slab(k * 2.15, 37, k * 3.2, 44.2, 0, 0.02, '#9d998f'), slab(k * 2.35, -35.8, k * 3.2, -29.2, 0, 0.02, '#8f8b80'), ...[[37.7, 40.3], [41.4, 43.9]].flatMap(([p, q]) => bench(k < 0 ? -2.95 : 2.4, k < 0 ? -2.4 : 2.95, p!, q!)), ...[[-32.6, -29.7], [-35.6, -32.9]].flatMap(([p, q]) => bench(k < 0 ? -3.05 : 2.45, k < 0 ? -2.45 : 3.05, p!, q!))]),
    ...HEDGES.flatMap(hedge),
    bar(F, 0.12, 1.08, 0.65, 1.85, 0.03, '#d9d8d0', -0.03), ...[0.03, 1.09].map((s) => bar(F, s, s + 0.08, 0, 1.92, 0.04, '#6b5647', -0.04)),
    ...nearOnly(['ROWELL', 'JACKMAN', 'HALL'].flatMap((word, i) => lettering(F, 0.6 - textWidth(word, size) / 2, 1.5 - i * 0.22, size, word, LETTER, { bold: 0.17, t: 0.02, deep: 0.05 }))),
    slab(-17.1, -29.4, -14.4, -28.1, 0, 0.12, CONCRETE), slab(-16.8, -29.1, -15.6, -28.5, 0.12, 1.15, '#8f938f'), ...nearOnly([...run([on3(-15.6, -28.8, 0.6), on3(-14.9, -28.8, 0.6), on3(-14.9, -28.8, 0.95), on3(-14.9, N - 0.05, 0.95)], 0.045, '#c9a53a'), slab(-15.2, -29.05, -14.75, -28.65, 0.5, 0.95, STEEL)]),
  ];
}
