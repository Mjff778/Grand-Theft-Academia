import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { crown, endWall, gable, mainRoof } from './baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, painted, range, shrub, WHITE, type P3, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { bay219, PAIR_219 as P } from './beverley-east-south-plan.ts';
import { EARTH, yards } from './beverley-west-pieces.ts';
import { canted } from './cecil-south-row.ts';
import { verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

const ORANGE = '#7d4933', SEAM = '#6b402d', BUFF = '#ac9c78', TIMBER = '#40312b', OLD = '#6d6259', EDGE = '#8a7b64', TILES = '#3a3b3d', LINE = '#2e2f31', TREAD = '#8f897c', STONE = '#96897a';
export function orangeHalf(house: House, k: 1 | -1, number: string, flat: string) {
  const a0 = k > 0 ? P.party : P.a0, a1 = k > 0 ? P.a1 : P.party, c = P.gables[k > 0 ? 1 : 0], G = { a: c, ...P.gable }, K = houseKit(house, { brick: ORANGE, mortar: SEAM, frame: TIMBER, sill: STONE, shade: '#4a2a1d' }), { slab, hull } = K, F = K.lift(K.front(a0, a1, P.wall), 0.09), { near, mid, far } = canted(K, bay219(c), 0.08), f = P.floor, D = P.deck, B = P.balcony;
  const voussoirs = (S: Side, p: number, q: number, y: number, h = 0.3): RoofPart[] => { const l = Math.min(S.s(p), S.s(q)) - 0.12, r = Math.max(S.s(p), S.s(q)) + 0.12, n = Math.round((r - l) / 0.14) | 1; return nearOnly(painted(S.F, range(n).filter((i) => i % 4 < 2).map((i) => [[l + ((r - l) * i) / n, y], [l + ((r - l) * (i + 1)) / n, y], [l + ((r - l) * (i + 1)) / n, y + h], [l + ((r - l) * i) / n, y + h]]), BUFF, 0.014)); };
  const roof = (): RoofPart[] => {
    const e = k > 0 ? a1 : a0, x = e + k * 0.25, p = k > 0 ? a0 : x, q = k > 0 ? x : a1, [eb, ey] = P.slopes.front, z = G.a - G.half, w = G.a + G.half;
    return [
      ...mainRoof(K, p, q, P.slopes, TILES, LINE, [z, w, P.wall]), ...gable(K, G, P.wall + 0.06, 7.55, [c - 1.62, c + 1.62], P.slopes, TILES, LINE, 0.5), ...verge(K, c, G.half + 0.04, G.foot, G.y + 0.02, P.wall + 0.6, P.wall, TIMBER, 0.3, '#5a4a40'), ...endWall(K, e, k, -8.3, P.wall, 7.5, P.slopes, { out: 0.02 }),
      hull(TILES, ...[-7.2, -7.46].flatMap((b): P3[] => [[c - 0.75, b, 10.1], [c + 0.75, b, 10.1], [c, b, G.y - 0.12]])),
      ...([[p, z], [w, q]] as const).flatMap(([l, r]) => (r - l < 0.2 ? [] : [slab(l, P.wall - 0.05, r, eb - 0.03, ey - 0.3, ey - 0.18, LINING), slab(l, eb - 0.05, r, eb + 0.01, ey - 0.3, ey + 0.01, TIMBER), K.gutter(l, r, eb, ey + 0.02, TIMBER)])), ...deck(K, a0, P.back, a1, -8.3, P.flat, flat, '#6f6c67', 0.12),
    ];
  };
  const front = (): RoofPart[] => {
    const V = K.lift(K.front(c - 1.6, c + 1.6, P.wall), 0.11), s = V.s(c), N = V.F;
    K.sash(K.lift(V, 0.02), c - 0.78, c + 0.78, B.y1 + 0.1, 7.05, { rail: 0, lights: 2, sill: false });
    const up = k < 0 ? [87.85, 88.85] : [89.96, 91.02];
    if (k < 0) { K.sash(F, up[0]!, up[1]!, 4.45, 6.84, { rail: 0.3 }); } else K.sash(F, up[0]!, up[1]!, 6.38, 6.94, { rail: 0, lights: 2, frame: '#b9b5aa' });
    return [
      N.solid([[s - 0.88, 4.8], [s + 0.88, 4.8], [s + 0.88, 9.1], [s, 10.95], [s - 0.88, 9.1]], -0.05, 0.015, TIMBER), ...[-1, 1].map((j) => N.solid([[s + j * 0.05, 8.5], [s + j * 0.78, 8.5], [s + j * 0.78, 9.02], [s + j * 0.05, 10.68]], 0, 0.03, GLASS)), ...nearOnly([K.on(V, c - 0.88, c + 0.88, 7.68, 7.76, 0.035, '#2f2420')]),
      K.course([[a0, P.wall], [a1, P.wall]], 6.36, 6.46, 0.075, BUFF), K.course([[a0, P.wall], [a1, P.wall]], 6.52, 6.6, 0.075, BUFF), ...voussoirs(F, up[0]!, up[1]!, 6.98), ...voussoirs(V, c - 1.45, c - 0.9, 6.7, 0.5), ...voussoirs(V, c + 0.9, c + 1.45, 6.7, 0.5),
      ...(K.sash(mid, c - 0.56, c + 0.56, 1.35, 3.42, { rail: 0 }), K.sash(near, 0.3, 0.72, 1.35, 3.42, { rail: 0 }), K.sash(far, 0.3, 0.72, 1.35, 3.42, { rail: 0 }), []), ...crown(mid, c - 0.56, c + 0.56, 3.42, 0.12, TIMBER, ORANGE, { out: 0.05 }), ...voussoirs(mid, c - 0.6, c + 0.6, 3.62, 0.32), ...voussoirs(near, 0.25, 0.78, 3.5, 0.32), ...voussoirs(far, 0.25, 0.78, 3.5, 0.32),
      K.course(bay219(c), 0, 0.95, 0.03, '#7b4330', 'brick', SEAM), K.course(bay219(c), 0.95, 1.07, 0.07, STONE), K.course(bay219(c), 2.75, 2.83, 0.012, BUFF),
      ...(k < 0 ? doors(87.2, 89.3, []) : doors(89.72, 91.85, [[0.18, 0.12, 0.82, 0.42], [0.18, 0.5, 0.82, 0.92]])), ...K.pipe(F, k > 0 ? 89.55 : 87.0, 1.2, 7.6, TIMBER, 0.3),
    ];
  };
  function doors(p: number, q: number, panes: readonly (readonly [number, number, number, number])[]): RoofPart[] {
    const m = (p + q) / 2; return [[p, m], [m, q]].flatMap(([l, r], i) => K.door(F, l!, r!, f, 3.42, { frame: WHITE, leaf: '#c6c5bf', panes, knob: i ? 'l' : 'r' }));
  }
  const porch = (): RoofPart[] => {
    const p = k > 0 ? 91.75 : 83.0, q = k > 0 ? 95.75 : 86.65, l = k > 0 ? D.a0 + (P.party - D.a0) : D.a0, r = k > 0 ? D.a1 : P.party, w = P.wall, step = f / D.n, foot = D.b + (D.n - 1) * D.tread;
    const rail = (a: number): RoofPart[] => [...K.fence([[a, D.b, f], [a, foot, step]], 0.92, OLD, { pitch: 0.42, width: 0.09, thick: 0.05, rail: 0.1 })];
    return [
      slab(p, w, q, B.b, B.y1 - 0.12, B.y1, OLD), slab(p, B.b - 0.08, q, B.b, B.y0, B.y1 - 0.1, EDGE), slab(p, w, p + 0.08, B.b, B.y0, B.y1 - 0.1, EDGE), slab(q - 0.08, w, q, B.b, B.y0, B.y1 - 0.1, EDGE), slab(p + 0.08, w, q - 0.08, B.b - 0.08, B.y0 + 0.2, B.y0 + 0.26, '#5b5048'), ...nearOnly([p + 0.7, (p + q) / 2, q - 0.7].map((a) => slab(a - 0.04, B.b - 0.02, a + 0.04, B.b + 0.03, B.y0, B.y1, OLD))),
      ...K.fence([[p + 0.05, w + 0.1, B.y1], [p + 0.05, B.b - 0.05, B.y1], [q - 0.05, B.b - 0.05, B.y1], [q - 0.05, w + 0.1, B.y1]], B.top - B.y1, OLD, { pitch: 0.17, width: 0.1, thick: 0.03, rail: 0.1 }), ...[p + 0.12, q - 0.12].map((a) => slab(a - 0.1, B.b - 0.24, a + 0.1, B.b - 0.04, 0, B.y0, TIMBER)),
      slab(l, w, r, D.b, 0, f - 0.06, '#77716a'), slab(l - (k < 0 ? 0.04 : 0), w, r + (k > 0 ? 0.04 : 0), D.b + 0.04, f - 0.07, f, TREAD), ...K.flight(l, r, D.b, f, D.n, D.tread, '#8a8478', '#a29c8e'), ...rail(k > 0 ? D.a1 + 0.06 : D.a0 - 0.06),
      ...(k > 0
        ? [hull('#4a3430', ...[89.55, 91.95].flatMap((a) => range(6).map((i): P3 => { const t = (i * Math.PI) / 10; return [a, w + 0.05 + 0.95 * Math.sin(t), 3.55 + 0.7 * Math.cos(t)]; })), [89.55, w + 0.05, 3.5], [91.95, w + 0.05, 3.5], [89.55, w + 1.0, 3.3], [91.95, w + 1.0, 3.3]), ...houseNumber(K.front(89.55, 91.95, w + 1.01).F, 1.2, 3.33, 0.2, number, '#d5d3cb', 0.04)]
        : [hull('#26272a', [87.15, w, 3.95], [89.35, w, 3.95], [87.15, w + 0.75, 3.62], [89.35, w + 0.75, 3.62], [87.15, w + 0.75, 3.45], [89.35, w + 0.75, 3.45], [87.15, w, 3.55], [89.35, w, 3.55]), ...houseNumber(K.front(87.15, 89.35, w + 0.76).F, 1.1, 3.45, 0.15, number, '#d5d3cb', 0.04)]),
      slab(p + 0.2, B.b - 0.2, q - (k < 0 ? 0.25 : -0.0), -0.85, 0, 0.36, EARTH), slab(p + 0.12, -0.87, q - (k < 0 ? 0.2 : -0.05), -0.78, 0, 0.42, EDGE), ...nearOnly([slab(p + 0.12, -0.775, q - 0.2, -0.765, 0.2, 0.22, OLD)]), ...shrub(K, c - 0.6, -1.25, 0.32, 0.75, k + 2190, ['#5a6b3a', '#6d7f47', '#45552d']), ...shrub(K, c + 0.9, -1.15, 0.28, 0.6, k + 2193, ['#66703f', '#7a8450', '#4d5a32']),
    ];
  };
  const pane = (p: number, b: number, q: number, d: number): RoofPart[] => [slab(p - 0.07, b - 0.07, q + 0.07, d + 0.07, P.flat, P.flat + 0.2, '#8f918f'), slab(p, b, q, d, P.flat + 0.1, P.flat + 0.22, GLASS)];
  const light = (p: number, q: number): RoofPart[] => { const [b0, y0] = P.slopes.front, [b1, y1] = P.slopes.ridge, at = (u: number, t: number): [number, number] => [b0 + (b1 - b0) * u, y0 + (y1 - y0) * u + t]; return [['#8f918f', 0, 0.1], [GLASS, 0.07, 0.13]].map(([col, g, t]) => hull(col as string, ...[0.42, 0.72].flatMap((u, i): P3[] => { const v = u + (i ? -1 : 1) * (g as number) * 0.2; return [...[t as number, -0.04].flatMap((h): P3[] => [[p + (g as number), ...at(v, h)], [q - (g as number), ...at(v, h)]])]; }))); };
  const profile = (name: string, parts: RoofPart[]): BuildingProfile => ({
    osm: house.osm, name, style: 'blank', wall: ORANGE, roof: flat, trim: TIMBER, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(k > 0 ? 90.3 : 88.2, P.wall), width: 1.8, height: 2.2, shape: 'rect' }], roofParts: [...roof(), ...front(), ...porch(), ...parts, ...yards(K, house, [EARTH]), K.paving(k > 0 ? P.party : D.a0, D.b + D.n * D.tread, k > 0 ? D.a1 : P.party, 0.55, '#8f897c', 0.05), ...K.joinery()],
  });
  return { K, F, pane, light, profile };
}
