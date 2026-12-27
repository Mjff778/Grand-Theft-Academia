import type { RoofPart } from '../../appearance/profile.ts';
import { convexHull, type CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { Facet } from '../../appearance/parts/facet-lines.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, K, pt, uv } from './royal-ontario-museum-plan.ts';
import { face as wallFace } from './stonework.ts';

const METAL = '#c6cacc';
const SEAM = '#7b8186';
const FRAME = '#24272a';
const GLASS = '#4d6877';
const PITCH = 0.42, SEAM_W = 0.07;

type P = readonly [u: number, v: number, h: number];
type V = readonly [number, number, number];
const { A, B, C, D, E } = K;
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const go = (p: V, d: V, t: number): CrystalPoint => [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t];
const at = (p: P): CrystalPoint => pt(...p);
const way = (d: P): V => sub(at(d), at([0, 0, 0]));

interface Plane { n: V; d: number }
const drop = (p: V, { n, d }: Plane): CrystalPoint => go(p, n, d - dot(n, p));

type Slot = readonly [from: P, to: P, width: number];
interface Slots { on: readonly [P, P, P]; list: readonly Slot[] }
interface Strips { on: readonly [P, P, P]; along: P }
function prism(corners: readonly P[], strips: readonly Strips[], cuts: readonly Slots[] = []): { parts: RoofPart[]; plane(on: readonly [P, P, P]): Plane } {
  const points = corners.map(at), hull = convexHull(points);
  const faceOf = (on: readonly [P, P, P]) => {
    const [p, q, r] = on.map(at) as [CrystalPoint, CrystalPoint, CrystalPoint], n = unit(cross(sub(q, p), sub(r, p)));
    const near = hull.map((f) => ({ f, off: Math.abs(1 - Math.abs(dot(f.normal, n))) * 40 + Math.abs(dot(f.normal, p) - f.offset) }));
    return near.reduce((x, y) => (y.off < x.off ? y : x)).f;
  };
  const plane = (on: readonly [P, P, P]): Plane => { const f = faceOf(on); return { n: f.normal, d: f.offset }; };
  const all = cuts.flatMap(({ on, list }) => list.map(([p, q, w]) => {
    const face = plane(on), a = drop(at(p), face), b = drop(at(q), face), along = unit(sub(b, a)), side = cross(face.n, along), e = Math.min(0.17, w * 0.17);
    const ring = (h: number, k: number): CrystalPoint[] => [go(go(a, side, -h), along, k), go(go(b, side, -h), along, -k), go(go(b, side, h), along, -k), go(go(a, side, h), along, k)];
    return { w, ring, along: [...along] as CrystalPoint, side: [...side] as CrystalPoint, band: { from: go(a, along, 0.5), to: go(b, along, -0.5), width: w - 2 * e } };
  }));
  return {
    plane,
    parts: [
      { type: 'crystal', colour: METAL, corners: points, ...(all.length ? { glass: GLASS, bands: all.map((s) => s.band) } : {}) },
      { type: 'facetLines', faces: strips.flatMap(({ on, along }) => { const main = faceOf(on); return hull.filter((f) => dot(f.normal, main.normal) > 0.985).map((f): Facet => ({ ring: f.corners, along: [...way(along)] as CrystalPoint })); }), pitch: PITCH, width: SEAM_W, colour: SEAM },
      ...[...new Set(all.map((s) => s.w))].map((w): RoofPart => ({ type: 'facetLines', faces: all.filter((s) => s.w === w).map((s): Facet => ({ ring: s.ring(w / 2 + 0.01, 0), along: s.along })), pitch: 99, width: w, out: 0.035, colour: FRAME })),
      ...(all.length ? [{ type: 'facetLines' as const, faces: all.map((s): Facet => ({ ring: s.ring(s.w / 2, 0), along: s.side })), pitch: 2.1, width: 0.1, out: 0.09, colour: FRAME }] : []),
    ],
  };
}

function sheet(plane: Plane, corners: readonly P[], bars: readonly (readonly [along: P, pitch: number])[], o: { out?: number; lights?: number; edge?: number } = {}): RoofPart[] {
  const { out = 0.05, lights = 4.2, edge = 0.24 } = o, ring = corners.map((p) => drop(at(p), plane)), mid = ring.reduce((s, p) => go(s, p, 1 / ring.length), [0, 0, 0] as CrystalPoint);
  const turn = ring.reduce((s, p, i) => s + dot(plane.n, cross(sub(p, mid), sub(ring[(i + 1) % ring.length]!, mid))), 0), loop = turn > 0 ? ring : [...ring].reverse();
  const front = loop.map((p) => go(p, plane.n, out)), dir = unit(way(bars[0]![0])), along = unit(sub(dir, go([0, 0, 0], plane.n, dot(dir, plane.n)))), side = cross(plane.n, along);
  const reach = (d: V): [number, number] => { const all = front.map((p) => dot(d, sub(p, mid))); return [Math.min(...all), Math.max(...all)]; };
  const [s0, s1] = reach(side), [l0, l1] = reach(along), n = Math.max(1, Math.round((s1 - s0) / lights)), w = (s1 - s0) / n, face = go(mid, plane.n, out);
  return [
    { type: 'crystal', colour: FRAME, glass: GLASS, corners: [...loop.map((p) => go(p, plane.n, -0.1)), ...front],
      bands: Array.from({ length: n }, (_, i) => { const c = go(face, side, s0 + (i + 0.5) * w); return { from: go(c, along, l0), to: go(c, along, l1), width: w }; }) },
    ...bars.map(([d, pitch]): RoofPart => ({ type: 'facetLines', faces: [{ ring: front, along: [...way(d)] as CrystalPoint }], pitch, width: 0.12, out: 0.08, colour: FRAME })),
    ...nearOnly(loop.map((p, i): RoofPart => {
      const q = loop[(i + 1) % loop.length]!, inward = unit(cross(plane.n, sub(q, p)));
      return { type: 'crystal', colour: FRAME, corners: [p, q].flatMap((c) => [0, edge].flatMap((k) => [-0.05, out + 0.16].map((t) => go(go(c, inward, k), plane.n, t)))) };
    })),
  ];
}
const panel = (plane: Plane, corners: readonly P[], out = 0.1): RoofPart =>
  ({ type: 'crystal', colour: FRAME, corners: corners.map((p) => drop(at(p), plane)).flatMap((p) => [go(p, plane.n, -0.1), go(p, plane.n, out)]) });

const down = (p: P): P => [p[0], p[1], -0.6];
const a = prism([A.tip, A.back, A.low, A.heel, A.foot, A.shoulder, A.south, A.west, A.valley, A.fold, A.door, down(A.south), down(A.west)], [
  { on: [A.tip, A.low, A.south], along: [-0.356, -0.823, 0.444] }, { on: [A.tip, A.valley, A.west], along: [0.17, -0.975, -0.146] },
  { on: [A.tip, A.low, A.fold], along: [-0.677, 0.499, -0.541] }, { on: [A.tip, A.valley, A.fold], along: [-0.03, 0.49, -0.87] },
  { on: [A.low, A.heel, A.shoulder], along: [0.2, -0.3, 0.93] }, { on: [A.back, A.south, A.west], along: [0, 0, 1] },
], [
  { on: [A.tip, A.low, A.south], list: [
    [[16.3, -51.2, 33.1], [27.3, -64.7, 18.5], 0.75], [[16.4, -56.2, 32.9], [31.4, -74.9, 12.9], 0.85], [[17.5, -62.9, 31.3], [26.4, -74.6, 19.5], 0.75], [[21.9, -73.4, 25.4], [24.1, -76.4, 22.4], 0.75],
    [[17.6, -42.1, 31.7], [19.8, -85.2, 27.9], 1.05], [[27.8, -55.4, 18.1], [16.6, -76.4, 32.1], 1.8], [[35.4, -67.8, 7.9], [17.6, -82, 30.7], 1.15], [[30.2, -67.6, 14.7], [32.3, -69.8, 12], 0.7],
  ] },
  { on: [A.tip, A.valley, A.west], list: [[[11.9, -74.5, 26.4], [13.6, -81.4, 25.9], 1.1]] },
  { on: [A.tip, A.valley, A.fold], list: [[[10.3, -78.4, 23.9], [10, -70, 9.3], 0.8], [[10, -67.9, 5.7], [10.1, -65.2, 0.8], 0.8], [[17.7, -73.5, 8.5], [15.6, -71.1, 6.4], 0.6]] },
]);
const aEast = a.plane([A.tip, A.low, A.south]), aWest = a.plane([A.tip, A.valley, A.west]), aStreet = a.plane([A.tip, A.low, A.fold]), aDoor = a.plane([A.tip, A.valley, A.fold]);
const LEAD: P = [-0.36, -0.82, 0.44], CROSS: P = [0.6, 0.2, -0.77];
const prow = (): RoofPart[] => [
  ...a.parts,
  ...sheet(aEast, [[32.9, -69.9, 11.2], [29.8, -72.6, 15.1], [33.4, -76.6, 10.3], [36, -74.6, 7]], [[LEAD, 2.1], [CROSS, 2.1]]),
  ...sheet(aEast, [[26.5, -74.5, 19.4], [24.2, -76.8, 22.3], [27.4, -80.9, 18], [30.1, -78.2, 14.6]], [[LEAD, 2.1], [CROSS, 2.1]]),
  panel(aStreet, [[18.7, -85.7, 29.2], [19.9, -84.2, 26.2], [27.6, -80.9, 16.9], [28, -82, 18.6]], 0.2),
  ...sheet(aStreet, [[19.9, -84.2, 26.2], [17.05, -68.9, 1.1], [26.3, -74, 5.5], [27.6, -80.9, 16.9]], [[[-0.62, 0.4, -0.67], 1.75], [[-0.8, -0.15, 0.58], 2.6]], { out: 0.08, lights: 5 }),
  ...sheet(aStreet, [[30.4, -76.8, 8.4], [32.9, -75.2, 4.4], [27.6, -70.8, -0.6], [22.9, -69.5, -0.6]], [[[-0.62, 0.4, -0.67], 1.75], [[-0.8, -0.15, 0.58], 2.3]], { out: 0.08 }),
  panel(aStreet, [A.heel, [32.9, -75.2, 4.4], [27.6, -70.8, -0.6], A.foot], 0.16),
  ...sheet(aDoor, [[5.4, -68.9, 11.6], [6.4, -67.1, 7.6], [13, -68.6, 4.3], [15.6, -71.1, 6.4]], [[[-0.1, 0.45, -0.88], 1.3]], { out: 0.12 }),
];

const bFace: Strips['on'] = [B.tip, B.west, B.foot], bDoor: Strips['on'] = [B.tip, B.east, B.foot], bTop: Strips['on'] = [B.tip, B.back, B.west];
const bStrips: Strips[] = [{ on: bFace, along: [0.735, -0.147, -0.662] }, { on: bTop, along: [-0.685, -0.712, -0.153] }];
const b1 = prism([B.tip, B.foot, B.heel, B.knee, B.east, A.door, [0, -62, -0.6], [0, -60, 22]], [bStrips[0]!, { on: bDoor, along: [-0.392, -0.74, -0.547] }], [
  { on: bFace, list: [[[-3.5, -74.8, 23], [3.6, -69.3, -0.4], 0.8], [[-16, -65.8, 18.5], [-6.6, -67.1, 8.5], 0.85], [[2.7, -75, 15], [-7.4, -66, 7.2], 1.5]] },
  { on: bDoor, list: [[[3.7, -71, 9], [7, -63.6, 0], 1]] },
]);
const b2 = prism([B.tip, B.knee, B.hip, B.low, B.west, B.east, B.back, [0, -60, 6]], bStrips, [
  { on: bFace, list: [[[-3.5, -74.8, 23], [3.6, -69.3, -0.4], 0.8], [[-16, -65.8, 18.5], [-6.6, -67.1, 8.5], 0.85], [[2.7, -75, 15], [-7.4, -66, 7.2], 1.5]] },
  { on: bTop, list: [[[-7.9, -56.5, 20.3], [-13, -66.6, 19.6], 0.6], [[4.8, -66, 24.7], [-16.4, -64, 18.4], 0.6]] },
]);
const bNorth = b1.plane(bFace), bEast = b1.plane(bDoor), bRoof = b2.plane(bTop);
const glazing: Plane = (() => { const [p, q, r] = [B.heel, C.inner, [-16, -62.65, 10.1] as P].map(at) as [CrystalPoint, CrystalPoint, CrystalPoint]; const n = unit(cross(sub(q, p), sub(r, p))), s = dot(n, way([0, -1, 0])) > 0 ? 1 : -1; return { n: [n[0] * s, n[1] * s, n[2] * s], d: dot(n, p) * s }; })();
const entrance = (): RoofPart[] => [
  ...b1.parts, ...b2.parts,
  ...sheet(bEast, [[1.3, -76.8, 20], [1.7, -75.3, 12.7], [3.5, -71.2, 8.6], [4.5, -69.5, 11.7]], [[[-0.392, -0.74, -0.547], 1.5], [[0.35, 0.72, -0.6], 3.4]]),
  ...sheet(glazing, [B.heel, B.knee, B.hip, B.low, [-16, -62.65, 10.1], C.inner], [[[0.8, -0.35, -0.5], 1.9], [[0.55, -0.35, 0.75], 2.6]], { lights: 3.4 }),
];

const cNorth: Strips['on'] = [C.top, C.west, C.foot], cTop: Strips['on'] = [C.top, C.back, C.south], cWest: Strips['on'] = [C.top, C.west, C.join], cUnder: Strips['on'] = [C.west, C.foot, C.under];
const c = prism([C.top, C.west, C.foot, C.inner, C.back, C.south, C.east, C.eastLow, C.under, C.heel, C.join, down(C.eastLow), down(C.south), down(C.join)], [
  { on: cNorth, along: [-0.763, -0.339, -0.55] }, { on: cTop, along: [-0.556, -0.819, 0.14] }, { on: cWest, along: [-0.55, -0.35, -0.75] }, { on: cUnder, along: [0.45, 0.35, -0.82] },
], [
  { on: cNorth, list: [
    [[-17.8, -55.9, 30.1], [-17.8, -59.1, 21.2], 1], [[-18, -63, 10.4], [-17.8, -65.4, 3.5], 1], [[-28.7, -59.3, 26.6], [-28.8, -64.9, 10.9], 1], [[-31.1, -59.2, 28.1], [-31.4, -64.6, 13], 1], [[-31.4, -67.5, 4.6], [-31.3, -69.5, -0.6], 1],
    [[-34.4, -61, 24.6], [-34.5, -70, -0.4], 1], [[-37.6, -63, 20.8], [-37.7, -66.1, 12], 1], [[-35.9, -61.9, 22.8], [-25.8, -62.2, 16.5], 1.05], [[-27.6, -63, 15.4], [-30.9, -64.8, 12.2], 0.9], [[-31.8, -65.3, 11.2], [-38.4, -69.1, 4], 1.05],
    [[-35.8, -65.5, 12.8], [-38.6, -66.6, 11.2], 0.75], [[-36.4, -66.1, 11.4], [-39.5, -67.4, 9.5], 0.75], [[-36.6, -66.5, 10.4], [-38.9, -67.5, 8.9], 0.7], [[-36.4, -66.8, 9.4], [-39.1, -67.9, 7.8], 0.75], [[-35.7, -66.9, 8.7], [-36.9, -67.4, 8], 0.65], [[-34.8, -66.6, 9.5], [-35.6, -66.8, 8.9], 0.65],
  ] },
  { on: cTop, list: [[[-10.2, -26.6, 30.8], [-0.9, -41.3, 24.2], 0.6], [[-12.8, -32.4, 31.1], [-13.9, -55.8, 28.2], 0.8]] },
  { on: cWest, list: [[[-45, -64.4, 12], [-39.6, -60.6, 16], 1.7], [[-33.9, -57.6, 22], [-25.6, -52.4, 30], 1.5]] },
  { on: cUnder, list: [[[-44.4, -61.5, 10], [-34.6, -61, 0.3], 1.3]] },
]);
const northern = c.plane(cNorth), STRIP: P = [-0.763, -0.339, -0.55];
const west = (): RoofPart[] => [
  ...c.parts,
  ...sheet(northern, [[-31.55, -64.7, 12.7], [-31.45, -67.5, 4.8], [-23.7, -68.1, -0.6], [-10.9, -65.7, -0.6]], [[STRIP, 1.6], [[0.62, -0.33, -0.7], 2.7]], { out: 0.08 }),
  ...sheet(northern, [[-9.9, -55.9, 26], [-26, -62.5, 16], [-16.1, -62.7, 10.1], [-6, -58, 22]], [[STRIP, 1.6], [[0.62, -0.33, -0.7], 2.7]], { out: 0.08 }),
];

const dTop: Strips['on'] = [D.south, D.east, D.north], dWest: Strips['on'] = [D.south, D.tip, D.low], dUnder: Strips['on'] = [D.tip, D.chin, D.beard];
const sunk = (p: P, h: number): P => [p[0], p[1], h];
const d = prism([D.south, D.tip, D.chin, D.east, D.eastLow, D.north, D.low, D.beard, sunk(D.east, 19), sunk(D.eastLow, 19), sunk(D.south, 19)], [
  { on: dTop, along: [-0.75, 0.66, 0.2] }, { on: dWest, along: [-0.5, 0.45, -0.74] }, { on: dUnder, along: [0.55, -0.2, 0.81] }, { on: [D.south, D.tip, D.beard], along: [0.55, 0.1, 0.83] }, { on: [D.south, D.east, sunk(D.east, 19)], along: [0, 0, 1] }, { on: [D.east, D.eastLow, sunk(D.east, 19)], along: [0, 0, 1] },
], [
  { on: dWest, list: [[[-53, 6.4, 25], [-45.6, -5.4, 26], 2.2], [[-41, -12.5, 24], [-36.4, -19.6, 26], 0.8]] },
]);
const e = prism([E.south, E.east, E.north, E.west, ...[E.south, E.east, E.north, E.west].map((p) => sunk(p, 16))], [
  { on: [E.south, E.east, E.west], along: [0.35, -0.9, -0.25] }, { on: [E.south, E.east, sunk(E.east, 16)], along: [0, 0, 1] }, { on: [E.south, E.west, sunk(E.west, 16)], along: [0, 0, 1] }, { on: [E.west, E.north, sunk(E.north, 16)], along: [0, 0, 1] }, { on: [E.north, E.east, sunk(E.east, 16)], along: [0, 0, 1] },
], [
  { on: [E.south, E.west, sunk(E.west, 16)], list: [[[17.4, -17.6, 29.6], [20.6, -13.2, 29], 1.1], [[10.4, -28, 26], [13.6, -23.2, 25.4], 1.1]] },
]);
const upper = (): RoofPart[] => [
  ...d.parts, ...e.parts,
];

export const ENTRANCE = { left: [6.45, -64.9], right: [3.15, -71.5] } as const;
const flat = ([u, v]: readonly [number, number]): readonly [number, number] => { const p = pt(u, v, 0); return [p[0], p[2]]; };
const doorways = (): RoofPart[] => {
  const F = wallFace(flat(ENTRANCE.left), flat(ENTRANCE.right), uv(0, -64)), l = F.length;
  const G = wallFace(flat([-20.6, -69.05]), flat([-18.7, -68.7]), uv(-19, -60)), g = G.length;
  return [
    bar(F, -0.1, l + 0.1, 0, 3.05, 0.22, FRAME, -0.6),
    { type: 'stripWindows', windows: [{ left: F.at(0.35, 0.24), right: F.at(l - 0.35, 0.24), y: 0.05, height: 2.4, lights: [1, 1, 1, 1] }], glass: '#56604f', colour: '#8d9396', bar: 0.08 },
    bar(F, -0.25, l + 0.25, 2.55, 3.1, 1.15, FRAME),
    ...nearOnly([...lettering(F, 0.5, 2.7, 0.26, 'ROM', '#e9ecec', { t: 1.13, deep: 0.07, bold: 0.24 }), ...lettering(F, 2.1, 2.76, 0.17, 'MAIN ENTRANCE ENTREE PRINCIPALE', '#e9ecec', { t: 1.13, deep: 0.07, bold: 0.22 })]),
    bar(G, -0.3, g + 0.3, 2.45, 2.95, 0.25, FRAME, -2.2), bar(G, -0.3, 0, 0, 2.5, 0.25, FRAME, -2.2), bar(G, g, g + 0.3, 0, 2.5, 0.25, FRAME, -2.2), bar(G, 0, g, 0, 2.45, -0.75, '#17191b', -2.2),
    { type: 'stripWindows', windows: [{ left: G.at(0.1, -0.72), right: G.at(g - 0.1, -0.72), y: 0.05, height: 2.3, lights: [1, 1] }], glass: '#3c474b', colour: '#6c7276' },
    ...nearOnly(lettering(G, 0.3, 2.64, 0.13, 'MUSEUM STORE', '#e9ecec', { t: 0.23, deep: 0.07, bold: 0.22 })),
  ];
};

export const crystalParts = (): RoofPart[] => [...prow(), ...entrance(), ...west(), ...upper(), ...doorways()];
