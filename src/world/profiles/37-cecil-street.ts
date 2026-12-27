import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, type Pt } from './kit/baldwin-north-pieces.ts';
import { V37 as V } from './kit/cecil-east-plan.ts';
import { chance } from './kit/cecil-south-lane.ts';
import { villaKit } from './kit/cecil-villas.ts';

const OCHRE = '#978259', SEAM = '#86734f', BROWN = '#2f2822', RED = '#7a4c3e', STONE = '#87827a';
const T = villaKit(V, { brick: OCHRE, mortar: SEAM, surface: 'painted-brick', frame: BROWN, wood: '#5b4a2f', rail: '#4c4030', eaves: '#8f8a7e', stone: '#5f5346', band: '#997c46', roof: { tiles: '#565a5e', line: '#474b4f' }, lining: '#9b7f48', base: [STONE, '#78736b', 0.95] }), { K, X } = T;

const door = (): RoofPart[] => {
  const S = T.face, a = X(1.3), b = V.wall, f = 0.85, pier = (d: number): RoofPart[] => { const c = X(d); return [K.block4(c - 0.24, b + 0.05, c + 0.24, b + 1.2, 0, 1.15, RED, 'brick', '#8c6a5b'), K.slab(c - 0.29, b, c + 0.29, b + 1.26, 1.15, 1.28, STONE)]; };
  return [
    K.on(S, a - 0.72, a + 0.72, f, 3.6, 0.05, BROWN), K.on(S, a - 0.3, a + 0.62, f + 0.02, 2.85, 0.09, '#7a4a28'), ...nearOnly([[0.02, 1.0, 1.5], [0.02, 1.75, 2.1], [0.02, 2.25, 2.65]].flatMap(([, y0, y1]) => [a - 0.05, a + 0.37].map((c) => K.on(S, c - 0.15, c + 0.15, y0!, y1!, 0.1, '#6a3f21')))),
    T.block(-0.1, b, 2.85, b + 1.0, 3.75, 3.98, '#b9b7af'), T.block(-0.05, b, 2.8, b + 0.95, 3.7, 3.77, '#8f8d86'), ...[0.05, 2.7].map((d) => T.block(d - 0.05, b, d + 0.05, b + 0.1, 0.9, 3.72, BROWN)), ...pier(0.3), ...pier(2.55), ...T.steps(0.55, 2.3, 0.95, 4, '#77736b', '#89857c'), ...nearOnly([K.on(S, X(2.3) - 0.1, X(2.3) + 0.1, 2.3, 2.75, 0.12, '#3a332b')]),
  ];
};
const worn = (): RoofPart[] => {
  const S = T.face, E = K.lift(K.west(116.3, -9.6, V.wall), 0.02);
  const bare = (F: typeof S, c: number, y: number, w: number, h: number, n: number, seed: number): Pt[][] => range(n).map((i): Pt[] => { const u = chance(seed + i) + chance(seed + i + 50) - 1, v = chance(seed + i + 100) + chance(seed + i + 150) - 1, s = F.s(c) + u * w, z = Math.round((y + v * h) / 0.075) * 0.075, l = 0.1 + chance(seed + i + 200) * 0.16; return [[s - l / 2, z], [s + l / 2, z], [s + l / 2, z + 0.066], [s - l / 2, z + 0.066]]; });
  return nearOnly([...painted(S.F, [...bare(S, 116.62, 2.4, 0.22, 1.7, 46, 1), ...bare(S, 122.6, 4.2, 0.9, 0.16, 16, 300), ...bare(S, 121.6, 2.2, 0.2, 0.9, 12, 500), ...bare(S, 123.7, 2.7, 0.2, 1.0, 14, 700)], RED, 0.006), ...painted(E.F, [...bare(E, -4.0, 2.4, 0.9, 1.9, 60, 900), ...bare(E, -7.5, 1.5, 1.6, 0.8, 30, 1200)], RED, 0.006)]);
};
const back = (): RoofPart[] => {
  const S = K.lift(K.back(114.6, 121.2, -23.2), 0.09); for (const a of [116.2, 119.6]) K.sash(S, a - 0.6, a + 0.6, 1.1, 2.6, { sill: false });
  return [K.course([[121.2, -19.6], [121.2, -23.2], [114.6, -23.2], [114.6, -19.6]], 0, 3.6, 0.08, '#b5b3ab', 'stucco'), ...T.room(2.85, 9.45, -23.2, 3.7, '#4a4d50', '#b5b3ab'), ...K.stack(117.3, -5.6, 0.7, 1.0, 9.0, 12.8, '#8f7443', '#7d6539', '#6a665f', 2)];
};

export default {
  osm: V.osm, name: '37 Cecil Street', style: 'blank', wall: OCHRE, roof: '#565a5e', trim: '#5b4a2f', glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.3), V.wall), width: 1.3, height: 3.4, shape: 'rect' }],
  roofParts: [...T.body({ dormers: '#8f8a7e' }), ...door(), ...worn(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
