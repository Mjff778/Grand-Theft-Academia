import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { grounds } from './kit/flavelle-house-ground.ts';
import { ab, ev, LAWN, PIECES, RANGE, type AB } from './kit/flavelle-house-plan.ts';
import { BRICK, finely, GLASS, MORTAR, raise, SASHES, SLATE, WHITE } from './kit/flavelle-house-pieces.ts';
import { roofs } from './kit/flavelle-house-roofs.ts';
import { walls } from './kit/flavelle-house-walls.ts';

const parts: RoofPart[] = [...finely(raise([...walls(), ...roofs(), ...SASHES.parts()])), ...grounds()];

const FLOOR_FOOT = PIECES.filter((p) => p.top < 0.35)[2]!.outline;

export default {
  osm: 'w12000629',
  name: 'Flavelle House',
  style: 'blank', wall: BRICK, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: PIECES.filter((p) => p.top < 0.15 && p.outline !== FLOOR_FOOT).map(({ outline: o }) => { const c = o.reduce((m, p): AB => [m[0] + p[0] / o.length, m[1] + p[1] / o.length], [0, 0] as AB); return ab(c[0], c[1]); }), colour: '#8f8b82', minLength: 0.05 }],
  doors: [
    { wall: ab(...ev(11.17, 0)), width: 1.0, height: 2.5, shape: 'rect' },
    { wall: ab(RANGE.a0, LAWN.cols[0] + 2.41), width: 1.0, height: 2.4, shape: 'rect' },
  ],
  roofParts: parts,
} satisfies BuildingProfile;
