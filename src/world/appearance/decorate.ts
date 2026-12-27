import { Color } from 'three';
import { GeometryBuilder, type WallColourOf, type WallHole, type WallHolesOf } from '../building-geometry.ts';
import type { BuildOptions } from '../buildings.ts';
import { FacadeGridTable, styleGrid } from '../facade-grid.ts';
import type { PackBuilding } from '../pack-format.ts';
import { WALL_SURFACES, type WallSurface } from '../wall-surface.ts';
import { resolveLook, type Look } from './look.ts';
import { addFarOpening, addOpening, REVEAL_DEPTH } from './openings.ts';
import { parseColour } from './palette.ts';
import { buildRoofParts } from './part-registry.ts';
import type { PartContext } from './part-registry.ts';
import type { BuildingProfile, DoorSpec, FacadeRule, LocalXZ, WallColour } from './profile.ts';
import type { XZ } from '../ring.ts';
import { profileOverrides } from './profiles.ts';
import type { LoadedProfile } from './profiles.ts';
import { buildingWalls, innermostParts, isPoint, nearestWall, partsAt, pointInPart, resolveBuilding, selectWalls, toWorld } from './walls.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';
import { FRAME_WIDTH, WINDOW_SHAPES, layoutWall, windowOutline } from './windows.ts';
import type { Opening, WallDoor } from './windows.ts';

/** How far (m) in front of and behind a wall the hidden-opening tests look. */
const PROBE = 0.05;
/** A door this close (m) to the line of another wall facing the same way is on that wall too. */
const COPLANAR = 0.05;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const positive = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v) && v > 0;

/** A facade rule the geometry can use; checkProfile reports the others. */
function usableRule(r: unknown): r is FacadeRule {
  return isObject(r) && isObject(r.window) && positive(r.window.width) && positive(r.window.height);
}

function usableDoor(d: unknown): d is DoorSpec {
  return isObject(d) && isPoint(d.wall) && positive(d.width) && positive(d.height) && WINDOW_SHAPES.includes(d.shape as never);
}

/** The world point `u` metres along a wall from `wall.a`. */
function along(wall: Wall, u: number): XZ {
  return [wall.a[0] + ((wall.b[0] - wall.a[0]) * u) / wall.length, wall.a[1] + ((wall.b[1] - wall.a[1]) * u) / wall.length];
}

/** True when the framed outlines of two openings on one wall touch or cross. */
function overlap(a: Opening, b: Opening): boolean {
  return Math.abs(a.u - b.u) < (a.width + b.width) / 2 + 2 * FRAME_WIDTH
    && a.bottom - FRAME_WIDTH < b.bottom + b.height + FRAME_WIDTH
    && b.bottom - FRAME_WIDTH < a.bottom + a.height + FRAME_WIDTH;
}

/**
 * True when another part covers the opening's spot, tested at the opening's centre:
 *  - just outside the wall is inside another part that reaches above the opening's bottom (the opening would be
 *    hidden in it, or poke through its roof);
 *  - or just inside the wall is in a taller part that just outside is not: that part has a coincident wall, which
 *    draws this spot instead (on equal tops the lower part index draws it).
 */
function hidden(rb: ResolvedBuilding, wall: Wall, o: Opening): boolean {
  const [x, z] = along(wall, o.u);
  const [nx, nz] = wall.normal;
  const outside: XZ = [x + nx * PROBE, z + nz * PROBE];
  const inside: XZ = [x - nx * PROBE, z - nz * PROBE];
  const own = rb.parts[wall.part]!;
  return rb.parts.some((q, i) => {
    if (i === wall.part) return false;
    const out = pointInPart(q, outside);
    if (out) return q.top > o.bottom && q.base < o.bottom + o.height;
    return pointInPart(q, inside) && (q.top > own.top || (q.top === own.top && i < wall.part));
  });
}

/** World y a wall's windows and wall parts count from by default: the ground at the wall's middle, never below the wall's base. */
export function wallGround(wall: Wall, groundAt: (x: number, z: number) => number): number {
  return Math.max(wall.base, groundAt((wall.a[0] + wall.b[0]) / 2, (wall.a[1] + wall.b[1]) / 2));
}

/**
 * Every window and door the profile asks for, on its wall, minus the ones another part hides.
 * Facade rules, doors and fields of the wrong type are skipped (checkProfile reports them).
 */
export function planOpenings(rb: ResolvedBuilding, profile: BuildingProfile, groundAt: (x: number, z: number) => number): { wall: Wall; opening: Opening }[] {
  const walls = buildingWalls(rb);

  // Later rules win; a rule with `add` joins the rules already on the wall instead.
  const rules = new Map<Wall, FacadeRule[]>();
  for (const rule of list(profile.facades)) {
    if (!usableRule(rule)) continue;
    for (const wall of selectWalls(rb, walls, rule)) {
      if (rule.add === true) rules.set(wall, [...(rules.get(wall) ?? []), rule]);
      else rules.set(wall, [rule]);
    }
  }

  // Each door goes on its nearest wall (the taller one of coincident walls), at the projection of its point,
  // kept inside the wall, on the ground at its own position.
  const placed: { wall: Wall; door: WallDoor }[] = [];
  for (const spec of list(profile.doors)) {
    if (!usableDoor(spec)) continue;
    const p = toWorld(rb, spec.wall);
    const near = nearestWall(walls, p);
    if (!near) continue;
    const { wall } = near;
    const projected = ((p[0] - wall.a[0]) * (wall.b[0] - wall.a[0]) + (p[1] - wall.a[1]) * (wall.b[1] - wall.a[1])) / wall.length;
    const lo = spec.width / 2;
    const hi = wall.length - spec.width / 2;
    const u = lo > hi ? wall.length / 2 : Math.min(hi, Math.max(lo, projected));
    const ground = Math.max(wall.base, groundAt(...along(wall, u)));
    const opening: Opening = { u, bottom: ground, width: spec.width, height: spec.height, shape: spec.shape, door: true };
    if (!hidden(rb, wall, opening)) placed.push({ wall, door: { u, spec, ground } });
  }

  /** This wall's doors, plus the doors of coincident walls (as twins, in this wall's u). */
  const doorsFor = (wall: Wall): WallDoor[] => {
    const out: WallDoor[] = [];
    const dir: XZ = [(wall.b[0] - wall.a[0]) / wall.length, (wall.b[1] - wall.a[1]) / wall.length];
    for (const { wall: other, door } of placed) {
      if (other === wall) { out.push(door); continue; }
      if (other.normal[0] * wall.normal[0] + other.normal[1] * wall.normal[1] < 1 - 1e-6) continue;
      const [x, z] = along(other, door.u);
      const dx = x - wall.a[0];
      const dz = z - wall.a[1];
      if (Math.abs(dx * wall.normal[0] + dz * wall.normal[1]) > COPLANAR) continue;
      out.push({ ...door, u: dx * dir[0] + dz * dir[1], twin: true });
    }
    return out;
  };

  const out: { wall: Wall; opening: Opening }[] = [];
  for (const wall of walls) {
    const [first = null, ...added] = rules.get(wall) ?? [];
    const wallDoors = doorsFor(wall);
    if (!first && !wallDoors.some((d) => !d.twin)) continue;
    const ground = wallGround(wall, groundAt);
    let openings = layoutWall(wall, ground, first, wallDoors);
    for (const rule of added) {
      const windows = layoutWall(wall, ground, rule, wallDoors).filter((o) => !o.door);
      openings = [...openings.filter((o) => o.door || !windows.some((w) => overlap(o, w))), ...windows];
    }
    for (const opening of openings) {
      if (!WINDOW_SHAPES.includes(opening.shape)) continue;
      if (opening.door || !hidden(rb, wall, opening)) out.push({ wall, opening });
    }
  }
  return out;
}

/** An edge's key whichever way round it is walked, to millimetres. */
const edgeKey = (a: XZ, b: XZ): string => {
  const [p, q] = [`${a[0].toFixed(3)},${a[1].toFixed(3)}`, `${b[0].toFixed(3)},${b[1].toFixed(3)}`].sort();
  return `${p} ${q}`;
};

/** The colour of every wall the profile's `wallColours` select (later entries win); undefined when there is none. Entries of the wrong type are skipped. */
export function profileWallColours(rb: ResolvedBuilding, profile: BuildingProfile): WallColourOf | undefined {
  const walls = buildingWalls(rb);
  const byEdge = new Map<string, Color>();
  for (const entry of list(profile.wallColours)) {
    if (!isObject(entry) || typeof entry.colour !== 'string') continue;
    const hex = parseColour(entry.colour);
    if (hex === null) continue;
    const colour = new Color(hex);
    for (const wall of selectWalls(rb, walls, entry as unknown as WallColour)) byEdge.set(edgeKey(wall.a, wall.b), colour);
  }
  return byEdge.size > 0 ? (a, b) => byEdge.get(edgeKey(a, b)) : undefined;
}

/** The context a roof part is built in: colours from the look, positions from the resolved building. */
export function partContext(builder: GeometryBuilder, rb: ResolvedBuilding, look: Look, groundAt: (x: number, z: number) => number): PartContext {
  const highest = (indices: readonly number[]) => Math.max(...indices.map((i) => rb.parts[i]!.top));
  const topAt = (p: LocalXZ): number => {
    const here = isPoint(p) ? partsAt(rb, p) : [];
    if (here.length > 0) return highest(here);
    return rb.parts.length > 0 ? highest(rb.parts.map((_, i) => i)) : rb.baseY;
  };
  return {
    builder, rb,
    colour: (spec, fallback) => new Color((typeof spec.colour === 'string' ? parseColour(spec.colour) : null) ?? look[fallback]),
    at: (p) => toWorld(rb, p),
    topAt,
    y: (spec, p) => (typeof spec.y === 'number' && Number.isFinite(spec.y) ? rb.baseY + spec.y : topAt(p)),
    // A point picks the innermost part that contains it, e.g. the tower rather than the podium around it.
    partIndices: (points) => innermostParts(rb, points),
    groundOf: (wall) => wallGround(wall, groundAt),
  };
}

/**
 * Windows and doors for every wall the profile names (filling the holes openingHoles cuts), then the roof parts.
 * `colourOf` is the profile's wall colours, for the reveals; `openings` is planOpenings' answer, when it is at hand.
 * `far` builds the simplified body's details instead (design doc 5.16.7), for walls without holes: a flat glass pane per
 * opening (addFarOpening) and only the roof parts marked far. `solid` builds what people bump into (design doc 5.22): no
 * windows and doors, and the roof parts that are solid.
 */
export function decorateBuilding(builder: GeometryBuilder, rb: ResolvedBuilding, profile: BuildingProfile, look: Look, groundAt: (x: number, z: number) => number, colourOf?: WallColourOf, openings = planOpenings(rb, profile, groundAt), far = false, solid = false): void {
  const trim = new Color(look.trim), glass = new Color(look.glass), wall = new Color(look.wall);
  for (const { wall: w, opening } of openings) {
    if (far) addFarOpening(builder, w, opening, glass, wallGround(w, groundAt));
    else addOpening(builder, w, opening, { trim, glass, wall: colourOf?.(w.a, w.b) ?? wall }, wallGround(w, groundAt));
  }
  buildRoofParts(Array.isArray(profile.roofParts) ? profile.roofParts : [], partContext(builder, rb, look, groundAt), solid ? 'solid' : far ? 'far' : 'full');
}

/** A directed edge's key, to millimetres. */
const directedKey = (a: XZ, b: XZ): string => `${a[0].toFixed(3)},${a[1].toFixed(3)} ${b[0].toFixed(3)},${b[1].toFixed(3)}`;

/** Walls this close to parallel (cosine of the angle between their normals, about 5°) can close each other's holes. */
const PARALLEL = Math.cos((5 * Math.PI) / 180);

/**
 * The holes the openings cut, keyed by directed edge; an edge walked the other way round maps u to length − u.
 * An opening also cuts every other wall that faces (nearly) the same way and crosses its line of sight between
 * PROBE in front of it and the glass REVEAL_DEPTH behind it: the coincident or near-coincident wall of another part
 * would otherwise close the hole. addWalls clips each hole to its wall and drops what misses it.
 */
export function openingHoles(rb: ResolvedBuilding, openings: readonly { wall: Wall; opening: Opening }[]): WallHolesOf | undefined {
  if (openings.length === 0) return undefined;
  const walls = buildingWalls(rb);
  /** The walls facing nearly a wall's way, by its directed edge (matched by geometry: `openings` has its own Wall objects). */
  const parallel = new Map<string, Wall[]>();
  const byEdge = new Map<string, WallHole[]>();
  const add = (wall: Wall, hole: WallHole) => {
    const key = directedKey(wall.a, wall.b);
    const holes = byEdge.get(key);
    if (holes) holes.push(hole);
    else byEdge.set(key, [hole]);
  };
  for (const { wall, opening } of openings) {
    const outline = windowOutline(opening.shape, opening.width, opening.height);
    if (outline.length < 3) continue;
    const [x, z] = along(wall, opening.u);
    const own = directedKey(wall.a, wall.b);
    let others = parallel.get(own);
    if (!others) parallel.set(own, others = walls.filter((o) => o.normal[0] * wall.normal[0] + o.normal[1] * wall.normal[1] >= PARALLEL));
    add(wall, { u: opening.u, bottom: opening.bottom, outline });
    const cut = new Set<string>([own]);   // coincident parts can repeat an edge: one hole per edge is enough
    for (const other of others) {
      const key = directedKey(other.a, other.b);
      if (cut.has(key)) continue;
      // How far the opening's centre is in front of the other wall's plane.
      const ahead = (x - other.a[0]) * other.normal[0] + (z - other.a[1]) * other.normal[1];
      if (ahead < -PROBE || ahead > REVEAL_DEPTH) continue;
      const u = ((x - other.a[0]) * (other.b[0] - other.a[0]) + (z - other.a[1]) * (other.b[1] - other.a[1])) / other.length;
      if (u < -opening.width || u > other.length + opening.width) continue;
      cut.add(key);
      add(other, { u, bottom: opening.bottom, outline });
    }
  }
  return (a, b) => {
    const forward = byEdge.get(directedKey(a, b));
    if (forward) return forward;
    const backward = byEdge.get(directedKey(b, a));
    if (!backward) return undefined;
    // Walked b → a, the wall's u runs the other way and so does the outline's.
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return backward.map((h) => ({ u: length - h.u, bottom: h.bottom, outline: h.outline.map(([u, v]) => [-u, v] as const).reverse() }));
  };
}

/** What failed: resolving the profile's look (colours, style, wall colours) or building its details (windows, doors, roof parts). */
export type ProfileStage = 'look' | 'details';
/** Called with the profile's slug when a profile breaks the build of its building; once per building and stage. */
export type ProfileErrorHandler = (slug: string, error: unknown, stage: ProfileStage) => void;

/** The line that reports it. */
export const profileErrorLine = (...[slug, error, stage]: Parameters<ProfileErrorHandler>): string => {
  const message = error instanceof Error ? error.message : String(error);
  return stage === 'look'
    ? `profile "${slug}": its look could not be resolved (${message}); the building keeps its OSM colours`
    : `profile "${slug}": could not add its details (${message}); the building keeps its plain walls and roof`;
};

const warnProfileError: ProfileErrorHandler = (slug, error, stage) => console.warn(profileErrorLine(slug, error, stage));

/**
 * The window grid id of a profiled building's walls: blank's own grid (no shader windows: the profile draws its own)
 * with the profile's `surface` and `mortar`; undefined (the style's own grid, as before) when it names no surface.
 * A surface or mortar that is not usable counts as absent (checkProfile reports it).
 */
export function profileWallGrid(p: BuildingProfile, grids: FacadeGridTable): number | undefined {
  const surface = (p as { surface?: unknown }).surface;
  if (!WALL_SURFACES.includes(surface as WallSurface)) return undefined;
  const mortar = (p as { mortar?: unknown }).mortar;
  return grids.idOf({ ...styleGrid('blank'), surface: surface as WallSurface, mortar: typeof mortar === 'string' && /^#[0-9a-fA-F]{6}$/.test(mortar) ? mortar : null }, 'blank');
}

/**
 * Shared by the game and the preview page: matched buildings get the profile's colours and details, with their windows
 * and doors cut into the walls (and no automatic roof, plinth, coping or colour changes), the others get the baseline;
 * `groundAt` also places the plinths. `grids` is the window grid table the chunks are built with: pass the one the building
 * material was made with.
 * A profile that throws never stops the build: `onError` hears about it once (default: a console warning) and the building stays plain.
 * Details are built apart and only added to the chunk when they all built, so a failure leaves nothing half-drawn.
 * `far` gives the options of the simplified body (design doc 5.16.7): no holes in the walls, and decorateBuilding's far details.
 * `solid` gives those of the body people bump into (5.22): no holes either, and decorateBuilding's solid details.
 */
export function profileBuildOptions(matched: ReadonlyMap<string, LoadedProfile>, groundAt: (x: number, z: number) => number, onError: ProfileErrorHandler = warnProfileError, grids = new FacadeGridTable(), far = false, solid = false): Required<BuildOptions> {
  const reported = new Set<string>();
  const report = (b: PackBuilding, slug: string, err: unknown, stage: ProfileStage) => {
    const key = `${b.id} ${stage}`;
    if (reported.has(key)) return;
    reported.add(key);
    onError(slug, err, stage);
  };
  /** A building's details, built apart (see decorate). */
  const buildDetails = (b: PackBuilding, lp: LoadedProfile, look: Look) => {
    const details = new GeometryBuilder(grids);
    const rb = resolveBuilding(b);
    const openings = solid ? [] : planOpenings(rb, lp.profile, groundAt);
    decorateBuilding(details, rb, lp.profile, look, groundAt, options.wallColours(b), openings, far, solid);
    return { details, rb, openings };
  };
  /** Details holesFor built, waiting for decorate, with the look they were built in. */
  const built = new WeakMap<PackBuilding, { look: string; details: GeometryBuilder }>();
  /** Buildings whose details built but whose holes could not be cut, with the error: decorate adds nothing to them. */
  const holesFailed = new WeakMap<PackBuilding, unknown>();
  const options: Required<BuildOptions> = {
    lookFor: (b: PackBuilding) => {
      const lp = matched.get(b.id);
      if (!lp) return undefined;
      try {
        return profileOverrides(lp.profile);
      } catch (err) {
        report(b, lp.slug, err, 'look');
        return undefined;
      }
    },
    wallColours: (b: PackBuilding) => {
      const lp = matched.get(b.id);
      if (!lp) return undefined;
      try {
        return profileWallColours(resolveBuilding(b), lp.profile);
      } catch (err) {
        report(b, lp.slug, err, 'look');
        return undefined;
      }
    },
    decorate: (b: PackBuilding, builder: GeometryBuilder, look: Look) => {
      const lp = matched.get(b.id);
      if (!lp) return;
      if (far || solid) {
        // No holes were cut, so nothing was built early: build the details here, and add them only when they all built.
        let scratch: GeometryBuilder;
        try {
          scratch = buildDetails(b, lp, look).details;
        } catch (err) {
          report(b, lp.slug, err, 'details');
          return;
        }
        builder.append(scratch);
        return;
      }
      if (holesFailed.has(b)) {
        // Fillings on walls without holes would show frames and sills round blank wall: keep the building plain.
        report(b, lp.slug, holesFailed.get(b), 'details');
        holesFailed.delete(b);
        return;
      }
      const early = built.get(b);
      built.delete(b);
      if (early && early.look === JSON.stringify(look)) {
        builder.append(early.details);
        return;
      }
      let scratch: GeometryBuilder;
      try {
        scratch = buildDetails(b, lp, look).details;
      } catch (err) {
        report(b, lp.slug, err, 'details');
        return;
      }
      builder.append(scratch);
    },
    holesFor: (b: PackBuilding) => {
      const lp = matched.get(b.id);
      if (!lp || far || solid) return undefined;   // the simplified body's walls stay whole, and so do those people bump into
      try {
        // The details are built here, with the look the building will get, and kept for decorate: holes are only cut
        // when the details that fill them build too (decorate reports it when they do not), so a failure leaves
        // plain walls, not open ones.
        const look = resolveLook(b, options.lookFor(b));
        const { details, rb, openings } = buildDetails(b, lp, look);
        let holes: WallHolesOf | undefined;
        try {
          holes = openingHoles(rb, openings);
        } catch (err) {
          holesFailed.set(b, err);
          return undefined;
        }
        built.set(b, { look: JSON.stringify(look), details });
        return holes;
      } catch {
        return undefined;   // decorate builds the details again and reports the failure
      }
    },
    profiled: (b: PackBuilding) => matched.has(b.id),
    // Profiled buildings take holes, not bands; the others are left to the street profiles.
    bandsFor: () => undefined,
    // Profiled buildings draw their own roofs; the others keep the pack's unless a street entry changes it.
    roofFor: () => undefined,
    wallGrid: (b: PackBuilding) => {
      const lp = matched.get(b.id);
      return lp ? profileWallGrid(lp.profile, grids) : undefined;
    },
    groundAt,
    grids,
    far,
    solid,
  };
  return options;
}
