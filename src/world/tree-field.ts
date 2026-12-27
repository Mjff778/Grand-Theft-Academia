/**
 * All the trees, drawn (design doc 5.21). The trees in view are sorted by distance into a few levels, each a share of
 * its species' triangles; the lists are filled again only when the camera has moved or turned a little. Where a level
 * begins and ends does not show: the vertex shader thins the leaves smoothly with distance (tree-material.ts), and a
 * level only leaves out triangles that have already shrunk to nothing.
 *
 * Shadows and the wet road's mirror image come from casters: still, coarse trees in fixed tiles on a layer of their
 * own. The shadow map is drawn seldom and must not depend on which way the camera looks, and neither it nor the blurred
 * mirror image can show single leaves.
 */
import {
  Box3, BufferAttribute, Color, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh,
  Sphere, Vector3, type Camera,
} from 'three';
import { shadowed } from '../core/lighting-contract.ts';
import { CASTER_LAYER, FOLLOWER_LAYER } from './layers.ts';
import type { Tree, TreeSpecies } from './tree-format.ts';
import { createTreeMaterial, drawnRank, TREE_INSTANCE, TREES } from './tree-material.ts';
import type { TreeModel } from './tree-registry.ts';
import { FAR_LEVEL, LEVEL_ENDS, MASSES, NEAREST, REFILL } from './tree-levels.ts';
import { growTree, levelIndex, randomFrom, type TreeShape } from './tree-shape.ts';

export { LEVEL_ENDS } from './tree-levels.ts';

/** The ranks the casters draw, the share of leaves that is, and a tile's side in metres. */
export const CASTER = { rank: 0.018, tile: 200 } as const;

/** What the field is made of, for whoever draws the same trees in another way (fine-casters.ts). */
export interface TreeSource {
  /** TREE_INSTANCE floats a tree, and which of the shapes it has. */
  all: Float32Array; speciesOf: Uint8Array;
  /** By shape: its name, how many trees have it, its vertices, all its triangles in the order of their rank, and the rank of each. */
  species: readonly TreeSpecies[]; perSpecies: readonly number[];
  shapes: readonly { vertices: Record<string, InterleavedBufferAttribute>; index: Uint32Array; rank: Float32Array }[];
}

export interface TreeField {
  /** What the main camera sees. */
  group: Group;
  /** The casters, one child a tile. */
  casters: Group;
  /** `detail` stretches the distances of the levels (the quality tier). `mirrorAt`: the height the ground mirrors at, for trees only seen in it to be there too. */
  update(camera: Camera, detail: number, mirrorAt?: number): void;
  counts(): { trees: number; drawn: number[]; triangles: number; casterTriangles: number };
  source(): TreeSource;
}

/** The shape's vertices, shared by all its levels: one buffer, as a draw may read from eight at most. */
function vertices(shape: TreeShape): Record<string, InterleavedBufferAttribute> {
  const count = shape.info.length / 4, STRIDE = 13;
  const data = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    data.set(shape.anchor.subarray(i * 3, i * 3 + 3), i * STRIDE);
    data.set(shape.offset.subarray(i * 3, i * 3 + 3), i * STRIDE + 3);
    data.set(shape.normal.subarray(i * 3, i * 3 + 3), i * STRIDE + 6);
    data.set(shape.info.subarray(i * 4, i * 4 + 4), i * STRIDE + 9);
  }
  const buffer = new InterleavedBuffer(data, STRIDE);
  const part = (size: number, at: number) => new InterleavedBufferAttribute(buffer, size, at);
  return { position: part(3, 0), offset: part(3, 3), normal: part(3, 6), info: part(4, 9) };
}

const INSTANCE_PARTS = ['iPlace', 'iSize', 'iLean', 'iSummer', 'iAutumn', 'iMore'] as const;

/**
 * A geometry of `shared` vertices drawn once per instance, with room for `room` of them. The instance attributes are
 * not marked as dynamic: three r187 (Attributes.update) uploads a dynamic one whole on every draw, changed or not.
 */
export function instanced(shared: Record<string, InterleavedBufferAttribute>, index: Uint32Array, room: number): { geometry: InstancedBufferGeometry; parts: InstancedBufferAttribute[] } {
  const geometry = new InstancedBufferGeometry();
  for (const [name, attribute] of Object.entries(shared)) geometry.setAttribute(name, attribute);
  geometry.setIndex(new BufferAttribute(index, 1));
  const parts = INSTANCE_PARTS.map((name) => {
    const part = new InstancedBufferAttribute(new Float32Array(room * 4), 4);
    geometry.setAttribute(name, part);
    return part;
  });
  return { geometry, parts };
}

/** Copies tree `i` of `all` into the instance attributes at place `at`. */
export function putInstance(parts: readonly InstancedBufferAttribute[], at: number, all: Float32Array, i: number): void {
  let from = i * TREE_INSTANCE;
  for (const part of parts) {
    const to = part.array, o = at * 4;
    to[o] = all[from++]!;
    to[o + 1] = all[from++]!;
    to[o + 2] = all[from++]!;
    to[o + 3] = all[from++]!;
  }
}

/** The radius (m) round the trunk that lies on ground leaves may lie on, up to `most`. */
export function litterRadius(x: number, z: number, most: number, soft: (x: number, z: number) => boolean): number {
  const STEP = 0.5, WAYS = 10;
  for (let r = STEP; r <= most; r += STEP) {
    for (let k = 0; k < WAYS; k++) {
      const a = (k / WAYS) * Math.PI * 2;
      if (!soft(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r - STEP;
    }
  }
  return most;
}

/** One tree's TREE_INSTANCE floats. */
function writeInstance(out: Float32Array, at: number, tree: Tree, model: TreeModel, seed: number, ground: TreeGround): void {
  const random = randomFrom(seed * 7919 + 13);
  const y = ground.heightAt(tree.x, tree.z);
  const c = model.colours;
  const summer = new Color(c.summer), autumn = new Color(c.autumn[Math.floor(random() * c.autumn.length)]!), bark = new Color(c.bark);
  // No two trees quite the same green.
  summer.offsetHSL((random() - 0.5) * 0.025, (random() - 0.5) * 0.08, (random() - 0.5) * 0.05);
  const [from, to, power] = c.turned;
  const turned = from + (to - from) * random() ** power;
  const litter = model.shape.litter === 0 ? 0 : litterRadius(tree.x, tree.z, tree.radius * 1.15, ground.soft);
  const slope = (dx: number, dz: number): number => (ground.heightAt(tree.x + dx, tree.z + dz) - ground.heightAt(tree.x - dx, tree.z - dz)) / 2;
  out.set([
    tree.x, y, tree.z, random() * Math.PI * 2,
    tree.height, tree.radius, tree.crownBase, random(),
    tree.leanX, tree.leanZ, litter > 0 ? slope(1, 0) : 0, litter > 0 ? slope(0, 1) : 0,
    summer.r, summer.g, summer.b, litter,
    autumn.r, autumn.g, autumn.b, turned,
    tree.height * model.trunk * (0.9 + 0.2 * random()), bark.r, bark.g, bark.b,
  ], at);
}

export interface TreeGround {
  heightAt(x: number, z: number): number;
  /** Whether fallen leaves may lie there: on a lawn, not on a road 15 cm lower. */
  soft(x: number, z: number): boolean;
}

/**
 * Each species grown once: its vertices, shared by its levels, and the triangles of each level and of its casters. Kept
 * in a function of its own, so that the grown shape's arrays are not held by the field's closures once built.
 */
function buildShapes(models: readonly TreeModel[], levels: number): { shared: Record<string, InterleavedBufferAttribute>[]; levelIndices: Uint32Array[][]; casterIndex: Uint32Array[] } {
  const shapes = models.map((m) => growTree(m.shape));
  return {
    shared: shapes.map(vertices),
    levelIndices: shapes.map((shape) => Array.from({ length: levels }, (_, level) => {
      const nearest = level === 0 ? 0 : LEVEL_ENDS[level - 1]! * NEAREST;
      return levelIndex(shape, drawnRank(nearest, 1), level >= FAR_LEVEL, MASSES[level]);
    })),
    casterIndex: shapes.map((shape) => levelIndex(shape, CASTER.rank, true)),
  };
}

export function createTreeField(trees: readonly Tree[], models: readonly TreeModel[], ground: TreeGround): TreeField {
  const group = new Group(), casters = new Group();
  group.name = 'trees';
  casters.name = 'tree-casters';
  const n = trees.length;
  const all = new Float32Array(n * TREE_INSTANCE);
  const speciesOf = new Uint8Array(n);
  const kindOf = new Map<TreeSpecies, number>(models.map((m, i) => [m.species, i]));
  trees.forEach((t, i) => {
    const k = kindOf.get(t.species);
    if (k === undefined) throw new Error(`There is no model of the ${t.species}`);
    speciesOf[i] = k;
    writeInstance(all, i * TREE_INSTANCE, t, models[k]!, i + 1, ground);
  });

  const material = createTreeMaterial();
  const levels = LEVEL_ENDS.length + 1;
  const perSpecies = models.map((_, k) => speciesOf.reduce((sum, s) => sum + (s === k ? 1 : 0), 0));
  const { shared, levelIndices, casterIndex } = buildShapes(models, levels);
  // lists[species][level]
  const lists = models.map((m, k) => Array.from({ length: levels }, (_, level) => {
    const index = levelIndices[k]![level]!;
    const { geometry, parts } = instanced(shared[k]!, index, Math.max(1, perSpecies[k]!));
    geometry.instanceCount = 0;
    const mesh = shadowed(new Mesh(geometry, material), false);
    mesh.name = `trees ${m.species} ${level}`;
    // Already culled, tree by tree.
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.layers.set(FOLLOWER_LAYER);
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    return { mesh, geometry, parts, triangles: index.length / 3, count: 0 };
  }));

  let casterTriangles = 0;
  const casterMaterial = createTreeMaterial({ share: CASTER.rank });
  const tiles = new Map<string, number[]>();
  trees.forEach((t, i) => {
    const key = `${Math.floor(t.x / CASTER.tile)},${Math.floor(t.z / CASTER.tile)},${speciesOf[i]}`;
    const list = tiles.get(key);
    if (list) list.push(i);
    else tiles.set(key, [i]);
  });
  for (const [key, list] of tiles) {
    const k = speciesOf[list[0]!]!;
    const { geometry, parts } = instanced(shared[k]!, casterIndex[k]!, list.length);
    const box = new Box3();
    list.forEach((i, at) => {
      putInstance(parts, at, all, i);
      const t = trees[i]!, y = all[i * TREE_INSTANCE + 1]!, r = t.radius * 1.2 + 2;
      box.expandByPoint(new Vector3(t.x - r, y, t.z - r)).expandByPoint(new Vector3(t.x + r, y + t.height + 1, t.z + r));
    });
    geometry.instanceCount = list.length;
    geometry.boundingBox = box;
    geometry.boundingSphere = box.getBoundingSphere(new Sphere());
    const mesh = new Mesh(geometry, casterMaterial);
    mesh.name = `tree-casters ${key}`;
    mesh.layers.set(CASTER_LAYER);
    casters.add(mesh);
    casterTriangles += (casterIndex[k]!.length / 3) * list.length;
  }

  const frustum = new Frustum(), projection = new Matrix4(), ball = new Sphere();
  const eye = new Vector3(Infinity, 0, 0), looked = new Vector3(), forward = new Vector3();
  let filledDetail = NaN, filledLens = NaN, filledAspect = NaN, filledMirror: number | undefined;
  const fill = (camera: Camera, detail: number, mirrorAt: number | undefined): void => {
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projection);
    for (const species of lists) for (const list of species) list.count = 0;
    const ends = LEVEL_ENDS.map((e) => e * detail);
    for (let i = 0; i < n; i++) {
      const o = i * TREE_INSTANCE;
      const x = all[o]!, y = all[o + 1]!, z = all[o + 2]!, height = all[o + 4]!, radius = all[o + 5]!;
      const d = Math.hypot(x - eye.x, y + height / 2 - eye.y, z - eye.z);
      ball.center.set(x, y + height / 2, z);
      ball.radius = Math.hypot(height / 2, radius) + 1 + REFILL.move + d * REFILL.turn;
      if (!frustum.intersectsSphere(ball)) {
        if (mirrorAt === undefined) continue;
        ball.center.y = 2 * mirrorAt - ball.center.y;
        if (!frustum.intersectsSphere(ball)) continue;
      }
      // A little before the level ends, so that a step towards the tree between refills finds all its leaves there.
      let level = 0;
      while (level < ends.length && d - REFILL.move > ends[level]!) level++;
      const list = lists[speciesOf[i]!]![level]!;
      putInstance(list.parts, list.count++, all, i);
    }
    for (const species of lists) {
      for (const list of species) {
        list.mesh.visible = list.count > 0;
        list.geometry.instanceCount = list.count;
        if (list.count === 0) continue;
        for (const part of list.parts) {
          part.clearUpdateRanges();
          part.addUpdateRange(0, list.count * 4);
          part.needsUpdate = true;
        }
      }
    }
  };

  return {
    group, casters,
    source: () => ({
      all, speciesOf, perSpecies, species: models.map((m) => m.species),
      shapes: shared.map((vertices, k) => {
        // The nearest level has every leaf and the full trunk. A triangle's rank is its vertices' own.
        const index = levelIndices[k]![0]!, info = vertices.info!;
        return { vertices, index, rank: Float32Array.from({ length: index.length / 3 }, (_, t) => info.getX(index[t * 3]!)) };
      }),
    }),
    update(camera, detail, mirrorAt) {
      TREES.detail.value = detail;
      camera.getWorldDirection(forward);
      // A wider lens or another shape of window shows more (the anti-aliasing's sub-pixel shifts do not touch these).
      const lens = camera.projectionMatrix.elements[5]!, aspect = camera.projectionMatrix.elements[0]! / lens;
      const sameLens = Math.abs(lens / filledLens - 1) < 0.02 && Math.abs(aspect / filledAspect - 1) < 0.02;
      const sameMirror = mirrorAt === filledMirror || Math.abs((mirrorAt ?? NaN) - (filledMirror ?? NaN)) < 0.5;
      if (detail === filledDetail && sameLens && sameMirror && camera.position.distanceTo(eye) < REFILL.move && forward.angleTo(looked) < REFILL.turn) return;
      eye.copy(camera.position);
      looked.copy(forward);
      filledDetail = detail;
      filledLens = lens;
      filledAspect = aspect;
      filledMirror = mirrorAt;
      camera.updateMatrixWorld();
      fill(camera, detail, mirrorAt);
    },
    counts() {
      const drawn = LEVEL_ENDS.map((_, l) => l).concat(levels - 1).map((l) => lists.reduce((s, species) => s + species[l]!.count, 0));
      return { trees: n, drawn, triangles: lists.reduce((s, species) => s + species.reduce((q, l) => q + l.count * l.triangles, 0), 0), casterTriangles };
    },
  };
}
