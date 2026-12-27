/** Who drives the camera (design doc 5.22.5): one controller at a time writes `stage.camera` and reads the mouse. Other modules import only this file. */

/** The two there are: the debug camera that flies, and the one over the player's shoulder. */
export const FLY = 'fly', THIRD_PERSON = 'third-person';

export interface CameraController {
  /** The way it looks round (rad): 0 is north (-z), and it grows turning left. */
  readonly yaw: number;
  /** It takes over, from the controller named `from` (null at the start); `stage.camera` still stands as that one left it. */
  enter?(from: string | null): void;
  /** Once a frame while it is the active one; `frameDt` is never longer than MAX_FRAME_DT. */
  frame(frameDt: number): void;
}

export { FOLLOW } from './third-person.ts';

export interface Cameras {
  /** The id of the controller that drives the camera now; null before there is one. */
  readonly active: string | null;
  /** The active controller's yaw; 0 without one. */
  readonly yaw: number;
  /** A controller others may call on by `id`. */
  register(id: string, controller: CameraController): void;
  /** Hands the camera to a registered controller. */
  activate(id: string): void;
  /** The same for a while: `pop` hands it back to whoever had it. */
  push(id: string): void;
  pop(): void;
}

declare module '../core/services.ts' {
  interface Services { camera: Cameras }
}
