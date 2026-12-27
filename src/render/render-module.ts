import type { Texture } from 'three';
import { debugHooks } from '../core/debug-hooks.ts';
import { auditLighting } from '../core/lighting-contract.ts';
import type { GameModule } from '../core/module.ts';
import '../environment/api.ts';
import { ResolutionGovernor } from './governor.ts';
import { createPictureMeter } from './picture-meter.ts';
import { installPost } from './post.ts';

/**
 * Game module: the post-processing pipeline by the `quality` service's tier, drawn with the `environment` service's
 * key light (so it comes after both), and the resolution governor that holds the frame rate within the tier's pixel
 * ratio, and the camera's light meter for the live sky's exposure. `steady` false (`?fixed`) keeps the tier's resolution whatever the frame rate; so does a tier whose
 * `governor` is off (ultra), which draws at the screen's own pixel ratio.
 */
export function renderModule(steady = true): GameModule {
  let govern = (_dt: number): void => {};
  let meter = (_dt: number): void => {};
  return {
    id: 'render',
    init({ stage, services }) {
      const quality = services.get('quality'), environment = services.get('environment');
      let picture: Texture | null = null;
      // The unsubscribes are dropped: game modules live as long as the page.
      installPost(stage, quality, environment.keyLight, (lit) => { picture = lit; });
      // Not waited for: until it is there the exposure follows from the falling light alone.
      createPictureMeter(stage.renderer, () => picture).then((made) => {
        if (!made) return;
        meter = (dt) => {
          const { metering } = environment;
          if (metering) environment.setMetered(made.step(dt, metering));
        };
      }, (err: unknown) => console.warn('render: no light meter', err));
      // Built on the canvas's ratio, which is always finite; a tier without a governor (ultra) has no finite cap.
      const governor = new ResolutionGovernor(stage.pixelRatio);
      // A tier without the governor draws at the screen's own ratio (up to its cap) and never resets it: the next
      // tier that has one starts it again from the canvas's ratio under that tier's cap. installPost subscribed first,
      // so the stage already holds the new cap; the tier's own cap can be above what the screen has (1.25 on a screen
      // of ratio 1), and the governor would then spend its first windows stepping down to no effect.
      quality.subscribe((_tier, settings) => {
        if (settings.governor) governor.reset(stage.pixelRatio);
      });
      if (steady) {
        govern = (dt) => {
          if (!quality.settings.governor) return;
          const next = governor.step(dt);
          if (next !== null) stage.setMaxPixelRatio(next);
        };
      }
      // What in the scene does not fit the lighting (core/lighting-contract.ts); the smoke test expects none.
      debugHooks.lighting = () => auditLighting(stage.scene);
      debugHooks.resolution = () => (quality.settings.governor
        ? { cap: quality.settings.maxPixelRatio, ratio: governor.ratio, steady }
        : { cap: stage.pixelRatio, ratio: stage.pixelRatio, steady: false });
    },
    frame(frameDt) {
      govern(frameDt);
      meter(frameDt);
    },
  };
}
