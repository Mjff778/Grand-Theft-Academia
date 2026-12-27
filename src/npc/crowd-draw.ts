/**
 * People drawn in batches (design doc 5.20.4): for one character, one draw for each level of detail, one for the
 * backpacks and one for the phones, whoever is in them. Each person is a row of CROWD_FLOATS numbers in an instance buffer; the vertex shader
 * (crowd-material.ts) skins, turns and places them. The meshes never move: the previous position the anti-aliasing
 * needs comes from each person's own previous values, so a list filled in another order gives nobody another's motion.
 */
import { Group, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, Sphere, Uint8BufferAttribute, Vector3, type BufferAttribute, type BufferGeometry } from 'three';
import type { MeshStandardNodeMaterial } from 'three/webgpu';
import { shadowed } from '../core/lighting-contract.ts';
import { backpackAtRest } from './backpack.ts';
import { LEVELS, type Character, type Level } from './character.ts';
import { crowdBackpackMaterial, crowdMaterial, crowdPhoneMaterial, type MotionMap } from './crowd-material.ts';
import { buildOf } from './motion-format.ts';
import { characterSlots } from './motions.ts';
import { phoneAtRest } from './phone.ts';

/** What somebody is doing: the row (motions.ts rowAt) of the motion they are in and of the one they go over to, and how far over they are (0–1; at 0, `to` is not read). */
export interface Pose { from: number; to: number; over: number }

/** One person to draw this frame; `prev*` are last frame's values, equal to the current ones on the frame they appear. */
export interface DrawnPerson {
  /** Stable while this walker lives; a new id when it comes back elsewhere. The level hold is kept by id. */
  id: number;
  x: number; y: number; z: number; yaw: number; pose: Pose;
  prevX: number; prevY: number; prevZ: number; prevYaw: number; prevPose: Pose;
  /** 0–1: drawn by dithering in, 1 is whole. */
  fade: number;
  /** Index into BACKPACK_COLOURS, or −1 for none. */
  bag: number;
  /** Has a phone in the right hand. */
  phone?: boolean;
  seed: number;
}

/** Per person: place + yaw, previous place + yaw, pose, fade, previous pose, seed, bag. */
export const CROWD_FLOATS = 17;

/** The farthest (m, from the eye to a person's middle) each level is drawn at: near up to 8 m, mid up to 20 m, far beyond. */
export const CROWD_LEVELS: Readonly<{ near: number; mid: number }> = { near: 8, mid: 20 };
/** Going back to a coarser level waits until a person is this much farther out than the line. */
const HOLD = 1.15;
/** A person's middle, above their feet (m): where the distance to them is measured. */
const MIDDLE = 0.9;
/** For so many frames after warm() a part nobody needs yet draws one all the same, this far under the ground (m). */
const WARM = { frames: 3, depth: 1000 };
/** Room for this many people of a character before the buffers grow. */
const CAPACITY = 64;

type Part = Level | 'backpack' | 'phone';
const PARTS: readonly Part[] = [...LEVELS, 'backpack', 'phone'];

interface Batch { mesh: Mesh<InstancedBufferGeometry, MeshStandardNodeMaterial>; buffer: InstancedInterleavedBuffer; count: number }

/** The instance attributes of each person's row, and how many numbers each takes. */
const ATTRIBUTES = [['crowdPlace', 4], ['crowdBefore', 4], ['crowdPose', 4], ['crowdPoseBefore', 4], ['crowdBag', 1]] as const;

export class CrowdBatch {
  /** Named `crowd <character id>`: the near, mid and far meshes, the backpacks and the phones, each a Mesh with an InstancedBufferGeometry. */
  readonly group = new Group();
  private readonly parts: Record<Part, Batch>;
  private readonly shared: Record<Part, BufferGeometry>;
  /** Each person's level when they were last drawn, by id; whoever is not drawn is forgotten. */
  private held = new Map<number, Level>();
  private next = new Map<number, Level>();
  private readonly middle = new Vector3();
  private warming = 0;

  /** `motions` are those of the character's build; they stay the caller's. */
  constructor(character: Character, motions: MotionMap) {
    if (motions.baked.build !== buildOf(character.id)) throw new Error(`${character.id} cannot move as a ${motions.baked.build} does`);
    this.group.name = `crowd ${character.id}`;
    const body = crowdMaterial(character, motions);
    const backpacks = crowdBackpackMaterial(character, motions), phones = crowdPhoneMaterial(character, motions);
    const slots = characterSlots(character, motions.baked.bones);
    /** The levels share their vertices, so they share these too. */
    const skins = new Map<unknown, BufferAttribute>();
    const onSlots = (skin: BufferGeometry['attributes'][string]): BufferAttribute => {
      let own = skins.get(skin);
      if (!own) skins.set(skin, own = new Uint8BufferAttribute(Array.from({ length: skin.count * 4 }, (_, k) => slots[skin.getComponent(k >> 2, k & 3)]!), 4));
      return own;
    };
    this.shared = { ...character.levels, backpack: backpackAtRest(character), phone: phoneAtRest(character) };
    const make = (part: Part): Batch => {
      const source = this.shared[part];
      const geometry = new InstancedBufferGeometry();
      for (const [key, value] of Object.entries(source.attributes)) geometry.setAttribute(key, key === 'skinIndex' ? onSlots(value) : value);
      geometry.setIndex(source.index);
      const buffer = this.buffer(geometry, CAPACITY);
      geometry.instanceCount = 0;
      // Only the draw order reads it (fill puts it at the nearest person): the meshes are never culled.
      geometry.boundingSphere = new Sphere(new Vector3(), 1);
      const mesh = new Mesh(geometry, part === 'backpack' ? backpacks : part === 'phone' ? phones : body);
      mesh.name = part;
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      this.group.add(mesh);
      return { mesh, buffer, count: 0 };
    };
    this.parts = { near: make('near'), mid: make('mid'), far: make('far'), backpack: make('backpack'), phone: make('phone') };
    shadowed(this.group);
  }

  /** A new instance buffer of `capacity` people on `geometry`. Not marked as changing often: three would then upload all of it every frame (lighting doc 11.3). */
  private buffer(geometry: InstancedBufferGeometry, capacity: number): InstancedInterleavedBuffer {
    const buffer = new InstancedInterleavedBuffer(new Float32Array(capacity * CROWD_FLOATS), CROWD_FLOATS);
    let at = 0;
    for (const [name, size] of ATTRIBUTES) {
      geometry.setAttribute(name, new InterleavedBufferAttribute(buffer, size, at));
      at += size;
    }
    return buffer;
  }

  /** The next frames draw every part, needed or not: its shader is made when it is first drawn, and that takes longer than a frame. */
  warm(): void {
    this.warming = WARM.frames;
  }

  /**
   * Sorts everyone into a level by their distance from the eye (with the hold), fills the buffers, sets the counts.
   * Those for whom `shows` is false are not drawn, and keep their level.
   */
  fill(people: readonly DrawnPerson[], eye: Vector3, levels: { near: number; mid: number }, shows: (p: DrawnPerson) => boolean = () => true): void {
    const { parts, middle } = this, warming = this.warming > 0;
    if (warming) this.warming--;
    for (const part of PARTS) {
      parts[part].count = 0;
      if (people.length * CROWD_FLOATS > parts[part].buffer.array.length) parts[part].buffer = this.buffer(parts[part].mesh.geometry, Math.max(people.length, 2 * parts[part].buffer.count));
    }
    const nearest: Partial<Record<Part, { d: number; p: DrawnPerson }>> = {};
    for (const p of people) {
      const d = eye.distanceTo(middle.set(p.x, p.y + MIDDLE, p.z));
      const was = this.held.get(p.id);
      const level: Level = d <= levels.near * (was === 'near' ? HOLD : 1) ? 'near' : d <= levels.mid * (was === 'near' || was === 'mid' ? HOLD : 1) ? 'mid' : 'far';
      this.next.set(p.id, level);
      // Someone who has just appeared has not moved since a frame ago.
      const fresh = was === undefined;
      if (!shows(p)) continue;
      const held: Part[] = [level];
      if (p.bag >= 0) held.push('backpack');
      // Nobody sees a phone from afar.
      if (p.phone && level !== 'far') held.push('phone');
      for (const part of held) {
        const batch = parts[part], array = batch.buffer.array as Float32Array, o = batch.count++ * CROWD_FLOATS;
        array[o] = p.x; array[o + 1] = p.y; array[o + 2] = p.z; array[o + 3] = p.yaw;
        array[o + 4] = fresh ? p.x : p.prevX; array[o + 5] = fresh ? p.y : p.prevY; array[o + 6] = fresh ? p.z : p.prevZ; array[o + 7] = fresh ? p.yaw : p.prevYaw;
        const last = fresh ? p.pose : p.prevPose;
        array[o + 8] = p.pose.from; array[o + 9] = p.pose.to; array[o + 10] = p.pose.over; array[o + 11] = p.fade;
        array[o + 12] = last.from; array[o + 13] = last.to; array[o + 14] = last.over; array[o + 15] = p.seed;
        array[o + 16] = p.bag;
        const best = nearest[part];
        if (!best || d < best.d) nearest[part] = { d, p };
      }
    }
    [this.held, this.next] = [this.next, this.held];
    this.next.clear();
    for (const part of PARTS) {
      const { mesh, buffer, count } = parts[part];
      const rows = count > 0 ? count : warming ? 1 : 0;
      mesh.visible = rows > 0;
      mesh.geometry.instanceCount = rows;
      if (rows === 0) continue;
      // Opaque things are drawn from front to back by the middle of their bounds: the nearest person of each batch.
      if (count > 0) {
        const { p } = nearest[part]!;
        mesh.geometry.boundingSphere!.center.set(p.x, p.y + MIDDLE, p.z);
      } else {
        const array = buffer.array as Float32Array;
        array.fill(0, 0, CROWD_FLOATS);
        array[1] = array[5] = -WARM.depth;
      }
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, rows * CROWD_FLOATS);
      buffer.needsUpdate = true;
    }
  }

  counts(): Record<Level, number> {
    return { near: this.parts.near.count, mid: this.parts.mid.count, far: this.parts.far.count };
  }

  /** Frees the instance buffers, the backpack, the phone and the materials; the character's vertices, indices and maps stay, and so do the motions. */
  dispose(): void {
    const materials = new Set<MeshStandardNodeMaterial>();
    for (const part of PARTS) {
      const { geometry, material } = this.parts[part].mesh;
      materials.add(material);
      // Taken off first, so that disposing the batch's geometry does not free what the character's own meshes draw.
      if (part !== 'backpack' && part !== 'phone') {
        for (const key of Object.keys(this.shared[part].attributes)) if (key !== 'skinIndex') geometry.deleteAttribute(key);
        geometry.setIndex(null);
      }
      geometry.dispose();
    }
    this.shared.backpack.dispose();
    this.shared.phone.dispose();
    for (const material of materials) material.dispose();
  }
}
