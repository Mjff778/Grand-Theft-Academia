import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.5 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const ringOf = (u: number, v: number, r: number, n: number, turn = 0): UV[] =>
  Array.from({ length: n }, (_, i): UV => { const q = turn + (2 * Math.PI * i) / n; return [u + r * Math.cos(q), v + r * Math.sin(q)]; });

export const TOWER = { u: -26.15, v: 17.15, half: 3.05 } as const;
export const APSE = { u: -10.7, v: 14.5, r: 8.6 } as const;
export const GABLE_V = 56.3, CROSS_U = -11.8;
export const TURRETS: readonly UV[] = [[-16.9, 40.9], [-3.8, 40.9]];
export const CHIMNEYS: readonly UV[] = [[-18.4, 31.5], [-4.3, 31.5]];

export type Stone = 'old' | 'later' | 'fifties' | 'smooth' | 'morrison';
export interface Piece { outline: readonly UV[]; top: number; stone: Stone;  at: UV }
const piece = (outline: readonly UV[], top: number, stone: Stone, at?: UV): Piece => ({
  outline, top, stone, at: at ?? [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length],
});
const { u: TU, v: TV, half: TH } = TOWER;
export const PIECES = {
  tower: piece(rect(TU - TH, TV - TH, TU + TH, TV + TH), 22.5, 'old'),
  porchN: piece(rect(-30.3, TV - TH, TU - TH, TV - 2.2), 10.6, 'old'),
  porchS: piece(rect(-30.3, TV + 2.2, TU - TH, TV + TH), 10.6, 'old'),
  attic: piece(rect(-23.4, 20.2, -15.2, 30), 14.3, 'old'),
  range: piece(rect(-28.2, 20.2, -15.2, 30), 10.75, 'old', [-25, 25]),
  rangeEnd: piece(rect(-27.5, 30, -20.4, 32.7), 10.75, 'old'),
  buttress: piece(rect(-28.5, 25.8, -27, 28.6), 12.1, 'old'),
  bay: piece([[-27.2, 32.6], [-26, 33.9], [-22.4, 33.9], [-21.2, 32.6]], 6.6, 'old'),
  chimneyFoot: piece(rect(-19.8, 30, -17, 33.8), 8.2, 'old', [-19.6, 33.6]),
  chimneyW: piece(ringOf(...CHIMNEYS[0]!, 1.12, 12), 18.9, 'old'),
  chimneyE: piece(ringOf(...CHIMNEYS[1]!, 1.12, 12), 18.9, 'old'),
  reading: piece([[-19.3, 33], ...Array.from({ length: 13 }, (_, i): UV => { const q = Math.PI + (Math.PI * i) / 12; return [APSE.u + APSE.r * Math.cos(q), APSE.v + APSE.r * Math.sin(q)]; }), [-2.1, 33]], 9.9, 'old', [-10.7, 12]),
  hall: piece(rect(-2.1, 21.9, 7.4, 33), 11, 'old'),
  stacks: piece(rect(-16.7, 33, -4, 51.2), 11.6, 'old', [-10, 42]),
  turretW: piece(ringOf(...TURRETS[0]!, 2.15, 12, Math.PI / 12), 8.3, 'old', [-18.5, 40.9]),
  turretE: piece(ringOf(...TURRETS[1]!, 2.15, 12, Math.PI / 12), 8.3, 'old', [-2.2, 40.9]),
  leanTo: piece(rect(-4, 33, 7.4, 36.6), 4.6, 'old'),
  south: piece(rect(-22.4, 51.2, -1.1, 61.4), 11.3, 'later', [-18, 56]),
  crossGable: piece(rect(CROSS_U - 3.45, 59.4, CROSS_U + 3.45, 61.4), 12.1, 'later'),
  stairPorch: piece(rect(-21.9, 48, -16.7, 51.2), 5.5, 'later'),
  wellRange: piece(rect(4.9, 33, 11.9, 53.4), 5.4, 'later', [8.4, 45]),
  wellTower: piece(rect(-1.1, 51.2, 1.4, 57), 7.8, 'later'),
  wellLink: piece(rect(1.4, 51.2, 6, 55.2), 6.1, 'later', [3, 54.5]),
  stackTower: piece(rect(7.4, 25.9, 14.9, 33.1), 18.3, 'later'),
  bookStacks: piece(rect(14.9, 22.1, 41.2, 36.7), 11.4, 'later'),
  liftTower: piece(rect(16.6, 16.8, 20.3, 22.1), 11.6, 'later'),
  entrance: piece(rect(-28.95, -17.8, -19.6, -7.4), 9.9, 'fifties'),
  wallace: piece(rect(-28.8, -50.4, 16.3, -7.2), 8.2, 'fifties', [-20, -35]),
  link: piece(rect(-22.9, -7.4, -2.9, 14.5), 6.3, 'smooth', [-12, 0]),
  strip: piece(rect(-2.9, -35.5, 16.6, 21.9), 10.5, 'smooth', [0, -20]),
  raised: piece(rect(2.7, -26.7, 8.8, -1.8), 13.2, 'fifties'),
  morrisonNorth: piece(rect(17.9, -57, 25.3, -47.8), 12, 'morrison'),
  morrison: piece(rect(16.6, -47.8, 25.3, 2.8), 11.9, 'morrison'),
  morrisonLink: piece(rect(16.3, -46.5, 18, -35.5), 8.2, 'morrison', [16.45, -42]),
  morrisonSouth: piece(rect(18.1, 2.8, 25.3, 8.8), 4.6, 'morrison'),
  octagon: piece([[25.3, -14.6], [27.9, -17.1], [31.4, -17.1], [35.3, -12.9], [35.3, -8.7], [31.4, -4.7], [27.9, -4.7], [25.3, -7.2]], 11.4, 'morrison'),
} satisfies Record<string, Piece>;

export interface Rubble { outline: LocalXZ[]; top: number; stone: Stone; lift?: { at: LocalXZ; clear: number } }
