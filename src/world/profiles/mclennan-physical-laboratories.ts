import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { FLIGHTS, HALL, MAIN, PIECES, RISERS, T, TERRACE, TOWER, rect, uv, type UV } from './kit/mclennan-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#50433c', JOINT = '#7f766b';
const STONE = '#aba291', PIER = '#b4ab9b';
const ALUMINIUM = '#d3d5d3', GLASS = '#5a6971', CAP = '#cdcfca';
const PANEL = '#5d5a59', OCHRE = '#a08a3e', SPANDREL = '#bcc4c0';
const CONCRETE = '#a7a196', PAVING = '#a0978a', STEP = '#948c80', DARK = '#33312f', IRON = '#1d1e1f';
const COPPER = '#455a50', PATINA = '#7fa897', METAL = '#424f4a', DOME = '#74a08f';
const GRAVEL = '#686761', TAR = '#74706a', PAVERS = '#aba79c', PLANT = '#c6c4bb';
const BLUE = '#2b4c9b', WHITE = '#e6e8e8', GREEN = '#2f5a49';

type Span = readonly [from: number, to: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const wall = (l: UV, r: UV, inside: UV): Face => face(uv(...l), uv(...r), uv(...inside));
const block = (outline: readonly UV[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map((p) => uv(...p)), y: T + y0, height: y1 - y0, colour });
const floor = (outline: readonly UV[], colour = PAVING, top = T): RoofPart => ({ type: 'block', outline: outline.map((p) => uv(...p)), y: 0, height: top, colour });
const lay = (F: Face, s0: number, s1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart => F.slab(s0, s1, t0, t1, T + y0, y1 - y0, colour);
const sides = ({ u0, v0, u1, v1 }: { u0: number; v0: number; u1: number; v1: number }): Record<'n' | 'e' | 's' | 'w', Face> => {
  const inside: UV = [(u0 + u1) / 2, (v0 + v1) / 2];
  return { n: wall([u1, v0], [u0, v0], inside), w: wall([u0, v0], [u0, v1], inside), s: wall([u0, v1], [u1, v1], inside), e: wall([u1, v1], [u1, v0], inside) };
};
const glazed = (F: Face, s0: number, s1: number, y0: number, y1: number, cols: number, bars: readonly number[] = [], out = 0.1): RoofPart[] => [
  squareWindow(F, (s0 + s1) / 2, T + y0, s1 - s0, y1 - y0, cols, 1, ALUMINIUM, GLASS, { out, bar: 0.07 }),
  ...nearOnly(bars.map((b) => F.slab(s0 + 0.03, s1 - 0.03, out - 0.02, out + PROUD, T + y0 + b * (y1 - y0) - 0.02, 0.04, ALUMINIUM))),
];
const PROUD = 0.09;
const THIRDS = [1 / 3, 2 / 3];

function doors(F: Face, at: readonly number[], w: number, out: number, s0: number, s1: number, y1 = 2.15): RoofPart[] {
  const pane = (s: number, y0: number, h: number, width: number) => ({ from: F.at3(s, out, T + y0), to: F.at3(s, out, T + y0 + h), width });
  return [
    { ...F.solid([[s0, T], [s1, T], [s1, T + y1], [s0, T + y1]], -0.05, out, ALUMINIUM), glass: GLASS, bands: at.map((s) => pane(s, 0.16, 1.88, w - 0.26)) },
    ...nearOnly(at.flatMap((s) => [F.slab(s - w / 2 + 0.12, s + w / 2 - 0.12, out - 0.02, out + PROUD, T + 0.85, 0.28, PANEL), F.slab(s + w / 2 - 0.02, s + w / 2 + 0.02, out - 0.02, out + 0.012, T + 0.04, 2.05, PANEL)])),
  ];
}

const BAY = 5.63, FIN = 0.25, PANE = 2.24, PIER_W = 0.9, STOREY = 3.91, ROWS = 13;
const RAILS = [0.2, 0.4, 0.6, 0.8];
const SOFFIT = 4.5, SILL = 7.04, HEAD = SILL + 1.78, ROOF = 57.5, RIM = 57.9;
const LENGTH = TOWER.u1 - TOWER.u0, CORNER = LENGTH / 2 - 2 * BAY - PIER_W / 2;
const COLUMNS = [0.5, 1.5].flatMap((k) => [k * BAY - FIN / 2 - PANE / 2, k * BAY + FIN / 2 + PANE / 2]);
const towerWindows: FacadeRule[] = COLUMNS.map((d, i) => ({
  parts: [uv(...PIECES.tower.at)], firstSill: T + SILL - TOWER.soffit, floorHeight: STOREY, rows: ROWS, ...(i ? { add: true } : {}),
  window: { shape: 'rect', width: PANE, height: 1.78, spacing: 2 * d, margin: (LENGTH - PANE - 1.1 * 2 * d) / 2 },
}));

function tower(): RoofPart[] {
  const side = sides(TOWER), parts: RoofPart[] = [];
  for (const [name, F] of Object.entries(side)) {
    const L = F.length, mid = L / 2, end = name === 'n' || name === 's' ? 0.12 : 0;
    parts.push(lay(F, -end, L + end, SOFFIT, 5.83, 0.12, STONE), lay(F, -end, L + end, HEAD + (ROWS - 1) * STOREY, RIM, 0.12, STONE, -0.45));
    parts.push(...range(ROWS - 1).map((k) => lay(F, -end, L + end, HEAD + k * STOREY, HEAD + 0.92 + k * STOREY, 0.12, STONE)));
    for (const k of [-2, -1, 0, 1, 2]) {
      const s = mid + k * BAY;
      parts.push(lay(F, s - PIER_W / 2, s + PIER_W / 2, 0, RIM + 0.06, 0.36, PIER), lay(F, s - 0.27, s + 0.27, 0, RIM + 0.06, 0.5, PIER, 0.3), lay(F, s - PIER_W / 2, s + PIER_W / 2, 0, SOFFIT, -0.02, PIER, -0.8));
    }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      const s = mid + k * BAY;
      parts.push(lay(F, s - FIN / 2, s + FIN / 2, SOFFIT + 0.38, HEAD + (ROWS - 1) * STOREY + 0.95, 0.3, PIER));
    }
    const columns = COLUMNS.flatMap((d) => [mid - d, mid + d]);
    parts.push(...nearOnly([
      ...[-1.5, -0.5, 0.5, 1.5].map((k) => lay(F, mid + k * BAY - 2.3, mid + k * BAY + 2.3, RIM - 0.85, RIM - 0.7, 0.13, DARK)),
      ...columns.map((s) => lay(F, s + 0.12, s + 0.2, SILL + 0.1, HEAD + (ROWS - 1) * STOREY - 0.1, -0.21, ALUMINIUM, -0.33)),
      ...range(ROWS).flatMap((r) => RAILS.map((q) => lay(F, 0.5, L - 0.5, SILL + r * STOREY + q * 1.78 - 0.02, SILL + r * STOREY + q * 1.78 + 0.02, -0.23, ALUMINIUM, -0.33))),
    ]));
  }
  for (const [u, du] of [[TOWER.u0, 1], [TOWER.u1, -1]] as const) for (const [v, dv] of [[TOWER.v0, 1], [TOWER.v1, -1]] as const) {
    const o = 0.09, ring: UV[] = [[u - du * o, v - dv * o], [u + du * CORNER, v - dv * o], [u + du * CORNER, v + dv * CORNER], [u - du * o, v + dv * CORNER]];
    const w = CORNER + o - 0.16, m = (CORNER - o) / 2;
    for (const r of range(ROWS)) {
      const y0 = T + SILL + r * STOREY, y1 = y0 + 1.78, at = (p: UV, y: number): CrystalPoint => { const [x, z] = uv(...p); return [x, y, z]; };
      const a: UV = [u + du * m, v - dv * o], b: UV = [u - du * o, v + dv * m];
      parts.push({ type: 'crystal', colour: ALUMINIUM, glass: GLASS, corners: [y0, y1].flatMap((y) => ring.map((p) => at(p, y))), bands: [a, b].map((p) => ({ from: at(p, y0 + 0.07), to: at(p, y1 - 0.07), width: w })) });
      parts.push(...nearOnly(RAILS.map((q): RoofPart => ({ type: 'block', outline: ring.map(([p, s]) => uv(p - du * PROUD, s - dv * PROUD)), y: y0 + q * 1.78 - 0.02, height: 0.04, colour: ALUMINIUM }))));
    }
  }
  return [...parts, ...towerFoot(), ...towerRoof()];
}

function towerFoot(): RoofPart[] {
  const d = 1.75, core = { u0: TOWER.u0 + d, v0: TOWER.v0 + d, u1: TOWER.u1 - d, v1: TOWER.v1 - d }, side = sides(core);
  const bays: Record<string, readonly string[]> = { n: ['gpppo', 'ppppp', 'gpppp', 'ppppp'], w: ['ggggg', 'pgggg', 'ggggp', 'ggggg'], s: ['ppppp', 'ppppo', 'ogggp', 'pgggp'], e: ['pgggp', '', '', 'ggggp'] };
  const parts: RoofPart[] = [floor(rect(TOWER.u0, TOWER.v0, TOWER.u1, TOWER.v1)), block(rect(core.u0, core.v0, core.u1, core.v1), 0, SOFFIT, DARK)];
  for (const [name, F] of Object.entries(side)) bays[name]!.forEach((cells, i) => {
    if (!cells) return;
    const w = 1.04, s0 = F.length / 2 + (i - 1.5) * BAY - 2.5 * w, rows: Span[] = [[0.12, 2.35], [2.35, 3], [3, 3.7]], out = 0.1;
    const cell = (c: number): number => s0 + (c + 0.5) * w;
    parts.push({
      ...F.solid([[s0, T], [s0 + 5 * w, T], [s0 + 5 * w, T + 3.75], [s0, T + 3.75]], -0.05, out, ALUMINIUM), glass: GLASS,
      bands: [...cells].flatMap((k, c) => (k === 'g' ? rows.map(([a, b]) => ({ from: F.at3(cell(c), out, T + a + 0.03), to: F.at3(cell(c), out, T + b - 0.03), width: w - 0.07 })) : [])),
    });
    [...cells].forEach((k, c) => {
      if (k !== 'g') parts.push(lay(F, cell(c) - w / 2 + 0.035, cell(c) + w / 2 - 0.035, 0.1, 3.7, out + 0.015, k === 'o' ? OCHRE : PANEL));
    });
    parts.push(...nearOnly([2.35, 3].map((y) => lay(F, s0, s0 + 5 * w, y - 0.03, y + 0.03, out + PROUD, ALUMINIUM))));
  });
  return parts;
}

function towerRoof(): RoofPart[] {
  const PLAN: UV[] = [[-25.1, 22.9], [-17.5, 22.9], [-17.5, 24.4], [-15, 24.4], [-15, 23], [-7.7, 23], [-7.7, 43.1], [-14.9, 43.1], [-14.9, 41.9], [-17.3, 41.9], [-17.3, 43.2], [-25.1, 43.2]];
  const top = 63.4, dome = (u: number, v: number): RoofPart[] => [
    { type: 'dome', at: uv(u, v), radius: 2.95, height: 2.75, drum: 0.75, colour: DOME, y: T + top },
    { type: 'block', outline: circle(uv(u, v), 2.99, 16), y: T + top + 0.6, height: 0.14, colour: PATINA },
    { type: 'block', outline: circle(uv(u, v), 0.55, 8), y: T + top + 3.35, height: 0.3, colour: COPPER },
  ];
  const dish = uv(-12.4, 30.5);
  return [
    block(rect(TOWER.u0 + 0.45, TOWER.v0 + 0.45, TOWER.u1 - 0.45, TOWER.v1 - 0.45), ROOF, ROOF + 0.06, PAVERS),
    block(rect(-24.3, 23.6, -8.4, 42.4), ROOF, 59.05, DARK), block(PLAN, 59.05, top, PLANT), block(PLAN, top, top + 0.14, CAP), block(rect(-24.8, 24.7, -8, 41.6), top + 0.1, top + 0.18, TAR),
    ...dome(-22, 28.7), ...dome(-22, 38.9),
    ...[28.4, 34.6].map((v) => block(rect(-13.6, v, -11.2, v + 0.18), top, top + 1.2, '#7e807d')), block(rect(-13.6, 28.4, -13.4, 34.7), top + 1.1, top + 1.25, '#7e807d'), block(rect(-11.4, 28.4, -11.2, 34.7), top + 1.1, top + 1.25, '#7e807d'),
    { type: 'block', outline: circle(dish, 0.12, 6), y: T + top, height: 2, colour: '#6b6d6b' }, loft(circle(dish, 0.25, 10), T + top + 1.9, circle(dish, 1.35, 10), T + top + 2.45, '#7c7f7d'),
    block(rect(-10.6, 39.4, -9, 40.8), top, top + 1.5, '#b9bab4'), block(rect(-13.4, 38, -11.9, 39.3), top, top + 0.7, '#9a7f63'),
  ];
}

const NS_PIERS = [-20.5, -13.1, -4.36, 4.36, 13.1, 20.5], EW_PIERS = [-19.75, -11.85, -3.95, 3.95, 11.85, 19.75], P = 0.45;
const RIBBONS: Span[] = [[5.75, 6.87], [9.77, 10.87]], BANDS: Span[] = [[2.7, 3.85], [6.87, 7.87], [10.87, 12.1]];
const between = (F: Face, piers: readonly number[]): Span[] => [-F.length / 2 - 0.1, ...piers, F.length / 2 + 0.1].flatMap((a, i, all): Span[] => {
  const b = all[i + 1]; return b === undefined ? [] : [[F.length / 2 + a + (i ? P : 0), F.length / 2 + b - (i < all.length - 2 ? P : 0)]];
});
const panes = ([a, b]: Span): number => Math.max(1, Math.round((b - a) / 1.45));

function laboratories(): RoofPart[] {
  const side = sides(MAIN), r = MAIN.recess, foot = sides({ u0: MAIN.u0 + r, v0: MAIN.v0 + r, u1: MAIN.u1 - r, v1: MAIN.v1 }), parts: RoofPart[] = [];
  for (const name of ['n', 'e', 's', 'w'] as const) {
    const F = side[name], ns = name === 'n' || name === 's', piers = ns ? NS_PIERS : EW_PIERS, L = F.length, end = ns ? 0.16 : 0;
    parts.push(...BANDS.map(([a, b]) => lay(F, -end, L + end, a, b, 0.16, STONE)), lay(F, -end - 0.06, L + end + 0.06, 12.1, 12.24, 0.24, CAP, -0.35));
    parts.push(...nearOnly(BANDS.flatMap(([a, b]) => range(Math.round(L / 1.46) - 1).map((i) => { const s = ((i + 1) * L) / Math.round(L / 1.46); return lay(F, s - 0.012, s + 0.012, a + 0.01, b - 0.01, 0.168, '#968c7b', 0.1); }))));
    for (const p of piers) parts.push(lay(F, L / 2 + p - P, L / 2 + p + P, 0, 12.3, 0.5, PIER), ...(name === 's' ? [] : [lay(F, L / 2 + p - P, L / 2 + p + P, 0, 2.75, -0.02, PIER, -r - 0.05)]));
    const spans = between(F, piers);
    spans.forEach((sp, i) => {
      const hall = name === 's' && i === 3;
      RIBBONS.forEach(([a, b], k) => { if (!hall || k === 1) parts.push(...glazed(F, sp[0], sp[1], a, b, panes(sp), THIRDS)); });
    });
    if (name === 's') {
      spans.forEach((sp, i) => { if (i !== 3) parts.push(...glazed(F, sp[0], sp[1], 1.95, 2.68, panes(sp), [0.5])); });
      const s = spans[2]![0] + 0.1;
      parts.push(...doors(F, range(4).map((i) => s + 0.45 + i * 0.86), 0.84, 0.12, s, s + 3.48, 1.98));
      continue;
    }
    const G = foot[name], g = (s: number): number => s - (F.length - G.length) / 2 - (ns ? 0 : name === 'e' ? -r / 2 : r / 2);
    spans.forEach((sp, i) => {
      const a = Math.max(0.05, g(sp[0])), b = Math.min(G.length - 0.05, g(sp[1])), w = 1.05;
      if (b - a < 3) { parts.push(...glazed(G, a, b, 0.12, 2.68, 1, [0.25, 0.5, 0.72])); return; }
      const door = name === 'n' && (i === 1 || i === 5);
      parts.push(...glazed(G, a, a + w, 0.12, 2.68, 1, [0.25, 0.5, 0.72]), ...glazed(G, a + w, b - w, 1.95, 2.68, panes([a + w, b - w]), [0.5]));
      parts.push(...(door ? doors(G, [b - 1.55, b - 0.6], 0.92, 0.12, b - 2.05, b - 0.1, 2.68) : glazed(G, b - w, b, 0.12, 2.68, 1, [0.25, 0.5, 0.72])));
    });
  }
  const { u0, v0, u1, v1 } = MAIN;
  parts.push(floor(rect(u0, v0, u1, v0 + r)), floor(rect(u0, v0 + r, u0 + r, v1)), floor(rect(u1 - r, v0 + r, u1, v1)));
  return [...parts, ...laboratoryRoof()];
}

function laboratoryRoof(): RoofPart[] {
  const t = 12.1, top = 15.6, R = { u0: -14.6, v0: -35.2, u1: 13.3, v1: 3.9 };
  const solid = [rect(R.u0, R.v0, R.u1, -17.5), rect(7, -17.5, R.u1, -3.2), rect(R.u0, -3.2, R.u1, R.v1), rect(R.u0, -17.5, R.u0 + 0.4, -3.2)];
  const box = (u0: number, v0: number, u1: number, v1: number, h: number, colour: string, y = t): RoofPart => block(rect(u0, v0, u1, v1), y, y + h, colour);
  const fan = (u: number, v: number, y: number): RoofPart => ({ type: 'block', outline: circle(uv(u, v), 0.42, 8), y: T + y, height: 0.05, colour: DARK });
  return [
    block(rect(MAIN.u0 + 0.35, MAIN.v0 + 0.35, MAIN.u1 - 0.35, MAIN.v1 - 0.35), t, t + 0.06, GRAVEL),
    ...solid.map((o) => block(o, t, top, METAL)), ...solid.slice(0, 3).map((o) => block(o, top, top + 0.05, TAR)),
    ...Object.values(sides(R)).flatMap((F) => [lay(F, -0.08, F.length + 0.08, top - 0.05, top + 0.16, 0.08, CAP, -0.25),
      ...nearOnly(range(Math.floor(F.length / 1.2)).map((i) => lay(F, 0.6 + i * 1.2, 0.66 + i * 1.2, t, top - 0.05, 0.05, '#36413d')))]),
    ...nearOnly(range(6).map((i) => lay(sides(R).e, 9, 10.4, 13.7 + i * 0.2, 13.8 + i * 0.2, 0.08, '#7b7f74'))),
    box(-6, -13.5, 3.2, -8, 1.9, '#8d918d'), box(-5.4, -13, 1.6, -9.6, 0.5, '#6fa3a3', t + 1.9), box(-2.6, -7.2, 5.6, -5, 1.6, '#c2c5c2'), box(-13, -16, -9.4, -11, 1.8, '#b4b7b3'), box(-12.6, -9.4, -9, -5, 1.3, '#9da09b'),
    ...range(5).flatMap((i) => [fan(-1.8 + i * 1.6, -6.6, t + 1.6), fan(-1.8 + i * 1.6, -5.6, t + 1.6)]), ...range(3).flatMap((i) => [fan(-12.2, -15.1 + i * 1.6, t + 1.8), fan(-10.2, -15.1 + i * 1.6, t + 1.8)]),
    box(14.6, -33.5, 17.4, -28, 1.7, '#cfd1cc'), box(15.3, -28, 16.3, -10, 0.6, '#c3c5c0'), box(15, -37, 16.4, -35.2, 1.4, '#b9bbb6'),
    ...([[-16.8, -41.5], [-13, -45.4], [-9.6, -43.6], [-1.4, -44], [-1.4, -41.6], [-1.4, -46.2], [5, -45], [-18.8, -30], [-19, -26.4]] as UV[]).map(([u, v]) => box(u, v, u + 1.3, v + 1.1, 0.9, '#a9aaa4')),
    { type: 'block', outline: circle(uv(17.6, 1.6), 0.22, 8), y: T + t, height: 5.2, colour: '#c9cccc' }, { type: 'block', outline: circle(uv(18.8, -3.4), 0.1, 6), y: T + t, height: 3, colour: '#4a4c4c' },
  ];
}

const LOWER: Span = [0.28, 3.77], SLOTS: Span = [4.38, 4.72], UPPER: Span = [5.78, 8.55], EAVES = 9.8;
const COURSES: Span[] = [[0, LOWER[0]], [LOWER[1], SLOTS[0]], [SLOTS[1], UPPER[0]], [UPPER[1], EAVES]];
const HALF = 0.21;

const bay = (F: Face, s0: number, s1: number, cols = 2, lower = true): RoofPart[] => [
  ...(lower ? glazed(F, s0, s1, ...LOWER, cols, [0.525, 0.6, 0.67]) : []), ...glazed(F, s0, s1, ...UPPER, cols, [0.14, 0.27, 0.4, 0.53, 0.66, 0.79, 0.9]),
  squareWindow(F, (s0 + s1) / 2, T + SLOTS[0], s1 - s0, SLOTS[1] - SLOTS[0], cols, 1, STONE, GLASS, { out: 0.11, bar: 0.1 }),
];
const courses = (F: Face, s0: number, s1: number): RoofPart[] => [...COURSES.map(([a, b]) => lay(F, s0, s1, a, b, 0.16, STONE)), lay(F, s0, s1, EAVES, EAVES + 0.12, 0.22, CAP, -0.3)];
const pier = (F: Face, s: number): RoofPart => lay(F, s - HALF, s + HALF, 0, EAVES + 0.08, 0.42, PIER);
const blank = (F: Face, s0: number, s1: number): RoofPart => lay(F, s0, s1, 0, EAVES, 0.18, STONE);

function entrance(F: Face, s: number): RoofPart[] {
  const out = 1.2, size = 0.22, name = 'LENNAN PHYSICAL LABORATORIES', w = 1.72 * size + textWidth(name, size), x = s - w / 2, y = T + 2.6, o = { t: 1.88, deep: 0.07, bold: 0.2 };
  const pane = (c: number, width: number, y0 = 0.16, y1 = 2.08) => ({ from: F.at3(c, out, T + y0), to: F.at3(c, out, T + y1), width });
  return [
    { ...F.solid([[s - 3, T], [s + 3, T], [s + 3, T + 2.32], [s - 3, T + 2.32]], -0.05, out, ALUMINIUM), glass: GLASS, bands: [...[-2.38, -0.83, 0.83, 2.38].map((d) => pane(s + d, 0.7)), pane(s - 1.6, 0.4, 0.3), pane(s, 0.5, 0.3), pane(s + 1.6, 0.4, 0.3)] },
    ...nearOnly([-2.38, -0.83, 0.83, 2.38].flatMap((d) => [F.slab(s + d - 0.36, s + d + 0.36, out - 0.02, out + PROUD, T + 0.88, 0.28, PANEL), F.slab(s + d + 0.3, s + d + 0.34, out, out + 0.14, T + 0.75, 0.5, CAP)])),
    F.slab(s - 3.05, s + 3.05, 0, 1.7, T + 2.32, 0.1, DARK), F.slab(s - 3.25, s + 3.25, 0, 1.9, T + 2.42, 0.6, STONE), F.slab(s - 3.28, s + 3.28, 0, 1.94, T + 3.02, 0.08, '#3d434c'),
    ...nearOnly([...lettering(F, x, y, size, 'M', WHITE, o), ...lettering(F, x + 1.12 * size, y + 0.35 * size, size * 0.65, 'C', WHITE, o), ...lettering(F, x + 1.72 * size, y, size, name, WHITE, o)]),
  ];
}

function hall(): RoofPart[] {
  const { u0, u1, north, south, end, east, lobby: [l0, l1], bay: B } = HALL, inside: UV = [8, 30];
  const W = wall([u0, MAIN.v1], [u0, l0], inside), E = wall([u1, north], [u1, MAIN.v1], inside), C = wall([u0, l1], [u0, end], inside);
  const S = wall([TOWER.u1, l1], [u0, l1], [0, 30]), N = wall([u0, l0], [TOWER.u1, l0], [0, 30]);
  const swS = wall([u0, end], [5.3, end], inside), neE = wall([24.9, 25.4], [24.9, 22.2], [20, 30]), neN = wall([24.9, 22.2], [22.4, 22.2], [20, 30]);
  const BC = C.length / 7, parts: RoofPart[] = [];
  parts.push(...courses(W, 0, W.length), pier(W, HALF), ...range(6).flatMap((k) => [pier(W, (k + 1) * B), ...bay(W, k ? k * B + HALF : 2 * HALF, (k + 1) * B - HALF)]), blank(W, 6 * B + HALF, W.length), ...entrance(W, 2.5 * B));
  parts.push(...courses(E, 0, E.length), ...range(6).map((k) => pier(E, Math.min(Math.max(k * B, HALF), E.length - HALF))), ...range(5).flatMap((k) => bay(E, k * B + (k ? HALF : 2 * HALF), (k + 1) * B - (k === 4 ? 2 * HALF : HALF))), ...entrance(E, 2.5 * B));
  parts.push(...courses(C, 0, C.length + 0.16), ...range(7).map((k) => pier(C, Math.max(k * BC, HALF))), ...range(7).flatMap((k) => bay(C, k * BC + (k ? HALF : 2 * HALF), k === 6 ? C.length + 0.1 : (k + 1) * BC - HALF, 2, k < 5)));
  parts.push(...[5, 6].flatMap((k) => { const a = k * BC + HALF, b = k === 6 ? C.length + 0.1 : (k + 1) * BC - HALF, m = a + 1.95; return [
    ...glazed(C, a, b, 2.3, LOWER[1], 2, [0.25, 0.5]), ...doors(C, [a + 0.5, a + 1.45], 0.92, 0.13, a, m, 2.3), ...glazed(C, m, b, 0.28, 2.3, 1)]; }));
  parts.push(...courses(swS, 0.16, swS.length), ...bay(swS, -0.1, 1.3, 1), blank(swS, 1.3, swS.length));
  parts.push(...courses(neE, 0, neE.length + 0.16), blank(neE, 0, 0.6), ...bay(neE, 0.6, neE.length + 0.1), ...courses(neN, 0.16, neN.length), ...bay(neN, -0.1, 1.15, 1), blank(neN, 1.15, neN.length));
  parts.push(...lobbyFront(S, true), ...lobbyFront(N, false));
  for (const F of [wall([22.4, north], [u1, north], inside), wall([22.4, 22.2], [22.4, north], inside), wall([east, south], [east, 25.4], [20, 40]), wall([5.3, south], [east, south], [15, 40]), wall([5.3, end], [5.3, south], [15, 40])])
    parts.push(lay(F, -0.08, F.length + 0.08, EAVES - 0.1, EAVES + 0.12, 0.08, CAP, -0.3));
  return [...parts, ...hallRoof()];
}

function lobbyFront(F: Face, doorsIn: boolean): RoofPart[] {
  const a = 0.3, b = F.length - 0.35, w = (b - a) / 5, at = (i: number): number => a + i * w;
  return [
    lay(F, 0, F.length, 8.7, EAVES, 0.14, STONE), lay(F, 0, F.length, EAVES, EAVES + 0.12, 0.2, CAP, -0.3), blank(F, 0, a), blank(F, b, F.length), lay(F, a, b, 4.76, 5.85, 0.1, SPANDREL),
    ...glazed(F, a, b, 6.63, 8.7, 5), ...glazed(F, a, b, 5.85, 6.63, 5, [0.5]), ...glazed(F, a, b, 2.9, 4.76, 5), ...glazed(F, a, b, 2.15, 2.9, 5, [0.6]),
    ...(doorsIn ? [...glazed(F, a, at(1), 0.2, 2.15, 1), ...glazed(F, at(4), b, 0.2, 2.15, 1), ...doors(F, range(4).map((i) => at(1) + ((i + 0.5) * 3 * w) / 4), (3 * w) / 4 - 0.03, 0.14, at(1), at(4)),
      ...['MCLENNAN', 'PHYSICAL', 'LABORATORIES'].flatMap((t, i): RoofPart[] => { const size = i === 2 ? 0.13 : 0.15; return [lay(F, at(i + 1) + 0.06, at(i + 2) - 0.06, 2.2, 2.56, 0.16, BLUE), ...nearOnly(lettering(F, at(i + 1.5) - textWidth(t, size) / 2, T + 2.31, size, t, WHITE, { t: 0.155, deep: 0.05, bold: 0.24 }))]; }),
    ] : [...glazed(F, a, b, 0.2, 2.15, 5)]),
  ];
}

function hallRoof(): RoofPart[] {
  const box = { u0: 8.1, v0: 25, u1: 24.2, v1: 57 }, top = 12.7;
  return [
    ...[rect(3.8, 6.4, 12.5, 59.2), rect(12.5, 21.3, 24.5, 25), rect(12.5, 57, 24.8, 60.1), rect(-3.3, 26, 3.8, 38.2)].map((o) => block(o, EAVES, EAVES + 0.06, TAR)),
    block(rect(box.u0, box.v0, box.u1, box.v1), EAVES, top, COPPER), block(rect(box.u0 + 0.3, box.v0 + 0.3, box.u1 - 0.3, box.v1 - 0.3), top, top + 0.07, '#7d796f'),
    ...Object.values(sides(box)).flatMap((F) => [lay(F, -0.1, F.length + 0.1, top - 0.12, top + 0.1, 0.1, PATINA, -0.3), ...nearOnly(range(Math.floor(F.length / 0.8)).map((i) => lay(F, 0.4 + i * 0.8, 0.45 + i * 0.8, EAVES + 0.05, top - 0.12, 0.06, '#3a4c44')))]),
    block(rect(24.3, 25.5, 25.15, 60.1), EAVES, EAVES + 0.06, TAR),
  ];
}

interface Edge { l: UV; r: UV; street: boolean }
const { u0: TW, v0: TN, u1: TE, v1: TS, east: TX } = TERRACE;
const EDGES: Edge[] = [
  { l: [TW, TN], r: [TW, TS], street: true }, { l: [TW, TS], r: [TX, TS], street: true }, { l: [TX, TS], r: [TX, HALL.north], street: false },
  { l: [TX, HALL.north], r: [TE, HALL.north], street: false }, { l: [TE, HALL.north], r: [TE, TN], street: false }, { l: [TE, TN], r: [TW, TN], street: false },
];
function railing(F: Face, s0: number, s1: number): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / 2.4)), k = Math.max(1, Math.round((s1 - s0) / 0.3)), t = -0.18;
  return [
    lay(F, s0, s1, 0.93, 1.08, t + 0.08, IRON, t - 0.08),
    ...nearOnly([
      lay(F, s0, s1, 0.1, 0.15, t + 0.025, IRON, t - 0.025), ...range(n + 1).map((i) => { const s = Math.min(Math.max(s0 + (i * (s1 - s0)) / n, s0 + 0.04), s1 - 0.04); return lay(F, s - 0.04, s + 0.04, 0, 0.95, t + 0.04, IRON, t - 0.04); }),
      ...range(k - 1).map((i): RoofPart => { const s = s0 + ((i + 1) * (s1 - s0)) / k; return { type: 'crystal', colour: IRON, corners: [T + 0.12, T + 0.95].flatMap((y) => [F.at3(s - 0.018, t - 0.012, y), F.at3(s + 0.018, t - 0.012, y), F.at3(s, t + 0.018, y)]) }; }),
    ]),
  ];
}

function terrace(): RoofPart[] {
  const parts: RoofPart[] = [];
  for (const { l, r, street } of EDGES) {
    const F = wall(l, r, [0, 0]), L = F.length, along = (p: UV): number => ((p[0] - l[0]) * (r[0] - l[0]) + (p[1] - l[1]) * (r[1] - l[1])) / L, off = (p: UV): number => Math.abs((p[0] - l[0]) * (r[1] - l[1]) - (p[1] - l[1]) * (r[0] - l[0])) / L;
    const gaps = FLIGHTS.filter((f) => off(f.at) < 0.1 && along(f.at) > 0 && along(f.at) < L).map((f): Span => [along(f.at) - f.width / 2, along(f.at) + f.width / 2]).sort((a, b) => a[0] - b[0]);
    const cuts = [0, ...gaps.flat(), L];
    for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i]!, b = cuts[i + 1]!;
      if (b - a < 0.2) continue;
      parts.push(...railing(F, a + 0.02, b - 0.02));
      if (!street) { parts.push(F.slab(a, b, 0, 0.12, 0, T, CONCRETE)); continue; }
      const n = Math.max(1, Math.round((b - a) / 8)), w = (b - a) / n;
      parts.push(F.slab(a - (i ? 0 : 0.28), b + (i + 2 < cuts.length ? 0 : 0.28), 0, 0.28, 0.42, T - 0.42, CONCRETE), F.slab(a, b, 0, 0.05, 0, 0.42, DARK));
      parts.push(...range(n).map((k) => squareWindow(F, a + (k + 0.5) * w, 0.06, w - 0.7, 0.34, 5, 1, '#8b8a83', '#2c3336', { out: 0.09, bar: 0.05 })));
    }
  }
  return [...parts, ...FLIGHTS.flatMap(flight), ...furniture()];
}

function flight({ at: [u, v], out: [ou, ov], width }: (typeof FLIGHTS)[number]): RoofPart[] {
  const h = width / 2, right: UV = [ov, -ou], end = (k: number): UV => [u + right[0] * h * k, v + right[1] * h * k], F = wall(end(-1), end(1), [u - ou * 5, v - ov * 5]);
  const tread = 0.35, run = tread * (RISERS - 1), y = (t: number): number => T - ((T - T / RISERS) * t) / run;
  const beam = (s: number, y0: number, y1: number, half: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [-0.1, run].flatMap((t) => [y0, y1].flatMap((q) => [F.at3(s - half, t, y(t) + q), F.at3(s + half, t, y(t) + q)])) });
  const rails = [0.06, width - 0.06, ...(width > 6 ? [h + (ov ? 0.9 : 1.7)] : [])];
  return [
    F.slab(0, width, -0.12, 0.08, 0, T + 0.02, STEP),
    ...range(RISERS - 1).map((i): RoofPart => F.slab(0, width, i * tread, (i + 1) * tread, 0, T * (1 - (i + 1) / RISERS), STEP)),
    ...rails.flatMap((s) => [beam(s, 0.86, 0.98, 0.05), ...nearOnly(range(8).map((i) => { const t = 0.05 + (i * (run - 0.1)) / 7; return F.slab(s - 0.02, s + 0.02, t - 0.02, t + 0.02, y(t) - 0.12, 1, IRON); }))]),
  ];
}

function furniture(): RoofPart[] {
  const at = (u: number, v: number, r: number, n = 8): LocalXZ[] => circle(uv(u, v), r, n);
  const parasol = (u: number, v: number): RoofPart[] => [
    { type: 'block', outline: at(u, v, 0.05, 6), y: T, height: 2.5, colour: IRON }, loft(at(u, v, 1.35), T + 2.15, at(u, v, 0.1), T + 2.6, GREEN),
    { type: 'block', outline: at(u, v, 0.6), y: T + 0.7, height: 0.06, colour: GREEN }, ...nearOnly([0, 1, 2, 3].map((k): RoofPart => ({ type: 'block', outline: circle(uv(u + 0.95 * Math.cos((k * Math.PI) / 2), v + 0.95 * Math.sin((k * Math.PI) / 2)), 0.2, 6), y: T, height: 0.45, colour: GREEN }))),
  ];
  const sign = (F: Face, s: number): RoofPart[] => [
    F.slab(s - 0.62, s - 0.54, 0.6, 0.68, 0, 2, PANEL), F.slab(s + 0.54, s + 0.62, 0.6, 0.68, 0, 2, PANEL), F.slab(s - 0.54, s + 0.54, 0.61, 0.67, 0.55, 1.4, BLUE),
    ...nearOnly(['MCLENNAN', 'PHYSICAL', 'LABS'].flatMap((t, i) => lettering(F, s - 0.47, 1.6 - i * 0.24, 0.13, t, WHITE, { t: 0.655, deep: 0.05, bold: 0.24 }))),
  ];
  return [
    ...parasol(-25, 51), ...parasol(-19.5, 53.4), ...parasol(-13, 50.6),
    ...sign(wall([TW, TS], [TX, TS], [0, 0]), 24.6), ...sign(wall([TW, TN], [TW, TS], [0, 0]), 72.8),
    floor([[41.82, 22.52], [44.58, 22.52], [44.58, 23.48], [41.82, 23.48]], CONCRETE, 15.5), floor(rect(42.72, 23.4, 43.68, 25.28), CONCRETE, 15.1),
  ];
}

export default {
  osm: 'w1428103037',
  name: 'McLennan Physical Laboratories',
  wall: BRICK, roof: PAVING, trim: ALUMINIUM, glass: GLASS, style: 'blank',
  surface: 'brick', mortar: JOINT,
  facades: towerWindows,
  roofParts: [...tower(), ...laboratories(), ...hall(), ...terrace()],
} satisfies BuildingProfile;
