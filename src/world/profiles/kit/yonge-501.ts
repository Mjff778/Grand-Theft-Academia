import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { coat, letters, panes, patch, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { flatRoof } from './yonge-isabella-pieces.ts';
import { glassDoor, shopfront } from './yonge-wellesley-pieces.ts';
import { leaning, LIFT_Y5, NO_Y5, Y5 } from './yonge-college-plan.ts';

export const FIN = '#2d3339', ROOF = '#6f7377';
const BRICK = '#8a6759', SEAM = '#6f5349', MESH = '#9ba6a4', LINE = '#434e55', LOUVRE = '#4b535b', SLAT = '#2f363d', SILVER = '#87929a', GREEN = '#93a6c0', EDGE = '#b6cfcd', WHITE = '#c6cacb', RAIL = '#a6b7bf', UNDER = '#98909c', SOFFIT = '#8a92b0', FRAME = '#33393f', GLASS = '#4d5960', SKY = '#74838d', SHOP = '#48504f', STONE = '#5b5d5d', PANEL = '#5d666e', PAPER = '#a5b0ac', LIGHT = '#dcdedb', YELLOW = '#d3b03c', RED = '#a8342b', ORANGE = '#c4552f', BLUE = '#2f5fa8';
const K = houseKit(NO_Y5, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: false }), { slab, hull } = K, { front: A0, end: A1, south: B1, glass: G, mid: M, brick: R, tall: T, lean: L } = Y5, FLOOR = 2.95, HEAD = 4.2;
const say = (X: Side, s: number, y: number, size: number, text: string, colour: string, room: number, out = 0.16, bold = 0.2): RoofPart[] => letters(X.F, s, y, size, text, colour, out, room, bold);
const span = (X: Side, p: number, q: number): [number, number] => { const s = X.s(p), t = X.s(q); return s < t ? [s, t] : [t, s]; };

function mesh(X: Side, fins: readonly number[]): RoofPart[] {
  const l = len(X), y0 = HEAD + 0.2, y1 = 23.3, rows = range(14).map((i) => y0 + 0.45 + i * 1.36), at = fins.map((p) => X.s(p)).sort((p, q) => p - q);
  return [
    band(X, 0, l, y0, y1, 0.08, MESH, { closed: false }), ...patch(X.F, rows.map((y, i): Box => [0, l, y - (i % 3 ? 0.025 : 0.05), y + (i % 3 ? 0.025 : 0.05)]), LINE, 0.09), ...patch(X.F, at.slice(1).flatMap((q, i) => { const p = at[i]!, w = q - p; return w < 3 ? [] : [0.25, 0.75].map((k): Box => [p + w * k - 0.03, p + w * k + 0.03, y0, y1]); }), LINE, 0.095),
    ...at.map((s) => { const c = Math.min(l - 0.12, Math.max(0.12, s)); return bar(X.F, c - 0.15, c + 0.15, 0, G.top, 0.38, FIN); }), bar(X.F, 0, l, y1, G.top, 0.1, '#23282d'),
  ];
}
const canopy = (X: Side, s0: number, s1: number, out = 2.7): RoofPart[] => {
  const F = X.F, n = Math.max(1, Math.round((s1 - s0) / 12)), arms = Math.round((s1 - s0) / 2.6), w = (s1 - s0) / arms;
  return [
    ...range(n).map((i): RoofPart => { const p = s0 + ((s1 - s0) * i) / n, q = s0 + ((s1 - s0) * (i + 1)) / n; return { type: 'crystal', colour: GREEN, corners: [p, q].flatMap((s) => [F.at3(s, 0.1, 4.12), F.at3(s, out, 4.42), F.at3(s, out, 4.53), F.at3(s, 0.1, 4.23)]) }; }),
    { type: 'crystal', colour: EDGE, corners: [s0, s1].flatMap((s) => [F.at3(s, out, 4.4), F.at3(s, out + 0.06, 4.4), F.at3(s, out + 0.06, 4.56), F.at3(s, out, 4.56)]) },
    ...range(arms + 1).map((i): RoofPart => { const s = Math.min(s1 - 0.05, Math.max(s0 + 0.05, s0 + i * w)); return { type: 'crystal', colour: FIN, corners: [s - 0.05, s + 0.05].flatMap((u) => [F.at3(u, 0, 4.24), F.at3(u, out - 0.2, 4.5), F.at3(u, out - 0.2, 4.6), F.at3(u, 0, 4.85)]) }; }),
  ];
};
const corner = (b: number, k: number): RoofPart => hull(GREEN, ...[0, 0.11].flatMap((y): P3[] => [[A0, b, 4.12 + y], [A0 - 2.7, b, 4.42 + y], [A0 - 2, b + k * 2, 4.42 + y], [A0, b + k * 2.7, 4.42 + y]]));
const shop = (X: Side, p: number, q: number, n: number, o: { name?: string; colour?: string; size?: number; door?: number; board?: string; papered?: boolean } = {}): RoofPart[] => {
  const [s0, s1] = span(X, p, q), w = s1 - s0, c = (s0 + s1) / 2;
  return [
    ...shopfront(X.F, s0, s1, [0.12, HEAD - 0.1], n, { frame: FRAME, glass: SHOP, out: 0.02, rail: 2.85 }), ...(o.name ? [bar(X.F, s0, s1, 2.9, HEAD - 0.1, 0.13, o.board ?? '#24282c'), ...say(X, c, 3.2, o.size ?? 0.5, o.name, o.colour ?? LIGHT, w - 0.5, 0.14, 0.22)] : []),
    ...(o.papered ? patch(X.F, range(n).filter((i) => i % 3 !== 1).map((i): Box => [s0 + (i * w) / n + 0.12, s0 + ((i + 1) * w) / n - 0.12, 0.25, 2.7]), PAPER, 0.1) : []), ...(o.door === undefined ? [] : glassDoor(X.F, X.s(o.door), 1.1, 2.5, '#7e8589', GLASS, 0.09)),
  ];
};
const posters = (X: Side, at: readonly number[], w: number, y0: number, y1: number, colours: readonly string[]): RoofPart[] => at.flatMap((p, i) => { const s = X.s(p); return patch(X.F, [[s - w / 2, s + w / 2, y0, y1]], colours[i % colours.length]!, 0.14); });
const plate = (X: Side, p: number, y: number, r: number): RoofPart[] => { const s = X.s(p); return [...painted(X.F, [disc(s, y, r, 12)], '#b9a184', 0.14), ...painted(X.F, [disc(s, y, r * 0.82, 10)], '#a03c26', 0.15), ...painted(X.F, range(5).map((i) => disc(s + r * 0.45 * Math.cos(i * 1.26), y + r * 0.45 * Math.sin(i * 1.26), r * 0.2, 6)), '#c99a4c', 0.16)]; };

function box(): RoofPart[] {
  const W = K.west(A0, G.b0, B1), S = K.front(A0, A1, B1), E = K.east(A1, T.b1, B1), D = Y5.drive, floor = K.front(A0, D.a0, B1), back = K.front(D.a0, A1, D.b0), W2 = K.west(G.in, G.b0, T.b1);
  return [
    ...mesh(W, [-78.25, -71.7, -65.1, -58.5, -52.1, -46.05]), ...mesh(S, [2.0, 8.6, 14.7, 20.9, 27.0, 32.2, 37.35]), band(E, 0, len(E), D.clear, G.top, 0.08, FIN), sheet(K.east(A1, T.b0, D.b0), 0, D.b0 - T.b0, 0.2, G.top, { w: 0.08, h: 1.3, every: 1.8, floor: 1.36, sill: 0.03 }, MESH),
    slab(A0 - 0.9, G.b0 - 0.1, A1 + 0.1, B1 + 0.9, G.top, G.top + 0.55, '#363c42'), slab(A0 - 0.85, G.b0, A1, B1 + 0.85, G.top - 0.08, G.top + 0.02, SOFFIT), sheet(W2, 0, len(W2), G.top + 0.55, G.roof, { w: 1.7, h: 2.5, every: 1.85, floor: 3.1, sill: 0.2 }, FIN),
    ...canopy(W, -0.1, len(W)), ...canopy(S, 0, S.s(35.2)), corner(B1, 1),
    bar(W.F, 0, len(W), HEAD - 0.1, HEAD + 0.3, 0.14, FIN), ...shop(W, -51.8, -46.2, 5, { name: 'GRILL ME LATER', size: 0.48, door: -48.2 }), bar(W.F, ...span(W, -52.9, -51.8), 0, HEAD, 0.12, FIN), ...shop(W, -57, -52.9, 3), ...[-55.6, -54.4].flatMap((b) => glassDoor(W.F, W.s(b), 1.1, 2.6, '#7e8589', GLASS, 0.09)), ...number(W.F, W.s(-56.3), 3.15, 0.36, '501', LIGHT, 0.14), ...say(W, W.s(-54.2), 3.15, 0.36, 'YONGE', LIGHT, 1.7, 0.14),
    bar(W.F, ...span(W, -58.9, -57), 0, HEAD, 0.12, '#8f9594'), ...shop(W, -64.7, -58.9, 4, { name: 'ONE STOP LATE', colour: RED, size: 0.42, door: -61.8 }), ...posters(W, [-64.1, -60.1, -59.4], 0.55, 0.3, 1.9, [RED, '#b9bcb8', RED]), bar(W.F, ...span(W, -65.6, -64.7), 0, HEAD, 0.12, FIN), ...shop(W, -71.2, -65.6, 5, { papered: true }), bar(W.F, ...span(W, -72.1, -71.2), 0, HEAD, 0.12, FIN), ...shop(W, -77.7, -72.1, 5, { papered: true, door: -74.4 }), bar(W.F, ...span(W, G.b0, -77.7), 0, HEAD, 0.12, FIN),
    bar(floor.F, 0, len(floor), HEAD - 0.1, HEAD + 0.3, 0.14, FIN), ...[2.4, 8.55, 14.5, 20.0, 22.1, 28.1, 31.8].map((a) => bar(S.F, S.s(a) - 0.4, S.s(a) + 0.4, 0, HEAD, 0.2, FIN)), ...shop(S, 2.9, 8.1, 4, { name: 'GRILL ME LATER', size: 0.48, door: 5.6 }), ...posters(S, [3.6, 7.4], 0.7, 0.9, 2.5, [RED, '#c49a45']), ...shop(S, 9, 14.1, 5), ...shop(S, 14.9, 19.6, 4), ...painted(S.F, range(4).map((i) => disc(S.s(17.3), 3.3, 0.8 - i * 0.18, 14)).map((p) => p.map(([s, y]): Pt => [s, y])).slice(0, 1), '#59626a', 0.13), ...shop(S, 22.5, 27.7, 4, { name: 'BARBERSHOP', size: 0.5, door: 23.3 }), ...shop(S, 28.5, 31.4, 3), ...[22.7, 27.5].flatMap((a) => [bar(S.F, S.s(a) - 0.07, S.s(a) + 0.07, 1.9, 2.7, 0.24, LIGHT), ...patch(S.F, [2.05, 2.35].map((y): Box => [S.s(a) - 0.07, S.s(a) + 0.07, y, y + 0.12]), RED, 0.25)]),
    bar(back.F, 0, len(back), 0, LIFT_Y5[0]!.clear, 0.05, '#3a3f44'), bar(back.F, 0.7, 4.4, 0.02, 3.4, 0.1, '#7d8284'), ...patch(back.F, range(9).map((i): Box => [0.7, 4.4, 0.4 + i * 0.33, 0.43 + i * 0.33]), '#62676a', 0.11), slab(Y5.drive.a0 + 0.05, D.b0 + 0.05, A1 - 0.05, B1 - 0.05, D.clear - 0.12, D.clear + 0.02, SOFFIT), slab(A1 - 0.6, B1 - 0.75, A1 - 0.1, B1 - 0.25, 0, D.clear, FIN),
  ];
}
function middle(): RoofPart[] {
  const X = K.west(A0, M.b0, G.b0), F = X.F, l = len(X), y0 = HEAD + 0.35, y1 = M.louvre, T0 = K.west(M.in, M.b0, G.b0), n = 13, w = l / n, pale = [0, 2, 4, 7, 9, 12];
  return [
    band(X, 0, l, y0, y1, 0.08, LOUVRE, { closed: false }), ...patch(F, pale.map((i): Box => [i * w + 0.05, (i + 1) * w - 0.05, y0, y1]), SILVER, 0.085), ...patch(F, range(44).map((i): Box => [0, l, y0 + 0.08 + i * 0.212, y0 + 0.16 + i * 0.212]), SLAT, 0.095), ...patch(F, [6, 12.8].map((s): Box => [s, s + 0.35, y0, y1]), WHITE, 0.1), ...patch(F, range(n + 1).map((i): Box => [Math.max(0, i * w - 0.03), Math.min(l, i * w + 0.03), y0, y1]), SLAT, 0.105), bar(F, 0, l, HEAD - 0.1, y0, 0.14, FIN),
    bar(F, 0, l, y1 - 0.1, y1 + 0.12, 0.12, FIN), bar(F, 0, l, y1 + 0.12, y1 + 1.15, 0.0, RAIL, -0.06), sheet(T0, 0, len(T0), y1, 24.8, { w: 2.05, h: 5.0, every: 2.18, floor: 5.4, sill: 0.25 }, FRAME), slab(1.1, M.b0 - 0.2, M.in, G.b0 - 0.05, 25.1, M.top + 0.1, '#3f454b'), slab(1.15, M.b0 - 0.15, M.in, G.b0 - 0.1, 25.0, 25.12, SOFFIT), ...[-94.5, -82].map((b) => slab(4.6, b - 0.25, 5.1, b + 0.25, y1, 25.1, '#8d9297')),
    ...canopy(X, 0, l), ...shop(X, -97.8, -92.3, 4, { name: 'CLOUD DEPT', colour: '#5f8fc8', size: 0.55 }), ...posters(X, [-96.6, -93.7], 2.5, 0.25, 2.6, [BLUE]), ...say(X, X.s(-95.1), 1.5, 0.3, 'NOT FOR MINORS', LIGHT, 2.6, 0.16), bar(F, ...span(X, -92.3, -91.7), 0, HEAD, 0.12, FIN),
    ...shop(X, -91.7, -84.4, 6, { name: 'TEMPURA TERRIER', colour: ORANGE, size: 0.56, door: -85.4 }), ...posters(X, [-90.9, -89.4, -87.9, -86.8], 0.6, 0.9, 2.2, ['#b98a4a', RED, '#c4b08a', '#8c5a2c']), ...patch(F, [[...span(X, -91.6, -86.2), 0.14, 0.6]], RED, 0.12), ...shop(X, -84.2, -79, 4, { name: 'OI TEA', size: 0.5, door: -79.9 }), bar(F, ...span(X, -79, G.b0), 0, HEAD, 0.12, FIN),
  ];
}
function brick(): RoofPart[] {
  const W = K.west(R.a0, R.b0, M.b0), N = K.back(R.a0, A1, R.b0), w = 2.4, y1 = 13.0, west = [-131, -127.6, -122, -118.7, -113.1, -109.7, -104.2, -100.7], north = [3.95, 7.45, 13.4, 17.1, 22.8, 26.2, 32.0, 35.5], top = R.top + 0.25;
  const Sw = K.west(R.in, R.set, M.b0), Sn = K.back(R.in, A1, R.set), Se = K.east(A1, R.set, M.b0), E = K.east(A1, R.b0, M.b0);
  return [
    ...([[W, west, [-124.8, -115.8, -107]], [N, north, [10.5, 19.5, 29]]] as const).flatMap(([X, list, joints]): RoofPart[] => {
      const at = list.map((p) => X.s(p)), l = len(X), holes = at.map((s): Box => [s - w / 2, s + w / 2, 0.45, y1 + 0.2]);
      return [
        ...coat(X.F, [0, l, 0.45, top], holes, BRICK, SEAM, 'brick', 0.13), bar(X.F, 0, l, 0, 0.45, 0.16, STONE), bar(X.F, 0, l, top, top + 0.14, 0.18, FRAME), ...patch(X.F, joints.map((p): Box => [X.s(p) - 0.06, X.s(p) + 0.06, 0.45, top]), SEAM, 0.14), ...patch(X.F, [[0, l, 6.9, 6.94], [0, l, 10.0, 10.04]] as Box[], SEAM, 0.137),
        panes(X.F, at.flatMap((s): Light[] => [[s, w, 0.5, 3.85], [s, w, 4.3, 6.9], [s, w, 6.98, 9.9], [s, w, 9.98, y1 + 0.15]]), FRAME, SKY, [1], 0.0), ...at.map((s) => bar(X.F, s - w / 2, s + w / 2, 3.8, 4.35, 0.08, FRAME)), ...at.flatMap((s) => [bar(X.F, s - w / 2 - 0.02, s - w / 2 + 0.17, 0.45, y1 + 0.2, 0.17, FRAME), bar(X.F, s + w / 2 - 0.17, s + w / 2 + 0.02, 0.45, y1 + 0.2, 0.17, FRAME)]), ...canopy(X, X === W ? 0 : -0.1, l),
      ];
    }),
    corner(R.b0, -1),
    ...[Sw, Sn, Se].flatMap((X, k) => { const l = len(X), p = k === 0 ? 3.1 : 0.2, q = k === 1 ? l - 2.6 : l - 0.2, n = Math.round((q - p) / 2.75); return [bar(X.F, 0, l, R.top, R.storey, 0.04, PANEL), panes(X.F, range(n).map((i): Light => [p + ((i + 0.5) * (q - p)) / n, (q - p) / n - 0.35, R.top + 1.4, R.storey - 1.55]), FRAME, SKY, [1, 0.35, 1], 0.05), ...range(n + 1).map((i) => { const s = p + (i * (q - p)) / n; return bar(X.F, s - 0.12, s + 0.12, R.top, R.storey, 0.45, FIN); }), bar(X.F, 0, l, R.storey - 0.35, R.storey + 0.15, 0.55, PANEL)]; }),
    ...[W, N].map((X) => bar(X.F, 0.2, len(X) - 0.2, top + 0.14, top + 0.75, -0.15, RAIL, -0.21)), band(E, 0, len(E), 0, 4.4, 0.06, STONE, { closed: false }), sheet(E, 0, len(E), 4.4, top, { w: 1.6, h: 2.2, every: 4.4, floor: 4.9, sill: 1.2, surface: 'brick', mortar: SEAM }, BRICK),
    ...say(W, W.s(-127.6), 3.2, 0.5, 'YO BOWL', LIGHT, 2.9, 0.19), ...painted(W.F, [disc(W.s(-129.4), 3.45, 0.3, 10)], RED, 0.19), ...glassDoor(W.F, W.s(-127.6), 1.7, 2.6, '#7e8589', GLASS, 0.1, 0.05), ...plate(W, -131, 1.4, 0.62), ...glassDoor(W.F, W.s(-122), 1.7, 2.6, '#7e8589', GLASS, 0.1, 0.05), ...patch(W.F, [[W.s(-118.7) - 0.85, W.s(-118.7) + 0.85, 0.65, 3.6]], YELLOW, 0.14), ...say(W, W.s(-118.7), 2.95, 0.36, 'NOW', FIN, 1.4, 0.15), ...say(W, W.s(-118.7), 2.4, 0.36, 'OPEN', FIN, 1.4, 0.15), ...say(W, W.s(-118.7), 1.3, 0.3, 'FIT FOR LEASE', FIN, 1.5, 0.15), ...patch(W.F, [[W.s(-113.1) - 0.4, W.s(-113.1) + 0.4, 0.7, 2.6]], YELLOW, 0.14),
    bar(W.F, W.s(-124.4), W.s(-118.9), 4.95, 6.3, 0.2, '#3a3226'), ...say(W, W.s(-121.65), 5.15, 0.95, 'FIT FOR LEASE', YELLOW, 5.3, 0.3, 0.26), bar(W.F, W.s(-118.4), W.s(-116.5), 4.85, 6.4, 0.3, '#4b5358'), ...say(W, W.s(-117.45), 5.75, 0.4, 'OPEN', LIGHT, 1.5, 0.31), ...say(W, W.s(-117.45), 5.1, 0.4, 'ALL NIGHT', LIGHT, 1.6, 0.31),
    bar(W.F, W.s(-109.7) - 1.7, W.s(-109.7) + 1.7, 3.0, 3.7, 0.24, '#2a2322'), ...say(W, W.s(-109.7), 3.3, 0.36, 'FIREDRILL', ORANGE, 2.8, 0.25, 0.24), ...say(W, W.s(-109.7), 3.05, 0.2, 'SUBS', YELLOW, 1.2, 0.25, 0.22), ...glassDoor(W.F, W.s(-109.7), 1.7, 2.6, '#7e8589', GLASS, 0.1, 0.05), ...posters(W, [-104.6, -100.9], 0.7, 1.0, 2.3, ['#c0a262', '#8fa33f']),
    ...plate(N, 3.8, 2.7, 0.75), ...plate(N, 7.0, 2.8, 0.55), ...plate(N, 13.4, 2.8, 0.72), ...say(N, N.s(13.4), 1.75, 0.34, 'NUMB NOODLE', RED, 1.9, 0.15, 0.24), ...patch(N.F, [[N.s(17.1) - 0.95, N.s(17.1) + 0.95, 0.65, 2.1]], PAPER, 0.14), ...glassDoor(N.F, N.s(26.2), 1.7, 2.6, '#7e8589', GLASS, 0.1, 0.05), bar(N.F, N.s(29.4), N.s(28.7), 1.9, 2.55, 0.17, '#1f2326'),
  ];
}
const ring = (path: readonly (readonly [number, number])[], y0: number, y1: number, colour: string): RoofPart => K.course(path, y0, y1, 0, colour, undefined, undefined, { depth: 0.05, closed: false });
function towers(): RoofPart[] {
  const out = 1.5, C = T.crown, low = R.storey, n = Math.floor((L.steps[7][1] - 1.5 - low) / FLOOR), up = range(n).map((k) => low + 1.9 + k * FLOOR), c0 = L.b0 - out, c1 = L.b1 + out, e = L.a1 + out, y0 = G.roof + 0.4, tall = range(Math.floor((T.top - y0) / FLOOR)).map((k) => y0 + 1.2 + k * FLOOR), a0 = T.a0 - out, a1 = A1 + out, b1 = T.b1 + out, h = [T.a0, 13.4, 19.4, 25.4, 31.4, A1];
  const wall = (X: Side, p: number, q: number, colour = PANEL, sill = 0.45, tallness = 2.2, every = 1.9): RoofPart => { const k = Math.max(1, Math.round(len(X) / every)), w = len(X) / k; return sheet(X, 0, len(X), p, q, { w: w - 0.12, h: tallness, every: w, floor: FLOOR, sill }, colour); };
  return [
    ...up.flatMap((y): RoofPart[] => { const a = leaning(y) - out, path = [[e, c0], [a, c0], [a, c1], [e, c1], [e, c0]] as const; return [slab(a + 0.03, c0 + 0.03, e - 0.03, c1 - 0.03, y - 0.32, y, UNDER), ring(path, y - 0.33, y + 0.06, WHITE), ring(path, y + 0.06, y + 1.05, RAIL)]; }),
    ...L.steps.flatMap(([a, top], i) => { const p = i ? L.steps[i - 1]![1] : low, z = L.steps[i + 1]?.[0] ?? L.a1; return [wall(K.west(a, L.b0, L.b1), p, top), ...(z - a > 1 ? [wall(K.back(a, z, L.b0), low, top), wall(K.front(a, z, L.b1), low, top)] : [])]; }), wall(K.east(L.a1, L.b0, L.b1), low, L.steps[7][1]),
    ...(() => { const a = 19.5, y = up.at(-1)! + 1.4; return [K.west(a, L.b0, L.b1), K.back(a, L.a1, L.b0), K.front(a, L.a1, L.b1), K.east(L.a1, L.b0, L.b1)].flatMap((X) => [band(X, 0, len(X), y, L.steps[7][1] + 0.6, 0.2, '#2f353b', { closed: false }), ...patch(X.F, range(4).map((i): Box => [0, len(X), y + 0.8 + i * 1.1, y + 0.86 + i * 1.1]), '#59626a', 0.21)]); })(),
    ...tall.flatMap((y): RoofPart[] => { const path = [[a0, T.b0], [a0, b1], [a1, b1], [a1, T.b0]] as const; return [slab(a0, T.b0, a1, b1, y - 0.3, y, WHITE), ring(path, y + 0.05, y + 1.08, RAIL)]; }),
    ...[K.west(T.a0, T.b0, T.b1), K.front(T.a0, A1, T.b1), K.east(A1, T.b0, T.b1)].map((X) => wall(X, G.top + 0.6, T.top)), ...h.slice(1).map((q, i) => sheet(K.back(h[i]!, q, T.b0), 0, q - h[i]!, M.top - 5, T.top, { w: 1.3, h: 1.75, every: 1.5, floor: FLOOR, sill: i % 2 ? 0.4 : 1.0 }, i % 2 ? PANEL : '#8f9ca6')),
    ...[K.west(C.a0, C.b0, C.b1), K.front(C.a0, C.a1, C.b1), K.east(C.a1, C.b0, C.b1), K.back(C.a0, C.a1, C.b0)].flatMap((X) => [sheet(X, 0, len(X), T.top, C.top - 1, { w: 1.75, h: 4.1, every: 1.9, floor: 4.4, sill: 0.2 }, '#8b99a3'), bar(X.F, 0, len(X), C.top - 1, C.top + 0.3, 0.3, FIN)]), ...flatRoof(K, [T.a0, T.b0, A1, T.b1], T.top, ROOF, WHITE), slab(C.a0, C.b0, C.a1, C.b1, C.top, C.top + 0.1, ROOF), hull('#4a5157', ...([[L.steps[7][0], L.b0, 87.5], [L.a1, L.b0, 87.5], [L.a1, L.b1, 87.5], [L.steps[7][0], L.b1, 87.5]] as P3[]).flatMap(([a, b, y]): P3[] => [[a, b, y], [a, b, y + 0.1]])),
    sheet(K.east(A1, M.b0, T.b0), 0, len(K.east(A1, M.b0, T.b0)), 0.3, M.low, { w: 1.6, h: 1.6, every: 3.2, floor: 4.4, sill: 1.6 }, PANEL), band(K.east(A1, Y5.drive.b0, T.b1), 0, 3.5, 0, 4.4, 0.02, FIN),
  ];
}
export const parts501 = (): RoofPart[] => [...box(), ...middle(), ...brick(), ...towers()];
