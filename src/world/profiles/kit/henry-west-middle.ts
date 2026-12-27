import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { crown, endWall, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { GLASS, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { halfGable, porchPost } from './baldwin-south-pieces.ts';
import { buffArch, groundBay, ledge, panel, pierced, quoins, slanted } from './henry-west-ground.ts';
import { MID, middleBay, type Middle } from './henry-west-south-plan.ts';
import { along } from './henry-west-plan.ts';

export interface MiddleLook {
  brick: string; mortar: string; kind?: WallSurface; base: string; baseLine: string;
  frame: string; sill: string; ring: string;
  trim: string; tiles: string; line: string; gutter: string; shelf: string; shelfTop: string;
  buff?: string;
  bare?: readonly [colour: string, mortar: string];
  post: string; spindle: string; floor: string; step: string; worn: string;
}
export function middleHouse(house: House, h: Middle, look: MiddleLook) {
  const T = halfHouse(house, h.party, h.k, { brick: look.brick, mortar: look.mortar, frame: look.frame, sill: look.sill, shade: look.ring, surface: look.kind }), { K, X, H, slab, span, line } = T, { on, course } = K, W = h.wall, G = MID.gable, L = MID.ledge, q = middleBay(h), E = h.end;
  const { near, mid, far, path: bayPath } = groundBay(T, q, W), entry = K.lift(T.frontOf(0, E, W), 0.06), side = K.lift(T.outside(E, -20, 20), 0.03);
  const S: Slopes = { front: [W + MID.over, MID.eave], back: h.flat ? [MID.ridge.b - 0.35, MID.ridge.y - 0.1] : [MID.back - 0.3, MID.eave - 0.1], ridge: [MID.ridge.b, MID.ridge.y] };
  const lower = line([0, W], [q.in, W], [q.f0, q.b], [q.f1, q.b], [q.out, W], [E, W]), upper = line([0, W], [E, W]), c = (q.f0 + q.f1) / 2, buff = look.buff;
  const head = (F: Side, p: number, r: number, y: number, rise: number): RoofPart[] => (buff ? buffArch(F, p, r, y, rise, look.frame, look.ring, buff) : crown(F, p, r, y, rise, look.frame, look.ring));

  function front(o: { inner?: boolean; rail?: number; blind?: string } = {}): RoofPart[] {
    const up = o.inner === false ? [3.66] : [0.95, 3.66], heads: RoofPart[] = [];
    for (const d of up) { K.sash(entry, X(d - 0.41), X(d + 0.41), 4.55, 6.2); heads.push(...head(entry, X(d - 0.41), X(d + 0.41), 6.2, 0.13)); }
    K.sash(mid, X(c - 0.46), X(c + 0.46), 1.2, 2.82, { rail: o.rail }); heads.push(...head(mid, X(c - 0.46), X(c + 0.46), 2.82, 0.12));
    const slants = o.blind ? [near] : [near, far]; for (const F of slants) { const [p, r] = slanted(F, 0.5); K.sash(F, p, r, 1.2, 2.82); heads.push(...head(F, p, r, 2.82, 0.1)); }
    if (o.blind) { const [p, r] = slanted(far, 0.5); heads.push(on(far, p, r, 1.2, 2.86, 0.03, o.blind), ...crown(far, p, r, 2.84, 0.1, o.blind, false), on(far, p - 0.08, r + 0.08, 1.06, 1.2, 0.12, look.sill)); }
    return [
      course(lower, 0.4, L.y0 + 0.05, 0.06, look.brick, look.kind ?? 'brick', look.mortar), course(upper, L.y0, 6.95, 0.06, look.brick, look.kind ?? 'brick', look.mortar), course(lower, 0, 0.45, 0.09, look.base, look.kind === 'painted-brick' ? 'painted-brick' : 'stone', look.baseLine), ...heads,
      ...(buff ? [course(upper, 5.78, 5.9, 0.072, buff), course(upper, 4.38, 4.5, 0.072, buff), course(bayPath, 2.4, 3.0, 0.066, buff, 'brick', '#94816a'), ...quoins(entry, X(E + 0.06), (h.k * -1) as 1 | -1, 4.15, 6.9, buff), ...nearOnly([...quoins(side, W + 0.06, -1, 0.5, 6.9, buff, 1), ...quoins(entry, X(E + 0.06), (h.k * -1) as 1 | -1, 0.5, 3.4, buff)])] : []),
      ...nearOnly(([[near, 0.12, near.F.length - 0.12], [mid, mid.s(X(q.f0 + 0.08)), mid.s(X(q.f1 - 0.08))], [far, 0.12, far.F.length - 0.12]] as const).flatMap(([F, p, r]) => { const s0 = Math.min(p, r), s1 = Math.max(p, r), n = Math.round((s1 - s0) / 0.2); return range(n).map((i) => { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; return on({ F: F.F, s: (x) => x }, s - 0.05, s + 0.05, 3.32, 3.44, 0.03, buff ? look.ring : look.mortar); }); })),
      ...panel(mid, X(c - 0.4), X(c + 0.4), 0.72, 0.94, buff ?? look.brick, buff ? '#8d7a66' : look.mortar),
    ];
  }

  function roof(o: { deep?: number; over?: number; gutter?: boolean } = {}): RoofPart[] {
    const [p, r] = span(0, E + 0.2), [e, y] = S.front, over = o.over ?? 0.42;
    return [
      ...mainRoof(K, p, r, S, look.tiles, look.line, [...span(0, G.half), W - 0.05]), ...endWall(K, X(E), h.k, h.flat ? MID.ridge.b - 0.2 : MID.back, W, 6.95, S, look.bare ? { out: 0.02, colour: look.bare[0], kind: 'brick', mortar: look.bare[1] } : { out: 0.02, kind: look.kind, mortar: look.mortar }),
      H(look.trim, ...[E + 0.2, E + 0.25].flatMap((d): P3[] => [[d, e + 0.02, y + 0.01], [d, S.ridge[0], S.ridge[1] + 0.02], [d, e + 0.02, y - 0.2], [d, S.ridge[0], S.ridge[1] - 0.22]])), ...(h.flat ? [] : [H(look.trim, ...[E + 0.2, E + 0.25].flatMap((d): P3[] => [[d, S.back[0], S.back[1]], [d, S.ridge[0], S.ridge[1] + 0.02], [d, S.back[0], S.back[1] - 0.2], [d, S.ridge[0], S.ridge[1] - 0.22]]))]),
      slab(G.half, W - 0.1, E + 0.2, e - 0.02, y - 0.28, y - 0.16, look.trim), slab(G.half, e - 0.05, E + 0.2, e + 0.015, y - 0.28, y + 0.01, look.trim), K.gutter(...span(G.half + 0.05, E + 0.2), e, y + 0.02, look.gutter),
      ...halfGable(K, h.k, { a: X(0), half: G.half, y: G.y, foot: G.foot }, W + 0.06, 6.9, G.half - 0.08, S, { tiles: look.tiles, line: look.line, board: look.trim, deep: o.deep ?? 0.26, over }),
    ];
  }
  const attic = K.lift(T.frontOf(0, G.half, W + 0.06), 0.03), steep = (G.y - G.foot) / G.half;

  const shelf = (): RoofPart[] => ledge(T, [[0, q.b + L.out], [q.f1 + 0.12, q.b + L.out], [E + 0.1, W + L.out], [E + 0.1, W]], W, L, { trim: look.shelf, tiles: look.shelfTop, lip: look.shelfTop });
  function porch(o: { posts: readonly (readonly [d: number, colour: string])[]; steps: readonly [number, number]; n?: number; rail?: string; railTo?: number; holes?: string }): RoofPart[] {
    const b = q.b + 0.02, edge = q.b + 0.16, F = T.frontOf(0, MID.post, b), n = o.n ?? 3, y = MID.floor;
    return [
      slab(0, W, MID.deck, edge, 0, y, look.floor), ...K.flight(...span(...o.steps), edge, y, n, 0.29, look.step, look.worn), ...o.posts.flatMap(([d, colour]) => porchPost(K, X(d), b, y, y + 0.95, 2.86, colour, 0.075)),
      slab(0, b - 0.06, MID.post + 0.08, b + 0.06, 3.42, L.y0, look.spindle), ...pierced(F, X(0.06), X(MID.post - 0.06), 2.94, 3.42, look.spindle, o.holes ?? '#6d6a66'), ...o.posts.filter(([d]) => d > 0.3).map(([, colour]) => slab(MID.post - 0.07, W, MID.post + 0.07, b, 2.86, 2.98, colour)),
      ...(o.rail ? K.fence([[X(MID.post), b, y], [X(o.railTo ?? MID.deck), b, y]], 0.85, o.rail, { pitch: 0.14, width: 0.06, thick: 0.05 }) : []),
    ];
  }
  const banister = (d: number, colour: string, o: { from?: number; pitch?: number; width?: number; n?: number } = {}): RoofPart[] => { const b = q.b + 0.16, b1 = b + 0.29 * ((o.n ?? 3) - 0.6); return K.fence([[X(d), o.from ?? q.b + 0.05, MID.floor], [X(d), b, MID.floor], [X(d), b1, 0.12]], 0.86, colour, { pitch: o.pitch ?? 0.16, width: o.width ?? 0.05, thick: 0.045 }); };
  const door = (d0: number, d1: number, leaf: string, o: { frame: string; panes?: readonly (readonly [number, number, number, number])[]; top?: number }): RoofPart[] => K.door(entry, X(d0), X(d1), MID.floor, o.top ?? 3.0, { frame: o.frame, leaf, light: 0.42, panes: o.panes, knob: h.k > 0 ? 'l' : 'r' });
  const light = (d0: number, d1: number, y0: number, y1: number, frame = '#4a4c50', up = 0.13): RoofPart[] => { const [b, y] = S.front, z = (v: number): number => b + ((v - y) / (S.ridge[1] - y)) * (S.ridge[0] - b), f = (g: number, t: number): P3[] => [[d0 + g, z(y0 + g), y0 + g + t], [d1 - g, z(y0 + g), y0 + g + t], [d1 - g, z(y1 - g), y1 - g + t], [d0 + g, z(y1 - g), y1 - g + t]]; return [H(frame, ...f(0, up), ...f(0, -0.05)), H(GLASS, ...f(0.06, up + 0.02), ...f(0.06, up - 0.1))]; };
  const top = (deck: string, rim: string): RoofPart[] => [slab(0, MID.back + 0.06, E - 0.06, 0.7, MID.top - 0.02, MID.top + 0.05, deck), slab(0, MID.back - 0.05, E + 0.04, MID.back + 0.1, MID.top - 0.14, MID.top + 0.12, rim), slab(E - 0.1, MID.back, E + 0.04, 0.7, MID.top - 0.14, MID.top + 0.12, rim)];
  return { ...T, T, h, S, W, F: q.b, near, mid, far, entry, side, attic, steep, front, roof, shelf, porch, banister, door, light, top, doorAt: (d: number) => K.ab(along(h, d), W) };
}
export type MiddleHouse = ReturnType<typeof middleHouse>;
