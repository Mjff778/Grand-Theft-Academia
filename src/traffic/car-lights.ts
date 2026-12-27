/**
 * The lights of the cars that drive (design doc 5.20.7), none of them real lights: the lenses glow, each lamp has a soft
 * halo, and the headlamps throw a patch of light on the road. What lies under every car is here too: the dark of its
 * belly, which holds it to the road where the near shadow map does not reach.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, PlaneGeometry, Sphere, Vector3 } from 'three';
import { MeshBasicNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu';
import { abs, attribute, cameraWorldMatrix, float, Fn, length, positionGeometry, smoothstep, userData, uv, varying, vec2, vec3, vec4 } from 'three/tsl';
import { LIGHT_ONLY } from '../core/glow-nodes.ts';
import { emitter } from '../core/lighting-contract.ts';
import type { N } from '../core/noise-nodes.ts';
import { LOOK, mirrorsTheCampus } from '../environment/api.ts';

const HEAD = new Color(1, 0.93, 0.82), TAIL = new Color(1, 0.02, 0.012), AMBER = new Color(1, 0.42, 0.04);

/** The `userData` key of a car's lamp mesh: a Vector4 of how far its lights are on (0–1), its brake lights (0 or 1), and which side's signals are lit (−1 left, 1 right, 0 none). */
export const LAMPS_KEY = 'carLamps';

/** What each vertex of a lamp gives off, told by its colour on the model: x the headlamp, y the tail lamp, z the signal (amber), w the side it is on (−1 left, 1 right). */
const KIND_ATTRIBUTE = 'lampKind';

/** The lamps' kinds from the colours the models share (linear): white and clear lenses in front, red behind, amber. */
export function lampKinds(geometry: BufferGeometry): Float32Array {
  const colour = geometry.getAttribute('color'), position = geometry.getAttribute('position');
  const out = new Float32Array(colour.count * 4);
  for (let i = 0; i < colour.count; i++) {
    const r = colour.getX(i), g = colour.getY(i), b = colour.getZ(i), x = position.getX(i);
    const side = position.getZ(i) < 0 ? -1 : 1;
    let kind: [number, number, number] = [0, 0, 0];
    if (r > 0.6 && g > 0.6 && b > 0.6) kind = x > 0 ? [r > 0.85 ? 1 : 0.5, 0, 0] : [0, 0, 0];
    else if (r > 0.95) kind = [0.25, 0, 0]; // a taxi's roof light
    else if (r > 0.2 && g < 0.1) kind = [0, 1, 0];
    else if (r > 0.5 && g < 0.4) kind = [0, 0, 1];
    out.set([...kind, side], i * 4);
  }
  return out;
}

const known = new WeakMap<BufferGeometry, BufferGeometry>();

/** The lamps' geometry with each vertex's kind; the rest is shared with `geometry`. */
export function litLamps(geometry: BufferGeometry): BufferGeometry {
  let out = known.get(geometry);
  if (out) return out;
  out = new BufferGeometry();
  out.name = geometry.name;
  out.setIndex(geometry.index);
  for (const [name, a] of Object.entries(geometry.attributes)) out.setAttribute(name, a);
  out.setAttribute(KIND_ATTRIBUTE, new BufferAttribute(lampKinds(geometry), 4));
  out.boundingBox = geometry.boundingBox;
  out.boundingSphere = geometry.boundingSphere;
  known.set(geometry, out);
  return out;
}

/** The lamps' lenses: as vehicleMaterials().lamp, giving off light where they are on. */
export function carLampMaterial(): MeshStandardNodeMaterial {
  const material = mirrorsTheCampus(new MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.1, metalness: 0 }));
  material.name = 'car-lamps';
  const kind: N = attribute(KIND_ATTRIBUTE, 'vec4'), state = userData(LAMPS_KEY, 'vec4') as unknown as N;
  const on: N = state.x, brake: N = state.y;
  const blink: N = smoothstep(0.5, 0.9, kind.w.mul(state.z));
  const head: N = vec3(...HEAD.toArray()).mul(kind.x.mul(on).mul(14));
  // The rear signals are red: the lamp on that side flashes as bright as the brake light.
  const tail: N = vec3(...TAIL.toArray()).mul(kind.y.mul(on.mul(0.8).add(brake.max(blink).mul(on.mul(1.4).add(1.5)))));
  const amber: N = vec3(...AMBER.toArray()).mul(kind.z.mul(blink).mul(on.mul(6).add(4)));
  material.emissiveNode = head.add(tail).add(amber) as never;
  return material;
}

/** A lamp as its halo is drawn: its place, how wide the halo is (m) and its light. */
export interface Glow { x: number; y: number; z: number; size: number; r: number; g: number; b: number }

/** Halos, one a lamp, facing whichever camera draws. */
function haloMaterial(): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
  material.name = 'car-halo';
  const place: N = attribute('glow', 'vec4');
  material.positionNode = Fn(() => {
    const g: N = positionGeometry;
    return place.xyz.add((cameraWorldMatrix as N).mul(vec4(g.x, g.y, 0, 0)).xyz.mul(place.w));
  })();
  const r: N = length(uv().sub(0.5).mul(2)), soft: N = smoothstep(1, 0, r), core: N = smoothstep(0.22, 0, r);
  material.colorNode = vec4((varying(attribute('glowColour', 'vec3')) as N).mul(soft.pow(3).mul(0.35).add(core.mul(1.4))), 1);
  material.mrtNode = LIGHT_ONLY;
  return material;
}

/** Metres: the patch of light in front of a car, from its bumper on, and the dark under it, past its sides and ends. */
const BEAM = { length: 21, width: 10, start: 0.4, lamps: 0.7, gain: 0.07 } as const;
const BELLY = { over: 0.35, dark: 0.62 } as const;

/**
 * Light on the road from the two headlamps: a lobe each, brightest some metres ahead, wider and fainter farther on. It is
 * added to the picture, so it is only as strong as dark asphalt would give it back; any stronger and it lies over the
 * road like mist.
 */
function beamMaterial(): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
  material.name = 'car-beam';
  flatOnRoad(material);
  const p: N = uv(), along: N = p.x, across: N = p.y.sub(0.5).mul(BEAM.width);
  const wide: N = along.mul(2.6).add(0.75);
  const lobe = (side: number): N => {
    const d: N = across.sub(side).div(wide);
    return d.mul(d).mul(-1.6).exp();
  };
  const far: N = smoothstep(0, 0.16, along).mul(smoothstep(1, 0.3, along).pow(1.6)), edge: N = smoothstep(0.5, 0.36, abs(p.y.sub(0.5)));
  material.colorNode = vec4(vec3(...HEAD.toArray()).mul(lobe(-BEAM.lamps).add(lobe(BEAM.lamps)).mul(far).mul(edge).mul(varying(attribute('level', 'float') as N))), 1);
  material.mrtNode = LIGHT_ONLY;
  return material;
}

/** Black, let through toward the edges. With LIGHT_ONLY its other outputs are zero with no opacity: the ground's own normals and motion stay. */
function bellyMaterial(): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, color: '#000000', fog: false });
  material.name = 'car-belly';
  flatOnRoad(material);
  const d: N = abs(uv().sub(0.5)).mul(2);
  const edge: N = smoothstep(1, 0.62, d.x).mul(smoothstep(1, 0.45, d.y));
  material.opacityNode = edge.mul(float(BELLY.dark)).mul(varying(attribute('level', 'float') as N)) as never;
  material.mrtNode = LIGHT_ONLY;
  return material;
}

/** A unit plane on the ground, one for each car: place.xyz its middle, place.w its yaw; extent its length and width. */
function flatOnRoad(material: MeshBasicNodeMaterial): void {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -2;
  material.polygonOffsetUnits = -2;
  material.positionNode = Fn(() => {
    const g: N = positionGeometry, place: N = attribute('place', 'vec4'), extent: N = attribute('extent', 'vec2');
    const x: N = g.x.mul(extent.x), z: N = g.y.negate().mul(extent.y), turn: N = vec2(place.w.cos(), place.w.sin());
    return vec3(x.mul(turn.x).add(z.mul(turn.y)), 0, z.mul(turn.x).sub(x.mul(turn.y))).add(place.xyz);
  })();
}

interface Batch { mesh: Mesh<InstancedBufferGeometry>; attributes: Record<string, InstancedBufferAttribute> }

/** A plane drawn once for each of up to `room` instances, with the named attributes. */
function batch(name: string, material: MeshBasicNodeMaterial, room: number, attributes: Record<string, number>, order: number): Batch {
  const plane = new PlaneGeometry(1, 1), geometry = new InstancedBufferGeometry();
  for (const [key, value] of Object.entries(plane.attributes)) geometry.setAttribute(key, value);
  geometry.setIndex(plane.index);
  const own: Record<string, InstancedBufferAttribute> = {};
  for (const [key, size] of Object.entries(attributes)) {
    own[key] = new InstancedBufferAttribute(new Float32Array(room * size), size);
    geometry.setAttribute(key, own[key]);
  }
  geometry.instanceCount = 0;
  geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
  const mesh = emitter(new Mesh(geometry, material));
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, attributes: own };
}

/** A car as its lights see it. */
export interface LitCar {
  /** Where the middle of the model stands, on the road, and how it is turned. */
  matrix: Matrix4; yaw: number; length: number; width: number;
  /** 0–1. */
  fade: number;
}

/** Halos a car may have at most: two in front, two behind, a signal at each end. */
export const GLOWS = 6;

export interface CarLights {
  /** One object for all the cars, for the scenery's `addCrowd`. */
  readonly group: Group;
  /** Draws these cars' bellies and beams and these halos, and nothing else. */
  fill(cars: readonly LitCar[], glows: readonly Glow[]): void;
}

export function createCarLights(room: number): CarLights {
  const halos = batch('traffic-halos', haloMaterial(), room * GLOWS, { glow: 4, glowColour: 3 }, 10);
  const beams = batch('traffic-beams', beamMaterial(), room, { place: 4, extent: 2, level: 1 }, 9);
  const bellies = batch('traffic-bellies', bellyMaterial(), room, { place: 4, extent: 2, level: 1 }, 1);
  const group = new Group();
  group.name = 'traffic-lights';
  group.add(bellies.mesh, beams.mesh, halos.mesh);
  const at = new Vector3();
  const lay = ({ mesh, attributes }: Batch, count: number): void => {
    mesh.geometry.instanceCount = count;
    mesh.visible = count > 0;
    for (const a of Object.values(attributes)) a.needsUpdate = count > 0;
  };
  return {
    group,
    fill(cars, glows) {
      const night = LOOK.lamps.value, n = Math.min(cars.length, room), m = Math.min(glows.length, room * GLOWS);
      for (let i = 0; i < n; i++) {
        const { matrix, yaw, length: long, width, fade } = cars[i]!;
        at.setFromMatrixPosition(matrix);
        bellies.attributes.place!.setXYZW(i, at.x, at.y + 0.03, at.z, yaw);
        bellies.attributes.extent!.setXY(i, long + BELLY.over * 2, width + BELLY.over * 2);
        bellies.attributes.level!.setX(i, fade);
        at.set(long / 2 + BEAM.start + BEAM.length / 2, 0, 0).applyMatrix4(matrix);
        beams.attributes.place!.setXYZW(i, at.x, at.y + 0.05, at.z, yaw);
        beams.attributes.extent!.setXY(i, BEAM.length, BEAM.width);
        beams.attributes.level!.setX(i, night * fade * BEAM.gain);
      }
      glows.slice(0, m).forEach((g, i) => {
        halos.attributes.glow!.setXYZW(i, g.x, g.y, g.z, g.size);
        halos.attributes.glowColour!.setXYZ(i, g.r, g.g, g.b);
      });
      lay(bellies, n);
      lay(beams, night > 0.02 ? n : 0);
      lay(halos, m);
    },
  };
}

/** The colours and strengths of a car's halos: by how far its lights are on, whether it brakes, and whether the signal at that corner is lit. */
export const GLOW = {
  head: (night: number): Color => HEAD.clone().multiplyScalar(2.2 * night),
  tail: (night: number, brake: boolean, blink: boolean): Color => TAIL.clone().multiplyScalar(0.7 * night + (brake || blink ? 0.55 + 1.5 * night : 0)),
  signal: (night: number): Color => AMBER.clone().multiplyScalar(0.7 + 1.1 * night),
} as const;
