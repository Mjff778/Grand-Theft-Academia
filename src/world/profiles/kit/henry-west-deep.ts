import type { RoofPart } from '../../appearance/profile.ts';
import { wing } from './baldwin-north-end.ts';
import type { House } from './baldwin-north-plan.ts';
import { nearOnly, range, type P3 } from './baldwin-north-pieces.ts';
import { henryHouse, type HenryLook } from './henry-west-bays.ts';
import type { Front } from './henry-west-plan.ts';
import { DEEP_PORCH as P } from './henry-west-south-plan.ts';

export const END = 5.75;
export function deepHouse(house: House, h: Front, look: HenryLook) {
  const T = henryHouse(house, h, look), { K, X, H, slab, c, m, edge } = T, W = h.wall, y = h.floor, G = h.gable;
  function crest(o: { y0: number; panel: string; shelf: string; bracket: string; bars?: string }): RoofPart[] {
    const w = (G.y - 0.12 - o.y0) / m, b = edge - 0.1;
    return [
      H(o.panel, ...[b, b - 0.08].flatMap((v): P3[] => [[c - w, v, o.y0], [c + w, v, o.y0], [c, v, G.y - 0.14]])), H(o.shelf, [c - w - 0.08, b + 0.04, o.y0 - 0.02], [c + w + 0.08, b + 0.04, o.y0 - 0.02], [c - w - 0.08, b + 0.04, o.y0 + 0.07], [c + w + 0.08, b + 0.04, o.y0 + 0.07], [c - w - 0.1, h.face, o.y0 + 0.07], [c + w + 0.1, h.face, o.y0 + 0.07], [c - w - 0.12, h.face, o.y0 - 0.34], [c + w + 0.12, h.face, o.y0 - 0.34]),
      ...nearOnly([...range(5).map((i) => { const d = c - w + 0.12 + (i * (2 * w - 0.24)) / 4; return H(o.bracket, ...[d - 0.04, d + 0.04].flatMap((v): P3[] => [[v, b + 0.02, o.y0 - 0.03], [v, h.face, o.y0 - 0.4], [v, h.face + 0.09, o.y0 - 0.4], [v, b + 0.06, o.y0 - 0.1]])); }), ...(o.bars ? range(5).map((i) => { const z = o.y0 + 0.2 + i * 0.22, r = (G.y - 0.2 - z) / m; return slab(c - r, b, c + r, b + 0.02, z, z + 0.03, o.bars!); }) : [])]),
    ];
  }
  function oriel(o: { body: string; rib: string; roof: string; lights: readonly (readonly [number, number])[]; y0: number; rail?: number; frame: string }): RoofPart[] {
    const d1 = 2.12, b = 5.6, F = K.lift(T.frontOf(0, d1, b), 0.03);
    for (const [p, q] of o.lights) K.sash(F, X(p), X(q), o.y0, 6.72, { rail: o.rail ?? 0, sill: false, frame: o.frame });
    return [
      slab(0.03, W, d1, b, 3.9, 6.85, o.body), slab(0, W, d1 + 0.05, b + 0.05, o.y0 - 0.12, o.y0 - 0.04, o.body), slab(0, W, d1 + 0.12, b + 0.22, 6.85, 6.98, o.roof), H(o.roof, [0, W, 6.97], [d1 + 0.12, W, 6.97], [0, b + 0.22, 6.97], [d1 + 0.12, b + 0.22, 6.97], [0, W - 0.1, 7.2], [d1 + 0.1, W - 0.1, 7.2]),
      ...nearOnly([...range(14).map((i) => K.on(F, X(0.1 + i * 0.15), X(0.12 + i * 0.15), 4.05, o.y0 - 0.14, 0.012, o.rib)), ...[0.06, d1 - 0.06].map((d) => K.on(F, X(d - 0.06), X(d + 0.06), 6.5, 6.85, 0.16, o.rib))]),
    ];
  }
  function porch(o: { pier: readonly [colour: string, mortar: string, cap: string]; at: readonly [number, number]; beam: string; eave: string; top: string; floor: string; step: string; worn: string; steps: readonly [number, number]; rail: string; hand: string }): RoofPart[] {
    const b = P.b, r = 0.32, v = b - 0.36, d0 = o.at[0] + r, d1 = o.at[1] - r, n = Math.round((d1 - d0) / 0.105);
    return [
      slab(0, W, END, b, 0, y, o.floor), ...o.at.flatMap((d) => [K.block4(X(d) - r, v - r, X(d) + r, v + r, 0, P.beam - 0.1, o.pier[0], look.kind ?? 'brick', o.pier[1]), K.slab(X(d) - r - 0.05, v - r - 0.05, X(d) + r + 0.05, v + r + 0.05, P.beam - 0.1, P.beam, o.pier[2])]),
      slab(0, v - 0.18, END, v + 0.18, P.beam, P.top - 0.06, o.beam), slab(END - 0.3, W, END, v, P.beam, P.top - 0.06, o.beam), slab(0, W, END - 0.2, v - 0.1, P.top - 0.2, P.top - 0.12, '#a5abb5'), H(o.eave, ...[P.top - 0.12, P.top + 0.02].flatMap((z): P3[] => [[0, b + 0.3, z], [END + 0.25, b + 0.3, z], [0, W, z], [END + 0.25, W, z]])), H(o.top, [0, b + 0.27, P.top], [END + 0.22, b + 0.27, P.top], [0, W, P.top], [END + 0.22, W, P.top], [0, W, P.top + 0.22], [END, W, P.top + 0.22]),
      slab(d0, v - 0.06, d1, v + 0.06, 1.36, 1.43, o.rail), slab(d0, v - 0.06, d1, v + 0.06, 0.62, 0.7, o.rail), ...nearOnly(range(n).flatMap((i) => { const d = d0 + ((i + 0.5) * (d1 - d0)) / n, w = 0.026, q = (b0: number, z0: number, b1: number, z1: number): RoofPart => H(o.rail, ...[d - w, d + w].flatMap((u): P3[] => [[u, v + b0, z0], [u, v + b0 + 0.03, z0], [u, v + b1, z1], [u, v + b1 + 0.03, z1]])); return [q(0, 0.68, 0.14, 0.92), q(0.14, 0.92, 0, 1.38)]; })),
      ...K.fence([[X(END - 0.06), v - r, y], [X(END - 0.06), W + 0.05, y]], 0.88, o.rail, { pitch: 0.12, width: 0.045 }),
      ...K.flight(...T.span(...o.steps), b, y, 3, 0.3, o.step, o.worn), ...o.steps.flatMap((d, i) => K.fence([[X(d + (i ? -0.04 : 0.04)), b - 0.02, y], [X(d + (i ? -0.04 : 0.04)), b + 0.72, 0.1]], 0.88, o.hand, { pitch: 0.17, width: 0.05, thick: 0.045 })),
    ];
  }
  const screen = (colour: string): RoofPart[] => wing(T.T, 0, W, P.b - 0.5, y, 2.6, 1.55, colour);
  return { ...T, crest, oriel, porch, screen, slab };
}
