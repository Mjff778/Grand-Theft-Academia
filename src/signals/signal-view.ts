/**
 * The traffic lights, drawn (design doc 5.23): poles, mast arms and heads as the street furniture is (instances near the
 * camera, two bodies each, stand-ins in the shadow map and the wet road's mirror image), and every lens of them in one
 * mesh of its own (signal-lens.ts), whose lights change without touching the instances.
 */
import { Group, type Camera, type Vector4 } from 'three';
import { emitter } from '../core/lighting-contract.ts';
import { createFurnitureMaterial, FOLLOWER_LAYER, mergeCasters, NearInstances, POST_GROWTH, ViewWatch, type Caster, type Instance } from '../world/draw-api.ts';
import { LENS, lensGeometry, lensMaterial } from './signal-lens.ts';
import { riseOf, SIGNAL_DIMS, SIGNAL_MODELS, signalModel, type SignalModelName } from './signal-models.ts';

/** A pole's foot, the arm it carries, and its heads, metres in the world; yaw as FurnitureItem.yaw. */
export interface SignalPost {
  x: number; z: number;
  /** Which way the arm reaches, and how long it is (one of SIGNAL_DIMS.arms). */
  arm?: { yaw: number; length: number };
  heads: readonly SignalHead[];
}
export interface SignalHead {
  kind: 'cars' | 'people';
  /** At the arm's tip; otherwise on the pole itself. */
  onArm?: boolean;
  /** Which way it faces: toward those it is for. */
  yaw: number;
  /** Which of the states it shows. */
  channel: number;
}

/** Metres from the camera: the full bodies, the simple ones, and the lit lenses, which are seen from farther than what holds them. */
export interface SignalRanges { near: number; posts: number; lenses: number }

/** Lamps farther off than this are drawn larger while they are lit, or they would be smaller than a pixel and flicker. */
const STEADY = 30;
const lensSize = (distance: number): number => Math.min(2.4, Math.max(1, distance / STEADY));
/** How far in front of the housing's middle a lens lies. */
const PROUD = 0.02;

export type Instances = Record<SignalModelName, Instance[]>;

/** Where every part of the posts stands, on `groundAt`; and every lens. */
export function signalInstances(posts: readonly SignalPost[], groundAt: (x: number, z: number) => number): { parts: Instances; lenses: Instance[] } {
  const parts = Object.fromEntries(SIGNAL_MODELS.map((name) => [name, [] as Instance[]])) as Instances, lenses: Instance[] = [];
  const { clear, cars, people, pole } = SIGNAL_DIMS;
  for (const post of posts) {
    const { x, z, arm, heads } = post, ground = groundAt(x, z);
    parts.pole.push({ x, y: ground, z, yaw: arm?.yaw ?? heads[0]?.yaw ?? 0 });
    /** The arm's tip, high enough for the head that hangs from it. */
    const tip = arm && { x: x - Math.sin(arm.yaw) * arm.length, y: ground + clear.road + cars.height + 0.17, z: z - Math.cos(arm.yaw) * arm.length };
    if (arm && tip) parts[`arm-${arm.length}` as SignalModelName].push({ x, y: tip.y - riseOf(arm.length), z, yaw: arm.yaw });
    for (const head of heads) {
      const dims = head.kind === 'cars' ? cars : people, sin = Math.sin(head.yaw), cos = Math.cos(head.yaw);
      let at: { x: number; y: number; z: number };
      if (head.onArm) {
        if (!tip) throw new Error(`The signal head at (${x}, ${z}) hangs from an arm its pole does not have`);
        at = { x: tip.x, y: ground + clear.road + cars.height / 2, z: tip.z };
      } else {
        // Before the pole on the side it faces, clear of it; those for people so far that two at a right angle do not meet behind.
        const out = pole.r0 + dims.depth / 2 + (head.kind === 'cars' ? 0.08 : 0.14);
        at = { x: x - sin * out, y: ground + (head.kind === 'cars' ? clear.side : clear.people) + dims.height / 2, z: z - cos * out };
      }
      parts[head.kind === 'cars' && !head.onArm ? 'cars-post' : head.kind].push({ ...at, yaw: head.yaw });
      const front = dims.depth / 2 + PROUD;
      dims.lens.forEach(({ y, size }, k) => {
        lenses.push({ x: at.x - sin * front, y: at.y + y, z: at.z - cos * front, yaw: head.yaw, tint: [(head.kind === 'cars' ? LENS.red : LENS.symbol) + k, head.channel, size] });
      });
    }
  }
  return { parts, lenses };
}

export interface SignalView {
  /** What the camera sees, for the scenery. */
  group: Group;
  /** The lenses, marked as giving light off. */
  lenses: Group;
  /** What stands for the posts in the shadow map and the mirror image. */
  casters: Group;
  /** Once a frame, before drawing. */
  update(camera: Camera, ranges: SignalRanges): void;
  counts(): { posts: number; heads: number; near: number; far: number; lenses: number; triangles: number; meshes: number };
}

/** `states`: one vector a channel, which whoever runs the lights changes in place. */
export function createSignalView(posts: readonly SignalPost[], states: readonly Vector4[], groundAt: (x: number, z: number) => number): SignalView {
  const { parts, lenses } = signalInstances(posts, groundAt);
  // The lenses, which lie before them, move out as these thicken (signal-lens.ts).
  const material = createFurnitureMaterial(true, POST_GROWTH), group = new Group(), casters: Caster[] = [];
  group.name = 'signals';
  const lists: NearInstances[] = [];
  for (const name of SIGNAL_MODELS) {
    if (parts[name].length === 0) continue;
    const model = signalModel(name), list = new NearInstances({ name: `signal ${name}`, levels: model, instances: parts[name], material, layer: FOLLOWER_LAYER });
    lists.push(list);
    group.add(list.group);
    if (model.caster) for (const at of parts[name]) casters.push({ geometry: model.caster, at, mirrored: true });
  }
  const square = lensGeometry();
  const lit = new NearInstances({ name: 'signal-lenses', levels: { near: square, far: square }, instances: lenses, material: lensMaterial(states), size: lensSize });
  const watch = new ViewWatch();
  let filled = '';
  return {
    group,
    lenses: emitter(lit.group),
    casters: mergeCasters('signal-casters', casters).group,
    update(camera, ranges) {
      const asked = `${ranges.near},${ranges.posts},${ranges.lenses}`;
      if (!watch.moved(camera) && asked === filled) return;
      filled = asked;
      for (const list of lists) list.fill(watch.view, ranges.near, ranges.posts);
      // One body for all: nothing is near.
      lit.fill(watch.view, 0, ranges.lenses);
    },
    counts() {
      const sums = { near: 0, far: 0, triangles: 0, meshes: 0 };
      for (const list of [...lists, lit]) {
        const c = list.counts();
        sums.near += c.near;
        sums.far += c.far;
        sums.triangles += c.triangles;
        sums.meshes += (c.near > 0 ? 1 : 0) + (c.far > 0 ? 1 : 0);
      }
      return { posts: posts.length, heads: posts.reduce((n, p) => n + p.heads.length, 0), lenses: lenses.length, ...sums };
    },
  };
}

