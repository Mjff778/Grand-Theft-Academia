import type { RoofPart } from '../../appearance/profile.ts';
import {
  ab, BACK_BOW, BAY, BAY_TOP, BETWEEN, BIG, BOW, bow, backBow, EAST, FLAT, GARDEN_BAY, LIB_TOP, LIBRARY, LOW, NARROW, NORTH, NORTH_BOW, ORIEL, ORIEL_TOP, PORCH, SECOND, side, SMALL, THIRD, TIMBER, WALL, WING, type AB, type Side,
} from './falconer-hall-plan.ts';
import { bar, BASE, brick, BRICK, BRICKWORK, COPPER, course, CURTAIN, DECK, forward, grille, nearBand, DARK, FRONT, GRAVEL, OAK, pipe, prism, range, SASHES, SHADE, slab, STONE, SLATE, DOOR, WORN, LEAD, type Win } from './falconer-hall-pieces.ts';
import { nearOnly } from './near-only.ts';

const wall = (l: AB, r: AB): Side => side(l, r);
const win = (W: Side, p: number, q: number, y0: number, y1: number, o?: Win): void => { const s = [W.s(p), W.s(q)].sort((m, n) => m - n) as [number, number]; SASHES.add(W.F, s[0], s[1], y0, y1, o); };
const winF = (W: Side, p: number, q: number, y0: number, y1: number, o?: Win): void => { const s = [W.s(p), W.s(q)].sort((m, n) => m - n) as [number, number]; FRONT.add(W.F, s[0], s[1], y0, y1, o); };
const middles = (path: readonly AB[]): AB[] => path.slice(1).map((q, i): AB => [(q[0] + path[i]![0]) / 2, (q[1] + path[i]![1]) / 2]);
export const STONE_FACES: readonly AB[] = [...middles(backBow()), ...middles(ORIEL), ...middles(BAY), ...middles(GARDEN_BAY)], FRONT_FACES: readonly AB[] = [...middles(bow()), ...middles(NORTH_BOW)];

function bays(path: readonly AB[], bands: readonly (readonly [y0: number, y1: number, transom?: number])[], top: number, foot: number, o: { rim?: boolean; lights?: readonly number[]; edge?: number; belt?: number; ac?: readonly [face: number, light: number, band: number]; low?: boolean; glass?: string; front?: boolean; over?: readonly [number, number]; sash?: boolean } = {}): RoofPart[] {
  const J = o.front ? FRONT : SASHES, { stone: STONE, worn: WORN } = J.tone;
  const out: RoofPart[] = [], levels = [foot, ...bands.flatMap(([y0, y1]) => [y0 - 0.17, y1 + 0.2]), top], edge = o.edge ?? 0.2;
  for (let i = 0; i < levels.length; i += 2) if (levels[i + 1]! - levels[i]! > 0.05) out.push(course(path, levels[i]!, levels[i + 1]!, 0.05, BRICK, { ...BRICKWORK, depth: 0.4 }));
  bands.forEach(([y0, y1, transom], k) => {
    out.push(...nearBand(path, y0 - 0.2, y0 - 0.02, 0.13, WORN), ...nearBand(path, y1 + 0.02, y1 + 0.2, 0.09, STONE), ...nearBand(path, y1 + 0.18, y1 + 0.26, 0.15, WORN));
    path.slice(1).forEach((q, i) => {
      const F = side(path[i]!, q).F, n = o.lights?.[i] ?? 2, l = F.length;
      J.add(F, edge, l - edge, y0, y1, { n, gap: 0.1, stone: 'none', under: o.sash ? [1, 1] : [2, 4], ...(o.sash ? { rail: (y0 + y1) / 2 } : {}), ...(o.low ? { low: true } : {}), ...(transom ? { transom, over: o.over ?? [2, 3], under: [1, 1] } : {}), ...(o.glass ? { glass: o.glass } : {}), ...(o.ac && o.ac[0] === i && o.ac[2] === k ? { ac: o.ac[1] } : {}) });
      out.push(...nearOnly([bar(F, -0.02, edge, y0, y1, 0.08, STONE, 0), bar(F, l - edge, l + 0.02, y0, y1, 0.08, STONE, 0)]));
    });
  });
  if (o.belt) out.push(...nearBand(path, o.belt, o.belt + 0.07, 0.14, COPPER));
  if (o.rim !== false) out.push(course(path, top, top + 0.06, 0.13, COPPER, { depth: 0.46 }));
  return out;
}
const poly = (path: readonly AB[], y0: number, y1: number, c: string): RoofPart => prism(path, y0, y1, c);

function east(): RoofPart[] {
  const E = wall([EAST, BIG.b0], [EAST, NORTH]), G = wall([BIG.a, BIG.b1], [BIG.a, BIG.b0]), N = wall([NARROW.a, NARROW.b], [NARROW.a, BIG.b1]), over = wall([EAST, SMALL.b1], [EAST, SMALL.b0]);
  winF(G, 6.3, 4.12, 9.35, 10.3, { n: 3, under: [2, 4], ac: 2, gap: 0.13 });
  winF(G, 7.25, 5.85, 5.4, 7.3, { n: 2, transom: 6.6, over: [2, 3] }); winF(G, 4.55, 3.15, 5.4, 7.3, { n: 2, transom: 6.6, over: [2, 3] });
  winF(N, 9.52, 8.72, 5.5, 6.62, { n: 2, under: [2, 3], gap: 0.12 }); winF(N, 9.52, 8.72, 2.25, 3.3, { n: 2, under: [2, 3], gap: 0.12 });
  winF(E, 0.95, -1.85, 5.42, 6.85, { n: 4, gap: 0.13, under: [3, 4], ac: 3, stone: 'sill', post: SHADE }); winF(E, 1, -1.9, 1.5, 3.55, { n: 4, gap: 0.14, transom: 2.75, over: [2, 3], ac: 1 });
  winF(over, -3.85, -5.02, 6.42, 7.35, { n: 2, gap: 0.14, under: [3, 3] }); winF(over, -3.85, -5.0, 9.3, 10.2, { n: 2, gap: 0.14, under: [3, 3] });
  winF(E, -6.75, -7.7, 5.12, 6.95, { n: 2, gap: 0.12, transom: 6.28, over: [2, 3], stone: 'sill', post: SHADE, ac: 0 }); winF(E, -9.6, -10.55, 5.12, 6.95, { n: 2, gap: 0.12, transom: 6.28, over: [2, 3], stone: 'sill', post: SHADE, ac: 0 });
  return [
    ...bays(bow(), [[1.6, 3.95, 3.2]], BOW.top, 0, { lights: [2, 2, 2, 2, 2], front: true, over: [3, 3] }), poly(bow(-0.1), BOW.top, BOW.top + 0.04, COPPER),
    ...bays(NORTH_BOW, [[1.55, 3.6, 2.8]], 4.55, 0, { lights: [1, 2, 2, 1], edge: 0.13, ac: [2, 1, 0], front: true }), poly(NORTH_BOW, 4.55, 4.6, COPPER),
    ...grille(E.F, E.s(0.9), E.s(0), 0.1, 0.55, '#3a3d3f'), ...grille(E.F, E.s(-0.8), E.s(-1.72), 0.1, 0.55, '#3a3d3f'), ...grille(E.F, E.s(-11.5), E.s(-12.2), 0.1, 0.5, '#3a3d3f'),
    ...nearOnly([bar(E.F, E.s(BIG.b0), E.s(-2.6), 0.78, 0.9, 0.05, SHADE)]),
    ...pipe(E.F, 0.3, 0, WALL - 0.1), ...pipe(E.F, E.s(-6.3), 4.6, WALL - 0.1), ...pipe(E.F, E.s(-12.5), 0, WALL - 0.1),
  ];
}

function north(): RoofPart[] {
  const N = wall([EAST, NORTH], [LOW.a2, NORTH]), C = wall([-1.35, NORTH], [LOW.a1, NORTH]);
  for (const [a, w] of [[12.1, 0.75], [7.2, 0.8], [2.6, 0.95], [0.4, 0.95]] as const) { win(N, a, a - w, 5.45, 6.8, { n: 2, gap: 0.1, stone: 'lintel', under: [2, 4] }); win(N, a, a - w, 1.7, 3.5, { n: 2, gap: 0.1, stone: 'lintel', under: [2, 5] }); }
  win({ ...N, F: forward(N.F, 0.12) }, 6, 4.75, 7.8, 8.6, { n: 3, gap: 0.08, stone: 'none', under: [2, 2] }); win(N, 5.9, 4.8, 3.9, 6, { n: 2, gap: 0.12, transom: 5.2, stone: 'lintel', under: [2, 4], over: [2, 2] });
  for (const a of [-2.4, -5.2, -7.9]) win(C, a, a - 1.05, 1.7, 3.6, { n: 2, gap: 0.09, stone: 'lintel', transom: 2.95, over: [2, 2], under: [2, 3] });
  return [...grille(N.F, N.s(1.9), N.s(0.9), 0.1, 0.62), ...pipe(N.F, N.s(-0.4), 0, WALL - 0.1)];
}

function west(): RoofPart[] {
  const L = wall([LOW.a0, LOW.b0], [LOW.a0, TIMBER.b0]), K = wall([LOW.a1, LOW.b0], [LOW.a0, LOW.b0]), I = wall([LOW.a1, NORTH], [LOW.a1, LOW.b0]), T = wall([TIMBER.a, TIMBER.b0], [TIMBER.a, TIMBER.b1]);
  const D = wall([WING.a0, TIMBER.b1], [WING.a0, 6.3]), W = wall([WING.a0, 9.7], [WING.a0, WING.b1]), up = wall([LOW.a2, NORTH], [LOW.a2, -5.3]), O = wall(ORIEL[1]!, ORIEL[2]!);
  const old = { stone: 'lintel', thin: true, slight: true, transom: 2.85, over: [2, 2], under: [2, 3], gap: 0.05, n: 2, post: SASHES.tone.sash } as const;
  win(L, -7.98, -6.98, 1.73, 3.5, old); win(L, -6.12, -5.12, 1.73, 3.5, old); win(K, -12.5, -13.42, 1.73, 3.5, old); win(K, -14.05, -14.98, 1.73, 3.5, old);
  win(I, -12.1, -11.2, 1.73, 3.5, { ...old, stone: 'none' }); win(I, -10.87, -9.97, 1.73, 3.5, { ...old, stone: 'none' });
  win(T, -3, -0.1, 1.85, 3.65, { n: 3, gap: 0.17, rail: 2.75, stone: 'lintel', thin: true, slight: true, post: STONE, under: [2, 4] });
  win(D, 1.2, 2.4, 4.3, 5.55, { n: 2, gap: 0.1, stone: 'sill', thin: true, slight: true, rail: 4.92, under: [1, 1] });
  win(W, 11, 12.2, 5.5, 6.9, { n: 2, gap: 0.12, stone: 'quoins', under: [2, 4] }); win(W, 11, 12.2, 1.6, 3.5, { n: 2, gap: 0.12, stone: 'quoins', transom: 2.8, over: [2, 2], under: [1, 1] });
  win(up, -9.88, -8.83, 8.95, 9.98, { n: 2, gap: 0.08, under: [2, 3], stone: 'ears', slight: true, ac: 1 });
  const rim: AB[] = [[-1.1, NORTH], [LOW.a1, NORTH], [LOW.a1, LOW.b0], [LOW.a0, LOW.b0], [LOW.a0, TIMBER.b0]], y = FLAT - 0.42;
  return [
    course(rim, y, FLAT, 0, BRICK, { ...BRICKWORK, depth: 0.32 }), course(rim, FLAT, FLAT + 0.1, 0.06, WORN, { depth: 0.42 }), slab(-9.7, NORTH + 0.2, LOW.a2, -3.4, 2.7, 4.74, GRAVEL), slab(LOW.a0 + 0.25, LOW.b0 + 0.2, -9.6, -3.8, 2.7, 4.74, GRAVEL),
    ...nearBand(rim, 3.94, 4.1, 0.09, STONE), ...nearBand(rim, 4.08, 4.14, 0.12, WORN), ...nearBand(rim, 3.7, 3.94, 0.02, SHADE),
    course(rim, 0, 0.3, 0.05, BASE),
    ...grille(L.F, L.s(-8.05), L.s(-7), 0.12, 0.82), ...grille(L.F, L.s(-6.25), L.s(-5.25), 0.12, 0.82), ...[[-11, -11.85], [-12.52, -13.42], [-14.05, -15]].flatMap(([p, q]) => grille(K.F, K.s(p!), K.s(q!), 0.12, 0.82)), ...[[0.88, 1.45], [1.75, 2.32], [2.62, 3.19]].flatMap(([p, q]) => grille(T.F, p!, q!, 0.12, 0.9)),
    ...nearOnly([bar(T.F, 0.66, 0.86, 0.05, 1.15, 0.04, BASE), bar(T.F, 1.47, 1.73, 0.05, 1.15, 0.04, BASE), bar(T.F, 2.34, 2.6, 0.05, 1.15, 0.04, BASE), bar(T.F, 3.21, 3.4, 0.05, 1.15, 0.04, BASE), bar(T.F, 0.66, 3.4, 0.92, 1.15, 0.05, BASE),
      bar(K.F, 0.1, 0.62, 0.62, 1.3, 0.2, LEAD), bar(K.F, 0.4, 0.47, 0, 0.62, 0.08, LEAD), bar(K.F, K.s(-12.6), K.s(-13.3), 0.04, 0.5, 0.42, '#b9bab6', 0.17),
      bar(I.F, I.s(-11.2), I.s(-10.87), 1.7, 3.5, 0.12, STONE), bar(I.F, I.s(-12.19), I.s(-12.1), 1.7, 3.5, 0.08, STONE), bar(I.F, I.s(-9.97), I.s(-9.88), 1.7, 3.5, 0.08, STONE), bar(I.F, I.s(-12.24), I.s(-9.84), 3.5, 3.7, 0.12, STONE)]),
    ...nearBand([[-1.1, NORTH], [LOW.a1, NORTH], [LOW.a1, LOW.b0]], 1.55, 1.7, 0.11, WORN),
    ...bays(ORIEL, [[1.55, 3.7], [5.7, 7.75]], ORIEL_TOP, 0, { lights: [1, 1, 1], edge: 0.26, belt: 4.5, ac: [0, 0, 1], low: true, sash: true }), poly(ORIEL, ORIEL_TOP, ORIEL_TOP + 0.05, COPPER),
    ...grille(O.F, 0.3, 1.4, 0.12, 0.72), ...nearOnly([bar(O.F, 0, O.F.length, 0.74, 0.98, 0.12, BASE)]),
    ...nearOnly(range(6).map((i) => bar(D.F, D.F.length - 0.5 - (i % 2) * 0.14, D.F.length - 0.3, 0.55 + i * 0.52, 0.85 + i * 0.52, 0.06, STONE))),
    ...hood(D),
    ...pipe(W.F, W.s(13.4), 0, WALL - 0.1), ...pipe(D.F, D.s(6.05), 0.4, WALL - 0.1),
  ];
}
function hood(D: Side): RoofPart[] {
  const F = D.F, s = D.s(2.28), half = 1.08, foot = 2.12, peak = 3.12, deep = 1.0;
  return [
    F.solid([[s - 0.48, 0.12], [s + 0.48, 0.12], [s + 0.48, 2.15], [s - 0.48, 2.15]], -0.02, 0.05, '#cdd0c0'), ...nearOnly([bar(F, s - 0.32, s + 0.32, 1.05, 1.98, 0.065, '#5d6f78'), bar(F, s + 0.3, s + 0.36, 0.95, 1.2, 0.12, '#55585a')]),
    ...[-1, 1].map((k) => F.solid([[s, peak], [s + k * half, foot], [s + k * half, foot - 0.12], [s, peak - 0.13]], 0, deep, SLATE)),
    F.solid([[s - half + 0.1, foot], [s + half - 0.1, foot], [s, peak - 0.14]], 0, 0.86, '#cfc8b8'), ...nearOnly([-1, 1].flatMap((k) => [F.solid([[s, peak - 0.02], [s + k * half, foot - 0.02], [s + k * half, foot - 0.2], [s, peak - 0.24]], deep, deep + 0.05, '#5a453a'), F.solid([[s + k * 0.86, 1.35], [s + k * 0.94, 1.35], [s + k * 0.94, foot], [s + k * 0.86, foot]], 0, 0.1, OAK)])),
    ...nearOnly([-1, 1].map((k) => { const p = (t: number, y: number, d: number) => F.at3(s + k * 0.9 + d, t, y); return { type: 'crystal', colour: OAK, corners: [-0.04, 0.04].flatMap((d) => [p(0.02, 1.4, d), p(0.1, 1.4, d), p(0.9, foot, d), p(0.82, foot, d)]) } as RoofPart; })),
  ];
}

function south(): RoofPart[] {
  const S = wall([WING.a0, WING.b1], [WING.a1, WING.b1]), H = wall([SECOND.a0, SECOND.b], [SECOND.a1, SECOND.b]), Q = wall([WING.a1, WING.b1], [WING.a1, 11.2]);
  win(H, -4.9, -2.3, 5.3, 6.8, { n: 4, gap: 0.12, post: '#6d4738', stone: 'none', under: [2, 4] }); win(Q, 13.1, 12, 5.5, 6.8, { n: 2, gap: 0.1, stone: 'lintel', under: [2, 4] }); win(Q, 13.1, 12, 1.7, 3.5, { n: 2, gap: 0.1, stone: 'lintel', under: [2, 4] });
  const M = wall([SECOND.a1, BETWEEN], [THIRD.a0, BETWEEN]); win(M, 0.2, 1.5, 5.5, 6.8, { n: 2, gap: 0.1, stone: 'lintel', under: [2, 4] });
  return [
    ...bays(backBow(), [[1.55, 3.75, 3], [5.45, 6.95]], BACK_BOW.top, 0, { lights: [1, 2, 2, 2, 1], edge: 0.17, belt: 4.5 }), poly(backBow(-0.1), BACK_BOW.top, BACK_BOW.top + 0.04, COPPER),
    ...bays(GARDEN_BAY, [[1.5, 3.5, 2.8]], 4.1, 0, { lights: [1, 3, 1], edge: 0.14 }), poly(GARDEN_BAY, 4.1, 4.16, COPPER),
    ...bays(BAY, [[5.65, 7.2, 6.65]], BAY_TOP, LIB_TOP, { lights: [1, 3, 1], edge: 0.2 }), poly(BAY, BAY_TOP, BAY_TOP + 0.05, COPPER),
    ...grille(S.F, 0.25, 0.85, 0.15, 0.7), ...library(),
  ];
}
function library(): RoofPart[] {
  const out = [...LIBRARY].reverse(), bulge = wall([10.6, 14.88], [10.6, 12.95]), y = LIB_TOP;
  const jamb = 0.22, { stone: STONE, worn: WORN } = DARK.tone, all: RoofPart[] = [course(out, y - 0.42, y, 0, BRICK, { ...BRICKWORK, depth: 0.4 }), course(out, y, y + 0.09, 0.07, '#6f6b64', { depth: 0.52 }), course(out, y - 0.62, y - 0.48, 0.08, WORN), slab(7, 13.4, 8.1, 14.1, y - 0.42, y + 0.15, LEAD),
    { type: 'block', outline: [...LIBRARY.map(([a, b]) => ab(4.5 + (a - 4.5) * 0.95, 14 + (b - 14) * 0.94)), ab(-1.35, 8.9), ab(9.3, 8.9)], y: y - 2.4, height: 2.04, colour: DECK }];
  const cantS = wall([10.05, 16.42], [10.6, 14.88]), cantN = wall([10.6, 12.95], [10.05, 11.4]);
  const open = (S: Side, s0: number, s1: number, leaves: number): void => {
    const F = S.F, y0 = 0.32, y1 = 3.5, tr = 2.86;
    DARK.add(F, s0, s1, y0, y1, { n: leaves, gap: 0.04, transom: tr, over: [1, 1], under: [1, 1], stone: 'none', glass: CURTAIN });
    all.push(...nearOnly([bar(F, s0, s1, tr - 0.07, tr + 0.07, 0.15, STONE), bar(F, s0 - jamb, s0, 0.02, y1, 0.08, STONE), bar(F, s1, s1 + jamb, 0.02, y1, 0.08, STONE), bar(F, s0 - jamb - 0.04, s1 + jamb + 0.04, y1, y1 + 0.22, 0.1, STONE), bar(F, s0 - jamb - 0.08, s1 + jamb + 0.08, y1 + 0.2, y1 + 0.28, 0.16, WORN), bar(F, s0, s1, 0.24, 0.34, 0.14, WORN)]));
  };
  open(bulge, 0.34, bulge.F.length - 0.34, 2); open(cantS, 0.42, cantS.F.length - 0.34, 1); open(cantN, 0.34, cantN.F.length - 0.42, 1);
  const toothed = (F: Side['F'], s: number, k: number): RoofPart[] => range(4).map((i) => { const [p, q] = [s, s + k * 0.16].sort((m, n) => m - n) as [number, number]; return bar(F, p, q, 0.55 + i * 0.86, 1 + i * 0.86, 0.07, STONE); });
  all.push(...nearOnly([...toothed(cantS.F, 0.2, -1), ...toothed(cantN.F, cantN.F.length - 0.2, 1)]));
  for (const [l, r, n] of [[[3.5, 18.6], [5.7, 18.6], 3], [[2.15, 17.9], [3.5, 18.6], 2], [[5.7, 18.6], [7.05, 17.9], 2], [[7.05, 17.9], [10.05, 17.9], 3], [[-0.85, 17.9], [2.15, 17.9], 3]] as const) { const F = wall(l, r).F, m = n === 3 && F.length > 2.5 ? 0.65 : 0.25; SASHES.add(F, m, F.length - m, 1.3, 3.5, { n, gap: 0.12, transom: 2.86, over: [2, 2], under: [1, 1], stone: F.length > 2.5 ? 'quoins' : 'lintel', thin: true, glass: CURTAIN }); }
  return all;
}

export function porch(): RoofPart[] {
  const S = wall([EAST, PORCH.b + 1.62], [EAST, PORCH.b - 1.62]), F = S.F, c = 1.62, r = PORCH.half, front = PORCH.front - EAST, back = PORCH.door - EAST + 0.07, spring = 2.72, top = PORCH.over, foot = 0.1;
  const arc = (k: number, n = 8, q: number = r): [number, number] => [c - q * Math.cos((Math.PI * k) / n), spring + q * Math.sin((Math.PI * k) / n)];
  const vault = (t0: number, t1: number, colour: string): RoofPart[] => range(8).map((k) => { const [p, q] = [arc(k), arc(k + 1)]; return F.solid([p, q, [q[0], top], [p[0], top]], t0, t1, colour); });
  const { stone: STONE, worn: WORN } = FRONT.tone, SOOT = '#655c50', carve = '#5f564b', PALE = '#9c856a', blob = (s: number, y0: number, rad: number, t0: number, t1: number, sy = 1): RoofPart => F.solid(range(8).map((i) => [s + rad * Math.cos((Math.PI * (i + 0.5)) / 4), y0 + rad * sy * Math.sin((Math.PI * (i + 0.5)) / 4)] as const), t0, t1, carve), ball = (s: number, y0: number, rad: number, t: number): RoofPart => F.solid(range(8).map((i) => [s + rad * Math.cos((Math.PI * i) / 4), y0 + rad * Math.sin((Math.PI * i) / 4)] as const), t, t + 0.05, carve);
  const column = (k: number): RoofPart[] => {
    const s = c + k * 1.22, t = front + 0.18, at = (g: number, y: number) => range(10).map((i) => F.at3(s + g * Math.cos((Math.PI * i) / 5), t + g * Math.sin((Math.PI * i) / 5), y)), drum = (g0: number, y0: number, g1: number, y1: number, colour = STONE): RoofPart => ({ type: 'crystal', colour, corners: [...at(g0, y0), ...at(g1, y1)] });
    return [
      bar(F, s - 0.32, s + 0.32, 0, 1.14, front + 0.46, STONE), drum(0.2, 1.34, 0.17, 3.72),
      ...nearOnly([bar(F, s - 0.37, s + 0.37, 0, 0.42, front + 0.5, WORN), bar(F, s - 0.38, s + 0.38, 1.1, 1.24, front + 0.52, WORN), bar(F, s - 0.2, s + 0.2, 0.52, 1.02, front + 0.475, carve), drum(0.28, 1.22, 0.27, 1.3, WORN), drum(0.25, 1.3, 0.21, 1.38, WORN), drum(0.18, 3.62, 0.24, 3.74, WORN), bar(F, s - 0.27, s + 0.27, 3.74, 3.88, front + 0.46, WORN)]),
    ];
  };
  const curve = (g: number, n = 10): [number, number][] => range(n + 1).map((i) => [c - g * Math.cos((Math.PI * i) / n), 4.38 + g * 0.82 * Math.sin((Math.PI * i) / n)]);
  const hoop = (g0: number, g1: number, t0: number, t1: number, colour: string): RoofPart[] => { const [p, q] = [curve(g0), curve(g1)]; return range(10).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, t1, colour)); };
  return [
    brick(F, c - 1.06, c + 1.06, top - 0.02, WALL + 0.02, { depth: 0.4 }), F.solid([[c - 1.05, top], [c + 1.05, top], [c + 1.05, top + 0.12], [c - 1.05, top + 0.12]], back, 0, PALE),
    ...vault(back - 0.05, front - 0.04, PALE), ...vault(front - 0.05, front, WORN), ...[-1, 1].flatMap((k) => { const [p, q] = [c + k * r, c + k * 1.06].sort((m, n) => m - n) as [number, number], [u, v] = [c + k * r, c + k * 1.6].sort((m, n) => m - n) as [number, number]; return [bar(F, p, q, foot, top, 0.02, PALE, back + 0.02), bar(F, u, v, 0, 3.0, front, STONE, 0), bar(F, u, v, 3.0, top, front, WORN, 0), ...nearOnly([bar(F, p - 0.02, q + 0.02, 1.75, 1.85, 0.02, carve, back + 0.1), bar(F, p - 0.02, q + 0.02, 2.6, 2.74, front, WORN, back + 0.02)])]; }),
    F.solid([[c - 0.86, PORCH_FLOOR], [c + 0.86, PORCH_FLOOR], [c + 0.86, spring], ...range(7).map((i) => arc(7 - i)), [c - 0.86, spring]], back - 0.02, back + 0.05, PALE), bar(F, c - 0.78, c + 0.5, PORCH_FLOOR, 3.05, back + 0.09, WORN, back), bar(F, c - 0.68, c + 0.4, PORCH_FLOOR, 2.92, back + 0.12, DOOR, back),
    ...nearOnly([bar(F, c - 0.52, c + 0.24, 1.5, 2.76, back + 0.13, '#3c4346', back), ...range(6).map((i) => bar(F, c - 0.5 + i * 0.14, c - 0.47 + i * 0.14, 1.5, 2.76, back + 0.15, '#221d1a', back)), bar(F, c - 0.52, c + 0.24, 2.4, 2.45, back + 0.15, '#221d1a', back), bar(F, c + 0.28, c + 0.34, 1.95, 2.1, back + 0.17, '#a58a4a', back), bar(F, c + 0.58, c + 0.74, 2.0, 2.4, back + 0.08, carve, back)]),
    ...nearOnly([...range(8).map((k) => { const [p, q, u, v] = [arc(k, 8, r + 0.02), arc(k + 1, 8, r + 0.02), arc(k + 1, 8, r + 0.17), arc(k, 8, r + 0.17)]; return F.solid([p, q, u, v], front - 0.02, front + 0.07, WORN); }), bar(F, c - 0.1, c + 0.1, 3.52, 3.95, front + 0.12, STONE, front - 0.02), ...[-1, 1].flatMap((k) => [ball(c + k * 0.78, 3.6, 0.13, front), ball(c + k * 0.93, 3.32, 0.08, front)])]),
    ...[-1, 1].flatMap(column), bar(F, c - 1.62, c + 1.62, 3.9, 4.2, front + 0.42, SOOT, 0), bar(F, c - 1.74, c + 1.74, 4.2, 4.33, front + 0.56, SOOT, 0), bar(F, c - 1.77, c + 1.77, 4.33, 4.37, front + 0.59, COPPER, 0), ...nearOnly(range(14).map((i) => bar(F, c - 1.6 + i * 0.236, c - 1.48 + i * 0.236, 4.08, 4.2, front + 0.5, WORN, front + 0.4))),
    F.solid([...curve(0.86), [c + 0.8, 4.36], [c - 0.8, 4.36]], 0, front + 0.02, '#4b443c'), ...hoop(0.82, 0.93, 0, front + 0.5, SOOT), ...hoop(0.93, 0.98, 0, front + 0.54, COPPER), ...nearOnly([...hoop(0.7, 0.8, front, front + 0.12, WORN), blob(c, 4.62, 0.27, front, front + 0.42, 1.15), blob(c - 0.34, 4.5, 0.14, front, front + 0.3), blob(c + 0.34, 4.5, 0.14, front, front + 0.3), blob(c, 4.25, 0.2, front + 0.3, front + 0.66, 1.3), blob(c - 0.26, 4.05, 0.13, front + 0.3, front + 0.52), blob(c + 0.26, 4.05, 0.13, front + 0.3, front + 0.52), blob(c, 3.8, 0.13, front, front + 0.5, 1.5)]),
    ...nearOnly([bar(F, c - 0.015, c + 0.015, 3.2, 3.58, -0.5, '#3a3a38', -0.53), bar(F, c - 0.1, c + 0.1, 2.88, 3.2, -0.42, '#d8cda8', -0.62), bar(F, c - 0.13, c + 0.13, 3.18, 3.24, -0.39, '#3a3a38', -0.65)]),
    ...nearOnly([...range(7).flatMap((i) => [-1, 1].map((k) => { const [p, q] = [c + k * 1.55, c + k * (1.72 + (i % 2) * 0.16)].sort((m, n) => m - n) as [number, number]; return bar(F, p, q, 0.3 + i * 0.56, 0.62 + i * 0.56, 0.05, STONE); })), bar(F, -0.72, -0.34, 2.0, 2.2, 0.04, '#4d5a50'), ...number84(F)]),
  ];
}
const PORCH_FLOOR = 1.05;
function number84(F: Side['F']): RoofPart[] {
  const c = '#c9cabb', t = 0.05, h = (s0: number, s1: number, y: number): RoofPart => bar(F, s0, s1, y - 0.009, y + 0.009, t, c), v = (s: number, y0: number, y1: number): RoofPart => bar(F, s - 0.009, s + 0.009, y0, y1, t, c);
  return [h(-0.64, -0.56, 2.04), h(-0.64, -0.56, 2.1), h(-0.64, -0.56, 2.16), v(-0.64, 2.04, 2.16), v(-0.56, 2.04, 2.16), h(-0.5, -0.41, 2.09), v(-0.5, 2.09, 2.16), v(-0.43, 2.04, 2.16)];
}
export const walls = (): RoofPart[] => [...east(), ...north(), ...west(), ...south(), ...porch()];
