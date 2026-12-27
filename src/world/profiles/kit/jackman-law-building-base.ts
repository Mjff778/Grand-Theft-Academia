import type { RoofPart } from '../../appearance/profile.ts';
import { CANT, COLUMN, COURT, CRESCENT, E, finAt, FLOOR, fore, frame, GAP, GLASS, LANDING, north, PIER, range, RECESS, SE, SKY, slab, SOFFIT, SW, sweep, west, type Frame, type XZ } from './jackman-law-building-plan.ts';
import { drum, GLASS as DARK, MULLION, PANEL, SPANDREL, STEEL, stone } from './jackman-law-building-walls.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';

export const SILVER = '#c3c0b9', WHITE = '#cfccc4',
  SOFFIT_BRONZE = '#6f5c50', DOOR = '#4e4235';
const SILL = E(112.2);

export function panes(F: Frame, cuts: readonly number[], y0: number, y1: number, t: number, o: { colour?: string; glass?: string; bar?: number; deep?: number } = {}): RoofPart {
  const at = (s: number) => { const p = F.p(s, t, 0); return [p[0], p[2]] as const; }, first = cuts[0]!, last = cuts[cuts.length - 1]!;
  return { type: 'stripWindows', colour: o.colour ?? MULLION, glass: o.glass ?? DARK, bar: o.bar ?? 0.06, deep: o.deep ?? 0.09, windows: [{ left: at(first), right: at(last), y: y0, height: y1 - y0, lights: cuts.slice(1).map((c, i) => c - cuts[i]!) }] };
}
export function doors(F: Frame, s0: number, s1: number, y0: number, y1: number, t: number, colour: string = DOOR, head = 2.35): RoofPart[] {
  const m = (s0 + s1) / 2, out: RoofPart[] = [F.box(s0 - 0.09, s0, t - 0.02, t + 0.14, y0, y1, colour), F.box(s1, s1 + 0.09, t - 0.02, t + 0.14, y0, y1, colour), F.box(s0 - 0.09, s1 + 0.09, t - 0.02, t + 0.14, y1, y1 + 0.09, colour)];
  if (y1 - y0 > head + 0.3) out.push(F.box(s0, s1, t, t + 0.12, y0 + head, y0 + head + 0.09, colour), panes(F, [s0, s1], y0 + head + 0.09, y1, t, { colour }));
  out.push(panes(F, [s0, m, s1], y0 + 0.02, Math.min(y1, y0 + head), t, { colour, bar: 0.12, deep: 0.1 }));
  return [...out, ...nearOnly([F.box(m - 0.16, m - 0.12, t + 0.1, t + 0.16, y0 + 0.75, y0 + 1.6, SILVER), F.box(m + 0.12, m + 0.16, t + 0.1, t + 0.16, y0 + 0.75, y0 + 1.6, SILVER), F.box(s0, s1, t + 0.02, t + 0.11, y0 + 0.02, y0 + 0.2, colour)])];
}
const along = (a: number, b: number, t = 0): XZ[] => { const n = Math.max(1, Math.ceil((b - a) / 2.6)); return range(n + 1).map((i) => sweep(a + ((b - a) * i) / n, t)); };
const s16 = (k: number): number => finAt(k);

const OPENINGS: readonly (readonly number[])[] = [[16.37, 17.46, 18.52, 19.56], [20.11, 22.36], [22.74, 23.62], [24.17, 25.23, 26.31], [26.71, 27.52], [28.04, 29.19, 29.46, 30.34]];
function crescentBase(): RoofPart[] {
  const S = (path: readonly XZ[], y: number, h: number): RoofPart[] => stone(CRESCENT, path, y, h);
  const first = s16(OPENINGS[0]![0]!), last = s16(OPENINGS[5]![3]!), out: RoofPart[] = [], near: RoofPart[] = [];
  const glazed = CANT.e + 2.5;
  out.push(...S(along(CANT.recess, glazed), 2.5, SOFFIT - 2.5), ...S(along(glazed, first), 0, SOFFIT), ...S(along(first, last), 0, SILL), ...S(along(last, RECESS.s0), 0, SOFFIT));
  OPENINGS.forEach((cuts, i) => {
    const a = s16(cuts[0]!), b = s16(cuts[cuts.length - 1]!), F = frame(CRESCENT, sweep(a), sweep(b));
    out.push(panes(F, cuts.map((c) => ((s16(c) - a) / (b - a)) * F.len), SILL + 0.02, SOFFIT - 0.02, -0.19));
    near.push(F.box(-0.05, F.len + 0.05, -0.18, 0.05, SILL - 0.05, SILL + 0.04, SILVER));
    const next = OPENINGS[i + 1];
    if (next) out.push(...S([sweep(b), sweep(s16(next[0]!))], SILL, SOFFIT - SILL));
  });
  const C = frame(CRESCENT, sweep(CANT.e - 0.1), sweep(glazed)), G = frame(CRESCENT, sweep(24.4), sweep(25.5));
  out.push(panes(C, [0.05, C.len / 2, C.len], 0.1, 2.48, -0.12), G.box(0, G.len, -0.1, 0.05, 0.02, 2.2, '#63574b'));
  const D = frame(CRESCENT, sweep(RECESS.s0, -RECESS.deep), sweep(RECESS.s1, -RECESS.deep)), O = frame(CRESCENT, sweep(RECESS.s0), sweep(RECESS.s1));
  out.push(...doors(D, 0.45, D.len - 0.45, 0.06, 3.4, 0.16), O.box(0, O.len, -0.21, -0.02, RECESS.top, SOFFIT, PANEL), D.box(0, D.len, 0.1, RECESS.deep - 0.22, RECESS.top - 0.05, RECESS.top, SOFFIT_BRONZE));
  near.push(...range(6).map((i) => O.box((O.len * (i + 1)) / 7 - 0.01, (O.len * (i + 1)) / 7 + 0.01, -0.03, 0, RECESS.top, SOFFIT, STEEL)));
  out.push(...S([...along(RECESS.s1, PIER), GLASS[0]], 0, SOFFIT));
  return [...out, ...nearOnly(near)];
}

function prow(): RoofPart[] {
  const F = frame(CRESCENT, GLASS[0], GLASS[1]), out: RoofPart[] = [], near: RoofPart[] = [], n = 5, w = F.len / n;
  out.push(...stone(CRESCENT, [GLASS[0], GLASS[1]], 0, 1.42), F.box(0, F.len, -0.12, 0.08, 1.42, 1.52, '#5d4c3b'), panes(F, range(n + 1).map((i) => i * w), 1.52, SOFFIT - 0.04, 0.02, { bar: 0.08 }));
  near.push(F.box(0.08, F.len - 0.08, 0.06, 0.085, 1.72, 1.79, '#a8433c'));
  out.push(...stone(CRESCENT, [north(8.45), north(13.75)], 0, SOFFIT));
  const corner = [GLASS[1], north(8.45)];
  out.push(slab(CRESCENT, [...corner, north(8.7, -0.3), [GLASS[1][0] - 0.4, GLASS[1][1] + 0.1]], 0, SOFFIT, '#6b5a47'));
  const sheet: XZ[] = [sweep(PIER + 0.1, 0), ...along(PIER + 2, 73.9, 0), north(0.2, 0), north(8.6, 0), [GLASS[0][0] - 0.1, GLASS[0][1]]];
  out.push(slab(CRESCENT, sheet, SOFFIT - 0.03, SOFFIT, SOFFIT_BRONZE));
  const lamps: XZ[] = [[165.8, -333], [165.9, -335.2], [166.2, -337.3], [167.6, -334.4], [167.9, -336.4], [168.1, -338.6], [169.6, -336.2], [169.9, -338], [171.4, -337.8]];
  near.push(...lamps.map((p) => drum(CRESCENT, p, 0.11, SOFFIT - 0.045, SOFFIT - 0.03, '#d9cdb8', 8)));
  near.push(...([[[164.4, -332.5], [170.2, -338.8]], [[166.2, -332.3], [172, -338.1]], [[165, -336.5], [168.7, -334.9]], [[165.4, -339.4], [171.3, -336.8]], [[164.3, -334.2], [167.2, -333.2]]] as const).map(([a, b]) => { const L = frame(CRESCENT, a, b); return L.box(0, L.len, -0.012, 0.012, SOFFIT - 0.034, SOFFIT - 0.029, '#4a3a2d'); }));
  out.push(drum(CRESCENT, COLUMN, 0.4, FLOOR - 0.02, SOFFIT - 0.02, '#9b8b76', 16));
  const B = frame(CRESCENT, fore(-1.8, -1.95), fore(-0.75, -1.95));
  out.push(B.box(0, B.len, -0.85, 0.1, 0, FLOOR, '#a9a69e'));
  return [...out, ...nearOnly(near)];
}

function hoskinEnd(): RoofPart[] {
  const F = frame(CRESCENT, SW, SE), S = (path: readonly XZ[], y: number, h: number): RoofPart[] => stone(CRESCENT, path, y, h), out: RoofPart[] = [], near: RoofPart[] = [];
  const cheek = 1, len = F.len, r = CANT.recess;
  out.push(...S([west(r), SW, SE, sweep(r)], 2.5, 0.5), ...S([west(r), SW, F.w(cheek, 0), F.w(cheek, -r)], 3, SOFFIT - 3), ...S([F.w(len - cheek, -r), F.w(len - cheek, 0), SE, sweep(r)], 3, SOFFIT - 3));
  out.push(F.box(0.35, len - 0.95, -0.3, 0.8, 3, CANT.sill, '#646a6b'), F.box(cheek - 0.15, len - cheek + 0.15, -r, -0.15, 2.55, CANT.sill - 0.02, '#4b463f'));
  near.push(...range(8).map((i) => F.box(0.35 + ((len - 1.3) * (i + 1)) / 9, 0.365 + ((len - 1.3) * (i + 1)) / 9, 0.79, 0.806, 3, CANT.sill, '#4c5152')));
  const back = -r + 0.12, open = [2.75, 4.55, 6.35, 8.2, 10, 11.85];
  out.push(F.box(cheek, len - cheek, -r + 0.02, back + 0.03, CANT.sill - 0.02, SOFFIT, SPANDREL), panes(F, open, CANT.sill, SOFFIT - 0.05, back + 0.05, { bar: 0.08 }));
  out.push(F.box(cheek, len - cheek, -r + 0.02, -0.05, SOFFIT, SOFFIT + 0.02, SOFFIT_BRONZE));
  const B = frame(CRESCENT, west(CANT.w), sweep(CANT.e)), low = CANT.back, tip = CANT.clear;
  const wedge = (g: number, y: number, h: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [F.p(g, -g, tip + y), F.p(len - g, -g, tip + y), B.p(g, 0, low + y), B.p(B.len - g, 0, low + y), F.p(g, -g, tip + y + h), F.p(len - g, -g, tip + y + h), B.p(g, 0, h > 0.2 ? 2.52 : low + y + h), B.p(B.len - g, 0, h > 0.2 ? 2.52 : low + y + h)] });
  out.push(wedge(0.01, 0.03, 0.06, '#8f8576'), wedge(0.01, 0.031, 0.3, '#8f8576'), wedge(0.25, -0.01, 0.03, '#635a4f'));
  near.push(...range(26).map((i) => { const s = 0.6 + i * ((len - 1.2) / 25), k = s / len; const a = F.p(s, -0.4, tip - 0.03), b = B.p(k * B.len, 0.1, low - 0.02); const n: [number, number] = [0.022, 0.008]; return { type: 'crystal', colour: i % 2 ? '#4e473f' : '#8b8276', corners: [a, b].flatMap(([x, y, z]) => [[x - n[0], y - 0.03, z - n[1]], [x + n[0], y - 0.03, z + n[1]], [x + n[0], y + 0.02, z + n[1]], [x - n[0], y + 0.02, z - n[1]]] as const) } satisfies RoofPart; }));
  for (const [f, turn] of [[frame(CRESCENT, west(CANT.w), SW), 1], [frame(CRESCENT, SE, sweep(CANT.e)), 0]] as const) for (const j of range(5)) for (const i of range(22)) {
    const a = 0.15 + i * 0.44 + (j % 2) * 0.2, b = a + 0.41, y1 = 2.49 - j * 0.12, y0 = y1 - 0.105;
    const line = (s: number): number => { const k = (turn ? s : f.len - s) / f.len; return low + (tip - low) * k + 0.02; };
    if (b < f.len - 0.1 && y0 > line(turn ? b : a)) near.push(f.box(a, b, -0.02, 0.02, y0, y1, ['#a4988a', '#b2a798', '#8d8478'][(i + j * 2) % 3]!));
  }
  out.push(...S([B.w(0, 0.02), B.w(2.55, 0.02)], 0, low + 0.03), ...S([west(CANT.w + 0.02), west(CANT.w - 0.01)], 0, 2.5), panes(B, range(8).map((i) => 2.55 + (i * (B.len - 2.6)) / 7), 0.1, low + 0.02, 0.06, { bar: 0.08 }), B.box(2.55, B.len, -0.1, 0.12, 0, 0.1, SILVER));
  return [...out, ...nearOnly(near)];
}

function courtBase(): RoofPart[] {
  const W = frame(CRESCENT, west(SKY.d0 + 0.2), west(0)), d = (v: number): number => SKY.d0 + 0.2 - v, S = (a: number, b: number, y: number, h: number): RoofPart[] => stone(CRESCENT, [west(a), west(b)], y, h), out: RoofPart[] = [], near: RoofPart[] = [];
  const a = 25.4, b = 19.7;
  out.push(...S(SKY.d0 + 0.2, a, 0, SOFFIT), ...S(a, b, 0, 1.47), ...S(b, CANT.w, 0, SOFFIT), ...S(CANT.w, CANT.recess, 2.5, SOFFIT - 2.5));
  out.push(panes(W, range(5).map((i) => d(a) + (i * (a - b)) / 4), 1.49, SOFFIT - 0.02, -0.19), W.box(d(a) - 0.05, d(b) + 0.05, -0.18, 0.05, 1.42, 1.5, SILVER));
  for (const v of [12.6, 15.8, 19, 22.2, 25.4, 28.6]) out.push(W.box(d(v) - 0.06, d(v) + 0.06, 0, 0.08, 3.55, 4.2, MULLION), W.box(d(v) - 0.07, d(v) + 0.07, 0.05, 1.15, 4.08, 4.24, MULLION));
  for (const v of [12.6, 15.8, 19, 22.2, 25.4, 28.6]) near.push(W.box(d(v) - 0.05, d(v) + 0.05, 0.6, 1.1, 4.06, 4.08, '#e6dcc8'));
  return [...out, ...nearOnly(near)];
}

const TEXT = 'JACKMAN LAW BUILDING';
export function name(F: Frame, s0: number, s1: number, y: number, size: number, t: number, colour: string, o: { bold?: number; deep?: number } = {}): RoofPart[] {
  const NARROW = 0.8, APART = 0.34, SPACE = 0.42, step = (c: string): number => (c === ' ' ? SPACE : textWidth(c, 1) * NARROW + APART), wide = [...TEXT].reduce((a, c) => a + step(c), -APART) * size, k = Math.min(1, (s1 - s0) / wide);
  let s = (s0 + s1) / 2 - (wide * k) / 2;
  return nearOnly([...TEXT].flatMap((c) => {
    const from = s, wall = { ...F.wall, at: (u: number, v: number) => F.wall.at(from + u * NARROW, v), at3: (u: number, v: number, h: number) => F.wall.at3(from + u * NARROW, v, h) };
    s += step(c) * size * k;
    return c === ' ' ? [] : lettering(wall, 0, y, size * k, c, colour, { bold: o.bold ?? 0.17, t: t - 0.01, deep: o.deep ?? 0.04 });
  }));
}

function forecourtDoors(): RoofPart[] {
  const D = LANDING.door, F = frame(CRESCENT, fore(D, LANDING.s - 0.05), fore(D, 2.2)), C = frame(CRESCENT, fore(D + 3, LANDING.s + 0.08), fore(D + 3, 2.05)), out: RoofPart[] = [], top = E(115.17);
  out.push(F.box(0, F.len, -0.1, 0.06, FLOOR - 0.1, 3.8, '#5c4c3c'), ...doors(F, 0.35, 2.15, FLOOR + 0.02, 3.65, 0.08), panes(F, [2.3, 3.3], FLOOR + 0.05, 3.65, 0.08, { colour: DOOR }));
  out.push(C.box(0, C.len, -2.95, 0, 3.82, top, SILVER), C.box(0.12, C.len - 0.12, -2.95, -0.12, 3.79, 3.82, SOFFIT_BRONZE), F.box(0, F.len, -0.15, 0.55, top, 5.75, PANEL), F.box(-0.02, F.len + 0.02, -0.3, 0.62, 5.72, 5.86, SILVER));
  for (const s of [0.45, C.len - 0.45]) out.push(drum(CRESCENT, C.w(s, -0.45), 0.06, FLOOR, 3.8, '#8f7f6b', 10));
  return [...out, ...nearOnly([C.box(C.len / 3, C.len / 3 + 0.012, -0.01, 0.004, 3.82, top, STEEL), C.box((2 * C.len) / 3, (2 * C.len) / 3 + 0.012, -0.01, 0.004, 3.82, top, STEEL), F.box(0.02, F.len, 0.55, 0.56, 4.95, 4.97, STEEL)]), ...name(C, 0.3, C.len - 0.3, 3.99, 0.21, 0, '#33302c')];
}

function courtDoors(): RoofPart[] {
  const w = SKY.off, F = frame(CRESCENT, west(SKY.d0 - 0.02, w), west(SKY.d0 - 0.02, 0)), V = frame(CRESCENT, west(31.3, 3.42), west(31.3, 0.02)), P = frame(CRESCENT, west(30.4, 3.42), west(30.4, 0.02)), out: RoofPart[] = [];
  out.push(F.box(-0.1, 0.85, -0.2, 0.14, 0, SKY.y + 0.1, WHITE), F.box(0.85, F.len, -0.2, 0.02, SKY.y - 0.1, SKY.y + 0.1, '#7a6b5a'));
  for (const [a, b] of [[4.4, 6.55], [6.62, 8.95], [9.02, 11.4]] as const) out.push(panes(F, [0.87, F.len - 0.02], a, b, 0.04, { bar: 0.06 }));
  out.push(P.box(0, P.len, -1.6, 0, 3.72, 4.32, '#a3978a'), P.box(0.1, P.len - 0.1, -0.9, -0.1, 3.69, 3.72, SOFFIT_BRONZE), P.box(0, 0.14, -0.9, 0, COURT, 3.72, '#6a5a49'), P.box(P.len - 0.14, P.len, -0.9, 0, COURT, 3.72, '#6a5a49'));
  out.push(V.box(0.1, V.len - 0.1, -0.12, 0.05, COURT - 0.05, 3.72, '#5c4c3c'), ...doors(V, 0.8, 2.6, COURT + 0.02, 3.5, 0.06), panes(V, [0.2, 0.68], COURT + 0.05, 3.5, 0.06, { colour: DOOR }), panes(V, [2.72, 3.2], COURT + 0.05, 3.5, 0.06, { colour: DOOR }));
  const R = frame(CRESCENT, west(29.6, 0.5), west(29.35, 0.5));
  out.push(R.box(0, R.len, 0, 0.2, COURT, 2.55, '#b3232c'), ...nearOnly([R.box(0.02, R.len - 0.02, 0.19, 0.21, 2.2, 2.45, '#3c6fc4')]));
  return [...out, ...name(P, 0.3, P.len - 0.3, 3.93, 0.2, 0, '#2f2b27')];
}

function roofsBetween(): RoofPart[] {
  const F = frame(CRESCENT, west(SKY.d1, 0.02), west(SKY.d0, 0.02)), len = F.len, n = 10, w = len / n, y = 11.2, out: RoofPart[] = [];
  const at = (s: number, t: number) => F.p(s, t, y + 0.2);
  out.push({ type: 'crystal', colour: '#b9bdbb', glass: '#6d868d', corners: [y, y + 0.2].flatMap((v) => [F.p(0, 0.05, v), F.p(len, 0.05, v), F.p(len, SKY.off - 0.05, v), F.p(0, SKY.off - 0.05, v)]), bands: range(n).map((i) => ({ from: at((i + 0.5) * w, 0.25), to: at((i + 0.5) * w, SKY.off - 0.25), width: w - 0.14 })) });
  out.push(...westLink());
  return out;
}
function westLink(): RoofPart[] {
  const D = frame(CRESCENT, GAP.north, GAP.south), S = frame(CRESCENT, GAP.south, GAP.mouth), U = frame(CRESCENT, GAP.mouth, [127.25, -340.6]), N = frame(CRESCENT, [138.6, -346.94], GAP.south), out: RoofPart[] = [], w = D.len;
  out.push(D.box(0, w, -0.05, 0.05, 0, GAP.y, '#4d4439'), ...doors(D, 0.3, w - 0.3, 0.12, 2.9, 0.06), D.box(0, w, 0, 0.5, 0, 0.12, SILVER), D.box(0, w, 0, 0.9, 3.05, 3.4, WHITE), D.box(-0.02, w + 0.02, -0.3, 0.15, GAP.y - 0.05, GAP.y + 0.12, STEEL));
  for (const [a, b] of [[3.5, 5.3], [5.36, 7.5]] as const) out.push(panes(D, [0.08, w / 2, w - 0.08], a, b, 0.06));
  out.push(S.box(0, S.len, -0.05, 0.08, 0, GAP.block, '#5a4c40'), U.box(-0.08, U.len, -0.1, 0.08, 5.72, GAP.block + 0.05, PANEL), N.box(0, N.len, -0.05, 0.08, GAP.y, GAP.block, PANEL));
  out.push(...[S, U, N].map((F) => F.box(-0.05, F.len + 0.05, -0.3, 0.12, GAP.block, GAP.block + 0.12, STEEL)));
  return [...out, ...nearOnly([U.box(U.len * 0.36, U.len * 0.36 + 0.02, 0.07, 0.085, 5.72, GAP.block, STEEL), U.box(0, U.len, 0.07, 0.085, 8.5, 8.52, STEEL)])];
}

export const base = (): RoofPart[] => [...crescentBase(), ...prow(), ...hoskinEnd(), ...courtBase(), ...forecourtDoors(), ...courtDoors(), ...roofsBetween()];
