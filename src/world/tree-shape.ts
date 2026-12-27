/**
 * Grows a tree's shape from a species' numbers (design doc 5.21): a trunk, limbs to clumps of leaves, and the leaves,
 * each a small solid polygon. Solid leaves, not cards with holes: a surface that may discard pixels is shaded under
 * everything that covers it on Apple GPUs, and a crown overhead is many layers deep.
 *
 * One shape serves every tree of its species and every distance. Its crown is stored in a unit frame the vertex shader
 * (tree-material.ts) stretches to each tree's own radius, height and lowest leaves; leaves and wood keep their
 * thickness in metres. Every piece has a rank from 0 to 1, drawn at random over the whole crown, and the triangles are
 * sorted by it: the first share of them is the whole tree with fewer leaves, which drawn larger cover as much.
 * Plain TypeScript: no three.js. Deterministic.
 */

/** What a vertex belongs to, in the `info` attribute's second value. */
export const PART = { leaf: 0, wood: 1, litter: 2, mass: 3 } as const;
/** How many of a crown's clumps get a solid mass inside, seen from afar behind the thinned leaves (the largest first). */
export const MASS_CLUMPS = 14;
/** The masses' ranks: MASS_RANK for the largest, a hair more for each next one; levels take as many as they need (`levelIndex`). */
export const MASS_RANK = -0.5;
/** The step between one mass's rank and the next one's, so a shader can tell which mass a vertex is of. */
export const MASS_STEP = 1e-4;
const isMassRank = (r: number): boolean => r >= MASS_RANK && r < MASS_RANK + MASS_STEP * (MASS_CLUMPS + 1);

export interface SpeciesShape {
  seed: number;
  /** The crown's half width, 0 to 1, at a height from 0 (its lowest leaves) to 1 (its top). */
  envelope(y: number): number;
  /** How many clumps the leaves gather in, and a clump's radius as a share of the crown's. */
  clumps: number; clumpSize: number;
  /** Leaves on the tree at full detail. */
  leaves: number;
  /** A leaf's length and width, metres (each stands for a small spray of real ones), and its outline: half of it, points [along 0…1, out 0…1] from stalk to tip. */
  leaf: { length: number; width: number; half: readonly (readonly [number, number])[]; /** How far it hangs: 0 stands out from the twig, 1 straight down. */ droop: number };
  /** Limbs off the trunk; how far up the crown the trunk runs on as a leader (0…1). */
  limbs: number; leader: number;
  /** Whorls of near-level boughs on a straight trunk (spruce) in place of limbs and clumps. */
  whorled?: boolean;
  /** Leaves lying on the ground round the trunk. */
  litter: number;
}

export interface TreeShape {
  /** Leaves and limbs: the crown's frame (x, z in crown radii, y from 0 at the lowest leaves to 1 at the top; the trunk below them runs from y −1 at the ground). Litter: x, z in litter radii. */
  anchor: Float32Array;
  /** From the anchor to the vertex, metres (wood: in trunk radii). */
  offset: Float32Array;
  normal: Float32Array;
  /** rank, part (PART), a random number 0…1 per leaf, how open to the sky it is (0 deep inside … 1 outermost). */
  info: Float32Array;
  /** Triangles in the order of their rank, and the rank of each. */
  index: Uint32Array;
  triangleRank: Float32Array;
}

type V3 = readonly [number, number, number];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => scale(a, 1 / (Math.hypot(...a) || 1));

/** Random numbers 0…1 from a seed (mulberry32). */
export function randomFrom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Ranks of the wood: the trunk is always drawn, limbs and then branches thin out to nothing with distance. */
export const WOOD_RANK = { /** A trunk of few sides, for the far level and the shadows only. */ farTrunk: -1, trunk: 0, limb: 0.1, branch: 0.45 } as const;
/**
 * Leaves of a rank up to `single` are one triangle, up to `plain` two: they are the ones drawn far off and in the
 * shadow map, where no outline shows, and close by they are lost among the rest, which have their species' outline.
 */
export const LEAF_DETAIL = { single: 0.1, plain: 0.4 } as const;
const PLAIN_HALF = [[0.42, 0.95]] as const;
/** The crown is taller than wide in metres as often as not; unit-frame directions are judged as if this much so. */
const TALL = 1.25;

class Builder {
  readonly anchor: number[] = [];
  readonly offset: number[] = [];
  readonly normal: number[] = [];
  readonly info: number[] = [];
  readonly triangles: { rank: number; a: number; b: number; c: number }[] = [];

  vertex(anchor: V3, offset: V3, normal: V3, rank: number, part: number, random: number, open: number): number {
    this.anchor.push(...anchor);
    this.offset.push(...offset);
    this.normal.push(...normal);
    this.info.push(rank, part, random, open);
    return this.info.length / 4 - 1;
  }

  triangle(rank: number, a: number, b: number, c: number): void {
    this.triangles.push({ rank, a, b, c });
  }

  build(): TreeShape {
    const sorted = this.triangles.map((t, i) => ({ t, i })).sort((p, q) => p.t.rank - q.t.rank || p.i - q.i).map((p) => p.t);
    return {
      anchor: Float32Array.from(this.anchor), offset: Float32Array.from(this.offset), normal: Float32Array.from(this.normal), info: Float32Array.from(this.info),
      index: Uint32Array.from(sorted.flatMap((t) => [t.a, t.b, t.c])), triangleRank: Float32Array.from(sorted, (t) => t.rank),
    };
  }
}

/** A tube along `path` (unit frame), its radius at each point in trunk radii. */
function tube(b: Builder, path: readonly V3[], radii: readonly number[], sides: number, rank: number, random: number): void {
  const rings: number[][] = [];
  let side: V3 = [1, 0, 0];
  path.forEach((p, i) => {
    const along = unit(sub(path[Math.min(i + 1, path.length - 1)]!, path[Math.max(i - 1, 0)]!));
    // The last ring's side vector, squared to this direction: no twist between rings.
    side = unit(sub(side, scale(along, dot(side, along))));
    if (!Number.isFinite(side[0]) || Math.hypot(...side) < 0.5) side = unit(cross(along, [0, 0, 1]));
    const other = cross(along, side);
    rings.push(Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      const n = add(scale(side, Math.cos(a)), other, Math.sin(a));
      return b.vertex(p, scale(n, radii[i]!), n, rank, PART.wood, random, 0.35);
    }));
  });
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let k = 0; k < sides; k++) {
      const p = rings[i]![k]!, q = rings[i]![(k + 1) % sides]!, r = rings[i + 1]![k]!, s = rings[i + 1]![(k + 1) % sides]!;
      b.triangle(rank, p, q, r);
      b.triangle(rank, q, s, r);
    }
  }
}

/** One leaf: both halves of the outline, folded a little along its rib, from `at` along `along`, facing about `face`. */
function leaf(b: Builder, shape: SpeciesShape, at: V3, along: V3, face: V3, normal: V3, rank: number, random: number, open: number, size: number): void {
  const { length, width } = shape.leaf;
  const half = rank <= LEAF_DETAIL.plain ? PLAIN_HALF : shape.leaf.half;
  const out = unit(cross(along, face));
  const up = cross(out, along);
  const middle = length * size * 0.5;
  const point = (t: number, w: number): V3 => {
    // The blade bends down towards its tip, and its halves fold up from the rib.
    const l = t * length * size - middle, o = w * width * size * 0.5;
    return add(add(scale(along, l), out, o), up, Math.abs(o) * 0.35 - t * t * length * size * 0.22);
  };
  if (rank <= LEAF_DETAIL.single) {
    // As much area as the others: a triangle from a broad base to the tip.
    const [p, q, r] = [point(0.12, 1), point(0.12, -1), point(1.05, 0)].map((v) => b.vertex(at, v, normal, rank, PART.leaf, random, open)) as [number, number, number];
    b.triangle(rank, p, q, r);
    return;
  }
  const stalk = b.vertex(at, point(0, 0), normal, rank, PART.leaf, random, open);
  const tip = b.vertex(at, point(1, 0), normal, rank, PART.leaf, random, open);
  for (const s of [1, -1]) {
    const tilted = unit(add(normal, out, s * 0.35));
    const rim = half.map(([t, w]) => b.vertex(at, point(t, w * s), tilted, rank, PART.leaf, random, open));
    let last = stalk;
    for (const v of rim) {
      if (last !== stalk) b.triangle(rank, stalk, last, v);
      last = v;
    }
    b.triangle(rank, stalk, last, tip);
  }
}

/** Points spread over the crown: each the farthest of a few random ones from those already there. */
function clumpCentres(shape: SpeciesShape, random: () => number): V3[] {
  const out: V3[] = [];
  const inset = shape.clumpSize * 0.75;
  const candidate = (): V3 => {
    for (;;) {
      const y = inset * 0.55 + random() * (1 - inset * 1.1);
      const reach = Math.max(0, shape.envelope(y) - inset);
      // More of them towards the outside, where the light is.
      const r = reach * Math.sqrt(0.12 + 0.88 * random()), a = random() * Math.PI * 2;
      // Wide levels of the crown hold more clumps than narrow ones.
      if (random() < 0.15 + shape.envelope(y) ** 2) return [r * Math.cos(a), y, r * Math.sin(a)];
    }
  };
  while (out.length < shape.clumps) {
    let best = candidate(), far = -1;
    for (let k = 0; k < 9; k++) {
      const c = k === 0 ? best : candidate();
      const d = Math.min(9, ...out.map((o) => Math.hypot(o[0] - c[0], (o[1] - c[1]) * 2 * TALL, o[2] - c[2])));
      if (d > far) [best, far] = [c, d];
    }
    out.push(best);
  }
  return out;
}

/** A curve from `a` to `b` that leaves along `lead` (unit frame), in `n` steps, with a little wander. */
function bough(a: V3, b: V3, lead: V3, n: number, wander: number, random: () => number): V3[] {
  const reach = Math.hypot(...sub(b, a));
  const mid = add(add(a, scale(sub(b, a), 0.5)), lead, reach * 0.22);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, s = 1 - t;
    const p = add(add(scale(a, s * s), mid, 2 * s * t), b, t * t);
    const w = i === 0 || i === n ? 0 : wander * reach;
    return [p[0] + (random() - 0.5) * w, p[1] + (random() - 0.5) * w * 0.5, p[2] + (random() - 0.5) * w] as const;
  });
}

const nearestOn = (path: readonly V3[], p: V3): { i: number; d: number } => {
  let best = { i: 0, d: Infinity };
  path.forEach((q, i) => {
    const d = Math.hypot(p[0] - q[0], (p[1] - q[1]) * 2, p[2] - q[2]);
    if (i > 0 && d < best.d) best = { i, d };
  });
  return best;
};

function litter(b: Builder, shape: SpeciesShape, random: () => number): void {
  for (let i = 0; i < shape.litter; i++) {
    const r = Math.sqrt(random()) , a = random() * Math.PI * 2, t = random() * Math.PI * 2;
    const rank = 0.12 + 0.88 * random(), tone = random();
    const at: V3 = [r * Math.cos(a), 0, r * Math.sin(a)];
    const along: V3 = [Math.cos(t), 0, Math.sin(t)], out: V3 = [-Math.sin(t), 0, Math.cos(t)];
    // Fallen leaves lie one by one, smaller than the sprays on the twigs.
    const l = 0.075 + 0.05 * random(), w = l * 0.36, lift = 0.012 + random() * 0.012;
    const v = ([[-1, 0], [0, 1], [1, 0], [0, -1]] as const).map(([p, q]) => {
      const flat = add(scale(along, p * l), out, q * w);
      return b.vertex(at, [flat[0], lift + (q === 0 ? 0 : 0.008), flat[2]], [0, 1, 0], rank, PART.litter, tone, 1);
    }) as [number, number, number, number];
    b.triangle(rank, v[0], v[1], v[2]);
    b.triangle(rank, v[0], v[2], v[3]);
  }
}

/**
 * A solid lump inside each of the largest clumps: twenty-sided balls, flattened as the clumps are, their normals
 * turned mostly up, so they are lit as the crown's mass and do not show as balls. The vertex sits on
 * the ball (anchor) and `offset` points from it back to the middle, in the crown's unit frame: the shader moves it in
 * towards the middle near the eye, where the leaves alone fill the crown.
 */
function masses(b: Builder, centres: readonly V3[], sizes: readonly number[]): void {
  const t = (1 + Math.sqrt(5)) / 2;
  const corners: V3[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => unit(v as unknown as V3));
  const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const order = sizes.map((s, i) => ({ s, i })).sort((p, q) => q.s - p.s).slice(0, MASS_CLUMPS);
  order.forEach(({ s: size, i }, k) => {
    const c = centres[i]!, r = size * 0.55, rank = MASS_RANK + k * MASS_STEP;
    const ids = corners.map((n) => {
      const at: V3 = [c[0] + n[0] * r, c[1] + (n[1] * r * 0.62) / TALL, c[2] + n[2] * r];
      return b.vertex(at, sub(c, at), unit([n[0] * 0.35, 1, n[2] * 0.35]), rank, PART.mass, (i * 0.618) % 1, Math.max(0, Math.min(1, 0.4 + 0.5 * n[1])));
    });
    for (const [p, q, w] of faces) b.triangle(rank, ids[p!]!, ids[q!]!, ids[w!]!);
  });
}

function growSpruce(b: Builder, shape: SpeciesShape, random: () => number): void {
  const tiers = shape.clumps, boughs = shape.limbs;
  const each = Math.max(3, Math.round(shape.leaves / (tiers * boughs)));
  for (let t = 0; t < tiers; t++) {
    const y = 0.02 + (t / tiers) ** 0.92 * 0.95;
    const reach = shape.envelope(y);
    for (let k = 0; k < boughs; k++) {
      const a = ((k + (t % 2) * 0.5) / boughs) * Math.PI * 2 + (random() - 0.5) * 0.5;
      const r = reach * (0.82 + 0.3 * random()), out: V3 = [Math.cos(a), 0, Math.sin(a)], across: V3 = [-out[2], 0, out[0]];
      const tipY = y - 0.035 - 0.02 * random();
      if (t < tiers * 0.7) tube(b, [[0, y, 0], [out[0] * r * 0.8, (y + tipY) / 2, out[2] * r * 0.8]], [0.16, 0.04], 3, WOOD_RANK.branch, 0.5);
      for (let i = 0; i < each; i++) {
        const s = Math.sqrt((i + random()) / each), spread = (1 - s * 0.75) * reach * 0.34 * (random() * 2 - 1);
        const at: V3 = [out[0] * r * s + across[0] * spread, y + (tipY - y) * s * s + (random() - 0.5) * 0.012, out[2] * r * s + across[2] * spread];
        const along = unit([out[0] + across[0] * spread * 3.5 / Math.max(reach, 0.1), -0.28 - 0.3 * random(), out[2] + across[2] * spread * 3.5 / Math.max(reach, 0.1)]);
        const normal = unit([out[0] * 0.75, 0.8, out[2] * 0.75]);
        leaf(b, shape, at, along, unit([random() - 0.5, 2, random() - 0.5]), normal, random(), random(), 0.25 + 0.75 * s, 0.75 + 0.5 * random());
      }
    }
  }
  // Solid cones inside the boughs, for afar.
  const tiersOfMass = [0.08, 0.3, 0.52, 0.72];
  masses(b, tiersOfMass.map((y): V3 => [0, y + 0.08, 0]), tiersOfMass.map((y) => shape.envelope(y + 0.08) * 0.85));
  // The leading shoot.
  for (let i = 0; i < 10; i++) {
    const a = random() * Math.PI * 2;
    leaf(b, shape, [0, 0.93 + 0.06 * random(), 0], unit([Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35]), [Math.cos(a), 0, Math.sin(a)], unit([Math.cos(a), 0.6, Math.sin(a)]), 0.3 * random(), random(), 1, 0.7);
  }
  tube(b, [[0, -1.02, 0], [0, -0.5, 0], [0, 0, 0], [0, 0.5, 0], [0, 0.95, 0]], [1.35, 1, 0.85, 0.45, 0.06], 7, WOOD_RANK.trunk, 0.5);
  tube(b, [[0, -1.02, 0], [0, 0.4, 0]], [1.15, 0.6], 4, WOOD_RANK.farTrunk, 0.5);
}

function growBroadleaf(b: Builder, shape: SpeciesShape, random: () => number): void {
  // The trunk, wandering a little, flared at its foot, running on into the crown as a leader.
  const wander = (): number => (random() - 0.5) * 0.06;
  const trunk: V3[] = [[0, -1.02, 0], [0, -0.94, 0], [wander() * 0.3, -0.75, wander() * 0.3], [wander() * 0.5, -0.4, wander() * 0.5], [wander(), 0, wander()]];
  const radii = [1.75, 1.22, 1, 0.9, 0.82];
  const above = 4;
  for (let i = 1; i <= above; i++) {
    const t = i / above;
    trunk.push([wander() * 1.6, shape.leader * t, wander() * 1.6]);
    radii.push(0.82 * (1 - t) ** 0.8 + 0.1);
  }
  tube(b, trunk, radii, 9, WOOD_RANK.trunk, 0.5);
  tube(b, [[0, -1.02, 0], trunk[4]!, trunk[6]!], [1.2, 0.85, 0.5], 4, WOOD_RANK.farTrunk, 0.5);

  const clumps = clumpCentres(shape, random);
  const limbs: V3[][] = [];
  // Limbs go to clumps well apart, the lower ones from lower on the trunk.
  const ends = clumps.slice(0, shape.limbs).sort((p, q) => p[1] - q[1]);
  ends.forEach((end, i) => {
    const from: V3 = [0, -0.06 + (shape.leader * 0.75) * (i / Math.max(1, ends.length - 1)) * Math.min(1, end[1] + 0.2), 0];
    const path = bough(from, end, [0, 0.55, 0], 4, 0.07, random);
    limbs.push(path);
    const r = 0.46 - 0.2 * (i / ends.length);
    tube(b, path, [r, r * 0.8, r * 0.6, r * 0.4, r * 0.18], 5, WOOD_RANK.limb, 0.5);
  });
  for (const c of clumps.slice(shape.limbs)) {
    let best = { path: trunk, i: trunk.length - 2, d: Math.hypot(c[0], (c[1] - shape.leader) * 2, c[2]) * 1.4 };
    for (const path of limbs) {
      const near = nearestOn(path, c);
      if (near.d < best.d) best = { path, ...near };
    }
    const from = best.path[best.i]!;
    tube(b, bough(from, c, unit(sub(c, best.path[best.i - 1] ?? from)), 2, 0.08, random), [0.17, 0.1, 0.03], 3, WOOD_RANK.branch, 0.5);
  }

  const sizes = clumps.map(() => shape.clumpSize * (0.75 + 0.5 * random()));
  masses(b, clumps, sizes);
  const total = sizes.reduce((s, v) => s + v * v, 0);
  clumps.forEach((c, k) => {
    const n = Math.round((shape.leaves * sizes[k]! ** 2) / total), size = sizes[k]!;
    const outward = unit([c[0], (c[1] - 0.42) * TALL, c[2]]);
    for (let i = 0; i < n; i++) {
      let dir: V3;
      do dir = [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1]; while (Math.hypot(...dir) > 1 || Math.hypot(...dir) < 0.1);
      dir = unit(dir);
      // The inward side of a clump is mostly bare twig.
      if (dot(dir, outward) < -0.35 && random() < 0.6) dir = scale(dir, -1);
      const r = size * (0.45 + 0.6 * Math.sqrt(random()));
      // A clump is flatter than wide, as twigs reach for the light.
      const at: V3 = [c[0] + dir[0] * r, Math.max(-0.05, c[1] + (dir[1] * r * 0.62) / TALL), c[2] + dir[2] * r];
      const reach = Math.hypot(at[0], at[2]) / Math.max(0.15, shape.envelope(Math.min(1, Math.max(0, at[1]))));
      const open = Math.min(1, Math.max(0, 0.15 + 0.55 * Math.min(1, reach) ** 2 + 0.25 * at[1] + 0.2 * dir[1]));
      const crown = unit([at[0], (at[1] - 0.4) * TALL, at[2]]);
      const normal = unit(add(add(scale(crown, 0.75), dir, 0.75), [0, 0.35, 0]));
      const spin = random() * Math.PI * 2;
      const away = unit([dir[0] + Math.cos(spin) * 0.9, (dir[1] + (random() - 0.5) * 0.8) * (1 - shape.leaf.droop) - shape.leaf.droop * 1.4, dir[2] + Math.sin(spin) * 0.9]);
      const face = unit(add(normal, [random() - 0.5, random() * 0.6, random() - 0.5], 1.1));
      leaf(b, shape, at, away, face, normal, random(), random(), open, 0.7 + 0.6 * random());
    }
  });
}

/** Grows the species' shape; the same numbers grow the same tree. */
export function growTree(shape: SpeciesShape): TreeShape {
  const b = new Builder(), random = randomFrom(shape.seed);
  if (shape.whorled) growSpruce(b, shape, random);
  else growBroadleaf(b, shape, random);
  litter(b, shape, random);
  return b.build();
}

/** The triangles a level of detail draws: those of a rank up to `rank`, with the full trunk or (`far`) the simple one, and the first `masses` masses. */
export function levelIndex(shape: TreeShape, rank: number, far: boolean, masses = 0): Uint32Array {
  const out: number[] = [];
  shape.triangleRank.forEach((r, t) => {
    if (r > rank) return;
    if (isMassRank(r) ? r >= MASS_RANK + (masses - 0.5) * MASS_STEP : far ? r === WOOD_RANK.trunk : r === WOOD_RANK.farTrunk) return;
    out.push(shape.index[t * 3]!, shape.index[t * 3 + 1]!, shape.index[t * 3 + 2]!);
  });
  return Uint32Array.from(out);
}
