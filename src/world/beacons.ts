/**
 * The emergency vehicles' light bars, flashing (design doc 5.10, 5.16.13; lighting implementation, section 11): red
 * and a second colour in turn, each a double flash, every vehicle on its own beat. As the rules here have it, the second
 * colour is blue on police cruisers and white on fire trucks and ambulances. Three parts, as for the street lights:
 * - the lenses flash in their own shader (`lensMaterial`), drawn with each vehicle (src/vehicle-models);
 * - a halo in the haze round each lamp and a pool of coloured light on the road round each car, flashing with it;
 * - on the cars nearest the camera, one real red point light and one of the second colour, as many cars as the quality tier
 *   allows (`beaconLights`); farther off the pool on the road stands in for them, and the two cross-fade.
 * They flash day and night; by day they are much dimmer, and at night (LOOK.lamps) they light the street.
 */
import { AdditiveBlending, Color, Group, InstancedMesh, Matrix4, PlaneGeometry, PointLight, Vector3, type Camera } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { attribute, float, fract, length, mix, smoothstep, step, uniform, uv, vec4 } from 'three/tsl';
import { LIGHT_ONLY } from '../core/glow-nodes.ts';
import type { N } from '../core/noise-nodes.ts';
import { emitter, ownLight } from '../core/lighting-contract.ts';
import { LOOK } from '../environment/api.ts';
import { standingMatrix, vehicleModel } from '../vehicle-models/api.ts';
import type { ClosureModel, PlacedItem } from './closure-layout.ts';
import { LightPool, POOL_DECAY } from './light-pool.ts';

/** One flash cycle, seconds: red twice, then blue twice. */
export const BEACON_PERIOD = 0.9;
/** Within a cycle (0–1), when the red lamp is on; the blue lamp's flashes are the same half a cycle later. */
const FLASHES: readonly (readonly [number, number])[] = [[0, 0.09], [0.14, 0.23]];

/** The most real beacon lights any quality tier asks for (two per car); the pool holds that many, like the lamps'. */
export const MAX_BEACON_LIGHTS = 8;
/** Real beacon light: fades out between these distances from the camera (m), where the painted pool takes over. */
const REAL_FADE: readonly [number, number] = [70, 100];

const RED = new Color(1, 0.06, 0.03);
const BLUE = new Color(0.07, 0.2, 1);
/** The white lamp, a little cooler than the street lights and a little dimmer, so it does not wash out the red. */
const WHITE = new Color(0.75, 0.8, 0.9);

/** The colour of the right-hand lamp of each vehicle that flashes. */
const SECOND_LAMP: Partial<Record<ClosureModel, Color>> = { cruiser: BLUE, 'fire-truck': WHITE, ambulance: WHITE };

/** A vehicle's light bar: where its two lamps are in the world, the second's colour, and its own place in the flash cycle. */
export interface BeaconSite {
  red: Vector3;
  /** The lamp on the right: blue on a cruiser, white on a fire truck or an ambulance. */
  blue: Vector3;
  /** The right-hand lamp's light colour. */
  second: Color;
  /** Ground height under the car's centre. */
  ground: number;
  /** Where in the flash cycle the car starts, 0–1. */
  phase: number;
}

/** A car's place in the flash cycle, from where it stands: the same for the lenses (parkedVehicles in barriers.ts) and the rest. */
export function beaconPhase(x: number, z: number): number {
  const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return h - Math.floor(h);
}

/** Whether a lamp is lit at `seconds`: `side` 0 is the red lamp, 1 the other. 1 when on, 0 when off. */
export function beaconFlash(seconds: number, phase: number, side: 0 | 1): number {
  const u0 = seconds / BEACON_PERIOD + phase + side * 0.5;
  const u = u0 - Math.floor(u0);
  return FLASHES.some(([a, b]) => u >= a && u < b) ? 1 : 0;
}

/** The same as `beaconFlash`, in a shader. */
function flashNode(seconds: N, phase: N, side: N): N {
  const u = fract(seconds.div(BEACON_PERIOD).add(phase).add(side.mul(0.5)));
  let on: N = float(0);
  for (const [a, b] of FLASHES) on = on.add(step(a, u).mul(float(1).sub(step(b, u))));
  return on;
}

/** The light bars of the cruisers, fire trucks and ambulances among the closures, as placed; `groundAt` gives the ground's height. */
export function vehicleBeacons(placed: readonly PlacedItem[], groundAt: (x: number, z: number) => number): BeaconSite[] {
  const out: BeaconSite[] = [];
  for (const p of placed) {
    const kind = p.item.model, second = kind && SECOND_LAMP[kind];
    if (!kind || !second) continue;
    const { axles, lightBar } = vehicleModel(kind);
    if (!lightBar) continue;
    // The car stands on its wheels and may lean: its lamps lean with it, by the same matrix (barriers.ts, parkedVehicles).
    const stands = standingMatrix(axles, p.x, p.z, p.yaw, groundAt);
    const lampAt = (z: number) => new Vector3(lightBar.x, lightBar.y, z).applyMatrix4(stands);
    out.push({ red: lampAt(-lightBar.z), blue: lampAt(lightBar.z), second, ground: groundAt(p.x, p.z), phase: beaconPhase(p.x, p.z) });
  }
  return out;
}

export interface Beacons {
  group: Group;
  /**
   * The lenses' material, for the vehicles' `lenses` geometry with a `beacon` attribute (side in x, phase in y):
   * vertex-coloured, flashing.
   */
  lensMaterial: MeshBasicNodeMaterial;
  /** Moves the clock to `seconds`, turns the halos to the camera and puts the real lights on the `realLights / 2` nearest cars. */
  update(camera: Camera, realLights: number, seconds: number): void;
  readonly count: number;
}

export function createBeacons(sites: readonly BeaconSite[]): Beacons {
  const group = new Group();
  group.name = 'beacons';
  const clock = uniform(0);
  const night = LOOK.lamps;

  // Lenses: dark tinted plastic when off; when on, bright enough by day to read and to bloom at night.
  const lensMaterial = new MeshBasicNodeMaterial({ vertexColors: true });
  const beacon = attribute('beacon', 'vec2') as unknown as N;
  const on = flashNode(clock, beacon.y, beacon.x);
  const level = mix(float(0.12), mix(float(5.25), float(15), night), on);
  lensMaterial.colorNode = vec4(level, level, level, float(1));

  // Halos (one per lamp, facing the camera) and pools of light on the road (one per lamp, flat), additive and
  // coloured per instance; their strength is set every frame.
  const disc = (strength: number): MeshBasicNodeMaterial => {
    const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
    const r = length(uv().sub(0.5).mul(2));
    const f = smoothstep(1.0, 0.0, r);
    m.colorNode = vec4(1, 1, 1, 1).mul(f.mul(f).mul(strength));
    m.opacityNode = float(1);
    // Light only: nothing of the quad goes into the scene pass's normals and motion (core/glow-nodes.ts).
    m.mrtNode = LIGHT_ONLY;
    return m;
  };
  const plane = new PlaneGeometry(1, 1);
  const lamps = sites.length * 2;
  const halos = new InstancedMesh(plane, disc(3), Math.max(lamps, 1));
  halos.name = 'beacon-halos';
  halos.frustumCulled = false;
  halos.renderOrder = 10;
  halos.count = lamps;
  const poolMaterial = disc(1.5);
  poolMaterial.polygonOffset = true;
  poolMaterial.polygonOffsetFactor = -2;
  poolMaterial.polygonOffsetUnits = -2;
  const pools = new InstancedMesh(plane, poolMaterial, Math.max(lamps, 1));
  pools.name = 'beacon-pools';
  pools.frustumCulled = false;
  pools.renderOrder = 9;
  pools.count = lamps;
  const m = new Matrix4(), flatDown = new Matrix4().makeRotationX(-Math.PI / 2), black = new Color(0, 0, 0);
  // The pools lie on the road round the car, each pushed a little to its own lamp's side.
  sites.forEach((s, i) => {
    [s.red, s.blue].forEach((lamp, side) => {
      const cx = (s.red.x + s.blue.x) / 2, cz = (s.red.z + s.blue.z) / 2;
      const x = cx + (lamp.x - cx) * 3, z = cz + (lamp.z - cz) * 3;
      m.makeTranslation(x, s.ground + 0.12, z).multiply(flatDown).scale(new Vector3(16, 16, 1));
      pools.setMatrixAt(i * 2 + side, m);
      pools.setColorAt(i * 2 + side, black);
      halos.setColorAt(i * 2 + side, black);
    });
  });
  pools.instanceMatrix.needsUpdate = true;
  group.add(emitter(halos), emitter(pools));

  const lights: PointLight[] = [];
  for (let i = 0; i < MAX_BEACON_LIGHTS; i++) {
    // Even lights are red; odd ones take the colour of the vehicle they are on, each frame.
    const light = new PointLight(i % 2 === 0 ? RED : BLUE, 0, 32, POOL_DECAY);
    light.name = i % 2 === 0 ? 'beacon-red' : 'beacon-second';
    lights.push(light);
  }
  const pool = ownLight(new LightPool(lights));
  pool.name = 'beacon-pool';
  group.add(pool);

  const eye = new Vector3(), face = new Matrix4(), size = new Vector3(3.6, 3.6, 3.6), colour = new Color();
  const realShare = new Float32Array(sites.length);
  return {
    group,
    lensMaterial,
    get count() { return sites.length; },
    update(camera, realLights, seconds) {
      clock.value = seconds;
      const dark = night.value;
      eye.copy(camera.position);
      // Real lights on the nearest cars; each fades out toward the edge of its range, where the pool fades in.
      const cars = Math.min(Math.floor(realLights / 2), MAX_BEACON_LIGHTS / 2);
      const ranked = sites
        .map((s, i) => ({ s, i, d: s.red.distanceTo(eye) }))
        .filter((r) => r.d < REAL_FADE[1])
        .sort((a, b) => a.d - b.d)
        .slice(0, cars);
      realShare.fill(0);
      lights.forEach((light, k) => {
        // As many lights take part as the tier allows; one with no car near is dark, and the pool leaves dark ones out.
        light.visible = k < cars * 2;
        const r = ranked[k >> 1];
        if (!light.visible || !r) {
          light.intensity = 0;
          return;
        }
        const side = (k % 2) as 0 | 1;
        const fade = 1 - smoothstep01(REAL_FADE[0], REAL_FADE[1], r.d);
        realShare[r.i] = fade;
        const lamp = side === 0 ? r.s.red : r.s.blue;
        if (side === 1) light.color.copy(r.s.second);
        // Just above the bar, so the roof does not hide it from the road on its own side.
        light.position.set(lamp.x, lamp.y + 0.15, lamp.z);
        light.intensity = 1500 * beaconFlash(seconds, r.s.phase, side) * (0.2 + 0.8 * dark) * fade;
      });
      sites.forEach((s, i) => {
        for (const side of [0, 1] as const) {
          const lit = beaconFlash(seconds, s.phase, side);
          const tint = side === 0 ? RED : s.second;
          const lamp = side === 0 ? s.red : s.blue;
          face.copy(camera.matrixWorld);
          face.setPosition(lamp.x, lamp.y, lamp.z);
          face.scale(size);
          halos.setMatrixAt(i * 2 + side, face);
          halos.setColorAt(i * 2 + side, colour.copy(tint).multiplyScalar(lit * (0.12 + 0.88 * dark)));
          pools.setColorAt(i * 2 + side, colour.copy(tint).multiplyScalar(lit * (0.03 + 0.97 * dark) * (1 - realShare[i]!)));
        }
      });
      halos.instanceMatrix.needsUpdate = true;
      if (halos.instanceColor) halos.instanceColor.needsUpdate = true;
      if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
    },
  };
}

function smoothstep01(a: number, b: number, x: number): number {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}
