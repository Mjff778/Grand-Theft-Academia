/**
 * The look of the moment, as uniforms every shader shares (design doc 5.16.3-5.16.6): the environment sets them from
 * the day cycle every frame; the sky, the air pass, the film grade and the world's materials read them.
 * The defaults are the dusk moment after rain. Colours are scene-linear; "1" is roughly a mid-grey wall in open shade
 * before exposure.
 */
import { Color, Vector2, Vector3 } from 'three';
import { renderGroup, uniform as ownUniform } from 'three/tsl';

/**
 * In a buffer that is written once a drawing for all objects alike. By itself three keeps a uniform's value with each
 * object, and with the clock running the whole look changes every frame: a write for every one of several hundred objects.
 */
const uniform = ((value: number) => ownUniform(value).setGroup(renderGroup)) as typeof ownUniform;

export const LOOK = {
  /** Toward the sun (below the horizon at night), toward the moon, toward whichever lights the scene. */
  sunDir: uniform(new Vector3(-0.94, 0.13, 0.32).normalize()),
  moonDir: uniform(new Vector3(0.9, 0.3, -0.3).normalize()),
  lightDir: uniform(new Vector3(-0.94, 0.13, 0.32).normalize()),
  /** 1, down to 0 where the light changes between the sun and the moon: for what leans on its direction and not on its strength (DayLook.lightSure). */
  lightSure: uniform(1),
  /** 1 while shadows are as fine and as soft as the sun makes them (the ultra tier, still-maps.ts); 0 at the others. */
  softShadows: uniform(0),
  /** 1 while the light between the buildings is traced (the ultra tier, light-field.ts); 0 at the others and until it is there. What stands in for that light by hand gives way to it. */
  bounce: uniform(0),
  /** The sun's colour in the sky, and the strength of its glow, of the hot core at the horizon and of its disc. */
  sunColor: uniform(new Color(1.0, 0.6, 0.3)),
  sunGlow: uniform(1),
  horizonCore: uniform(1),
  sunDisc: uniform(120),
  stars: uniform(0),
  moon: uniform(0),
  /** How light the live sky is: what the environment map, which holds the sky as a share of it, is multiplied by (scene.environmentIntensity); 1 with the tuned sky, whose map holds its light itself. */
  skyLevel: uniform(1),
  /** Sky colours. */
  zenith: uniform(new Color(0.07, 0.14, 0.3)),
  horizonWarm: uniform(new Color(1.0, 0.52, 0.2)),
  horizonAway: uniform(new Color(0.16, 0.24, 0.36)),
  /** Cloud deck: coverage 0 (clear) to 1 (overcast). */
  cloudCover: uniform(0.54),
  /** Cloud from below: thin and thick parts, how much a low sun rakes the base, how much the edges burn. */
  cloudThin: uniform(new Color(0.15, 0.2, 0.28)),
  cloudThick: uniform(new Color(0.026, 0.037, 0.058)),
  cloudRake: uniform(1),
  cloudEdge: uniform(1),

  /** Air: extinction per metre at the ground, and how much of the key light and of the sky it scatters. */
  fogSigma: uniform(0.0022),
  fogSun: uniform(1.3),
  fogLight: uniform(new Color(1.0, 0.6, 0.3)),
  fogAmbient: uniform(new Color(0.1, 0.13, 0.18)),
  /** The haze thins with height above `groundY` (the ground under the camera) on this scale, metres. */
  fogHeight: uniform(38),
  /** The air is marched this far, metres; the rest is added in one step. */
  fogMaxDistance: uniform(420),
  groundY: uniform(0),

  /** Weather (design doc 5.16.4): how wet the ground is (0 dry, 1 just rained), the puddle level (0 none, 1 flooded). */
  wet: uniform(1.0),
  puddles: uniform(0.44),
  /** Rain streaks, damp patches and splashed wall feet on buildings: 1 in the game, 0 in the labs (clean profile colours). */
  weathering: uniform(1),

  /** Night-side lights: the share of windows lit and their strength, and how far on the street lamps are (0 to 1). */
  windowsLit: uniform(0.34),
  windowGlow: uniform(1.5),
  lamps: uniform(1),
  /** Where the painted lamp light fades in, metres from the eye (set by the quality tier). */
  lampFade: uniform(new Vector2(40, 110)),

  /** Camera and film. */
  exposure: uniform(0.58),
  agxMix: uniform(0.45),
  saturation: uniform(1.06),
  /** 0: the film the tuned moments were made for, cool shadows and warm highlights. 1: a neutral one, for light taken from the live sky. */
  neutral: uniform(0),
  vignette: uniform(0.34),
  grain: uniform(0),
  bloom: uniform(0.42),
  aoStrength: uniform(0.85),
};
