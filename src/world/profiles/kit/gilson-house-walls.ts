import type { RoofPart } from '../../appearance/profile.ts';
import { BACK, BACK_DOOR, BAY, bow, BOW, DOOR, HOUSE, LINK, ROOF, side, WEST_DOOR, type AB } from './gilson-house-plan.ts';
import { BOARDS, BRICK, BROWNSTONE, course, CREAM, DARK, EAVES, GLASS, HEADS, hull, LEAD, MORTAR, prism, SAND, SASH, SASHES, SLATE, slates, STUCCO, TAN, TREAD, type P } from './gilson-house-pieces.ts';
import { nearOnly } from './near-only.ts';
import { bar, forward } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

const LOW = { y0: 1.5, y1: 3.28 } as const, HIGH = { y0: 4.7, y1: 6.52 } as const, CELLAR = { y0: 0.12, y1: 0.8 } as const;

function soldiers(F: Face, s0: number, s1: number, y: number, h = 0.36): RoofPart[] {
  const e = 0.1;
  return nearOnly([F.solid([[s0, y], [s1, y], [s1 + e, y + h], [s0 - e, y + h]], -0.05, 0.022, HEADS)]).concat(
    { type: 'scoreLines', faces: [[F.at3(s0, 0, y), F.at3(s1, 0, y), F.at3(s1 + e, 0, y + h), F.at3(s0 - e, 0, y + h)]], dir: 'ribs', pitch: 0.085, width: 0.014, out: 0.03, colour: MORTAR });
}
function sash(F: Face, s: number, w: number, row: { y0: number; y1: number }, o: { sill?: boolean; lights?: number; rail?: number; arch?: boolean; stone?: string } = {}): RoofPart[] {
  const s0 = s - w / 2, s1 = s + w / 2;
  SASHES.add(F, s0, s1, row.y0, row.y1, { rail: o.rail ?? 0.47, ...(o.lights ? { lights: o.lights } : {}) });
  return [
    ...(o.arch === false ? [] : soldiers(F, s0, s1, row.y1)),
    ...(o.sill === false ? [] : nearOnly([bar(F, s0 - 0.08, s1 + 0.08, row.y0 - 0.13, row.y0, 0.09, o.stone ?? BROWNSTONE)])),
  ];
}

const bowFront = (): RoofPart[] => {
  const path = bow(), l = side(path[0]!, path[1]!).F, c = side(path[3]!, path[4]!).F, r = side(path[6]!, path[7]!).F;
  const [first, last] = [path[0]!, path.at(-1)!], long: AB[] = [[first[0], first[1] + 0.16], ...path.slice(1, -1), [last[0], last[1] - 0.16]];
  const top = long.map(([a, b]): AB => [a, b]);
  return [
    ...[LOW, HIGH].flatMap((row) => [
      ...sash(c, c.length / 2, 1.34, row, { sill: false, rail: 0.5 }), ...sash(l, l.length / 2, 0.68, row, { sill: false }), ...sash(r, r.length / 2, 0.68, row, { sill: false }),
    ]),
    course(path, HIGH.y0 - 0.14, HIGH.y0, 0.07, BROWNSTONE), course(path, LOW.y0 - 0.14, LOW.y0, 0.07, BROWNSTONE),
    course(long, BOW.top - 0.02, BOW.top + 0.12, 0.08, EAVES), course(long, BOW.top + 0.12, BOW.top + 0.2, 0.16, EAVES), course(long, BOW.top + 0.2, BOW.top + 0.3, 0.24, EAVES),
    hull(LEAD, ...top.map(([a, b]): P => [a + 0.02, b, BOW.top + 0.02]), ...top.map(([a, b]): P => [a, b, BOW.top + 0.28]), [HOUSE.front - 0.02, first[1], BOW.top + 0.38], [HOUSE.front - 0.02, last[1], BOW.top + 0.38]),
  ];
};

const frontDoor = (): RoofPart[] => {
  const D = DOOR, front = HOUSE.front, face: AB[] = [[LINK.front - 0.1, HOUSE.party], [front, HOUSE.party], [front, D.b1], [LINK.front - 0.1, D.b1]];
  const W = side([front, HOUSE.party], [front, HOUSE.s]).F, at = (b: number): number => HOUSE.party - b, R = side([LINK.front, D.b1 + 0.02], [LINK.front, D.b0 - 0.3]), F = forward(R.F, 0.32), s = R.s;
  const l = s(D.b1), leaf = { s0: l + 0.42, s1: l + 1.32 }, y = 0.9;
  return [
    course(face, 0, D.lintel, 0, BRICK, 'brick', MORTAR, { depth: 0.16, closed: false }),
    course([[LINK.front - 0.1, HOUSE.party], [front, HOUSE.party], [front, HOUSE.s - 0.02]], D.lintel, D.wall, 0, BRICK, 'brick', MORTAR, { depth: 0.3 }),
    bar(W, -0.02, at(D.b0) + 0.32, D.top, D.lintel, 0.03, BROWNSTONE, -0.35), ...nearOnly([bar(W, at(D.b0) + 0.02, at(D.b0) + 0.72, D.top - 0.16, D.top, 0.025, BROWNSTONE)]),
    prism([[LINK.front, D.b0 - 0.05], [front - 0.3, D.b0 - 0.05], [front - 0.3, D.b1 + 0.05], [LINK.front, D.b1 + 0.05]], D.top - 0.02, D.top + 0.06, TAN),
    bar(F, l, l + 1.58, y, D.top, 0, TAN, -0.3), bar(F, l - 0.05, l + 1.63, y - 0.3, y + 0.05, 0.12, TREAD, -0.3),
    { type: 'stripWindows', windows: [[l + 0.07, l + 0.36, 0.12, 0.08], [leaf.s0 + 0.14, leaf.s1 - 0.14, 0.24, 0.26], [l + 1.38, l + 1.52, 0.12, 0.08]].map(([p, q, u, v]) => ({ left: F.at(p!, 0), right: F.at(q!, 0), y: y + u!, height: D.top - y - u! - v! })), bar: 0.05, deep: 0.05, out: 0.03, glass: GLASS, colour: TAN },
    ...nearOnly([
      bar(F, leaf.s0 - 0.03, leaf.s0, y, D.top - 0.1, 0.03, DARK), bar(F, leaf.s1, leaf.s1 + 0.03, y, D.top - 0.1, 0.03, DARK), bar(F, leaf.s1 - 0.1, leaf.s1 - 0.05, y + 0.9, y + 1.25, 0.1, DARK), bar(F, leaf.s0, leaf.s1, y, y + 0.05, 0.06, LEAD),
      ...(() => { const w = side([front, HOUSE.s], [front, BOW.b + 2.15]), a = w.s(2.33); return [bar(w.F, a, a + 0.14, 2.36, 2.57, 0.03, '#3d5a7e'), bar(w.F, a + 0.14, a + 0.47, 2.36, 2.57, 0.03, '#cfc9b4'), ...[2.41, 2.485].map((u) => bar(w.F, a + 0.19, a + 0.42, u, u + 0.03, 0.036, '#77705f'))]; })(),
    ]),
  ];
};
const link = (): RoofPart[] => {
  const S = side([LINK.front, HOUSE.party], [LINK.front, HOUSE.s]), F = S.F, L = F.length;
  SASHES.add(forward(F, 0.04), L - 1.47, L - 0.17, 4.75, 6.4, { rail: 0.47, lights: 2 });
  return [
    { type: 'wallCourse', path: [F.at(0, 0.04), F.at(L, 0.04)], y: 3.6, height: ROOF.wall - 3.6, depth: 0.1, colour: STUCCO, closed: false },
    ...nearOnly([bar(F, 0, L, 3.6, 3.74, 0.07, '#b3a685'), bar(F, L - 1.52, L - 0.12, 4.64, 4.75, 0.11, SASH)]),
  ];
};

const north = (): RoofPart[] => {
  const S = side([HOUSE.front, HOUSE.n], [HOUSE.back, HOUSE.n]), F = S.F, at = S.s;
  return [
    ...sash(F, at(-3.1), 2.1, LOW, { lights: 2, arch: false, stone: SASH }), ...sash(F, at(-2.6), 0.98, HIGH, { arch: false, stone: SAND }),
    ...([[4.05, 1.25], [-0.95, 0.75], [-3.4, 0.8]] as const).flatMap(([a, w]) => { SASHES.add(F, at(a) - w / 2, at(a) + w / 2, CELLAR.y0, CELLAR.y1, w > 1 ? { lights: 2 } : {}); return nearOnly([bar(F, at(a) - w / 2 - 0.06, at(a) + w / 2 + 0.06, CELLAR.y0 - 0.1, CELLAR.y0, 0.07, SAND)]); }),
    ...nearOnly([bar(F, 0.3, 0.39, 0, ROOF.wall - 0.1, 0.1, EAVES, 0)]),
    ...bay(),
  ];
};
function bay(): RoofPart[] {
  const { a0, a1, b, y0, sill, head, east } = BAY, n = HOUSE.n, foot = head + 0.06, top = head + 1.25, f0 = b - 0.22, path: AB[] = [[a1, n + 0.05], [a1, b], [a0, b], [a0, n + 0.05]];
  const F = side([a1, b], [a0, b]).F, E = side([a1, n], [a1, b]).F, W = side([a0, b], [a0, n]).F, L = F.length, mid = L / 2, D = W.length;
  const roof: readonly P[] = [[a0 - 0.12, f0, foot], [east, f0, foot], [east - 0.75, n - 0.02, top], [a0 - 0.12, n - 0.02, top]], hip: readonly P[] = [[east, f0, foot], [east, n - 0.02, foot], [east - 0.75, n - 0.02, top]];
  SASHES.add(F, 0.12, mid - 0.04, sill, head - 0.1, { lights: 2 }); SASHES.add(F, mid + 0.04, L - 0.2, sill, head - 0.1, { lights: 2 });
  SASHES.add(W, 0.2, D - 0.1, sill, head - 0.1); SASHES.add(E, 0.1, D - 0.15, sill, head - 0.1);
  const lines = (f: Face, s0: number, s1: number, ys: readonly number[]): RoofPart[] => ys.map((y) => bar(f, s0, s1, y - 0.018, y + 0.018, 0.075, SASH, 0)), lap = (f: Face): [number, number, number][] => [f.at3(0, 0, y0), f.at3(f.length, 0, y0), f.at3(f.length, 0, sill - 0.12), f.at3(0, 0, sill - 0.12)].map((p) => [p[0], p[1], p[2]]);
  const thirds = [1, 2].map((i) => sill + ((head - 0.1 - sill) * i) / 3), w = (mid - 0.16) / 2, casements = [0.12, 0.12 + w, mid + 0.04, mid + 0.04 + (L - 0.24 - mid) / 2].map((s, i) => s + (i < 2 ? w : (L - 0.24 - mid) / 2) / 2);
  return [
    prism(path, y0, head, BOARDS), hull(SLATE, ...roof, ...hip, ...roof.map(([a, q, y]): P => [a, q, y - 0.1])), slates([roof, hip], 0.16, '#2c3034'),
    hull(BOARDS, [a0 - 0.02, b, head], [a0 - 0.02, n, head], [a0 - 0.02, n, top - 0.12], [a0 + 0.1, b, head], [a0 + 0.1, n, head], [a0 + 0.1, n, top - 0.12]),
    hull(EAVES, [a0 - 0.14, f0 - 0.03, foot - 0.12], [east + 0.02, f0 - 0.03, foot - 0.12], [east + 0.02, f0 + 0.02, foot - 0.12], [a0 - 0.14, f0 + 0.02, foot - 0.12], [a0 - 0.14, f0 - 0.03, foot + 0.02], [east + 0.02, f0 - 0.03, foot + 0.02], [east + 0.02, f0 + 0.02, foot + 0.02], [a0 - 0.14, f0 + 0.02, foot + 0.02]),
    prism([[a0, f0], [east, f0], [east, n], [a0, n]], foot - 0.11, foot - 0.06, BOARDS),
    ...nearOnly([
      { type: 'scoreLines', faces: [F, E, W].map(lap), dir: 'courses', pitch: 0.13, width: 0.022, out: 0.045, colour: '#8d8266' },
      bar(F, -0.06, L + 0.06, sill - 0.12, sill - 0.02, 0.06, SASH), bar(W, 0, D, sill - 0.12, sill - 0.02, 0.06, SASH), bar(F, -0.05, L + 0.05, y0 - 0.05, y0 + 0.06, 0.05, BOARDS), bar(W, 0, D, y0 - 0.05, y0 + 0.06, 0.05, BOARDS),
      bar(F, L - 0.14, L + 0.03, sill - 0.02, head, 0.05, SASH), bar(W, -0.03, 0.12, sill - 0.02, head, 0.05, SASH),
      ...lines(F, 0.2, mid - 0.12, thirds), ...lines(F, mid + 0.12, L - 0.28, thirds), ...lines(W, 0.28, D - 0.18, thirds), ...lines(E, 0.18, D - 0.23, thirds), ...casements.map((s) => bar(F, s - 0.016, s + 0.016, sill + 0.05, head - 0.15, 0.075, SASH, 0)),
    ]),
  ];
}
const west = (): RoofPart[] => {
  const N = side([HOUSE.back, HOUSE.n], [HOUSE.back, BACK.b]), S = side([BACK.a, BACK.b], [BACK.a, HOUSE.party]), F = N.F, s = N.s, D = BACK_DOOR, W = WEST_DOOR;
  const R = forward(F, -D.deep), l = s(D.b0), r = s(D.b1), p = s(W.b0), q = s(W.b1), lintel = 0.32, at = (y: number): [number, number, number][] => [R.at3(l, 0, y), R.at3(r, 0, y)].map((c) => [c[0], c[1], c[2]]);
  return [
    ...sash(F, s(-1.1), 0.98, HIGH, { arch: false, stone: SAND }),
    ...sash(S.F, S.s(3.05), 0.98, HIGH, { arch: false, stone: SAND }), ...sash(S.F, S.s(2.65), 0.98, LOW, { arch: false, stone: SAND }),
    course([[HOUSE.back, D.b0 - 0.02], [HOUSE.back, D.b1 + 0.02]], D.top, ROOF.wall, 0, BRICK, 'brick', MORTAR, { depth: D.deep + 0.02, closed: false }),
    bar(F, l - 0.42, r + 0.42, D.top, D.top + lintel, 0.03, SAND, -0.1), bar(R, l, r, D.leaf, D.top, 0.05, BOARDS), bar(R, l, r, 0, D.leaf, 0.02, '#5a463c'),
    { type: 'scoreLines', faces: [[...at(0.02), ...at(D.leaf - 0.02).reverse()]], dir: 'ribs', pitch: 0.1, width: 0.035, out: 0.03, colour: '#8f7a6a' }, { type: 'scoreLines', faces: [[...at(0.02), ...at(D.leaf - 0.02).reverse()]], dir: 'courses', pitch: 0.1, width: 0.035, out: 0.032, colour: '#8f7a6a' },
    ...nearOnly([[l + 0.2, l + 0.56, 0.75, 1.45], [l + 0.68, l + 1.04, 0.75, 1.45], [l + 0.2, l + 1.04, 1.6, 2.72]].flatMap(([s0, s1, y0, y1]) => [bar(R, s0!, s1!, y0!, y1!, 0.07, '#b9a986'), bar(R, s0! + 0.035, s1! - 0.035, y0! + 0.035, y1! - 0.035, 0.08, BOARDS)])),
    bar(F, p - 0.4, q + 0.4, W.top, W.top + lintel, 0.03, SAND), bar(F, p, q, 0, W.top, 0.02, BOARDS),
    { type: 'stripWindows', windows: [1.42, 0.86].map((y) => ({ left: F.at(p + 0.32, 0), right: F.at(q - 0.26, 0), y, height: 0.46 })), bar: 0.045, deep: 0.05, out: 0.03, glass: GLASS, colour: BOARDS },
    ...nearOnly([
      bar(F, p, p + 0.09, 0, W.top, 0.05, BOARDS), bar(F, q - 0.09, q, 0, W.top, 0.05, BOARDS), bar(F, p, q, W.top - 0.09, W.top, 0.05, BOARDS), bar(F, p + 0.1, q - 0.1, 0.02, 0.05, 0.035, LEAD), bar(F, p + 0.17, p + 0.23, 0.92, 1.2, 0.07, '#8f9294'),
      bar(F, p - 0.34, p - 0.1, 1.72, 2.02, 0.16, '#3c3a36'), bar(F, p - 0.32, p - 0.12, 1.74, 1.93, 0.18, '#a9a18c'), bar(F, p - 0.25, p - 0.15, 0.78, 0.9, 0.05, DARK),
    ]),
  ];
};
export const walls = (): RoofPart[] => [...bowFront(), ...frontDoor(), ...link(), ...north(), ...west(), ...cream()];
const cream = (): RoofPart[] => nearOnly([bar(side([HOUSE.front - 0.65, HOUSE.n], [HOUSE.back, HOUSE.n]).F, 0, HOUSE.front - 0.65 - HOUSE.back, ROOF.wall - 0.2, ROOF.wall, 0.04, CREAM)]);
