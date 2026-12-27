import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { houseKit, letters, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { NO_ORDE, OS } from './kit/orde-murray-plan.ts';

const BRICK = '#84513d', JOINT = '#98806f', DARK = '#5e443b', STONE = '#aa9e8a', WHITE = '#cfcec8', EAVE = '#38322e', ROOF = '#8b948f', CONCRETE = '#a19d93', ROUGH = '#8b867b', DECK = '#7a7d7c', LINK = '#8f9596', SHADE = '#2a2d30', TIMBER = '#8a7862';
const K = houseKit(NO_ORDE, { brick: BRICK, mortar: JOINT, frame: WHITE, sill: STONE }), { slab, hull } = K, T = OS.top;
const ROWS = [[4.2, 6.85], [8.4, 10.95], [13.55, 15.7]] as const, LOW = [1.5, 2.85] as const;

function group(S: Side, p: number, q: number, n: number, rows: readonly number[] = [0, 1, 2], basement = true): RoofPart[] {
  const lo = Math.min(p, q), hi = Math.max(p, q), step = (hi - lo) / n, at = range(n).map((i): [number, number] => [lo + i * step + 0.14, lo + (i + 1) * step - 0.14]);
  if (basement) for (const [u, v] of at) K.sash(S, u + 0.06, v - 0.06, ...LOW, { frame: SHADE, rail: 0, sill: false });
  return rows.flatMap((r) => {
    const [y0, y1] = ROWS[r]!;
    for (const [u, v] of at) K.sash(S, u, v, y0, y1, { rail: 0.56, sill: false });
    return [K.on(S, lo, hi, y0 - 0.02, y1 + 0.03, 0.022, WHITE), K.on(S, lo - 0.12, hi + 0.12, y0 - 0.17, y0, 0.13, STONE), ...(r < 2 ? [K.on(S, lo - 0.12, hi + 0.12, y1 + 0.05, y1 + 0.4, 0.06, STONE)] : []), ...nearOnly(at.flatMap(([u, v]) => [1, 2].map((k) => { const c = u + ((v - u) * k) / 3; return K.on(S, c - 0.012, c + 0.012, y0 + (y1 - y0) * 0.58, y1 - 0.06, 0.08, WHITE); })))];
  });
}
function girdle(path: readonly AB[], blocks: readonly (readonly [Side, number, number])[] = []): RoofPart[] {
  return [
    K.course(path, 0, 0.32, 0.1, ROUGH, 'rough-stone', '#77726a'), K.course(path, 1.3, 1.5, 0.07, STONE), K.course(path, 2.92, 3.3, 0.1, STONE), K.course(path, 13.05, 13.4, 0.1, STONE),
    ...nearOnly(blocks.flatMap(([S, p, q]) => range(Math.floor(Math.abs(q - p) / 0.95)).flatMap((i) => { const c = Math.min(p, q) + 0.5 + i * 0.95; return i % 2 ? [K.on(S, c - 0.3, c + 0.3, 12.55, 12.95, 0.03, STONE)] : [K.on(S, c - 0.13, c + 0.13, 12.6, 13.05, 0.16, STONE)]; }))),
  ];
}
const bar = (): RoofPart[] => {
  const S = K.front(OS.a0, OS.a1, OS.b1), N = K.back(OS.a0, OS.a1, OS.b0), W = K.west(OS.a0, OS.b0, OS.b1), E = K.east(OS.a1, OS.b0, OS.b1), c = OS.court, D = K.back(c.a0, c.a1, c.b);
  for (const [y0, y1] of ROWS) for (const [p, q] of [[7.4, 8.5], [15.6, 16.7]]) K.sash(E, p!, q!, y0, y1 - 0.2, { rail: 0.56 });
  for (const p of [20.4, 23.6, 26.8, 30.0, 33.2]) K.sash(D, p - 0.7, p + 0.7, 12.6, 15.0, { rail: 0.5, lights: 2, sill: false });
  return [
    ...girdle([[OS.wide.a1, OS.b1], [OS.a1, OS.b1], [OS.a1, OS.b0], [OS.a0, OS.b0], [OS.a0, OS.b1], [OS.wide.a0, OS.b1]], [[S, 33, 39], [S, 41.4, 47.6], [N, 3.4, 13.4], [N, 40.2, 51.4]]),
    ...group(S, 33.2, 39.0, 5), ...group(S, 41.5, 47.6, 5), ...group(S, 3.2, 9.4, 5), ...group(W, 4.2, 10.2, 5), ...group(W, 14.4, 20.4, 5), ...[4.2, 11.4].flatMap((p) => group(N, p, p + 6.0, 5)), ...[38.2, 45.8].flatMap((p) => group(N, p, p + 6.0, 5)), ...[20.6, 27.8].flatMap((p) => group(N, p, p + 6.0, 5, [0, 1])),
    ...K.door(S, 49.2, 51.1, 0.05, 2.6, { frame: WHITE, leaf: '#4c3a33', panes: [[0.08, 0.5, 0.42, 0.9], [0.58, 0.5, 0.92, 0.9]], light: 0.4 }), slab(48.9, OS.b1, 51.4, OS.b1 + 0.9, 2.95, 3.12, STONE), ...K.pipe(S, 40.2, 0.2, T - 0.3, '#5a4a43'), ...K.pipe(S, 52.4, 0.2, T - 0.3, '#5a4a43'), ...K.pipe(N, 18.0, 0.2, T - 0.3, '#5a4a43'), ...K.pipe(N, 36.2, 0.2, T - 0.3, '#5a4a43'),
  ];
};
function open(l: AB, r: AB, floor: number, head: number, n: number, solid = 0): RoofPart[] {
  const S = K.side(l, r), L = S.F.length, step = (L - 2 * solid) / n, w = 0.5, box = (s: number, t: number, y0: number, y1: number, out: number, c: string, back = -0.42): RoofPart => S.F.solid([[s, y0], [t, y0], [t, y1], [s, y1]], back, out, c);
  return [
    box(0, L, floor - 0.02, floor + 0.62, 0.02, BRICK), box(0, L, floor + 0.62, floor + 0.86, 0.12, STONE), ...(solid ? [box(0, solid, floor, head, 0.02, BRICK), box(L - solid, L, floor, head, 0.02, BRICK)] : []),
    ...range(n + 1).map((i) => { const c = solid + i * step, s = Math.max(0, Math.min(L - w, c - w / 2)); return box(s, s + w, floor + 0.86, head - 0.46, 0.02, BRICK); }), box(0, L, head - 0.46, head - 0.16, 0.08, STONE), box(-0.2, L + 0.2, head - 0.16, head + 0.1, 0.28, EAVE),
    ...nearOnly(range(n + 1).flatMap((i) => { const c = Math.max(0.3, Math.min(L - 0.3, solid + i * step)); return [box(c - 0.16, c + 0.16, floor + 0.05, floor + 0.62, 0.17, STONE, 0), box(c - 0.12, c + 0.12, head - 0.02, head + 0.24, 0.45, EAVE, -0.7)]; })),
  ];
}
const stem = (): RoofPart[] => {
  const { a0, a1, b } = OS.stem, R = OS.room, w = OS.wide, E = K.east(R.a1, b, R.b), V = K.west(R.a0, b, R.b), c = OS.court;
  return [
    ...girdle([[a1, b], [a1, w.b], [w.a1, w.b], [w.a1, OS.b1]]), ...girdle([[w.a0, OS.b1], [w.a0, w.b], [a0, w.b], [a0, b]]), ...[[[R.a1, R.b], [R.a1, b]], [[R.a0, b], [R.a0, R.b]]].flatMap((p) => { const P = p as unknown as AB[]; return [K.course(P, 0, 0.32, 0.1, ROUGH, 'rough-stone', '#77726a'), K.course(P, 1.3, 1.5, 0.07, STONE), K.course(P, 2.92, 3.3, 0.1, STONE)]; }),
    ...group(E, 34.0, 39.6, 5, [0, 1]), ...group(V, 34.0, 38.6, 4, [1], false), ...open([R.a1, R.b], [R.a1, b], R.floor, R.head, 5, 0.7), ...open([R.a0, b], [R.a0, R.b], R.floor, R.head, 5, 0.7), ...open([R.a0, R.b], [R.a1, R.b], R.floor, R.head, 7, 0.9), ...open([c.a1, OS.b0], [c.a0, OS.b0], c.floor, 15.9, 8, 0.5),
    slab(R.a0 + 0.4, b, R.a1 - 0.4, R.b - 0.4, R.floor, R.floor + 0.04, DECK), slab(c.a0, OS.b0 + 0.4, c.a1, c.b, c.floor, c.floor + 0.04, '#6f7371'), slab(R.a0 + 5.5, b, R.a0 + 7.1, b + 0.06, R.floor, R.floor + 2.2, '#4c3a33'),
  ];
};
const pavilion = (): RoofPart[] => {
  const { a0, a1, b, top } = OS.front, t = OS.tower, F = K.front(a0, a1, b), G = K.front(t.a0, a0, b), W = K.west(t.a0, t.b, b), E = K.east(a1, OS.room.b, b), mid = (a0 + a1) / 2, piers = [[a0, a0 + 1.0], [a0 + 2.95, a0 + 4.05], [a1 - 4.05, a1 - 2.95], [a1 - 1.0, a1]] as const, bands = [[4.05, 4.45], [5.4, 5.78], [6.65, 7.05], [7.8, 8.15]] as const;
  for (const c of [a0 + 1.98, a1 - 1.98]) { K.sash(F, c - 0.58, c + 0.58, 4.4, 6.45, { rail: 0.52 }); K.sash(F, c - 0.55, c + 0.55, 1.5, 2.75, { frame: SHADE, lights: 2 }); }
  for (const [p, q, n] of [[-1.52, -0.98, 1], [-0.55, 0.55, 2], [0.98, 1.52, 1]] as const) { K.sash(F, mid + p, mid + q, 4.25, 6.0, { rail: 0.5, sill: false, ...(n > 1 ? { lights: n } : {}) }); K.sash(F, mid + p, mid + q, 1.5, 2.65, { frame: SHADE, sill: false, ...(n > 1 ? { lights: n } : {}) }); }
  K.sash(E, 42.6, 43.5, 4.4, 6.45, { rail: 0.52 }); K.sash(E, 42.55, 43.6, 1.5, 2.75, { frame: SHADE });
  const crest = (S: Side, l: number, r: number, y: number): RoofPart[] => { const c = (l + r) / 2, h = (r - l) / 2; return [K.on(S, l - 0.06, r + 0.06, y - 0.55, y, 0.1, STONE, -0.4), K.on(S, c - h * 0.62, c + h * 0.62, y, y + 0.3, 0.1, STONE, -0.4), K.on(S, c - h * 0.34, c + h * 0.34, y + 0.3, y + 0.58, 0.1, STONE, -0.4)]; };
  return [
    K.course([[a0, b - 1], [a0, b], [a1, b], [a1, OS.room.b]], 0, 0.32, 0.12, ROUGH, 'rough-stone', '#77726a'), K.course([[a0, b], [a1, b], [a1, OS.room.b]], 1.25, 1.5, 0.08, STONE), K.course([[a0, b], [a1, b], [a1, OS.room.b]], 2.9, 3.28, 0.12, STONE),
    ...piers.flatMap(([p, q]) => [K.on(F, p, q, 3.28, top - 0.3, 0.13, BRICK), ...bands.map(([y0, y1]) => K.on(F, p - 0.01, q + 0.01, y0, y1, 0.15, STONE))]), ...bands.map(([y0, y1]) => K.on(E, b - 0.9, b, y0, y1, 0.04, STONE)), ...bands.map(([y0, y1]) => K.on(E, OS.room.b, OS.room.b + 0.8, y0, y1, 0.04, STONE)),
    ...crest(F, a0, a0 + 4.05, top + 0.05), ...crest(F, a1 - 4.05, a1, top + 0.05), K.on(F, a0 + 4.05, a1 - 4.05, top - 1.0, top - 0.75, 0.06, STONE), K.on(F, a0 + 4.05, a1 - 4.05, top - 0.35, top + 0.05, 0.08, STONE, -0.35), K.on(F, a0 + 4.1, a1 - 4.1, 7.0, 7.25, 0.03, STONE), K.on(E, OS.room.b, b, top - 0.4, top + 0.05, 0.1, STONE, -0.4),
    K.on(F, mid - 1.7, mid + 1.7, 4.08, 4.25, 0.12, STONE), K.on(F, mid - 1.7, mid + 1.7, 1.38, 1.5, 0.12, STONE), ...letters(F.F, F.s(mid), 6.72, 0.27, 'ORDE STREET', '#d6d2c6', 0.05, 2.7), ...letters(F.F, F.s(mid), 6.32, 0.27, 'PUBLIC SCHOOL', '#d6d2c6', 0.05, 3.2), ...letters(F.F, F.s(mid) + 0.18, 3.58, 0.2, 'ORDE STREET', '#d6d2c6', 0.05, 1.8), ...eighteen(F, mid - 1.16),
    K.course([[t.a0, t.b], [t.a0, b], [a0, b]], 0, t.top - 0.02, 0.05, DARK, 'brick', '#83695c'), K.course([[t.a0, t.b], [t.a0, b], [a0, b]], 2.75, 3.08, 0.12, STONE), ...crest(G, t.a0, a0 - 0.05, t.top - 0.02), K.on(W, t.b, b, t.top - 0.5, t.top + 0.02, 0.1, STONE, -0.4), ...[[3.9, 4.2], [5.1, 5.42]].flatMap(([y0, y1]) => [[t.a0, t.a0 + 1.2], [a0 - 1.25, a0 - 0.02]].map(([p, q]) => K.on(G, p!, q!, y0!, y1!, 0.09, STONE))),
    K.on(G, 10.5, 12.5, 0.05, 2.42, 0.07, STONE), ...K.door(G, 10.62, 12.38, 0.04, 2.32, { frame: '#33403a', leaf: '#3a4a43', out: 0.09 }), ...nearOnly([K.on(G, 11.48, 11.52, 0.06, 2.24, 0.14, '#26302c'), K.on(G, 11.35, 11.65, 2.8, 3.02, 0.14, '#dcdad2'), K.on(G, 11.3, 11.7, 4.55, 4.8, 0.2, '#c4c2b8')]),
  ];
};
const eighteen = (F: Side, b: number): RoofPart[] => { const s = F.s(b), y = 3.58, at = ([p, q, u, v]: readonly [number, number, number, number]): Pt[] => [[s + p, y + u], [s + q, y + u], [s + q, y + v], [s + p, y + v]]; return painted(F.F, ([[0, 0.032, 0, 0.2], [0.08, 0.112, 0, 0.2], [0.168, 0.2, 0, 0.2], [0.1, 0.18, 0, 0.032], [0.1, 0.18, 0.085, 0.117], [0.1, 0.18, 0.168, 0.2]] as const).map(at), '#d6d2c6', 0.05); };
const roofs = (): RoofPart[] => {
  const o = 0.8, areas = [[OS.a0, OS.b0, OS.court.a0 + 0.4, OS.b1], [OS.court.a1 - 0.4, OS.b0, OS.a1, OS.b1], [OS.court.a0, OS.court.b, OS.court.a1, OS.b1], [OS.wide.a0, OS.b1 - 1, OS.wide.a1, OS.wide.b], [OS.stem.a0, OS.wide.b - 1, OS.stem.a1, OS.stem.b]] as const;
  return [
    ...areas.flatMap(([p, c, q, d], i) => { const [w, n, e, s] = [i === 1 || i === 2 ? 0 : o, i === 2 || i > 2 ? 0 : o, i === 0 || i === 2 ? 0 : o, i === 4 ? 0.3 : o]; return [slab(p - w, c - n, q + e, d + s, T - 0.02, T + 0.24, EAVE), slab(p - w + (w ? 0.12 : 0), c - n + (n ? 0.12 : 0), q + e - (e ? 0.12 : 0), d + s - 0.12, T + 0.2, T + 0.34, ROOF)]; }),
    ...K.stack(14, 15, 2.2, 1.0, T, 20.6, BRICK, JOINT, STONE, 3), ...K.stack(27, 15.2, 1.6, 1.0, T, 19.5, BRICK, JOINT, STONE, 2), ...K.stack(42.6, 12, 1.5, 0.9, T, 19.2, BRICK, JOINT, STONE, 2), ...[[7, 8], [22, 19], [34, 17], [47, 7], [21, 27]].flatMap(([a, b]) => [slab(a! - 0.45, b! - 0.45, a! + 0.45, b! + 0.45, T + 0.3, T + 1.15, '#80878a'), slab(a! - 0.58, b! - 0.58, a! + 0.58, b! + 0.58, T + 1.15, T + 1.25, '#6d7477')]),
  ];
};
const yard = (): RoofPart[] => {
  const y = OS.yard, x0 = OS.front.a1, h = OS.hut, c: AB = [(h.a0 + h.a1) / 2, (h.b0 + h.b1) / 2];
  const wire = (l: AB, r: AB, y0: number, top: number, gap?: readonly [number, number]): RoofPart[] => { const S = K.side(l, r), L = S.F.length, n = Math.round(L / 3), put = (s: number, t: number, v0: number, v1: number, w = 0.02): RoofPart => S.F.solid([[s, v0], [t, v0], [t, v1], [s, v1]], -w, w, LINK); return [...range(n + 1).filter((i) => !gap || (i * L) / n < gap[0] || (i * L) / n > gap[1]).map((i) => { const s = Math.min(L - 0.06, Math.max(0, (i * L) / n - 0.03)); return put(s, s + 0.06, y0, top, 0.03); }), ...(gap ? [[0, gap[0]], [gap[1], L]] : [[0, L]]).flatMap(([p, q]) => [put(p!, q!, top - 0.05, top), ...nearOnly(range(9).map((i) => put(p!, q!, y0 + 0.15 + (i * (top - y0 - 0.3)) / 8, y0 + 0.165 + (i * (top - y0 - 0.3)) / 8, 0.006))), ...nearOnly(range(Math.floor((q! - p!) / 0.45)).map((i) => put(p! + i * 0.45, p! + i * 0.45 + 0.014, y0, top, 0.006)))])]; };
  return [
    slab(x0 + 0.05, y.b - 0.32, 42.0, y.b - 0.04, 0, 0.85, CONCRETE), slab(45.4, y.b - 0.32, y.a1, y.b - 0.04, 0, 0.85, CONCRETE), ...wire([x0 + 0.1, y.b - 0.18], [y.a1, y.b - 0.18], 0.85, 4.3, [42.0 - x0, 45.3 - x0]), slab(y.a1 - 0.34, OS.b1 + 0.1, y.a1 - 0.06, y.b, 0, 0.4, CONCRETE), ...wire([y.a1 - 0.2, y.b], [y.a1 - 0.2, OS.b1 + 0.1], 0.4, 3.2),
    K.paving(h.a0, h.b0, h.a1, h.b1, '#9a8f7e', 0.12), ...[[h.a0 + 0.3, h.b0 + 0.3], [h.a1 - 0.3, h.b0 + 0.3], [h.a0 + 0.3, h.b1 - 0.3], [h.a1 - 0.3, h.b1 - 0.3]].map(([a, b]) => slab(a! - 0.09, b! - 0.09, a! + 0.09, b! + 0.09, 0, 2.7, TIMBER)), hull('#5d5a55', ...([[h.a0 - 0.3, h.b0 - 0.3], [h.a1 + 0.3, h.b0 - 0.3], [h.a1 + 0.3, h.b1 + 0.3], [h.a0 - 0.3, h.b1 + 0.3]] as const).flatMap(([a, b]): P3[] => [[a, b, 2.62], [a, b, 2.74]]), [c[0], c[1], 4.2]), slab(h.a0 + 0.5, h.b0 + 0.35, h.a1 - 0.5, h.b0 + 0.75, 0.12, 0.55, TIMBER),
    K.on(K.lift(K.front(x0, y.a1, y.b - 0.18), 0.03), 47.2, 50.6, 2.1, 3.1, 0.03, '#6a2f63'), ...letters(K.lift(K.front(x0, y.a1, y.b - 0.18), 0.03).F, K.front(x0, y.a1, y.b).s(48.9), 2.45, 0.32, 'WELCOME', '#e2dfe4', 0.045, 2.6), ...nearOnly([K.on(K.lift(K.front(x0, y.a1, y.b - 0.18), 0.03), 47.3, 50.5, 2.2, 2.24, 0.045, '#c79fc2')]),
  ];
};
const parts = [...bar(), ...stem(), ...pavilion(), ...roofs(), ...yard()];
export default {
  osm: NO_ORDE.osm, name: 'Orde Street Public School', style: 'blank', wall: BRICK, roof: ROOF, trim: WHITE, surface: 'brick', mortar: JOINT,
  doors: [{ wall: K.ab(11.5, OS.front.b), width: 1.7, height: 2.2, shape: 'rect' }, { wall: K.ab(50.15, OS.b1), width: 1.6, height: 2.2, shape: 'rect' }],
  roofParts: [...parts, ...K.joinery()],
} satisfies BuildingProfile;
