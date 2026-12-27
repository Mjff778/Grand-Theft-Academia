import { Color, Group, MeshStandardMaterial, type Material } from 'three';
import type { GroundIndex } from './ground-index.ts';
import { groundKindDef } from './ground-kinds.ts';
import type { MarkingKind, PackMarking } from './pack-format.ts';
import { dashPolyline, offsetPolyline, pointsFromFlat } from './polyline.ts';
import { TriangleSink } from './raised-areas.ts';
import type { XZ } from './ring.ts';
import type { TerrainSurface } from './terrain-surface.ts';
import { tiledMeshes, type DistanceCuller } from './tiles.ts';
import { ROAD_MARKING_ROUGHNESS } from './surface-material.ts';

/** One painted stripe: offset right of the marking's line, width, dash and gap in metres (gap 0 = solid). */
export interface Stripe { offset: number; width: number; dash: number; gap: number; colour: string }

const WHITE = '#e9e7df';
const YELLOW = '#e2b83a';
const RAIL = '#8f9195';

/**
 * How each kind is painted. `span` is the marking's own width (crossings,
 * stop bars). Zebra bars are 0.5 m wide with 0.6 m between them, spanning the
 * crosswalk; centre lines are double yellow; rails sit 1.495 m apart
 * (the streetcar gauge).
 */
export function stripesFor(kind: MarkingKind, span: number): Stripe[] {
  switch (kind) {
    case 'centre': return [-0.12, 0.12].map((offset) => ({ offset, width: 0.12, dash: 1, gap: 0, colour: YELLOW }));
    case 'lane': return [{ offset: 0, width: 0.12, dash: 3, gap: 6, colour: WHITE }];
    case 'edge': return [{ offset: 0, width: 0.15, dash: 1, gap: 0, colour: WHITE }];
    case 'crossing': return [{ offset: 0, width: span || 3, dash: 0.5, gap: 0.6, colour: WHITE }];
    case 'stop': return [{ offset: 0, width: span || 0.4, dash: 1, gap: 0, colour: WHITE }];
    case 'tram': return [-0.7475, 0.7475].map((offset) => ({ offset, width: 0.1, dash: 1, gap: 0, colour: RAIL }));
  }
}

/**
 * Paint sits this far above the surface it is laid on. On the ground the game lays it on road level (this less
 * ROAD_DROP, ground-kinds.ts), so the ground above the kerb covers paint that overshoots it; where the kerb is dropped
 * it does not, and the bars are trimmed to the road (trimBar).
 */
export const MARKING_LIFT = 0.03;
const UP = [0, 1, 0] as const;
/** Stripes up to this wide (m) are laid as quads along their centre; wider ones are cut to the terrain exactly. */
const THIN = 0.2;

/** What trimming reads of the ground (ground-index.ts): where it slopes down to a dropped kerb, and which kind it is. */
export type PaintedGround = Pick<GroundIndex, 'dipAt' | 'kindAt'>;

/** A bar is read in strips of this many metres, each way, and one trimmed to less than MIN_BAR is left out. */
const TRIM_STEP = 0.1, MIN_BAR = 0.15;

/** The longest run of `true`: [first, past the last]. */
function longestRun(good: readonly boolean[]): [number, number] {
  let best: [number, number] = [0, 0];
  for (let i = 0; i < good.length; i++) {
    let end = i;
    while (good[end]) end++;
    if (end - i > best[1] - best[0]) best = [i, end];
    i = end;
  }
  return best;
}

/**
 * A painted bar (a rectangle, its corners in order) less what lies over the kerb, when it reaches the slope of a
 * dropped kerb: a crossing is mapped from sidewalk to sidewalk, and its first bar can straddle the kerb. First the
 * strips along the bar that are mostly off the road go, then those across what is left. null when too little is left;
 * the same bar when it touches no slope.
 */
export function trimBar(bar: readonly [XZ, XZ, XZ, XZ], ground: PaintedGround): [XZ, XZ, XZ, XZ] | null {
  const [a, b, c, d] = bar;
  /** The point `u` of the way along the bar from a to b, `v` from a to d. */
  const at = (u: number, v: number): XZ => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  const nu = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / TRIM_STEP)), nv = Math.max(1, Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / TRIM_STEP));
  // Most bars touch no slope: a few points tell.
  const few = (n: number): number[] => Array.from({ length: Math.min(n, 7) }, (_, i) => (i + 0.5) / Math.min(n, 7));
  if (!few(nu).some((u) => few(nv).some((v) => ground.dipAt(...at(u, v)) < 0))) return [a, b, c, d];
  const road = (i: number, j: number): boolean => {
    const kind = ground.kindAt(...at((i + 0.5) / nu, (j + 0.5) / nv));
    return kind === null || groundKindDef(kind).level === 'low';
  };
  const on = Array.from({ length: nu }, (_, i) => Array.from({ length: nv }, (_, j) => road(i, j)));
  const mostly = (cells: readonly boolean[]): boolean => cells.filter(Boolean).length > 0.8 * cells.length;
  // Strips the long way first: a kerb runs along a crossing's bars.
  const longU = nu >= nv;
  let i0 = 0, i1 = nu, j0 = 0, j1 = nv;
  const alongU = (): void => { [j0, j1] = longestRun(Array.from({ length: nv }, (_, j) => mostly(on.slice(i0, i1).map((row) => row[j]!)))); };
  const alongV = (): void => { [i0, i1] = longestRun(on.map((row) => mostly(row.slice(j0, j1)))); };
  if (longU) alongU(), alongV();
  else alongV(), alongU();
  if ((i1 - i0) * TRIM_STEP < MIN_BAR || (j1 - j0) * TRIM_STEP < MIN_BAR) return null;
  return [at(i0 / nu, j0 / nv), at(i1 / nu, j0 / nv), at(i1 / nu, j1 / nv), at(i0 / nu, j1 / nv)];
}

/** Add one stripe along `points` as quads cut by the terrain grid, its wide pieces trimmed to the road on `ground`. */
export function addStripe(
  sink: TriangleSink, points: readonly XZ[], stripe: Stripe, surface: TerrainSurface, lift = MARKING_LIFT, ground?: PaintedGround,
): void {
  const colour = new Color(stripe.colour);
  const line = offsetPolyline(points, stripe.offset);
  const half = stripe.width / 2;
  const y = (p: XZ) => surface.heightAt(p[0], p[1]) + lift;
  for (const piece of dashPolyline(line, stripe.dash, stripe.gap)) {
    for (let i = 1; i < piece.length; i++) {
      const a = piece[i - 1]!;
      const b = piece[i]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 1e-6) continue;
      const nx = (-(b[1] - a[1]) / len) * half;
      const nz = ((b[0] - a[0]) / len) * half;
      if (stripe.width <= THIN) {
        // A thin line: cut only where its centre crosses the terrain grid; each cut is one quad.
        const ts = surface.breaks(a, b);
        for (let k = 1; k < ts.length; k++) {
          const p: XZ = [a[0] + (b[0] - a[0]) * ts[k - 1]!, a[1] + (b[1] - a[1]) * ts[k - 1]!];
          const q: XZ = [a[0] + (b[0] - a[0]) * ts[k]!, a[1] + (b[1] - a[1]) * ts[k]!];
          const yp = y(p);
          const yq = y(q);
          const pl = [p[0] - nx, yp, p[1] - nz], pr = [p[0] + nx, yp, p[1] + nz];
          const ql = [q[0] - nx, yq, q[1] - nz], qr = [q[0] + nx, yq, q[1] + nz];
          sink.add(pl, ql, qr, colour, UP);
          sink.add(pl, qr, pr, colour, UP);
        }
        continue;
      }
      const whole: [XZ, XZ, XZ, XZ] = [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]];
      const quad = ground ? trimBar(whole, ground) : whole;
      if (!quad) continue;
      surface.forEachPiece(quad, (cut) => {
        const p0 = [cut[0]![0], y(cut[0]!), cut[0]![1]];
        for (let k = 1; k + 1 < cut.length; k++) {
          sink.add(p0, [cut[k]![0], y(cut[k]!), cut[k]![1]], [cut[k + 1]![0], y(cut[k + 1]!), cut[k + 1]![1]], colour, UP);
        }
      });
    }
  }
}

/** Paint farther than this (m) from the camera is not drawn: at that distance it is under a pixel wide. */
export const MARKING_RANGE = 450;

/** The polygon offset that draws paint slightly toward the camera. */
export const MARKING_OFFSET = { factor: -2, units: -4 };

/**
 * All road paint, one mesh per tile, drawn slightly toward the camera so it never flickers with the road.
 * `paint` replaces the plain material (the game's wet paint, wet-surfaces.ts); it must carry MARKING_OFFSET itself.
 * `lift`: metres above `surface` the paint lies. `ground` trims the bars of crossings to the road at dropped kerbs.
 */
export function createRoadMarkings(
  markings: readonly PackMarking[], surface: TerrainSurface, culler?: DistanceCuller, paint?: Material, lift = MARKING_LIFT,
  ground?: PaintedGround,
): Group {
  const sink = new TriangleSink();
  for (const m of markings) {
    const points = pointsFromFlat(m.points);
    if (points.length < 2) continue;
    for (const stripe of stripesFor(m.kind, (m.width ?? 0) / 10)) addStripe(sink, points, stripe, surface, lift, ground);
  }
  const material = paint ?? new MeshStandardMaterial({
    vertexColors: true, polygonOffset: true, polygonOffsetFactor: MARKING_OFFSET.factor, polygonOffsetUnits: MARKING_OFFSET.units, roughness: ROAD_MARKING_ROUGHNESS, metalness: 0,
  });
  const group = new Group();
  group.name = 'road-markings';
  for (const { mesh, tile } of tiledMeshes(sink, material, 'road-markings')) {
    group.add(mesh);
    culler?.add(mesh, tile, MARKING_RANGE);
  }
  return group;
}
