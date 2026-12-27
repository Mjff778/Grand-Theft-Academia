import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { FLY, THIRD_PERSON } from './api.ts';
import { CameraDesk } from './cameras.ts';
import { flyCamera, type FlyState } from './fly-camera.ts';
import { thirdPersonCamera } from './third-person-camera.ts';
import type { Look } from './third-person.ts';

export interface CameraOptions {
  /** Where the fly camera starts. It drives from the start when `first` says so; V changes between the two. */
  fly: FlyState;
  /** How the camera looks over the player's shoulder at the start. */
  look: Look;
  first: typeof FLY | typeof THIRD_PERSON;
}

/**
 * The cameras. After the character, whom one of them follows, and before the world: each frame the world fills its trees
 * and furniture for where the camera now is.
 */
export function cameraModule({ fly, look, first }: CameraOptions): GameModule {
  const desk = new CameraDesk();
  let toggled: () => boolean = () => false;
  return {
    id: 'camera',
    init(ctx) {
      ctx.services.provide('camera', desk);
      desk.register(FLY, flyCamera(ctx, fly));
      desk.register(THIRD_PERSON, thirdPersonCamera(ctx, look));
      // Not F8, which is a media key on a Mac.
      ctx.input.bind('toggleFly', ['KeyV']);
      toggled = () => ctx.input.wasPressed('toggleFly');
      desk.activate(first);
      // The world builds first what is near where the camera stands.
      desk.frame(0);
    },
    update() {
      if (toggled()) desk.activate(desk.active === FLY ? THIRD_PERSON : FLY);
    },
    frame(frameDt) {
      // Same cap as the game loop, so a long hitch cannot teleport the camera.
      desk.frame(Math.min(Math.max(frameDt, 0), MAX_FRAME_DT));
    },
  };
}
