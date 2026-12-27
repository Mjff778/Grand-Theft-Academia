import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { cedar } from './kit/baldwin-north-garden.ts';
import { bar, disc, GLASS, houseKit, IRON, nearOnly, painted, range, ringStones, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { boulder, FLAT, peak } from './kit/spadina-crescent-pieces.ts';
import { H540 as H, NO_540 } from './kit/spadina-crescent-plan.ts';

const PAINT = '#b9b4a8', JOINT = '#a39e92', BASE = '#6d6b67', TRIM = '#c6c4bd', DOOR = '#6a675f', SILL = '#c0bcb1', IVY = '#8b8374', TERRACE = '#7b7974';
const K = houseKit(NO_540, { brick: PAINT, mortar: JOINT, frame: '#c3c2bc', sill: SILL, surface: 'painted-brick', shade: '#6f6b62' }), { hull, slab } = K, F = K.front(H.a0, H.a1, H.b), S = K.west(H.a0, H.back, H.b), G = H.gable, side = { a: -8.1, half: 3.35, y: 8.75, foot: 7.15 };
const street: AB[] = [[H.a0, H.back], [H.a0, H.b], [H.a1, H.b]];

const walls = (): RoofPart[] => {
  const up = [[-5.45, -4.4], [-2.72, -2.0], [0.95, 1.75], [3.4, 4.6]] as const, low = [[-5.3, -4.15], [3.2, 4.4]] as const, doors = [[-2.42, -1.62], [-1.4, -0.6], [-0.2, 0.6], [0.82, 1.62]] as const, rows = [-14.2, -10.1, -6.1, -2.4];
  for (const [p, q] of up) K.sash(F, p, q, 4.7, 6.3); for (const [p, q] of low) K.sash(F, p, q, 1.95, 3.5);
  for (const b of rows) { K.sash(S, b - 0.45, b + 0.45, 4.7, 6.3); K.sash(S, b - 0.45, b + 0.45, 1.95, 3.5); K.sash(S, b - 0.45, b + 0.45, 0.35, 0.95, { rail: 0 }); }
  const grille = (T: typeof F, p: number, q: number): RoofPart[] => nearOnly(range(5).map((i) => K.on(T, p + 0.04, q - 0.04, 2.15 + i * 0.27, 2.175 + i * 0.27, 0.12, '#c9c8c3', 0.09)));
  const arch = (a0: number, a1: number): RoofPart[] => { const c = F.s((a0 + a1) / 2), w = a1 - a0, k = 8, y = 3.12, rise = 0.3; return [F.F.solid([...range(k + 1).map((i): [number, number] => { const u = i / k; return [c - w / 2 + w * u, y + rise * (1 - (2 * u - 1) ** 2)]; }), [c + w / 2, H.floor], [c - w / 2, H.floor]], -0.04, 0.035, TRIM), ...nearOnly(ringStones(F.F, c, w, y, '#aaa598', { deep: 0.16, out: 0.03, k: 9, rise, t0: 0 }))]; };
  const vine = (path: readonly (readonly [number, number])[], w: number): RoofPart[] => nearOnly(painted(F.F, path.slice(1).map(([a, y], i) => { const [p, z] = path[i]!, s = F.s(p), t = F.s(a), l = Math.hypot(t - s, y - z) || 1, nx = (-(y - z) / l) * w, ny = ((t - s) / l) * w; return [[s - nx, z - ny], [t - nx * 0.7, y - ny * 0.7], [t + nx * 0.7, y + ny * 0.7], [s + nx, z + ny]] as [number, number][]; }), IVY, 0.02));
  const head = (a: number): RoofPart[] => { const s = F.s(a); return [F.F.solid([[s - 0.13, 3.72], [s + 0.13, 3.72], [s + 0.16, 4.0], [s, 4.1], [s - 0.16, 4.0]], 0, 0.3, '#24262a'), ...nearOnly([-1, 1].map((k) => F.F.solid([[s + k * 0.05, 4.02], [s + k * 0.16, 4.0], [s + k * 0.2, 4.24]], 0.05, 0.12, '#24262a'))), F.F.solid([[s - 0.07, 3.5], [s + 0.07, 3.5], [s + 0.1, 3.74], [s - 0.1, 3.74]], 0, 0.12, '#24262a')]; };
  return [
    K.course(street, 0, 1.72, 0.02, BASE, 'painted-brick', '#5c5a56'), ...low.flatMap(([p, q]) => grille(F, p, q)), ...rows.flatMap((b) => grille(S, b - 0.45, b + 0.45)), ...arch(-2.58, -0.44), ...arch(-0.36, 1.78),
    ...doors.flatMap(([p, q]) => [...K.door(F, p, q, H.floor, 3.12, { frame: TRIM, leaf: DOOR, panes: [], knob: 'l', out: 0.055 }), ...nearOnly([...range(3).map((i) => bar(F.F, F.s(p) + 0.17 + i * 0.17, F.s(p) + 0.29 + i * 0.17, 2.55, 2.87, 0.1, GLASS)), bar(F.F, F.s(p) + 0.28, F.s(p) + 0.52, 2.12, 2.17, 0.105, '#a08a52')])]),
    ...houseNumber(F.F, F.s(-1.5), 3.6, 0.24, '540', '#2a2a2b', 0.025, 0.16), ...houseNumber(F.F, F.s(0.72), 3.6, 0.24, '542', '#2a2a2b', 0.025, 0.16), ...head(-3.05), ...head(2.35),
    ...([[5.55, 0.3, -0.45, 0.022, 3], [4.95, 0.3, -0.3, 0.02, 5], [2.75, 1.2, -0.12, 0.018, 7], [5.7, 1.4, -0.15, 0.018, 9], [-3.55, 0.3, 0.06, 0.016, 11]] as const).flatMap(([a, y0, lean, w, seed]) => {
      const n = 11, rand = (i: number): number => { const v = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return v - Math.floor(v) - 0.5; }, stem = range(n + 1).map((i): [number, number] => [a + lean * i * 0.55 + rand(i) * 0.22, y0 + ((6.95 - y0) * i) / n]);
      return [...vine(stem, w), ...stem.slice(1, n).flatMap(([x, y], i) => ([-1, 1] as const).flatMap((k) => { const l = 0.55 + rand(i * 2 + k + 20) * 0.6, end = (u: number): number => Math.min(5.8, Math.max(seed > 10 ? -4.2 : -0.3, x + k * u)); return vine([[x, y], [end(l * 0.5), y + 0.22 + rand(i + 40) * 0.2], [end(l), y + 0.34 + rand(i + 60) * 0.3]], w * 0.55); }))];
    }),
    ...K.pipe(F, H.a1 - 0.14, 0.3, 6.9, '#b9b8b2', 0.3), ...nearOnly([bar(F.F, F.F.length - 0.75, F.F.length - 0.35, 1.5, 2.0, 0.18, '#a3a5a4'), ...painted(F.F, [disc(F.F.length - 0.55, 1.75, 0.12, 8)], '#4a4d4f', 0.19)]),
  ];
};
const roofs = (): RoofPart[] => {
  const o = 0.42, y = H.top, back = 2.6, m = (G.y - G.foot) / G.half, box: AB[] = [[H.a0, H.back], [H.a0, H.b], [H.a1, H.b], [H.a1, H.step.b]];
  const slopes = (along: 'a' | 'b'): RoofPart[] => { const Z = along === 'b' ? G : side, half = (Z.y - H.top + 0.12) / m, wall = along === 'b' ? H.b : H.a0, d = along === 'b' ? 1 : -1, out = wall + d * o, foot = Z.y - half * m, at = (u: number, v: number, z: number): P3 => (along === 'b' ? [Z.a + u, v, z] : [v, Z.a + u, z]);
    return ([-1, 1] as const).flatMap((k) => { const q = [at(k * half, out, foot), at(0, out, Z.y), at(0, wall - d * back, Z.y), at(k * half, wall - d * back, foot)]; return [hull('#5a5b5d', ...q, ...q.map(([a, b, z]): P3 => [a, b, z - 0.1])), K.slates([q], 0.2, '#47484a'), hull(TRIM, ...[out + d * 0.05, out - d * 0.04].flatMap((v): P3[] => [at(k * half, v, foot + 0.03), at(0, v, Z.y + 0.04), at(k * half, v, foot - 0.2), at(0, v, Z.y - 0.24)])), hull(TRIM, ...[out, wall].flatMap((v): P3[] => [0.1, 0.16].flatMap((t): P3[] => [at(k * half, v, foot - t), at(0, v, Z.y - t)])))]; }); };
  return [
    slab(H.a0 + 0.1, H.back + 0.1, H.a1 - 0.1, H.b - 0.1, y, y + 0.06, FLAT), slab(H.a1 - 0.2, H.back + 0.1, H.step.a - 0.1, H.step.b - 0.1, y, y + 0.06, FLAT), K.course(box, y - 0.38, y - 0.12, 0.14, TRIM), K.course(box, y - 0.14, y + 0.12, o, TRIM), K.course([[H.a1, H.step.b], [H.step.a, H.step.b], [H.step.a, H.back], [H.a0, H.back]], y - 0.1, y + 0.12, 0.08, '#8d8a83'),
    ...slopes('b'), ...slopes('a'), ...peak(K, [H.a0, H.b], [H.a1, H.b], { at: G.a, half: G.half, foot: G.foot, y: G.y }, 6.9, PAINT, 'painted-brick', JOINT), ...peak(K, [H.a0, H.back], [H.a0, H.b], { at: side.a, half: side.half, foot: side.foot, y: side.y }, 6.9, PAINT, 'painted-brick', JOINT),
    ...K.stack(-5.6, -8.1, 0.6, 0.9, 7.3, 9.6, '#8a4f3c', '#7d5b4c', '#77695c', 1), ...K.stack(5.45, -5.4, 0.5, 0.75, 7.3, 9.5, '#8a4f3c', '#7d5b4c', '#77695c', 1), ...nearOnly(([[-1, -5], [2.8, -11], [-3, -13]] as const).map(([a, b]) => slab(a - 0.12, b - 0.12, a + 0.12, b + 0.12, y, y + 0.45, '#9a9b99'))),
  ];
};
const yard = (): RoofPart[] => {
  const { a0, a1, b } = H.terrace, f = H.floor, w = H.b, n = 6, u = f / n, t = 0.28, down = (from: number, k: 1 | -1): RoofPart[] => range(n - 1).map((i) => { const x = from + k * t * (i + 1); return slab(Math.min(from - k * 0.1, x), w, Math.max(from - k * 0.1, x), b - 0.1, 0, f - u * (i + 1), TERRACE); });
  const rail = (y: number): RoofPart[] => { const r = 0.022, e = b - 0.1, l = a0 - t * (n - 1), q = a1 + t * (n - 1), z = (p: P3, s: P3): RoofPart => hull(IRON, ...[p, s].flatMap(([a, v, h]): P3[] => [[a, v - r, h - r], [a, v + r, h - r], [a, v - r, h + r], [a, v + r, h + r]])); return [z([a0, e, f + y], [a1, e, f + y]), z([a0, e, f + y], [l, e, y]), z([a1, e, f + y], [q, e, y])]; };
  return [
    slab(a0, w, a1, b, 0, f, TERRACE), slab(a0 - 0.03, b - 0.02, a1 + 0.03, b + 0.04, f - 0.12, f, '#8f8d87'), ...down(a0, -1), ...down(a1, 1), ...rail(0.95), ...rail(0.5), ...[a0, -1.5, 0, 1.5, a1].map((a) => slab(a - 0.025, b - 0.125, a + 0.025, b - 0.075, f, f + 0.97, IRON)), ...[a0 - t * (n - 1), a1 + t * (n - 1)].map((a) => slab(a - 0.025, b - 0.125, a + 0.025, b - 0.075, 0, 0.97, IRON)),
    slab(H.a0 - 0.6, b + 0.02, H.a1 + 0.2, b + 1.4, 0, 0.05, '#8d877c'), ...K.fence([[-9.75, H.b - 1.2, 0], [-9.75, H.back + 0.6, 0]], 1.1, IRON, { pitch: 0.16, width: 0.02, thick: 0.02 }), ...([[-2.2, 0.62, 4.4], [-3.6, 0.6, 4.9], [-7.4, 0.62, 4.6], [-10.6, 0.65, 5.0], [-11.8, 0.6, 4.5], [-14.6, 0.62, 4.7]] as const).flatMap(([v, r, h], i) => cedar(K, -8.95, v, r, h, 700 + i)),
    boulder(K, -8.6, 0.6, 0.55, 0.6, '#87807a'), ...[6.35, 6.95, 7.5].flatMap((a) => dustbin(K, a, -1.2, '#26364a')),
  ];
};
const E = K.east(H.a1, H.step.b, H.b), B = K.back(H.a0, H.step.a, H.back);
for (const y of [1.95, 4.7]) { for (const b of [-3, -7]) K.sash(E, b - 0.45, b + 0.45, y, y + 1.55); for (const a of [-4.6, -0.9, 2.8, 6.1]) K.sash(B, a - 0.45, a + 0.45, y, y + 1.55); }

export default {
  osm: NO_540.osm, name: '540-542 Spadina Crescent',
  style: 'blank', wall: PAINT, roof: FLAT, trim: TRIM, glass: GLASS, surface: 'painted-brick', mortar: JOINT,
  doors: [-2.02, -1.0, 0.2, 1.22].map((a) => ({ wall: K.ab(a, H.b), width: 0.8, height: 2.9, shape: 'rect' as const })),
  roofParts: [...walls(), ...roofs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
