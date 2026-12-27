import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { bar, GLASS, houseKit, letters, nearOnly, range, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { at, BAYS, DOOR, FOOTINGS, HALL as H, hall, LOW, RING as R, ridgeAt, SCHOOL, STACK, STONE } from './kit/lansdowne-school-plan.ts';

const BRICK = '#564c45', SEAM = '#776e65', WHITE = '#c9cac6', FRAME = '#b9bcb9', RED = '#b03a2a', ROOF = '#9b9f9d', EDGE = '#3f4447', PALE = '#7b736b', DISC = '#8d8c86';
const K = houseKit(SCHOOL, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: false, shade: '#2c2724' }), { hull, slab } = K, p3 = (r: number, deg: number, y: number): P3 => [...at(r, deg), y];
const wall = (left: number, right: number): Side => { const S = K.side(at(R.wall, left), at(R.wall, right)); return { F: S.F, s: (x) => x }; };

function curtain(S: Side, s0: number, s1: number, cols: number, y0: number, y1: number, rows: readonly (readonly [number, number])[], low = 0.3): RoofPart[] {
  for (const [a, b] of rows) K.sash(S, s0 + 0.05, s1 - 0.05, a, b, { rail: low, lights: cols });
  return [
    bar(S.F, s0, s1, y0, y1, 0.02, RED, -0.03), ...rows.flatMap(([a, b]) => [bar(S.F, s0, s1, a - 0.06, a + 0.04, 0.1, FRAME, 0), bar(S.F, s0, s1, b - 0.04, b + 0.06, 0.1, FRAME, 0)]), ...[s0, s1].map((s) => bar(S.F, s - 0.06, s + 0.06, y0, y1, 0.12, WHITE, 0)),
    ...nearOnly(range(cols - 1).map((i) => { const s = s0 + ((s1 - s0) * (i + 1)) / cols; return bar(S.F, s - 0.035, s + 0.035, y0, y1, 0.105, FRAME, 0); })),
  ];
}
const round = (): RoofPart[] => {
  const E = wall(ridgeAt(1), ridgeAt(0)), L = E.F.length, x = (deg: number): number => (L * (ridgeAt(1) - deg)) / R.step, e0 = x(DOOR.to), e1 = x(DOOR.from), c = (e0 + e1) / 2, w = e1 - e0, name = e0 - 1.85;
  K.sash(E, e0 + 0.06, e1 - 0.06, 3.2, 10.3, { rail: 0, lights: 4 });
  return [
    ...BAYS.flatMap((i) => { const S = wall(ridgeAt(i) + R.half, ridgeAt(i) - R.half); return curtain(S, 0.08, S.F.length - 0.08, 5, 0.12, 10.4, [[0.8, 3.15], [4.45, 6.8], [8.1, 10.32]]); }),
    ...range(5).map((i) => bar(E.F, e0, e1, 4.35 + i * 1.18, 4.42 + i * 1.18, 0.1, FRAME, 0)), ...[e0, e1].map((s) => bar(E.F, s - 0.07, s + 0.07, 0, 10.4, 0.16, WHITE, 0)), E.F.solid([[e0 - 0.5, 2.85], [e1 + 0.25, 2.85], [e1 + 0.25, 3.08], [e0 - 0.5, 3.08]], 0, 1.35, '#77756f'),
    ...range(3).flatMap((i) => { const a = c + (i - 1) * (w / 3 - 0.02), q = w / 6 - 0.04; return K.door(E, a - q, a + q, 0.02, 2.8, { frame: WHITE, leaf: '#c3bd9f', light: 0.42, panes: [[0.2, 0.3, 0.8, 0.95]], knob: 'r', out: 0.06 }); }),
    ...letters(E.F, name, 5.15, 0.27, 'LORD', '#c4c4bf', 0.05, 2.3), ...letters(E.F, name, 4.78, 0.27, 'LANSDOWNE', '#c4c4bf', 0.05, 2.5), ...letters(E.F, name, 4.41, 0.27, 'PUBLIC SCHOOL', '#c4c4bf', 0.05, 2.6), bar(E.F, name - 0.9, name + 0.9, 3.8, 4.12, 0.08, '#2f1a1a'), ...letters(E.F, name, 3.42, 0.25, 'DA VINCI SCHOOL', '#c4c4bf', 0.05, 2.6),
    bar(E.F, name - 1.15, name + 0.95, 2.2, 3.2, 0.06, '#2f78b8'), ...nearOnly([bar(E.F, name - 1.0, name - 0.2, 2.9, 3.0, 0.07, WHITE), bar(E.F, name - 1.0, name + 0.6, 2.68, 2.74, 0.07, WHITE), bar(E.F, name - 1.0, name + 0.4, 2.5, 2.56, 0.07, WHITE), bar(E.F, name + 0.35, name + 0.85, 2.27, 2.4, 0.07, WHITE)]),
  ];
};
const folds = (): RoofPart[] => range(R.folds).flatMap((i): RoofPart[] => {
  const c = ridgeAt(i), { ridge: A, valley: V } = R, half = R.step / 2, plate = (k: number, y0: number, y1: number, r: number): P3[] => [[0, A.r + r, A.y], [0, R.disc - 0.2, A.in], [half, R.disc - 0.2, V.in], [half, V.r + r, V.y]].flatMap(([d, q, y]) => [p3(q!, c + k * d!, y! + y0), p3(q!, c + k * d!, y! + y1)]);
  const spike = ([[22.75, 0.42, 0.26, 0], [22.55, 0.8, 0.44, 5.6], [22.8, 0.5, 0.34, 11.4], [22.95, 0.2, 0.18, 16.0]] as const).map(([r, d, w, y]): P3[] => [[r, -w], [r + d, -w], [r + d, w], [r, w]].map(([q, t]): P3 => { const [a, b] = at(q!, c), n = at(1, c + 90); return [a + (n[0] * t!) / 2, b + (n[1] * t!) / 2, y]; }));
  const tie = [[18.7, 10.35], [22.9, 11.35]].flatMap(([r, y]): P3[] => [-0.13, 0.13].flatMap((t): P3[] => { const [a, b] = at(r!, c), n = at(1, c + 90); return [[a + n[0] * t, b + n[1] * t, y!], [a + n[0] * t, b + n[1] * t, y! + 0.34]]; }));
  return [
    ...([-1, 1] as const).flatMap((k) => [hull(ROOF, ...plate(k, -0.05, 0.04, -0.12)), hull(EDGE, ...plate(k, -0.16, 0.0, 0.0)), hull(WHITE, ...plate(k, -0.4, -0.14, -0.1)), hull(WHITE, ...[R.wall - 0.12, 15].flatMap((r) => [p3(r, c, R.top - 0.05), p3(r, c, A.y - 0.38), p3(r, c + k * half, R.top - 0.05), p3(r, c + k * half, V.y - 0.3)]))]),
    ...spike.slice(1).map((q, j) => hull(WHITE, ...spike[j]!, ...q)), hull(WHITE, ...tie),
  ];
});
const crown = (): RoofPart[] => [
  hull(DISC, ...range(R.folds).flatMap((i) => [p3(R.disc, ridgeAt(i), 11.2), p3(R.disc, ridgeAt(i), 11.72)])), ...range(8).map((i) => { const c = 45 * i; return hull(i % 2 ? '#7f8a8c' : '#93a0a2', p3(0, 0, 13.7), p3(2.9, c, 11.95), p3(1.7, c + 22.5, 11.7), p3(1.7, c - 22.5, 11.7), p3(0, 0, 11.7)); }),
  ...nearOnly(([[4.6, 300], [6.4, 340], [5.2, 80], [7.4, 200]] as const).map(([r, d]) => { const [a, b] = at(r, d); return slab(a - 0.18, b - 0.18, a + 0.18, b + 0.18, 11.7, 12.2, '#a7aaa8'); })),
];
const gym = (): RoofPart[] => {
  const n = H.folds, d = H.length / n, pt = (s: number, t: number, y: number): P3 => [...hall(s, t), y], W = K.side(hall(0, 0), hall(H.length, 0)), S = K.side(hall(H.length, 0), hall(H.length, H.width)), N = K.side(hall(0, 8), hall(0, 0)), free = (Q: Side): Side => ({ F: Q.F, s: (x) => x }), w = free(W);
  const sheet = (i: number, k: number, y0: number, y1: number, g: number): P3[] => { const c = (i + 0.5) * d, e = c + (k * d) / 2; return [-H.over - 0.45 - g, H.width + H.over + 0.45 + g].flatMap((t, j): P3[] => { const back = j ? -0.55 : 0.55; return [[c, t, H.ridge], [e, t + back, H.valley]].flatMap(([s, q, y]) => [pt(s!, q!, y! + y0), pt(s!, q!, y! + y1)]); }); };
  return [
    ...range(n).flatMap((i) => ([-1, 1] as const).flatMap((k) => [hull(ROOF, ...sheet(i, k, -0.05, 0.04, -0.1)), hull(EDGE, ...sheet(i, k, -0.16, 0, 0)), hull(WHITE, ...sheet(i, k, -0.36, -0.14, -0.08))])), ...range(n).flatMap((i) => [0.05, H.width - 0.55].map((t) => hull(WHITE, ...[t, t + 0.5].flatMap((q): P3[] => [pt(i * d, q, H.top - 0.1), pt((i + 1) * d, q, H.top - 0.1), pt((i + 0.5) * d, q, H.ridge - 0.3)])))),
    ...range(n).flatMap((i): RoofPart[] => {
      const a = i * d + 0.16, b = (i + 1) * d - 0.16; for (const [y0, y1, r] of [[0.75, 1.35, 0], [1.42, 3.7, 0]] as const) K.sash(w, a, b, y0, y1, { rail: r, lights: 3 });
      return [bar(W.F, i * d - 0.14, i * d + 0.14, 0, H.sill, 0.18, WHITE, 0), bar(W.F, a, b, 0.05, 0.72, 0.03, '#8f9694'), ...(i % 2 ? [bar(W.F, i * d + 0.05, (i + 1) * d - 0.05, H.sill + 0.1, H.top - 0.15, 0.05, PALE)] : [])];
    }),
    bar(W.F, H.length - 0.3, H.length, 0, H.sill, 0.18, WHITE, 0), bar(W.F, 0, H.length, H.sill - 0.3, H.sill, 0.24, WHITE, 0), ...K.door(w, 6 * d + 0.35, 6 * d + 1.35, 0.05, 2.35, { frame: WHITE, leaf: '#aeb4b2', panes: [[0.15, 0.1, 0.85, 0.92]], knob: 'l', out: 0.12 }), bar(S.F, 0, S.F.length, H.sill - 0.3, H.sill, 0.06, '#8c8880'), bar(N.F, 0, N.F.length, H.sill, H.sill + 0.3, 0.05, '#8c8880'),
  ];
};
const wings = (): RoofPart[] => {
  const W = K.side(LOW.nw, LOW.sw), N = K.side(LOW.ne, LOW.nw), B = H.back, E = K.side(hall(B.s1, B.t), hall(B.s0, B.t)), free = (Q: Side): Side => ({ F: Q.F, s: (x) => x }), y = LOW.top;
  const glazed = (Q: Side, n: number, skip = -1): RoofPart[] => { const S = free(Q), l = Q.F.length / n; return range(n).flatMap((i): RoofPart[] => { if (i !== skip) for (const [y0, y1] of [[0.7, 1.3], [1.37, 3.5]] as const) K.sash(S, i * l + 0.16, (i + 1) * l - 0.16, y0, y1, { rail: 0, lights: 3 }); return [bar(Q.F, i * l - 0.12, i * l + 0.12, 0, y - 0.3, 0.16, WHITE, 0), bar(Q.F, i * l + 0.12, (i + 1) * l - 0.12, 0.05, 0.67, 0.03, '#8f9694')]; }).concat(bar(Q.F, 0, Q.F.length, y - 0.4, y + 0.12, 0.3, WHITE, 0)); };
  const n = 9, l = W.F.length / n, door = 6, u = (s: number, t: number, z: number): P3 => local(s, t, z);
  for (const s of range(6)) K.sash(free(E), 1.6 + s * 3.8, 3.4 + s * 3.8, 4.6, 6.2, { rail: 0, lights: 2 });
  return [
    ...glazed(W, n, door), ...glazed(N, 4), ...range(2).flatMap((i) => K.door(free(W), door * l + 0.35 + i * 1.15, door * l + 1.5 + i * 1.15, 0.03, 2.75, { frame: WHITE, leaf: '#8d9492', light: 0.45, panes: [[0.12, 0.08, 0.88, 0.94]], knob: i ? 'l' : 'r', out: 0.06 })),
    ...range(3).flatMap((i) => ([-1, 1] as const).flatMap((k) => { const c = door * l + l / 2 + (i - 1) * 1.7, q = (g: number): P3[] => [[c, 3.6], [c + k * 0.85, 3.05]].flatMap(([s, z]) => [0, 2.7].flatMap((t): P3[] => [u(s!, t, z! + g), u(s!, t, z! + g - 0.12)])); return [hull(EDGE, ...q(0.02)), hull(WHITE, ...q(-0.12))]; })), ...[-2.4, 2.4].map((o) => { const s = door * l + l / 2 + o; return hull(WHITE, ...[s - 0.07, s + 0.07].flatMap((v): P3[] => [2.35, 2.49].flatMap((t): P3[] => [u(v, t, 0), u(v, t, 3.05)]))); }),
    ...([[1.2, 9.5], [1.2, 14.5]] as const).map(([o, t]) => { const [a, b] = hall(-o, t); return slab(a - 0.5, b - 0.4, a + 0.5, b + 0.4, 8.3, 9.0, '#9fa3a2'); }), ...([[9.2, 19.9], [13.0, 20.1], [26.6, 20.2]] as const).map(([s, t]) => hull('#8a4a3a', ...[[s - 1.3, t - 1.6], [s + 1.3, t - 1.6], [s + 1.3, t + 1.6], [s - 1.3, t + 1.6]].flatMap(([p, q]): P3[] => [[...hall(p!, q!), B.top + 0.25], [...hall(p!, q!), B.top + 1.7]]))),
    ...nearOnly(([[9.2, 19.9], [13.0, 20.1], [26.6, 20.2]] as const).flatMap(([s, t]) => [-0.8, 0.8].map((o) => { const [a, b] = hall(s, t + o); return hull('#3a3535', ...range(8).flatMap((j): P3[] => { const v = j * 0.785; return [[a + 0.55 * Math.cos(v), b + 0.55 * Math.sin(v), B.top + 1.7], [a + 0.55 * Math.cos(v), b + 0.55 * Math.sin(v), B.top + 1.82]]; })); }))),
    ...([[-26, 8], [-22, 18]] as const).map(([a, b]) => slab(a - 0.2, b - 0.2, a + 0.2, b + 0.2, y, y + 0.35, '#a7aaa8')),
  ];
};
function local(s: number, t: number, y: number): P3 { const l = LOW.nw, r = LOW.sw, m = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / m, uz = (r[1] - l[1]) / m; return [l[0] + ux * s - uz * t, l[1] + uz * s + ux * t, y]; }
const yard = (): RoofPart[] => {
  const [a, b] = STACK, top = 14.2, r = (y: number): number => 1.12 - 0.032 * y, turn = 12, ring = (y: number): P3[] => range(turn).map((i) => { const v = (i * 2 * Math.PI) / turn; return [a + r(y) * Math.cos(v), b + r(y) * Math.sin(v), y]; }), [c, d] = STONE;
  return [
    ...FOOTINGS.map(([x, y]) => slab(x - 0.45, y - 0.45, x + 0.45, y + 0.45, 0, 0.13, '#8d8a83')), ...turned(K, a, b, range(5).map((i): [number, number] => [(i * top) / 4, r((i * top) / 4)]), '#9a6040', turn), hull('#4c4642', ...ring(top - 0.02), ...ring(top + 0.06)),
    ...range(26).map((i) => { const y = 0.8 + i * 0.5, v = i * 0.42, o = r(y) + 0.02, p = (g: number, z: number): P3[] => [o, o - 0.2].map((q): P3 => [a + q * Math.cos(v + g), b + q * Math.sin(v + g), z]); return hull('#b7a58c', ...p(0, y - 0.18), ...p(0, y + 0.18), ...p(0.44, y + 0.32), ...p(0.44, y + 0.68)); }),
    hull('#4d4b48', ...([[0, 0.62, 0.42], [0.9, 0.6, 0.4], [1.8, 0.42, 0.3], [2.35, 0.16, 0.14]] as const).flatMap(([y, p, q], i): P3[] => range(6).map((j): P3 => { const v = j * 1.047 + i * 0.2; return [c + p * Math.cos(v), d + q * Math.sin(v), y]; }))),
  ];
};

export default {
  osm: SCHOOL.osm, name: 'Lord Lansdowne Public School',
  style: 'blank', wall: BRICK, roof: '#8f9290', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(...at(R.wall - 0.2, (DOOR.from + DOOR.to) / 2)), width: 2.4, height: 2.7, shape: 'rect' }],
  roofParts: [...round(), ...folds(), ...crown(), ...gym(), ...wings(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
