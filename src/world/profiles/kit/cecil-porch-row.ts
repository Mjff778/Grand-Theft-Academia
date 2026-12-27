import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { bar, GLASS, houseKit, IRON, nearOnly, range, shrub, type P3, type Side } from './baldwin-north-pieces.ts';
import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { CECIL } from './cecil-east-plan.ts';
import { deck } from './spadina-willcocks-bays.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
export const ROW = { wall: 0.4, back: -13.85, ridge: -1.35, eave: 6.25, top: 7.5, flat: 7.1, floor: 1.08, porch: 2.8, beam: 3.28, tread: 0.29 } as const;
export interface Porch { a0: number; a1: number; oriel: number; door: readonly [number, number]; window: readonly [number, number]; roof: readonly [number, number]; steps: readonly [number, number]; posts: readonly number[]; pad: readonly [number, number]; ends: readonly [open0: boolean, open1: boolean];  stop?: number }
export const P9: Porch = { a0: -49.75, a1: -44.95, oriel: -47.45, door: [-46.65, -45.75], window: [-48.65, -47.65], roof: [-49.95, -45.75], steps: [-47.55, -46.35], posts: [-49.55, -46.12], pad: [-49.6, -48.0], ends: [true, true] };
export const P11: Porch = { a0: -44.95, a1: -40.5, oriel: -43.5, door: [-41.75, -40.95], window: [-44.45, -43.35], roof: [-44.95, -40.5], steps: [-42.95, -41.75], posts: [-44.45], pad: [-44.7, -43.4], ends: [true, false], stop: -41.7 };
export const P15: Porch = { a0: -40.5, a1: -35.5, oriel: -39.2, door: [-40.3, -39.5], window: [-38.5, -37.1], roof: [-40.5, -37.55], steps: [-41.2, -40.0], posts: [-41.47, -37.9], pad: [-39.2, -37.7], ends: [false, true] };
const lot = (osm: string, centre: House['centre'], p: Porch): House => ({ osm, centre, row: CECIL, pieces: [box(p.a0, ROW.ridge, p.a1, ROW.wall, ROW.eave - 0.1), box(p.a0, ROW.back, p.a1, ROW.ridge, ROW.flat), box(p.roof[0] + 0.25, ROW.wall - 0.1, p.roof[1] - (p.ends[1] ? 0.25 : 0), ROW.porch - 0.1, 0.1), box(p.steps[0] + 0.05, ROW.porch - 0.2, p.steps[1] - 0.05, 5.4, 0.1), box(p.pad[0], 4.9, p.pad[1], 5.4, 0.1)] });
export const NO_9 = lot('w1521090757', [92.41689, 664.45982], P9), NO_11 = lot('w122169410', [87.88257, 665.82293], P11), NO_15 = lot('w1521090756', [83.30063, 667.11757], P15);

const TILES = '#3f3d3d', LINE = '#323031', PALE = '#aeb1ac', WHITE = '#cbcac4', TIMBER = '#5e6266', WORN = '#6e7276', PIER = '#7a4436', JOINT = '#69392e';
export interface PorchLook { brick: string; seam: string; number: string; leaf: string; blind: string; seed: number }
export function porchHouse(house: House, p: Porch, L: PorchLook): BuildingProfile {
  const K = houseKit(house, { brick: L.brick, mortar: L.seam, frame: WHITE, sill: '#97928a' }), { slab, hull } = K, w = ROW.wall, y = ROW.floor, N = K.lift(K.front(p.a0, p.a1, w), 0.02), [r0, r1] = p.roof, B = K.lift(K.back(p.a0, p.a1, ROW.back), 0.02), foot = ROW.porch + ROW.tread * 4;
  const front = (): RoofPart[] => {
    const [q0, q1] = p.window, [d0, d1] = p.door, F = N.F;
    K.sash(N, q0, q1, 1.72, 3.2, { lights: q1 - q0 > 1.3 ? 2 : 1 });
    return [
      ...K.door(N, d0, d1, y + 0.02, 3.18, { frame: WHITE, leaf: L.leaf, panes: [[0.14, 0.42, 0.86, 0.94]] }), ...nearOnly([K.on(N, d0 + 0.14, d1 - 0.14, y + 0.2, y + 0.72, 0.1, '#aeaca6'), K.on(N, d0 - 0.52, d0 - 0.24, 2.44, 2.62, 0.03, '#c9c7bf'), K.on(N, d0 - 0.45, d0 - 0.31, 2.8, 2.98, 0.12, '#d6d3c6')]), ...houseNumber(F, N.s(d0 - 0.38), 2.47, 0.12, L.number, '#2d2c2b', 0.045),
      K.course([[p.a0, w], [p.a1, w]], 0, 0.5, 0.05, '#77726a', 'rough-stone'), ...nearOnly([K.on(N, q0 - 0.06, q1 + 0.06, 3.27, 3.46, 0.02, '#4f3029')]),
    ];
  };
  const oriel = (): RoofPart[] => {
    const c = p.oriel, f = w + 0.68, path: AB[] = [[c - 1.08, w], [c - 0.62, f], [c + 0.62, f], [c + 1.08, w]], sides = path.slice(1).map((r, i): Side => K.lift({ F: K.side(path[i]!, r).F, s: (x) => x }, 0.015));
    sides.forEach((S, i) => { const n = S.F.length; K.sash(S, i === 1 ? 0.12 : 0.13, n - (i === 1 ? 0.12 : 0.13), 4.62, 5.86, { sill: false, tint: i === 1 ? undefined : L.blind }); });
    return [K.prism([...path, [c + 1.08, w - 0.2], [c - 1.08, w - 0.2]], 4.4, 6.2, WHITE), hull('#b9b8b2', ...path.map(([a, b]): P3 => [a, b, 4.42]), [c - 0.8, w - 0.05, 4.2], [c + 0.8, w - 0.05, 4.2]), K.course(path, 4.38, 4.52, 0.05, WHITE), K.course(path, 5.98, 6.2, 0.05, WHITE)];
  };
  const roof = (): RoofPart[] => {
    const e = w + 0.55, m = ROW.eave, t = ROW.top, c = p.oriel, g = 1.42, peak = 7.92, f = w + 0.72, q: P3[] = [[p.a0, e, m], [p.a1, e, m], [p.a1, ROW.ridge, t], [p.a0, ROW.ridge, t]], S = K.front(c - g, c + g, f);
    return [
      hull(TILES, ...q, [p.a0, e, m - 0.14], [p.a1, e, m - 0.14], [p.a0, ROW.ridge - 0.25, t], [p.a1, ROW.ridge - 0.25, t], [p.a0, ROW.ridge - 0.25, m - 0.14], [p.a1, ROW.ridge - 0.25, m - 0.14]), K.slates([q], 0.19, LINE), K.gutter(p.a0, p.a1, e, m - 0.02, WHITE), slab(p.a0, w, p.a1, e - 0.02, m - 0.22, m - 0.13, WHITE),
      hull(PALE, ...[f, ROW.ridge + 0.5].flatMap((b): P3[] => [[c - g + 0.1, b, m], [c + g - 0.1, b, m], [c, b, peak - 0.12]])), ...K.pitched('b', c, c - g, c + g, ROW.ridge + 0.1, f + 0.14, peak, m - 0.02, TILES, LINE, { thick: 0.07, pitch: 0.19 }), ...K.barge(c - g, c + g, m - 0.03, [c, peak], f + 0.17, WHITE, 0.16, 0.04),
      ...nearOnly(range(9).map((i) => { const h = m + 0.14 + i * 0.16, x = ((peak - 0.2 - h) / (peak - m)) * g; return bar(S.F, g - x, g + x, h, h + 0.015, 0.012, '#8d908b'); })), ...deck(K, p.a0, ROW.back, p.a1, ROW.ridge - 0.2, ROW.flat, '#6a5c50', '#5a4b42', 0.14), ...K.stack(p.a1 - 0.45, -7.4, 0.5, 0.8, ROW.flat, ROW.flat + 1.2, L.brick, L.seam, '#77726a', 1),
    ];
  };
  const porch = (): RoofPart[] => {
    const b = ROW.porch, e = b + 0.25, [s0, s1] = p.steps, u0 = p.ends[0] ? r0 + 0.2 : r0, u1 = p.ends[1] ? r1 - 0.2 : r1, q: P3[] = [[r0, e, 3.62], [r1, e, 3.62], [r1, w, 4.48], [r0, w, 4.48]], rail = (a0: number, a1: number): RoofPart[] => (a1 - a0 < 0.25 ? [] : K.fence([[a0, b - 0.12, y], [a1, b - 0.12, y]], 0.66, TIMBER, { pitch: 0.14, width: 0.045, thick: 0.035, posts: false }));
    const cuts = [s0, s1, ...p.posts.flatMap((a) => [a - 0.24, a + 0.24])].filter((a) => a > u0 && a < u1).sort((k, l) => k - l), spans = [u0, ...cuts, u1].slice(0, -1).map((a, i, all) => [a, [...all, u1][i + 1]!] as const).filter(([k, l]) => { const c = (k + l) / 2; return !(c > (p.stop ?? u1)) && !(c > s0 - 0.01 && c < s1 + 0.01) && !p.posts.some((a) => Math.abs(a - c) < 0.24); });
    return [
      slab(u0, w - 0.05, u1, b, 0, y, TIMBER), ...nearOnly([slab(u0 - 0.03, w, u1 + 0.03, b + 0.04, y - 0.05, y + 0.012, WORN), ...range(Math.floor((u1 - u0) / 0.13)).map((i) => slab(u0 + 0.05 + i * 0.13, b, u0 + 0.09 + i * 0.13, b + 0.012, 0.12, 0.85, '#45494c'))]),
      ...K.flight(s0, s1, b, y, 5, ROW.tread, TIMBER, WORN), ...[s0 + 0.03, s1 - 0.03].flatMap((a) => K.fence([[a, b, y], [a, foot, 0.2]], 0.72, TIMBER, { pitch: 0.16, width: 0.04, thick: 0.035 })), ...spans.flatMap(([k, l]) => rail(k, l)), ...(p.ends[0] ? K.fence([[u0 + 0.05, w + 0.05, y], [u0 + 0.05, b - 0.3, y]], 0.66, TIMBER, { pitch: 0.14, width: 0.045 }) : []), ...(p.ends[1] ? K.fence([[u1 - 0.05, w + 0.05, y], [u1 - 0.05, b - 0.3, y]], 0.66, TIMBER, { pitch: 0.14, width: 0.045 }) : []),
      ...p.posts.flatMap((a) => [K.block4(a - 0.23, b - 0.4, a + 0.23, b + 0.06, 0, 1.74, PIER, 'brick', JOINT), slab(a - 0.28, b - 0.45, a + 0.28, b + 0.11, 1.74, 1.84, '#8f8b82'), K.prism(range(8).map((i): AB => [a + 0.1 * Math.cos(i * 0.785), b - 0.17 + 0.1 * Math.sin(i * 0.785)]), 1.84, ROW.beam, WHITE), slab(a - 0.15, b - 0.32, a + 0.15, b - 0.02, ROW.beam - 0.08, ROW.beam, WHITE)]),
      slab(r0 + 0.12, w, r1 - (p.ends[1] ? 0.12 : 0), b + 0.08, ROW.beam, 3.56, WHITE), hull(TILES, ...q, ...q.map(([a, v]): P3 => [a, v, 3.52])), K.slates([q], 0.19, LINE), K.gutter(r0, r1, e, 3.62, WHITE), ...(p.ends[0] ? [hull(WHITE, ...[r0 - 0.03, r0 + 0.02].flatMap((a): P3[] => [[a, e, 3.5], [a, w, 3.5], [a, w, 4.46], [a, e, 3.62]]))] : []), ...(p.ends[1] ? [hull(WHITE, ...[r1 - 0.02, r1 + 0.03].flatMap((a): P3[] => [[a, e, 3.5], [a, w, 3.5], [a, w, 4.46], [a, e, 3.62]]))] : []),
    ];
  };
  const rest = (): RoofPart[] => {
    const c = (p.a0 + p.a1) / 2; for (const a of [c - 1.2, c + 1.2]) K.sash(B, a - 0.42, a + 0.42, 4.5, 5.9); K.sash(B, c - 1.65, c - 0.7, 1.4, 2.8);
    return [
      ...K.door(B, c + 0.6, c + 1.5, 0.12, 2.25, { frame: WHITE, leaf: '#8b8f8c' }), K.paving(p.steps[0] + 0.05, foot - 0.1, p.steps[1] - 0.05, 5.4, '#938f86', 0.11), slab(p.pad[0] - 0.05, 4.85, p.pad[1] + 0.05, 5.45, 0, 0.12, '#3f5230'), ...K.fence([[p.pad[0], 5.38, 0.1], [p.pad[1], 5.38, 0.1]], 0.92, IRON, { pitch: 0.14 }), ...shrub(K, p.pad[0] + 0.4, 5.1, 0.36, 0.7, L.seed), ...shrub(K, p.pad[1] - 0.35, 5.12, 0.33, 0.55, L.seed + 1),
    ];
  };
  return {
    osm: house.osm, name: `${L.number} Cecil Street`, style: 'blank', wall: L.brick, roof: '#6a5c50', trim: WHITE, glass: GLASS, surface: 'brick', mortar: L.seam,
    doors: [{ wall: K.ab((p.door[0] + p.door[1]) / 2, w), width: 0.8, height: 2.0, shape: 'rect' }], roofParts: [...front(), ...oriel(), ...roof(), ...porch(), ...rest(), ...K.joinery()],
  };
}
