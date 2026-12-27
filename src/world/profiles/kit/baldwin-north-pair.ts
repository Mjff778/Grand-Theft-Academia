import type { RoofPart } from '../../appearance/profile.ts';
import type { Kit, P3 } from './baldwin-north-pieces.ts';
import { PAIR } from './baldwin-north-plan.ts';

export const BRICK = '#84462f', MORTAR = '#96705c', TILES = '#55575a', SAGE = '#66675c', LINE = '#3f4143', COPING = '#8d8880';

export function mansard(K: Kit, a0: number, a1: number, f: number, steep: string): RoofPart[] {
  const { foot, curb, ridge, back, eave } = PAIR, c = f - 0.42, section: readonly (readonly [number, number])[] = [[f, eave - 0.1], [f, foot], [c, curb], [ridge.b, ridge.y], [back - 0.25, eave + 0.1], [back - 0.25, eave - 0.1]];
  const quad = (p: readonly [number, number], q: readonly [number, number], t = 0): P3[] => [[a0, p[0] + t, p[1]], [a1, p[0] + t, p[1]], [a1, q[0] + t, q[1]], [a0, q[0] + t, q[1]]];
  return [
    K.hull(TILES, ...[a0, a1].flatMap((a) => section.map(([b, y]): P3 => [a, b, y]))),
    K.hull(steep, ...quad(section[1]!, section[2]!, 0.05), ...quad(section[1]!, section[2]!, -0.05)),
    K.slates([quad(section[1]!, section[2]!, 0.05), quad(section[2]!, section[3]!), quad(section[4]!, section[3]!)], 0.19, LINE),
    K.gutter(a0, a1, back - 0.25, eave + 0.12, '#4b5452', -1),
  ];
}
export function fireWall(K: Kit, a: number, f: number, k: 1 | -1): RoofPart[] {
  const { eave, back } = PAIR, base = eave - 0.05, peak = [0.7, 12] as const, shoulder = 10, tail = 8.05, inner = a - k * 0.26, o = a - k * 0.03;
  const edge: readonly (readonly [number, number])[] = [[f, base], [f, shoulder], peak, [back, tail], [back, base]];
  const extent = (y: number): readonly [number, number] => [y <= tail ? back : back + ((y - tail) / (peak[1] - tail)) * (peak[0] - back), y <= shoulder ? f : f - ((y - shoulder) / (peak[1] - shoulder)) * (f - peak[0])];
  const cope = (p: readonly [number, number], q: readonly [number, number]): RoofPart => K.hull(COPING, ...[a + k * 0.05, inner - k * 0.04].flatMap((x): P3[] => [[x, p[0], p[1] - 0.03], [x, q[0], q[1] - 0.03], [x, p[0], p[1] + 0.07], [x, q[0], q[1] + 0.07]]));
  return [
    K.hull(BRICK, ...[o, inner].flatMap((x) => edge.map(([b, y]): P3 => [x, b, y]))),
    ...K.rows(k < 0 ? [a, back] : [a, f], k < 0 ? [a, f] : [a, back], base, peak[1] - 0.05, 17, extent, { depth: 0.1 }),
    cope([f + 0.06, shoulder - 0.02], peak), cope(peak, [back - 0.06, tail - 0.02]),
  ];
}
export function backDormer(K: Kit, a0: number, a1: number): RoofPart[] {
  const b = -4.4, S = K.back(a0, a1, b), y0 = 8.6, y1 = 10.0, c = (a0 + a1) / 2, h = (a1 - a0) / 2 + 0.14, inside = -1.2;
  K.sash(S, a0 + 0.22, a1 - 0.22, y0 + 0.35, y1 - 0.12, { sill: false });
  return [
    K.hull(SAGE, ...[b, inside].flatMap((v): P3[] => [[a0, v, y0], [a1, v, y0], [a0, v, y1], [a1, v, y1]])),
    K.hull(TILES, ...[b - 0.2, inside + 0.6].flatMap((v): P3[] => [[c - h, v, y1 - 0.04], [c + h, v, y1 - 0.04], [c, v, y1 + 0.6]])),
  ];
}
