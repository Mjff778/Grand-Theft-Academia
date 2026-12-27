/**
 * What the crowd's people can be doing, and the file that holds how (design doc 5.20.4): public/data/characters/motions.bin,
 * written by `npm run characters:motions` (tools/characters/motions.ts), read by motions.ts. Rocketbox's people are of two
 * builds, so there is one set of motions for the men and one for the women; a motion is the turn of every moving bone on
 * its parent, and where the pelvis is in lengths of the leg. Plain TypeScript, shared by both.
 */

/** Ways of getting along, slowest first. */
export const GAITS = ['stroll', 'walk', 'brisk', 'run'] as const;
export type Gait = (typeof GAITS)[number];
/** Those and the player's own run, which is faster than anybody in the crowd goes: there is one for the men only, and a woman would run. */
export const STEPS = [...GAITS, 'sprint'] as const;

/**
 * stroll to sprint: on their way. talk, chat: speaking; listen, nod: being spoken to, or standing about; laugh; phone: typing
 * on one. sit, lounge, sit-talk, sit-phone: on a seat as high as a chair's, quietly, at ease, speaking, with a phone. ground,
 * knees, ground-talk, ground-phone: on the ground, with crossed legs, the arms round the drawn-up knees, speaking, with a phone.
 */
export const MOTION_IDS = [...STEPS, 'talk', 'chat', 'listen', 'nod', 'laugh', 'phone', 'sit', 'lounge', 'sit-talk', 'sit-phone', 'ground', 'knees', 'ground-talk', 'ground-phone'] as const;
export type MotionId = (typeof MOTION_IDS)[number];

export const BUILDS = ['male', 'female'] as const;
export type Build = (typeof BUILDS)[number];

/** Which set of motions a character moves by, told from its id (`female-04`, `business-male-02`). */
export const buildOf = (id: string): Build => (/(^|-)female(-|$)/.test(id) ? 'female' : 'male');

/** A motion of the file's: `frames` rows from row `row` on, at `rate` a second, and round again; `cycle` how far one round goes, in lengths of the leg. */
export interface StoredMotion { build: Build; id: MotionId; row: number; frames: number; rate: number; cycle: number }
export type Turn = readonly [x: number, y: number, z: number, w: number];
/**
 * A motion made of another: the same but for the pelvis, which stays so high (lengths of the leg) over the middle, and these bones:
 * `turns` keep one turn on their parents, `still` one in the person's own space, so that the legs stay where they are
 * while the body over them moves. With `lap` a forearm points down no steeper than that (the sine of it): who sits down to
 * do what others do on their feet lays the hands on the lap, where those let them hang.
 */
export interface DerivedMotion { build: Build; id: MotionId; from: MotionId; height: number; turns: Record<string, Turn>; still: Record<string, Turn>; lap?: number }

export interface MotionHeader { version: typeof MOTIONS_VERSION; bones: string[]; motions: StoredMotion[]; derived: DerivedMotion[] }

export const MOTIONS_VERSION = 1;
/** The pelvis is stored in this share of a leg's length, the turns in this share of one. */
const PLACE = 1 / 8192, TURN = 1 / 32767;
/** Numbers in a row: the pelvis's place, then four for every bone. */
export const rowLength = (bones: number): number => 3 + 4 * bones;

export interface MotionFile { header: MotionHeader; rows: Int16Array }

/** The pelvis's place (lengths of the leg) and the turns of the bones, in the header's order. */
export function readRow(file: MotionFile, row: number): { pelvis: [number, number, number]; turn(bone: number): [number, number, number, number] } {
  const at = row * rowLength(file.header.bones.length), { rows } = file;
  return {
    pelvis: [rows[at]! * PLACE, rows[at + 1]! * PLACE, rows[at + 2]! * PLACE],
    turn: (bone) => {
      const k = at + 3 + 4 * bone;
      return [rows[k]! * TURN, rows[k + 1]! * TURN, rows[k + 2]! * TURN, rows[k + 3]! * TURN];
    },
  };
}

export function storeRow(into: number[], pelvis: readonly number[], turns: readonly (readonly number[])[]): void {
  const put = (v: number, unit: number): void => {
    const n = Math.round(v / unit);
    if (Math.abs(n) > 32767) throw new Error(`${v} does not fit a row`);
    into.push(n);
  };
  for (const v of pelvis) put(v, PLACE);
  for (const turn of turns) for (const v of turn) put(Math.max(-1, Math.min(1, v)), TURN);
}

/** The file: the header's length in bytes (a 32-bit number), the header as JSON padded with spaces to a whole number of fours, and the rows. Little-endian, as every machine the game runs on is. */
export function encodeMotions(header: MotionHeader, rows: readonly number[]): Uint8Array {
  let json = JSON.stringify(header);
  while (json.length % 4 !== 0) json += ' ';
  const head = new TextEncoder().encode(json), data = new Uint8Array(Int16Array.from(rows).buffer);
  const out = new Uint8Array(4 + head.length + data.length);
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 4);
  out.set(data, 4 + head.length);
  return out;
}

export function decodeMotions(buffer: ArrayBuffer): MotionFile {
  const length = buffer.byteLength >= 4 ? new DataView(buffer).getUint32(0, true) : 0;
  if (length === 0 || length % 4 !== 0 || 4 + length > buffer.byteLength) throw new Error('The motions file is damaged. Rebuild it with "npm run characters:motions".');
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length))) as MotionHeader;
  if (header.version !== MOTIONS_VERSION) throw new Error(`The motions file is version ${header.version}, but this game needs version ${MOTIONS_VERSION}. Rebuild it with "npm run characters:motions".`);
  return { header, rows: new Int16Array(buffer, 4 + length) };
}
