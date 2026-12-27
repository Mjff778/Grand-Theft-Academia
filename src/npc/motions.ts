/**
 * The motions of the crowd's people, baked into a texture's data, so that people drawn in batches are skinned in the
 * vertex shader (design doc 5.20.4): a row for each frame of each motion, three texels (rows 0–2 of a 3×4 matrix) a bone.
 * All the men have the same bones and so have all the women, so one bake serves everyone of a build (characterSlots gives
 * a character's own bones their places in it). Pure TypeScript; no renderer.
 */
import { AnimationClip, Matrix4, Quaternion, QuaternionKeyframeTrack, Vector3, VectorKeyframeTrack, type Bone } from 'three';
import type { Character } from './character.ts';
import { buildOf, decodeMotions, MOTION_IDS, readRow, type Build, type DerivedMotion, type MotionFile, type MotionId, type StoredMotion } from './motion-format.ts';

const FILE = 'data/characters/motions.bin';
const PELVIS = 'Bip01_Pelvis', TOES = ['Bip01_L_Toe0', 'Bip01_R_Toe0'];

/**
 * A motion in the texture: `frames` rows from `row` on and one more, which is the first again; one round takes `seconds`
 * and goes `metres` along (0 for who stays where they are), with the left foot farthest ahead at `lead` of it (0–1).
 */
export interface BakedMotion { row: number; frames: number; seconds: number; metres: number; lead: number }
/** `bones`: whose matrices a row holds, in order. */
export interface BakedMotions { build: Build; data: Float32Array; width: number; height: number; bones: readonly string[]; motions: Readonly<Record<MotionId, BakedMotion>> }

export async function loadMotions(baseUrl: string): Promise<MotionFile> {
  const response = await fetch(`${baseUrl}${FILE}`);
  if (!response.ok) throw new Error(`${FILE} could not be loaded: ${response.status}`);
  return decodeMotions(await response.arrayBuffer());
}

/** A character's bones as the file has them: for each, its place on its parent, its parent's index (−1 for the pelvis) and where it is at rest. */
interface Rig { leg: number; places: Vector3[]; parents: number[]; rest: Vector3[]; unturn: Quaternion[] }

function rigOf(file: MotionFile, character: Character): Rig {
  const byName = new Map(character.bones.map((b) => [b.name, b]));
  const bones = file.header.bones.map((name) => {
    const bone = byName.get(name);
    if (!bone) throw new Error(`${character.id} has no bone ${name}`);
    return bone;
  });
  const root = bones[file.header.bones.indexOf(PELVIS)]!;
  root.updateWorldMatrix(true, true);
  const at = (bone: Bone): Vector3 => new Vector3().setFromMatrixPosition(bone.matrixWorld);
  const [hip, knee, ankle] = ['Thigh', 'Calf', 'Foot'].map((b) => at(byName.get(`Bip01_L_${b}`)!));
  const parents = bones.map((b) => bones.indexOf(b.parent as Bone));
  parents.forEach((p, b) => {
    if (p >= b || (p < 0 && bones[b] !== root)) throw new Error(`${character.id}: ${bones[b]!.name} does not hang where the motions have it`);
  });
  return {
    leg: hip!.distanceTo(knee!) + knee!.distanceTo(ankle!),
    places: bones.map((b) => b.position.clone()), parents, rest: bones.map(at), unturn: bones.map((b) => b.getWorldQuaternion(new Quaternion()).invert()),
  };
}

const stored = (file: MotionFile, build: Build, id: MotionId): { motion: StoredMotion; over: DerivedMotion | null } => {
  const over = file.header.derived.find((d) => d.build === build && d.id === id) ?? null;
  const motion = file.header.motions.find((m) => m.build === build && m.id === (over?.from ?? id));
  // The player is a man: the women have no sprint of their own.
  if (!motion && id === 'sprint' && build === 'female') return stored(file, build, 'run');
  if (!motion) throw new Error(`The motions file has no "${id}" for a ${build}. Rebuild it with "npm run characters:motions".`);
  return { motion, over };
};

/** The way a forearm is swung up, out of hanging: ahead, and in over the thighs (the right one's; z is to the right). */
const LAP = { ahead: 0.9, inward: 0.35 } as const;

/** A forearm's turn in the person's space, swung up by as much as it takes to point down no steeper than `lap`. `reach`: the hand's place on it. */
function onLap(turn: Quaternion, reach: Vector3, right: boolean, lap: number): Quaternion {
  const way = reach.clone().applyQuaternion(turn).normalize();
  if (-way.y <= lap) return turn;
  const up = new Vector3(LAP.ahead, 0, right ? -LAP.inward : LAP.inward).normalize(), at = new Vector3();
  // On the way from where it points to straight ahead it only rises: halve until it is as high as it must be.
  let low = 0, high = 1;
  for (let k = 0; k < 20; k++) {
    const w = (low + high) / 2;
    if (-at.lerpVectors(way, up, w).normalize().y > lap) low = w;
    else high = w;
  }
  return new Quaternion().setFromUnitVectors(way, at.lerpVectors(way, up, high).normalize()).multiply(turn);
}

/** Poses a rig as the motion has it at one of its frames: where the pelvis is (m) and each bone's turn on its parent. */
function pose(file: MotionFile, rig: Rig, { motion, over }: ReturnType<typeof stored>, frame: number): { pelvis: Vector3; turns: Quaternion[] } {
  const row = readRow(file, motion.row + frame);
  const pelvis = over ? new Vector3(0, over.height, 0) : new Vector3(...row.pelvis);
  const turned: Quaternion[] = [];
  const turns = file.header.bones.map((name, b) => {
    const still = over?.still[name], on = turned[rig.parents[b]!];
    const turn = new Quaternion(...(still ?? over?.turns[name] ?? row.turn(b))).normalize();
    if (still && on) turn.premultiply(on.clone().invert());
    const all = on ? on.clone().multiply(turn) : turn, arm = over?.lap === undefined ? null : /^Bip01_([LR])_Forearm$/.exec(name);
    if (!arm || !on) {
      turned.push(all);
      return turn;
    }
    const laid = onLap(all, rig.places[file.header.bones.indexOf(`Bip01_${arm[1]}_Hand`)]!, arm[1] === 'R', over!.lap!);
    turned.push(laid);
    return on.clone().invert().multiply(laid);
  });
  return { pelvis: pelvis.multiplyScalar(rig.leg), turns };
}

/** Where the bones are in the person's space. */
function worlds(rig: Rig, { pelvis, turns }: ReturnType<typeof pose>): { at: Vector3[]; turned: Quaternion[] } {
  const at: Vector3[] = [], turned: Quaternion[] = [];
  turns.forEach((turn, b) => {
    const parent = rig.parents[b]!;
    turned.push(parent < 0 ? turn : turned[parent]!.clone().multiply(turn));
    at.push(parent < 0 ? pelvis : rig.places[b]!.clone().applyQuaternion(turned[parent]!).add(at[parent]!));
  });
  return { at, turned };
}

/** The frames of a motion, put on the ground: the lower toe, at its lowest, is as high as when they stand. `placed`: where each has the bones. */
function grounded(file: MotionFile, rig: Rig, build: Build, id: MotionId): { motion: StoredMotion; poses: ReturnType<typeof pose>[]; placed: ReturnType<typeof worlds>[] } {
  const from = stored(file, build, id), toes = TOES.map((t) => file.header.bones.indexOf(t));
  const poses = Array.from({ length: from.motion.frames }, (_, f) => pose(file, rig, from, f)), placed = poses.map((p) => worlds(rig, p));
  if (from.over) return { motion: from.motion, poses, placed };
  const lowest = Math.min(...placed.map(({ at }) => Math.min(...toes.map((t) => at[t]!.y))));
  const sunk = Math.min(...toes.map((t) => rig.rest[t]!.y)) - lowest;
  // The pelvis's place is the first of the bones' places: the same vector.
  for (const { at } of placed) for (const p of at) p.y += sunk;
  return { motion: from.motion, poses, placed };
}

/** Every motion of the character's build, on their bones, all at once. */
export function bakeMotions(file: MotionFile, character: Character): BakedMotions {
  const steps = bakeInSteps(file, character);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** bakeMotions a motion at a time, a few milliseconds each: between two of them the game can draw a frame. */
export function* bakeInSteps(file: MotionFile, character: Character): Generator<void, BakedMotions> {
  const build = buildOf(character.id), rig = rigOf(file, character), { bones } = file.header;
  const height = MOTION_IDS.reduce((sum, id) => sum + stored(file, build, id).motion.frames + 1, 0), width = bones.length * 3;
  const data = new Float32Array(width * height * 4), motions = {} as Record<MotionId, BakedMotion>;
  const matrix = new Matrix4(), one = new Vector3(1, 1, 1), moved = new Vector3(), turn = new Quaternion(), toe = bones.indexOf(TOES[0]!);
  let row = 0;
  for (const id of MOTION_IDS) {
    const { motion, placed } = grounded(file, rig, build, id);
    const left: number[] = [], from = row;
    for (const { at, turned } of [...placed, placed[0]!]) {
      left.push(at[toe]!.x);
      bones.forEach((_, b) => {
        turn.copy(turned[b]!).multiply(rig.unturn[b]!);
        moved.copy(rig.rest[b]!).applyQuaternion(turn).negate().add(at[b]!);
        // Matrix4 is stored by columns: row r is (e[r], e[4 + r], e[8 + r], e[12 + r]); row 3 is always (0, 0, 0, 1).
        const e = matrix.compose(moved, turn, one).elements;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[(row * width + 3 * b + r) * 4 + c] = e[4 * c + r]!;
      });
      row++;
    }
    motions[id] = { row: from, frames: motion.frames, seconds: motion.frames / motion.rate, metres: motion.cycle * rig.leg, lead: motion.cycle > 0 ? left.indexOf(Math.max(...left)) / motion.frames % 1 : 0 };
    yield;
  }
  return { build, data, width, height, bones, motions };
}

/** What is seen of the arms when one motion goes over into another: were they far apart, the hands would shrink on the way (crowd-material.ts mixes the matrices). */
const HANDS = ['Bip01_L_Hand', 'Bip01_R_Hand', 'Bip01_L_Forearm', 'Bip01_R_Forearm'];

/** The phase of `motion`, of `tries` drawn with `random` from its first `within` (a share of a round), at which the hands, `ahead` seconds later, are most like in row `row` of the texture; and how large the smaller hand is half way between the two, as a share of its size. */
export function nearPhase(baked: BakedMotions, row: number, motion: MotionId, tries: number, random: () => number, within = 1, ahead = 0): { phase: number; size: number } {
  const { data, width, bones, motions } = baked, slots = HANDS.map((b) => bones.indexOf(b)), from = Math.floor(row) * width, m = motions[motion];
  const then = (phase: number): number => Math.floor(rowAt(m, (phase + (m.metres > 0 ? 0 : ahead / m.seconds)) % 1)) * width;
  let best = 0, least = Infinity;
  for (let k = 0; k < tries; k++) {
    const phase = random() * within, to = then(phase);
    let apart = 0;
    for (const b of slots) for (let i = 0; i < 12; i++) apart += (data[(from + 3 * b) * 4 + i]! - data[(to + 3 * b) * 4 + i]!) ** 2;
    if (apart < least) [best, least] = [phase, apart];
  }
  const to = then(best);
  // Two turns that are `a` apart make, half way between their matrices, one that shrinks by cos(a / 2) in two directions of three; a texel is a row of the matrix, its fourth number the place.
  const sizes = slots.slice(0, 2).map((b) => {
    let trace = 0;
    for (let i = 0; i < 12; i++) if (i % 4 !== 3) trace += data[(from + 3 * b) * 4 + i]! * data[(to + 3 * b) * 4 + i]!;
    return Math.cbrt(Math.max(0, (1 + trace) / 4));
  });
  return { phase: best, size: Math.min(...sizes) };
}

/** For each of the character's bones, whose matrices it takes of a row: its own, or, for the bones of the face, those of the bone they are carried by. */
export function characterSlots(character: Character, bones: readonly string[]): number[] {
  return character.bones.map((bone) => {
    let on = bone;
    while (!bones.includes(on.name)) {
      if (!on.parent || !character.bones.includes(on.parent as Bone)) throw new Error(`${character.id}: ${bone.name} hangs on no bone that moves`);
      on = on.parent as Bone;
    }
    return bones.indexOf(on.name);
  });
}

/** One motion as a clip for a person of their own (character.ts): the lab's reference, and what the bake is checked against. */
export function motionClip(file: MotionFile, character: Character, id: MotionId): { clip: AnimationClip; metres: number } {
  const rig = rigOf(file, character), { motion, poses } = grounded(file, rig, buildOf(character.id), id), ring = [...poses, poses[0]!];
  const times = ring.map((_, f) => f / motion.rate);
  const turns = ring.map((p) => p.turns.map((q) => q.clone()));
  for (let f = 1; f < turns.length; f++) for (const [b, q] of turns[f]!.entries()) if (q.dot(turns[f - 1]![b]!) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
  const clip = new AnimationClip(id, times.at(-1)!, [
    new VectorKeyframeTrack(`${PELVIS}.position`, times, ring.flatMap((p) => p.pelvis.toArray())),
    ...file.header.bones.map((name, b) => new QuaternionKeyframeTrack(`${name}.quaternion`, times, turns.flatMap((t) => t[b]!.toArray()))),
  ]);
  return { clip, metres: motion.cycle * rig.leg };
}

/** Where in the texture a motion is at `phase` of a round (0–1): the whole part is a row, the rest how far on to the next. */
export const rowAt = (motion: BakedMotion, phase: number): number => motion.row + Math.min(phase - Math.floor(phase), 1 - 1e-6) * motion.frames;

/** The skinning matrix of bone `slot` between rows, as the shader does it: the row and the next blended linearly. For tests and the lab. */
export function sampleBaked(baked: BakedMotions, slot: number, row: number): Matrix4 {
  const f = Math.floor(row), t = row - f, matrix = new Matrix4();
  for (let r = 0; r < 3; r++) {
    const a = (f * baked.width + 3 * slot + r) * 4, b = a + baked.width * 4;
    for (let c = 0; c < 4; c++) matrix.elements[4 * c + r] = (1 - t) * baked.data[a + c]! + t * baked.data[b + c]!;
  }
  return matrix;
}
