import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, houseKit, IRON, nearOnly, painted, range, ringStones, stroke, type Face, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { number } from './kit/spadina-bloor-signs.ts';
import { archOutline } from './kit/stonework.ts';
import { NO_SYNAGOGUE, SYNAGOGUE as Y } from './kit/west-edge-plan.ts';

const BRICK = '#7e6644', SEAM = '#9b8a6c', STONE = '#b3ac9d', WORN = '#a19a8b', LEAF = '#7c3a30', LEAFLINE = '#5f2b25', AMBER = '#6d6248', GREEN = '#46574f', LEAD = '#2d2f2e', ROOF = '#8b8880';
const K = houseKit(NO_SYNAGOGUE, { brick: BRICK, mortar: SEAM, frame: STONE, sill: STONE }), T1 = K.front(Y.a0, Y.w1, Y.front), T2 = K.front(Y.e0, Y.a1, Y.front), R = K.front(Y.w1, Y.e0, Y.recess);

const leaded = (F: Face, s0: number, s1: number, y0: number, y1: number, cols: number, pitch: number, out: number): RoofPart[] => {
  const n = Math.round((y1 - y0) / pitch), w = (s1 - s0) / cols, h = (y1 - y0) / n;
  return nearOnly([...painted(F, range(n * cols).filter((i) => (i * 7) % 5 < 2).map((i): Pt[] => { const u = s0 + (i % cols) * w, v = y0 + Math.floor(i / cols) * h; return [[u, v], [u + w, v], [u + w, v + h], [u, v + h]]; }), AMBER, out + 0.002), ...range(cols - 1).map((i) => bar(F, s0 + w * (i + 1) - 0.008, s0 + w * (i + 1) + 0.008, y0, y1, out + 0.008, LEAD, 0)), ...range(n - 1).map((i) => bar(F, s0, s1, y0 + h * (i + 1) - 0.008, y0 + h * (i + 1) + 0.008, out + 0.008, LEAD, 0))]);
};
const tower = (S: typeof T1, a0: number, a1: number, c: number): RoofPart[] => {
  const F = S.F, s = S.s(c), y = 8.95, r = 0.63, w = 0.56, g = 0.06, path = [[a0, 239], [a0, Y.front], [a1, Y.front], [a1, 239]] as const, spokes = range(12).map((i) => (i * Math.PI) / 6), crest = 0.74;
  return [
    F.solid(archOutline(s, 3.95, 1.36, y, 0.68, 12), -0.05, 0.04, STONE), F.solid(disc(s, y, r - 0.02, 16), 0, 0.055, GREEN), ...nearOnly([...painted(F, spokes.filter((_, i) => i % 2 === 0).map((t): Pt[] => [[s + 0.24 * Math.cos(t), y + 0.24 * Math.sin(t)], [s + 0.58 * Math.cos(t), y + 0.58 * Math.sin(t)], [s + 0.58 * Math.cos(t + 0.52), y + 0.58 * Math.sin(t + 0.52)], [s + 0.24 * Math.cos(t + 0.52), y + 0.24 * Math.sin(t + 0.52)]]), AMBER, 0.057), ...spokes.map((t) => F.solid(stroke([s + 0.22 * Math.cos(t), y + 0.22 * Math.sin(t), s + 0.61 * Math.cos(t), y + 0.61 * Math.sin(t), 0.035, 0.035]), 0.04, 0.085, STONE)), ...ringStones(F, s, 0.4, y, STONE, { deep: 0.04, out: 0.085, k: 8, t0: 0.04 }), F.solid(disc(s, y, 0.1, 8), 0.04, 0.09, STONE)]),
    ...[-1, 1].flatMap((k) => { const m = s + k * (w / 2 + g / 2); return [F.solid(archOutline(m, 5.55, w - 0.04, 8.0, w / 2 - 0.02, 8), 0, 0.055, GREEN), F.solid([[m - w / 2 + 0.02, 3.99], [m + w / 2 - 0.02, 3.99], [m + w / 2 - 0.02, 5.02], [m - w / 2 + 0.02, 5.02]], 0, 0.055, GREEN), ...leaded(F, m - w / 2 + 0.02, m + w / 2 - 0.02, 5.55, 8.0, 3, 0.17, 0.055), ...leaded(F, m - w / 2 + 0.02, m + w / 2 - 0.02, 3.99, 5.02, 3, 0.17, 0.055)]; }),
    ...ringStones(F, s, 1.4, y, STONE, { deep: 0.38, out: 0.09, k: 13, t0: -0.02 }), ...nearOnly(ringStones(F, s, 2.14, y, WORN, { deep: 0.07, out: 0.14, k: 13, t0: -0.02 })), bar(F, s - 0.8, s + 0.8, 3.8, 3.95, 0.16, STONE), bar(F, s - 0.68, s + 0.68, 5.04, 5.52, 0.06, STONE), ...nearOnly([-1, 1].map((k) => bar(F, s + k * 0.3 - 0.22, s + k * 0.3 + 0.22, 5.14, 5.42, 0.075, WORN))),
    K.course([[a0, 239], [a0, Y.front], [c - 1.06, Y.front]], 8.82, 9.16, 0.07, STONE), K.course([[c + 1.06, Y.front], [a1, Y.front], [a1, 240.4]], 8.82, 9.16, 0.07, STONE), K.course(path, 3.36, 3.65, 0.09, STONE), K.course(path, 0, 0.32, 0.07, WORN),
    bar(F, s - 0.72, s + 0.72, 0.45, 2.55, 0.05, STONE), bar(F, s - 0.16, s + 0.16, 2.5, 2.75, 0.08, STONE), bar(F, s - 0.8, s + 0.8, 0.45, 0.62, 0.13, STONE), bar(F, s - 0.52, s + 0.52, 0.66, 2.25, 0.065, GLASS), ...nearOnly([...range(5).map((i) => bar(F, s - 0.52 + i * 0.26 - 0.015, s - 0.52 + i * 0.26 + 0.015, 0.66, 2.25, 0.09, '#6f6d66')), ...range(5).map((i) => bar(F, s - 0.52, s + 0.52, 0.66 + i * 0.39, 0.69 + i * 0.39, 0.09, '#6f6d66'))]),
    K.block4(a0, 239, a1, Y.front, Y.tower - 0.1, 10.95, BRICK, 'brick', SEAM), K.slab(a0 + 0.02, 239.02, a1 - 0.02, Y.front - 0.02, Y.tower - 0.3, 10.94, BRICK), K.slab(a0 - 0.04, 238.95, c - crest - 0.12, Y.front + 0.05, 10.95, 11.17, STONE), K.slab(c + crest + 0.12, 238.95, a1 + 0.04, Y.front + 0.05, 10.95, 11.17, STONE), F.solid([[s - crest - 0.14, 10.95], [s + crest + 0.14, 10.95], [s + crest + 0.14, 11.32], [s - crest - 0.14, 11.32]], -0.34, 0.012, BRICK),
    ...[-1, 1].map((k) => F.solid([[s + k * 0.46, 11.3], [s + k * (crest + 0.2), 11.3], [s + k * (crest + 0.2), 11.44], [s + k * 0.46, 11.44]], -0.38, 0.06, STONE)), F.solid([...range(9).map((i): Pt => [s + 0.6 * Math.cos((i * Math.PI) / 8), 11.4 + 0.56 * Math.sin((i * Math.PI) / 8)]), [s - 0.6, 11.3], [s + 0.6, 11.3]], -0.32, 0.012, BRICK),
  ];
};
const middle = (): RoofPart[] => {
  const F = R.F, c = R.s(Y.mid), y0 = Y.floor, L = F.length, doors = [R.s(23.42), R.s(25.7)], q = 8.95, r = 1.42;
  return [
    F.solid([[0.01, y0], [L - 0.01, y0], [L - 0.01, 7.45], [c, 8.05], [0.01, 7.45]], -0.05, 0.05, STONE), ...([[0, 7.42, c, 8.04], [c, 8.04, L, 7.42]] as const).flatMap(([s0, v0, s1, v1]) => [F.solid([[s0, v0], [s1, v1], [s1, v1 + 0.2], [s0, v0 + 0.2]], 0, 0.24, STONE), ...nearOnly([F.solid([[s0, v0 - 0.2], [s1, v1 - 0.2], [s1, v1 - 0.12], [s0, v0 - 0.12]], 0, 0.14, WORN), ...range(9).map((i) => { const t = (i + 0.5) / 9, u = s0 + (s1 - s0) * t, v = v0 + (v1 - v0) * t; return bar(F, u - 0.055, u + 0.055, v - 0.11, v + 0.01, 0.19, STONE); })])]),
    ...nearOnly(number(F, c - 0.4, 6.72, 0.24, '1930', '#7d776a', 0.055)), ...nearOnly(ringStones(F, c, 0.12, 6.35, WORN, { deep: 0.06, out: 0.1, k: 6 })),
    ...doors.flatMap((s) => [
      ...ringStones(F, s, 1.56, 5.55, STONE, { deep: 0.2, out: 0.13, k: 11, t0: 0 }), ...nearOnly(range(13).map((i) => { const t = ((i + 0.5) * Math.PI) / 13; return F.solid(disc(s + 0.99 * Math.cos(t), 5.55 + 0.99 * Math.sin(t), 0.075, 6), 0, 0.11, WORN); })), bar(F, s - 1.0, s + 1.0, 5.36, 5.54, 0.17, STONE),
      ...range(5).map((i) => { const x = (i - 2) * 0.27, h = Math.sqrt(0.74 ** 2 - (Math.abs(x) + 0.1) ** 2) - 0.1; return F.solid(archOutline(s + x, 5.58, 0.2, 5.58 + Math.max(0.06, h - 0.04), 0.1, 6), 0, 0.065, i % 2 ? AMBER : GREEN); }),
      bar(F, s - 0.86, s + 0.86, y0, 4.98, 0.06, LEAFLINE), ...[-1, 1].map((k) => bar(F, Math.min(s + k * 0.02, s + k * 0.83), Math.max(s + k * 0.02, s + k * 0.83), y0 + 0.03, 4.94, 0.085, LEAF)), ...nearOnly([-1, 1].flatMap((k) => [...range(5).map((i) => { const m = s + k * 0.425, v = y0 + 0.16 + i * 0.44; return bar(F, m - 0.29, m + 0.29, v, v + 0.34, 0.1, '#8a4438'); }), bar(F, s + k * 0.1 - 0.02, s + k * 0.1 + 0.02, y0 + 0.95, y0 + 1.3, 0.13, IRON)])),
    ]),
    ...[R.s(22.4), c, R.s(26.74)].flatMap((s, i) => { const w = i === 1 ? 0.2 : 0.13; return [bar(F, s - w, s + w, y0, 5.0, 0.12, STONE), ...nearOnly([bar(F, s - w - 0.05, s + w + 0.05, 5.0, 5.36, 0.16, STONE), bar(F, s - w - 0.05, s + w + 0.05, y0, y0 + 0.24, 0.17, STONE)])]; }), ...nearOnly([bar(F, R.s(22.36), R.s(22.52), 5.62, 5.86, 0.2, '#c9c6b4')]),
    F.solid([...range(15).map((i): Pt => [c + r * Math.cos((i * Math.PI) / 14), q + 1.62 * Math.sin((i * Math.PI) / 14)]), [c - r, q - 0.02], [c + r, q - 0.02]], -0.05, 0.05, STONE), ...ringStones(F, c, 2 * r, q, STONE, { deep: 0.3, out: 0.1, k: 15, rise: 1.62, t0: 0 }), ...nearOnly(ringStones(F, c, 2 * r + 0.6, q, WORN, { deep: 0.07, out: 0.17, k: 15, rise: 1.92, t0: 0 })), bar(F, c - r - 0.4, c + r + 0.4, q - 0.2, q, 0.16, STONE),
    ...([[0, 0.5, 0.42], [-0.92, 0.43, 0.38], [0.92, 0.43, 0.38], [-0.68, 1.06, 0.25], [0.68, 1.06, 0.25], [0, 1.25, 0.33]] as const).flatMap(([x, v, k]) => [F.solid(disc(c + x, q + v, k, 14), 0, 0.065, '#4a4f53'), ...nearOnly(range(2).map((i) => { const h = q + v + (i - 0.5) * k * 0.7, z = Math.sqrt(k * k - (h - q - v) ** 2); return bar(F, c + x - z, c + x + z, h - 0.01, h + 0.01, 0.075, '#6b6f70'); }))]),
    K.course([[Y.w1, Y.recess], [Y.e0, Y.recess]], 9.0, 10.75, 0.01, BRICK, 'brick', SEAM), K.slab(Y.w1, Y.recess - 0.35, Y.e0, Y.recess + 0.04, Y.roof, 11.35, BRICK), K.slab(Y.w1 - 0.05, Y.recess - 0.4, Y.e0 + 0.05, Y.recess + 0.12, 11.3, 11.72, STONE),
  ];
};
const steps = (): RoofPart[] => {
  const { a0, a1, b0, n, tread } = Y.stairs, up = Y.floor / n, { b0: p0, b1: p1, w, top } = Y.pier, cheek = (a: number): RoofPart[] => [
    K.block4(a, Y.front, a + w - 0.14, p0 + 0.05, 0, 2.85, BRICK, 'brick', SEAM), K.slab(a - 0.05, Y.front, a + w - 0.09, p0 + 0.05, 2.85, 3.08, STONE), K.slab(a - 0.04, p0, a + w, p1, 0, 0.3, WORN), K.slab(a, p0 + 0.04, a + w - 0.04, p1 - 0.04, 0.28, top - 0.32, STONE), K.slab(a - 0.05, p0 - 0.01, a + w + 0.01, p1 + 0.01, top - 0.34, top - 0.2, WORN), K.slab(a - 0.1, p0 - 0.06, a + w + 0.06, p1 + 0.06, top - 0.2, top, STONE),
  ];
  const b = (i: number): number => b0 + tread * i, rail = (a: number, from: number): RoofPart[] => { const y = (d: number): number => Y.floor - up * Math.max(0, (d - b0) / tread), end = b(n - 1) + 0.12; return K.fence([[a, from, Y.floor], [a, b0, Y.floor], [a, end, y(end)]], 0.92, IRON, { pitch: 1.1, width: 0.035, thick: 0.035, rail: 0.045 }); };
  return [
    K.slab(a0, Y.recess - 0.02, a1, b0, 0, Y.floor, WORN), ...K.flight(a0, a1, b0, Y.floor, n, tread, WORN, '#b0a999'), ...cheek(21.55), ...cheek(26.9), ...rail(a0 + 0.12, 241.2), ...rail(Y.mid, 241.9), ...rail(a1 - 0.12, 241.2),
    K.paving(18.55, Y.front, 21.35, 243.4, '#97938a', 0.115), K.paving(27.85, Y.front, 30.35, 243.4, '#97938a', 0.115), K.paving(a0 - 0.8, 245.3, a1 + 0.8, 246.3, '#97938a', 0.108), K.slab(18.5, 243.3, 21.4, 243.45, 0, 0.3, STONE),
  ];
};
const roof = (): RoofPart[] => {
  const d = Y.dome, n = 20, rows = 6, at = (i: number, j: number, g = 0): P3 => { const u = (i / rows) * (Math.PI / 2) * 0.97, t = (j * 2 * Math.PI) / n; return [d.a + (d.r + g) * Math.cos(u) * Math.cos(t), d.b + (d.r + g) * Math.cos(u) * Math.sin(t), d.y0 + 0.2 + (d.y1 - d.y0 - 0.2 + g) * Math.sin(u)]; }, G = Y.attic;
  const rust = ['#b8b3a7', '#a89a8a', '#9c8069', '#8f6a50', '#87593f', '#80523a'];
  return [
    ...deck(K, Y.a0, Y.back, Y.a1, 239, Y.roof, ROOF, STONE, 0.42), ...deck(K, Y.a0, 238.9, Y.w1, Y.front - 0.3, Y.tower, ROOF, BRICK, 0.2), ...deck(K, Y.e0, 238.9, Y.a1, Y.front - 0.3, Y.tower, ROOF, BRICK, 0.2),
    K.hull('#8f8b83', ...range(n).flatMap((j): P3[] => { const t = (j * 2 * Math.PI) / n; return [[d.a + (d.r + 0.25) * Math.cos(t), d.b + (d.r + 0.25) * Math.sin(t), Y.roof], [d.a + (d.r + 0.2) * Math.cos(t), d.b + (d.r + 0.2) * Math.sin(t), d.y0 + 0.22]]; })),
    ...range(rows).map((i) => K.hull(rust[i]!, ...range(n).flatMap((j): P3[] => [at(i, j), at(i + 1, j)]))), ...nearOnly(range(n).flatMap((j) => range(rows - 1).map((i) => { const p = at(i, j, 0.05), q = at(i + 1, j, 0.05), o = at(i, j, -0.08), z = at(i + 1, j, -0.08), t = (j * 2 * Math.PI) / n, x = -Math.sin(t) * 0.045, w = Math.cos(t) * 0.045; return K.hull((i + j) % 3 ? '#c0bab0' : '#93705a', ...[p, q].flatMap(([a, b, y]): P3[] => [[a - x, b - w, y], [a + x, b + w, y]]), o, z); }))),
    K.hull('#80523a', ...range(8).flatMap((j): P3[] => { const t = j * 0.785; return [[d.a + 0.35 * Math.cos(t), d.b + 0.35 * Math.sin(t), d.y1 - 0.05], [d.a + 0.22 * Math.cos(t), d.b + 0.22 * Math.sin(t), d.y1 + 0.22]]; })),
    ...K.pitched('b', (G.a0 + G.a1) / 2, G.a0 - 0.15, G.a1 + 0.15, G.b0 - 0.15, G.b1 + 0.15, G.y, G.eave, '#94664b', '#6f4835', { thick: 0.08, ribs: true, pitch: 0.4 }), K.hull('#8d8577', ...[G.b0, G.b1].flatMap((b): P3[] => [[G.a0, b, Y.roof], [G.a1, b, Y.roof], [G.a0, b, G.eave - 0.04], [G.a1, b, G.eave - 0.04], [(G.a0 + G.a1) / 2, b, G.y - 0.1]])),
    ...K.stack(19.05, 221.3, 0.95, 0.95, Y.roof - 0.1, 12.7, BRICK, SEAM, STONE, 1), K.slab(Y.w1 - 0.1, 238.0, Y.e0 + 0.1, 239.6, Y.roof, 10.95, '#9a948a'),
  ];
};
const sides = (): void => {
  for (const S of [K.west(Y.a0, Y.back, 238), K.east(Y.a1, Y.back, 238)]) for (const b of [223.4, 227.2, 231, 234.8]) { K.sash(S, b - 0.45, b + 0.45, 5.2, 8.2, { rail: 0.4, frame: '#8f897c' }); K.sash(S, b - 0.45, b + 0.45, 0.8, 2.0, { rail: 0, lights: 2, frame: '#8f897c' }); }
  const B = K.back(Y.a0, Y.a1, Y.back); for (const a of [21.2, 27.7]) K.sash(B, a - 0.6, a + 0.6, 5.0, 8.4, { rail: 0.4, frame: '#8f897c' });
};
sides();

export default {
  osm: NO_SYNAGOGUE.osm, name: 'Anshei Minsk Synagogue',
  style: 'blank', wall: BRICK, roof: ROOF, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [23.42, 25.7].map((a) => ({ wall: K.ab(a, Y.recess), width: 1.66, height: 2.3, shape: 'rect' as const })),
  roofParts: [...tower(T1, Y.a0, Y.w1, 20.42), ...tower(T2, Y.e0, Y.a1, 28.72), ...middle(), ...steps(), ...roof(), ...K.joinery()],
} satisfies BuildingProfile;
