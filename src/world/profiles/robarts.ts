import type { BuildingProfile } from '../appearance/profile.ts';
import { CONCRETE, DARK, MEMBRANE } from './kit/robarts-base.ts';
import { COMMON, common, METAL, SOFFIT } from './kit/robarts-common.ts';
import { library } from './kit/robarts-library.ts';
import { atCorner, onSide, ORIGIN, type Side } from './kit/robarts-plan.ts';

const at = ([0, 1, 2] as const).map((k) => onSide(k, ORIGIN.library));
const each = (s: number, t: number) => ([0, 1, 2] as Side[]).map((k) => at[k]!(s, t));
const TOWERS = [...each(-16.62, 34), ...each(16.62, 34)], CORNERS = [46.5, 50, 53].flatMap((a) => each(...atCorner(a, 0)));
const CROWN = [...each(...atCorner(19, 0)), at[0]!(0, 0)];

export default {
  osm: 'w7991747',
  name: 'Robarts Library',
  wall: DARK,
  roof: MEMBRANE,
  trim: '#77746e',
  glass: '#3f4a52',
  style: 'blank',
  facades: [
    { walls: [[-32.4, 46.1]], window: { shape: 'rect', width: 1.5, height: 3.8, spacing: 1.9, margin: 0.15 }, firstSill: 0.1, floorHeight: 4.2, rows: 1 },
    { walls: [[-37.3, 35.6], [-35.1, 42.6]], window: { shape: 'rect', width: 0.9, height: 3.1, spacing: 3.2, margin: 1 }, firstSill: 0.2, floorHeight: 4, rows: 1 },
  ],
  wallColours: [
    { parts: [...TOWERS, ...CORNERS], minLength: 0.1, colour: CONCRETE },
    { parts: CROWN, minLength: 0.1, colour: '#b9bcbc' },
    { parts: [at[2]!(3, 35), at[2]!(-25, 35), at[2]!(25.6, 38)], colour: METAL },
    { parts: COMMON, colour: METAL }, { walls: [[-41, 5.8]], colour: SOFFIT }, { walls: [[-25.9, 46.9], [-32.4, 46.1]], colour: '#9aa6ad' },
  ],
  roofParts: [...library(), ...common(),
    { type: 'parapet', parts: CROWN, height: 0.3, depth: 0.3, colour: '#a7aaaa' }],
} satisfies BuildingProfile;
