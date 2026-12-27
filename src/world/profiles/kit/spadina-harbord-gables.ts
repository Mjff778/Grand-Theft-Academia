import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { dormer } from './baldwin-north-gables.ts';
import { DARK, houseKit, nearOnly, range, type Look, type P3, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';
import { frontPath, type GableHouse } from './spadina-harbord-plan.ts';

export interface GableLook extends Look { tiles: string; line: string; hung: string; joint: string; trim: string; soffit: string; kind?: WallSurface }
export function gableKit(house: House, h: GableHouse, look: GableLook, out = 0.16) {
  const K = houseKit(house, look), { hull, slab, on } = K, G = h.gable, m = (G.y - G.foot) / G.half, face = h.front + out, path = frontPath(h), W = K.front(h.a0, h.a1, h.front), T = K.front(h.a0, h.a1, face);
  const up = (a: number): number => G.y - m * Math.abs(a - G.a), canted: Side = ((): Side => { const i = path.length === 3 && path[0]![1] < h.front ? 0 : 1, F = K.side(path[i]!, path[Math.min(i + 1, path.length - 1)]!).F; return { F, s: (x) => x }; })();
  function gable(o: { boards?: number; windows: readonly (readonly [a0: number, a1: number])[]; y0: number; y1: number; frame: string; ledge?: number }): RoofPart[] {
    const { trim, soffit } = look, l0 = G.a - G.half + 0.1, l1 = G.a + G.half - 0.1, first = o.windows[0]![0], last = o.windows[o.windows.length - 1]![1];
    for (const [p, q] of o.windows) K.sash({ s: T.s, F: K.lift(T, 0.05).F }, p, q, o.y0, o.y1, { sill: false, frame: look.frame });
    return [
      ...peak(K, [l0, face], [l1, face], { at: G.a, half: G.half, foot: G.foot, y: G.y }, h.tiles, look.hung, 'fishscale', look.joint), slab(l0 + 0.05, h.front - 0.05, l1 - 0.05, face - 0.02, h.tiles - 0.05, h.tiles + 0.02, soffit),
      ...verge(K, G.a, G.half, G.foot, G.y, face + 0.36, face, trim, o.boards ?? 0.28, soffit),
      on(T, first - 0.18, last + 0.18, o.y0 - 0.14, o.y1 + 0.16, 0.045, o.frame), on(T, first - 0.24, last + 0.24, o.y0 - 0.2, o.y0 - 0.1, 0.13, o.frame), on(T, first - 0.3, last + 0.3, o.y1 + 0.12, o.y1 + 0.24, 0.12, o.frame), ...(o.ledge ? [on(T, G.a - (G.y - 0.3 - o.ledge) / m, G.a + (G.y - 0.3 - o.ledge) / m, o.ledge, o.ledge + 0.1, 0.16, trim)] : []),
    ];
  }
  function roof(b0 = h.back - 0.2): RoofPart[] {
    const l = G.a - G.half, r = G.a + G.half, e = [h.a0 + 0.02, h.a1 - 0.02] as const, y0 = h.top - 0.1;
    return [
      ...K.pitched('b', G.a, l, r, b0, face + 0.32, G.y, G.foot, look.tiles, look.line, { thick: 0.15, pitch: 0.21 }), hull(look.brick, ...[b0 + 0.25, h.front - (h.cut ? 1.25 : 0.02)].flatMap((b): P3[] => [[e[0], b, y0], [e[1], b, y0], [e[0], b, up(e[0]) - 0.14], [e[1], b, up(e[1]) - 0.14], [G.a, b, G.y - 0.14]])),
      ...([[l, -1], [r, 1]] as const).flatMap(([a, k]): RoofPart[] => [hull(look.trim, ...[b0, face + 0.3].flatMap((b): P3[] => [[a, b, G.foot - 0.13], [a + k * 0.09, b, G.foot - 0.1], [a + k * 0.11, b, G.foot + 0.02], [a, b, G.foot + 0.02]])), hull(look.soffit, ...[b0 + 0.05, h.front - (h.cut ? 1.2 : 0.1)].flatMap((b): P3[] => [[a, b, G.foot - 0.14], [k < 0 ? h.a0 : h.a1, b, G.foot - 0.14], [k < 0 ? h.a0 : h.a1, b, G.foot - 0.05], [a, b, G.foot - 0.05]]))]),
    ];
  }
  const backGable = (colour = look.brick): RoofPart[] => peak(K, [h.a1, h.back], [h.a0, h.back], { at: G.a, half: G.half, foot: G.foot, y: G.y }, h.top - 0.05, colour, look.surface ?? 'brick', look.mortar);
  function sideDormer(k: 1 | -1, b: number, w: number, eave: number, y: number, o: { frame?: string; side?: string } = {}): RoofPart[] {
    const a = (k > 0 ? h.a1 - 0.55 : h.a0 + 0.55), S = k > 0 ? K.east(a, b - w / 2, b + w / 2) : K.west(a, b - w / 2, b + w / 2), foot = up(a) - 0.1, meet = (v: number): number => G.a + (k * (G.y - v)) / m - k * 0.1, over = 0.16, half = w / 2 + over, x = a + k * 0.22, slate = o.side ?? '#5d5a56';
    K.sash(S, b - w * 0.32, b + w * 0.32, foot + 0.35, eave - 0.08, { frame: o.frame ?? '#b9b6ab', sill: false });
    return [
      hull(slate, ...[-1, 1].flatMap((j): P3[] => [[a, b + (j * w) / 2, foot], [a, b + (j * w) / 2, eave], [meet(eave), b + (j * w) / 2, eave], [meet(foot), b + (j * w) / 2, foot]]), [a, b, y - 0.1], [meet(y - 0.1), b, y - 0.1]),
      ...([-1, 1] as const).flatMap((j) => K.slope([[x, b + j * half, eave - 0.06], [x, b, y], [meet(y), b, y], [meet(eave - 0.06), b + j * half, eave - 0.06]], look.tiles, look.line, 0.08)), ...([-1, 1] as const).map((j) => hull(look.trim, ...[x + k * 0.03, x - k * 0.03].flatMap((v): P3[] => [[v, b + j * half, eave - 0.04], [v, b, y + 0.02], [v, b + j * half, eave - 0.2], [v, b, y - 0.18]]))),
    ];
  }
  const chimney = (a: number, b: number, y: number, w = 0.5, d = 0.8, pots = 1, colour = look.brick): RoofPart[] => K.stack(a, b, w, d, up(a) - 0.6, y, colour, look.mortar, look.shade ?? DARK, pots);
  const along = (k: 1 | -1, at: readonly number[], rows: readonly (readonly [number, number])[], w = 0.8): void => { const S = k > 0 ? K.east(h.a1, h.back, h.front) : K.west(h.a0, h.back, h.front); for (const b of at) for (const [y0, y1] of rows) K.sash(S, b - w / 2, b + w / 2, y0, y1); };
  const teeth = (y: number, h0: number, colour: string, o = 0.14, pitch = 0.32): RoofPart[] => nearOnly(path.slice(1).flatMap((r, i) => { const S = K.side(path[i]!, r), L = S.F.length, n = Math.max(1, Math.round(L / pitch)); return range(n).map((j) => { const s = ((j + 0.5) * L) / n; return S.F.solid([[s - 0.06, y], [s + 0.06, y], [s + 0.06, y + h0], [s - 0.06, y + h0]], -0.03, o, colour); }); }));
  return { ...K, K, G, m, face, path, W, T, canted, up, gable, roof, backGable, sideDormer, chimney, along, teeth };
}
export { dormer };
