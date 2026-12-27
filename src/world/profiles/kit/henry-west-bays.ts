import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { about, bayOf } from './baldwin-north-end.ts';
import { crown, endWall, gable, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { bar, disc, GLASS, LINING, nearOnly, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { along, type Front } from './henry-west-plan.ts';
import { lit, verge } from './spadina-crescent-pieces.ts';

export interface HenryLook {
  brick: string; mortar: string; relief: string; kind?: WallSurface;
  trim: string; lining?: string; gutter: string;
  tiles: string; line: string; frame: string; sill: string; base?: string;
}
export type Pane = readonly [y0: number, y1: number, transom?: number];
export interface PaneStyle { rise?: number; stained?: boolean; lights?: number; rail?: number; fill?: string; ring?: string | false; frame?: string }

export function henryHouse(house: House, h: Front, look: HenryLook) {
  const T = halfHouse(house, h.party, h.k, { brick: look.brick, mortar: look.mortar, frame: look.frame, sill: look.sill, shade: look.relief, surface: look.kind }), { K, X, H, slab, span, line } = T, { on, course } = K, { gable: G, bay, ridge, wall, face } = h, c = G.d, m = (G.y - G.foot) / G.half;
  const square = bay.in === bay.f0, at = (S: Side): Side => K.lift(S, 0.06), free = (p: AB, q: AB): Side => { const [l, r] = line(p, q); return { F: K.side(l!, r!).F, s: (x) => x }; };
  const P = square ? { near: free([bay.in, wall], [bay.in, face]), mid: T.frontOf(bay.f0, bay.f1, face), far: free([bay.out, face], [bay.out, wall]) } : bayOf(T, [[bay.in, wall], [bay.f0, face], [bay.f1, face], [bay.out, wall]]);
  const near = at(P.near), mid = at(P.mid), far = at(P.far), entry = at(T.frontOf(0, bay.in, wall)), path = line([0, wall], [bay.in, wall], [bay.f0, face], [bay.f1, face], [bay.out, wall], [h.end, wall]);
  const S: Slopes = { front: [wall + 0.32, h.eave], back: [h.back - 0.25, h.eave - 0.1], ridge: [ridge.b, ridge.y] }, top = h.eave - 0.1, over = 0.45, edge = face + over;

  function leaded(F: Side, p: number, q: number, t: number, y1: number): RoofPart[] {
    const s0 = Math.min(F.s(p), F.s(q)) + 0.1, s1 = Math.max(F.s(p), F.s(q)) - 0.1, u0 = t + 0.07, u1 = y1 - 0.09, c0 = (s0 + s1) / 2, v = (u0 + u1) / 2, r = (u1 - u0) * 0.4, w = (s1 - s0) * 0.13, n = Math.max(3, Math.round((s1 - s0) / 0.16));
    return nearOnly([...painted(F.F, [[[c0 - r, v], [c0, v - r], [c0 + r, v], [c0, v + r]]], '#7c7159', 0.05), ...painted(F.F, [[[s0, u0], [s0 + w, u0], [s0 + w, u1], [s0, u1]], [[s1 - w, u0], [s1, u0], [s1, u1], [s1 - w, u1]]], '#5b6d68', 0.05), ...range(n - 1).map((i) => { const s = s0 + ((i + 1) * (s1 - s0)) / n; return bar(F.F, s - 0.007, s + 0.007, u0, u1, 0.056, '#77756e', 0.03); })]);
  }
  function pane(F: Side, p: number, q: number, [y0, y1, t]: Pane, o: PaneStyle = {}): RoofPart[] {
    const head = crown(F, p, q, y1, o.rise ?? 0.025, o.fill ?? look.frame, o.ring ?? look.relief);
    if (t) return [...head, ...(o.stained ? leaded(F, p, q, t, y1) : []), ...lit(K, F, p, q, y0, y1, t, o.frame ?? look.frame, { sill: look.sill, rail: o.rail === 0 ? undefined : y0 + (t - y0) * (o.rail ?? 0.5), lights: o.lights })];
    K.sash(F, p, q, y0, y1, { rail: o.rail, lights: o.lights, frame: o.frame }); return head;
  }
  const slant = (F: Side, w: number, y: Pane, o: PaneStyle = {}): RoofPart[] => { const [p, q] = about(F, w / 2); return pane(F, p, q, y, o); };

  const walls = (lines: readonly (readonly [number, number])[] = [], base = 0.45): RoofPart[] => [
    course(path, base, top + 0.02, 0.06, look.brick, look.kind ?? 'brick', look.mortar), course(path, 0, base + 0.05, 0.09, look.base ?? look.sill, 'stone', look.mortar), ...nearOnly(lines.map(([y0, y1]) => course(path, y0, y1, 0.085, look.relief))),
  ];
  const bricks = (F: Side, p: number, q: number, y0: number, y1: number, pitch = 0.1): RoofPart[] => { const s = Math.min(F.s(p), F.s(q)), t = Math.max(F.s(p), F.s(q)), n = Math.round((t - s) / pitch); return nearOnly(range(n).map((i) => { const u = s + ((i + 0.5) * (t - s)) / n; return on({ F: F.F, s: (x) => x }, u - pitch * 0.32, u + pitch * 0.32, y0, y1, 0.02, look.relief); })); };

  function roof(o: { ends?: readonly [boolean, boolean]; deep?: number; over?: number; flat?: boolean; attic?: number } = {}): RoofPart[] {
    const [e0, e1] = o.ends ?? [false, true], v = o.over ?? 0.22, R: Slopes = o.flat ? { ...S, back: [ridge.b - 0.35, ridge.y - 0.1] } : S, s0 = e0 ? -v : 0, s1 = h.end + (e1 ? v : 0), [p, q] = span(s0, s1), w = o.attic ?? (square ? (bay.f1 - bay.f0) / 2 : (bay.f1 - bay.f0) / 2 + 0.12), deep = o.deep ?? 0.3, [e, y] = R.front;
    const eaves = (d0: number, d1: number): RoofPart[] => (d1 - d0 < 0.12 ? [] : [slab(d0, wall - 0.1, d1, e - 0.02, y - 0.26, y - 0.14, look.trim), slab(d0, e - 0.05, d1, e, y - 0.26, y + 0.01, look.trim), K.gutter(...span(d0, d1), e, y + 0.02, look.gutter)]);
    const ends = ([[0, -1, e0], [h.end, 1, e1]] as const).filter(([, , x]) => x);
    return [
      ...mainRoof(K, p, q, R, look.tiles, look.line, [...span(c - G.half, c + G.half), Math.min(face, e - 0.32) - 0.1]), ...gable(K, { a: X(c), half: G.half, y: G.y, foot: G.foot }, face + 0.05, top, span(c - w, c + w), R, look.tiles, look.line, over - 0.05),
      H(look.brick, ...[wall - 0.4, square ? face - 0.2 : face - 0.62].flatMap((b): P3[] => [[c - G.half + 0.12, b, G.foot - 0.05], [c + G.half - 0.12, b, G.foot - 0.05], [c - G.half + 0.12, b, top - 0.02], [c + G.half - 0.12, b, top - 0.02], [c, b, G.y - 0.25]])),
      ...verge(K, X(c), G.half + 0.03, G.foot, G.y, edge + 0.03, face, look.trim, deep, look.lining ?? LINING), ...eaves(s0, c - G.half - 0.06), ...eaves(c + G.half + 0.06, s1),
      ...ends.flatMap(([d, j]) => [
        ...endWall(K, X(d), (h.k * j) as 1 | -1, o.flat ? ridge.b - 0.2 : h.back, wall, top, R, { out: 0.02, kind: look.kind, mortar: look.mortar }),
        ...([[R.front, 1], ...(o.flat ? [] : [[R.back, -1]])] as [readonly [number, number], number][]).map(([[b, t], g]) => H(look.trim, ...[d + j * v, d + j * (v + 0.05)].flatMap((u): P3[] => [[u, b + g * 0.02, t + 0.01], [u, ridge.b, ridge.y + 0.02], [u, b + g * 0.02, t - 0.2], [u, ridge.b, ridge.y - 0.22]]))),
      ]),
      ...(o.flat ? [] : [slab(s0, R.back[0] + 0.02, s1, h.back + 0.1, R.back[1] - 0.3, R.back[1] - 0.12, look.trim)]),
    ];
  }

  const hung = T.frontOf(c - G.half - 0.2, c + G.half + 0.2, edge - 0.03), u = (j: number, x: number): number => hung.s(X(c + j * x)), rake = (x: number): number => G.y - m * x, both = [-1, 1] as const;
  const cut = (shape: readonly Pt[], colour: string, t0 = -0.03, t1 = 0.03): RoofPart[] => both.map((j) => hung.F.solid(shape.map(([x, y]): Pt => [u(j, x), y]), t0, t1, colour));
  const bracket = (x0: number, y0: number, x1: number, y1: number, w: number, colour: string, n = 5): RoofPart[] => {
    const p = (i: number, g: number): Pt => { const t = (i / n) * (Math.PI / 2); return [x0 + g + (x1 - x0 - g) * (1 - Math.cos(t)), y0 + (y1 - g * 0.6 - y0) * Math.sin(t)]; };
    return range(n).flatMap((i) => cut([p(i, 0), p(i + 1, 0), [p(i + 1, 0)[0], p(i + 1, 0)[1] - w * 0.8], [p(i, 0)[0] - w * 0.5, p(i, 0)[1]]], colour, -0.05, 0.05));
  };
  const spindles = (x0: number, x1: number, y0: number, y1: number, colour: string, n = 5): RoofPart[] => [...cut([[x0, y1 - 0.06], [x1, y1 - 0.06], [x1, y1], [x0, y1]], colour), ...cut([[x0, y0], [x1, y0], [x1, y0 + 0.06], [x0, y0 + 0.06]], colour), ...nearOnly(range(n).flatMap((i) => { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; return cut([[x - 0.03, y0 + 0.05], [x + 0.03, y0 + 0.05], [x + 0.03, y1 - 0.05], [x - 0.03, y1 - 0.05]], colour); }))];
  const holes = (list: readonly (readonly [number, number, number])[], colour: string, out = 0.06): RoofPart[] => nearOnly(list.flatMap(([x, y, r]) => both.map((j) => hung.F.solid(disc(u(j, x), y, r, 7), 0, out, colour))));

  const door = (d0: number, d1: number, y1: number, leaf: string, o: { frame: string; panes?: readonly (readonly [number, number, number, number])[]; light?: number; knob?: 'l' | 'r' }): RoofPart[] => K.door(entry, X(d0), X(d1), h.floor, y1, { frame: o.frame, leaf, panes: o.panes, light: o.light, knob: o.knob ?? (h.k > 0 ? 'l' : 'r') });
  const steps = (d0: number, d1: number, deep: number, n: number, tread: number, colour: string, worn: string): RoofPart[] => [slab(d0, wall - 0.05, d1, wall + deep, 0, h.floor, colour), ...K.flight(...span(d0, d1), wall + deep, h.floor, n, tread, colour, worn)];
  const banister = (d: number, deep: number, n: number, tread: number, colour: string, o: { pitch?: number; width?: number; from?: number } = {}): RoofPart[] => { const b = wall + deep, b1 = b + tread * (n - 1); return K.fence([[X(d), o.from ?? wall + 0.1, h.floor], [X(d), b, h.floor], [X(d), b1, h.floor / n]], 0.88, colour, { pitch: o.pitch ?? 0.16, width: o.width ?? 0.025 }); };
  const attic = K.lift(T.frontOf(c - 1.6, c + 1.6, face + 0.05), 0.03);
  const rear = (b: number, places: readonly (readonly [d: number, y0: number, y1: number, w?: number])[], out = 0.09): void => { const F = K.lift(T.backOf(0, h.end + 1, b), out); for (const [d, y0, y1, w] of places) K.sash(F, X(d - (w ?? 0.85) / 2), X(d + (w ?? 0.85) / 2), y0, y1); };
  const side = (d: number, places: readonly (readonly [b: number, y0: number, y1: number, w?: number])[], out = 0.03): void => { const F = K.lift(T.outside(d, -20, 20), out); for (const [b, y0, y1, w] of places) K.sash(F, b - (w ?? 0.8) / 2, b + (w ?? 0.8) / 2, y0, y1); };
  const flat = (d0: number, b0: number, d1: number, b1: number, y: number, deck: string, rim: string, up = 0.14): RoofPart[] => { const [p, q] = span(d0, d1); return [K.slab(p + 0.08, b0 + 0.08, q - 0.08, b1 - 0.02, y - 0.02, y + 0.05, deck), K.slab(p - 0.05, b0 - 0.05, q + 0.05, b0 + 0.12, y - 0.14, y + up, rim), K.slab(p - 0.05, b0, p + 0.12, b1, y - 0.14, y + up, rim), K.slab(q - 0.12, b0, q + 0.05, b1, y - 0.14, y + up, rim)]; };
  const coat = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, colour: string, kind: WallSurface, mortar: string): RoofPart => course(h.k > 0 ? [[X(d1), b1], [X(d1), b0], [X(d0), b0], [X(d0), b1]] : [[X(d0), b1], [X(d0), b0], [X(d1), b0], [X(d1), b1]], y0, y1, 0.08, colour, kind, mortar);
  const light = (at: 'front' | 'back', d0: number, d1: number, y0: number, y1: number, frame = '#4a4c50'): RoofPart[] => { const [b, y] = S[at], z = (v: number): number => b + ((v - y) / (ridge.y - y)) * (ridge.b - b), f = (g: number, t: number): P3[] => [[d0 + g, z(y0 + g), y0 + g + t], [d1 - g, z(y0 + g), y0 + g + t], [d1 - g, z(y1 - g), y1 - g + t], [d0 + g, z(y1 - g), y1 - g + t]]; return [H(frame, ...f(0, 0.13), ...f(0, -0.05)), H(GLASS, ...f(0.07, 0.15), ...f(0.07, 0.03))]; };
  return { ...T, T, h, S, m, c, edge, near, mid, far, entry, attic, rear, path, pane, slant, walls, bricks, roof, hung, u, rake, cut, bracket, spindles, holes, door, steps, banister, side, flat, coat, light, doorAt: (d: number) => K.ab(along(h, d), wall) };
}
export type HenryHouse = ReturnType<typeof henryHouse>;
