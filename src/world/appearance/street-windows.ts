import { Color } from 'three';
import type { GeometryBuilder, WallBand } from '../building-geometry.ts';
import { styleGrid, type FacadeGrid } from '../facade-grid.ts';
import type { WindowHead } from '../facade-windows.ts';
import type { XZ } from '../ring.ts';
import { archetypeDefs, type ArchetypeContext, type DetailSink } from './archetype-registry.ts';
import { fitWindow, frontSpan } from './archetype-kit.ts';
import { jitterOf } from './baseline.ts';
import { floorsFromOf, planFloors, streetWallBands } from './street-facade.ts';
import { addArchRing, addCuboid, headShape, type CuboidFace } from './street-parts.ts';
import type { StreetEntry } from './street-profile.ts';
import { gableFace, streetGables } from './street-roof.ts';
import type { Wall } from './walls.ts';

/**
 * The street walls' windows as geometry (spec 5.15.1): the wall keeps no hole. Each window is a patch standing just in
 * front of the wall with a window grid of its own, exactly one tile holding exactly one window, so the shader draws the
 * recessed glass, reveals and sill in it as on any wall; around it stand a frame, a sill and a lintel (or an arch ring),
 * and it may take glazing bars and a pair of shutters. Sizes are the plan's (m):
 */
/** The patch stands this far out of the wall and is this much bigger than the window each side. */
export const PATCH_OUT = 0.02, PATCH_MARGIN = 0.05;
/** The frame is this wide around the window and stands this far out of the wall. */
export const FRAME_WIDTH = 0.07, FRAME_OUT = 0.05;
/** The sill: this high, this far out, this much longer than the window each side. */
export const SILL_HEIGHT = 0.06, SILL_OUT = 0.08, SILL_OVERHANG = 0.05;
/** A flat head's lintel: this high, this far out, this much longer than the window each side. */
export const LINTEL_HEIGHT = 0.18, LINTEL_OUT = 0.03, LINTEL_OVERHANG = 0.08;
/** An arched head's lintel is a ring this wide (as far out as a flat lintel); arches are drawn in this many pieces. */
export const ARCH_RING = 0.15, ARCH_PIECES = 8;
/** Glazing bars: this wide, standing this far out of the patch. */
export const BAR_WIDTH = 0.04, BAR_OUT = 0.01;
/** Shutter boards (each half the window wide): this thick, this far off the wall. */
export const SHUTTER_THICKNESS = 0.03, SHUTTER_OFF = 0.03;

/** aoGround of what is not darkened like a wall (the value building-geometry.ts gives everything off the walls). */
const NO_AO_GROUND = -1e4;

export interface StreetWindowOptions {
  /** m along the wall from its `a` to the window's centre. */
  u: number;
  /** World y of the window's bottom (the top of its sill). */
  y: number;
  width: number; height: number;
  head: WindowHead;
  /** [columns, rows] of glazing bars; none when absent. */
  panes?: [number, number];
  frame: Color;
  /** The lintel's colour (the sill takes it too), null for none (the sill then takes the frame's). */
  lintel: Color | null;
  /** The shutters' colour, null for none. */
  shutters: Color | null;
  /** The wall's band at this height: the patch takes its colour, layer, surface and mortar. */
  band: WallBand;
  /** World y of the wall's ground, so the patch darkens toward it like the wall behind it; by default it is not darkened. */
  ground?: number;
}

/** The wall's frame: `a` its start, `d` along it, `n` out of it (unit, world XZ). */
interface Frame { a: XZ; d: XZ; n: XZ }
const frameOf = (w: Wall): Frame => ({ a: w.a, d: [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length], n: w.normal });
const at = (f: Frame, u: number, o: number): XZ => [f.a[0] + f.d[0] * u + f.n[0] * o, f.a[1] + f.d[1] * u + f.n[1] * o];

/**
 * The patch's window grid: one tile `width + 2·PATCH_MARGIN` × `height + 2·PATCH_MARGIN` with the window centred in it,
 * its head `head`, on the band's surface and mortar.
 */
export function patchGrid(width: number, height: number, head: WindowHead, band: WallBand): FacadeGrid {
  const bay = width + 2 * PATCH_MARGIN, floor = height + 2 * PATCH_MARGIN;
  const x0 = PATCH_MARGIN / bay, y0 = PATCH_MARGIN / floor;
  return { bay, floor, window: { x0, y0, x1: 1 - x0, y1: 1 - y0 }, head, surface: band.grid.surface, mortar: band.grid.mortar };
}

/**
 * One window on `wall` (see the top of this file). The patch is drawn with addWalls so it carries the band's layer and its
 * own grid (`patchGrid`, looked up in the builder's table): its uv spans that one tile. Every other piece is a box
 * (addCuboid) or, round an arched head, a ring of ARCH_PIECES pieces; none has a back. Glazing bars stop at the head.
 */
export function addStreetWindow(b: GeometryBuilder, wall: Wall, o: StreetWindowOptions): void {
  if (!(wall.length > 0) || !(o.width > 0) || !(o.height > 0) || !Number.isFinite(o.u) || !Number.isFinite(o.y)) return;
  const f = frameOf(wall);
  const u0 = o.u - o.width / 2, u1 = o.u + o.width / 2;
  const y0 = o.y, y1 = o.y + o.height;
  const shape = headShape(o.head, u0, u1, y1, ARCH_PIECES);
  const back: CuboidFace[] = ['back'];

  // The patch: its front edge only (the outline reaches back into the wall so addWalls keeps every point).
  const p0 = y0 - PATCH_MARGIN, p1 = y1 + PATCH_MARGIN;
  const outline: XZ[] = [at(f, u0 - PATCH_MARGIN, -1), at(f, u0 - PATCH_MARGIN, PATCH_OUT), at(f, u1 + PATCH_MARGIN, PATCH_OUT), at(f, u1 + PATCH_MARGIN, -1)];
  const same = (p: XZ, q: XZ): boolean => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9;
  const band: WallBand = { ...o.band, y0: p0, y1: p1, grid: patchGrid(o.width, o.height, o.head, o.band), originU: 0, originY: p0 };
  const colour = o.band.colour ?? o.frame;
  b.addWalls(outline, p0, p1, p0, colour, 'blank', undefined, o.ground ?? NO_AO_GROUND, undefined, (p, q) => (same(p, outline[1]!) && same(q, outline[2]!) ? [band] : undefined),
    (p, q) => !(same(p, outline[1]!) && same(q, outline[2]!)));

  // The frame: jambs up to the springing line (over a flat head, to the top of the head piece), then the head.
  const flat = shape.arcs.length === 0;
  const jambTop = flat ? y1 + FRAME_WIDTH : shape.spring;
  addCuboid(b, wall, [u0 - FRAME_WIDTH, u0], [0, FRAME_OUT], [y0, jambTop], o.frame, ['back', 'bottom']);
  addCuboid(b, wall, [u1, u1 + FRAME_WIDTH], [0, FRAME_OUT], [y0, jambTop], o.frame, ['back', 'bottom']);
  if (flat) addCuboid(b, wall, [u0, u1], [0, FRAME_OUT], [y1, y1 + FRAME_WIDTH], o.frame, ['back', 'left', 'right']);
  for (const arc of shape.arcs) addArchRing(b, wall, arc, FRAME_WIDTH, 0, FRAME_OUT, o.frame, true, false);

  // The sill (in the lintel's colour) and the lintel. Where the lintel lies against the frame's head it has no face of its
  // own (it would fight the frame's).
  const stone = o.lintel ?? o.frame;
  addCuboid(b, wall, [u0 - SILL_OVERHANG, u1 + SILL_OVERHANG], [0, SILL_OUT], [y0 - SILL_HEIGHT, y0], stone, back);
  if (o.lintel) {
    if (flat) addCuboid(b, wall, [u0 - LINTEL_OVERHANG, u1 + LINTEL_OVERHANG], [0, LINTEL_OUT], [y1, y1 + LINTEL_HEIGHT], o.lintel, ['back', 'bottom']);
    for (const arc of shape.arcs) addArchRing(b, wall, arc, ARCH_RING, 0, LINTEL_OUT, o.lintel, false, true);
  }

  // Glazing bars in the frame's colour, standing out of the patch: uprights up to the head, cross bars across the opening.
  if (o.panes) {
    const [cols, rows] = o.panes;
    const bo0 = PATCH_OUT, bo1 = PATCH_OUT + BAR_OUT, half = BAR_WIDTH / 2;
    for (let k = 1; k < cols; k++) {
      const u = u0 + (k * o.width) / cols;
      addCuboid(b, wall, [u - half, u + half], [bo0, bo1], [y0, shape.topAt(u)], o.frame, ['back', 'top', 'bottom']);
    }
    for (let k = 1; k < rows; k++) {
      const y = y0 + (k * o.height) / rows;
      const span = shape.spanAt(y + half);
      if (span && span[1] - span[0] > BAR_WIDTH) addCuboid(b, wall, span, [bo0, bo1], [y - half, y + half], o.frame, ['back', 'left', 'right']);
    }
  }

  // Shutters: a board half the window wide each side, beside the frame, as tall as the window.
  if (o.shutters) {
    const w = o.width / 2, s0 = SHUTTER_OFF, s1 = SHUTTER_OFF + SHUTTER_THICKNESS;
    addCuboid(b, wall, [u0 - FRAME_WIDTH - w, u0 - FRAME_WIDTH], [s0, s1], [y0, y1], o.shutters, back);
    addCuboid(b, wall, [u1 + FRAME_WIDTH, u1 + FRAME_WIDTH + w], [s0, s1], [y0, y1], o.shutters, back);
  }
}

/**
 * Draws every window of the entry's `floors` on the street walls (`ctx.front`), floors counted from the street wall's
 * ground (groundOf), from `floorsFrom` (floorsFromOf). Frames and lintels default to the entry's trim (the look's).
 * A window that runs off the frontage, does not fit on one street wall or reaches above the wall's top is not drawn; the
 * others are. Above the wall's top a window may stand in a street gable (streetGables) when all of it with its frame lies
 * in the gable's triangle; its patch then shows the gable's surface and colour (gableFace). Returns one English line for each window not drawn, named `floors[i].windows[j]`.
 */
export function drawFloors(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink): string[] {
  const e = entry as unknown as Record<string, unknown>;
  if (e.floors === undefined || ctx.front.length === 0) return [];
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  if (!def) return [];
  const frontage = frontSpan(ctx).length;
  const plan = planFloors(entry, frontage, floorsFromOf(entry, def));
  if (!plan) return [];
  const bandsOf = streetWallBands(entry, def, ctx);
  const bands = new Map<Wall, WallBand[]>();
  const trim = new Color(ctx.look.trim);
  const problems: string[] = [];
  const gables = streetGables(entry, ctx);
  for (const w of plan.windows) {
    const fit = fitWindow(w, ctx.front, frontage, ctx.groundOf, gables);
    if ('problem' in fit) {
      problems.push(fit.problem);
      continue;
    }
    const { wall, ground, top } = fit;
    const y = ground + w.bottom;
    let list = bands.get(wall);
    if (!list) {
      list = bandsOf(wall);
      bands.set(wall, list);
    }
    const mid = y + w.height / 2;
    const fallback: WallBand = {
      // No bands (an archetype that gives none): the wall's look.
      y0: wall.base, y1: top, style: ctx.look.style, colour: new Color(ctx.look.wall).multiplyScalar(jitterOf(ctx.rb.id)), grid: styleGrid(ctx.look.style), originU: 0, originY: ground,
    };
    let band = fit.gable ? (list[list.length - 1] ?? fallback) : (list.find((x) => mid < x.y1) ?? list[list.length - 1] ?? fallback);
    if (fit.gable) {
      // A window in a street gable: its patch shows what the gable does, on the blank layer the gable is drawn on.
      const face = gableFace(fit.gable, ctx.look, ctx.rb.id);
      band = { ...band, style: 'blank', colour: face.colour, grid: { ...band.grid, surface: face.surface, mortar: null } };
    }
    addStreetWindow(out.builder, wall, {
      u: fit.u, y, width: w.width, height: w.height, head: w.head, ...(w.panes ? { panes: w.panes } : {}),
      frame: w.frame !== undefined ? new Color(w.frame) : trim,
      lintel: w.lintel === 'none' ? null : w.lintel !== undefined ? new Color(w.lintel) : trim,
      shutters: w.shutters !== undefined ? new Color(w.shutters) : null,
      band, ground,
    });
  }
  return problems;
}
