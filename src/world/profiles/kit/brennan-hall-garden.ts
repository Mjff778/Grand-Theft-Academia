import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { ARM, at3, BANK, BAY, BLOCK, DOOR, EAST_BED, FLIGHT, GABLE, GARDEN, RANGE, strip, TREADS, turn, WALL_EAST, WALL_WEST, WING, type UV } from './brennan-hall-plan.ts';
import { centre, COPING, dice, house, IRON, range, SMOOTH, SMOOTH2, STEP, WHITE } from './brennan-hall-stone.ts';
import { nearOnly } from './near-only.ts';

const EARTH = '#4c4a35', RUBBLE = '#6e685e', CAP = '#8d8578', LIMESTONE = '#cfcabc', ROCKS = ['#8f897c', '#7f7a70', '#a29b8c', '#756f65'];
const YEW = ['#2f3d27', '#36452b', '#3d4d30'], GREEN = ['#4b5a35', '#56663b', '#415030', '#616e3f', '#4f5e40', '#6a7347'], FLOWERS = ['#b8324a', '#c94f34', '#d9b53c', '#d7d3c8', '#a8407e', '#7d6cb0'], RED_LEAF = ['#5c3230', '#6a3b33', '#4e2c2c'];
type P3 = readonly [number, number, number];
const { hull, slab } = house;

export function garden(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], next = dice(4711), pick = <T>(l: readonly T[]): T => l[Math.floor(next() * l.length)]!;
  const bush = (u: number, v: number, r: number, h: number, colour: string, y = 0, rings: readonly (readonly [number, number])[] = [[0, 0.65], [0.35, 1], [0.75, 0.78], [1, 0.3]], n = 7): RoofPart => {
    const a0 = next() * 3, wob = range(n).map(() => 0.85 + next() * 0.3);
    return { type: 'crystal', colour, corners: rings.flatMap(([t, k], j) => range(n).map((i): CrystalPoint => { const a = a0 + ((i + (j % 2) * 0.5) * 2 * Math.PI) / n, w = r * k * wob[(i + j) % n]!; return at3(u + w * Math.cos(a), v + w * Math.sin(a), y + t * h); })) };
  };
  const tuft = (u: number, v: number, r: number, h: number, colour: string, y: number): RoofPart => bush(u, v, r, h, colour, y, [[0, 0.7], [0.5, 1], [1, 0.35]], 5);
  const flower = (u: number, v: number, r: number, colour: string, y: number): RoofPart => hull(colour, [u - r, v - r * 0.6, y], [u + r, v - r * 0.6, y], [u, v + r, y], [u, v, y + r * 1.3]);
  const clump = (u: number, v: number, r: number, h: number, tones: readonly string[], y = 0, n = 3): void => { near.push(...range(n).map((i) => { const a = i * 2.3 + next(), d = i ? r * 0.55 : 0; return tuft(u + d * Math.cos(a), v + d * Math.sin(a), r * (i ? 0.62 : 0.8), h * (0.65 + next() * 0.4), pick(tones), y); })); };
  const rock = (u: number, v: number, r: number, y: number): RoofPart => { const a0 = next() * 3, k = range(5).map(() => 0.7 + next() * 0.5), s = 0.6 + next() * 0.4; return { type: 'crystal', colour: pick(ROCKS), corners: ([[0, 1.05], [0.6 * r, 0.75]] as const).flatMap(([h, t]) => k.map((q, i): CrystalPoint => { const a = a0 + (i * 2 * Math.PI) / 5; return at3(u + r * t * q * Math.cos(a), v + r * t * q * s * Math.sin(a), y - 0.08 + h * (0.9 + 0.2 * k[(i + 2) % 5]!)); })) }; };

  const gaps: CrystalPoint[][] = [], stones = new Map<string, CrystalPoint[][]>(), STONES = ['#7f786c', '#5b564d', '#726c61', '#8b8376', '#665d51', '#80735f'];
  const rubble = (line: readonly UV[], h: number, thick: number, out: 1 | -1): void => {
    line.slice(1).forEach((b, i) => {
      const a = line[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: UV = [(-(b[1] - a[1]) / l) * out, ((b[0] - a[0]) / l) * out], p = (s: number, t: number, y: number): P3 => [a[0] + ((b[0] - a[0]) * s) / l + n[0] * t, a[1] + ((b[1] - a[1]) * s) / l + n[1] * t, y];
      const w = thick / 2;
      parts.push(hull(RUBBLE, ...[-0.02, l + 0.02].flatMap((s) => [-w, w].flatMap((t) => [0, h - 0.03].map((y) => p(s, t, y)))))); near.push(hull(CAP, ...[-0.05, l + 0.05].flatMap((s) => [-w - 0.05, w + 0.06].flatMap((t) => [h - 0.06, h].map((y) => p(s, t, y))))));
      const face = (s0: number, s1: number, y0: number, y1: number, t: number): CrystalPoint[] => { const q = [p(s0, w + t, y0), p(s1, w + t, y0), p(s1, w + t, y1), p(s0, w + t, y1)].map((k) => at3(...k)); return out > 0 ? q : [q[1]!, q[0]!, q[3]!, q[2]!]; };
      gaps.push(face(0, l, 0, h - 0.06, 0));
      for (let y = 0; y < h - 0.13; y += 0.105) for (let s = next() * 0.3; s < l - 0.15;) {
        const e = Math.min(0.25 + next() * 0.5, l - s), c = pick(STONES);
        if (next() > 0.88) near.push(hull(c, ...[s + 0.012, s + e - 0.012].flatMap((q) => [y + 0.01, y + 0.095].flatMap((v) => [w - 0.02, w + 0.04].map((t) => p(q, t, v))))));
        else if (next() > 0.3 && e > 0.12) stones.set(c, [...(stones.get(c) ?? []), face(s + 0.01, s + e - 0.01, y + 0.012, y + 0.093, 0)]);
        s += e;
      }
      near.push(...range(Math.floor(l / 1.2)).map((k) => { const s = (k + 1) * 1.15; return hull('#5b554b', ...[s - 0.008, s + 0.008].flatMap((q) => [-w, w + 0.065].flatMap((t) => [h - 0.05, h + 0.004].map((y) => p(q, t, y))))); }));
    });
  };
  rubble(WALL_WEST, GARDEN.wall, GARDEN.thick, 1); rubble(WALL_EAST, GARDEN.wall, GARDEN.thick, 1);

  const bank = (front: readonly UV[], back: readonly UV[]): void => { front.slice(1).forEach((b, i) => { const a = front[i]!, c = back[i + 1]!, d = back[i]!; parts.push(hull(EARTH, [...a, 0], [...b, 0], [...c, 0], [...d, 0], [...a, GARDEN.low], [...b, GARDEN.low], [...c, GARDEN.high], [...d, GARDEN.high])); }); };
  const w = RANGE.w, s = RANGE.west;
  bank([[-28.4, 8.7], [-28.35, 14.5], [-28.35, 20.6], [-28.1, 27], [-26.9, 29.6]], [[-22.4, 8.7], [w, 14.5], [w, 20.6], [w, s], [w + 0.2, s]]);
  bank([[-26.9, 29.6], [-24.9, 31.1], [-22.7, 31.7], [-19.4, 31.65], [-17.6, 31.6], [-16.36, 31.4]], [[w, s], [-22, s], [-20.6, s], [GABLE.w, s], [BAY.w, GABLE.s], [-16.36, BAY.f]]);
  bank([[-13.66, 31.4], [-12, 31.2], [-9, 30.95], [-3, 30.95], [4.4, 31.25], [8.5, 31.95]], [[-13.66, BAY.f - 0.1], [BAY.e, GABLE.s], [GABLE.e, RANGE.s], [-3, RANGE.s], [4.4, RANGE.s], [WING.w, RANGE.s]]);
  bank([[8.5, 31.95], [11.6, 32.55], [13.6, 32.2]], [[WING.w, WING.s], [11.6, WING.s], [14, WING.s]]);
  const lie = (u: number, v: number): number => { const edge = u < -24 ? 30 : u < 4 ? 31.2 : 32, back = u > WING.w ? WING.s : u > GABLE.e ? RANGE.s : 25.2; return u < w ? GARDEN.low + Math.max(0, Math.min(1, (u + 28.4) / 5.2)) * 0.5 : GARDEN.low + Math.max(0, Math.min(1, (edge - v) / (edge - back))) * 0.53; };

  const F = FLIGHT, c = F.cheek, back = BAY.f + 0.02;
  TREADS.forEach(({ y, v }, i) => { parts.push(slab(F.w, i === F.n - 1 ? back - 0.02 : v - (i === F.after - 1 ? F.level : F.tread) - 0.06, F.e, v, i === 0 ? 0 : TREADS[i - 1]!.y - 0.04, y, STEP)); near.push(slab(F.w, v, F.e, v + 0.025, y - 0.04, y - 0.004, '#bcb5a9')); });
  const foot = F.foot - 0.05, l0 = TREADS[F.after - 1]!.v, l1 = TREADS[F.after]!.v, yl = TREADS[F.after - 1]!.y, H = 0.42;
  for (const u of [F.w - c, F.e]) {
    const side = (v0: number, y0: number, v1: number, y1: number, d: number, t: number, colour: string): RoofPart => hull(colour, ...[u - d, u + c + d].flatMap((a) => [[a, v0, t ? y0 - t : 0], [a, v0, y0], [a, v1, t ? y1 - t : 0], [a, v1, y1]] as const));
    for (const [v0, y0, v1, y1] of [[foot - 0.2, H + 0.12, l0, yl + H], [l0, yl + H, l1, yl + H], [l1, yl + H, back + 0.45, DOOR.sill + H - 0.1], [back + 0.45, DOOR.sill + H - 0.1, back, DOOR.sill + H - 0.1]] as const) { parts.push(side(v0, y0 - 0.1, v1, y1 - 0.1, 0, 0, SMOOTH)); near.push(side(v0, y0, v1, y1, 0.03, 0.1, COPING)); }
    parts.push(slab(u - 0.09, foot - 0.32, u + c + 0.09, foot + 0.2, 0, 0.76, SMOOTH2), hull(COPING, ...([[-0.11, -0.34], [0.11, -0.34], [0.11, 0.22], [-0.11, 0.22]] as const).map(([a, b]) => [a < 0 ? u + a : u + c + a, foot + b, 0.76] as const), ...([[0.1, -0.1], [0.24, -0.1], [0.24, 0], [0.1, 0]] as const).map(([a, b]) => [u + a, foot + b, 0.85] as const)));
  }
  const m = DOOR.u, stops: P3[] = [[m, foot - 0.02, 0.1], [m, l0, yl], [m, l1, yl], [m, back + 0.35, DOOR.sill]];
  const rod = (a: P3, b: P3, d = 0.02): RoofPart => { const [x, y] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(x, y); return l < 0.01 ? hull(IRON, ...[a, b].flatMap(([u, v, h]) => [[u - d, v - d, h], [u + d, v - d, h], [u + d, v + d, h], [u - d, v + d, h]] as const)) : hull(IRON, ...[a, b].flatMap(([u, v, h]) => [-1, 1].flatMap((k) => [h - d, h + d].map((q) => [u + (k * d * y) / l, v - (k * d * x) / l, q] as const)))); };
  stops.slice(1).forEach((b, i) => {
    const a = stops[i]!, up = (p: P3, h: number): P3 => [p[0], p[1], p[2] + h], n = i === 1 ? 1 : 2, at = (t: number, h: number): P3 => [m, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + h];
    parts.push(rod(up(a, 0.92), up(b, 0.92), 0.025)); near.push(rod(up(a, 0.16), up(b, 0.16), 0.014));
    for (const k of range(n)) near.push(rod(at(k / n, 0), at(k / n, 0.92), 0.02), rod(at((k + 1) / n, 0), at((k + 1) / n, 0.92), 0.02), rod(at(k / n, 0.17), at((k + 1) / n, 0.9), 0.011), rod(at(k / n, 0.9), at((k + 1) / n, 0.17), 0.011));
  });

  const yew = (u: number, v: number, r: number, h: number, y = lie(u, v)): RoofPart => bush(u, v, r, h, pick(YEW), y - 0.05, [[0, 0.85], [0.45, 1], [0.85, 0.88], [1, 0.55]], 6);
  parts.push(yew(-17.25, 28.1, 1.05, 1.25), yew(-12.6, 27.6, 0.95, 1.15), yew(-20.9, 28.4, 0.85, 0.9)); near.push(yew(-16.95, 29.75, 0.42, 0.75), yew(-12.7, 29.4, 0.62, 0.72), yew(-10.7, 28.2, 0.5, 0.65), yew(-3.5, 28.6, 0.55, 0.65), yew(5.4, 27, 0.6, 0.85));
  for (const [line, d0, d1] of [[WALL_WEST, 0.5, 2.9], [WALL_EAST, 0.5, 3.1]] as const) line.slice(1).forEach((b, i) => {
    const a = line[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (b[1] - a[1]) / l, nv = -(b[0] - a[0]) / l;
    const put = (go: (u: number, v: number) => void, gap: number, lo: number, hi: number): void => { for (let q = gap * next(); q < l - 0.3; q += gap * (0.7 + next() * 0.6)) { const d = lo + next() * (hi - lo), u = a[0] + ((b[0] - a[0]) * q) / l + nu * d, v = a[1] + ((b[1] - a[1]) * q) / l + nv * d; if (!(u > F.w - c - 0.3 && u < F.e + c + 0.3)) go(u, v); } };
    put((u, v) => near.push(rock(u, v, 0.2 + next() * 0.28, lie(u, v))), 0.55, d0, d1);
    put((u, v) => clump(u, v, 0.4 + next() * 0.25, 0.35 + next() * 0.45, GREEN, lie(u, v) - 0.04, 2), 1.05, d0 + 0.2, d1 + 0.6);
    put((u, v) => { const colour = pick(FLOWERS), y = lie(u, v); near.push(tuft(u, v, 0.26, 0.24, pick(GREEN), y), ...range(6).map((k) => flower(u + 0.2 * Math.cos(k * 2.4), v + 0.2 * Math.sin(k * 2.4), 0.075, colour, y + 0.17 + next() * 0.08))); }, 0.8, 0.35, 1.1);
  });
  for (const [u, v, r, h, tones] of [[-18.9, 27.4, 0.95, 2.5, RED_LEAF], [-21.6, 26.2, 0.6, 1.4, RED_LEAF], [-11.6, 27.2, 0.9, 2.3, GREEN], [-8, 26.3, 0.85, 1.7, GREEN], [-4.2, 26, 0.8, 1.6, GREEN], [0.3, 26.4, 0.9, 1.9, GREEN], [4.4, 25.9, 0.8, 1.6, RED_LEAF], [7.4, 29.6, 0.8, 1.6, GREEN], [10.6, 30, 0.9, 1.5, GREEN], [-25.6, 22, 0.9, 1.5, GREEN], [-25.8, 16.5, 0.9, 1.3, GREEN], [-25.5, 11.5, 0.9, 1.4, GREEN]] as const) clump(u, v, r, h, tones, lie(u, v) - 0.05, 5);
  const conifer = (u: number, v: number, h: number, r: number, tones: readonly string[], y: number): void => { parts.push(...range(2).map((i) => bush(u, v, r * (0.95 - i * 0.34), h * 0.62, tones[i % tones.length]!, y + h * (0.03 + i * 0.36), [[0, 0.85], [0.25, 1], [1, 0.06]], 6))); near.push(...range(60).map((i) => { const t = i / 60, a = i * 2.4; return tuft(u + r * (0.95 - t * 0.75) * Math.cos(a), v + r * (0.95 - t * 0.75) * Math.sin(a), r * 0.27 * (1.1 - t * 0.55), h * 0.11, tones[(i + 1) % tones.length]!, y + h * (0.1 + t * 0.72)); })); };
  conifer(-24.7, 28.2, 6.3, 1.25, ['#333a29', '#3b4330', '#2d3428'], 0.6);
  conifer(15.7, 29.95, 7.6, 1.3, ['#4c6058', '#566b60', '#43564f'], 0);

  for (const [u0, u1, v] of [[-21.2, -16.55, 31.95], [-13.4, -9.6, 31.45]] as const) {
    parts.push(slab(u0, v - 0.2, u1, v + 0.42, 0, 0.1, EARTH)); near.push(slab(u0 - 0.1, v + 0.4, u1, v + 0.6, 0, 0.17, LIMESTONE), slab(u0 - 0.1, v - 0.1, u0 + 0.1, v + 0.5, 0, 0.17, LIMESTONE));
    near.push(...range(Math.round((u1 - u0) / 0.4)).map((i) => tuft(u0 + 0.25 + i * 0.39, v + 0.18, 0.2, 0.2, pick(GREEN), 0.08)), ...range(Math.round((u1 - u0) / 0.1)).map((i) => flower(u0 + 0.15 + i * 0.098, v + 0.02 + next() * 0.33, 0.07, pick(FLOWERS), 0.2 + next() * 0.08)));
  }
  near.push(slab(-17.75, 32.75, -17.68, 32.82, 0, 1.75, '#6c6f71'), ...[1.55, 1.36].map((y) => slab(-18.35, 32.76, -17.3, 32.8, y, y + 0.16, WHITE)), slab(-17.86, 32.74, -17.58, 32.82, 1.78, 2.02, '#3e6fa3'));

  const B = EAST_BED;
  parts.push(slab(BLOCK.e, B.n + 0.15, B.u - 0.15, B.s - 0.1, 0, 0.52, EARTH));
  rubble([[B.u, B.s], [B.u, B.n], [BLOCK.e + 0.1, B.n]], B.top, B.thick, 1); rubble([[BLOCK.e + 0.05, B.s], [B.u, B.s]], B.top, B.thick, 1);
  for (let v = B.s - 0.6; v > B.n + 0.4; v -= 0.62) clump(20.1 + (next() - 0.5) * 0.5, v, 0.42, 0.5 + next() * 0.6, next() > 0.8 ? ['#3e5147', '#47594d'] : GREEN, 0.48, 3);
  near.push(...range(9).map((i) => bush(19.95, B.s - 1.2 - i * 1.75, 0.22, 1.25, '#3b4d42', 0.48, [[0, 0.8], [0.3, 1], [0.7, 0.55], [1, 0.05]])), ...range(24).map(() => flower(20 + next() * 0.5, B.n + 1 + next() * 14, 0.08, pick(['#b8324a', '#c33d55', '#d9b53c']), 0.9 + next() * 0.3)));
  parts.push(yew(18.6, 17.6, 0.95, 1.55, 0), yew(18.3, 24.9, 0.75, 1.15, 0)); for (const v of [19.4, 20.9, 22.4, 26.3, 27.8]) clump(18.05, v, 0.6, 0.9 + next() * 0.4, GREEN, 0, 4);

  const K = BANK, bankTop = (p0: number, p1: number): RoofPart => centre.hull('#5d5a3e', [p0, K.q, 0], [p1, K.q, 0], [p0, ARM.n, 0], [p1, ARM.n, 0], [p0, K.q + 0.05, 0.06], [p1, K.q + 0.05, 0.06], [p0, ARM.n, K.top], [p1, ARM.n, K.top]);
  parts.push(bankTop(K.p0, K.p1));
  for (let p = K.p0 + 0.6; p < K.p1; p += 1.05) { const [u, v] = turn(p, ARM.n - 0.6 - next() * 0.4); clump(u, v, 0.42, 0.4 + next() * 0.35, GREEN, 0.4, 3); }
  const L: UV[] = [turn(-12.9, -32.4), turn(-12.3, -29.3)];
  parts.push(...[strip(L, 0.36)].map((o) => hull('#9b9384', ...o.flatMap(([u, v]) => [[u, v, 0], [u, v, 0.86]] as const))), ...[strip(L, 0.46)].map((o) => hull(CAP, ...o.flatMap(([u, v]) => [[u, v, 0.86], [u, v, 0.94]] as const))));
  parts.push(centre.hull(EARTH, [-12.1, -32.3, 0], [-7.6, -32.6, 0], [-7.5, -27, 0], [-11.5, -29, 0], [-12.1, -32.2, 0.3], [-7.6, -32.4, 0.35], [-7.5, -27.2, 0.45], [-11.5, -29.1, 0.4]));
  for (const [p, q] of [[-11.2, -31.4], [-9.7, -31.6], [-8.4, -31], [-10.7, -30], [-9.2, -29.6], [-8.3, -28.4], [-11.6, -30.2]] as const) { const [u, v] = turn(p, q); clump(u, v, 0.7, 0.8 + next() * 0.4, ['#6c7440', '#787c45', '#5e6a3b', '#535f38'], 0.3, 4); }

  for (const [p, q, a] of [[-9.9, -21.9, 0.3], [-13.9, -22.2, 0.9], [-17.4, -21.9, 0.1], [-24.9, -22.1, 0.6]] as const) {
    const [u, v] = turn(p, q), post = (x: number, y: number, r: number, h0: number, h1: number, n = 4): RoofPart => hull(IRON, ...range(n).flatMap((i) => { const t = a + (i * 2 * Math.PI) / n; return [[x + r * Math.cos(t), y + r * Math.sin(t), h0], [x + r * Math.cos(t), y + r * Math.sin(t), h1]] as const; }));
    near.push(post(u, v, 0.55, 0.7, 0.73, 10), post(u, v, 0.05, 0, 0.7), post(u, v, 0.25, 0, 0.05, 6));
    for (const i of range(4)) { const t = a + 0.5 + (i * Math.PI) / 2, x = u + 0.95 * Math.cos(t), y = v + 0.95 * Math.sin(t), bu = Math.cos(t), bv = Math.sin(t), g = (d: number, e: number): UV => [x + bu * d - bv * e, y + bv * d + bu * e]; near.push(hull(IRON, ...([[-0.21, -0.21], [0.21, -0.21], [0.21, 0.21], [-0.21, 0.21]] as const).flatMap(([d, e]) => { const o = g(d, e); return [[...o, 0.42], [...o, 0.45]] as const; })), ...([[-0.19, -0.19], [0.19, -0.19], [0.19, 0.19], [-0.19, 0.19]] as const).map(([d, e]) => { const o = g(d, e); return hull(IRON, ...[-0.015, 0.015].flatMap((k) => [[o[0] + k, o[1] - 0.015, 0], [o[0] + k, o[1] + 0.015, 0], [o[0] + k, o[1] - 0.015, d > 0 ? 0.88 : 0.42], [o[0] + k, o[1] + 0.015, d > 0 ? 0.88 : 0.42]] as const)); }), hull(IRON, ...[-0.2, 0.2].flatMap((e) => { const o = g(0.2, e), q = g(0.22, e); return [[...o, 0.55], [...q, 0.55], [...o, 0.9], [...q, 0.9]] as const; }))); }
  }
  for (const [colour, faces] of stones) parts.push({ type: 'scoreLines', faces, dir: 'courses', pitch: 0.105, start: 0.0525, width: 0.08, out: 0.01, colour });
  parts.push({ type: 'scoreLines', faces: gaps, dir: 'courses', pitch: 0.105, width: 0.018, out: 0.006, colour: '#3f3a32' });
  return [...parts, ...nearOnly(near)];
}
