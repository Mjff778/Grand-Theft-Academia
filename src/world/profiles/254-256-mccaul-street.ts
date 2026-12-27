import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { ab, BACK, CORNER, FRONT, PADS, PORTAL, RANGE, rect, SHOP_DOOR, STAIR, TOWER, wall, type AB } from './kit/254-256-mccaul-street-plan.ts';
import { ghostSign } from './kit/254-256-mccaul-street-sign.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, face, ringStones, type Face } from './kit/stonework.ts';


const BRICK = '#8a5d4c', RANGE_BRICK = '#8b6657', STAIR_BRICK = '#83564b', NORTH_BRICK = '#846760', PAINT = '#805b4b', MORTAR = '#a08c7d';
const STONE = '#a39783', PORTAL_STONE = '#a19481', PLINTH = '#aca08c', SILL = '#77705f', BAND = '#a09d9b';
const CONCRETE = '#a09d92', STAINED = '#b19f8e', COPING = '#565852', DARK_COPING = '#44454a', FASCIA = '#34363a';
const WHITE = '#d8d8d2', ALU = '#b4b4ae', BLACK = '#2b2b2a', YELLOW = '#d2a83c', PALE_YELLOW = '#d3b56a', COPPER = '#7fa08c';
const GLASS = '#535c62', BLIND = '#7d8182', SHOP = '#5d4b2b', SHADE = '#6d6656', DIM = '#3a4246', DUCT = '#7f4a3a', ZINC = '#b7b9b8', GREEN = '#27362f';

const E = wall([FRONT.e, FRONT.s], [FRONT.e, FRONT.n], [0, 0]);
const LINE = wall([FRONT.e, FRONT.n], [RANGE.nw, FRONT.n], [0, 0]), N = face(LINE.at(0, 0.07), LINE.at(LINE.length, 0.01), [0, 0]);
const S = wall([RANGE.w, RANGE.s], [FRONT.w, RANGE.s], [0, 0]), W = wall([RANGE.w, BACK.s], [RANGE.w, RANGE.s], [0, 0]);
const T = wall([TOWER.w, FRONT.s], [FRONT.e, FRONT.s], [12, 5]), STAIR_S = wall([STAIR.w, STAIR.s], [STAIR.e, STAIR.s], [8, 11]), STAIR_W = wall([STAIR.w, STAIR.n], [STAIR.w, STAIR.s], [8, 11]);
const NW = wall([RANGE.nw, FRONT.n], [RANGE.nw, BACK.n], [0, 0]), BN = wall([BACK.e, BACK.n], [BACK.w, BACK.n], [-20, -3]);
const e = (b: number): number => FRONT.s - b, n = (a: number): number => FRONT.e - a, s = (a: number): number => a - RANGE.w;

const box = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y, height, colour });
const boxes = (outline: readonly AB[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => ab(a, b)), y, height, colour });
const strip = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.slab(s0, s1, t0, out, y0, y1 - y0, colour);
const rod = (F: Face, s0: number, y0: number, s1: number, y1: number, r: number, colour: string): RoofPart => strip(F, Math.min(s0, s1) - r / 2, Math.max(s0, s1) + r / 2, Math.min(y0, y1) - r / 2, Math.max(y0, y1) + r / 2, 0.05 + r, colour, 0.02);

const panes: Record<string, StripWindow[]> = {};
const fine: RoofPart[] = [];
interface Lights { lights?: number; low?: number; glass?: string; frame?: string; ac?: number; pattern?: readonly number[] }
function windowAt(F: Face, s0: number, s1: number, y0: number, y1: number, { lights = 2, low, glass = GLASS, frame = WHITE, ac, pattern }: Lights = {}): void {
  (panes[frame] ??= []).push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, lights: pattern ?? Array.from({ length: lights }, () => 1), glass });
  if (low) {
    const v = y0 + Math.min(0.52, (y1 - y0) * 0.29);
    fine.push(strip(F, s0, s1, v - 0.04, v + 0.04, 0.075, frame, 0));
    for (let i = 1; i < low; i++) if ((i * lights) % low !== 0) { const x = s0 + (i * (s1 - s0)) / low; fine.push(strip(F, x - 0.04, x + 0.04, y0, v, 0.075, frame, 0)); }
  }
  if (ac !== undefined) {
    const x = s0 + ac * (s1 - s0), y = y0 + 0.06;
    fine.push(strip(F, x - 0.33, x + 0.33, y, y + 0.42, 0.42, '#b9b7ae', 0), strip(F, x - 0.28, x + 0.28, y + 0.06, y + 0.36, 0.44, '#76756f', 0.36));
  }
}

const ROWS: readonly (readonly [number, number])[] = [[4.9, 6.9], [8.22, 10.17], [11.5, 13.46], [14.78, 16.75]];
const front: RoofPart[] = [];
function frameStone(b0: number, b1: number, y0: number, y1: number): void {
  const s0 = e(b0), s1 = e(b1), k = 0.16;
  front.push(strip(E, s0, s1, y1 - k, y1, 0.1, STONE), strip(E, s0, s1, y0, y0 + k, 0.12, STONE), strip(E, s0, s0 + k, y0, y1, 0.09, STONE), strip(E, s1 - k, s1, y0, y1, 0.09, STONE));
}
ROWS.forEach(([y0, y1], row) => {
  frameStone(10.92, 9.11, y0, y1);
  windowAt(E, e(10.76), e(9.27), y0 + 0.16, y1 - 0.16, { lights: 1, low: 2, glass: row === 0 ? BLIND : GLASS, ac: row === 3 || row === 1 ? 0.28 : undefined });
  frameStone(7.51, 0.06, y0, y1);
  frameStone(-1.35, -6.94, y0, y1);
  if (row === 0) {
    const lights = [[7.35, 5.93], [5.47, 4.01], [3.47, 2.04], [1.49, 0.22], [-1.51, -2.83], [-3.44, -4.81], [-5.4, -6.78]] as const;
    lights.forEach(([b0, b1], i) => windowAt(E, e(b0), e(b1), y0 + 0.16, y1 - 0.16, { lights: 1, low: 2, glass: i % 3 === 2 ? GLASS : BLIND }));
    for (const [b0, b1] of [[5.93, 5.47], [4.01, 3.47], [2.04, 1.49], [-2.83, -3.44], [-4.81, -5.4]] as const) front.push(strip(E, e(b0), e(b1), y0 + 0.1, y1 - 0.1, 0.085, STONE));
  } else {
    windowAt(E, e(7.35), e(0.22), y0 + 0.16, y1 - 0.16, { lights: 4, low: 8, glass: row === 1 ? GLASS : BLIND, ac: row === 1 ? 0.2 : row === 3 ? 0.19 : undefined });
    windowAt(E, e(-1.51), e(-6.78), y0 + 0.16, y1 - 0.16, { lights: 3, low: 6, glass: row === 1 ? DIM : BLIND, ac: row === 3 ? 0.82 : undefined });
  }
});
fine.push(...[0.84].flatMap((k) => { const x = e(7.35) + k * 7.13; return [strip(E, x - 0.33, x + 0.33, 8.44, 8.86, 0.42, '#b9b7ae', 0), strip(E, x - 0.33, x + 0.33, 15.0, 15.42, 0.42, '#b9b7ae', 0)]; }));
front.push(strip(E, -0.06, e(11.63), 0, 0.5, 0.06, PLINTH), strip(E, e(8.45), e(SHOP_DOOR.s), 0, 0.5, 0.06, PLINTH), strip(E, e(SHOP_DOOR.n), e(FRONT.n) + 0.05, 0, 0.5, 0.06, PLINTH));
windowAt(E, e(7.5), e(2.56), 0.52, 3.08, { lights: 3, glass: SHOP, frame: BLACK });
windowAt(E, e(-1.4), e(-6.92), 0.52, 3.08, { lights: 3, glass: SHADE, frame: BLACK });
for (const [b0, b1] of [[7.55, 0.05], [-1.34, -6.98]] as const) {
  front.push(strip(E, e(b0), e(b1), 3.04, 3.5, 0.12, FASCIA));
  fine.push(...[3.13, 3.23, 3.33, 3.43].map((y) => strip(E, e(b0), e(b1), y, y + 0.03, 0.15, '#4b4e53', 0.05)));
}
front.push(
  strip(E, e(11.63), e(PORTAL.s) + 0.02, 0, 3.77, 0.12, PORTAL_STONE), strip(E, e(PORTAL.n) - 0.02, e(8.45), 0, 3.77, 0.12, PORTAL_STONE), strip(E, e(PORTAL.s), e(PORTAL.n), PORTAL.head - 0.04, 3.77, 0.12, PORTAL_STONE),
  strip(E, e(10.97), e(9.1), 3.62, 4.9, 0.17, '#a49273'),
);
fine.push(strip(E, e(11.68), e(10.97), 3.76, 3.8, 0.16, COPPER), strip(E, e(9.1), e(8.4), 3.76, 3.8, 0.16, COPPER));
const DOOR = wall([PORTAL.in + 0.1, PORTAL.s], [PORTAL.in + 0.1, PORTAL.n], [0, 10]);
const LINING = '#97876b';
front.push(
  box(PORTAL.in - 0.14, PORTAL.n - 0.04, PORTAL.in + 0.04, PORTAL.s + 0.04, 0, PORTAL.head, LINING), box(PORTAL.in, PORTAL.s - 0.08, FRONT.e + 0.02, PORTAL.s + 0.08, 0, PORTAL.head, LINING),
  box(PORTAL.in, PORTAL.n - 0.08, FRONT.e + 0.02, PORTAL.n + 0.08, 0, PORTAL.head, LINING), box(PORTAL.in, PORTAL.n, FRONT.e, PORTAL.s, PORTAL.head - 0.08, 0.14, LINING),
  box(PORTAL.in, PORTAL.n - 0.05, FRONT.e + 0.06, PORTAL.s + 0.05, 0, PORTAL.floor, PLINTH), box(FRONT.e - 0.12, 8.12, FRONT.e + 0.5, 11.95, 0, PORTAL.floor / 2, PLINTH),
);
windowAt(DOOR, 0.52, 2.24, PORTAL.floor, 2.3, { lights: 2, glass: DIM, frame: ALU });
windowAt(DOOR, 0.52, 2.24, 2.33, 2.82, { lights: 1, glass: '#3b3a2a', frame: ALU });
fine.push(strip(DOOR, 0.52, 2.24, 1.2, 1.3, 0.09, ALU, 0), strip(DOOR, 1.27, 1.33, 1.0, 1.5, 0.15, ALU, 0), strip(DOOR, 1.43, 1.49, 1.0, 1.5, 0.15, ALU, 0),
  strip(DOOR, 1.1, 1.66, 3.36, 3.45, 0.62, '#e7e3d4', 0.3), strip(DOOR, 0.14, 0.3, 1.5, 1.78, 0.04, '#4b453b'), ...[1.25, 2.2, 2.86].map((y) => strip(DOOR, 0.05, 2.65, y, y + 0.02, -0.045, '#857659')));
const digit = (u: number, strokes: readonly (readonly [number, number, number, number])[]): RoofPart[] => strokes.map(([x0, y0, x1, y1]) => strip(DOOR, 1.2 + u + Math.min(x0, x1) - 0.016, 1.2 + u + Math.max(x0, x1) + 0.016, 2.56 + Math.min(y0, y1) - 0.016, 2.56 + Math.max(y0, y1) + 0.016, 0.11, '#dfe2d6', 0));
fine.push(...digit(0, [[0, 0.17, 0.1, 0.17], [0.1, 0.085, 0.1, 0.17], [0, 0.085, 0.1, 0.085], [0, 0, 0, 0.085], [0, 0, 0.1, 0]]), ...digit(0.16, [[0, 0.17, 0.1, 0.17], [0, 0.085, 0, 0.17], [0, 0.085, 0.1, 0.085], [0.1, 0, 0.1, 0.085], [0, 0, 0.1, 0]]),
  ...digit(0.32, [[0, 0.17, 0.1, 0.17], [0, 0, 0, 0.17], [0, 0.085, 0.1, 0.085], [0.1, 0, 0.1, 0.085], [0, 0, 0.1, 0]]));
const SHOP_FRONT = wall([SHOP_DOOR.in, SHOP_DOOR.s], [SHOP_DOOR.in, SHOP_DOOR.n], [0, 1]);
windowAt(SHOP_FRONT, 0.06, 2.06, 0.03, 2.24, { lights: 2, glass: '#75654a', frame: ALU });
front.push(strip(SHOP_FRONT, 0.02, 2.1, 2.24, 2.96, 0.05, '#a7a49b'));
fine.push(...[0.86, 1.52].map((y) => strip(SHOP_FRONT, 0.06, 2.06, y, y + 0.07, 0.08, ALU, 0)), strip(SHOP_FRONT, 0.95, 1.01, 0.9, 1.3, 0.14, ALU, 0), strip(SHOP_FRONT, 0.75, 1.35, 2.62, 2.74, 0.4, '#e7e3d4', 0),
  strip(E, e(0), e(-0.14), 1.98, 2.62, 0.12, BLACK));
fine.push(strip(E, e(13.5), e(12.56), 0.5, 1.75, 0.12, '#a9b0b0'), strip(E, e(13.5), e(12.56), 1.52, 1.55, 0.14, '#4d6660'), strip(E, e(13.5), e(12.56), 0.6, 0.63, 0.14, '#4d6660'), strip(E, e(13.25), e(12.85), 1.14, 1.19, 0.14, '#5b6663'),
  { type: 'crystal', colour: '#8d8168', corners: [[13.03, 13.1, 0.3], [12.6, 13.1, 0.3], [13.03, 13.6, 0.45], [12.6, 13.6, 0.45], [13.03, 13.9, 0.05], [12.6, 13.9, 0.05], [13.03, 13.45, 0], [12.6, 13.45, 0]].map(([b, y, t]) => E.at3(e(b!), t!, y!)) },
  strip(E, e(-7.35), e(-7.41), 0, 1.1, 0.24, '#8e9290', 0.18), strip(E, e(-7.35), e(-7.95), 0.9, 0.96, 0.24, '#8e9290', 0.18), strip(E, e(-7.6), e(-7.9), 0.5, 0.98, 0.36, '#a3a6a3', 0.08), strip(E, e(-7.2), e(-7.55), 1.0, 1.28, 0.34, '#a3a6a3', 0.1));
const post = (a: number, b: number, h = 1.05): RoofPart =>
  ({ type: 'block', outline: Array.from({ length: 8 }, (_, i): LocalXZ => ab(a + 0.1 * Math.cos((i * Math.PI) / 4), b + 0.1 * Math.sin((i * Math.PI) / 4))), y: 0, height: h, colour: YELLOW });
const POSTS = [[17.85, -7.05], [17.85, -8.15]] as const;
front.push(box(17.0, 14.3, 17.4, 14.75, 0, 0.55, PLINTH), box(17.02, 14.36, 17.27, 14.62, 0.55, 2.4, PALE_YELLOW), box(17.02, -9.67, 17.27, -9.42, 0.4, 2.5, PALE_YELLOW));

const BAYS = [[-21.0, -18.95], [-18.1, -13.7], [-12.9, -9.4], [-8.6, -5.1], [-4.3, -0.85], [0, 3.4], [4.25, 7.6]] as const;
const HEADS = [[3.3, 4.0], [6.6, 7.25], [10.0, 10.62], [13.3, 13.95], [16.65, 17.3]] as const;
const grid = (F: Face, posts: readonly (readonly [number, number])[]): RoofPart[] => [
  ...posts.flatMap(([a, b]) => [strip(F, a, b, 0, 7.25, 0.09, STAINED), strip(F, a, b, 7.25, 17.3, 0.09, CONCRETE)]),
  ...HEADS.map(([y0, y1], i) => strip(F, posts[0]![0] + 0.05, posts[posts.length - 1]![1] - 0.05, y0, y1, 0.075, i < 2 ? STAINED : CONCRETE)),
];
const south: RoofPart[] = grid(S, [[-0.05, s(-21.0)], ...BAYS.slice(1).map(([a], i) => [s(BAYS[i]![1]), s(a)] as const), [s(7.6), s(8.4)]]);
function bay(F: Face, s0: number, s1: number, o: { ground?: boolean; short?: boolean; ac?: readonly (number | undefined)[]; dim?: boolean } = {}): void {
  const { ground = false, short = false, ac = [], dim = false } = o, x0 = s0 + 0.02, x1 = s1 - 0.02, lights = short ? 1 : 2, four = short ? 2 : 4;
  if (ground) {
    windowAt(F, x0, x1, 2.34, 3.3, { pattern: short ? [1, 1] : [1.3, 1, 1.3, 0.85], glass: '#565032' });
    fine.push(strip(F, s0 - 0.1, s1 + 0.1, 2.18, 2.34, 0.15, SILL));
  }
  windowAt(F, x0, x1, 4.86, 6.6, { lights, low: four, glass: dim ? DIM : BLIND });
  windowAt(F, x0, x1, 8.44, 10.0, { lights, low: four, glass: dim ? DIM : GLASS, ac: ac[0] });
  windowAt(F, x0, x1, 12.34, 13.3, { lights: four, glass: GLASS, ac: ac[1] });
  windowAt(F, x0, x1, 15.7, 16.65, { lights: four, glass: GLASS, ac: ac[2] });
  fine.push(strip(F, s0 - 0.06, s1 + 0.06, 4.7, 4.86, 0.15, SILL), ...[8.44, 12.34, 15.7].map((y) => strip(F, s0, s1, y - 0.07, y, 0.09, '#5d5a55')));
}
const AC: readonly (readonly (number | undefined)[])[] = [[0.6, undefined, undefined], [0.55, 0.8, 0.5], [0.52, undefined, 0.45], [0.6, undefined, undefined], [0.15, undefined, undefined], [0.66, undefined, undefined], [0.5, undefined, undefined]];
BAYS.forEach(([a0, a1], i) => bay(S, s(a0), s(a1), { ground: [0, 1, 2, 4].includes(i), short: i === 0, ac: AC[i], dim: i > 4 }));
const patch = (a0: number, a1: number, y0: number, y1: number, colour: string): RoofPart => strip(S, s(a0), s(a1), y0, y1, 0.105, colour, 0);
fine.push(
  ...([[-18.8, -18.3, 3.1, 4.4], [-13.55, -13.0, 4.2, 5.9], [-9.3, -8.8, 2.6, 3.4], [-9.2, -8.7, 6.2, 7.0], [-5.0, -4.5, 5.2, 6.8], [-0.7, -0.15, 3.5, 5.4], [3.5, 3.95, 1.9, 2.8], [3.6, 4.1, 5.5, 6.4], [-21.5, -21.1, 4.8, 6.6]] as const).map(([a0, a1, y0, y1]) => patch(a0, a1, y0, y1, '#a29c8f')),
  ...([[-18.75, -18.4, 8.4, 9.3], [-13.4, -13.05, 11.2, 12.6], [-5.0, -4.6, 10.6, 11.4], [-0.75, -0.3, 13.9, 14.9]] as const).map(([a0, a1, y0, y1]) => patch(a0, a1, y0, y1, '#b1aa9b')),
  ...[-18.52, -13.3, -9.0, -4.7, -0.43, 3.82].flatMap((a, i) => [0.35, 2.5, 4.6].map((y, j) => { const w = 0.16 + 0.05 * ((i * 3 + j * 2) % 4), o = 0.08 * (((i + j * 5) % 5) - 2); return patch(a + o - w, a + o + w, y + 0.13 * ((i * 7 + j) % 4), y + 1.1 + 0.2 * ((i * 5 + j * 3) % 4), j % 2 ? '#a69f92' : '#aca294'); })),
  strip(S, s(-21), s(-18.95), 0, 1.06, 0.06, '#aca090'), strip(S, s(-19.55), s(-19.0), 0.12, 0.4, 0.075, '#25211d', 0), ...[[0.1, 0.16], [0.42, 0.48], [0.98, 1.04]].map(([y0, y1]) => strip(S, s(-19.75), s(-18.85), y0!, y1!, 0.24, '#6e4630', 0.18)), ...[-19.75, -18.91].map((a) => strip(S, s(a), s(a + 0.06), 0.1, 1.04, 0.24, '#6e4630', 0)),
  rod(S, s(-20.4), 4.5, s(6.8), 4.5, 0.05, '#4a4a48'),
  ...[-14.4, -9.4, -1.55, 6.3].flatMap((a) => [strip(S, s(a) - 0.24, s(a) + 0.24, 4.08, 4.34, 0.3, '#3a3a38', 0.1), strip(S, s(a) - 0.03, s(a) + 0.03, 4.3, 4.5, 0.12, '#3a3a38', 0)]),
  strip(S, s(-9.12), s(-8.94), 1.1, 1.62, 0.24, '#dfe3dd'), strip(S, s(-8.62), s(-8.44), 1.1, 1.62, 0.24, '#dfe3dd'), strip(S, s(-9.12), s(-8.94), 1.1, 1.22, 0.25, '#6f9f4a', 0), strip(S, s(-8.62), s(-8.44), 1.1, 1.22, 0.25, '#6f9f4a', 0),
  rod(S, s(-8.8), 1.6, s(-8.8), 2.4, 0.05, '#77787a'), rod(S, s(-8.8), 2.4, s(-8.0), 2.4, 0.05, '#77787a'), rod(S, s(-8.0), 2.4, s(-8.0), 3.05, 0.05, '#77787a'), strip(S, s(-8.1), s(-7.9), 2.98, 3.18, 0.14, '#a5a7a8'),
  strip(S, s(-6.6), s(-6.2), 2.14, 2.8, 0.1, '#d9dad6'), strip(S, s(-6.2), s(-5.85), 1.62, 1.76, 0.1, '#d9dad6'), strip(S, s(-11.2), s(-10.75), 1.4, 1.62, 0.1, '#d9dad6'), strip(S, s(-8.55), s(-8.1), 1.84, 2.1, 0.12, '#c9ced4', 0), strip(S, s(-16), s(-15.7), 1.45, 1.95, 0.1, '#d9dad6'), strip(S, s(-3.2), s(-2.95), 1.5, 2.0, 0.1, '#d9dad6'),
);

const west: RoofPart[] = grid(W, [[0.02, 0.45], [4.32, 5.02], [8.75, W.length + 0.08]]);
bay(W, 0.45, 4.32, { ground: true, ac: [undefined, undefined, 0.6] });
bay(W, 5.02, 8.75, { ground: true });
for (const [s0, s1] of [[0.35, 4.55], [4.8, 9.2]] as const) west.push({
  type: 'crystal', colour: '#cfc6b4', corners: [s0, s1].flatMap((u) => ([[0.02, 10.65], [0.02, 10.5], [1.35, 9.1], [1.35, 9.0], [1.3, 9.0]] as const).map(([t, y]) => W.at3(u, t, y))),
});

const tower: RoofPart[] = [[3.4, 3.78], [6.72, 7.1], [10.35, 10.74], [13.65, 14.08], [17.42, 17.88]].flatMap(([y0, y1]) => [strip(STAIR_S, -0.05, STAIR_S.length, y0!, y1!, 0.06, BAND), strip(STAIR_W, 0, STAIR_W.length + 0.05, y0!, y1!, 0.06, BAND)]);
tower.push(strip(T, 0, T.length, 0, 0.32, 0.05, '#97938a'));
const SLOT = wall([FRONT.w, RANGE.s], [FRONT.w, STAIR.n], [12, 9]);
tower.push({ type: 'crystal', colour: '#33434a', corners: [RANGE.s, STAIR.n].flatMap((b) => ([[6.95, 3.15], [6.95, 3.05], [6.05, 2.45], [6.05, 2.35]] as const).map(([a, y]) => { const p = ab(a, b); return [p[0], y, p[1]] as const; })) });
windowAt(SLOT, 0.45, 1.5, 0.05, 2.15, { lights: 1, glass: DIM, frame: '#5b625f' });
fine.push(strip(SLOT, 0.45, 1.5, 0.05, 1.05, 0.07, '#5b625f', 0),
  ...[0.3, 0.75, 1.2, 1.65].map((u): RoofPart => ({ type: 'crystal', colour: '#4c5d63', corners: [[6.95, 3.15], [6.95, 3.2], [6.05, 2.45], [6.05, 2.5]].flatMap(([a, y]) => [u - 0.025, u + 0.025].map((q) => { const p = ab(a!, RANGE.s + q); return [p[0], y!, p[1]] as const; })) })),
  strip(T, 2.68, 2.84, 2.5, 5.45, 0.2, '#a07d58', 0.04), strip(T, 2.66, 2.86, 4.6, 4.75, 0.22, '#c0b6a4', 0.03), strip(T, 1.35, 1.9, 4.03, 4.36, 0.32, '#3b3b39', 0.06), strip(T, 1.6, 1.65, 3.5, 4.1, 0.07, '#8b8a86', 0),
  strip(T, 0.2, 0.68, 1.4, 2.0, 0.07, '#cfd3d2', 0), strip(T, 1.5, 2.0, 1.2, 1.48, 0.07, '#cfd3d2', 0), strip(T, 7.15, 7.6, 1.65, 2.25, 0.07, '#cfd3d2', 0), strip(STAIR_S, 0.35, 0.75, 1.9, 2.5, 0.08, '#cfd3d2', 0), strip(STAIR_S, 0.82, 1.1, 2.0, 2.45, 0.08, '#cfd3d2', 0), strip(STAIR_S, 0.5, 0.8, 1.3, 1.75, 0.08, '#cfd3d2', 0));
tower.push(box(8.35, 14.2, 8.75, 14.6, 0, 1.45, '#4a4b49'), box(8.25, 14.1, 8.85, 14.7, 1.45, 0.1, '#33363a'), box(8.98, 14.75, 9.6, 14.85, 0.2, 1.75, '#27345f'), box(8.95, 14.6, 9.65, 15.0, 0, 0.2, '#a5a39b'), box(9.78, 14.45, 9.9, 14.64, 0, 1.8, PALE_YELLOW));
tower.push(box(-0.4, 10.5, 1.1, 12.3, 0.05, 1.65, '#38403c'), box(2.3, 10.25, 4.35, 12.7, 0.05, 1.95, GREEN));
fine.push(...PADS.map(([a0, b0, a1, b1]) => box(a0 - 0.08, b0 - 0.08, a1 + 0.08, b1 + 0.08, 0, 0.17, '#a3a198')), box(0.34, 12.25, 0.38, 12.33, 0.15, 1.5, '#1b2521'), box(3.3, 12.65, 3.34, 12.73, 0.15, 1.75, '#1b2521'),
  ...[0.6, 0.9, 3.6, 3.95].map((a) => box(a - 0.06, 12.29, a + 0.06, a > 2 ? 12.73 : 12.33, 1.0, 0.18, '#d3cfc8')));
const PARK_POSTS = [[-1.3, 10.5], [-1.65, 12.8], [-0.7, 13.6], [1.2, 13.6], [2.25, 14.3], [4.4, 14.4], [5.6, 12.6]] as const;

const north: RoofPart[] = [];
function arched(a: number, w: number, y0: number, y1: number, o: Lights = {}): void {
  const u = n(a), rise = 0.16 * Math.min(w, 1.6), k = 4, x0 = u - w / 2, x1 = u + w / 2, frame = '#c3c4c0', v = y0 + (y1 - y0) * (y1 - y0 > 2 ? 0.27 : 0.42);
  north.push({ ...N.solid(archOutline(u, y0, w, y1 - rise, rise, k), -0.08, 0.03, frame), glass: o.glass ?? GLASS, bands: [{ from: N.at3(u, 0.03, y0 + 0.07), to: N.at3(u, 0.03, y1 - 0.05), width: w - 0.14 }] });
  fine.push(...ringStones(N, u, w, y1 - rise, '#71473d', { deep: 0.24, out: 0.05, k, rise }), strip(N, x0 - 0.12, x1 + 0.12, y0 - 0.16, y0, 0.16, '#6b6459'),
    strip(N, x0 + 0.05, x1 - 0.05, v - 0.03, v + 0.03, 0.115, frame, 0), strip(N, x0, x0 + 0.07, y0, y1 - rise, 0.115, frame, 0), strip(N, x1 - 0.07, x1, y0, y1 - rise, 0.115, frame, 0),
    ...(y1 - y0 > 2 ? [strip(N, u - 0.03, u + 0.03, y0, o.lights === 2 ? y1 - 0.08 : v, 0.115, frame, 0)] : []));
  if (o.ac !== undefined) fine.push(strip(N, u - 0.33, u + 0.33, y0 + 0.05, y0 + 0.5, 0.55, '#c5c5bf', 0), strip(N, u - 0.27, u + 0.27, y0 + 0.1, y0 + 0.45, 0.57, '#83847f', 0.5));
}
for (const [col, a] of [10.1, 5.6, 1.5, -2.4, -11.1, -14.6].entries()) {
  arched(a, 1.3, 15.7, 16.95, { glass: col % 2 ? GLASS : BLIND });
  arched(a, 1.3, 12.4, 13.7, { glass: col === 1 ? BLIND : GLASS, ac: col === 3 ? 0.5 : undefined });
  arched(a, 1.3, 9.1, 10.4, { glass: col === 4 ? BLIND : GLASS, ac: col === 1 || col === 2 ? 0.5 : undefined });
}
arched(9.85, 2.1, 4.75, 7.0, { lights: 2 }); arched(5.7, 1.3, 4.75, 7.05); arched(1.2, 1.95, 4.75, 7.0, { lights: 2, glass: BLIND }); arched(-2.3, 1.3, 4.75, 7.05, { glass: BLIND }); arched(-11.1, 1.3, 4.75, 6.6); arched(-14.6, 1.3, 4.75, 6.6);
north.push({ type: 'wallCourse', path: [N.at(1.2, 0.035), N.at(n(-7.3), 0.035)], y: 0, height: 3.0, depth: 0.12, surface: 'brick', mortar: '#8a6251', colour: PAINT });
const D0 = n(-4.8), D1 = n(-6.4);
north.push(
  strip(N, D0, D1, 12.4, 18.95, 0.72, DUCT, 0.02), strip(N, D0 + 0.08, D1 - 0.08, 7.3, 12.4, 0.68, ZINC, 0.02),
  { type: 'crystal', colour: DUCT, corners: [D0, D1].flatMap((u) => ([[0.02, 7.3], [0.72, 7.3], [0.72, 6.5], [0.5, 6.1], [0.02, 6.0]] as const).map(([t, y]) => N.at3(u, t, y))) },
  boxes([[-6.4, -10.27], [-4.8, -10.27], [-4.8, -8.1], [-3.6, -8.0], [-3.6, -6.2], [-5.0, -6.0], [-6.4, -7.1]], 18.4, 0.75, DUCT), box(-6.0, -6.9, -4.2, -6.3, 17.7, 0.7, '#5f3a2f'),
);
fine.push(...[13.1, 13.8, 14.5, 15.2, 15.9, 16.6, 17.3, 18.0].map((y) => strip(N, D0 - 0.03, D1 + 0.03, y, y + 0.05, 0.76, '#6b3b2e', 0.02)));
fine.push(
  rod(N, n(11.0), 4.2, n(-10.2), 4.2, 0.03, '#7c7672'), rod(N, n(0.1), 3.45, n(0.1), 7.0, 0.13, '#6d3630'), rod(N, n(1.25), 3.4, n(0.1), 3.4, 0.13, '#6d3630'), rod(N, n(1.25), 0.1, n(1.25), 3.4, 0.13, '#7d4a3b'),
  strip(N, n(-1.78), n(-2.35), 3.1, 3.72, 0.1, '#8f9197'), ...[3.22, 3.38, 3.54].map((y) => strip(N, n(-1.86), n(-2.27), y, y + 0.05, 0.12, '#5a5c60')), strip(N, n(1.95), n(1.5), 3.12, 3.62, 0.09, '#9a9ca0'), strip(N, n(1.85), n(1.6), 3.3, 3.44, 0.1, '#57585c'),
  ...[12.4, 8.0, 14.6].flatMap((a) => [strip(N, n(a) - 0.16, n(a) + 0.16, 3.62, 3.86, 0.34, '#3a3937', 0.06), strip(N, n(a) - 0.02, n(a) + 0.02, 3.86, 4.2, 0.1, '#6c6a67', 0)]),
  strip(N, n(-4.55), n(-5.16), 0.95, 2.06, 0.1, '#5f5140'), strip(N, n(-4.55), n(-5.16), 1.5, 1.6, 0.11, COPPER),
  strip(N, n(3.95), n(3.6), 1.05, 1.4, 0.1, '#4c4a48'),
  strip(N, n(-9.4), n(-9.9), 13.4, 13.75, 0.08, '#d8d6cf'), ...ringStones(N, n(-5.1), 1.1, 3.25, '#7d594f', { deep: 0.24, out: 0.055, k: 5, rise: 0.16 }), ...ringStones(N, n(-7.62), 1.0, 2.55, '#7d594f', { deep: 0.24, out: 0.055, k: 5, rise: 0.16 }),
);
north.push(strip(N, n(-7.2), n(-8.0), 0.15, 2.35, 0.08, '#4b362d'), box(16.6, -9.75, 16.85, -9.5, 0, 2.0, YELLOW), box(7.7, -9.75, 7.95, -9.5, 0, 1.9, YELLOW));
fine.push(...Array.from({ length: 13 }, (_, i) => strip(N, n(-7.27), n(-7.93), 0.28 + i * 0.155, 0.34 + i * 0.155, 0.12, '#6d5a4e', 0)), ...[0.55, 1.35].map((y) => strip(N, n(1.6), n(0.9), y, y + 0.08, 0.42, YELLOW, 0.02)), strip(N, n(1.6), n(1.52), 0.55, 1.43, 0.42, YELLOW, 0.34), strip(N, n(0.98), n(0.9), 0.55, 1.43, 0.42, YELLOW, 0.34));
north.push(...ghostSign(N, { wash: '#a08f8b', worn: '#937d77', mortar: '#a99a94', pale: ['#b3a7a3', '#a99b97', '#beb3ae'], dark: '#594a4c', faint: '#7a6765', wall: ['#846760', '#7d5f58', '#8d706a'], white: '#b9b0a4' }));
[4.75, 9.0, 12.3, 15.6].forEach((y, i) => {
  windowAt(NW, 0.55, 2.65, y, y + 1.55, { lights: 2, glass: DIM, frame: '#8d8f8e' });
  north.push(strip(NW, 0.4, 2.8, y + 1.55, y + 1.85, 0.09, '#a9a49b'), strip(NW, 0.4, 2.8, y - 0.16, y, 0.12, '#a9a49b'));
  windowAt(BN, 1.1, 1.95, y + 1.9 - (i === 3 ? 0.9 : 0), y + 3.05 - (i === 3 ? 0.9 : 0), { lights: 1, glass: GLASS, frame: '#c3c4c0' });
  fine.push(strip(BN, 1.0, 2.05, y + 1.76 - (i === 3 ? 0.9 : 0), y + 1.9 - (i === 3 ? 0.9 : 0), 0.12, '#b4b1a8'));
});

const cap = (a0: number, b0: number, a1: number, b1: number, top: number, colour: string, o = 0.08): RoofPart => box(a0 - o, b0 - o, a1 + o, b1 + o, top - 0.05, 0.17, colour);
const hem = (a0: number, b0: number, a1: number, b1: number, top: number, colour: string, w = 0.25): RoofPart[] =>
  [cap(a0, b0, a1, b0 + w, top, colour), cap(a0, b1 - w, a1, b1, top, colour), cap(a0, b0 + w + 0.16, a0 + w, b1 - w - 0.16, top, colour), cap(a1 - w, b0 + w + 0.16, a1, b1 - w - 0.16, top, colour)];
const roofs: RoofPart[] = [
  cap(FRONT.e - 0.3, FRONT.n, FRONT.e, FRONT.s, FRONT.top, COPING), cap(TOWER.e + 0.17, FRONT.s - 0.3, FRONT.e - 0.4, FRONT.s, FRONT.top, COPING), cap(FRONT.step + 0.08, FRONT.n, FRONT.e - 0.4, FRONT.n + 0.3, FRONT.top, '#7d7e7a'),
  cap(FRONT.w, RANGE.s, FRONT.w + 0.4, TOWER.n - 0.09, FRONT.top, COPING, 0.05),
  cap(RANGE.w, RANGE.s - 0.3, FRONT.w - 0.1, RANGE.s, RANGE.top, DARK_COPING), cap(RANGE.w, BACK.s + 0.1, RANGE.w + 0.3, RANGE.s - 0.4, RANGE.top, DARK_COPING), cap(CORNER.e + 0.1, FRONT.n, FRONT.step - 0.1, FRONT.n + 0.3, RANGE.top, DARK_COPING),
  ...hem(TOWER.w, TOWER.n, TOWER.e, TOWER.s, TOWER.top, '#4d534e'), ...hem(STAIR.w, STAIR.n, STAIR.e - 0.05, STAIR.s, STAIR.top, '#4d534e'),
  ...hem(BACK.w, BACK.n, BACK.e, BACK.s, BACK.top, DARK_COPING), ...hem(RANGE.nw, FRONT.n, CORNER.e, CORNER.s, CORNER.top, DARK_COPING),
  box(-4.4, -9.45, -3.45, -8.6, 17.5, 3.75, '#7f594b'), box(-4.48, -9.53, -3.37, -8.52, 21.1, 0.16, '#6b6259'), box(-4.12, -9.2, -3.72, -8.8, 21.26, 0.35, '#a5a19a'),
  box(-0.3, -6.5, 1.6, -5.2, 18.05, 1.1, ZINC), box(-0.5, -3.1, 0.9, -1.95, 18.05, 1.1, ZINC), box(1.8, -3.1, 3.15, -1.95, 18.05, 1.1, ZINC), box(-8.35, -5.35, -5.75, -4.0, 18.0, 1.3, ZINC), box(-12.5, -3.4, -9.4, -1.75, 18.0, 1.55, '#c2b9bb'),
  box(-11.6, -7.75, -6.4, -6.65, 18.1, 0.8, '#d2d4d2'), box(-11.9, -6.65, -10.7, -3.4, 18.1, 0.8, '#d2d4d2'), box(-8.4, -3.85, -4.9, -3.6, 17.6, 0.45, '#8f4f3c'),
  box(-3.1, -8.4, -1.8, -7.0, 17.7, 0.75, '#c4cacc'), box(10.7, -8.75, 11.8, -7.65, 17.6, 1.3, '#8a4a3b'), box(9.4, -5.45, 10.4, -4.45, 17.7, 1.0, '#d2d4d2'),
  box(-18.6, -1.25, -6.1, -0.95, 17.0, 1.25, '#7f7a70'),
];
const FANS = [[0.2, -5.85, 19.15], [1.15, -5.85, 19.15], [0.2, -2.5, 19.15], [2.5, -2.5, 19.15], [-7.6, -4.7, 19.3], [-6.4, -4.7, 19.3], [-9.9, -2.95, 19.55], [-9.9, -2.2, 19.55]] as const;
fine.push(
  ...FANS.map(([a, b, y]): RoofPart => ({ type: 'block', outline: Array.from({ length: 10 }, (_, i): LocalXZ => ab(a + 0.36 * Math.cos((i * Math.PI) / 5), b + 0.36 * Math.sin((i * Math.PI) / 5))), y: y - 0.05, height: 0.11, colour: '#3a3c3d' })),
  ...([[-8.9, -3.6, -4.2, -3.2], [-4.6, -3.2, -4.2, -0.7], [-4.2, -1.1, 1.2, -0.7], [-18, -5.4, -13, -5.0], [-15.1, -5.0, -14.7, -1.4], [1.2, -1.1, 1.6, 6.4], [1.6, 6.0, 9.0, 6.4]] as const).map(([a0, b0, a1, b1]) => box(a0, b0, a1, b1, 17.72, 0.13, '#a39d8c')),
  ...([[11.5, -7.6, 11.6, -2.3], [3.4, -2.4, 11.6, -2.3], [-2.9, -2.6, 3.4, -2.5], [-2.9, -5.6, -2.8, -2.5], [1.6, -6.2, 3.4, -6.1], [1.6, -5.4, 3.4, -5.3]] as const).map(([a0, b0, a1, b1]) => box(a0, b0, a1, b1, 17.95, 0.1, '#5f6361')),
  ...([[7.9, -2.0], [10.4, 0], [12.2, -5.6], [-4.3, 0], [5, 4], [-10, 4.5], [-16, 3]] as const).map(([a, b], i) => box(a - 0.15, b - 0.15, a + 0.15, b + 0.15, 17.7, 0.45, i === 3 ? '#dcdcd8' : '#77776f')),
);
function rail(points: readonly AB[], y: number): void {
  points.slice(1).forEach(([a1, b1], i) => {
    const [a0, b0] = points[i]!, len = Math.hypot(a1 - a0, b1 - b0), k = Math.max(1, Math.round(len / 1.6)), r = 0.03;
    for (const h of [0.55, 1.05]) fine.push(box(Math.min(a0, a1) - r, Math.min(b0, b1) - r, Math.max(a0, a1) + r, Math.max(b0, b1) + r, y + h - 0.06, 0.06, '#8b8f8d'));
    for (let j = 0; j <= k; j++) { const a = a0 + ((a1 - a0) * j) / k, b = b0 + ((b1 - b0) * j) / k; fine.push(box(a - r, b - r, a + r, b + r, y, 1.05, '#8b8f8d')); }
  });
}
rail([[TOWER.w + 0.15, TOWER.n + 0.2], [TOWER.e - 0.2, TOWER.n + 0.2], [TOWER.e - 0.2, TOWER.s - 0.35], [TOWER.w + 0.15, TOWER.s - 0.35], [TOWER.w + 0.15, TOWER.n + 0.2]], TOWER.top + 0.1);
rail([[STAIR.w + 0.2, STAIR.n + 0.1], [STAIR.w + 0.2, STAIR.s - 0.2], [STAIR.e - 0.1, STAIR.s - 0.2]], STAIR.top + 0.1);
rail([[-12.3, -9.15], [-7.0, -9.15]], RANGE.top + 0.1); rail([[2.0, -9.15], [10.3, -9.15]], RANGE.top + 0.1); rail([[10.9, -9.15], [14.8, -9.15]], FRONT.top + 0.1);

const at = (a: number, b: number): LocalXZ => ab(a, b);
export default {
  osm: 'w23436871',
  name: '254-256 McCaul Street',
  wall: BRICK,
  roof: '#6f6f66',
  trim: STONE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  wallColours: [
    { parts: [at(-5, 8.3), at(-21.45, 4)], colour: RANGE_BRICK, minLength: 0.3 },
    { parts: [at(7.5, 12)], colour: STAIR_BRICK, minLength: 0.3 },
    { parts: [at(13, -9.4), at(0, -9.4), at(-15, -8)], colour: NORTH_BRICK, minLength: 0.3 },
  ],
  doors: [
    { wall: ab(PORTAL.in, (PORTAL.n + PORTAL.s) / 2), width: 1.3, height: 1.8, shape: 'rect' },
    { wall: ab(SHOP_DOOR.in, (SHOP_DOOR.n + SHOP_DOOR.s) / 2), width: 1.3, height: 1.8, shape: 'rect' },
  ],
  roofParts: [
    ...front, ...south, ...west, ...tower, ...north, ...roofs,
    ...Object.entries(panes).map(([colour, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: 0.075, deep: 0.065, out: 0.02, colour })),
    ...[...POSTS, ...PARK_POSTS].map(([a, b]) => post(a, b)),
    ...nearOnly(fine),
  ],
} satisfies BuildingProfile;
