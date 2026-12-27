import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { crown, endWall, mainRoof } from './baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, shrub, WHITE, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { out, TURRETS as T } from './beverley-east-south-plan.ts';
import { WALK, yards } from './beverley-west-pieces.ts';
import { canted } from './cecil-south-row.ts';

const RED = '#6c3c30', SEAM = '#5b332a', STONE = '#8d857a', SCALE = '#9a9d9e', ROW = '#83878a', GREEN = '#35473d', GLINE = '#2c3b32', TILES = '#4c4a49', LINE = '#3e3c3b', RAIL = '#7b7164', FENCE = '#3f5f4b', SIDE = '#6a4a3c';
export function turretHalf(house: House, k: 1 | -1, number: string) {
  const X = out(k), K = houseKit(house, { brick: RED, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#41211a' }), { slab, hull } = K, lr = (p: number, q: number): [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))], block = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => { const [l, r] = lr(d0, d1); return slab(l, b0, r, b1, y0, y1, c); };
  const line = T.bay.map(([d, b]): AB => [X(d), b]), bay = k > 0 ? line : [...line].reverse(), parts = canted(K, bay, 0.09), mid = parts.mid, inner = k > 0 ? parts.near : parts.far, outer = k > 0 ? parts.far : parts.near, F = K.lift(K.front(...lr(0, T.end), T.wall), 0.09), U = T.turret, E = X(T.end), len = Math.hypot(1.2, 1.25);
  const slant = (S: Side, u: number, w: number, y0: number, y1: number): void => K.sash(S, u - w / 2, u + w / 2, y0, y1);
  const roof = (): RoofPart[] => {
    const [p, q] = k > 0 ? [T.party, E + 0.3] : [E - 0.3, T.party], S = T.slopes, ring = (g: number, y: number): P3[] => { const c: [number, number] = [X(U.d + 0.05), U.b]; return [...line, [X(5.75), U.back] as AB, [X(1.15), U.back] as AB].map(([a, b]): P3 => { const l = Math.hypot(a - c[0], b - c[1]); return [a + ((a - c[0]) / l) * g, b + ((b - c[1]) / l) * g, y]; }); };
    const eave = ring(0.42, U.y1), tip: P3 = [X(U.d), U.b, U.apex], faces = eave.map((e, i): P3[] => [e, eave[(i + 1) % eave.length]!, tip]), wall = [...bay];
    return [
      ...mainRoof(K, p, q, S, TILES, LINE), ...endWall(K, E, k, T.back, T.wall, 7.45, S, { out: 0.02, colour: SIDE, mortar: '#5a3f34' }), slab(p, -12.35, q, -10.85, 12.05, 12.33, '#45443f'),
      ...([S.front, S.back] as const).map((e) => { const a = k > 0 ? q : p; return hull(WHITE, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, e[0], e[1] + 0.02], [v, S.ridge[0], S.ridge[1] + 0.02], [v, e[0], e[1] - 0.22], [v, S.ridge[0], S.ridge[1] - 0.24]])); }), slab(p, S.back[0] - 0.02, q, S.back[0] + 0.05, S.back[1] - 0.22, S.back[1], WHITE),
      ...[lr(0, 1.35), lr(5.55, T.end + 0.3)].flatMap(([l, r]) => [slab(l, T.wall - 0.05, r, S.front[0] - 0.03, S.front[1] - 0.3, S.front[1] - 0.18, LINING), slab(l, S.front[0] - 0.05, r, S.front[0] + 0.01, S.front[1] - 0.3, S.front[1] + 0.01, WHITE), K.gutter(l, r, S.front[0], S.front[1] + 0.02, WHITE)]),
      K.course([[wall[0]![0], T.wall - 0.6], ...wall, [wall[3]![0], T.wall - 0.6]], 7.7, U.y1 - 0.2, 0.1, SCALE, 'fishscale', ROW), K.course(wall, 7.44, 7.56, 0.3, WHITE), K.course(wall, 7.56, 7.72, 0.22, ROW), K.course([[wall[0]![0], U.back], ...wall, [wall[3]![0], U.back]], U.y1 - 0.24, U.y1 - 0.02, 0.36, WHITE),
      hull(GREEN, ...eave, ...ring(0.42, U.y1 - 0.06), tip), K.slates(faces, 0.2, GLINE), hull('#2f4035', ...[-1, 1].flatMap((i): P3[] => [[tip[0] + i * 0.05, tip[1], tip[2] - 0.1], [tip[0], tip[1] + i * 0.05, tip[2] - 0.1]]), [tip[0], tip[1], tip[2] + 0.3]),
    ];
  };
  const front = (): RoofPart[] => {
    const c = 3.4; for (const [y0, y1] of [[4.93, 6.75], [8.35, 10.2]] as const) { K.sash(mid, ...lr(c - 0.6, c + 0.6), y0, y1, { sill: y0 > 8 ? WHITE : STONE }); for (const S of [inner, outer]) slant(S, len / 2, 0.72, y0, y1); }
    for (const S of [inner, outer]) slant(S, len / 2, 0.66, 1.3, 3.0); K.sash(F, ...lr(0.3, 0.92), 4.9, 6.6);
    K.sash(mid, ...lr(c - 0.45, c + 0.45), 0.06, 0.42, { rail: 0, lights: 2, sill: false });
    return [
      ...K.arched(mid, X(c), 1.3, 1.25, 2.1, { ring: '#80402f', sill: STONE }), ...crown(mid, ...lr(c - 0.6, c + 0.6), 6.75, 0.14, WHITE, '#80402f', { shade: '#41211a' }), ...[inner, outer].flatMap((S) => [...crown(S, len / 2 - 0.36, len / 2 + 0.36, 6.75, 0.1, WHITE, '#80402f'), ...crown(S, len / 2 - 0.33, len / 2 + 0.33, 3.0, 0.1, WHITE, '#80402f')]),
      K.course(bay, 0, 0.45, 0.07, '#7d766c', 'rough-stone'), K.course(bay, 1.12, 1.27, 0.06, STONE), K.course(bay, 4.62, 4.76, 0.045, '#66332a'), K.course(bay, 3.72, 3.8, 0.04, '#66332a'), K.course(bay, 7.0, 7.1, 0.05, '#66332a'),
      ...K.door(F, ...lr(0.12, 1.02), T.porch.floor, 3.3, { frame: WHITE, leaf: '#59646c', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: k > 0 ? 'l' : 'r' }), ...houseNumber(mid.F, mid.s(X(2.62)), 2.2, 0.14, number, '#d8d6ce', 0.02), ...K.pipe(F, X(6.1), 0.2, 7.5, WHITE, 0.3),
    ];
  };
  const porch = (): RoofPart[] => {
    const { floor: f, b, y } = T.porch, s = T.steps, foot = b + 0.05 + (s.n - 1) * s.tread, rail = (d: number): RoofPart[] => K.fence([[X(d), b + 0.05, f], [X(d), foot, f / s.n]], 0.9, RAIL, { pitch: 0.15, width: 0.045, thick: 0.035, rail: 0.08 });
    return [
      block(0, T.wall, 1.35, b + 0.05, 0, f - 0.05, '#6e685f'), block(0, T.wall, 1.4, b + 0.1, f - 0.06, f, '#8b857a'), ...K.flight(...lr(s.d0, s.d1), b + 0.05, f, s.n, s.tread, '#847d72', '#99938a'), ...rail(s.d0 - 0.02), ...rail(s.d1 + 0.05),
      hull(TILES, ...lr(0, 1.62).flatMap((a): P3[] => [[a, b + 0.3, y - 0.2], [a, T.wall, y + 0.45], [a, b + 0.3, y - 0.26], [a, T.wall, y - 0.26]])), block(0, b + 0.24, 1.64, b + 0.32, y - 0.42, y - 0.18, WHITE), block(1.56, T.wall, 1.64, b + 0.3, y - 0.42, y - 0.18, WHITE), block(0.02, T.wall, 1.56, b + 0.24, y - 0.4, y - 0.34, LINING),
      block(0.02, b - 0.02, 0.1, b + 0.06, f, y - 0.4, WHITE), (([l, r]) => K.block4(l, b - 0.17, r, b + 0.17, 0, y - 0.4, RED, 'brick', SEAM))(lr(1.1, 1.42)),
    ];
  };
  const yard = (seed: number): RoofPart[] => [
    ...K.fence([[X(1.2), 0.72, 0.05], [X(3.7), 0.72, 0.05]], 0.85, FENCE, { pitch: 0.14 }), ...shrub(K, X(5.05), -2.05, k > 0 ? 0.9 : 0.8, 1.75, seed, ['#466131', '#557440', '#354a26']), ...shrub(K, X(2.3), -1.6, 0.4, 0.8, seed + 1), ...K.fence([[X(1.2), 0.72, 0.05], [X(1.2), -1.2, 0.05]], 0.85, FENCE, { pitch: 0.14 }),
  ];
  const rest = (): RoofPart[] => {
    const W = T.wing, [w0, w1] = lr(0, W.d), B = K.lift(K.back(w0, w1, W.b), 0.1), O = K.lift(k > 0 ? K.east(E, T.back, T.wall) : K.west(E, T.back, T.wall), 0.13), R = K.lift(K.back(...lr(W.d, T.end), T.back), 0.09), P = (a: number, b: number, y: number): P3 => [a, b, y], e = X(W.d + 0.2);
    for (const b of [-7.8, -12.2, -15.8]) for (const [y0, y1] of [[1.7, 3.2], [5.0, 6.5]] as const) K.sash(O, b - 0.38, b + 0.38, y0, y1);
    for (const [y0, y1] of [[1.2, 2.9], [4.6, 6.2]] as const) for (const d of [1.2, 3.0]) K.sash(B, X(d) - 0.45, X(d) + 0.45, y0, y1); for (const [y0, y1] of [[1.2, 2.9], [4.9, 6.5]] as const) K.sash(R, X(5.3) - 0.42, X(5.3) + 0.42, y0, y1);
    return [
      ...K.slope([P(X(0), W.b - 0.2, W.ridge), P(X(0), T.back + 0.3, W.ridge), P(e, T.back + 0.3, W.eave), P(e, W.b - 0.2, W.eave)], TILES, LINE, 0.14), hull(SIDE, ...[W.b + 0.02, W.b + 0.24].flatMap((b): P3[] => [P(X(0), b, W.eave - 0.05), P(X(W.d), b, W.eave - 0.05), P(X(0), b, W.ridge - 0.16)])), hull(SIDE, ...[X(0), X(0.2)].flatMap((a): P3[] => [P(a, W.b + 0.02, W.eave - 0.05), P(a, T.back + 0.2, W.eave - 0.05), P(a, W.b + 0.02, W.ridge - 0.3), P(a, T.back + 0.2, W.ridge - 0.3)])),
      K.course(k > 0 ? [[E, T.wall], [E, T.back]] : [[E, T.back], [E, T.wall]], 0, 7.65, 0.07, SIDE, 'brick', '#5a3f34'), K.stack(E - k * 0.45, -9.6, 0.5, 1.0, 10.4, 13.6, RED, SEAM, STONE, 2),
    ].flat();
  };
  const profile = (name: string, seed: number): BuildingProfile => ({
    osm: house.osm, name, style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(X(0.57), T.wall), width: 0.9, height: 2.1, shape: 'rect' }], roofParts: [...roof(), ...front(), ...porch(), ...rest(), ...yard(seed), ...yards(K, house, [WALK]), ...K.joinery()],
  });
  return { K, profile };
}
