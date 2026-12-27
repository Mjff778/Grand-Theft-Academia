import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, BOX, BRICK_TOP, DECK, DECK_S, DOCK, EAVES, EDGE, FOOT, GROOVE, H, L, LEDGE, LOBBY, PORCH, RAMP, rampAt, STAIR, STRIP, wall, type AB } from './kit/anthropology-building-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import type { Face } from './kit/stonework.ts';

const BRICK = '#8d6650', MORTAR = '#988a7c', DENT = '#4e352a', WHITE = '#cfcfca', LEDGE_EDGE = '#dededa', SOFFIT = '#a39b98';
const TAN = '#a0917d', POST = '#a69783', FRAME = '#a9adaa', DARKFRAME = '#5c6061', SHADOW = '#3b3631', GLASS = '#687981';
const BLOCKS = '#cdc9bb', DOOR = '#6f8892', BROWN = '#5a463d', STONE = '#8f897e', SILL = '#aba395', IRON = '#1f2223', CONCRETE = '#918d83';
const GRAVEL = '#94877a', METAL = '#d3d4cd', SHEET = '#c3c6c4', PENTROOF = '#7f8a8c', DUCT = '#c4c5c0', RED = '#6d2a25', YELLOW = '#d2ac2a', BRONZE = '#6b8076', BRONZE_DARK = '#434f49', RUST = '#586a60';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } => F.solid(box(Math.min(s0, s1), Math.max(s0, s1), y0, y1), from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const hull = (colour: string, ...corners: (readonly [a: number, b: number, y: number])[]): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: corners.map(([a, b, y]) => on3(a, b, y)) });
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch: number, width: number, colour: string, dir: 'courses' | 'ribs' = 'courses', start = y0 + pitch): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, ...(dir === 'courses' ? { start } : {}), out: 0.012 });
const dashes = (F: Face, at: readonly number[], w: number, y: number, h: number, colour: string, t: number): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((s) => [F.at3(s, t, y - h), F.at3(s + w, t, y - h), F.at3(s + w, t, y + h), F.at3(s, t, y + h)]), dir: 'courses', pitch: 50, width: h, start: y, colour, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6, r1 = r): RoofPart & { type: 'crystal' } => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: ([[p, r], [q, r1]] as const).flatMap(([c, e]) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = e * Math.cos(t), m = e * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const NORTH = wall([L, -H], [-L, -H]), SOUTH = wall([-L, H], [L, H]), EAST = wall([H, L], [H, -L]), WEST = wall([-H, -L], [-H, L]);
const FIRST = 4.7, TALL = 3.19, STOREY = 3.543, PANE = 0.95;
const tone = (i: number, k: number, tones: readonly string[]): string => tones[(i * 7 + k * 11 + ((i * k) % 5)) % tones.length]!;
const field = (F: Face, columns: number, pitch: number, w: number, o: { panel?: string; tones: readonly string[]; hidden?: (i: number, k: number) => boolean }): RoofPart[] => {
  const s0 = (F.length - (columns - 1) * pitch - w) / 2, t = 0.03, front = t + 0.085, { panel, tones, hidden } = o;
  return range(columns).flatMap((i) => range(4).filter((k) => !hidden?.(i, k)).flatMap((k) => {
    const s = s0 + i * pitch, c = s + w / 2, y = FIRST + k * STOREY, e = 0.07, pane = (y0: number, y1: number) => ({ from: F.at3(c, t, y0), to: F.at3(c, t, y1), width: w - 2 * e });
    return [
      { ...bar(F, s, s + w, y, y + TALL, t, panel ?? FRAME), glass: tone(i, k, tones), bands: [pane(panel ? y + PANE + 0.05 : y + e, y + TALL - e)] },
      ...nearOnly([
        bar(F, s, s + e, y, y + TALL, front, FRAME), bar(F, s + w - e, s + w, y, y + TALL, front, FRAME), bar(F, s, s + w, y + TALL - e, y + TALL, front, FRAME), bar(F, s, s + w, y, y + 0.05, front + 0.02, panel ? SHADOW : FRAME),
        bar(F, s, s + w, y + PANE - 0.045, y + PANE + 0.055, front, panel ? SHADOW : '#d5d8d6'),
      ]),
    ];
  }));
};
const storeys = (): RoofPart[] => {
  const pale = '#b2c0c4', dark = '#4f5e64', side = { panel: TAN, tones: [GLASS, pale, GLASS, dark, pale, GLASS, '#82939a'] };
  return [
    ...field(NORTH, 9, 1.927, 1.46, { tones: ['#465765', '#3e4f5e', '#4d5e6b', '#3a4854'] }), ...field(WEST, 13, 1.94, 1.48, side), ...field(EAST, 13, 1.94, 1.48, side),
    ...field(SOUTH, 13, 1.94, 1.48, { ...side, hidden: (i, k) => k === 0 && i >= 4 && i <= 8 }),
    ...[NORTH, SOUTH, EAST, WEST].flatMap((F) => [0, F.length - 0.07].map((s) => lines(F, s, s + 0.07, FOOT, BRICK_TOP, 0, 0.15, 0.07, DENT))),
  ];
};
const corners = (): RoofPart[] => {
  const g = L - GROOVE;
  return [
    ...([[-1, -1], [-1, 1], [1, -1], [1, 1]] as const).map(([p, q]) => slab(Math.min(p * g, p * L), Math.min(q * g, q * L), Math.max(p * g, p * L), Math.max(q * g, q * L), LEDGE, BRICK_TOP, BRICK)),
    ...([[-1, -1], [-1, 1], [1, -1]] as const).map(([p, q]) => pipe(on3(p * (L + 0.1), q * (L + 0.1), FOOT), on3(p * (L + 0.1), q * (L + 0.1), BRICK_TOP), 0.075, '#b4bbba', 8)),
    ...[[L + 0.2, L + 0.58], [L + 0.58, L + 0.2]].map(([a, b]) => pipe(on3(a!, b!, 0), on3(a!, b!, DECK), 0.17, DUCT, 10)),
    ...nearOnly([5.6, 9.1, 12.6, 16.1].map((y) => hull('#6b4b3c', ...[y, y + 0.08].flatMap((v) => [[L, L + 0.85, v], [L + 0.4, L + 0.85, v], [L + 0.85, L + 0.4, v], [L + 0.85, L, v], [L, L, v]] as const)))),
  ];
};

const cutSquare = (out: number): LocalXZ[] => {
  const h = H + out, l = L + out;
  return ([[-l, -h], [l, -h], [l, -l], [h, -l], [h, l], [l, l], [l, h], [-l, h], [-l, l], [-h, l], [-h, -l], [-l, -l]] as const).map(([a, b]) => ab(a, b));
};
const square = (h: number, y0: number, y1: number, colour: string): RoofPart => slab(-h, -h, h, h, y0, y1, colour);
const rim = (h: number, deep: number, y0: number, y1: number, colour: string): RoofPart[] => [slab(-h, -h, h, -h + deep, y0, y1, colour), slab(-h, h - deep, h, h, y0, y1, colour), slab(-h, -h + deep, -h + deep, h - deep, y0, y1, colour), slab(h - deep, -h + deep, h, h - deep, y0, y1, colour)];
const edges = (): RoofPart[] => {
  const e = H + EAVES;
  return [
    { type: 'block', outline: cutSquare(0.05), y: LEDGE + 0.03, height: FOOT - LEDGE - 0.02, colour: LEDGE_EDGE }, { type: 'block', outline: cutSquare(0), y: LEDGE, height: 0.05, colour: '#b9b9b3' },
    square(e - 0.03, BRICK_TOP - 0.05, BRICK_TOP, SOFFIT), square(e, BRICK_TOP, 19.12, LEDGE_EDGE), square(e - 0.2, 19.1, DECK, GRAVEL), ...rim(e + 0.04, 0.34, 19.12, EDGE, '#b9bfc0'),
    ...nearOnly(rim(e + 0.055, 0.08, 19.24, 19.28, '#8e9596')),
  ];
};

const LOW = 0.15, BAR = 0.62, MID = 1.55, HEAD = 3.7;
const glazed = (F: Face, s0: number, s1: number, tones: readonly (readonly [glass: string, under?: string])[], o: { foot?: number; low?: string; bar?: number } = {}): RoofPart[] => {
  const n = tones.length, w = (s1 - s0) / n, t = 0.03, front = t + 0.085, { foot = LOW, low = '#48555a', bar: level = BAR } = o, p = 0.11, blind = 2.6;
  return tones.flatMap(([glass, under], i) => {
    const u = s0 + i * w, c = u + w / 2, half = w / 2 - p, at = (d: number, y0: number, y1: number, k = 0) => ({ from: F.at3(c + d * (half / 2), t + k, y0), to: F.at3(c + d * (half / 2), t + k, y1), width: half - 0.05 }), two = (y0: number, y1: number) => [-1, 1].map((d) => at(d, y0, y1));
    return [
      { ...bar(F, u, u + w, MID, HEAD, t, POST), glass, bands: two(under ? blind : MID + 0.05, HEAD - 0.05) }, ...(under ? [{ ...bar(F, u + 0.05, u + w - 0.05, MID + 0.02, blind, t + 0.002, POST), glass: under, bands: two(MID + 0.05, blind) }] : []),
      { ...bar(F, u, u + w, foot, MID, t, TAN), glass: low, bands: two(foot + 0.05, level - 0.03) },
      ...nearOnly([
        bar(F, u - 0.02, u + p - 0.03, foot, HEAD, front + 0.03, POST), bar(F, u + w - p + 0.03, u + w + 0.02, foot, HEAD, front + 0.03, POST), ...[u + p - 0.03, c - 0.025, u + w - p - 0.02].map((s) => bar(F, s, s + 0.05, foot, HEAD, front, DARKFRAME)),
        ...[foot, level - 0.03, MID - 0.03, HEAD - 0.05].map((y) => bar(F, u + p - 0.03, u + w - p + 0.03, y, y + 0.06, front, y === foot ? DARKFRAME : FRAME)),
      ]),
      lines(F, u + p, u + w - p, level + 0.03, MID - 0.03, t + 0.006, 0.09, 0.02, '#8a7862', 'ribs'),
    ];
  });
};
const g = L - GROOVE;
const LOW_W = wall([-L, -g], [-L, g]), LOW_E = wall([L, g], [L, -g]), LOW_NE = wall([g, -L], [PORCH.a1, -L]), LOW_NW = wall([-PORCH.a1, -L], [-g, -L]), LOW_SW = wall([-g, L], [DOCK.a0, L]), LOW_SE = wall([DOCK.a1, L], [g, L]);
const concrete = (F: Face, ends?: readonly [number, number]): RoofPart[] => { const n = F.length, t = 0.025; return ends ? [bar(F, 0, n, HEAD, LEDGE + 0.03, t, WHITE), bar(F, 0, ends[0], 0, HEAD, t, WHITE), bar(F, ends[1], n, 0, HEAD, t, WHITE), bar(F, ends[0], ends[1], 0, LOW, t, '#a9a7a0')] : [bar(F, 0, n, 0, LEDGE + 0.03, t, WHITE)]; };
const GREEN = '#9dab9e', WHITEBLIND = '#c0cbcc', DIM = '#3d474a', INSIDE = '#4a5754';
const groundFloor = (): RoofPart[] => {
  const c = LOW_W.length / 2, w = 14.3;
  return [
    ...concrete(LOW_W, [c - w, c + w]), ...concrete(LOW_E, [c - w, c + w]), ...concrete(LOW_NE, [g - 14.42, g - 8.95]), ...concrete(LOW_NW, [8.95 - PORCH.a1, 14.42 - PORCH.a1]), ...concrete(LOW_SW, [g - 14.3, g - 2.86]), ...concrete(LOW_SE, [8.58 - DOCK.a1, 14.3 - DOCK.a1]),
    bar(FRONT, 0, FRONT.length, HEAD, LEDGE + 0.03, 0.025, WHITE),
    ...([[-1, -1], [-1, 1], [1, -1], [1, 1]] as const).flatMap(([p, q]) => [[g - 0.02, L, g - 0.02, g + 0.025], [g - 0.02, g + 0.025, g - 0.02, L]].map(([a0, a1, b0, b1]) => slab(Math.min(p * a0!, p * a1!), Math.min(q * b0!, q * b1!), Math.max(p * a0!, p * a1!), Math.max(q * b0!, q * b1!), 0, LEDGE + 0.03, '#c2c2bd'))),
    ...glazed(LOW_W, c - w, c + w, [[GREEN], [GREEN], [GREEN], ['#94a297'], [GREEN], [WHITEBLIND], [WHITEBLIND], [WHITEBLIND], [WHITEBLIND, DIM], [WHITEBLIND, DIM]]),
    ...glazed(LOW_E, c - w, c + w, [[INSIDE], [INSIDE], [GREEN, DIM], [INSIDE], [INSIDE], ['#56625f'], [INSIDE], ['#56625f'], [DIM], [DIM]]),
    ...glazed(LOW_NE, g - 14.42, g - 8.95, [[INSIDE], ['#56625f']], { low: DIM }), ...glazed(LOW_NW, 8.95 - PORCH.a1, 14.42 - PORCH.a1, [['#bcc6b2'], ['#aebaa8']]),
    ...glazed(LOW_SW, g - 14.3, g - 2.86, [[WHITEBLIND], [WHITEBLIND], [WHITEBLIND, DIM], [GREEN]], { foot: 0.08, bar: 0.66 }), ...nearOnly([bar(LOW_SW, g - 14.18, g - 12.95, 0.12, 0.6, 0.095, '#b7c2bd'), bar(LOW_SW, g - 12.8, g - 11.6, 0.12, 0.6, 0.095, '#a3b0a9')]),
    ...glazed(LOW_SE, 8.58 - DOCK.a1, 14.3 - DOCK.a1, [[DIM], [DIM]], { foot: 0.08, bar: 0.66 }),
    ...nearOnly([bar(LOW_NE, g - 12.35, g - 11.7, 3.72, 4.02, 0.3, '#4b463d'), bar(LOW_NE, g - 12.28, g - 11.77, 3.7, 3.88, 0.32, '#c9c6b4')]),
  ];
};

const FRONT = wall([PORCH.a0, -L], [-PORCH.a0, -L]);
const PORCHES = ([1, -1] as const).map((k) => ({
  k,
  back: k > 0 ? wall([PORCH.a1, PORCH.back], [PORCH.a0, PORCH.back]) : wall([-PORCH.a0, PORCH.back], [-PORCH.a1, PORCH.back]),
  lobby: k > 0 ? wall([PORCH.a0, PORCH.back], [PORCH.a0, -L]) : wall([-PORCH.a0, -L], [-PORCH.a0, PORCH.back]),
  pier: k > 0 ? wall([PORCH.a1, -L], [PORCH.a1, PORCH.back], [12, -14]) : wall([-PORCH.a1, PORCH.back], [-PORCH.a1, -L], [-12, -14]),
}));
const SCRIPT: Record<string, { w: number; strokes: readonly (readonly [number, number, number, number])[] }> = {
  A: { w: 1.1, strokes: [[0, 0, 0.55, 1.4], [1.1, 0, 0.55, 1.4], [0.22, 0.5, 0.88, 0.5]] },
  n: { w: 0.72, strokes: [[0, 0, 0, 1], [0, 0.75, 0.3, 1], [0.3, 1, 0.6, 0.9], [0.68, 0.8, 0.68, 0]] },
  t: { w: 0.5, strokes: [[0.2, 0.1, 0.2, 1.3], [0, 0.95, 0.48, 0.95], [0.2, 0.05, 0.48, 0.02]] },
  h: { w: 0.72, strokes: [[0, 0, 0, 1.45], [0, 0.75, 0.3, 1], [0.3, 1, 0.6, 0.9], [0.68, 0.8, 0.68, 0]] },
  r: { w: 0.42, strokes: [[0, 0, 0, 1], [0, 0.72, 0.42, 1]] },
  o: { w: 0.86, strokes: [[0, 0.3, 0, 0.7], [0, 0.7, 0.28, 1], [0.28, 1, 0.58, 1], [0.58, 1, 0.86, 0.7], [0.86, 0.7, 0.86, 0.3], [0.86, 0.3, 0.58, 0], [0.58, 0, 0.28, 0], [0.28, 0, 0, 0.3]] },
  p: { w: 0.8, strokes: [[0, -0.4, 0, 1], [0, 0.85, 0.45, 1], [0.45, 1, 0.8, 0.7], [0.8, 0.7, 0.8, 0.3], [0.8, 0.3, 0.45, 0], [0.45, 0, 0, 0.15]] },
  l: { w: 0.08, strokes: [[0.04, 0, 0.04, 1.45]] },
  g: { w: 0.8, strokes: [[0.8, 1, 0.8, -0.2], [0.8, 0.85, 0.35, 1], [0.35, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.35, 0], [0.35, 0, 0.8, 0.15], [0.8, -0.2, 0.45, -0.42], [0.45, -0.42, 0.05, -0.32]] },
  y: { w: 0.8, strokes: [[0, 1, 0.4, 0], [0.8, 1, 0.25, -0.42]] },
};
const write = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number): RoofPart[] => {
  let u = s;
  return nearOnly([...text].flatMap((c) => {
    const { w, strokes } = SCRIPT[c]!, at = u, h = 0.085 * size;
    u += (w + 0.3) * size;
    return strokes.map(([u0, v0, u1, v1]) => { const x0 = at + u0 * size, y0 = y + v0 * size, x1 = at + u1 * size, y1 = y + v1 * size, l = Math.hypot(x1 - x0, y1 - y0), p = ((x1 - x0) / l) * h, q = ((y1 - y0) / l) * h; return F.solid([[x0 - q - p * 0.6, y0 + p - q * 0.6], [x1 - q + p * 0.6, y1 + p + q * 0.6], [x1 + q + p * 0.6, y1 - p + q * 0.6], [x0 + q - p * 0.6, y0 - p - q * 0.6]], t - 0.05, t + 0.012, colour); });
  }));
};
const lobby = (): RoofPart[] => {
  const F = FRONT, len = F.length, out = -L - LOBBY, w = (len + 0.02) / 4, y0 = 0.92, y1 = 3.66, body = '#33393b', glass = '#3a4448';
  return [
    { ...bar(F, -0.02, len + 0.02, y0, y1, out, body), glass, bands: range(4).map((i) => ({ from: F.at3((i + 0.5) * w - 0.01, out, y0 + 0.06), to: F.at3((i + 0.5) * w - 0.01, out, y1 - 0.06), width: w - 0.08 })) },
    ...nearOnly([...range(5).map((i) => bar(F, i * w - 0.045, i * w + 0.025, y0, y1, out + 0.09, DARKFRAME, out - 0.02)), bar(F, -0.03, len + 0.03, y0 - 0.01, y0 + 0.07, out + 0.09, DARKFRAME, out - 0.02)]),
    bar(F, -0.04, len + 0.04, y1, y1 + 0.07, out + 0.12, '#3f4446'), bar(F, -0.02, len + 0.02, 0.76, 0.92, out + 0.1, SILL), bar(F, 0, len, 0, 0.76, 0.1, WHITE), lines(F, 0.1, len - 0.1, 0.15, 0.74, 0.1, 1.0, 0.012, '#a5a5a0', 'ribs'),
    ...PORCHES.flatMap(({ k, lobby: S }): RoofPart[] => {
      const front = k > 0 ? S.length : 0, s0 = k > 0 ? 0.05 : -out, s1 = k > 0 ? S.length + out : S.length - 0.05, m = (s1 - s0) / 2;
      return [
        { ...bar(S, s0, s1, STAIR.top - 0.02, y1, 0.03, body), glass, bands: [0, 1].map((i) => ({ from: S.at3(s0 + (i + 0.5) * m, 0.03, STAIR.top + 0.1), to: S.at3(s0 + (i + 0.5) * m, 0.03, y1 - 0.06), width: m - 0.08 })) },
        ...nearOnly([s0 + 0.03, s0 + m, s1 - 0.03].map((s) => bar(S, s - 0.035, s + 0.035, STAIR.top, y1, 0.115, DARKFRAME))), bar(S, Math.min(front, front + k * out), Math.max(front, front + k * out), y1, y1 + 0.07, 0.05, '#3f4446'),
      ];
    }),
    ...write(F, 0.2, 2.98, 0.27, 'Anthropology', '#6b7579', out + 0.055), ...write(F, 0.3, 1.72, 0.27, 'pology', '#aebdc0', out + 0.055), ...write(F, len - 1.62, 3.0, 0.27, 'Anthro', '#aebdc0', out + 0.055), ...write(PORCHES[1]!.lobby, 0, 3.0, 0.27, 'pology', '#aebdc0', 0.085),
  ];
};

const pierced = (F: Face, s0: number, s1: number): RoofPart[] => {
  const [p, q] = [Math.min(s0, s1), Math.max(s0, s1)], n = Math.max(1, Math.round((q - p) / 0.2)), w = (q - p) / n, y0 = STAIR.top, rows = Math.floor((PORCH.head - y0) / 0.225);
  return [bar(F, p, q, y0, PORCH.head, 0.03, BLOCKS), lines(F, p, q, y0, PORCH.head, 0.03, 0.225, 0.014, '#a29d8e'), ...range(rows).flatMap((r) => [0, 1].map((k) => dashes(F, range(n).map((i) => p + (i + 0.5 * k) * w + 0.01), w * 0.36, y0 + 0.225 * (r + 1) + (k ? -0.035 : 0.035), 0.035, '#5a564c', 0.03)))];
};
const porch = ({ k, back: F, pier: P }: (typeof PORCHES)[number]): RoofPart[] => {
  const s = (a: number): number => (k > 0 ? PORCH.a1 - a : a - PORCH.a0), [e0, e1] = [s(6.84), s(4.86)].sort((p, q) => p - q) as [number, number], m = (e0 + e1) / 2, y = STAIR.top, lo = Math.min(PORCH.a0, PORCH.a1) * k, hi = PORCH.a1 * k;
  const leaf = (c: number): RoofPart[] => [{ ...bar(F, c - 0.45, c + 0.45, y + 0.16, 3.08, 0.08, DOOR), glass: '#3f4a4c', bands: [{ from: F.at3(c, 0.08, y + 0.32), to: F.at3(c, 0.08, 2.96), width: 0.66 }] }, ...nearOnly([bar(F, c - 0.36, c + 0.36, 2.0, 2.06, 0.18, '#c9cecd')])];
  const at = (d: number): number => (k > 0 ? d : P.length - d);
  return [
    slab(Math.min(lo, hi) - 0.02, PORCH.back - 0.02, Math.max(lo, hi) + 0.02, -L + 0.3, PORCH.head, FOOT, '#b4b4ae'), slab(Math.min(lo, hi) - 0.02, -L, Math.max(lo, hi) + 0.02, -L + 0.3, PORCH.head, LEDGE + 0.02, WHITE),
    ...pierced(F, Math.min(e0, 0), e0), ...pierced(F, e1, F.length),
    bar(F, e0, e1, y, PORCH.head, 0.05, BROWN), { ...bar(F, e0 + 0.08, e1 - 0.08, 3.14, 3.64, 0.06, BROWN), glass: '#3c4243', bands: [{ from: F.at3(m, 0.06, 3.18), to: F.at3(m, 0.06, 3.6), width: e1 - e0 - 0.26 }] }, ...leaf(m - 0.46), ...leaf(m + 0.46), ...nearOnly([bar(F, m - 0.02, m + 0.02, y + 0.16, 3.08, 0.12, '#59717b')]),
    ...(k > 0 ? [...pierced(P, at(0.02), at(0.85)), bar(P, at(0.85), at(1.83), y, PORCH.head, 0.05, '#4d6069'), bar(P, at(0.92), at(1.76), y + 0.02, PORCH.head - 0.08, 0.08, DOOR), ...nearOnly([bar(P, at(1.2), at(1.45), 2.3, 2.62, 0.095, '#c4c6c2'), bar(P, at(1.0), at(1.07), 1.9, 2.05, 0.16, '#c9cecd')])] : pierced(P, 0.04, P.length - 0.02)),
    ...nearOnly([bar(P, at(0.0), at(0.05), y, PORCH.head, 0.06, DARKFRAME), slab(k * 5.85 - 0.16, PORCH.back - 1.0, k * 5.85 + 0.16, PORCH.back - 0.68, PORCH.head - 0.16, PORCH.head, '#4a463c'), slab(k * 5.85 - 0.11, PORCH.back - 0.95, k * 5.85 + 0.11, PORCH.back - 0.73, PORCH.head - 0.24, PORCH.head - 0.15, '#cfcab6')]),
    ...stair(k),
  ];
};
const STEP = STAIR.top / STAIR.risers, STAIR_FOOT = STAIR.edge - STAIR.run * (STAIR.risers - 1);
const span = (k: number, a0: number, a1: number): [number, number] => (k > 0 ? [a0, a1] : [-a1, -a0]);
const stair = (k: number): RoofPart[] => {
  const [a0, a1] = span(k, STAIR.a0 + 0.02, STAIR.a1), [p0, p1] = span(k, STAIR.a0 + 0.02, PORCH.a1), y = STAIR.top, rise = 1.0, foot = STAIR_FOOT + 0.12;
  const rail = (a: number): RoofPart[] => {
    const slope = (b: number): number => STEP + ((b - foot) * (y - STEP)) / (STAIR.edge - foot), n = 10;
    return [
      pipe(on3(a, foot, 0.05), on3(a, foot, STEP + rise), 0.03, IRON, 4), pipe(on3(a, foot - 0.02, STEP + rise), on3(a, STAIR.edge, y + rise), 0.032, IRON, 4), pipe(on3(a, foot, STEP + 0.12), on3(a, STAIR.edge, y + 0.12), 0.022, IRON, 4),
      ...nearOnly(range(n).map((i) => foot + ((i + 1) * (STAIR.edge - foot)) / n).map((b) => pipe(on3(a, b, slope(b) + 0.02), on3(a, b, slope(b) + rise), 0.013, IRON, 4))),
    ];
  };
  const level = (p: AB, q: AB): RoofPart[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 0.16)); return [...run([on3(...p, y), on3(...p, y + rise), on3(...q, y + rise), on3(...q, y)], 0.03, IRON, 4), pipe(on3(...p, y + 0.12), on3(...q, y + 0.12), 0.022, IRON, 4), ...nearOnly(range(n - 1).map((i) => (i + 1) / n).map((t) => { const at = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as const; return pipe(on3(...at, y), on3(...at, y + rise), 0.013, IRON, 4); }))]; };
  return [
    slab(p0, STAIR.edge, p1, PORCH.back - 0.0, 0, y, STONE), ...nearOnly([slab(a0, STAIR.edge - 0.03, a1, STAIR.edge + 0.05, y - 0.06, y - 0.005, '#a19b90')]),
    ...range(STAIR.risers - 1).flatMap((i): RoofPart[] => { const top = STEP * (i + 1), b = STAIR_FOOT + i * STAIR.run; return [slab(a0, b, a1, STAIR.edge + 0.05, 0, top, i % 2 ? '#8b857a' : STONE), ...nearOnly([slab(a0, b - 0.025, a1, b + 0.04, top - 0.055, top - 0.004, '#a19b90')])]; }),
    ...[STAIR.a0 + 0.12, (STAIR.a0 + STAIR.a1) / 2 + 0.05, STAIR.a1 - 0.05].flatMap((a) => rail(k * a)), ...level([k * (STAIR.a0 + 0.12), STAIR.edge], [k * (STAIR.a0 + 0.12), PORCH.back - 1.1]),
    ...(k < 0 ? level([-(STAIR.a1 - 0.05), STAIR.edge + 0.04], [-PORCH.a1 + 0.05, STAIR.edge + 0.04]) : []),
  ];
};
const ramp = (): RoofPart[] => {
  const { a0, a1, b0, b1, top } = RAMP, p = STAIR.a1 + 0.02, kerb = 0.1, at = (a: number): number => rampAt(a);
  const sloped = (q0: number, q1: number, lift: number, colour: string): RoofPart => hull(colour, ...([a0, a1] as const).flatMap((a) => [q0, q1].flatMap((b) => [[a, b, 0], [a, b, at(a) + lift + 0.005]] as const)));
  const rail = (b: number, from: number, to: number): RoofPart[] => {
    const stops = [from, ...(from < a0 ? [a0] : []), to], n = Math.round((to - from) / 1.85);
    return [
      ...[1.05, 0.86, 0.67, 0.48, 0.29].flatMap((h, i) => (i ? nearOnly : (x: RoofPart[]) => x)(run(stops.map((a) => on3(a, b, at(a) + kerb + h)), i ? 0.018 : 0.028, IRON, 4))), ...range(n + 1).map((i) => from + (i * (to - from)) / n).map((a) => pipe(on3(a, b, Math.max(0, at(a) - 0.05)), on3(a, b, at(a) + kerb + 1.05), 0.026, IRON, 4)),
    ];
  };
  return [
    slab(p, b0, a0 + 0.05, STAIR.edge + 0.05, 0, top, CONCRETE), sloped(b0 + 0.15, b1 - 0.1, 0, '#9c988e'), sloped(b0, b0 + 0.2, kerb, CONCRETE), sloped(b1 - 0.14, b1, kerb, CONCRETE), slab(p, b0, a0, b0 + 0.2, 0, top + kerb, CONCRETE),
    ...rail(b0 + 0.1, p + 0.06, a1 - 0.5), ...rail(b1 - 0.07, a0 + 0.1, a1 - 0.5), pipe(on3(a0 + 0.1, STAIR.edge, top + 1.1), on3(a0 + 0.1, b1 - 0.07, top + 1.1), 0.028, IRON, 4), pipe(on3(a0 + 0.1, STAIR.edge, top), on3(a0 + 0.1, STAIR.edge, top + 1.1), 0.026, IRON, 4),
  ];
};

const bronze = (): RoofPart[] => {
  const y = STRIP.top, d = 0.14;
  const leg = (a: number, b: number, a1: number, b1: number, h: number, r = 0.05, colour = BRONZE): RoofPart[] => { const k = 0.55, m = on3(a + (a1 - a) * k, b + (b1 - b) * k, y + (h - y) * k); return [pipe(on3(a, b, y - 0.02), m, r * 0.95, RUST, 5, r * 0.75), ...nearOnly([pipe(m, on3(a1, b1, h), r * 0.75, colour, 6, r * 1.9)])]; };
  const spike = (a: number, b: number, h0: number, h1: number): RoofPart[] => nearOnly([pipe(on3(a, b, h0), on3(a + 0.03, b, h1), 0.1, BRONZE, 6, 0.032), pipe(on3(a + 0.03, b, h1 - 0.02), on3(a + 0.03, b, h1 + 0.07), 0.05, '#879a90', 6, 0.04)]);
  const lump = (colour: string, b: number, deep: number, pts: readonly Pt[], thin = 0.6): RoofPart => ({ type: 'crystal', colour, corners: [...pts.map(([a, h]) => on3(a, b - deep / 2, h)), ...pts.map(([a, h]) => { const [ca, ch] = [pts.reduce((t, p) => t + p[0], 0) / pts.length, pts.reduce((t, p) => t + p[1], 0) / pts.length]; return on3(ca + (a - ca) * thin, b - deep / 2 - 0.07, ch + (h - ch) * thin); }), ...pts.map(([a, h]) => on3(a, b + deep / 2, h))] });
  return [
    slab(-3.97, STRIP.b, 3.97, -L + 0.02, 0, STRIP.top, '#8e8b82'), slab(-9.0, STRIP.b + 0.3, -STAIR.a1 - 0.02, -L + 0.02, 0, 0.12, '#8e8b82'),
    ...nearOnly([...[-2.98, -1.99, -0.99, 0, 0.99, 1.99, 2.98].map((a) => slab(a - 0.01, STRIP.b - 0.003, a + 0.01, -L - 0.1, STRIP.top - 0.05, STRIP.top + 0.004, '#6b6a5d')), slab(-3.97, STRIP.b + 0.62, 3.97, STRIP.b + 0.64, STRIP.top - 0.05, STRIP.top + 0.004, '#6b6a5d')]),
    ...leg(1.05, -16.4, 0.98, -16.25, 1.3), ...leg(0.62, -16.65, 0.55, -16.5, 1.35), ...leg(0.78, -16.05, 0.75, -16.0, 1.25, 0.05, BRONZE_DARK), ...leg(0.3, -15.85, 0.35, -15.9, 1.15, 0.045, BRONZE_DARK), ...leg(-0.02, -16.72, -0.04, -16.55, 1.35), ...leg(-0.12, -15.85, -0.1, -15.9, 1.0, 0.045, BRONZE_DARK), ...leg(-0.62, -16.72, -0.6, -16.5, 1.35), ...leg(-0.7, -15.95, -0.66, -15.95, 1.0, 0.08, BRONZE_DARK), ...leg(-1.12, -16.5, -1.05, -16.45, 1.32),
    ...nearOnly([lump(BRONZE, -16.3, 0.3, [[1.3, 1.52], [1.22, 1.6], [0.72, 1.62], [0.7, 1.5], [1.24, 1.47]]), lump(BRONZE_DARK, -16.28, 0.24, [[1.24, 1.38], [1.2, 1.44], [0.72, 1.47], [0.72, 1.3]]), lump(BRONZE, -16.3, 0.28, [[1.26, 1.2], [1.24, 1.34], [0.75, 1.32], [0.72, 1.18], [1.1, 1.12]])]),
    lump(BRONZE, -16.5, 0.34, [[0.72, 1.62], [0.6, 1.95], [0.02, 1.98], [-0.12, 1.6], [0.02, 1.26], [0.55, 1.22], [0.74, 1.4]]), ...nearOnly([lump(BRONZE, -16.5, 0.3, [[0.9, 1.52], [0.88, 1.58], [0.55, 1.62], [0.55, 1.5]])]), lump('#778d82', -16.52, 0.26, [[0.02, 1.62], [-0.62, 1.78], [-0.62, 1.24], [0.02, 1.26], [-0.3, 1.58]]),
    lump(BRONZE, -16.46, 0.32, [[-0.52, 1.76], [-1.42, 1.82], [-1.4, 1.72], [-1.18, 1.58], [-0.55, 1.5]]), lump(BRONZE, -16.46, 0.32, [[-0.52, 1.6], [-1.12, 1.6], [-1.3, 1.36], [-1.3, 1.24], [-0.6, 1.24]]),
    lump(BRONZE, -15.95, 0.4, [[0.42, 1.86], [0.4, 2.04], [-0.96, 2.08], [-1.02, 1.9], [-0.9, 1.6], [0.3, 1.6]]), lump(BRONZE_DARK, -15.97, 0.36, [[0.35, 1.62], [-0.9, 1.62], [-0.95, 1.0], [-0.6, 0.86], [0.05, 0.84], [0.3, 1.02]]), ...nearOnly([hull('#23302a', ...[-16.2, -16.27].flatMap((b) => [[-0.72, b, 1.86], [-0.88, b, 1.84], [-0.86, b, 1.72], [-0.74, b, 1.7]] as const))]),
    ...spike(1.02, -16.28, 1.58, 1.88), ...spike(0.62, -16.5, 1.85, 2.24), ...spike(-0.02, -16.52, 1.85, 2.24), ...spike(-0.58, -16.5, 1.72, 2.2), ...nearOnly([lump(BRONZE, -16.2, d * 2, [[-0.1, 1.9], [0.4, 1.95], [0.4, 1.6], [-0.1, 1.6]])]),
  ];
};

const extras = (): RoofPart[] => {
  const s = (b: number): number => b + g;
  return [
    LOW_W.slab(s(13.85), s(15.1), 0.45, 0.98, 0.34, 1.18, '#b9b5a6'), lines(LOW_W, s(13.95), s(14.55), 0.45, 1.42, 0.98, 0.115, 0.06, '#565349'), ...nearOnly([13.95, 15.0].flatMap((b) => [0.5, 0.93].map((t) => LOW_W.slab(s(b) - 0.03, s(b) + 0.03, t - 0.03, t + 0.03, 0, 0.34, '#d2d2cd')))), ...run([LOW_W.at3(s(14.95), 0.7, 0.4), LOW_W.at3(s(15.02), 0.85, 0.2), LOW_W.at3(s(14.75), 0.3, 0.12)], 0.035, IRON, 4),
    ...[9.6, 9.95].map((b) => pipe(LOW_W.at3(s(b), 0.75, 0), LOW_W.at3(s(b), 0.75, 0.62), 0.055, '#a02a28')), LOW_W.slab(s(9.5), s(10.05), 0.72, 0.78, 0.66, 0.24, '#a8302d'),
    ...[-11.87, -12.93].map((a) => slab(a - 0.04, -17.12, a + 0.04, -17.0, 0, 1.52, '#33383d')), slab(-12.89, -17.1, -11.91, -17.02, 0.3, 1.6, '#c3c7ca'),
    ...nearOnly([slab(-12.87, -17.112, -11.93, -17.01, 1.36, 1.58, '#7f8a96'), slab(-12.72, -17.115, -12.08, -17.0, 0.98, 1.03, '#4c5660'), slab(-12.6, -17.115, -12.2, -17.0, 0.44, 0.48, '#4c5660'), slab(-12.87, -17.112, -11.93, -17.01, 0.36, 0.4, '#5d6c7c')]),
  ];
};

const yard = (): RoofPart[] => {
  const D = wall([DOCK.a0, DOCK.back], [DOCK.a1, DOCK.back]), W = wall([BOX.a0, DOCK.back], [BOX.a0, BOX.out], [6, 16]), S = wall([BOX.a0, BOX.out], [BOX.a1, BOX.out]), y = DOCK.top, s = (a: number): number => a - DOCK.a0, u = (b: number): number => b - DOCK.back, GREY = '#76868e';
  const G = SOUTH, c = (a: number): number => a + L, w0 = c(DECK_S.a0), w1 = c(DECK_S.a1), out = DECK_S.out - H, eave = 6.35, high = 7.72, base = 5.5, n = 10, pitch = (w1 - w0 - 0.2) / n, t1 = out - 0.12, glass = '#59666a', white = '#c2c5bf';
  return [
    slab(DOCK.a0, DOCK.back + 0.02, DOCK.a1, DOCK.out, 0, y, '#8c887e'), ...[1, 2].map((i) => slab(DOCK.a0 - 0.32 * (3 - i), 15.6, DOCK.a0 + 0.02, DOCK.out, 0, (y * i) / 3, '#8c887e')),
    ...run([on3(DOCK.a0 + 0.1, DOCK.out - 0.06, y), on3(DOCK.a0 + 0.1, DOCK.out - 0.06, y + 1.05), on3(DOCK.a1 - 0.1, DOCK.out - 0.06, y + 1.05), on3(DOCK.a1 - 0.1, DOCK.out - 0.06, y)], 0.035, YELLOW), pipe(on3(DOCK.a0 + 0.1, DOCK.out - 0.06, y + 0.55), on3(DOCK.a1 - 0.1, DOCK.out - 0.06, y + 0.55), 0.03, YELLOW), pipe(on3(0.7, DOCK.out - 0.06, y), on3(0.7, DOCK.out - 0.06, y + 1.05), 0.03, YELLOW),
    ...run([on3(DOCK.a0 + 0.1, DOCK.out - 0.06, y + 1.05), on3(DOCK.a0 - 0.6, DOCK.out - 0.06, 1.05), on3(DOCK.a0 - 0.6, DOCK.out - 0.06, 0)], 0.035, YELLOW),
    bar(D, s(-0.55), s(1.1), y, 2.62, 0.06, GREY), bar(D, s(-0.55), s(1.1), 2.68, 3.62, 0.06, '#3d4a44'), lines(D, s(-0.5), s(1.05), 2.7, 3.6, 0.06, 0.11, 0.05, '#65736b'), ...nearOnly([-0.16, 0.7].map((a) => bar(D, s(a) - 0.07, s(a) + 0.07, 1.6, 2.35, 0.075, '#2d3335'))), ...nearOnly([bar(D, s(0.265), s(0.285), y, 2.62, 0.075, '#4e5c64')]),
    bar(D, s(1.55), s(2.75), y, 2.55, 0.06, GREY), bar(W, u(15.0), u(16.35), y, 2.6, 0.08, GREY),
    slab(BOX.a0, L - 0.4, BOX.a1, H + 0.1, 0, BOX.top, WHITE), ...[W, S, wall([BOX.a1, BOX.out], [BOX.a1, L], [6, 16])].map((F) => bar(F, F === W ? u(L) : 0, F.length, 0, BOX.top, 0.03, WHITE)), slab(BOX.a0 - 0.04, H, BOX.a1 + 0.04, BOX.out + 0.04, BOX.top - 0.02, BOX.top + 0.06, '#5d5f5e'), slab(BOX.a0 - 0.05, BOX.out - 0.2, BOX.a1 + 0.05, BOX.out + 0.05, BOX.top - 0.1, BOX.top + 0.22, LEDGE_EDGE), slab(BOX.a1 - 0.2, H, BOX.a1 + 0.05, BOX.out - 0.2, BOX.top - 0.1, BOX.top + 0.22, LEDGE_EDGE),
    ...[1.45, 3.5].map((v) => bar(S, v - 0.45, v + 0.45, 1.5, 3.65, 0.05, TAN)), ...([[0.3, 2.3], [3.0, 4.7]] as const).flatMap(([v, z]) => [bar(S, v, z, 0, 1.15, 0.05, '#3a3d3d'), lines(S, v + 0.05, z - 0.05, 0.05, 1.1, 0.05, 0.12, 0.04, '#575b5a')]), slab(5.6, 16.3, 7.4, 17.2, BOX.top, BOX.top + 0.7, '#8b908e'),
    slab(DECK_S.a0, H - 0.05, DECK_S.a1, DECK_S.out, DECK_S.y, DECK_S.top, LEDGE_EDGE), bar(G, w0 + 0.05, w1 - 0.05, DECK_S.top, base, out - 0.06, TAN), ...nearOnly([bar(G, w0 + 0.02, w1 - 0.02, base - 0.05, base + 0.03, out - 0.03, white), bar(G, w0 + 0.45, w0 + 1.05, 4.85, 5.4, out + 0.12, '#8c7454')]),
    { ...G.solid([], 0, 0, white), glass, corners: [w0 + 0.1, w1 - 0.1].flatMap((v) => [G.at3(v, -0.05, base), G.at3(v, t1, base), G.at3(v, t1, eave), G.at3(v, -0.05, high)]), bands: range(n).flatMap((i) => { const v = w0 + 0.1 + (i + 0.5) * pitch, q = (k: number): CrystalPoint => G.at3(v, t1 + (-0.05 - t1) * k, eave + (high - eave) * k); return [{ from: G.at3(v, t1, base + 0.06), to: G.at3(v, t1, eave - 0.05), width: pitch - 0.08 }, { from: q(0.03), to: q(0.97), width: pitch - 0.08 }]; }).concat([w0 + 0.1, w1 - 0.1].flatMap((v) => [0.28, 0.75].map((k) => ({ from: G.at3(v, t1 * k, base + 0.06), to: G.at3(v, t1 * k, high), width: t1 * 0.44 })))) },
    ...nearOnly(range(n + 1).map((i) => w0 + 0.1 + i * pitch).map((v): RoofPart => ({ type: 'crystal', colour: white, corners: [v - 0.03, v + 0.03].flatMap((x) => [G.at3(x, t1, eave), G.at3(x, t1 + 0.05, eave + 0.08), G.at3(x, 0, high - 0.03), G.at3(x, 0, high + 0.07)]) }))), ...nearOnly([bar(G, w0 + 0.05, w1 - 0.05, eave - 0.06, eave + 0.07, t1 + 0.1, white, t1 - 0.05), bar(G, w0 + 0.05, w1 - 0.05, high - 0.02, high + 0.1, 0.1, white)]),
  ];
};

const roof = (): RoofPart[] => {
  const d = DECK, P = 9.5, top = 22.4, N = wall([P, -P], [-P, -P]), S = wall([-P, P], [P, P]), E = wall([P, P], [P, -P]), W = wall([-P, -P], [-P, P]);
  const at = (a: number, b: number, h: number): CrystalPoint => on3(a, b, d + h);
  const cowl = (a: number, b: number): RoofPart[] => [slab(a - 0.45, b - 0.5, a + 0.45, b + 0.5, top, top + 0.3, '#8d9492'), ...nearOnly([pipe(on3(a, b, top + 0.25), on3(a, b, top + 1.0), 0.3, SHEET, 8)]), hull(SHEET, [a - 0.42, b + 0.35, top + 0.95], [a + 0.42, b + 0.35, top + 0.95], [a - 0.42, b - 0.75, top + 0.85], [a + 0.42, b - 0.75, top + 0.85], [a - 0.42, b + 0.35, top + 1.2], [a + 0.42, b + 0.35, top + 1.2], [a - 0.42, b - 0.6, top + 1.4], [a + 0.42, b - 0.6, top + 1.4])];
  const duct = (points: readonly CrystalPoint[], w: number, h: number, colour = DUCT): RoofPart[] => points.slice(1).map((q, i): RoofPart => { const p = points[i]!, l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, x = (-(q[2] - p[2]) / l) * w / 2, z = ((q[0] - p[0]) / l) * w / 2, e = [((q[0] - p[0]) / l) * w / 2, ((q[2] - p[2]) / l) * w / 2]; return { type: 'crystal', colour, corners: ([[p, -1], [q, 1]] as const).flatMap(([c, k]) => [-1, 1].flatMap((m) => [0, h].map((v): CrystalPoint => [c[0] + m * x + k * e[0]!, c[1] + v, c[2] + m * z + k * e[1]!]))) }; });
  return [
    slab(-P, -P, P, P, d, top, METAL), slab(-P + 0.35, -P + 0.35, P - 0.35, P - 0.35, top, top + 0.04, PENTROOF), ...rim(P + 0.05, 0.4, top - 0.12, top + 0.1, LEDGE_EDGE), ...[N, S, E, W].map((F) => lines(F, 0.1, F.length - 0.1, d + 0.1, top - 0.15, 0, 0.42, 0.05, '#b1b4ae', 'ribs')),
    ...nearOnly([bar(S, 1.7, 2.7, d + 0.1, d + 2.25, 0.06, RED), bar(E, P + 1, P + 2, d + 0.1, d + 2.3, 0.06, '#3d4144'), bar(E, 4.6, 5.6, d + 1.5, d + 2.4, 0.05, '#6c7274'), bar(S, 15.4, 16.3, d + 0.1, d + 2.2, 0.05, '#c1bdae')]),
    ...cowl(0, -5), ...cowl(0, 1.1), ...cowl(0.1, 5.2), slab(1.6, -2.4, 3.8, -0.8, top, top + 0.75, '#74685f'), slab(1.5, -2.5, 3.9, -0.7, top + 0.7, top + 0.85, '#8c7f74'), slab(2.4, 3.8, 3.2, 4.6, top, top + 0.8, SHEET), slab(3.1, 5.0, 4.0, 5.8, top, top + 0.6, SHEET), slab(7.8, -4.2, 8.9, -2.3, top, top + 0.3, '#d9dad6'),
    ...nearOnly([[-7.6, -7.3], [-1.6, -7.3], [3, -7.3], [7.7, -7.3], [-5, -5.2], [4.9, -5.2], [-3.6, -3.5], [-3.1, -3.5], [-5, 4.9], [-3.2, 5.4], [5, 4.9]].map(([a, b], i) => pipe(on3(a!, b!, top), on3(a!, b!, top + 0.35 + (i % 3) * 0.1), 0.09, i % 2 ? '#d5d6d2' : '#666b6b', 8))),
    ...[-7.4, -4.2, -1.5, 2.3, 4.2, 6.8].flatMap((a, i) => [pipe(on3(a, -P + 0.1, top - 0.6), on3(a, -P + 0.1, top + 1.5 + (i % 3) * 0.35), 0.035, '#b9bbb7'), ...(i % 2 ? [] : [slab(a - 0.13, -P - 0.08, a + 0.13, -P + 0.06, top + 0.35, top + 1.6, '#dcdcd7')])]),
    ...(() => { const [a0, a1, b0, b1, h] = [-3.6, 4.0, 10.2, 14.2, 22.2]; return [slab(a0, b0, a1, b1, d + 0.15, h, METAL), ...[wall([a0, b1], [a1, b1]), wall([a1, b1], [a1, b0]), wall([a0, b0], [a0, b1])].map((F) => lines(F, 0.1, F.length - 0.1, d + 0.2, h - 0.1, 0, 0.42, 0.05, '#b1b4ae', 'ribs')), slab(a0 + 0.25, b0 + 0.25, a1 - 0.25, b1 - 0.25, h, h + 0.05, '#4b4e4c'), pipe(on3(0.2, 12.2, h), on3(0.2, 12.2, h + 0.6), 1.15, '#8f9492', 14), pipe(on3(0.2, 12.2, h + 0.58), on3(0.2, 12.2, h + 0.63), 1.0, '#33383a', 14), ...[-2.4, 2.6].flatMap((a) => run([on3(a, b0 + 0.3, h - 0.2), on3(a, b0 + 0.3, h + 0.75), on3(a, b1 - 0.6, h + 0.75), on3(a, b1 - 0.6, h)], 0.11, '#c9cac5', 8))]; })(),
    ...[-4.65, 4.45].map((a) => slab(a - 0.13, P, a + 0.13, 16.0, d, d + 0.28, '#c6c4bb')), slab(-5.95, 12.4, -5.2, 14.6, d, d + 0.55, '#6b3b31'), slab(4.9, 10.0, 6.0, 11.7, d, d + 0.6, '#b9bab4'), slab(7.1, 9.9, 8.7, 11.3, d + 0.1, d + 0.7, '#a7aaa8'), slab(11.4, 13.2, 14.1, 15.3, d, d + 0.45, '#d6d6d0'),
    ...nearOnly([...range(4).map((i) => pipe(at(-13.7, 10.2 + i * 0.45, 0.6), at(-5.2, 10.2 + i * 0.45, 0.6), 0.07, i % 2 ? '#d0d1cc' : '#85857d')), ...range(6).map((i) => slab(-13.6 + i * 1.6, 9.9, -13.5 + i * 1.6, 11.9, d, d + 0.55, '#6a6a63')), ...[-12.9, -12.2].map((a) => pipe(at(a, -0.3, 0.45), at(a, 9.9, 0.5), 0.06, '#c4c3bb')), ...range(6).map((i) => slab(-13.1, -0.3 + i * 2, -11.9, -0.2 + i * 2, d, d + 0.45, '#77766e'))]),
    ...[0, 0.42].flatMap((o) => run([on3(P, 5.2 + o, d + 0.45), on3(13.9 - o, 5.2 + o, d + 0.45), on3(13.9 - o, 9.0, d + 0.45), on3(15.55 - o, 15.2 + o * 0.6, d + 0.45), on3(15.55 - o, 15.2 + o * 0.6, d)], 0.16, DUCT, 6)),
    slab(-4.2, -13.65, 15.7, -13.5, d, d + 1.5, '#bfc4c3'), slab(15.55, -13.5, 15.7, -1.3, d, d + 1.5, '#d8dbd8'), slab(-4.2, -13.5, -4.05, -11.6, d, d + 1.5, '#bfc4c3'), slab(P, -1.9, 15.5, -1.35, d, d + 0.2, '#b9b2a6'),
    slab(-12.6, -12.5, -10.1, -11.2, d + 0.2, d + 1.4, '#c5c8c5'), slab(-12.4, -12.52, -11.3, -11.18, d + 0.25, d + 0.95, '#8c4335'), ...duct([at(-10.1, -11.9, 0.45), at(-7.6, -11.9, 0.7)], 0.6, 0.6), slab(-7.6, -12.5, -5.4, -11.2, d + 0.3, d + 1.3, '#c7d0d6'), ...duct([at(-5.4, -11.3, 0.6), at(-2.2, -11.3, 0.6), at(-1.2, -10.7, 0.8), at(5.2, -10.7, 0.8)], 0.55, 0.55), ...duct([at(-5.2, -12.5, 0.9), at(4.8, -12.5, 0.9)], 0.45, 0.45, '#b3b6b2'),
    slab(6.6, -12.6, 8.2, -10.4, d + 0.2, d + 2.4, '#d3d4cf'), ...duct([at(8.2, -12.0, 1.3), at(13.4, -12.0, 1.3), at(13.4, -9.1, 1.3)], 0.95, 0.9), ...run([at(9.3, -9.6, 2.7), at(11.4, -10.2, 2.9), at(12.6, -11.6, 2.4)], 0.42, '#c9cac5', 10), slab(12.2, -9.2, 14.2, -6.3, d + 0.3, d + 2.3, '#d0d0c8'), slab(12.15, -6.9, 14.25, -6.28, d + 0.3, d + 1.1, '#8c4335'), ...duct([at(10.2, -11.4, 0.4), at(10.2, -6.3, 0.4)], 0.6, 0.7), slab(9.6, -8.4, 11.8, -6.8, d + 0.2, d + 1.5, '#aeb3b0'),
    ...nearOnly([...[-10.2, -9.9].map((b) => pipe(at(-6, b, 1.7), at(7, b, 1.7), 0.08, '#d5d6d1')), ...range(8).map((i) => pipe(at(-3.6 + i * 1.4, -12.9, 0), at(-3.6 + i * 1.4, -12.9, 1.9), 0.04, '#8b8f8c')), ...range(6).map((i) => pipe(on3(-3 + i * 3.4, -13.5, d + 1.45), on3(-3 + i * 3.4, -12.6, d), 0.035, '#8b8f8c'))]),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));
const RAMP_AT = range(9).map((i): AB => [RAMP.a0 + ((i + 0.5) * (RAMP.a1 - RAMP.a0)) / 9, (RAMP.b0 + RAMP.b1) / 2]).slice(0, 7);

export default {
  osm: 'w20343239',
  name: 'Anthropology Building',
  style: 'blank', wall: BRICK, roof: GRAVEL, trim: WHITE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: on([0, 0]), colour: WHITE, minLength: 0.05 }, { parts: on([(BOX.a0 + BOX.a1) / 2, 17]), colour: WHITE, minLength: 0.05 }, { parts: on(...RAMP_AT), colour: CONCRETE, minLength: 0.05 }],
  doors: PORCHES.map(({ k }) => ({ wall: ab(k * 5.85, PORCH.back), width: 1.2, height: 2.4, shape: 'rect' as const })),
  roofParts: [...storeys(), ...corners(), ...edges(), ...groundFloor(), ...lobby(), ...PORCHES.flatMap(porch), ...ramp(), ...bronze(), ...extras(), ...yard(), ...roof()],
} satisfies BuildingProfile;
