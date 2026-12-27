import type { PerspectiveCamera } from 'three';

/** Puts a camera somewhere and has it look along `yaw` and `pitch` (up is positive), level. */
export function aim(camera: PerspectiveCamera, at: Readonly<{ x: number; y: number; z: number; yaw: number; pitch: number }>): void {
  camera.position.set(at.x, at.y, at.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(at.pitch, at.yaw, 0);
}
