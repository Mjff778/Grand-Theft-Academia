import type { RoofPart } from '../../appearance/profile.ts';
import { carved, crown } from './baldwin-north-gables.ts';
import { disc, IRON, LINING, nearOnly, painted, range, shrub, type P3 } from './baldwin-north-pieces.ts';
import { dustbin } from './baldwin-south-pieces.ts';
import { scrolled } from './beverley-south-pieces.ts';
import { pent } from './cecil-south-row.ts';
import { scrawl } from './henry-west-scrawls.ts';
import { chainLink } from './huron-baldwin-yard.ts';
import { bricks, framed, rearGable, scrolls, terraceHouse } from './oxford-row.ts';
import { deck, pickets } from './spadina-willcocks-bays.ts';
import { number } from './spadina-bloor-signs.ts';
import { burner } from './west-edge-paint.ts';
import { OXFORD as O } from './west-edge-plan.ts';

const BROWN = '#392c27', TILES = '#5c6662', LINE = '#4b5451', FLOOR = '#98928a';

const W11 = '#c9c6bc', M11 = '#b1aea4', WHITE = '#cfcec9', PIER = '#8c4434', PIERLINE = '#a8948a';
export function no11(): RoofPart[] {
  const T = terraceHouse('n11', { brick: W11, mortar: M11, kind: 'painted-brick', frame: WHITE, sill: WHITE, tiles: TILES, line: LINE, board: BROWN, gutter: BROWN, soffit: LINING, verge: '#b4b7ba' }), { K, F, a0, a1 } = T, b = 2.3, floor = 0.5, beam = 3.26, P = K.front(a0 + 0.1, a1 - 0.05, b);
  K.sash(F, -21.72, -20.9, 4.6, 6.24, { rail: 0.32 }); K.sash(F, -19.1, -17.85, 4.55, 6.38, { rail: 0.32 }); K.sash(F, -19.64, -19.21, 1.6, 3.25, { rail: 0.36 }); K.sash(F, -18.69, -17.8, 1.6, 3.25, { rail: 0.36 }); K.sash(F, -17.36, -17.1, 1.6, 3.25, { rail: 0.36 }); K.sash(K.back(-21.6, -17.3, O.wing.n11[2]), -20.4, -19.2, 4.0, 5.4);
  return [
    ...T.top(), ...framed(F, -21.72, -20.9, 4.6, 6.24, 0.1, WHITE), ...framed(F, -19.1, -17.85, 4.55, 6.38, 0.08, WHITE), ...crown(F, -19.18, -17.77, 6.46, 0.24, WHITE, '#d3d1c9', { deep: 0.1, out: 0.05 }), ...K.pipe(F, a0 + 0.12, 4.3, 6.2, BROWN, 0.35), ...K.pipe(F, -20.2, 4.4, 5.3, '#bdbbb4'),
    ...pent(K, a0 + 0.05, a1 + 0.1, 0, b, 3.8, 4.38, { tiles: TILES, line: LINE }, BROWN, [0, 0.5]), K.slab(a0 + 0.1, b - 0.14, a1 - 0.05, b, beam, 3.66, '#b9b8b3'), ...nearOnly(range(26).map((i) => K.on(P, a0 + 0.2 + i * 0.205, a0 + 0.212 + i * 0.205, beam + 0.02, 3.64, 0.008, '#94928d'))),
    ...[a0 + 0.42, a1 - 0.18].flatMap((a) => [K.block4(a - 0.21, b - 0.42, a + 0.21, b, 0, beam + 0.02, PIER, 'brick', PIERLINE)]), K.block4(-20.5, b - 0.4, -20.08, b, 0, 1.9, PIER, 'brick', PIERLINE), K.slab(-20.55, b - 0.45, -20.03, b + 0.05, 1.9, 2.0, '#a39c92'),
    K.slab(a0 + 0.1, 0, a1 - 0.05, b, 0, floor, FLOOR), ...K.fence([[-20.05, b - 0.12, floor], [a1 - 0.4, b - 0.12, floor]], 1.15, WHITE, { pitch: 0.12, width: 0.03 }), ...K.fence([[a1 - 0.1, b - 0.3, floor], [a1 - 0.1, 0.1, floor]], 1.15, WHITE, { pitch: 0.12, width: 0.03 }), ...T.steps(-21.6, -20.55, b, floor, 3, '#7c7068', '#8f8379'), ...[-21.65, -20.5].flatMap((a) => K.fence([[a, b, floor], [a, b + 0.65, 0.17]], 0.9, '#a58a62', { pitch: 0.2, width: 0.05, thick: 0.05 })),
    ...K.door(F, -21.81, -20.83, floor, 3.3, { frame: WHITE, leaf: '#c4c2bc', panes: [[0.2, 0.42, 0.42, 0.9], [0.58, 0.42, 0.8, 0.9]], light: 0.58, knob: 'r' }), ...framed(F, -19.64, -19.21, 1.6, 3.25, 0.07, WHITE, 0.03), ...framed(F, -18.69, -17.8, 1.6, 3.25, 0.07, WHITE, 0.03), ...framed(F, -17.36, -17.1, 1.6, 3.25, 0.07, WHITE, 0.03), ...nearOnly([K.on(F, -20.62, -20.36, 1.75, 2.2, 0.14, '#6f7371'), K.on(F, -20.5, -20.47, 2.2, 3.4, 0.06, '#6f7371')]), ...number(F.F, F.s(-20.4), 2.6, 0.12, '11', '#4b4844', 0.03),
    ...rearGable(T, -21.6, -17.3, O.wing.n11[2], O.back, O.wing.n11[3] + 0.02, 6.65, W11, M11, WHITE, 'siding'), ...deck(K, -21.7, O.shed.n11[2], -17.2, O.wing.n11[2], O.shed.n11[3], '#5a5650', '#cfccc4', 0.12), K.course([[-17.2, O.shed.n11[2]], [-21.7, O.shed.n11[2]]], 0, 3.0, 0.015, '#b9b4a6', 'siding', '#9c978a'),
    K.paving(-22.25, b, -16.95, O.fence, '#8a6a5a', 0.112), ...bricks(K, -22.2, b, -17.0, O.fence, 0.112, '#6a5047'),
    ...pickets(K, [[-22.2, 3.4], [-22.2, O.fence], [-21.35, O.fence]], 1.0, WHITE, { pitch: 0.12, width: 0.032 }), ...pickets(K, [[-21.2, O.fence], [-17.0, O.fence], [-17.0, b + 0.4]], 1.0, WHITE, { pitch: 0.12, width: 0.032 }), ...dustbin(K, -17.45, 4.6, '#26282b'), ...dustbin(K, -17.45, 3.7, '#26364a'), K.slab(-19.5, 2.55, -18.8, 3.2, 0, 0.75, '#4b4e50'), ...K.joinery(),
  ];
}

const C9 = '#bcac7c', M9 = '#a3946a', TAN = '#a8966a', JADE = '#7d9a83';
export function no9(): RoofPart[] {
  const T = terraceHouse('n9', { brick: C9, mortar: M9, kind: 'painted-brick', frame: BROWN, sill: '#8d8066', tiles: TILES, line: LINE, board: BROWN, gutter: BROWN, soffit: '#6d6257', verge: BROWN }), { K, F, G, a0, a1 } = T, g = G!, b = 2.3, floor = 0.45, beam = 3.18, P = K.front(a0, a1, b), Y = K.front(g.a - g.half, g.a + g.half, 0.41), c = Y.s(g.a);
  const m = (g.y - g.foot) / g.half;
  const verge = (): RoofPart[] => [
    ...carved(Y.F, c, g, 0.36, [[0, 0.96], [0.2, 0.92], [0.34, 1.24], [0.52, 1.4], [0.66, 1.78], [0.84, 1.98], [0.98, 2.34], [1.16, 2.54], [1.3, 2.9], [1.46, 3.02]], -0.03, 0.02, WHITE), ...nearOnly(([-1, 1] as const).flatMap((k) => range(7).map((i) => { const x = 0.22 + i * 0.2; return Y.F.solid(disc(c + k * x, g.y - 0.66 - m * x, 0.085, 7), -0.03, 0.026, WHITE); }))), ...nearOnly(painted(Y.F, ([-1, 1] as const).flatMap((k) => range(7).map((i) => { const x = 0.3 + i * 0.18; return disc(c + k * x, g.y - 0.48 - m * x, 0.045, 6); })), '#8d8570', 0.028)),
    Y.F.solid([[c - 0.055, g.y - 1.45], [c + 0.055, g.y - 1.45], [c + 0.055, g.y - 0.35], [c - 0.055, g.y - 0.35]], -0.04, 0.05, WHITE), ...nearOnly([Y.F.solid(disc(c, g.y - 1.5, 0.08, 8), -0.04, 0.055, WHITE)]),
  ];
  K.sash(F, -27.42, -26.53, 4.6, 6.3, { rail: 0.55 }); K.sash(F, -24.82, -23.5, 4.61, 6.45, { rail: 0.5 }); K.sash(F, -25.72, -25.2, 1.2, 3.0, { rail: 0 }); K.sash(F, -24.95, -23.95, 1.17, 3.04, { rail: 0.42 }); K.sash(F, -23.54, -22.92, 1.17, 3.04, { rail: 0.42 }); K.sash(K.back(-27.4, -22.8, O.wing.n9[2]), -25.6, -24.6, 3.9, 5.5, { sill: '#8b8378' });
  return [
    ...T.top(), ...verge(), ...framed(F, -27.42, -26.53, 4.6, 6.3, 0.08, BROWN), ...framed(F, -24.82, -23.5, 4.61, 6.45, 0.09, BROWN), ...crown(F, -24.9, -23.42, 6.52, 0.3, BROWN, JADE, { deep: 0.2, out: 0.05 }), ...scrolls(F, -27.38, -26.57, 6.28, 0.16, 0.42, WHITE, 0.1), ...scrolls(F, -24.76, -23.56, 6.42, 0.16, 0.5, WHITE, 0.1), ...nearOnly([K.on(F, -24.24, -24.08, 6.95, 7.3, 0.07, JADE), F.F.solid(disc(F.s(-24.16), 7.12, 0.1, 8), 0, 0.08, '#c9b98a')]), K.on(F, -24.52, -23.82, 7.42, 8.0, 0.03, M9), K.on(F, -24.46, -23.88, 7.48, 7.94, 0.04, C9),
    ...K.fence([[-27.5, 0.05, 4.55], [-27.5, 0.24, 4.55], [-26.45, 0.24, 4.55], [-26.45, 0.05, 4.55]], 0.55, IRON, { pitch: 0.1 }), ...nearOnly(painted(K.front(-27.5, -26.45, 0.26).F, range(5).map((i) => disc(0.12 + i * 0.2, 5.0, 0.055, 6)), '#a18a45', 0.012)), ...scrolled(K, [[-24.85, 0.16, 4.55], [-23.45, 0.16, 4.55]], 0.32, { band: 0.24 }), ...range(4).map((i) => K.hull(['#8c3a36', '#51643a', '#a9a59b', '#5b6d42'][i]!, ...range(6).flatMap((j): P3[] => { const t = j * 1.047, u = -24.6 + i * 0.3; return [[u + 0.13 * Math.cos(t), 0.14 + 0.06 * Math.sin(t), 4.62], [u + 0.08 * Math.cos(t), 0.14 + 0.05 * Math.sin(t), 4.82]]; }))),
    ...pent(K, a0 + 0.02, a1 + 0.05, 0, b, 3.86, 4.38, { tiles: TILES, line: LINE }, BROWN), K.slab(a0 + 0.05, b - 0.16, a1 - 0.02, b, beam, 3.72, TAN), ...nearOnly([...range(9).map((i) => K.on(P, a0 + 0.35 + i * 0.6, a0 + 0.36 + i * 0.6, beam, 3.72, 0.01, '#85754f')), K.on(P, -26.9, -26.36, 3.32, 3.64, 0.04, BROWN), K.on(P, -26.84, -26.42, 3.37, 3.59, 0.05, '#9da78c'), ...[-27.6, -25.9, -25.15, -24.3, -23.45, -22.7].flatMap((a) => [K.on(P, a - 0.12, a + 0.12, 3.36, 3.6, 0.02, JADE), K.on(P, a - 0.07, a + 0.07, 3.41, 3.55, 0.028, '#c6ba8e')])]),
    ...scrolls(K.lift(P, -0.08), -27.42, -26.22, beam + 0.02, 0.16, 0.2, WHITE, 0.02), ...scrolls(K.lift(P, -0.08), -25.85, -22.42, beam + 0.02, 0.2, 0.72, WHITE, 0.02),
    ...[-27.62, -26.03, -22.38].flatMap((a) => [K.hull(TAN, ...([[0.17, 1.36], [0.13, beam]] as const).flatMap(([r, y]): P3[] => [[a - r, b - 0.18 - r, y], [a + r, b - 0.18 - r, y], [a + r, b - 0.18 + r, y], [a - r, b - 0.18 + r, y]])), K.slab(a - 0.23, b - 0.41, a + 0.23, b + 0.05, 0, 1.36, '#53423a'), K.slab(a - 0.2, b - 0.38, a + 0.2, b + 0.02, beam - 0.12, beam + 0.01, '#b9ab7f')]),
    K.slab(a0 + 0.05, 0, a1 - 0.02, b, 0, floor, FLOOR), ...K.fence([[-25.8, b - 0.18, floor], [-22.62, b - 0.18, floor]], 0.85, '#9b6f42', { pitch: 0.13, width: 0.035, thick: 0.05, rail: 0.08 }), ...T.steps(-27.35, -26.3, b, floor, 3, '#8f897f', '#a19b91'), ...K.fence([[-26.25, b, floor], [-26.25, b + 0.62, 0.15]], 0.9, IRON, { pitch: 0.12 }),
    ...K.door(F, -27.67, -26.76, floor, 3.35, { frame: BROWN, leaf: '#5a463b', panes: [[0.18, 0.4, 0.82, 0.9]], light: 0.55 }), ...number(F.F, F.s(-26.5), 2.3, 0.18, '9', '#33302b', 0.03), ...nearOnly([K.on(F, -26.35, -26.15, 2.45, 2.8, 0.2, '#2b2a28')]), ...framed(F, -24.95, -23.95, 1.17, 3.04, 0.07, BROWN), ...framed(F, -23.54, -22.92, 1.17, 3.04, 0.07, BROWN),
    ...K.stack(-28.25, -4.6, 0.62, 0.62, 8.4, 10.9, '#7d4c3b', '#9b8577', '#8b8378', 1), ...rearGable(T, -27.4, -22.8, O.wing.n9[2], O.back, O.wing.n9[3] + 0.02, 6.85, '#8c7a63', '#6f604e', WHITE), ...rearGable(T, -27.2, -23.3, O.shed.n9[2], O.wing.n9[2], O.shed.n9[3] + 0.02, 3.75, '#93836b', '#74664f', WHITE),
    K.paving(-27.8, b, -22.45, O.fence, '#5a4f40', 0.112), K.paving(-27.1, b, -26.2, O.fence, '#a09a90', 0.118), ...scrolled(K, [[-27.8, O.fence - 0.02, 0.05], [-22.5, O.fence - 0.02, 0.05]], 1.08, { band: 0.2 }), ...[-27.8, -26.05, -24.3, -22.5].map((a) => K.slab(a - 0.06, O.fence - 0.08, a + 0.06, O.fence + 0.04, 0, 1.22, IRON)),
    ...nearOnly(range(46).map((i) => { const a = -23.6 + ((i * 37) % 23) * 0.045, d = 4.6 + ((i * 13) % 11) * 0.1, l = ((i * 7) % 9) * 0.07 - 0.28, h = 0.9 + ((i * 5) % 8) * 0.09; return K.hull(i % 3 ? '#b09a68' : '#957f52', [a, d, 0.1], [a + 0.05, d + 0.03, 0.1], [a + l, d + l * 0.6, h], [a + l + 0.03, d + l * 0.6 - 0.04, h * 0.96]); })), ...shrub(K, -25.4, 3.6, 0.45, 0.55, 44, ['#5e6a40', '#76824f', '#4b5534']), ...shrub(K, -24.6, 4.9, 0.35, 0.4, 45, ['#5e6a40', '#76824f', '#4b5534']), ...K.joinery(),
  ];
}

const C7 = '#c5bba4', M7 = '#aba28d', TIMBER = '#7e7a68', RED7 = '#8a3f3c', REDLINE = '#743230', PINK = '#c0608c', TEAL = '#6fc0b4';
export function no7(): RoofPart[] {
  const T = terraceHouse('n7', { brick: C7, mortar: M7, kind: 'painted-brick', frame: BROWN, sill: '#a39a86', tiles: TILES, line: LINE, board: '#b3b2ab', gutter: BROWN, soffit: LINING, verge: '#b3b2ab' }), { K, F, a0, a1 } = T, b = 2.3, floor = 0.5, beam = 3.36, over = 0.42;
  K.sash(F, -30.1, -29.03, 4.7, 6.45, { rail: 0 }); K.sash(F, -30.73, -30.33, 1.36, 3.2, { rail: 0.4 }); K.sash(F, -29.81, -29.05, 1.36, 3.2, { rail: 0.4 }); K.sash(F, -28.59, -28.3, 1.36, 3.2, { rail: 0.4 });
  const L = K.lift(K.west(a0, O.shed.n7[2], 0), 0.05), [wb, wt, sb, st] = [O.wing.n7[2], O.wing.n7[3], O.shed.n7[2], O.shed.n7[3]], ridge = O.roof.ridge, R = K.back(-33.42, -28.3, wb), Q = K.back(-33.42, -28.9, sb);
  const side = (): RoofPart[] => {
    const slope = (d: number): number => (d > ridge[0] ? ridge[1] - ((d - ridge[0]) / (0.45 - ridge[0])) * (ridge[1] - 6.5) : ridge[1] - ((ridge[0] - d) / (ridge[0] + 9.6)) * (ridge[1] - 6.4)), rows = 11, y0 = 6.3, h = (ridge[1] - 0.2 - y0) / rows, at = (y: number, k: 1 | -1): number => { let d: number = ridge[0]; while (slope(d) - 0.2 > y && d < 0 && d > -9.2) d += k * 0.05; return Math.max(-9.2, Math.min(0, d)); };
    K.sash(K.lift(K.west(a0, -14.1, -9.2), 0.07), -12.4, -11.1, 0.95, 2.95, { rail: 0.32, sill: '#6b332f' }); K.sash(L, -8.3, -7.5, 1.0, 2.7, { rail: 0.5, sill: '#6b332f' }); K.sash(L, -11.6, -10.8, 3.8, 5.2, { rail: 0.5, sill: '#6b332f' }); K.sash(L, -5.4, -4.5, 4.0, 5.6, { rail: 0.5, sill: '#6b332f' });
    return [
      K.hull(RED7, ...[a0 - 0.012, a0 + 0.2].flatMap((v): P3[] => [[v, -9.2, y0 - 0.1], [v, 0, y0 - 0.1], [v, -9.2, slope(-9.2) - 0.2], [v, 0, slope(0) - 0.2], [v, ridge[0], ridge[1] - 0.2]])), ...K.rows([a0, -9.2], [a0, 0], y0, ridge[1] - 0.25, rows, (y) => [at(y, -1), at(y, 1)], { out: 0.02, colour: RED7, mortar: REDLINE, kind: 'painted-brick' }).filter(() => h > 0),
      K.course([[a0, -9.2], [a0, 0]], 0, y0 + 0.02, 0.02, RED7, 'painted-brick', REDLINE), K.course([[a0 + 0.03, wb], [a0 + 0.03, -9.2]], 0, wt + 0.05, 0.05, RED7, 'painted-brick', REDLINE), K.course([[a0 + 0.03, sb], [a0 + 0.03, wb]], 0, st + 0.05, 0.05, RED7, 'painted-brick', REDLINE), ...crown(K.lift(K.west(a0, -14.1, -9.2), 0.06), -12.45, -11.05, 2.95, 0.16, BROWN, '#7a3835', { deep: 0.2, out: 0.06 }),
      ...burner(L.F, L.s(-18.0), L.s(-12.9), 0.75, 2.8, 5, 6, { fill: PINK, shade: TEAL, line: '#1f2224', light: '#c9a7b4' }, 0.03), ...nearOnly([...painted(L.F, scrawl(L.s(-10.8), L.s(-8.6), 1.7, 2.6, 2, 0.05, 12), '#26282b', 0.026), ...painted(L.F, scrawl(L.s(-7.2), L.s(-4.2), 0.5, 1.5, 4, 0.05, 27), '#b9b6c6', 0.026), ...painted(L.F, scrawl(L.s(-3.8), L.s(-1.0), 0.6, 1.7, 3, 0.06, 33), '#6f7fb0', 0.026)]),
      K.on(L, -18.2, -12.6, 0.5, 0.58, 0.16, '#b39a45', 0.02), ...nearOnly(range(5).map((i) => K.on(L, -18.1 + i * 1.3, -18.02 + i * 1.3, 0, 0.55, 0.15, '#b39a45', 0.02))), ...K.pipe(L, -14.0, 0.1, 5.5, BROWN), ...K.pipe(L, -0.12, 0.1, 6.1, BROWN),
      ...([[0.45, 6.5], [-9.6, 6.4]] as const).map(([d, y]) => K.hull('#b3b2ab', ...[a0 - over, a0 - over - 0.05].flatMap((v): P3[] => [[v, d, y + 0.01], [v, ridge[0], ridge[1] + 0.02], [v, d, y - 0.24], [v, ridge[0], ridge[1] - 0.3]]))),
    ];
  };
  const backs = (): RoofPart[] => {
    K.sash(R, -31.6, -30.5, 4.25, 5.65, { rail: 0, sill: '#6b4a3a' }); K.sash(Q, -31.2, -30.3, 1.0, 2.75, { rail: 0.25, sill: '#6b332f' });
    return [...rearGable(T, -33.42, -28.3, wb, O.back, wt + 0.02, 7.0, '#83503f', '#6a4537', WHITE), ...rearGable(T, -33.42, -28.9, sb, wb, st + 0.02, 4.05, '#83403a', '#6c322d', WHITE), ...burner(Q.F, Q.s(-31.4), Q.s(-33.2), 0.35, 2.3, 3, 9, { fill: '#1f2123', shade: '#1f2123', line: '#b7b9ba', light: '#8f9193' }, 0.03)];
  };
  const P = K.front(a0, a1, b);
  const porch = (): RoofPart[] => [
    K.slab(a0, 0, a1 - 0.02, b + 0.14, 3.74, 3.92, BROWN), K.slab(a0 + 0.04, b - 0.16, a1 - 0.05, b, beam, 3.74, '#b7b3a4'), K.slab(a0 + 0.04, 0, a0 + 0.18, b - 0.1, beam, 3.74, '#b7b3a4'), K.slab(a0 + 0.1, 0, a1 - 0.05, b - 0.1, 3.66, 3.76, LINING), ...nearOnly(range(27).map((i) => K.on(P, a0 + 0.2 + i * 0.2, a0 + 0.212 + i * 0.2, beam + 0.02, 3.72, 0.008, '#928e80'))), K.gutter(a0, a1, b + 0.14, 3.9, BROWN),
    ...K.fence([[a0 + 0.15, 0.1, 3.94], [a0 + 0.15, b - 0.05, 3.94], [-28.15, b - 0.05, 3.94], [-28.15, 0.1, 3.94]], 1.02, TIMBER, { pitch: 0.13, width: 0.06, thick: 0.05, rail: 0.09 }), ...[a0 + 0.15, -31.6, -29.9, -28.15].map((a) => K.slab(a - 0.05, b - 0.1, a + 0.05, b, 3.92, 5.05, TIMBER)),
    ...[-33.1, -31.35, -28.15].flatMap((a) => [K.block4(a - 0.26, b - 0.5, a + 0.26, b + 0.02, 0, 1.85, C7, 'painted-brick', M7), K.slab(a - 0.32, b - 0.56, a + 0.32, b + 0.08, 1.85, 1.97, '#b8ae98'), ...T.ironPost(a, b - 0.22, 1.97, beam, '#3b3634', 0.26)]),
    K.slab(a0 + 0.05, 0, a1 - 0.05, b, 0, floor, '#8f897f'), ...T.steps(-32.8, -31.7, b, floor, 3, '#8f897f', '#a19b91'), K.on(P, -31.0, -28.5, 0.68, 1.32, 0.02, '#c6c5c0', -0.03), ...K.fence([[-31.05, b - 0.22, floor], [-28.45, b - 0.22, floor]], 1.05, IRON, { pitch: 0.14 }),
    ...K.door(F, -32.82, -31.89, floor, 3.32, { frame: '#a49a85', leaf: '#8f8773', panes: [[0.38, 0.6, 0.62, 0.85]], light: 0.52, knob: 'r' }), ...number(F.F, F.s(-31.62), 2.35, 0.24, '7', '#6f6a5f', 0.03), ...crown(F, -30.85, -28.2, 3.2, 0.14, BROWN, false), ...framed(F, -30.73, -30.33, 1.36, 3.2, 0.09, BROWN), ...framed(F, -29.81, -29.05, 1.36, 3.2, 0.09, BROWN), ...framed(F, -28.59, -28.3, 1.36, 3.2, 0.08, BROWN),
  ];
  const upper = (): RoofPart[] => [
    ...framed(F, -30.1, -29.03, 4.7, 6.45, 0.09, BROWN), ...crown(F, -30.18, -28.95, 6.52, 0.26, BROWN, C7, { deep: 0.2, out: 0.05 }), K.on(F, -30.02, -29.34, 7.4, 8.0, 0.03, M7), K.on(F, -29.96, -29.4, 7.46, 7.94, 0.04, C7),
    K.on(F, -33.05, -31.75, 4.0, 6.36, 0.03, BROWN), ...K.door(F, -32.78, -32.0, 4.0, 6.1, { frame: '#bdbbb4', leaf: '#a9a8a2', panes: [[0.12, 0.3, 0.88, 0.94]] }), ...K.pipe(F, a1 - 0.12, 3.95, 6.2, BROWN, 0.35),
  ];
  const yard = (): RoofPart[] => {
    return [
      K.paving(-33.35, b, -28.05, O.fence, '#80645a', 0.112), ...bricks(K, -33.3, b, -28.1, O.fence, 0.112, '#6a5047'),
      ...chainLink(K, [[a0 + 0.1, b + 0.1, 0.03], [a0 + 0.1, O.fence, 0.03], [-32.8, O.fence, 0.03]]), ...chainLink(K, [[-31.75, O.fence, 0.03], [-28.0, O.fence, 0.03], [-28.0, b + 0.1, 0.03]]), ...dustbin(K, -30.3, 4.9, '#26364a'), ...dustbin(K, -29.4, 4.9, '#2f6a50'), ...dustbin(K, -28.6, 4.9, '#3a4346'),
    ];
  };
  return [...T.top(over), ...side(), ...backs(), ...porch(), ...upper(), ...yard(), ...K.joinery()];
}
