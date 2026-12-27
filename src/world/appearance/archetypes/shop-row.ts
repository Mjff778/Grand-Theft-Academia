import { Color } from 'three';
import type { GeometryBuilder, WallBand } from '../../building-geometry.ts';
import { styleGrid } from '../../facade-grid.ts';
import type { XZ } from '../../ring.ts';
import type { WallSurface } from '../../wall-surface.ts';
import type { ArchetypeContext, ArchetypeDef, DetailSink, SignSink } from '../archetype-registry.ts';
import {
  addEntrance, addEntryDoors, colourOr, entryDoorDefaults, fitDoors, frontPlace, frontSpan, isObject, mainWall, onWallLine, placeEntrance, positiveOr, type DoorDefaults,
} from '../archetype-kit.ts';
import { MAX_REPEAT, nonNegativeFields, oneOf, positiveFields } from '../primitives.ts';
import { signProblems } from '../sign-atlas.ts';
import { DEFAULT_RECESS, doorExtent, doorProblems, type ResolvedDoor } from '../street-doors.ts';
import { colourField, floorsFromOf, materialLook, planFloors, streetWallBands } from '../street-facade.ts';
import { addAwning, addCuboid } from '../street-parts.ts';
import { STREET_MATERIALS, type BandSpec, type DoorSpec, type SignSpec, type StreetEntry, type StreetMaterial } from '../street-profile.ts';
import { BAR_WIDTH, FRAME_OUT, FRAME_WIDTH, PATCH_OUT } from '../street-windows.ts';
import { frontWalls } from '../street-facade.ts';
import { isPoint, nearestWall, toWorld, type ResolvedBuilding, type Wall } from '../walls.ts';
import type { LocalXZ } from '../profile.ts';
import { POINT_TOLERANCE } from '../profiles.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** A shop with a glazed ground floor, a sign board, an awning and a cornice; the floors above are plain windows. */
    'shop-row': {
      shop: {
        /** Height (m) of the shopfront, the ground floor: 4.0 by default. The entry's `floors` start at it by default. */
        height?: number;
        /** The frame: the door and the piers at the ends of the shopfront. The entry's trim by default. */
        frame?: string;
        /** A colour: an awning below the sign (below the shutter box when there is one). None by default. */
        awning?: string;
        /** A board 0.9 m tall across the top of the shopfront. None by default. */
        sign?: SignSpec;
        /** Window columns across the shopfront (the entry's `bays` win); by default one per 3 m. */
        panes?: number;
        /** Vertical bars in each shop window column: `count` of them (1 by default) splitting it evenly, in `colour` (the frame's by default). */
        mullions?: { count?: number; colour?: string };
        /** m: a strip of small panes (about 0.5 m wide) across the top of each shop window, under the sign (and the shutter box). */
        transom?: number;
        /**
         * A stall riser under the shop windows, `height` m tall (0.5 by default), in `colour` (the frame's by default), its face
         * showing `material`'s surface when given. The windows start at its top.
         */
        riser?: { height?: number; colour?: string; material?: StreetMaterial };
        /** A colour: the end piers become 0.4 m pilasters with caps, up to the shopfront's top; the sign fits between them. */
        pilasters?: string;
        /** A colour: a roller shutter's box 0.3 m tall and deep across under the sign. */
        shutterBox?: string;
        /**
         * A blade sign square to the wall at the shopfront's `at` end ('left' by default, seen from the street), on the end
         * pier: `width` × `height` m (0.8 × 1.6), 0.1 m out from the shopfront's face, its bottom `y` m above the ground (by
         * default the shopfront's top), held by a bracket in the frame's colour from the wall. It and its bracket are kept
         * below the wall's top.
         */
        blade?: SignSpec & { at?: 'left' | 'right'; width?: number; height?: number; y?: number };
        /**
         * The shop door, drawn in full (as one of `doors`; `at` as for `door`) on the wall; replaces the entry's `door`. Its
         * `recess` (1.0 m by default) sets it back: the shopfront either side of it (riser, glass, frame, mullions, transom,
         * sign, shutter box, awning, piers) stands that far in front of the wall, glass returns run back from it to the
         * door's jambs, and the recess has a soffit and a floor. Not drawn when the entry writes `doors`.
         */
        entrance?: DoorSpec;
      };
      /** A colour: a cornice along the top of every street wall, 0.4 m high and 0.3 m out. */
      cornice?: string;
      /**
       * Several shops along the street front, each its own shopfront (ShopUnit), in place of the one shopfront `shop`
       * draws across the main street wall. `shop` still gives their defaults (height, frame, riser, mullions); its sign,
       * awning, entrance, panes, pilasters and shutter box are not drawn. The shops' doors go in the entry's `doors`: the
       * glass, risers and mullions leave them clear. Between the shops the wall shows: give the ground floor's band
       * `window: 'none'` so the shader draws no windows there. When every shop stands on another wall (`wall`), as the
       * side-street shops of a corner building, the one shopfront `shop` still stands on the main street wall, sign and all.
       */
      shops?: ShopUnit[];
    };
  }
}

/**
 * One shop of `shops`: a shopfront from `from` to `to` m from the street frontage's left end (seen from the street), on
 * one street wall, from the ground up to `height`: a post at each end, a stall board (`riser`) up to the glass, the glass
 * (or an opaque `fill`) split by `mullions`, and over it a board `signHeight` m tall carrying `sign` (or a plain `fascia`),
 * with an `awning` under it.
 */
export interface ShopUnit {
  from: number;
  to: number;
  /**
   * A point (building-local, like `front`) on another wall of the building: the shop stands on that wall and the walls in
   * line with it (a corner building's other street), `from`/`to` counted from their left end. The street walls by default.
   */
  wall?: LocalXZ;
  /** A glazed door `at` m from the shop's `from` to its centre, `width` × `height` (1.0 × 2.3 m by default), in a frame of `colour` (the shop's frame). */
  door?: { at: number; width?: number; height?: number; colour?: string };
  /** m above the wall's ground: the top of the shopfront (the sign's top). `shop.height` by default; never above the wall. */
  height?: number;
  /** The board across the top. Without it, and without `fascia`, the glass runs up to `height`. */
  sign?: SignSpec;
  /** m: the board's height, 0.9 by default. */
  signHeight?: number;
  /** A colour: a plain board across the top when there is no `sign`. */
  fascia?: string;
  /** A colour: an awning under the board. */
  awning?: string;
  /** The posts, rails and stall board: `shop.frame` (else the entry's trim) by default. */
  frame?: string;
  /** A colour: opaque panels (papered or boarded windows) in place of the glass. */
  fill?: string;
  /** Vertical bars splitting the glass evenly: `count` of them (`shop.mullions` by default, none without it). */
  mullions?: { count?: number; colour?: string };
  /** The stall board: as `shop.riser` (its default); without either, a board SILL m tall in the frame's colour. */
  riser?: { height?: number; colour?: string; material?: StreetMaterial };
}


const SHOP_HEIGHT = 4.0;
const SIGN_HEIGHT = 0.9, SIGN_MARGIN = 0.6;
/** The shopfront windows start this high (m) and end at the sign's bottom. */
const SILL = 0.4;
const AWNING_DEPTH = 1.2, AWNING_DROP = 0.4;
const CORNICE_HEIGHT = 0.4, CORNICE_OUT = 0.3;
const PIER = { width: 0.25, depth: 0.1 };
const DOOR = { width: 1.0, height: 2.4 };
/** The width (m) of a shopfront window column when neither `panes` nor `bays` say. */
const AUTO_PANE = 3.0;
const FONTS = ['sans', 'serif'], WEIGHTS = ['regular', 'bold'];
/** A stall riser: this tall by default, standing this far out of the shopfront's face. */
const RISER_HEIGHT = 0.5, RISER_OUT = 0.08;
/** Mullions in each window column by default, and at most. Mullions, transom rails and the transom's bars stand FRAME_OUT out. */
const MULLIONS = 1, MAX_MULLIONS = 20;
/** The transom's small panes are about this wide (at least two to a window). */
const TRANSOM_PANE = 0.5;
/** Pilasters (the plan's): this wide, this far out; their caps this tall, this far out. */
const PILASTER = { width: 0.4, out: 0.1 }, PILASTER_CAP = { height: 0.25, out: 0.15 };
/** The shutter box is this tall and this deep. */
const SHUTTER_BOX = 0.3;
/** A blade sign: this wide (out from the shopfront) and tall by default, this far off it; its bracket's bars are this thick. */
const BLADE = { width: 0.8, height: 1.6, out: 0.1 }, BLADE_BAR = 0.05;
/**
 * The entrance's set-back by default (m), and its door's jambs at most this deep (the set-back when it is less). The
 * recess has a soffit this thick over the door and a floor this thick in this colour. A shopfront brought forward has
 * glass panels this thick, and posts twice FRAME_WIDTH wide between its window columns.
 */
const ENTRANCE_RECESS = 1.0, SOFFIT = 0.1, LOBBY_FLOOR = { height: 0.02, colour: '#6e6a66' }, PANEL = 0.01;
const BLADE_AT = ['left', 'right'];
/** Slack (m) when the shop windows are matched against the wall and their band. */
const EPSILON = 1e-6;

const nonNegativeOr = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);

/** The shop's fields, whatever the entry holds. */
function shopOf(spec: unknown): {
  height: number; frame: unknown; awning: unknown; sign: unknown; panes: number | undefined;
  mullions: unknown; transom: number | undefined; riser: unknown; pilasters: string | undefined; shutterBox: string | undefined; blade: unknown; entrance: unknown;
} {
  const s = isObject(spec) && isObject(spec.shop) ? spec.shop : {};
  const panes = positiveOr(s.panes);
  return {
    height: positiveOr(s.height) ?? SHOP_HEIGHT, frame: s.frame, awning: s.awning, sign: s.sign, panes: panes !== undefined && Number.isInteger(panes) ? panes : undefined,
    mullions: s.mullions, transom: positiveOr(s.transom), riser: s.riser, pilasters: colourField(s.pilasters), shutterBox: colourField(s.shutterBox),
    blade: s.blade, entrance: s.entrance,
  };
}

/** The riser's height (m), when the shop has one. */
const riserHeight = (riser: unknown): number | undefined => (isObject(riser) ? positiveOr(riser.height) ?? RISER_HEIGHT : undefined);

/** A stretch of the wall a door takes: `u0` to `u1` along it, from its ground up to world y `top`. */
interface DoorGap { u0: number; u1: number; top: number }

/** `wall` moved `out` m along its normal: the line a shopfront brought forward stands on (the same `u` along it). */
function shifted(wall: Wall, out: number): Wall {
  const [nx, nz] = wall.normal;
  return { ...wall, a: [wall.a[0] + nx * out, wall.a[1] + nz * out], b: [wall.b[0] + nx * out, wall.b[1] + nz * out] };
}

const def: ArchetypeDef<'shop-row'> = {
  type: 'shop-row',

  bands(spec, ctx) {
    const shop = shopOf(spec);
    const bays = positiveOr(spec.bays) !== undefined && Number.isInteger(spec.bays) ? spec.bays : undefined;
    const span = frontSpan(ctx).length;
    const columns = bays ?? shop.panes ?? Math.max(1, Math.round(span / AUTO_PANE));
    const bay = span > 0 ? span / columns : AUTO_PANE;
    const sill = riserHeight(shop.riser) ?? SILL;
    const bands: BandSpec[] = [
      { to: shop.height, window: { width: Math.max(bay - 0.3, 0.1), height: Math.max(shop.height - SIGN_HEIGHT - sill, 0.1) }, floor: shop.height, spacing: bay, firstSill: sill },
      { window: { width: 1.0, height: 1.6 }, floor: 3.2 },
    ];
    // With several shops the ground floor is a plain wall between their shopfronts (drawn in details).
    if (Array.isArray((spec as unknown as Record<string, unknown>).shops)) bands[0] = { to: shop.height, window: 'none' };
    return bands;
  },

  floorsFrom(spec) {
    return shopOf(spec).height;
  },

  details(spec, ctx, out) {
    const b = out.builder;
    const shop = shopOf(spec);
    const wall = mainWall(ctx);
    const units = (spec as unknown as Record<string, unknown>).shops;
    const sideOnly = sideShopsOnly(units);
    if (Array.isArray(units)) drawShops(spec as unknown as StreetEntry, ctx, out, shop);
    if (Array.isArray(units) && !sideOnly) {
      if (wall && isObject(shop.blade)) {
        const ground = ctx.groundOf(wall);
        drawBlade(b, out.signs, wall, shop.blade, { ground, top: Math.min(shop.height, wall.top - ground), end: PIER.width, frame: colourOr(shop.frame, ctx.look.trim), setback: 0 });
      }
    } else if (wall) {
      const ground = ctx.groundOf(wall);
      const top = Math.min(shop.height, wall.top - ground);   // the shopfront never reaches past the wall
      const frame = colourOr(shop.frame, ctx.look.trim);
      const signY = ground + top - SIGN_HEIGHT;
      // The end piers' width; the sign spans the shopfront less SIGN_MARGIN, or the room between the pilasters.
      const end = shop.pilasters ? PILASTER.width : PIER.width;
      const board = shop.pilasters ? wall.length - 2 * PILASTER.width : wall.length - SIGN_MARGIN;
      const box = shop.shutterBox !== undefined && board > 0 && top - SIGN_HEIGHT > SHUTTER_BOX;
      // The top of the shop windows: the sign's bottom, or the shutter box's.
      const head = box ? signY - SHUTTER_BOX : signY;
      const entry = spec as unknown as StreetEntry;
      const doorDefaults: DoorDefaults = { at: 'right', width: DOOR.width, height: Math.min(DOOR.height, Math.max(top - SIGN_HEIGHT - (box ? SHUTTER_BOX : 0), 0.5)), colour: frame, shape: 'rect', ground };

      // The entrance is placed first: with a set-back, the shopfront stands `setback` m in front of the wall, on `face`.
      const entrance = isObject(shop.entrance) && !Array.isArray((spec as unknown as Record<string, unknown>).doors) ? shop.entrance : undefined;
      let door: ResolvedDoor | undefined, setback = 0;
      if (entrance) {
        const want = nonNegativeOr(entrance.recess) ?? ENTRANCE_RECESS;
        const forward = want > 0 && top > SIGN_HEIGHT;
        door = placeEntrance(wall, entrance, doorDefaults, ctx.look, forward ? Math.min(DEFAULT_RECESS, want) : 0, head - ground - (forward ? SOFFIT : 0));
        if (door && forward) setback = want;
      }
      const face = setback > 0 ? shifted(wall, setback) : wall;

      // The piers (or the pilasters with their caps) at the two ends of the shopfront, from the wall to its face. In front
      // of a brought-forward shopfront the piers rise to its top, closing the ends of its fascia.
      if (top > SIGN_HEIGHT) {
        if (shop.pilasters) {
          const colour = new Color(shop.pilasters);
          const capY = Math.max(ground, ground + top - PILASTER_CAP.height);
          for (const u0 of [0, wall.length - PILASTER.width]) {
            addCuboid(b, wall, [u0, u0 + PILASTER.width], [0, setback + PILASTER.out], [ground, capY], colour, ['back', 'bottom', 'top']);
            addCuboid(b, wall, [u0, u0 + PILASTER.width], [0, setback + PILASTER_CAP.out], [capY, ground + top], colour, ['back']);
          }
        } else {
          for (const u0 of [0, wall.length - PIER.width]) {
            if (setback > 0) addCuboid(b, wall, [u0, u0 + PIER.width], [0, setback + PIER.depth], [ground, ground + top], frame, ['back', 'bottom']);
            else addCuboid(b, wall, [u0, u0 + PIER.width], [0, setback + PIER.depth], [ground, signY], frame, ['back', 'bottom', 'top']);
          }
        }
      }
      let gaps: () => DoorGap[];
      if (entrance) {
        addEntrance(b, ctx, wall, door, ground);
        const extent = door ? doorExtent(door) : undefined;
        const opening = door && extent ? [{ u0: door.u - extent.width / 2, u1: door.u + extent.width / 2, top: setback > 0 ? Infinity : ground + extent.height }] : [];
        gaps = () => opening;
        if (door && extent && setback > 0) {
          drawRecess(b, wall, face, { u: door.u, extent, setback, ground, base: ground + (riserHeight(shop.riser) ?? SILL), head, frame, glass: new Color(ctx.look.glass) });
        }
      } else {
        gaps = drawShopDoor(b, ctx, wall, entry, doorDefaults);
      }
      if (top > SIGN_HEIGHT) {
        const riser = isObject(shop.riser) ? shop.riser : undefined;
        const pieces = clear(end, wall.length - end, ground, gaps());
        if (setback > 0) {
          // The shopfront brought forward: a base (the riser, or a stall board up to the sill in the frame's colour), glass
          // panels up to the windows' top, posts where a piece meets the recess, and a head rail across the whole face (over
          // the recess too).
          const base = ground + Math.min(riserHeight(riser) ?? SILL, top - SIGN_HEIGHT);
          drawRiser(b, face, riser ?? {}, { pieces, ground, height: base - ground, frame, back: setback });
          const glass = new Color(ctx.look.glass);
          for (const [p, q] of pieces) {
            b.glass(() => addCuboid(b, face, [p, q], [-PANEL, 0], [base, head], glass, ['back', 'bottom', 'top', 'left', 'right']));
            if (p > end + EPSILON) addCuboid(b, face, [p, p + FRAME_WIDTH], [0, FRAME_OUT], [base, head - FRAME_WIDTH], frame, ['back', 'bottom']);
            if (q < wall.length - end - EPSILON) addCuboid(b, face, [q - FRAME_WIDTH, q], [0, FRAME_OUT], [base, head - FRAME_WIDTH], frame, ['back', 'bottom']);
          }
          addCuboid(b, face, [end, wall.length - end], [0, FRAME_OUT], [head - FRAME_WIDTH, head], frame, ['back', 'left', 'right']);
          // The fascia closes the top of the brought-forward shopfront, from the windows' top to the shopfront's top, between
          // the piers or pilasters (which close its ends: it has no faces of its own there).
          addCuboid(b, wall, [end, wall.length - end], [0, setback], [head, ground + top], frame, ['back', 'left', 'right']);
        } else if (riser) {
          drawRiser(b, wall, riser, { pieces, ground, height: Math.min(riserHeight(riser)!, top - SIGN_HEIGHT), frame, back: 0 });
        }
        const mullions = isObject(shop.mullions) ? shop.mullions : undefined;
        if (mullions || shop.transom !== undefined || setback > 0) {
          const count = typeof mullions?.count === 'number' && Number.isInteger(mullions.count) && mullions.count >= 1 && mullions.count <= MAX_MULLIONS ? mullions.count : MULLIONS;
          drawGlazing(b, entry, ctx, wall, face, {
            ground, head, mullions: mullions ? count : 0, transom: shop.transom, posts: setback > 0 ? frame : undefined,
            colour: colourOr(mullions?.colour, `#${frame.getHexString()}`), gaps: gaps(),
          });
        }
      }
      if (isObject(shop.sign) && board > 0) {
        out.signs.add(face, { u: wall.length / 2, y: signY, width: board, height: SIGN_HEIGHT, sign: shop.sign as unknown as SignSpec });
      }
      if (box) {
        addCuboid(b, face, [(wall.length - board) / 2, (wall.length + board) / 2], [0, SHUTTER_BOX], [signY - SHUTTER_BOX, signY], new Color(shop.shutterBox!), ['back']);
      }
      if (typeof shop.awning === 'string' && board > 0) {
        addAwning(b, face, { u: wall.length / 2, width: board, y: head, depth: AWNING_DEPTH, drop: AWNING_DROP, colour: colourOr(shop.awning, ctx.look.trim) });
      }
      if (isObject(shop.blade)) drawBlade(b, out.signs, wall, shop.blade, { ground, top, end, frame, setback });
    }
    // The cornice along the top of every street wall (the ends are against the neighbours, the back against the wall).
    if (typeof spec.cornice === 'string') {
      const colour = colourOr(spec.cornice, ctx.look.trim);
      for (const w of ctx.front) addCuboid(b, w, [0, w.length], [0, CORNICE_OUT], [w.top - CORNICE_HEIGHT, w.top], colour, ['back', 'left', 'right']);
    }
  },

  check(spec) {
    const problems: string[] = [];
    const s = spec as unknown as Record<string, unknown>;
    const HEX = /^#[0-9a-fA-F]{6}$/;
    const colour = (field: string, v: unknown) => {
      if (v !== undefined && !(typeof v === 'string' && HEX.test(v))) problems.push(`${field} ${typeof v === 'string' ? `"${v}"` : String(v)} must be #rrggbb`);
    };
    const signFields = (field: string, sign: Record<string, unknown>) => {
      problems.push(...signProblems(sign as unknown as SignSpec).map((m) => m.replace(/^sign /, `${field}.`)));
      problems.push(...oneOf(sign, 'font', FONTS).map((m) => `${field}.${m}`));
      problems.push(...oneOf(sign, 'weight', WEIGHTS).map((m) => `${field}.${m}`));
    };
    if (!isObject(s.shop)) problems.push(s.shop === undefined ? 'shop is required' : 'shop must be an object');
    else {
      const o = s.shop;
      problems.push(...positiveFields(o, ['height'], 'shop.'));
      colour('shop.frame', o.frame);
      colour('shop.awning', o.awning);
      if (o.panes !== undefined && !(typeof o.panes === 'number' && Number.isInteger(o.panes) && o.panes > 0)) problems.push(`shop.panes ${String(o.panes)} must be a positive whole number`);
      if (o.sign !== undefined) {
        if (!isObject(o.sign)) problems.push('shop.sign must be an object');
        else signFields('shop.sign', o.sign);
      }
      if (o.mullions !== undefined) {
        if (!isObject(o.mullions)) problems.push('shop.mullions must be an object');
        else {
          const c = o.mullions.count;
          if (c !== undefined && !(typeof c === 'number' && Number.isInteger(c) && c >= 1 && c <= MAX_MULLIONS)) problems.push(`shop.mullions.count ${String(c)} must be a whole number from 1 to ${MAX_MULLIONS}`);
          colour('shop.mullions.colour', o.mullions.colour);
        }
      }
      problems.push(...positiveFields(o, ['transom'], 'shop.'));
      if (o.riser !== undefined) {
        if (!isObject(o.riser)) problems.push('shop.riser must be an object');
        else {
          problems.push(...positiveFields(o.riser, ['height'], 'shop.riser.'));
          colour('shop.riser.colour', o.riser.colour);
          problems.push(...oneOf(o.riser, 'material', STREET_MATERIALS).map((m) => `shop.riser.${m}`));
        }
      }
      colour('shop.pilasters', o.pilasters);
      colour('shop.shutterBox', o.shutterBox);
      if (o.blade !== undefined) {
        if (!isObject(o.blade)) problems.push('shop.blade must be an object');
        else {
          signFields('shop.blade', o.blade);
          problems.push(...oneOf(o.blade, 'at', BLADE_AT).map((m) => `shop.blade.${m}`));
          problems.push(...positiveFields(o.blade, ['width', 'height'], 'shop.blade.'));
          problems.push(...nonNegativeFields(o.blade, ['y'], 'shop.blade.'));
        }
      }
      if (o.entrance !== undefined) {
        // At the right end, as the shop's door, when `at` is left out.
        problems.push(...doorProblems('shop.entrance', o.entrance, { rich: true, atOptional: true }));
        if (s.doors !== undefined) problems.push('shop.entrance is not drawn when doors is written: move it into doors');
        else if (s.door !== undefined) problems.push('door is not drawn when shop.entrance is written: move it into shop.entrance');
      }
    }
    colour('cornice', s.cornice);
    if (s.shops !== undefined) {
      if (!Array.isArray(s.shops)) problems.push('shops must be a list');
      else {
        if (isObject(s.shop) && !sideShopsOnly(s.shops)) {
          for (const f of NOT_WITH_SHOPS) if (s.shop[f] !== undefined) problems.push(`shop.${f} is not drawn when shops is written: give each shop its own`);
        }
        s.shops.forEach((u: unknown, i) => {
          const f = `shops[${i}]`;
          if (!isObject(u)) { problems.push(`${f} must be an object`); return; }
          for (const k of ['from', 'to']) {
            const v = u[k];
            if (!(typeof v === 'number' && Number.isFinite(v) && v >= 0)) problems.push(`${f}.${k} ${v === undefined ? 'is required' : `${String(v)} must be a number of metres, 0 or more`}`);
          }
          if (typeof u.from === 'number' && typeof u.to === 'number' && !(u.to > u.from)) problems.push(`${f}.to must be more than ${f}.from`);
          problems.push(...positiveFields(u, ['height', 'signHeight'], `${f}.`));
          for (const k of ['fascia', 'awning', 'frame', 'fill']) colour(`${f}.${k}`, u[k]);
          if (u.wall !== undefined && !isPoint(u.wall)) problems.push(`${f}.wall must be an [x, z] point`);
          if (u.door !== undefined) {
            if (!isObject(u.door)) problems.push(`${f}.door must be an object`);
            else {
              if (!(typeof u.door.at === 'number' && Number.isFinite(u.door.at))) problems.push(`${f}.door.at ${u.door.at === undefined ? 'is required' : `${String(u.door.at)} must be a number of metres`}`);
              problems.push(...positiveFields(u.door, ['width', 'height'], `${f}.door.`));
              colour(`${f}.door.colour`, u.door.colour);
            }
          }
          if (u.sign !== undefined) {
            if (!isObject(u.sign)) problems.push(`${f}.sign must be an object`);
            else signFields(`${f}.sign`, u.sign);
          }
          if (u.mullions !== undefined) {
            if (!isObject(u.mullions)) problems.push(`${f}.mullions must be an object`);
            else {
              const c = u.mullions.count;
              if (c !== undefined && !(typeof c === 'number' && Number.isInteger(c) && c >= 1 && c <= MAX_MULLIONS)) problems.push(`${f}.mullions.count ${String(c)} must be a whole number from 1 to ${MAX_MULLIONS}`);
              colour(`${f}.mullions.colour`, u.mullions.colour);
            }
          }
          if (u.riser !== undefined) {
            if (!isObject(u.riser)) problems.push(`${f}.riser must be an object`);
            else {
              problems.push(...positiveFields(u.riser, ['height'], `${f}.riser.`));
              colour(`${f}.riser.colour`, u.riser.colour);
              problems.push(...oneOf(u.riser, 'material', STREET_MATERIALS).map((m) => `${f}.riser.${m}`));
            }
          }
        });
      }
    }
    return problems;
  },

  placement(spec, view) {
    return placeShops(spec as unknown as Record<string, unknown>, view).problems;
  },
};
export default def;

/** True when `shops` is a non-empty list of shops that all stand on other walls (`wall`): `shop` keeps the main street wall. */
function sideShopsOnly(units: unknown): boolean {
  return Array.isArray(units) && units.length > 0 && units.every((u) => isObject(u) && isPoint(u.wall));
}

/** The fields of `shop` that `shops` takes the place of, unless every shop stands on another wall. */
const NOT_WITH_SHOPS = ['sign', 'awning', 'entrance', 'panes', 'pilasters', 'shutterBox', 'transom'];
/** A shop's end posts: this wide. */
const SHOP_POST = 0.12;
/** A shop's own door by default. */
const UNIT_DOOR = { width: 1.0, height: 2.3 };

/** A shop of `shops` placed on a street wall: `u0` < `u1` along it (m from its `a`). */
interface PlacedShop { index: number; unit: Record<string, unknown>; wall: Wall; u0: number; u1: number }

/**
 * Where the entry's `shops` stand on the street walls `front`: each on the street wall under its middle, its ends mapped
 * onto that wall's length as frontPlace maps a place. Shops with unusable `from`/`to` are left out (check reports them);
 * those that run off the frontage, do not fit on one street wall or overlap an earlier one are left out with a problem.
 */
export function placeShops(spec: Record<string, unknown>, view: { front: readonly Wall[]; walls: readonly Wall[]; rb: ResolvedBuilding }): { placed: PlacedShop[]; problems: string[] } {
  const placed: PlacedShop[] = [];
  const problems: string[] = [];
  const list = spec.shops;
  if (!Array.isArray(list) || view.front.length === 0) return { placed, problems };
  const fmt = (n: number) => String(+n.toFixed(2));
  list.forEach((u: unknown, index) => {
    if (!isObject(u) || typeof u.from !== 'number' || typeof u.to !== 'number' || !Number.isFinite(u.from) || !Number.isFinite(u.to) || !(u.to > u.from)) return;
    let front: readonly Wall[] = view.front;
    if (u.wall !== undefined) {
      const near = isPoint(u.wall) ? nearestWall(view.walls, toWorld(view.rb, u.wall)) : null;
      if (!near || near.distance > POINT_TOLERANCE) { problems.push(`shops[${index}].wall is not on a wall of the building`); return; }
      front = frontWalls(view.walls, near.wall);
    }
    const frontage = frontSpan({ front }).length;
    const name = `shops[${index}] from ${fmt(u.from)} to ${fmt(u.to)} m`;
    if (u.from < -EPSILON_PLACE || u.to > frontage + EPSILON_PLACE) { problems.push(`${name} runs off the ${u.wall === undefined ? 'street frontage' : 'wall'} (${fmt(frontage)} m)`); return; }
    const mid = frontPlace({ front }, (u.from + u.to) / 2);
    const a = frontPlace({ front }, Math.max(u.from, 0)), b = frontPlace({ front }, Math.min(u.to, frontage));
    const on = (p: { wall: Wall; u: number } | undefined) => p !== undefined && mid !== undefined && p.wall === mid.wall;
    if (!mid || !on(a) || !on(b)) { problems.push(`${name} does not fit on one ${u.wall === undefined ? 'street ' : ''}wall`); return; }
    const u0 = Math.min(a!.u, b!.u), u1 = Math.max(a!.u, b!.u);
    const other = placed.find((p) => p.wall === mid.wall && Math.min(p.u1, u1) - Math.max(p.u0, u0) > EPSILON_PLACE);
    if (other) { problems.push(`${name} overlaps shops[${other.index}]`); return; }
    if (isObject(u.door) && typeof u.door.at === 'number') {
      const half = (positiveOr(u.door.width) ?? UNIT_DOOR.width) / 2;
      if (u.door.at - half < SHOP_POST - EPSILON_PLACE || u.door.at + half > u.to - u.from - SHOP_POST + EPSILON_PLACE) problems.push(`shops[${index}].door at ${fmt(u.door.at)} m runs off the shop`);
    }
    placed.push({ index, unit: u, wall: mid.wall, u0, u1 });
  });
  return { placed, problems };
}
/** Slack (m) when shops are matched against the frontage and each other. */
const EPSILON_PLACE = 1e-3;

/**
 * The entry's `shops` (placeShops; the ones that cannot stand are left out), each on its street wall: end posts, a stall
 * board, the glass or a fill split by mullions between rails, the board with its sign or fascia, and the awning. The
 * entry's doors (fitDoors, drawn later by the extras) are left clear: the stall board, glass and mullions stop either
 * side of a door, and glass fills the room over it up to the board.
 */
function drawShops(spec: StreetEntry, ctx: ArchetypeContext, out: DetailSink, shop: ReturnType<typeof shopOf>): void {
  const b = out.builder;
  const { placed } = placeShops(spec as unknown as Record<string, unknown>, ctx);
  if (placed.length === 0) return;
  const doors = fitDoors(spec, ctx.front, mainWall(ctx), ctx.groundOf, entryDoorDefaults(ctx), ctx.look, def as never).doors;
  const glass = new Color(ctx.look.glass);
  for (const p of placed) {
    const u = p.unit;
    const wall = p.wall;
    const ground = ctx.groundOf(wall);
    const top = ground + Math.min(positiveOr(u.height) ?? shop.height, wall.top - ground);
    const frame = colourOr(u.frame ?? shop.frame, ctx.look.trim);
    const sign = isObject(u.sign) ? u.sign : undefined;
    const fascia = colourField(u.fascia);
    const board = sign || fascia ? Math.min(positiveOr(u.signHeight) ?? SIGN_HEIGHT, top - ground - 0.5) : 0;
    const head = top - Math.max(board, 0);
    const riser = isObject(u.riser) ? u.riser : isObject(shop.riser) ? shop.riser : undefined;
    const base = ground + Math.min(riserHeight(riser) ?? SILL, Math.max(head - ground - 0.3, 0));
    if (!(head - base > FRAME_WIDTH * 2)) continue;
    const gaps: DoorGap[] = doors.flatMap((d) => {
      const along = onWallLine(wall, d.wall, d.u);
      if (along === undefined) return [];
      const { width, height } = doorExtent(d.door);
      return along + width / 2 > p.u0 && along - width / 2 < p.u1 ? [{ u0: along - width / 2, u1: along + width / 2, top: d.ground + height }] : [];
    });
    // The shop's own door: `at` from its left end (seen from the street), which is the wall's u1 end.
    const own = isObject(u.door) && typeof u.door.at === 'number' && Number.isFinite(u.door.at) ? u.door : undefined;
    if (own) {
      const width = positiveOr(own.width) ?? UNIT_DOOR.width, height = Math.min(positiveOr(own.height) ?? UNIT_DOOR.height, head - ground - 0.1);
      const at = p.u1 - (own.at as number);
      gaps.push({ u0: at - width / 2, u1: at + width / 2, top: ground + height });
      const doorFrame = colourOr(own.colour ?? u.frame ?? shop.frame, ctx.look.trim);
      addCuboid(b, wall, [at - width / 2, at - width / 2 + FRAME_WIDTH], [0, FRAME_OUT], [ground, ground + height], doorFrame, ['back', 'bottom']);
      addCuboid(b, wall, [at + width / 2 - FRAME_WIDTH, at + width / 2], [0, FRAME_OUT], [ground, ground + height], doorFrame, ['back', 'bottom']);
      addCuboid(b, wall, [at - width / 2, at + width / 2], [0, FRAME_OUT], [ground + height - FRAME_WIDTH, ground + height], doorFrame, ['back']);
      addCuboid(b, wall, [at - width / 2 + FRAME_WIDTH, at + width / 2 - FRAME_WIDTH], [0, PATCH_OUT], [ground, ground + 0.12], doorFrame, ['back', 'bottom']);
      b.glass(() => addCuboid(b, wall, [at - width / 2 + FRAME_WIDTH, at + width / 2 - FRAME_WIDTH], [0, PATCH_OUT], [ground + 0.12, ground + height - FRAME_WIDTH], glass, ['back', 'bottom', 'top', 'left', 'right']));
    }
    const inner: [number, number] = [p.u0 + SHOP_POST, p.u1 - SHOP_POST];
    // The end posts, the stall board, the glass (or fill) and, over each door, glass up to the head.
    for (const u0 of [p.u0, p.u1 - SHOP_POST]) addCuboid(b, wall, [u0, u0 + SHOP_POST], [0, PIER.depth], [ground, head], frame, ['back', 'bottom']);
    const low = clear(inner[0], inner[1], ground, gaps);
    drawRiser(b, wall, riser ?? {}, { pieces: low, ground, height: base - ground, frame, back: 0 });
    const fill = colourField(u.fill);
    const pane = (u0: number, u1: number, y0: number, y1: number) => {
      if (fill) addCuboid(b, wall, [u0, u1], [0, PATCH_OUT], [y0, y1], new Color(fill), ['back', 'bottom', 'top', 'left', 'right']);
      else b.glass(() => addCuboid(b, wall, [u0, u1], [0, PATCH_OUT], [y0, y1], glass, ['back', 'bottom', 'top', 'left', 'right']));
    };
    for (const [u0, u1] of clear(inner[0], inner[1], base, gaps)) pane(u0, u1, base, head);
    for (const g of gaps) {
      const g0 = Math.max(g.u0, inner[0]), g1 = Math.min(g.u1, inner[1]);
      if (g1 > g0 && head - g.top > 0.15) pane(g0, g1, g.top + 0.05, head);
    }
    // The rails: one under the board (or at the top), one on the stall board.
    addCuboid(b, wall, [inner[0], inner[1]], [0, FRAME_OUT], [head - FRAME_WIDTH, head], frame, ['back']);
    for (const [u0, u1] of low) addCuboid(b, wall, [u0, u1], [0, FRAME_OUT], [base, base + FRAME_WIDTH], frame, ['back']);
    const mullions = isObject(u.mullions) ? u.mullions : isObject(shop.mullions) ? shop.mullions : undefined;
    const count = typeof mullions?.count === 'number' && Number.isInteger(mullions.count) && mullions.count >= 1 && mullions.count <= MAX_MULLIONS ? mullions.count : mullions ? MULLIONS : 0;
    const barColour = colourOr(mullions?.colour, `#${frame.getHexString()}`);
    for (let k = 1; k <= count; k++) {
      const at = inner[0] + (k * (inner[1] - inner[0])) / (count + 1);
      if (!gaps.some((g) => g.u0 < at + FRAME_WIDTH / 2 && g.u1 > at - FRAME_WIDTH / 2)) addCuboid(b, wall, [at - FRAME_WIDTH / 2, at + FRAME_WIDTH / 2], [0, FRAME_OUT], [base, head - FRAME_WIDTH], barColour, ['back', 'bottom']);
    }
    const mid = (p.u0 + p.u1) / 2, width = p.u1 - p.u0;
    if (sign && board > 0) out.signs.add(wall, { u: mid, y: head, width, height: board, sign: sign as unknown as SignSpec });
    else if (fascia && board > 0) addCuboid(b, wall, [p.u0, p.u1], [0, PIER.depth], [head, top], new Color(fascia), ['back']);
    if (typeof u.awning === 'string' && colourField(u.awning)) addAwning(b, wall, { u: mid, width, y: head, depth: AWNING_DEPTH, drop: AWNING_DROP, colour: colourOr(u.awning, ctx.look.trim) });
  }
}

/**
 * The entrance's recess, its door (`u`, `extent`) on `wall` and the shopfront's `face` `setback` m in front: glass
 * returns facing into the recess from the stall board's top (`base`) up to the soffit, standing against the door's jambs
 * and reaching the face; a soffit SOFFIT thick on top of the door; glass at the face over the soffit up to the windows'
 * top (`head`), with the soffit's front as its rail (the face's head rail runs over it); and a floor.
 */
function drawRecess(b: GeometryBuilder, wall: Wall, face: Wall, o: { u: number; extent: { width: number; height: number }; setback: number; ground: number; base: number; head: number; frame: Color; glass: Color }): void {
  const u0 = o.u - o.extent.width / 2, u1 = o.u + o.extent.width / 2;
  const soffit = o.ground + o.extent.height;
  const out: [number, number] = [0, o.setback];
  b.glass(() => addCuboid(b, wall, [u0 - PANEL, u0], out, [o.base, soffit], o.glass, ['back', 'front', 'top', 'bottom', 'left']));
  b.glass(() => addCuboid(b, wall, [u1, u1 + PANEL], out, [o.base, soffit], o.glass, ['back', 'front', 'top', 'bottom', 'right']));
  addCuboid(b, wall, [u0, u1], out, [soffit, soffit + SOFFIT], o.frame, ['back', 'left', 'right']);
  if (o.head > soffit + SOFFIT + EPSILON) b.glass(() => addCuboid(b, face, [u0, u1], [-PANEL, 0], [soffit + SOFFIT, o.head], o.glass, ['back', 'bottom', 'top', 'left', 'right']));
  addCuboid(b, wall, [u0, u1], out, [o.ground, o.ground + LOBBY_FLOOR.height], new Color(LOBBY_FLOOR.colour), ['back', 'bottom', 'left', 'right']);
}

/**
 * The shop's door on `wall` when it has no entrance: the entry's door as before (addEntryDoors). Returns a function giving
 * the stretches of `wall` the shop's doors take (the entry's `doors` too, drawn later), so that the riser and the mullions
 * leave them clear.
 */
function drawShopDoor(b: GeometryBuilder, ctx: ArchetypeContext, wall: Wall, spec: StreetEntry, d: DoorDefaults): () => DoorGap[] {
  const e = spec as unknown as Record<string, unknown>;
  const own = addEntryDoors(b, ctx, wall, spec, d);
  if (!Array.isArray(e.doors)) {
    if (!own) return () => [];
    const height = (isObject(e.door) ? positiveOr(e.door.height) : undefined) ?? d.height;
    return () => [{ u0: own.u - own.width / 2, u1: own.u + own.width / 2, top: d.ground + height }];
  }
  let gaps: DoorGap[] | undefined;
  return () => {
    gaps ??= fitDoors(spec, ctx.front, wall, ctx.groundOf, entryDoorDefaults(ctx), ctx.look, def as never).doors.flatMap((p) => {
      const along = onWallLine(wall, p.wall, p.u);
      if (along === undefined) return [];
      const { width, height } = doorExtent(p.door);
      return [{ u0: along - width / 2, u1: along + width / 2, top: p.ground + height }];
    });
    return gaps;
  };
}

/** `[u0, u1]` less the stretches of `gaps` that reach above `y`: the pieces left, in order. */
function clear(u0: number, u1: number, y: number, gaps: readonly DoorGap[]): [number, number][] {
  let pieces: [number, number][] = [[u0, u1]];
  for (const g of gaps) {
    if (!(y < g.top)) continue;
    pieces = pieces.flatMap(([p, q]): [number, number][] => (g.u1 <= p || g.u0 >= q ? [[p, q]] : [[p, Math.min(q, g.u0)], [Math.max(p, g.u1), q]])).filter(([p, q]) => q - p > EPSILON);
  }
  return pieces;
}

/**
 * The stall riser on `pieces` of `wall`: boxes `height` m tall from `ground`, from `back` m behind the wall to RISER_OUT
 * out of it. Its colour is its own, else the frame's; with a material its face is drawn as a wall (addWalls) carrying a
 * grid with the material's surface, so the pattern is drawn on it, and the boxes keep only their tops and ends.
 */
function drawRiser(b: GeometryBuilder, wall: Wall, riser: Record<string, unknown>, o: { pieces: [number, number][]; ground: number; height: number; frame: Color; back: number }): void {
  if (!(o.height > 0)) return;
  const colour = colourOr(riser.colour, `#${o.frame.getHexString()}`);
  const surface: WallSurface | undefined = materialLook(riser.material)?.surface;
  const y0 = o.ground, y1 = o.ground + o.height;
  for (const [u0, u1] of o.pieces) {
    if (!surface) {
      addCuboid(b, wall, [u0, u1], [-o.back, RISER_OUT], [y0, y1], colour, ['back', 'bottom']);
      continue;
    }
    addCuboid(b, wall, [u0, u1], [-o.back, RISER_OUT], [y0, y1], colour, ['back', 'bottom', 'front']);
    // The face: the front edge of an outline reaching back into the wall (as a window patch is drawn, street-windows.ts).
    const d: XZ = [(wall.b[0] - wall.a[0]) / wall.length, (wall.b[1] - wall.a[1]) / wall.length];
    const at = (u: number, out: number): XZ => [wall.a[0] + d[0] * u + wall.normal[0] * out, wall.a[1] + d[1] * u + wall.normal[1] * out];
    const outline: XZ[] = [at(u0, -1), at(u0, RISER_OUT), at(u1, RISER_OUT), at(u1, -1)];
    const same = (p: XZ, q: XZ): boolean => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9;
    const isFace = (p: XZ, q: XZ): boolean => same(p, outline[1]!) && same(q, outline[2]!);
    const band: WallBand = { y0, y1, style: 'blank', colour, grid: { ...styleGrid('blank'), surface }, originU: 0, originY: y0 };
    b.addWalls(outline, y0, y1, y0, colour, 'blank', undefined, o.ground, undefined, (p, q) => (isFace(p, q) ? [band] : undefined), (p, q) => !isFace(p, q));
  }
}

/**
 * The shop windows on `wall`: the first row of the shopfront band's shader windows (streetWallBands, the same grid the
 * wall is drawn with), whole windows on the wall only; none where the entry's `floors` take the windows away.
 */
function shopWindows(spec: StreetEntry, ctx: ArchetypeContext, wall: Wall, ground: number): { u0: number; u1: number; y0: number; y1: number }[] {
  const band = streetWallBands(spec, def as never, ctx)(wall)[0];
  const w = band?.grid.window;
  if (!band || !w || !(band.grid.bay > 0)) return [];
  const { bay, floor } = band.grid;
  const y0 = band.originY + w.y0 * floor, y1 = band.originY + w.y1 * floor;
  if (y0 < band.y0 - EPSILON || y1 > band.y1 + EPSILON) return [];
  const plan = planFloors(spec, 0, floorsFromOf(spec, def as never));
  if (plan && ground + plan.from < y1 && ground + plan.to > y0) return [];
  const first = Math.floor(-band.originU / bay) - 1, last = Math.ceil((wall.length - band.originU) / bay) + 1;
  if (last - first > MAX_REPEAT) return [];
  const out: { u0: number; u1: number; y0: number; y1: number }[] = [];
  for (let k = first; k <= last; k++) {
    const u0 = band.originU + (k + w.x0) * bay, u1 = band.originU + (k + w.x1) * bay;
    if (u0 >= -EPSILON && u1 <= wall.length + EPSILON) out.push({ u0, u1, y0, y1 });
  }
  return out;
}

/**
 * The shop windows' glazing (the windows of `wall`, drawn on `face`, the shopfront's line), in `colour`, FRAME_OUT out:
 * a transom `transom` m tall under `head` (the sign's or the shutter box's bottom) across each window, a rail at its foot
 * and BAR_WIDTH bars cutting it into panes about TRANSOM_PANE wide; `mullions` bars FRAME_WIDTH wide splitting each
 * window evenly, up to the transom; and, with `posts` (a shopfront brought forward, whose glass runs across), a post twice
 * FRAME_WIDTH wide in that colour midway between neighbouring windows. Bars in front of a door are left out; a transom
 * rail only where it crosses one.
 */
function drawGlazing(b: GeometryBuilder, spec: StreetEntry, ctx: ArchetypeContext, wall: Wall, face: Wall, o: { ground: number; head: number; mullions: number; transom: number | undefined; posts: Color | undefined; colour: Color; gaps: DoorGap[] }): void {
  const out: [number, number] = [0, FRAME_OUT];
  const bar = (u0: number, u1: number, y0: number, y1: number, colour = o.colour) => {
    if (!o.gaps.some((g) => y0 < g.top && g.u0 < u1 - EPSILON && g.u1 > u0 + EPSILON)) addCuboid(b, face, [u0, u1], out, [y0, y1], colour, ['back', 'bottom']);
  };
  const windows = shopWindows(spec, ctx, wall, o.ground);
  windows.forEach((win, i) => {
    const head = Math.min(win.y1, o.head);
    const width = win.u1 - win.u0;
    let top = head;
    if (o.transom !== undefined && head - o.transom > win.y0 + FRAME_WIDTH) {
      top = head - o.transom;
      // The rail runs across the window, broken only where a door (or the recess) stands.
      for (const [p, q] of clear(win.u0, win.u1, top - FRAME_WIDTH / 2, o.gaps)) addCuboid(b, face, [p, q], out, [top - FRAME_WIDTH / 2, top + FRAME_WIDTH / 2], o.colour, ['back', 'bottom']);
      const panes = Math.max(2, Math.round(width / TRANSOM_PANE));
      for (let k = 1; k < panes; k++) {
        const u = win.u0 + (k * width) / panes;
        bar(u - BAR_WIDTH / 2, u + BAR_WIDTH / 2, top + FRAME_WIDTH / 2, head);
      }
    }
    for (let k = 1; k <= o.mullions; k++) {
      const u = win.u0 + (k * width) / (o.mullions + 1);
      bar(u - FRAME_WIDTH / 2, u + FRAME_WIDTH / 2, win.y0, top);
    }
    const next = windows[i + 1];
    if (o.posts && next) {
      const u = (win.u1 + next.u0) / 2;
      bar(u - FRAME_WIDTH, u + FRAME_WIDTH, win.y0, o.head - FRAME_WIDTH, o.posts);
    }
  });
}

/**
 * The blade sign at the shopfront's `at` end, on the end pier's centre, `setback` + BLADE.out m from the wall, and its
 * bracket in the frame's colour from the wall: an arm along its top to its far edge and a stay to its foot. Its bottom is
 * written (`y`) or the shopfront's top, lowered so that it and its arm stay below the wall's top; none when they cannot.
 */
function drawBlade(b: GeometryBuilder, signs: SignSink, wall: Wall, blade: Record<string, unknown>, o: { ground: number; top: number; end: number; frame: Color; setback: number }): void {
  const width = positiveOr(blade.width) ?? BLADE.width, height = positiveOr(blade.height) ?? BLADE.height;
  const room = wall.top - o.ground - height - BLADE_BAR;
  if (room < 0) return;
  const y = o.ground + Math.min(nonNegativeOr(blade.y) ?? o.top, room);
  const u = blade.at === 'right' ? o.end / 2 : wall.length - o.end / 2;
  const off = o.setback + BLADE.out;
  const sign: Record<string, unknown> = {};
  for (const k of ['text', 'colour', 'textColour', 'font', 'weight']) if (blade[k] !== undefined) sign[k] = blade[k];
  signs.addBlade(wall, { u, y, width, height, out: off, sign: sign as unknown as SignSpec });
  const half = BLADE_BAR / 2;
  addCuboid(b, wall, [u - half, u + half], [0, off + width], [y + height, y + height + BLADE_BAR], o.frame, ['back']);
  addCuboid(b, wall, [u - half, u + half], [0, off], [y, y + BLADE_BAR], o.frame, ['back']);
}
