import type { RoofPart } from '../../appearance/profile.ts';
import { TOWER } from './daniels-building-plan.ts';
import { arch, archRing, bar, BRICK, buttress, DEEP, disc, HOOD, hull, OAK, pinnacle, range, rose, row, SIDES, SILL, slab, slates, sloped, STRING, string, wallAt } from './daniels-building-stone.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

const C = (TOWER.n + TOWER.s) / 2, H = TOWER.half, METAL = '#4e5254', COPPER = '#80978d', SHAFT = '#867b67', ROOF = '#50463f';
const ring = (h: number, y: number): [number, number, number][] => [[-h, C - h, y], [h, C - h, y], [h, C + h, y], [-h, C + h, y]];
const sides = (h0: number, y0: number, h1: number, y1: number) => range(4).map((i) => { const [p, q] = [ring(h0, y0), ring(h1, y1)], j = (i + 1) % 4; return [p[i]!, p[j]!, q[j]!, q[i]!] as const; });

const ROUND = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;

const upper = (F: Face): RoofPart[] => {
  const c = F.length / 2;
  return [
    ...[-2.42, 0, 2.42].map((s) => bar(F, c + s - (s ? 0.33 : 0.2), c + s + (s ? 0.33 : 0.2), 12.95, 16.3, 0.16, BRICK)), ...SIDES.map((d) => bar(F, c + d * 1.12 - 0.62, c + d * 1.12 + 0.62, 13.15, 16.1, 0.03, DEEP)),
    ...nearOnly(SIDES.flatMap((d) => range(9).map((i) => sloped(F, c + d * 1.12 - 0.62, c + d * 1.12 + 0.62, 13.2 + i * 0.325, 0.17, 13.35 + i * 0.325, 0.06, HOOD, 0.05)))),
    string(F, -0.1, F.length + 0.1, 13.02, 0.22, 0.24), string(F, -0.1, F.length + 0.1, 16.35, 0.24, 0.26),
    ...nearOnly([...SIDES.flatMap((d) => [...archRing(F, c + d * 1.12, 0.78, 17.2, 1.35, 0.2, 0, 0.15, HOOD, 4), ...archRing(F, c + d * 1.12, 0.4, 17, 0.85, 0.12, 0, 0.1, STRING, 3)]), ...[-2.1, 0, 2.1].map((s) => F.solid(disc(c + s, 19.05, 0.24, 8), 0, 0.12, HOOD))]),
  ];
};
const front = (): RoofPart[] => {
  const { F } = wallAt([-H, TOWER.s], [H, TOWER.s]), c = H, g = { half: 1.95, foot: 2.95, apex: 5.55, out: 0.75 }, door = { half: 1.05, spring: 2.95, rise: 1.45 }, k = 4, head = arch(c, door.half, door.spring, door.rise, 0, k);
  const line = (s: number): number => g.apex - (Math.abs(s - c) * (g.apex - g.foot)) / g.half, name = 'DANIELS BUILDING', size = 0.3;
  return [
    ...SIDES.map((d) => bar(F, c + d * 1.5 - 0.45, c + d * 1.5 + 0.45, 0, door.spring, g.out, BRICK)), ...SIDES.map((d) => F.solid([[c + d * 1.95, g.foot], [c + d * 1.05, g.foot], [c + d * 1.05, line(c + 1.05)]], 0, g.out, BRICK)),
    ...range(2 * k).map((i) => { const p = head[i]!, q = head[i + 1]!; return F.solid([p, q, [q[0], line(q[0])], [p[0], line(p[0])]], 0, g.out, BRICK); }),
    ...SIDES.map((d) => F.solid([[c + d * 2.1, g.foot - 0.12], [c + d * 2.1, g.foot + 0.12], [c, g.apex + 0.32], [c, g.apex + 0.02]], -0.02, g.out + 0.1, SILL)),
    ...nearOnly([
      ...archRing(F, c, door.half - 0.1, door.spring, door.rise - 0.14, 0.2, g.out - 0.3, g.out + 0.08, HOOD, k), ...SIDES.flatMap((d) => [bar(F, c + d * 1.5 - 0.52, c + d * 1.5 + 0.52, door.spring - 0.22, door.spring + 0.02, g.out + 0.07, STRING), bar(F, c + d * 1.16 - 0.1, c + d * 1.16 + 0.1, 0.3, door.spring - 0.2, g.out + 0.08, HOOD), bar(F, c + d * 1.5 - 0.5, c + d * 1.5 + 0.5, 0, 0.35, g.out + 0.06, STRING)]),
      bar(F, c - 1.05, c + 1.05, 2.5, 2.68, 0.2, HOOD), bar(F, c - 0.05, c + 0.05, 0.05, 2.5, 0.12, OAK), ...SIDES.flatMap((d) => [bar(F, c + d * 0.5 - 0.46, c + d * 0.5 + 0.46, 0.05, 2.5, 0.1, OAK), bar(F, c + d * 0.5 - 0.3, c + d * 0.5 + 0.3, 0.3, 1.05, 0.13, '#3f3026'), bar(F, c + d * 0.1 - 0.02, c + d * 0.1 + 0.02, 1, 1.4, 0.18, '#b8a77c')]),
      F.solid([[c - 0.16, g.apex + 0.2], [c + 0.16, g.apex + 0.2], [c + 0.1, g.apex + 0.75], [c - 0.1, g.apex + 0.75]], g.out - 0.25, g.out + 0.1, SILL),
    ]),
    { type: 'stripWindows', windows: [{ left: F.at(c - 0.9, 0), right: F.at(c + 0.9, 0), y: 2.68, height: 1.3, lights: [1, 1] }, ...SIDES.map((d) => ({ left: F.at(c + d * 0.5 - 0.3, 0.075), right: F.at(c + d * 0.5 + 0.3, 0.075), y: 1.2, height: 1.05 }))], bar: 0.06, deep: 0.08, out: 0.06, glass: '#39434b', colour: OAK },
    ...rose(F, c, 6.95, 0.72, 0.24), ...nearOnly([...archRing(F, c, 1.22, 6.85, 1.85, 0.2, 0, 0.2, HOOD, 5), ...SIDES.flatMap((d) => [bar(F, c + d * 1.32 - 0.11, c + d * 1.32 + 0.11, 5.75, 6.85, 0.14, HOOD), bar(F, c + d * 1.32 - 0.2, c + d * 1.32 + 0.2, 6.75, 6.9, 0.2, STRING)])]),
    ...nearOnly([string(F, 0, 2 * H, 9.02, 0.14, 0.16), string(F, 0, 2 * H, 9.62, 0.1, 0.1)]), ...nearOnly(lettering(F, c - textWidth(name, size) / 2, 9.18, size, name, '#3f3b34', { bold: 0.17, deep: 0.05 })),
    ...row(F, c, [-0.62, 0, 0.62], 0.22, 9.75, 11.6, { hood: true, dark: true }),
    ...nearOnly(range(11).map((i) => bar(F, c - 2 + i * 0.4 - 0.1, c - 2 + i * 0.4 + 0.1, 12.2, 12.72, 0.17, HOOD))), bar(F, c - 2.3, c + 2.3, 12.68, 12.95, 0.2, BRICK), ...[0.36, 2 * H - 0.36].flatMap((s) => buttress(F, s, 0.36, [[9, 0.13], [4.8, 0.28]])),
  ];
};

export const tower = (): RoofPart[] => {
  const faces = [wallAt([-H, TOWER.s], [H, TOWER.s]), wallAt([H, TOWER.s], [H, TOWER.n]), wallAt([H, TOWER.n], [-H, TOWER.n]), wallAt([-H, TOWER.n], [-H, TOWER.s])];
  return [
    ...faces.flatMap(({ F }) => upper(F)), ...front(),
    hull(BRICK, ...ring(H + 0.03, 19.4), ...ring(3.42, 23.05)), ...nearOnly([slab(-H - 0.12, C - H - 0.12, H + 0.12, C + H + 0.12, 19.3, 19.48, STRING)]),
    ...nearOnly(ROUND.flatMap(([p, q]) => {
      const flare = (y: number): number => H + 0.03 + ((y - 19.4) * (3.39 - H)) / 3.65, at = (u: number, v: number, y: number): [number, number, number] => [p * v + q * u, C + q * v - p * u, y];
      return range(9).flatMap((i) => { const u = (i - 4) * 0.7, k = 0.9; return [hull(HOOD, ...[-0.12, 0.12].flatMap((w) => [at((u + w) * k, flare(20) - 0.1, 20), at((u + w) * k, flare(20) + 0.02, 20), at(u + w, flare(20.9) + 0.16, 20.9), at(u + w, flare(22.75) + 0.16, 22.75), at(u + w, flare(22.75) - 0.1, 22.75)])), ...(i < 8 ? [hull(BRICK, ...[0.1, 0.6].flatMap((w) => [at(u + w, flare(22.45), 22.5), at(u + w, flare(22.45) + 0.14, 22.5), at(u + w, 3.3, 22.95), at(u + w, 3.56, 22.95)]))] : [])]; });
    })),
    slab(-3.62, C - 3.62, 3.62, C + 3.62, 22.95, 23.2, '#8f8a7e'), slab(-3.87, C - 3.87, 3.87, C + 3.87, 23.18, 23.42, METAL), slab(-3.55, C - 3.55, 3.55, C + 3.55, 23.4, 23.8, METAL),
    ...SIDES.flatMap((p) => SIDES.flatMap((q) => [...pinnacle(p * 2.92, C + q * 2.92, 0.36, 23.7, 26, 28.1, SHAFT, METAL), ...nearOnly([slab(p * 2.92 - 0.44, C + q * 2.92 - 0.44, p * 2.92 + 0.44, C + q * 2.92 + 0.44, 24.6, 24.74, METAL)])])),
    hull(ROOF, ...ring(2.9, 23.7), ...ring(2.12, 25.3)), hull(ROOF, ...ring(2.12, 25.28), ...ring(1.28, 28.55)), slates([...sides(2.9, 23.8, 2.12, 25.3), ...sides(2.12, 25.3, 1.28, 28.5)], 0.24, '#40372f'),
    ...ROUND.flatMap(([p, q]) => {
      const at = (u: number, v: number, y: number): [number, number, number] => [p * v + q * u, C + q * v - p * u, y];
      return [hull('#6b6152', at(-0.85, 2.95, 23.75), at(0.85, 2.95, 23.75), at(0, 2.95, 25.5), at(-0.85, 1.9, 23.75), at(0.85, 1.9, 23.75), at(0, 1.9, 25.5)), ...SIDES.map((d) => hull(METAL, at(d * 0.98, 3.05, 23.75), at(0, 3.05, 25.66), at(d * 0.98, 3.05, 23.62), at(0, 3.05, 25.48), at(d * 0.98, 1.85, 23.75), at(0, 1.85, 25.66), at(d * 0.98, 1.85, 23.62), at(0, 1.85, 25.48)))];
    }),
    slab(-1.5, C - 1.5, 1.5, C + 1.5, 28.45, 28.68, COPPER), slab(-0.95, C - 0.95, 0.95, C + 0.95, 28.6, 30.1, '#3b4644'), ...SIDES.flatMap((p) => SIDES.map((q) => slab(p * 0.95 - 0.16, C + q * 0.95 - 0.16, p * 0.95 + 0.16, C + q * 0.95 + 0.16, 28.6, 30.1, COPPER))),
    ...nearOnly(ROUND.flatMap(([p, q]) => [-0.36, 0.36].map((u) => slab(p + q * u - 0.07, C + q + p * u - 0.07, p + q * u + 0.07, C + q + p * u + 0.07, 28.6, 30.05, COPPER)))),
    slab(-1.32, C - 1.32, 1.32, C + 1.32, 30, 30.22, COPPER), hull(ROOF, ...ring(1.24, 30.2), [0, C, 35]), slates(sides(1.24, 30.25, 0.03, 34.9), 0.24, '#40372f'), ...nearOnly([hull(METAL, ...ring(0.05, 34.7), ...ring(0.02, 36)), slab(-0.13, C - 0.13, 0.13, C + 0.13, 35.05, 35.25, METAL)]),
  ];
};
