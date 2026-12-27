import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, pt, range, rect, SW, uv, wall, WEST, type UV, type Wall } from './royal-ontario-museum-plan.ts';
import { archOutline, face, ringStones, shaft, squareWindow, type Face } from './stonework.ts';

export const BRICK = '#988770';
const BRICK_DARK = '#776855';
const MORTAR = '#887a66';
const TERRACOTTA = '#cbc0ab';
const SAND = '#9a8c78', SAND_JOINT = '#87765f';
const IRON = '#2b3033', GLASS = '#46545c';
const OUT = 0.08;

const brick = (path: LocalXZ[], y0: number, y1: number, depth = 0.2): RoofPart => ({ type: 'wallCourse', path, y: y0, height: +(y1 - y0).toFixed(3), depth, surface: 'brick', mortar: MORTAR, colour: BRICK });
const sheet = (F: Face, s0: number, s1: number, y0: number, y1: number, out = OUT): RoofPart => brick([F.at(s0, out), F.at(s1, out)], y0, y1, out + 0.12);
const rock = (path: LocalXZ[], y0: number, y1: number, depth = 0.4): RoofPart => ({ type: 'wallCourse', path, y: y0, height: +(y1 - y0).toFixed(3), depth, surface: 'rough-stone', mortar: SAND_JOINT, colour: SAND });
const diamond = (F: Face, s: number, y: number, r: number, h: number, out: number, colour = TERRACOTTA): RoofPart => F.solid([[s, y - h], [s + r, y], [s, y + h], [s - r, y]], 0, out, colour);

const Y = { string: 2.55, sill: 3.15, spring: 11.35, corbel: 14.55, arcade: 15.35, top: 18.55, diamonds: 19.3, teeth: 20.35, cornice: 21.3 } as const;
function crown(F: Face, s0: number, s1: number, o: { arcade?: boolean; hood?: number } = {}): RoofPart[] {
  const { arcade = true, hood = 0 } = o, n = Math.max(2, Math.round((s1 - s0) / 1.6)), g = (s1 - s0) / n, m = Math.round((s1 - s0) / 0.78), k = (s1 - s0) / m;
  return [
    bar(F, s0, s1, Y.cornice + 0.62, WEST.top + 0.12, OUT + 0.42, TERRACOTTA, -0.4), bar(F, s0, s1, Y.cornice, Y.cornice + 0.66, OUT + 0.26, TERRACOTTA, -0.4),
    ...nearOnly([
      bar(F, s0, s1, Y.corbel + 0.42, Y.arcade, OUT + 0.2, TERRACOTTA), bar(F, s0, s1, Y.corbel, Y.corbel + 0.42, OUT + 0.1, BRICK_DARK), ...range(m).map((i) => bar(F, s0 + (i + 0.25) * k, s0 + (i + 0.75) * k, Y.corbel + 0.08, Y.corbel + 0.42, OUT + 0.17, BRICK)),
      bar(F, s0, s1, Y.top, Y.top + 0.18, OUT + 0.12, TERRACOTTA), bar(F, s0, s1, Y.top + 0.18, Y.top + 0.32, OUT + 0.17, BRICK_DARK),
      ...(arcade ? range(n).flatMap((i) => {
        const s = s0 + (i + 0.5) * g, w = g - 0.36, gabled = i % 4 === hood;
        return [
          F.solid(archOutline(s, Y.arcade, w, 17.45, w / 2, 6), 0, OUT + 0.012, BRICK_DARK), ...ringStones(F, s, w, 17.45, gabled ? TERRACOTTA : BRICK, { deep: 0.2, out: OUT + 0.13, k: 6, t0: 0 }), bar(F, s - w / 2, s + w / 2, 17.28, 17.45, OUT + 0.06, TERRACOTTA),
          ...(gabled ? [F.solid([[s - g * 0.5, 17.9], [s + g * 0.5, 17.9], [s + g * 0.5, 18.05], [s, 18.52], [s - g * 0.5, 18.05]], 0, OUT + 0.22, TERRACOTTA), ...[-1, 1].map((d) => bar(F, s + d * g * 0.5 - 0.17, s + d * g * 0.5 + 0.17, Y.arcade, 17.9, OUT + 0.14, TERRACOTTA))] : []),
        ];
      }) : []),
      ...(arcade ? range(n + 1).flatMap((i) => shaft(F, Math.min(s1 - 0.1, Math.max(s0 + 0.1, s0 + i * g)), Y.arcade, 17.42, 0.085, OUT + 0.22, TERRACOTTA)) : []),
      ...range(m).flatMap((i) => [diamond(F, s0 + (i + 0.5) * k, Y.diamonds, 0.24, 0.25, OUT + 0.05), F.solid(archOutline(s0 + (i + 0.5) * k, Y.teeth, 0.36, Y.teeth + 0.45, 0.18, 4), 0, OUT + 0.02, IRON), ...ringStones(F, s0 + (i + 0.5) * k, 0.36, Y.teeth + 0.45, TERRACOTTA, { deep: 0.12, out: OUT + 0.15, k: 4, t0: 0 })]),
      ...range(m + 1).flatMap((i) => [bar(F, Math.max(s0, s0 + i * k - 0.1), Math.min(s1, s0 + i * k + 0.1), Y.diamonds + 0.42, Y.teeth + 0.4, OUT + 0.15, BRICK_DARK)]),
      bar(F, s0, s1, Y.teeth + 0.8, Y.cornice, OUT + 0.2, BRICK), ...range(m).map((i) => diamond(F, s0 + (i + 0.5) * k, Y.cornice + 0.33, 0.2, 0.2, OUT + 0.32, '#b9ab91')),
    ]),
  ];
}
function great(F: Face, s: number): RoofPart[] {
  const w = 3.4, spring = Y.spring, r = w / 2;
  return [
    { ...F.solid(archOutline(s, Y.sill, w, spring, r, 12), -0.05, OUT + 0.03, IRON), glass: GLASS, bands: [-1, 0, 1].map((d) => ({ from: F.at3(s + (d * w) / 3, OUT + 0.03, Y.sill + 0.08), to: F.at3(s + (d * w) / 3, OUT + 0.03, spring + r), width: w / 3 })) },
    ...ringStones(F, s, w + 1.1, spring, BRICK, { deep: 0.38, out: OUT + 0.34, k: 12, t0: 0 }), ...[-1, 1].map((d) => bar(F, s + d * (r + 0.74) - 0.19, s + d * (r + 0.74) + 0.19, Y.sill, spring + 0.02, OUT + 0.34, BRICK, 0)),
    ...nearOnly([
      ...ringStones(F, s, w + 0.02, spring, BRICK_DARK, { deep: 0.27, out: OUT + 0.14, k: 12, t0: 0 }), ...ringStones(F, s, w + 0.56, spring, BRICK, { deep: 0.27, out: OUT + 0.24, k: 12, t0: 0 }), ...ringStones(F, s, w + 1.86, spring, BRICK_DARK, { deep: 0.16, out: OUT + 0.4, k: 14, t0: 0 }),
      ...[-1, 1].flatMap((d) => [bar(F, s + d * (r + 0.145) - 0.135, s + d * (r + 0.145) + 0.135, Y.sill, spring + 0.02, OUT + 0.14, BRICK_DARK, 0), bar(F, s + d * (r + 0.415) - 0.135, s + d * (r + 0.415) + 0.135, Y.sill, spring + 0.02, OUT + 0.24, BRICK, 0)]),
      ...[-1.13, -0.57, 0, 0.57, 1.13].map((x) => bar(F, s + x - 0.03, s + x + 0.03, Y.sill, spring + (x === 0 ? 0.8 : 0.02), OUT + 0.13, IRON, 0)), ...range(8).map((i) => bar(F, s - r, s + r, Y.sill + 0.9 + i * 1.02, Y.sill + 0.97 + i * 1.02, OUT + (i % 4 === 3 ? 0.16 : 0.12), IRON, 0)),
      ...ringStones(F, s, 1.7, spring, IRON, { deep: 0.07, out: OUT + 0.13, k: 8, t0: 0 }), ...[0.3, 0.5, 0.7].map((q) => { const c = Math.cos(q * Math.PI), z = Math.sin(q * Math.PI), p = (k: number, d: number): [number, number] => [s + c * k - z * d, spring + z * k + c * d]; return F.solid([p(0.85, -0.03), p(r, -0.03), p(r, 0.03), p(0.85, 0.03)], 0, OUT + 0.13, IRON); }),
      bar(F, s - r - 0.95, s + r + 0.95, Y.sill - 0.22, Y.sill, OUT + 0.4, SAND),
    ]),
    ...[-0.95, 0.95].map((d) => squareWindow(F, s + d, 0.35, 1.2, 1.75, 1, 1, IRON, GLASS, { out: OUT + 0.05 })), ...nearOnly([-0.95, 0.95].flatMap((d) => [bar(F, s + d - 0.6, s + d + 0.6, 1.2, 1.27, OUT + 0.13, IRON), bar(F, s + d - 0.03, s + d + 0.03, 0.35, 2.1, OUT + 0.12, IRON), bar(F, s + d - 0.72, s + d + 0.72, 0.18, 0.35, OUT + 0.14, SAND)])),
  ];
}
const [N, M, L] = WEST.bays, H = WEST.half;
const STRETCH = [[WEST.north, N! - H, 2], [N! + H, M! - H, 4], [M! + H, L! - H, 4], [L! + H, WEST.south, 3]] as const;
const front = (): RoofPart[] => STRETCH.flatMap(([v0, v1, n]) => {
  const { F } = wall('w', WEST.front, (v0 + v1) / 2, v1 - v0), e = (v1 - v0) / 2, g = (2 * e) / n;
  return [
    sheet(F, -e, e, 0, WEST.top - 0.1), rock([F.at(-e, OUT + 0.14), F.at(e, OUT + 0.14)], 0, 0.42), bar(F, -e, e, Y.string, Y.string + 0.38, OUT + 0.3, SAND), ...nearOnly([bar(F, -e, e, Y.string - 0.3, Y.string, OUT + 0.12, SAND)]),
    ...range(n).flatMap((i) => great(F, -e + (i + 0.5) * g)), ...crown(F, -e, e, { hood: Math.min(1, n - 2) }),
  ];
});

function canted(v: number): RoofPart[] {
  const left: UV = [WEST.front, v - H], a: UV = [WEST.bay, v - WEST.face], b: UV = [WEST.bay, v + WEST.face], right: UV = [WEST.front, v + H], inside = uv(WEST.front + 2, v);
  const at = ([u, w]: UV): LocalXZ => { const p = pt(u, w, 0); return [p[0], p[2]]; };
  const sides = [[left, a], [a, b], [b, right]].map(([p, q]) => { const F = face(at(p!), at(q!), inside); return { F, w: F.length }; });
  const round = (y0: number, y1: number, out: number, stone = false): RoofPart => {
    const k = out * Math.tan((Math.atan2(WEST.front - WEST.bay, H - WEST.face)) / 2), f = WEST.bay - out, path = [[WEST.front - 0.02, v - H - out * 1.18], [f, v - WEST.face - k], [f, v + WEST.face + k], [WEST.front - 0.02, v + H + out * 1.18]] as const;
    return stone ? rock(path.map(at), y0, y1) : brick(path.map(at), y0, y1, 0.16);
  };
  const band = (y0: number, y1: number, out: number, colour: string): RoofPart[] => sides.map(({ F, w }) => bar(F, -out * 0.42, w + out * 0.42, y0, y1, out, colour));
  const windows = [[0.35, 1.85, 1, 1.15], [4.3, 3.5, 2, 1.1], [9.7, 3.3, 2, 1.1]] as const;
  return [
    round(0, 2.6, OUT + 0.1, true), round(2.6, WEST.top + 0.3, OUT), ...band(Y.string, Y.string + 0.42, OUT + 0.34, SAND), ...band(Y.cornice + 0.62, WEST.top + 0.55, OUT + 0.4, TERRACOTTA), ...band(Y.cornice, Y.cornice + 0.66, OUT + 0.24, TERRACOTTA),
    ...sides.flatMap(({ F, w }, i) => {
      const xs = i === 1 ? [w / 2 - 0.72, w / 2 + 0.72] : [w / 2];
      return [
        ...xs.flatMap((s) => windows.map(([y, h, , ww]) => squareWindow(F, s, y, i === 1 ? ww : ww - 0.15, h, 1, 1, IRON, GLASS, { out: OUT + 0.06 }))),
        ...xs.map((s): RoofPart => ({ ...F.solid(archOutline(s, 15.65, 1.05, 17.35, 0.525, 6), -0.05, OUT + 0.06, IRON), glass: GLASS, bands: [{ from: F.at3(s, OUT + 0.06, 15.72), to: F.at3(s, OUT + 0.06, 17.88), width: 0.95 }] })),
        ...nearOnly([
          ...xs.flatMap((s) => [...windows.flatMap(([y, h, rows, ww]) => { const e = (i === 1 ? ww : ww - 0.15) / 2; return [bar(F, s - e - 0.12, s + e + 0.12, y - 0.2, y, OUT + 0.16, TERRACOTTA), bar(F, s - e - 0.12, s + e + 0.12, y + h, y + h + 0.22, OUT + 0.12, TERRACOTTA), bar(F, s - 0.03, s + 0.03, y, y + h, OUT + 0.13, IRON), bar(F, s - e, s + e, y + h * (rows === 2 ? 0.66 : 0.5) - 0.06, y + h * (rows === 2 ? 0.66 : 0.5) + 0.06, OUT + 0.15, rows === 2 ? TERRACOTTA : IRON), bar(F, s - e, s + e, y + h * 0.3, y + h * 0.3 + 0.05, OUT + 0.12, IRON)]; }), ...ringStones(F, s, 1.05, 17.35, TERRACOTTA, { deep: 0.2, out: OUT + 0.15, k: 6, t0: 0 }), bar(F, s - 0.03, s + 0.03, 15.65, 17.8, OUT + 0.13, IRON)]),
          bar(F, 0, w, 15.4, 15.65, OUT + 0.18, TERRACOTTA), bar(F, 0, w, 14.55, 14.95, OUT + 0.12, BRICK_DARK), bar(F, 0, w, 18.6, 18.85, OUT + 0.16, TERRACOTTA), ...range(Math.round(w / 0.6)).flatMap((k) => { const s = (k + 0.5) * (w / Math.round(w / 0.6)); return [diamond(F, s, 14.15, 0.16, 0.18, OUT + 0.05), diamond(F, s, Y.diamonds, 0.18, 0.22, OUT + 0.05), F.solid(archOutline(s, Y.teeth, 0.3, Y.teeth + 0.45, 0.15, 4), 0, OUT + 0.02, IRON), ...ringStones(F, s, 0.3, Y.teeth + 0.45, TERRACOTTA, { deep: 0.11, out: OUT + 0.14, k: 4, t0: 0 })]; }),
          ...(i === 1 ? [-0.8, 0.8] : [0]).flatMap((d) => [diamond(F, w / 2 + d, 8.75, 0.42, 0.48, OUT + 0.06, BRICK_DARK), diamond(F, w / 2 + d, 8.75, 0.18, 0.2, OUT + 0.1)]), bar(F, 0, w, Y.teeth + 0.8, Y.cornice, OUT + 0.18, BRICK),
        ]),
      ];
    }),
  ];
}

const northEnd = (): RoofPart[] => {
  const { F } = wall('n', WEST.north, -39.9, 21), e = 10.5, s = 1.1;
  return [
    sheet(F, -e, e, 0, WEST.top - 0.1), rock([F.at(-e, OUT + 0.14), F.at(e, OUT + 0.14)], 0, 1.2), bar(F, -e, e, Y.string, Y.string + 0.38, OUT + 0.3, SAND), ...crown(F, -e, e, { hood: 2 }),
    ...[-s, 6.6].flatMap((x) => [
      F.solid(archOutline(x, 6.6, 2.1, 7.7, 1.05, 10), 0, OUT + 0.05, BRICK_DARK), squareWindow(F, x, 3.2, 2.2, 2.4, 1, 1, TERRACOTTA, GLASS, { out: OUT + 0.08, bar: 0.1 }),
      ...nearOnly([...ringStones(F, x, 2.1, 7.7, TERRACOTTA, { deep: 0.34, out: OUT + 0.2, k: 10, t0: 0 }), ...[-1, 1].flatMap((d) => shaft(F, x + d * 1.3, 2.95, 7.7, 0.14, OUT + 0.24, TERRACOTTA)), bar(F, x - 1.6, x + 1.6, 5.75, 6.15, OUT + 0.3, TERRACOTTA), bar(F, x - 1.5, x + 1.5, 8.95, 9.15, OUT + 0.24, TERRACOTTA)]),
      { ...F.solid(archOutline(x, 10.4, 1.9, 12.6, 0.95, 10), -0.05, OUT + 0.05, IRON), glass: GLASS, bands: [{ from: F.at3(x, OUT + 0.05, 10.5), to: F.at3(x, OUT + 0.05, 13.5), width: 1.75 }] } as RoofPart,
      ...nearOnly([...ringStones(F, x, 1.9, 12.6, TERRACOTTA, { deep: 0.3, out: OUT + 0.18, k: 10, t0: 0 }), bar(F, x - 1.5, x + 1.5, 9.35, 9.55, OUT + 0.5, TERRACOTTA), bar(F, x - 1.5, x + 1.5, 10.25, 10.4, OUT + 0.5, TERRACOTTA, OUT + 0.3), ...range(9).map((i) => bar(F, x - 1.4 + i * 0.35 - 0.06, x - 1.4 + i * 0.35 + 0.06, 9.55, 10.25, OUT + 0.46, TERRACOTTA, OUT + 0.34)), bar(F, x - 0.04, x + 0.04, 10.4, 13.4, OUT + 0.12, IRON)]),
    ]),
  ];
};

const southBlock = (): RoofPart[] => {
  const west = wall('w', SW.west, (WEST.south + SW.south) / 2, SW.south - WEST.south), south = wall('s', SW.south, (SW.west + SW.east) / 2, SW.east - SW.west), north = wall('n', WEST.south, (SW.west + WEST.front) / 2, WEST.front - SW.west);
  const T = SW.top, rows = [[3.7, 2.2], [7.1, 2.2], [10.5, 2.2]] as const;
  const side = ({ F, length }: Wall, pairs: readonly number[]): RoofPart[] => {
    const e = length / 2, xs = pairs.flatMap((c) => [c - 0.78, c + 0.78]), m = Math.round(length / 0.62);
    return [
      sheet(F, -e - OUT, e + OUT, 0, T - 0.1), rock([F.at(-e - 0.2, OUT + 0.14), F.at(e + 0.2, OUT + 0.14)], 0, 0.42), bar(F, -e - 0.3, e + 0.3, Y.string, Y.string + 0.38, OUT + 0.3, SAND), bar(F, -e - 0.4, e + 0.4, T - 0.45, T + 0.15, OUT + 0.4, TERRACOTTA, -0.4), bar(F, -e - 0.2, e + 0.2, T - 0.8, T - 0.45, OUT + 0.2, BRICK_DARK),
      ...xs.flatMap((s) => [squareWindow(F, s, 0.35, 1.05, 1.75, 1, 1, IRON, GLASS, { out: OUT + 0.05 }), ...rows.map(([y, h]) => squareWindow(F, s, y, 1.05, h, 1, 1, IRON, GLASS, { out: OUT + 0.05 })),
        { ...F.solid(archOutline(s, 14, 1.05, 15.7, 0.525, 6), -0.05, OUT + 0.05, IRON), glass: GLASS, bands: [{ from: F.at3(s, OUT + 0.05, 14.07), to: F.at3(s, OUT + 0.05, 16.2), width: 0.93 }] } as RoofPart]),
      ...nearOnly([
        ...xs.flatMap((s) => [...[[0.35, 1.75], ...rows].flatMap(([y, h]) => [bar(F, s - 0.65, s + 0.65, y! - 0.18, y!, OUT + 0.16, SAND), bar(F, s - 0.65, s + 0.65, y! + h!, y! + h! + 0.24, OUT + 0.1, y! < 3 ? BRICK_DARK : TERRACOTTA), bar(F, s - 0.52, s + 0.52, y! + h! * 0.5 - 0.04, y! + h! * 0.5 + 0.04, OUT + 0.13, IRON)]), ...ringStones(F, s, 1.05, 15.7, BRICK_DARK, { deep: 0.26, out: OUT + 0.12, k: 6, t0: 0 }), bar(F, s - 0.65, s + 0.65, 13.8, 14, OUT + 0.16, SAND)]),
        bar(F, -e, e, 16.9, 17.1, OUT + 0.14, TERRACOTTA), bar(F, -e, e, 13.2, 13.4, OUT + 0.12, TERRACOTTA), ...range(m).flatMap((i) => bar(F, -e + ((i + 0.25) * length) / m, -e + ((i + 0.75) * length) / m, T - 1.2, T - 0.8, OUT + 0.18, BRICK_DARK)),
      ]),
    ];
  };
  return [...side(west, [-4.4, 3.2]), ...side(south, [-9, -3, 3, 9]), ...side(north, [])];
};

const SEDUM = '#7d7a55', PANE = '#4f8794';
const roofs = (): RoofPart[] => {
  const w = (px: number, py: number): UV => { const x = 40 + px / 17.27 - 80.8, z = -515 + py / 17.27 + 532.9, c = Math.cos((16.75 * Math.PI) / 180), s = Math.sin((16.75 * Math.PI) / 180); return [x * c - z * s + 1.5, x * s + z * c]; };
  const tilted = (ring: readonly UV[]): RoofPart => {
    const top = ring.map(([u, v], i): CrystalPoint => pt(u, v, WEST.top + (i === 0 ? 1.15 : 0.35))), mid = ring.reduce((s, [u, v]) => [s[0] + u / ring.length, s[1] + v / ring.length] as [number, number], [0, 0] as [number, number]);
    const r = ring.map(([u, v]) => Math.hypot(u - mid[0], v - mid[1])), far = ring[r.indexOf(Math.max(...r))]!;
    return { type: 'crystal', colour: PANE, glass: PANE, corners: [...top, ...ring.map(([u, v]) => pt(u, v, WEST.top - 0.2))], bands: [{ from: pt(far[0], far[1], WEST.top + 0.7), to: pt(2 * mid[0] - far[0], 2 * mid[1] - far[1], WEST.top + 0.7), width: 9 }] };
  };
  return [
    box([[-49.2, 13.5], [-30.6, 13.5], [-30.6, 49.5], [-49.2, 49.5]], 20.3, WEST.top + 0.16, SEDUM),
    ...([[[65, 508], [130, 712], [228, 522]], [[305, 385], [245, 497], [380, 635]], [[240, 165], [148, 405], [285, 245]], [[205, 10], [70, 150], [212, 62]]] as const).map((t) => tilted(t.map(([x, y]) => w(x, y)))),
    ...[-45.4, -34.6].map((u) => box(rect(u - 1.5, u + 1.5, -44, -8), 20.3, WEST.top + 0.45, '#b9bcb8')),
  ];
};

export const westParts = (): RoofPart[] => [...front(), ...WEST.bays.flatMap(canted), ...northEnd(), ...southBlock(), ...roofs()];
