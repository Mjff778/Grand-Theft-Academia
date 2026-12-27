import { Color, Group, Mesh, MeshStandardMaterial } from 'three';
import { DECK_THICKNESS, deckPoint, deckTopAt, deckUndersideAt, openingAt, type Deck } from './bridges.ts';
import { TriangleSink } from './raised-areas.ts';
import { STRUCTURE_ROUGHNESS } from './surface-material.ts';

/**
 * Road bridges (spec 5.9) as flat-shaded, vertex-coloured triangles: deck
 * slab, arched underside over the opening, fascias, abutments down into the
 * ground with mural walls facing the opening, a balustrade along each edge and
 * square posts at the ends and over the abutment faces.
 */

const CONCRETE = new Color('#b3ada2');
const CONCRETE_UNDER = new Color('#a29d94');
/** The underside faces only the hemisphere light's dark green ground colour; this glow keeps it reading as shaded grey concrete. */
const UNDERSIDE_GLOW = '#3c3b38';
const ASPHALT = new Color('#55575c');
/** Muted mural colours for the abutment walls. */
export const MURAL_COLOURS = ['#c46a45', '#d9b24f', '#4f86a8', '#6e9f68', '#8a63a0', '#d48aa0', '#3e6e8c'] as const;
const MURALS = MURAL_COLOURS.map((c) => new Color(c));

/** Abutment sides and walls reach this far into the ground (m). */
const SINK = 0.5;
/** Steps (m) along the deck for faces that follow the ground. */
const GROUND_STEP = 2;
/** Arch segments across the opening. */
const ARCH_STEPS = 16;
const MURAL_COLUMN = 1.6;
/** Balustrade: base, rail and baluster heights above the deck, metres. */
const BASE_TOP = 0.3;
const RAIL_BOTTOM = 0.95;
const RAIL_TOP = 1.1;
const POST_TOP = 1.3;
const BALUSTER_SPACING = 0.4;
const POST_SPACING = 8;

type V3 = [number, number, number];

/** Deterministic hash of an index to [0, 1). */
function hash(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

function quad(sink: TriangleSink, a: V3, b: V3, c: V3, d: V3, colour: Color, facing: readonly [number, number, number]): void {
  sink.add(a, b, c, colour, facing);
  sink.add(a, c, d, colour, facing);
}

const at = (deck: Deck, s: number, t: number, y: number): V3 => {
  const [x, z] = deckPoint(deck, s, t);
  return [x, y, z];
};

/** Outward normal of the deck's right side at s (the left side is its negative). */
function rightOf(deck: Deck, s: number): [number, number, number] {
  const a = deckPoint(deck, s, 0);
  const b = deckPoint(deck, s, 1);
  return [b[0] - a[0], 0, b[1] - a[1]];
}
function forwardOf(deck: Deck, s: number): [number, number, number] {
  const a = deckPoint(deck, s, 0);
  const b = deckPoint(deck, s + 1, 0);
  return [b[0] - a[0], 0, b[1] - a[1]];
}
const neg = (v: readonly [number, number, number]): [number, number, number] => [-v[0], -v[1], -v[2]];

/**
 * A box riding on the deck: s0..s1 along it, t0..t1 across, y0..y1 above the
 * deck top (the deck's slope carries it). Bottom face left out.
 */
function deckBox(sink: TriangleSink, deck: Deck, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: Color): void {
  const p = (s: number, t: number, y: number) => at(deck, s, t, deckTopAt(deck, s) + y);
  const r = rightOf(deck, s0);
  const f = forwardOf(deck, s0);
  quad(sink, p(s0, t0, y1), p(s1, t0, y1), p(s1, t1, y1), p(s0, t1, y1), colour, [0, 1, 0]);
  quad(sink, p(s0, t0, y0), p(s1, t0, y0), p(s1, t0, y1), p(s0, t0, y1), colour, neg(r));
  quad(sink, p(s0, t1, y0), p(s1, t1, y0), p(s1, t1, y1), p(s0, t1, y1), colour, r);
  quad(sink, p(s0, t0, y0), p(s0, t1, y0), p(s0, t1, y1), p(s0, t0, y1), colour, neg(f));
  quad(sink, p(s1, t0, y0), p(s1, t1, y0), p(s1, t1, y1), p(s1, t0, y1), colour, f);
}

/** Stations along the line t metres right of the centreline: the ends, the abutment faces, the arch steps and ground steps. */
function stations(deck: Deck, t: number): { s: number; open: boolean }[] {
  const [o0, o1] = openingAt(deck, t);
  const out: { s: number; open: boolean }[] = [];
  const run = (a: number, b: number) => {
    const n = Math.max(1, Math.ceil((b - a) / GROUND_STEP));
    for (let k = 0; k <= n; k++) out.push({ s: a + ((b - a) * k) / n, open: false });
  };
  run(0, o0);
  for (let k = 0; k <= ARCH_STEPS; k++) out.push({ s: o0 + ((o1 - o0) * k) / ARCH_STEPS, open: true });
  run(o1, deck.length);
  return out;
}

/** One bridge into `sink`, its arched underside into `under`. `groundAt`: the rendered terrain. */
export function addBridge(sink: TriangleSink, deck: Deck, groundAt: (x: number, z: number) => number, under: TriangleSink = sink): void {
  const L = deck.length;
  const tl = -deck.left;
  const tr = deck.right;
  const top = (s: number) => deckTopAt(deck, s);

  // Deck top.
  quad(sink, at(deck, 0, tl, top(0)), at(deck, L, tl, top(L)), at(deck, L, tr, top(L)), at(deck, 0, tr, top(0)), ASPHALT, [0, 1, 0]);

  // Arched underside over the opening.
  for (let k = 0; k < ARCH_STEPS; k++) {
    const [l0, l1] = openingAt(deck, tl);
    const [r0, r1] = openingAt(deck, tr);
    const la = l0 + ((l1 - l0) * k) / ARCH_STEPS, lb = l0 + ((l1 - l0) * (k + 1)) / ARCH_STEPS;
    const ra = r0 + ((r1 - r0) * k) / ARCH_STEPS, rb = r0 + ((r1 - r0) * (k + 1)) / ARCH_STEPS;
    quad(under,
      at(deck, la, tl, deckUndersideAt(deck, la, tl)), at(deck, lb, tl, deckUndersideAt(deck, lb, tl)),
      at(deck, rb, tr, deckUndersideAt(deck, rb, tr)), at(deck, ra, tr, deckUndersideAt(deck, ra, tr)),
      CONCRETE_UNDER, [0, -1, 0]);
  }

  // Fascias and abutment sides, both edges: down to the arch over the opening, into the ground elsewhere.
  for (const t of [tl, tr]) {
    const out = t > 0 ? rightOf(deck, 0) : neg(rightOf(deck, 0));
    const st = stations(deck, t);
    for (let k = 1; k < st.length; k++) {
      const a = st[k - 1]!;
      const b = st[k]!;
      if (b.s - a.s < 1e-6) continue;
      const open = a.open && b.open;
      const bottom = (s: number) => {
        if (open) return deckUndersideAt(deck, s, t);
        const [x, z] = deckPoint(deck, s, t);
        return Math.min(groundAt(x, z), top(s) - DECK_THICKNESS) - SINK;
      };
      quad(sink, at(deck, a.s, t, bottom(a.s)), at(deck, b.s, t, bottom(b.s)), at(deck, b.s, t, top(b.s)), at(deck, a.s, t, top(a.s)), CONCRETE, out);
    }
  }

  // Abutment walls facing the opening, painted in mural columns under a concrete band.
  const fwd = forwardOf(deck, 0);
  for (const [side, facing] of [[0, fwd], [1, neg(fwd)]] as const) {
    const n = Math.max(1, Math.round((tr - tl) / MURAL_COLUMN));
    for (let k = 0; k < n; k++) {
      const ta = tl + ((tr - tl) * k) / n;
      const tb = tl + ((tr - tl) * (k + 1)) / n;
      const sa = openingAt(deck, ta)[side];
      const sb = openingAt(deck, tb)[side];
      const ya = deckUndersideAt(deck, sa, ta);
      const yb = deckUndersideAt(deck, sb, tb);
      const ga = groundAt(...deckPoint(deck, sa, ta)) - SINK;
      const gb = groundAt(...deckPoint(deck, sb, tb)) - SINK;
      const band = 0.45;
      const colour = MURALS[Math.floor(hash(side * 1000 + k) * MURALS.length)]!;
      quad(sink, at(deck, sa, ta, ga), at(deck, sb, tb, gb), at(deck, sb, tb, yb - band), at(deck, sa, ta, ya - band), colour, facing);
      quad(sink, at(deck, sa, ta, ya - band), at(deck, sb, tb, yb - band), at(deck, sb, tb, yb), at(deck, sa, ta, ya), CONCRETE, facing);
    }
  }

  // Balustrades and posts, set in from each edge.
  for (const edge of [tl, tr]) {
    const tc = edge < 0 ? edge + 0.3 : edge - 0.3; // posts flush with the deck edge
    const posts = [0.3, L - 0.3, ...openingAt(deck, tc)];
    posts.sort((a, b) => a - b);
    const all: number[] = [];
    for (let k = 0; k < posts.length; k++) {
      all.push(posts[k]!);
      const next = posts[k + 1];
      if (next === undefined) break;
      const n = Math.floor((next - posts[k]!) / POST_SPACING);
      for (let m = 1; m <= n; m++) all.push(posts[k]! + ((next - posts[k]!) * m) / (n + 1));
    }
    deckBox(sink, deck, 0, L, tc - 0.2, tc + 0.2, 0, BASE_TOP, CONCRETE);
    deckBox(sink, deck, 0, L, tc - 0.14, tc + 0.14, RAIL_BOTTOM, RAIL_TOP, CONCRETE);
    for (const s of all) deckBox(sink, deck, s - 0.3, s + 0.3, tc - 0.3, tc + 0.3, 0, POST_TOP, CONCRETE);
    for (let s = 0.3 + BALUSTER_SPACING; s < L - 0.3; s += BALUSTER_SPACING) {
      if (all.some((p) => Math.abs(p - s) < 0.4)) continue;
      deckBox(sink, deck, s - 0.06, s + 0.06, tc - 0.06, tc + 0.06, BASE_TOP, RAIL_BOTTOM, CONCRETE);
    }
  }
}

/** All bridges: a group named "bridges" with the structure and the undersides. */
export function createBridges(decks: readonly Deck[], groundAt: (x: number, z: number) => number): Group {
  const sink = new TriangleSink();
  const under = new TriangleSink();
  for (const deck of decks) addBridge(sink, deck, groundAt, under);
  const group = new Group();
  group.name = 'bridges';
  group.add(new Mesh(sink.geometry(), new MeshStandardMaterial({ vertexColors: true, roughness: STRUCTURE_ROUGHNESS, metalness: 0 })));
  group.add(new Mesh(under.geometry(), new MeshStandardMaterial({ vertexColors: true, emissive: UNDERSIDE_GLOW, roughness: STRUCTURE_ROUGHNESS, metalness: 0 })));
  return group;
}
