import { Color } from 'three';
import type { GeometryBuilder } from '../building-geometry.ts';
import { WINDOW_HEADS, type WindowHead } from '../facade-windows.ts';
import type { DoorDefaults } from './archetype-kit.ts';
import { nonNegativeFields, oneOf, positiveFields } from './primitives.ts';
import { addArchRing, addCuboid, addDoorPanel, addPrism, ARCH_SEGMENTS, DOOR_OFFSET, headShape, type CuboidFace } from './street-parts.ts';
import type { Wall } from './walls.ts';

/**
 * The street entries' doors (`doors`) as geometry (spec 5.15.1): the wall keeps no hole. The leaf is addDoorPanel's
 * panel; round it jambs and a head stand out of the wall so the door looks set back in a recess; a glass transom over
 * it, a glass sidelight each side, raised panels or a glass upper part, and a surround (pilasters, a hood, a pediment)
 * may be added. Sizes are the plan's (m):
 */
/** The jambs and the head round the opening: this wide, standing `recess` m out of the wall (this much by default). */
export const JAMB_WIDTH = 0.2, DEFAULT_RECESS = 0.25;
/** A surround's pilasters: this wide, standing this much further out than the jambs. */
export const PILASTER_WIDTH = 0.25, PILASTER_OUT = 0.05;
/** A hood (on its own or over pilasters): this high, this far out; a pediment: this high. */
export const HOOD_HEIGHT = 0.2, HOOD_OUT = 0.35, PEDIMENT_HEIGHT = 0.5;
/** Raised panels stand this far off the leaf; the stiles and rails round and between them are this wide. */
export const PANEL_OUT = 0.02, PANEL_MARGIN = 0.1;
/** A glazed leaf is glass above this share of its height. */
export const GLAZED_FROM = 0.4;
/** Glass (a glazed leaf's, a transom's, a sidelight's) is framed by bars this wide in the door's colour, PANEL_OUT off it. */
export const GLASS_FRAME = 0.07;
/** At most this many rows of panels. */
export const MAX_PANELS = 8;
export const SURROUNDS = ['pilasters', 'hood', 'pediment'] as const;
export type SurroundKind = (typeof SURROUNDS)[number];

/** The sides a door's `at` may name, besides a number of metres. */
const DOOR_SIDES = ['left', 'centre', 'right'];
/** The old door shapes (kept; 'arch' is a round head). */
const DOOR_SHAPES = ['rect', 'arch'];
/** The fields of a door only a door drawn in full (one of `doors`, a shop's entrance) draws. */
const RICH_DOOR = ['head', 'recess', 'glazed', 'panels', 'transom', 'sidelights', 'surround'];

/**
 * What is wrong with the door `d` written as field `f` (e.g. 'doors[0]'), worded like checkStreetEntry's other problems.
 * `rich`: the door is drawn in full (every DoorSpec field), else only at, width, height, colour and shape are, and the
 * other fields are reported. `at` is required, except for a rich door with `atOptional`.
 */
export function doorProblems(f: string, d: unknown, o: { rich: boolean; atOptional?: boolean }): string[] {
  if (!isObject(d)) return [`${f} must be an object`];
  const problems: string[] = [];
  const quote = (v: unknown) => (typeof v === 'string' ? `"${v}"` : String(v));
  const colour = (field: string, v: unknown) => {
    if (v !== undefined && !(typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v))) problems.push(`${field} ${quote(v)} must be #rrggbb`);
  };
  const at = (messages: string[]) => problems.push(...messages.map((m) => `${f}.${m}`));
  const a = d.at;
  if (o.rich && a === undefined) {
    if (!o.atOptional) problems.push(`${f}.at is required`);
  } else if (!(typeof a === 'string' && DOOR_SIDES.includes(a)) && !(typeof a === 'number' && Number.isFinite(a))) {
    problems.push(`${f}.at ${quote(a)} must be left, centre, right or a number of metres`);
  }
  at(positiveFields(d, ['width', 'height']));
  colour(`${f}.colour`, d.colour);
  at(oneOf(d, 'shape', DOOR_SHAPES));
  if (!o.rich) {
    for (const name of RICH_DOOR) if (d[name] !== undefined) problems.push(`${f}.${name} is only drawn in doors: write the door in doors instead`);
    return problems;
  }
  at(oneOf(d, 'head', WINDOW_HEADS));
  at(nonNegativeFields(d, ['recess', 'transom', 'sidelights']));
  if (d.glazed !== undefined && typeof d.glazed !== 'boolean') problems.push(`${f}.glazed ${quote(d.glazed)} must be true or false`);
  if (d.panels !== undefined && !(typeof d.panels === 'number' && Number.isInteger(d.panels) && d.panels >= 0 && d.panels <= MAX_PANELS)) {
    problems.push(`${f}.panels ${quote(d.panels)} must be a whole number from 0 to ${MAX_PANELS}`);
  }
  if (d.surround !== undefined) {
    const s = d.surround;
    if (!isObject(s)) problems.push(`${f}.surround must be an object`);
    else {
      if (s.kind === undefined) problems.push(`${f}.surround.kind is required`);
      else problems.push(...oneOf(s, 'kind', SURROUNDS).map((m) => `${f}.surround.${m}`));
      colour(`${f}.surround.colour`, s.colour);
    }
  }
  return problems;
}

/** Slack (m) when a head's springing line is matched against the bottom of what it tops. */
const EPSILON = 1e-9;

/**
 * A DoorSpec with every default filled in, its colours resolved and `at` turned into `u`: metres along its wall from the
 * wall's `a` to its centre (fitDoors places it). `head` folds in the old `shape`.
 */
export interface ResolvedDoor {
  u: number;
  width: number; height: number; colour: Color; head: WindowHead; recess: number;
  glazed: boolean; panels: number; transom: number; sidelights: number;
  surround: { kind: SurroundKind; colour: Color } | null;
  /** The jambs' and head's colour: the entry's trim. */
  frame: Color;
  /** The glass's colour: the entry's glass. */
  glass: Color;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const positiveOr = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : fallback);
const nonNegativeOr = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback);
const colourOr = (v: unknown, fallback: Color | string): Color => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? new Color(v) : new Color(fallback));

/** A ResolvedDoor before it is placed: everything but `u`. */
export type UnplacedDoor = Omit<ResolvedDoor, 'u'>;

/**
 * The door `spec` (hand-written: a field that is not usable is absent) over the archetype's defaults `d`, its frame and
 * surround in the look's trim, its glass in the look's glass. The head is `head`, else the old `shape` ('arch' is round),
 * else the archetype's.
 */
export function resolveDoor(spec: unknown, d: DoorDefaults, look: { trim: string; glass: string }): UnplacedDoor {
  const s: Record<string, unknown> = isObject(spec) ? spec : {};
  const head: WindowHead = typeof s.head === 'string' && (WINDOW_HEADS as readonly string[]).includes(s.head) ? (s.head as WindowHead)
    : s.shape === 'arch' ? 'round' : s.shape === 'rect' ? 'flat' : d.shape === 'arch' ? 'round' : 'flat';
  const panels = typeof s.panels === 'number' && Number.isInteger(s.panels) && s.panels >= 0 && s.panels <= MAX_PANELS ? s.panels : 0;
  const sur = isObject(s.surround) && typeof s.surround.kind === 'string' && (SURROUNDS as readonly string[]).includes(s.surround.kind) ? s.surround : undefined;
  return {
    width: positiveOr(s.width, d.width), height: positiveOr(s.height, d.height), colour: colourOr(s.colour, d.colour), head,
    recess: nonNegativeOr(s.recess, DEFAULT_RECESS), glazed: s.glazed === true, panels,
    transom: nonNegativeOr(s.transom, 0), sidelights: nonNegativeOr(s.sidelights, 0),
    surround: sur ? { kind: sur.kind as SurroundKind, colour: colourOr(sur.colour, look.trim) } : null,
    frame: new Color(look.trim), glass: new Color(look.glass),
  };
}

/**
 * How a door is laid out, heights above its ground, widths from its centre. The opening is the leaf and its sidelights;
 * over glass (a transom or sidelights) a shaped head tops a fanlight, so the transom is at least the head's rise and the
 * leaf is flat; without glass the leaf takes the head (flat when the leaf is too short for it).
 */
function layout(r: UnplacedDoor) {
  const half = r.width / 2 + r.sidelights;
  const rise = r.head === 'flat' ? 0 : -headShape(r.head, -half, half, 0, ARCH_SEGMENTS).spring;
  const glassOver = r.transom > 0 || r.sidelights > 0;
  const transom = glassOver ? Math.max(r.transom, rise) : 0;
  const top = r.height + transom;
  const openHead: WindowHead = !glassOver && rise > r.height ? 'flat' : r.head;
  const leafHead: WindowHead = glassOver ? 'flat' : openHead;
  const jamb = r.recess > 0 ? JAMB_WIDTH : 0;
  const kind = r.surround?.kind;
  const pilaster = kind === 'pilasters' || kind === 'pediment' ? PILASTER_WIDTH : 0;
  const cap = kind === 'pediment' ? PEDIMENT_HEIGHT : kind ? HOOD_HEIGHT : 0;
  return { half, transom, top, openHead, leafHead, jamb, frameTop: top + jamb, pilaster, cap };
}

/**
 * What a door takes on its wall: `width` from the outer edge of its jambs or pilasters to the other's, `height` from its
 * ground to the top of its head, hood or pediment, `opening` the width of the leaf and its sidelights.
 */
export function doorExtent(r: UnplacedDoor): { width: number; height: number; opening: number } {
  const l = layout(r);
  return { width: 2 * (l.half + l.jamb + l.pilaster), height: l.frameTop + l.cap, opening: 2 * l.half };
}

/** Where a head over u0..u1 topping at y1 springs, for something standing on y0: y1 when it is flat or does not fit. */
function springOf(head: WindowHead, u0: number, u1: number, y0: number, y1: number): number {
  const shape = headShape(head, u0, u1, y1, ARCH_SEGMENTS);
  return shape.arcs.length === 0 || shape.spring < y0 - EPSILON ? y1 : Math.max(shape.spring, y0);
}

/**
 * Glass from u0 to u1 and y0 up to y1 with `head` (addDoorPanel in the glass colour) and bars round it in the door's
 * colour, GLASS_FRAME wide and PANEL_OUT off the glass: the sides up to the head's springing line, a bottom rail and a
 * top rail or a ring under the arch. Glass too small for its bars has none.
 */
function framedGlass(b: GeometryBuilder, wall: Wall, u0: number, u1: number, y0: number, y1: number, head: WindowHead, r: ResolvedDoor): void {
  if (!(u1 > u0 && y1 > y0)) return;
  b.glass(() => addDoorPanel(b, wall, { u: (u0 + u1) / 2, width: u1 - u0, height: y1 - y0, ground: y0, colour: r.glass, shape: 'rect', head }));
  const f = GLASS_FRAME;
  if (!(u1 - u0 > 2 * f && y1 - y0 > 2 * f)) return;
  const o: [number, number] = [DOOR_OFFSET, DOOR_OFFSET + PANEL_OUT];
  const spring = springOf(head, u0, u1, y0, y1);
  const arched = spring < y1;
  addCuboid(b, wall, [u0, u0 + f], o, [y0, spring], r.colour, ['back']);
  addCuboid(b, wall, [u1 - f, u1], o, [y0, spring], r.colour, ['back']);
  addCuboid(b, wall, [u0 + f, u1 - f], o, [y0, y0 + f], r.colour, ['back', 'left', 'right']);
  if (!arched) addCuboid(b, wall, [u0 + f, u1 - f], o, [y1 - f, y1], r.colour, ['back', 'left', 'right']);
  else for (const arc of headShape(head, u0, u1, y1, ARCH_SEGMENTS).arcs) addArchRing(b, wall, { ...arc, r: arc.r - f }, f, o[0], o[1], r.colour, true, false);
}

/**
 * One door on `wall`, `u` m along it from its `a` to the door's centre (the same as `spec.u`), standing on world height `ground` (see the top
 * of this file). Every piece is addDoorPanel's panel, a box (addCuboid), a ring of ARCH_SEGMENTS pieces under an arched
 * head or the pediment's prism; none has a back.
 */
export function addDoor(b: GeometryBuilder, wall: Wall, o: { u: number; ground: number; spec: ResolvedDoor }): void {
  const r = o.spec;
  if (!(wall.length > 0) || !(r.width > 0) || !(r.height > 0) || !Number.isFinite(o.u) || !Number.isFinite(o.ground)) return;
  const l = layout(r);
  const u = o.u, y0 = o.ground, leafTop = y0 + r.height, top = y0 + l.top;
  const l0 = u - r.width / 2, l1 = u + r.width / 2, U0 = u - l.half, U1 = u + l.half;

  // The leaf: whole, or its lower part and framed glass above GLAZED_FROM of its height.
  const glassFrom = y0 + GLAZED_FROM * r.height;
  if (r.glazed) {
    addDoorPanel(b, wall, { u, width: r.width, height: glassFrom - y0, ground: y0, colour: r.colour, shape: 'rect' });
    framedGlass(b, wall, l0, l1, glassFrom, leafTop, l.leafHead, r);
  } else {
    addDoorPanel(b, wall, { u, width: r.width, height: r.height, ground: y0, colour: r.colour, shape: 'rect', head: l.leafHead });
  }

  // Raised panels in two columns, `panels` rows, below the glass or the leaf's head.
  if (r.panels > 0) {
    const m = PANEL_MARGIN;
    const panelsTop = r.glazed ? glassFrom : springOf(l.leafHead, l0, l1, y0, leafTop);
    const width = (r.width - 3 * m) / 2, height = (panelsTop - y0 - (r.panels + 1) * m) / r.panels;
    if (width > 0 && height > 0) {
      for (const c0 of [l0 + m, l0 + 2 * m + width]) {
        for (let k = 0; k < r.panels; k++) {
          const p0 = y0 + m + k * (height + m);
          addCuboid(b, wall, [c0, c0 + width], [DOOR_OFFSET, DOOR_OFFSET + PANEL_OUT], [p0, p0 + height], r.colour, ['back']);
        }
      }
    }
  }

  // The sidelights, as tall as the leaf, and the transom over the leaf and the sidelights (a fanlight under an arched head).
  if (r.sidelights > 0) {
    framedGlass(b, wall, U0, l0, y0, leafTop, 'flat', r);
    framedGlass(b, wall, l1, U1, y0, leafTop, 'flat', r);
  }
  if (l.transom > 0) framedGlass(b, wall, U0, U1, leafTop, top, l.openHead, r);

  // The jambs and the head, `recess` m out of the wall round the opening: a box over a flat opening, a ring under an arch.
  // Under a surround's hood or pediment their tops are hidden.
  const capped = r.surround !== null;
  if (l.jamb > 0) {
    const j = l.jamb, out: [number, number] = [0, r.recess];
    const spring = springOf(l.openHead, U0, U1, y0, top);
    const arched = spring < top;
    const skip: CuboidFace[] = arched || capped ? ['back', 'bottom', 'top'] : ['back', 'bottom'];
    addCuboid(b, wall, [U0 - j, U0], out, [y0, arched ? spring : top + j], r.frame, skip);
    addCuboid(b, wall, [U1, U1 + j], out, [y0, arched ? spring : top + j], r.frame, skip);
    if (arched) for (const arc of headShape(l.openHead, U0, U1, top, ARCH_SEGMENTS).arcs) addArchRing(b, wall, arc, j, 0, r.recess, r.frame, true, false);
    else addCuboid(b, wall, [U0, U1], out, [top, top + j], r.frame, capped ? ['back', 'left', 'right', 'top'] : ['back', 'left', 'right']);
  }

  // The surround: pilasters beside the jambs (under a cornice, the hood's size, or a pediment), or a hood alone. The cap
  // stands HOOD_OUT out, or as far as what is under it.
  if (r.surround) {
    const c = r.surround.colour, frameTop = y0 + l.frameTop;
    const j0 = U0 - l.jamb, j1 = U1 + l.jamb;
    const s0 = j0 - l.pilaster, s1 = j1 + l.pilaster;
    const pilasterOut = r.recess + PILASTER_OUT;
    if (l.pilaster > 0) {
      addCuboid(b, wall, [s0, j0], [0, pilasterOut], [y0, frameTop], c, ['back', 'bottom', 'top']);
      addCuboid(b, wall, [j1, s1], [0, pilasterOut], [y0, frameTop], c, ['back', 'bottom', 'top']);
    }
    const out = Math.max(HOOD_OUT, l.pilaster > 0 ? pilasterOut : r.recess);
    if (r.surround.kind === 'pediment') addPrism(b, wall, [[s0, frameTop], [s1, frameTop], [(s0 + s1) / 2, frameTop + PEDIMENT_HEIGHT]], 0, out, c, [0, 1, 2]);
    else addCuboid(b, wall, [s0, s1], [0, out], [frameTop, frameTop + HOOD_HEIGHT], c, ['back']);
  }
}
