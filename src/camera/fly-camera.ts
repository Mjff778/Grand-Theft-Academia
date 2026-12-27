import { MAX_FRAME_DT } from '../core/loop.ts';
import type { CoreContext, GameModule } from '../core/module.ts';
import { aim } from './aim.ts';
import type { CameraController } from './api.ts';

/** Angles in radians. yaw 0 faces north (-z); a larger yaw turns left. */
export interface FlyState { x: number; y: number; z: number; yaw: number; pitch: number }
/** Each component is in -1..1. */
export interface FlyIntent { forward: number; right: number; up: number; fast: boolean }

/** Metres per second. */
export const FLY_SPEED = 30;
export const FLY_FAST_MULTIPLIER = 4;
/** Radians per pixel of mouse movement. */
export const LOOK_SENSITIVITY = 0.0025;
export const PITCH_LIMIT = (89 * Math.PI) / 180;

/** Turn by the mouse movement, then move along the view for `dt` seconds. */
export function flyStep(s: FlyState, intent: FlyIntent, look: { dx: number; dy: number }, dt: number): FlyState {
  const yaw = s.yaw - look.dx * LOOK_SENSITIVITY;
  const pitch = Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, s.pitch - look.dy * LOOK_SENSITIVITY));

  let { forward, right, up } = intent;
  const length = Math.hypot(forward, right, up);
  if (length > 1) {
    forward /= length;
    right /= length;
    up /= length;
  }
  const distance = FLY_SPEED * (intent.fast ? FLY_FAST_MULTIPLIER : 1) * dt;

  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const cosPitch = Math.cos(pitch);
  // forward = (-sin yaw · cos pitch, sin pitch, -cos yaw · cos pitch); right = (cos yaw, 0, -sin yaw); up = +y
  const vx = -sinYaw * cosPitch * forward + cosYaw * right;
  const vy = Math.sin(pitch) * forward + up;
  const vz = -cosYaw * cosPitch * forward - sinYaw * right;

  return { x: s.x + vx * distance, y: s.y + vy * distance, z: s.z + vz * distance, yaw, pitch };
}

/**
 * The debug camera: WASD/arrows to move, E/Space up, Q/C down, Shift faster, mouse to look. It starts at `start`, and
 * where another camera left off when it takes over from one.
 */
export function flyCamera({ input, stage }: Pick<CoreContext, 'input' | 'stage'>, start: FlyState): CameraController {
  let state: FlyState = { ...start };
  input.bind('moveForward', ['KeyW', 'ArrowUp']);
  input.bind('moveBack', ['KeyS', 'ArrowDown']);
  input.bind('moveLeft', ['KeyA', 'ArrowLeft']);
  input.bind('moveRight', ['KeyD', 'ArrowRight']);
  input.bind('flyUp', ['KeyE', 'Space']);
  // Not Ctrl: holding Ctrl while pressing W closes the tab on Windows/Linux.
  input.bind('flyDown', ['KeyQ', 'KeyC']);
  input.bind('flyFast', ['ShiftLeft', 'ShiftRight']);
  const axis = (positive: string, negative: string): number => (input.isDown(positive) ? 1 : 0) - (input.isDown(negative) ? 1 : 0);
  return {
    get yaw() { return state.yaw; },
    enter(from) {
      if (!from) return;
      const { position, rotation } = stage.camera;
      state = { x: position.x, y: position.y, z: position.z, yaw: rotation.y, pitch: rotation.x };
    },
    frame(dt) {
      const intent: FlyIntent = {
        forward: axis('moveForward', 'moveBack'),
        right: axis('moveRight', 'moveLeft'),
        up: axis('flyUp', 'flyDown'),
        fast: input.isDown('flyFast'),
      };
      state = flyStep(state, intent, input.consumeMouseDelta(), dt);
      aim(stage.camera, state);
    },
  };
}

/** The debug camera on its own, for pages with no other. */
export function flyCameraModule(start: FlyState): GameModule {
  let camera: CameraController | null = null;
  return {
    id: 'fly-camera',
    init(ctx) {
      camera = flyCamera(ctx, start);
      camera.frame(0);
    },
    frame(frameDt) {
      // Same cap as the game loop, so a long hitch cannot teleport the camera.
      camera?.frame(Math.min(Math.max(frameDt, 0), MAX_FRAME_DT));
    },
  };
}
