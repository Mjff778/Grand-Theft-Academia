import type { RoofPart } from '../../appearance/profile.ts';
import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import { textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, type Face } from './stonework.ts';
import { bar, box, BRICK, CEILING, COPPER, COPPER_TOP, DARK_BRICK, forward, GLASS, GUTTER, IRON, MORTAR, OAK, onEast, onPlain, onWest, ORANGE_BRICK, outer, PAINT, painted, pipe, range, ROUGH, ROUGH_JOINT, SASHES, shuttered, SHINGLE, SHINGLE_LINE, SILL, STONE, WHITE, type P3, type Pt } from './windle-house-pieces.ts';
import { BOW, BOW_TOP, BREAST, DOOR, E, HALL_BAY, HALL_TOP, ORIEL, PORCH, STAIR, W, type AB } from './windle-house-plan.ts';

const FRONT = onWest.side([W.a0, 0], [W.a1, 0]), GABLE = onEast.side([E.a1, E.b1], [E.a1, E.b0]), SOUTH = onEast.side([4, E.b1], [E.a1, E.b1]), END = onWest.side([W.a0, W.b0], [W.a0, W.b1]);
const lift = (path: readonly AB[], y: number): P3[] => path.map(([a, b]) => [a, b, y]);

const front = (): RoofPart[] => {
  const { F, s } = FRONT, up = { y0: 5.33, y1: 7.28, rail: 6.42 }, hooks: RoofPart[] = [];
  for (const [l, r, w] of [[0.79, 3.10, 0.6], [3.30, 5.61, 0.6], [5.90, 8.22, 0.6], [12.34, 14.58, 0.55], [14.91, 17.19, 0.55]] as const) {
    shuttered(F, s(l), s(r), up.y0, up.y1, w, { rail: up.rail, up: [5, 3], low: [2, 2] });
    hooks.push(...[s(l) + 0.42, s(r) - 0.42].map((q) => bar(F, q - 0.04, q + 0.04, up.y0 - 0.07, up.y0, 0.07, IRON)));
  }
  const low = { rail: 3.02, up: [5, 3], low: [2, 2] } as const;
  shuttered(F, s(0.75), s(2.49), 1.86, 3.83, 0.6, { ...low, right: false }); shuttered(F, s(3.72), s(5.42), 1.86, 3.83, 0.6, { ...low, left: false });
  shuttered(F, s(9.23), s(11.50), 1.85, 3.81, 0.58, low);
  return [
    ...nearOnly(hooks), ...pipe(F, s(12.0), 0.2, 6.9), ...nearOnly([onWest.hull(GUTTER, ...[11.955, 12.045].flatMap((a): P3[] => [[a, 0.04, 6.86], [a, 0.13, 6.86], [a, 0.04, 6.98], [a, 0.6, 7.36], [a, 0.68, 7.36], [a, 0.68, 7.46], [a, 0.6, 7.46]])), bar(F, s(12.0), s(12.62), 4.42, 4.52, 0.12, GUTTER, 0.04)]), ...pipe(F, s(0.95) - 0.17, 4.6, 7.3),
    onWest.course([[PORCH.a1, 0], [BOW[0]![0], 0]], 0, 0.72, 0.05, ROUGH, 'rough-stone', ROUGH_JOINT),
  ];
};

const entrance = (): RoofPart[] => {
  const { F } = FRONT, c = FRONT.s(DOOR), y = PORCH.floor, spring = 3.35, half = 0.9, rise = 0.51, arch = archOutline(c, y, 2 * half, spring, rise, 10), fan = archOutline(c, spring + 0.04, 1.5, spring + 0.04, 0.36, 10).slice(0, 11), T = 0.1;
  const oval = (m: number, q: number, h: number, w: number): RoofPart[] => range(8).map((i) => { const p = (k: number, g: number): Pt => [m + (w + g) * Math.cos((k * Math.PI) / 4), q + (h + g) * Math.sin((k * Math.PI) / 4)]; return F.solid([p(i, 0), p(i + 1, 0), p(i + 1, 0.02), p(i, 0.02)], T, T + 0.03, WHITE); });
  const side = (m: number): RoofPart => ({ ...bar(F, m - 0.13, m + 0.13, 1.95, 3.18, T - 0.01, WHITE), glass: GLASS, bands: [{ from: F.at3(m, T - 0.01, 1.97), to: F.at3(m, T - 0.01, 3.16), width: 0.22 }] });
  return [
    F.solid(arch, -0.05, 0.07, WHITE),
    { ...F.solid(fan, 0, T, WHITE), glass: GLASS, bands: [{ from: F.at3(c, T, spring + 0.04), to: F.at3(c, T, spring + 0.5), width: 1.5 }] },
    side(c - 0.69), side(c + 0.69),
    bar(F, c - 0.47, c + 0.47, y, 3.2, 0.09, OAK),
    ...nearOnly([
      ...range(7).map((i) => { const q = (Math.PI * (i + 1)) / 8, n: Pt = [-Math.sin(q), Math.cos(q)], p = (d: number, k: number): Pt => [c + 0.75 * d * Math.cos(q) + k * n[0], spring + 0.04 + 0.36 * d * Math.sin(q) + k * n[1]]; return F.solid([p(0.3, -0.012), p(0.96, -0.012), p(0.96, 0.012), p(0.3, 0.012)], T, T + 0.03, WHITE); }),
      ...range(10).map((i) => { const p = (k: number, g: number): Pt => { const q = (Math.PI * k) / 10; return [c - (half + g) * Math.cos(q), spring + (rise + g) * Math.sin(q)]; }; return F.solid([p(i, -0.12), p(i + 1, -0.12), p(i + 1, 0.03), p(i, 0.03)], 0, 0.14, WHITE); }),
      ...range(8).map((i) => { const q = (k: number, g: number): Pt => { const t = (Math.PI * k) / 8; return [c - (0.23 + g) * Math.cos(t), spring + 0.05 + (0.11 + g * 0.5) * Math.sin(t)]; }; return F.solid([q(i, 0), q(i + 1, 0), q(i + 1, 0.025), q(i, 0.025)], T, T + 0.03, WHITE); }),
      ...[-1, 1].flatMap((k) => [0.52, 0.86].map((d) => bar(F, c + k * d - 0.045, c + k * d + 0.045, y, 3.22, 0.15, WHITE))), bar(F, c - 0.95, c + 0.95, 3.2, 3.38, 0.18, WHITE), bar(F, c - 0.92, c + 0.92, y, y + 0.05, 0.2, SILL),
      ...[-0.69, 0.69].flatMap((d) => [bar(F, c + d - 0.1, c + d + 0.1, y + 0.12, 1.86, 0.09, '#bdb9ae'), ...oval(c + d, 2.55, 0.42, 0.07)]),
      ...[-0.21, 0.21].flatMap((d) => [[1.27, 1.6], [1.7, 2.14], [2.24, 2.68], [2.78, 3.06]].map(([p, q]) => bar(F, c + d - 0.16, c + d + 0.16, p!, q!, 0.105, '#79502e'))), bar(F, c + 0.37, c + 0.42, 2.02, 2.16, 0.14, '#a58c4a'),
      bar(F, c - 1.17, c - 1.0, 2.52, 2.76, 0.03, WHITE), ...painted(F, c - 1.13, 2.56, 0.15, '5', IRON, 0.034),
      F.solid(box(c - 0.1, c + 0.1, 3.5, 3.78), 1.1, 1.3, '#d9cfae'), F.solid(box(c - 0.12, c + 0.12, 3.76, 3.82), 1.08, 1.32, IRON), F.solid(box(c - 0.12, c + 0.12, 3.46, 3.5), 1.08, 1.32, IRON), F.solid(box(c - 0.015, c + 0.015, 3.8, 3.95), 1.185, 1.215, IRON),
    ]),
  ];
};

const porch = (): RoofPart[] => {
  const { a0, a1, b, p0, p1, out, floor, rail, beam, top } = PORCH, L = 5.4, R = 7.65, wall = 0.32, low = 0.68;
  const line: AB[] = [[a0, 0], [a0, b], [p0, b], [p0, out], [p1, out], [p1, b], [a1, b], [a1, 0]], left: AB[] = [[a0, 0], [a0, b], [p0 + 0.05, b]], right: AB[] = [[p1 - 0.05, b], [a1, b], [a1, 0]];
  const pier = (p: number, q: number): RoofPart[] => { const ring: AB[] = [[p, b - 0.35], [p, out], [q, out], [q, b - 0.35], [p, b - 0.35]]; return [onWest.course(ring, 0, low, 0.05, ROUGH, 'rough-stone', ROUGH_JOINT, { depth: 0.2 }), onWest.course(ring, low, rail - 0.18, 0, BRICK, 'brick', MORTAR, { depth: 0.24 }), onWest.slab(p - 0.07, b - 0.42, q + 0.07, out + 0.07, rail - 0.18, rail, WHITE)]; };
  const column = (a: number, d: number): RoofPart[] => {
    const ring = (r: number, y: number): P3[] => range(8).map((i) => [a + r * Math.cos((i * Math.PI) / 4), d + r * Math.sin((i * Math.PI) / 4), y]), sq = (r: number, y0: number, y1: number): RoofPart => onWest.slab(a - r, d - r, a + r, d + r, y0, y1, WHITE);
    return [onWest.hull(WHITE, ...ring(0.133, rail), ...ring(0.107, 3.86)), ...nearOnly([sq(0.17, rail, rail + 0.06), onWest.hull(WHITE, ...ring(0.16, rail + 0.06), ...ring(0.14, rail + 0.13)), onWest.hull(WHITE, ...ring(0.115, 3.68), ...ring(0.125, 3.7), ...ring(0.115, 3.73)), onWest.hull(WHITE, ...ring(0.11, 3.79), ...ring(0.155, 3.87)), sq(0.165, 3.87, beam)])];
  };
  const eave: AB[] = outer(line, 0.14), cover = (pts: AB[], y: number, y1: number): RoofPart => onWest.hull(COPPER_TOP, ...lift(pts, y), ...pts.map(([a, d]): P3 => [a, d, d < 0.1 ? y1 : y + 0.02]));
  const ribs = [onWest.side([a0, b], [p0, b]).F, onWest.side([p0, out], [p1, out]).F, onWest.side([p1, b], [a1, b]).F, onWest.side([a0, 0], [a0, b]).F, onWest.side([a1, b], [a1, 0]).F];
  const plate = onWest.side([p0, out], [p1, out]), m = plate.F.length / 2 + 0.12;
  return [
    ...[left, right].flatMap((p) => [onWest.course(p, 0, low, 0.05, ROUGH, 'rough-stone', ROUGH_JOINT, { depth: wall }), onWest.course(p, low, rail - 0.18, 0, BRICK, 'brick', MORTAR, { depth: wall }), onWest.course(p, rail - 0.18, rail - 0.06, 0.04, WHITE, undefined, undefined, { depth: wall + 0.08 }), onWest.course(p, rail - 0.06, rail, 0.09, WHITE, undefined, undefined, { depth: wall + 0.16 })]),
    ...pier(p0, L), ...pier(R, p1),
    onWest.slab(a0 + 0.2, 0.02, a1 - 0.2, b - 0.1, floor - 0.1, floor, PAINT), onWest.slab(L - 0.05, b - 0.12, R + 0.05, 2.74, floor - 0.1, floor, PAINT),
    ...([[0.58, 2.05], [2.86, 2.05], [5.09, 2.05], [5.14, 2.55], [7.94, 2.55], [8.51, 2.05]] as const).flatMap(([a, d]) => column(a, d)), ...nearOnly([...column(0.58, 0.75), ...column(8.51, 1.2)]), onWest.slab(8.4, 0, 8.63, 0.16, rail, beam, WHITE), onWest.slab(0.46, 0, 0.7, 0.16, rail, beam, WHITE),
    onWest.course(line, beam, beam + 0.13, 0.0, WHITE, undefined, undefined, { depth: 0.3 }), onWest.course(line, beam + 0.13, top - 0.06, -0.02, WHITE, undefined, undefined, { depth: 0.26 }), onWest.course(line, top - 0.06, top + 0.04, 0.05, WHITE, undefined, undefined, { depth: 0.33 }),
    ...nearOnly([onWest.course(line, beam + 0.05, beam + 0.08, 0.02, WHITE), onWest.course(line, beam + 0.12, beam + 0.15, 0.03, WHITE)]),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.075, width: 0.035, out: 0.012, colour: '#8f8b82', faces: ribs.map((F) => [F.at3(0, 0, top - 0.13), F.at3(F.length, 0, top - 0.13), F.at3(F.length, 0, top - 0.07), F.at3(0, 0, top - 0.07)]) },
    onWest.slab(a0 + 0.1, 0.02, a1 - 0.1, b - 0.1, beam + 0.02, beam + 0.1, CEILING), onWest.slab(p0 + 0.1, b - 0.2, p1 - 0.1, out - 0.1, beam + 0.02, beam + 0.1, CEILING),
    onWest.course(eave, top + 0.04, top + 0.13, -0.05, COPPER, undefined, undefined, { depth: 0.3 }), onWest.course(eave, top + 0.11, top + 0.23, 0, COPPER, undefined, undefined, { depth: 0.35 }),
    cover([[a0 - 0.1, 0], [a1 + 0.1, 0], [a1 + 0.1, b + 0.1], [a0 - 0.1, b + 0.1]], top + 0.1, top + 0.34), cover([[p0 - 0.1, 0.05], [p1 + 0.1, 0.05], [p1 + 0.1, out + 0.1], [p0 - 0.1, out + 0.1]], top + 0.1, top + 0.35),
    ...nearOnly([bar(plate.F, m - 0.42, m + 0.42, beam + 0.15, beam + 0.33, 0.0, '#c7c3b8', -0.03), bar(plate.F, m - 0.2, m + 0.2, beam + 0.17, beam + 0.3, 0.02, '#2a2420', -0.02), ...painted(plate.F, m - textWidth('WINDLE HOUSE', 0.05) / 2 + 0.01, beam + 0.21, 0.045, 'WINDLE HOUSE', '#b9a878', 0.025)]),
  ];
};

const oriel = (): RoofPart[] => {
  const faces = ORIEL.slice(1).map((q, i) => onWest.side(ORIEL[i]!, q).F), wall = FRONT.F, s = FRONT.s;
  faces.forEach((F, i) => { const c = F.length / 2, w = i === 1 ? 0.38 : 0.28; SASHES.add(F, c - w, c + w, 5.42, 7.12, { rail: 6.3, up: [i === 1 ? 4 : 3, 2], low: [2, 2], sill: false, frame: 0.07 }); });
  return [
    onWest.prism(ORIEL, 4.4, W.top, WHITE), onWest.course(ORIEL, 5.26, 5.36, 0.07, WHITE), onWest.course(ORIEL, 7.18, W.top, 0.06, WHITE), onWest.course(ORIEL, 4.34, 4.46, 0.07, WHITE),
    ...nearOnly([onWest.course(ORIEL, 5.2, 5.26, 0.04, WHITE), onWest.course(ORIEL, 7.1, 7.18, 0.03, WHITE), onWest.prism(outer(ORIEL, -0.12), 4.26, 4.36, WHITE), ...[9.85, 10.62].map((a) => wall.solid([[s(a) - 0.06, 4.12], [s(a) + 0.06, 4.12], [s(a) + 0.06, 4.28], [s(a) - 0.06, 4.28]], 0, 0.42, WHITE)), ...faces.flatMap((F) => [0.05, F.length - 0.05].map((q) => bar(F, q - 0.05, q + 0.05, 5.36, 7.18, 0.045, WHITE)))]),
  ];
};
const bow = (): RoofPart[] => {
  const glazed = BOW.slice(0, 6), bend = BOW.slice(0, 8), ring = outer(bend, 0.2), top = 5.14;
  const faces = glazed.slice(1).map((q, i) => onWest.side(glazed[i]!, q).F);
  for (const F of faces) SASHES.add(forward(F, 0.04), F.length / 2 - 0.44, F.length / 2 + 0.44, 1.87, 3.7, { rail: 3.12, up: [4, 2], low: [4, 5], sill: false, frame: 0.09 });
  return [
    onWest.course(BOW, 0, 0.72, 0.05, ROUGH, 'rough-stone', ROUGH_JOINT), onWest.course(glazed, 1.87, 4.1, 0.045, STONE), onWest.course(glazed, 1.7, 1.87, 0.12, STONE), ...nearOnly([onWest.course(glazed, 3.74, 3.78, 0.06, SILL)]),
    onWest.course(bend, 4.5, 4.58, 0.03, BRICK), onWest.course(bend, 4.66, BOW_TOP + 0.02, 0.05, BRICK),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.15, width: 0.075, out: 0.05, colour: BRICK, faces: bend.slice(1).map((q, i) => { const F = onWest.side(bend[i]!, q).F; return [F.at3(0, 0, 4.58), F.at3(F.length, 0, 4.58), F.at3(F.length, 0, 4.67), F.at3(0, 0, 4.67)]; }) },
    onWest.course(bend, BOW_TOP, BOW_TOP + 0.1, 0.14, COPPER, undefined, undefined, { depth: 0.3 }), onWest.course(bend, BOW_TOP + 0.08, BOW_TOP + 0.21, 0.2, COPPER, undefined, undefined, { depth: 0.35 }),
    onWest.hull(COPPER_TOP, ...lift(ring, BOW_TOP + 0.18), [12.6, 0, top], [W.a1, 0, top], [W.a1, -2.2, top], [12.6, -0.3, BOW_TOP + 0.18]),
  ];
};

const soldier = (F: Face, s0: number, s1: number, y: number): RoofPart[] => [...nearOnly([F.solid([[s0, y], [s1, y], [s1 + 0.12, y + 0.36], [s0 - 0.12, y + 0.36]], -0.05, 0.012, '#62453a')]), { type: 'scoreLines', dir: 'ribs', pitch: 0.085, width: 0.02, out: 0.022, colour: '#7d7064', faces: [[F.at3(s0, 0, y), F.at3(s1, 0, y), F.at3(s1 + 0.1, 0, y + 0.36), F.at3(s0 - 0.1, 0, y + 0.36)]] }];
const east = (): RoofPart[] => {
  const { F, s } = GABLE, G = SOUTH.F, g = SOUTH.s, at = (r: number): number => s(-r), up: { rail: number; up: readonly [2, 2]; low: readonly [2, 1]; sill: string } = { rail: 5.9, up: [2, 2], low: [2, 1], sill: SILL };
  shuttered(F, at(-5), at(-2.93), 4.96, 6.74, 0.52, up); shuttered(F, at(-1.34), at(0.74), 4.96, 6.74, 0.52, { ...up, low: [2, 2] });
  shuttered(F, at(-1.52), at(0.82), 1.37, 3.44, 0.55, { rail: 2.68, up: [2, 1], low: [2, 1], sill: SILL }); shuttered(F, at(-5.12), at(-2.98), 1.72, 2.53, 0.56, { lights: 2, up: [1, 1], sill: SILL, panels: 1 });
  shuttered(G, g(5.4), g(6.89), 6.32, 6.98, 0.48, { left: false, lights: 2, up: [1, 1] }); shuttered(G, g(5.86), g(6.98), 3.45, 5.3, 0.26, { rail: 4.4, up: [2, 2], low: [2, 1] });
  shuttered(G, g(7.37), g(9.54), 5.2, 6.95, 0.54, { ...up, rail: 6.1, sill: WHITE }); shuttered(G, g(7.17), g(9.91), 2.97, 3.9, 0.7, { lights: 2, up: [2, 2], panels: 1 });
  const d = g(6.5);
  return [
    ...soldier(F, at(-0.95), at(0.25), 3.5), ...soldier(F, at(-4.6), at(-3.5), 2.6),
    ...nearOnly([bar(F, at(-2.1) - 0.2, at(-2.1) + 0.2, 4.0, 4.22, 0.2, '#3a3733'), bar(F, at(-2.1) - 0.16, at(-2.1) + 0.16, 4.0, 4.13, 0.22, '#cfc7ad')]), ...pipe(F, at(1.82), 0.2, 6.95), ...pipe(G, g(10.0), 0.2, 6.95),
    bar(G, d - 0.52, d + 0.52, 0.1, 2.42, 0.07, WHITE), bar(G, d - 0.62, d + 0.62, 0, 0.1, 0.42, SILL),
    ...nearOnly([bar(G, d - 0.4, d + 0.4, 0.12, 2.28, 0.085, '#c3bfb4', 0), ...[-0.19, 0.19].flatMap((u) => [[0.35, 1.0], [1.15, 1.65]].map(([p, q]) => bar(G, d + u - 0.14, d + u + 0.14, p!, q!, 0.1, WHITE))), bar(G, d + 0.3, d + 0.36, 1.05, 1.17, 0.13, IRON)]),
    { ...bar(G, d - 0.33, d + 0.33, 1.78, 2.18, 0.095, WHITE), glass: GLASS, bands: [{ from: G.at3(d - 0.29, 0.095, 1.98), to: G.at3(d + 0.29, 0.095, 1.98), width: 0.32 }] },
    ...nearOnly([bar(F, 0.15, 1.7, 0, 0.7, 0.012, '#857a6b')]),
  ];
};

const west = (): RoofPart[] => {
  const { F, s } = END, faces = HALL_BAY.slice(1).map((q, i) => onWest.side(HALL_BAY[i]!, q).F), ring = outer(HALL_BAY, 0.2), B = onWest.side([BREAST.a0, BREAST.b0], [BREAST.a0, BREAST.b1]);
  SASHES.add(F, s(-6.36), s(-5.2), 5.17, 7.06, { rail: 6.12, up: [3, 2], low: [2, 2] });
  faces.forEach((G, i) => SASHES.add(G, 0.12, G.length - 0.12, 1.42, 3.36, { rail: 2.86, up: [1, 1], low: [2, 2], lights: i === 1 ? 2 : 1, sill: false, frame: 0.09 }));
  const eave = ring.map(([a, b]): P3 => [a, b, HALL_TOP + 0.14]), ridge: P3[] = [[W.a0, -6.35, 5.02], [W.a0, -5.18, 5.02]];
  return [
    onWest.course(HALL_BAY, 1.24, 1.42, 0.09, WHITE), onWest.course(HALL_BAY, 1.42, HALL_TOP - 0.05, 0.02, WHITE), onWest.course(HALL_BAY, HALL_TOP - 0.16, HALL_TOP + 0.02, 0.09, WHITE), onWest.course(HALL_BAY, 0, 0.3, 0.05, ROUGH, 'rough-stone', ROUGH_JOINT),
    onWest.hull(SHINGLE, ...eave, ...ridge, ...ring.map(([a, b]): P3 => [a, b, HALL_TOP + 0.02])), onWest.slates([[eave[0]!, eave[1]!, ridge[0]!], [eave[1]!, eave[2]!, ridge[1]!, ridge[0]!], [eave[2]!, eave[3]!, ridge[1]!]], 0.15, SHINGLE_LINE), onWest.course(ring, HALL_TOP + 0.02, HALL_TOP + 0.13, 0.03, GUTTER),
    bar(B.F, B.s(-4.24), B.s(-3.55), 5.45, 6.57, 0.03, '#4a4d50'), { type: 'scoreLines', dir: 'courses', pitch: 0.075, width: 0.03, out: 0.04, colour: '#75787a', faces: [[B.F.at3(B.s(-4.2), 0, 5.5), B.F.at3(B.s(-3.6), 0, 5.5), B.F.at3(B.s(-3.6), 0, 6.52), B.F.at3(B.s(-4.2), 0, 6.52)]] },
    ...pipe(F, s(-0.8), 0.2, 7.3),
  ];
};

const north = (): RoofPart[] => {
  const [, e, n0, n1, w] = STAIR.line as [AB, AB, AB, AB, AB], tall = { rail: 4.95, up: [3, 2], low: [3, 2] } as const;
  for (const [p, q, half] of [[e, n0, 0.34], [n0, n1, 0.66], [n1, w, 0.42]] as const) { const F = onPlain.side(p, q).F; SASHES.add(F, F.length / 2 - half, F.length / 2 + half, 3.55, 6.12, { ...tall, ...(half < 0.4 ? { up: [2, 2], low: [2, 2] } : {}), sill: SILL }); }
  const A = onWest.side([W.a1, W.b0], [W.a0, W.b0]), B = onEast.side([E.a1, E.b0], [E.a0, E.b0]);
  SASHES.add(A.F, A.s(7.75), A.s(6.75), 6.2, 6.86, { lights: 2, up: [1, 1], sill: SILL });
  SASHES.add(A.F, A.s(3.1), A.s(2.1), 5.2, 6.95, { rail: 6.1, up: [2, 2], low: [2, 1], sill: SILL }); SASHES.add(A.F, A.s(5.3), A.s(4.3), 1.6, 3.5, { rail: 2.7, up: [2, 2], low: [2, 1], sill: SILL });
  for (const a of [5.4, 9.2]) { SASHES.add(B.F, B.s(a + 0.5), B.s(a - 0.5), 4.96, 6.74, { rail: 5.9, up: [2, 2], low: [2, 1], sill: SILL }); SASHES.add(B.F, B.s(a + 0.5), B.s(a - 0.5), 1.5, 3.4, { rail: 2.6, up: [2, 2], low: [2, 1], sill: SILL }); }
  return [...pipe(A.F, A.s(8.05), 0.2, 6.4)];
};

const mixed = (): RoofPart[] => {
  const run = (F: Face, y0: number, y1: number): RunsFace => ({ left: F.at(0, 0), right: F.at(F.length, 0), y0, y1 });
  const faces = [run(onWest.side([PORCH.a1, 0], [W.a1, 0]).F, 0.75, 7.3), run(onWest.side([W.a0, 0], [PORCH.a1, 0]).F, 1.2, 7.3), run(GABLE.F, 0.2, 6.95), run(SOUTH.F, 0.2, 6.95), run(END.F, 0.3, 7.3), run(onWest.side([BREAST.a0, BREAST.b0], [BREAST.a0, BREAST.b1]).F, 0.2, 7.2), run(onWest.side([W.a1, W.b0], [W.a0, W.b0]).F, 0.2, 7.3), run(onEast.side([E.a1, E.b0], [E.a0, E.b0]).F, 0.2, 6.95),
    ...BOW.slice(1).map((q, i) => run(onWest.side(BOW[i]!, q).F, 0.75, i < 5 ? 1.7 : 4.5))];
  return [{ type: 'brickRuns', faces, share: 0.13, colours: [DARK_BRICK, DARK_BRICK, ORANGE_BRICK, DARK_BRICK], longest: 3, out: 0.012, seed: 5 }];
};
const creeper = (): RoofPart[] => {
  const { F, s } = FRONT, patches = [[11.55, 11.95, 0.2, 6.9], [12.05, 12.32, 0.2, 5.2], [11.25, 11.6, 3.9, 5.0]] as const, first = onWest.side(BOW[0]!, BOW[1]!).F;
  const colours = ['#5d6f35', '#46572b', '#74803f', '#3c4a26'];
  return nearOnly([...patches.map(([a, b, y0, y1]) => F.solid([[s(a), y0], [s(b), y0], [s(b) - 0.05, y1 - 0.5], [s((a + b) / 2), y1], [s(a) + 0.03, y1 - 0.7]], -0.02, 0.05, '#46552c')), first.solid([[0, 3.9], [0.8, 4.05], [0.75, 4.45], [0, 4.5]], -0.02, 0.07, '#46552c'),
    { type: 'flecks', density: 75, size: 0.15, out: 0.09, colours, faces: [...patches.map(([a, b, y0, y1]) => ({ left: F.at(s(a) - 0.06, 0), right: F.at(s(b) + 0.06, 0), y0, y1: y1 - 0.15 })), { left: first.at(0, 0), right: first.at(0.85, 0), y0: 3.85, y1: 4.55 }] }]);
};

export const walls = (): RoofPart[] => [...front(), ...entrance(), ...porch(), ...oriel(), ...bow(), ...east(), ...west(), ...north(), ...mixed(), ...creeper()];
