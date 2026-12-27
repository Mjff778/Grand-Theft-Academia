import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, disc, GLASS, nearOnly, painted, range, stroke, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { gable } from './kit/baldwin-north-gables.ts';
import { BLUE, H73 as H, NO_73, TERRACE } from './kit/cecil-south-plan.ts';
import { canted, outhouse, pent, pillar, rowHouse } from './kit/cecil-south-row.ts';
import { tag } from './kit/shop-walls.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';

const PAINT = '#7f8797', SEAM = '#737b8a', WHITE = '#c9cac7', BROWN = '#463835', TILES = '#5a5e61', LINE = '#484c4f', MAROON = '#5f4746', TAN = '#947966', BLOCK = '#9094a0', PORCH = H.porch, G = H.gable;
const h = rowHouse(NO_73, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#4d566a' }, [H.a0, H.a1 + 0.18], BLUE, { tiles: TILES, line: LINE }), { K, slab, hull, S } = h, F = h.wall;

const front = (): RoofPart[] => {
  const W = K.lift(K.front(H.step, H.a1, H.front), 0.02), over = H.front + 0.22, { near, mid, far } = canted(K, H.bay);
  K.sash(W, 63.22, 63.98, 4.55, 6.15, { frame: BROWN, sill: '#737b8a' }); K.sash(F, 60.66, 61.42, 4.6, 6.2, { sill: BROWN }); K.sash(mid, 62.9, 63.86, 1.4, 3.02); for (const T of [near, far]) K.sash(T, T.F.length / 2 - 0.27, T.F.length / 2 + 0.27, 1.4, 3.02);
  return [
    ...h.slopes({ trim: WHITE, gutter: WHITE, eaves: [[H.a0, G.a - G.half - 0.05]], open: [G.a - G.half, G.a + G.half, S.front[0] - 0.42], ends: [[H.a1, 1, { colour: MAROON, kind: 'siding', mortar: '#4e3a3a' }]] }), ...gable(K, G, H.front, 6.3, [H.step, H.a1], S, TILES, LINE, 0.22), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, over + 0.05, H.front, '#6b7790', 0.16),
    K.on(W, 63.08, 64.12, 4.45, 6.28, 0.02, BROWN), K.on(F, 60.55, 61.53, 4.5, 6.32, 0.02, BROWN), K.on(mid, 62.78, 63.98, 1.28, 3.12, 0.02, BROWN), ...[near, far].map((T) => K.on(T, T.F.length / 2 - 0.39, T.F.length / 2 + 0.39, 1.28, 3.12, 0.02, BROWN)), ...K.stack(62.35, 0.4, 0.5, 0.7, 7.0, 9.0, '#7a4738', '#693c30', '#6a4033', 1), ...K.pipe(F, 61.5, 4.3, 6.3, WHITE, 0.25),
    ...K.door(F, 60.75, 61.55, PORCH.floor, 2.95, { frame: '#8f959f', leaf: '#a9abab', knob: 'l' }),
  ];
};
const porch = (): RoofPart[] => {
  const b = PORCH.b - 0.12, a1 = H.a1 + 0.3;
  return [
    ...pent(K, 60.5, a1, TERRACE.wall + 0.02, PORCH.b, 3.42, 4.32, { tiles: TILES, line: LINE }, '#a9a79b'), hull(WHITE, ...[a1 - 0.12, a1 - 0.06].flatMap((a): P3[] => [[a, TERRACE.wall, 3.3], [a, PORCH.b + 0.2, 3.3], [a, TERRACE.wall, 4.2]])), ...[60.62, 61.75, 64.95, 66.12].flatMap((a) => pillar(K, a, b, PORCH.floor, 3.12, PAINT, undefined, 0.14)),
    slab(60.47, TERRACE.wall, H.a1, PORCH.b + 0.02, 0, PORCH.floor, CONCRETE), ...K.flight(60.6, 61.75, PORCH.b + 0.02, PORCH.floor, 3, 0.3, CONCRETE), ...K.pipe(K.lift(K.front(60, 67, PORCH.b), 0.05), 66.4, 0.2, 3.4, '#4a3a37'),
  ];
};
const side = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, TERRACE.back, H.front), 0.09), at = (b: number): number => E.s(b);
  K.sash(E, -0.35, 0.55, 1.05, 2.85); K.sash(E, -5.6, -4.9, 1.3, 2.7, { frame: BROWN }); K.sash(E, -3.55, -2.8, 4.6, 5.95);
  return [
    K.course([[H.a1, H.front], [H.a1, TERRACE.back]], 0.35, 3.05, 0.08, '#808895', 'siding', '#6f7683', { closed: true }), K.course([[H.a1, H.front], [H.a1, TERRACE.back]], 3.05, 6.45, 0.08, MAROON, 'siding', '#4e3a3a', { closed: true }), K.course([[H.a1, H.front], [H.a1, TERRACE.back]], 0, 0.35, 0.12, '#a2a19b'), K.on(E, -0.47, 0.67, 0.95, 2.95, 0.02, BROWN),
    ...nearOnly([...tag(E.F, at(-1.0), 1.0, 4, 0.75, '#2c2f36', '', 3, 0.03, 0.08), ...tag(E.F, at(-1.0), 0.45, 5, 0.42, '#2c2f36', '', 7, 0.03, 0.09), ...tag(E.F, at(-6.0), 1.2, 1, 1.4, '#c3c7cc', '#2f5a5e', 5, 0.03, 0.12)]),
  ];
};
const back = (): RoofPart[] => {
  const w = H.wing, d = H.deck, x = H.shed, E = K.lift(K.east(w.a1, w.b, TERRACE.back), 0.09), B = K.lift(K.back(w.a0, w.a1, w.b), 0.09), L = K.lift(K.east(x.a1, x.b0, x.b1), 0.09), R = K.lift(K.back(x.a0, x.a1, x.b0), 0.09), boards = { colour: TAN, kind: 'siding', mortar: '#806857' } as const, s = L.s(x.b1 - 1.35), y = 2.35, rail = '#7d7568';
  K.sash(E, -8.9, -8.3, 4.5, 5.5); K.sash(E, -11.0, -10.35, 4.5, 5.6, { frame: '#2b2c2e', sill: '#2b2c2e' }); K.sash(E, -8.9, -8.2, 1.6, 2.6); K.sash(E, -11.3, -10.5, 1.6, 2.6, { frame: '#2b2c2e', sill: false });
  return [
    ...h.behind(w, { deck: '#55585b', rim: '#4b3b37', coat: boards }), ...h.behind({ a0: w.a0, a1: w.a1, b: d.b, top: d.top }, { deck: '#857d70', rim: '#6d675c', from: w.b, coat: boards }), ...K.door(B, 61.6, 62.5, d.top + 0.05, 5.3, { frame: '#9b9c98', leaf: '#54524d', panes: [[0.12, 0.1, 0.88, 0.93]] }),
    ...K.fence([[w.a1 + 0.05, w.b, d.top], [w.a1 + 0.05, d.b - 0.05, d.top], [w.a0 + 0.1, d.b - 0.05, d.top]], 1.0, rail, { pitch: 0.14, width: 0.045, thick: 0.04 }), ...h.light('back', 62.0, 62.8, 7.3, 8.4), ...h.light('back', 64.2, 65.0, 7.3, 8.4),
    ...outhouse(K, x.a0, x.b0, x.a1, x.b1, x.top, 3.25, { tiles: '#3f4244', line: '#35383a' }, BLOCK, '#3f4244', { pent: 'b' }), K.course([[x.a0, x.b1], [x.a1, x.b1], [x.a1, x.b0], [x.a0, x.b0], [x.a0, x.b1]], 0, x.top - 0.03, 0.08, BLOCK, 'stone', '#7e828d'),
    ...painted(L.F, [disc(s, y, 0.36, 14)], '#2a2b2c', 0.015), ...painted(L.F, [disc(s, y, 0.32, 14)], '#c9a93a', 0.025), ...nearOnly(painted(L.F, [disc(s - 0.1, y + 0.1, 0.035, 6), disc(s + 0.1, y + 0.1, 0.035, 6), ...range(5).map((i): Pt[] => { const t = (i: number): Pt => { const v = Math.PI * (1.15 + i * 0.14); return [s + 0.19 * Math.cos(v), y + 0.02 + 0.19 * Math.sin(v)]; }, p = t(i), q = t(i + 1); return stroke([p[0], p[1], q[0], q[1], 0.03, 0.03]); })], '#26282a', 0.035)),
    ...tag(L.F, L.s(x.b1 - 2.0), 0.7, 4, 1.1, '#8d2f43', '', 2, 0.015, 0.09), ...tag(L.F, L.s(x.b1 - 0.6), 0.35, 3, 0.7, '#2b2d30', '', 9, 0.025, 0.1), ...tag(R.F, R.s(x.a1 - 0.5), 0.5, 4, 1.3, '#3d62a3', '#d0d3d6', 6, 0.015, 0.2),
    ...K.boards([66.1, -7.9], [66.1, -18.5], 1.5, '#7c705f', '#5f5547'), ...K.fence([[66.1, -7.9, 1.5], [66.1, -13.2, 1.5], [66.1, -18.5, 1.5]], 0.38, '#7c705f', { pitch: 0.08, width: 0.03, foot: 0.02 }), ...nearOnly(tag(K.lift(K.east(66.1, -18.5, -7.9), 0.05).F, 2.0, 0.4, 4, 0.7, '#7d2f38', '', 4, 0.0, 0.08)),
  ];
};

export default {
  osm: NO_73.osm, name: '73 Cecil Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(61.15, TERRACE.wall), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...side(), ...back(), K.paving(60.65, 4.15, 61.7, 4.3, CONCRETE), ...K.boards([62.6, 4.62], [66.2, 4.62], 0.85, '#8f8371', '#73695a'), ...K.joinery()],
} satisfies BuildingProfile;
