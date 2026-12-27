/** The ground a street tree stands in: a square cut in the paving, filled with a low mound of mulch inside a thin steel edge. */
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import type { FurnitureModel } from '../model.ts';
import { box, finished, merged, type Finish } from '../shapes.ts';

const { side } = FURNITURE_DIMS.pit;
export const EDGE: Finish = { colour: '#4b4541', roughness: 0.6, metalness: 0.4 };
const MULCH: Finish = { colour: '#3a2a1e', roughness: 0.96, grain: 1 };
const LIFT = 0.016;
/**
 * How far the edge reaches down: on level paving it is buried, but a pit over a step lies level on its top
 * (furniture-mesh.ts), and there the edge stands down to the lower side.
 */
export const PIT_SKIRT = 0.28;

/** 0 to 1, the same for the same corner. */
function bump(i: number, k: number): number {
  const h = Math.imul(Math.imul(i + 11, 0x85ebca6b) ^ (k + 7), 0xc2b2ae35);
  return ((h ^ (h >>> 15)) >>> 0) / 2 ** 32;
}

/** A mound over a grid of n by n cells, `height` high in the middle. */
export function mound(n: number, size: number, rough: number, finish: Finish = MULCH, height = 0.055): BufferGeometry {
  const position: number[] = [], index: number[] = [];
  for (let k = 0; k <= n; k++) {
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = k / n, inside = i > 0 && k > 0 && i < n && k < n;
      const hill = Math.sin(Math.PI * u) * Math.sin(Math.PI * w);
      position.push((u - 0.5 + (inside ? (bump(i, k) - 0.5) * 0.5 / n : 0)) * size, LIFT + hill * height + (inside ? bump(k, i) * rough : 0), (w - 0.5 + (inside ? (bump(i + 40, k) - 0.5) * 0.5 / n : 0)) * size);
      if (i < n && k < n) {
        const a = k * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return finished(g, finish);
}

export default function pitSoil(): FurnitureModel {
  const h = side / 2, t = 0.014, top = 0.026, y = (top - PIT_SKIRT) / 2, tall = top + PIT_SKIRT;
  const edge = [
    box([0, y, -h], [side + t, tall, t], EDGE, ['-y']), box([0, y, h], [side + t, tall, t], EDGE, ['-y']),
    box([-h, y, 0], [t, tall, side - t], EDGE, ['-y', '+z', '-z']), box([h, y, 0], [t, tall, side - t], EDGE, ['-y', '+z', '-z']),
  ];
  const far = merged([mound(2, side, 0), box([0, (LIFT - PIT_SKIRT) / 2, 0], [side, LIFT + PIT_SKIRT, side], EDGE, ['+y', '-y'])]);
  return { near: merged([mound(8, side - t, 0.018), ...edge]), far, caster: null, tints: [] };
}
