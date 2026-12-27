import type { RoofPart } from '../../appearance/profile.ts';
import { ringStones, type Face } from './stonework.ts';
import { FRONT, NORTH, PORCH, WEST, type UV } from './birge-carnegie-library-plan.ts';
import { alongU, alongV, bar, BLACK, circle, course, curve, flat, GRANITE, hull, IRON, LIME, loft, MORTAR, nearOnly, OAK, plan, pointed, range, ring, setOff, stones, upright, WALL, wallFrame, WEATHER, type UV3 } from './birge-carnegie-library-pieces.ts';

type Place = (s: number, t: number) => UV;
const north: Place = (s, t) => [NORTH.along + s, NORTH.wall - t], west: Place = (s, t) => [WEST.wall - t, WEST.along + s];
const FIGURE = '#d3cfc3';

const front = (at: Place, out: number, deep: number, o: { slots: readonly number[]; door: 'wide' | 'small'; behind?: Face }): RoofPart[] => {
  const { half, flat: wide, cant, arch, ledge, wall, top } = PORCH, w = 2.2, spring = 2.05, rise = 1.48;
  const F = wallFrame(at(-wide, out), at(wide, out), at(0, out - 4), -wide, 0.03), back = o.behind ?? wallFrame(at(-arch, out - deep), at(arch, out - deep), at(0, out - deep - 3), -arch);
  const uvy = (s: number, t: number, y: number): UV3 => [...at(s, t), y];
  const slab = (pts: readonly (readonly [number, number])[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(pts.map(([s, t]) => at(s, t))), y: y0, height: y1 - y0, colour });
  const parapet = (G: typeof F, s0: number, s1: number, slots: readonly number[]): RoofPart[] => {
    const ends = [s0, ...slots.flatMap((s) => [s - 0.075, s + 0.075]), s1];
    return [
      bar(G, s0, s1, wall, 10.95, 0.05, LIME, -0.34),
      ...range(slots.length + 1).flatMap((i) => [bar(G, ends[2 * i]!, ends[2 * i + 1]!, 10.9, top - 0.1, 0.05, LIME, -0.34), bar(G, ends[2 * i]! - (i ? 0 : 0.02), ends[2 * i + 1]!, top - 0.12, top, 0.11, WEATHER, -0.4)]),
      ...nearOnly([bar(G, s0 - 0.03, s1 + 0.03, wall - 0.08, wall + 0.06, 0.2, WEATHER), bar(G, s0 - 0.02, s1 + 0.02, wall - 0.18, wall - 0.06, 0.12, WEATHER)]),
      { type: 'scoreLines', dir: 'courses', pitch: 0.42, start: 0.02, width: 0.018, out: 0.004, colour: '#9a9182', faces: [upright(G, s0, s1, 10.2, 11.7, 0.055)] },
    ];
  };
  const cheeks = [-1, 1].flatMap((d): RoofPart[] => {
    const C = wallFrame(at(d * wide, out), at(d * half, out - cant), at(0, out - 2)), L = Math.hypot(half - wide, cant), D = wallFrame(at(d * half, -0.1), at(d * half, out - cant), at(0, 0), -0.1);
    const n = 13, h = (wall - ledge) / n, inner = (i: number): number => (i % 2 ? wide - 0.5 : wide - 0.68);
    return [
      { type: 'crystal', colour: WALL, corners: [0, ledge].flatMap((y) => [[wide - 0.05, out], [half, out], [half, out - cant - 0.05], [wide - 0.05, out - cant]].map(([s, t]) => { const [x, z] = plan([at(d * s!, t!)])[0]!; return [x, y, z] as [number, number, number]; })) },
      { type: 'wallCourse', path: ((run) => (d * (at === north ? 1 : -1) > 0 ? run.reverse() : run))([at(d * (wide - 0.06), out + 0.03), at(d * (half + 0.03), out + 0.03), at(d * (half + 0.03), out - cant - 0.1)].map((p) => plan([p])[0]!)), y: 0, height: ledge, depth: 0.05, colour: WALL, surface: 'rough-stone', mortar: MORTAR, closed: false },
      ...stones(D, 0, out - cant, 0.1, ledge - 0.15), ...stones(D, 0, out - cant, ledge + 0.1, wall - 0.2),
      hull(WEATHER, ...[ledge - 0.12, ledge + 0.06].flatMap((y) => [uvy(d * (wide - 0.62), out + 0.1, y), uvy(d * (half + 0.1), out + 0.1, y), uvy(d * (half + 0.1), out - cant - 0.1, y), uvy(d * (wide - 0.62), out - 0.3, y)])),
      hull(LIME, uvy(d * (wide - 0.45), out + 0.05, ledge + 0.05), uvy(d * (half + 0.03), out + 0.05, ledge + 0.05), uvy(d * (half + 0.03), out - cant, ledge + 0.05), uvy(d * wide, out + 0.03, ledge + 0.62), uvy(d * (half - 0.3), out - 0.35, ledge + 0.62), uvy(d * (wide - 0.3), out - 0.3, ledge + 0.05)),
      bar(C, -0.02, L + 0.02, ledge, wall, 0.05, LIME), bar(F, Math.min(d * (wide - 0.48), d * (wide + 0.02)), Math.max(d * (wide - 0.48), d * (wide + 0.02)), ledge, wall, 0.05, LIME),
      ...nearOnly(range(n).map((i) => bar(F, Math.min(d * inner(i), d * wide), Math.max(d * inner(i), d * wide), ledge + i * h, ledge + (i + 1) * h, 0.055, LIME))),
      bar(C, L / 2 - 0.3, L / 2 + 0.3, ledge + 0.4, 7.95, 0.2, LIME), setOff(C, L / 2, 0.6, 7.95, 0.12, 0.2, 0.35),
      ...nearOnly([
        C.solid([[L / 2 - 0.36, 7.85], [L / 2 + 0.36, 7.85], [L / 2, 8.45]], 0, 0.27, WEATHER), ...ring(C, L / 2, 0.34, 7.45, 0.26, 0.06, 0.18, 0.24, WEATHER, 2), ...[-1, 1].map((e) => bar(C, L / 2 + e * 0.2 - 0.03, L / 2 + e * 0.2 + 0.03, 4.9, 7.45, 0.24, WEATHER)),
        bar(C, L / 2 - 0.3, L / 2 + 0.3, 8.3, 9.25, 0.12, LIME), setOff(C, L / 2, 0.62, 9.25, 0.02, 0.14, 0.3), bar(C, L / 2 - 0.34, L / 2 + 0.34, 9.16, 9.27, 0.2, WEATHER),
        { type: 'scoreLines', dir: 'courses', pitch: 0.46, width: 0.018, out: 0.004, colour: '#9a9182', faces: [upright(C, 0, L, ledge + 0.6, wall - 0.2, 0.055)] } as RoofPart,
      ]),
      ...parapet(C, 0, L, [L / 2]), ...parapet(D, 0, out - cant, []),
    ];
  });
  const pts = curve(0, w + 0.3, spring, rise + 0.15, 6), W = PORCH.clear + 0.05;
  const orders = [[0, 0.17, -0.5, -0.2, LIME], [0.14, 0.2, -0.32, 0.09, LIME], [0.32, 0.12, -0.2, 0.15, LIME], [0.42, 0.11, -0.1, 0.25, WEATHER]] as const;
  const doorway: RoofPart[] = [
    ...pts.slice(1).map((p, i) => F.solid([pts[i]!, p, [p[0], W], [pts[i]![0], W]], -0.45, 0, WALL)),
    ...orders.flatMap(([g, deep, t0, t1, colour]) => [...ring(F, 0, w + 2 * g, spring, rise + g, deep, t0, t1, colour, 6), ...(colour === WEATHER ? [] : [-1, 1].map((d) => { const a = d * (w / 2 + g), b = d * (w / 2 + g + deep); return bar(F, Math.min(a, b), Math.max(a, b), 0, spring, t1, colour, t0); }))]),
    ...nearOnly([-1, 1].flatMap((d) => [F.solid([[d * (w / 2 + 0.48) - 0.13, spring + 0.06], [d * (w / 2 + 0.48) + 0.13, spring + 0.06], [d * (w / 2 + 0.48) + 0.08, spring - 0.26], [d * (w / 2 + 0.48) - 0.08, spring - 0.26]], -0.05, 0.3, WEATHER)])),
    slab([[-arch, out - deep], [arch, out - deep], [arch, out], [-arch, out]], 0, 0.48, GRANITE), slab([[-1.42, out + 0.01], [1.42, out + 0.01], [1.42, out + 0.4], [-1.42, out + 0.4]], 0, 0.32, GRANITE), slab([[-1.42, out + 0.4], [1.42, out + 0.4], [1.42, out + 0.8], [-1.42, out + 0.8]], 0, 0.16, GRANITE),
  ];
  const leaf = (s: number, dw: number, y0: number, h: number, colour: string, double: boolean): RoofPart[] => {
    const r = dw * 0.16, sp = y0 + h - r, k = 6;
    const head = range(k + 1).map((i): [number, number] => { const q = (Math.PI * i) / k; return [s - (dw / 2) * Math.cos(q), sp + r * Math.sin(q)]; });
    const n = double ? 8 : 4;
    return [
      back.solid([...head, [s + dw / 2, y0], [s - dw / 2, y0]], -0.05, 0.05, colour),
      ...nearOnly([
        ...ringStones(back, s, dw, sp, LIME, { deep: 0.2, out: 0.14, k: 6, rise: r }), ...[-1, 1].map((d) => bar(back, s + d * (dw / 2 + 0.1) - 0.1, s + d * (dw / 2 + 0.1) + 0.1, y0, sp, 0.14, LIME)),
        ...range(n - 1).map((i) => { const c = s - dw / 2 + ((i + 1) * dw) / n; return bar(back, c - 0.02, c + 0.02, y0 + 0.2, sp - 0.02, 0.075, colour); }), ...[y0 + 0.05, y0 + 1.02, sp - 0.16].map((y) => bar(back, s - dw / 2 + 0.05, s + dw / 2 - 0.05, y, y + 0.14, 0.07, colour)),
        ...(double ? [bar(back, s - 0.015, s + 0.015, y0, y0 + h - 0.05, 0.085, IRON), bar(back, s - 0.1, s - 0.03, y0 + 0.75, y0 + 1.35, 0.1, '#a9a59b')] : [bar(back, s + dw * 0.32, s + dw * 0.4, y0 + 0.95, y0 + 1.1, 0.12, IRON)]),
      ]),
    ];
  };
  const [lx, ly, lz] = F.at3(0, -deep * 0.55, 3.28);
  return [
    ...cheeks, ...parapet(F, -wide, wide, o.slots), ...doorway, ...pointed(F, 0, 5.25, 1.96, 3.72, 3, { rise: 1.25 }),
    ...(o.door === 'wide' ? leaf(0, 1.86, 0.48, 2.5, BLACK, true) : leaf(-0.38, 1.0, 0.48, 2.3, OAK, false)),
    { ...loft(circle([lx, lz], 0.13, 6), ly - 0.36, circle([lx, lz], 0.13, 6), ly, IRON), glass: '#c9b98f', bands: range(6).map((i) => { const q = ((i + 0.5) * Math.PI) / 3, c = 0.1126; return { from: [lx + c * Math.cos(q), ly - 0.33, lz + c * Math.sin(q)], to: [lx + c * Math.cos(q), ly - 0.03, lz + c * Math.sin(q)], width: 0.1 }; }) } as RoofPart,
    ...stones(F, -2.9, -1.75, 0.1, 3.6), ...stones(F, 1.75, 2.9, 0.1, 3.6), ...stones(F, -1.6, 1.6, 4.1, 10, [[-1.4, 1.4, 4.9, 9.8]]),
    ...(o.door === 'small' ? [course(back, 0.35, arch, 0.48, 3.6, 0.02, 0.02)] : []),
  ];
};
export const northPorch = (): RoofPart[] => {
  const F = alongU(NORTH.wall - NORTH.out, NORTH.along - 2.3, NORTH.along + 2.3, 'n');
  return [
    ...front(north, NORTH.out, NORTH.deep, { slots: [-1.55, -0.52, 0.52, 1.55], door: 'wide', behind: wallFrame([FRONT.u0, FRONT.v], [FRONT.u1, FRONT.v], [0, 0], FRONT.u0 - NORTH.along) }),
    ...nearOnly([bar(F, NORTH.along - 2.35, NORTH.along - 1.83, 1.62, 1.92, 0.04, '#7a7466'), ...[[-2.24, 1.7, -2.1, 1.84], [-2.05, 1.7, -1.93, 1.84]].map(([a, b, c, d]) => bar(F, NORTH.along + a!, NORTH.along + c!, b!, d!, 0.055, '#4d483f'))]),
  ];
};

export const westPorch = (): RoofPart[] => {
  const out = WEST.out, F = alongV(WEST.wall - out, WEST.along - 2.3, WEST.along + 2.3, 'w'), c = WEST.along;
  const ring8 = (t: number, r: number): [number, number][] => circle(flat(F, c, t), r, 8, Math.PI / 8 - (16.6 * Math.PI) / 180) as [number, number][];
  const at = (t: number, s = 0): [number, number] => flat(F, c + s, t) as [number, number];
  return [
    ...front(west, WEST.out, WEST.deep, { slots: [-1.05, 1.05], door: 'small' }),
    loft([at(0.02, -0.05), at(0.02, 0.05), at(0.1)], 9.0, ring8(0.1, 0.34), 9.28, WEATHER), loft(ring8(0.1, 0.36), 9.28, ring8(0.14, 0.62), 9.62, LIME), loft(ring8(0.14, 0.64), 9.62, ring8(0.14, 0.64), 9.98, LIME), loft(ring8(0.14, 0.68), 9.98, ring8(0.14, 0.6), 10.12, WEATHER),
    bar(F, c - 0.62, c + 0.62, 10.05, 12.3, 0.08, LIME, -0.3), ...[-1, 1].map((d) => bar(F, c + d * 0.62 - 0.11, c + d * 0.62 + 0.11, 10.0, 12.2, 0.26, LIME, -0.3)),
    bar(F, c - 0.5, c + 0.5, 11.25, 12.15, 0.095, '#5b554b', 0),
    loft(ring8(0.1, 0.72), 12.1, ring8(0.1, 0.72), 12.72, LIME), loft(ring8(0.02, 0.62), 12.72, ring8(0.02, 0.62), 13.2, LIME), loft(ring8(0.02, 0.7), 13.14, ring8(0.02, 0.66), 13.28, WEATHER),
    ...nearOnly([
      ...range(3).flatMap((i) => { const G = [-0.45, 0, 0.45][i]!; return [...ring(F, c + G, 0.3, 11.86, 0.24, 0.08, 0.3, 0.78 - Math.abs(G) * 0.5, LIME, 2), F.solid([[c + G - 0.2, 12.12], [c + G + 0.2, 12.12], [c + G, 12.62]], 0.4, 0.86 - Math.abs(G) * 0.5, LIME)]; }),
      ...range(8).map((i) => { const p = ring8(0.02, 0.62)[i]!, q = ring8(0.02, 0.62)[(i + 1) % 8]!, m: [number, number] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return loft(circle(m, 0.13, 4), 13.26, circle(m, 0.13, 4), 13.5, LIME); }),
      ...ring8(0.1, 0.72).map((p) => loft(circle(p, 0.05, 4), 12.0, circle(p, 0.05, 4), 12.9, WEATHER)), ...range(8).map((i) => loft(circle(ring8(0.14, 0.63)[i]!, 0.06, 4), 9.6, circle(ring8(0.14, 0.63)[i]!, 0.06, 4), 10.0, WEATHER)),
    ]),
    loft(circle(at(0.26), 0.42, 9), 10.1, circle(at(0.25), 0.28, 9), 11.05, FIGURE), loft(circle(at(0.25), 0.28, 9), 11.05, circle(at(0.24), 0.32, 9), 11.4, FIGURE), loft(circle(at(0.24), 0.32, 9), 11.4, circle(at(0.24), 0.12, 9), 11.6, FIGURE),
    loft(circle(at(0.27), 0.115, 8), 11.55, circle(at(0.27), 0.125, 8), 11.78, FIGURE), loft(circle(at(0.27), 0.12, 8), 11.78, circle(at(0.27), 0.14, 8), 11.9, FIGURE),
    ...nearOnly([
      ...[-1, 1].flatMap((d) => [loft(circle(at(0.24, d * 0.31), 0.1, 6), 11.02, circle(at(0.24, d * 0.28), 0.1, 6), 11.44, FIGURE), loft([...circle(at(0.26, d * 0.27), 0.08, 6), ...circle(at(0.5, d * 0.14), 0.07, 6)], 10.98, [...circle(at(0.26, d * 0.27), 0.08, 6), ...circle(at(0.5, d * 0.14), 0.07, 6)], 11.12, FIGURE)]),
      loft(circle(at(0.52, 0.16), 0.022, 5), 10.5, circle(at(0.52, 0.2), 0.022, 5), 11.75, FIGURE), ...range(7).map((i) => { const q = (i * Math.PI) / 6 + Math.PI / 6, s = Math.cos(q) * 0.3; return loft(circle(at(0.26 + Math.abs(Math.sin(q)) * 0.36, s * 1.2), 0.05, 4), 10.12, circle(at(0.25 + Math.abs(Math.sin(q)) * 0.23, s * 0.85), 0.03, 4), 11.05, i % 2 ? '#aaa595' : '#bdb8a9'); }),
    ]),
  ];
};
