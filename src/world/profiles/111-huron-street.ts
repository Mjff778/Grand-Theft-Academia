import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bayLights } from './kit/ross-gables.ts';
import { crown, surround } from './kit/baldwin-north-gables.ts';
import { disc, GLASS, nearOnly, painted, range, shrub, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { fan } from './kit/baldwin-south-east.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { chance } from './kit/cecil-south-lane.ts';
import { BAY_111 as BAY, HURON_ROW as R, NO_111 } from './kit/huron-beverley-darcy-plan.ts';
import { rowHouse } from './kit/huron-row.ts';
import { number } from './kit/spadina-bloor-signs.ts';

const STONE = '#8d8473', SEAM = '#5f584c', BLACK = '#25272a', ORANGE = '#a0674b', PAINT = '#bdbcb6';
const h = rowHouse(NO_111, R.party[0], R.party[1], { brick: STONE, mortar: SEAM, frame: WHITE, sill: '#8a8375', surface: 'stone' }, { tiles: '#3f4143', line: '#323436', board: '#2d2c2b', gutter: BLACK, soffit: '#5a5650' }), { K, F, a0, a1 } = h;

const stones = (): RoofPart[] => {
  const course = 0.14, set = (S: typeof F, s0: number, s1: number, y0: number, y1: number, seed: number, keep: (s: number, y: number) => boolean): RoofPart[] => {
    const rows = Math.floor((y1 - y0) / course), at = (tint: number): Pt[][] => range(rows).flatMap((j) => range(4).flatMap((i): Pt[][] => {
      const c = chance(seed + j * 7 + i * 31), s = s0 + ((i + chance(seed + j * 13 + i * 5)) / 4) * (s1 - s0 - 0.6), w = 0.3 + 0.35 * chance(seed + i + j * 3), y = y0 + j * course + 0.012;
      return Math.floor(c * 9) !== tint || !keep(s, y) || !keep(s + w, y) ? [] : [[[s, y], [s + w, y], [s + w, y + course - 0.024], [s, y + course - 0.024]]];
    }));
    return [...painted(S.F, at(0), ORANGE, 0.022), ...painted(S.F, [...at(1), ...at(2)], '#a49a86', 0.022), ...painted(S.F, [...at(3), ...at(4)], '#77726a', 0.022)];
  };
  const joints = (y0: number, y1: number): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: course, width: 0.02, out: 0.018, colour: SEAM, faces: [[F.F.at3(0, 0, y0), F.F.at3(F.F.length, 0, y0), F.F.at3(F.F.length, 0, y1), F.F.at3(0, 0, y1)]] });
  const M = K.side(BAY[1], BAY[2]);
  return nearOnly([joints(0.15, 5.6), ...set(F, 0.05, F.F.length - 0.05, 0.2, 5.5, 3, (s, y) => (y < 3.35 ? s > 1.5 && y < 0 : !(y > 3.45 && y < 5.6 && ((s > 0.75 && s < 2.15) || (s > 3.05 && s < 4.55))))), ...set(M, 0.05, M.F.length - 0.05, 0.2, 0.72, 41, () => true)]);
};
const upper = (): RoofPart[] => [[8.7, 9.75], [11.05, 12.1]].flatMap(([p, q]) => { K.sash(F, p! + 0.06, q! - 0.06, 3.62, 5.12, { rail: 0.5 }); return [surround(F, p!, q!, 3.6, 5.14, 0.07, BLACK, 0.024), ...crown(F, p!, q!, 5.14, 0.16, WHITE, BLACK, { deep: 0.1, out: 0.05 })]; });
const bay = (): RoofPart[] => {
  const at = (g: number, y: number): P3[] => [[BAY[0][0] - g, R.front, y], [BAY[1][0] - g * 0.5, BAY[1][1] + g, y], [BAY[2][0] + g * 0.5, BAY[2][1] + g, y], [BAY[3][0] + g, R.front, y]];
  return [
    ...bayLights(K, BAY, [[0.78, 2.25]], { half: 0.5, side: 0.26, frame: WHITE, sill: '#8a8375', rail: 0.5, lights: 1, arch: [WHITE, BLACK] }, 0.03), K.course(BAY, 2.62, 2.84, 0.1, BLACK), K.hull('#37393c', ...at(0.16, 2.84), ...at(0.16, 2.9), [BAY[0][0] + 0.35, R.front, 3.42], [BAY[3][0] - 0.35, R.front, 3.42]),
    K.slab(a0, R.front, BAY[0][0], R.front + 0.16, 2.56, 2.74, BLACK), K.course(BAY, 0, 0.2, 0.04, '#77736a'),
  ];
};
const door = (): RoofPart[] => [
  K.on(F, 8.1, 9.35, 0.1, 2.56, 0.03, BLACK), ...K.door(F, 8.27, 9.2, 0.2, 2.4, { frame: '#a9adb0', leaf: '#4a6b8c' }), ...fan(F, 8.735, 1.92, 0.27, 0.1, '#a9adb0'), ...number(F.F, F.s(8.55), 2.6, 0.12, '111', '#c6c4bb', 0.17),
  K.slab(8.05, R.front - 0.02, 9.4, R.front + 0.6, 0, 0.19, '#96928a'), K.paving(8.0, R.front + 0.6, 9.2, 89.2, '#a19d93'), ...nearOnly([K.on(F, 9.3, 9.52, 1.2, 1.42, 0.12, '#c3c2bb')]),
];
const side = (): RoofPart[] => {
  const N = K.lift(K.west(a0, R.back, R.front), 0.06), W = K.back(a0, R.wing.a111, R.wing.b111);
  K.sash(N, 79.2, 80.0, 3.7, 4.9, { sill: '#a5a198' }); K.sash(W, 8.4, 9.3, 3.4, 4.6); K.sash(W, 9.8, 10.8, 0.9, 2.2); K.sash(h.B, 11.7, 12.5, 3.5, 4.8);
  return [K.course([[a0, R.wing.b111], [a0, R.front]], 0, 5.66, 0.056, PAINT, 'stucco'), ...h.wing(a0, R.wing.a111, R.wing.b111, '#48494a', '#9c9b95'), ...K.pipe(F, a1 - 0.12, 0.1, 5.5, '#5d3a30'), ...K.pipe(N, R.front - 0.15, 0.1, 5.5, '#8f8f8b')];
};
const top = (): RoofPart[] => { const y = (b: number): number => 5.85 + ((84.92 - b) / 4.72) * 2.25; return [K.hull('#a3a7a8', ...[10.3, 10.95].flatMap((a) => [81.4, 82.0].flatMap((b): P3[] => [[a, b, y(b) + 0.12], [a, b, y(b)]]))), ...K.stack(8.2, 80.0, 0.5, 0.45, 7.8, 8.75, '#7c7365', SEAM, '#6c675e', 1)]; };

export default {
  osm: NO_111.osm, name: '111 Huron Street',
  style: 'blank', wall: STONE, roof: '#3f4143', trim: WHITE, glass: GLASS, surface: 'stone', mortar: SEAM,
  doors: [{ wall: K.ab(8.735, R.front), width: 0.9, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...h.roof({ k: -1, over: 0.2, colour: PAINT, kind: 'siding', mortar: '#adaca6', board: '#c3c2bb' }), ...stones(), ...upper(), ...bay(), ...door(), ...side(), ...top(), ...dustbin(K, 9.75, 86.2, '#2c3138'), ...dustbin(K, 10.45, 86.25, '#26364a'), ...shrub(K, 11.6, 87.2, 0.7, 1.0, 3), ...nearOnly(painted(F.F, [disc(F.s(9.42), 2.2, 0.05, 6)], '#c9c2a2', 0.05)), ...K.joinery(),
  ],
} satisfies BuildingProfile;
