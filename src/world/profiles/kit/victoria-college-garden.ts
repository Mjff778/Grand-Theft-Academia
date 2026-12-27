import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { circle } from './stonework.ts';
import { exact, BEDS, GARDEN, LIFT, VP, VS, type UV } from './victoria-college-plan.ts';
import { box, range } from './victoria-college-walls.ts';

const SOIL = '#4b3e33', GREEN = ['#46552f', '#556439', '#3a4a2a', '#66703f', '#7a7c45'], PLUM = ['#6b4a48', '#7d5a52', '#5d4442'], SILVER = ['#8d9a8a', '#a3ad9c'], GOLD = ['#b8953a', '#c7a748', '#8f8a3c'], VIOLET = ['#6a5f8c', '#7f74a3'];
let seed = 5;
const chance = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const pick = <T>(list: readonly T[]): T => list[Math.floor(chance() * list.length)]!;
function clump([u, v]: UV, r: number, h: number, body: readonly string[], tips: readonly string[]): { solid: RoofPart; fine: RoofPart[] } {
  const c = exact(u, v), y0 = 0.1, turn = chance(), rows = [[0.7, 0], [1, 0.4], [0.86, 0.75], [0.4, 1]] as const;
  const solid: RoofPart = { type: 'crystal', colour: pick(body), corners: rows.flatMap(([q, f], k) => circle(c, r * q * 0.92, 7, turn + k).map(([x, z]): CrystalPoint => [x, y0 + h * f, z])) };
  const fine = range(16).map((): RoofPart => {
    const a = chance() * 6.28, f = 0.25 + chance() * 0.75, q = r * (f > 0.8 ? 0.55 : 0.93), d = 0.1 + 0.09 * chance(), p: [number, number, number] = [c[0] + q * Math.cos(a), y0 + h * f, c[1] + q * Math.sin(a)];
    return { type: 'crystal', colour: pick(f > 0.55 && chance() < 0.6 ? tips : body), corners: [...circle([p[0], p[2]], d, 4, a).map(([x, z], i): CrystalPoint => [x, p[1] + (i % 2 ? 0.35 : -0.35) * d, z]), [p[0], p[1] + d, p[2]]] };
  });
  return { solid, fine };
}
export function garden(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [];
  for (const q of BEDS) out.push(box(q.a - 0.05, q.back, q.b + 0.05, GARDEN[0][0][1] - 0.15, -LIFT, -LIFT + 0.13, SOIL));
  GARDEN.forEach(([a, b], side) => {
    const back = side ? VP : VS;
    const n = Math.floor((b[0] - a[0]) / 1.15);
    for (const row of range(4)) for (const i of range(n)) {
      const u = a[0] + 0.7 + (i + 0.5 * (row % 2)) * ((b[0] - a[0] - 1.3) / n) + (chance() - 0.5) * 0.4, v = a[1] - 0.65 - row * 1.12 + (chance() - 0.5) * 0.3; if (v < back + 0.8 || chance() < 0.12) continue;
      const kind = row === 0 ? pick([0, 1, 2, 3]) : row === 1 ? pick([1, 2, 4, 4]) : 4, tall = kind === 4 ? 0.7 + 0.35 * chance() + row * 0.12 : 0.32 + 0.22 * chance();
      const { solid, fine: leaves } = clump([u, v], kind === 4 ? 0.62 : 0.5, tall, [GREEN, GREEN, PLUM, SILVER, GREEN][kind]!, [VIOLET, GOLD, PLUM, SILVER, GREEN][kind]!);
      out.push(solid); fine.push(...leaves);
    }
  });
  return [...out, ...nearOnly(fine)];
}
