import type { PackBuilding, PackRoof } from '../pack-format.ts';
import { WINDOW_HEADS } from '../facade-windows.ts';
import { fitDoors, fitWindow, frontSpan, mainWall, type StreetGable } from './archetype-kit.ts';
import { archetypeDefs } from './archetype-registry.ts';
import { oneOf as oneOfField, nonNegativeFields, positiveFields } from './primitives.ts';
import { checkProfile, POINT_TOLERANCE } from './profiles.ts';
import type { BuildingProfile } from './profile.ts';
import { floorsFromOf, frontWalls, MAX_PANES, planFloors, type PlacedWindow } from './street-facade.ts';
import { doorProblems } from './street-doors.ts';
import { STREET_MATERIALS, type StreetEntry } from './street-profile.ts';
import { FALSE_FRONT_OUTLINES, gablesOn, pitchOr, ROOF_SHAPES } from './street-roof.ts';
import { orientedRect } from './oriented-rect.ts';
import { isPoint, nearestWall, toWorld, buildingWalls } from './walls.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';

export interface LoadedEntry { file: string; entry: StreetEntry }   // file = name without .ts

const fileName = (path: string) => (path.split('/').pop() ?? path).replace(/\.ts$/, '');
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Keyed by building id (`osm`). A building in two entries (in one file or two) is an error that names both paths. Street files export an array of entries. */
export function collectStreetEntries(modules: Record<string, unknown>): Map<string, LoadedEntry> {
  const out = new Map<string, LoadedEntry>();
  const paths = new Map<string, string>();
  for (const [path, list] of Object.entries(modules)) {
    if (!Array.isArray(list)) throw new Error(`Street file ${path} must export an array of entries as its default export`);
    list.forEach((entry: unknown, i) => {
      if (!isObject(entry) || typeof entry.osm !== 'string') throw new Error(`Street file ${path}: entry ${i} must be an object with a string osm`);
      const prior = paths.get(entry.osm);
      if (prior !== undefined) throw new Error(`Two street entries for building ${entry.osm}: ${prior} and ${path}`);
      paths.set(entry.osm, path);
      out.set(entry.osm, { file: fileName(path), entry: entry as unknown as StreetEntry });
    });
  }
  return out;
}

export function loadStreetEntries(): Map<string, LoadedEntry> {
  return collectStreetEntries(import.meta.glob<unknown>('../streets/*.ts', { eager: true, import: 'default' }));
}

/**
 * The entries that can be drawn, and a warning for each one dropped: its building is not in the pack, is outside the
 * play area (not `core`), or has a full profile, which wins. A campus building without a full profile can take a
 * street entry until it gets one (spec 5.15).
 */
export function matchStreetEntries(
  entries: ReadonlyMap<string, LoadedEntry>, buildings: readonly PackBuilding[], profiled: ReadonlySet<string>,
): { matched: Map<string, LoadedEntry>; warnings: string[] } {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const matched = new Map<string, LoadedEntry>();
  const warnings: string[] = [];
  for (const [osm, le] of entries) {
    const warn = (why: string) => warnings.push(`street "${le.file}" ${osm}: ${why}`);
    const b = byId.get(osm);
    if (!b) warn('the building is not in the world pack');
    else if (!b.core) warn('the building is outside the play area');
    else if (profiled.has(osm)) warn('the building has a full profile, which wins over a street entry');
    else matched.set(osm, le);
  }
  return { matched, warnings };
}

/** The pack's roof of each part, by part index (PackPart.roof); absent = flat or unknown. */
type PackRoofs = readonly (PackRoof | undefined)[];

const HEX = /^#[0-9a-fA-F]{6}$/;
const MATERIALS = STREET_MATERIALS;
const SHAPES = ['rect', 'arch'];
const quote = (v: unknown) => (typeof v === 'string' ? `"${v}"` : String(v));
const reason = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * The street walls as the checks see them: the walls, the street walls `front` picks, and the gables over them
 * (gablesOn). Where the entry's roofShape writes its `eave`, the main street wall's part ends there (counted from the
 * wall's foot, never above the part's top), as the game draws it, and its gables stand on it; without a written eave the
 * roof's height is the pack's: given the pack's roofs (`roofs`, by part), a part under one ends at its eave, as the game
 * draws it; without them the walls keep the part's top. No gables are known without a written eave.
 * Undefined when `front` is unusable (reported on its own).
 */
function streetOf(e: StreetEntry, rb: ResolvedBuilding, roofs: PackRoofs = []): { walls: Wall[]; front: Wall[]; gables: StreetGable[] } | undefined {
  const entry = e as unknown as { front?: unknown; roofShape?: unknown };
  if (!isPoint(entry.front)) return undefined;
  const massing = buildingWalls(rb);
  const near = nearestWall(massing, toWorld(rb, entry.front));
  if (!near || near.distance > POINT_TOLERANCE) return undefined;
  // A part under a pack roof is drawn up to the roof's eave, not to its top (as archetypeContext: even where the eave is above it).
  const walls = massing.map((w) => {
    const roof = roofs[w.part];
    return roof ? { ...w, top: rb.baseY + roof.eave / 10 } : w;
  });
  const nearWall = walls[massing.indexOf(near.wall)]!;
  const front = frontWalls(walls, nearWall);
  const spec = entry.roofShape;
  const main = mainWall({ front });
  const part = main ? rb.parts[main.part] : undefined;
  if (!isObject(spec) || !ROOF_SHAPES.includes(spec.shape as never) || typeof spec.eave !== 'number' || !(spec.eave > 0) || !main || !part) return { walls, front, gables: [] };
  const top = Math.min(main.base + spec.eave, part.top);
  const drawn = walls.map((w) => (w.part === main.part ? { ...w, top } : w));
  const street = frontWalls(drawn, drawn[walls.indexOf(nearWall)]!);
  return { walls: drawn, front: street, gables: gablesOn(spec, street, mainWall({ front: street })!, part.ring, top) };
}

/**
 * Where the entry's floors put their windows on the street walls, as the game would (fitWindow), except that the ground
 * is unknown here: heights count from each wall's foot (the ground is never below it, so a window the game finds above
 * the wall can still pass here; the game reports it then). Also windows of one floor that overlap. Nothing when `front`
 * is unusable (reported on its own).
 */
function floorPlacement(e: StreetEntry, rb: ResolvedBuilding, roofs: PackRoofs, def: Parameters<typeof floorsFromOf>[1]): string[] {
  const known = streetOf(e, rb, roofs);
  if (!known) return [];
  const street = known.front;
  const frontage = frontSpan({ front: street }).length;
  const plan = planFloors(e, frontage, floorsFromOf(e, def));
  if (!plan) return [];
  const problems: string[] = [];
  const byFloor = new Map<number, PlacedWindow[]>();
  for (const w of plan.windows) {
    const fit = fitWindow(w, street, frontage, (wall) => wall.base, known.gables);
    if ('problem' in fit) problems.push(fit.problem.replace(/; it is not drawn$/, ''));
    const list = byFloor.get(w.floor) ?? [];
    const other = list.find((x) => Math.min(x.at + x.width / 2, w.at + w.width / 2) - Math.max(x.at - x.width / 2, w.at - w.width / 2) > 1e-6);
    if (other) problems.push(`floors[${w.floor}].windows[${w.index}] overlaps floors[${w.floor}].windows[${other.index}]`);
    list.push(w);
    byFloor.set(w.floor, list);
  }
  return problems;
}

/**
 * Where the entry's doors go on the street walls, as the game would (fitDoors), with heights from each wall's foot (the
 * ground is unknown here, see floorPlacement) and a low-rise's door size where a door gives none (the archetype's
 * defaults are known only when it draws): the game reports what this cannot see.
 */
function doorPlacement(e: StreetEntry, rb: ResolvedBuilding, roofs: PackRoofs, def: Parameters<typeof floorsFromOf>[1] | undefined): string[] {
  const street = streetOf(e, rb, roofs)?.front;
  if (!street) return [];
  const { problems } = fitDoors(e, street, mainWall({ front: street }), (wall) => wall.base, undefined, { trim: '#000000', glass: '#000000' }, def);
  return problems.map((p) => p.replace(/; it is not drawn$/, ''));
}

/**
 * The mouldings' courses that stand above the street walls' tops, as the game would find them (drawMouldings), with
 * heights counted from each wall's foot (the ground is unknown here, see floorPlacement; the game reports what this cannot
 * see). Nothing when `front` is unusable (reported on its own).
 */
function coursePlacement(e: StreetEntry, rb: ResolvedBuilding, roofs: PackRoofs): string[] {
  const entry = e as unknown as { mouldings?: { courses?: unknown } };
  const courses = entry.mouldings?.courses;
  const known = Array.isArray(courses) ? streetOf(e, rb, roofs) : undefined;
  if (!known || !Array.isArray(courses)) return [];
  // Parts stacked on one street edge are one wall to the game: from the lowest foot to the tallest top.
  const edges: { base: number; top: number; a: ResolvedBuilding['origin']; b: ResolvedBuilding['origin'] }[] = [];
  for (const w of known.front) {
    const same = edges.find((x) => Math.hypot(x.a[0] - w.a[0], x.a[1] - w.a[1]) < 1e-3 && Math.hypot(x.b[0] - w.b[0], x.b[1] - w.b[1]) < 1e-3);
    if (same) { same.base = Math.min(same.base, w.base); same.top = Math.max(same.top, w.top); } else edges.push({ base: w.base, top: w.top, a: w.a, b: w.b });
  }
  const problems: string[] = [];
  courses.forEach((c: unknown, i) => {
    if (!isObject(c) || typeof c.at !== 'number' || !Number.isFinite(c.at) || c.at < 0) return;
    for (const edge of edges) {
      if (c.at >= edge.top - edge.base - 1e-6) {
        problems.push(`mouldings.courses[${i}] at ${+c.at.toFixed(2)} m is above the street wall's top (${+(edge.top - edge.base).toFixed(2)} m above its foot)`);
        break;
      }
    }
  });
  return problems;
}

/**
 * Where the entry's roofShape stands, as the game would find it (entryRoof, drawRoofExtras), with heights from the main
 * street wall's foot (the ground is unknown here, see floorPlacement; the game reports what this cannot see): an eave
 * above the part's top, front gables off the frontage, a mansard inset as deep as half the part. Nothing when `front` is
 * unusable (reported on its own).
 */
function roofPlacement(e: StreetEntry, rb: ResolvedBuilding): string[] {
  const entry = e as unknown as { front?: unknown; roofShape?: Record<string, unknown> };
  const spec = entry.roofShape;
  if (!isPoint(entry.front) || !isObject(spec)) return [];
  const walls = buildingWalls(rb);
  const near = nearestWall(walls, toWorld(rb, entry.front));
  if (!near || near.distance > POINT_TOLERANCE) return [];
  const front = frontWalls(walls, near.wall);
  const main = mainWall({ front });
  const part = main ? rb.parts[main.part] : undefined;
  if (!main || !part) return [];
  const problems: string[] = [];
  const fmt = (v: number) => +v.toFixed(2);
  if (typeof spec.eave === 'number' && spec.eave > 0 && spec.eave > part.top - main.base + 1e-6) {
    problems.push(`roofShape.eave ${fmt(spec.eave)} m is above the part's top (${fmt(part.top - main.base)} m above the street wall's foot)`);
  }
  if (Array.isArray(spec.gables)) {
    const frontage = frontSpan({ front }).length;
    spec.gables.forEach((g: unknown, i) => {
      if (!isObject(g) || typeof g.at !== 'number' || !Number.isFinite(g.at) || typeof g.width !== 'number' || !(g.width > 0)) return;
      if (g.at - g.width / 2 < -1e-6 || g.at + g.width / 2 > frontage + 1e-6) {
        problems.push(`roofShape.gables[${i}] at ${fmt(g.at)} m, ${fmt(g.width)} m wide, runs off the frontage (${fmt(frontage)} m)`);
      }
    });
  }
  const m = spec.mansard;
  if (spec.shape === 'mansard' && isObject(m) && typeof m.inset === 'number' && m.inset > 0) {
    const half = orientedRect(part.ring).halfWidth;
    if (m.inset >= half) problems.push(`roofShape.mansard.inset ${fmt(m.inset)} m must be less than half the part's width (${fmt(half)} m)`);
  }
  return problems;
}

/**
 * English problems, each naming its field, e.g. "bands[1].window.width 0 must be a positive number".
 * Entries are hand-written, so any field may hold the wrong type: that is a reported problem, never a throw. `roofs`, the
 * pack's roof of each part (PackPart.roof), lets the placement checks end a wall under a pack roof at its eave, as the game
 * draws it.
 */
export function checkStreetEntry(e: StreetEntry, rb: ResolvedBuilding, roofs: PackRoofs = []): string[] {
  const problems: string[] = [];
  const entry = e as unknown as Record<string, unknown>;
  const add = (...messages: string[]) => { problems.push(...messages); };
  const at = (prefix: string, messages: string[]) => add(...messages.map((m) => `${prefix}${m}`));
  const colour = (field: string, value: unknown) => {
    if (value !== undefined && !(typeof value === 'string' && HEX.test(value))) add(`${field} ${quote(value)} must be #rrggbb`);
  };
  const whole = (field: string, value: unknown) => {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0 && !Number.isInteger(value)) add(`${field} ${value} must be a whole number`);
  };
  /** Runs one item's checks; a check that throws anyway becomes a problem. */
  const guard = (field: string, run: () => void) => {
    try { run(); } catch (err) { add(`${field} could not be checked: ${reason(err)}`); }
  };

  const lintel = (field: string, value: unknown) => {
    if (value !== undefined && value !== 'none' && !(typeof value === 'string' && HEX.test(value))) add(`${field} ${quote(value)} must be #rrggbb or "none"`);
  };
  const required = (f: string, spec: Record<string, unknown>, names: readonly string[]) => {
    for (const name of names) if (spec[name] === undefined) add(`${f}.${name} is required`);
  };
  const panes = (field: string, value: unknown) => {
    if (value !== undefined && !(Array.isArray(value) && value.length === 2 && value.every((n) => Number.isInteger(n) && n >= 1 && n <= MAX_PANES))) {
      add(`${field} ${Array.isArray(value) ? `[${value.map(String).join(', ')}]` : quote(value)} must be [columns, rows], whole numbers from 1 to ${MAX_PANES}`);
    }
  };
  /** One floor's own fields and its windows' (a list of windows or a row). */
  const checkFloor = (f: string, floor: unknown) => {
    if (!isObject(floor)) { add(`${f} must be an object`); return; }
    required(f, floor, ['height', 'windows']);
    at(`${f}.`, positiveFields(floor, ['height']));
    at(`${f}.`, nonNegativeFields(floor, ['sill']));
    colour(`${f}.frame`, floor.frame);
    lintel(`${f}.lintel`, floor.lintel);
    const ws = floor.windows;
    if (Array.isArray(ws)) {
      ws.forEach((w: unknown, j) => {
        const g = `${f}.windows[${j}]`;
        if (!isObject(w)) { add(`${g} must be an object`); return; }
        required(g, w, ['at', 'width', 'height']);
        if (w.at !== undefined && !(typeof w.at === 'number' && Number.isFinite(w.at))) add(`${g}.at ${quote(w.at)} must be a number of metres`);
        at(`${g}.`, positiveFields(w, ['width', 'height']));
        at(`${g}.`, nonNegativeFields(w, ['sill']));
        at(`${g}.`, oneOfField(w, 'head', WINDOW_HEADS));
        panes(`${g}.panes`, w.panes);
        colour(`${g}.shutters`, w.shutters);
        colour(`${g}.frame`, w.frame);
        lintel(`${g}.lintel`, w.lintel);
      });
    } else if (isObject(ws)) {
      const g = `${f}.windows`;
      required(g, ws, ['count', 'width', 'height']);
      at(`${g}.`, positiveFields(ws, ['count', 'width', 'height']));
      whole(`${g}.count`, ws.count);
      at(`${g}.`, oneOfField(ws, 'head', WINDOW_HEADS));
      panes(`${g}.panes`, ws.panes);
      colour(`${g}.shutters`, ws.shutters);
    } else if (ws !== undefined) add(`${f}.windows must be a list of windows or { count, width, height }`);
  };

  /** The fields of `mouldings` (the courses' placement against the walls is checked apart: coursePlacement). */
  const checkMouldings = (m: unknown) => {
    if (!isObject(m)) { add('mouldings must be an object'); return; }
    const each = (name: string, run: (f: string, spec: Record<string, unknown>) => void) => {
      const v = m[name];
      if (v === undefined) return;
      if (!isObject(v)) add(`mouldings.${name} must be an object`);
      else run(`mouldings.${name}`, v);
    };
    each('cornice', (f, c) => {
      at(`${f}.`, positiveFields(c, ['height', 'out']));
      colour(`${f}.colour`, c.colour);
      const br = c.brackets;
      if (br !== undefined && br !== 'bays' && !(typeof br === 'number' && Number.isInteger(br) && br >= 1)) add(`${f}.brackets ${quote(br)} must be a whole number of brackets (1 or more) or "bays"`);
    });
    if (m.courses !== undefined) {
      if (!Array.isArray(m.courses)) add('mouldings.courses must be a list');
      else {
        m.courses.forEach((c: unknown, i) => {
          const f = `mouldings.courses[${i}]`;
          if (!isObject(c)) { add(`${f} must be an object`); return; }
          required(f, c, ['at']);
          at(`${f}.`, nonNegativeFields(c, ['at']));
          at(`${f}.`, positiveFields(c, ['height', 'out']));
          colour(`${f}.colour`, c.colour);
        });
        add(...coursePlacement(e, rb, roofs));
      }
    }
    each('pilasters', (f, p) => {
      const where = p.at;
      if (where === undefined) add(`${f}.at is required`);
      else if (Array.isArray(where)) where.forEach((x: unknown, i) => { if (!(typeof x === 'number' && Number.isFinite(x))) add(`${f}.at[${i}] ${quote(x)} must be a number of metres`); });
      else if (where !== 'ends' && where !== 'bays') add(`${f}.at ${quote(where)} must be "ends", "bays" or a list of metres`);
      at(`${f}.`, positiveFields(p, ['width', 'out', 'to']));
      at(`${f}.`, nonNegativeFields(p, ['from']));
      colour(`${f}.colour`, p.colour);
      if (typeof p.from === 'number' && typeof p.to === 'number' && p.to > 0 && p.to <= p.from) add(`${f}.to ${p.to} must be above from (${p.from} m)`);
    });
    each('quoins', (f, q) => {
      at(`${f}.`, positiveFields(q, ['width', 'height']));
      colour(`${f}.colour`, q.colour);
    });
    each('plinth', (f, p) => {
      required(f, p, ['height']);
      at(`${f}.`, positiveFields(p, ['height', 'out']));
      colour(`${f}.colour`, p.colour);
    });
  };

  /** The fields of `roofShape` (where it stands against the walls is checked apart: roofPlacement). */
  const pitch = (field: string, value: unknown) => {
    if (value !== undefined && pitchOr(value) === undefined) add(`${field} ${quote(value)} must be more than 0 and less than 90 degrees`);
  };
  const checkRoofShape = (r: unknown) => {
    if (!isObject(r)) { add('roofShape must be an object'); return; }
    if (r.shape === undefined) add('roofShape.shape is required');
    else at('roofShape.', oneOfField(r, 'shape', ROOF_SHAPES));
    at('roofShape.', positiveFields(r, ['eave']));
    pitch('roofShape.pitch', r.pitch);
    at('roofShape.', oneOfField(r, 'gableFill', MATERIALS));
    colour('roofShape.gableColour', r.gableColour);
    if (r.gables !== undefined) {
      if (!Array.isArray(r.gables)) add('roofShape.gables must be a list');
      else {
        r.gables.forEach((g: unknown, i) => {
          const f = `roofShape.gables[${i}]`;
          if (!isObject(g)) { add(`${f} must be an object`); return; }
          required(f, g, ['at', 'width']);
          if (g.at !== undefined && !(typeof g.at === 'number' && Number.isFinite(g.at))) add(`${f}.at ${quote(g.at)} must be a number of metres`);
          at(`${f}.`, positiveFields(g, ['width', 'depth']));
          pitch(`${f}.pitch`, g.pitch);
          at(`${f}.`, oneOfField(g, 'fill', MATERIALS));
          colour(`${f}.colour`, g.colour);
        });
      }
    }
    if (r.mansard !== undefined) {
      if (!isObject(r.mansard)) add('roofShape.mansard must be an object');
      else at('roofShape.mansard.', positiveFields(r.mansard, ['height', 'inset']));
      if (r.shape !== 'mansard') add('roofShape.mansard is only drawn with shape "mansard"');
    }
    if (r.falseFront !== undefined) {
      if (!isObject(r.falseFront)) add('roofShape.falseFront must be an object');
      else {
        required('roofShape.falseFront', r.falseFront, ['height']);
        at('roofShape.falseFront.', positiveFields(r.falseFront, ['height']));
        at('roofShape.falseFront.', oneOfField(r.falseFront, 'outline', FALSE_FRONT_OUTLINES));
      }
      if (r.shape !== 'false-front') add('roofShape.falseFront is only drawn with shape "false-front"');
    } else if (r.shape === 'false-front') add('roofShape.falseFront is required for a false front');
    add(...roofPlacement(e, rb));
  };

  const defs = archetypeDefs();
  const def = typeof entry.archetype === 'string' ? defs.get(entry.archetype) : undefined;
  if (!def) add(`archetype ${quote(entry.archetype)} is not a known archetype`);

  if (!isPoint(entry.front)) add('front must be an [x, z] point');
  else {
    const near = nearestWall(buildingWalls(rb), toWorld(rb, entry.front));
    if (!near) add(`front [${entry.front[0]}, ${entry.front[1]}] has no wall to match: the building has none`);
    else if (near.distance > POINT_TOLERANCE) add(`front [${entry.front[0]}, ${entry.front[1]}] is ${near.distance.toFixed(1)} m from the nearest wall`);
  }

  for (const field of ['wall', 'roof', 'trim', 'glass']) colour(field, entry[field]);
  add(...oneOfField(entry, 'material', MATERIALS));
  at('', positiveFields(entry, ['bays']));
  whole('bays', entry.bays);

  if (entry.bands !== undefined) {
    if (!Array.isArray(entry.bands)) add('bands must be a list');
    else {
      let below = 0;
      entry.bands.forEach((band: unknown, i) => guard(`bands[${i}]`, () => {
        const f = `bands[${i}]`;
        if (!isObject(band)) { add(`${f} must be an object`); return; }
        at(`${f}.`, positiveFields(band, ['to', 'floor', 'spacing']));
        at(`${f}.`, nonNegativeFields(band, ['firstSill']));
        at(`${f}.`, oneOfField(band, 'material', MATERIALS));
        colour(`${f}.colour`, band.colour);
        colour(`${f}.mortar`, band.mortar);
        if (typeof band.to === 'number' && Number.isFinite(band.to) && band.to > 0) {
          if (band.to <= below) add(`${f}.to ${band.to} must be above the band below (${below} m)`);
          below = Math.max(below, band.to);
        }
        const w = band.window;
        if (w === undefined || w === 'none') return;
        if (!isObject(w)) { add(`${f}.window must be "none" or { width, height }`); return; }
        for (const name of ['width', 'height']) {
          if (w[name] === undefined) add(`${f}.window.${name} is required`);
        }
        at(`${f}.window.`, positiveFields(w, ['width', 'height']));
        at(`${f}.window.`, oneOfField(w, 'head', WINDOW_HEADS));
        // The old `shape`: a hint to use `head`; any other value is reported as before.
        const shapeHint = w.shape === 'arch' ? 'round' : w.shape === 'rect' ? 'flat' : undefined;
        if (shapeHint) add(`${f}.window.shape: use head: '${shapeHint}'`);
        else at(`${f}.window.`, oneOfField(w, 'shape', SHAPES));
      }));
    }
  }

  if (entry.door !== undefined) {
    if (entry.doors !== undefined) add('door is not drawn when doors is written: move it into doors');
    add(...doorProblems('door', entry.door, { rich: false }));
  }
  if (entry.doors !== undefined) {
    if (!Array.isArray(entry.doors)) add('doors must be a list');
    else {
      entry.doors.forEach((d: unknown, i) => guard(`doors[${i}]`, () => add(...doorProblems(`doors[${i}]`, d, { rich: true }))));
      guard('doors', () => add(...doorPlacement(e, rb, roofs, def)));
    }
  }

  at('', nonNegativeFields(entry, ['floorsFrom']));
  if (entry.floors !== undefined) {
    if (!Array.isArray(entry.floors)) add('floors must be a list');
    else {
      entry.floors.forEach((floor: unknown, i) => guard(`floors[${i}]`, () => checkFloor(`floors[${i}]`, floor)));
      guard('floors', () => add(...floorPlacement(e, rb, roofs, def)));
    }
  }

  if (entry.mouldings !== undefined) guard('mouldings', () => checkMouldings(entry.mouldings));
  if (entry.roofShape !== undefined) guard('roofShape', () => checkRoofShape(entry.roofShape));

  // Parts are roof parts: the same checks as a profile's roofParts, worded as `parts[i]`.
  if (entry.parts !== undefined) {
    const stub = { osm: String(entry.osm), name: '', roofParts: entry.parts } as unknown as BuildingProfile;
    add(...checkProfile(stub, rb).map((p) => p.replace(/^roofParts/, 'parts')));
  }

  if (def?.check) guard('archetype', () => add(...(def.check!(e as never))));
  if (def?.placement) {
    guard('archetype', () => {
      const known = streetOf(e, rb, roofs);
      if (known) add(...def.placement!(e as never, { front: known.front, walls: known.walls, rb }));
    });
  }
  return problems;
}
