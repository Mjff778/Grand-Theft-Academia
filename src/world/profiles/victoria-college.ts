import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { DOOR, E, EAST_TREADS, FAN, FRONT_TREADS, GARDEN, LOGGIA, polar, PORCH, uv, W } from './kit/victoria-college-plan.ts';
import { eastPorch, frontSteps, northRails, southPorch, STEP, westSteps } from './kit/victoria-college-porches.ts';
import { garden } from './kit/victoria-college-garden.ts';
import { roofs } from './kit/victoria-college-roofs.ts';
import { apse, bow, east, north, west } from './kit/victoria-college-sides.ts';
import { south } from './kit/victoria-college-south.ts';
import { clayTiles, eastTower, mainTower } from './kit/victoria-college-tower.ts';
import { DECK, GLASS, joinery, PALE, PALE_JOINT, slateLines, SMOOTH, strewnStones } from './kit/victoria-college-walls.ts';

const parts = [...south(), ...southPorch(), ...frontSteps(), ...garden(), ...mainTower(), ...eastTower(), ...eastPorch(), ...east(), ...north(), ...apse(), ...northRails(), ...bow(), ...west(), ...westSteps(), ...roofs()];
const small = (p: RoofPart): boolean => {
  if (p.type !== 'crystal' || p.bands) return false;
  const size = [0, 1, 2].map((k) => { const v = p.corners.map((c) => c[k]!); return Math.max(...v) - Math.min(...v); });
  return Math.min(...p.corners.map((c) => c[1])) > 2.7 && Math.max(...size) < 1.3;
};
const fine = nearOnly(parts.filter(small)), coarse = parts.filter((p) => !small(p));
const LOW_AT = [...FRONT_TREADS.map((t) => uv(-1, t.outline[2]![1] - 0.15)), uv(-1, 17), uv(LOGGIA.c[0] + 4.4, LOGGIA.c[1]), uv(-21.5, -3.4), ...EAST_TREADS.map((_, i) => uv(...polar(LOGGIA.c, FAN.r + (i + 1) * FAN.go - 0.2, 0))), ...GARDEN.map(([a]) => uv(a[0] + 2, a[1]))];
export default {
  osm: 'w204323029',
  name: 'Victoria College (Old Vic)',
  wall: PALE, roof: DECK, trim: SMOOTH, glass: GLASS, style: 'blank', surface: 'brick', mortar: PALE_JOINT,
  doors: [
    { wall: uv(PORCH.c, 14.15), width: 2, height: 1.9, shape: 'rect' }, { wall: uv(E - 0.25, 2.6), width: 1.6, height: 1.9, shape: 'rect' },
    { wall: uv(W + 0.25, (DOOR.v0 + DOOR.v1) / 2), width: 1.2, height: 2.4, shape: 'rect' },
  ],
  wallColours: [{ parts: LOW_AT, colour: STEP, minLength: 0.05 }],
  roofParts: [...coarse, ...fine, ...joinery(), ...strewnStones(), ...slateLines(), ...clayTiles()],
} satisfies BuildingProfile;
