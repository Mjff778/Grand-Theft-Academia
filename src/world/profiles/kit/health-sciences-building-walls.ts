import type { RoofPart } from '../../appearance/profile.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import {
  bar, course, DARK, EAST, FRAME, GLASS, GRANITE, H0, IN, LEDGE, LEN, M, NORTH, patch, pier, poly, PORTAL, range, ROW, row, sides, SOUTH, STONE, STONE_DARK, TALL, tint, UNDER, WEST, WIDE, type Front, type Solid,
} from './health-sciences-building-plan.ts';
import { GLYPHS } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const HALF = 0.185, JOINT = '#c4c0b3';
const SILL = 0.7, HEAD = 2.75, LOW = 0.865, HIGH = 2.83;
const lines = (faces: ReturnType<typeof patch>[], dir: 'ribs' | 'courses', pitch: number, width: number, colour: string, out = 0.015): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, colour, out });
const mod = (a: number, n: number): number => ((a % n) + n) % n;

function grid(W: Front, open: readonly [from: number, to: number] | null): RoofPart[] {
  const e = 0.4, l = LEN - e, parts: RoofPart[] = [], windows: StripWindow[] = [];
  const inside = (i: number): boolean => open !== null && i >= open[0] && i < open[1];
  if (open) {
    parts.push(course(W, e, pier(open[0]), H0 + 0.05, LEDGE - 0.1, -GLASS, 0.3, DARK), course(W, pier(open[1]), l, H0 + 0.05, LEDGE - 0.1, -GLASS, 0.3, DARK), course(W, pier(open[0]) - 0.05, pier(open[1]) + 0.05, PORTAL.head + 0.03, LEDGE - 0.1, -GLASS, 0.3, DARK));
    parts.push(course(W, e, pier(open[0]) + 0.02, H0, ROW, -0.015, IN + 0.02, STONE), course(W, pier(open[1]) - 0.02, l, H0, ROW, -0.015, IN + 0.02, STONE), course(W, pier(open[0]) - HALF, pier(open[1]) + HALF, PORTAL.head, row(1), -0.012, 0.4, STONE));
  } else parts.push(course(W, e, l, H0 + 0.05, LEDGE - 0.1, -GLASS, 0.3, DARK), course(W, e, l, H0, ROW, -0.015, IN + 0.02, STONE));
  for (const r of range(4)) parts.push(course(W, e, l, row(r) + TALL, row(r + 1), -0.015, GLASS + 0.05, STONE));
  parts.push(course(W, e, l, row(4) + TALL, LEDGE, -0.015, IN, STONE));
  parts.push(course(W, e, pier(0) + HALF, H0, LEDGE, 0, GLASS + 0.1, STONE), course(W, pier(48) - HALF, l, H0, LEDGE, 0, GLASS + 0.1, STONE));
  for (let i = 1; i < 48; i++) parts.push(course(W, pier(i) - HALF, pier(i) + HALF, open && i > open[0] && i < open[1] ? row(1) - 0.04 : ROW - 0.04, row(4) + TALL + 0.1, 0, GLASS + 0.05, STONE));
  for (const r of range(5)) for (const i of range(48)) {
    if (r === 0 && inside(i)) continue;
    if (!open && r === 0 && i === 21) { parts.push(course(W, pier(i) + HALF - 0.02, pier(i + 1) - HALF + 0.02, row(r) - 0.02, row(r) + TALL + 0.02, -0.03, GLASS, STONE)); continue; }
    const a = pier(i) + HALF, b = pier(i + 1) - HALF, y = row(r), short = r % 2 === 0 && i % 3 === 1, [left, right] = sides(W, a, b, -GLASS);
    if (short) parts.push(course(W, a - 0.02, b + 0.02, y - 0.02, y + LOW, -0.01, GLASS + 0.03, STONE), course(W, a - 0.02, b + 0.02, y + HIGH, y + TALL + 0.02, -0.01, GLASS + 0.03, STONE));
    windows.push({ left, right, y: y + (short ? LOW : SILL), height: short ? HIGH - LOW : HEAD - SILL, glass: tint(i + (W === NORTH ? 0 : 5), r) });
  }
  parts.push({ type: 'stripWindows', windows, colour: FRAME, bar: 0.05, deep: 0.08, out: 0.03 });
  const bands = open ? [patch(W, e, pier(open[0]) - 0.1, H0, ROW - 0.12, 0), patch(W, pier(open[1]) + 0.1, l, H0, ROW - 0.12, 0), patch(W, pier(open[0]) + 0.1, pier(open[1]) - 0.1, PORTAL.head + 0.1, row(1) - 0.35, 0)] : [patch(W, e, l, H0, ROW - 0.12, 0)];
  parts.push(lines([...bands, patch(W, e, l, row(4) + TALL + 0.12, LEDGE, 0)], 'ribs', M / 3, 0.02, JOINT));
  parts.push(...nearOnly([...[0, 2, 4].flatMap((r) => range(16).filter((i) => !(r === 0 && inside(i * 3 + 1))).map((i) => bar(W, pier(i * 3 + 1) + HALF, pier(i * 3 + 2) - HALF, row(r) + HIGH - 0.005, row(r) + HIGH + 0.03, -GLASS + 0.01, -0.03, UNDER))), ...range(5).map((r) => bar(W, e + 0.1, l - 0.1, row(r) + TALL - 0.005, row(r) + TALL + 0.03, -GLASS + 0.01, -0.03, UNDER)), ...(open ? [bar(W, e + 0.1, pier(open[0]) - 0.15, H0 - 0.005, H0 + 0.03, -IN, -0.03, UNDER), bar(W, pier(open[1]) + 0.15, l - 0.1, H0 - 0.005, H0 + 0.03, -IN, -0.03, UNDER)] : [bar(W, e + 0.1, l - 0.1, H0 - 0.005, H0 + 0.03, -IN, -0.03, UNDER)])]));
  parts.push(...nearOnly(range(5).flatMap((r) => (r === 0 && open ? [bar(W, e, pier(open[0]), row(r) - 0.05, row(r) + 0.01, -0.3, 0.035, STONE_DARK), bar(W, pier(open[1]), l, row(r) - 0.05, row(r) + 0.01, -0.3, 0.035, STONE_DARK)] : [bar(W, e, l, row(r) - 0.05, row(r) + 0.01, -0.3, 0.035, STONE_DARK)]))));
  return parts;
}

const COURSES = [0.96, 0.91, 0.96, 0.95, 0.55, 0.31, 0.9, 0.97, 0.91, 0.5, 0.4, 0.93, 0.9, 0.55, 0.95, 0.35, 0.9, 0.6, 0.95, 0.9, 0.5, 0.85, 0.42, 0.95, 0.88, 0.6, 0.9] as const;
const STONES = ['#a5a296', '#a8a496', '#b3ab9e', '#b2aa9d', '#aaa699', '#a19e92'] as const;
interface Hole { v0: number; v1: number; y0: number; y1: number }

function ashlar(W: Front, seed: number, holes: readonly Hole[]): RoofPart[] {
  const tones = new Map<string, ReturnType<typeof patch>[]>(), joints: ReturnType<typeof patch>[] = [], levels: ReturnType<typeof patch>[] = [];
  let k = seed;
  const next = (): number => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  let y = H0;
  for (const [i, h] of COURSES.entries()) {
    const top = Math.min(LEDGE, y + h);
    if (top - y < 0.15) break;
    const hit = holes.filter((o) => o.y0 < top - 0.02 && o.y1 > y + 0.02), free = (a: number, b: number): boolean => hit.every((o) => b < o.v0 + 0.02 || a > o.v1 - 0.02);
    if (i > 0) { let v = 0.02; for (const o of [...holes.filter((q) => q.y0 < y - 0.02 && q.y1 > y + 0.02).sort((p, q) => p.v0 - q.v0), { v0: WIDE - 0.02, v1: WIDE }]) { if (o.v0 - v > 0.1) levels.push(patch(W, v, o.v0, y - 0.02, y + 0.02, 0)); v = o.v1; } }
    for (let v = -next() * 0.6; v < WIDE - 0.25;) {
      const w = i === 0 ? 0.52 : 0.45 + next() * (h < 0.45 ? 1.25 : 0.7), a = Math.max(0.02, v), b = Math.min(WIDE - 0.02, v + w);
      if (a > 0.05 && free(a - 0.02, a + 0.02)) joints.push(patch(W, a - 0.02, a + 0.02, y, top, 0));
      const t = next();
      if (t < 0.52 && b - a > 0.25 && free(a, b)) { const key = `${Math.min(5, Math.floor((t / 0.52) * 6))} ${(Math.floor((b - a - 0.005) / 0.05) * 0.05).toFixed(2)}`; tones.set(key, [...(tones.get(key) ?? []), patch(W, a, b, y, top, 0)]); }
      v += w;
    }
    y = top;
  }
  return [
    ...[...tones].map(([key, faces]) => { const [i, w] = key.split(' '); return lines(faces, 'ribs', 99, Number(w), STONES[Number(i)]!, 0.012); }),
    lines(joints, 'ribs', 99, 0.022, JOINT, 0.022), lines(levels, 'courses', 99, 0.022, JOINT, 0.022),
  ];
}

const WINDOW = 1.36, TIER = 3.85;
function end(W: Front, rows: readonly number[], seed: number): RoofPart[] {
  const T = 0.42, across = range(4).map((i) => WIDE / 2 + (i - 1.5) * TIER);
  const holes = rows.flatMap((r) => across.map((c): Hole => ({ v0: c - WINDOW / 2, v1: c + WINDOW / 2, y0: row(r) + LOW, y1: row(r) + HIGH })));
  const parts: RoofPart[] = [];
  let y = H0;
  for (const r of rows) {
    parts.push(course(W, 0, WIDE, y, row(r) + LOW, 0, T, STONE));
    const cuts = [0, ...across.flatMap((c) => [c - WINDOW / 2, c + WINDOW / 2]), WIDE];
    for (let i = 0; i < cuts.length; i += 2) parts.push(course(W, cuts[i]!, cuts[i + 1]!, row(r) + LOW, row(r) + HIGH, 0, T, STONE));
    y = row(r) + HIGH;
  }
  parts.push(course(W, 0, WIDE, y, LEDGE, 0, T, STONE));
  parts.push({ type: 'stripWindows', colour: FRAME, bar: 0.06, deep: 0.08, out: 0.03, windows: holes.map((h, i) => { const [left, right] = sides(W, h.v0, h.v1, -T + 0.03); return { left, right, y: h.y0, height: h.y1 - h.y0, glass: tint(i + seed, i % 3) }; }) });
  parts.push(...nearOnly(holes.map((h) => bar(W, h.v0 - 0.03, h.v1 + 0.03, h.y0 - 0.04, h.y0 + 0.03, -T, 0.05, STONE_DARK))));
  return [...parts, ...ashlar(W, seed, holes)];
}

export function cut(W: Front, pts: readonly (readonly [v: number, y: number])[], w: number, colour: string, t0 = -0.03, t1 = 0.03): Solid[] {
  return pts.slice(1).map((q, i) => {
    const p = pts[i]!, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ex = (dx / l) * w * 0.3, ey = (dy / l) * w * 0.3, nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2);
    return poly(W, [[p[0] - ex + nx, p[1] - ey + ny], [q[0] + ex + nx, q[1] + ey + ny], [q[0] + ex - nx, q[1] + ey - ny], [p[0] - ex - nx, p[1] - ey - ny]], t0, t1, colour);
  });
}
const FIGURES: Record<string, { w: number; strokes: readonly (readonly [number, number, number, number])[] }> = {
  1: { w: 0.3, strokes: [[0.24, 0, 0.24, 1], [0.24, 1, 0, 0.76]] },
  5: { w: 0.56, strokes: [[0.54, 1, 0.08, 1], [0.08, 1, 0.04, 0.55], [0.04, 0.55, 0.36, 0.62], [0.36, 0.62, 0.56, 0.42], [0.56, 0.42, 0.56, 0.2], [0.56, 0.2, 0.36, 0], [0.36, 0, 0, 0.06]] },
  9: { w: 0.6, strokes: [[0.6, 0.5, 0.6, 0.8], [0.6, 0.8, 0.42, 1], [0.42, 1, 0.18, 1], [0.18, 1, 0, 0.8], [0, 0.8, 0, 0.62], [0, 0.62, 0.18, 0.45], [0.18, 0.45, 0.45, 0.45], [0.45, 0.45, 0.6, 0.55], [0.6, 0.5, 0.25, 0]] },
};
export function text(W: Front, v: number, y: number, size: number, words: string, colour: string, o: { bold?: number; dir?: 1 | -1; t0?: number; t1?: number; gap?: number; wide?: number } = {}): Solid[] {
  const { bold = 0.17, dir = 1, t0 = -0.03, t1 = 0.05, gap = 0.22, wide = 1 } = o;
  let u = 0;
  if (size < 0.13) return words.split(' ').map((w) => { const a = u, l = textLength(w, size, gap); u += l + 0.5 * size; return bar(W, v + dir * a, v + dir * (a + l), y + size * 0.2, y + size * 0.72, Math.min(t0, t1 - 0.08), t1, colour); });
  return [...words].flatMap((c) => {
    const g = FIGURES[c] ?? GLYPHS[c];
    if (!g) { u += 0.5 * size; return []; }
    const from = u;
    u += (g.w + gap) * size;
    return g.strokes.flatMap(([u0, v0, u1, v1]) => cut(W, [[v + dir * wide * (from + u0 * size), y + v0 * size], [v + dir * wide * (from + u1 * size), y + v1 * size]], bold * size, colour, t0, t1));
  });
}
export const textLength = (words: string, size: number, gap = 0.22): number => [...words].reduce((n, c) => n + ((FIGURES[c] ?? GLYPHS[c]) ? (FIGURES[c] ?? GLYPHS[c])!.w + gap : 0.5), -gap) * size;

const FIGURE: readonly (readonly (readonly [number, number])[])[] = [
  [[378, 258], [430, 190], [480, 140], [520, 118], [545, 113], [575, 128], [593, 155], [597, 230], [603, 290], [625, 310], [700, 335], [780, 362], [850, 388], [885, 408], [903, 440], [906, 520], [900, 700], [890, 820], [878, 890], [850, 910], [768, 950]],
  [[378, 258], [440, 320], [500, 375], [535, 352], [537, 375]], [[515, 380], [512, 430], [520, 480], [522, 545], [412, 545], [405, 510], [385, 485], [335, 462]],
  [[265, 468], [310, 478], [362, 508]], [[262, 490], [305, 503], [347, 533]], [[250, 518], [290, 528], [335, 553]], [[243, 543], [285, 555], [320, 578]],
  [[232, 570], [270, 582], [310, 610], [335, 640], [440, 650], [570, 657], [622, 610]], [[622, 610], [638, 680], [540, 682]],
  [[207, 446], [240, 435], [262, 405]], [[255, 440], [225, 490], [207, 560], [240, 655]], [[205, 455], [170, 505], [155, 555], [165, 600], [195, 640], [240, 657]], [[285, 610], [282, 645], [262, 670], [225, 675]],
  [[130, 682], [270, 733]], [[285, 736], [425, 682], [130, 680]], [[203, 767], [360, 767]],
  [[425, 690], [445, 705], [470, 700]], [[385, 743], [430, 738], [478, 725]], [[400, 768], [445, 763], [490, 750]], [[415, 790], [455, 787], [503, 775]], [[385, 730], [425, 813], [480, 810], [560, 783], [790, 797], [825, 780]],
  [[460, 815], [460, 860]], [[445, 858], [362, 895], [400, 992], [845, 992]],
];

function west(): RoofPart[] {
  const W = WEST, g0 = 0.25, g1 = WIDE - 0.25;
  const seal = (cx: number, cy: number, r: number, n = 10): (readonly [number, number])[] => range(n + 1).map((i) => [cx + r * 0.85 * Math.sin((2 * Math.PI * i) / n), cy + r * Math.cos((2 * Math.PI * i) / n)]);
  const S = '#8a8882', mark = '#6f6d68';
  return [
    ...end(W, [1, 2], 71),
    ...nearOnly(FIGURE.flatMap((l) => cut(W, l.map(([x, y]) => [1 + x / 260, 8.9 - y / 260 - 4.06 + H0] as const), 0.036, '#6b6559', -0.03, 0.026))),
    ...nearOnly(text(W, WIDE - 4.97, H0 + 0.31, 0.19, 'EDUCATION  CENTRE', '#55524b', { bold: 0.2, t1: 0.06, gap: 0.42 })),
    course(W, g0, g1, 0, H0 + 0.02, -0.09, 0.4, GRANITE), lines([patch(W, g0 + 0.2, g1 - 0.2, 0, H0, -0.09)], 'ribs', 1.83, 0.02, '#77756f'),
    ...nearOnly([
      bar(W, 1.64, 2.86, 0.35, 1.13, -0.12, -0.07, '#a4a29d'), bar(W, 1.62, 2.88, 1.13, 1.15, -0.12, -0.06, S),
      ...cut(W, seal(2.26, 0.7, 0.2), 0.045, S, -0.09, -0.04), ...cut(W, seal(2.26, 0.68, 0.12, 6), 0.03, mark, -0.09, -0.045), ...cut(W, [[2.12, 0.74], [2.4, 0.74]], 0.03, S, -0.09, -0.04),
      ...cut(W, [[2.09, 0.93], [2.15, 1.05], [2.26, 0.98], [2.37, 1.06], [2.44, 0.93]], 0.05, S, -0.09, -0.04),
      ...text(W, 1.76, 0.66, 0.17, '19', mark, { bold: 0.18, t0: -0.09, t1: -0.045 }), ...text(W, 2.55, 0.66, 0.17, '59', mark, { bold: 0.18, t0: -0.09, t1: -0.045 }),
    ]),
  ];
}

function east(): RoofPart[] {
  const W = EAST, g0 = 0.25, g1 = WIDE - 0.25, across = range(9).map((i) => WIDE / 2 + (i - 4) * 2.815), h = 0.68, y0 = 2, parts: RoofPart[] = [];
  parts.push(course(W, g0, g1, 0, y0, -0.09, 0.4, GRANITE));
  const cuts = [g0, ...across.flatMap((c) => [c - h, c + h]), g1];
  for (let i = 0; i < cuts.length; i += 2) parts.push(course(W, cuts[i]!, cuts[i + 1]!, y0, H0 + 0.02, -0.09, 0.4, GRANITE));
  parts.push({ type: 'stripWindows', colour: FRAME, bar: 0.07, deep: 0.08, out: 0.03, windows: across.map((c, i) => { const [left, right] = sides(W, c - h, c + h, -0.4); return { left, right, y: y0, height: H0 - y0, glass: tint(i * 3, 1) }; }) });
  return [
    ...end(W, [0, 1, 2], 1907), ...parts,
    ...across.map((c) => bar(W, c - h - 0.03, c + h + 0.03, 1.18, y0 + 0.02, -0.2, 0.0, STONE)),
    lines([patch(W, g0 + 0.1, g1 - 0.1, 0, 1.15, -0.09)], 'ribs', 1.4075, 0.02, '#77756f'), lines([patch(W, g0, g1, 0.55, 0.65, -0.09)], 'courses', 99, 0.02, '#77756f'),
    ...nearOnly([3.9, 20.8].flatMap((d) => light(W, d, H0 + 0.35))),
  ];
}
export const light = (W: Front, v: number, y: number): Solid[] => [poly(W, [[v - 0.19, y - 0.12], [v + 0.19, y - 0.12], [v + 0.19, y + 0.14], [v - 0.19, y + 0.14]], -0.02, 0.18, '#3a3b3d'), bar(W, v - 0.16, v + 0.16, y - 0.16, y - 0.1, 0.02, 0.16, '#c9cac4')];

export const walls = (): RoofPart[] => [...grid(NORTH, [12, 24]), ...grid(SOUTH, null), ...west(), ...east()];
