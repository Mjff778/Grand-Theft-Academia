import type { RoofPart } from '../../appearance/profile.ts';
import { ANNEX, BACK, BAYS, canted, DOOR, HALL_BAY, hallBay, LINK, MAIN, NE, NORTH, PLINTH, SE, side, SOUTH, STAIR, STUB, TERRACE, TOWER, type AB, type Side } from './annesley-hall-plan.ts';
import { bar, BRICK, course, DARK, disc, forward, GLASS, GREEN, hull, LEAD, MORTAR, pipe, plinth, range, ROW, SASH, SASHES, STONE, WOOD, WORN, type Pt } from './annesley-hall-pieces.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

type P = readonly [a: number, b: number, y: number];
const N = canted(BAYS.north), S = canted(BAYS.south), H = hallBay(), FRONT = MAIN.a0 - DOOR.out;
const basement = (): RoofPart[] => [
  [[LINK.a0, NORTH.b0], [NORTH.a0, NORTH.b0], ...N, [NORTH.a0, NORTH.b1], [MAIN.a0, NORTH.b1], [MAIN.a0, DOOR.b - DOOR.half], [FRONT, DOOR.b - DOOR.half], [FRONT, DOOR.b - DOOR.pier[0]]],
  [[FRONT, DOOR.b + DOOR.pier[0]], [FRONT, DOOR.b + DOOR.half], [MAIN.a0, DOOR.b + DOOR.half], ...H, [SOUTH.a0, SOUTH.b0], ...S, [SOUTH.a0, TERRACE.b1], [STAIR.a0 - STAIR.cheek, TERRACE.b1]],
  [[STAIR.a1 + STAIR.cheek, TOWER.b + TOWER.r], [TOWER.a + TOWER.r, TOWER.b + TOWER.r]], [[SE.a0, TOWER.b + TOWER.r], [SE.a0, SE.b1], [SE.a1, SE.b1], [SE.a1, SE.b0], [MAIN.a1, SE.b0], [MAIN.a1, BACK.b1], [BACK.a1, BACK.b1], [BACK.a1, BACK.b0], [MAIN.a1, BACK.b0], [MAIN.a1, -6.68]],
  [[6.44, NE.b1], [NE.a1, NE.b1], [NE.a1, STUB.b0], [STUB.a0, STUB.b0], [STUB.a0, NE.b0], [NE.a0, NE.b0], [NE.a0, NORTH.b0], [ANNEX.a1, NORTH.b0], [ANNEX.a1, ANNEX.b0], [ANNEX.a0, ANNEX.b0], [ANNEX.a0, ANNEX.b1], [LINK.a0, ANNEX.b1], [LINK.a0, NORTH.b0]],
].flatMap((path) => plinth(path as AB[], PLINTH));

const cornice = (path: readonly AB[], y: number): RoofPart[] => [course(path, y, y + 0.27, 0.05, STONE), course(path, y + 0.27, y + 0.36, 0.13, STONE), course(path, y + 0.36, y + 0.46, 0.24, STONE)];
const rail = (path: readonly AB[], y0: number, y1: number): RoofPart[] => [course(path, y0, y1 - 0.12, 0.01, BRICK, 'brick', MORTAR, { depth: 0.3 }), course(path, y1 - 0.12, y1, 0.07, STONE, undefined, undefined, { depth: 0.44 })];
function bay(o: typeof BAYS.north | typeof BAYS.south, rows: readonly (typeof ROW.bay | typeof ROW.bay2)[]): RoofPart[] {
  const path = canted(o), front = side(path[1]!, path[2]!), l = side(path[0]!, path[1]!), r = side(path[2]!, path[3]!), c = front.F.length / 2, out: RoofPart[] = [];
  for (const row of rows) {
    for (const k of [-1, 1]) SASHES.add(front.F, c + k * 1.0, row, 2, 0.8, { bare: true, cols: 2 });
    for (const [F, s] of [[l.F, l.F.length / 2 + 0.05], [r.F, r.F.length / 2 - 0.05]] as const) SASHES.add(F, s, row, 1, 0.88, { bare: true, cols: 2 });
    const y = row.transom;
    out.push(course(path, row.y0 - 0.16, row.y0, 0.1, STONE), ...cornice(path, row.y1 + 0.03));
    out.push(...nearOnly([[front.F, 0.02, 0.2], [front.F, c - 0.14, c + 0.14], [front.F, 2 * c - 0.2, 2 * c - 0.02], [l.F, 0.1, 0.36], [l.F, l.F.length - 0.24, l.F.length - 0.02], [r.F, 0.02, 0.24], [r.F, r.F.length - 0.36, r.F.length - 0.1]].map(([F, a, b]) => bar(F as Face, a as number, b as number, y - 0.08, y + 0.1, 0.04, STONE))));
  }
  return [...out, ...rail(path, o.top - 0.75, o.top)];
}
const bays = (): RoofPart[] => {
  const front = side(H[1]!, H[2]!), cant = side(H[0]!, H[1]!), F = front.F;
  SASHES.add(F, 1.55, { ...ROW.ground, y1: 4.75 }, 2, 0.8, { bare: true, cols: 2 }); SASHES.add(cant.F, cant.F.length / 2, { ...ROW.ground, y1: 4.75 }, 1, 0.84, { bare: true, cols: 2 });
  return [
    ...bay(BAYS.north, [ROW.bay, ROW.bay2]), ...bay(BAYS.south, [ROW.bay]), course(H, 1.89, 2.05, 0.1, STONE), ...cornice(H, 4.78), ...rail(H, HALL_BAY.top - 0.75, HALL_BAY.top),
    ...nearOnly([[F, 0.3, 0.6], [F, 2.5, 2.8], [cant.F, 0.04, 0.28], [cant.F, cant.F.length - 0.26, cant.F.length - 0.02]].map(([W, a, b]) => bar(W as Face, a as number, b as number, 3.64, 3.8, 0.04, STONE))),
  ];
};

const windows = (): RoofPart[] => {
  const nw = side([NORTH.a0, NORTH.b0], [NORTH.a0, NORTH.b1]), ns = side([NORTH.a0, NORTH.b1], [MAIN.a0, NORTH.b1]), w = side([MAIN.a0, NORTH.b1], [MAIN.a0, SOUTH.b0]), sw = side([SOUTH.a0, SOUTH.b0], [SOUTH.a0, SOUTH.b1]), s = side([SOUTH.a0, SOUTH.b1], [SOUTH.a1, SOUTH.b1]);
  const add = (q: Side, at: number, ...rest: Parameters<typeof SASHES.add> extends [Face, number, ...infer R] ? R : never): void => SASHES.add(q.F, q.s(at), ...rest);
  for (const k of [-1, 1]) { add(nw, NORTH.mid + k * 1.03, ROW.attic, 2, 0.8); add(sw, SOUTH.mid + k * 1.0, ROW.third, 2, 0.78); }
  add(sw, 14.32, ROW.second, 1, 0.8); add(sw, 16.65, ROW.second, 2, 0.74); add(sw, 19.05, ROW.second, 1, 0.8);
  for (const b of [-2.6, 1.55, 6.02, 10.25]) add(w, b, ROW.second, 2, 0.76);
  add(w, -3.22, ROW.ground, 2, 0.76); add(w, -0.42, ROW.ground, 2, 0.76);
  add(ns, -12.55, ROW.third, 2, 0.6); add(ns, -12.55, ROW.second, 2, 0.6); add(ns, -12.55, { ...ROW.ground, y0: 1.75 }, 2, 0.6);
  add(s, -8.08, ROW.second, 2); add(s, -8.0, ROW.small, 2, 0.62); add(s, -3.38, ROW.second, 3, 0.7); add(s, -3.25, ROW.ground, 3, 0.74);
  const se = side([SE.a0, SE.b1], [SE.a1, SE.b1]), ses = side([SE.a0, TOWER.b + TOWER.r], [SE.a0, SE.b1]), see = side([SE.a1, SE.b1], [SE.a1, SE.b0]);
  for (const a of [3.3, 6.85]) { add(se, a, ROW.chapel, 1, 0.92); add(se, a, ROW.chapel2, 1, 0.92); }
  add(ses, 25.45, ROW.chapel, 1, 0.78); add(ses, 28.2, ROW.chapel, 1, 0.78);
  add(see, 18.6, { y0: 6.1, y1: 7.6, rail: 6.85 }, 2, 0.7); add(see, 20.9, { y0: 6.1, y1: 7.6, rail: 6.85 }, 2, 0.7);
  const e = side([MAIN.a1, SOUTH.b1], [MAIN.a1, NORTH.b0]), nes = side([MAIN.a1, NE.b1], [NE.a1, NE.b1]), nee = side([NE.a1, NE.b1], [NE.a1, STUB.b0]), nen = side([NE.a1, NE.b0], [NE.a0, NE.b0]), nn = side([NORTH.a1, NORTH.b0], [NORTH.a0, NORTH.b0]);
  add(e, 16.25, ROW.third); add(e, 14.45, ROW.third); add(e, 16.25, ROW.second); add(e, 14.45, ROW.second); add(e, 9.6, ROW.second, 3, 0.68); add(e, 3.9, ROW.second, 4, 0.68); add(e, -2.4, ROW.second);
  add(e, 15.2, ROW.ground); add(e, 12, ROW.ground); add(e, 9.4, ROW.small, 2, 0.66); add(e, -2.4, ROW.ground);
  for (const a of [9.1, 11.9, 14.3, 18.2]) { add(nes, a, ROW.second); add(nes, a, ROW.ground); }
  add(nes, 11.4, { y0: 9.75, y1: 10.7, rail: 0 }, 3, 0.5); add(nes, 13.95, { y0: 9.75, y1: 10.7, rail: 0 }, 3, 0.5);
  add(nee, -13.7, ROW.second, 2, 0.8); add(nee, -10, ROW.ground, 2, 0.8); add(nee, -16.6, ROW.second, 1, 0.8);
  add(nen, 7.05, ROW.second); add(nen, 12.6, ROW.second); add(nen, 12.6, { y0: 9.75, y1: 10.7, rail: 0 }, 3, 0.5); add(nen, 7.05, ROW.ground); add(nen, 12.6, ROW.ground);
  add(nn, -7.9, ROW.second); add(nn, -5, ROW.second); add(nn, -1.6, ROW.second, 3, 0.68); add(nn, 2.2, ROW.second, 2, 0.6); add(nn, 2.2, { y0: 9.75, y1: 10.7, rail: 0 }, 2, 0.5); add(nn, -5, ROW.ground); add(nn, -1.6, ROW.ground);
  const an = side([ANNEX.a0, ANNEX.b0], [ANNEX.a0, ANNEX.b1]), li = side([LINK.a0, ANNEX.b1], [LINK.a0, LINK.b1]);
  add(an, ANNEX.mid, ROW.annex, 3, 0.74); SASHES.add(forward(li.F, 0.05), li.s(-15.1), { ...ROW.annex, y1: 4.0 }, 2, 0.66, { head: false });
  const low = (q: Side, at: number, n: number, wide: number): void => SASHES.add(forward(q.F, 0.1), q.s(at), ROW.cellar, n, wide, { plain: true, head: false, cols: 2 });
  low(w, -3.3, 3, 0.4); low(w, -0.6, 2, 0.45); low(w, 7.6, 2, 0.45);
  const nf = side(N[1]!, N[2]!), sf = side(S[1]!, S[2]!);
  SASHES.add(forward(nf.F, 0.1), 1.15, ROW.cellar, 2, 0.5, { plain: true, head: false }); for (const q of [1.2, 3.6]) SASHES.add(forward(sf.F, 0.1), q, ROW.cellar, 2, 0.5, { plain: true, head: false });
  const louvre = (F: Face, s0: number, s1: number, y0: number, y1: number, colour: string): RoofPart[] => [bar(F, s0, s1, y0, y1, 0.13, colour), ...range(Math.round((y1 - y0) / 0.11)).map((i) => bar(F, s0 + 0.04, s1 - 0.04, y0 + 0.03 + i * 0.11, y0 + 0.06 + i * 0.11, 0.15, STONE))];
  return [
    ...nearOnly([...louvre(nf.F, 2.95, 3.75, 0.25, 0.95, SASH), ...range(5).map((i) => bar(se.F, 2.35 + i * 0.24, 2.47 + i * 0.24, 0.62, 0.86, 0.108, DARK)), bar(se.F, 3.9, 5.2, 0, 0.42, 0.12, DARK), ...range(10).map((i) => bar(se.F, 3.97 + i * 0.13, 3.99 + i * 0.13, 0, 0.42, 0.15, LEAD)), bar(se.F, 3.85, 5.25, 0.42, 0.5, 0.16, WORN)]),
    ...pipe(s.F, s.s(-12.1), 1.3, 11), ...pipe(s.F, s.s(-5.62), 1.3, 11), ...pipe(ns.F, ns.s(-15.6), 1.3, 11), ...[3.72, 8.05].flatMap((b) => pipe(w.F, w.s(b), b > 3 && b < 6 ? 6.6 : 1.3, 11)), ...pipe(w.F, w.s(-0.35), 5.35, 11), ...pipe(w.F, w.s(0.58), 1.3, 4.95).slice(0, 1), ...nearOnly([w.F.solid([[w.s(-0.4), 5.4], [w.s(-0.3), 5.4], [w.s(0.63), 4.95], [w.s(0.53), 4.95]], 0.04, 0.14, '#5a4238')]), ...pipe(ses.F, ses.s(29.1), 0.6, 8.3), ...pipe(nee.F, nee.s(-17.6), 0.2, 10.9), ...pipe(e.F, e.s(12.6), 0.2, 11), ...pipe(nes.F, nes.s(13.1), 0.2, 9.4),
    ...nearOnly([bar(s.F, s.s(-5.4), s.s(-4.85), 2.5, 3.25, 0.06, GREEN), bar(s.F, s.s(-5.36), s.s(-4.89), 2.54, 3.21, 0.07, '#3c5a50'), ...range(6).map((i) => bar(s.F, s.s(-5.28), s.s(-4.97), 2.62 + i * 0.09, 2.645 + i * 0.09, 0.078, '#a39a6c')), bar(s.F, s.s(-5.18), s.s(-5.04), 3.62, 3.68, 0.22, DARK), s.F.solid(disc(s.s(-5.11), 3.5, 0.1), 0.1, 0.26, '#d8cfae')]),
  ];
};

const portal = (): RoofPart[] => {
  const F = side([FRONT, DOOR.b - DOOR.half], [FRONT, DOOR.b + DOOR.half]).F, c = DOOR.half, back = forward(F, -DOOR.out), top = 4.5;
  const mirror = (f: (k: number, s: (d0: number, d1: number) => [number, number]) => RoofPart[]): RoofPart[] => [-1, 1].flatMap((k) => f(k, (p, q) => [c + k * p, c + k * q].sort((m, n) => m - n) as [number, number]));
  const cream = '#beb59c', KICK = '#4d5a55', PANEL = '#5c3422', GOLD = '#b99a4e', L = textWidth('ANNESLEY HALL', 0.138);
  const ringsOf = (r: number, y: number): Pt[] => range(7).map((i) => { const q = (Math.PI * i) / 6; return [c - r * Math.cos(q), y + r * Math.sin(q) * 0.55]; });
  const tym = ringsOf(1.72, 5.16), inner = ringsOf(1.38, 5.16);
  return [
    bar(F, c - DOOR.recess - 0.02, c + DOOR.recess + 0.02, top, 4.72, 0.03, STONE, -DOOR.out), bar(F, -0.04, 2 * c + 0.04, top, 4.72, 0.06, STONE, -DOOR.out), bar(F, 0, 2 * c, 4.72, 5.0, 0.02, STONE, -DOOR.out), bar(F, -0.08, 2 * c + 0.08, 5.0, 5.18, 0.16, STONE, -DOOR.out),
    F.solid([...tym, [c + 1.72, 5.16], [c - 1.72, 5.16]], -DOOR.out, -0.1, STONE), ...nearOnly([...range(6).map((i) => F.solid([tym[i]!, tym[i + 1]!, inner[i + 1]!, inner[i]!], -0.12, 0.06, STONE)), bar(F, c - 1.36, c + 1.36, 5.18, 5.2, -0.06, WORN, -0.12)]),
    slabOver(F, c),
    ...nearOnly([bar(F, c - DOOR.recess, c + DOOR.recess, top - 0.02, top, -0.01, '#bdb2b6', -DOOR.out + 0.06)]),
    ...mirror((_, s) => [
      ...([[1.13, 2.75]] as const).flatMap(([p, q]) => { const [l, r] = s(p, q); return [bar(F, l - 0.03, r + 0.03, 1.86, 1.98, 0.14, STONE)]; }),
      ...nearOnly([[2.55, 2.75], [3.42, 3.6]].flatMap(([y0, y1]) => ([[1.35, 1.58], [2.08, 2.28]] as const).map(([p, q]) => bar(F, ...s(p, q), y0!, y1!, 0.02, STONE)))),
      bar(F, ...s(2.27, 2.7), 2.1, 4.12, 0.12, STONE), bar(F, ...s(2.22, 2.75), 1.98, 2.1, 0.18, STONE), bar(F, ...s(2.2, 2.77), 4.12, 4.28, 0.2, STONE), bar(F, ...s(2.29, 2.68), 4.28, 4.52, 0.1, STONE),
      (() => { const [l, r] = s(1.0, 1.36), m = (l + r) / 2, ring = (q: number): [number, number][] => range(8).map((i) => [m + q * Math.cos((Math.PI * i) / 4), 0.05 + q * Math.sin((Math.PI * i) / 4)]); return { type: 'crystal' as const, colour: STONE, corners: [[0.17, 2.12], [0.145, 4.08]].flatMap(([q, y]) => ring(q!).map(([a, t]) => F.at3(a, t, y!))) }; })(),
      bar(F, ...s(0.96, 1.4), 1.98, 2.12, 0.26, STONE), bar(F, ...s(0.97, 1.39), 4.08, 4.28, 0.25, STONE), bar(F, ...s(0.98, 1.38), 4.28, 4.52, 0.2, STONE),
      bar(F, ...s(1.6, 2.08), 2.0, 4.2, 0.05, cream), bar(F, ...s(1.68, 2.0), 2.12, 4.12, 0.06, GLASS), ...nearOnly([...range(6).map((i) => { const [l, r] = s(1.68, 2.0), y = 2.12 + i * 0.333; return [F.solid([[l, y], [l + 0.02, y], [r, y + 0.333], [r - 0.02, y + 0.333]], 0.05, 0.068, WORN), F.solid([[r, y], [r - 0.02, y], [l, y + 0.333], [l + 0.02, y + 0.333]], 0.05, 0.068, WORN)]; }).flat()]),
      ...nearOnly([[2.55, 2.75], [3.42, 3.6], [1.2, 1.5]].map(([y0, y1]) => bar(F, ...s(DOOR.recess - 0.015, DOOR.recess + 0.02), y0!, y1!, 0.005, STONE, -DOOR.out))),
    ]),
    bar(back, c - 1.06, c + 1.06, 1.2, 4.5, 0.05, cream), bar(back, c - 0.83, c + 0.83, 1.2, 3.57, 0.09, WOOD), bar(back, c - 0.83, c + 0.83, 3.72, 4.38, 0.07, '#1b1d20'),
    ...nearOnly([
      bar(back, c - 0.012, c + 0.012, 1.2, 3.57, 0.095, '#2f1c12'), bar(back, c - 0.82, c + 0.82, 1.22, 1.46, 0.1, KICK),
      ...[-1, 1].flatMap((k) => [bar(back, c + k * 0.415 - 0.27, c + k * 0.415 + 0.27, 1.55, 2.42, 0.1, PANEL), bar(back, c + k * 0.415 - 0.2, c + k * 0.415 + 0.2, 1.62, 2.35, 0.11, WOOD), bar(back, c + k * 0.415 - 0.27, c + k * 0.415 + 0.27, 3.12, 3.42, 0.1, PANEL), back.solid(disc(c + k * 0.415, 2.79, 0.27, 12), 0.05, 0.1, PANEL), back.solid(disc(c + k * 0.415, 2.79, 0.225, 12), 0.05, 0.11, GLASS), ...[-0.075, 0.075].flatMap((d) => [bar(back, c + k * 0.415 + d - 0.012, c + k * 0.415 + d + 0.012, 2.58, 3.0, 0.118, PANEL), bar(back, c + k * 0.415 - 0.21, c + k * 0.415 + 0.21, 2.79 + d - 0.012, 2.79 + d + 0.012, 0.118, PANEL)])]),
      bar(back, c + 0.03, c + 0.12, 2.0, 2.4, 0.12, '#8f9496'), bar(back, c + 0.05, c + 0.2, 2.17, 2.2, 0.17, '#8f9496'), ...lettering(back, c - L / 2, 3.98, 0.138, 'ANNESLEY HALL', GOLD, { bold: 0.22, t: 0.05, deep: 0.04 }),
    ]),
  ];
};
const slabOver = (F: Face, c: number): RoofPart => F.solid([[-0.06, 5.18], [2 * c + 0.06, 5.18], [2 * c + 0.06, 5.22], [-0.06, 5.22]], -DOOR.out, 0.1, LEAD);

const tower = (): RoofPart[] => {
  const { a, b, r } = TOWER, front = side([a - r, b + r], [a + r, b + r]), west0 = side([a - r, SOUTH.b1], [a - r, b + r]), west = { ...west0, F: forward(west0.F, 0.06) }, c = front.s(-0.05), F = front.F, half = 1.02, flat = 0.68, out = 0.55;
  const o: AB[] = [[-0.05 - half, b + r], [-0.05 - flat, b + r + out], [-0.05 + flat, b + r + out], [-0.05 + half, b + r]], grow = (d: number): AB[] => [[o[0]![0] - d, o[0]![1]], [o[1]![0] - d * 0.7, o[1]![1] + d], [o[2]![0] + d * 0.7, o[2]![1] + d], [o[3]![0] + d, o[3]![1]]];
  const ring = (d: number, y: number): P[] => grow(d).map(([p, q]) => [p, q, y]), mid = side(o[1]!, o[2]!), l = side(o[0]!, o[1]!), rr = side(o[2]!, o[3]!), row = { y0: 6.3, y1: 8.5, transom: 7.62, rail: 6.98 };
  const h = r * Math.tan(Math.PI / 8), sf = side([a - h, b + r], [a + h, b + r]).F, wf = side([a - r, b - h], [a - r, b + h]).F;
  SASHES.add(sf, h, ROW.tower, 2, 0.54, { ear: 0.14 }); SASHES.add(wf, h, ROW.tower, 2, 0.54, { ear: 0.14 });
  SASHES.add(west.F, west.s(22.85), { y0: 5.95, y1: 8.15, transom: 7.28, rail: 6.62 }, 2, 0.56); SASHES.add(F, front.s(-0.1), ROW.small, 2, 0.46, { ear: 0.2 });
  SASHES.add(mid.F, mid.F.length / 2, row, 1, 1.12, { bare: true, cols: 2 }); for (const q of [l.F, rr.F]) SASHES.add(q, q.length / 2, row, 1, 0.44, { bare: true, cols: 1 });
  const d = west.s(22.72), DOORWAY = '#3b4a46';
  return [
    hull(SASH, ...ring(0, 6.1), ...ring(0, 8.78)), hull(STONE, ...ring(0.04, 6.02), ...ring(0.04, 6.12)), hull(WORN, ...ring(0, 6.02), ...ring(-0.12, 5.75)), hull(WORN, [-0.6, b + r, 5.35], [0.5, b + r, 5.35], ...ring(-0.14, 5.76)),
    hull(SASH, ...ring(0.08, 8.66), ...ring(0.14, 8.8)), hull(GREEN, ...ring(0.2, 8.78), ...ring(0.22, 8.9)), hull(LEAD, ...ring(0.2, 8.88), [-0.05 - half + 0.1, b + r, 9.3], [-0.05 + half - 0.1, b + r, 9.3], [-0.45, b + r + 0.12, 9.3], [0.35, b + r + 0.12, 9.3]),
    bar(front.F, c + 0.55, c + 1.5, 0, 1.12, 0.14, '#8b9094'), ...nearOnly([bar(front.F, c + 0.48, c + 1.57, 1.12, 1.2, 0.17, STONE), bar(front.F, c + 1.3, c + 1.38, 0.5, 0.62, 0.18, DARK)]),
    bar(west.F, d - 0.52, d + 0.52, 1.2, 3.78, 0.05, SASH), bar(west.F, d - 0.44, d + 0.44, 1.2, 3.3, 0.07, DOORWAY), bar(west.F, d - 0.44, d + 0.44, 3.36, 3.7, 0.06, GLASS), bar(west.F, d - 0.7, d + 0.7, 3.8, 4.1, 0.09, STONE),
    ...nearOnly([bar(west.F, d - 0.32, d + 0.32, 2.2, 3.15, 0.08, GLASS), bar(west.F, d + 0.3, d + 0.36, 2.0, 2.2, 0.14, '#8f9496'), bar(west.F, d + 0.72, d + 0.92, 2.5, 2.72, 0.05, LEAD), front.F.solid([[c - 1.9, 3.3], [c - 1.7, 3.3], [c - 1.7, 3.5], [c - 1.9, 3.5]], 0, 0.02, STONE)]),
  ];
};

const ivy = (): RoofPart[] => {
  let seed = 23; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, GREENS = ['#33472a', '#3c5230', '#2b3d25', '#465c34'], out: RoofPart[] = [];
  const patch = (F: Face, s0: number, s1: number, y0: number, y1: number, n: number): void => {
    for (const _ of range(n)) {
      const s = s0 + rnd() * (s1 - s0), y = y0 + rnd() ** 1.4 * (y1 - y0), r = 0.13 + rnd() * 0.12, t = rnd() * 6;
      out.push({ type: 'crystal', colour: GREENS[Math.floor(rnd() * 4)]!, corners: [...range(5).map((i) => { const q = t + i * 1.257, k = r * (0.7 + rnd() * 0.5); return F.at3(s + k * Math.cos(q), 0.03 + rnd() * 0.02, y + k * Math.sin(q)); }), F.at3(s, 0.1 + rnd() * 0.05, y)] });
    }
  };
  const ns = side([NORTH.a0, NORTH.b1], [MAIN.a0, NORTH.b1]).F, r = side(N[2]!, N[3]!).F, e = side([MAIN.a1, SOUTH.b0], [MAIN.a1, NORTH.b1]), hb = side(H[1]!, H[2]!).F;
  patch(ns, 0.05, 1.4, 1.3, 5.6, 90); patch(r, 1.2, 1.6, 1.3, 5.4, 26); patch(hb, 2.55, 2.9, 1.3, 5.5, 26); patch(e.F, e.s(8.2), e.s(5.6), 1.3, 10.6, 170); patch(e.F, e.s(1.9), e.s(-1.1), 1.3, 9.6, 190);
  return nearOnly(out);
};
const eastBay = (): RoofPart[] => {
  const F = side([BACK.a1, BACK.b1], [BACK.a1, BACK.b0]).F, L = F.length;
  for (const i of range(3)) SASHES.add(F, (L * (i + 0.5)) / 3, { y0: 2.1, y1: 4.4, transom: 3.6, rail: 2.85 }, 2, 0.74, { bare: true });
  return [bar(F, 0, L, 4.55, 5.4, 0.04, LEAD), bar(F, 0, L, 1.92, 2.08, 0.1, STONE), bar(F, 0, L, 5.36, 5.5, 0.2, DARK), ...nearOnly(range(9).map((i) => bar(F, (L * (i + 0.5)) / 9 - 0.03, (L * (i + 0.5)) / 9 + 0.03, 4.55, 5.4, 0.08, DARK)))];
};
export const walls = (): RoofPart[] => [...basement(), ...bays(), ...windows(), ...portal(), ...tower(), ...eastBay(), ...ivy()];
