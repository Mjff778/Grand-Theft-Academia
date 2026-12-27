import type { RoofPart } from '../../appearance/profile.ts';
import type { AB } from './baldwin-north-plan.ts';
import { twinKit, type TwinLook } from './spadina-harbord-twins.ts';

export const WHITE_BRICK = '#a7aaa5', SEAM = '#8a8d89', SLATES = '#5f6966', GREY = '#8f979a', BLACK = '#2b2c2d', BARE = '#7f7e74', SLATE_LINE = '#4b5452';
export const whiteLook: TwinLook = {
  brick: WHITE_BRICK, mortar: SEAM, surface: 'painted-brick', frame: '#5d6669', sill: '#6d7679', shade: '#6f706a', tiles: SLATES, line: SLATE_LINE, wood: BARE, dim: '#5a594f', panel: '#8c8b80', ring: [WHITE_BRICK, '#a5a89f', '#9fa3a0'], stones: { deep: 0.21, k: 22, rows: 2, hood: '#868e90' },
  base: { to: 1.35, colour: GREY, mortar: '#7a8285' }, skirt: { colour: '#85847a', line: '#5f5e55', kind: 'shingle', flare: 0.05 }, light: '#5d6669', sashes: BLACK, deck: '#55595a', void: '#2a2b2a',
};
type Twin = ReturnType<typeof twinKit>;
export function backWall(h: Twin, t: Parameters<typeof twinKit>[1]): RoofPart[] {
  const { K, X } = h, { eave, deck } = t.roof, b = t.back - 0.02, e = t.end, reach = (y: number): number => e - Math.max(0, (y - eave) / (deck.y - eave)) * (e - deck.d) - 0.12, l: AB = [Math.max(X(0), X(e)), b], r: AB = [Math.min(X(0), X(e)), b];
  return [
    K.hull(WHITE_BRICK, ...[b, b + 0.2].flatMap((v): [number, number, number][] => [[X(0), v, t.top - 0.1], [X(e), v, t.top - 0.1], [X(e), v, eave], [X(deck.d), v, deck.y - 0.08], [X(0), v, deck.y - 0.08]])), ...K.rows(l, r, t.top - 0.1, deck.y - 0.1, 15, (y) => { const p = X(0), q = X(reach(y)); return [Math.min(p, q), Math.max(p, q)]; }, { out: 0.17 }),
    K.hull(BARE, ...[b - 0.2, b - 0.26].flatMap((v): [number, number, number][] => [[X(e + 0.25), v, eave + 0.02], [X(deck.d), v, deck.y + 0.05], [X(e + 0.25), v, eave - 0.18], [X(deck.d), v, deck.y - 0.18]])), h.box(0, deck.d, b - 0.26, b - 0.18, deck.y - 0.16, deck.y + 0.06, BARE),
  ];
}
