import type { RoofPart } from '../../appearance/profile.ts';
import { at3, bar, COLUMN, CONCRETE, fence, GLASS, GUTTER, HEDGE as HEDGE_GREEN, hull, IRON, LEAF, prism, range, RED, SASH, SHADE, shrub, SLATE, SOFFIT, SLATE_LINE, slab, slates, STONE, STONE_DARK, TREAD, WOOD, WOOD_DARK, YEW } from './founders-house-pieces.ts';
import { BOARD, HEDGE, HOUSE, MID, NORTH, NORTH_DOOR, PORCH, side, WALK, type AB } from './founders-house-plan.ts';
import { FRONT } from './founders-house-walls.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, ringStones } from './stonework.ts';

const { half, pier, floor, tread, risers, cheek, cheekA, a: FACE } = PORCH, up = floor / risers;
type P = readonly [a: number, b: number, y: number];
const paving = (a0: number, b0: number, a1: number, b1: number, top: number, colour: string, rim = 0.3): RoofPart => hull(colour, ...[[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]): P => [a!, b!, -0.05]), ...[[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]): P => [a!, b!, 0.02]), ...[[a0 + rim, b0 + rim], [a1 - rim, b0 + rim], [a1 - rim, b1 - rim], [a0 + rim, b1 - rim]].map(([a, b]): P => [a!, b!, top]));

function porch(): RoofPart[] {
  const { F, s } = FRONT, m = s(MID), b0 = MID - 2.65, b1 = MID + 2.65, wall = HOUSE.a0, lip = wall - 1.62, y0 = 4.02, y1 = 5.12, cols = [-1, 1].flatMap((k) => [k * (half + 0.24), k * (half + 0.95)]).map((d) => MID + d), A = FACE + 0.32;
  const ring = (b: number, r: number, n = 6): AB[] => range(n).map((i): AB => [A + r * Math.cos(((i + 0.5) * 2 * Math.PI) / n), b + r * Math.sin(((i + 0.5) * 2 * Math.PI) / n)]);
  return [
    hull(SLATE, [wall + 0.02, b0, y1], [wall + 0.02, b1, y1], [lip, b0, y0], [lip, b1, y0], [wall + 0.02, b0, y1 - 0.16], [wall + 0.02, b1, y1 - 0.16], [lip, b0, y0 - 0.1], [lip, b1, y0 - 0.1]),
    slates([[[wall, b0, y1], [wall, b1, y1], [lip, b1, y0], [lip, b0, y0]]], 0.15, SLATE_LINE, { width: 0.022 }), hull(GUTTER, [lip, b0 - 0.05, y0 - 0.1], [lip, b1 + 0.05, y0 - 0.1], [lip - 0.12, b0 - 0.05, y0 - 0.08], [lip - 0.12, b1 + 0.05, y0 - 0.08], [lip, b0 - 0.05, y0 + 0.03], [lip, b1 + 0.05, y0 + 0.03], [lip - 0.12, b0 - 0.05, y0 + 0.03], [lip - 0.12, b1 + 0.05, y0 + 0.03]),
    hull(SOFFIT, [wall, b0 + 0.25, 3.98], [wall, b1 - 0.25, 3.98], [lip + 0.06, b0 + 0.06, 3.9], [lip + 0.06, b1 - 0.06, 3.9], [wall, b0 + 0.25, 4.04], [wall, b1 - 0.25, 4.04], [lip + 0.06, b0 + 0.06, 3.95], [lip + 0.06, b1 - 0.06, 3.95]), slab(A - 0.13, cols[1]! - 0.3, A + 0.13, cols[3]! + 0.3, 3.7, 3.92, COLUMN),
    ...[b0 + 0.25, b1 - 0.31].map((b) => hull(SASH, ...[b, b + 0.06].flatMap((v): P[] => [[wall, v, 3.95], [wall, v, 4.9], [lip + 0.2, v, 3.95], [lip + 0.2, v, 4.02]]))),
    ...cols.map((b) => prism(ring(b, 0.145), 1.9, 3.72, COLUMN)), ...nearOnly(cols.flatMap((b) => [prism(ring(b, 0.2), 1.9, 2.02, COLUMN), prism(ring(b, 0.17), 2.02, 2.08, WOOD_DARK), prism(ring(b, 0.17), 3.4, 3.46, WOOD_DARK), slab(A - 0.21, b - 0.21, A + 0.21, b + 0.21, 3.56, 3.7, COLUMN), prism(ring(b, 0.2), 3.46, 3.56, COLUMN)])),
    ...nearOnly(range(13).map((i) => slab(lip + 0.02, b0 + 0.2 + i * 0.4, lip + 0.3, b0 + 0.28 + i * 0.4, 3.82, 3.92, SASH))),
    ...[-1, 1].flatMap((k) => { const [p, q] = [MID + k * half, MID + k * (half + pier)].sort((x, y) => x - y) as [number, number]; return [slab(FACE - 0.08, p - (k > 0 ? 0.04 : 0.1), wall, q + (k > 0 ? 0.1 : 0.04), 1.75, 1.9, STONE), ...nearOnly([slab(FACE - 0.05, p - 0.03, wall, q + 0.03, 1.38, 1.5, RED), slab(FACE - 0.07, p - 0.03, wall, q + 0.03, 1.04, 1.16, RED)])]; }),
    ...nearOnly([F.solid(archOutline(m, floor - 0.05, 2.16, 2.78, 0.95, 10), -0.05, 0.05, WOOD_DARK), ...ringStones(F, m, 2.16, 2.78, RED, { deep: 0.24, out: 0.08, k: 10, rise: 0.95 }), ...[-1, 1].map((k) => bar(F, m + k * 1.2 - 0.12, m + k * 1.2 + 0.12, floor, 2.78, 0.08, RED))]),
    bar(F, m - 0.5, m + 0.5, floor, floor + 2.1, 0.1, WOOD), ...[-1, 1].map((k) => bar(F, m + k * 0.8 - 0.23, m + k * 0.8 + 0.23, floor, floor + 2.1, 0.09, WOOD)),
    { ...bar(F, m - 0.33, m + 0.33, floor + 1.02, floor + 1.92, 0.12, WOOD), glass: GLASS, bands: [{ from: F.at3(m - 0.31, 0.12, floor + 1.47), to: F.at3(m + 0.31, 0.12, floor + 1.47), width: 0.86 }] },
    ...[-1, 1].map((k): RoofPart => ({ ...bar(F, m + k * 0.8 - 0.14, m + k * 0.8 + 0.14, floor + 1.02, floor + 1.92, 0.11, WOOD), glass: GLASS, bands: [{ from: F.at3(m + k * 0.8 - 0.12, 0.11, floor + 1.47), to: F.at3(m + k * 0.8 + 0.12, 0.11, floor + 1.47), width: 0.86 }] })),
    ...nearOnly([...[-0.24, 0.24].map((d) => bar(F, m + d - 0.18, m + d + 0.18, floor + 0.2, floor + 0.82, 0.125, WOOD_DARK)), ...[-1, 1].map((k) => bar(F, m + k * 0.8 - 0.14, m + k * 0.8 + 0.14, floor + 0.2, floor + 0.82, 0.115, WOOD_DARK)), bar(F, m + 0.38, m + 0.43, floor + 0.95, floor + 1.15, 0.17, '#b08d4a'), bar(F, m - 0.24, m + 0.22, floor + 1.6, floor + 1.86, 0.18, '#d8d6cf'),
      bar(F, m - 0.78, m + 0.78, floor + 2.1, floor + 2.2, 0.1, WOOD), bar(F, m - 0.06, m + 0.06, 3.25, 3.6, 0.12, '#b8a878'), bar(F, m - 1.78, m - 1.58, 2.78, 3.06, 0.075, SASH), bar(F, m - 1.7, m - 1.66, 2.83, 3.01, 0.09, SHADE)]),
  ];
}
function steps(): RoofPart[] {
  const l = MID - half, r = MID + half, foot = FACE - tread * (risers - 1), rail = (b: number): RoofPart[] => fence([[FACE + 0.15, b, floor], [FACE - 0.05, b, floor], [foot + 0.12, b, up * 0.9]], 0.92, IRON, { pitch: 9, foot: 0.5, posts: true, rail: 0.05 });
  return [
    slab(FACE, l, HOUSE.a0, r, floor - 0.12, floor, TREAD), slab(FACE + 0.02, l, FACE + 0.1, r, 0, floor - 0.12, TREAD),
    ...range(risers - 1).map((i): RoofPart => { const a = FACE - tread * (i + 1), y = floor - up * (i + 1), [p, q] = a < cheekA + 0.05 ? [l - 0.2, r + 0.2] : [l, r]; return { type: 'block', outline: [[a, p], [a + tread + 0.14, p], [a + tread + 0.14, q], [a, q]].map(([u, v]) => { const c = at3(u!, v!, 0); return [c[0], c[2]] as const; }), y: 0, height: y, colour: TREAD }; }),
    ...nearOnly(range(risers).map((i) => slab(FACE - tread * i - 0.03, l, FACE - tread * i + 0.04, r, floor - up * i - 0.05, floor - up * i + 0.012, '#7d5140'))),
    ...[l + 0.12, r - 0.12].flatMap(rail),
    ...[-1, 1].flatMap((k) => { const c = MID + k * (half + cheek / 2), a = cheekA + 0.36; return [slab(cheekA - 0.05, c - cheek / 2 - 0.04, FACE - 0.02, c + cheek / 2 + 0.04, floor - 0.1, floor, STONE_DARK),
      ...nearOnly([hull('#a5583a', ...range(8).flatMap((i): P[] => { const q = (i * Math.PI) / 4; return [[a + 0.13 * Math.cos(q), c + 0.13 * Math.sin(q), floor], [a + 0.2 * Math.cos(q), c + 0.2 * Math.sin(q), floor + 0.34]]; })), shrubAt(a, c, floor + 0.3, 0.27, 0.36, LEAF), ...range(5).map((i) => shrubAt(a + 0.17 * Math.cos(i * 1.26), c + 0.17 * Math.sin(i * 1.26), floor + 0.5, 0.07, 0.12, '#b77a94'))])]; }),
  ];
}
const shrubAt = (a: number, b: number, y: number, r: number, h: number, colour: string): RoofPart => hull(colour, ...range(6).flatMap((i): P[] => { const q = (i * Math.PI) / 3; return [[a + r * 0.6 * Math.cos(q), b + r * 0.6 * Math.sin(q), y], [a + r * Math.cos(q), b + r * Math.sin(q), y + h * 0.5], [a + r * 0.5 * Math.cos(q), b + r * 0.5 * Math.sin(q), y + h]]; }));

function lawn(): RoofPart[] {
  const D = NORTH_DOOR, H = HEDGE, n = 3, at = H.a0, l = (H.a1 - H.a0) / n;
  const board = side([BOARD.a, BOARD.b - 0.5], [BOARD.a, BOARD.b + 0.5]).F, blue = '#2f62b0', green = [YEW, LEAF, '#475a36'];
  const low: [number, number, number, number, number][] = [
    [5.35, 4.7, 0.7, 0.75, 0.75], [5.3, 3.2, 0.7, 0.85, 0.85], [5.3, 1.5, 0.65, 0.9, 0.8], [5.4, -1.6, 0.7, 0.55, 0.6], [5.45, -4.2, 0.8, 0.95, 0.85], [5.5, -5.7, 0.85, 0.95, 0.95], [5.45, -7.2, 0.8, 0.85, 0.85],
    [4.2, -12.95, 0.75, 0.65, 1.1], [2.8, -12.9, 0.7, 0.62, 1.05], [-3.55, -10.7, 0.5, 0.95, 0.9], [-5.85, -7.9, 0.7, 1.15, 1.25], [-5.8, -5.9, 0.62, 0.75, 0.95], [-5.95, 0.45, 0.6, 0.6, 0.9], [-5.5, 8.4, 0.6, 0.75, 0.75], [-5.45, 10, 0.55, 0.75, 0.7], [6.2, 12.3, 0.85, 0.85, 1.05],
  ];
  const clump = (a: number, b: number, ra: number, rb: number, h: number, i: number): RoofPart[] => [shrub(a, b, ra * 0.92, rb * 0.8, h, green[i % 3]!, (i % 4) * 0.2), shrub(a - ra * 0.2, b - rb * 0.42, ra * 0.72, rb * 0.6, h * (0.72 + (i % 3) * 0.07), green[(i + 1) % 3]!, 0.3), shrub(a + ra * 0.15, b + rb * 0.45, ra * 0.7, rb * 0.55, h * (0.86 - (i % 2) * 0.16), green[(i + 2) % 3]!, 0.6)];
  return [
    slab(D.a - 0.72, NORTH.b0 - 0.85, D.a + 0.72, NORTH.b0 + 0.05, 0, D.floor, CONCRETE),
    paving(WALK.a0, MID - WALK.half, WALK.a1, MID + WALK.half, 0.12, CONCRETE),
    ...nearOnly(low.slice(0, 7).concat(low.slice(9, 10), low.slice(11)).flatMap(([a, b, ra, rb, h], i) => clump(a, b, ra, rb, h, i))), ...nearOnly(low.slice(7, 9).map(([a, b, ra, rb, h]) => shrub(a, b, ra, rb, h, YEW))), ...low.slice(10, 11).map(([a, b, ra, rb, h]) => shrub(a, b, ra, rb, h, YEW)),
    ...range(n).map((i): RoofPart => { const [p, q, h] = [at + i * l, at + (i + 1) * l + 0.05, H.top + ((i * 3) % 4) * 0.025]; return hull(i % 2 ? HEDGE_GREEN : '#415532', ...[[p, H.b0], [q, H.b0], [q, H.b1], [p, H.b1]].flatMap(([a, b]): P[] => [[a!, b!, 0], [a!, b!, h * 0.8]]), ...[[p + 0.02, H.b0 + 0.13], [q - 0.02, H.b0 + 0.13], [q - 0.02, H.b1 - 0.13], [p + 0.02, H.b1 - 0.13]].map(([a, b]): P => [a!, b!, h])); }),
    ...nearOnly(range(34).map((i) => shrubAt(at + 0.25 + i * 0.32, (H.b0 + H.b1) / 2 + (((i * 7) % 5) - 2) * 0.1, H.top - 0.12, 0.2, 0.2 + (i % 3) * 0.03, i % 2 ? HEDGE_GREEN : '#51663b'))),
    paving(BOARD.a - 0.72, BOARD.b - 0.78, BOARD.a + 0.72, BOARD.b + 0.78, 0.13, CONCRETE, 0.15), ...[-0.36, 0.36].map((d) => prism([[BOARD.a - 0.05, BOARD.b + d - 0.05], [BOARD.a + 0.05, BOARD.b + d - 0.05], [BOARD.a + 0.05, BOARD.b + d + 0.05], [BOARD.a - 0.05, BOARD.b + d + 0.05]], 0, 0.95, '#3a4644')),
    prism([[BOARD.a - 0.07, BOARD.b - 0.52], [BOARD.a + 0.07, BOARD.b - 0.52], [BOARD.a + 0.07, BOARD.b + 0.52], [BOARD.a - 0.07, BOARD.b + 0.52]], 0.9, 2.12, '#c6c9c8'),
    ...nearOnly([...lettering(board, 0.1, 1.9, 0.14, 'FH', blue, { bold: 0.24, t: 0.02, deep: 0.08 }), ...lettering(board, 0.06, 2.13, 0.26, 'M', blue, { bold: 0.26, t: -0.06, deep: 0.12 }), bar(board, 0.1, 0.72, 1.74, 1.8, 0.078, '#4a4f55'), ...[0, 1, 2, 3].map((i) => bar(board, 0.1, 0.44 + ((i * 3) % 4) * 0.05, 1.5 - i * 0.07, 1.525 - i * 0.07, 0.078, blue)), bar(board, 0.1, 0.9, 1.63, 1.642, 0.078, blue), bar(board, 0.1, 0.45, 1, 1.03, 0.078, '#4a4f55')]),
  ];
}
export const grounds = (): RoofPart[] => [...porch(), ...steps(), ...lawn()];
