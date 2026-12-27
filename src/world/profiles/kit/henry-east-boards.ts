import type { RoofPart } from '../../appearance/profile.ts';
import { carved, cuts, dots } from './baldwin-north-gables.ts';
import { bar, disc, nearOnly, range, type Side } from './baldwin-north-pieces.ts';
import type { MiddleHouse } from './henry-west-middle.ts';
import { MID } from './henry-west-south-plan.ts';

export function boards(h: MiddleHouse, o: { board: string; cut: string; post: string; rail?: string; edge?: string }): RoofPart[] {
  const S = h.T.frontOf(-2, 2, h.W + 0.46), c = S.s(h.X(0)), G = { a: 0, ...MID.gable }, F = S.F, foot = 2.24, y = G.y - foot;
  const arch = [[0, 1.3], [0.17, 1.33], [0.33, 1.42], [0.46, 1.57], [0.56, 1.76], [0.61, 1.98], [0.62, foot], [0.63, foot], [1.12, foot]] as const;
  return [
    ...carved(F, c, G, 0.2, arch, -0.03, 0.03, o.board), ...nearOnly(arch.slice(0, 7).flatMap(([x, d]) => (x ? [-1, 1] : [1]).map((j) => F.solid(disc(c + j * x, G.y - d, 0.08, 7), -0.028, 0.026, o.edge ?? o.board)))),
    bar(F, c - 0.05, c + 0.05, y - 0.3, G.y - 0.3, 0.06, o.post, -0.03), bar(F, c - 1.2, c + 1.2, y - 0.05, y + 0.05, 0.055, o.rail ?? o.post, -0.04), F.solid([[c - 0.07, y - 0.28], [c + 0.07, y - 0.28], [c, y - 0.42]], -0.03, 0.06, o.post),
    ...dots(F, c, G.y, [[0.17, 0.98, 0.06], [0.33, 1.16, 0.045], [0.82, 1.92, 0.075], [0.7, 1.6, 0.045], [0.96, 2.12, 0.04]], o.cut, 0.034),
    ...cuts(F, c, G.y, [[0.12, 0.72, 0.17, 0.92, 0.02, 0.045], [0.23, 1.02, 0.31, 1.1, 0.03, 0.02], [0.47, 1.36, 0.6, 1.62, 0.02, 0.05], [0.72, 1.75, 0.79, 1.86, 0.03, 0.03], [0.7, 2.06, 0.79, 1.99, 0.02, 0.035]], o.cut, 0.034),
  ];
}
export function shutters(S: Side, p: number, q: number, y0: number, y1: number, w: number, colour: string, shade: string, sides: readonly ('l' | 'r')[] = ['l', 'r']): RoofPart[] {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), n = Math.floor((y1 - y0 - 0.16) / 0.1);
  return sides.flatMap((k) => { const [u, v] = k === 'l' ? [s0 - w - 0.05, s0 - 0.05] : [s1 + 0.05, s1 + w + 0.05]; return [bar(S.F, u, v, y0, y1, 0.05, colour), ...nearOnly([...range(n).map((i) => bar(S.F, u + 0.035, v - 0.035, y0 + 0.09 + i * 0.1, y0 + 0.12 + i * 0.1, 0.056, shade)), bar(S.F, u, v, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.06, colour)])]; });
}
