import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { GLASS, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { NO_RED, RED as H } from './kit/cecil-north-plan.ts';
import { glasgow } from './kit/glasgow-street-pieces.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PAINT = '#8a4038', SEAM = '#7c3932', SLATE = '#3f464d', TILES = '#5f4a3d', LINE = '#4d3b30', WHITE = '#cbccc9', TIMBER = '#3a302b';
const h = glasgow(NO_RED, { brick: PAINT, mortar: SEAM, surface: 'painted-brick', frame: SLATE, sill: SLATE, shade: '#6f3631' }), { K, slab, on, hull } = h, W = H.wall, c = H.ridge.a;

const front = (): RoofPart[] => {
  const S = K.lift(K.front(H.a0, H.a1, W), 0.03);
  K.sash(S, -70.98, -70.2, 3.95, 5.0); K.sash(S, -69.42, -69.02, 3.95, 5.0); K.sash(S, -67.75, -66.82, 3.75, 5.0); K.sash(S, -72.2, -71.32, 1.25, 2.55); K.sash(S, -70.95, -70.25, 1.22, 2.3); K.sash(S, -69.48, -68.92, 1.22, 2.35, { frame: WHITE }); K.sash(S, -67.42, -66.78, 1.3, 2.7, { frame: WHITE, sill: false }); K.sash(S, -66.52, -65.88, 1.3, 2.7, { frame: WHITE, sill: false });
  return [
    ...crown(S, -72.2, -71.32, 2.55, 0.1, SLATE, SEAM, { shade: '#7d3b35' }), ...crown(S, -67.46, -65.84, 2.72, 0.14, '#26282a', SEAM, { shade: '#7d3b35' }), on(S, -66.78, -66.52, 1.25, 2.72, 0.05, '#26282a'), on(S, -67.46, -65.84, 0.72, 1.28, 0.04, '#26282a'), on(S, -67.6, -65.7, 0.58, 0.72, 0.13, SLATE), ...nearOnly([on(S, -70.6, -69.7, 0.05, 0.5, 0.01, '#8a5a44')]),
    K.course([[H.a0, W], [H.a1, W]], 5.1, 5.24, 0.08, PAINT), K.course([[H.a0, W], [H.a1, W]], 5.24, 5.42, 0.16, '#7c3932'), ...nearOnly(range(32).map((i) => on(S, H.a0 + 0.12 + i * 0.3, H.a0 + 0.27 + i * 0.3, 5.0, 5.12, 0.09, '#7c3932'))), on(S, H.a0, H.a0 + 0.4, 0, 5.1, 0.06, PAINT), on(S, H.a1 - 0.4, H.a1, 0, 5.1, 0.06, PAINT),
  ];
};
const roof = (): RoofPart[] => {
  const half = -H.a0 + c, f = W + 0.42, r = H.back - 0.3, y = H.eave, knee = 3.6, ky = 6.35, side = (k: 1 | -1): RoofPart[] => { const e = c + k * (half + 0.45), n = c + k * knee; return [...K.slope([[e, f, y], [n, f, ky], [n, r, ky], [e, r, y]], TILES, LINE, 0.12), ...K.slope([[n, f, ky], [c, f, H.ridge.y], [c, r, H.ridge.y], [n, r, ky]], TILES, LINE, 0.12)]; };
  const S = K.lift(K.front(c - knee, c + knee, W + 0.06), 0.02), m = (H.ridge.y - ky) / knee, board = (p: number, y0: number, q: number, y1: number): RoofPart => { const s = S.s(p), t = S.s(q); return S.F.solid([[s, y0], [t, y1], [t, y1 + 0.13], [s, y0 + 0.13]], -0.02, 0.05, TIMBER); };
  K.sash(S, c - 0.42, c + 0.42, 6.35, 7.75, { frame: WHITE, sill: TIMBER });
  return [
    ...side(1), ...side(-1), ...[W + 0.05, H.back + 0.2].map((b) => hull(LINE, ...[b, b - 0.2].flatMap((v): P3[] => [[c - half, v, y - 0.05], [c + half, v, y - 0.05], [c - knee, v, ky - 0.12], [c + knee, v, ky - 0.12], [c, v, H.ridge.y - 0.14]]))), hull(TILES, [c - half - 0.4, W, y - 0.08], [c + half + 0.4, W, y - 0.08], [c - half - 0.4, f, y - 0.02], [c + half + 0.4, f, y - 0.02], [c - half, W + 0.05, 5.95], [c + half, W + 0.05, 5.95]),
    ...verge(K, c, knee, ky, H.ridge.y, f + 0.04, W + 0.06, TIMBER, 0.2, '#6b5a4e'), board(c - knee + 0.4, 6.05, c + knee - 0.4, 6.05), ...nearOnly([board(c - 1.9, 7.55, c - 0.55, 7.55), board(c + 0.55, 7.55, c + 1.9, 7.55), ...[-2.4, -1.5, 1.5, 2.4].map((d) => on(S, c + d - 0.07, c + d + 0.07, 6.1, H.ridge.y - m * Math.abs(d) - 0.35, 0.05, TIMBER)), on(S, c - 0.56, c - 0.44, 6.1, 8.0, 0.05, TIMBER), on(S, c + 0.44, c + 0.56, 6.1, 8.0, 0.05, TIMBER)]),
    ...[H.a0 - 0.42, H.a1 + 0.42].map((a) => hull(TIMBER, [a - 0.05, r, y - 0.16], [a + 0.05, r, y - 0.16], [a - 0.05, f, y - 0.16], [a + 0.05, f, y - 0.16], [a - 0.05, r, y - 0.02], [a + 0.05, r, y - 0.02], [a - 0.05, f, y - 0.02], [a + 0.05, f, y - 0.02])), slab(c + 1.4, -5.6, c + 1.55, -5.45, 7.4, 8.4, '#5b5f61'),
  ];
};
const back = (): RoofPart[] => {
  const S = K.lift(K.east(H.a1, H.back, W), 0.03), N = K.lift(K.west(H.a0, H.back, W), 0.03), B = K.lift(K.back(-73.05, -65.4, -10.4), 0.03);
  K.sash(S, -3.5, -2.7, 3.75, 5.0); K.sash(S, -5.3, -4.6, 3.75, 4.9); K.sash(N, -3.4, -2.6, 3.8, 5.0); K.sash(N, -6.8, -6.0, 3.8, 5.0); K.sash(N, -6.8, -6.0, 1.2, 2.5); K.sash(B, -72.0, -71.1, 1.1, 2.2);
  return [...deck(K, -73.05, -10.4, -65.4, H.back, 2.8, '#54575a', '#5b4038'), ...K.door(B, -67.6, -66.7, 0.1, 2.2, { frame: SLATE, leaf: '#5b3a33' }), ...K.door(N, -4.9, -4.0, 0.12, 2.3, { frame: SLATE, leaf: '#4b3a36', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }), ...K.pipe(S, -8.7, 0.2, 5.3, '#4a3a34')];
};

export default {
  osm: NO_RED.osm, name: 'Red house, Glasgow Street', style: 'blank', wall: PAINT, roof: TILES, trim: SLATE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(H.a0, -4.45), width: 0.85, height: 2.2, shape: 'rect' }],
  roofParts: [...front(), ...roof(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
