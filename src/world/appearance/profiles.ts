import { FACADE_STYLES } from '../facade-texture.ts';
import { WALL_SURFACES } from '../wall-surface.ts';
import type { LookOverrides } from './look.ts';
import { partDefs } from './part-registry.ts';
import type { BuildingProfile, FacadeRule, LocalXZ } from './profile.ts';
import { buildingWalls, innermostParts, isPoint, nearestWall, partsAt, selectWalls, toWorld } from './walls.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';
import { FRAME_WIDTH, WINDOW_SHAPES } from './windows.ts';

/** How far (m) a profile point may be from the wall it names. */
export const POINT_TOLERANCE = 3;

export interface LoadedProfile { slug: string; profile: BuildingProfile }   // slug = file name without .ts

/** Keyed by building id (`osm`). Two files for one building is an error that names both paths. */
export function collectProfiles(modules: Record<string, BuildingProfile>): Map<string, LoadedProfile> {
  const out = new Map<string, LoadedProfile>();
  const paths = new Map<string, string>();
  for (const [path, profile] of Object.entries(modules)) {
    const prior = paths.get(profile.osm);
    if (prior !== undefined) throw new Error(`Two profiles for building ${profile.osm}: ${prior} and ${path}`);
    paths.set(profile.osm, path);
    out.set(profile.osm, { slug: (path.split('/').pop() ?? path).replace(/\.ts$/, ''), profile });
  }
  return out;
}

export function loadProfiles(): Map<string, LoadedProfile> {
  return collectProfiles(import.meta.glob<BuildingProfile>('../profiles/*.ts', { eager: true, import: 'default' }));
}

/** Profiles whose building is in the pack, and a warning for each one whose building is not. */
export function matchProfiles(profiles: ReadonlyMap<string, LoadedProfile>, ids: ReadonlySet<string>): { matched: Map<string, LoadedProfile>; warnings: string[] } {
  const matched = new Map<string, LoadedProfile>();
  const warnings: string[] = [];
  for (const [osm, lp] of profiles) {
    if (ids.has(osm)) matched.set(osm, lp);
    else warnings.push(`profile "${lp.slug}": building ${osm} is not in the world pack`);
  }
  return { matched, warnings };
}

/** A profile that draws its own windows starts from a blank facade unless it names a style. */
export function profileOverrides(p: BuildingProfile): LookOverrides {
  const o: LookOverrides = {};
  if (p.wall !== undefined) o.wall = p.wall;
  if (p.roof !== undefined) o.roof = p.roof;
  if (p.trim !== undefined) o.trim = p.trim;
  if (p.glass !== undefined) o.glass = p.glass;
  const style = p.style ?? (p.facades && p.facades.length > 0 ? 'blank' : undefined);
  if (style !== undefined) o.style = style;
  return o;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const SIDES = ['n', 'e', 's', 'w'];
const fmt = (p: LocalXZ) => `[${p[0]}, ${p[1]}]`;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const quote = (v: unknown) => (typeof v === 'string' ? `"${v}"` : String(v));
const reason = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * English problems, each naming its field, e.g. "facades[0].walls[0] [12, -40] is 6.2 m from the nearest wall".
 * Profiles are hand-written, so any field may hold the wrong type: that is a reported problem, never a throw.
 */
export function checkProfile(p: BuildingProfile, rb: ResolvedBuilding): string[] {
  const problems: string[] = [];
  const walls = buildingWalls(rb);

  const colour = (field: string, value: unknown) => {
    if (value !== undefined && !(typeof value === 'string' && HEX.test(value))) problems.push(`${field} ${quote(value)} must be #rrggbb`);
  };
  const positive = (field: string, value: unknown) => {
    if (value !== undefined && !(typeof value === 'number' && Number.isFinite(value) && value > 0)) problems.push(`${field} ${String(value)} must be a positive number`);
  };
  const nonNegative = (field: string, value: unknown) => {
    if (value !== undefined && !(typeof value === 'number' && Number.isFinite(value) && value >= 0)) problems.push(`${field} ${String(value)} must not be negative`);
  };
  const required = (field: string, value: unknown, check: (field: string, value: unknown) => void) => {
    if (value === undefined) problems.push(`${field} is required`);
    else check(field, value);
  };
  const oneOf = (field: string, value: unknown, allowed: readonly string[]) => {
    if (!(typeof value === 'string' && allowed.includes(value))) problems.push(`${field} ${quote(value)} must be one of ${allowed.join(', ')}`);
  };
  /** The valid points of an optional list; problems for the rest. */
  const points = (field: string, value: unknown): LocalXZ[] => {
    if (value === undefined) return [];
    if (!Array.isArray(value)) { problems.push(`${field} must be a list of [x, z] points`); return []; }
    const out: LocalXZ[] = [];
    value.forEach((pt, j) => {
      if (isPoint(pt)) out.push(pt);
      else problems.push(`${field}[${j}] must be an [x, z] point`);
    });
    return out;
  };
  const list = (field: string, value: unknown): unknown[] => {
    if (value === undefined) return [];
    if (Array.isArray(value)) return value;
    problems.push(`${field} must be a list`);
    return [];
  };
  const onWall = (field: string, pt: LocalXZ, among: readonly Wall[] = walls, within = POINT_TOLERANCE) => {
    const near = nearestWall(among, toWorld(rb, pt));
    if (!near) problems.push(`${field} ${fmt(pt)} has no wall to match: the building has none`);
    else if (near.distance > within) problems.push(`${field} ${fmt(pt)} is ${near.distance.toFixed(1)} m from the nearest wall`);
  };
  /** Runs one item's checks; a check that throws anyway becomes a problem. */
  const guard = (field: string, run: () => void) => {
    try { run(); } catch (err) { problems.push(`${field} could not be checked: ${reason(err)}`); }
  };

  colour('wall', p.wall);
  colour('roof', p.roof);
  colour('trim', p.trim);
  colour('glass', p.glass);
  if (p.style !== undefined) oneOf('style', p.style, FACADE_STYLES);
  if (p.surface !== undefined) oneOf('surface', p.surface, WALL_SURFACES);
  colour('mortar', p.mortar);

  const defs = partDefs();
  list('roofParts', p.roofParts).forEach((part, i) => guard(`roofParts[${i}]`, () => {
    const at = `roofParts[${i}]`;
    if (!isObject(part)) { problems.push(`${at} must be an object`); return; }
    colour(`${at}.colour`, part.colour);
    positive(`${at}.reach`, part.reach);
    const within = typeof part.reach === 'number' ? part.reach : POINT_TOLERANCE;
    const def = typeof part.type === 'string' ? defs.get(part.type) : undefined;
    if (!def) {
      problems.push(`${at}.type ${quote(part.type)} is not a known roof part`);
      return;
    }
    const spec = part as never;
    for (const [label, pt, mode] of def.points(spec)) {
      if (partsAt(rb, pt).length > 0) continue;
      if (mode === 'inside') problems.push(`${at}.${label} ${fmt(pt)} is not inside any part of the building`);
      else onWall(`${at}.${label}`, pt, walls, within);
    }
    for (const message of def.check?.(spec) ?? []) problems.push(`${at}.${message}`);
  }));

  /** The fields every wall selector shares (parts, walls, sides, minLength), and whether it selects any wall. */
  const selector = (at: string, f: Record<string, unknown>) => {
    const parts = points(`${at}.parts`, f.parts);
    parts.forEach((pt, j) => {
      if (partsAt(rb, pt).length === 0) problems.push(`${at}.parts[${j}] ${fmt(pt)} is not inside any part of the building`);
    });
    // Explicit walls are looked for among the walls of the chosen parts, as selectWalls does.
    const chosen = f.parts === undefined ? null : new Set(innermostParts(rb, parts));
    const pool = chosen ? walls.filter((w) => chosen.has(w.part)) : walls;
    points(`${at}.walls`, f.walls).forEach((pt, j) => onWall(`${at}.walls[${j}]`, pt, pool));
    if (f.sides !== undefined) {
      if (!Array.isArray(f.sides)) problems.push(`${at}.sides must be a list of n, e, s, w`);
      else f.sides.forEach((side, j) => { if (!SIDES.includes(side as string)) oneOf(`${at}.sides[${j}]`, side, SIDES); });
    }
    nonNegative(`${at}.minLength`, f.minLength);
    if (selectWalls(rb, walls, f as unknown as FacadeRule).length === 0) problems.push(`${at} selects no walls`);
  };

  list('facades', p.facades).forEach((f, i) => guard(`facades[${i}]`, () => {
    const at = `facades[${i}]`;
    if (!isObject(f)) { problems.push(`${at} must be an object`); return; }
    selector(at, f);
    const w = f.window;
    if (w === undefined) problems.push(`${at}.window is required`);
    else if (!isObject(w)) problems.push(`${at}.window must be { shape, width, height, spacing }`);
    else {
      oneOf(`${at}.window.shape`, w.shape, WINDOW_SHAPES);
      required(`${at}.window.width`, w.width, positive);
      required(`${at}.window.height`, w.height, positive);
      required(`${at}.window.spacing`, w.spacing, positive);
      nonNegative(`${at}.window.margin`, w.margin);
    }
    required(`${at}.firstSill`, f.firstSill, nonNegative);
    required(`${at}.floorHeight`, f.floorHeight, positive);
    positive(`${at}.rows`, f.rows);
    if (typeof f.rows === 'number' && f.rows > 0 && !Number.isInteger(f.rows)) problems.push(`${at}.rows ${f.rows} must be a whole number`);
    if (f.datum !== undefined && f.datum !== 'ground' && f.datum !== 'base') problems.push(`${at}.datum ${quote(f.datum)} must be ground or base`);
    if (f.add !== undefined && typeof f.add !== 'boolean') problems.push(`${at}.add ${quote(f.add)} must be true or false`);

    // Sizes that are each fine but overlap: frames side by side, or rows into each other.
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
    const win: Record<string, unknown> = isObject(w) ? w : {};
    const width = n(win.width), height = n(win.height), spacing = n(win.spacing), floorHeight = n(f.floorHeight);
    if (width !== null && spacing !== null && spacing < width + 2 * FRAME_WIDTH) {
      problems.push(`${at}.window.spacing ${spacing} is less than the window width plus its frames (${+(width + 2 * FRAME_WIDTH).toFixed(2)} m): columns overlap`);
    }
    if (height !== null && floorHeight !== null && floorHeight < height + 2 * FRAME_WIDTH) {
      problems.push(`${at}.floorHeight ${floorHeight} is less than the window height plus its frames (${+(height + 2 * FRAME_WIDTH).toFixed(2)} m): rows overlap`);
    }
  }));

  list('wallColours', p.wallColours).forEach((c, i) => guard(`wallColours[${i}]`, () => {
    const at = `wallColours[${i}]`;
    if (!isObject(c)) { problems.push(`${at} must be an object`); return; }
    required(`${at}.colour`, c.colour, colour);
    selector(at, c);
  }));

  list('doors', p.doors).forEach((d, i) => guard(`doors[${i}]`, () => {
    const at = `doors[${i}]`;
    if (!isObject(d)) { problems.push(`${at} must be an object`); return; }
    if (isPoint(d.wall)) onWall(`${at}.wall`, d.wall);
    else problems.push(`${at}.wall must be an [x, z] point`);
    required(`${at}.width`, d.width, positive);
    required(`${at}.height`, d.height, positive);
    oneOf(`${at}.shape`, d.shape, WINDOW_SHAPES);
  }));

  return problems;
}
