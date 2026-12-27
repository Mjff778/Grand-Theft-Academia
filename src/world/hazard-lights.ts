/**
 * The hazard lamps of the streetcars broken down on their tracks (design doc 5.20.3; lighting implementation, section
 * 11): the four amber lamps at a car's corners on and off together, half a period each, every car on its own beat. The
 * emergency vehicles' light bars (beacons.ts) flash twice, side by side in turn; these do neither. Three parts, all of
 * them in shaders that read one clock, so nothing but the clock changes from frame to frame:
 * - the lenses (`lensMaterial`), drawn with each vehicle (src/vehicle-models);
 * - a halo in the haze round each lamp;
 * - a pool of amber light on the road before and behind the car, at night. No real lights: they are the beacons'.
 */
import { AdditiveBlending, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, Vector3 } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { attribute, cameraWorldMatrix, float, Fn, fract, length, mix, positionGeometry, smoothstep, step, uniform, uv, varying, vec3, vec4 } from 'three/tsl';
import { LIGHT_ONLY } from '../core/glow-nodes.ts';
import { emitter } from '../core/lighting-contract.ts';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { vehicleModel, type ParkedVehicle } from '../vehicle-models/api.ts';

/** One blink, seconds: 75 a minute, within the 60 to 120 the rules for road vehicles allow. Lit for the first half. */
export const HAZARD_PERIOD = 0.8;
const LIT = 0.5;

/** A halo's width (m); a pool's, and how far past the car's end its middle lies. */
const HALO = 2.6, POOL = { size: 11, ahead: 1.6, lift: 0.06 } as const;
const AMBER: N = vec3(1, 0.42, 0.04);

/** Whether a car's hazard lamps are lit at `seconds`: 1 or 0. The same for all four. */
export function hazardFlash(seconds: number, phase: number): number {
  const u = seconds / HAZARD_PERIOD + phase;
  return u - Math.floor(u) < LIT ? 1 : 0;
}

/** The lamps of one car in the world, its ends on the road, and its place in the blink (0–1). */
export interface HazardSite { lamps: Vector3[]; ends: [Vector3, Vector3]; phase: number }

/** The vehicles' hazard lamps, where their models have lenses: one lamp for each lens, at its middle. */
export function hazardSites(vehicles: readonly ParkedVehicle[], groundAt: (x: number, z: number) => number): HazardSite[] {
  return vehicles.flatMap(({ kind, matrix, phase }) => {
    const { lenses } = vehicleModel(kind);
    if (!lenses) return [];
    const position = lenses.getAttribute('position'), corners = new Map<string, { sum: Vector3; n: number }>();
    for (let i = 0; i < position.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i), key = `${p.x > 0},${p.z > 0}`;
      const corner = corners.get(key) ?? { sum: new Vector3(), n: 0 };
      corner.sum.add(p);
      corner.n++;
      corners.set(key, corner);
    }
    const local = [...corners.values()].map(({ sum, n }) => sum.divideScalar(n));
    const front = Math.max(...local.map((p) => p.x)), back = Math.min(...local.map((p) => p.x));
    const onRoad = (x: number): Vector3 => {
      const p = new Vector3(x, 0, 0).applyMatrix4(matrix);
      return p.setY(groundAt(p.x, p.z) + POOL.lift);
    };
    return [{ lamps: local.map((p) => p.applyMatrix4(matrix)), ends: [onRoad(front + POOL.ahead), onRoad(back - POOL.ahead)], phase }];
  });
}

export interface HazardLights {
  /** The halos and the pools; the lenses hang on the vehicles. */
  group: Group;
  /** For the vehicles' `lenses` geometry with its `beacon` attribute (phase in y): vertex-coloured, blinking. */
  lensMaterial: MeshBasicNodeMaterial;
  /** Moves the clock. */
  update(seconds: number): void;
}

/** A unit plane for each place: xyz where, w the phase of the car it belongs to. */
function planes(name: string, material: MeshBasicNodeMaterial, places: readonly { at: Vector3; phase: number }[], order: number): Mesh {
  const plane = new PlaneGeometry(1, 1), geometry = new InstancedBufferGeometry();
  for (const [key, value] of Object.entries(plane.attributes)) geometry.setAttribute(key, value);
  geometry.setIndex(plane.index);
  geometry.setAttribute('hazard', new InstancedBufferAttribute(new Float32Array(places.flatMap(({ at, phase }) => [at.x, at.y, at.z, phase])), 4));
  geometry.instanceCount = places.length;
  const mesh = emitter(new Mesh(geometry, material));
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = places.length > 0;
  return mesh;
}

export function createHazardLights(sites: readonly HazardSite[]): HazardLights {
  const clock = uniform(0), night: N = LOOK.lamps;
  /** As hazardFlash. */
  const flash = (phase: N): N => float(1).sub(step(LIT, fract((clock as N).div(HAZARD_PERIOD).add(phase))));

  // Dark amber plastic when off. By day bright enough to read against a sunlit street; at night it blooms.
  const lensMaterial = new MeshBasicNodeMaterial({ vertexColors: true });
  lensMaterial.name = 'hazard-lenses';
  const level: N = mix(float(0.18), mix(float(6), float(15), night), flash((attribute('beacon', 'vec2') as N).y));
  lensMaterial.colorNode = vec4(level, level, level, float(1));

  const glow = (name: string): MeshBasicNodeMaterial => {
    const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
    material.name = name;
    // Light only: nothing of the quad goes into the scene pass's normals and motion (core/glow-nodes.ts).
    material.mrtNode = LIGHT_ONLY;
    return material;
  };
  const place: N = attribute('hazard', 'vec4'), lit: N = varying(flash(place.w)), r: N = length(uv().sub(0.5).mul(2)), soft: N = smoothstep(1, 0, r);

  const halo = glow('hazard-halo');
  halo.positionNode = Fn(() => {
    const g: N = positionGeometry;
    return place.xyz.add((cameraWorldMatrix as N).mul(vec4(g.x, g.y, 0, 0)).xyz.mul(HALO));
  })();
  halo.colorNode = vec4(AMBER.mul(soft.pow(3).mul(0.5).add(smoothstep(0.16, 0, r).mul(1.6))).mul(mix(float(0.7), float(2), night)).mul(lit), 1);

  const pool = glow('hazard-pool');
  pool.polygonOffset = true;
  pool.polygonOffsetFactor = -2;
  pool.polygonOffsetUnits = -2;
  pool.positionNode = Fn(() => {
    const g: N = positionGeometry;
    return place.xyz.add(vec3(g.x, 0, g.y.negate()).mul(POOL.size));
  })();
  pool.colorNode = vec4(AMBER.mul(soft.mul(soft)).mul(night).mul(0.3).mul(lit), 1);

  const group = new Group();
  group.name = 'hazard-lights';
  group.add(
    planes('hazard-pools', pool, sites.flatMap(({ ends, phase }) => ends.map((at) => ({ at, phase }))), 9),
    planes('hazard-halos', halo, sites.flatMap(({ lamps, phase }) => lamps.map((at) => ({ at, phase }))), 10),
  );
  return { group, lensMaterial, update(seconds) { clock.value = seconds; } };
}
