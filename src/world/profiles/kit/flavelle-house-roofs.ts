import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { ab, ANNEX, CENTRE, DRIVE, erect, ev, LAWN, MAIN, side, STAIR, WALL_TOP, WING, type AB } from './flavelle-house-plan.ts';
import { bar, BRICK, brick, chimney, COPPER, COPPER_LINE, DULL, forward, gableBrick, GRAVEL, halfRound, hull, LEAD, nearHull, ORDER, outer, prism, raking, range, RIDGE_LINE, SASH, SASHES, SHADE, SLATE, SLATE_LINE, slates, STONE, WHITE, WORN, type P3, type Pt } from './flavelle-house-pieces.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, type Face } from './stonework.ts';

const FACES: (readonly P3[])[] = [];
const lay = (...f: P3[]): void => { FACES.push(f); };
const e3 = (u: number, v: number, y: number): P3 => { const [a, b] = ev(u, v); return [a, b, y]; };
const HALF = (LAWN.cols[3] - LAWN.cols[0]) / 2 + 0.42 + ORDER.over;
const SLOPE = (ORDER.apex - ORDER.cornice) / HALF, LB = (LAWN.cols[0] + LAWN.cols[3]) / 2, DU = (DRIVE.cols[0] + DRIVE.cols[3]) / 2;
const E0 = ORDER.cornice, N0 = -0.52, S0 = MAIN.v1 + 0.48, DECK = { v0: 6.4, v1: 9.6, y: 13.2 } as const;
const north = (v: number): number => E0 + ((v - N0) * (DECK.y - E0)) / (DECK.v0 - N0), south = (v: number): number => E0 + ((S0 - v) * (DECK.y - E0)) / (S0 - DECK.v1);
const WF = (WING.a1 - WING.a0) / 2 + 0.52, wing = (a: number): number => WING.ridge - (Math.abs(a - WING.mid) * (WING.ridge - E0)) / WF;
const ridge = (...ends: readonly (readonly [P3, P3])[]): RoofPart[] => ends.map(([p, q]) => nearHull(RIDGE_LINE, p, q));

function slopes(): RoofPart[] {
  const y = WALL_TOP - 0.03, wb = WING.b0 + 0.28, lf = LAWN.a - 0.42 + 0.28, dv = DRIVE.v - 0.42 + 0.28, gu = MAIN.gable - 0.28, out: RoofPart[] = [];
  const wl = WING.mid - WF, wr = WING.mid + WF, wingEnd = (b: number): P3[] => [[wl, b, y], [wl, b, E0], [WING.mid, b, WING.ridge], [wr, b, E0], [wr, b, y]];
  out.push(hull(SLATE, ...wingEnd(wb), ...wingEnd(-1))); lay([wl, wb, E0], [wl, -1, E0], [WING.mid, -1, WING.ridge], [WING.mid, wb, WING.ridge]); lay([wr, wb, E0], [wr, -9.2, E0], [WING.mid, -2.6, WING.ridge], [WING.mid, wb, WING.ridge]);
  const bn = LB - HALF, bs = LB + HALF, ap = ORDER.apex;
  out.push(hull(SLATE, [lf, bn, E0 - 0.02], [lf, bn, E0], [lf, LB, ap], [lf, bs, E0], [lf, bs, E0 - 0.02], [-9, bn, y], [-9, bn, E0], [-4, LB, ap], [-4.4, bs, E0], [-4.4, bs, E0 - 0.02]));
  lay([lf, bn, E0], [-9, bn, E0], [-9, LB, ap], [lf, LB, ap]); lay([lf, bs, E0], [-4.4, bs, E0], [-4, LB, ap], [lf, LB, ap]);
  const end = (u: number, w: number): P3[] => [e3(u, N0, y), e3(u, N0, E0), e3(u, DECK.v0, DECK.y), e3(w, DECK.v1, DECK.y), e3(w, S0, E0), e3(w, S0, y)];
  out.push(hull(SLATE, ...end(DU, DU), e3(-7.9, N0, y), e3(-7.9, N0, E0), e3(-8.6, DECK.v0, DECK.y), e3(-6.4, DECK.v1, DECK.y), e3(-0.5, S0, E0), e3(-0.5, S0, y)));
  lay(e3(-7.9, N0, E0), e3(DU, N0, E0), e3(DU, DECK.v0, DECK.y), e3(-8.6, DECK.v0, DECK.y)); lay(e3(-0.5, S0, E0), e3(gu, S0, E0), e3(gu, DECK.v1, DECK.y), e3(-6.4, DECK.v1, DECK.y));
  const g0 = 2 * DECK.v1 - S0;
  out.push(hull(SLATE, ...[DU - 0.5, gu].flatMap((u) => [e3(u, g0, y), e3(u, g0, E0), e3(u, DECK.v1, DECK.y), e3(u, S0, E0), e3(u, S0, y)]))); lay(e3(DU, g0, E0), e3(gu, g0, E0), e3(gu, DECK.v1, DECK.y), e3(DU, DECK.v1, DECK.y));
  out.push(hull(SLATE, ...[dv, DECK.v1].flatMap((v) => [e3(DU - HALF, v, E0 - 0.02), e3(DU - HALF, v, E0), e3(DU, v, ap), e3(DU + HALF, v, E0), e3(DU + HALF, v, E0 - 0.02)])));
  lay(e3(DU - HALF, dv, E0), e3(DU - HALF, N0, E0), e3(DU, DECK.v0, ap), e3(DU, dv, ap)); lay(e3(DU + HALF, dv, E0), e3(DU + HALF, 3.6, E0), e3(DU, DECK.v1, ap), e3(DU, dv, ap));
  const ch = 3.2, cm = CENTRE.mid, cv = CENTRE.v + 0.28, back = 4.6;
  out.push(hull(SLATE, ...[cv, back].flatMap((v) => [e3(cm - ch, v, E0), e3(cm, v, CENTRE.ridge), e3(cm + ch, v, E0)]))); for (const k of [-1, 1]) lay(e3(cm + k * ch, cv, E0), e3(cm + k * ch, N0, E0), e3(cm, 4.1, CENTRE.ridge), e3(cm, cv, CENTRE.ridge));
  return [
    ...out,
    prism([ev(-3.4, DECK.v0 + 0.1), ev(DU - 0.6, DECK.v0 + 0.1), ev(DU - 0.6, DECK.v1 - 0.15), ev(-3.4, DECK.v1 - 0.15)], 13.1, 13.28, GRAVEL), ...nearOnly([hull('#c9c2ad', e3(-3.4, DECK.v0, 13.2), e3(DU, DECK.v0, 13.2), e3(DU, DECK.v0 + 0.14, 13.2), e3(-3.4, DECK.v0 + 0.14, 13.2), e3(-3.4, DECK.v0, 13.34), e3(DU, DECK.v0, 13.34), e3(DU, DECK.v0 + 0.14, 13.34), e3(-3.4, DECK.v0 + 0.14, 13.34))]),
    ...ridge([[WING.mid, wb, WING.ridge], [WING.mid, -2, WING.ridge]], [[lf, LB, ap], [-4.2, LB, ap]], [e3(DU, dv, ap), e3(DU, DECK.v0, ap)], [e3(-6, DECK.v1, DECK.y), e3(gu, DECK.v1, DECK.y)], [e3(cm, cv, CENTRE.ridge), e3(cm, 4, CENTRE.ridge)]),
    { type: 'block', outline: [ab(STAIR.a0 - 0.2, STAIR.b0 - 0.2), ab(STAIR.a1 + 0.2, STAIR.b0 - 0.2), ab(STAIR.a1 + 0.2, WING.b0), ab(STAIR.a0 - 0.2, WING.b0)], y: 8.6, height: 0.17, colour: '#8f9390' },
  ];
}

function pediments(): RoofPart[] {
  const v = DRIVE.v - 0.42, a = LAWN.a - 0.42, D = side(ev(DU + HALF, v), ev(DU - HALF, v)).F, W = side([a, LB - HALF], [a, LB + HALF]).F;
  return [D, W].flatMap((F) => { const c = F.length / 2, y = 9.95; return [
    ...gableBrick(F, c, HALF - 0.9, E0 - 0.02, ORDER.apex - 0.62, 0.35), ...raking(F, c, HALF, E0, ORDER.apex),
    ...halfRound(F, c, y, 1.0, 0.92, { bars: 'grid', ring: SHADE, deep: 0.26 }), bar(F, c - 1.36, c + 1.36, y - 0.15, y - 0.03, 0.12, WORN),
  ]; });
}

function gables(): RoofPart[] {
  const N = side([WING.a1, WING.b0], [WING.a0, WING.b0]).F, E = side(ev(MAIN.gable, MAIN.v1), ev(MAIN.gable, MAIN.step)).F, C = side(ev(CENTRE.u1, CENTRE.v), ev(CENTRE.u0, CENTRE.v)).F, c = C.length / 2, gh = S0 - DECK.v1, gs = E.length - (DECK.v1 - MAIN.step), CARVED = '#a8977a';
  const sC = (k: number, d: number): number => c + k * d;
  return [
    ...gableBrick(N, N.length / 2, WF - 0.5, WALL_TOP - 0.02, WING.ridge - 0.3, 0.35), ...raking(N, N.length / 2, WF, E0, WING.ridge, { big: false, over: 0.4 }),
    ...gableBrick(E, gs, gh - 0.5, WALL_TOP - 0.02, DECK.y - 0.3, 0.35), ...raking(E, gs, gh, E0, DECK.y, { over: 0.5 }),
    ...gableBrick(C, c, 2.6, E0, CENTRE.ridge - 0.45, 0.35), ...raking(C, c, 3.2, E0, CENTRE.ridge, { big: false, over: 0.46 }),
    bar(C, c - 0.42, c + 0.42, 9.62, 10.38, 0.12, STONE), bar(C, c - 0.27, c + 0.27, 9.74, 10.2, 0.14, '#cfd2cc'),
    ...nearOnly([
      bar(C, c - 0.62, c + 0.62, 9.5, 9.62, 0.16, STONE), bar(C, c - 0.52, c + 0.52, 10.38, 10.48, 0.17, STONE), C.solid([[c - 0.46, 10.48], [c + 0.46, 10.48], [c + 0.14, 10.86], [c - 0.14, 10.86]], -0.05, 0.12, CARVED), C.solid(range(8).map((i): Pt => [c + 0.14 * Math.cos((i * Math.PI) / 4), 10.72 + 0.14 * Math.sin((i * Math.PI) / 4)]), 0, 0.2, STONE),
      ...[-1, 1].flatMap((k) => [C.solid(range(8).map((i): Pt => [sC(k, 0.56) + 0.13 * Math.cos((i * Math.PI) / 4), 10.32 + 0.13 * Math.sin((i * Math.PI) / 4)]), -0.02, 0.15, STONE), C.solid(range(8).map((i): Pt => [sC(k, 0.58) + 0.11 * Math.cos((i * Math.PI) / 4), 9.72 + 0.11 * Math.sin((i * Math.PI) / 4)]), -0.02, 0.15, STONE), bar(C, Math.min(sC(k, 0.46), sC(k, 0.56)), Math.max(sC(k, 0.46), sC(k, 0.56)), 9.72, 10.3, 0.1, CARVED), bar(C, Math.min(sC(k, 0.72), sC(k, 1.42)), Math.max(sC(k, 0.72), sC(k, 1.42)), 9.66, 9.98, 0.07, STONE)]),
      ...lettering(C, c - 1.34, 9.72, 0.2, 'A D', WORN, { t: 0.07, deep: 0.02 }), ...digits(C, c + 0.77, 9.72, 0.2),
      ...[[0.28, 0.022], [0.022, 0.2]].map(([p, q]) => bar(C, c - p!, c + p!, 9.97 - q!, 9.97 + q!, 0.155, STONE)),
    ]),
  ];
}
const digits = (F: Face, s: number, y: number, h: number): RoofPart[] => {
  const b = 0.018, at = (x: number, l: readonly (readonly [number, number, number, number])[]): RoofPart[] => l.map(([x0, y0, x1, y1]) => bar(F, x + Math.min(x0, x1) * h - b, x + Math.max(x0, x1) * h + b, y + Math.min(y0, y1) * h - b * (y0 === y1 ? 1 : 0), y + Math.max(y0, y1) * h + b * (y0 === y1 ? 1 : 0), 0.09, WORN, 0.05));
  return [...at(s + 0.03, [[0, 0, 0, 1]]), ...at(s + 0.13, [[0, 0.5, 0, 1], [0.5, 0, 0.5, 1], [0, 1, 0.5, 1], [0, 0.5, 0.5, 0.5]]), ...at(s + 0.31, [[0, 0, 0, 1], [0.5, 0, 0.5, 1], [0, 1, 0.5, 1], [0, 0, 0.5, 0]]), ...at(s + 0.49, [[0, 1, 0.5, 1], [0.5, 0.5, 0.5, 1], [0, 0.5, 0.5, 0.5], [0, 0, 0, 0.5], [0, 0, 0.5, 0]])];
};

function dormer(F: Face, s: number, half: number, y0: number, m: number, up: number, rise: number, o: { roof?: string; line?: string; win?: [n: number, w: number]; cheeks?: string; drop?: number } = {}): RoofPart[] {
  const roof = o.roof ?? COPPER, line = o.line ?? COPPER_LINE, spring = y0 + up, k = 8, back = (y: number): number => -(y - y0) / m - 0.05, [n, wide] = o.win ?? [2, 0.62];
  const vault = (g: number, dy: number): Pt[] => archOutline(s, spring, 2 * (half + g), spring, rise + dy, k).slice(0, k + 1);
  const over = vault(0.13, 0.09), c3 = (p: number, t: number, y: number): CrystalPoint => F.at3(p, t, y), front = vault(0, 0);
  const pitch = (2 * half - 0.24) / n;
  for (const i of range(n)) SASHES.add(F, s - half + 0.12 + (i + 0.5) * pitch, y0 + 0.24, spring - 0.12, Math.min(wide, pitch - 0.08), { cols: 2, rows: 2, rail: 0.5, head: 'none', sill: 'none' });
  const lines: CrystalPoint[][] = []; for (let i = 0; i < k; i++) { const [p, q] = [over[i]!, over[i + 1]!]; lines.push([c3(p[0], 0.2, p[1]), c3(q[0], 0.2, q[1]), c3(q[0], back(q[1]), q[1]), c3(p[0], back(p[1]), p[1])].reverse()); }
  return [
    { type: 'crystal', colour: o.cheeks ?? WHITE, corners: [-1, 1].flatMap((i) => [c3(s + i * half, 0, y0 - (o.drop ?? 0.3)), c3(s + i * half, 0, spring), c3(s + i * half, back(spring), spring), c3(s + i * half, -0.02, y0 - (o.drop ?? 0.3))]) },
    { type: 'crystal', colour: roof, corners: over.flatMap(([p, y]) => [c3(p, 0.2, y), c3(p, back(y), y)]) },
    F.solid(front, 0.02, 0.215, WHITE), bar(F, s - half - 0.16, s + half + 0.16, spring - 0.09, spring + 0.03, 0.22, WHITE, -0.1),
    ...nearOnly([...range(k).map((i) => { const [p, q] = [over[i]!, over[i + 1]!], [d, h] = [front[i]!, front[i + 1]!]; return F.solid([p, q, h, d], 0.1, 0.27, WHITE); }), bar(F, s - half, s + half, y0 + 0.1, y0 + 0.24, 0.1, WHITE)]),
    { type: 'scoreLines', faces: lines, dir: 'ribs', pitch: 9, width: 0.03, out: 0.02, colour: line },
  ];
}
function dormers(): RoofPart[] {
  const wE = side([-4.9, 0], [-4.9, WING.b0]), wW = side([-15.35, WING.b0], [-15.35, 0]), nN = side(ev(17, 1.55), ev(0, 1.55)), eE = side(ev(15.85, 8), ev(15.85, 0)), sS = side(ev(0, 15.08), ev(17, 15.08)), rS = side([-17, 6.33], [-5, 6.33]);
  const mw = (WING.ridge - E0) / WF, mn = (DECK.y - E0) / (DECK.v0 - N0), ms = (DECK.y - E0) / (S0 - DECK.v1), out: RoofPart[] = [];
  out.push(...dormer(wE.F, wE.s([-4.9, -13.85]), 1.0, wing(-4.9), mw, 1.22, 0.5, { win: [2, 0.8] }), ...dormer(wW.F, wW.s([-15.35, -6.25]), 0.86, wing(-15.35), mw, 1.25, 0.42));
  out.push(...dormer(nN.F, nN.s(ev(2.94, 1.55)), 0.94, north(1.55), mn, 1.25, 0.5, { win: [2, 0.74] }), ...dormer(eE.F, eE.s(ev(15.85, 2.45)), 0.72, E0 + (DU + HALF - 15.85) * SLOPE, SLOPE, 1.1, 0.42));
  for (const u of [1.8, 7.45]) out.push(...dormer(sS.F, sS.s(ev(u, 15.08)), 0.94, south(15.08), ms, 1.3, 0.5, { win: [2, 0.74] }));
  for (const a of [-15.6, -11.8, -7.85]) out.push(...dormer(rS.F, rS.s([a, 6.33]), 0.74, E0 + (LB + HALF - 6.33) * SLOPE, SLOPE, 1.25, 0.4, { roof: DULL, line: '#59645f' }));
  return out;
}

function attic(): RoofPart[] {
  const S = side([WING.a0, WING.b0], [WING.a0, -3]), F = forward(S.F, 0.56), c = S.s([WING.a0, -11.1]), h = 1.32, W = 1.88, y = 10.28, w = 1.46, rise = 0.84, mw = (WING.ridge - E0) / WF, back = (q: number): number => -Math.max(1.2, (q - E0) / mw + 0.1);
  for (const k of [-1, 0, 1]) SASHES.add(F, c + k * 0.78, 9.08, 9.94, 0.8, { cols: 3, rows: 2, head: 'none', sill: 'none' });
  const foot: Pt[] = [[c - W, -2.2], [c - W, -0.56], [c - h, 0], [c + h, 0], [c + W, -0.56], [c + W, -2.2]], ledge = (y0: number, y1: number, out: number): RoofPart => ({ type: 'wallCourse', path: outer(foot, out).map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth: out + 0.3, colour: WHITE, closed: true });
  const arc = (g: number): Pt[] => archOutline(c, y + 0.28, 2 * (w + g), y + 0.28, rise + g, 10).slice(0, 11), roof = arc(0.1);
  return [
    brick(F, foot, 7.9, y, 0.3), ...nearOnly([bar(F, c - h + 0.02, c + h - 0.02, 9.96, 10.14, 0.03, STONE), bar(F, c - 1.24, c + 1.24, 8.98, 9.08, 0.09, WORN)]),
    ledge(y, y + 0.14, 0.16), ledge(y + 0.14, y + 0.3, 0.36), { type: 'crystal', colour: LEAD, corners: outer(foot, 0.3).flatMap(([s, t]) => [F.at3(s, t, y + 0.2), F.at3(s, t, y + 0.32)]) },
    { type: 'crystal', colour: COPPER, corners: roof.flatMap(([s, q]) => [F.at3(s, 0.3, q), F.at3(s, back(q), q)]) }, F.solid(arc(-0.24), 0.1, 0.3, BRICK), ...range(10).map((i) => { const [p, q, r, t] = [arc(0.1)[i]!, arc(0.1)[i + 1]!, arc(-0.24)[i + 1]!, arc(-0.24)[i]!]; return F.solid([p, q, r, t], 0, 0.42, WHITE); }),
  ];
}

function lights(): RoofPart[] {
  const pane = (p: (d: number, e: number) => P3, w: number, l: number, n: number, m: number): RoofPart[] => {
    const lift = (q: P3, h: number): P3 => [q[0], q[1], q[2] + h], quad = (w0: number, l0: number, x = 0, y = 0): P3[] => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => p(x + (i * w0) / 2, y + (j * l0) / 2));
    return [hull('#d5d4cc', ...quad(w, l).flatMap((q) => [lift(q, -0.1), lift(q, 0.16)])), ...range(n).flatMap((i) => range(m).map((j) => { const pw = w / n, pl = l / m; return hull('#3a4a5c', ...quad(pw - 0.1, pl - 0.1, (i + 0.5) * pw - w / 2, (j + 0.5) * pl - l / 2).flatMap((q) => [lift(q, 0.1), lift(q, 0.185)])); }))];
  };
  const a0 = -9.45, a1 = -7.15, b0 = -8.4, b1 = -4.4, T = side([-4.75, -8.6], [-7.25, -8.6]), F = T.F, c = F.length / 2, y = 12.55, arc = (g: number): Pt[] => archOutline(c, y, 2 * (c + g), y, 0.5 + g, 8).slice(0, 9);
  for (const i of range(3)) SASHES.add(F, c + (i - 1) * 0.78, 11.55, 12.4, 0.66, { cols: 2, rows: 2, head: 'none', sill: 'plain' });
  const nY = (v: number, d = 0): number => north(v) + d;
  return [
    prism([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], 11, 13.0, LEAD), ...pane((d, e) => [(a0 + a1) / 2 + d, (b0 + b1) / 2 + e, 13.05 + d * 0.12], 1.75, 3.5, 2, 4),
    brick(F, [[0, -2.2], [0, 0], [2 * c, 0], [2 * c, -2.2]], 9.7, y, 0.25), { type: 'crystal', colour: DULL, corners: arc(0.1).flatMap(([s, q]) => [F.at3(s, 0.2, q), F.at3(s, -3.3, q)]) }, bar(F, -0.14, 2 * c + 0.14, y - 0.08, y + 0.08, 0.22, WHITE, -0.1), F.solid(arc(-0.12), 0.02, 0.215, WHITE), ...nearOnly(range(8).map((i) => F.solid([arc(0.1)[i]!, arc(0.1)[i + 1]!, arc(-0.05)[i + 1]!, arc(-0.05)[i]!], 0.1, 0.27, WHITE))),
    prism([[-7.2, -5.5], [-4.8, -5.5], [-4.2, -3.2], [-7.2, -3.2]], 11.5, 13.05, GRAVEL),
    ...pane((d, e) => e3(6.97 + d, 5.0 + e, nY(5.0 + e)), 1.95, 1.35, 1, 1), ...pane((d, e) => e3(-6.3 + d, 4.7 + e, nY(4.7 + e)), 1.35, 0.55, 3, 1),
    ...pane((d, e) => { const u = -4.0 + d; return e3(u, 0.45 + e, CENTRE.ridge - ((CENTRE.mid - u) * (CENTRE.ridge - E0)) / 3.2); }, 1.1, 1.2, 1, 1),
    prism([ev(11.25, 11.6), ev(16.45, 11.4), ev(16.45, 15.0), ev(15, 16.65), ev(12, 16.45), ev(11.25, 15.3)], 8.3, 11.35, '#7e8380'), prism([ev(11.05, 11.5), ev(16.6, 11.3), ev(16.6, 15.1), ev(15.1, 16.9), ev(11.9, 16.7), ev(11.05, 15.35)], 11.35, 11.52, LEAD),
    prism(erect(ANNEX.u0 + 0.02, ANNEX.v0 + 0.4, ANNEX.u1 - 0.4, ANNEX.v1 - 0.4), ANNEX.top - 0.05, ANNEX.top + 0.03, '#5f5c55'), prism(erect(19.6, 9.6, 22.1, 10.6), ANNEX.top, ANNEX.top + 0.42, '#d8d7cf'), prism(erect(22.2, 7.2, 22.7, 7.7), ANNEX.top, ANNEX.top + 0.5, '#a9adab'),
    ...nearOnly([prism(erect(23.6, 5.2, 23.75, 12.6), ANNEX.top + 0.02, ANNEX.top + 0.14, '#8b8a82'), prism(erect(25.0, 6.2, 25.7, 6.9), ANNEX.top, ANNEX.top + 0.45, '#8f9390')]),
    ...nearOnly([[0.9, 8.1], [3.1, 7.1]].map(([u, v]) => prism([ev(u! - 0.35, v! - 0.35), ev(u! + 0.35, v! - 0.35), ev(u! + 0.35, v! + 0.35), ev(u! - 0.35, v! + 0.35)], 13.2, 13.85, '#a9adab'))),
  ];
}

const chimneys = (): RoofPart[] => {
  const u: AB = [ev(1, 0)[0] - ev(0, 0)[0], ev(1, 0)[1] - ev(0, 0)[1]], v: AB = [-u[1], u[0]], a: AB = [1, 0], b: AB = [0, 1];
  return [
    ...chimney([-10.3, -19.15], a, 1.9, 0.92, 11, 16.43), ...chimney([-13.4, -13.2], a, 2.0, 0.92, 9.6, 16.58), ...chimney([-8.05, -9.15], a, 2.7, 0.92, 10.6, 16.58), ...chimney([-13.0, -3.75], a, 1.95, 1.35, 10.2, 16.63), ...chimney([-18.3, 3.0], b, 2.1, 1.2, 10.4, 16.43),
    ...chimney([10.2, 1.15], v, 1.6, 1.3, 10.8, 16.98), ...chimney([7.3, 6.75], v, 1.75, 1.3, 11.4, 16.98), ...chimney([2.75, 3.45], u, 2.1, 1.15, 12.6, 16.7), ...chimney([-4.6, 2.85], b, 2.0, 1.2, 10.8, 16.43),
  ];
};

export const roofs = (): RoofPart[] => { const parts = [...slopes(), ...pediments(), ...gables(), ...dormers(), ...attic(), ...lights(), ...chimneys()]; return [...parts, slates(FACES, 0.24, SLATE_LINE)]; };
