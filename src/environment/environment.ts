import { AmbientLight, DirectionalLight, Vector3, type Camera, type Scene } from 'three';
import { ownLight } from '../core/lighting-contract.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS, type QualitySettings } from '../core/quality.ts';
import type { Stage } from '../core/stage.ts';
import { MOVER_LAYER } from '../world/api.ts';
import { dayLook, type DayLook, type RGB } from './day-cycle.ts';
import { createEnvLight, skyLightStale, SKY_LIGHT_MIN_INTERVAL, type EnvLight } from './env-light.ts';
import { KeyShadowNode, NEAR_SHADOW } from './key-shadow-node.ts';
import type { LiveLight } from './live-light.ts';
import { LOOK } from './look-uniforms.ts';
import { createSkyDome } from './sky-dome.ts';
import type { StillMap } from './api.ts';
import type { SkyPosition } from './solar.ts';
import { StillMaps, type StillMapSize } from './still-maps.ts';
import type { LocalDateTime } from './world-clock.ts';

/**
 * The key light's shadow map covers `span` metres, centred `ahead` metres in front of the camera, and the light
 * stands `distance` metres off. Most of the scene stands still, so the map is drawn again only when it would differ:
 * when the place it should be centred on has moved `slack` metres from where it was drawn, or the light has turned
 * `turn` radians (at the game's pace, about four times a second); and, while something that casts a shadow is moving
 * (Environment.shadowCastersMoved), at most once every `moving` seconds. `bias` is how far behind the map's surface a
 * point must lie to be in shadow, as a share of the shadow camera's depth (shadowBiasMetres gives it in metres).
 * `casterLayers` are the layers of stand-ins drawn into the map and not by the main camera (src/world/layers.ts).
 * People and vehicles are not in this map: they cast into the near map (key-shadow-node.ts), drawn every frame.
 */
export const SHADOW = { span: 640, ahead: 240, distance: 1500, slack: 48, turn: 0.0005, moving: 1 / 30, bias: -0.0001, casterLayers: [6, 7] };

/**
 * A shadow offset in metres along the light: anything that stands less than this in front of a surface throws no shadow
 * on it. The shadow camera reaches from 1 m to twice SHADOW.distance.
 */
export const shadowBiasMetres = (bias: number): number => Math.abs(bias) * (SHADOW.distance * 2 - 1);

/** True when the shadow map drawn for (drawnCentre, drawnDir) no longer serves (centre, dir); always before the first drawing. */
export function shadowStale(drawn: { centre: Vector3; dir: Vector3 } | null, centre: Vector3, dir: Vector3): boolean {
  return drawn === null || drawn.centre.distanceTo(centre) > SHADOW.slack || drawn.dir.angleTo(dir) > SHADOW.turn;
}

/** The sky dome's radius as a share of camera.far, so the far plane never clips it. */
const DOME_SHARE = 0.9;
/** The frame time assumed when apply is not told one. */
const DEFAULT_DT = 1 / 60;

export interface EnvironmentOptions {
  /** For tests: an environment light that does not need a renderer. */
  envLight?: EnvLight;
  /**
   * 'after-rain' (the game): wetness and cloud follow the day cycle. 'dry' (the labs): no water on the ground and no
   * weathering on walls, so a building is seen in its profile's own colours.
   */
  weather?: 'after-rain' | 'dry';
  /** Side of the key light's shadow map in texels (default 4096). */
  shadowMapSize?: number;
  /**
   * The live sky (the game, on WebGPU): the sun, the haze and the exposure then come from it, by day, instead of from
   * the tuned moments. Without it (the WebGL 2 fallback, the labs) the tuned moments and their sky light the scene.
   */
  live?: LiveLight | null;
}

/** The near shadow map of people and vehicles: side in texels, metres covered, metres ahead of the camera. */
export type NearShadowSize = QualitySettings['nearShadow'];

export interface Environment {
  /**
   * Moves the sun, moon, key light, sky, air and exposure to this time, keeps the sky dome and the shadow map on the
   * camera, and gives the sky's light its share of work. `dt` is the frame's real time in seconds; `held` says that the
   * clock stands, and with it the wind.
   */
  apply(t: LocalDateTime, camera: Camera, dt?: number, held?: boolean): void;
  /** Finishes at once what apply spreads over frames, the environment map: before the first picture. */
  finishLight(): void;
  /** The one shadow-casting light: the sun by day, the moon at night. The air pass reads its shadow map. */
  readonly keyLight: DirectionalLight;
  /** The sun's altitude and azimuth at the last apply (zero before the first). */
  readonly sun: SkyPosition;
  /** The name of the nearer tuned moment at the last apply ('Dusk', 'Noon', ...). */
  readonly moment: string;
  /** How many times the sky's light was (re-)made (EnvLight.refreshes). */
  readonly envRefreshes: number;
  /** How many times the shadow map was asked to be drawn. */
  readonly shadowRedraws: number;
  /** How many times the near map of people and vehicles was asked to be drawn (once an apply while it is on). */
  readonly nearShadowRedraws: number;
  /** The near map's light (for the vehicle lab's shadow-offset box, which now governs the near map's bias). */
  readonly nearLight: DirectionalLight;
  /** The near shadow maps of what stands still, the finest first (still-maps.ts); none unless the tier asks for them. */
  readonly stillMaps: readonly StillMap[];
  /** The cached map's side (`far`, texels), the near map's size and place, and the near maps of what stands still (quality tier). */
  setShadowSizes(s: { far: number; near: NearShadowSize; still?: readonly StillMapSize[] }): void;
  /** Turns the near map off (the bench's comparison): nothing is drawn into it and it darkens nothing. */
  setNearShadow(on: boolean): void;
  /**
   * Says that something which casts into the cached map has moved since the map was drawn: the map is drawn again at
   * the next apply, at most once every SHADOW.moving seconds. Call it every frame while such things move. People and
   * vehicles need not: they are in the near map (MOVER_LAYER), drawn every frame.
   */
  shadowCastersMoved(): void;
  /** The height of the ground under the camera, metres: the haze is thickest there. */
  setGroundY(y: number): void;
  dispose(): void;
}

const setRGB = (target: { setRGB(r: number, g: number, b: number): unknown }, c: RGB): void => { target.setRGB(c[0], c[1], c[2]); };

/**
 * Light, sky and air for the time of day (design doc 5.16.3). Adds to `stage.scene` one DirectionalLight with a
 * shadow map (the sun by day, the moon at night) and the sky dome; sets scene.environment to the sky's own light and
 * clears scene.background (the dome covers it). Everything else that changes over the day goes out through the look
 * uniforms (look-uniforms.ts), which the air pass, the film grade and the world's materials read. With `options.live`
 * the sky, and by day the light that follows from it, are the live sky's (live-light.ts).
 * Needs an initialised renderer unless `options.envLight` is given.
 */
export function createEnvironment(stage: Stage, options: EnvironmentOptions = {}): Environment {
  const scene: Scene = stage.scene;
  const dry = options.weather === 'dry';
  const live = options.live ?? null;
  const previous = { background: scene.background, environment: scene.environment, intensity: scene.environmentIntensity, shadows: stage.renderer.shadowMap.enabled };
  scene.background = null;
  stage.renderer.shadowMap.enabled = true;

  const light = ownLight(new DirectionalLight(0xffffff, 1));
  light.name = 'key-light';
  light.castShadow = true;
  let mapSize = options.shadowMapSize ?? 4096;
  light.shadow.mapSize.set(mapSize, mapSize);
  const shadowCamera = light.shadow.camera;
  shadowCamera.left = shadowCamera.bottom = -SHADOW.span / 2;
  shadowCamera.right = shadowCamera.top = SHADOW.span / 2;
  shadowCamera.near = 1;
  shadowCamera.far = SHADOW.distance * 2;
  shadowCamera.updateProjectionMatrix();
  // With a layer of its own above 0 set, three keeps this mask (r187 ShadowNode.updateShadow) instead of copying that of
  // whichever camera draws: the map shows the ordinary scene and the casters that stand in for what follows the camera.
  for (const layer of SHADOW.casterLayers) shadowCamera.layers.enable(layer);
  light.shadow.bias = SHADOW.bias;
  light.shadow.normalBias = 0.08;
  light.shadow.radius = 3;
  // Drawn when apply asks. Left to itself the map is drawn every frame, and once more for every other camera
  // (the wet ground's mirror image).
  light.shadow.autoUpdate = false;
  light.shadow.needsUpdate = true;
  // The key light's shadow node: the cached map above and the near map of people and vehicles. three reads it when it
  // first sets up the light's shadow, so it must be in place before the first frame. (@types/three lacks the field.)
  const still = new StillMaps();
  const shadowNode = new KeyShadowNode(light, MOVER_LAYER, live && ((position) => live.shadeAt(position)), still.lights);
  (light.shadow as { shadowNode?: KeyShadowNode }).shadowNode = shadowNode;
  const nearLight = shadowNode.nearLight;
  let near: NearShadowSize = { size: 0, span: 0, ahead: 0 };
  let nearOn = true;
  let nearShadowRedraws = 0;
  const sizeNear = (next: NearShadowSize): void => {
    near = { ...next };
    nearLight.shadow.mapSize.set(near.size, near.size);
    const camera = nearLight.shadow.camera;
    camera.left = camera.bottom = -near.span / 2;
    camera.right = camera.top = near.span / 2;
    camera.updateProjectionMatrix();
  };
  sizeNear(QUALITY_SETTINGS[DEFAULT_QUALITY].nearShadow);
  // In the scene while the still maps are in use. It gives no light: three makes a material's shader anew when the lights
  // of its scene are others, and the shadow node's own change of shape would go unnoticed.
  const stillMark = ownLight(new AmbientLight(0x000000, 0));
  stillMark.name = 'still-shadows-in-use';
  scene.add(light, light.target);

  const tuned = live ? null : createSkyDome('full');
  const sky = live?.dome ?? tuned!;
  scene.add(sky);

  const dir = new Vector3(), forward = new Vector3(), right = new Vector3(), up = new Vector3(), centre = new Vector3();
  const nearCentre = new Vector3(), nearRight = new Vector3(), nearUp = new Vector3();
  const worldUp = new Vector3(0, 1, 0);
  let drawn: { centre: Vector3; dir: Vector3 } | null = null;
  let shadowRedraws = 0;
  let castersMoved = false;
  let sinceDrawn = 0;
  /** Frames the cached map has been due and another was drawn. */
  let waited = 0;

  /** Sets the look uniforms and the light from the day cycle. */
  const applyLook = (day: DayLook): void => {
    const k = day.look;
    LOOK.sunDir.value.set(day.sunDir.x, day.sunDir.y, day.sunDir.z);
    LOOK.moonDir.value.set(day.moonDir.x, day.moonDir.y, day.moonDir.z);
    LOOK.lightDir.value.set(day.lightDir.x, day.lightDir.y, day.lightDir.z);
    LOOK.lightSure.value = day.lightSure;
    setRGB(light.color, k.light);
    light.intensity = k.lightIntensity;
    scene.environmentIntensity = k.env;
    setRGB(LOOK.sunColor.value, k.skySun);
    LOOK.sunGlow.value = k.sunGlow;
    LOOK.horizonCore.value = k.horizonCore;
    LOOK.sunDisc.value = k.sunDisc;
    setRGB(LOOK.zenith.value, k.zenith);
    setRGB(LOOK.horizonWarm.value, k.horizonWarm);
    setRGB(LOOK.horizonAway.value, k.horizonAway);
    setRGB(LOOK.cloudThin.value, k.cloudThin);
    setRGB(LOOK.cloudThick.value, k.cloudThick);
    LOOK.cloudRake.value = k.cloudRake;
    LOOK.cloudEdge.value = k.cloudEdge;
    LOOK.fogSigma.value = k.fogSigma;
    setRGB(LOOK.fogLight.value, k.fogLight);
    LOOK.fogSun.value = k.fogSun;
    setRGB(LOOK.fogAmbient.value, k.fogAmbient);
    LOOK.exposure.value = k.exposure;
    LOOK.saturation.value = k.saturation;
    LOOK.windowsLit.value = k.windowsLit;
    LOOK.windowGlow.value = k.windowGlow;
    LOOK.lamps.value = k.lamps;
    LOOK.stars.value = k.stars;
    LOOK.moon.value = k.moon;
    LOOK.wet.value = dry ? 0 : Math.min(1, k.wet);
    LOOK.weathering.value = dry ? 0 : 1;
    LOOK.cloudCover.value = Math.min(1, Math.max(0, k.cloud));
  };

  /**
   * Centres the near map `near.ahead` metres in front of the camera on the ground under it (not at the camera's height:
   * a camera flying high would slide the people on the ground into the map's fading edge), in whole texels across the
   * light, and asks for it to be drawn. It faces the way the cached map was drawn (`drawnDir`), and its texel grid is
   * taken from that direction too: between drawings of the cached map the light turns less than SHADOW.turn, and a
   * grid from this frame's light would slide the map by a texel now and then, so that shadows crawl.
   * `forward` is the camera's horizontal facing, set by follow.
   */
  const followNear = (camera: Camera, drawnDir: Vector3): void => {
    nearCentre.copy(camera.position).addScaledVector(forward, near.ahead);
    nearCentre.y = LOOK.groundY.value;
    const texel = near.span / near.size;
    nearRight.crossVectors(worldUp, drawnDir).normalize();
    nearUp.crossVectors(drawnDir, nearRight).normalize();
    const along = nearCentre.dot(drawnDir);
    const r = Math.round(nearCentre.dot(nearRight) / texel) * texel;
    const u = Math.round(nearCentre.dot(nearUp) / texel) * texel;
    nearCentre.copy(nearRight).multiplyScalar(r).addScaledVector(nearUp, u).addScaledVector(drawnDir, along);
    // Neither is in the scene: their world matrices are not updated by the render.
    nearLight.target.position.copy(nearCentre);
    nearLight.target.updateMatrixWorld();
    nearLight.position.copy(nearCentre).addScaledVector(drawnDir, NEAR_SHADOW.distance);
    nearLight.updateMatrixWorld();
    nearLight.shadow.needsUpdate = true;
    nearShadowRedraws++;
  };

  /** Keeps the light, its shadow map and the sky dome on the camera. */
  const follow = (camera: Camera, dt: number): void => {
    sinceDrawn += dt;
    dir.copy(LOOK.lightDir.value);
    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();
    centre.copy(camera.position).addScaledVector(forward, SHADOW.ahead);
    // Whole shadow texels across the light, so shadows do not crawl as the camera moves. Only where the camera is
    // across the light matters to the map: along it, the centre stays on the plane through the world's origin, and
    // the map reaches SHADOW.distance either side of that plane (the play area is within about 1.1 km of the origin).
    const texel = SHADOW.span / mapSize;
    right.crossVectors(worldUp, dir).normalize();
    up.crossVectors(dir, right).normalize();
    const r = Math.round(centre.dot(right) / texel) * texel;
    const u = Math.round(centre.dot(up) / texel) * texel;
    centre.copy(right).multiplyScalar(r).addScaledVector(up, u);
    const changed = castersMoved && sinceDrawn >= SHADOW.moving;
    const due = shadowStale(drawn, centre, dir) || changed;
    // One map a frame, this one or one of the still maps; each has its turn when all are due all the time (a slow picture).
    const mine = due && waited >= still.all.length;
    const other = !mine && still.follow(camera, dir) > 0;
    waited = due && other ? waited + 1 : 0;
    if (drawn === null || (due && !other)) {
      if (changed) still.changed();
      castersMoved = false;
      sinceDrawn = 0;
      drawn ??= { centre: new Vector3(), dir: new Vector3() };
      drawn.centre.copy(centre);
      drawn.dir.copy(dir);
      light.shadow.needsUpdate = true;
      shadowRedraws++;
    }
    // The light itself follows the sun every frame; only its shadow map waits.
    light.target.position.copy(drawn!.centre);
    light.target.updateMatrixWorld();
    light.position.copy(drawn!.centre).addScaledVector(dir, SHADOW.distance);
    if (nearOn) followNear(camera, drawn!.dir);
    sky.position.copy(camera.position);
    const far = 'far' in camera && typeof camera.far === 'number' ? camera.far : NaN;
    if (Number.isFinite(far)) sky.scale.setScalar(far * DOME_SHARE);
  };

  // The sky's light is made from the look uniforms: they must be set before the first map is rendered. Until the
  // first apply that is the uniforms' defaults (dusk); the first apply asks for a re-making at once.
  const envLight = options.envLight ?? createEnvLight(stage.renderer, live?.lightDome);
  scene.environment = envLight.texture;
  let made: { minute: number; cloud: number } | null = null;
  let sinceMade = 0;
  let sun: SkyPosition = { altitude: 0, azimuth: 0 };
  let moment = '';
  if (dry) LOOK.puddles.value = 0;

  return {
    keyLight: light,
    get sun() { return sun; },
    get moment() { return moment; },
    get envRefreshes() { return envLight.refreshes; },
    get shadowRedraws() { return shadowRedraws; },
    get nearShadowRedraws() { return nearShadowRedraws; },
    get stillMaps() { return still.all; },
    nearLight,

    apply(t, camera, dt = DEFAULT_DT, held = false) {
      const day = dayLook(t);
      sun = day.sun;
      moment = day.name;
      applyLook(day);
      let newSky = false;
      if (live) {
        newSky = live.apply({ minute: t.minute, altitude: sun.altitude, camera: camera.position, dt: held ? 0 : dt, passed: dt, key: light });
        // The environment map is the sky as a share of how light it is: the colours are a moment old, the light is this frame's.
        LOOK.skyLevel.value = scene.environmentIntensity = live.level;
      }
      follow(camera, dt);
      sinceMade += dt;
      const cloud = LOOK.cloudCover.value;
      if (made === null || newSky || (skyLightStale(made, t.minute, cloud) && sinceMade > SKY_LIGHT_MIN_INTERVAL && !envLight.busy)) {
        envLight.request();
        made = { minute: t.minute, cloud };
        sinceMade = 0;
      }
      // A step for every sixtieth of a second, at least one.
      for (let steps = Math.max(1, Math.round(dt * 60)); steps > 0; steps--) envLight.step();
    },

    finishLight() {
      while (envLight.busy) envLight.step();
    },

    setShadowSizes({ far, near: next, still: maps = [] }) {
      sizeNear(next);
      still.setSizes(maps);
      shadowNode.useStillMaps(maps.length);
      LOOK.softShadows.value = maps.length > 0 ? 1 : 0;
      if (maps.length > 0) scene.add(stillMark);
      else scene.remove(stillMark);
      if (far === mapSize) return;
      mapSize = far;
      // The shadow node resizes its map to mapSize the next time it draws it.
      light.shadow.mapSize.set(far, far);
      drawn = null;
    },

    setNearShadow(on) {
      nearOn = on;
      // three's own shadow intensity: at 0 the near map's term is 1 wherever it is looked up.
      nearLight.shadow.intensity = on ? 1 : 0;
    },

    shadowCastersMoved() {
      castersMoved = true;
    },

    setGroundY(y) {
      if (Number.isFinite(y)) LOOK.groundY.value = y;
    },

    dispose() {
      scene.remove(light, light.target, sky, stillMark);
      // Disposing the key light lets three drop its shadow node, which frees both maps.
      light.dispose();
      nearLight.dispose();
      still.dispose();
      tuned?.geometry.dispose();
      tuned?.material.dispose();
      envLight.dispose();
      live?.dispose();
      scene.environment = previous.environment;
      scene.environmentIntensity = previous.intensity;
      scene.background = previous.background;
      stage.renderer.shadowMap.enabled = previous.shadows;
    },
  };
}
