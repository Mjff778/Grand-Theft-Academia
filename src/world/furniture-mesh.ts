/**
 * Street furniture, drawn (design doc 5.21): what street-furniture.ts placed, with the models of furniture-models/.
 * The main camera sees lists of what is near it (near-instances.ts), one mesh a model and body. Shadows, and the lamp
 * posts in the wet road's mirror image, come from casters: coarse bodies merged once into fixed tiles.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, Vector3, type Camera } from 'three';
import { shadowed } from '../core/lighting-contract.ts';
import { FURNITURE_DIMS, type FurnitureItem } from './furniture-types.ts';
import { createFurnitureMaterial } from './furniture-models/material.ts';
import { FURNITURE_MODELS, type FurnitureModelName } from './furniture-models/model.ts';
import { furnitureModel } from './furniture-models/registry.ts';
import { FOLLOWER_LAYER, SHADOW_LAYER } from './layers.ts';
import { CASTER_LAYER, NearInstances, placedPoint, ViewWatch, type Instance, type PlanView } from './near-instances.ts';
import type { LampHead } from './street-lights.ts';

type Ground = (x: number, z: number) => number;
export interface TreePit { x: number; z: number; yaw: number; seed: number }

/** Metres from the camera: the full bodies reach `near`, furniture is drawn to `furniture`, lamp posts to `lamps`. */
export interface FurnitureRanges { near: number; furniture: number; lamps: number }
/** The mid tier's. */
export const FURNITURE_RANGES: FurnitureRanges = { near: 25, furniture: 110, lamps: 320 };

/** Side of a caster tile (m). */
export const CASTER_TILE = 200;
/**
 * The models whose stand-ins the wet ground's mirror image shows (CASTER_LAYER): the lamp posts. The others' are
 * coarse slabs that would look wrong in a puddle, so they cast shadows only (SHADOW_LAYER).
 */
const MIRRORED_CASTERS: ReadonlySet<FurnitureModelName> = new Set(['street-lamp', 'path-lamp']);
/** A parked bike stands this far beside its hoop or ring, and leans this much toward it (metres per metre of height). */
const BIKE = { beside: 0.17, lean: 0.075, wheels: 0.52 } as const;
/** A bike's two wheels stand on what is under them up to this slope; over it lies a kerb, and the bike stands level. */
const MOST_SLOPE = 0.12;
/** A lamp's full body is drawn a little farther out than a bench's: it is larger. */
const LAMP_NEAR = 1.5;
/**
 * Lamp posts thicken from the change of body on, to about 1.3 times at 200 m: a pole far off as thin as it is would be
 * narrower than a pixel and flicker. The simple body has the full body's girth, so nothing jumps where they change.
 */
export const POST_GROWTH = { from: 40, rate: 0.0002 } as const;

/** A number 0 to 1 of its own for each use of one seed. */
const draw = (seed: number, use: number): number => {
  const v = Math.abs(Math.sin((seed + 0.137) * 991.7 + use * 78.233)) * 43758.5453;
  return v - Math.floor(v);
};

/** Where each model stands. Rows of hoops and the bikes at them are worked out here; everything stands on `groundAt`. */
export function furnitureInstances(items: readonly FurnitureItem[], pits: readonly TreePit[], groundAt: Ground): Record<FurnitureModelName, Instance[]> {
  const out = Object.fromEntries(FURNITURE_MODELS.map((m) => [m, [] as Instance[]])) as Record<FurnitureModelName, Instance[]>;
  const put = (model: FurnitureModelName, x: number, z: number, yaw: number, seed: number, more: Partial<Instance> = {}): void => {
    const { tints } = furnitureModel(model);
    const tint = tints.length > 0 ? new Color(tints[Math.floor(draw(seed, 1) * tints.length)]!).toArray() as [number, number, number] : undefined;
    out[model].push({ x, y: groundAt(x, z), z, yaw, seed: draw(seed, 2), tint, ...more });
  };
  /** The ground's rise under a thing along its own x or z; none where it is too steep, over a kerb. */
  const rise = (x: number, z: number, dx: number, dz: number, half: number): number =>
    (groundAt(x + dx * half, z + dz * half) - groundAt(x - dx * half, z - dz * half)) / (2 * half);
  const slope = (x: number, z: number, dx: number, dz: number, half: number): number => {
    const r = rise(x, z, dx, dz, half);
    return Math.abs(r) > MOST_SLOPE ? 0 : r;
  };
  /** A bike beside (x, z), where `ux`, `uz` points away from the hoop and `along` is the yaw it faces or comes from. */
  const bike = (x: number, z: number, ux: number, uz: number, along: number, seed: number): void => {
    const back = draw(seed, 3) < 0.35, yaw = along + (back ? Math.PI : 0) + (draw(seed, 4) - 0.5) * 0.06;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), shift = (draw(seed, 5) - 0.5) * 0.16;
    const bx = x + ux * BIKE.beside + fx * shift, bz = z + uz * BIKE.beside + fz * shift;
    // Its own right hand, +x, against the way out from the hoop.
    const right = Math.cos(yaw) * ux - Math.sin(yaw) * uz;
    const front = groundAt(bx + fx * BIKE.wheels, bz + fz * BIKE.wheels), rear = groundAt(bx - fx * BIKE.wheels, bz - fz * BIKE.wheels);
    const slopeZ = -slope(bx, bz, fx, fz, BIKE.wheels);
    put('bike', bx, bz, yaw, seed, { lean: -Math.sign(right) * BIKE.lean * (0.7 + 0.6 * draw(seed, 6)), slopeZ, ...(slopeZ !== 0 ? { y: (front + rear) / 2 } : {}) });
  };

  for (const item of items) {
    const { x, z, yaw, seed } = item;
    // Across the facing, to the right: where a row runs.
    const ax = Math.cos(yaw), az = -Math.sin(yaw);
    switch (item.kind) {
      case 'street-lamp': case 'path-lamp': case 'bench': case 'bin':
        put(item.kind, x, z, yaw, seed);
        break;
      case 'bike-rack':
        for (let k = 0; k < item.count; k++) {
          const s = (k - (item.count - 1) / 2) * FURNITURE_DIMS.rack.gap;
          put('bike-hoop', x + ax * s, z + az * s, yaw, seed);
        }
        item.bikes.forEach(({ hoop, side }, n) => {
          const s = (hoop - (item.count - 1) / 2) * FURNITURE_DIMS.rack.gap;
          bike(x + ax * s, z + az * s, ax * side, az * side, yaw, draw(seed, 10 + n));
        });
        break;
      case 'bike-ring':
        put('bike-ring', x, z, yaw, seed);
        // The bikes stand along the kerb, one on the road's side of the ring and one on the walk's.
        item.bikes.forEach(({ side }, n) => bike(x, z, -Math.sin(yaw) * side, -Math.cos(yaw) * side, yaw + Math.PI / 2, draw(seed, 10 + n)));
        break;
    }
  }
  for (const { x, z, yaw, seed } of pits) {
    const half = FURNITURE_DIMS.pit.side / 2, ax = Math.cos(yaw), az = -Math.sin(yaw), bx = Math.sin(yaw), bz = Math.cos(yaw);
    const slopeX = slope(x, z, ax, az, half), slopeZ = slope(x, z, bx, bz, half);
    let y = groundAt(x, z);
    // Over a step it lies level on the step's top, and its edge reaches down the lower side (furniture-models/pit-*.ts).
    if (slopeX !== rise(x, z, ax, az, half) || slopeZ !== rise(x, z, bx, bz, half)) {
      y = -Infinity;
      for (const [u, w] of [[-half, -half], [half, -half], [half, half], [-half, half]] as const) {
        y = Math.max(y, groundAt(x + ax * u + bx * w, z + az * u + bz * w) - slopeX * u - slopeZ * w);
      }
    }
    put(seed < 0.35 ? 'pit-soil' : seed < 0.75 ? 'pit-grass' : 'pit-grate', x, z, yaw, seed, { slopeX, slopeZ, y });
  }
  return out;
}

/** What stands for one thing in the shadow map; `mirrored`: in the wet ground's mirror image too (MIRRORED_CASTERS). */
export interface Caster { geometry: BufferGeometry; at: Instance; mirrored: boolean }

/** The casters of all models. */
function buildCasters(placed: Record<FurnitureModelName, Instance[]>): { group: Group; triangles: number } {
  return mergeCasters('furniture-casters', FURNITURE_MODELS.flatMap((name) => {
    const geometry = furnitureModel(name).caster, mirrored = MIRRORED_CASTERS.has(name);
    return geometry ? placed[name].map((at): Caster => ({ geometry, at, mirrored })) : [];
  }));
}

/** Casters merged by tile, each mesh standing at its tile's middle. */
export function mergeCasters(name: string, casters: readonly Caster[]): { group: Group; triangles: number } {
  const group = new Group();
  group.name = name;
  const tiles = new Map<string, { cx: number; cz: number; parts: Caster[] }>();
  for (const caster of casters) {
    const { at, mirrored } = caster;
    const tx = Math.floor(at.x / CASTER_TILE), tz = Math.floor(at.z / CASTER_TILE), key = `${tx},${tz}${mirrored ? '' : ' shadow'}`;
    const tile = tiles.get(key) ?? tiles.set(key, { cx: (tx + 0.5) * CASTER_TILE, cz: (tz + 0.5) * CASTER_TILE, parts: [] }).get(key)!;
    tile.parts.push(caster);
  }
  const material = createFurnitureMaterial(false);
  let triangles = 0;
  for (const [key, { cx, cz, parts }] of tiles) {
    const size = parts.reduce((sum, p) => sum + p.geometry.getAttribute('position').count, 0);
    const corners = parts.reduce((sum, p) => sum + p.geometry.index!.count, 0);
    const position = new Float32Array(size * 3), normal = new Float32Array(size * 3), colour = new Float32Array(size * 3), surface = new Float32Array(size * 4);
    const index = new Uint32Array(corners);
    let v = 0, i = 0;
    for (const { geometry, at } of parts) {
      const p = geometry.getAttribute('position').array, n = geometry.getAttribute('normal').array, from = geometry.index!.array;
      const c = Math.cos(at.yaw), s = Math.sin(at.yaw);
      colour.set(geometry.getAttribute('color').array as Float32Array, v * 3);
      surface.set(geometry.getAttribute('surface').array as Float32Array, v * 4);
      for (let k = 0; k < from.length; k++) index[i + k] = from[k]! + v;
      for (let k = 0; k < p.length; k += 3) {
        const [x, y, z] = placedPoint(at, p[k]!, p[k + 1]!, p[k + 2]!);
        position.set([x - cx, y, z - cz], v * 3 + k);
        normal.set([n[k]! * c + n[k + 2]! * s, n[k + 1]!, n[k + 2]! * c - n[k]! * s], v * 3 + k);
      }
      v += p.length / 3;
      i += from.length;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('normal', new BufferAttribute(normal, 3));
    g.setAttribute('color', new BufferAttribute(colour, 3));
    g.setAttribute('surface', new BufferAttribute(surface, 4));
    g.setIndex(new BufferAttribute(index, 1));
    const mesh = shadowed(new Mesh(g, material));
    mesh.name = `${name} ${key}`;
    mesh.position.set(cx, 0, cz);
    mesh.layers.set(key.endsWith(' shadow') ? SHADOW_LAYER : CASTER_LAYER);
    group.add(mesh);
    triangles += corners / 3;
  }
  return { group, triangles };
}

export interface FurnitureCounts {
  /** How many of each model there are. */
  placed: Record<FurnitureModelName, number>;
  /** Copies and triangles drawn now, with their full and their simple bodies; meshes that draw any. */
  near: number; far: number; triangles: number; meshes: number;
  casterTiles: number; casterTriangles: number;
}

/** Whole furniture on a layer of its own, for a shadow map (fine-casters.ts): what stands within `range` metres of `centre`, the full bodies to `near`. */
export interface FineFurniture { group: Group; fill(centre: Readonly<Vector3>, near: number, range: number): void; triangles(): number }

export interface StreetFurniture {
  /** What the main camera sees (on FOLLOWER_LAYER: below the ultra tier the mirror image shows the casters instead). Casts no shadow. */
  group: Group;
  /** Stand-ins for the shadow map, one child a tile: the lamp posts' on CASTER_LAYER, in the mirror image too; the rest on SHADOW_LAYER. */
  casters: Group;
  /** Once a frame, before drawing. */
  update(camera: Camera, ranges?: FurnitureRanges): void;
  fine(layer: number): FineFurniture;
  counts(): FurnitureCounts;
}

export function createStreetFurniture(items: readonly FurnitureItem[], pits: readonly TreePit[], groundAt: Ground): StreetFurniture {
  const placed = furnitureInstances(items, pits, groundAt);
  const material = createFurnitureMaterial(), posts = createFurnitureMaterial(true, POST_GROWTH);
  const group = new Group();
  group.name = 'street-furniture';
  const lists = FURNITURE_MODELS.filter((name) => placed[name].length > 0).map((name) => {
    const lamp = name === 'street-lamp' || name === 'path-lamp';
    const list = new NearInstances({ name: `furniture ${name}`, levels: furnitureModel(name), instances: placed[name], material: lamp ? posts : material, layer: FOLLOWER_LAYER });
    group.add(list.group);
    return { list, lamp };
  });
  const casters = buildCasters(placed);
  const watch = new ViewWatch();
  let filled = '';
  return {
    group,
    casters: casters.group,
    update(camera, ranges = FURNITURE_RANGES) {
      const asked = `${ranges.near},${ranges.furniture},${ranges.lamps}`;
      if (!watch.moved(camera) && asked === filled) return;
      filled = asked;
      for (const { list, lamp } of lists) list.fill(watch.view, ranges.near * (lamp ? LAMP_NEAR : 1), lamp ? ranges.lamps : ranges.furniture);
    },
    fine(layer) {
      const all = new Group();
      all.name = 'fine-furniture';
      // Posts are not thickened: that is done by the distance from whichever camera draws, here the light's.
      const own = FURNITURE_MODELS.filter((name) => placed[name].length > 0)
        .map((name) => new NearInstances({ name: `fine ${name} ${layer}`, levels: furnitureModel(name), instances: placed[name], material, layer }).casting());
      for (const list of own) all.add(list.group);
      const round: PlanView = { eye: new Vector3(), x: 0, z: -1, half: Math.PI };
      return {
        group: all,
        fill(centre, near, range) {
          round.eye.copy(centre);
          for (const list of own) list.fill(round, near, range);
        },
        triangles: () => own.reduce((s, list) => s + list.counts().triangles, 0),
      };
    },
    counts() {
      const sums = { near: 0, far: 0, triangles: 0, meshes: 0 };
      for (const { list } of lists) {
        const c = list.counts();
        sums.near += c.near;
        sums.far += c.far;
        sums.triangles += c.triangles;
        sums.meshes += (c.near > 0 ? 1 : 0) + (c.far > 0 ? 1 : 0);
      }
      return {
        placed: Object.fromEntries(FURNITURE_MODELS.map((m) => [m, placed[m].length])) as Record<FurnitureModelName, number>,
        ...sums, casterTiles: casters.group.children.length, casterTriangles: casters.triangles,
      };
    },
  };
}

/** Where the lamps' lights are: in a street light's head at the end of its arm, in a path lamp's lantern on its post. */
export function furnitureLampSites(items: readonly FurnitureItem[], groundAt: Ground): LampHead[] {
  const { streetLamp, pathLamp } = FURNITURE_DIMS;
  const out: LampHead[] = [];
  for (const { kind, x, z, yaw } of items) {
    if (kind === 'street-lamp') {
      out.push({ x: x - Math.sin(yaw) * streetLamp.reach, y: groundAt(x, z) + streetLamp.headY, z: z - Math.cos(yaw) * streetLamp.reach, tall: true, yaw });
    } else if (kind === 'path-lamp') out.push({ x, y: groundAt(x, z) + pathLamp.headY, z, tall: false, yaw });
  }
  return out;
}
