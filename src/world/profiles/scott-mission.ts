import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, houseKit, IRON, letters, nearOnly, painted, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { M, MISSION } from './kit/spadina-508-plan.ts';

const BRICK = '#7f4c39', SEAM = '#8d7565', PIER = '#a8a7a1', WHITE = '#c9c9c4', COPING = '#5c5854', DECK = '#64625f', UNIT = '#a3a6a3', GREY = '#8f9391';
const K = houseKit(MISSION, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#a9a59b', shade: '#46291f' }), { slab, hull } = K, F = K.front(M.a0, M.a1, 0), H = M.hall;

const front = (): RoofPart[] => {
  const w = 0.68, at = (i: number): number => M.first + i * M.pitch;
  for (const i of range(19)) K.sash(F, at(i) - w, at(i) + w, 4.95, 6.5, { rail: 0.34 }); for (const i of range(16)) K.sash(F, at(i) - w, at(i) + w, 8.2, 9.75, { rail: 0.34 });
  const c = F.s(-18.4), y = 9.05, spokes = range(9).map((i): Pt[] => { const t = i * 0.698 + 0.2, r = 0.42 + 0.3 * Math.abs(Math.sin(i * 2.1)), n = 0.17; return [[c + 0.12 * Math.cos(t - 1), y + 0.12 * Math.sin(t - 1)], [c + r * Math.cos(t - n), y + r * Math.sin(t - n)], [c + r * Math.cos(t + n), y + r * Math.sin(t + n)]]; });
  return [
    ...nearOnly([...range(19).map((i) => K.on(F, at(i) - 0.03, at(i) + 0.03, 4.98, 5.47, 0.095, WHITE, 0)), ...range(16).map((i) => K.on(F, at(i) - 0.03, at(i) + 0.03, 8.23, 8.72, 0.095, WHITE, 0))]), F.F.solid(disc(c, y, 0.95, 14), 0, 0.07, '#26282c'), F.F.solid(disc(c, y, 0.84, 14), 0.05, 0.1, '#4a4c50'), ...nearOnly(painted(F.F, spokes, '#a3a3a0', 0.13)),
    ...letters(F.F, F.s(-35.0), 3.55, 0.52, 'SCOTT MISSION', WHITE, 0.1, 5.2, 0.2), ...nearOnly([...painted(F.F, [disc(F.s(-32.1), 3.95, 0.24, 10)], '#2f5fae', 0.1), ...painted(F.F, [[[F.s(-32.1), 3.95], [F.s(-31.88), 3.98], [F.s(-32.0), 4.16], [F.s(-32.1), 4.19]]], '#d6a92c', 0.12)]), K.course([[M.a0, 0], [M.step, 0]], M.top - 0.16, M.top + 0.08, 0.06, COPING), K.on(F, M.a0, M.a1, 4.32, 4.36, 0.05, '#5d5a55'),
    ...nearOnly([-47.9, -41, -30.4, -23.5].map((a) => K.on(F, a - 0.14, a + 0.14, 4.18, 4.34, 0.22, '#3a3c3e'))),
  ];
};
const ground = (): RoofPart[] => {
  const top = 3.3, pier = (i: number): number => M.a1 - 0.32 - i * M.bay, n = 10;
  return [
    K.on(F, M.a0, M.a1, top - 0.12, top + 0.06, 0.1, PIER), ...range(n + 1).map((i) => K.on(F, Math.max(M.a0, pier(i) - 0.32), pier(i) + 0.32, 0, top - 0.1, 0.09, PIER)), K.on(F, M.a0, pier(n), 0, top - 0.1, 0.05, PIER),
    ...range(n).flatMap((i): RoofPart[] => {
      const a0 = pier(i + 1) + 0.32, a1 = pier(i) - 0.32, m = (a0 + a1) / 2;
      if (i === 0) return [K.on(F, a0, a1, 0, top - 0.12, 0.01, '#1b1c1d'), ...nearOnly(range(20).map((j) => K.on(F, a0 + 0.07 + j * 0.15, a0 + 0.095 + j * 0.15, 0.08, top - 0.15, 0.06, IRON, 0.03))), K.on(F, a0, a1, 1.6, 1.66, 0.07, IRON, 0.02)];
      if (i === 5) return [K.on(F, a0, a1, 0, top - 0.12, 0.015, '#3a3936'), ...K.door(F, m - 0.95, m, 0.17, 2.65, { frame: '#24262a', leaf: '#2a2c30', light: 0.42, panes: [[0.14, 0.1, 0.86, 0.94]], knob: 'r', out: 0.06 }), ...K.door(F, m, m + 0.95, 0.17, 2.65, { frame: '#24262a', leaf: '#2a2c30', light: 0.42, panes: [[0.14, 0.1, 0.86, 0.94]], knob: 'l', out: 0.06 }), slab(a0, 0, a1, 0.5, 0, 0.16, '#8f8c85')];
      const arcade = i < 5; K.sash(F, a0 + 0.03, m - 0.04, arcade ? 1.0 : 1.15, top - 0.18, { rail: arcade ? 0 : 0.62, sill: false }); K.sash(F, m + 0.04, a1 - 0.03, arcade ? 1.0 : 1.15, top - 0.18, { rail: arcade ? 0 : 0.62, sill: false });
      return [K.on(F, a0, a1, 0, arcade ? 0.95 : 1.1, 0.03, WHITE), K.on(F, a0, a1, arcade ? 0.92 : 1.06, arcade ? 1.0 : 1.16, 0.08, PIER), ...(arcade ? [...nearOnly(range(20).map((j) => K.on(F, a0 + 0.07 + j * 0.15, a0 + 0.09 + j * 0.15, 0.25, 2.15, 0.14, IRON, 0.12))), K.on(F, a0, a1, 0.25, 0.3, 0.15, IRON, 0.11), K.on(F, a0, a1, 2.1, 2.16, 0.15, IRON, 0.11)] : [])];
    }),
  ];
};
const roofs = (): RoofPart[] => {
  const deck = (a0: number, b0: number, a1: number, b1: number, y: number): RoofPart[] => [slab(a0 + 0.2, b0 + 0.2, a1 - 0.2, b1 - 0.2, y, y + 0.04, DECK), slab(a0 - 0.03, b1 - 0.25, a1 + 0.03, b1 + 0.04, y, y + 0.28, COPING), slab(a0 - 0.03, b0 - 0.04, a1 + 0.03, b0 + 0.25, y, y + 0.28, COPING), slab(a0 - 0.04, b0, a0 + 0.25, b1, y, y + 0.28, COPING), slab(a1 - 0.25, b0, a1 + 0.04, b1, y, y + 0.28, COPING)];
  const box = (a: number, b: number, w: number, d: number, y: number, h: number, c = UNIT): RoofPart[] => [slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y + 0.15, y + h, c), ...nearOnly([hull('#3f4244', ...range(8).flatMap((i): P3[] => [[a + 0.3 * Math.min(w, d) * Math.cos(i * 0.785), b + 0.3 * Math.min(w, d) * Math.sin(i * 0.785), y + h], [a + 0.3 * Math.min(w, d) * Math.cos(i * 0.785), b + 0.3 * Math.min(w, d) * Math.sin(i * 0.785), y + h + 0.04]]))])], T = M.top;
  return [
    ...deck(M.step, M.back, M.a1, 0, M.tall), ...deck(M.a0, H.b1, H.a0, 0, T), slab(M.a0 + 0.2, -26, H.a0 - 0.2, H.b1, T, T + 0.04, DECK), slab(H.a0, H.b1 + 0.2, M.step, -0.2, T, T + 0.04, DECK), slab(H.a0, -0.25, M.step, 0.04, T, T + 0.28, COPING), slab(H.a0, H.b1 - 0.04, M.step, H.b1 + 0.22, T, T + 0.28, COPING), slab(H.a0 - 0.25, H.b0, H.a0 + 0.04, H.b1, T, T + 0.28, COPING), slab(M.a0 - 0.04, -26.2, M.a0 + 0.25, H.b1, T, T + 0.28, COPING),
    ...deck(-45.2, -33.4, -38.8, -26.0, 11.7), ...deck(M.a0, -35.4, -45.2, -26.2, 10.35), ...deck(M.a0, -39.7, -45.0, -35.4, 7.5),
    ...([[-46, -23.5, 1.4, 1.3], [-42.1, -22.8, 2, 2], [-50, -20.3, 2.3, 1.4], [-46.2, -20.3, 2.3, 1.4], [-42.6, -19.8, 1, 1.8], [-42.2, -16.4, 1.8, 2], [-44.5, -13.7, 1.4, 1.9], [-47, -11.4, 1.5, 2.4], [-46, -9.1, 2.6, 1.6], [-40.4, -10.2, 1.8, 1.8], [-42, -8.6, 1.9, 2.4], [-38.4, -5.4, 1.3, 2.8], [-35.7, -4.6, 1.4, 1.9]] as const).flatMap(([a, b, w, d], i) => box(a, b, w, d, T, 0.75 + (i % 3) * 0.2)),
    ...box(-26.3, -5, 1.2, 0.9, T, 0.9), ...box(-24.2, -4.1, 2, 2.1, T, 1.2), ...box(-31.4, -5.6, 3.6, 1.6, T, 0.8, GREY), ...box(-17.4, -10.8, 2.2, 1.5, M.tall, 1.2), ...box(-17.6, -18.6, 1.4, 2.3, M.tall, 0.6), ...box(-17.6, -3.2, 1.4, 2.3, M.tall, 0.6), ...box(-19.4, -21, 1.2, 1, M.tall, 0.9), ...box(-41, -32, 1, 2, 11.7, 1.3), ...box(-39.7, -28.6, 1.2, 0.9, 11.7, 0.8),
    hull('#7d8784', ...[H.b0 + 0.05, H.b1 - 0.6].flatMap((b): P3[] => [[-28.8, b, H.top], [-22.2, b, H.top], [-28.4, b, 9.35], [-25.5, b, 9.55], [-22.6, b, 9.35]])), ...nearOnly(range(17).map((i) => { const b = H.b0 + 0.6 + i * 1.02; return hull('#5f6967', ...[b, b + 0.07].flatMap((v): P3[] => [[-28.5, v, 9.34], [-25.5, v, 9.58], [-22.5, v, 9.34]])); })), hull('#4d5152', ...[H.b0 + 0.05, H.b1 - 0.1].flatMap((b): P3[] => [[H.a0, b, H.top], [-33, b, H.top + 0.02], [H.a0, b, 10.3], [-36.2, b, 10.1]])), slab(-33, H.b0 + 0.1, -28.9, H.b1, H.top, H.top + 0.04, '#8c8d88'),
  ];
};
const rest = (): void => {
  const S = K.west(M.a0, -39.7, 0), W = K.back(M.step, M.a1, M.back), Q = K.back(M.a0, -45, -39.7);
  for (const i of range(12)) for (const y of [1.3, 4.95, 8.2]) { const b = -2.2 - i * 2.05; K.sash(S, b - 0.65, b + 0.65, y, y + 1.5, { rail: 0.34 }); }
  for (const i of range(4)) for (const y of [1.3, 4.95]) K.sash(S, -29 - i * 2.6 - 0.6, -29 - i * 2.6 + 0.6, y, y + 1.4, { rail: 0.34 });
  for (const a of [-20, -16.4]) for (const y of [4.95, 8.2]) K.sash(W, a - 0.6, a + 0.6, y, y + 1.4, { rail: 0.34 }); for (const a of [-50.4, -47.4]) for (const y of [1.3, 4.6]) K.sash(Q, a - 0.6, a + 0.6, y, y + 1.4, { rail: 0.34 });
};
rest();

export default {
  osm: MISSION.osm, name: 'The Scott Mission',
  style: 'blank', wall: BRICK, roof: DECK, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(M.a1 - 0.32 - 5.5 * M.bay, 0), width: 1.8, height: 2.6, shape: 'rect' }],
  roofParts: [...front(), ...ground(), ...roofs(), bar(F.F, F.s(M.a1) - 0.12, F.s(M.a1), M.top, M.tall, 0.03, BRICK), ...K.joinery()],
} satisfies BuildingProfile;
