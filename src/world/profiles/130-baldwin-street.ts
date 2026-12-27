import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { backDormer, BRICK, fireWall, LINE, mansard, MORTAR, SAGE, TILES } from './kit/baldwin-north-pair.ts';
import { CONCRETE, houseKit, IRON, LEAD, nearOnly, range, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { NO_130, PAIR, TOWER, type AB } from './kit/baldwin-north-plan.ts';

const K = houseKit(NO_130, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: '#7a4535' });
const { front, west, east, back, side, on, sash, arched, hull, slab, course } = K;
const GREEN = '#33483f', FOOT = '#74392a', F0 = PAIR.front130, bay = side(TOWER[1]!, TOWER[2]!), cant = side(TOWER[0]!, TOWER[1]!), wall = front(PAIR.west, -22.65, F0), lane = west(PAIR.west, PAIR.back, F0);
const BAY: readonly AB[] = [TOWER[0]!, TOWER[1]!, TOWER[2]!, [-19.2, 2.95]];

const tower = (): RoofPart[] => {
  sash(bay, -21.65, -20.3, 1.0, 3.0, { rail: 0.32 }); sash(bay, -21.33, -20.2, 7.85, 9.42, { rail: 0.34 });
  const grow = (d: number, y: number): P3[] => [[-22.65 - d, 1.4, y], [-22.65 - d, 2.35, y], [-22.1 - d * 0.7, 3.8 + d, y], [-19.2 + d, 3.8 + d, y], [-19.2 + d, 1.4, y]];
  return [
    ...arched(bay, -21.0, 4.35, 0.86, 2.1),
    course(BAY, 0, 0.55, 0.04, FOOT), course(BAY, 6.98, 7.22, 0.09, GREEN), course(BAY, 7.5, 7.64, 0.07, GREEN), ...nearOnly([course(BAY, 4.2, 4.33, 0.05, '#4c6a5e')]),
    ...nearOnly([on(bay, -21.95, -21.72, 7.75, 9.3, 0.05, BRICK), on(bay, -19.8, -19.55, 7.75, 9.3, 0.05, BRICK), on(bay, -21.86, -21.8, 7.85, 9.2, 0.056, '#6b3a2b'), on(bay, -19.71, -19.65, 7.85, 9.2, 0.056, '#6b3a2b')]),
    hull('#4a665a', ...grow(0.03, 9.56), ...grow(0.22, 9.98)), hull(GREEN, ...grow(0.28, 9.98), ...grow(0.28, 10.12)), hull(TILES, ...grow(0.24, 10.12), [-20.9, 2.5, 10.8], [-20.4, 2.5, 10.8], [-20.9, 1.0, 10.8], [-20.4, 1.0, 10.8]),
    ...K.pipe(front(-23.95, -22.65, F0), -23.86, 0.3, 7.2, GREEN),
  ];
};
const entrance = (): RoofPart[] => {
  const s = wall.s(-23.35);
  return [
    ...arched(wall, -23.27, 4.55, 0.8, 2.05), course([[-23.95, F0], [-22.65, F0]], 7.22, 7.46, 0.08, GREEN),
    ...K.door(wall, -23.86, -22.86, 0.75, 2.98, { frame: '#2a2b2b', leaf: '#33302f' }),
    ...nearOnly([wall.F.solid(range(12).map((i) => [s + 0.2 * Math.cos(i * 0.5236), 1.95 + 0.55 * Math.sin(i * 0.5236)] as const), 0.05, 0.1, '#8b7a45'), wall.F.solid(range(12).map((i) => [s + 0.15 * Math.cos(i * 0.5236), 1.95 + 0.48 * Math.sin(i * 0.5236)] as const), 0.05, 0.11, '#5d6361'), on(cant, 2.9, 3.35, 1.65, 1.95, 0.12, IRON), on(cant, 2.9, 3.35, 2.05, 2.35, 0.12, IRON)]),
    slab(-23.95, F0 - 0.1, -22.62, 3.75, 0, 0.75, CONCRETE), ...K.flight(-23.95, -22.55, 3.75, 0.75, 5, 0.29, CONCRETE),
    ...K.fence([[-23.9, 2.5, 0.75], [-23.9, 3.75, 0.75], [-23.9, 4.9, 0.15]], 0.9, IRON, { pitch: 0.12, width: 0.016, thick: 0.015 }), ...K.fence([[-22.58, 3.75, 0.75], [-22.58, 4.9, 0.15]], 0.9, IRON, { pitch: 0.12, width: 0.016, thick: 0.015 }),
  ];
};
const alley = (): RoofPart[] => {
  sash(lane, -1.15, -0.65, 7.45, 8.9, { sill: '#a9a59b' }); sash(lane, -1.15, -0.65, 4.45, 6.15, { sill: '#a9a59b' });
  const wing = west(-24, -17.1, -7), tag = (b: number, w: number, k: number, c: string): RoofPart => lane.F.solid([[lane.s(b), 0.9], [lane.s(b) + w * 0.55, 0.8 + k * 0.1], [lane.s(b) + w, 1.2], [lane.s(b) + w * 0.8, 2.0], [lane.s(b) + w * 0.2, 1.9 - k * 0.1]], 0, 0.012, c);
  sash(wing, -9.9, -9.2, 4.3, 5.8); sash(wing, -10.3, -9.5, 1.2, 2.7);
  return [
    ...nearOnly([on(lane, 1.35, 1.8, 1.25, 1.95, 0.2, '#a9abab'), on(lane, 1.55, 1.62, 1.95, 6.4, 0.06, '#c9c7c0'), on(lane, 1.95, 2.02, 0.3, 7.0, 0.05, IRON), on(lane, -7, 1.6, 5.02, 5.05, 0.03, IRON)]),
    ...nearOnly(range(5).flatMap((i) => [tag(-3.2 + i * 0.75, 0.72, i % 3, i % 2 ? '#dfe3e4' : '#2f3a44'), tag(-3.1 + i * 0.75, 0.5, (i + 1) % 3, i % 2 ? '#35506b' : '#8fa8b5')])),
  ];
};
const rear = (): RoofPart[] => {
  const n = back(-24, -20.2, -12.2), e = east(-20.2, -12.2, -7.2), low = back(-24, -20.25, -17.1);
  sash(n, -23.2, -22.3, 4.2, 5.8); sash(n, -21.7, -20.9, 4.2, 5.8); sash(e, -9.4, -8.6, 4.2, 5.7); sash(low, -23.4, -22.4, 1.1, 2.2, { rail: 0 });
  return [
    course([[-20.2, -7.2], [-20.2, -12.2], [-24, -12.2], [-24, -7.2]], 7.0, 7.22, 0.06, '#5a5752'), slab(-23.95, -12.15, -20.25, -7.2, 6.9, 7.14, LEAD), slab(-24.08, -17.18, -20.17, -12.2, 2.86, 3.0, TILES),
    ...K.door(low, -21.7, -20.8, 0.02, 2.1, { frame: WHITE, leaf: '#6d6a63' }),
  ];
};
const yard = (): RoofPart[] => [K.bed(-20.0, 8.3), K.paving(-23.95, 5.2, -22.6, 9.35, '#8e8a81'), ...K.boards([-22.45, 9.1], [-19.25, 9.1], 1.05, '#8d8374', '#5d564b'), ...K.boards([-22.45, 5.2], [-22.45, 9.1], 0.95, '#85796a', '#5d564b')];

export default {
  osm: NO_130.osm, name: '130 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: '#2b3138', surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(-23.36, F0), width: 0.85, height: 2.7, shape: 'rect' }],
  roofParts: [...tower(), ...entrance(), ...alley(), ...rear(), ...mansard(K, PAIR.west + 0.2, PAIR.party, F0 + 0.1, SAGE), ...fireWall(K, PAIR.west, F0, -1), ...backDormer(K, -20.75, -19.3), ...yard(), ...nearOnly([hull(LINE, [-23.6, 0.6, 11.66], [-19.3, 0.6, 11.66], [-23.6, 0.8, 11.66], [-19.3, 0.8, 11.66], [-23.6, 0.7, 11.78], [-19.3, 0.7, 11.78])]), ...K.joinery()],
} satisfies BuildingProfile;
