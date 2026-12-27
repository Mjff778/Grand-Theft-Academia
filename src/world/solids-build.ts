/**
 * The solids (solids.ts; design doc 5.22) of what the world module draws: the ground, the bridges, the trees, the street
 * furniture, the closures, the fences, the hedges and beds and the parked vehicles. The buildings' come from the workers
 * (building-blocks.ts). Each is read off what is drawn, or off the placement it is drawn from. No renderer: tests build them too.
 */
import { Mesh, Vector3, type BufferGeometry, type Matrix4, type Object3D } from 'three';
import { VEHICLE_DIMS, vehicleModel, type ParkedVehicle } from '../vehicle-models/api.ts';
import type { PlacedItem } from './closure-layout.ts';
import { furnitureInstances } from './furniture-mesh.ts';
import { FURNITURE_MODELS, furnitureModel } from './furniture-models/registry.ts';
import type { FurnitureModelName } from './furniture-models/model.ts';
import type { FurnitureItem } from './furniture-types.ts';
import type { GroundBuild } from './ground-mesh.ts';
import type { PackSiteFence } from './pack-format.ts';
import { inPolygon } from './play-area.ts';
import { densify, pointsFromFlat } from './polyline.ts';
import type { XZ } from './ring.ts';
import { widenArea, type Area, type BoxSolid, type MeshSolid, type PostSolid, type Solid, type SolidChunk, type SolidKind } from './solids.ts';
import type { Tree } from './tree-format.ts';
import type { TreeModel } from './tree-registry.ts';

type Ground = (x: number, z: number) => number;

/** Things standing on the ground reach this far into it (m), so that a slope leaves no gap under them. */
const SINK = 0.3;
/** Fences are boxes no longer than this (m), so that they follow the ground. */
const RUN = 4;
const FENCE_THICKNESS = 0.1;
/** Only so much of a tree's trunk (m) can be bumped into; its crown stops nobody. */
const TRUNK_HEIGHT = 4;
const TRUNK_LEAST = 0.08;
/** What is higher than this above a thing's foot (m) is over people's heads. */
const OVERHEAD = 2.2;
/** The unseen wall: how thick it is, and from and to what height it stands (m). */
const WALL = { thickness: 1, from: -30, to: 250 };
/** Furniture that one may stand on: its triangles as drawn, not the box round it. */
const STOOD_ON: ReadonlySet<FurnitureModelName> = new Set(['bench']);
/** What reaches no farther than `reach` from its middle (m), and about as far one way as the other, is a post: whoever clips a lamp gets round it, and is not held by a flat side it does not have. */
const POST = { reach: 0.2, square: 1.3 } as const;
/** What lies in the ground round a tree. */
const FLAT: ReadonlySet<FurnitureModelName> = new Set(['pit-soil', 'pit-grass', 'pit-grate']);

/** A geometry's triangles, moved by `matrix` when there is one. */
export function meshSolid(geometry: BufferGeometry, matrix?: Matrix4): MeshSolid {
  const from = geometry.getAttribute('position'), n = from.count;
  const positions = new Float32Array(n * 3), p = new Vector3();
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(from, i);
    if (matrix) p.applyMatrix4(matrix);
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
  }
  return { shape: 'mesh', positions, index: geometry.index ? Uint32Array.from(geometry.index.array) : Uint32Array.from({ length: n }, (_, i) => i) };
}

/** Something drawn, as a chunk that copies its triangles only when someone comes near. */
export function meshChunk(id: string, kind: SolidKind, geometries: readonly BufferGeometry[]): SolidChunk {
  const area: Area = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
  for (const g of geometries) {
    if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    widenArea(area, min.x, min.z);
    widenArea(area, max.x, max.z);
  }
  return { id, kind, area, load: () => geometries.map((g) => meshSolid(g)) };
}

/** The geometries of every mesh under an object; its meshes must stand where their vertices say (no transforms). */
export function geometriesIn(object: Object3D): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  object.traverse((o) => { if (o instanceof Mesh) out.push(o.geometry as BufferGeometry); });
  return out;
}

/** The ground as drawn, a tile's two levels apart, and the kerbs. The strips along them, 1 cm thick, are left out. */
export function groundChunks(ground: Pick<GroundBuild, 'tiles' | 'kerbs'>): SolidChunk[] {
  const out: SolidChunk[] = [];
  for (const tile of ground.tiles) {
    if (tile.low) out.push(meshChunk(`ground low ${tile.x},${tile.z}`, 'ground', [tile.low]));
    if (tile.high) out.push(meshChunk(`ground high ${tile.x},${tile.z}`, 'ground', [tile.high]));
  }
  ground.kerbs.forEach((k, i) => { if (k.triangles > 0) out.push(meshChunk(`kerbs ${i}`, 'ground', [k.geometry])); });
  return out;
}

export function treePosts(trees: readonly Tree[], models: readonly TreeModel[], groundAt: Ground): PostSolid[] {
  const trunks = new Map(models.map((m) => [m.species, m.trunk]));
  return trees.map(({ x, z, height, species }) => ({
    shape: 'post', x, y: groundAt(x, z) - SINK, z,
    radius: Math.max(TRUNK_LEAST, height * trunks.get(species)!), height: Math.min(TRUNK_HEIGHT, height) + SINK,
  }));
}

/** The box round what a person can bump into of a model, in its own frame; null for what lies flat. */
function bodyOf(name: FurnitureModelName): { x: number; z: number; hx: number; hz: number; top: number } | null {
  const p = furnitureModel(name).far.getAttribute('position');
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, top = 0;
  for (let i = 0; i < p.count; i++) {
    top = Math.max(top, p.getY(i));
    if (p.getY(i) > OVERHEAD) continue;
    x0 = Math.min(x0, p.getX(i));
    x1 = Math.max(x1, p.getX(i));
    z0 = Math.min(z0, p.getZ(i));
    z1 = Math.max(z1, p.getZ(i));
  }
  return Number.isFinite(x0) ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, top } : null;
}

/** Lamps, benches, bins, racks and the bikes at them, by the models they are drawn with: a new model is solid by itself. */
export function furnitureSolids(items: readonly FurnitureItem[], groundAt: Ground): Solid[] {
  const placed = furnitureInstances(items, [], groundAt), out: Solid[] = [];
  for (const name of FURNITURE_MODELS) {
    if (FLAT.has(name) || placed[name].length === 0) continue;
    const stood = STOOD_ON.has(name) ? meshSolid(furnitureModel(name).far) : null, body = bodyOf(name);
    for (const { x, y, z, yaw } of placed[name]) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      if (stood) {
        const positions = stood.positions.slice();
        for (let i = 0; i < positions.length; i += 3) {
          const px = stood.positions[i]!, pz = stood.positions[i + 2]!;
          positions[i] = x + px * c + pz * s;
          positions[i + 1]! += y;
          positions[i + 2] = z + pz * c - px * s;
        }
        out.push({ shape: 'mesh', positions, index: stood.index });
      } else if (body) {
        const { hx, hz, top } = body, at = { x: x + body.x * c + body.z * s, z: z + body.z * c - body.x * s }, wide = Math.max(hx, hz);
        if (wide <= POST.reach && wide <= POST.square * Math.min(hx, hz)) out.push({ shape: 'post', ...at, y: y - SINK, radius: wide, height: top + SINK });
        else out.push({ shape: 'box', ...at, y: y + (top - SINK) / 2, hx, hy: (top + SINK) / 2, hz, yaw });
      }
    }
  }
  return out;
}

/** What closes the ways out: a box over each thing's footprint, as high as it is. Vehicles are vehicles, and what lies flat stops nobody. */
export function closureBoxes(placed: readonly PlacedItem[], groundAt: Ground): BoxSolid[] {
  return placed.flatMap(({ item, rect }): BoxSolid[] => {
    if (item.flat || item.model || item.boxes.length === 0) return [];
    const top = Math.max(...item.boxes.map((b) => b.y + b.h / 2)), y = groundAt(rect.x, rect.z);
    return [{ shape: 'box', x: rect.x, y: y + (top - SINK) / 2, z: rect.z, hx: rect.hl, hy: (top + SINK) / 2, hz: rect.hw, yaw: Math.atan2(-rect.az, rect.ax) }];
  });
}

/** Boxes along a line, `height` m above the ground and `thickness` m thick. */
export function wallAlong(line: readonly XZ[], height: number, thickness: number, groundAt: Ground): BoxSolid[] {
  const points = densify(line, RUN), out: BoxSolid[] = [];
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1]!, [bx, bz] = points[i]!, length = Math.hypot(bx - ax, bz - az);
    if (length < 1e-6) continue;
    const ga = groundAt(ax, az), gb = groundAt(bx, bz), from = Math.min(ga, gb) - SINK, to = Math.max(ga, gb) + height;
    out.push({ shape: 'box', x: (ax + bx) / 2, y: (from + to) / 2, z: (az + bz) / 2, hx: length / 2, hy: (to - from) / 2, hz: thickness / 2, yaw: Math.atan2(az - bz, bx - ax) });
  }
  return out;
}

/** The fence along the play area's edge: pack.fences, four numbers a stretch. */
export function boundaryFenceBoxes(fences: readonly number[], height: number, groundAt: Ground): BoxSolid[] {
  const out: BoxSolid[] = [];
  for (let i = 0; i + 3 < fences.length; i += 4) out.push(...wallAlong(pointsFromFlat(fences.slice(i, i + 4)), height, FENCE_THICKNESS, groundAt));
  return out;
}

export function siteFenceBoxes(fences: readonly PackSiteFence[], height: number, groundAt: Ground): BoxSolid[] {
  return fences.flatMap((f) => wallAlong(pointsFromFlat(f.points), height, FENCE_THICKNESS, groundAt));
}

/** Parked vehicles: the body drawn far off, which has the near one's outline in a tenth of its triangles. */
export function vehicleChunks(parked: readonly ParkedVehicle[], name: string): SolidChunk[] {
  return parked.map(({ kind, matrix }, i) => {
    const at = new Vector3().setFromMatrixPosition(matrix), { length, width } = VEHICLE_DIMS[kind], reach = Math.hypot(length, width) / 2 + 0.5;
    return {
      id: `${name} ${i}`, kind: 'vehicle', area: { x0: at.x - reach, z0: at.z - reach, x1: at.x + reach, z1: at.z + reach },
      load: () => [meshSolid(vehicleModel(kind).far, matrix)],
    };
  });
}

/** The unseen wall just outside the play area's edge, a box a side. */
export function boundaryWalls(playArea: readonly XZ[]): BoxSolid[] {
  return playArea.flatMap(([ax, az], i): BoxSolid[] => {
    const [bx, bz] = playArea[(i + 1) % playArea.length]!, length = Math.hypot(bx - ax, bz - az);
    if (length < 1e-6) return [];
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, nx = (bz - az) / length, nz = (ax - bx) / length;
    const out = inPolygon([mx + nx * 0.01, mz + nz * 0.01], playArea) ? -1 : 1, off = (out * WALL.thickness) / 2;
    return [{ shape: 'box', x: mx + nx * off, y: (WALL.from + WALL.to) / 2, z: mz + nz * off, hx: length / 2, hy: (WALL.to - WALL.from) / 2, hz: WALL.thickness / 2, yaw: Math.atan2(az - bz, bx - ax) }];
  });
}
