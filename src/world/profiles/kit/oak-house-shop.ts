import type { RoofPart } from '../../appearance/profile.ts';
import { bar, letters, nearOnly, range, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { K } from './oak-house-tower.ts';
import { panes, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { OAK } from './spadina-bloor-plan.ts';

const { slab, on } = K, H = OAK.shop, RED = '#7d4034', JOINT = '#6d3a30', ORANGE = '#8f4c38', BUFF = '#c3a582', SLATE = '#34373b', GLASS = '#333d46', FRAME = '#3a3633';
const E = K.front(H.a0, H.a1, H.b1), S = K.west(H.a0, H.b0, H.b1), N = K.east(H.a1, OAK.core.b1, H.b1);
function arched(W: Side, p: number, y0: number, w: number, h: number): RoofPart[] {
  const s = W.s(p), y = y0 + h, r = w / 2, arch: Pt[] = [[s - r - 0.26, y - 0.12], [s + r + 0.26, y - 0.12], [s + r + 0.2, y + 0.2], [s + r * 0.5, y + 0.42], [s - r * 0.5, y + 0.42], [s - r - 0.2, y + 0.2]];
  return [panes(W.F, [[s, w, y0, y - 0.05]], FRAME, GLASS, [1], 0.05), W.F.solid(arch, -0.02, 0.13, BUFF), bar(W.F, s - r + 0.05, s + r - 0.05, y0 + h * 0.48, y0 + h * 0.48 + 0.07, 0.15, FRAME), ...nearOnly([-1, 1].map((k) => bar(W.F, s + k * (r + 0.15) - 0.13, s + k * (r + 0.15) + 0.13, y - 0.42, y - 0.1, 0.13, BUFF))), bar(W.F, s - r - 0.12, s + r + 0.12, y0 - 0.16, y0, 0.17, BUFF)];
}
export function shop(): RoofPart[] {
  const round: AB[] = [[H.a0, H.b0], [H.a0, H.b1], [H.a1, H.b1]], w = H.a1 - H.a0, E3 = [0.19, 0.5, 0.81].map((u) => H.a0 + u * w), top = H.top;
  return [
    K.course(round, 0, top, 0.05, RED, 'painted-brick', JOINT), K.course([[H.a1, H.b1], [H.a1, OAK.core.b1]], 0, top, 0.04, ORANGE, 'brick', '#8f4a37'),
    ...E3.flatMap((a) => [...arched(E, a, 10.95, 1.15, 2.15), ...arched(E, a, 6.55, 1.15, 2.5)]), ...[-8.5, -12.3, -16.4].flatMap((b) => [...arched(S, b, 10.95, 0.95, 2.1), ...arched(S, b, 6.75, 0.95, 2.3)]),
    ...[5.65, 10.5].map((y) => K.course(round, y, y + 0.22, 0.12, BUFF)), K.course(round, 12.42, 12.56, 0.09, BUFF, undefined, undefined, { closed: false }),
    K.course(round, top - 0.45, top - 0.05, 0.18, '#70382e'), K.course(round, top - 0.05, top + 0.28, 0.42, '#793c31', undefined, undefined, { depth: 0.8 }), ...nearOnly([...range(8).map((i) => bar(E.F, 0.3 + i * ((w - 0.6) / 7) - 0.09, 0.3 + i * ((w - 0.6) / 7) + 0.09, top - 0.6, top - 0.02, 0.36, '#70382e')), ...range(12).map((i) => bar(S.F, S.s(-1 - i * 1.55) - 0.09, S.s(-1 - i * 1.55) + 0.09, top - 0.6, top - 0.02, 0.36, '#70382e'))]),
    slab(H.a0 + 0.3, H.b0 + 0.2, H.a1 - 0.2, H.b1 - 0.4, top - 0.05, top + 0.05, '#6c6a66'), ...[-4.6, -10.7].flatMap((b) => [K.block4(H.a0 + 0.05, b - 0.5, H.a0 + 0.75, b + 0.5, top - 0.1, 16, RED, 'painted-brick', JOINT), slab(H.a0 - 0.02, b - 0.57, H.a0 + 0.82, b + 0.57, 15.7, 16.05, '#70382e')]),
    ...front(), ...side(), ...nearOnly([on(N, -4.6, -3.4, 1.2, 3.4, 0.1, '#1f2b52')]), ...letters(N.F, N.s(-4), 2.8, 0.2, 'OAK HOUSE', '#e3e3e6', 0.115, 1.0),
  ];
}
function front(): RoofPart[] {
  const wide = [[182.95, 185.2], [185.5, 187.7]] as const;
  return [
    K.course([[H.a0, -3.2], [H.a0, H.b1], [H.a1, H.b1]], 4.2, 4.95, 0.16, SLATE), K.course([[H.a0, -3.2], [H.a0, H.b1], [H.a1, H.b1]], 4.95, 5.2, 0.4, SLATE, undefined, undefined, { depth: 0.52 }), on(E, H.a0, H.a1, 0, 4.2, 0.09, SLATE), on(S, -3.2, H.b1, 0, 4.2, 0.09, SLATE),
    ...wide.flatMap(([p, q]) => [panes(E.F, [[E.s((p + q) / 2), q - p, 0.75, 3.25], [E.s((p + q) / 2), q - p, 3.32, 4.05]], SLATE, GLASS, [1], 0.12), ...nearOnly([on(E, p + 0.1, q - 0.1, 0.15, 0.62, 0.13, '#41454a')])]),
    ...K.door(K.lift(E, 0.08), 181.25, 182.35, 0.02, 3.0, { frame: '#1f2225', leaf: '#2b3035', panes: [[0.1, 0.12, 0.9, 0.95]] }), panes(E.F, [[E.s(181.8), 1.05, 3.1, 4.05]], SLATE, GLASS, [1], 0.12), panes(S.F, [[S.s(-1.75), 1.9, 0.75, 4.0]], SLATE, GLASS, [1], 0.12), ...number(E.F, E.s(181.42), 3.35, 0.3, '698', '#dad8d0', 0.24),
    ...[H.a0 + 0.12, 182.7, 185.35, H.a1 - 0.15].map((a) => on(E, a - 0.12, a + 0.12, 0, 4.9, 0.2, SLATE)),
  ];
}
function side(): RoofPart[] {
  const s = S.s(-7), row: Light[] = [[s, 3.7, 0.7, 3.6]];
  return [
    on(S, -8.95, -5.05, 0.55, 3.75, 0.1, SLATE), panes(S.F, row, SLATE, GLASS, [1, 1, 1], 0.12), ...arched(S, -12.3, 1.5, 0.95, 2.2), S.F.solid([[S.s(-4.7) - 0.75, 9.0], [S.s(-4.7) + 0.75, 9.0], [S.s(-4.7) + 0.5, 9.5], [S.s(-4.7) - 0.5, 9.5]], -0.02, 0.12, BUFF),
    on(S, -16.4, -14.0, 0.3, 3.5, 0.12, SLATE), panes(S.F, [[S.s(-15.2), 2.1, 0.8, 3.3]], SLATE, GLASS, [1, 1], 0.14), ...K.door(K.lift(S, 0.05), -18.2, -17.2, 0.05, 2.5, { frame: SLATE, leaf: '#4a3029', light: 0.5 }), S.F.solid([[S.s(-18.4), 2.5], [S.s(-17.0), 2.5], [S.s(-17.2), 2.85], [S.s(-17.7), 3.05], [S.s(-18.2), 2.85]], -0.02, 0.14, BUFF),
    ...K.pipe(S, -13.6, 0.1, OAK.shop.top - 0.5, '#5b5a57'),
  ];
}
