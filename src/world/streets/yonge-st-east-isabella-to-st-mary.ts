import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { bar, houseKit, letters, painted, range, stroke, type Pt } from '../profiles/kit/baldwin-north-pieces.ts';
import { railing } from '../profiles/kit/darcy-mansards.ts';
import { coat, hole, hung, type Light } from '../profiles/kit/shop-walls.ts';
import { archOutline } from '../profiles/kit/stonework.ts';
import { board, bush, flatRoof, gate, hoodedDormer, lit, patches, plant, roundSign, rowlock, spot } from '../profiles/kit/yonge-isabella-pieces.ts';
import { N639, N641, N643, N645, NO_639, NO_641, NO_643, NO_645 } from '../profiles/kit/yonge-isabella-plan.ts';

const PANE = '#2f363b', BLACK = '#232427', IRON = '#2a2b2d', WHITE = '#c6c6c1', ALU = '#8f9294', PAPER = '#b9bbbb', GRAVEL = '#8f8778';

const c639 = (): { wall: string; parts: RoofPart[]; front: readonly [number, number]; glass: string } => {
  const H = N639, OCHRE = '#a99671', CREAM = '#bdb08d', GREY = '#5a5a61', TILE = '#9a8660', TILELINE = '#75654a', TAN = '#b1924f', SLATE = '#4b4f56';
  const K = houseKit(NO_639, { brick: OCHRE, mortar: '#948262', frame: BLACK, sill: CREAM }), { slab, hull } = K;
  const W = K.west(H.front, 0, H.side), S = K.front(H.front, H.end, H.side), E = K.east(H.end, 0, H.side), SW = K.front(H.end, H.wing.a1, H.wing.b1), EW = K.east(H.wing.a1, H.wing.b0, H.wing.b1), run = W.F.length, long = S.F.length;
  const tall = (T: typeof W, at: number, w = 0.82): RoofPart[] => [...lit(T.F, at, 4.87, w, 7.0, 0.24, BLACK, { k: 5 }), ...rowlock(T.F, at, w, 6.76, 0.24, 0.24, CREAM, { n: 7 }), bar(T.F, at - w / 2 - 0.12, at + w / 2 + 0.12, 4.72, 4.87, 0.13, CREAM)];
  const opening = (T: typeof W, s0: number, s1: number, y0: number, y1: number, fill: 'gate' | 'paper' | 'glass'): RoofPart[] => {
    const s = (s0 + s1) / 2, w = s1 - s0, spring = y1 - w / 2, F = T.F;
    return [
      F.solid(archOutline(s, y0, w, spring, w / 2, 7), -0.05, 0.09, fill === 'gate' ? '#1b1c1e' : '#3a3b40'), ...(fill === 'gate' ? gate(F, s0 + 0.06, s1 - 0.06, y0 + 0.05, spring, '#4a4b4e', 0.1, { step: 0.33 }) : []),
      ...(fill === 'paper' ? [...painted(F, [archOutline(s, y0 + 0.1, w - 0.2, spring, w / 2 - 0.1, 7)], '#777c80', 0.1), ...patches(F, [[s0 + 0.1, s1 - 0.1, y0 + 0.1, spring + 0.12]], PAPER, 0.11)] : []),
      ...(fill === 'glass' ? [{ ...F.solid([[s0 + 0.1, y0 + 0.1], [s1 - 0.1, y0 + 0.1], [s1 - 0.1, spring], [s0 + 0.1, spring]], 0, 0.1, PANE), glass: PANE, bands: [{ from: F.at3(s, 0.1, y0 + 0.12), to: F.at3(s, 0.1, spring), width: w - 0.24 }] }, ...painted(F, [archOutline(s, spring, w - 0.2, spring, w / 2 - 0.1, 7).slice(0, 8)], PANE, 0.1)] : []),
    ];
  };
  const eaves = (T: typeof W, l: number, n: number, e0: number, e1: number): RoofPart[] => [bar(T.F, -e0, l + e1, 8.42, 8.62, 0.34, CREAM), bar(T.F, -e0, l + e1, 8.62, H.eave, 0.46, CREAM), bar(T.F, 0, l, 7.52, 7.64, 0.07, CREAM), ...range(n).flatMap((i) => { const s = 0.18 + (i * (l - 0.36)) / (n - 1); return [bar(T.F, s - 0.07, s + 0.07, 8.02, 8.42, 0.3, CREAM), bar(T.F, s - 0.07, s + 0.07, 7.72, 8.02, 0.15, CREAM)]; })];
  const foot: readonly Pt[] = [[0.02, 0.02], [H.end - 0.02, 0.02], [H.end - 0.02, H.side - 0.02], [0.02, H.side - 0.02]], head: readonly Pt[] = [[0.75, 0.02], [H.end - 0.75, 0.02], [H.end - 0.75, H.side - 0.75], [0.75, H.side - 0.75]], y0 = H.eave - 0.05, y1 = H.cap - 0.28;
  const quad = (i: number, j: number) => [[...foot[i]!, y0], [...foot[j]!, y0], [...head[j]!, y1], [...head[i]!, y1]] as [number, number, number][];
  const set = { case: CREAM, frame: '#b3ac95', roof: TILE, glass: PANE };
  return {
    wall: OCHRE, glass: PANE, front: K.ab(H.front, 3.8),
    parts: [
      ...[1.85, 3.78, 5.7].flatMap((s) => tall(W, s)), ...[1.4, 6.2, 9.5].flatMap((s) => tall(S, s)), ...eaves(W, run, 4, 0, 0.46), ...eaves(S, long, 6, 0.46, 0.3), bar(E.F, -0.3, run, 8.42, H.eave, 0.3, CREAM), bar(S.F, 1.1, 2.0, 7.7, 7.98, 0.03, '#4a4438'),
      hull(TILE, ...range(4).flatMap((i) => [[...foot[i]!, y0], [...head[i]!, y1]] as [number, number, number][])), K.slates([quad(3, 0), quad(2, 3), quad(1, 2)], 0.2, TILELINE, { width: 0.035 }), slab(0.6, 0, H.end - 0.6, H.side - 0.6, y1 - 0.02, y1 + 0.2, CREAM), slab(0.78, 0.02, H.end - 0.78, H.side - 0.78, y1 + 0.1, H.cap, SLATE),
      ...[2.35, 4.75].flatMap((b) => hoodedDormer(K.lift(W, -0.12), b, H.eave - 0.02, 1.12, 10.75, 0.9, set)), ...[2.3, 6.4, 9.6].flatMap((a) => hoodedDormer(K.lift(S, -0.12), a, H.eave - 0.02, 1.12, 10.75, 0.9, set)), ...hoodedDormer(K.lift(E, -0.12), 4.0, H.eave - 0.02, 1.12, 10.75, 0.9, set),
      K.block4(3.65, 6.75, 4.95, H.side + 0.06, H.eave - 0.1, 13.3, OCHRE, 'painted-brick', '#948262'), slab(3.58, 6.68, 5.02, H.side + 0.1, 13.3, 13.5, CREAM), bar(S.F, 2.95, 3.05, 4.6, 8.4, 0.12, CREAM, 0.02), bar(S.F, long - 0.16, long - 0.06, 0.2, 8.4, 0.12, CREAM, 0.02),
      ...([[W, run, 0, 0.1], [S, long, 0.1, 0.1], [SW, SW.F.length, 0, 0.1], [EW, EW.F.length, 0.1, 0]] as const).flatMap(([T, l, p, q]) => [bar(T.F, -p, l + q, 4.36, 4.5, 0.06, GREY), bar(T.F, -p, l + q, 4.5, H.belt + 0.02, 0.12, '#66666d')]),
      ...([[W, run, 0, 0.07], [S, long, 0.07, 0.07], [SW, SW.F.length, 0, 0.07], [EW, EW.F.length, 0.07, 0]] as const).map(([T, l, p, q]) => bar(T.F, -p, l + q, 0, 0.64, 0.07, '#525258')),
      ...opening(W, 0.36, 1.8, 0.02, 2.8, 'gate'), ...opening(W, 2.12, 3.56, 0.02, 2.8, 'gate'), ...opening(W, 3.9, 5.34, 0.36, 2.8, 'paper'), ...opening(W, 5.68, 7.12, 0.36, 2.8, 'paper'), ...opening(S, 0.45, 2.35, 0.5, 2.9, 'glass'),
      ...board(W.F, { s0: 2.4, s1: 6.85, y0: 3.05, y1: 4.05, out: 0.16, ground: TAN, edge: BLACK }, [{ text: 'SEOUL LANTERN', size: 0.29, y: 3.54, ink: '#33251a', c: 4.62, room: 2.75, bold: 0.18 }, { text: 'KOREAN KITCHEN', size: 0.16, y: 3.23, ink: '#33251a', c: 4.65, room: 2.2, bold: 0.17 }]),
      ...spot(W.F, 2.92, 3.55, 0.31, '#7c2f24', 0.172), ...spot(W.F, 2.92, 3.55, 0.17, TAN, 0.178, 6), ...patches(W.F, [[6.12, 6.72, 3.15, 3.95]], '#33549a', 0.172), ...spot(W.F, 6.42, 3.62, 0.18, WHITE, 0.178, 8),
      ...board(S.F, { s0: 0.42, s1: 2.62, y0: 3.12, y1: 4.0, out: 0.22, ground: TAN, edge: '#26231f' }, [{ text: 'SEOUL LANTERN', size: 0.19, y: 3.55, ink: '#33251a', room: 1.85, bold: 0.17 }, { text: 'KOREAN KITCHEN', size: 0.13, y: 3.27, ink: '#33251a', room: 1.4, bold: 0.16 }]),
      ...painted(S.F, [...range(12).flatMap((i) => [3.08, 4.0].map((y): Pt[] => { const s = 0.42 + i * 0.2; return [[s - 0.035, y], [s + 0.035, y], [s + 0.035, y + 0.07], [s - 0.035, y + 0.07]]; })), ...range(4).flatMap((i) => [0.38, 2.6].map((s): Pt[] => { const y = 3.28 + i * 0.2; return [[s, y - 0.035], [s + 0.07, y - 0.035], [s + 0.07, y + 0.035], [s, y + 0.035]]; }))], '#d8d0b0', 0.24),
      ...board(S.F, { s0: 2.85, s1: 4.95, y0: 0.62, y1: 4.15, out: 0.18, ground: '#bcbdbb' }), ...patches(S.F, [[3.12, 4.68, 0.85, 3.9]], '#a9aaa6', 0.186), ...patches(S.F, [[3.3, 4.5, 2.95, 3.3]], '#a2372e', 0.194), ...patches(S.F, [[3.25, 4.55, 1.0, 2.7]], '#4b2f26', 0.194),
      ...range(6).flatMap((i) => spot(S.F, 3.6 + (i % 2) * 0.62, 1.3 + Math.floor(i / 2) * 0.54, 0.22, ['#b8622f', '#c79a48', '#8a3428', '#b98a5a', '#a04a2c', '#6f7c3a'][i]!, 0.2, 8)), bar(S.F, 5.5, 6.0, 3.05, 3.5, 0.35, '#3a3b3e'), S.F.solid([[8.2, 2.75], [11.2, 2.75], [11.2, 3.2], [8.2, 3.2]], -0.05, 0.75, '#83878a'),
      ...lit(SW.F, 1.85, 5.0, 0.78, 6.6, 0.39, WHITE), bar(SW.F, 1.3, 2.4, 4.86, 5.0, 0.14, WHITE), bar(SW.F, 0, SW.F.length + 0.3, 6.92, 7.2, 0.34, CREAM), bar(EW.F, -0.3, EW.F.length, 6.92, 7.2, 0.3, CREAM), slab(H.end, H.wing.b0, H.wing.a1, H.wing.b1, 7.1, 7.22, '#77756e'), ...lit(EW.F, 2.4, 4.95, 0.75, 6.5, 0.2, BLACK),
      ...railing(K, [H.end + 0.05, H.wing.b1 + 0.1], [H.wing.a1 + 0.1, H.wing.b1 + 0.1], 7.2, 1.05, '#c3c3be', 0.24), ...railing(K, [H.wing.a1 + 0.1, H.wing.b0 + 0.2], [H.wing.a1 + 0.1, H.wing.b1 + 0.1], 7.2, 1.05, '#c3c3be', 0.24), ...plant(K, 14.0, 3.4, 1.1, 1.1, 7.2, 0.8), K.block4(16.1, 1.05, 16.8, 1.85, 7.0, 9.6, OCHRE, 'painted-brick', '#948262'),
      ...[13.3, 14.9].flatMap((a) => [slab(a - 0.5, 6.95, a + 0.5, 7.4, 0.3, 1.3, '#8d918f'), slab(a - 0.42, 7.38, a + 0.24, 7.43, 0.4, 1.2, '#565b5d'), slab(a - 0.12, 7.38, a - 0.06, 7.45, 0.4, 1.2, '#8d918f'), slab(a - 0.45, 7.0, a - 0.35, 7.35, 0, 0.32, IRON), slab(a + 0.35, 7.0, a + 0.45, 7.35, 0, 0.32, IRON)]),
      slab(0.55, 7.85, 9.1, 9.2, 0, 0.36, '#4b4234'), slab(0.45, 9.15, 9.2, 9.28, 0, 0.46, '#7f684b'), slab(0.45, 7.8, 0.58, 9.28, 0, 0.46, '#7f684b'), slab(9.1, 7.85, 9.22, 9.57, 0, 0.46, '#75614a'), slab(9.2, 7.7, 16.6, 9.45, 0, 0.26, '#4b4234'), slab(9.2, 9.45, 16.7, 9.57, 0, 0.36, '#6b5a47'), slab(16.58, 7.5, 16.7, 9.55, 0, 0.36, '#6b5a47'),
      ...K.fence([[9.25, 9.4, 0.3], [16.5, 9.4, 0.3], [16.5, 7.7, 0.3]], 0.75, IRON, { pitch: 0.16 }), ...([[1.4, 8.5, 0.55, 0.7], [2.9, 8.45, 0.65, 0.85], [4.4, 8.55, 0.6, 0.65], [6.0, 8.45, 0.7, 0.8], [7.7, 8.5, 0.62, 0.7], [9.9, 8.6, 0.6, 0.6], [11.4, 8.5, 0.85, 1.25], [13.2, 8.6, 0.5, 0.5], [15.4, 8.5, 0.55, 0.55]] as const).flatMap(([a, b, r, h], i) => bush(K, a, b, r, h + 0.25, i)),
    ],
  };
};

const c641 = (): { wall: string; parts: RoofPart[]; front: readonly [number, number]; glass: string } => {
  const H = N641, BUFF = '#a08c63', SEAM = '#87754f', RED = '#6f4638', REDSEAM = '#5c3a2f', STONE = '#6b6150', CHARCOAL = '#424446', UMBER = '#3a2b26', PALE = '#8f8b82';
  const K = houseKit(NO_641, { brick: RED, mortar: REDSEAM, frame: UMBER, sill: false }), { slab } = K, W = K.west(H.front, H.north, 0), SO = K.front(H.front, H.step, 0), SI = K.front(H.step, H.end, H.set), E = K.east(H.end, H.north, H.set), N = K.back(H.front, H.end, H.north), F = W.F, L = F.length;
  const rows = [[4.47, 5.93], [7.4, 8.85], [10.45, 11.93]] as const, wide = rows.flatMap(([y0, y1]) => [2.0, 5.1, 8.25].map((s): Light => [s, 2.3, y0, y1]));
  const windows = (T: typeof W, list: readonly (readonly [Light, readonly number[]])[], out: number, glass = PANE): RoofPart => ({ type: 'stripWindows', colour: UMBER, glass, deep: out + 0.05, out, bar: 0.07, windows: list.map(([[s, w, y0, y1], lights]) => ({ left: T.F.at(s - w / 2, 0), right: T.F.at(s + w / 2, 0), y: y0, height: +(y1 - y0).toFixed(2), lights })) });
  const cross = (T: typeof W, list: readonly Light[]): RoofPart[] => [windows(T, list.map((l) => [l, [1, 1]] as const), 0.03), ...list.flatMap(([s, w, y0, y1]) => [bar(T.F, s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.09, UMBER), bar(T.F, s - w / 2 - 0.08, s + w / 2 + 0.08, y0 - 0.12, y0, 0.09, '#4b3a33')])];
  const S = (a: number): number => a - H.step;
  return {
    wall: RED, glass: PANE, front: K.ab(H.front, -5),
    parts: [
      ...coat(F, [0, L, 4.28, H.top], wide.map(hole), BUFF, SEAM, 'brick', 0.07), windows(W, wide.map((l, i) => [l, i === 0 ? [1, 4] : i === 2 ? [4, 1] : [1]] as const), 0.02, '#46525a'),
      ...[4.31, 5.98, 7.24, 8.9, 10.29, 11.98].map((y) => bar(F, 0, L, y, y + 0.11, 0.12, STONE)), bar(F, 0, L, H.top - 0.02, H.top + 0.16, 0.12, PALE),
      bar(F, 0, L, 0, 4.28, 0.08, CHARCOAL), bar(F, 0.5, 1.45, 0.02, 2.5, 0.12, '#75787b'), bar(F, 0.62, 1.33, 1.1, 2.05, 0.13, PANE), bar(F, 0.62, 1.33, 2.15, 2.44, 0.13, PANE), windows({ ...W, F }, [[[5.78, 8.1, 0.12, 2.8], [1, 1, 1, 1, 1]]], 0.12, '#1f2326'),
      ...gate(F, 1.9, 9.7, 0.15, 2.55, '#57595b', 0.2, { step: 0.44 }), ...patches(F, [[4.6, 6.2, 0.3, 0.75]], '#8a4a3c', 0.185), ...patches(F, [[6.2, 7.2, 0.3, 0.75]], '#4c6a7c', 0.185), bar(F, 0.5, 9.95, 2.84, 2.95, 0.22, '#b4b6b4'),
      ...spot(F, 4.05, 3.62, 0.46, '#b89a5c', 0.1, 12), ...spot(F, 4.05, 3.56, 0.24, CHARCOAL, 0.108, 8), ...spot(F, 4.05, 3.62, 0.2, '#b89a5c', 0.116, 8), ...letters(F, 6.35, 3.62, 0.4, 'MOON FOLD', '#d2d3d0', 0.1, 3.2, 0.17), ...patches(F, [[4.8, 7.9, 3.5, 3.54]], '#b89a5c', 0.1), ...letters(F, 6.35, 3.27, 0.16, 'HANDMADE DUMPLINGS', '#c9cac7', 0.1, 3.1, 0.16), ...roundSign(F, 10.12, 3.05, 0.33, 0.55, '#b9bcb6', '#5d6552'),
      ...patches(SO.F, [[0.6, 8.7, 11.7, 13.55]], '#6d6872', 0.03), ...painted(SO.F, range(26).map((i) => { const s = 0.9 + ((i * 1.73) % 7.4), y = 11.9 + ((i * 0.61) % 1.45), t = i * 1.9; return stroke([s, y, s + 0.42 * Math.cos(t), Math.min(13.5, y + 0.3 * Math.abs(Math.sin(t)) + 0.05), 0.07, 0.07]); }), '#a9a2a8', 0.04), ...painted(SO.F, range(12).map((i) => { const s = 1.2 + ((i * 2.31) % 6.9), y = 11.95 + ((i * 0.83) % 1.3), t = i * 2.7; return stroke([s, y, s + 0.36 * Math.cos(t), Math.min(13.5, y + 0.25 * Math.abs(Math.sin(t)) + 0.05), 0.07, 0.07]); }), '#8f5a72', 0.045),
      ...cross(SI, [...[11.4, 14.6, 18.6, 22.1, 24.4].map((a): Light => [S(a), a < 12 ? 0.9 : 1.55, 10.4, 11.95]), ...[14.6, 18.6, 21.9, 24.4].map((a): Light => [S(a), 1.5, 7.15, 8.65]), ...[14.6, 23.6].map((a): Light => [S(a), 1.4, 4.2, 5.6])]), ...[8.85, 6.95].map((y) => bar(SI.F, 0, SI.F.length, y, y + 0.1, 0.05, '#4b3a33')), bar(SI.F, 5.1, 6.0, 7.2, 7.75, 0.4, '#a4a6a2'),
      ...cross(E, [2.2, 5.6].flatMap((s) => [3.6, 6.9, 10.4].map((y): Light => [s, 0.95, y, y + 1.6]))), ...cross(N, [2.5, 6.2, 10.5].flatMap((s) => [7.0, 10.4].map((y): Light => [s, 1.4, y, y + 1.5]))), slab(H.end - 0.75, H.set - 0.1, H.end - 0.1, H.set + 0.42, 4.2, 14.9, '#868b8e'),
      ...flatRoof(K, [H.front, H.north, H.end, H.set], H.top, GRAVEL, PALE, 'nesw'), slab(H.front, H.set - 0.1, H.step, 0, H.top, H.top + 0.05, GRAVEL), slab(H.front, -0.22, H.step, 0, H.top, H.top + 0.25, PALE), slab(H.step - 0.22, H.set, H.step, 0, H.top, H.top + 0.25, PALE), ...flatRoof(K, [H.house.a0, H.north, H.house.a1, H.house.b1], H.house.top, '#988f80', PALE, 'nesw', 0.16),
      ...plant(K, 3.2, -8.6, 1.1, 0.9, H.top, 0.9), ...plant(K, 20.2, -5.4, 1.3, 1.0, H.top, 1.1), ...plant(K, 22.9, -4.4, 1.6, 1.1, H.top, 1.0, '#9a9c99'), slab(12.0, -9.7, 12.5, -9.2, H.top, H.top + 0.8, '#a5a7a4'), slab(13.8, -9.7, 14.3, -9.2, H.top, H.top + 0.8, '#a5a7a4'), slab(5.4, -3.4, 5.8, -3.0, H.top, H.top + 0.5, '#7f8284'),
    ],
  };
};

const c643 = (): { wall: string; parts: RoofPart[]; front: readonly [number, number]; glass: string } => {
  const H = N643, YELLOW = '#ae9a69', SEAM = '#8d7c55', OCHRE = '#8d6d2e', WOOD = '#453a33', RED = '#96282a', GRANITE = '#38342f', BARE = '#7d5440';
  const K = houseKit(NO_643, { brick: YELLOW, mortar: SEAM, frame: '#6d5c3a', sill: '#9c8f74' }), { slab } = K, W = K.west(H.front, H.b0, H.b1), F = W.F, L = F.length, B = K.back(H.end, H.rear.a1, H.rear.b0), E = K.east(H.end, H.b0, H.b1), at = [1.02, 3.75];
  K.sash(E, -14.4, -13.5, 6.4, 8.1); K.sash(E, -12.3, -11.4, 6.4, 8.1); K.sash(E, -14.4, -13.5, 9.4, 10.9); K.sash(B, 15.2, 16.4, 1.6, 2.9); K.sash(B, 20.0, 21.2, 1.6, 2.9);
  return {
    wall: YELLOW, glass: PANE, front: K.ab(H.front, -12.8),
    parts: [
      ...at.flatMap((s) => ([[4.72, 6.85], [8.1, 9.9]] as const).flatMap(([y0, y1]) => [...lit(F, s, y0, 0.86, y1, 0.17, OCHRE, { k: 4, glass: '#3c4850' }), ...rowlock(F, s, 0.86, y1 - 0.17, 0.17, 0.3, '#bfab78', { n: 8, out: 0.05 }), ...rowlock(F, s, 1.48, y1 - 0.13, 0.42, 0.09, '#9b8752', { n: 8, out: 0.09 }), bar(F, s - 0.55, s + 0.55, y0 - 0.14, y0, 0.12, '#9c8f74')])),
      ...[6.5, 9.55].flatMap((y) => ([[0, 0.3], [1.75, 3.0], [4.5, L]] as const).flatMap(([p, q]) => [bar(F, p, q, y + 0.13, y + 0.22, 0.09, '#bda772'), ...patches(F, range(Math.round((q - p) / 0.17)).map((i) => [p + i * 0.17 + 0.04, p + i * 0.17 + 0.12, y - 0.02, y + 0.12] as const), '#8f7b4a', 0.03)])), ...[0, L - 0.26].map((s) => bar(F, s, s + 0.26, 4.6, 10.9, 0.07, '#ab955f')),
      ...patches(F, range(30).map((i) => { const s = 4.32 + ((i * 0.37) % 0.6), y = 7.1 + ((i * 0.79) % 3.6); return [s, s + 0.2, y, y + 0.065] as const; }), BARE, 0.085), ...patches(F, range(9).map((i) => [0.05 + ((i * 0.31) % 0.4), 0.25 + ((i * 0.31) % 0.4), 9.8 + i * 0.1, 9.86 + i * 0.1] as const), BARE, 0.085),
      bar(F, 0, L, 10.95, 11.12, 0.12, WOOD), bar(F, 0, 1.6, 11.3, 11.72, 0.42, WOOD), bar(F, 3.2, L, 11.3, 11.66, 0.38, '#51453c'), bar(F, 1.6, 3.2, 11.36, 11.7, 0.1, '#5c5148'), ...range(9).filter((i) => i !== 4).map((i) => bar(F, 0.15 + i * 0.6, 0.27 + i * 0.6, 11.12, 11.36, 0.26, WOOD)),
      ...board(F, { s0: 0.02, s1: L - 0.05, y0: 2.72, y1: 4.55, out: 0.27, ground: RED }, [{ text: 'POPCLUCKS', size: 0.42, y: 3.72, ink: '#c96a36', c: 2.72, room: 2.95, bold: 0.21 }]), ...patches(F, [[1.42, 4.05, 3.12, 3.44]], '#c7bdb2', 0.282), ...letters(F, 2.74, 3.19, 0.17, 'LOUISIANA CHICKEN', RED, 0.29, 2.4, 0.19), ...spot(F, 0.72, 3.62, 0.48, '#c7bdb2', 0.282, 12), ...spot(F, 0.72, 3.62, 0.37, '#c96a36', 0.29, 10), ...letters(F, 0.72, 3.47, 0.3, 'P', '#c7bdb2', 0.298, 0.4, 0.24), ...patches(F, [[4.42, 4.68, 2.95, 4.4]], '#7c1f22', 0.282),
      bar(F, 0, L, 0, 2.74, 0.08, GRANITE), bar(F, 0.3, 2.02, 0.02, 2.66, 0.1, '#19191a'), bar(F, 0.92, 1.86, 0.04, 2.2, 0.12, ALU), bar(F, 1.02, 1.76, 0.14, 2.1, 0.13, '#22272a'), bar(F, 1.7, 1.74, 0.85, 1.35, 0.17, ALU), K.lift(W, 0.09).F.window(3.22, 0.55, 2.2, 2.1, ALU, PANE, { depth: 0.04, bar: 0.05 }),
      ...patches(F, [[2.45, 3.05, 0.72, 1.3], [3.35, 4.0, 0.72, 1.25]], '#b9a48c', 0.142), ...patches(F, [[2.55, 2.95, 0.86, 1.12], [3.45, 3.9, 0.82, 1.05]], '#a65a2c', 0.15), ...patches(F, [[2.8, 3.25, 1.6, 2.25]], '#a34432', 0.142), ...patches(F, [[3.55, 4.05, 1.92, 2.16]], '#8f2f3a', 0.142),
      ...hung(F, 0.12, [0.32, 0.95], [4.95, 6.7], 0.05, '#2f3a3c').box,
      ...flatRoof(K, [H.front, H.b0, H.end, H.b1], H.top - 0.1, '#87907f', '#8b8169', 'wn', 0.22), ...flatRoof(K, [H.end, H.rear.b0, H.rear.a1, H.b1], H.rear.top, '#4d5257', '#77756e', 'nes'), slab(14.4, -17.2, 18.0, -13.0, H.rear.top, 6.55, '#8e9396'), slab(14.55, -17.05, 17.85, -13.15, 6.5, 6.62, '#b3b8ba'), ...plant(K, 21.5, -15, 1.4, 1.1, H.rear.top, 1.0), ...K.joinery(),
    ],
  };
};

const c645 = (): { wall: string; parts: RoofPart[]; front: readonly [number, number]; glass: string } => {
  const H = N645, BROWN = '#8a7b5e', SEAM = '#6d614a', STONE = '#776b55', FRAME = '#46362d', COPPER = '#56625a', SOOT = '#6b5f48', DARKBOARD = '#2f2d2c';
  const K = houseKit(NO_645, { brick: BROWN, mortar: SEAM, frame: FRAME, sill: STONE }), { slab } = K, W = K.west(H.front, H.b0, H.b1), F = W.F, L = F.length, at = [1.46, 3.77, 6.0, 8.2, 10.4], E = K.east(H.end, H.hall.b, H.b1), RS = K.front(H.rear.a0, H.rear.a1, H.rear.b1), RE = K.east(H.rear.a1, H.rear.b0, H.rear.b1);
  for (const s of at) { K.sash(W, H.b0 + s - 0.45, H.b0 + s + 0.45, 4.7, 6.6, { lights: 2 }); K.sash(W, H.b0 + s - 0.42, H.b0 + s + 0.42, 7.95, 9.75, { rail: 0.36 }); }
  for (const b of [-18.6, -16.8]) for (const y of [7.9, 9.6]) K.sash(E, b - 0.4, b + 0.4, y, y + 1.3); for (const a of [27.5, 32.5, 37.5]) for (const y of [4.6, 8.4]) K.sash(RS, a - 0.55, a + 0.55, y, y + 1.7); for (const y of [4.6, 8.4]) K.sash(RE, -24.4, -23.3, y, y + 1.7);
  const shop = (s0: number, s1: number, door: number, post: string, stall: string): RoofPart[] => { const d0 = door - 0.5, d1 = door + 0.5, span = ([[s0 + 0.12, d0], [d1, s1 - 0.12]] as const).filter(([p, q]) => q - p > 0.4); return [
    bar(F, s0, s1, 0, 2.92, 0.07, post), ...span.map(([p, q]) => bar(F, p, q, 0.04, 0.56, 0.11, stall)), { type: 'stripWindows', colour: post, glass: PANE, out: 0.09, deep: 0.14, bar: 0.06, windows: [...span.map(([p, q]) => ({ left: F.at(p, 0), right: F.at(q, 0), y: 0.58, height: 2.24, lights: range(Math.max(1, Math.round((q - p) / 1.1))).map(() => 1) })), { left: F.at(d0, 0), right: F.at(d1, 0), y: 0.06, height: 2.76 }] }, bar(F, d0, d1, 2.12, 2.2, 0.15, post), bar(F, d1 - 0.2, d1 - 0.16, 0.9, 1.35, 0.19, ALU),
  ]; };
  return {
    wall: BROWN, glass: PANE, front: K.ab(H.front, -21),
    parts: [
      ...at.flatMap((s) => [bar(F, s - 0.66, s + 0.66, 6.72, 6.98, 0.1, STONE), bar(F, s - 0.74, s + 0.74, 6.98, 7.08, 0.17, SOOT), ...[-1, 1].map((k) => bar(F, s + k * 0.58 - 0.07, s + k * 0.58 + 0.07, 6.52, 6.72, 0.11, STONE)), bar(F, s - 0.6, s + 0.6, 9.77, 10.0, 0.06, STONE), ...painted(F, [5.18, 6.12].map((y): Pt[] => [[s - 0.4, y - 0.015], [s + 0.4, y - 0.015], [s + 0.4, y + 0.015], [s - 0.4, y + 0.015]]), FRAME, 0.1)]),
      bar(F, 0, L, 10.42, 10.54, 0.06, SOOT), ...patches(F, [[0.4, 5.6, 10.72, 11.32], [6.2, 11.4, 10.72, 11.32]], '#7c6d4d', 0.02), bar(F, 0, L, 11.42, 11.56, 0.09, SOOT), bar(F, 0, L, 11.62, 11.78, 0.16, COPPER), bar(F, 0, L, 4.12, 4.26, 0.32, COPPER), bar(F, 0, L, 4.0, 4.13, 0.24, SOOT), bar(F, 5.1, 5.5, 7.15, 7.5, 0.3, '#8b8d89'),
      ...shop(0.1, 4.1, 3.4, '#3b4e78', '#36425c'), ...shop(4.3, 7.75, 4.95, '#3a352f', '#4a4038'), ...shop(8.0, 11.6, 8.62, BLACK, BLACK), ...[0, 4.1, 7.75, 11.55].map((s) => bar(F, s, s + (s ? 0.22 : 0.12), 0, 4.0, 0.16, s > 7 ? '#5b5850' : DARKBOARD)),
      ...board(F, { s0: 0.14, s1: 4.06, y0: 2.94, y1: 3.98, out: 0.18, ground: '#b9bdc0' }, [{ text: 'TAMARIND LANE', size: 0.33, y: 3.44, ink: '#2f4a86', room: 3.5, bold: 0.18 }, { text: 'THAI STREET FOOD', size: 0.17, y: 3.1, ink: '#2f4a86', room: 2.6 }]), ...board(F, { s0: 4.34, s1: 7.7, y0: 2.94, y1: 3.98, out: 0.18, ground: '#b5a987' }, [{ text: 'JADE TEAPOT', size: 0.32, y: 3.45, ink: '#3d5a44', room: 2.95, bold: 0.17 }, { text: 'BUBBLE TEA', size: 0.17, y: 3.1, ink: '#3d5a44', room: 1.9 }]),
      ...board(F, { s0: 8.0, s1: 11.52, y0: 2.94, y1: 3.98, out: 0.18, ground: '#bdbdba' }, [{ text: 'WAGGING TALES', size: 0.3, y: 3.42, ink: '#222222', room: 3.3, bold: 0.2 }, { text: 'PET SUPPLIES', size: 0.13, y: 3.04, ink: '#222222', c: 10.6, room: 1.4 }]), ...([[8.7, 3.86], [9.6, 3.2], [10.5, 3.84], [11.3, 3.24]] as const).flatMap(([s, y]) => spot(F, s, y, 0.07, '#b06a80', 0.186, 6)),
      ...patches(F, [[9.45, 9.75, 1.9, 2.4], [10.9, 11.3, 1.4, 1.85]], '#a9767c', 0.16), ...patches(F, [[9.9, 10.15, 1.0, 1.4], [10.6, 10.85, 0.7, 1.2]], '#b4b6b4', 0.16), ...patches(F, [[1.0, 1.6, 0.9, 1.7], [2.2, 2.7, 1.1, 1.9]], '#a9945c', 0.16), ...patches(F, [[6.1, 6.6, 1.0, 1.8]], '#7f9a7a', 0.16),
      ...flatRoof(K, [H.front, H.b0, H.hall.a, H.b1], H.top - 0.08, '#5b4b49', '#7f7768', 'wn', 0.2), slab(H.hall.a, H.hall.b, H.end, H.b1, H.top - 0.08, H.top - 0.02, '#5b4b49'), slab(0.3, -21.4, H.end - 0.1, -21.1, H.top - 0.1, H.top + 0.18, '#7f7768'), slab(4.3, -21.8, 4.9, -20.7, H.top - 0.1, H.top + 0.9, '#7a6547'), slab(H.end, H.link.b0, H.rear.a0, H.link.b1, H.link.top, H.link.top + 0.06, '#4f4a48'),
      ...flatRoof(K, [H.rear.a0, H.rear.b0, H.rear.a1, H.rear.b1], H.rear.top, '#4f4344', '#77705f', 'nesw', 0.22), slab(36.35, -24.0, 36.45, -23.9, H.rear.top, H.rear.top + 1.5, ALU), K.hull('#9fa3a4', ...range(8).flatMap((i): [number, number, number][] => { const t = (i * Math.PI) / 4, u = 1.25 * Math.cos(t), v = 1.25 * Math.sin(t); return [[36.4 + u, -23.6 - v * 0.55, H.rear.top + 2.1 + v * 0.83], [36.4 + u * 0.4, -23.95 - v * 0.22, H.rear.top + 1.85 + v * 0.33]]; })), ...plant(K, 29, -24.8, 1.4, 1.1, H.rear.top, 1.0),
      ...K.joinery(),
    ],
  };
};

const entry = (osm: string, note: string, c: ReturnType<typeof c639>, material: 'brick' | 'painted-brick', mortar: string, ground: string, shop: number, roof: string, trim: string): StreetEntry => ({
  osm, archetype: 'shop-row', front: c.front, note, wall: c.wall, roof, trim, glass: c.glass, material,
  bands: [{ to: shop, material: 'stucco', colour: ground, window: 'none' }, { material, mortar, window: 'none' }], roofShape: { shape: 'flat' }, shop: { height: shop, frame: trim }, shops: [], parts: c.parts,
});
export default [
  entry(NO_639.osm, '639 Yonge Street', c639(), 'painted-brick', '#948262', '#5a5a61', 4.6, '#4b4f56', '#bdb08d'),
  entry(NO_641.osm, '641 Yonge Street', c641(), 'brick', '#5c3a2f', '#6a4a3e', 4.28, '#8f8778', '#3a2b26'),
  entry(NO_643.osm, '643 Yonge Street', c643(), 'brick', '#8d7c55', '#6d6250', 2.7, '#87907f', '#38342f'),
  entry(NO_645.osm, '645-649 Yonge Street', c645(), 'brick', '#6d614a', '#6d6250', 4.0, '#5b4b49', '#46362d'),
] satisfies StreetEntry[];
