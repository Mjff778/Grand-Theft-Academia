/**
 * Fine stand-ins for the near shadow maps of what stands still (design doc 5.16.5, the ultra tier; the maps are
 * src/environment/still-maps.ts). What the camera sees of the trees and the street furniture follows it, culled to its
 * view, and cannot cast into a map that must hold what stands behind the camera too; the coarse casters of the wide map
 * (tree-field.ts, furniture-mesh.ts) are a few big leaves and slabs. So each near map has a layer of its own with whole
 * trees, benches, lamps and bikes, listed anew when that map is drawn again: every tree whose shadow falls in it, the
 * nearer the more leaves.
 */
import { Group, Mesh, Vector3 } from 'three';
import type { StillMap } from '../environment/api.ts';
import type { StreetFurniture } from './furniture-mesh.ts';
import { FINE_LAYERS } from './layers.ts';
import { instanced, putInstance, type TreeSource } from './tree-field.ts';
import { createTreeMaterial, TREE_INSTANCE } from './tree-material.ts';

/**
 * For each map, the finest first: the share of its leaves a tree casts with, by its distance from the map's middle in
 * metres. A tree 36 m off throws a shadow whose edges are a third of a metre soft: its single leaves no longer show.
 */
export const FINE_TREES: readonly (readonly { to: number; share: number }[])[] = [
  [{ to: 36, share: 1 }, { to: 75, share: 0.25 }, { to: 200, share: 0.1 }, { to: Infinity, share: 0.03 }],
  [{ to: 100, share: 0.25 }, { to: 250, share: 0.1 }, { to: Infinity, share: 0.03 }],
];
/** Furniture is cast whole up to this many metres from the map's middle beyond its corner, and simplified a third farther. */
const FURNITURE_BEYOND = 25;
/** A crown reaches this much beyond its radius (it leans, and its outer leaves stand out), metres. */
const CROWN_MARGIN = 1.5;

export interface FineCasters {
  /** For the scene, never for the mirror image: every mesh is on one of FINE_LAYERS alone. */
  readonly group: Group;
  /** Once a frame, before it is drawn: fills the lists of every map that is to be drawn. True when a map had been drawn before it had any. */
  update(maps: readonly StillMap[]): boolean;
  /** Triangles in each map's lists. */
  counts(): number[];
}

export function createFineCasters(trees: TreeSource, furniture: Pick<StreetFurniture, 'fine'>): FineCasters {
  const group = new Group();
  group.name = 'fine-casters';
  const { all, speciesOf, perSpecies, shapes } = trees, count = speciesOf.length;
  const right = new Vector3(), up = new Vector3(), at = new Vector3(), worldUp = new Vector3(0, 1, 0);

  const perMap = FINE_LAYERS.map((layer, m) => {
    const steps = FINE_TREES[m]!;
    const lists = steps.map(({ share }) => {
      const material = createTreeMaterial({ share, growth: COVER });
      return shapes.map(({ vertices, index, rank }, k) => {
        // The triangles are in the order of their rank: a share of the leaves is the head of the list.
        let head = 0;
        while (head < rank.length && rank[head]! <= share) head++;
        const { geometry, parts } = instanced(vertices, index.subarray(0, head * 3), Math.max(1, perSpecies[k]!));
        geometry.instanceCount = 0;
        const mesh = new Mesh(geometry, material);
        mesh.name = `fine trees ${m} ${trees.species[k]} ${share}`;
        // Chosen tree by tree.
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.visible = false;
        mesh.layers.set(layer);
        group.add(mesh);
        return { mesh, geometry, parts, triangles: head, count: 0 };
      });
    });
    const things = furniture.fine(layer);
    group.add(things.group);
    return { steps, lists, things, filled: -1 };
  });

  const fill = (map: StillMap, { steps, lists, things }: (typeof perMap)[number]): void => {
    right.crossVectors(worldUp, map.dir).normalize();
    up.crossVectors(map.dir, right).normalize();
    for (const step of lists) for (const list of step) list.count = 0;
    for (let i = 0; i < count; i++) {
      const o = i * TREE_INSTANCE, height = all[o + 4]!, reach = Math.hypot(height / 2, all[o + 5]!) + CROWN_MARGIN + map.span / 2;
      at.set(all[o]!, all[o + 1]! + height / 2, all[o + 2]!).sub(map.centre);
      if (Math.abs(at.dot(right)) > reach || Math.abs(at.dot(up)) > reach) continue;
      const d = at.length();
      let step = 0;
      while (d > steps[step]!.to) step++;
      const list = lists[step]![speciesOf[i]!]!;
      putInstance(list.parts, list.count++, all, i);
    }
    for (const step of lists) {
      for (const list of step) {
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
    const whole = map.span * Math.SQRT1_2 + FURNITURE_BEYOND;
    things.fill(map.centre, whole, whole * 1.33);
  };

  return {
    group,
    update(maps) {
      group.visible = maps.length > 0;
      let late = false;
      maps.forEach((map, m) => {
        const own = perMap[m]!;
        if (own.filled === map.drawn) return;
        if (own.filled < 0) late = true;
        own.filled = map.drawn;
        fill(map, own);
      });
      // Their lists are out of date once the tier has gone.
      perMap.slice(maps.length).forEach((own) => { own.filled = -1; });
      return late;
    },
    counts: () => perMap.map(({ lists, things }) => lists.flat().reduce((s, l) => s + l.count * l.triangles, 0) + things.triangles()),
  };
}

/** The power of the share by which a leaf is drawn larger when others are left out: with this the crown keeps the shade it gives. */
const COVER = -0.5;
