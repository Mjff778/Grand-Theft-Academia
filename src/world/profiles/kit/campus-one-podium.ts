import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, letters, nearOnly, painted, range, type Side } from './baldwin-north-pieces.ts';
import { rect } from './baldwin-north-plan.ts';
import { at, C1 } from './campus-one-plan.ts';
import { BRICK, clad, columns, curtain, DARK, doors, FRAME, glazing, joints, K, MORTAR, PANEL, roof, SCORE, SPANDREL, strips } from './campus-one-pieces.ts';
import { ceiling } from './campus-one-tower.ts';
import { len } from './elm-street-pieces.ts';
import { numerals, patch } from './shop-walls.ts';

const { nw, ne, box, stair, drive, west, east, north, south } = C1, { front, back, west: w, east: e, slab } = K;
const brick = { colour: BRICK, surface: 'brick' as const, mortar: MORTAR }, GLASS = '#66757e', LIT = '#8a8f8c', PALE = '#a5abac', STONE = '#8d8b85';
const score = (s: Side, y0: number, y1: number, out = 0.012): RoofPart => joints(s, 0, len(s), y0, y1, SCORE, out);
const shop = (s: Side, p: number, q: number, y1: number, foot = 0.32): RoofPart[] => [...glazing(s, p, q, foot, y1, 1.15, { glass: GLASS, rail: 2.6 }), bar(s.F, Math.min(s.s(p), s.s(q)), Math.max(s.s(p), s.s(q)), 0, foot, 0.22, STONE)];

const bakery = (): RoofPart[] => {
  const g = back(ne.a0, ne.a1, ne.in), b = back(ne.a0, ne.a1, 0), side = w(ne.a0, ne.in, stair.b), low = e(ne.a1, ne.in, drive.b0), F = g.F, s = (a: number): number => g.s(a);
  return [
    ...shop(g, ne.a0, ne.a1, 4.8), bar(F, 0, len(g), 4.8, 5.45, 0.14, SPANDREL), ...glazing(g, ne.a0, ne.a1, 5.45, 9.55, 1.15, { rail: 7.75 }), ...shop(side, ne.in, stair.b, 4.8), bar(side.F, 0, len(side), 4.8, 5.45, 0.14, SPANDREL), ...glazing(side, ne.in, stair.b, 5.45, 9.55, 0.85, { rail: 7.75 }),
    ...doors(g, 24.5, 26.55, 2.25, 0.24), slab(24.4, -0.1, 26.65, ne.in, 0, 0.05, STONE),
    bar(F, s(27.8), s(23.3), 2.4, 3.85, 0.3, '#4d5a2c'), ...letters(F, s(26.0), 3.05, 0.5, 'PANIC', '#e8e6da', 0.31, 2.5, 0.2), ...letters(F, s(26.0), 2.62, 0.22, 'BREAD', '#e8e6da', 0.31, 1.4, 0.2), ...painted(F, [disc(s(24.1), 3.15, 0.45, 12)], '#d9cfa9', 0.31), ...painted(F, [-0.2, 0, 0.2].map((u) => [[s(24.1) + u - 0.05, 2.95], [s(24.1) + u + 0.03, 2.95], [s(24.1) + u + 0.13, 3.35], [s(24.1) + u + 0.05, 3.35]]), '#4d5a2c', 0.32),
    ...patch(F, [[s(33), s(31.9), 0.9, 2.3], [s(30.6), s(29.5), 0.9, 2.3], [s(23.0), s(21.9), 0.9, 2.3]], '#7b8f4a', 0.17), ...patch(F, [[0.1, s(26.7), 0.34, 0.75], [s(24.4), len(g) - 0.1, 0.34, 0.75]], '#c9c6bb', 0.17),
    ...strips(b, [[32.65, 9, 11], [30.7, 9, 11], [27.0, 9, 11], [22.5, 9, 11], [33.1, 7, 9], [29.35, 6, 9], [25.9, 7, 9], [23.5, 7, 9], [32.75, 4, 7], [30.0, 4, 6], [25.6, 4, 7], [22.9, 4, 7]]),
    score(b, ne.clear, ne.top), score(e(ne.a1, 0, ne.in), ne.clear, ne.top), score(w(ne.a0, 0, ne.b1), stair.top, ne.top), score(low, 0.1, drive.clear), ceiling([ne.a0, 0, ne.a1, ne.in], ne.clear),
    ...roof(rect(ne.a0, 0, ne.a1, ne.b1), ne.top, [], brick),
  ];
};
const school = (): RoofPart[] => {
  const g = back(0, nw.a1, nw.in), b = back(0, nw.a1, 0), c = back(0, north.a0, nw.b1), F = g.F, s = (a: number): number => g.s(a), tall: [number, number, number][] = [[9.95, 11.8, 1], [7, 8.8, -1], [4.2, 6.1, -1], [1.43, 3.34, -1]];
  return [
    ...shop(g, 1.9, nw.a1, 4.8), bar(F, s(1.9), s(0), 0, 0.3, 0.22, STONE), ...[0, 1].map((i) => bar(F, s(1.88), s(0.02), 0.3 + i * 2.6, 2.75 + i * 2.05, 0.12, '#6d7072')), { type: 'scoreLines', dir: 'courses', pitch: 0.12, width: 0.045, out: 0.135, colour: '#45494c', faces: [[F.at3(s(1.8), 0, 0.35), F.at3(s(0.1), 0, 0.35), F.at3(s(0.1), 0, 4.75), F.at3(s(1.8), 0, 4.75)]] } as RoofPart,
    ...doors(g, 3.0, 5.0, 2.25, 0.24), slab(2.9, -0.15, 5.1, nw.in, 0, 0.05, STONE), ...glazing(g, 7.3, 9.2, 0.32, 2.3, 1.9, { out: 0.2, frame: '#8b8f91', glass: LIT }),
    bar(F, s(8.1), s(4.5), 3.0, 4.15, 0.5, '#a3262b'), ...letters(F, s(7.2), 3.25, 0.62, 'ILK', '#e9e6e2', 0.51, 1.5, 0.22), ...letters(F, s(5.55), 3.68, 0.2, 'INVENTED', '#e9e6e2', 0.51, 1.7, 0.18), ...letters(F, s(5.55), 3.4, 0.2, 'LANGUAGES', '#e9e6e2', 0.51, 1.7, 0.18), ...letters(F, s(5.55), 3.14, 0.18, 'ACADEMY', '#e9e6e2', 0.51, 1.7, 0.18), ...patch(F, [[s(8.0), s(7.5), 1.0, 2.0], [s(5.6), s(5.1), 1.1, 2.2], [s(2.9), s(2.2), 1.1, 2.0]], '#a3382f', 0.225),
    ...tall.flatMap(([p, q, k]) => { const m = (p + q) / 2, [u, v] = k > 0 ? [m, q] : [p, m]; return [...glazing(b, p, q, 6.1, 9.7, 0.95, { rail: 8.2 }), ...glazing(b, u!, v!, 9.62, 10.62, 0.95), ...nearOnly([bar(b.F, b.s(q) - 0.05, b.s(p) + 0.05, 6.02, 6.1, 0.13, FRAME)])]; }),
    ...strips(b, [[11.35, 4, 5], [7.45, 4, 5], [4.67, 4, 5], [1.92, 4, 5], [10.8, 5, 8], [7.8, 5, 8], [5.3, 5, 8], [1.3, 5, 8]]), ...strips(c, [[4.7, 8, 11], [2.3, 8, 11]]),
    score(b, nw.clear, nw.top), score(c, nw.top, nw.high), score(w(0, 0, nw.in), nw.clear, nw.top), score(w(0, nw.b1, north.b1 + 0.1), at(3), nw.high), score(e(nw.a1, 0, nw.b1), box.top, nw.top), score(front(0, west.a1, north.b1 + 0.1), west.top, nw.high), ceiling([0, 0, nw.a1, nw.in], nw.clear),
    ...roof(rect(0, 0, nw.a1, nw.b1), nw.top, [], brick), ...roof([[0, nw.b1], [north.a0, nw.b1], [north.a0, north.bay.b0], [north.bay.a, north.bay.b0], [north.bay.a, north.bay.b1], [north.a0, north.bay.b1], [north.a0, north.b1 + 0.1], [0, north.b1 + 0.1]], nw.high, [[1, 4.2, 4.2, 15.4]], brick),
  ];
};
const entrance = (): RoofPart[] => {
  const d = back(nw.a1, box.a1, box.doors), n = back(nw.a1, box.a1, box.b0), x = e(box.a1, box.b0, stair.b), v = w(nw.a1, box.b0, 0), t = back(box.a1, ne.a0, stair.b), F = n.F, cheek = e(nw.a1, nw.in, box.doors), L = len(n);
  const faces = [[n, nw.a1, box.a1, 1.35], [x, box.b0, stair.b, 1.3]] as const, bands = [[box.clear, 5.65], [11.0, 11.5], [13.75, 14.25], [16.6, box.top + 0.12]] as const;
  return [
    ...glazing(d, nw.a1, box.a1, 0.05, 4.85, 1.1, { glass: LIT, rail: 2.4 }), ...doors(d, 16.2, 18.05, 2.15, 0.16), ...doors(d, 13.8, 15.75, 2.15, 0.16), ...glazing(cheek, nw.in, box.doors, 0.05, 4.8, 1.3, { glass: GLASS }), ...numerals(d.F, d.s(16.0) - 0.5, 2.62, 0.4, '253', '#d8dad8', 0.2),
    ...faces.flatMap(([s, p, q, pitch]) => [...range(3).flatMap((i) => glazing(s, p, q, bands[i]![1], bands[i + 1]![0], pitch, { out: 0.06, glass: '#7f93a3', ...(i === 0 ? { rail: 8.2 } : {}) })), ...bands.map(([y0, y1]) => bar(s.F, 0, len(s), y0, y1, 0.09, PALE))]), ...bands.map(([y0, y1]) => bar(v.F, 0, len(v), y0, y1, 0.05, PALE)), ...glazing(v, box.b0, 0, 5.65, 16.6, 0.3, { out: 0.03 }),
    ceiling([nw.a1, box.b0, box.a1, box.doors], box.clear), slab(12.35, 0.1, 12.78, 0.5, 0, nw.clear, '#777b7d'), ...range(4).map((i) => ({ type: 'block', outline: rect(13.6 + i * 1.2, 0.6, 13.85 + i * 1.2, 0.85).map(([a, b]) => K.ab(a, b)), y: box.clear - 0.08, height: 0.05, colour: '#e8e2d0' }) as RoofPart),
    bar(F, L - 5.2, L - 0.35, 4.55, 4.62, 0.02, DARK, -0.06), ...letters(F, n.s(16.4), 3.95, 0.6, 'CAMPUS', '#3a5cf0', 0.03, 2.85, 0.14), ...([['O', 14.62], ['N', 14.0], ['E', 13.44]] as const).flatMap(([c, a]) => letters(F, n.s(a), 3.95, 0.6, c, '#3a5cf0', 0.03, 1, 0.2)),
    ...glazing(t, box.a1, ne.a0, 0.1, 5.1, 1.25, { glass: GLASS, rail: 2.6 }), curtain(t, box.a1, ne.a0, at(2), stair.top, 1.25, SPANDREL, 2.1), bar(t.F, 0, len(t), 5.05, at(2) + 0.08, 0.15, SPANDREL),
    ...roof([[nw.a1, box.b0], [box.a1, box.b0], [box.a1, north.slot.b], [north.slot.a0, north.slot.b], [north.slot.a0, nw.b1], [nw.a1, nw.b1]], box.top, [], { colour: PALE, surface: 'none', wall: 0.12, out: 0.09 }), ...roof(rect(box.a1, stair.b, ne.a0, north.slot.b), stair.top, [], { colour: PALE, surface: 'none', wall: 0.12, out: 0.13 }),
  ];
};
const passage = (): RoofPart[] => {
  const n = back(ne.a1, drive.a1, drive.b0), x = e(drive.a1, drive.b0, drive.b1), s = front(ne.a1, drive.a1, drive.b1), y = back(ne.a1, east.a1, drive.b1), m = 36.7;
  return [
    ...[n, x].flatMap((f) => clad(f, drive.clear, drive.top + 0.4)), ...clad(s, east.top, drive.top + 0.4), ...columns(n, [35.2, 38.1], 2, 11, 21, 0.3), ceiling([ne.a1, drive.b0, drive.a1, drive.b1], drive.clear),
    bar(y.F, y.s(m) - 2.3, y.s(m) + 2.3, 0.05, 3.3, 0.1, '#7d8183'), { type: 'scoreLines', dir: 'courses', pitch: 0.32, width: 0.03, out: 0.12, colour: '#5b5f61', faces: [[y.F.at3(y.s(m) - 2.3, 0, 0.1), y.F.at3(y.s(m) + 2.3, 0, 0.1), y.F.at3(y.s(m) + 2.3, 0, 3.25), y.F.at3(y.s(m) - 2.3, 0, 3.25)]] } as RoofPart,
    bar(n.F, n.s(37.6), n.s(35.3), 3.45, 3.9, 0.14, '#3c5a6b', -0.1), ...letters(n.F, n.s(36.45), 3.57, 0.2, 'RESIDENTS', '#dfe3e3', 0.15, 2.0, 0.18),
    ...roof(rect(ne.a1, drive.b0, drive.a1, drive.b1), drive.top, [[34.6, 4, 38.7, 9], [34.6, 10, 38.7, 15.4]], { colour: PANEL, surface: 'metal' }),
  ];
};
const wings = (): RoofPart[] => {
  const a = w(0, west.b0, west.b1), b = front(0, west.a2, west.b1), c = w(west.a2, west.b1, south.west.b0), d = e(east.a1, east.b0, south.east.b0);
  return [
    ...[a, b, c].map((s) => score(s, 0.5, west.top)), score(d, 0.5, east.top), ...columns(a, [19, 23.5, 28, 32], 1, 4, 22, 0.3), ...columns(c, [36, 40, 43.5], 1, 4, 23, 0.3), ...columns(d, [19.5, 24, 28.5, 33, 37.5], 1, 4, 24, 0.3),
    ...roof([[0, west.b0], [west.a1, west.b0], [west.a1, south.west.b0], [west.a2, south.west.b0], [west.a2, west.b1], [0, west.b1]], west.top, [[1, 18, 8.8, 32.6]], brick), ...roof(rect(C1.core.a1, east.b0, east.a1, south.east.b0), east.top, [[31, 18, 38.4, 28], [31, 29.4, 38.4, 39]], brick),
  ];
};
const steps = (): RoofPart[] => {
  const W = C1.swSteps, E = C1.seSteps, a0 = south.a0, a1 = south.west.a1, c0 = south.east.a0, c1 = south.a1, gravel = '#a9a190', wide = [[9.4, 13.2], [8.0, 12.3], [9.0, 13.0]] as const;
  const [w1, w2, w3] = W.map(([b]) => front(a0, a1, b)) as [Side, Side, Side], [e1, e2, e3] = E.map(([b]) => front(c0, c1, b)) as [Side, Side, Side], lane = e(a1, south.slot, W[2][0]), far = w(a0, south.west.b1, W[2][0]), inner = w(c0, south.slot, E[2][0]), out = e(c1, south.east.b0, E[2][0]);
  const tier = (p: number, q: number, b0: number, b1: number, y: number): RoofPart[] => roof(rect(p, b0, q, b1), y, [[p + 0.9, b0 + 0.6, q - 0.9, b1 - 0.7]], { ...brick, fill: gravel });
  return [
    ...W.flatMap(([b1, y], i) => tier(a0, a1, i ? W[i - 1]![0] : south.west.b1, b1, y)), ...E.flatMap(([b1, y], i) => tier(c0, c1, i ? E[i - 1]![0] : south.east.b1, b1, y)),
    curtain(w1, ...wide[0], at(6), at(8), 0.75, '#7b8387', 2.1), curtain(w2, ...wide[1], at(4), at(6), 0.75, '#7b8387', 2.1), curtain(w3, ...wide[2], at(2), at(4), 0.75, '#7b8387', 2.1), ...glazing(w3, 3, 8, 0.6, 4.4, 1.2, { rail: 2.6 }), ...glazing(w3, 13.4, 15.6, 0.1, 4.4, 1.1, { rail: 2.6 }), score(w1, at(6), at(8)), score(w2, at(4), at(6)), score(w3, 1, at(4)),
    score(lane, 1, at(4), 0.06), ...glazing(lane, 54, 56.3, 0.1, 7.7, 1.1, { glass: '#4f5a61', rail: 2.6 }), ...glazing(lane, 48.3, 50.4, 0.1, 7.7, 1.1, { glass: '#4f5a61', rail: 2.6 }), ...glazing(lane, 52, 53.4, 0.1, 10, 0.7, { rail: 5.3 }), ...glazing(lane, 46.4, 47.7, 0.1, 10, 0.7, { rail: 5.3 }), ...strips(lane, [[52.3, 4, 6], [53.4, 6, 8], [50.2, 4, 6], [49.4, 6, 8]]), ...letters(lane.F, lane.s(57.9), 1.95, 0.17, 'GLASGOW STREET', '#c9cbc9', 0.09, 1.5, 0.16), ...glazing(lane, 59.2, 60.9, 0.1, 2.9, 0.85, { rail: 2.25 }),
    score(far, 1, at(4), 0.06), ...strips(far, [[53.2, 4, 7], [56, 2, 5], [59.4, 1, 3]]),
    ...strips(e1, [26.5, 29.2, 32.3, 34.2, 38.05].map((c) => [c, 6, 8])), ...strips(e2, [27.2, 28.7, 31.7, 34.8, 37.3].map((c) => [c, 4, 6])),
    score(e1, at(6), at(8)), score(e2, at(4), at(6)), ...glazing(e3, c0 + 0.1, c1 - 0.7, 5.3, 9.9, 0.94, { rail: 7.9 }), ...glazing(inner, E[2][0] - 1.6, E[2][0] - 0.05, 5.3, 9.9, 0.8, { rail: 7.9 }), score(e3, 1, 5.3), score(inner, 1, at(4), 0.06), score(out, 1, at(4), 0.06),
    ...((): RoofPart[] => { const s = front(a1, c0, south.slot), F = s.F; return [bar(F, 0, len(s), 0, 2.4, 0.08, '#7e8284'), ...glazing(s, a1, c0, 2.4, at(2) - 0.2, 1.05, { glass: '#5b666d', out: 0.1 }), bar(F, s.s(21.7), s.s(23.4), 0.04, 2.3, 0.12, '#6a6765'), ...nearOnly([bar(F, s.s(22.55) - 0.015, s.s(22.55) + 0.015, 0.04, 2.3, 0.13, DARK), ...[1.9, 3.6].map((u) => bar(F, u, u + 0.025, 0, 2.4, 0.09, '#5f6365'))])]; })(),
    ...((): RoofPart[] => { const F = e3.F, s = e3.s; return [bar(F, s(24.95), s(26.9), 0.05, 2.25, 0.04, '#3c3632'), ...nearOnly([...range(14).map((i) => bar(F, s(24.98) + i * 0.145, s(24.98) + i * 0.145 + 0.03, 0.05, 2.2, 0.1, DARK, 0.04)), bar(F, s(24.95), s(26.9), 2.15, 2.22, 0.12, DARK)]), bar(F, s(28.9), s(29.8), 0.05, 2.15, 0.06, '#85898a')]; })(),
  ];
};
const ground = (): RoofPart[] => [slab(0, -1.2, ne.a1, 2.5, 0, 0.03, '#a09d96'), { ...slab(ne.a1, -1.2, drive.a1, drive.b1, 0, 0.035, '#97958f'), reach: 5 }, slab(south.west.a1, south.slot, south.east.a0, 57.6, 0, 0.03, '#a09d96')];
export const podium = (): RoofPart[] => [...ground(), ...bakery(), ...school(), ...entrance(), ...passage(), ...wings(), ...steps()];
