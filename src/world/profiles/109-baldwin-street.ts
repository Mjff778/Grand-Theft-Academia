import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, gable, mainRoof, type Slopes } from './kit/baldwin-north-gables.ts';
import { disc, GLASS, houseKit, IRON, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { coat, dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { FRONT_109 as FR, PAIR_D as D, SO_109 } from './kit/baldwin-south-plan.ts';

const BRICK = '#6b4a3f', MORTAR = '#9d8d80', FRONT = '#874e39', JOINT = '#a37f6b', BOARDS = '#c6c8c5', RIB = '#9b9d9b', TILES = '#41474a', LINE = '#2b2f32', GREEN = '#2d5a4c', MOSS = '#6b7267', PAVER = '#7d5b50', K = houseKit(SO_109, { brick: BRICK, mortar: MORTAR, frame: '#2d2a29', sill: false, shade: '#2b2523' });
const { on, sash, hull, slab, front, back, west } = K, { party, a0, b0, b1, eave, ridge, gable109: G } = D, wall = front(a0, party, b1), low = front(a0, 1.2, FR.b), huron = west(a0, b0, b1), door = front(1.2, 2.65, FR.recess);
const main: Slopes = { front: [b1 + 0.34, eave + 0.03], back: [b0 - 0.25, 6.2], ridge: [ridge.b, ridge.y] };
const grooves = (p: number, q: number, y0: number, top: (a: number) => number): RoofPart[] => nearOnly(painted(wall.F, range(Math.floor((q - p) / 0.24)).map((i) => { const a = p + 0.12 + i * 0.24, s = wall.s(a); return stroke([s, y0, s, Math.max(y0 + 0.05, top(a)), 0.018, 0.018]); }), RIB, 0.05));

const face = (): RoofPart[] => {
  sash(wall, -1.64, -0.8, 4.42, 5.83, { rail: 0.42 }); sash(wall, 1.5, 2.33, 4.42, 5.82, { rail: 0.36 }); for (const a of [-2.0, -0.4]) sash(low, a, a + 0.84, 1.38, 2.82, { rail: 0.42 });
  const F = FR, t = F.top;
  return [
    coat(K, [a0, b1], [party, b1], 3.55, eave - 0.05, BOARDS, RIB, 'siding', 0.02), on(wall, a0, party, 3.6, eave - 0.05, 0.02, BOARDS), ...grooves(a0, -1.7, 3.7, () => eave - 0.1), ...grooves(-1.7, -0.74, 5.9, () => eave - 0.1), ...grooves(-0.74, 1.44, 3.7, () => eave - 0.1), ...grooves(1.44, 2.4, 5.9, () => eave - 0.1), ...grooves(2.4, party, 3.7, () => eave - 0.1), on(wall, 1.44, 2.4, 3.95, 4.4, 0.05, '#b5b7b5'), ...nearOnly([on(wall, 0.35, 0.55, 5.98, 6.14, 0.1, '#6d6f6e')]),
    K.course([[a0, b1], [a0, F.b], [1.2, F.b], [1.2, F.recess]], 0, 3.14, 0.02, FRONT, 'brick', JOINT), K.course([[2.65, F.recess], [2.65, F.b], [F.a1, F.b]], 0, 3.14, 0.02, FRONT, 'brick', JOINT), slab(a0 - 0.05, b1, F.a1 + 0.04, F.b + 0.05, 3.12, t + 0.02, BOARDS), slab(a0 - 0.1, b1, F.a1 + 0.08, F.b + 0.1, t, t + 0.1, '#b9bbb8'), hull('#8e918f', ...[a0 - 0.08, F.a1 + 0.06].flatMap((a): P3[] => [[a, F.b + 0.08, t + 0.08], [a, b1, t + 0.08], [a, b1, t + 0.24]])),
    on(low, -2.02, 0.46, 2.84, 3.13, 0.04, BOARDS), on(low, -2.12, 0.56, 1.24, 1.37, 0.1, '#6f3d2d'), ...nearOnly(range(26).map((i) => slab(a0 + 0.1 + i * 0.25, F.b, a0 + 0.13 + i * 0.25, F.b + 0.07, 3.14, t, RIB))), ...houseNumber(low.F, low.s(0.86), 1.72, 0.17, '109', '#2b2c2e', 0.05),
    slab(1.2, F.recess, 2.65, F.b + 0.04, 0, 0.14, '#9c998f'), on(door, 1.22, 2.63, 0.14, 3.12, 0.05, GREEN), on(door, 1.4, 2.26, 2.44, 3.04, 0.06, GLASS), on(door, 1.4, 2.26, 0.16, 2.38, 0.07, '#6d4126'), ...nearOnly([...([[0.06, 0.1], [0.5, 0.1], [0.06, 1.02], [0.5, 1.02]] as const).map(([u, v]) => on(door, 1.4 + u, 1.4 + u + 0.3, 0.2 + v, 0.2 + v + 0.8, 0.085, '#5a3520')), on(door, 2.34, 2.56, 0.9, 3.04, 0.055, '#264d41'), door.F.solid(disc(door.s(1.48), 1.2, 0.04, 6), 0.06, 0.15, '#a08a52')]), slab(2.6, F.b - 0.05, 2.65, F.b + 0.02, 0.14, 3.12, WHITE),
    ...K.pipe(front(2.65, F.a1, F.b), 2.98, 0.1, 3.2, '#3c2b26'),
  ];
};
const roofs = (): RoofPart[] => {
  const g = { ...G, half: G.half + 0.12, foot: G.foot - 0.25 }, m = (g.y - g.foot) / g.half;
  return [
    ...mainRoof(K, a0 - 0.18, party, main, TILES, LINE), ...endWall(K, a0, -1, b0, b1, eave - 0.15, main), ...gable(K, g, b1, eave - 0.12, [a0, party], main, TILES, LINE, 0.36, 0.14), hull(BOARDS, ...[b1 + 0.04, b1 - 0.05].flatMap((b): P3[] => [[g.a - g.half + 0.1, b, eave - 0.1], [g.a + g.half - 0.1, b, eave - 0.1], [g.a, b, g.y - 0.16]])), ...grooves(g.a - g.half + 0.1, g.a + g.half - 0.1, eave - 0.1, (a) => g.y - 0.25 - m * Math.abs(a - g.a)),
    ...K.barge(g.a - g.half - 0.02, g.a + g.half + 0.02, g.foot - 0.02, [g.a, g.y + 0.01], b1 + 0.41, WHITE, 0.32, 0.05), K.gutter(a0 - 0.18, g.a - g.half, b1 + 0.34, eave + 0.05, WHITE), K.gutter(g.a + g.half, party, b1 + 0.34, eave + 0.05, WHITE), slab(a0 - 0.15, b1, g.a - g.half + 0.1, b1 + 0.33, eave - 0.18, eave - 0.06, WHITE), slab(g.a + g.half - 0.1, b1, party, b1 + 0.33, eave - 0.18, eave - 0.06, WHITE),
    ...([main.front, main.back] as const).map(([b, y]) => hull(WHITE, ...[a0 - 0.2, a0 - 0.14].flatMap((a): P3[] => [[a, b, y + 0.02], [a, ridge.b, ridge.y + 0.02], [a, b, y - 0.24], [a, ridge.b, ridge.y - 0.26]]))), ...K.stack(-0.4, b0 - 0.3, 0.55, 0.55, 0, 7.5, '#7d4a38', JOINT, '#6d4031', 1),
  ];
};
const flank = (): RoofPart[] => {
  const pale = { frame: '#c3c2b6', sill: '#a99f90' }, S = huron, cond = (b: number, y: number): RoofPart[] => nearOnly([on(S, b - 0.27, b + 0.27, y, y + 0.36, 0.3, '#bfc0bb'), ...range(4).map((i) => on(S, b - 0.22, b + 0.22, y + 0.06 + i * 0.07, y + 0.08 + i * 0.07, 0.31, '#77797a'))]), n = 11, w = (b1 + 0.35 - b0 + 0.1) / n;
  sash(S, -2.0, -1.28, 7.36, 8.12, { ...pale, rail: 0 }); sash(S, -3.98, -3.12, 4.62, 5.6, { ...pale, rail: 0.45 }); sash(S, -4.6, -3.7, 1.55, 2.95, { ...pale, rail: 0.45 }); sash(S, -2.05, -1.1, 1.55, 2.95, { ...pale, rail: 0.45 });
  return [
    ...cond(-1.64, 7.36), ...cond(-3.55, 4.62), ...range(n).flatMap((i): RoofPart[] => { const p = b0 - 0.1 + i * w, c = i % 2 ? '#2f3133' : '#b3aa86', q = p + w, prof = [[0, 3.62], [0.5, 3.5], [0.92, 3.2], [1.02, 2.98]] as const; return [...prof.slice(1).map(([d, y], j) => { const [d0, y0] = prof[j]!; return hull(c, ...[p, q].flatMap((b): P3[] => [[a0 - d0, b, y0], [a0 - d, b, y], [a0 - d0, b, y0 - 0.03], [a0 - d, b, y - 0.03]])); })]; }),
    slab(a0 - 1.02, b0 - 0.1, a0 - 0.98, b1 + 0.25, 2.86, 3.0, '#cfcab0'), ...[b0 + 0.1, -1.5, b1 + 0.1].map((b) => slab(a0 - 0.99, b - 0.03, a0 - 0.93, b + 0.03, 0, 2.95, '#c3bfae')), ...K.pipe(S, b0 + 0.35, 0.1, 6.2, WHITE, 0.25), ...K.pipe(S, b0 + 0.16, 0.1, 6.0, WHITE), ...nearOnly([on(S, 0.15, 0.4, 5.9, 6.02, 0.05, '#b9bab6'), on(S, -5.2, -4.95, 1.6, 2.3, 0.12, '#8f9496')]),
  ];
};
const rear = (): RoofPart[] => {
  const P = west(-1.1, -12.2, b0), g0 = -22.3, g1 = -13.9, S = west(-3.3, g0, g1), N = front(-3.3, 0.4, g1), roof: P3[] = [[-1.15, -12.35, 2.92], [-1.15, b0, 2.92], [2.95, b0, 4.35], [2.95, -12.35, 4.35]], pale = { frame: '#3a3d3f', sill: false as const }, B = back(-3.3, 2.85, g0);
  sash(P, -8.2, -6.6, 1.3, 2.35, { ...pale, rail: 0, lights: 2 }); sash(P, -10.6, -9.6, 1.3, 2.35, pale); sash(back(a0, party, b0), 0.6, 1.8, 4.6, 5.9, { frame: WHITE, rail: 0, lights: 2 });
  const F = S.F, loop = (c: number, y: number, r: number, h: number, w: number): Pt[][] => range(9).map((i) => { const t = (i * Math.PI * 2) / 9, u = ((i + 1.15) * Math.PI * 2) / 9; return stroke([c + r * Math.cos(t), y + h * Math.sin(t), c + r * Math.cos(u), y + h * Math.sin(u), w, w]); }), s = (b: number): number => S.s(b);
  const scrawl = (c: number, y: number, k: number, n = 0): Pt[][] => range(6).map((i) => { const h = (j: number): number => 0.25 + 0.36 * Math.sin((j + n * 3) * 2.4) + 0.04 * n, w = (j: number): number => -0.55 + j * 0.2 + 0.07 * Math.sin(j * 1.7 + n); return stroke([c + w(i) * k, y + h(i) * k, c + w(i + 1) * k, y + h(i + 1) * k, 0.055, 0.035]); });
  return [
    ...K.slope(roof, MOSS, '#4d544a', 0.12), slab(-1.05, -12.2, 2.95, -5.5, 2.8, 2.92, '#8b8c88'), coat(K, [2.95, b0], [2.95, -12.2], 2.9, 4.3, '#b4b6b4', RIB, 'siding', 0.02), coat(K, [-1.1, -12.2], [-1.1, b0], 0, 2.8, '#9b9c97', '#7a7b77', 'siding', 0.03), ...K.door(P, -11.9, -11.0, 0.12, 2.3, { frame: '#c3c2b6', leaf: '#3b2f2a', panes: [[0.2, 0.45, 0.8, 0.9]] }),
    slab(-3.8, -12.3, -1.0, b0 + 0.02, 2.74, 2.92, '#55463d'), slab(-3.84, -12.34, -3.78, b0 + 0.02, 2.7, 2.94, '#c1bfb4'), ...[-12.0, -9.9, b0 - 0.15].map((b) => slab(-3.7, b - 0.05, -3.6, b + 0.05, 0, 2.75, '#c1bfb4')), K.block4(-3.72, -10.0, -3.48, b0 - 0.05, 0.1, 1.16, '#7b4638', 'brick', JOINT), slab(-3.75, -10.02, -3.45, b0 - 0.03, 1.12, 1.2, '#8a5544'), slab(-3.7, -12.2, -1.05, b0, 0, 0.12, '#97948a'),
    coat(K, [0.4, -14.0], [0.4, -12.2], 0, 2.78, '#a9a79f', '#87857e', 'siding', 0.03), ...K.door(west(0.4, -14, -12.2), -13.3, -12.5, 0.02, 2.1, { frame: '#77797a', leaf: '#5d6061' }), slab(0.3, -14.0, 2.95, -12.2, 2.76, 2.86, '#9b9c97'),
    K.course([[-3.3, g0], [-3.3, g1]], 0, 4.0, 0.02, '#6e3527', 'painted-brick', '#54281e'), on(S, g0 + 0.25, g1 - 0.45, 0.05, 3.05, 0.06, '#b9bab6'), on(S, g1 - 0.42, g1, 0, 4.0, 0.05, '#b5b4ae'), coat(K, [-3.3, g1], [2.85, g1], 0, 4.0, '#b5b4ae', '#94938d'), coat(K, [2.85, g0], [-3.3, g0], 0, 4.0, '#8a4f3c', JOINT, 'brick'), slab(-3.55, g0 - 0.12, 2.95, g1 + 0.12, 3.98, 4.14, '#5a5c5d'), slab(-3.6, g0 - 0.15, -3.5, g1 + 0.15, 3.94, 4.18, '#6d6f6e'),
    ...nearOnly([on(S, -18.4, -18.34, 0.05, 3.05, 0.07, '#8f908c'), on(S, g0 + 0.25, g1 - 0.45, 2.5, 2.54, 0.07, '#8f908c'), on(S, -18.6, -18.2, 3.5, 3.62, 0.2, '#cfd0cc'), ...painted(F, [...loop(s(-21.0), 1.1, 0.62, 0.62, 0.09), ...loop(s(-20.3), 1.2, 0.5, 0.7, 0.09), ...loop(s(-19.5), 1.0, 0.45, 0.5, 0.09)], '#3d62a8', 0.066), ...painted(F, [...scrawl(s(-17.9), 1.6, 0.9), ...scrawl(s(-17.7), 0.7, 0.8, 1), ...scrawl(s(-15.6), 2.65, 0.55, 2), ...scrawl(s(-16.7), 2.65, 0.5, 3), ...loop(s(-15.4), 1.3, 0.55, 0.45, 0.06)], '#26282b', 0.066), ...painted(F, scrawl(s(-16.6), 1.6, 0.85, 4), '#7a3038', 0.066)]), ...K.pipe(S, g0 + 0.12, 0.1, 3.9, WHITE),
    ...K.door(B, 0.4, 1.4, 0.02, 2.1, { frame: '#77797a', leaf: '#5d6061' }),
  ];
};
const yard = (): RoofPart[] => {
  const line = [[-6.0, -5.6], [-6.0, 4.4], [-5.5, 6.4], [-4.5, 7.7], [-3.0, 8.6], [-1.0, 9.0], [1.15, 9.1]] as const, rose = (a: number, b: number, along: boolean): RoofPart[] => nearOnly(range(4).map((i) => { const t = (i * Math.PI) / 4, c = 0.13 * Math.cos(t), y = 0.13 * Math.sin(t), d = 0.02; return hull(IRON, ...[-1, 1].flatMap((j): P3[] => (along ? [[a - d, b + j * c, 0.66 + j * y], [a + d, b + j * c, 0.66 + j * y], [a - d, b + j * c + 0.03, 0.66 + j * y + 0.03], [a + d, b + j * c + 0.03, 0.66 + j * y + 0.03]] : [[a + j * c, b - d, 0.66 + j * y], [a + j * c, b + d, 0.66 + j * y], [a + j * c + 0.03, b - d, 0.66 + j * y + 0.03], [a + j * c + 0.03, b + d, 0.66 + j * y + 0.03]]))); }));
  return [
    K.paving(-5.9, 0.5, 2.6, 7.6, PAVER, 0.105), hull(PAVER, ...[0, 0.1].flatMap((y): P3[] => [[-5.9, -5.7, y], [-3.5, -5.7, y], [-3.5, 0.6, y], [-5.9, 0.6, y]])), hull(PAVER, ...[0, 0.1].flatMap((y): P3[] => [[-4.6, 7.4, y], [2.6, 7.4, y], [2.6, 9.0, y], [-1.0, 8.9, y], [-3.0, 8.5, y]])), ...K.fence(line.map(([a, b]) => [a, b, 0.1] as const), 1.15, IRON, { pitch: 0.14, width: 0.022 }), ...K.fence([[2.72, 9.1, 0.1], [3.05, 9.1, 0.1], [3.05, 4.0, 0.1]], 1.1, IRON, { pitch: 0.14, width: 0.022 }), ...K.fence([[2.7, 9.05, 0.12], [2.7, 7.65, 0.12]], 1.1, IRON, { pitch: 0.12, width: 0.022 }),
    ...line.slice(1).map(([a, b], i) => { const [p, q] = line[i]!, l = Math.hypot(a - p, b - q), u = (-(b - q) / l) * 0.09, v = ((a - p) / l) * 0.09; return hull('#9d988d', ...[0, 0.14].flatMap((y): P3[] => [[p - u, q - v, y], [p + u, q + v, y], [a - u, b - v, y], [a + u, b + v, y]])); }), ...[-4, -1.5, 1, 3.4].flatMap((b) => rose(-6.0, b, true)), ...[-0.2].flatMap((a) => rose(a, 9.04, false)),
    ...dustbin(K, -4.0, 3.3), ...dustbin(K, -4.0, 4.0, '#1f3f6b'), ...dustbin(K, -4.0, 4.7, '#2f5135'), ...nearOnly([slab(-4.6, -8.0, -4.0, -7.5, 0, 0.7, '#8b8e8d')]),
  ];
};

export default {
  osm: SO_109.osm, name: '109 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#5a5c5d', trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(1.83, FR.recess), width: 0.8, height: 2.2, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...flank(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
