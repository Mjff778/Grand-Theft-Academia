import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { CONCRETE, courses, FRAME, JOINT, LOBBY_FLOOR as LOBBY, lowWall, shell, SMOOTH, stair } from './kit/robarts-base.ts';
import { linkFront, linkRoof, ZINC } from './kit/robarts-link.ts';
import { ORIGIN } from './kit/robarts-plan.ts';
import { wallFrame } from './kit/wall-frame.ts';

const S = shell(ORIGIN.lobby);
linkFront(S, 1, [-2.1, 45.6], [-13.8, 29], [3.4, 6.6]);
linkFront(S, 1, [12.6, 29], [2.8, 45.7], [11.3, 14.5]);
linkRoof(S, 1, [[10.9, 30.6], [-12.1, 30.6], [-1.6, 45.4], [2.3, 45.4]], [31, 45.5]);

const E_INNER: LocalXZ = [10, -5.1], E_TIP: LocalXZ = [15.4, -11.2], E_STAIR: LocalXZ = [17.8, -4.9];
const H_INNER: LocalXZ = [-6.9, 7], H_TIP: LocalXZ = [-12.8, 19.1], H_STAIR: LocalXZ = [-6.9, 20.6];
const E_DOWN: LocalXZ = [0.9696, 0.2446], E_ACROSS: LocalXZ = [-0.2446, 0.9696];
const H_DOWN: LocalXZ = [0.2796, 0.9601], H_ACROSS: LocalXZ = [0.9601, -0.2796];
const GUARD = 1;

const SIGN_E = wallFrame(E_STAIR, E_TIP, [12, 0]), BACK_E = wallFrame(E_TIP, E_INNER, [12, 0]);
const SIGN_H = wallFrame(H_TIP, H_STAIR, [-3, 14]), BACK_H = wallFrame(H_INNER, H_TIP, [-3, 14]);

const stairE = stair(E_STAIR, E_DOWN, E_ACROSS, 4.2, [13, 13], 0.36, 1.5, [0.12, 1.5, 2.9, 4.1]);
const stairH = stair(H_STAIR, H_DOWN, H_ACROSS, 4.4, [9, 9, 8], 0.38, 1.7, [0.12, 2.2, 4.3]);

const sideWall = (at: LocalXZ, down: LocalXZ, across: LocalXZ, length: number, b0: number, b1: number, h0: number, h1: number, colour = CONCRETE) => ({
  type: 'crystal' as const, colour,
  corners: [b0, b1].flatMap((b) => ([[0, 0], [0, h0], [length, 0], [length, h1]] as const).map(([a, y]): [number, number, number] =>
    [at[0] + down[0] * a + across[0] * b, y, at[1] + down[1] * a + across[1] * b])),
});

const SIGN = '#3b3b39';

export default {
  osm: 'w20253475',
  name: 'Robarts Library (lobby)',
  wall: FRAME,
  roof: ZINC,
  trim: FRAME,
  glass: '#4a5a66',
  style: 'blank',
  wallColours: [{ parts: [[12, -1], [-4, 14], [19, -1], [-2, 26]], colour: CONCRETE }],
  roofParts: [
    ...S.parts(),
    { type: 'block', outline: [[7.9, -5], [10, -4.7], [15.3, -10.6], [17.6, -4.9], [16.6, -0.8], [22.2, 0.6], [20.7, 2.7], [19.5, 2], [16.4, 5.3], [12.2, 4.3], [8.2, 5.2]], y: LOBBY - 0.04, height: 0.07, colour: '#8b756a' },
    { type: 'block', outline: [[-6.6, 6.9], [-12.4, 18.9], [-6.9, 20.4], [-0.8, 18.65], [0.7, 23.2], [2.6, 21.6], [2.1, 19.8], [5, 16.8], [3.9, 12.9], [5.5, 11.2], [4.6, 9.3]], y: LOBBY - 0.04, height: 0.07, colour: '#8b756a' },
    lowWall(E_INNER, E_TIP, [12, 0], 0.35, 0, LOBBY + GUARD), lowWall(E_TIP, E_STAIR, [12, 0], 0.35, 0, LOBBY + GUARD),
    lowWall([6.6, -5.6], E_INNER, [12, 0], 0.35, 0, LOBBY + GUARD),
    lowWall(H_INNER, H_TIP, [-3, 14], 0.35, 0, LOBBY + GUARD), lowWall(H_TIP, H_STAIR, [-3, 14], 0.35, 0, LOBBY + GUARD),
    lowWall([16.8, -0.85], [22.4, 0.55], [18, 3], 0.3, 0, LOBBY + GUARD), lowWall([-0.7, 18.8], [0.7, 23.5], [2, 20], 0.3, 0, LOBBY + GUARD),
    courses(SIGN_E, 0, SIGN_E.length, 0, LOBBY + GUARD, 0.08), courses(BACK_E, 0, BACK_E.length, 0, LOBBY + GUARD, 0.08),
    courses(SIGN_H, 0, SIGN_H.length, 0, LOBBY + GUARD, 0.08), courses(BACK_H, 0, BACK_H.length, 0, LOBBY + GUARD, 0.08),
    ...nearOnly(lettering(SIGN_E, 2.6, 4.45, 0.3, 'ROBARTS LIBRARY', SIGN, { t: 0.09, bold: 0.17 })),
    ...nearOnly(lettering(SIGN_H, 0.6, 4.45, 0.3, 'ROBARTS LIBRARY', SIGN, { t: 0.09, bold: 0.17 })),

    { type: 'block', outline: [[17.89, -5.24], [28.46, -2.57], [27.35, 1.8], [16.8, -0.8]], y: 0.1, height: 0.13, colour: '#8f8078' },
    { type: 'block', outline: [[-7.24, 20.7], [-3.4, 33.9], [2.9, 32.2], [0.9, 23.5], [-6.9, 20.5]], y: 0.1, height: 0.13, colour: '#8f8078' },
    ...stairE.parts,
    sideWall(E_STAIR, E_DOWN, E_ACROSS, stairE.length, -0.35, 0, LOBBY + GUARD, 1),
    ...stairH.parts,
    sideWall(H_STAIR, H_DOWN, H_ACROSS, stairH.length, -0.35, 0, LOBBY + GUARD, 1),
    sideWall(H_STAIR, H_DOWN, H_ACROSS, stairH.length, 4.4, 6.4, LOBBY + 0.6, 0.6, JOINT),
    sideWall(H_STAIR, H_DOWN, H_ACROSS, stairH.length, 4.4, 4.7, LOBBY + 0.9, 0.9, SMOOTH),
  ],
} satisfies BuildingProfile;
