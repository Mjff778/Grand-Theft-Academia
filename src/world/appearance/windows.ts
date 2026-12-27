import type { DoorSpec, FacadeRule, WindowShape } from './profile.ts';
import type { Wall } from './walls.ts';

/** Space (m) kept free between the top of the highest window and the top of the wall. */
export const TOP_CLEARANCE = 0.6;
export const FRAME_WIDTH = 0.12;   // m, width of the frame ring around every window and door
const DOOR_GAP = 0.3;   // m of wall kept free on each side of a door
const EPSILON = 1e-9;
/** Never more windows than this side by side on one wall, or rows on one wall, so a typo such as `spacing: 0.01` cannot hang the build. */
export const MAX_WINDOW_COLUMNS = 200;
export const MAX_WINDOW_ROWS = 100;

export const WINDOW_SHAPES: readonly WindowShape[] = ['rect', 'arch', 'pointed', 'round'];

/** `u`: centre along the wall from `wall.a`; `bottom`: world y. */
export interface Opening { u: number; bottom: number; width: number; height: number; shape: WindowShape; door: boolean }

/** As many windows as fit, spaced `spacing` apart and centred on the wall. Returns their centres along the wall. */
export function columnCentres(length: number, width: number, spacing: number, margin: number): number[] {
  if (![length, width, spacing, margin].every(Number.isFinite) || spacing <= 0) return [];
  const n = Math.min(MAX_WINDOW_COLUMNS, Math.max(0, Math.floor((length - 2 * margin - width) / spacing) + 1));
  const start = (length - (n - 1) * spacing) / 2;
  return Array.from({ length: n }, (_, i) => start + i * spacing);
}

/** World y of each row's sill: the first `firstSill` above the ground, then every `floorHeight`, while the window still ends TOP_CLEARANCE below `top`. */
export function rowBottoms(ground: number, top: number, firstSill: number, floorHeight: number, windowHeight: number, rows = Infinity): number[] {
  const out: number[] = [];
  // checkProfile only warns about bad values, so refuse them here instead of looping forever.
  if (![ground, top, firstSill, floorHeight, windowHeight].every(Number.isFinite) || floorHeight <= 0) return out;
  for (let i = 0; i < Math.min(rows, MAX_WINDOW_ROWS); i++) {
    const bottom = ground + firstSill + i * floorHeight;
    if (!(bottom + windowHeight <= top - TOP_CLEARANCE + EPSILON)) break;
    out.push(bottom);
  }
  return out;
}

/**
 * Outline as (u, v): u in [−w/2, w/2] (to the right as seen from outside), v in [0, h].
 * Counter-clockwise from outside. All four shapes are convex. An unknown shape has no outline.
 */
export function windowOutline(shape: WindowShape, width: number, height: number, segments = 8): [number, number][] {
  const hw = width / 2;
  const out: [number, number][] = [];
  switch (shape) {
    case 'rect':
      return [[-hw, 0], [hw, 0], [hw, height], [-hw, height]];
    case 'arch': {
      const ry = Math.min(hw, height);
      const spring = height - ry;
      out.push([-hw, 0], [hw, 0]);
      for (let i = 0; i <= segments; i++) {
        const t = (Math.PI * i) / segments;
        out.push([hw * Math.cos(t), spring + ry * Math.sin(t)]);
      }
      return out;
    }
    case 'pointed': {
      // Two arcs meeting at (0, height); each is centred on the spring line at the far side of the axis.
      const rise = Math.min(height, width * 0.8);
      const spring = height - rise;
      const c = (hw * hw - rise * rise) / width;   // x of the right arc's centre (the left arc mirrors it)
      const radius = hw - c;
      const end = Math.atan2(rise, -c);
      out.push([-hw, 0], [hw, 0]);
      for (let i = 0; i <= segments; i++) {
        const t = (end * i) / segments;
        out.push([c + radius * Math.cos(t), spring + radius * Math.sin(t)]);
      }
      for (let i = segments - 1; i >= 0; i--) {
        const t = (end * i) / segments;
        out.push([-(c + radius * Math.cos(t)), spring + radius * Math.sin(t)]);
      }
      return out;
    }
    case 'round': {
      const n = segments * 2;
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n - Math.PI / 2;
        out.push([hw * Math.cos(t), height / 2 + (height / 2) * Math.sin(t)]);
      }
      return out;
    }
    default:
      return [];
  }
}

/**
 * A door for layoutWall. `ground`: world y it stands on (default: the wall's ground).
 * `twin`: the door belongs to a coincident wall; it keeps this wall's windows away but is not drawn here.
 */
export interface WallDoor { u: number; spec: DoorSpec; ground?: number; twin?: boolean }

/**
 * The openings of one wall: each door stands on the ground at its `u`; the rule's windows fill the rest.
 * A window is dropped when it comes within 0.3 m of a door sideways and starts below the door's top.
 */
export function layoutWall(wall: Wall, ground: number, rule: FacadeRule | null, doors: readonly WallDoor[]): Opening[] {
  const out: Opening[] = doors.filter((d) => !d.twin).map(({ u, spec, ground: g }) => ({ u, bottom: g ?? ground, width: spec.width, height: spec.height, shape: spec.shape, door: true }));
  if (!rule) return out;
  const { shape, width, height, spacing, margin = 1 } = rule.window;
  // Windows never overlap: a spacing or floorHeight smaller than the framed window (a typo, which checkProfile
  // reports) is widened to it, so the count stays that of real windows. Zero or less still means no windows.
  const framed = (step: number, size: number) => (step > 0 ? Math.max(step, size + 2 * FRAME_WIDTH) : step);
  const us = columnCentres(wall.length, width, framed(spacing, width), margin);
  const datum = rule.datum === 'base' ? wall.base : ground;
  for (const bottom of rowBottoms(datum, wall.top, rule.firstSill, framed(rule.floorHeight, height), height, rule.rows)) {
    for (const u of us) {
      const blocked = doors.some(({ u: du, spec, ground: g }) =>
        Math.abs(u - du) < spec.width / 2 + width / 2 + DOOR_GAP && bottom < (g ?? ground) + spec.height);
      if (!blocked) out.push({ u, bottom, width, height, shape, door: false });
    }
  }
  return out;
}
