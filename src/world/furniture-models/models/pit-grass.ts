/**
 * A tree pit planted with grass: the soil pit's steel edge round a low mound of turf, worn down to bare soil at the
 * trunk. Its green is the lawns' (ground-look-kit.ts GROUND_PALETTE.grass), so a pit beside a verge matches it.
 */
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import type { FurnitureModel } from '../model.ts';
import { box, finished, merged, type Finish } from '../shapes.ts';
import { EDGE, mound, PIT_SKIRT } from './pit-soil.ts';

const { side } = FURNITURE_DIMS.pit;
const TURF: Finish = { colour: '#667c42', roughness: 0.97, grain: 0.6 };
const BARE: Finish = { colour: '#3d2e22', roughness: 0.95, grain: 1 };
/** The bare ring round the trunk: its radius (m) and how far it stands over the turf's edge. */
const BARE_RADIUS = 0.3;
const BARE_TOP = 0.065;

/** A flat disc of `sides` sides at height y. */
function disc(radius: number, y: number, sides: number): BufferGeometry {
  const position = [0, y, 0], index: number[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    position.push(Math.cos(a) * radius, y, Math.sin(a) * radius);
    index.push(0, 1 + ((i + 1) % sides), 1 + i);
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return finished(g, BARE);
}

export default function pitGrass(): FurnitureModel {
  const h = side / 2, t = 0.014, top = 0.026, y = (top - PIT_SKIRT) / 2, tall = top + PIT_SKIRT;
  const edge = [
    box([0, y, -h], [side + t, tall, t], EDGE, ['-y']), box([0, y, h], [side + t, tall, t], EDGE, ['-y']),
    box([-h, y, 0], [t, tall, side - t], EDGE, ['-y', '+z', '-z']), box([h, y, 0], [t, tall, side - t], EDGE, ['-y', '+z', '-z']),
  ];
  const far = merged([mound(2, side, 0, TURF, 0.03), box([0, (0.016 - PIT_SKIRT) / 2, 0], [side, 0.016 + PIT_SKIRT, side], EDGE, ['+y', '-y'])]);
  return { near: merged([mound(8, side - t, 0.012, TURF, 0.03), disc(BARE_RADIUS, BARE_TOP, 10), ...edge]), far, caster: null, tints: [] };
}
