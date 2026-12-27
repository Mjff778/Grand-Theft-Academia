import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, painted, range, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { C231 as C, NO_231, PODIUM_231 } from './college-beverley-plan.ts';
import { len, sheet } from './elm-street-pieces.ts';
import { panes, patch, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';

export const GLAZED = '#8796a2', LINE = '#6d7a85', ROOF = '#8f8f8b';
const BRICK = '#594640', JOINT = '#4b3b36', STONE = '#c9c8c1', CLAY = '#94563d', FRAME = '#8b9399', PANE = '#4b5b69', DARK = '#33383c', WHITE = '#c6cace', K = houseKit(NO_231, { brick: BRICK, mortar: JOINT, frame: FRAME, sill: false }), { slab, course } = K, P = C.podium, T = C.tower, E = C.east;
const curtain = (S: Side, s0: number, s1: number, y0: number, y1: number, o: { every?: number; w?: number; h?: number; sill?: number; colour?: string; lines?: boolean } = {}): RoofPart[] => {
  const every = o.every ?? 1.38, colour = o.colour ?? GLAZED;
  return [
    sheet(S, s0, s1, y0, y1, { w: o.w ?? every - 0.18, h: o.h ?? 1.6, every, floor: C.floor, sill: o.sill ?? 1.08 }, colour),
    ...(o.lines === false ? [] : [{ type: 'scoreLines', dir: 'courses', pitch: C.floor, start: C.first % C.floor, width: 0.16, out: 0.16, colour: LINE, faces: [[S.F.at3(s0, 0, y0), S.F.at3(s1, 0, y0), S.F.at3(s1, 0, y1), S.F.at3(s0, 0, y1)]] } as RoofPart]),
  ];
};
const glassWalls = (): RoofPart[] => {
  const n = K.front(E.a0, T.a0, E.b1), m = K.front(T.a0, C.mid.a1, C.mid.b1), t = K.front(T.a0, C.strip.a0, T.b1), k = K.front(C.strip.a0, T.a1, C.strip.b1), w = K.east(T.a1, T.b0, C.strip.b1), lw = K.east(C.west.a1, C.west.b0, P.b0), e = K.west(T.a0, T.b0, T.b1), le = K.west(E.a0, E.b0, E.b1), s = K.back(T.a0, T.a1, T.b0), ls = K.back(E.a0, T.a0, E.b0), first = C.first;
  const juliet = (S: Side, list: readonly (readonly [s: number, w: number, floor: number])[]): RoofPart[] => painted(S.F, list.map(([p, q, f]): Pt[] => { const y = first + f * C.floor + 0.12; return [[p, y], [p + q, y], [p + q, y + 0.95], [p, y + 0.95]]; }), '#aebfc0', 0.2);
  return [
    ...curtain(n, 0, len(n), 4.75, C.mid.top), ...curtain(m, 0, len(m), P.top, C.mid.top), ...curtain(t, 0, len(t), C.mid.top, T.top), ...curtain(k, 0, len(k), P.top, C.strip.top - 1, { every: 1.2, w: 0.62, colour: '#7d868e' }),
    ...curtain(w, 0, len(w), P.top, T.top, { every: 2.05, w: 1.15, colour: '#7d868e' }), ...curtain(lw, 0, len(lw), 6, C.west.top), ...curtain(e, 0, len(e), E.top, T.top, { every: 2.4, w: 1.1, colour: '#868f97' }), ...curtain(le, 0, 13, 3.2, E.top, { every: 2.2, w: 1.0, colour: '#868f97' }), ...curtain(le, 17, len(le), 3.2, E.top, { every: 2.2, w: 1.0, colour: '#868f97' }),
    ...curtain(s, 0, len(s), 5.4, C.corner.top, { every: 1.7, w: 1.35, h: 2.1, sill: 0.25, lines: false }), ...curtain(ls, 0, len(ls), 5.4, E.top, { every: 1.7, w: 1.3 }), ...curtain(s, 4.2, len(s), C.corner.top, T.top, { every: 1.7, w: 1.35, h: 2.1, sill: 0.25, lines: false }),
    ...juliet(n, [[1.5, 2.7, -1], [0.2, 2.7, 0], [2.9, 2.7, 1], [1.5, 2.7, 2], [0.2, 4, 3]]), ...juliet(m, [[1.5, 5.4, 0], [8.4, 4.1, 0], [0, 4.1, 1], [5.6, 5.4, 1], [2.8, 6.9, 2], [11, 3, 2], [0.2, 5.4, 3], [8, 5.4, 3]]), ...juliet(t, range(10).map((i): [number, number, number] => [((i * 5) % 9) + 0.4, 4.1, i + 4])),
    ...([[[T.a0, T.b0], [T.a0, T.b1], [C.strip.a0, T.b1]], [[E.a0, E.b0], [E.a0, E.b1], [T.a0, E.b1], [C.mid.a1, E.b1]]] as AB[][]).map((p, i) => course(p, (i ? E.top : T.top) - 0.15, (i ? E.top : T.top) + 0.85, 0.16, WHITE, undefined, undefined, { depth: 0.35 })), course([[T.a1, C.strip.b0], [T.a1, C.corner.b1], [C.corner.a0, C.corner.b1]], T.top - 0.15, T.top + 0.85, 0.16, WHITE, undefined, undefined, { depth: 0.35 }), course([[C.strip.a0, C.strip.b1], [T.a1, C.strip.b1], [T.a1, C.strip.b0]], C.strip.top - 1, C.strip.top + 0.5, 0.16, WHITE, undefined, undefined, { depth: 0.35 }),
    course([[T.a1, C.corner.b1], [T.a1, T.b0], [C.corner.a0, T.b0]], C.corner.top - 0.15, C.corner.top + 0.9, 0.16, WHITE, undefined, undefined, { depth: 0.35 }), course([[C.west.a1, P.b0], [C.west.a1, C.west.b0], [T.a1, C.west.b0]], C.west.top - 0.15, C.west.top + 0.85, 0.16, WHITE, undefined, undefined, { depth: 0.35 }),
    ...([[T.a0 + 0.4, T.b0 + 0.4, C.corner.a0, T.b1 - 0.4, T.top], [E.a0 + 0.4, E.b0 + 0.4, T.a0, E.notch.b0 - 0.3, E.top]] as const).map(([a0, b0, a1, b1, y]) => slab(a0, b0, a1, b1, y, y + 0.12, '#6d6a55')), ...[[37, -22, 40, -18], [41.5, -15, 45, -11], [37, -14, 39.5, -10.5]].map(([a0, b0, a1, b1]) => slab(a0!, b0!, a1!, b1!, C.plant.top, C.plant.top + 1.7, '#a9adaf')),
  ];
};
const balconies = (): RoofPart[] => range(17).flatMap((i) => { const y = C.first - 2 * C.floor + i * C.floor; return (y > C.corner.top - 1 ? [[30.2, 43.4]] : [[30.2, 43.4], [44.8, 49.4]]).flatMap(([p, q]) => { const d = i % 3 === 1 ? 1.3 : 1.65; return [slab(p!, T.b0 - d, q!, T.b0, y - 0.2, y, '#bfc4d2'), slab(p!, T.b0 - d, q!, T.b0 - d + 0.08, y, y + 1.0, i % 2 ? '#b9c6ca' : '#c9cdd0')]; }); });

function bay(S: Side, top: readonly [number, number], low: readonly number[], w = 1.25): RoofPart[] {
  const F = S.F, s0 = top[0] - 0.95, s1 = top[1] + 0.95;
  return [
    panes(F, [...top.map((s): Light => [s, w, 9.95, 11.65]), ...low.map((s): Light => [s, 0.95, 6.0, 8.2])], '#9ba09f', PANE, [1], 0.1),
    ...top.map((s) => bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, 11.72, 12.18, 0.14, STONE)), bar(F, s0, s1, 9.7, 9.86, 0.18, STONE), ...patch(F, [[s0, s1, 9.16, 9.62]], CLAY, 0.08), bar(F, s0 - 0.1, s1 + 0.1, 8.32, 9.02, 0.14, STONE), bar(F, s0, s1, 5.72, 5.9, 0.18, STONE),
  ];
}
const podium = (): RoofPart[] => {
  const n = K.front(P.a0, P.a1 - P.cut, P.b1), w = K.east(P.a1, P.b0, P.b1 - P.cut), c = K.side(PODIUM_231[1]!, PODIUM_231[2]!), F = n.F, G = w.F, s = (x: number): number => x - 7.2, u = (x: number): number => x - 1.3, L = c.F.length;
  const shop = (p: number, q: number, ground: string, text: string, ink: string, o: { door?: 'l' | 'r'; size?: number } = {}): RoofPart[] => {
    const a = s(p), b = s(q), d = o.door === 'l' ? a + 0.15 : b - 1.15, size = o.size ?? 0.5;
    return [bar(F, a, b, 0.02, 4.85, 0.1, DARK), panes(F, [[(a + b) / 2, b - a - 0.2, 2.75, 3.75], ...(o.door === 'l' ? [[(a + 1.25 + b) / 2, b - a - 1.45, 0.45, 2.65]] : [[(a + b - 1.25) / 2, b - a - 1.45, 0.45, 2.65]]) as Light[]], DARK, '#4a565e', [1, 1, 1], 0.12), panes(F, [[d + 0.5, 1.0, 0.05, 2.65]], '#62696e', '#4a565e', [1], 0.14), bar(F, a + 0.1, b - 0.1, 3.85, 4.7, 0.24, ground), ...letters(F, (a + b) / 2, 4.28 - size / 2, size, text, ink, 0.27, (b - a) * 0.86, 0.22)];
  };
  return [
    course(PODIUM_231, 0, 12.75, 0.05, BRICK, 'brick', JOINT), course(PODIUM_231, 12.75, 13.55, 0.1, BRICK, 'brick', JOINT), course(PODIUM_231, 13.55, 13.72, 0.2, STONE, undefined, undefined, { depth: 0.5 }), course(PODIUM_231, 5.05, 5.25, 0.12, '#6b4a42'), slab(T.a1, P.b0, P.a1 - 0.4, -1.6, P.top, P.top + 0.1, ROOF),
    ...[7.4, 13.3, 19.2, 25, 29.4].map((x) => bar(F, s(x) - 0.05, s(x) + 0.65, 13.5, 14.0, 0.16, STONE, -0.4)),
    ...bay(n, [s(9.6), s(11.9)], [s(9.55), s(10.7), s(11.85)]), ...bay(n, [s(15.3), s(17.5)], [s(15.25), s(16.4), s(17.55)]), ...bay(n, [s(21), s(23.1)], [s(20.9), s(22.05), s(23.2)]), ...bay(n, [s(26.4), s(28.4)], [s(26.25), s(27.4), s(28.55)]),
    ...shop(8.3, 12.6, '#33413a', 'SHISH HAPPENS', '#e8e4da', { door: 'r' }), ...shop(14, 18.6, '#d5cfc6', 'JUST DESSERTS', '#4a3a34', { door: 'l' }), ...shop(19.9, 24.4, '#b8302b', 'RAMEN CALM', '#eee9df'), ...shop(25.6, 29.4, '#2e3134', 'WRAP STAR', '#e8e6e0'),
    panes(c.F, [[L / 2, 1.1, 9.95, 11.65], [L / 2, 1.1, 6.0, 8.2], [L / 2, 1.3, 0.05, 2.65], [L / 2, 1.5, 2.8, 3.8]], '#7c8285', PANE, [1], 0.12), ...[[11.72, 12.18], [8.32, 9.02], [9.7, 9.86], [5.72, 5.9]].map(([y0, y1]) => bar(c.F, 0.3, L - 0.3, y0!, y1!, 0.15, STONE)),
    ...bay(w, [u(2.9), u(4.8)], [u(2.75), u(3.8), u(4.85)], 1.15), ...bay(w, [u(7.8), u(9.5)], [u(7.6), u(8.65), u(9.7)], 1.1), ...bay(w, [u(12.6), u(14.6)], [u(12.5), u(13.55), u(14.6)], 1.15), ...bay(w, [u(17.7), u(19.6)], [u(17.55), u(18.6), u(19.65)], 1.15),
    panes(G, [[u(3.75), 3.4, 0.5, 3.7], [u(7.6), 1.6, 0.5, 3.7]], DARK, '#4a565e', [1, 1], 0.12), ...patch(G, [[u(2.2), u(3.65), 0.6, 2.7], [u(3.85), u(5.3), 0.6, 2.7], [u(6.95), u(8.25), 0.6, 2.7]], '#353f64', 0.18), ...patch(G, [[u(2.5), u(3.3), 1.2, 1.5], [u(4.2), u(5), 1.8, 2.1], [u(7.2), u(8), 1.4, 1.7]], '#b8473d', 0.2), bar(G, u(9.6), u(10.5), 0.05, 2.4, 0.12, '#3c4246'),
    bar(G, u(11.5), u(15.3), 0.02, 3.8, 0.1, DARK), panes(G, [[u(13.4), 3.6, 0.1, 3.6]], '#7c8285', '#56646c', [1, 1, 1], 0.13), slab(P.a1, -17, P.a1 + 1.45, -11.7, 3.9, 4.55, '#c9cbca'), ...number(G, u(12.7), 4.75, 0.55, '181', '#d8d9d6', 0.16), bar(G, u(16.6), u(20.3), 0.02, 4.9, 0.1, '#4a5156'), bar(G, u(17.1), u(18.4), 0.05, 2.5, 0.13, '#71787c'), bar(G, u(18.6), u(19.9), 0.05, 2.5, 0.13, '#71787c'),
    slab(P.a1, -17, P.a1 + 2.8, -11.4, 0, 0.1, '#a19d93'),
  ];
};
const lobby = (): RoofPart[] => {
  const n = K.front(E.a0, P.a0, E.b1), R = C.rear, lw = K.east(C.west.a1, C.west.b0, P.b0), B = K.back(R.a0, R.a1, R.b0);
  return [
    bar(n.F, 0, len(n), 0, 4.75, 0.05, '#5d6469'), panes(n.F, [[2.35, 4.3, 0.1, 3.6]], '#8f9597', '#56646c', [1, 1, 1, 1], 0.1), slab(22, E.b1, 25.9, 1.5, 0, 0.1, '#a19d93'), slab(25.9, E.b1, P.a0 - 0.05, P.b1 + 2.5, 0, 0.1, '#a19d93'), slab(20.9, E.b1, P.a0 + 0.1, 1.1, 3.95, 4.5, '#cfd1d0'), ...number(n.F, 2.6, 4.75, 0.62, '231', '#a8443a', 0.2),
    bar(lw.F, 0, len(lw), 0, 6, 0.06, '#7b8389'), panes(lw.F, [[2.4, 3.2, 0.3, 2.8], [7.6, 5.4, 0.3, 2.8]], '#8f9597', '#56646c', [1, 1, 1], 0.1), bar(lw.F, 0, len(lw), 5.7, 6.05, 0.2, STONE),
    course([[R.a1, C.west.b0], [R.a1, R.b0], [R.a0, R.b0], [R.a0, E.b0]], 0, R.top + 0.4, 0.06, '#8e8f8d', 'stone', '#7d7e7c'), slab(R.a0, R.b0, R.a1, E.b0, R.top, R.top + 0.35, '#5a6540'), panes(B.F, [[2.5, 2.4, 0.9, 2.6], [7.4, 2.4, 0.9, 2.6]], DARK, PANE, [1, 1], 0.1),
    slab(R.a1, T.b0 - 2.9, 44, T.b0, 4.2, 4.5, '#cfd1d0'), ...[34, 38, 42].map((a) => slab(a - 0.12, T.b0 - 2.7, a + 0.12, T.b0 - 2.46, 0, 4.2, '#cfd1d0')), bar(K.back(T.a0, T.a1, T.b0).F, 0, len(K.back(T.a0, T.a1, T.b0)), 0, 5.4, 0.06, '#70767a'), bar(K.back(T.a0, T.a1, T.b0).F, 6.4, 11.4, 0.05, 3.3, 0.12, '#9b9d9c'),
  ];
};
export const condominium = (): RoofPart[] => [...glassWalls(), ...balconies(), ...podium(), ...lobby()];
