import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, nearOnly, painted, range, WHITE, type Pt } from './kit/baldwin-north-pieces.ts';
import { corbels, fan, rod } from './kit/baldwin-south-east.ts';
import { boardedHouse, boardedRoofs } from './kit/baldwin-south-east-boards.ts';
import { BAY_81, PAIR_81 as T, SO_81 } from './kit/baldwin-south-end-plan.ts';
import { BOARD, bayWindows, flatWing, greenFence, GUTTER, LINE, lowPorch, TILES } from './kit/baldwin-south-end-terrace.ts';
import { APEX, carvedApex, fretPorch } from './kit/baldwin-south-end-fret.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const RED = '#7c3a37', SEAM = '#622c2a', f = T.porch.floor, end = T.end[1];
const h = boardedHouse(SO_81, T, 1, { brick: RED, mortar: SEAM, surface: 'painted-brick' }), { K, X, slab, headed } = h, wall = h.frontOf(0, end, T.wall), q = { fill: WHITE, plate: WHITE, rise: 0.12, d: 0.07, sill: WHITE };

const front = (): RoofPart[] => [
  ...headed(wall, X(0.48), X(1.24), 4.42, 6.04, q), ...headed(wall, X(3.12), X(3.86), 4.42, 6.08, q), ...bayWindows(h, BAY_81, 3.1, 3.92, 1.14, 3.02, { ...q, side: 0.2 }),
  ...K.door(wall, X(0.42), X(1.42), f, 2.72, { frame: WHITE, leaf: '#bdbcb6', panes: [[0.24, 0.12, 0.76, 0.68]], knob: 'l' }), ...fan(wall, X(0.92), 2.36, 0.24, 0.1, '#bdbcb6'), ...headed(wall, X(0.46), X(1.38), 2.78, 3.08, { fill: WHITE, plate: WHITE, rail: 0, rise: 0.14, d: 0.05, sill: false }),
  ...nearOnly([K.on(wall, X(1.75), X(2.1), 1.95, 2.15, 0.12, '#262728'), K.on(wall, X(2.2), X(2.26), 0.3, 0.9, 0.1, '#c8c7c0')]), ...K.pipe(wall, X(end - 0.12), 0.1, 6.5, WHITE, 0.3), ...corbels(wall, [2.02, 2.24, 3.02, 4.2].map(X), 6.58, 0.42, BOARD, 0.5),
];
const gableEnd = (): RoofPart[] => {
  const S = T.roof, at = (b: number): number => S.front[1] + ((S.front[0] - b) / (S.front[0] - S.ridge[0])) * (S.ridge[1] - S.front[1]), e = end - 0.26;
  return [
    ...([[S.front, 1], [S.back, -1]] as const).map(([[b, y], j]) => h.H('#6a4438', ...[e, end + 0.03].flatMap((d) => [[d, b - j * 0.4, y + 0.05], [d, S.ridge[0], S.ridge[1] - 0.1], [d, b - j * 0.4, y + 0.5], [d, S.ridge[0], S.ridge[1] + 0.22]] as const))), ...nearOnly([1.6, 0.4].map((b) => h.H('#c5c5bf', ...[e - 0.05, end + 0.06].flatMap((d) => [[d, b, at(b) + 0.26], [d, b - 0.75, at(b - 0.75) + 0.26], [d, b, at(b) + 0.32], [d, b - 0.75, at(b - 0.75) + 0.32]] as const)))),
    slab(e - 0.02, T.wall - 0.1, end + 0.05, 2.95, 6.55, 7.35, WHITE), slab(e - 0.02, T.wall - 0.1, end + 0.05, 2.75, 6.2, 6.55, WHITE), slab(e, T.wall - 0.1, end + 0.04, 2.55, 5.95, 6.2, WHITE),
  ];
};
const rear = (): RoofPart[] => {
  const e = T.wing.end[1], N = h.backOf(0, e, T.wing.b[1]), B = h.backOf(e, end, T.back), U = h.outside(e, T.wing.b[1], T.back);
  for (const [S, l, r, y0, y1] of [[N, 0.5, 1.4, 4.0, 5.3], [N, 2.2, 3.1, 4.0, 5.3], [N, 0.5, 1.5, 0.9, 2.2], [B, 3.95, 4.8, 4.4, 5.9]] as const) K.sash(S, X(l), X(r), y0, y1); for (const b of [-10.6, -13.9, -17.0]) { K.sash(U, b, b + 0.85, 3.9, 5.2); K.sash(U, b, b + 0.85, 1.0, 2.4); }
  return [...flatWing(h, 0, e, T.wing.b[1], T.back, T.wing.top), ...K.door(N, X(2.2), X(3.1), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] })];
};
const yard = (): RoofPart[] => [
  slab(0.26, 4.85, 1.44, 9.42, 0, 0.12, '#948d80'), K.bed(X(3.4), 6.2), ...greenFence(h, [[end + 0.05, 3.2], [end + 0.05, 9.1]]), ...greenFence(h, [[1.6, 9.12], [end + 0.05, 9.12]]), ...dustbin(K, X(2.75), 4.6, '#26364a'), ...dustbin(K, X(2.8), 5.35, '#3f4a40'),
  ...nearOnly([...range(5).map((i) => rod(K, X(3.4 + i * 0.04), 3.45 + i * 0.15, X(5.0 - i * 0.08), 3.55 + i * 0.15, 0.02 + i * 0.05, 0.1 + i * 0.07, i % 2 ? '#7d7466' : '#6a6054')), h.H('#8b8272', [4.5, 4.7, 0.02], [5.1, 4.9, 0.02], [4.55, 4.6, 0.95], [5.12, 4.75, 0.95], [4.5, 4.75, 0.02], [5.1, 4.95, 0.02]), h.H('#7e4a3a', ...range(6).flatMap((i) => { const t = i * 1.047; return [[3.9 + 0.14 * Math.cos(t), 6.6, 0.15 + 0.14 * Math.sin(t)], [4.4 + 0.14 * Math.cos(t), 6.9, 0.15 + 0.14 * Math.sin(t)]] as const; }))]),
];
const louvred = (): RoofPart[] => {
  const S = h.frontOf(-0.1, 1, T.wall), F = S.F, s = (d: number): number => S.s(X(d)), arc = (r: number): Pt[] => [[s(-0.14) - r, 6.5], [s(-0.14) + r, 6.5], ...range(7).map((i): Pt => [s(-0.14) + r * Math.cos((i * Math.PI) / 6), 7.05 + r * Math.sin((i * Math.PI) / 6)])];
  return [F.solid(arc(0.25), 0, 0.05, WHITE), ...nearOnly([...painted(F, range(6).map((i) => [[s(-0.32), 6.58 + i * 0.1], [s(0.04), 6.58 + i * 0.1], [s(0.04), 6.6 + i * 0.1], [s(-0.32), 6.6 + i * 0.1]] as Pt[]), '#8e8d86', 0.056), bar(F, s(-0.44) < s(0.16) ? s(-0.44) : s(0.16), s(-0.44) < s(0.16) ? s(0.16) : s(-0.44), 6.4, 6.5, 0.1, '#5a2927'), ...painted(F, [disc(s(-0.14), 7.12, 0.03, 6)], '#8e8d86', 0.06)])];
};

export default {
  osm: SO_81.osm, name: '81 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.92), T.wall), width: 0.9, height: 2.7, shape: 'rect' }],
  roofParts: [
    ...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: false, gutter: GUTTER }, APEX, { y0: 6.75, free: { colour: RED, kind: 'painted-brick', mortar: SEAM } }), ...gableEnd(), ...carvedApex(h), ...louvred(), ...lowPorch(h, 0, end - 0.1, T.porch, T.wall, { hip1: 0.4 }),
    ...fretPorch(h, WHITE), ...rear(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
