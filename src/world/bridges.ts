/**
 * Road bridge decks (spec 5.9): the deck's own frame and heights, shared by
 * the world pipeline (tools/) and the game. Plain TypeScript only.
 *
 * Deck frame: s is the distance along the centreline, t the distance to its
 * right (polyline.ts: "right" of (dx, dz) is (−dz, dx)), both in metres.
 */
import type { PackBridge } from './pack-format.ts';
import { offsetPolyline, pointsFromFlat, polylineLength } from './polyline.ts';
import type { XZ } from './ring.ts';

/** Slab depth at the crown of the opening (m). */
export const DECK_THICKNESS = 0.5;
/** How much lower the arched underside is at the abutment faces than at the crown (m). */
export const ARCH_RISE = 0.6;
/** A walker or vehicle steps up onto a surface at most this far above it (m). */
export const STEP_UP = 0.5;

export interface Deck {
  osm: string;
  /** Centreline, metres. */
  centre: XZ[];
  length: number;
  /** Deck edges: metres left / right of the centreline. */
  left: number;
  right: number;
  /** Opening under the deck: [start, end] along the centreline (m), at t = 0. */
  open: [number, number];
  /** tan of the skew: an abutment face is the line s − t·skew = open[i]. */
  skew: number;
  /** Deck top (world y) at the start and the end of the centreline: the ground there. */
  ends: [number, number];
}

/** The deck of a pack bridge, its two ends set on `groundAt`. */
export function deckFromPack(b: PackBridge, groundAt: (x: number, z: number) => number): Deck {
  const centre = pointsFromFlat(b.points);
  const first = centre[0]!;
  const last = centre[centre.length - 1]!;
  return {
    osm: b.osm,
    centre,
    length: polylineLength(centre),
    left: b.left / 10,
    right: b.right / 10,
    open: [b.open[0] / 10, b.open[1] / 10],
    skew: Math.tan((b.skew * Math.PI) / 180),
    ends: [groundAt(first[0], first[1]), groundAt(last[0], last[1])],
  };
}

/** (s, t) of a point: projected onto the nearest centreline segment; past the ends s runs on (negative or beyond the length). */
export function deckFrame(deck: Pick<Deck, 'centre'>, x: number, z: number): { s: number; t: number } {
  const c = deck.centre;
  let best = { d: Infinity, s: 0, t: 0 };
  let start = 0;
  for (let i = 1; i < c.length; i++) {
    const a = c[i - 1]!;
    const b = c[i]!;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len < 1e-9) continue;
    const ux = dx / len;
    const uz = dz / len;
    let u = (x - a[0]) * ux + (z - a[1]) * uz;
    // Only the first and last segments run on past their ends.
    if (i > 1) u = Math.max(0, u);
    if (i < c.length - 1) u = Math.min(len, u);
    const px = a[0] + ux * u;
    const pz = a[1] + uz * u;
    const d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, s: start + u, t: (x - a[0]) * -uz + (z - a[1]) * ux };
    start += len;
  }
  return { s: best.s, t: best.t };
}

/** The point at (s, t); past the ends along the first or last segment. */
export function deckPoint(deck: Deck, s: number, t: number): XZ {
  const c = deck.centre;
  let start = 0;
  for (let i = 1; i < c.length; i++) {
    const a = c[i - 1]!;
    const b = c[i]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-9) continue;
    if (s <= start + len || i === c.length - 1) {
      const ux = (b[0] - a[0]) / len;
      const uz = (b[1] - a[1]) / len;
      const u = s - start;
      return [a[0] + ux * u - uz * t, a[1] + uz * u + ux * t];
    }
    start += len;
  }
  return [c[0]![0], c[0]![1]];
}

/** Unit direction of the centreline at s. */
export function deckDirection(deck: Deck, s: number): XZ {
  const a = deckPoint(deck, s - 0.01, 0);
  const b = deckPoint(deck, s + 0.01, 0);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
}

/** Deck top (world y) at s: straight between the two ends, carried on past them. */
export function deckTopAt(deck: Deck, s: number): number {
  return deck.ends[0] + ((deck.ends[1] - deck.ends[0]) * s) / deck.length;
}

/** True when (x, z) lies on the deck (edges included). */
export function onDeck(deck: Deck, x: number, z: number): boolean {
  const { s, t } = deckFrame(deck, x, z);
  return s >= 0 && s <= deck.length && t >= -deck.left && t <= deck.right;
}

/** The deck's outline, grown by `margin` metres all round; positive (counter-clockwise in x/z) or not, as it falls. */
export function deckOutline(deck: Deck, margin = 0): XZ[] {
  const n = deck.centre.length;
  const first = deck.centre[0]!;
  const second = deck.centre[1]!;
  const last = deck.centre[n - 1]!;
  const before = deck.centre[n - 2]!;
  const ext = (p: XZ, q: XZ): XZ => {
    const len = Math.hypot(p[0] - q[0], p[1] - q[1]);
    return [p[0] + ((p[0] - q[0]) / len) * margin, p[1] + ((p[1] - q[1]) / len) * margin];
  };
  const line = [ext(first, second), ...deck.centre.slice(1, -1), ext(last, before)];
  const right = offsetPolyline(line, deck.right + margin);
  const left = offsetPolyline(line, -(deck.left + margin));
  return [...right, ...left.reverse()];
}

/** Where the opening starts and ends along the line t metres right of the centreline (the faces are skewed). */
export function openingAt(deck: Deck, t: number): [number, number] {
  return [deck.open[0] + t * deck.skew, deck.open[1] + t * deck.skew];
}

/** Underside of the slab at (s, t); over the opening a segmental arch, ARCH_RISE lower at the abutment faces than at the crown. */
export function deckUndersideAt(deck: Deck, s: number, t = 0): number {
  const slab = deckTopAt(deck, s) - DECK_THICKNESS;
  const [o0, o1] = openingAt(deck, t);
  if (s <= o0 || s >= o1) return slab - ARCH_RISE;
  const u = (2 * s - o0 - o1) / (o1 - o0);
  return slab - ARCH_RISE * u * u;
}

/**
 * Pick one surface among the heights stacked at a point. Without fromY, the
 * highest. With it, the highest at or below fromY + STEP_UP, so a walker
 * under a deck stays under it; the lowest when every surface is higher.
 */
export function pickSurface(heights: readonly number[], fromY?: number): number {
  let best = -Infinity;
  let lowest = Infinity;
  for (const h of heights) {
    lowest = Math.min(lowest, h);
    if (fromY === undefined || h <= fromY + STEP_UP) best = Math.max(best, h);
  }
  return best === -Infinity ? lowest : best;
}

/** Deck tops (world y) of every deck over (x, z). */
export function deckTopsAt(decks: readonly Deck[], x: number, z: number): number[] {
  const out: number[] = [];
  for (const d of decks) {
    const { s, t } = deckFrame(d, x, z);
    if (s >= 0 && s <= d.length && t >= -d.left && t <= d.right) out.push(deckTopAt(d, s));
  }
  return out;
}

/**
 * A height field for laying things on decks: within `margin` metres of a deck
 * its top, carried on as a plane (so a terrain-grid triangle that reaches over
 * the deck's edge is still flat on it); elsewhere `ground`.
 */
export function deckSurfaceHeight(decks: readonly Deck[], ground: (x: number, z: number) => number, margin = 6): (x: number, z: number) => number {
  return (x, z) => {
    for (const d of decks) {
      const { s, t } = deckFrame(d, x, z);
      if (s >= -margin && s <= d.length + margin && t >= -d.left - margin && t <= d.right + margin) return deckTopAt(d, s);
    }
    return ground(x, z);
  };
}
