import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, painted, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { NO_108R, YARD_HOUSE as H } from './kit/huron-beverley-darcy-plan.ts';

const BOARD = '#c4c3bc', SEAM = '#9f9e98', TILES = '#35373a', LINE = '#28292c', TRIM = '#c9c8c2', DARK = '#3a3c3e';
const K = houseKit(NO_108R, { brick: BOARD, mortar: SEAM, frame: DARK, sill: false, surface: 'siding' }), { a0, a1, b0, b1, eave, y } = H, c = (a0 + a1) / 2, w = (a1 - a0) / 2, m = (y - eave) / (w + 0.25);
const E = K.lift(K.east(a1, b0, b1), 0.02), W = K.lift(K.west(a0, b0, b1), 0.02), F = K.lift(K.front(a0, a1, b1), 0.02), B = K.lift(K.back(a0, a1, b0), 0.02);

const roof = (): RoofPart[] => [
  ...K.pitched('b', c, a0 - 0.25, a1 + 0.25, b0 - 0.25, b1 + 0.25, y, eave, TILES, LINE, { thick: 0.14 }),
  ...([[b1, 1], [b0, -1]] as const).flatMap(([b, k]): RoofPart[] => [
    K.hull(BOARD, ...[b - k * 0.02, b - k * 0.2].flatMap((v): P3[] => [[a0, v, eave - 0.12], [a1, v, eave - 0.12], [c, v, y - 0.12]])), ...K.rows(k > 0 ? [a0, b] : [a1, b], k > 0 ? [a1, b] : [a0, b], eave - 0.12, y - 0.22, 6, (h) => { const d = Math.max(0, (y - 0.16 - h) / m); return [Math.max(a0, c - d), Math.min(a1, c + d)]; }),
    ...K.barge(a0 - 0.27, a1 + 0.27, eave - 0.02, [c, y + 0.01], b + k * 0.29, TRIM, 0.18),
  ]),
];
const eaves = (): RoofPart[] => ([[a0 - 0.25, -1], [a1 + 0.25, 1]] as const).map(([a, k]) => K.hull(DARK, ...[b0 - 0.2, b1 + 0.2].flatMap((b): P3[] => [[a, b, eave - 0.12], [a + k * 0.09, b, eave - 0.1], [a + k * 0.1, b, eave + 0.01], [a, b, eave + 0.01]])));
const skylight = (): RoofPart[] => { const at = (a: number, t: number): number => y - m * (a - c) + t; return [K.hull('#8f9294', ...[c + 0.7, c + 1.5].flatMap((a) => [-85.0, -83.9].flatMap((b): P3[] => [[a, b, at(a, 0.1)], [a, b, at(a, -0.05)]]))), K.hull(GLASS, ...[c + 0.77, c + 1.43].flatMap((a) => [-84.93, -83.97].flatMap((b): P3[] => [[a, b, at(a, 0.12)], [a, b, at(a, 0)]])))]; };
K.sash(E, -82.4, -81.95, 2.95, 4.35, { rail: 0 }); for (const b of [-90, -86.5, -83]) { K.sash(W, b, b + 0.9, 3.0, 4.2, { frame: WHITE }); }
K.sash(F, c - 1.9, c - 0.9, 3.0, 4.3, { frame: WHITE }); K.sash(F, c + 0.8, c + 1.8, 3.0, 4.3, { frame: WHITE }); K.sash(F, c + 0.6, c + 1.9, 0.9, 2.1, { frame: WHITE }); K.sash(B, c - 0.5, c + 0.5, 3.0, 4.2, { frame: WHITE });

export default {
  osm: NO_108R.osm, name: 'House in the yard behind 108 Baldwin Street', style: 'blank', wall: BOARD, roof: TILES, trim: TRIM, glass: GLASS, surface: 'siding', mortar: SEAM,
  doors: [{ wall: K.ab(c - 1.2, b1), width: 0.95, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...roof(), ...eaves(), ...skylight(), ...K.door(F, c - 1.7, c - 0.7, 0.05, 2.15, { frame: TRIM, leaf: '#4c5358', panes: [[0.2, 0.5, 0.8, 0.9]] }), ...K.boards([a1 + 0.35, b1], [a1 + 0.35, b0], 1.75, '#7b6d5c', '#5b5044'), ...nearOnly(painted(K.east(a1 + 0.35, b0, b1).F, [...scrawl(1.0, 5.0, 0.5, 1.5, 5, 0.06, 31), ...scrawl(6.5, 10.5, 0.4, 1.4, 5, 0.07, 37)], '#2b2c2e', 0.045)),
    ...K.pipe(E, b1 - 0.2, 0.1, eave - 0.3, TRIM), ...K.joinery(),
  ],
} satisfies BuildingProfile;
