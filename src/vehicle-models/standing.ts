import { Matrix4, Vector3 } from 'three';
import type { Axle } from './model.ts';

type Ground = (x: number, z: number) => number;

/** The mean of the heights whose wheel lies on one side of the middle, and where along that axis they lie. */
function sideOf(axles: readonly Axle[], heights: readonly number[], axis: 'x' | 'z', middle: number, beyond: boolean): { at: number; height: number } {
  let at = 0, height = 0, n = 0;
  axles.forEach((a, i) => {
    if (a[axis] > middle !== beyond) return;
    at += a[axis];
    height += heights[i]!;
    n++;
  });
  return { at: at / n, height: height / n };
}

const mean = (values: readonly number[]): number => values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * A vehicle's matrix with its wheels on the ground: turned by `yaw` about y, pitched by how much higher the ground is under
 * the front wheels than under the rear ones, rolled by how much higher under the right than under the left, and set so
 * that the wheels are off the ground by nothing on average. Its origin is at (x, z).
 */
export function standingMatrix(axles: readonly Axle[], x: number, z: number, yaw: number, groundAt: Ground): Matrix4 {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const heights = axles.map((a) => groundAt(x + a.x * cos + a.z * sin, z - a.x * sin + a.z * cos));
  const slope = (axis: 'x' | 'z'): number => {
    const middle = mean(axles.map((a) => a[axis]));
    const low = sideOf(axles, heights, axis, middle, false), high = sideOf(axles, heights, axis, middle, true);
    return (high.height - low.height) / (high.at - low.at);
  };
  const pitch = slope('x'), roll = slope('z');
  const forward = new Vector3(1, pitch, 0).normalize(), up = new Vector3(-pitch, 1, -roll).normalize();
  const right = forward.clone().cross(up);
  const y = mean(heights) - mean(axles.map((a) => a.x * forward.y + a.z * right.y));
  return new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeBasis(forward, up, right)).setPosition(x, y, z);
}

/** How far each wheel must move along the vehicle's y to touch the ground under it, once the vehicle stands by `matrix`. */
export function wheelLifts(axles: readonly Axle[], matrix: Matrix4, groundAt: Ground): number[] {
  const up = matrix.elements[5]!, p = new Vector3();
  return axles.map((a) => {
    p.set(a.x, 0, a.z).applyMatrix4(matrix);
    return (groundAt(p.x, p.z) - p.y) / up;
  });
}
