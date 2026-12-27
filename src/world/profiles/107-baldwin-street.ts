import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, CONCRETE, GLASS, houseKit, IRON, LINING, letters, nearOnly, painted, range, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { rod } from './kit/baldwin-south-east.ts';
import { starryNight, waveWall, type Hole } from './kit/baldwin-south-east-mural.ts';
import { H107 as T, ROOF_105, SO_107 } from './kit/baldwin-south-east-plan.ts';
import { coat, dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const CREAM = '#b9b19c', SEAM = '#9d957f', TILES = '#4c544a', LINE = '#363d35', RED = '#a62f2b', DOOR = '#8c3a34', TAN = '#a88a5e', SIDING = '#bfc1bc', SKY = '#7d9bc4';
const K = houseKit(SO_107, { brick: CREAM, mortar: SEAM, frame: WHITE, sill: '#b5ad99', surface: 'painted-brick', shade: '#7c7464' }), { on, sash, hull, slab, front, back, east } = K, { a0, a1, b0, b1, ridge, corner: C, wing: W, shed: S } = T;
const wall = front(a0, a1, b1), huron = east(a1, b0, b1), late = east(W.a1, W.b, b0), lean = east(W.a1, S.b, W.b);

const face = (): RoofPart[] => {
  const up = [[-27.22, -26.26], [-25.0, -24.03], [-23.03, -22.06]] as const;
  for (const [p, q] of up) sash(p > -23.5 ? front(a0, a1, b1 + 0.04) : wall, p, q, 4.82, 6.6, { rail: 0.5 });
  sash(wall, -25.4, -22.72, 0.86, 2.7, { rail: 0, sill: '#8d6c52', lights: 2, frame: '#c3bda9' }); sash(wall, -24.05, -23.2, 0.12, 0.5, { rail: 0, sill: false, lights: 2 });
  return [
    ...up.flatMap(([p, q]) => crown(wall, p - 0.05, q + 0.05, 6.6, 0.12, '#c4c3bc', '#aba28c', { shade: '#7c7464' })), on(wall, -27.5, -26.02, 0.3, 3.3, 0.05, DOOR), ...[[-27.4, -26.8], [-26.74, -26.12]].flatMap(([p, q]) => [on(wall, p!, q!, 0.36, 2.5, 0.08, '#7a2f2b'), on(wall, p! + 0.13, q! - 0.13, 1.0, 2.36, 0.09, GLASS), ...nearOnly([on(wall, p! + 0.1, q! - 0.1, 0.45, 0.86, 0.095, '#69302a')])]), on(wall, -27.38, -26.14, 2.64, 3.18, 0.07, GLASS),
    slab(-27.55, b1, -25.98, b1 + 0.45, 0, 0.17, CONCRETE), slab(-27.55, b1, -25.98, b1 + 0.2, 0.17, 0.32, '#8d877c'), ...nearOnly([hull('#8d5c47', ...[b1 - 0.02, b1 + 0.03].flatMap((b): P3[] => [[-26.0, b, 0.02], [-25.5, b, 0.02], [-25.5, b, 0.62], [-26.0, b, 0.75]])), ...letters(wall.F, wall.s(-25.72), 1.25, 0.2, 'OZE', '#3a3836', 0.06, 0.42), ...letters(wall.F, wall.s(-25.72), 1.62, 0.15, 'KVO', '#4a4744', 0.06, 0.4)]),
    ...nearOnly(painted(wall.F, ([[-26.0, 6.2, 0.2, 0.1], [-25.7, 5.6, 0.16, 0.22], [-25.6, 5.1, 0.12, 0.12], [-23.7, 5.9, 0.12, 0.25], [-23.55, 5.2, 0.2, 0.09], [-21.75, 5.6, 0.12, 0.3], [-27.9, 5.0, 0.1, 0.2], [-24.6, 4.5, 0.24, 0.07], [-23.4, 7.1, 0.16, 0.1]] as const).map(([a, y, w, h]) => { const s = wall.s(a); return [[s - w, y], [s - w * 0.2, y - h], [s + w, y - h * 0.3], [s + w * 0.5, y + h]]; }), '#8d5b48', 0.045)),
    coat(K, [a0, b1], [-22.5, b1], 0, 0.5, '#7d6a5c', '#5f5147', 'painted-brick', 0.03),
  ];
};
const shop = (): RoofPart[] => {
  const f = C.floor, inner = front(C.a, a1, C.b), cheek = east(C.a, C.b, b1), g = b1 + 0.3, h = a1 + 0.28, y0 = 2.84, y1 = 3.58, e = 4.75, F = front(-25.5, h, g), E = east(h, e, g);
  sash(cheek, 5.85, 6.85, 0.9, 2.62, { rail: 0, sill: false, frame: '#c3bda9' }); sash(huron, 4.85, 5.58, 0.85, 2.62, { rail: 0, sill: '#b5ad99' });
  return [
    slab(C.a - 0.02, C.b - 0.02, a1 + 0.02, b1 + 0.05, 0, f - 0.04, '#77665a'), slab(C.a - 0.02, C.b - 0.02, a1 + 0.04, b1 + 0.07, f - 0.04, f, '#8d877c'), ...K.flight(C.a + 0.02, a1 + 0.02, b1 + 0.07, f, 4, 0.27, '#8b8379'), slab(a1 - 0.22, b1 - 0.2, a1 - 0.04, b1 - 0.02, f, 2.84, '#c3c2ba'), slab(C.a, C.b, a1, b1, 2.76, 2.8, LINING),
    ...K.door(inner, -22.4, -21.55, f, 2.7, { frame: '#6d7f8c', leaf: '#34383b', panes: [[0.12, 0.35, 0.88, 0.94]], knob: 'l' }), ...nearOnly(range(6).map((i) => on(huron, 4.92 + i * 0.118, 4.94 + i * 0.118, 0.87, 2.6, 0.09, '#cfcec7'))), rod(K, -22.48, b1 + 1.02, -22.44, b1 + 1.06, 0, 0.95, IRON), hull(IRON, ...[-22.48, -22.44].flatMap((a): P3[] => [[a, b1 + 0.1, f + 0.9], [a, b1 + 1.06, 0.95], [a, b1 + 0.1, f + 0.94], [a, b1 + 1.06, 0.99]])),
    slab(-25.85, b1, h + 0.12, g + 0.12, 3.92, 4.06, TAN), slab(-25.8, b1, h + 0.02, g + 0.02, 3.76, 3.92, '#947749'), slab(a1, e - 0.1, h + 0.12, b1, 3.92, 4.06, TAN), slab(a1, e - 0.05, h + 0.02, b1, 3.76, 3.92, '#947749'),
    slab(-25.5, b1, h, g, y0, y1, RED), slab(a1, e, h, b1, y0, y1, RED), ...[y0 - 0.03, y1 - 0.02].flatMap((y) => [slab(-25.53, b1, h + 0.03, g + 0.03, y, y + 0.05, '#c9c8c1'), slab(a1, e - 0.03, h + 0.03, b1, y, y + 0.05, '#c9c8c1')]),
    ...letters(F.F, F.s(-23.9), 3.12, 0.34, 'HARROW PAINT', '#d9d6cc', 0.07, 2.6), ...letters(F.F, F.s(-24.3), 2.92, 0.12, 'COLOUR AND BRUSHES', '#cfa94a', 0.07, 1.6), ...letters(E.F, E.s(6.15), 3.12, 0.32, 'HARROW', '#d9d6cc', 0.07, 1.5), ...houseNumber(wall.F, wall.s(-21.62), 4.2, 0.2, '107', '#3a3836', 0.06),
  ];
};
const roofs = (): RoofPart[] => {
  const o = 0.32, m = (ridge.y - T.eave) / (ridge.a - a0), hi = b1 + 0.36, lo = b0 - 0.3, out = a1 + o, foot = T.eave - m * o, R = ROOF_105, at = ridge.a - (ridge.y - R.ridge[1]) / m + 0.12, w0 = W.a0 - 0.18, w1 = W.a1 + 0.22, v = (a: number): number => W.ridge.y - ((W.ridge.y - W.eave) / (W.ridge.a - W.a0)) * Math.abs(a - W.ridge.a), rise = (a: number): number => ridge.y - 0.1 - m * Math.abs(a - ridge.a);
  const pane = (g: number, t: number): P3[] => ([[-23.4 + g, 4.6 + g], [-22.75 - g, 4.6 + g], [-22.75 - g, 5.5 - g], [-23.4 + g, 5.5 - g]] as const).map(([a, b]): P3 => [a, b, ridge.y - m * (a - ridge.a) + t]);
  const end = (b: number, k: number, colour: string): RoofPart => hull(colour, ...[b, b - k * 0.18].flatMap((c): P3[] => [[a0, c, 6.9], [a1, c, 6.9], [a0, c, rise(a0)], [a1, c, rise(a1)], [ridge.a, c, ridge.y - 0.1]]));
  return [
    ...K.slope([[a0, hi, T.eave], [ridge.a, hi, ridge.y], [ridge.a, lo, ridge.y], [a0, lo, T.eave]], TILES, LINE, 0.15), ...K.slope([[out, hi, foot], [ridge.a, hi, ridge.y], [ridge.a, lo, ridge.y], [out, lo, foot]], TILES, LINE, 0.15), end(b1 - 0.02, 1, CREAM), end(b0 + 0.01, -1, SIDING),
    ...K.rows([a0, b1], [a1, b1], 6.95, ridge.y - 0.35, 12, (y) => { const h = (ridge.y - 0.14 - y) / m; return [Math.max(a0, ridge.a - h), Math.min(a1, ridge.a + h)]; }), ...K.barge(a0, out + 0.04, T.eave - 0.02, [ridge.a, ridge.y + 0.02], hi + 0.04, WHITE, 0.26), ...K.barge(a0, out + 0.04, T.eave - 0.02, [ridge.a, ridge.y + 0.02], lo, WHITE, 0.24),
    slab(a1, lo, out - 0.02, hi, foot - 0.16, foot - 0.08, WHITE), hull(WHITE, ...[lo, hi].flatMap((b): P3[] => [[out, b, foot - 0.14], [out + 0.09, b, foot - 0.12], [out + 0.11, b, foot + 0.01], [out, b, foot + 0.01]])),
    ...([R.front, R.back] as const).map(([b, y]) => hull(TILES, [a0 - 0.02, b, y], [a0 - 0.02, R.ridge[0], R.ridge[1]], [at, R.ridge[0], R.ridge[1]], [a0 - 0.02, R.ridge[0], y - 0.1], [a0 + 0.1, b, y])),
    hull(WHITE, ...pane(0, 0.1), ...pane(0, -0.05)), hull(GLASS, ...pane(0.07, 0.12), ...pane(0.07, 0.02)), ...K.stack(a1 - 0.42, 3.5, 0.72, 0.95, 6.9, 9.55, '#8a4a37', '#a37b68', '#9aa9b8', 1),
    ...nearOnly(painted(east(a1 - 0.06, 3.02, 3.98).F, [[[0, 7.0], [0.95, 7.0], [0.95, 7.6], [0.5, 7.9], [0, 7.5]], [[0, 8.6], [0.4, 8.5], [0.95, 8.9], [0.95, 9.3], [0, 9.3]], [[0.6, 7.9], [0.95, 7.7], [0.95, 8.6], [0.7, 8.5]]], '#8ea7c6', 0.02)),
    ...K.slope([[w1, W.b - 0.2, v(w1)], [W.ridge.a, W.b - 0.2, W.ridge.y], [W.ridge.a, b0, W.ridge.y], [w1, b0, v(w1)]], TILES, LINE, 0.13), ...K.slope([[w0, W.b - 0.2, v(w0)], [W.ridge.a, W.b - 0.2, W.ridge.y], [W.ridge.a, b0, W.ridge.y], [w0, b0, v(w0)]], TILES, LINE, 0.13), hull(SIDING, ...[W.b, W.b + 0.18].flatMap((b): P3[] => [[W.a0, b, 6.3], [W.a1, b, 6.3], [W.a0, b, v(W.a0) - 0.12], [W.a1, b, v(W.a1) - 0.12], [W.ridge.a, b, W.ridge.y - 0.12]])),
    hull(WHITE, ...[W.b - 0.25, W.b - 0.2].flatMap((b): P3[] => [[W.ridge.a, b, W.ridge.y + 0.01], [w1, b, v(w1) + 0.01], [W.ridge.a, b, W.ridge.y - 0.2], [w1, b, v(w1) - 0.18]])), hull(WHITE, ...[W.b - 0.25, W.b - 0.2].flatMap((b): P3[] => [[W.ridge.a, b, W.ridge.y + 0.01], [w0, b, v(w0) + 0.01], [W.ridge.a, b, W.ridge.y - 0.2], [w0, b, v(w0) - 0.18]])), hull(WHITE, ...[W.b, b0].flatMap((b): P3[] => [[w1, b, v(w1) - 0.12], [w1 + 0.1, b, v(w1) - 0.1], [w1 + 0.11, b, v(w1)], [w1, b, v(w1)]])),
    ...K.slope([[W.a0, W.b, S.high], [W.a1 + 0.12, W.b, S.high], [W.a1 + 0.12, S.b - 0.25, S.low], [W.a0, S.b - 0.25, S.low]], '#5a6054', LINE, 0.12), hull(CREAM, ...[W.a1, W.a1 - 0.15].flatMap((a): P3[] => [[a, W.b, 2.8], [a, S.b, 2.8], [a, S.b, S.low - 0.06], [a, W.b, S.high - 0.13]])), hull('#8c4a3f', ...[W.a1 + 0.02, W.a1 + 0.13].flatMap((a): P3[] => [[a, W.b, S.high - 0.16], [a, S.b - 0.25, S.low - 0.16], [a, W.b, S.high - 0.02], [a, S.b - 0.25, S.low - 0.02]])),
  ];
};
const flank = (): RoofPart[] => {
  const s = (b: number): number => huron.s(b), F = huron.F, up = [[1.45, 2.4], [-2.6, -1.65]] as const, holes: Hole[] = [...up.map(([p, q]): Hole => [s(q) - 0.12, 4.55, s(p) + 0.12, 6.75]), [s(-0.5) - 0.1, 0.85, s(-1.35) + 0.1, 2.75], [s(3.05), 1.0, s(3.0), 1.02]];
  for (const [p, q] of up) sash(huron, p, q, 4.72, 6.6); sash(huron, -1.35, -0.5, 1.0, 2.65, { frame: '#3d5a86', sill: '#4a689a' });
  for (const [p, q] of [[-5.95, -5.05], [-8.45, -7.55]] as const) sash(late, p, q, 4.4, 6.05); sash(late, -5.95, -4.75, 1.65, 3.5, { frame: '#5f86ad', sill: '#5f86ad', lights: 2 }); sash(late, -7.4, -6.6, 0.1, 0.5, { rail: 0, lights: 2, sill: false });
  const t = (b: number): number => late.s(b), wet: Hole[] = [[t(-4.75) - 0.08, 1.5, t(-5.95) + 0.08, 3.6], [t(-6.6) - 0.05, 0, t(-7.4) + 0.05, 0.55], ...([[-5.05, -5.95], [-7.55, -8.45]] as const).map(([q, p]): Hole => [t(q) - 0.1, 4.25, t(p) + 0.1, 6.2])], shield = [[0.55, 5.55], [1.5, 5.42], [2.45, 5.55], [2.52, 6.25], [2.4, 6.55], [0.6, 6.55], [0.48, 6.25]] as [number, number][];
  return [
    coat(K, [a1, 4.7], [a1, b0], 0.3, 6.9, SKY, '#6b88b0', 'painted-brick', 0.012), coat(K, [a1, b1], [a1, 4.7], 4.05, 6.9, SKY, '#6b88b0', 'painted-brick', 0.012), coat(K, [a1, 5.65], [a1, b0], 0, 0.32, '#6f6a62', '#55514b', 'painted-brick', 0.02), ...starryNight(F, b1 - b0, 6.88, holes),
    ...painted(F, [shield], '#2c3f7a', 0.075), ...letters(F, 1.5, 5.95, 0.34, 'HARROW', '#d3d6da', 0.09, 1.7), ...letters(F, 1.5, 5.62, 0.22, 'PAINT', '#d3d6da', 0.09, 1.2), ...letters(F, 1.75, 4.95, 0.17, 'EVERY COLOUR OF THE NIGHT', '#3a4a66', 0.085, 2.9),
    ...K.pipe(huron, 0.55, 0.2, 6.6, '#7f93ad'), ...nearOnly([on(huron, 0.3, 0.72, 1.35, 1.85, 0.16, '#8f9698'), on(huron, -0.5, -0.1, 1.1, 1.6, 0.1, '#33508f'), on(huron, 1.6, 2.2, 0.9, 1.9, 0.07, '#a9b4c4'), on(huron, 1.64, 2.16, 1.65, 1.86, 0.075, '#3a5a9c')]),
    coat(K, [W.a1, b0], [W.a1, W.b], 0, 6.4, '#b5ac84', '#99916f', 'painted-brick', 0.012), ...waveWall(late.F, 0.02, b0 - W.b, () => 6.3, wet, 0), coat(K, [W.a1, W.b], [W.a1, S.b], 0, 2.82, '#b5ac84', '#99916f', 'painted-brick', 0.012), ...waveWall(lean.F, 0.02, W.b - S.b - 0.02, (u) => S.high - 0.2 - (u / (W.b - S.b)) * (S.high - S.low), [], 4.9),
    ...nearOnly([on(lean, -10.85, -9.15, 2.0, 3.15, 0.07, RED), ...letters(lean.F, lean.s(-10), 2.72, 0.26, 'HARROW', '#d9d6cc', 0.1, 1.4), ...letters(lean.F, lean.s(-10), 2.3, 0.22, 'PAINT', '#d9d6cc', 0.1, 1.2), on(lean, -9.95, -9.35, 1.0, 1.85, 0.07, '#b9bec2'), on(lean, -9.95, -9.35, 1.7, 1.85, 0.075, '#3a5a9c')]), ...K.pipe(late, W.b + 0.12, 0.2, 6.3, WHITE, 0.2), ...houseNumber(lean.F, lean.s(-11.15), 2.35, 0.18, '107', '#33302e', 0.06),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(W.a0, W.a1, W.b), Q = back(W.a0, W.a1, S.b), quiet = { rail: 0.5, sill: false as const };
  sash(N, -24.0, -23.4, 5.2, 6.4, quiet); sash(Q, -26.9, -25.9, 1.1, 2.1, { rail: 0, sill: false, lights: 2 });
  return [coat(K, [W.a1, W.b], [W.a0, W.b], S.high - 0.1, 6.35, SIDING, '#9da09b', 'siding', 0.012), coat(K, [W.a1, S.b], [W.a0, S.b], 0, 2.82, SIDING, '#9da09b', 'siding', 0.012), ...K.door(Q, -24.4, -23.5, 0.02, 2.05, { frame: WHITE, leaf: '#8d8f8c' }), coat(K, [W.a0, W.b], [W.a0, b0], 0, 6.35, SIDING, '#9da09b', 'siding', 0.012)];
};
const yard = (): RoofPart[] => [
  slab(-27.9, b1 + 0.02, a1 + 0.1, 9.3, 0, 0.07, '#6a6965'), slab(a1 + 0.02, -3.6, -18.9, 7.0, 0, 0.06, '#66655f'), slab(-23.3, 9.0, -21.6, 9.18, 0, 0.24, CONCRETE), hull('#93908a', ...[0, 0.22].flatMap((y): P3[] => [[-21.4, 9.0, y], [-21.4, 9.18, y], [-20.0, 7.9, y], [-19.85, 8.03, y]])), ...dustbin(K, -27.6, 8.35, '#1f2224'), ...dustbin(K, -26.9, 8.3, '#26364a'), ...dustbin(K, -25.6, 8.1, '#2f5135'),
  ...nearOnly([slab(W.a1 + 0.1, -7.0, W.a1 + 0.85, -6.3, 0.05, 0.8, '#8b8e8d'), bar(late.F, late.s(-6.35), late.s(-6.95), 0.12, 0.72, 0.87, '#5f6263', 0.85), slab(a1 + 0.1, 0.8, a1 + 0.5, 1.7, 0.06, 0.5, '#4c4a47')]),
];

export default {
  osm: SO_107.osm, name: '107 Baldwin Street',
  style: 'blank', wall: CREAM, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-26.77, b1), width: 1.2, height: 2.9, shape: 'rect' }, { wall: K.ab(-21.98, C.b), width: 0.8, height: 2.0, shape: 'rect' }],
  roofParts: [...face(), ...shop(), ...roofs(), ...flank(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
