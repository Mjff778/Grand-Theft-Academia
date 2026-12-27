/**
 * Which of the things that profiles and street entries build on the ground are steps people walk up (design doc 5.20.5,
 * 5.22): flat tops, each at most a step above the last, that lead from the ground to a door or higher than one step. A
 * low thing by itself, such as a planter, is neither. The walk graph leads over them; all the rest is solid to it. Plain TypeScript.
 */
import { LOW_FLOOR } from '../world/floors.ts';
import { pointInRing, type XZ } from '../world/ring.ts';
import type { Door, GroundPart } from '../world/street-walk-site.ts';

/** As high as the player steps up (WALKER.step in src/physics/collision-world.ts), in metres. */
const STEP = 0.35;
/** Rings are followed in stretches of this length, looked at this far to either side; a door this near is led to (m). */
const STRETCH = 0.25, ASIDE = 0.06, AT_DOOR = 0.6;

interface Tread { part: GroundPart; top: number; minX: number; minZ: number; maxX: number; maxZ: number }
/** A stretch of a tread's edge, and the points just inside and outside it. */
interface Stretch { a: XZ; b: XZ; sides: readonly [XZ, XZ] }

function* stretches(ring: readonly XZ[]): Generator<Stretch> {
  for (let k = 0; k < ring.length; k++) {
    const p = ring[k]!, q = ring[(k + 1) % ring.length]!, length = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(length / STRETCH);
    const nx = (-(q[1] - p[1]) / length) * ASIDE, nz = ((q[0] - p[0]) / length) * ASIDE;
    const at = (t: number): XZ => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i < n; i++) {
      const [x, z] = at((i + 0.5) / n);
      yield { a: at(i / n), b: at((i + 1) / n), sides: [[x + nx, z + nz], [x - nx, z - nz]] };
    }
  }
}

/**
 * `solid`: the parts nobody walks on, as they came. `drops`: where the others, the steps, end more than a step above
 * or below what is beside them; nobody walks over those either.
 */
export function flights<P extends GroundPart>(parts: readonly P[], doors: readonly Door[]): { solid: P[]; drops: [XZ, XZ][] } {
  const treads: Tread[] = [];
  for (const part of parts) {
    if (part.top === undefined || part.top <= 0 || part.top > LOW_FLOOR) continue;
    const xs = part.ring.map((p) => p[0]), zs = part.ring.map((p) => p[1]);
    treads.push({ part, top: part.top, minX: Math.min(...xs), minZ: Math.min(...zs), maxX: Math.max(...xs), maxZ: Math.max(...zs) });
  }
  const near = (t: Tread, [x, z]: XZ, by: number): boolean => x >= t.minX - by && x <= t.maxX + by && z >= t.minZ - by && z <= t.maxZ + by;
  /** The highest tread at a point: what one stands on there; null on the ground. */
  const on = (p: XZ, among: readonly Tread[]): Tread | null => {
    let best: Tread | null = null;
    for (const t of among) if ((!best || t.top > best.top) && near(t, p, 0) && pointInRing(p, t.part.ring)) best = t;
    return best;
  };

  // Which one steps onto from which, null for the ground.
  const steps = new Map<Tread | null, Set<Tread | null>>();
  const join = (a: Tread | null, b: Tread | null): void => { steps.set(a, (steps.get(a) ?? new Set()).add(b)); };
  for (const t of treads) {
    const beside = treads.filter((o) => o.minX <= t.maxX + ASIDE && o.maxX >= t.minX - ASIDE && o.minZ <= t.maxZ + ASIDE && o.maxZ >= t.minZ - ASIDE);
    for (const { sides } of stretches(t.part.ring)) {
      const [a, b] = [on(sides[0], beside), on(sides[1], beside)];
      if (a === b || Math.abs((a?.top ?? 0) - (b?.top ?? 0)) > STEP + 1e-6) continue;
      join(a, b);
      join(b, a);
    }
  }
  const reached = (from: Iterable<Tread>, through: (t: Tread) => boolean): Set<Tread> => {
    const seen = new Set<Tread>(from), open = [...seen];
    for (let t = open.pop(); t; t = open.pop()) {
      for (const next of steps.get(t) ?? []) {
        if (next === null || seen.has(next) || !through(next)) continue;
        seen.add(next);
        open.push(next);
      }
    }
    return seen;
  };
  const up = reached([...(steps.get(null) ?? [])].filter((t) => t !== null), () => true);
  const atDoors = [...up].filter((t) => doors.some((d) => {
    if (!near(t, [d.x, d.z], AT_DOOR)) return false;
    // A step out of the door, or two.
    return [0.1, AT_DOOR / 2, AT_DOOR].some((out) => pointInRing([d.x - Math.sin(d.yaw) * out, d.z - Math.cos(d.yaw) * out], t.part.ring));
  }));
  const list = [...reached([...atDoors, ...[...up].filter((t) => t.top > STEP)], (t) => up.has(t))];

  const kept = new Set<GroundPart>(list.map((t) => t.part)), drops: [XZ, XZ][] = [];
  for (const t of list) {
    for (const { a, b, sides } of stretches(t.part.ring)) {
      const [p, q] = [on(sides[0], list), on(sides[1], list)];
      if (Math.abs((p?.top ?? 0) - (q?.top ?? 0)) > STEP + 1e-6) drops.push([a, b]);
    }
  }
  return { solid: parts.filter((p) => !kept.has(p)), drops };
}
