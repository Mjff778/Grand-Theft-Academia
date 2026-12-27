import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, ShapeUtils, Vector2, type Color } from 'three';
import type { FacadeStyle } from './appearance/palette.ts';
import type { FacadeGrid, FacadeGridTable } from './facade-grid.ts';
import { FACADE_SCALE, FACADE_STYLES } from './facade-texture.ts';
import { normalizeRing, type XZ } from './ring.ts';
import { SURFACE_KINDS, type SurfaceKind } from './surface-material.ts';

export type Vec3 = readonly [number, number, number];

const BLANK_LAYER = FACADE_STYLES.indexOf('blank');

const SOLID = SURFACE_KINDS.indexOf('solid'), WALL = SURFACE_KINDS.indexOf('wall'), GLASS = SURFACE_KINDS.indexOf('glass');

const MIN_EDGE = 0.05; // m

/**
 * Fake ambient occlusion (spec 5.11), applied by building-node-material.ts: a wall is AO_GROUND as bright at its ground,
 * rising to full over AO_RISE m, and CORNER_SHADE as bright in a concave corner, rising to full over CORNER_WIDTH m.
 */
export const AO_GROUND = 0.72, AO_RISE = 3, CORNER_SHADE = 0.82, CORNER_WIDTH = 1;
/** aoGround of everything that is not a wall: far below any wall, so it is never darkened. */
const NO_GROUND = -1e4;
/** A turn smaller than this (radians, 15°) counts as straight, not as a concave corner (spec 5.11). */
const MIN_CONCAVE_TURN = (15 * Math.PI) / 180;

/** A known style as itself, anything else as 'blank' (what addWalls draws it as). */
const knownStyle = (style: FacadeStyle): FacadeStyle => (Object.hasOwn(FACADE_SCALE, style) && FACADE_STYLES.includes(style) ? style : 'blank');

/** Floats a vertex has in the buffer its small attributes share, and the places in it that append() sets anew. */
const CHANNELS = 7, KIND = 4, SEED = 5, WINDOW = 6;

/** Floats added one after another: an array that doubles when it is full. A block has millions of them. */
class Floats {
  data = new Float32Array(1024);
  length = 0;

  /** Makes room for `more` and returns where they go. */
  private room(more: number): number {
    const at = this.length;
    this.length += more;
    if (this.length > this.data.length) {
      const wider = new Float32Array(Math.max(this.length, 2 * this.data.length));
      wider.set(this.data);
      this.data = wider;
    }
    return at;
  }

  add2(a: number, b: number): void {
    const at = this.room(2), { data } = this;
    data[at] = a; data[at + 1] = b;
  }

  add3(a: number, b: number, c: number): void {
    const at = this.room(3), { data } = this;
    data[at] = a; data[at + 1] = b; data[at + 2] = c;
  }

  add4(a: number, b: number, c: number, d: number): void {
    const at = this.room(4), { data } = this;
    data[at] = a; data[at + 1] = b; data[at + 2] = c; data[at + 3] = d;
  }

  append(other: Floats): void {
    const at = this.room(other.length);
    this.data.set(other.data.subarray(0, other.length), at);
  }

  /** A copy of just what was added. */
  taken(): Float32Array<ArrayBuffer> {
    return this.data.slice(0, this.length);
  }
}

/**
 * Collects non-indexed triangles (position, normal, uv, color, facadeLayer, facadeGrid, aoGround, aoShade, surface) for many
 * building parts, then builds one geometry. aoGround is the world y of a wall's ground (NO_GROUND off the walls);
 * aoShade is 1, or CORNER_SHADE at a concave corner. facadeGrid is the id of the wall's window grid in the
 * FacadeGridTable given to the constructor; walls drawn in a plain style (and everything off the walls) take the style's
 * default id, its layer number, so a builder without a table draws exactly as before, unless the caller names an id
 * (addWalls' `grid`, addTriangle's `grid`: e.g. for a wall surface).
 * surface is (kind, building seed, window number), see surface-material.ts: kind 'wall' for addWalls, 'solid' for addRoof
 * and addTriangle, 'glass' for whatever is drawn inside glass(); the seed is the one of beginBuilding (0 before the first
 * call); a window number counts the glass() calls since beginBuilding (0 off the glass).
 *
 * Rings follow the ring.ts convention: outer rings positive, holes negative.
 * With that, the wall normal (dz, 0, −dx) of an edge (dx, dz) points out of
 * the building on outer rings and into the courtyard on holes.
 */
export class GeometryBuilder {
  private readonly positions = new Floats();
  private readonly normals = new Floats();
  private readonly uvs = new Floats();
  private readonly colors = new Floats();
  /** CHANNELS floats a vertex: facadeLayer, facadeGrid, aoGround, aoShade, kind, building seed, window number. */
  private readonly channels = new Floats();
  private seed = 0;
  /** The number the next glass() window gets; append() grows it by the other builder's window count. */
  private nextWindow = 0;
  /** Number of the window being drawn by the outermost glass() running now; undefined outside glass(). */
  private openWindow: number | undefined;
  private readonly gridTable: FacadeGridTable | undefined;

  /** `grids` resolves the window grids of wall bands; without it a band keeps its style's default windows. */
  constructor(grids?: FacadeGridTable) {
    this.gridTable = grids;
  }

  /** Vertices from now on belong to the building with this seed (buildingSeed); window numbers restart at 0. */
  beginBuilding(seed: number): void {
    this.seed = seed;
    this.nextWindow = 0;
  }

  /**
   * Everything `draw` adds is glass of one new window, numbered by the builder's next window number; returns draw's result.
   * A glass() call inside another one joins the outer window.
   */
  glass<T>(draw: () => T): T {
    if (this.openWindow !== undefined) return draw();
    this.openWindow = this.nextWindow++;
    try {
      return draw();
    } finally {
      this.openWindow = undefined;
    }
  }

  private vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: Color, layer: number, kind: SurfaceKind, grid = layer, aoGround = NO_GROUND, aoShade = 1): void {
    this.positions.add3(x, y, z);
    this.normals.add3(nx, ny, nz);
    this.uvs.add2(u, v);
    this.colors.add3(c.r, c.g, c.b);
    const glass = this.openWindow !== undefined;
    this.channels.add4(layer, grid, aoGround, aoShade);
    this.channels.add3(glass ? GLASS : kind === 'wall' ? WALL : SOLID, this.seed, this.openWindow ?? 0);
  }

  /**
   * One quad per edge from y0 to y1; uv u runs along the ring in bays, v counts floors from floorOrigin. An unknown style draws as 'blank'.
   * `colourOf` may give an edge its own colour instead of `color`. `ground` is the world y of the walls' ground (or of
   * each edge's, a → b), for the darker wall feet; by default the walls' foot y0.
   * An edge with a concave end (interior angle at least 195° on the side the walls face away from) gets a CORNER_WIDTH
   * strip there, CORNER_SHADE at the corner and 1 at the strip's other side.
   * `holesOf` cuts openings out of an edge: see wallHoles. A strip with holes is triangulated around them, its shade
   * taken at each vertex; a strip's end that a hole crosses is dropped, so the hole stays whole.
   * `bandsOf` splits an edge by height into bands (see WallBand), each drawn over `[max(y0, band.y0), min(y1, band.y1)]`
   * with its own colour, style layer and window grid; heights no band covers are drawn as without bands. The concave
   * corner strips are cut in every band. Bands and holes do not go together: giving both throws.
   * `skipEdge` leaves out the edges it returns true for (a face nobody sees, e.g. one buried in another wall); their length still counts along the ring.
   * `grid` is the window grid id of the walls outside any band (default: the style's own, its layer number), e.g. a
   * profile's surface (see BuildOptions.wallGrid); the layer stays the style's.
   */
  addWalls(ring: readonly XZ[], y0: number, y1: number, floorOrigin: number, color: Color, style: FacadeStyle, colourOf?: WallColourOf, ground: number | WallGroundOf = y0, holesOf?: WallHolesOf, bandsOf?: WallBandsOf, skipEdge?: (a: XZ, b: XZ) => boolean, grid?: number): void {
    if (holesOf && bandsOf) throw new Error('addWalls: a wall takes either holes or bands, not both');
    const pts = normalizeRing(ring);
    const own = knownStyle(style);
    const { bay, floor } = FACADE_SCALE[own];
    const layer = FACADE_STYLES.indexOf(own);
    const wallGrid = grid ?? layer;
    const n = pts.length;
    // A corner is concave when the ring turns clockwise there (outer rings run counter-clockwise, holes clockwise),
    // by at least MIN_CONCAVE_TURN.
    const concave = pts.map((p, i) => {
      const prev = pts[(i + n - 1) % n]!;
      const next = pts[(i + 1) % n]!;
      const d0x = p[0] - prev[0], d0z = p[1] - prev[1], d1x = next[0] - p[0], d1z = next[1] - p[1];
      return Math.atan2(d0x * d1z - d0z * d1x, d0x * d1x + d0z * d1z) <= -MIN_CONCAVE_TURN;
    });
    let along = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i]!, b = pts[(i + 1) % n]!;
      const [ax, az] = a;
      const dx = b[0] - ax;
      const dz = b[1] - az;
      const length = Math.hypot(dx, dz);
      if (length < MIN_EDGE) continue;
      const nx = dz / length;
      const nz = -dx / length;
      const ua = along / bay;
      const ub = (along + length) / bay;
      along += length;
      if (skipEdge?.(a, b)) continue;
      const c = colourOf?.(a, b) ?? color;
      const g = typeof ground === 'number' ? ground : ground(a, b);
      const atA = concave[i]!, atB = concave[(i + 1) % n]!;
      // Split points along the edge (m from A), and the shade there: the darker of the two corner ramps.
      const ramp = (d: number) => CORNER_SHADE + (1 - CORNER_SHADE) * Math.min(1, d / CORNER_WIDTH);
      const shadeAt = (t: number) => Math.min(atA ? ramp(t) : 1, atB ? ramp(length - t) : 1);
      /** The wall vertex `t` m from A at height y. */
      const vertex = (t: number, y: number) => {
        const s = t / length;
        this.vertex(ax + dx * s, y, az + dz * s, nx, 0, nz, ua + (ub - ua) * s, (y - floorOrigin) / floor, c, layer, 'wall', wallGrid, g, shadeAt(t));
      };
      // The corner strips' ends (m from A).
      const strips = [0];
      if (atA && CORNER_WIDTH < length) strips.push(CORNER_WIDTH);
      if (atB && length - CORNER_WIDTH > strips[strips.length - 1]!) strips.push(length - CORNER_WIDTH);
      strips.push(length);
      const bands = bandsOf?.(a, b);
      if (bands && bands.length > 0) {
        for (const { lo, hi, band } of bandSpans(bands, y0, y1)) {
          let draw = vertex;
          if (band) {
            const bandStyle = knownStyle(band.style);
            const bandLayer = FACADE_STYLES.indexOf(bandStyle);
            const bandGrid = this.gridTable ? this.gridTable.idOf(band.grid, bandStyle) : bandLayer;
            const bandColour = band.colour ?? c;
            // uv counts from the band's own origin on this wall, not along the ring.
            draw = (t, y) => {
              const s = t / length;
              this.vertex(ax + dx * s, y, az + dz * s, nx, 0, nz, (t - band.originU) / band.grid.bay, (y - band.originY) / band.grid.floor, bandColour, bandLayer, 'wall', bandGrid, g, shadeAt(t));
            };
          }
          for (let k = 0; k + 1 < strips.length; k++) {
            const p = strips[k]!, q = strips[k + 1]!;
            draw(p, lo); draw(p, hi); draw(q, lo);
            draw(q, lo); draw(p, hi); draw(q, hi);
          }
        }
        continue;
      }
      const holes = wallHoles(holesOf?.(a, b), length, y0, y1);
      // A split a hole reaches (or comes within HOLE_MARGIN of) goes, so every hole lies inside one strip.
      const cuts = strips.filter((t, k) => k === 0 || k === strips.length - 1
        || holes.every(({ min, max }) => max < t - HOLE_MARGIN || min > t + HOLE_MARGIN));
      for (let k = 0; k + 1 < cuts.length; k++) {
        const p = cuts[k]!, q = cuts[k + 1]!;
        const inside = holes.filter(({ min, max }) => min > p && max < q);
        if (inside.length === 0) {
          // Counter-clockwise seen from outside: (P0, P1, Q0) and (Q0, P1, Q1).
          vertex(p, y0); vertex(p, y1); vertex(q, y0);
          vertex(q, y0); vertex(p, y1); vertex(q, y1);
          continue;
        }
        const contour = [new Vector2(p, y0), new Vector2(q, y0), new Vector2(q, y1), new Vector2(p, y1)];
        const shapes = inside.map((h) => h.points.map(([t, y]) => new Vector2(t, y)));
        const faces = ShapeUtils.triangulateShape(contour, shapes);
        const all = [contour, ...shapes].flat();   // after triangulateShape, which may drop repeated end points
        for (const face of faces) {
          let [e, f, h] = face.map((m) => all[m]!) as [Vector2, Vector2, Vector2];
          // Seen from outside, t runs right to left, so front faces are clockwise in (t, y).
          if ((f.x - e.x) * (h.y - e.y) - (f.y - e.y) * (h.x - e.x) > 0) [f, h] = [h, f];
          for (const v of [e, f, h]) vertex(v.x, v.y);
        }
      }
    }
  }

  /** Flat roof at y with the holes left open; triangles face up (or down, with `facing` −1, for the underside of a block). */
  addRoof(ring: readonly XZ[], holes: readonly (readonly XZ[])[], y: number, color: Color, facing: 1 | -1 = 1): void {
    const contour = normalizeRing(ring);
    if (contour.length < 3) return;
    const holeRings = holes.map((h) => normalizeRing(h)).filter((h) => h.length >= 3);
    const all = [contour, ...holeRings].flat();
    const faces = ShapeUtils.triangulateShape(
      contour.map(([x, z]) => new Vector2(x, z)),
      holeRings.map((h) => h.map(([x, z]) => new Vector2(x, z))),
    );
    for (const face of faces) {
      let [a, b, c] = face.map((k) => all[k]!) as [XZ, XZ, XZ];
      // Facing up (+y) means (b − a) × (c − a) has a positive y.
      if (((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])) * facing < 0) [b, c] = [c, b];
      for (const [x, z] of [a, b, c]) this.vertex(x, y, z, 0, facing, 0, 0, 0, color, BLANK_LAYER, 'solid');
    }
  }

  /**
   * One triangle for roof parts and window details; counter-clockwise seen from the front, normal from the winding. Layer 'blank', uv (0, 0).
   * `aoGround` darkens it like a wall standing on that ground (e.g. a plinth); by default it is not darkened.
   * `grid` gives it a window grid id of the FacadeGridTable (default: blank's), for its wall surface: the pattern is drawn
   * in world coordinates, so a gable triangle with its wall's grid matches the wall.
   */
  addTriangle(a: Vec3, b: Vec3, c: Vec3, color: Color, aoGround = NO_GROUND, grid = BLANK_LAYER): void {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const length = Math.hypot(nx, ny, nz);
    if (length > 0) { nx /= length; ny /= length; nz /= length; }
    for (const [x, y, z] of [a, b, c]) this.vertex(x, y, z, nx, ny, nz, 0, 0, color, BLANK_LAYER, 'solid', grid, aoGround);
  }

  /** Triangles collected so far. */
  get triangleCount(): number {
    return this.positions.length / 9;
  }

  /**
   * Copies every triangle of `other` into this builder (e.g. one building's details, once they built without error).
   * `other` is a scratch builder that knows no building: its vertices take this builder's current seed, and its windows
   * are numbered after this builder's, whose next window number then grows by `other`'s window count.
   */
  append(other: GeometryBuilder): void {
    this.positions.append(other.positions);
    this.normals.append(other.normals);
    this.uvs.append(other.uvs);
    this.colors.append(other.colors);
    const from = this.channels.length;
    this.channels.append(other.channels);
    const { data } = this.channels;
    for (let i = from; i < this.channels.length; i += CHANNELS) {
      data[i + SEED] = this.seed;
      data[i + WINDOW] = data[i + KIND] === GLASS ? this.nextWindow + data[i + WINDOW]! : 0;
    }
    this.nextWindow += other.nextWindow;
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.positions.taken(), 3));
    g.setAttribute('normal', new BufferAttribute(this.normals.taken(), 3));
    g.setAttribute('uv', new BufferAttribute(this.uvs.taken(), 2));
    g.setAttribute('color', new BufferAttribute(this.colors.taken(), 3));
    // WebGPU draws from at most 8 vertex buffers: these five share one, each still its own attribute.
    const buffer = new InterleavedBuffer(this.channels.taken(), CHANNELS);
    g.setAttribute('facadeLayer', new InterleavedBufferAttribute(buffer, 1, 0));
    g.setAttribute('facadeGrid', new InterleavedBufferAttribute(buffer, 1, 1));
    g.setAttribute('aoGround', new InterleavedBufferAttribute(buffer, 1, 2));
    g.setAttribute('aoShade', new InterleavedBufferAttribute(buffer, 1, 3));
    g.setAttribute('surface', new InterleavedBufferAttribute(buffer, 3, 4));
    return g;
  }
}

/** Gives a wall edge (a → b, world metres, either direction) its own colour, or undefined for the usual one. */
export type WallColourOf = (a: XZ, b: XZ) => Color | undefined;

/** World y of the ground under the wall edge a → b. */
export type WallGroundOf = (a: XZ, b: XZ) => number;

/** Openings to cut from the wall a → b (as walked on its ring): u from a along the wall, world y, outline in (u, v) from windowOutline. */
export interface WallHole { u: number; bottom: number; outline: readonly (readonly [number, number])[] }
export type WallHolesOf = (a: XZ, b: XZ) => readonly WallHole[] | undefined;

/**
 * A height band of the wall a → b with its own colour (default: the wall's), style layer and window grid.
 * y0, y1 and originY are world y; originU is metres along the wall from a. The band's uv is
 * ((t − originU) / grid.bay, (y − originY) / grid.floor), t the metres from a: a window tile starts at (originU, originY).
 */
export interface WallBand { y0: number; y1: number; style: FacadeStyle; colour?: Color; grid: FacadeGrid; originU: number; originY: number }
export type WallBandsOf = (a: XZ, b: XZ) => readonly WallBand[] | undefined;

/**
 * The heights y0..y1 of a wall cut where its bands start and end, bottom up: each span with the band drawn there, or
 * none where no band reaches. Where bands overlap, the one that starts lower wins.
 */
function bandSpans(bands: readonly WallBand[], y0: number, y1: number): { lo: number; hi: number; band?: WallBand }[] {
  const out: { lo: number; hi: number; band?: WallBand }[] = [];
  let at = y0;
  for (const band of [...bands].sort((p, q) => p.y0 - q.y0)) {
    const lo = Math.max(at, band.y0), hi = Math.min(y1, band.y1);
    if (hi <= lo) continue;
    if (lo > at) out.push({ lo: at, hi: lo });
    out.push({ lo, hi, band });
    at = hi;
  }
  if (at < y1) out.push({ lo: at, hi: y1 });
  return out;
}

/** A hole stays this far (m) inside its wall, so it never touches the wall's outline. */
export const HOLE_MARGIN = 0.01;
/** A clipped hole smaller than this (m²) is dropped. */
const MIN_HOLE_AREA = 1e-6;

type TY = readonly [t: number, y: number];
/** A hole in a wall's own plane: t m along the wall from A, world y; convex. */
interface PlacedHole { points: TY[]; min: number; max: number }

/**
 * The holes of one wall in its (t, y) plane: each outline (u to the right as seen from outside, so t = u_hole − u)
 * clipped to the wall's rectangle shrunk by HOLE_MARGIN, then overlapping ones merged into their convex hull.
 */
function wallHoles(holes: readonly WallHole[] | undefined, length: number, y0: number, y1: number): PlacedHole[] {
  if (!holes) return [];
  let polygons: TY[][] = [];
  for (const h of holes) {
    const clipped = clipHole(h, length, y0, y1);
    if (clipped.length > 0) polygons.push(clipped.map(([u, v]): TY => [h.u - u, h.bottom + v]));
  }
  // Merge until no two holes touch: a merged hole may reach a third one.
  for (let merged = true; merged;) {
    merged = false;
    outer: for (let i = 0; i < polygons.length; i++) {
      for (let j = i + 1; j < polygons.length; j++) {
        if (!convexOverlap(polygons[i]!, polygons[j]!, HOLE_MARGIN)) continue;
        // The convex hull, not the union: two holes that overlap without lining up leave a gap between the hull and their fillings.
        polygons[i] = convexHull([...polygons[i]!, ...polygons[j]!]);
        polygons = polygons.filter((_, k) => k !== j);
        merged = true;
        break outer;
      }
    }
  }
  return polygons.map((points) => ({ points, min: Math.min(...points.map(([t]) => t)), max: Math.max(...points.map(([t]) => t)) }));
}

/**
 * A hole's outline (u, v), clipped to its wall's rectangle (length × y0..y1) shrunk by HOLE_MARGIN: the hole addWalls
 * actually cuts, so the opening can fill exactly that. Empty when nothing of it is left.
 */
export function clipHole(h: WallHole, length: number, y0: number, y1: number): [number, number][] {
  const t0 = HOLE_MARGIN, t1 = length - HOLE_MARGIN, b0 = y0 + HOLE_MARGIN, b1 = y1 - HOLE_MARGIN;
  if (t0 >= t1 || b0 >= b1) return [];
  let poly: TY[] = h.outline.map(([u, v]): TY => [h.u - u, h.bottom + v]);
  if (!poly.every(([t, y]) => Number.isFinite(t) && Number.isFinite(y))) return [];
  poly = clipHalfPlane(poly, ([t]) => t - t0);
  poly = clipHalfPlane(poly, ([t]) => t1 - t);
  poly = clipHalfPlane(poly, ([, y]) => y - b0);
  poly = clipHalfPlane(poly, ([, y]) => b1 - y);
  poly = withoutRepeats(poly);
  if (poly.length < 3 || Math.abs(shoelace(poly)) <= MIN_HOLE_AREA) return [];
  return poly.map(([t, y]) => [h.u - t, y - h.bottom]);
}

/** Sutherland–Hodgman: the part of a polygon where `inside` ≥ 0 (a linear function of the point). */
function clipHalfPlane(poly: readonly TY[], inside: (p: TY) => number): TY[] {
  const out: TY[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
    const dp = inside(p), dq = inside(q);
    if (dp >= 0) out.push(p);
    if ((dp >= 0) !== (dq >= 0)) {
      const s = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]);
    }
  }
  return out;
}

/** Drops each point within 1e-9 m of the one before it (and of the first, at the end). */
function withoutRepeats(poly: readonly TY[]): TY[] {
  const out: TY[] = [];
  for (const p of poly) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 1e-9) out.push(p);
  }
  while (out.length > 1 && Math.hypot(out[0]![0] - out[out.length - 1]![0], out[0]![1] - out[out.length - 1]![1]) <= 1e-9) out.pop();
  return out;
}

function shoelace(poly: readonly TY[]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i]!, [x1, y1] = poly[(i + 1) % poly.length]!;
    sum += x0 * y1 - x1 * y0;
  }
  return sum / 2;
}

/** True when two convex polygons overlap or come within `gap` of each other (separating axis test). */
function convexOverlap(a: readonly TY[], b: readonly TY[], gap: number): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (len === 0) continue;
      const ax = -(q[1] - p[1]) / len, ay = (q[0] - p[0]) / len;
      const project = (ps: readonly TY[]) => ps.map(([x, y]) => x * ax + y * ay);
      const pa = project(a), pb = project(b);
      if (Math.max(...pa) + gap < Math.min(...pb) || Math.max(...pb) + gap < Math.min(...pa)) return false;
    }
  }
  return true;
}

/** Andrew's monotone chain, counter-clockwise, without collinear points. */
function convexHull(points: readonly TY[]): TY[] {
  const sorted = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o: TY, p: TY, q: TY) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const half = (ps: readonly TY[]) => {
    const out: TY[] = [];
    for (const p of ps) {
      while (out.length >= 2 && cross(out[out.length - 2]!, out[out.length - 1]!, p) <= 1e-12) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/**
 * Walls for the outer ring and every hole from baseY+base to baseY+top, then the roof with its holes (unless `flatRoof`
 * is false: a pitched roof goes on top instead). A part off the ground (base > 0) also gets an underside at baseY+base,
 * in the wall colour, with the holes left open.
 * Each wall's ground (for its darker foot) is the ground at its middle, never below the wall's foot, as in wallGround;
 * without `groundAt` it is baseY. `holesOf` cuts window and door openings out of the walls; `bandsOf` splits them into
 * bands; `wallGrid` gives the walls a window grid id other than their style's (see addWalls).
 */
export function addPart(b: GeometryBuilder, part: { ring: XZ[]; holes: XZ[][]; base: number; top: number }, baseY: number, wall: Color, roof: Color, style: FacadeStyle, colourOf?: WallColourOf, flatRoof = true, groundAt?: (x: number, z: number) => number, holesOf?: WallHolesOf, bandsOf?: WallBandsOf, wallGrid?: number): void {
  const y0 = baseY + part.base;
  const y1 = baseY + part.top;
  const ground: number | WallGroundOf = groundAt ? (p, q) => Math.max(y0, groundAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) : baseY;
  b.addWalls(part.ring, y0, y1, baseY, wall, style, colourOf, ground, holesOf, bandsOf, undefined, wallGrid);
  for (const hole of part.holes) b.addWalls(hole, y0, y1, baseY, wall, style, colourOf, ground, holesOf, bandsOf, undefined, wallGrid);
  if (flatRoof) b.addRoof(part.ring, part.holes, y1, roof);
  if (part.base > 0) b.addRoof(part.ring, part.holes, y0, wall, -1);
}
