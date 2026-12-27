import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { court, pavement, yard } from './kit/woodsworth-college-residence-ground.ts';
import { FRAME, glazing, GRANITE, GRAVEL, on3, PLANT, prism, range, run, screen, slab, SLOTGLASS, STEEL, WHITE } from './kit/woodsworth-college-residence-pieces.ts';
import { ab, N, REVEAL, ROOF, SE, SW, wall } from './kit/woodsworth-college-residence-plan.ts';
import { brickwork, groundStorey } from './kit/woodsworth-college-residence-podium.ts';
import { chequers, ribbons, towerFoot, towerRoofs } from './kit/woodsworth-college-residence-tower.ts';


function roofs(): RoofPart[] {
  const y = ROOF, box = (a0: number, b0: number, a1: number, b1: number, h: number, colour = PLANT, from = 0): RoofPart => slab(a0, b0, a1, b1, y + from, y + h, colour);
  const fans = (a: number, b: number, n: number, along: 0 | 1, h: number): RoofPart[] => range(n).map((i) => prism(range(8).map((j) => [a + (along ? 0 : i * 1.1) + 0.42 * Math.cos((j * Math.PI) / 4), b + (along ? i * 1.1 : 0) + 0.42 * Math.sin((j * Math.PI) / 4)] as const), y + h, y + h + 0.07, '#2f3436'));
  const ridge = wall([20, -14], [20, -7.6], [21, -11]);
  return [
    ...screen([[-21.5, 11.6], [-15.4, 11.6], [-15.4, 9.2], [-13.1, 9.2], [-13.1, 23.9], [-15.8, 23.9], [-15.8, 26.3], [-21.5, 26.3]], y, 14.55),
    box(-16.4, 20.6, -13.6, 23.2, 1.7), box(-19.7, 18, -18.3, 23, 1.2, STEEL, 0.25), ...nearOnly([...run([on3(-14.2, 14, y + 1.1), on3(-20.3, 14, y + 1.1), on3(-20.3, 17, y + 1.1), on3(-19, 18.6, y + 0.9)], 0.48, STEEL, 8), box(-17.2, 18.2, -14.2, 19.5, 1.15), ...fans(-16.7, 18.85, 3, 0, 1.15), box(-18.4, 15.4, -16.4, 16.6, 0.8), ...fans(-17.9, 16, 2, 0, 0.8), box(-14.8, 11.2, -13.9, 12.1, 0.7)]),
    ...screen([[13.3, -14.8], [25.6, -14.8], [25.6, 10.2], [14.4, 10.2], [14.4, -7.9], [13.3, -7.9]], y, 14.45),
    box(19.9, -14, 21.8, -7.6, 0.75, FRAME), glazing(ridge, range(7).map((i) => (i * ridge.length) / 6), y + 0.1, y + 0.7, 0.02, '#8fb0b1'), { type: 'crystal', colour: FRAME, corners: [on3(19.85, -14, y + 0.75), on3(19.85, -7.6, y + 0.75), on3(21.85, -14, y + 0.75), on3(21.85, -7.6, y + 0.75), on3(20.85, -14, y + 1.4), on3(20.85, -7.6, y + 1.4)], glass: '#9dbcbd', bands: range(6).flatMap((i) => [19.9, 21.8].map((a) => ({ from: on3(a, -13.47 + i * 1.07, y + 0.8), to: on3(20.85 + (a < 20 ? -0.05 : 0.05), -13.47 + i * 1.07, y + 1.36), width: 0.98 }))) },
    box(16.2, -1.2, 19.4, 3.9, 1.7), box(22.9, -7, 25.1, -4.2, 1.5), box(22.9, -2.4, 25.1, 0.4, 1.5), box(15.6, -5.6, 17.8, -3.2, 1.3, '#5d6265'),
    ...nearOnly([[23.4, -6.4], [23.4, -5], [23.4, -1.8], [23.4, -0.4]].flatMap(([a, b]) => fans(a!, b!, 2, 0, 1.5))), ...nearOnly([box(16.4, 6.6, 19.6, 7.9, 1.2), ...fans(17, 7.25, 3, 0, 1.2), ...run([on3(18, 4, y + 0.8), on3(22.4, 4, y + 0.8), on3(22.4, 0.6, y + 0.8)], 0.2, STEEL), box(15.2, -13.6, 17.4, -9.6, 1.1), box(21.4, 5.2, 22.4, 6.2, 0.9)]),
    box(24.6, 16.6, 27, 18.6, 1.05), ...nearOnly([[17.5, 14], [18, 18], [19, 21.6], [4, -10], [7.2, -8], [8, -12]].flatMap(([a, b]) => [box(a! - 0.22, b! - 0.22, a! + 0.22, b! + 0.22, 0.55, '#8f9391')])),
  ];
}

export default {
  osm: 'w10336057',
  name: 'Woodsworth College Residence',
  style: 'blank', wall: FRAME, roof: GRAVEL, trim: FRAME, glass: SLOTGLASS,
  wallColours: [
    { parts: [ab(-9, -8), ab(-20, -8), ab(-7, 5), ab(-2.7, 5.5)], minLength: 0.3, colour: WHITE },
    { parts: [ab(-33.2, -7), ab(-36.8, 22)], minLength: 0.3, colour: GRANITE },
  ],
  doors: [
    { wall: ab(-6.07, N + REVEAL), width: 1.9, height: 2.4, shape: 'rect' }, { wall: ab(SW + REVEAL, 24.3), width: 1.8, height: 2.6, shape: 'rect' }, { wall: ab(SE - REVEAL, 12.8), width: 2, height: 2.4, shape: 'rect' },
  ],
  roofParts: [...brickwork(), ...groundStorey(), ...chequers(), ...ribbons(), ...towerFoot(), ...towerRoofs(), ...roofs(), ...yard(), ...pavement(), ...court()],
} satisfies BuildingProfile;
