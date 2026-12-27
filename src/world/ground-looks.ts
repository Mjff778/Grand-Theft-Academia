/**
 * The ground's looks (design doc 5.19): each file under ground-looks/ is one family of looks (asphalt, slab, lawn …)
 * for the kinds it names, at one level. The ground materials branch on the family and read each kind's numbers from
 * tables in GROUND_KINDS order, so adding a look is adding a file.
 */
import type { N } from '../core/noise-nodes.ts';
import { GROUND_KINDS, groundKindDef, type GroundKind, type GroundLevel } from './ground-kinds.ts';
import type { Rgb } from './ground-look-kit.ts';

/** A look's numbers for one kind. The first six also drive the far path (ground-material.ts), shared by every look. */
export interface GroundKindLook {
  /** Mean base colour, linear: what the kind averages to from afar. */
  readonly colour: Rgb;
  /** Mean roughness dry, and with LOOK.wet = 1. */
  readonly roughness: number;
  readonly wetRoughness: number;
  /** Colour factor with LOOK.wet = 1. */
  readonly wetDarken: number;
  /** Share of the painted distant lamp light the kind gets (lamps stand along streets). */
  readonly lamp: number;
  /** Swing of the far path's one mottle noise about the mean colour (0.1 = ±10%). */
  readonly mottle: number;
  /** Up to eight numbers of the look's own, read in the shader as `a` (the first four) and `b`. */
  readonly params?: readonly number[];
}

/** What the material hands a look: computed before the branch, read-only to the look. */
export interface GroundLookInput {
  /** World x/z, metres (on walls the height is folded in, so their face gets detail too). */
  readonly p: N;
  /**
   * p along and across the polygon's own direction: the street grid's axes (surface-nodes.ts ALONG, ACROSS) turned to
   * run with its edges, where they agree on a direction. The axes joints and bonds run on. On a ramp, x runs along the
   * dropped kerb. Neighbouring polygons' axes differ, so what has to run on from one to the next draws by p.
   */
  readonly uv: N;
  /** Metres of uv one pixel spans, along each axis (vec2): the width to box-filter joints and stripes by. */
  readonly pixel: N;
  /** Metres of ground one pixel covers (geometric mean of its sides): the width noise fades by. */
  readonly footprint: N;
  /** The kind's index in GROUND_KINDS (int) and the polygon's random number in [0, 1). */
  readonly kind: N;
  readonly seed: N;
  /**
   * 0 on ordinary ground. On the strips along a kerb's foot (road-level kinds) and along a lawn's edge (lawns): 1 on
   * the line, falling to 0 before the strip passes under the ground it lies on. A look that draws by it must come
   * out as its plain ground at 0.
   */
  readonly edge: N;
  /**
   * How much of `edge` one pixel spans across the strip: at 0.5 what shows of the strip is two pixels wide. What a
   * look draws by `edge` has to soften by this and be gone before it reaches 1.
   */
  readonly edgeStep: N;
  /** The kind's table entries: colour (vec3), far (vec4: roughness, wetRoughness, wetDarken, mottle), lamp, a and b (vec4). */
  readonly colour: N;
  readonly far: N;
  readonly lamp: N;
  readonly a: N;
  readonly b: N;
}

/**
 * What a look writes: property() slots of the material, declared before its branch and read after it. A look writes
 * every slot it uses (the rest keep the far path's values or the defaults) and creates nothing the material reads.
 */
export interface GroundLookSlots {
  readonly albedo: N;    // vec3, base colour, linear
  readonly roughness: N;
  readonly height: N;    // relief in metres, for the bump normal
  readonly bump: N;      // how much of that relief to draw: 0 flat
  readonly lamp: N;      // share of the distant lamp light (× albedo)
  readonly glare: N;     // its wet glare (distantLampLight's sheen)
  readonly pool: N;      // standing water, flat: the mirror's sharp image at road level, less of the sky elsewhere
  // Road level only: the mirror image (ground-material.ts epilogue).
  readonly shine: N;     // how much of the mirror image shows: wetness of mirroring ground (0 dry, 1 water)
  readonly sheen: N;     // how sharp a mirror: 1 standing water, about a half soaked, a little damp
  readonly ripple: N;    // vec2 offset of the image in screen space
}

export interface GroundLook {
  /** The family's name, unique. */
  readonly family: string;
  readonly level: GroundLevel;
  readonly kinds: Readonly<Partial<Record<GroundKind, GroundKindLook>>>;
  /** Up close: writes the slots. Noise and box-filtered patterns only (no derivatives, no texture reads). */
  near(input: GroundLookInput, slots: GroundLookSlots): void;
  /** From afar (footprint over GROUND_FAR.to): a cheaper drawing that `near` tends to. Without it, the shared far path. */
  far?(input: GroundLookInput, slots: GroundLookSlots): void;
}

const isLook = (d: unknown): d is GroundLook => {
  const l = d as Partial<GroundLook> | undefined;
  return typeof l?.family === 'string' && (l.level === 'low' || l.level === 'high') && typeof l.kinds === 'object' && l.kinds !== null
    && typeof l.near === 'function';
};

/**
 * The look files under ground-looks/, found by import.meta.glob; every one must have a default export (a file without one
 * stops the game from starting), and an export that is not shaped like a look is ignored.
 */
let looks: readonly GroundLook[] | undefined;
export function groundLooks(): readonly GroundLook[] {
  if (!looks) {
    const modules = import.meta.glob<GroundLook | undefined>(['./ground-looks/*.ts', '!./ground-looks/*.test.ts', '!./ground-looks/*.d.ts'], { eager: true, import: 'default' });
    looks = Object.values(modules).filter(isLook).sort((x, y) => (x.family < y.family ? -1 : x.family > y.family ? 1 : 0));
  }
  return looks;
}

/** The looks of one level, by family name: their order is the family number the material branches on. */
export function looksAt(level: GroundLevel): readonly GroundLook[] {
  return groundLooks().filter((l) => l.level === level);
}

/** A kind's look and its numbers at the kind's own level, or undefined if no look serves it. */
export function lookOf(kind: GroundKind): { look: GroundLook; entry: GroundKindLook } | undefined {
  for (const look of looksAt(groundKindDef(kind).level)) {
    const entry = look.kinds[kind];
    if (entry) return { look, entry };
  }
  return undefined;
}

/** The per-kind tables a level's material reads, one entry per GROUND_KINDS entry (kinds of the other level get zeros and family −1). */
export interface GroundLookTables {
  family: number[];
  colour: Rgb[];
  far: [number, number, number, number][];
  lamp: number[];
  a: [number, number, number, number][];
  b: [number, number, number, number][];
}

export function groundLookTables(level: GroundLevel): GroundLookTables {
  const at = looksAt(level);
  const t: GroundLookTables = { family: [], colour: [], far: [], lamp: [], a: [], b: [] };
  for (const kind of GROUND_KINDS) {
    const found = groundKindDef(kind).level === level ? lookOf(kind) : undefined;
    const e = found?.entry;
    const p = (i: number): number => e?.params?.[i] ?? 0;
    t.family.push(found ? at.indexOf(found.look) : -1);
    t.colour.push(e ? e.colour : [0, 0, 0]);
    t.far.push(e ? [e.roughness, e.wetRoughness, e.wetDarken, e.mottle] : [1, 1, 1, 0]);
    t.lamp.push(e?.lamp ?? 0);
    t.a.push([p(0), p(1), p(2), p(3)]);
    t.b.push([p(4), p(5), p(6), p(7)]);
  }
  return t;
}
