import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { len } from './elm-street-pieces.ts';
import { coat, panes, patch, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { board, flatRoof, plant, roundSign } from './yonge-isabella-pieces.ts';
import { N543, NO_543 } from './yonge-maitland-plan.ts';
import { glassDoor, shopfront } from './yonge-wellesley-pieces.ts';

export const BUFF = '#a19178', SEAM_543 = '#7f7462', ROOF_543 = '#8f887a';
const COLUMN = '#8d8e8b', BARS = '#9b9b95', DARK = '#3a4147', CLOUD = '#8f9599', SPANDREL = '#747370', DUSK = '#605f5e', BASE = '#45494f', PLINTH = '#59636e', ALU = '#a4a7a7', PANEL = '#8d9090', SHOP = '#544f45', AWNING = '#5f6664', WHITE = '#c9c9c4', CREAM = '#bbb096', SOFFIT = '#93a6c0', METAL = '#978b73', STUCCO = '#86847f', INK = '#2b2d30';
const K = houseKit(NO_543, { brick: BUFF, mortar: SEAM_543, frame: ALU, sill: false }), { slab, hull } = K, H = N543, P = H.porch, FOOT = 5.25;
const VISION = [[5.35, 6.85], [8.55, 9.95], [11.85, 13.3]] as const, BLANK = [[6.85, 8.55], [9.95, 11.85], [13.3, 14.8]] as const;

function curtain(X: Side, at: readonly number[], lights: readonly number[], seed = 0): RoofPart[] {
  const F = X.F, cells = at.slice(1).flatMap((q, i) => { const p = at[i]!, n = lights[i]!, w = (q - p) / n; return range(n).map((k) => [p + k * w, p + (k + 1) * w, i * 4 + k + seed] as const); }), l0 = at[0]!, l1 = at[at.length - 1]!;
  const tint = (k: number, r: number): string => { const v = (k * 7 + r * 5 + ((k * k) % 11)) % 9; return v < 4 ? DARK : v < 7 ? CLOUD : v === 7 ? '#6d757a' : '#a9aba6'; };
  const lit = new Map<string, Light[]>(); cells.forEach(([p, q, k]) => VISION.forEach(([y0, y1], r) => { const c = tint(k, r); lit.set(c, [...(lit.get(c) ?? []), [(p + q) / 2, q - p, y0, y1]]); }));
  return [
    ...[...lit].map(([c, list]) => panes(F, list, BARS, c, [1], 0.07)), ...BLANK.flatMap(([y0, y1], r) => [...patch(F, cells.map(([p, q]): Box => [p, q, y0, y1]), SPANDREL, 0.09), ...patch(F, cells.filter(([, , k]) => (k + r) % 3 === 0).map(([p, q]): Box => [p, q, y1 - 0.55, y1]), DUSK, 0.1)]),
    ...cells.map(([p]) => bar(F, p - 0.035, p + 0.035, FOOT, 14.8, 0.18, BARS, 0)), ...[...VISION.flat(), 14.8].map((y) => bar(F, l0, l1, y - 0.035, y + 0.035, 0.15, BARS, 0)), ...at.map((s) => bar(F, Math.max(0, s - 0.17), Math.min(len(X), s + 0.17), FOOT, 14.85, 0.2, COLUMN)), bar(F, l0, l1, 14.8, 14.98, 0.22, '#4d5052'), bar(F, l0, l1, FOOT - 0.02, FOOT + 0.1, 0.21, '#4d5052'),
  ];
}
const awning = (b0: number, b1: number): RoofPart => hull(AWNING, ...([[b0 + 0.25, b1 - 0.25, 0, FOOT - 0.02], [b0, b1, -1.0, 3.5], [b0, b1, -1.0, 3.44], [b0, b1, 0, 3.44]] as const).flatMap(([p, q, a, y]): P3[] => [[a, p, y], [a, q, y]]));
const grid = (X: Side, s0: number, s1: number): RoofPart[] => { const w = (s1 - s0) / 3; return [
  ...shopfront(X.F, s0, s1, [1.42, 3.5], 3, { frame: ALU, glass: SHOP, stall: BASE, out: 0.05 }), bar(X.F, s0, s1, 0.38, 1.4, 0.08, ALU), ...patch(X.F, range(3).map((i): Box => [s0 + i * w + 0.06, s0 + (i + 1) * w - 0.06, 0.46, 1.33]), PANEL, 0.095), ...patch(X.F, [2.1, 2.8].map((y): Box => [s0, s1, y - 0.03, y + 0.03]), ALU, 0.11),
]; };
function front(): RoofPart[] {
  const X = K.west(0, H.b0, 0), F = X.F, S = (b: number): number => b - H.b0, shops = [[-21.75, -17.15], [-15.9, -11.85], [-10.7, -6.4]] as const, L = len(X);
  const holes: Box[] = [[S(-30.95), S(-27.75), 0, FOOT], [S(P.b0), S(P.b1), 0, FOOT], ...shops.map(([p, q]): Box => [S(p), S(q), 0, 3.6]), [S(-4.95), S(-0.85), 0, FOOT]], piers = [[0, S(-30.95)], [S(-27.75), S(P.b0)], [S(P.b1), S(-21.75)], [S(-17.15), S(-15.9)], [S(-11.85), S(-10.7)], [S(-6.4), S(-4.95)], [S(-0.85), L]] as const;
  const tilted = (c: number, y: number, size: number, text: string, room: number): RoofPart[] => {
    const out = (yy: number): number => 1.03 - ((yy - 3.5) / (FOOT - 3.52)) * 1.0, l = letters(F, c, y, size, text, WHITE, 0, room, 0.15);
    return l.map((p) => (p.type === 'scoreLines' ? { ...p, out: 0.02, faces: p.faces.map((q) => q.map((v) => { const o = F.at3(0, 0, 0), u = F.at3(0, 1, 0), t = out(v[1]); return [v[0] + (u[0] - o[0]) * t, v[1], v[2] + (u[2] - o[2]) * t] as typeof v; })) } : p)); };
  return [
    ...curtain(X, [0, 4.6, 9.2, 14.8, 20.4, 25.85, L], [3, 3, 4, 4, 4, 4]),
    ...coat(F, [0, L, 0, FOOT], holes, BUFF, SEAM_543, 'brick', 0.06), ...piers.flatMap(([p, q]) => [bar(F, p, q, 0.38, 1.05, 0.09, BASE), ...patch(F, [[p, q, 0.7, 0.72]], '#6b6f74', 0.1)]), ...piers.map(([p, q]) => bar(F, p, q, 0, 0.38, 0.12, PLINTH)), ...shops.flatMap(([p, q]) => [bar(F, S(p), S(q), 0, 0.38, 0.12, PLINTH), ...grid(X, S(p), S(q))]),
    ...([[-22.55, -17.35], [-16.15, -11.7], [-10.95, -5.95]] as const).map(([p, q]) => awning(p, q)), ...tilted(S(-19.95), 4.0, 0.24, 'WINE SPIRITS BEER', 3.4), ...tilted(S(-13.95), 4.05, 0.72, 'LCB OH', 3.0), ...tilted(S(-8.45), 4.0, 0.22, 'VINS SPIRITUEUX BIERES', 3.8),
    ...number(F, S(-22.7), 3.0, 0.3, '547', INK, 0.075), ...number(F, S(-6.0), 3.0, 0.3, '543', INK, 0.075), ...number(F, S(-31.45), 3.0, 0.27, '549', INK, 0.075), ...[-22.2, -16.4, -11.2, -5.5].map((b) => bar(F, S(b) - 0.14, S(b) + 0.14, 3.75, 3.95, 0.24, '#3c3f42')),
    bar(F, S(-4.95), S(-0.85), 3.55, FOOT, 0.05, '#97835f'), ...board(F, { s0: S(-4.85), s1: S(-0.95), y0: 4.35, y1: 5.22, out: 0.18, ground: CREAM }, [{ text: 'TREMOLO', size: 0.42, y: 4.7, ink: INK, c: S(-2.4), room: 2.6, bold: 0.24 }, { text: 'INSTITUTE OF SOUND', size: 0.15, y: 4.47, ink: INK, c: S(-2.4), room: 2.3 }]),
    ...painted(F, range(9).map((i): Pt[] => { const s = S(-4.72) + (i % 3) * 0.27, y = 4.44 + Math.floor(i / 3) * 0.24; return i % 2 ? [[s, y], [s + 0.24, y], [s, y + 0.22]] : [[s + 0.24, y], [s + 0.24, y + 0.22], [s, y + 0.22]]; }), '#a03c33', 0.19).map((p, i) => ({ ...p, colour: ['#a03c33', '#5a4a86', '#3e7d6c', '#b8803a'][i % 4]! })),
    bar(F, S(-3.9), S(-1.9), 3.7, 4.25, 0.2, '#3b3e41'), ...patch(F, [[S(-3.83), S(-1.97), 3.76, 4.19]], '#c4c7c8', 0.21), bar(F, S(-4.9), S(-3.25), 0.02, 3.5, 0.03, ALU), ...patch(F, [[S(-4.82), S(-3.33), 2.62, 3.4]], SHOP, 0.04), ...glassDoor(F, S(-4.5), 0.78, 2.5, ALU, SHOP, 0.05), ...glassDoor(F, S(-3.68), 0.78, 2.5, ALU, SHOP, 0.05),
    bar(F, S(-3.25), S(-0.85), 0, 0.38, 0.12, PLINTH), bar(F, S(-3.25), S(-0.85), 0.38, 1.4, 0.08, '#a3a6a6'), ...shopfront(F, S(-3.22), S(-0.9), [1.4, 3.5], 2, { frame: ALU, glass: '#747a7a' }), ...patch(F, [[S(-3.2), S(-0.92), 2.1, 2.16], [S(-3.2), S(-0.92), 2.8, 2.86]], ALU, 0.12),
    bar(F, S(-30.95), S(-27.75), 0, 3.6, 0.04, ALU), ...board(F, { s0: S(-31.05), s1: S(-27.65), y0: 3.55, y1: 5.2, out: 0.26, ground: '#28593f' }, [{ text: 'DOLLARDRAMA', size: 0.42, y: 4.25, ink: '#c3a64c', room: 3.0, bold: 0.17 }]), ...shopfront(F, S(-30.9), S(-29.9), [0.1, 3.5], 1, { frame: ALU, glass: SHOP, rail: 2.55 }), ...shopfront(F, S(-29.9), S(-27.8), [2.55, 3.5], 2, { frame: ALU, glass: SHOP }), ...[-29.4, -28.35].flatMap((b) => glassDoor(F, S(b), 1.0, 2.5, ALU, SHOP, 0.07)), ...patch(F, [[S(-30.7), S(-30.1), 1.2, 2.0]], '#5d8a5f', 0.13), ...patch(F, [[S(-28.6), S(-28.1), 1.3, 1.8]], WHITE, 0.09),
    ...roundSign(F, S(-31.25), 4.6, 0.42, 0.72, '#28593f', '#c3a64c'), ...roundSign(F, S(-22.5), 4.75, 0.5, 0.85, INK, '#6a7071'), ...roundSign(F, S(-11.3), 4.75, 0.5, 0.85, INK, '#6a7071'),
  ];
}
function porch(): RoofPart[] {
  const B = K.west(P.a1, P.b0, P.b1), N = K.front(0, P.a1, P.b0), Z = K.back(0, P.a1, P.b1), l = len(B), X = K.west(0, H.b0, 0), c = P.b0 - H.b0 + l / 2;
  return [
    ...[N, Z].flatMap((W) => [bar(W.F, 0, P.a1, 1.05, P.clear, 0.06, BUFF), bar(W.F, 0, P.a1, 0, 1.05, 0.09, BASE), ...patch(W.F, range(7).map((i): Box => [0, P.a1, 1.3 + i * 0.35, 1.315 + i * 0.35]), SEAM_543, 0.07)]), bar(B.F, 0, l, 0, P.clear, 0.02, BUFF), bar(B.F, 0.5, l - 0.6, 0, 3.1, 0.06, ALU), ...shopfront(B.F, 0.55, l - 0.65, [2.45, 3.05], 3, { frame: ALU, glass: SHOP }), ...range(3).flatMap((i) => glassDoor(B.F, 1.08 + i * 1.03, 0.98, 2.4, ALU, SHOP, 0.08)),
    slab(0.02, P.b0 + 0.02, P.a1, P.b1 - 0.02, P.clear - 0.1, P.clear + 0.02, SOFFIT), slab(0, P.b0, P.a1, P.b1, 0, 0.03, '#8f8c86'), slab(-1.05, P.b0 - 0.75, 0.02, P.b1 + 0.45, P.clear, P.clear + 0.24, '#8b8f92'), slab(-1.02, P.b0 - 0.72, 0.02, P.b1 + 0.42, P.clear - 0.06, P.clear, SOFFIT),
    bar(X.F, P.b0 - H.b0 - 0.1, P.b1 - H.b0 + 0.1, P.clear + 0.24, FOOT - 0.03, 0.3, '#7d8182'), ...letters(X.F, c + 0.03, 4.23, 0.92, 'LCB OH', '#4b4f51', 0.31, 3.7, 0.2), ...letters(X.F, c, 4.26, 0.92, 'LCB OH', '#c3c6c7', 0.42, 3.7, 0.15),
  ];
}
function rest(): RoofPart[] {
  const t = Math.tan(Math.PI / 180), e = H.end, N = K.side([e, H.b0 - e * t], [0, H.b0]), E = K.side([e, -e * t], [e, H.b0 - e * t]), S = K.side([0, 0], [e, -e * t]), n = len(N), l = len(E), s = (b: number): number => -b, SHUT = '#4a4d4f';
  const strips = ([[2.4, 9.2], [10.6, 17.4], [18.8, 25.6]] as const), rows = [[5.9, 7.35], [9.0, 10.45], [12.0, 13.45]] as const;
  return [
    ...curtain(N, [n - 5.6, n - 0.02], [4], 2), ...letters(N.F, n - 2.8, 10.4, 0.62, 'TREMOLO', INK, 0.19, 4.4, 0.2), ...coat(N.F, [0, n - 5.6, 0, 14.6], [], '#a3987f', '#8a806b', 'panel', 0.03), bar(N.F, n - 5.6, n, 0, FOOT, 0.03, '#a89d86'), bar(N.F, 0, n - 5.6, 14.6, 14.95, 0.08, '#6f6a5f'),
    ...coat(S.F, [0, n, 0, 14.6], [], '#948770', '#7c715f', 'brick', 0.02), bar(S.F, 0, n, 14.6, 14.95, 0.06, '#6f6a5f'),
    bar(E.F, 0, l, 5.2, 14.75, 0.05, METAL), ...patch(E.F, range(Math.floor(l / 0.78)).map((i): Box => [0.4 + i * 0.78 - 0.02, 0.4 + i * 0.78 + 0.02, 5.2, 14.75]), '#7d725d', 0.06), panes(E.F, strips.flatMap(([p, q]) => rows.map(([y0, y1]): Light => [(p + q) / 2, q - p, y0, y1])), '#7d725d', '#48525a', range(6).map(() => 1), 0.07), bar(E.F, 0, l, 14.7, 14.98, 0.14, '#6f6656'),
    bar(E.F, 0, l, 0, 5.2, 0.04, STUCCO), bar(E.F, 0, l, 5.12, 5.26, 0.1, '#6d655a'), ...([[4.2, 7.6, 3.3], [15.5, 18.6, 3.2]] as const).flatMap(([p, q, y]) => [...patch(E.F, [[p, q, 0.02, y]], '#4b4a48', 0.05), bar(E.F, p + 0.3, p + 1.3, 0.05, 2.3, 0.06, '#7d7360'), bar(E.F, p + 1.6, p + 2.6, 0.05, 2.3, 0.06, '#847a66')]), bar(E.F, 9.6, 13.2, 0.03, 3.5, 0.07, SHUT), ...patch(E.F, range(8).map((i): Box => [9.6, 13.2, 0.4 + i * 0.4, 0.43 + i * 0.4]), '#3a3d3f', 0.08), bar(E.F, 9.45, 9.6, 0, 3.6, 0.1, '#4d6b58'), bar(E.F, 13.2, 13.35, 0, 3.6, 0.1, '#4d6b58'), bar(E.F, 22, 23.1, 0.03, 2.3, 0.06, '#7d7360'), ...patch(E.F, [[19.6, 20.5, 1.4, 2.6]], WHITE, 0.05), bar(E.F, s(-8), s(-8.35), 6.9, 7.2, 0.3, '#5a5c5d'),
    ...flatRoof(K, [0.05, H.b0 + 0.05, e - 0.1, -0.65], H.roof, ROOF_543, '#6f6a5f', '', 0), slab(0, H.b0, 0.3, 0, H.roof, H.head, '#6d6e6d'), ...([H.front, H.rear] as const).flatMap((r) => [...flatRoof(K, [r.a0, r.b0, r.a1, r.b1], r.top, ROOF_543, '#7d7466', 'nesw', 0.2)]),
    ...([[4.5, -20, 3.2, 1.8, 1.4], [5, -11, 2.6, 2.0, 1.3], [10.5, -14, 2.2, 1.6, 1.5], [15.5, -17, 1.8, 7, 1.5], [21, -18.5, 5.5, 2.0, 1.6], [29.5, -23, 2.2, 6, 2.0], [18.5, -9.5, 2.2, 2.2, 2.0], [28, -12, 5, 1.6, 2.0], [21.5, -27.8, 6.5, 1.5, 1.8], [30, -5, 2.4, 1.8, 1.6]] as const).flatMap(([a, b, w, d, h], i) => plant(K, a, b, w, d, H.roof, h, i % 3 ? '#a3a5a2' : '#7f827f')), slab(12, -16.3, 27, -15.7, H.roof + 0.4, H.roof + 1.0, '#a9aba8'), slab(20.6, -26, 21.2, -10, H.roof + 0.4, H.roof + 1.0, '#a9aba8'),
  ];
}
export const parts543 = (): RoofPart[] => [...front(), ...porch(), ...rest()];
export const FRONT_543 = K.ab(0, -14);
