import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, range, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { SLABS } from './college-beverley-plan.ts';
import { len } from './elm-street-pieces.ts';
import { patch } from './shop-walls.ts';
import { archOutline } from './stonework.ts';

const BRICK = '#837358', MORTAR = '#756853', CREAM = '#b9a987', STONE = '#ada084', DARK_BRICK = '#66523f', FRAME = '#cfcdc6', GLASS = '#3b464e', WHITE = '#cbc8bf', IRON = '#26282a', ROOF = '#cfccc4';
const ROWS = [[0.15, 1.6], [2.75, 4.3], [5.65, 7.15], [8.55, 10.0]] as const;
type Column = readonly [at: number, width: 1.75 | 1.05 | 0.55, arched?: 1];
const BACK: readonly Column[] = [[2.3, 1.75], [6, 1.75, 1], [9, 1.05], [11.3, 1.05], [14.2, 1.75], [18.8, 1.75, 1], [22.5, 0.55], [24.9, 1.05, 1], [27.9, 1.05, 1], [30.2, 0.55], [33.7, 1.75, 1], [37.5, 1.05], [42.4, 1.05], [45.8, 1.75, 1], [49.6, 1.75]];
const FRONT: readonly Column[] = [[2, 1.05], [4.5, 0.55, 1], [6.9, 1.05], [12.8, 1.05], [16, 1.75, 1], [19.1, 0.55], [21.6, 1.05], [24.2, 1.05], [27.6, 1.75, 1], [30.7, 0.55], [32.6, 1.05], [36.3, 1.75, 1], [39.7, 0.55], [41.9, 1.05], [45.1, 1.05], [47.4, 0.55, 1], [49.9, 1.05]];
const STAIR = 39.95, BAY = [8, 11.5] as const;

export function flats(house: House, i: 0 | 1 | 2, o: { east: boolean; steps: boolean; door?: boolean; name: string; extra?: (K: ReturnType<typeof houseKit>) => RoofPart[]; back?: boolean }): BuildingProfile {
  const K = houseKit(house, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: STONE }), { slab } = K, [a0, a1] = SLABS.a[i], [b0, b1] = SLABS.b[i], T = SLABS.top, mid = (a0 + a1) / 2;
  const E = K.west(a0, b0, b1), W = K.east(a1, b0, b1), N = K.front(a0, a1, b1), S = K.back(a0, a1, b0), front = o.east ? E : W, back = o.east ? W : E, k = o.east ? -1 : 1, wall = o.east ? a0 : a1;
  const ring: AB[] = [[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]], windows: Record<'l', { S: Side; s: number; w: number; y0: number; y1: number }[]> = { l: [] }, parts: RoofPart[] = [];
  const add = (F: Side, s: number, w: number, y0: number, y1: number): void => { windows.l.push({ S: F, s, w, y0, y1 }); };
  const panel = (F: Side, s: number, w: number, y0: number, spring: number): RoofPart => F.F.solid(archOutline(s, y0, w + 0.22, spring, (w + 0.22) / 2, 6), -0.05, 0.035, CREAM);
  const side = (F: Side, list: readonly Column[], skip: (at: number, row: number) => boolean = () => false): void => list.forEach(([at, w, arched]) => {
    const s = F.s(b1 - at);
    ROWS.forEach(([y0, y1], r) => { if (!skip(at, r)) add(F, s, w, w < 1 ? y1 - 0.95 : y0 + (w < 1.5 ? 0.1 : 0), y1); });
    if (arched) parts.push(panel(F, s, w, 2.2, w < 1 ? 4.6 : 4.35));
  });
  side(front, FRONT); side(back, BACK, (at, r) => !!o.door && at === 6 && r === 0);
  for (const F of [N, S]) { const s = len(F) / 2; ROWS.forEach(([y0, y1]) => add(F, s, 0.95, y0, y1)); parts.push(F.F.solid(archOutline(s, 2.6, 1.35, 7.5, 0.68, 6), -0.05, 0.035, CREAM)); }
  const st = back.s(b1 - STAIR); for (const y of [4.35, 7.2]) add(back, st, 0.95, y, y + 1.25);

  const entrance = (): RoofPart[] => {
    const p = 0.4, f = wall + k * p, B = o.east ? K.west(f, b1 - BAY[1], b1 - BAY[0]) : K.east(f, b1 - BAY[1], b1 - BAY[0]), c = len(B) / 2, F = B.F, L = len(B), floor = 0.72, out: AB[] = o.east ? [[a0, b1 - BAY[1]], [f, b1 - BAY[1]], [f, b1 - BAY[0]], [a0, b1 - BAY[0]]] : [[a1, b1 - BAY[0]], [f, b1 - BAY[0]], [f, b1 - BAY[1]], [a1, b1 - BAY[1]]];
    const box = (u0: number, u1: number, s0: number, s1: number, y0: number, y1: number, colour: string): RoofPart => slab(Math.min(f + k * u0, f + k * u1), b1 - BAY[1] + s0, Math.max(f + k * u0, f + k * u1), b1 - BAY[1] + s1, y0, y1, colour);
    add(B, c, 0.8, 4.75, 6.2); add(B, c, 0.8, 7.75, 9.2);
    return [
      K.course(out, 0, 7.3, 0, DARK_BRICK, 'brick', '#594a3b', { depth: p + 0.05 }), K.course(out, 7.3, 10.25, 0.04, CREAM, undefined, undefined, { depth: p + 0.05 }), K.course(out, 7.2, 7.36, 0.12, STONE), slab(Math.min(wall, f), b1 - BAY[1], Math.max(wall, f), b1 - BAY[0], 10.2, 10.3, CREAM),
      F.solid(archOutline(c, 7.5, 1.15, 9.25, 0.55, 6), 0, 0.07, STONE), ...([-1, 1] as const).map((j) => F.solid([[c + j * 1.5, 9.75], [c + j * 0.35, 10.15], [c + j * 0.35, 10.3], [c + j * 1.5, 9.92]], 0, 0.3, WHITE)), ...nearOnly([F.solid([[c - 0.14, 9.85], [c + 0.14, 9.85], [c + 0.2, 10.2], [c, 10.42], [c - 0.2, 10.2]], 0, 0.22, WHITE)]),
      bar(F, c - 1.0, c + 1.0, floor, 3.55, 0.12, WHITE), bar(F, c - 0.62, c + 0.62, floor, 3.1, 0.14, '#3a4248'), ...[-0.82, 0.82].map((d) => bar(F, c + d - 0.14, c + d + 0.14, floor, 3.35, 0.24, WHITE)), bar(F, c - 1.12, c + 1.12, 3.35, 3.72, 0.34, WHITE), ...([-1, 1] as const).map((j) => F.solid([[c + j * 1.12, 3.72], [c + j * 0.22, 4.25], [c + j * 0.22, 4.38], [c + j * 1.12, 3.86]], 0, 0.36, WHITE)), F.solid([[c - 0.12, 3.75], [c + 0.12, 3.75], [c + 0.16, 4.05], [c, 4.3], [c - 0.16, 4.05]], 0, 0.28, WHITE),
      ...nearOnly([bar(F, c - 0.5, c + 0.5, floor + 0.12, 2.35, 0.17, '#4d5a62'), bar(F, c - 0.5, c + 0.5, 2.5, 3.0, 0.17, GLASS), bar(F, c - 0.02, c + 0.02, floor + 0.05, 2.4, 0.19, '#2a3035')]),
      box(0, 1.5, c - 1.3, c + 1.3, 0, floor, '#a09c93'), ...range(3).map((n) => box(1.45, 1.8 + n * 0.3, c - 0.85, c + 0.85, 0, floor - 0.18 * (n + 1), '#a8a49b')),
      ...([-1, 1] as const).flatMap((j) => { const q = b1 - BAY[1] + c + j * 1.25, r = b1 - BAY[1] + c + j * 0.88; return [...K.fence([[f + k * 0.1, q, floor], [f + k * 1.45, q, floor], [f + k * 1.45, r, floor]], 0.95, IRON), ...K.fence([[f + k * 1.5, r, floor], [f + k * 2.4, r, 0.05]], 0.95, IRON)]; }),
    ];
  };
  const stair = (): RoofPart[] => {
    const f = wall - k * (a1 - a0), out = -k, c = b1 - STAIR, y = 1.85, F = back.F, at = (u: number): number => f + out * u, n = 10, step = y / n;
    const box = (u0: number, u1: number, p: number, q: number, y0: number, y1: number, colour: string): RoofPart => slab(Math.min(at(u0), at(u1)), p, Math.max(at(u0), at(u1)), q, y0, y1, colour);
    return [
      bar(F, st - 0.62, st + 0.62, y, y + 2.4, 0.06, FRAME), ...nearOnly([bar(F, st - 0.5, st + 0.5, y + 0.03, y + 2.1, 0.09, '#4a535b')]),
      ...(o.steps ? [box(0, 1.5, c - 0.85, c + 0.85, 0, y, '#9f9b91'), ...range(n - 1).map((i) => box(0.25, 1.45, c + 0.8, c + 0.85 + (i + 1) * 0.28, 0, y - step * (i + 1), '#a6a298')), ...K.fence([[at(0.1), c - 0.8, y], [at(1.45), c - 0.8, y], [at(1.45), c + 0.85, y], [at(1.45), c + 0.85 + (n - 1) * 0.28, step]], 0.95, IRON)] : [box(0, 1.0, c - 0.7, c + 0.7, y - 0.12, y, IRON)]),
    ];
  };
  const lists = windows.l, both = [N, S, E, W];
  parts.push(...entrance(), ...(o.back === false ? [] : stair()));
  if (o.door) { const s = back.s(b1 - 6); parts.push(bar(back.F, s - 0.85, s + 0.85, 0, 2.0, 0.06, '#2c3a4a'), ...nearOnly([-0.42, 0.42].map((d) => bar(back.F, s + d - 0.36, s + d + 0.36, 0.05, 1.95, 0.09, '#33435a')))); }
  return {
    osm: house.osm, name: o.name, style: 'blank', wall: BRICK, roof: ROOF, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
    doors: [{ wall: K.ab(wall, b1 - (BAY[0] + BAY[1]) / 2), width: 1.1, height: 2.9, shape: 'rect' }],
    roofParts: [
      K.course(ring, 0, 2.0, 0.05, CREAM), K.course(ring, 2.0, 2.2, 0.1, STONE), K.course(ring, 8.1, 8.3, 0.08, STONE), K.course(ring, 10.2, 10.62, 0.1, WHITE), K.course(ring, 10.62, 10.86, 0.24, '#c2bfb7'), K.course(ring, 10.86, 11.22, 0.45, WHITE, undefined, undefined, { depth: 0.9 }),
      ...nearOnly(both.flatMap((F) => { const n = Math.round(len(F) / 0.5); return patch(F.F, range(n).map((j) => { const s = ((j + 0.5) * len(F)) / n; return [s - 0.11, s + 0.11, 10.66, 10.86] as const; }), WHITE, 0.32); })),
      { type: 'scoreLines', dir: 'courses', pitch: 0.42, width: 0.05, out: 0.012, colour: '#6b5b44', faces: both.flatMap((F) => [[0, 1.15], [len(F) - 1.15, len(F)]].map(([p, q]) => [F.F.at3(p!, 0, 2.2), F.F.at3(q!, 0, 2.2), F.F.at3(q!, 0, 10.2), F.F.at3(p!, 0, 10.2)])) },
      { type: 'scoreLines', dir: 'courses', pitch: 0.42, width: 0.04, out: 0.012, colour: '#74634a', faces: [N, S].map((F) => [F.F.at3(1.15, 0, 2.2), F.F.at3(len(F) - 1.15, 0, 2.2), F.F.at3(len(F) - 1.15, 0, 10.2), F.F.at3(1.15, 0, 10.2)]) },
      ...nearOnly([...K.fence([[a0 + 1.6, b1 + 2.75, 0], [a1, b1 + 2.75, 0]], 1.05, IRON, { posts: true, pitch: 0.3 }), ...(o.steps ? [[b1 - 1, b1 - STAIR + 4.6], [b1 - STAIR - 1.6, b0 + 1]].flatMap(([p, q]) => { const f = wall - k * (a1 - a0) - k * 2.75; return K.fence([[f, p!, 0], [f, q!, 0]], 1.05, IRON, { posts: true, pitch: 0.4 }); }) : [])]),
      ...parts, { type: 'stripWindows', colour: FRAME, glass: GLASS, bar: 0.06, deep: 0.08, out: 0.05, windows: lists.map(({ S: F, s, w, y0, y1 }) => ({ left: F.F.at(s - w / 2, 0.02), right: F.F.at(s + w / 2, 0.02), y: y0, height: +(y1 - y0).toFixed(2), lights: w > 1.5 ? [1, 1] : [1] })) },
      ...nearOnly([...lists.map(({ S: F, s, w, y0 }) => bar(F.F, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.14, y0, 0.12, STONE)), ...lists.filter(({ w }) => w > 0.9).map(({ S: F, s, w, y0, y1 }) => bar(F.F, s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.1, FRAME, 0))]),
      slab(a0 + 0.4, b0 + 0.4, a1 - 0.4, b1 - 0.4, T, T + 0.1, ROOF), slab(mid - 1.6, b0 + 5.6, mid + 1.6, b0 + 9.2, T, T + 1.3, '#a9a8a3'), ...nearOnly([slab(mid - 1.1, b0 + 6, mid + 0.8, b0 + 8.4, T + 1.3, T + 1.9, '#8f9192'), slab(mid - 0.3, b0 + 10, mid - 0.1, b1 - 10, T + 0.1, T + 0.16, '#a59f92'), ...[14, 27, 43].map((n) => slab(mid + 0.8, b1 - n, mid + 1.2, b1 - n + 0.4, T, T + 0.7, '#9c9d9b'))]),
      ...(o.extra?.(K) ?? []),
    ],
  };
}
export { BRICK, CREAM, DARK_BRICK, MORTAR, STONE, WHITE };
