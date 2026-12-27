import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { D19 as D, NO_19 } from './kit/cecil-east-plan.ts';
import { duplexKit } from './kit/cecil-duplexes.ts';

const BRICK = '#654a40', SEAM = '#836357', DARKER = '#563a32', WHITE = '#cfcec8', IRON = '#26282a', ROOF = { tiles: '#7a3f3f', line: '#693636' };
const T = duplexKit(NO_19, D, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: false }, { roofs: [ROOF, ROOF], eaves: '#4a3a34' }), { K } = T, S = K.lift(K.front(D.a0, D.a1, D.wall), 0.02), m = 2 * D.party;

const windows = (): RoofPart[] => {
  T.rear(); for (const F of [K.lift(K.west(D.a0, D.back, D.wall), 0.02), K.lift(K.east(D.a1, D.back, D.wall), 0.02)]) for (const [b, y0, y1, w] of [[-3.0, 4.2, 5.3, 0.35], [-7.0, 4.5, 5.7, 0.4], [-5.4, 1.7, 2.8, 0.35]] as const) K.sash(F, b - w, b + w, y0, y1);
  return ([1, -1] as const).flatMap((j) => {
    const at = (p: number, q: number): [number, number] => (j > 0 ? [p, q] : [m - q, m - p]);
    return [...T.framed(S, ...at(26.1, 27.7), 4.56, 6.0, DARKER, { lights: 2 }), ...T.framed(S, ...at(26.0, 27.8), 1.65, 3.07, DARKER, { lights: 3, rail: 0 }), ...T.framed(S, ...at(23.3, 24.1), 5.05, 6.0, DARKER), ...nearOnly([K.on(S, ...at(26.4, 27.3), 0.3, 0.85, 0.05, WHITE), K.on(S, ...at(26.47, 27.23), 0.37, 0.78, 0.06, GLASS)])];
  });
};
const door = (c: number): RoofPart[] => [...K.door(S, c - 0.48, c + 0.48, 0.8, 2.95, { frame: WHITE, leaf: '#c6c5bf', panes: [[0.2, 0.5, 0.8, 0.94]] }), ...T.pointed(c, 1.75, 3.1, 4.05, 0.85, { tiles: '#6d3a38', line: '#5d3130' }, WHITE), ...T.stoop(c - 1.05, c + 1.05, c - 0.62, c + 0.62, 0.8, 0.95, 4, '#98938b', '#a7a298', IRON)];

export default {
  osm: D.osm, name: '19 Cecil Street', style: 'blank', wall: BRICK, roof: ROOF.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [24.1, m - 24.1].map((a) => ({ wall: K.ab(a, D.wall), width: 0.96, height: 2.95, shape: 'rect' as const })),
  roofParts: [...T.roof(), ...windows(), ...door(24.1), ...door(m - 24.1), ...K.pipe(S, D.party, 0.2, D.eave - 0.2, '#4a3a34', 0.4), ...shrub(K, 26.9, 0.55, 0.55, 1.2, 3), ...shrub(K, 30.7, 0.5, 0.5, 1.0, 5), ...K.joinery()],
} satisfies BuildingProfile;
