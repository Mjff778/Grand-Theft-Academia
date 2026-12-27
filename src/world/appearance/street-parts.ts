import { Color } from 'three';
import type { FacadeGrid } from '../facade-grid.ts';
import type { WindowHead } from '../facade-windows.ts';
import type { GeometryBuilder, Vec3, WallBand } from '../building-geometry.ts';
import type { PackRoof } from '../pack-format.ts';
import type { XZ } from '../ring.ts';
import { EAVE_OVERHANG } from './auto-roof.ts';
import { PLINTH_OUT } from './baseline.ts';
import { orientedRect } from './oriented-rect.ts';
import { addOutward, MAX_REPEAT, positive } from './primitives.ts';
import type { Wall } from './walls.ts';

/**
 * The parts that make a street building recognisable, each drawn in front of one wall (never behind its plane).
 * A position is `u`, the metres along the wall from `wall.a` to the CENTRE of the part, and heights are measured from
 * `ground`, the world y of that wall's ground (the caller's groundOf(wall)), never from the building's base.
 * "Out" is wall.normal. Boxes only, no rounded geometry: these go on every street building.
 */

/** Every step is this high and this deep (m). */
export const STEP_RISE = 0.18;
export const STEP_RUN = 0.28;
/** A door panel stands this far (m) out of its wall: in front of the baseline's plinth (PLINTH_OUT), which would hide its foot. */
export const DOOR_OFFSET = PLINTH_OUT + 0.01;
/** A bargeboard is this wide (m, measured across the slope) and this thick. */
export const BARGEBOARD_WIDTH = 0.25;
const BARGEBOARD_THICKNESS = 0.04;
/** The thin parapet of a glass balcony. */
const GLASS = new Color('#8fb4c4');

/** The wall's own frame: a is the start, d runs along the wall, n out of it (all unit, world XZ). */
interface Frame { a: XZ; d: XZ; n: XZ }
function frameOf(w: Wall): Frame | null {
  if (!positive(w.length)) return null;
  return { a: w.a, d: [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length], n: w.normal };
}
/** World XZ of the point u along the wall and o out from it. */
const at = (f: Frame, u: number, o: number): XZ => [f.a[0] + f.d[0] * u + f.n[0] * o, f.a[1] + f.d[1] * u + f.n[1] * o];
const vec = (f: Frame, u: number, o: number, y: number): Vec3 => { const [x, z] = at(f, u, o); return [x, y, z]; };
const finite = (...v: number[]): boolean => v.every(Number.isFinite);

/** A face of a cuboid: back is against the wall (o0), front the outer one (o1), left u0, right u1. */
export type CuboidFace = 'back' | 'front' | 'left' | 'right' | 'top' | 'bottom';

/** A convex solid from its faces (convex polygons, any winding); every triangle faces away from `interior`. */
function faceAll(b: GeometryBuilder, faces: readonly (readonly Vec3[])[], colour: Color, interior: Vec3): void {
  for (const face of faces) for (let i = 1; i + 1 < face.length; i++) addOutward(b, face[0]!, face[i]!, face[i + 1]!, colour, interior);
}

/**
 * A box aligned to the wall's frame: u0..u1 along, o0..o1 out, y0..y1 up, without the faces in `skip` (the ones that
 * rest on the ground or another part or sit against the wall, where nobody can see them). Exported for the tests.
 */
export function addCuboid(b: GeometryBuilder, wall: Wall, [u0, u1]: readonly [number, number], [o0, o1]: readonly [number, number], [y0, y1]: readonly [number, number], colour: Color, skip: readonly CuboidFace[] = []): void {
  const f = frameOf(wall);
  if (f) cuboid(b, f, u0, u1, o0, o1, y0, y1, colour, skip);
}

function cuboid(b: GeometryBuilder, f: Frame, u0: number, u1: number, o0: number, o1: number, y0: number, y1: number, colour: Color, skip: readonly CuboidFace[] = []): void {
  if (!(u1 > u0 && o1 > o0 && y1 > y0)) return;
  const p = (u: number, o: number, y: number) => vec(f, u, o, y);
  const faces: Record<CuboidFace, Vec3[]> = {
    back: [p(u0, o0, y0), p(u1, o0, y0), p(u1, o0, y1), p(u0, o0, y1)],
    front: [p(u0, o1, y0), p(u1, o1, y0), p(u1, o1, y1), p(u0, o1, y1)],
    left: [p(u0, o0, y0), p(u0, o1, y0), p(u0, o1, y1), p(u0, o0, y1)],
    right: [p(u1, o0, y0), p(u1, o1, y0), p(u1, o1, y1), p(u1, o0, y1)],
    top: [p(u0, o0, y1), p(u1, o0, y1), p(u1, o1, y1), p(u0, o1, y1)],
    bottom: [p(u0, o0, y0), p(u1, o0, y0), p(u1, o1, y0), p(u0, o1, y0)],
  };
  const shown = (Object.keys(faces) as CuboidFace[]).filter((k) => !skip.includes(k)).map((k) => faces[k]);
  faceAll(b, shown, colour, p((u0 + u1) / 2, (o0 + o1) / 2, (y0 + y1) / 2));
}

/**
 * A convex cross-section (o out, y world) extruded along the wall from u0 to u1: the two end caps and one quad per
 * section edge, except the edges whose index is in `skipEdges` (edge i runs from section[i] to section[i + 1]).
 */
function extrude(b: GeometryBuilder, f: Frame, u0: number, u1: number, section: readonly (readonly [number, number])[], colour: Color, skipEdges: readonly number[] = []): void {
  const at0 = section.map(([o, y]) => vec(f, u0, o, y));
  const at1 = section.map(([o, y]) => vec(f, u1, o, y));
  const faces: Vec3[][] = [at0, at1];
  for (let i = 0; i < section.length; i++) {
    const j = (i + 1) % section.length;
    if (!skipEdges.includes(i)) faces.push([at0[i]!, at1[i]!, at1[j]!, at0[j]!]);
  }
  const all = [...at0, ...at1];
  const mean = (k: 0 | 1 | 2): number => all.reduce((sum, q) => sum + q[k], 0) / all.length;
  faceAll(b, faces, colour, [mean(0), mean(1), mean(2)]);
}

export interface BayWindowOptions {
  u: number; width: number; depth: number; floors: number; floor: number; ground: number;
  shape: 'box' | 'canted'; colour: Color; roof: Color; band: WallBand;
}

/** A bay face shorter than this (m) gets no window. */
const MIN_FACE = 0.5;
/** A window on a face narrower than the band's tile is at most this share of the face. */
const NARROW_WINDOW = 0.7;

/**
 * The window grid for a bay face `length` m long, and where its tiles start (m from the face's start): the band's own
 * grid with whole tiles centred on the face when it fits at least one; a narrower face gets a grid of its own, one
 * tile as wide as the face with the band's window centred in it (no wider than 70 % of the face). null: too short.
 */
function faceBand(length: number, band: WallBand): { grid: FacadeGrid; originU: number } | null {
  if (!(length >= MIN_FACE)) return null;
  const g = band.grid;
  const tiles = Math.floor(length / g.bay);
  if (tiles >= 1) return { grid: g, originU: (length - tiles * g.bay) / 2 };
  const bay = Math.round(length * 100) / 100;   // to the centimetre, so equal faces share one table entry
  if (!g.window) return { grid: { ...g, bay }, originU: 0 };
  const w = Math.min((g.window.x1 - g.window.x0) * g.bay, NARROW_WINDOW * bay);
  const x0 = (1 - w / bay) / 2;
  return { grid: { ...g, bay, window: { x0, y0: g.window.y0, x1: 1 - x0, y1: g.window.y1 } }, originU: 0 };
}

/**
 * A bay window standing on the ground, `floors` floors of `floor` m, with a small flat roof; only its front and sides
 * are drawn (the back is the wall itself). The faces are drawn with addWalls so the shader windows show on them:
 * `band` (the wall's band at that height, its grid in the caller's table) gives every face one window grid (see
 * faceBand), so canted and box bays both show windows, even on faces narrower than a tile.
 * `width` is the bay's width where it meets the wall; a canted bay's front is narrower, its sides at 45 degrees.
 */
export function addBayWindow(b: GeometryBuilder, wall: Wall, o: BayWindowOptions): void {
  const f = frameOf(wall);
  if (!f || !positive(o.width, o.depth, o.floors, o.floor) || !finite(o.u, o.ground)) return;
  const u0 = o.u - o.width / 2, u1 = o.u + o.width / 2;
  const inset = o.shape === 'canted' ? Math.min(o.depth, o.width * 0.35) : 0;
  // Back left, front left, front right, back right: outward normals on the faces (see addWalls).
  const outline: XZ[] = [at(f, u0, 0), at(f, u0 + inset, o.depth), at(f, u1 - inset, o.depth), at(f, u1, 0)];
  const y0 = o.ground, y1 = o.ground + o.floors * o.floor;
  const same = (p: XZ, q: XZ): boolean => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  b.addWalls(outline, y0, y1, o.ground, o.colour, 'blank', undefined, o.ground, undefined, (p, q) => {
    const face = faceBand(Math.hypot(q[0] - p[0], q[1] - p[1]), o.band);
    return face ? [{ ...o.band, y0, y1, colour: o.colour, grid: face.grid, originU: face.originU }] : undefined;
  }, (p, q) => same(p, outline[3]!) && same(q, outline[0]!));
  // The roof slab: its top and three front faces.
  const top = y1 + 0.15;
  const cx = outline.reduce((sum, q) => sum + q[0], 0) / 4, cz = outline.reduce((sum, q) => sum + q[1], 0) / 4;
  const ring3 = (y: number): Vec3[] => outline.map(([x, z]): Vec3 => [x, y, z]);
  const low = ring3(y1), high = ring3(top);
  const faces: Vec3[][] = [high];
  for (let i = 0; i < 3; i++) faces.push([low[i]!, low[i + 1]!, high[i + 1]!, high[i]!]);
  faceAll(b, faces, o.roof, [cx, (y1 + top) / 2, cz]);
}

export interface PorchOptions {
  u: number; width: number; depth: number; posts: number; height: number; ground: number;
  colour: Color; roof: 'flat' | 'shed'; roofColour: Color;
}

const DECK = 0.2;
const POST = 0.14;
const POST_MARGIN = 0.12;
const MAX_POSTS = 50;

/** A porch: a low deck, `posts` square posts along its front and a flat or shed roof `height` m up. */
export function addPorch(b: GeometryBuilder, wall: Wall, o: PorchOptions): void {
  const f = frameOf(wall);
  if (!f || !positive(o.width, o.depth, o.height) || !finite(o.u, o.ground) || !(o.height > DECK)) return;
  const u0 = o.u - o.width / 2, u1 = o.u + o.width / 2;
  const top = o.ground + o.height;
  cuboid(b, f, u0, u1, 0, o.depth, o.ground, o.ground + DECK, o.colour, ['back', 'bottom']);
  const posts = Math.min(Math.max(0, Math.floor(o.posts) || 0), MAX_POSTS);
  const front = o.depth - POST_MARGIN;
  for (let i = 0; i < posts; i++) {
    const u = posts === 1 ? o.u : u0 + POST_MARGIN + (i * (o.width - 2 * POST_MARGIN)) / (posts - 1);
    cuboid(b, f, u - POST / 2, u + POST / 2, front - POST / 2, front + POST / 2, o.ground + DECK, top, o.colour, ['bottom', 'top']);
  }
  // The roof's back (against the wall) is left out.
  if (o.roof === 'shed') extrude(b, f, u0, u1, [[0, top], [o.depth, top], [o.depth, top + 0.12], [0, top + 0.5]], o.roofColour, [3]);
  else cuboid(b, f, u0, u1, 0, o.depth, top, top + 0.15, o.roofColour, ['back']);
}

export interface StepsOptions { u: number; width: number; risers: number; ground: number; colour: Color }

/** `risers` steps (0.18 high, 0.28 deep each) rising to the wall, the top tread against it. */
export function addSteps(b: GeometryBuilder, wall: Wall, o: StepsOptions): void {
  const f = frameOf(wall);
  const risers = Math.min(Math.floor(o.risers), MAX_REPEAT);
  if (!f || !positive(o.width) || !(risers >= 1) || !finite(o.u, o.ground)) return;
  const u0 = o.u - o.width / 2, u1 = o.u + o.width / 2;
  for (let j = 1; j <= risers; j++) {
    // Step j: its top and sides; its front only above the step in front of it (the lower step butts against it), its back
    // is the next step up or the wall.
    const o0 = (risers - j) * STEP_RUN, o1 = o0 + STEP_RUN, y1 = o.ground + j * STEP_RISE;
    cuboid(b, f, u0, u1, o0, o1, o.ground, y1, o.colour, ['back', 'front', 'bottom']);
    const riser = [vec(f, u0, o1, y1 - STEP_RISE), vec(f, u1, o1, y1 - STEP_RISE), vec(f, u1, o1, y1), vec(f, u0, o1, y1)];
    faceAll(b, [riser], o.colour, vec(f, o.u, (o0 + o1) / 2, y1 - STEP_RISE / 2));
  }
}

export interface AwningOptions { u: number; width: number; y: number; depth: number; drop: number; colour: Color }

const VALANCE = 0.25;
const CANVAS = 0.04;

/**
 * A sloped awning: high at the wall, low at the outer edge. Its top edge against the wall is at world height `y`; it
 * falls `drop` m over `depth` to the outer edge, which has a 0.25 m valance hanging from it.
 */
export function addAwning(b: GeometryBuilder, wall: Wall, o: AwningOptions): void {
  const f = frameOf(wall);
  if (!f || !positive(o.width, o.depth) || !finite(o.u, o.y, o.drop) || o.drop < 0) return;
  const front = o.y - o.drop;
  extrude(b, f, o.u - o.width / 2, o.u + o.width / 2,
    [[0, o.y], [o.depth, front], [o.depth, front - VALANCE], [o.depth - CANVAS, front - VALANCE], [0, o.y - CANVAS]], o.colour, [4]);   // the edge against the wall is not drawn
}

export interface BalconiesOptions {
  from: number; floors: number; floor: number; ground: number; every: number; bay: number; depth: number;
  colour: Color; glass: boolean;
  /**
   * `u` of the start of a window tile (a tile is `bay` wide; tiles repeat both ways), so the balconies stand in the shader's
   * window columns. Without it the whole tiles are centred on the wall.
   */
  originU?: number;
  /** Only every n-th column gets balconies (a whole number, 1 by default). */
  columnEvery?: number;
}

/** Same slack `columns()` (street-facade.ts) uses when it counts tiles. */
const TILE_EPSILON = 1e-9;

/**
 * The `u` of the centre of every whole `bay`-wide tile on a wall `length` m long: the tiles start at `originU` (and repeat
 * both ways), else they are centred on the wall.
 */
export function balconyColumns(length: number, bay: number, originU?: number): number[] {
  if (!positive(length, bay)) return [];
  const across = Math.floor(length / bay + TILE_EPSILON);
  const start = originU !== undefined && Number.isFinite(originU) ? originU : (length - across * bay) / 2;
  const first = Math.ceil((0 - start) / bay - TILE_EPSILON);
  const last = Math.floor((length - start) / bay + TILE_EPSILON) - 1;
  const out: number[] = [];
  for (let k = first; k <= last && out.length < MAX_REPEAT; k++) out.push(start + (k + 0.5) * bay);
  return out;
}

const SLAB = 0.15;
const PARAPET = 0.9;

/**
 * Balconies on floors `from`, `from + every`, … below `floors` (floor `i` is at ground + i·floor), one per whole `bay` m
 * tile of the wall (see balconyColumns), centred in their tile. Each is a slab with a parapet along its front and sides: solid, or a thin
 * glass-coloured pane when `glass`.
 */
export function addBalconies(b: GeometryBuilder, wall: Wall, o: BalconiesOptions): void {
  const f = frameOf(wall);
  if (!f || !positive(o.floor, o.bay, o.depth, o.every) || !finite(o.from, o.floors, o.ground) || o.from < 0) return;
  const centres = balconyColumns(wall.length, o.bay, o.originU);
  const step = Math.max(1, Math.floor(o.columnEvery ?? 1));
  const width = o.bay * 0.75;
  const rail = o.glass ? 0.03 : 0.1;
  const railColour = o.glass ? GLASS : o.colour;
  let count = 0;
  for (let i = Math.floor(o.from); i < o.floors; i += Math.max(1, Math.floor(o.every))) {
    const y0 = o.ground + i * o.floor, y1 = y0 + SLAB;
    for (let k = 0; k < centres.length; k += step) {
      if (count++ >= MAX_REPEAT) return;
      const u0 = centres[k]! - width / 2, u1 = u0 + width;
      // The slab (its back is the wall) and a U of parapet on it: only the faces seen from outside.
      cuboid(b, f, u0, u1, 0, o.depth, y0, y1, o.colour, ['back']);
      const rails = () => {
        cuboid(b, f, u0, u1, o.depth - rail, o.depth, y1, y1 + PARAPET, railColour, ['back', 'bottom']);
        cuboid(b, f, u0, u0 + rail, 0, o.depth - rail, y1, y1 + PARAPET, railColour, ['back', 'front', 'right', 'bottom']);
        cuboid(b, f, u1 - rail, u1, 0, o.depth - rail, y1, y1 + PARAPET, railColour, ['back', 'front', 'left', 'bottom']);
      };
      if (o.glass) b.glass(rails); else rails();
    }
  }
}

/**
 * A convex polygon in the wall plane (u, y) extruded from o0 to o1 out of `wall`: its front face at o1 and the side quads
 * of the edges `sides` names (edge i runs from poly[i] to poly[i + 1]); never the back, against the wall.
 */
export function addPrism(b: GeometryBuilder, wall: Wall, poly: readonly (readonly [number, number])[], o0: number, o1: number, colour: Color, sides: readonly number[]): void {
  const f = frameOf(wall);
  if (f) prism(b, f, poly, o0, o1, colour, sides);
}

function prism(b: GeometryBuilder, f: Frame, poly: readonly (readonly [number, number])[], o0: number, o1: number, colour: Color, sides: readonly number[]): void {
  const n = poly.length;
  const cu = poly.reduce((s, p) => s + p[0], 0) / n, cy = poly.reduce((s, p) => s + p[1], 0) / n;
  const interior = vec(f, cu, (o0 + o1) / 2, cy);
  const front = poly.map(([u, y]) => vec(f, u, o1, y));
  for (let i = 1; i + 1 < n; i++) addOutward(b, front[0]!, front[i]!, front[i + 1]!, colour, interior);
  for (const i of sides) {
    const [u0, y0] = poly[i]!, [u1, y1] = poly[(i + 1) % n]!;
    const q = [vec(f, u0, o0, y0), vec(f, u1, o0, y1), vec(f, u1, o1, y1), vec(f, u0, o1, y0)];
    addOutward(b, q[0]!, q[1]!, q[2]!, colour, interior);
    addOutward(b, q[0]!, q[2]!, q[3]!, colour, interior);
  }
}

/** One arc of a window or door head: centre (cu, cy), radius r, from angle a0 to a1 (radians from +u, counter-clockwise in (u, y)) in `pieces`. */
export interface Arc { cu: number; cy: number; r: number; a0: number; a1: number; pieces: number }

/**
 * The shape of a head, as the shader draws a window's (facade-windows.ts recessSample), for an opening from u0 to u1
 * whose top is y1: where its sides stop (`spring`), the arcs over them (none for flat; a full arc is drawn in `pieces`,
 * each of a pointed head's two in half as many), the top's height above a `u` and the span of the opening at a height
 * (null where it is closed).
 */
export function headShape(head: WindowHead, u0: number, u1: number, y1: number, pieces: number) {
  const w = u1 - u0, cu = (u0 + u1) / 2;
  if (head === 'round') {
    const r = w / 2, cy = y1 - r;
    return {
      spring: cy, arcs: [{ cu, cy, r, a0: 0, a1: Math.PI, pieces }] as Arc[],
      topAt: (u: number) => cy + Math.sqrt(Math.max(0, r * r - (u - cu) ** 2)),
      spanAt: (y: number): [number, number] | null => (y <= cy ? [u0, u1] : y >= y1 ? null : [cu - Math.sqrt(r * r - (y - cy) ** 2), cu + Math.sqrt(r * r - (y - cy) ** 2)]),
    };
  }
  if (head === 'segment') {
    const s = w / 6, r = (w * w / 4 + s * s) / (2 * s), cy = y1 - r, a0 = Math.atan2(r - s, w / 2);
    return {
      spring: y1 - s, arcs: [{ cu, cy, r, a0, a1: Math.PI - a0, pieces }] as Arc[],
      topAt: (u: number) => cy + Math.sqrt(Math.max(0, r * r - (u - cu) ** 2)),
      spanAt: (y: number): [number, number] | null => {
        if (y <= y1 - s) return [u0, u1];
        if (y >= y1) return null;
        const h = Math.sqrt(r * r - (y - cy) ** 2);
        return [cu - h, cu + h];
      },
    };
  }
  if (head === 'pointed') {
    // Two arcs of radius w, each centred on the opposite springing point, meeting at the apex over the middle.
    const ys = y1 - (w * Math.sqrt(3)) / 2;
    return {
      spring: ys,
      arcs: [{ cu: u0, cy: ys, r: w, a0: 0, a1: Math.PI / 3, pieces: pieces / 2 }, { cu: u1, cy: ys, r: w, a0: (2 * Math.PI) / 3, a1: Math.PI, pieces: pieces / 2 }] as Arc[],
      topAt: (u: number) => ys + Math.sqrt(Math.max(0, w * w - (u >= cu ? u - u0 : u1 - u) ** 2)),
      spanAt: (y: number): [number, number] | null => {
        if (y <= ys) return [u0, u1];
        if (y >= y1) return null;
        const h = Math.sqrt(w * w - (y - ys) ** 2);
        return [u1 - h, u0 + h];
      },
    };
  }
  return { spring: y1, arcs: [] as Arc[], topAt: () => y1, spanAt: (y: number): [number, number] | null => (y < y1 ? [u0, u1] : null) };
}

/** Slack (m) when outline points are merged and a head is matched against the opening's bottom. */
const OUTLINE_EPSILON = 1e-9;

/**
 * The outline (u, y), counter-clockwise seen from outside, of an opening from u0 to u1 and y0 up to y1 with `head` (its
 * arcs in `pieces`, see headShape): convex. A head that would spring below y0 (too short for it) is flat.
 */
export function headOutline(head: WindowHead, u0: number, u1: number, y0: number, y1: number, pieces: number): [number, number][] {
  const shape = headShape(head, u0, u1, y1, pieces);
  if (shape.arcs.length === 0 || shape.spring < y0 - OUTLINE_EPSILON) return [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const out: [number, number][] = [];
  const push = (u: number, y: number) => {
    const last = out[out.length - 1];
    if (!last || Math.hypot(u - last[0], y - last[1]) > OUTLINE_EPSILON) out.push([u, y]);
  };
  const spring = Math.max(shape.spring, y0);
  push(u0, y0);
  push(u1, y0);
  push(u1, spring);
  for (const arc of shape.arcs) {
    for (let k = 0; k <= arc.pieces; k++) {
      const a = arc.a0 + ((arc.a1 - arc.a0) * k) / arc.pieces;
      push(arc.cu + arc.r * Math.cos(a), arc.cy + arc.r * Math.sin(a));
    }
  }
  push(u0, spring);
  const first = out[0]!, last = out[out.length - 1]!;
  if (out.length > 1 && Math.hypot(first[0] - last[0], first[1] - last[1]) <= OUTLINE_EPSILON) out.pop();
  return out;
}

/**
 * A ring from radius `r` to `r + width` along `arc`, from o0 to o1 out of `wall`: per piece its front, its outer face
 * and (with `inner`) its inner face; with `ends`, the faces at the arc's two ends.
 */
export function addArchRing(b: GeometryBuilder, wall: Wall, arc: Arc, width: number, o0: number, o1: number, colour: Color, inner: boolean, ends: boolean): void {
  const f = frameOf(wall);
  if (!f) return;
  const p = (a: number, r: number): [number, number] => [arc.cu + r * Math.cos(a), arc.cy + r * Math.sin(a)];
  const ro = arc.r + width;
  for (let k = 0; k < arc.pieces; k++) {
    const a0 = arc.a0 + ((arc.a1 - arc.a0) * k) / arc.pieces, a1 = arc.a0 + ((arc.a1 - arc.a0) * (k + 1)) / arc.pieces;
    // Edges: 0 the end at a0, 1 the outer face, 2 the end at a1, 3 the inner face.
    const sides = [1];
    if (inner) sides.push(3);
    if (ends && k === 0) sides.push(0);
    if (ends && k === arc.pieces - 1) sides.push(2);
    prism(b, f, [p(a0, arc.r), p(a0, ro), p(a1, ro), p(a1, arc.r)], o0, o1, colour, sides);
  }
}

/**
 * `head`: the shape of the panel's top (a window head, see headShape; its arcs in ARCH_SEGMENTS pieces). Without it,
 * `shape` says: rectangular, or a round head drawn as before.
 */
export interface DoorPanelOptions { u: number; width: number; height: number; ground: number; colour: Color; shape: 'rect' | 'arch'; head?: WindowHead }

/** A door's arched head is drawn in this many pieces. */
export const ARCH_SEGMENTS = 6;

/**
 * A flat door panel DOOR_OFFSET out of the wall (in front of the baseline's plinth): rectangular or with a round head (the head's radius is half the width), or
 * with any window head when `head` is given (a head that does not fit under the height is flat).
 */
export function addDoorPanel(b: GeometryBuilder, wall: Wall, o: DoorPanelOptions): void {
  const f = frameOf(wall);
  if (!f || !positive(o.width, o.height) || !finite(o.u, o.ground)) return;
  const u0 = o.u - o.width / 2, u1 = o.u + o.width / 2;
  const y0 = o.ground, y1 = o.ground + o.height;
  let outline: [number, number][];
  if (o.head !== undefined) outline = headOutline(o.head, u0, u1, y0, y1, ARCH_SEGMENTS);
  else {
    outline = [[u0, y0], [u1, y0]];   // (u, y), counter-clockwise seen from outside
    const radius = o.width / 2;
    if (o.shape === 'arch' && o.height > radius) {
      const spring = y1 - radius;
      outline.push([u1, spring]);
      for (let i = 1; i < ARCH_SEGMENTS; i++) {
        const a = (Math.PI * i) / ARCH_SEGMENTS;
        outline.push([o.u + radius * Math.cos(a), spring + radius * Math.sin(a)]);
      }
      outline.push([u0, spring]);
    } else {
      outline.push([u1, y1], [u0, y1]);
    }
  }
  const interior = vec(f, o.u, -1, (y0 + y1) / 2);
  const pts = outline.map(([u, y]) => vec(f, u, DOOR_OFFSET, y));
  for (let i = 1; i + 1 < pts.length; i++) addOutward(b, pts[0]!, pts[i]!, pts[i + 1]!, o.colour, interior);
}

/** A wall's middle may be this far (m) from the roof's end plane and still count as lying on it. */
const END_TOLERANCE = 0.5;
/** A gable end's wall faces out along the ridge: its normal's cosine with the ridge at least this (about 20 degrees). */
const END_FACING = 0.94;

/**
 * Bargeboards along the two sloping edges of a gable end, hung under the rake of the automatic roof, drawn from the
 * roof itself: the roof of a gabled part with no `faces` is a rectangle (`orientedRect(ring)`) with its ridge along the
 * long axis, or across it when `roof.ridge` is 'short', slope rise / half-span, apex above the rectangle's middle,
 * eaves at the roof's eave (`baseY + roof.eave / 10`, `baseY` the building's base, world y; not the wall's top, which in
 * the pack is the part's top, about half the rise higher), and rakes and eaves reaching EAVE_OVERHANG past the rectangle. `wall` must be one of the roof's
 * two ends: its middle on the end plane (within 0.5 m), its normal pointing out along the ridge (within about 20
 * degrees), and it must span the end's middle, so a part's short return wall (an L or T
 * notch, or a wall on the end plane at one corner) gets nothing and the board is not drawn twice.
 * `ring` is the part's outline (`ctx.rb.parts[wall.part].ring`).
 */
export function addBargeboard(b: GeometryBuilder, wall: Wall, roof: PackRoof, colour: Color, ring: readonly XZ[], baseY: number): void {
  const f = frameOf(wall);
  const rise = roof.rise / 10;
  const eaveY = baseY + roof.eave / 10;
  if (!f || ring.length < 3 || roof.shape !== 'gabled' || roof.faces || !positive(rise) || !Number.isFinite(eaveY)) return;
  const rect = orientedRect(ring);
  const short = roof.ridge === 'short';
  const r: XZ = short ? [-rect.axis[1], rect.axis[0]] : rect.axis;     // along the ridge
  const v: XZ = [-r[1], r[0]];                                          // across it
  const hu = short ? rect.halfWidth : rect.halfLength;
  const hv = short ? rect.halfLength : rect.halfWidth;
  if (!positive(hu, hv)) return;
  const [cx, cz] = rect.centre;
  const along = (p: XZ) => (p[0] - cx) * r[0] + (p[1] - cz) * r[1];
  const across = (p: XZ) => (p[0] - cx) * v[0] + (p[1] - cz) * v[1];
  const mid: XZ = [(wall.a[0] + wall.b[0]) / 2, (wall.a[1] + wall.b[1]) / 2];
  const sign = along(mid) >= 0 ? 1 : -1;
  // On the end plane, facing out along the ridge, running across it, and spanning the end's middle.
  if (Math.abs(Math.abs(along(mid)) - hu) > END_TOLERANCE) return;
  if ((f.n[0] * r[0] + f.n[1] * r[1]) * sign < END_FACING) return;
  const s0 = across(wall.a), s1 = across(wall.b);
  if (Math.min(s0, s1) > END_TOLERANCE || Math.max(s0, s1) < -END_TOLERANCE) return;

  const slope = rise / hv;
  const eave = eaveY - EAVE_OVERHANG * slope;                     // the rake's low end, as the roof's overhang drops it
  const hang = BARGEBOARD_WIDTH * Math.hypot(1, slope);            // vertical drop for a width measured across the slope
  const o0 = EAVE_OVERHANG, o1 = EAVE_OVERHANG + BARGEBOARD_THICKNESS;
  const apex = eaveY + rise;
  /** The point `sv` across the roof from its middle, `o` out from the end plane, at height y. */
  const p = (sv: number, o: number, y: number): Vec3 => [cx + r[0] * sign * (hu + o) + v[0] * sv, y, cz + r[1] * sign * (hu + o) + v[1] * sv];
  // One board hangs under the rake from (sFrom, yFrom) to (sTo, yTo). Seen faces only: front, underside, and the eave end;
  // the top is the roof's own edge, the back faces the gable and the apex end meets the other board.
  const board = (sFrom: number, yFrom: number, sTo: number, yTo: number, eaveEnd: 'from' | 'to'): void => {
    const lowFrom = p(sFrom, o1, yFrom - hang), lowTo = p(sTo, o1, yTo - hang), highFrom = p(sFrom, o1, yFrom), highTo = p(sTo, o1, yTo);
    const underFrom = p(sFrom, o0, yFrom - hang), underTo = p(sTo, o0, yTo - hang);
    const end = eaveEnd === 'from'
      ? [p(sFrom, o0, yFrom - hang), p(sFrom, o1, yFrom - hang), highFrom, p(sFrom, o0, yFrom)]
      : [p(sTo, o0, yTo - hang), p(sTo, o1, yTo - hang), highTo, p(sTo, o0, yTo)];
    const interior = p((sFrom + sTo) / 2, (o0 + o1) / 2, (yFrom + yTo) / 2 - hang / 2);
    faceAll(b, [[lowFrom, lowTo, highTo, highFrom], [underFrom, underTo, lowTo, lowFrom], end], colour, interior);
  };
  board(-hv - EAVE_OVERHANG, eave, 0, apex, 'from');
  board(0, apex, hv + EAVE_OVERHANG, eave, 'to');
}
