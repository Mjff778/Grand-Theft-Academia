import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, StreetMaterial } from '../appearance/street-profile.ts';
import { bar, houseKit, letters, painted, range, type P3, type Pt } from '../profiles/kit/baldwin-north-pieces.ts';
import { BEIGE_8, parts8 } from '../profiles/kit/wellesley-8.ts';
import { parts599, STEEL } from '../profiles/kit/yonge-clover.ts';
import { coat, hole, panes, patch, tag, type Box, type Light } from '../profiles/kit/shop-walls.ts';
import { number } from '../profiles/kit/spadina-bloor-signs.ts';
import { archOutline } from '../profiles/kit/stonework.ts';
import { board, flatRoof, gate, lit, plant, roundSign, rowlock, spot } from '../profiles/kit/yonge-isabella-pieces.ts';
import { bars, chequer, glassDoor, lunette, metalBay, shopfront, splayed, trays } from '../profiles/kit/yonge-wellesley-pieces.ts';
import { CORNER_579, N571, N573, N577, N579, N599, N8, NO_565, NO_569, NO_573, NO_577, NO_579, NO_599, NO_8 } from '../profiles/kit/yonge-wellesley-plan.ts';

const PANE = '#2f363b', BLACK = '#232427', WHITE = '#c6c6c1', ALU = '#8f9294', GOLD = '#b08f4e', GRAVEL = '#8b867b';
interface Built { wall: string; front: readonly [number, number]; parts: RoofPart[] }

const SOOT = '#393b41', SEAM = '#2b2d32', RIM = '#474a51', PIT = '#1f2124', CREAM = '#a9a593', BARE = '#7d4635', PALEFRAME = '#b3b0a6';
const black = (south: boolean): Built => {
  const H = N571, no = south ? NO_565 : NO_569, b0 = south ? H.party : H.north, b1 = south ? H.south : H.party, K = houseKit(no, { brick: SOOT, mortar: SEAM, frame: PIT, sill: SOOT }), { slab } = K;
  const W = K.west(H.front, b0, b1), F = W.F, L = F.length, S = (b: number): number => W.s(b), E = K.east(H.end, b0, b1);
  const pier = (p: number, q: number): RoofPart[] => { const l = Math.max(0, S(p)), r = Math.min(L, S(q)); return [bar(F, l, r, 5.6, 16.55, 0.14, SOOT), bar(F, Math.max(0, l - 0.05), Math.min(L, r + 0.05), 16.5, 16.72, 0.2, RIM)]; };
  const arched = (c: number, frame: string, glass: readonly [string, string]): RoofPart[] => {
    const s = S(c), w = [s - 0.93, s + 0.91];
    return [
      ...painted(F, [lunette(s, 10.42, 1.62, 10)], PIT, 0.015), ...rowlock(F, s, 3.2, 10.42, 1.6, 0.3, RIM, { n: 15, out: 0.03 }), ...rowlock(F, s, 3.86, 10.42, 1.93, 0.26, '#40434a', { n: 17, out: 0.05 }),
      ...w.flatMap((u, i) => [...lit(F, u, 9.15, 1.06, 11.1, 0.53, frame, { glass: glass[i], bar: 0.09, k: 8 }), ...rowlock(F, u, 1.1, 10.57, 0.55, 0.2, SOOT, { n: 9, out: 0.05 }), ...chequer(F, u, 8.3, 6, 3, 0.19, CREAM)]), bar(F, s - 0.2, s + 0.2, 9.15, 10.5, 0.1, SOOT), bar(F, s - 0.28, s + 0.28, 10.46, 10.62, 0.14, RIM),
      ...[-1.3, 0, 1.33].flatMap((u) => [panes(F, [[s + u, 0.92, 13.08, 14.5]], frame, PANE, [1], 0.05), ...patch(F, [[s + u - 0.46, s + u + 0.46, 13.74, 13.8]], frame, 0.1)]),
    ];
  };
  const tall = (list: readonly Light[], frame: string, glass = '#5b6468'): RoofPart[] => [panes(F, list, frame, glass, [1], 0.05), ...patch(F, list.map(([s, w, y0, y1]): Box => [s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03]), frame, 0.1)];
  const back = [2.4, 6.6].flatMap((s) => [2.0, 5.6, 9.3, 12.4].map((y): Light => [s, 0.95, y, y + 1.6]));
  const all: RoofPart[] = [
    bar(F, 0, L, 7.95, 8.18, 0.1, CREAM), bar(F, 0, L, 9.0, 9.12, 0.09, RIM), bar(F, 0, L, 12.72, 12.94, 0.12, RIM), bar(F, 0, L, 14.72, 14.86, 0.08, RIM), bar(F, 0, L, 15.35, 15.56, 0.32, RIM), bar(F, 0, L, 15.56, 15.78, 0.46, SOOT), ...range(Math.round(L / 0.42)).map((i) => bar(F, 0.14 + i * 0.42, 0.28 + i * 0.42, 15.05, 15.36, 0.26, RIM)),
    slab(H.front, b0, H.front + 0.35, b1, H.roof, H.head, SOOT), slab(H.front - 0.05, b0, H.front + 0.4, b1, H.head, H.head + 0.1, RIM), ...flatRoof(K, [H.front + 0.35, b0, H.end, b1], H.roof, '#55423c', '#4a4c50', south ? 'es' : 'en', 0.35),
    panes(E.F, back, '#55585c', PANE, [1], 0.04),
  ];
  if (south) {
    const SO = K.front(H.front, H.end, b1);
    return {
      wall: SOOT, front: K.ab(H.front, 39), parts: [
        ...all, ...pier(b0, 35.1), ...pier(38.9, 39.75), ...pier(43.75, b1), ...arched(36.97, PALEFRAME, ['#9aa0a1', '#8d9496']), ...arched(41.6, PALEFRAME, ['#747d81', '#687175']), ...tall([[S(36.05), 1.2, 5.55, 7.75], [S(37.9), 1.2, 5.55, 7.75], [S(40.7), 1.2, 5.55, 7.75], [S(42.5), 1.2, 5.55, 7.75]], '#aaa089'),
        ...patch(F, [[S(39.42), S(40.05), 5.6, 6.35], [S(41.35), S(41.85), 5.6, 6.3], [S(43.15), S(43.7), 5.6, 6.35]], '#97857a', 0.15),
        bar(F, 0, S(39.3), 5.18, 5.56, 0.24, '#5a5c60'), bar(F, S(39.3), L, 5.18, 5.56, 0.24, '#4c5a50'),
        bar(F, 0, S(39.35), 0, 5.18, 0.05, BLACK), ...shopfront(F, S(35.05), S(37.35), [0.75, 2.95], 2, { frame: '#1c1d20', glass: '#2a2622', stall: '#1b1c1e' }), ...glassDoor(F, S(38.35), 1.5, 2.9, '#17181a', '#26231f', 0.08), ...patch(F, [[S(38.02), S(38.07), 0.3, 2.85]], '#c9a45a', 0.1), ...gate(F, S(35.05), S(39.15), 0.05, 2.35, '#4a4c50', 0.17, { step: 0.42 }),
        ...letters(F, S(37.35), 3.35, 0.5, 'KUNG CHA', WHITE, 0.07, 2.7, 0.15), ...patch(F, [[S(38.85), S(39.08), 3.35, 3.85]], '#a5282f', 0.07), bar(F, 0, 0.35, 0, 5.2, 0.16, '#6f7277'), ...patch(F, [[0.02, 0.33, 3.3, 4.1]], '#a5282f', 0.18),
        bar(F, S(39.4), L, 0, 5.18, 0.08, '#b18a50'), bar(F, S(43.95), L, 4.55, 5.18, 0.2, '#b89258'), bar(F, S(39.8), S(44.0), 3.2, 4.62, 0.18, '#6a4735'), ...patch(F, range(20).map((i): Box => [S(39.85) + i * 0.21, S(39.87) + i * 0.21, 3.22, 4.6]), '#533629', 0.19),
        ...([[40.85, 3.95, 0.42], [40.62, 3.6, 0.32], [41.12, 3.62, 0.34], [40.35, 3.92, 0.22], [41.55, 3.62, 0.24], [41.4, 4.4, 0.13]] as const).flatMap(([b, y, r]) => spot(F, S(b), y, r, WHITE, 0.2)), ...patch(F, [[S(40.7), S(40.76), 3.85, 3.98], [S(40.98), S(41.04), 3.85, 3.98], [S(40.78), S(40.97), 3.68, 3.72]], '#44423f', 0.21), ...letters(F, S(43.2), 3.62, 0.17, 'CLOUD BOWL', WHITE, 0.2, 1.3), ...letters(F, S(43.2), 3.38, 0.13, 'RICE NOODLES', WHITE, 0.2, 1.3),
        ...shopfront(F, S(39.75), S(42.05), [0.65, 3.0], 2, { frame: WHITE, glass: '#6a675c', stall: '#b18a50', out: 0.09 }), ...patch(F, [[S(39.95), S(40.4), 1.7, 2.35], [S(40.95), S(41.45), 1.7, 2.35]], '#93402f', 0.15), ...patch(F, [[S(42.35), S(44.0), 0.05, 3.0]], '#8c6a3c', 0.09), ...glassDoor(F, S(43.0), 1.0, 2.35, '#6e5230', '#3b3a36', 0.1),
        ...coat(SO.F, [0, SO.F.length, N8.podium + 0.3, H.roof], [], '#85898b', '#74787b', 'painted-brick', 0.03), ...patch(SO.F, range(34).map((i): Box => { const s = 0.4 + ((i * 3.17) % 15.6), y = 6.8 + ((i * 1.93) % 7.4); return [s, s + 0.35 + ((i * 0.37) % 0.9), y, y + 0.12 + ((i * 0.23) % 0.4)]; }), '#9a9d9c', 0.04), ...patch(SO.F, range(16).map((i): Box => { const s = 0.8 + ((i * 4.31) % 14.9), y = 7.2 + ((i * 2.37) % 6.9); return [s, s + 0.3 + ((i * 0.41) % 0.5), y, y + 0.1 + ((i * 0.19) % 0.25)]; }), '#5e5550', 0.045),
      ],
    };
  }
  const N = K.back(H.front, H.end, b0), graffiti = '#4f7a3c';
  return {
    wall: SOOT, front: K.ab(H.front, 30), parts: [
      ...all, ...pier(b0, 25.75), ...pier(29.7, 30.35), ...pier(34.4, b1), ...arched(27.95, '#8d8a80', ['#3a3d40', graffiti]),
      ...tag(F, S(27.02) - 0.42, 9.35, 1, 0.75, WHITE, '#2b2c2e', 3, 0.075, 0.2), ...tag(F, S(27.02) - 0.4, 10.15, 1, 0.6, WHITE, '#2b2c2e', 6, 0.075, 0.2), ...painted(F, [lunette(S(28.86), 10.05, 0.34, 8), [[S(28.52), 9.75], [S(29.2), 9.75], [S(29.2), 10.06], [S(28.52), 10.06]]], WHITE, 0.075), ...spot(F, S(28.7), 10.1, 0.08, BLACK, 0.085, 6), ...spot(F, S(29.02), 10.1, 0.08, BLACK, 0.085, 6), ...patch(F, [[S(28.45), S(29.27), 9.22, 9.5]], '#9b3532', 0.075),
      ...([[31.0, 0.56, 10.85], [32.35, 1.16, 11.2], [33.72, 0.6, 10.85]] as const).flatMap(([b, w, y]) => [...lit(F, S(b), 9.15, w, y, w / 2, '#6f7072', { glass: '#7f8b8b', k: 7 }), ...rowlock(F, S(b), w + 0.06, y - w / 2, w / 2 + 0.03, 0.24, RIM, { n: 9, out: 0.05 }), panes(F, [[S(b), w, 13.08, 14.5]], '#4b4744', '#6d7674', [1], 0.05)]), ...[31.55, 33.15].map((b) => bar(F, S(b) - 0.14, S(b) + 0.14, 9.15, 10.6, 0.1, SOOT)),
      ...patch(F, [[S(30.6), S(31.1), 8.55, 8.8], [S(31.0), S(31.3), 8.4, 8.6], [S(32.2), S(32.55), 8.35, 8.55], [S(32.5), S(32.95), 8.5, 8.75], [S(33.5), S(33.9), 8.5, 8.65], [S(27.95), S(28.1), 5.7, 7.6], [S(29.4), S(29.7), 8.6, 8.8]], BARE, 0.035),
      ...tall([[S(31.0), 0.55, 5.55, 7.75], [S(32.35), 1.15, 5.55, 7.75], [S(33.72), 0.6, 5.55, 7.75]], '#4b4744', '#78838a'), ...patch(F, [[S(32.0), S(32.7), 6.75, 7.4]], '#8b9bb8', 0.09), bar(F, S(32.45), S(32.95), 5.6, 5.95, 0.25, '#8b8d89'),
      ...[27.05, 28.86].flatMap((b) => [bar(F, S(b) - 0.6, S(b) + 0.6, 5.55, 7.75, 0.05, '#a39d8c'), panes(F, [[S(b), 0.85, 5.6, 6.45]], WHITE, '#5b6468', [1, 1], 0.06)]),
      bar(F, 0, L, 5.18, 5.5, 0.22, '#63656a'),
      bar(F, 0, S(29.95), 0, 5.18, 0.04, '#3a3c41'), bar(F, 0.1, S(29.9), 4.55, 5.15, 0.08, '#8e8f8f'), ...board(F, { s0: S(25.75), s1: S(29.75), y0: 3.25, y1: 4.5, out: 0.16, ground: '#bab7a8' }, [{ text: 'VELVET HOUR', size: 0.5, y: 3.78, ink: GOLD, room: 3.7, bold: 0.2 }, { text: 'DAY SPA', size: 0.17, y: 3.45, ink: GOLD, c: S(28.6), room: 1.3 }]),
      ...shopfront(F, S(25.75), S(28.25), [1.0, 3.15], 2, { frame: '#2a2b2e', glass: '#4b4a42', stall: '#26282b' }), ...spot(F, S(26.6), 2.15, 0.34, GOLD, 0.13, 12), ...spot(F, S(26.6), 2.15, 0.27, BLACK, 0.14, 12), ...patch(F, [[S(28.4), S(29.75), 0.04, 3.15]], '#17181b', 0.05), ...glassDoor(F, S(29.2), 0.95, 2.35, '#3b3d41', '#26292c', 0.07), ...number(F, S(28.75), 2.62, 0.26, '571', WHITE, 0.07),
      bar(F, S(29.95), L, 0, 5.18, 0.05, '#1f2023'), bar(F, S(30.1), S(34.35), 4.58, 5.14, 0.12, '#3a3d42'), ...letters(F, S(32.2), 4.7, 0.32, 'CANNABIS', '#8f9294', 0.13, 2.3, 0.12), ...board(F, { s0: S(30.05), s1: S(34.4), y0: 3.25, y1: 4.55, out: 0.17, ground: BLACK }, [{ text: 'TRUE NORTH LEAF', size: 0.36, y: 3.92, ink: WHITE, c: S(32.85), room: 2.9, bold: 0.22 }]), ...patch(F, [[S(31.65), S(34.3), 3.38, 3.68]], '#b89f68', 0.185), ...letters(F, S(32.98), 3.44, 0.17, 'LOW PRICES EVERY DAY', '#3a3021', 0.195, 2.45),
      ...painted(F, ([[0, 0.36, 0.1], [0.24, 0.2, 0.1], [-0.24, 0.2, 0.1], [0.3, -0.04, 0.09], [-0.3, -0.04, 0.09]] as const).map(([u, v, w]): Pt[] => { const x = S(30.75), y = 3.82, l = Math.hypot(u, v); return [[x - (v / l) * w, y + (u / l) * w], [x + (v / l) * w, y - (u / l) * w], [x + u, y + v]]; }), '#a92c33', 0.185), ...patch(F, [[S(30.73), S(30.77), 3.55, 3.85]], '#a92c33', 0.185),
      ...glassDoor(F, S(30.75), 0.95, 2.95, '#232428', '#3a3632', 0.08), ...shopfront(F, S(31.3), S(34.3), [0.32, 3.15], 3, { frame: '#3d3e41', glass: '#4d4a42', stall: '#26272a' }), ...patch(F, range(3).map((i): Box => [S(31.4) + i, S(32.2) + i, 1.3, 1.6]), '#4c8198', 0.13), ...patch(F, range(3).map((i): Box => [S(31.4) + i, S(32.2) + i, 1.42, 1.5]), '#c0a94e', 0.14), ...letters(F, S(31.8), 2.65, 0.26, 'OPEN', WHITE, 0.13, 0.75), ...letters(F, S(33.75), 2.65, 0.28, 'OPEN', WHITE, 0.13, 0.85),
      ...patch(N.F, range(20).map((i): Box => { const s = 0.6 + ((i * 3.7) % 15.4), y = 8.6 + ((i * 1.31) % 5.8); return [s, s + 0.4, y, y + 0.16]; }), BARE, 0.02),
    ],
  };
};

const c573 = (): Built => {
  const H = N573, GREY = '#87837a', DIM = '#736f67', UMBER = '#3b3431', BLUE = '#2f5792', RED = '#a02a2f', TEAL = '#3f7d79', LIME = '#8c9a6a';
  const K = houseKit(NO_573, { brick: GREY, mortar: DIM, frame: UMBER, sill: DIM }), { slab } = K, W = K.west(H.front, H.b0, H.b1), F = W.F, L = F.length, S = (b: number): number => W.s(b), E = K.east(H.end, H.b0, H.b1), at = [15.05, 17.8, 20.58, 23.35];
  return {
    wall: GREY, front: K.ab(H.front, 19), parts: [
      panes(F, at.map((b): Light => [S(b), 1.95, 5.88, 7.3]), UMBER, '#5e686b', [1], 0.05), ...at.flatMap((b) => [...patch(F, [[S(b) - 0.95, S(b) + 0.95, 6.22, 6.3]], UMBER, 0.11), bar(F, S(b) - 1.05, S(b) + 1.05, 5.76, 5.88, 0.1, DIM)]), bar(F, 0, L, 7.92, 8.32, 0.05, '#7d7a72'), bar(F, 0, L, 8.32, 8.42, 0.12, '#6e6b65'),
      ...range(9).map((i) => bar(F, S(21.35) + i * 0.4, S(21.55) + i * 0.4, 5.2, 5.42, 0.09, GREY)), bar(F, S(21.2), L, 5.42, 5.56, 0.1, '#928e84'), bar(F, 0, L, 4.62, 4.8, 0.14, '#8c8d8b'),
      ...board(F, { s0: 0.15, s1: S(21.0), y0: 4.84, y1: 5.74, out: 0.24, ground: BLUE, edge: '#1f2f4d' }, [{ text: 'RIVER TIGER', size: 0.4, y: 5.22, ink: WHITE, room: 4.4, bold: 0.15 }, { text: 'THAI BOXING SCHOOL', size: 0.2, y: 4.94, ink: WHITE, room: 3.6 }]), ...[1.0, 6.5].flatMap((s) => [...spot(F, s, 5.3, 0.24, '#8fa3c4', 0.255, 7), ...spot(F, s + 0.1, 5.42, 0.12, BLUE, 0.265, 6)]),
      bar(F, 0, S(18.95), 0, 4.6, 0.05, '#4c5459'), bar(F, 0.15, S(18.85), 3.15, 4.58, 0.2, '#626c74'), ...letters(F, S(16.5), 4.0, 0.3, 'MOCHI', WHITE, 0.21, 1.5, 0.12), ...letters(F, S(16.5), 3.52, 0.3, 'MOCHI', WHITE, 0.21, 1.5, 0.12), ...patch(F, [[0.15, S(15.25), 0.04, 3.1]], '#5a6467', 0.06), ...glassDoor(F, S(14.7), 0.9, 2.3, '#74797b', '#8b8779', 0.08), ...tag(F, 0.2, 2.35, 3, 0.4, '#a8993f', '#35506d', 2, 0.07), ...shopfront(F, S(15.35), S(18.55), [0.5, 3.05], 3, { frame: '#6d767b', glass: '#4b4c49', stall: '#5c666b' }),
      ...patch(F, [[S(16.2), S(16.75), 1.1, 1.75], [S(17.25), S(18.15), 1.1, 1.7]], '#b3a79a', 0.13), ...patch(F, [[S(16.3), S(16.65), 1.2, 1.6], [S(17.35), S(17.65), 1.2, 1.6]], '#a65f45', 0.14),
      bar(F, S(18.95), L, 0, 4.6, 0.05, LIME), bar(F, S(18.95), S(19.2), 0, 3.1, 0.14, TEAL), bar(F, S(19.1), L, 3.08, 4.66, 0.26, RED), ...letters(F, S(20.7), 3.85, 0.55, 'MIDNIGHT', WHITE, 0.275, 2.6, 0.22), ...letters(F, S(20.7), 3.38, 0.32, 'MINI MART', WHITE, 0.275, 2.5, 0.2), ...letters(F, S(23.7), 3.62, 0.22, 'ISLAND', WHITE, 0.275, 2.0), ...letters(F, S(23.7), 3.3, 0.22, 'COFFEE BAR', WHITE, 0.275, 2.0),
      ...shopfront(F, S(19.3), S(23.0), [0.45, 3.02], 4, { frame: LIME, glass: '#474743', stall: '#7f9a92' }), ...patch(F, [[S(19.6), S(19.95), 1.1, 1.9]], '#b58f35', 0.13), ...patch(F, [[S(21.1), S(22.8), 0.5, 0.95]], '#9db0b6', 0.13), ...patch(F, range(6).map((i): Box => [S(20.3) + i * 0.42, S(20.62) + i * 0.42, 2.35, 2.42]), WHITE, 0.13), ...glassDoor(F, S(23.45), 0.85, 2.6, LIME, '#383a38', 0.08),
      bar(F, S(24.0), L, 0, 3.06, 0.08, '#6f9aa8'), ...tag(F, S(24.05), 0.35, 1, 0.95, '#c9ccc6', '#22323f', 1, 0.09, 0.14), ...tag(F, S(24.1), 1.3, 1, 0.9, '#c9ccc6', '#22323f', 5, 0.09, 0.14), ...tag(F, S(24.05), 2.2, 1, 0.7, '#4c86b4', '#22323f', 9, 0.09, 0.14), ...roundSign(F, L - 0.12, 2.95, 0.27, 0.36, '#4a3d78', '#a02a2f'),
      ...flatRoof(K, [H.front, H.b0, H.end, H.b1], H.top, '#5d5b59', '#7d7a72', 'wnes', 0.35), ...plant(K, 5, 17, 1.4, 1.1, H.top, 0.9), ...plant(K, 9.5, 21.8, 1.2, 1.0, H.top, 0.8), slab(12, 15, 13, 16, H.top, 9.6, '#6b4a3d'), panes(E.F, [[2.2, 1.1, 4.9, 6.4], [5.5, 1.1, 4.9, 6.4], [9.0, 1.1, 4.9, 6.4], [8.4, 1.2, 0.05, 2.2]], UMBER, PANE, [1], 0.04),
    ],
  };
};

const c577 = (): Built => {
  const H = N577, BRICK = '#624840', LINES = '#503a33', METAL = '#4a4b54', PALE = '#5c5a66', DARK = '#26282c', STONE = '#a8a394', CORNICE = '#33292a', GLASS = '#6b767e';
  const K = houseKit(NO_577, { brick: BRICK, mortar: LINES, frame: DARK, sill: STONE }), { slab } = K, W = K.west(H.front, H.b0, H.b1), F = W.F, L = F.length, S = (b: number): number => W.s(b), N = K.back(H.front, H.step, H.b0), SO = K.front(H.front, H.step, H.b1), E = K.east(H.end, H.b0, H.b1), NR = K.back(H.mid, H.end, H.b0), SR = K.front(H.mid, H.end, H.b1);
  const pier = (b0: number, b1: number, top: number, cap: number): RoofPart[] => [K.block4(H.piers, b0, H.front + 0.1, b1, 0, top, BRICK, 'brick', LINES), slab(H.piers - 0.05, b0 - 0.05, H.front + 0.1, b1 + 0.05, top, top + 0.22, STONE), ...(cap ? [K.hull(STONE, ...range(6).flatMap((i): P3[] => { const t = (Math.PI * i) / 5, b = (b0 + b1) / 2 + ((b1 - b0) / 2) * Math.cos(t), y = top + 0.2 + cap * Math.sin(t); return [[H.piers, b, y], [H.front + 0.1, b, y]]; }))] : [])];
  const tops = [1.65, 3.8, 5.8, 7.8, 9.95, 11.95], bay = (b0: number, b1: number): RoofPart[] => metalBay(K, [[H.front, b0], [-1.95, b0 + 0.85], [-1.95, b1 - 0.85], [H.front, b1]], 4.0, 10.35, [[5.05, 7.1], [7.95, 9.95]], { metal: METAL, pale: PALE, dark: DARK, glass: GLASS });
  return {
    wall: BRICK, front: K.ab(H.front, 7), parts: [
      ...pier(H.b0, 1.0, 11.0, 0.4), ...pier(4.65, 5.45, 10.4, 0), ...pier(8.5, 9.3, 10.4, 0), ...pier(12.7, H.b1, 11.0, 0.4), ...bay(1.1, 4.6), ...bay(9.35, 12.65),
      ...[[5.0, 6.9], [8.2, 10.05]].flatMap(([y0, y1]) => [panes(F, [[S(6.98), 2.95, y0!, y1!]], DARK, GLASS, [1, 2, 1], 0.06), bar(F, S(5.45), S(8.5), y1! + 0.02, y1! + 0.45, 0.08, METAL)]), ...bars(F, S(5.45), S(8.5), 10.5, 10.85, 0.16, DARK, 0.12), bar(F, S(5.45), S(8.5), 10.48, 10.56, 0.16, DARK),
      ...tops.flatMap((b) => [panes(F, [[S(b), 0.85, 10.95, 12.2]], DARK, '#7d888d', [1], 0.05), ...patch(F, [[S(b) - 0.42, S(b) + 0.42, 11.5, 11.56]], DARK, 0.1), ...splayed(F, S(b), 0.85, 12.24, 12.54, STONE, 0.05)]), bar(F, 0, L, 12.72, 12.88, 0.12, CORNICE), K.hull(CORNICE, ...[0, L].flatMap((s): P3[] => { const b = H.b0 + s; return [[H.front, b, 12.88], [H.front - 0.2, b, 12.9], [H.front - 0.62, b, 13.55], [H.front - 0.62, b, 13.72], [H.front, b, 13.72]]; })), slab(H.front, H.b0, H.front + 0.35, H.b1, H.roof, 14.05, CORNICE), ...[H.b0, H.b1 - 0.5].map((b) => slab(H.front - 0.1, b, H.front + 0.5, b + 0.5, 13.7, 14.3, BRICK)),
      bar(F, S(1.0), S(4.65), 0, 4.0, 0.06, '#3a3c40'), ...shopfront(F, S(1.05), S(2.0), [0.05, 3.0], 1, { frame: DARK, glass: '#4a5056' }), ...glassDoor(F, S(2.6), 0.95, 2.45, ALU, '#4a5056', 0.09), ...glassDoor(F, S(3.6), 0.95, 2.45, ALU, '#4a5056', 0.09), bar(F, S(1.0), S(4.65), 3.05, 3.2, 0.12, METAL), ...number(F, S(2.55), 3.4, 0.3, '577', STONE, 0.08),
      bar(F, S(5.45), S(8.5), 2.95, 4.15, 0.14, '#1d1e20'), bar(F, S(5.45), S(8.5), 4.12, 4.35, 0.3, METAL), ...letters(F, S(6.98), 3.42, 0.36, 'PHO LANTERN', GOLD, 0.16, 2.45, 0.18), ...letters(F, S(6.98), 3.12, 0.16, 'NOODLE HOUSE', GOLD, 0.16, 1.8), ...shopfront(F, S(5.5), S(8.45), [0.05, 2.92], 3, { frame: DARK, glass: '#45403a', rail: 2.3 }), ...letters(F, S(8.05), 2.45, 0.17, 'OPEN', '#b8433a', 0.14, 0.6), ...patch(F, [[S(7.55), S(7.95), 0.9, 2.1]], '#8f7a5c', 0.12),
      bar(F, S(9.3), S(12.7), 2.95, 4.15, 0.14, '#17181a'), ...letters(F, S(10.35), 3.42, 0.46, 'TRADE', '#4e8f3e', 0.16, 1.6, 0.24), ...letters(F, S(11.8), 3.42, 0.46, 'TWICE', WHITE, 0.16, 1.4, 0.24), ...letters(F, S(11.3), 3.12, 0.15, 'WE BUY ELECTRONICS', WHITE, 0.16, 2.0), ...shopfront(F, S(9.35), S(10.95), [0.3, 2.92], 2, { frame: DARK, glass: '#4a463e', stall: BLACK }), ...glassDoor(F, S(11.5), 1.0, 2.6, ALU, '#1b1c1e', 0.09), ...spot(F, S(11.5), 1.75, 0.26, '#4e8f3e', 0.12, 12), ...spot(F, S(11.5), 1.75, 0.16, '#1b1c1e', 0.13, 8), ...patch(F, [[S(12.05), S(12.62), 0.3, 2.9]], '#26272a', 0.08),
      slab(-1.45, 12.35, -1.37, 12.45, 0.2, 1.15, '#8d2f2b'), slab(-1.45, 12.52, -1.37, 12.62, 0.2, 1.15, '#8d2f2b'), slab(-1.5, 12.3, -1.3, 12.66, 0, 0.22, '#6b6c6d'),
      ...tag(N.F, 2.4, 11.4, 5, 0.9, '#8d8f8c', '', 4, 0.03, 0.12), ...patch(SO.F, range(18).map((i): Box => { const s = 0.7 + ((i * 3.3) % 14.4), y = 8.6 + ((i * 1.37) % 4.4); return [s, s + 0.45, y, y + 0.14]; }), '#8a7468', 0.02), bar(N.F, 12.2, 13.0, 8.0, 14.6, 0.35, BRICK),
      ...[NR, SR].flatMap((T, i) => [panes(T.F, [2.6, 6.2, 9.8, 13.6].flatMap((s) => (i ? [1.4, 4.9, 8.4] : [8.8]).map((y): Light => [s, 1.3, y, y + 1.6])), '#4f5256', PANE, [1, 1], 0.04)]), panes(E.F, [2.4, 6.4, 10.4].flatMap((s) => [4.9, 8.4].map((y): Light => [s, 1.3, y, y + 1.6])), '#4f5256', PANE, [1, 1], 0.04), bar(E.F, 5.2, 7.6, 0, 2.7, 0.05, '#5e6266'),
      ...flatRoof(K, [H.front + 0.35, H.b0, H.step, H.b1], H.roof, '#4d4f52', '#a19d93', 'nes', 0.35), ...flatRoof(K, [H.step, H.b0, H.mid, H.b1], H.low, '#55565a', '#a19d93', 'ns', 0.3), ...flatRoof(K, [H.mid, H.b0, H.end, H.b1], H.rear, '#4d4f52', '#a19d93', 'nesw', 0.35), slab(H.strip.a0, H.strip.b0, H.strip.a1, H.b1, H.strip.top, H.strip.top + 0.12, '#77787a'), slab(H.attic.a0 - 0.08, H.attic.b0 - 0.08, H.attic.a1 + 0.08, H.attic.b1 + 0.08, H.attic.top, H.attic.top + 0.2, '#a19d93'),
      ...plant(K, 3.4, 8.6, 1.5, 1.2, H.roof, 1.1), ...plant(K, 26.5, 6.2, 1.8, 1.3, H.rear, 1.2), ...plant(K, 31.8, 8.4, 1.3, 1.1, H.rear, 1.0),
    ],
  };
};

const c579 = (): Built => {
  const H = N579, LILAC = '#737a88', SEAMS = '#646b79', SLATE = '#474d54', PALE = '#a3a5a6', FILM = '#a3a7aa', FRAME = '#5c6168', FRUIT = ['#a8432f', '#b9772e', '#7d8f3a', '#c0a040', '#8c2f34', '#5c7a35'], FLOWERS = ['#a04f70', '#b98f3a', '#9c3b40', '#5a7a44', '#a9a9a0', '#7d5a94'];
  const K = houseKit(NO_579, { brick: LILAC, mortar: SEAMS, frame: FRAME, sill: PALE }), { slab } = K, W = K.west(H.front, H.b0 + H.bend, H.b1), F = W.F, L = F.length, S = (b: number): number => W.s(b), D = K.back(H.front + H.bend, H.end, H.b0), G = D.F, A = (a: number): number => D.s(a), E = K.east(H.end, H.b0, H.b1);
  const line = [[H.end, H.b1], [H.end, H.b0], ...[...CORNER_579].reverse(), [H.front, H.b1]] as const, all = (y0: number, y1: number, out: number, c: string, kind?: 'painted-brick'): RoofPart => K.course(line, y0, y1, out, c, kind, kind ? '#3c4147' : undefined);
  const sign = (T: typeof F, c: number): RoofPart[] => [...board(T, { s0: c - 3.45, s1: c + 3.45, y0: 3.88, y1: 5.06, out: 0.2, ground: '#1f2022', edge: '#6b6e70' }, [{ text: 'GREEN BASKET', size: 0.52, y: 4.36, ink: WHITE, c: c - 0.4, room: 5.4, bold: 0.19 }, { text: 'PRODUCE AND FLOWERS', size: 0.21, y: 4.03, ink: WHITE, c: c - 0.4, room: 4.2 }]), ...painted(T, [[[c + 2.75, 4.62], [c + 2.95, 4.15], [c + 3.15, 4.62]], [[c + 2.72, 4.6], [c + 3.18, 4.6], [c + 3.1, 4.74], [c + 2.8, 4.74]]], '#a9343a', 0.215), ...painted(T, [[[c + 2.8, 4.72], [c + 3.1, 4.72], [c + 2.95, 4.9]]], '#5c7a35', 0.22)];
  const wide = (T: typeof F, list: readonly (readonly [number, number, boolean])[]): RoofPart[] => [panes(T, list.filter((w) => !w[2]).map(([s, w]): Light => [s, w, 5.55, 7.02]), FRAME, '#626c74', [1, 1], 0.05), ...list.filter((w) => w[2]).flatMap(([s, w]) => [bar(T, s - w / 2, s + w / 2, 5.55, 7.02, 0.05, FRAME), ...patch(T, [[s - w / 2 + 0.07, s + w / 2 - 0.07, 5.62, 6.95]], FILM, 0.06)])];
  return {
    wall: LILAC, front: K.ab(H.front, -5), parts: [
      all(0, 5.2, 0.03, SLATE, 'painted-brick'), all(5.2, 5.36, 0.1, PALE), all(7.18, 7.36, 0.08, PALE), all(H.top, H.top + 0.28, 0.04, LILAC), all(H.top + 0.28, H.top + 0.4, 0.09, PALE),
      ...wide(F, [[S(-8.65), 1.6, false], [S(-6.85), 1.55, true], [S(-5.02), 1.7, false], [S(-3.25), 1.55, true], [S(-1.45), 1.65, false]]), ...sign(F, S(-6.35)), bar(F, S(-8.5), S(-7.8), 7.5, 8.0, 0.4, '#a0a39f'),
      bar(F, 0, S(-3.45), 0.04, 2.78, 0.06, '#1d1f22'), ...patch(F, [[S(-8.6), S(-7.3), 0.05, 2.5], [S(-4.9), S(-3.6), 1.4, 2.6]], '#4a4b44', 0.07), ...patch(F, range(5).map((i): Box => [S(-9.6) + i * 1.25, S(-8.8) + i * 1.25, 2.5, 2.56]), '#cfccb8', 0.08), F.solid([[0, 2.78], [S(-3.4), 2.78], [S(-3.4), 3.12], [0, 3.12]], 0, 0.75, '#25272a'), ...trays(F, S(-9.95), S(-8.75), [[0.4, 0.28], [0.8, 0.22], [1.2, 0.16]], FRUIT), ...trays(F, S(-7.1), S(-4.0), [[0.4, 0.28], [0.8, 0.22], [1.2, 0.16]], FRUIT),
      ...board(F, { s0: S(-2.68), s1: S(0.12), y0: 3.7, y1: 4.7, out: 0.2, ground: '#2c2e33', edge: '#8c8f91' }, [{ text: 'RIVER TIGER', size: 0.3, y: 4.24, ink: '#4a7fb5', c: S(-1.0), room: 1.85, bold: 0.2 }, { text: 'BOXING SCHOOL', size: 0.17, y: 3.92, ink: WHITE, c: S(-1.0), room: 1.75 }]), ...spot(F, S(-2.25), 4.2, 0.26, '#4a7fb5', 0.215, 8), F.solid(archOutline(S(-1.22), 0.02, 1.3, 2.5, 0.35, 6), -0.05, 0.07, '#2a5f86'), ...patch(F, [[S(-1.82), S(-1.25), 0.1, 1.95], [S(-1.19), S(-0.62), 0.1, 1.95]], '#24547a', 0.08), ...painted(F, [lunette(S(-1.22), 2.15, 0.5, 6)], '#1f2a3a', 0.08), ...number(F, S(-1.45), 1.55, 0.17, '579', WHITE, 0.09),
      ...[-2.3, -0.2].flatMap((b) => [bar(F, S(b) - 0.28, S(b) + 0.28, 0.75, 3.4, 0.1, '#2f5792'), ...range(5).flatMap((i) => letters(F, S(b), 2.45 - i * 0.3, 0.2, 'TIGER'[i]!, WHITE, 0.11, 0.3)), ...spot(F, S(b), 3.0, 0.17, '#8fa3c4', 0.11, 7)]),
      ...wide(G, [[A(3.4), 1.15, false], [A(6.9), 3.1, true], [A(9.8), 1.15, false], [A(15.0), 1.1, false], [A(20.2), 1.15, false], [A(25.6), 1.15, false], [A(31.5), 1.15, false]]), bar(G, A(12.8), A(12.4), 6.6, 6.95, 0.06, '#60666d'), ...sign(G, A(3.75)), bar(G, A(10.4), A(0.4), 2.95, 3.05, 0.22, '#33373b'), G.solid([[A(5.4), 2.68], [A(0.3), 2.68], [A(0.3), 3.0], [A(5.4), 3.0]], 0, 1.1, '#25272a'),
      ...shopfront(G, A(10.35), A(7.75), [0.06, 2.6], 4, { frame: '#3a3d41', glass: '#4b4c45' }), ...patch(G, [[A(7.7), A(7.4), 0.1, 2.4]], '#17181a', 0.05), ...shopfront(G, A(6.6), A(0.5), [1.2, 2.6], 4, { frame: '#3a3d41', glass: '#4b4c45' }), ...trays(G, A(5.9), A(4.3), [[0.45, 0.75], [0.95, 0.55], [1.45, 0.35]], FLOWERS), ...trays(G, A(4.0), A(0.6), [[0.45, 0.75], [0.95, 0.55], [1.45, 0.35]], ['#5a7a44', '#a04f70', '#6b8a4c', '#a9a9a0', '#b98f3a']),
      ...([[13.4, 11.0], [19.1, 16.7]] as const).flatMap(([p, q]) => [bar(G, A(p), A(q), 0.05, 2.45, 0.05, '#4a4f55'), ...patch(G, [[A(p) + 0.05, (A(p) + A(q)) / 2 - 0.03, 0.12, 2.36], [(A(p) + A(q)) / 2 + 0.03, A(q) - 0.05, 0.12, 2.36]], '#565c62', 0.06)]), bar(G, A(15.7), A(14.6), 0.05, 2.35, 0.05, '#565c62'), ...glassDoor(G, A(20.3), 1.0, 2.35, '#3a3d41', '#5e5038', 0.06),
      ...board(G, { s0: A(21.5), s1: A(18.3), y0: 3.55, y1: 4.15, out: 0.16, ground: '#a58560', edge: '#3a3d41' }, [{ text: 'BOWS AND BOXES', size: 0.26, y: 3.76, ink: '#2f4a86', room: 2.8, bold: 0.2 }]), bar(G, A(22.1), A(18.3), 3.2, 3.3, 0.35, '#33373b'),
      ...range(4).flatMap((i) => { const s = A(26.6 - i * 1.02); return [bar(G, s, s + 0.88, 3.72, 4.32, 0.42, '#a3a6a3', 0.05), ...spot(G, s + 0.36, 4.02, 0.22, '#5b5f61', 0.43, 8)]; }), ...range(2).flatMap((i) => { const s = A(31.2 - i * 1.3); return [bar(G, s, s + 0.88, 4.45, 5.05, 0.42, '#a3a6a3', 0.05), ...spot(G, s + 0.36, 4.75, 0.22, '#5b5f61', 0.43, 8)]; }), bar(G, A(31.6), A(22.7), 3.6, 3.68, 0.45, '#2f3235'), ...[23.6, 24.3].map((a) => bar(G, A(a) - 0.03, A(a) + 0.03, 0.6, 8.3, 0.12, '#b09a42')),
      bar(G, A(30.6), A(28.3), 0.02, 2.5, 0.04, '#17181a'), ...gate(G, A(30.6), A(28.3), 0.05, 2.45, '#55585c', 0.07, { step: 0.4 }), slab(21.9, H.b0 - 1.7, 24.2, H.b0 - 0.7, 0, 0.5, '#8d9192'), slab(22.0, H.b0 - 1.6, 24.1, H.b0 - 0.8, 0.45, 0.54, '#4b4234'),
      ...tag(E.F, 1.0, 0.5, 5, 1.5, '#8d9a9c', '#2d3338', 2, 0.06), ...tag(E.F, 6.6, 0.7, 4, 1.2, '#6f86a0', '#2d3338', 7, 0.06), panes(E.F, [[3.0, 1.2, 5.55, 7.0], [8.6, 1.2, 5.55, 7.0]], FRAME, '#4a5258', [1, 1], 0.05),
      ...flatRoof(K, [H.front + H.bend, H.b0, H.end, H.b1], H.top, '#77756f', LILAC, '', 0), ...range(2).map((i) => slab(10.6 + i * 2.9, -8.6 + i * 5.2, 12.9 + i * 2.9, -5.2 + i * 5.2, H.top, 9.1, i ? '#a08d72' : '#85878a')), ...plant(K, 5.4, -5.5, 1.3, 1.1, H.top, 0.9), ...plant(K, 20.5, -6.4, 1.6, 1.2, H.top, 1.0), ...plant(K, 26.2, -5.0, 1.8, 1.3, H.top, 0.9, '#9a9c99'), ...plant(K, 32, -7.2, 1.3, 1.1, H.top, 1.1),
    ],
  };
};

const entry = (osm: string, note: string, c: Built, material: StreetMaterial, mortar: string, ground: string, shop: number, roof: string, trim: string): StreetEntry => ({
  osm, archetype: 'shop-row', front: c.front, note, wall: c.wall, roof, trim, glass: PANE, material,
  bands: [{ to: shop, material: 'stucco', colour: ground, window: 'none' }, { material, mortar, window: 'none' }], roofShape: { shape: 'flat' }, shop: { height: shop, frame: trim }, shops: [], parts: c.parts,
});
const tower = (osm: string, note: string, front: readonly [number, number], wall: string, roof: string, trim: string, material: StreetMaterial, parts: RoofPart[]): StreetEntry =>
  ({ osm, archetype: 'tower', front, note, wall, roof, trim, glass: PANE, material, bands: [{ material, window: 'none' }], roofShape: { shape: 'flat' }, doors: [], parts });
const spot8 = houseKit(NO_8, { brick: BEIGE_8, mortar: BEIGE_8, frame: BLACK, sill: false }).ab(N8.front, 55), spot599 = houseKit(NO_599, { brick: STEEL, mortar: STEEL, frame: BLACK, sill: false }).ab(N599.brick.a0, -36);
export default [
  tower(NO_8.osm, '8 Wellesley Street East', spot8, BEIGE_8, GRAVEL, '#8f9294', 'concrete', parts8()),
  entry(NO_565.osm, '565-567 Yonge Street', black(true), 'painted-brick', SEAM, '#3a3c41', 5.18, '#55423c', PIT),
  entry(NO_569.osm, '569-571 Yonge Street', black(false), 'painted-brick', SEAM, '#3a3c41', 5.18, '#55423c', PIT),
  entry(NO_573.osm, '573-575 Yonge Street', c573(), 'painted-brick', '#736f67', '#6d6b66', 4.6, '#5d5b59', '#3b3431'),
  entry(NO_577.osm, '577 Yonge Street', c577(), 'brick', '#503a33', '#574038', 4.0, '#4d4f52', '#26282c'),
  entry(NO_579.osm, '579-583 Yonge Street', c579(), 'painted-brick', '#646b79', '#474d54', 5.2, '#77756f', '#5c6168'),
  tower(NO_599.osm, '585-599 Yonge Street, The Clover', spot599, STEEL, '#85837b', '#8f9294', 'metal', parts599()),
] satisfies StreetEntry[];
