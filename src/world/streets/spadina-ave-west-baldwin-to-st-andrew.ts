import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { archRing, brick, disc, keystone, mural, panels, plate, row, shopDoor, teeth } from '../profiles/kit/shop-front.ts';
import { GLYPHS, lettering } from '../profiles/kit/lettering.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const PANE = '#3d474e', WHITE = '#d3d2cc', BLACK = '#1e1e20', LATTICE = '#c9c3b2';
const gate = (f: WallFrame, a: number, b: number, y1: number, colour = LATTICE, t = 0.06): RoofPart[] => [
  { type: 'scoreLines', colour, dir: 'ribs', pitch: 0.16, width: 0.035, faces: [[f.at3(a, t, 0.05), f.at3(b, t, 0.05), f.at3(b, t, y1), f.at3(a, t, y1)]] },
  f.slab(a, b, t - 0.03, t + 0.03, y1 - 0.06, 0.06, colour), f.slab(a, b, t - 0.03, t + 0.03, y1 / 2, 0.05, colour),
];
const SPRAY = 'SKOZERANUSTOKEZ';
const tags = (f: WallFrame, a: number, b: number, y0: number, y1: number, ink: string, fill: string, t = 0.1): RoofPart[] => {
  const h = (y1 - y0) * 0.78, first = Math.round(a * 13 + y0 * 29 + b * 7);
  const n = Math.min(6, Math.max(1, Math.floor((b - a) / (h * 0.86)))), step = Math.min((b - a) / n, h * 1.15);
  return Array.from({ length: n }, (_, k) => {
    const glyph = GLYPHS[SPRAY[(first + k * 5 + k * k) % SPRAY.length]!]!, w = step * 0.68, up = y0 + (y1 - y0) * (k % 2 ? 0.06 : 0.16), s = a + step * (k + 0.16), lean = (((first + k * 5) % 5) - 1.5) * 0.07 * h, bold = h * 0.11;
    const at = (u: number, v: number): [number, number] => [s + (u / glyph.w) * w + (v - 0.5) * lean, up + v * h + (u - 0.3) * (k % 2 ? 0.1 : -0.08) * h];
    const strokes = glyph.strokes.map(([u0, v0, u1, v1]) => {
      const [p0, q0] = at(u0, v0), [p1, q1] = at(u1, v1), l = Math.hypot(p1 - p0, q1 - q0), dx = ((p1 - p0) / l) * bold, dy = ((q1 - q0) / l) * bold;
      return plate(f, [[p0 - dy - dx * 0.5, q0 + dx - dy * 0.5], [p1 - dy + dx * 0.5, q1 + dx + dy * 0.5], [p1 + dy + dx * 0.5, q1 - dx + dy * 0.5], [p0 + dy - dx * 0.5, q0 - dx - dy * 0.5]], fill, t + 0.03, t);
    });
    const e = h * 0.2, [l0, d0] = at(0, 0), [r0, d1] = at(glyph.w, 0), [r1, u1] = at(glyph.w, 1), [l1, u0] = at(0, 1);
    return [plate(f, [[l0 - e, d0], [l0, d0 - e], [r0, d1 - e * 0.8], [r0 + e, d1], [r1 + e, u1 - e * 0.4], [r1, u1 + e * 0.9], [l1, u0 + e * 0.7], [l1 - e, u0]], ink, t, 0), ...strokes];
  }).flat();
};

const F350 = wallFrame([10.57, 9.97], [3.11, -15.97], [0, 0]), C350 = wallFrame([8.65, 10.53], [10.02, 8.05], [0, 0]), SA = wallFrame([-4.42, 14.29], [8.65, 10.53], [0, 0]), BACK = wallFrame([-11.88, -11.66], [-4.42, 14.29], [0, 0]), SUN = wallFrame([-11.67, 20.54], [8.32, 14.79], [0, 0]);
const RED = '#7f3f31', DARK_RED = '#6c352a', STONE = '#8a7b6c', METAL = '#8f999c', GREYSTONE = '#76787a', FRAME = '#c3c4c0', TILE_RED = '#b0402c', FLOWERBED = '#3a3d42';
const UPPER = [3.95, 6.85, 9.35, 12.2, 14.75, 17.65, 20.25, 23.15, 25.7], GREAT = [8.1, 13.45, 18.8, 24.4], PIERS = [2.25, 5.5, 10.6, 16.1, 21.5, 26.78];
const crown = (f: WallFrame, a: number, b: number): RoofPart[] => [f.slab(a, b, 0, 0.16, 11.12, 0.45, RED), ...teeth(f, a + 0.15, b - 0.15, 10.85, 0.28, 0.22, 0.15, 0.55, RED), f.slab(a, b, -0.35, 0.22, 11.55, 0.45, METAL)];
const pierAt = (f: WallFrame, s: number): RoofPart[] => [f.slab(s - 0.23, s + 0.23, 0, 0.15, 4.35, 7.2, '#844334'), f.slab(s - 0.28, s + 0.28, -0.35, 0.3, 11.52, 0.6, METAL)];
const hooded = (f: WallFrame, s: number): RoofPart[] => archRing(f, s, 9.5, 0.95, 0.93, 0.2, DARK_RED, 5, 0.11);
const PAV: readonly [number, number] = [-1.95, -2.0];
const ring = (r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => { const a = ((k + 0.5) * Math.PI) / 4; return [PAV[0] + r * Math.cos(a), PAV[1] + r * Math.sin(a)]; });
const pavilion = (r: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: ring(r).map(([s, t]) => F350.at(s, t)), y, height, colour });
const cone = (r0: number, y0: number, r1: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [...ring(r0).map(([s, t]) => F350.at3(s, t, y0)), ...ring(r1).map(([s, t]) => F350.at3(s, t, y1))] });

const F360 = wallFrame([19.66, 2.87], [15.68, -10.97], [0, 0]), F362 = wallFrame([21.35, 0.61], [18.95, -7.7], [0, 0]);
const STUCCO = '#99938b', PILLAR = '#6f7374', YELLOW = '#c4b24a', SIGNRED = '#b83a2e';

const F370 = wallFrame([5.82, 1.83], [3.12, -7.54], [0, 0]), N370 = wallFrame([4.26, -3.6], [-6.6, -0.47], [0, 0]), FENCE = wallFrame([3.12, -7.54], [-0.06, -18.59], [0, 0]), HOARD = wallFrame([-0.59, -18.64], [-24.81, -11.67], [0, 0]);
const VIOLET = '#66527e', PAINT = '#c4c2bd', TARP = '#2f5aa6', PLY = '#7b6753';
const posters = (f: WallFrame, list: readonly (readonly [number, number, number, number, string])[], t = 0.12): RoofPart[] => list.map(([a, b, y0, y1, c]) => f.slab(a, b, 0, t, y0, y1 - y0, c));
const board = (f: WallFrame, a: number, b: number, height: number, colour: string): RoofPart => f.slab(a, b, 0, 0.17, 0, height, colour);
const GLOBE = { s: 8.8, t: 3.1, y: 6.0, r: 0.95 };
const onGlobe = (lon: number, lat: number, r: number): CrystalPoint => F370.at3(9.75 + GLOBE.s + r * Math.cos(lat) * Math.cos(lon), GLOBE.t + r * Math.cos(lat) * Math.sin(lon), GLOBE.y + r * Math.sin(lat));
const post = (f: WallFrame, s: number, t: number, r: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: Array.from({ length: 8 }, (_, k) => f.at(s + r * Math.cos((k * Math.PI) / 4), t + r * Math.sin((k * Math.PI) / 4))), y, height, colour });

export default [
  {
    osm: 'w261942453', archetype: 'shop-row', front: [6.84, -3.0], note: '350-358 Spadina Avenue (St. Andrew Street corner)',
    wall: RED, roof: '#505255', trim: STONE, glass: PANE,
    bands: brick(4.3, '#66332a').map((b) => ({ ...b, window: 'none' as const })), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.5, frame: FRAME, lintel: 'none', windows: [{ at: 4.0, width: 1.1, height: 2.35, sill: 0.1, head: 'round', panes: [1, 2], frame: '#5b3b33' }, ...row(GREAT, 3.0, 2.3, { sill: 0.12, head: 'segment', panes: [3, 2] })] },
      { height: 3.3, frame: FRAME, lintel: 'none', windows: row(UPPER, 1.0, 2.0, { sill: 0.17, head: 'round', panes: [1, 2] }) },
    ],
    shop: {
      height: 4.2, frame: '#3a3a3b', riser: { height: 0.62, colour: GREYSTONE },
      blade: { text: 'HARDWARE', colour: YELLOW, textColour: SIGNRED, weight: 'bold', at: 'right', width: 1.0, height: 6.4, y: 4.9 },
    },
    shops: [
      { from: 0.6, to: 1.95, height: 2.6, door: { at: 0.68, width: 1.05 } },
      { from: 2.1, to: 5.15, height: 2.6, riser: { height: 0.75, colour: GREYSTONE }, mullions: { count: 1 } },
      { from: 5.6, to: 10.1, signHeight: 1.55, sign: { text: 'GILT TRIP JEWELLERY', colour: '#5b5751', textColour: '#c5a765', font: 'serif', weight: 'bold' }, awning: '#2f62a6', frame: '#8b8a86', riser: { height: 0.95, colour: '#8b8a86' }, mullions: { count: 4 }, door: { at: 2.25, width: 0.95 } },
      { from: 10.35, to: 11.6, height: 3.45, signHeight: 0.85, sign: { text: 'KEY PARTY REALTY', colour: '#2f66a8', textColour: '#dfe5ea', weight: 'bold' }, frame: '#8d8a83', door: { at: 0.62, width: 0.85 } },
      { from: 11.8, to: 16.0, height: 3.95, signHeight: 1.15, sign: { text: 'HOT POT LUCK', colour: '#d3d2ce', textColour: '#242324', weight: 'bold' }, mullions: { count: 3 }, door: { at: 2.0, width: 1.0 } },
      { from: 16.6, to: 21.5, height: 4.3, signHeight: 0.95, sign: { text: 'CANADIANA JONES GIFTS', colour: '#d3d2ce', textColour: '#b3302c', weight: 'bold' }, awning: '#8f2f38', fill: '#7f8488', riser: { height: 0.62, colour: '#7f8488' } },
      { from: 21.75, to: 26.85, height: 3.8, signHeight: 1.25, sign: { text: 'USE YOUR NOODLE', colour: BLACK, textColour: '#dcdcd8', weight: 'bold' }, frame: '#6a5747', riser: { height: 0.72, colour: '#8d786c' }, mullions: { count: 2 }, door: { at: 1.55, width: 1.0 } },
    ],
    parts: [
      ...([[1.28, 1.05, '#3a3a3b'], [7.85, 0.95, '#8b8a86'], [10.97, 0.85, '#8d8a83'], [13.8, 1.0, '#3a3a3b'], [23.3, 1.0, '#6a5747']] as const).flatMap(([at, width, frame]) => shopDoor(F350, at, width, frame)),
      ...PIERS.flatMap((s) => pierAt(F350, s)), ...crown(F350, 2.0, 27), ...crown(C350, 0, 2.83), ...crown(SA, 0, 13.6), ...pierAt(SA, 13.35), ...pierAt(SA, 9.4),
      F350.slab(2.0, 27, 0, 0.13, 7.82, 0.13, STONE), C350.slab(0, 2.83, 0, 0.13, 7.82, 0.13, STONE), SA.slab(9.4, 13.6, 0, 0.13, 7.82, 0.13, STONE), F350.slab(2.0, 27, 0, 0.08, 9.05, 0.09, DARK_RED), F350.slab(0, 27, 0, 0.24, 4.2, 0.18, '#5c5a57'),
      ...UPPER.flatMap((s) => hooded(F350, s)), ...GREAT.flatMap((s) => [...archRing(F350, s, 5.35, 2.05, 1.95, 0.3, DARK_RED, 9, 0.13), keystone(F350, s, 6.95, 7.45, 0.2, '#a89a88')]), ...archRing(F350, 4.0, 6.15, 1.15, 1.12, 0.24, DARK_RED, 5, 0.12), keystone(F350, 4.0, 6.95, 7.45, 0.18, '#8f6f5c'),
      F350.slab(0.55, 5.2, 0, 0.2, 2.65, 1.45, '#cfa62f'), F350.slab(0.55, 5.2, 0, 0.22, 2.65, 0.26, '#b3302a'), ...lettering(F350, 0.8, 3.24, 0.52, 'PHO SHIZZLE', '#b3302a', { bold: 0.24, t: 0.2, deep: 0.06 }), { type: 'crystal', colour: '#5a3034', corners: [0.0, 5.35].flatMap((s) => [F350.at3(s, 0.05, 2.65), F350.at3(s, 0.05, 2.5), F350.at3(s, 0.95, 2.35), F350.at3(s, 0.95, 2.25)]) },
      ...panels(F350, [[0, 0.6, 0, 4.2], [5.15, 5.6, 0, 4.2]], GREYSTONE, 0.12), ...panels(F350, [[10.1, 10.35, 0, 4.2], [11.6, 11.8, 0, 4.2], [16.0, 16.6, 0, 4.2], [21.5, 21.75, 0, 4.2], [26.85, 27, 0, 4.2]], '#47403c', 0.12), F350.slab(10.35, 11.6, 0, 0.1, 3.45, 0.75, '#5b5751'),
      ...gate(F350, 5.75, 10.0, 2.25, '#aaa9a4', 0.2), ...gate(F350, 11.95, 15.9, 2.4, LATTICE, 0.2), ...tags(F350, 16.8, 21.35, 0.15, 2.3, '#2b2d33', '#3a68b8', 0.08), F350.slab(16.7, 21.4, 0, 0.12, 2.95, 0.36, '#8a2f33'), F350.slab(22.85, 23.75, 0.02, 0.08, 0.66, 0.6, '#a5603a'),
      ...([[10.2, 0.14, 0.35, 1.45, 4.75, 5.0, '#26294f'], [10.2, 0.17, 0.42, 1.38, 4.95, 0.9, '#a88a42'], [14.6, 0.1, 0.2, 1.25, 3.95, 2.2, BLACK], [14.6, 0.13, 0.28, 1.17, 4.05, 1.3, '#cfcec9']] as const).map(([s, half, t0, t1, y, h, c]) => F350.slab(s - half, s + half, t0, t1, y, h, c)), ...[6.15, 6.95, 7.75, 8.55, 9.15].map((y) => F350.slab(10.02, 10.38, 0.62, 1.18, y, 0.42, '#c5a144')), F350.slab(14.45, 14.75, 0.45, 1.0, 5.5, 0.5, '#b3302c'), ...[4.9, 9.4].map((y) => F350.slab(10.15, 10.25, 0, 0.4, y, 0.08, '#3a3b3c')),
      C350.slab(0.35, 2.5, 0.05, 0.22, 4.75, 2.65, '#cfa62f'), C350.slab(0.35, 2.5, 0.05, 0.25, 4.75, 0.42, '#2f5a45'), plate(C350, [[0.8, 7.0], [2.2, 7.0], [1.9, 6.35], [1.3, 6.35]], '#b3302a', 0.26), C350.slab(0.6, 2.25, 0.05, 0.26, 5.65, 0.4, '#b3302a'),
      C350.window(1.41, 7.97, 0.95, 1.55, '#5b3b33', PANE), plate(C350, [[0.94, 9.5], [1.88, 9.5], [1.75, 9.8], [1.41, 9.95], [1.07, 9.8]], '#5b3b33', 0.08), ...hooded(C350, 1.41),
      ...[2.2, 5.6, 9.0, 12.4, 15.8, 19.2, 22.6, 25.4].flatMap((s) => [5.0, 8.3].map((y) => BACK.window(s, y, 0.95, 1.6, '#6a5a52', PANE))),
      ...[8.0, 11.5].flatMap((s) => [SA.window(s, 7.97, 1.0, 1.55, FRAME, PANE), plate(SA, [[s - 0.5, 9.5], [s + 0.5, 9.5], [s + 0.36, 9.8], [s, 9.95], [s - 0.36, 9.8]], '#5b3b33', 0.08), ...hooded(SA, s), SA.window(s, 4.6, 1.1, 1.75, FRAME, PANE)]), SA.window(3.6, 9.2, 1.2, 0.8, FRAME, PANE), SA.window(3.4, 5.6, 1.2, 1.9, FRAME, PANE),
      ...tags(SA, 0.2, 2.7, 4.7, 5.9, '#26272a', '#77797c', 0.06), ...tags(SA, 0.3, 2.6, 6.1, 7.2, '#8a8d94', '#b7b4bc', 0.06), ...tags(SA, 4.3, 7.2, 4.7, 5.8, '#2c4a92', '#b7b4bc', 0.06),
      SUN.slab(9.3, 20.8, 0, 0.2, 0, 0.98, FLOWERBED), SUN.slab(0, 20.8, -0.1, 0.26, 2.8, 0.6, '#a4a6a5'), SUN.slab(9.3, 20.8, 0, 0.12, 0.98, 1.82, FRAME), { type: 'stripWindows', colour: FRAME, glass: '#4f5650', windows: [[9.4, 12.2], [12.3, 15.0], [15.1, 17.9], [18.0, 20.0]].map(([a, b]) => ({ left: SUN.at(a!, 0.14), right: SUN.at(b!, 0.14), y: 1.0, height: 1.78, lights: [1, 1, 1] })) },
      ...Array.from({ length: 16 }, (_, k) => disc(SUN, 9.8 + k * 0.68, 0.32 + ((k * 7) % 5) * 0.09, 0.13 + (k % 3) * 0.04, ['#a5402f', '#c3a43a', '#c9c4b8', '#5d7a48'][(k >> 1) % 4]!, 0.18, 0.23, 0.7)),
      ...panels(SUN, [[0, 8.0, 1.5, 2.8]], '#6f97ba', 0.08), ...panels(SUN, [[0, 8.0, 0, 1.5]], '#5b7d4c', 0.08), ...([[1.2, 2.05, 0.7, '#cfd3d4'], [3.0, 2.3, 0.6, '#d5d8d8'], [6.6, 2.2, 0.7, '#cfd3d4']] as const).map(([s, y, r, c]) => disc(SUN, s, y, r, c, 0.06, 0.1, 0.4)), ...panels(SUN, [[2.0, 2.45, 0.5, 1.9], [3.25, 3.7, 0.5, 1.9], [2.0, 3.7, 1.7, 2.1], [4.4, 7.4, 1.1, 1.6]], '#b98f5c', 0.12), SUN.slab(8.0, 9.3, 0, 0.1, 0, 2.8, FRAME), SUN.window(8.65, 0.65, 0.95, 1.6, FRAME, PANE, { depth: 0.14 }), SUN.slab(8.2, 9.1, 0, 0.13, 0.05, 0.6, FRAME),
      pavilion(1.95, 0, 0.98, FLOWERBED), pavilion(1.86, 0.98, 2.2, FRAME), pavilion(2.08, 3.12, 0.3, '#8f2f2b'), cone(2.12, 3.42, 1.0, 3.85, TILE_RED), cone(1.0, 3.85, 0.06, 4.55, '#bd5230'),
      { type: 'stripWindows', colour: FRAME, glass: '#4f5650', windows: [6, 5, 4, 3, 2, 1, 0].map((k) => { const p = ring(1.88), l = p[(k + 1) % 8]!, r = p[k]!; return { left: F350.at(l[0], l[1]), right: F350.at(r[0], r[1]), y: 1.02, height: 1.95, lights: [1, 1] }; }).slice(1, 6) },
      ...Array.from({ length: 6 }, (_, k) => { const p = ring(2.0)[(k + 1) % 8]!; return F350.slab(p[0] - 0.12, p[0] + 0.12, p[1] - 0.1, p[1] + 0.1, 0.3 + (k % 2) * 0.15, 0.25, k % 2 ? '#c3a43a' : '#a5402f'); }),
      post(F350, -0.2, 5.8, 0.17, 0, 4.3, '#7a332f'), post(F350, -0.2, 5.8, 0.64, 0, 0.6, '#7a332f'), post(F350, -0.2, 5.8, 0.42, 4.3, 0.14, '#6f8a6a'),
      ...([[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]] as const).map(([ds, dt]) => F350.slab(-0.2 + ds - 0.04, -0.2 + ds + 0.04, 5.8 + dt - 0.04, 5.8 + dt + 0.04, 4.44, ds < 0 ? 1.25 : 0.55, '#bd9836')), F350.slab(-0.56, 0.16, 5.45, 6.15, 4.95, 0.08, '#bd9836'), F350.slab(-0.55, -0.45, 5.48, 6.12, 5.4, 0.3, '#bd9836'),
    ],
  },
  {
    osm: 'w261942452', archetype: 'shop-row', front: [17.67, -4.05], note: '360 Spadina Avenue',
    wall: STUCCO, roof: '#47494b', trim: '#4a4744', glass: '#6a757a', material: 'stucco',
    bands: [{ to: 4.7, material: 'stucco', window: 'none' }, { material: 'stucco', window: { width: 1.4, height: 1.2 }, floor: 2.9, spacing: 4.5, firstSill: 1.2 }], roofShape: { shape: 'flat' },
    floors: [{ height: 2.4, frame: '#d8d8d4', lintel: 'none', windows: [{ at: 3.17, width: 3.95, height: 1.9, sill: 0.12, panes: [4, 1] }, { at: 7.45, width: 2.9, height: 1.9, sill: 0.12, panes: [3, 1] }, { at: 11.75, width: 4.0, height: 1.9, sill: 0.12, panes: [4, 1] }] }],
    mouldings: { cornice: { colour: '#3f4a45', height: 0.12, out: 0.08 } },
    shop: { height: 4.7, frame: LATTICE, riser: { height: 0.12, colour: '#4b4c4c' } },
    shops: ([[1.15, 2.15, 0], [2.45, 5.15, 2], [5.75, 9.05, 3], [9.55, 12.35, 2], [12.75, 13.85, 0]] as const).map(([from, to, count]) => ({ from, to, height: 2.4, ...(count ? { mullions: { count } } : {}) })),
    parts: [
      F360.slab(1.35, 13.35, 0, 0.07, 6.78, 0.75, '#403c3a'), ...panels(F360, [[0, 1.15, 0, 2.9], [2.15, 2.45, 0, 2.9], [5.15, 5.75, 0, 2.9], [9.05, 9.55, 0, 2.9], [12.35, 12.75, 0, 2.9], [13.85, 14.4, 0, 2.9], [1.15, 13.85, 2.4, 2.9]], PILLAR, 0.13),
      ...([[1.2, 2.1], [2.5, 5.1], [5.8, 9.0], [9.6, 12.3], [12.8, 13.8]] as const).flatMap(([a, b]) => gate(F360, a, b, 2.25)),
      ...[2.0, 3.5, 6.6, 8.1, 10.3, 11.6].flatMap((s, k) => [F360.slab(s - 0.4, s + 0.4, 0, 0.045, 0.3, 0.7, ['#8a6a4a', '#7d8488', '#a5603a'][k % 3]!), F360.slab(s - 0.35, s + 0.35, 0, 0.045, 1.2, 0.5, ['#9aa0a2', '#7a5a4a', '#8f8a7c'][k % 3]!)]),
      F360.slab(0.35, 14.3, 0, 0.3, 2.86, 1.86, '#6b6440'), F360.slab(0.42, 14.23, 0, 0.33, 2.93, 1.72, YELLOW), F360.slab(0.6, 2.85, 0, 0.36, 3.05, 1.45, SIGNRED), ...lettering(F360, 0.95, 3.25, 1.0, 'TP', '#dcd8c4', { bold: 0.17, t: 0.36, deep: 0.05 }),
      ...lettering(F360, 3.2, 3.55, 0.74, 'WOK N ROLL', SIGNRED, { bold: 0.24, t: 0.33, deep: 0.06 }), F360.slab(3.2, 8.6, 0, 0.35, 3.15, 0.16, '#6d5a2e'), ...lettering(F360, 9.55, 3.85, 0.42, 'TRADING CO', SIGNRED, { bold: 0.2, t: 0.33, deep: 0.05 }), ...[3.6, 3.36, 3.12].map((y) => F360.slab(9.6, 13.7, 0, 0.35, y, 0.1, '#6d5a2e')),
      F360.slab(7.2, 14.35, 0, 0.55, 2.62, 0.2, '#9a3436'), F360.slab(7.2, 14.35, 0.45, 0.55, 2.42, 0.22, '#9a3436'),
      ...([[6.4, 7.2], [7.5, 8.5], [10.0, 11.1]] as const).map(([a, b]) => F360.slab(a, b, 0.07, 0.1, 7.05, 0.07, '#a9a7a2')),
    ],
  },
  {
    osm: 'w968642584', archetype: 'shop-row', front: [20.15, -3.55], note: '362-368 Spadina Avenue',
    wall: '#9c948b', roof: '#4a4c4e', trim: '#4a4744', glass: '#434a4c', material: 'stucco',
    bands: [{ material: 'stucco', window: 'none' }], roofShape: { shape: 'flat' },
    mouldings: { cornice: { colour: '#45443f', height: 0.12, out: 0.08 } },
    shop: { height: 3.0, frame: '#8a8a86', riser: { height: 0.12, colour: '#5d5e5e' } },
    shops: [
      { from: 0.12, to: 3.55, height: 2.9, signHeight: 0.42, fascia: '#a6a39b', fill: '#5b5f60' },
      { from: 3.75, to: 7.05, height: 2.55, frame: '#4d423c', mullions: { count: 8, colour: '#3f3733' } },
    ],
    parts: [
      { type: 'scoreLines', colour: '#a8aaa8', dir: 'courses', pitch: 0.11, width: 0.04, faces: [[F362.at3(0.25, 0.05, 0.15), F362.at3(3.42, 0.05, 0.15), F362.at3(3.42, 0.05, 2.42), F362.at3(0.25, 0.05, 2.42)]] },
      ...panels(F362, [[7.05, 8.65, 0, 3.15], [3.55, 3.75, 0, 3.15], [3.75, 7.05, 2.55, 3.15]], '#686b6b', 0.09), F362.slab(0, 3.6, 0, 0.16, 2.92, 0.22, '#8d8a82'),
      F362.slab(0.1, 3.6, 0, 0.12, 3.15, 1.75, '#80858a'), ...tags(F362, 0.5, 3.5, 3.4, 4.75, '#33363a', '#8f9498', 0.14), F362.slab(5.5, 8.3, 0, 0.06, 4.95, 0.95, '#857862'),
      F362.slab(3.63, 8.55, 0, 0.26, 3.18, 1.84, '#5c5f5c'), F362.slab(3.7, 8.48, 0, 0.29, 3.25, 1.7, '#1f7a4c'), ...lettering(F362, 3.95, 4.3, 0.38, 'GINSENG N TONIC', '#d9dcd2', { bold: 0.24, t: 0.29, deep: 0.05 }), F362.slab(4.4, 7.8, 0, 0.31, 3.98, 0.12, '#cfd3c8'), F362.slab(4.0, 8.2, 0, 0.31, 3.62, 0.12, '#cfd3c8'), F362.slab(4.6, 7.6, 0, 0.31, 3.38, 0.08, '#cfd3c8'),
      F362.slab(3.05, 3.4, 0.2, 1.25, 5.35, 1.35, '#4a4238'), F362.slab(3.02, 3.43, 0.28, 1.17, 5.45, 1.15, '#a08a3a'), F362.slab(3.18, 3.26, 0, 0.3, 6.5, 0.08, '#3a3b3c'), ...tags(F362, 7.0, 8.5, 2.3, 3.1, '#2a2b2d', '#c9c9c5', 0.13), ...tags(F362, 4.4, 6.5, 0.5, 1.7, '#6a5a86', '#b5b3b9', 0.06),
    ],
  },
  {
    osm: 'w804457473', archetype: 'shop-row', front: [4.47, -2.85], note: '370 Spadina Avenue and the empty lot at Baldwin Street',
    wall: '#77503f', roof: '#665146', trim: '#5b4a40', glass: PANE,
    bands: brick(3.6, '#5e4033').map((b) => ({ ...b, window: 'none' as const })), roofShape: { shape: 'flat' },
    shop: { height: 3.4, frame: PAINT, riser: { height: 0.62, colour: PAINT } },
    shops: [{ from: 0.4, to: 5.5, height: 2.55, fill: '#8c8a86' }, { from: 6.1, to: 9.55, height: 2.55, fill: '#8c8a86' }],
    parts: [
      ...panels(F370, [[0, 5.65, 3.85, 5.25]], VIOLET, 0.05), plate(F370, [[3.1, 5.2], [5.65, 5.2], [5.65, 6.35], [3.6, 6.1]], VIOLET, 0.05), plate(F370, [[0, 5.2], [1.0, 5.2], [0.6, 5.75], [0, 5.6]], VIOLET, 0.05),
      ...[1.8, 3.9].flatMap((s, k) => [plate(F370, [[s - 0.5, 4.05], [s + 0.5, 4.05], [s + 0.5, 5.4], [s + 0.36, 5.7], [s, 5.85], [s - 0.36, 5.7], [s - 0.5, 5.4]], k ? '#a79b84' : '#bab8b2', 0.08), ...archRing(F370, s, 5.35, 0.74, 0.72, 0.22, k ? '#5f4a5c' : '#84573f', 5, 0.11), F370.slab(s - 0.62, s + 0.62, 0, 0.13, 3.93, 0.12, '#4c3a34'), ...tags(F370, s - 0.42, s + 0.42, 4.2, 5.2, '#2a2b2d', k ? '#a79b84' : '#bab8b2', 0.1)]),
      ...tags(F370, 4.55, 5.6, 4.2, 5.8, '#33333a', '#bdbab6', 0.07), F370.slab(1.35, 4.3, 0, 0.12, 6.7, 0.48, '#34503a'), ...tags(F370, 1.6, 4.1, 6.74, 7.14, '#b9bdb8', '#34503a', 0.14), F370.slab(0, 5.65, -0.2, 0.1, 7.15, 0.1, '#4c3f38'),
      ...panels(F370, [[0, 9.75, 2.55, 3.85], [0, 0.4, 0, 2.55], [5.5, 6.1, 0, 2.55], [9.55, 9.75, 0, 2.55]], PAINT, 0.12), F370.slab(0, 9.75, 0, 0.22, 2.72, 0.12, '#a9a7a2'), ...panels(F370, [[0.05, 0.38, 0.2, 1.9], [5.6, 6.0, 0.7, 1.0]], '#a93a35', 0.14), ...tags(F370, 6.2, 9.4, 3.0, 3.4, '#3a3b3d', PAINT, 0.13), plate(F370, [[0.45, 3.2], [0.8, 3.15], [0.75, 3.6], [0.5, 3.65]], '#c78a3a', 0.14),
      ...posters(F370, [[0.55, 1.75, 0.62, 2.35, '#2b2828'], [1.75, 3.0, 0.62, 2.35, '#3a2c2a'], [3.0, 4.15, 0.62, 2.35, '#2e2a38'], [4.15, 5.4, 0.62, 2.35, '#5f9a94'], [0.7, 1.5, 1.15, 1.35, '#b0443a'], [3.05, 3.9, 1.85, 2.2, '#b0443a'], [1.9, 2.8, 0.7, 0.95, '#b0443a'], [4.15, 5.4, 0.62, 1.2, '#c98a4a'], [4.5, 5.0, 0.95, 1.6, '#c9cfcb'], [6.35, 7.5, 0.65, 2.25, '#5a3528'], [6.5, 6.85, 1.55, 2.1, '#a5603f'], [7.05, 7.4, 1.55, 2.1, '#a5603f'], [8.05, 9.15, 0.62, 2.3, '#d0d0cc'], [8.15, 9.05, 0.7, 2.2, '#26262a'], [8.25, 8.95, 1.5, 1.6, '#cfcfcb'], [8.25, 8.8, 1.1, 1.2, '#cfcfcb']]).map((p, k) => (k > 3 ? { ...p, height: (p as unknown as { height: number }).height } : p) as RoofPart),
      ...tags(F370, 0.5, 5.3, 0.05, 0.55, '#c98a8a', '#a96a72', 0.13),
      ...tags(N370, 1.0, 9.8, 3.9, 5.2, '#a9adb2', '#4f6a94', 0.05), ...tags(N370, 0.6, 5.0, 5.5, 6.7, '#c0beba', '#77503f', 0.05),
      board(FENCE, 0.02, 3.9, 2.95, PAINT), FENCE.slab(0, 3.95, -0.2, 0.08, 2.92, 0.14, '#4f4642'), ...posters(FENCE, [[0.1, 3.3, 0.9, 2.35, '#b36a86'], [1.9, 3.1, 1.0, 2.3, '#4a3433'], [2.2, 2.75, 1.25, 1.95, '#c39a86'], [0.25, 1.6, 1.35, 1.5, '#d8c9cf'], [0.05, 0.4, 0.1, 0.6, '#a93a35']], 0.22),
      ...[0, 1, 2].flatMap((k) => [board(FENCE, 4.0 + k * 2.5, 6.45 + k * 2.5, 1.95, TARP), FENCE.slab(3.95 + k * 2.5, 4.02 + k * 2.5, -0.18, 0.21, 0, 2.1, '#9a9ca0'), FENCE.slab(4.0 + k * 2.5, 6.45 + k * 2.5, 0.1, 0.2, 0.95, 0.04, '#274b8c')]),
      ...([[0, 2.5, PLY], [2.5, 2.35, '#6f7f6a'], [5.0, 2.6, PLY], [7.5, 2.45, '#8a7a6a'], [10.0, 2.55, '#6d5a49'], [12.5, 2.4, PLY], [15.0, 2.5, '#7a6f66']] as const).map(([a, h, c]) => board(HOARD, a, a + 2.5, h, c)),
      ...tags(HOARD, 0.4, 4.6, 0.4, 2.0, '#26272a', '#3f9a94', 0.2), ...tags(HOARD, 5.2, 9.6, 0.5, 2.1, '#a5352f', '#b8a890', 0.2), ...tags(HOARD, 12.6, 16.8, 0.4, 1.9, '#2a4a7a', '#bdb7ab', 0.2), ...posters(HOARD, [[9.9, 10.9, 0.9, 2.2, '#c9c5ba'], [11.0, 12.1, 1.0, 2.2, '#5f8f5a'], [10.1, 10.7, 1.1, 1.7, '#a5602f'], [16.9, 17.4, 1.3, 2.3, '#d3d2cc']], 0.22),
      ...[0, 1].flatMap((k) => [board(HOARD, 17.6 + k * 2.6, 20.15 + k * 2.6, 1.95, TARP), HOARD.slab(17.53 + k * 2.6, 17.6 + k * 2.6, -0.18, 0.21, 0, 2.1, '#9a9ca0')]), ...tags(HOARD, 17.8, 22.6, 0.4, 1.7, '#a9bbdc', TARP, 0.2),
      ...([[0, 0.6, 0.64, '#8f3a38'], [0.6, 0.94, 0.17, '#c9c6c0'], [1.54, 1.6, 0.17, '#4f7f74'], [3.14, 0.9, 0.17, '#c4c2bc'], [4.04, 1.2, 0.17, '#a8645e']] as const).map(([y, h, r, c]) => post(F370, 9.75 + GLOBE.s, GLOBE.t, r, y, h, c)),
      { type: 'crystal', colour: '#35606e', corners: [-1.571, -0.95, -0.4, 0.15, 0.7, 1.2].flatMap((lat, j) => Array.from({ length: lat < -1.5 ? 1 : 8 }, (_, k) => onGlobe(((k + (j % 2) / 2) * Math.PI) / 4, lat, GLOBE.r))) },
      ...([[0.6, 0.2, '#5f7a4a'], [1.7, 0.5, '#8a7a4a'], [2.6, -0.2, '#5f7a4a'], [3.9, 0.35, '#6f7f45'], [5.2, 0.1, '#5f7a4a'], [1.9, -0.5, '#a5483a']] as const).map(([lon, lat, c]): RoofPart => ({ type: 'crystal', colour: c, corners: [onGlobe(lon, lat, 0.5), ...([[-0.4, -0.15], [0.35, -0.3], [0.45, 0.25], [-0.1, 0.4]] as const).map(([p, q]) => onGlobe(lon + p, lat + q, GLOBE.r + 0.06))] })),
      ...([[0.3, 0.9, '#b98a5a'], [2.2, 0.8, '#a5603a'], [3.3, -0.35, '#8f7a4a']] as const).map(([lon, lat, c]): RoofPart => ({ type: 'crystal', colour: c, corners: [onGlobe(lon, lat, 0.9), onGlobe(lon + 0.18, lat, 0.9), onGlobe(lon, lat + 0.18, 0.92), onGlobe(lon + 0.1, lat + 0.1, 1.5)] })),
    ],
  },
] satisfies StreetEntry[];
