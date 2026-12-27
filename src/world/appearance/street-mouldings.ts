import { Color } from 'three';
import type { XZ } from '../ring.ts';
import { MAX_REPEAT } from './primitives.ts';
import { archetypeDefs, type ArchetypeContext, type DetailSink } from './archetype-registry.ts';
import { entryDoorDefaults, entrySingleDoor, fitDoors, fitWindow, frontPlace, frontSpan, isObject, mainWall, positiveOr } from './archetype-kit.ts';
import { doorExtent } from './street-doors.ts';
import { colourField, floorsFromOf, planFloors, streetWallBands, type PlacedWindow } from './street-facade.ts';
import { addCuboid, type CuboidFace } from './street-parts.ts';
import type { StreetEntry } from './street-profile.ts';
import { FRAME_WIDTH } from './street-windows.ts';
import type { Wall } from './walls.ts';

/**
 * Mouldings along the street walls (`mouldings` of a street entry): a cornice with brackets, string courses, pilasters,
 * quoins and a plinth, drawn as boxes standing on the walls (addCuboid). Sizes are the plan's (m):
 */
/** The cornice: this tall, this far out; its brackets this wide, tall and far out (they hang under it). */
export const CORNICE_HEIGHT = 0.5, CORNICE_OUT = 0.35;
/** How far the cornice's top stands over the wall's top, so it covers the baseline's coping instead of sharing its plane. */
export const CORNICE_LIFT = 0.01;
export const BRACKET_WIDTH = 0.15, BRACKET_HEIGHT = 0.3, BRACKET_OUT = 0.3;
/** A string course: this tall, this far out. */
export const COURSE_HEIGHT = 0.15, COURSE_OUT = 0.05;
/** A pilaster: this wide, this far out. */
export const PILASTER_WIDTH = 0.4, PILASTER_OUT = 0.1;
/** Quoins: the long block's width and each block's height; the short block is 0.3 m wide, and they stand this far out. */
export const QUOIN_WIDTH = 0.45, QUOIN_HEIGHT = 0.3, QUOIN_SHORT = 0.3, QUOIN_OUT = 0.02;
/** A plinth that does not say how far out it stands. */
export const PLINTH_OUT = 0.05;

/** Slack (m) when a moulding is matched against the frontage, its wall and the wall's top. */
const EPSILON = 1e-6;
/** Two wall ends this close (m) are the same point. */
const JOIN = 1e-3;
/** A turn between street walls is mitred up to this angle (rad); walls that turn more are not in line (frontWalls). */
const MAX_TURN = 1;
const fmt = (n: number): string => String(+n.toFixed(2));
const close = (p: XZ, q: XZ): boolean => Math.hypot(p[0] - q[0], p[1] - q[1]) < JOIN;
const nonNegativeOr = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);

/** One street edge: the wall (the lowest of stacked parts sharing it), its ground, and the top of the tallest part. */
interface Group { wall: Wall; ground: number; top: number }

/** The street walls `ctx.front` as edges: parts stacked on one street edge make one. */
function streetGroups(ctx: ArchetypeContext): Group[] {
  const lists: Wall[][] = [];
  for (const w of ctx.front) {
    const list = lists.find((l) => l[0] === w || (close(l[0]!.a, w.a) && close(l[0]!.b, w.b)));
    if (list) list.push(w);
    else lists.push([w]);
  }
  return lists.map((walls) => {
    const low = walls.reduce((m, w) => (w.base < m.base ? w : m));
    return { wall: low, ground: ctx.groundOf(low), top: Math.max(...walls.map((w) => w.top)) };
  });
}

const dirOf = (w: Wall): XZ => [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length];
/** The angle (rad, positive where the wall turns away from the viewer's side: a convex corner) from wall `from`'s direction to `to`'s. */
function turn(from: Wall, to: Wall): number {
  const p = dirOf(from), q = dirOf(to);
  return Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]);
}

/**
 * Draws the entry's `mouldings` on the street walls (`ctx.front`), heights counted from each street edge's ground
 * (stacked parts sharing an edge: the lowest part's ground, the tallest part's top). Colours default to the entry's trim.
 * Runs (cornice, courses, plinth) go the whole length of every street wall and meet at the corner of two walls: each
 * wall's run is extended (or, at a concave corner, cut back) to the mitre. A moulding above a wall's top is clamped to it.
 * Returns one English line for each thing it could not draw, named `mouldings.…` like checkStreetEntry's lines (the rest
 * is drawn).
 */
export function drawMouldings(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink): string[] {
  const e = entry as unknown as Record<string, unknown>;
  const spec = e.mouldings;
  if (!isObject(spec) || ctx.front.length === 0) return [];
  const b = out.builder;
  const groups = streetGroups(ctx);
  const frontage = frontSpan(ctx).length;
  const problems: string[] = [];
  const report = (line: string) => { if (!problems.includes(line)) problems.push(line); };
  const colourOf = (v: unknown): Color => new Color(colourField(v) ?? ctx.look.trim);
  const sameGroup = (w: Wall): Group | undefined => groups.find((g) => g.wall === w || (close(g.wall.a, w.a) && close(g.wall.b, w.b)));

  const cornice = isObject(spec.cornice) ? spec.cornice : undefined;
  const corniceHeight = positiveOr(cornice?.height) ?? CORNICE_HEIGHT;
  /** Where the cornice's top lies on the group: its top; its bottom. */
  const corniceBottom = (g: Group): number => (cornice ? g.top - Math.min(corniceHeight, g.top - g.ground) : g.top);
  const plinth = isObject(spec.plinth) ? spec.plinth : undefined;
  const plinthHeight = positiveOr(plinth?.height);

  // Runs: a box along each street wall at the heights `yOf` gives, meeting its neighbours at the corner.
  const run = (yOf: (g: Group) => [number, number] | undefined, outBy: number, colour: Color, skip: readonly CuboidFace[], gapsOf?: (g: Group, y: [number, number]) => [number, number][]): void => {
    for (const g of groups) {
      const y = yOf(g);
      if (!y || !(y[1] > y[0])) continue;
      const w = g.wall;
      let u0 = 0, u1 = w.length;
      const faces = [...skip];
      // Past each end that joins another street wall: the mitre; and no end face where the neighbour's run meets this one.
      const prev = groups.find((h) => h !== g && close(h.wall.b, w.a));
      const next = groups.find((h) => h !== g && close(h.wall.a, w.b));
      const same = (h: Group): boolean => { const z = yOf(h); return !!z && Math.abs(z[0] - y[0]) < EPSILON && Math.abs(z[1] - y[1]) < EPSILON; };
      if (prev) {
        u0 = -outBy * Math.tan(Math.max(-MAX_TURN, Math.min(MAX_TURN, turn(prev.wall, w))) / 2);
        if (same(prev)) faces.push('left');
      }
      if (next) {
        u1 = w.length + outBy * Math.tan(Math.max(-MAX_TURN, Math.min(MAX_TURN, turn(w, next.wall))) / 2);
        if (same(next)) faces.push('right');
      }
      // Where the run is broken (a door's opening): the pieces between the gaps, with an end face at each cut.
      const pieces: [number, number][] = [];
      let from = u0;
      for (const [g0, g1] of [...(gapsOf?.(g, y) ?? [])].sort((p, q) => p[0] - q[0])) {
        if (g0 > from) pieces.push([from, Math.min(g0, u1)]);
        from = Math.max(from, g1);
      }
      if (from < u1) pieces.push([from, u1]);
      for (const [p0, p1] of pieces) {
        addCuboid(b, w, [p0, p1], [0, outBy], y, colour, faces.filter((f) => !(f === 'left' && p0 > u0) && !(f === 'right' && p1 < u1)));
      }
    }
  };

  const frontAt = frontAtOf(ctx);
  const windows = (): { floor: PlacedWindow[]; top: PlacedWindow[] } | undefined => windowsOf(entry, ctx);

  // The plinth, at each wall's foot.
  if (plinth && plinthHeight !== undefined) {
    const doors = doorOpenings(entry, ctx);
    const gaps = (g: Group, y: [number, number]): [number, number][] => doors.filter((d) => sameGroup(d.wall) === g && d.ground < y[1] - EPSILON).map((d) => [d.u - d.width / 2, d.u + d.width / 2]);
    run((g) => [g.ground, Math.min(g.top, g.ground + plinthHeight)], positiveOr(plinth.out) ?? PLINTH_OUT, colourOf(plinth.colour), ['back', 'bottom'], gaps);
  }

  // The cornice, along the top of every wall (its top CORNICE_LIFT over it), and its brackets under it.
  if (cornice) {
    const colour = colourOf(cornice.colour);
    run((g) => [corniceBottom(g), g.top + CORNICE_LIFT], positiveOr(cornice.out) ?? CORNICE_OUT, colour, ['back']);
    const at = bracketPlaces(cornice.brackets, entry, ctx, frontage, frontAt, windows, report);
    for (const centre of at) {
      const place = frontPlace(ctx, Math.min(Math.max(centre, BRACKET_WIDTH / 2), frontage - BRACKET_WIDTH / 2));
      const g = place && sameGroup(place.wall);
      if (!place || !g || !(place.wall.length >= BRACKET_WIDTH)) continue;
      const u0 = Math.min(Math.max(place.u - BRACKET_WIDTH / 2, 0), place.wall.length - BRACKET_WIDTH);
      const cb = corniceBottom(g);
      addCuboid(b, g.wall, [u0, u0 + BRACKET_WIDTH], [0, BRACKET_OUT], [Math.max(g.ground, cb - BRACKET_HEIGHT), cb], colour, ['back', 'top']);
    }
  }

  // String courses: `at` m above the wall's ground; one above the wall's top is reported and skipped.
  if (Array.isArray(spec.courses)) {
    spec.courses.forEach((c: unknown, i) => {
      if (!isObject(c)) return;
      const at = nonNegativeOr(c.at);
      if (at === undefined) return;
      const height = positiveOr(c.height) ?? COURSE_HEIGHT;
      for (const g of groups) {
        if (!(at < g.top - g.ground - EPSILON)) report(`mouldings.courses[${i}] at ${fmt(at)} m is above the street wall's top (${fmt(g.top - g.ground)} m above its ground); it is not drawn`);
      }
      run((g) => (at < g.top - g.ground - EPSILON ? [g.ground + at, Math.min(g.top, g.ground + at + height)] : undefined), positiveOr(c.out) ?? COURSE_OUT, colourOf(c.colour), ['back']);
    });
  }

  // Pilasters.
  if (isObject(spec.pilasters)) drawPilasters(spec.pilasters);

  // Quoins up both ends.
  if (isObject(spec.quoins)) drawQuoins(spec.quoins);

  return problems;

  /** Where a box `width` m wide centred `at` m from the frontage's left end goes: the street edge and its `u`; or why not (reported with `name`). */
  function place(at: number, width: number, name: string): { g: Group; u: number } | undefined {
    const half = width / 2;
    if (at - half < -EPSILON || at + half > frontage + EPSILON) {
      report(`${name} at ${fmt(at)} m, ${fmt(width)} m wide, runs off the street frontage (${fmt(frontage)} m); it is not drawn`);
      return undefined;
    }
    const p = frontPlace(ctx, at);
    const g = p && sameGroup(p.wall);
    if (!p || !g || p.u - half < -EPSILON || p.u + half > p.wall.length + EPSILON) {
      report(`${name} at ${fmt(at)} m, ${fmt(width)} m wide, does not fit on one street wall; it is not drawn`);
      return undefined;
    }
    return { g, u: p.u };
  }

  function drawPilasters(p: Record<string, unknown>): void {
    const width = positiveOr(p.width) ?? PILASTER_WIDTH;
    const outBy = positiveOr(p.out) ?? PILASTER_OUT;
    const colour = colourOf(p.colour);
    const from = nonNegativeOr(p.from) ?? 0;
    const to = positiveOr(p.to);
    let places: { at: number; name: string }[];
    if (p.at === 'ends') places = [{ at: width / 2, name: 'mouldings.pilasters.at[0]' }, { at: frontage - width / 2, name: 'mouldings.pilasters.at[1]' }];
    else if (p.at === 'bays') {
      const centres = pilasterBays(entry, ctx, frontage, frontAt, windows(), report);
      // A boundary at the end of the frontage is the ends' (and one too near it would run off): not drawn, not reported.
      places = centres.filter((c) => c - width / 2 > JOIN && c + width / 2 < frontage - JOIN).map((c, i) => ({ at: c, name: `mouldings.pilasters.at[${i}]` }));
    } else if (Array.isArray(p.at)) {
      places = [];
      p.at.forEach((c: unknown, i) => { if (typeof c === 'number' && Number.isFinite(c)) places.push({ at: c, name: `mouldings.pilasters.at[${i}]` }); });
    } else return;
    for (const { at, name } of places) {
      const target = place(at, width, name);
      if (!target) continue;
      const { g, u } = target;
      const y0 = g.ground + from;
      const y1 = Math.min(g.top, to !== undefined ? g.ground + to : corniceBottom(g));
      if (!(y1 > y0)) {
        report(`mouldings.pilasters from ${fmt(from)} m${to !== undefined ? ` to ${fmt(to)} m` : ''} leaves no height on a street wall (${fmt(g.top - g.ground)} m above its ground); it is not drawn there`);
        continue;
      }
      addCuboid(b, g.wall, [u - width / 2, u + width / 2], [0, outBy], [y0, y1], colour, [...(from > 0 ? ['back'] : ['back', 'bottom']), ...(cornice && y1 >= corniceBottom(g) - EPSILON ? ['top'] : [])] as CuboidFace[]);
    }
  }

  function drawQuoins(q: Record<string, unknown>): void {
    const width = positiveOr(q.width) ?? QUOIN_WIDTH;
    const height = positiveOr(q.height) ?? QUOIN_HEIGHT;
    const short = width * (QUOIN_SHORT / QUOIN_WIDTH);
    const colour = colourOf(q.colour);
    // Both ends of the frontage: blocks stack from the ground (above a plinth), the bottom one long, up to the wall's top (under a cornice).
    for (const end of ['left', 'right'] as const) {
      let first: { g: Group; u: number } | undefined;
      for (let k = 0; k < MAX_REPEAT; k++) {
        const w = k % 2 === 0 ? width : short;
        const centre = end === 'left' ? w / 2 : frontage - w / 2;
        const target = place(centre, w, `mouldings.quoins at the ${end} end`);
        if (!target) break;
        first ??= target;
        const { g, u } = target;
        const base = g.ground + (plinthHeight !== undefined ? Math.min(plinthHeight, g.top - g.ground) : 0);
        const y0 = base + k * height;
        const y1 = Math.min(corniceBottom(g), y0 + height);
        if (!(y1 - y0 > EPSILON)) break;
        addCuboid(b, g.wall, [u - w / 2, u + w / 2], [0, QUOIN_OUT], [y0, y1], colour, ['back', 'top', 'bottom']);
      }
    }
  }
}

/**
 * The openings of the street doors the entry draws: the written `doors` that can be drawn (fitDoors, so with their
 * jambs and surrounds) and, where the entry writes no `doors`, the archetype's own door as it drew it (a building whose
 * archetype draws no door on a street wall has none). Each: the wall, its centre `u`, its width and the y it stands on.
 */
function doorOpenings(entry: StreetEntry, ctx: ArchetypeContext): { wall: Wall; u: number; width: number; ground: number }[] {
  const e = entry as unknown as Record<string, unknown>;
  if (!Array.isArray(e.doors)) {
    const own = entrySingleDoor(ctx);
    return own ? [own] : [];
  }
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  const { doors } = fitDoors(entry, ctx.front, mainWall(ctx), ctx.groundOf, entryDoorDefaults(ctx), ctx.look, def);
  return doors.map((d) => ({ wall: d.wall, u: d.u, width: doorExtent(d.door).width, ground: d.ground }));
}

/** `frontAt(wall, u)`: m from the frontage's left end (seen from the street) to the point `u` m along `wall` from its `a`. */
function frontAtOf(ctx: ArchetypeContext): (wall: Wall, u: number) => number {
  const street = ctx.front[0]!;
  const span = frontSpan(ctx);
  const d = dirOf(street);
  return (wall, u) => {
    const w = dirOf(wall);
    const s = (wall.a[0] - street.a[0]) * d[0] + (wall.a[1] - street.a[1]) * d[1] + u * (w[0] * d[0] + w[1] * d[1]);
    return span.start + span.length - s;
  };
}

/**
 * The windows the entry's `floors` put on the street walls that can be drawn (fitWindow): those of the lowest and of the
 * highest floor that has any. Undefined when the entry writes no floors.
 */
function windowsOf(entry: StreetEntry, ctx: ArchetypeContext): { floor: PlacedWindow[]; top: PlacedWindow[] } | undefined {
  const e = entry as unknown as Record<string, unknown>;
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  if (!def || !Array.isArray(e.floors)) return undefined;
  const frontage = frontSpan(ctx).length;
  const plan = planFloors(entry, frontage, floorsFromOf(entry, def));
  if (!plan) return undefined;
  const fit = plan.windows.filter((w) => !('problem' in fitWindow(w, ctx.front, frontage, ctx.groundOf)));
  if (fit.length === 0) return { floor: [], top: [] };
  const lowest = Math.min(...fit.map((w) => w.floor)), highest = Math.max(...fit.map((w) => w.floor));
  return { floor: fit.filter((w) => w.floor === lowest), top: fit.filter((w) => w.floor === highest) };
}

/**
 * The centres (m from the frontage's left end) of the shader's window column boundaries on the street walls: the
 * columns wallBands gives the first band of the main street wall, from the frontage's start. Empty without bands.
 */
function columnBoundaries(entry: StreetEntry, ctx: ArchetypeContext, frontage: number, frontAt: (wall: Wall, u: number) => number): number[] {
  const e = entry as unknown as Record<string, unknown>;
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  const main = mainWall(ctx);
  if (!def || !main) return [];
  const first = streetWallBands(entry, def, ctx)(main)[0];
  const bay = first?.grid.bay;
  if (!first || bay === undefined || !(bay > 0)) return [];
  // Columns run both ways from the first tile's start; seen from the street `at` falls as `u` rises.
  const start = frontAt(main, first.originU);
  const from = Math.ceil((start - frontage) / bay - 1e-9), to = Math.floor(start / bay + 1e-9);
  const out: number[] = [];
  for (let k = from; k <= to && out.length < MAX_REPEAT; k++) out.push(start - k * bay);
  return out.sort((x, y) => x - y);
}

/**
 * Where pilasters 'bays' stand: with `floors`, midway between neighbouring windows of the lowest written floor (the gap
 * between their frames' edges); else on the shader's column boundaries.
 */
function pilasterBays(entry: StreetEntry, ctx: ArchetypeContext, frontage: number, frontAt: (wall: Wall, u: number) => number, windows: { floor: PlacedWindow[]; top: PlacedWindow[] } | undefined, report: (line: string) => void): number[] {
  if (!windows) {
    const found = columnBoundaries(entry, ctx, frontage, frontAt);
    if (found.length === 0) report("mouldings.pilasters.at 'bays': the street walls have no window columns; no pilasters are drawn");
    return found;
  }
  const row = [...windows.floor].sort((p, q) => p.at - q.at);
  const mids: number[] = [];
  for (let i = 0; i + 1 < row.length; i++) {
    const left = row[i]!.at + row[i]!.width / 2, right = row[i + 1]!.at - row[i + 1]!.width / 2;
    if (right > left) mids.push((left + right) / 2);
  }
  if (row.length < 2) report("mouldings.pilasters.at 'bays': fewer than two windows on the lowest written floor; no pilasters are drawn");
  return mids;
}

/**
 * The centres (m from the frontage's left end) of a cornice's brackets: `brackets` as a whole number is how many there are,
 * spread evenly along the frontage with one at each end (a single one stands in the middle); 'bays' puts one on each side of every window of the top
 * written floor (just outside its frame) or, without `floors`, on every boundary between window columns. Nearer than a
 * bracket's width counts as one.
 */
function bracketPlaces(brackets: unknown, entry: StreetEntry, ctx: ArchetypeContext, frontage: number, frontAt: (wall: Wall, u: number) => number, windows: () => { floor: PlacedWindow[]; top: PlacedWindow[] } | undefined, report: (line: string) => void): number[] {
  let centres: number[] = [];
  const count = positiveOr(brackets);
  if (count !== undefined && Number.isInteger(count)) {
    // `count` brackets spread evenly, the first and the last standing at the frontage's ends; one stands in the middle.
    const n = Math.min(MAX_REPEAT, count);
    if (n === 1) centres.push(frontage / 2);
    else for (let k = 0; k < n; k++) centres.push(BRACKET_WIDTH / 2 + (k * (frontage - BRACKET_WIDTH)) / (n - 1));
  } else if (brackets === 'bays') {
    const w = windows();
    if (w) {
      for (const x of w.top) centres.push(x.at - x.width / 2 - FRAME_WIDTH / 2, x.at + x.width / 2 + FRAME_WIDTH / 2);
      if (w.top.length === 0) report("mouldings.cornice.brackets 'bays': the street walls have no window to put brackets by; none are drawn");
    } else {
      centres = columnBoundaries(entry, ctx, frontage, frontAt);
      if (centres.length === 0) report("mouldings.cornice.brackets 'bays': the street walls have no window columns; no brackets are drawn");
    }
  }
  centres.sort((x, y) => x - y);
  const kept: number[] = [];
  for (const c of centres) if (kept.length === 0 || c - kept[kept.length - 1]! >= BRACKET_WIDTH - EPSILON) kept.push(c);
  return kept;
}
