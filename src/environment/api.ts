import type { DirectionalLight, Vector3 } from 'three';
import type { SkyPosition } from './solar.ts';
import type { LocalDateTime } from './world-clock.ts';

export type { LocalDateTime } from './world-clock.ts';
export type { SkyPosition } from './solar.ts';
/** The look of the moment as shader uniforms: other modules' materials and passes read them, only the environment writes. */
export { LOOK } from './look-uniforms.ts';
/** A material's userData key: its surface is too small and restless for the edges of shadows on it to be seen. */
export { PLAIN_SHADOWS } from './shadow-filter.ts';
/** For other shadow maps than the key light's: reading one, the noise that moves every frame, and the plane a pixel is on. */
export { depthMap, movingNoise, triangleNormal } from './shadow-filter.ts';
/** Says that the smooth parts of a material (glass, car paint) mirror what stands round them, at the ultra tier. */
export { mirrorsTheCampus, WINDOW_FACES } from './mirror-nodes.ts';
/** Which windows are lit at night, by each window's lot, and in what light. */
export { builtWindowLot, drawnWindowLot, windowLight } from './window-light.ts';
/** Sky shading shared with the air pass: the horizon's colour in a direction, and the scattering phase function. */
export { henyey, horizonColor } from './sky-dome.ts';

/**
 * A near shadow map of what stands still (still-maps.ts): `span` metres across the light from `dir`, centred on
 * `centre`. It shows the ordinary scene and what is on `layer`. `drawn` counts its drawings: when it has gone up, the
 * map is drawn with the next picture, and what is on `layer` should be what belongs there.
 */
export interface StillMap { readonly layer: number; readonly span: number; readonly centre: Readonly<Vector3>; readonly dir: Readonly<Vector3>; readonly drawn: number }

/** What other modules and the debug UI may ask of the environment. */
export interface EnvironmentQuery {
  /** The world clock's current local date and time (a copy). */
  now(): LocalDateTime;
  /** Jumps to this minute (0–1440) of the current day. */
  setMinute(minute: number): void;
  setPaused(paused: boolean): void;
  readonly paused: boolean;
  /** The sun's altitude and azimuth as of the last frame. */
  sun(): SkyPosition;
  /** The one shadow-casting light (the sun by day, the moon at night); the air pass reads its shadow map. */
  readonly keyLight: DirectionalLight;
  /**
   * Says that something which casts into the cached shadow map has moved: the map, otherwise drawn only when the light
   * or the camera has moved, is drawn again (at most 30 times a second). People and vehicles need not: they cast into
   * the near map, drawn every frame (the `scenery` service puts what is added as `moving` or `nearShadow` there).
   */
  shadowCastersMoved(): void;
  /** The near shadow maps of what stands still, the finest first; none but at the ultra tier. */
  readonly stillMaps: readonly StillMap[];
  /** Turns the near shadow map of people and vehicles off (the bench's comparison): nothing is drawn into it and it darkens nothing. */
  setNearShadow(on: boolean): void;
  /** How many times the near map was asked to be drawn. */
  readonly nearShadowRedraws: number;
  /**
   * For the camera's light meter (src/render/picture-meter.ts), while the live sky sets the exposure: what a mid-grey
   * world under this light would send to the eye, and the least the exposure may be closed to. Null under the tuned sky.
   */
  readonly metering: { expected: number; least: number } | null;
  /** What the light meter found: the exposure by day is multiplied by it. */
  setMetered(factor: number): void;
}

declare module '../core/services.ts' {
  interface Services {
    environment: EnvironmentQuery;
  }
}
