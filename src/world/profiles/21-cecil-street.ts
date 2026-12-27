import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly } from './kit/baldwin-north-pieces.ts';
import { D21 as D, NO_21 } from './kit/cecil-east-plan.ts';
import { duplexKit } from './kit/cecil-duplexes.ts';

const BRICK = '#6c483f', SEAM = '#86695d', SOOT = '#3d3330', WHITE = '#cfcec8', GREEN = '#3c5346', IRON = '#26282a', TILES = { tiles: '#76716a', line: '#66615b' };
const T = duplexKit(NO_21, D, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: false }, { roofs: [TILES, TILES], eaves: GREEN }), { K } = T, S = K.lift(K.front(D.a0, D.a1, D.wall), 0.02);

const windows = (): RoofPart[] => {
  T.rear(); const E = K.lift(K.east(D.a1, D.wings[1]!.b, D.wall), 0.02), W = K.lift(K.west(D.a0, D.back, D.wall), 0.02);
  for (const [b, y0, y1, w] of [[-3.4, 4.0, 4.6, 0.25], [-6.2, 4.5, 5.75, 0.35], [-10.6, 4.4, 5.5, 0.4], [-2.6, 1.9, 2.7, 0.3], [-9.0, 1.9, 2.9, 0.35]] as const) K.sash(E, b - w, b + w, y0, y1);
  for (const [b, y0, y1, w] of [[-3.0, 4.2, 5.3, 0.35], [-7.4, 4.5, 5.7, 0.4], [-3.0, 1.7, 2.8, 0.35]] as const) K.sash(W, b - w, b + w, y0, y1);
  return [
    ...T.framed(S, 38.8, 39.5, 4.95, 6.0, SOOT, { rail: 0, all: true }), ...T.framed(S, 41.6, 43.3, 4.5, 6.0, SOOT, { lights: 2, rail: 0, all: true }), ...T.framed(S, 41.4, 43.25, 1.55, 3.05, SOOT, { lights: 3, rail: 0, all: true }),
    ...T.framed(S, 46.05, 47.7, 4.5, 6.0, SOOT, { lights: 2, all: true }), ...T.framed(S, 45.8, 47.55, 1.55, 3.05, SOOT, { lights: 3, rail: 0, all: true }), ...T.framed(S, 49.9, 50.55, 4.95, 6.0, SOOT, { rail: 0, all: true }), ...K.door(E, -5.9, -5.05, 0.15, 2.2, { frame: WHITE, leaf: WHITE, panes: [[0.15, 0.4, 0.85, 0.95]] }),
    ...nearOnly([K.on(S, 41.9, 42.6, 0.35, 0.85, 0.05, WHITE), K.on(S, 41.96, 42.54, 0.41, 0.79, 0.06, GLASS), K.on(S, 46.6, 47.2, 0.35, 0.8, 0.05, WHITE), K.on(S, 46.66, 47.14, 0.41, 0.74, 0.06, GLASS)]), K.course([[D.a1, D.wall], [D.a1, D.wings[1]!.b]], 0, 0.62, 0.05, '#9c8a6f', 'rough-stone', '#857560'),
  ];
};
const doors = (): RoofPart[] => [
  ...K.door(S, 38.45, 39.5, 0.8, 2.98, { frame: WHITE, leaf: '#c9c8c2', panes: [[0.25, 0.8, 0.75, 0.93]] }), ...T.arched(38.98, 1.5, 3.1, 0.72, 0.95, '#6f8776', WHITE), ...T.stoop(38.2, 40.3, 38.45, 39.75, 0.8, 0.95, 4, '#97928a', '#a6a197', IRON),
  ...K.door(S, 48.55, 49.5, 0.8, 2.95, { frame: '#2c2825', leaf: '#33302d', panes: [[0.2, 0.45, 0.8, 0.95]] }), ...T.arched(49.0, 1.5, 3.05, 0.72, 0.95, '#2b2d30', WHITE), ...T.stoop(48.2, 51.0, 48.45, 49.75, 0.8, 1.2, 4, '#4a4542', '#5a5450', IRON),
];

export default {
  osm: D.osm, name: '21 Cecil Street', style: 'blank', wall: BRICK, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(38.98, D.wall), width: 1.0, height: 3.0, shape: 'rect' }, { wall: K.ab(49.0, D.wall), width: 1.0, height: 3.0, shape: 'rect' }],
  roofParts: [...T.roof(), ...windows(), ...doors(), ...K.pipe(S, D.party, 0.2, D.eave - 0.2, GREEN, 0.4), ...K.stack(51.1, -10.6, 0.6, 0.6, 6.2, 9.6, '#7a4c3c', '#86695d', '#6a665f', 1), K.paving(38.6, 2.0, 39.6, 1.7 + 0.8, '#98948a', 0.08), ...K.joinery()],
} satisfies BuildingProfile;
