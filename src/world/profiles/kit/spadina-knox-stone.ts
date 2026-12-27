import type { RoofPart } from '../../appearance/profile.ts';
import { bar, nearOnly, range, type Face, type Pt } from './baldwin-north-pieces.ts';
import { arch, archRing, halfAt, lines, sloped } from './emmanuel-college-stone.ts';

export const RUBBLE = '#89827a', BEDS = '#6d675d', ASHLAR = '#a69d90', WEATHER = '#8a8379', DIM = '#6c665c', TONE = '#989087', SLATE = '#565a5d', SLATE_LINE = '#474b4e', COPPER = '#7b9c8a', SEAM = '#64867a', OAK = '#4f2a22', DARK = '#262726', SLAT = '#a9a89e', STEP = '#a39c8d', WORN = '#b1aa9b';
const WALL = '#2b3137';
export const beds = (F: Face, y0: number, y1: number, s0 = 0, s1 = F.length, t = 0.0): RoofPart[] => nearOnly([{ type: 'scoreLines', faces: [([[s0, y0], [s1, y0], [s1, y1], [s0, y1]] as Pt[]).map(([s, y]) => F.at3(s, t, y))], dir: 'courses', pitch: 0.175, start: 0.09, width: 0.02, out: 0.07, colour: BEDS }]);
export const hoodStones = (F: Face, s: number, w: number, y: number, rise: number, deep: number, out = 0.1, k = 13): RoofPart[] => nearOnly(archRing(F, s, w, y, rise, deep, -0.05, out, RUBBLE, k).map((p, i) => (i % 2 && p.type === 'crystal' ? { ...p, colour: TONE } : p)));
export function lancet(F: Face, s: number, w: number, sill: number, apex: number, o: { slats?: boolean; frame?: number; hood?: number } = {}): RoofPart[] {
  const rise = w * 1.9, y = apex - rise, g = o.frame ?? 0.16, head = arch(s, w, y, rise, 0, 3);
  return [
    F.solid([...arch(s, w + g, y, rise + g, 0, 3), [s + w + g, sill - 0.05], [s - w - g, sill - 0.05]], -0.05, 0.09, ASHLAR), F.solid([...head, [s + w, sill], [s - w, sill]], -0.05, 0.1, o.slats ? DARK : WALL),
    ...nearOnly([
      sloped(F, s - w - g - 0.08, s + w + g + 0.08, sill - 0.3, 0.2, sill + 0.02, 0.12, ASHLAR, 0.08), ...archRing(F, s, w, y, rise, 0.07, 0, 0.17, ASHLAR, 3), bar(F, s - w - 0.07, s - w, sill, y, 0.17, ASHLAR), bar(F, s + w, s + w + 0.07, sill, y, 0.17, ASHLAR),
      ...(o.slats ? range(Math.floor((apex - 0.12 - sill) / 0.21)).map((i) => { const v = sill + 0.06 + i * 0.21, h = Math.min(w, halfAt(v + 0.1, w, y, rise)); return bar(F, s - h, s + h, v, v + 0.1, 0.15, SLAT, 0.08); }) : [lines(F, [[s - w, sill], [s + w, sill], [s + w, y], [s - w, y]], 0.105, 'courses', 0.4, 0.02, '#6c7274', sill % 0.4)]),
    ]),
    ...(o.hood ? [...hoodStones(F, s, w + g + 0.1, y, rise + g * 1.3 + 0.1, o.hood, 0.08, 5), ...nearOnly([...archRing(F, s, w + g, y, rise + g * 1.2, 0.09, -0.02, 0.2, WEATHER, 4), ...[-1, 1].map((k) => bar(F, s + k * (w + g + 0.05) - 0.09, s + k * (w + g + 0.05) + 0.09, y - 0.2, y + 0.02, 0.22, DIM))])] : []),
  ];
}
export const buttress = (F: Face, s: number, half: number, stages: readonly (readonly [top: number, out: number])[], from = 0): RoofPart[] => stages.flatMap(([top, out], i): RoofPart[] => {
  const y0 = stages[i + 1]?.[0] ?? from, inner = i ? stages[i - 1]![1] : 0, rise = Math.max(0.2, (out - inner) * 1.6);
  return [
    { type: 'wallCourse', path: [F.at(s - half, -0.02), F.at(s - half, out), F.at(s + half, out), F.at(s + half, -0.02)], y: y0, height: top - y0, depth: Math.min(0.3, half * 0.8), colour: RUBBLE, surface: 'rough-stone', mortar: BEDS },
    sloped(F, s - half - 0.05, s + half + 0.05, top - 0.05, out + 0.07, top + rise, inner, ASHLAR, 0.1),
  ];
});
export const rake = (F: Face, pts: readonly Pt[], thick: number, up = 0.18, down = 0.16, colour = WEATHER): RoofPart[] => pts.slice(1).map((q, i) => {
  const p = pts[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: Pt = [(-(q[1] - p[1]) / l) * Math.sign(q[0] - p[0]), Math.abs(q[0] - p[0]) / l];
  return F.solid([[p[0] - n[0] * down, p[1] - n[1] * down], [q[0] - n[0] * down, q[1] - n[1] * down], [q[0] + n[0] * up, q[1] + n[1] * up], [p[0] + n[0] * up, p[1] + n[1] * up]], -thick, 0.14, colour);
});
export function portal(F: Face, s: number, o: { half: number; apex: number; gable: number; foot: number; floor: number; deep: number; door: number; twin?: boolean }): RoofPart[] {
  const { half: w, apex, gable, foot, floor, deep, door } = o, spring = 4.1, rise = apex - spring, g = w + 0.12, k = 6, p = arch(s, w, spring, rise, 0, k), over = (x: number): number => gable - ((gable - foot) * Math.abs(x - s)) / g, orders = 4, step = (w - door - 0.1) / orders;
  const back = -deep + 0.02, lintel = 3.72, crown = spring + (rise * (door + 0.1)) / w;
  return [
    ...range(2 * k).map((i) => { const u = p[i]!, v = p[i + 1]!; return F.solid([u, v, [v[0], over(v[0])], [u[0], over(u[0])]], -deep, 0, ASHLAR); }), ...[-1, 1].map((j) => F.solid([[s + j * w, floor], [s + j * g, floor], [s + j * g, foot], [s + j * w, over(s + j * w)]], -deep, 0, ASHLAR)),
    ...rake(F, [[s - g - 0.12, foot - 0.12], [s, gable], [s + g + 0.12, foot - 0.12]], deep + 0.3, 0.13, 0.1),
    ...range(orders).flatMap((i) => { const r = w - step * i, t = -((i + 0.5) * deep) / (orders + 0.6), c = i % 2 ? ASHLAR : '#958c80'; return [...archRing(F, s, r - step, spring, (rise * (r - step)) / w, step, -deep, t, c, 5), bar(F, s - r, s - r + step, floor, spring, t, c, -deep), bar(F, s + r - step, s + r, floor, spring, t, c, -deep)]; }),
    ...nearOnly(range(orders).flatMap((i) => [-1, 1].flatMap((j) => { const r = w - step * (i + 0.5), t = -((i + 0.5) * deep) / (orders + 0.6), x = s + j * r; return [bar(F, x - 0.075, x + 0.075, floor + 0.55, spring - 0.32, t + 0.07, '#b0a799', t - 0.02), bar(F, x - 0.12, x + 0.12, spring - 0.34, spring - 0.12, t + 0.1, WEATHER, t - 0.02), bar(F, x - 0.12, x + 0.12, floor, floor + 0.56, t + 0.09, WEATHER, t - 0.02)]; }))),
    ...nearOnly([...archRing(F, s, w + 0.02, spring, rise + 0.02, 0.1, -0.02, 0.09, WEATHER, 6), ...[-1, 1].map((j) => bar(F, s + j * (g + 0.04) - 0.17, s + j * (g + 0.04) + 0.17, foot - 0.62, foot - 0.1, 0.24, DIM)), bar(F, s - 0.09, s + 0.09, gable + 0.05, gable + 0.62, -0.02, WEATHER, -0.2), bar(F, s - 0.24, s + 0.24, gable + 0.34, gable + 0.5, 0.0, WEATHER, -0.22), F.solid(range(8).map((i): Pt => [s + 0.24 * Math.cos((i * Math.PI) / 4), gable - 0.95 + 0.24 * Math.sin((i * Math.PI) / 4)]), -0.02, 0.03, DIM)]),
    F.solid([...arch(s, door + 0.12, spring, crown - spring + 0.1, 0, 4), [s + door + 0.12, floor], [s - door - 0.12, floor]], -deep - 0.1, back, ASHLAR), ...(o.twin ? [-0.5, 0.5].flatMap((j) => { const c = s + j * (door + 0.1), r = door / 2 - 0.12; return [F.solid([...arch(c, r * 0.72, spring + 0.28, r * 1.1, 0, 3), [c + r * 0.72, spring + 0.08], [c - r * 0.72, spring + 0.08]], back - 0.02, back + 0.03, WALL)]; }) : [F.solid([...arch(s, door - 0.05, spring + 0.08, crown - spring - 0.22, 0, 4)], back - 0.02, back + 0.03, WALL), ...nearOnly([-0.5, 0, 0.5].map((j) => bar(F, s + j * door - 0.04, s + j * door + 0.04, spring + 0.05, spring + (crown - spring) * (j ? 0.62 : 0.85), back + 0.08, ASHLAR, back)))]),
    ...[-1, 1].flatMap((j) => { const m = o.twin ? 0.16 : 0.02, u0 = Math.min(s + j * m, s + j * door), u1 = Math.max(s + j * m, s + j * door); return [bar(F, u0, u1, floor, lintel, back + 0.06, OAK, back - 0.02), ...nearOnly([[0.08, 0.42], [0.5, 0.92]].map(([a, b]) => bar(F, u0 + 0.16, u1 - 0.16, floor + (lintel - floor) * a!, floor + (lintel - floor) * b!, back + 0.075, a! < 0.3 ? '#3b1f1a' : WALL, back)))]; }),
    ...nearOnly([bar(F, s - door - 0.1, s + door + 0.1, lintel, spring - 0.02, back + 0.12, WEATHER, back - 0.02), ...(o.twin ? [bar(F, s - 0.16, s + 0.16, floor, lintel, back + 0.2, ASHLAR, back - 0.02)] : [])]),
  ];
}
