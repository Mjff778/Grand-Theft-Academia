import { Color } from 'three';
import type { ArchetypeDef } from '../archetype-registry.ts';
import { addEntryDoors, colourOr, isObject, mainWall, positiveOr, type DoorDefaults } from '../archetype-kit.ts';
import { doorExtent, resolveDoor } from '../street-doors.ts';
import { positiveFields } from '../primitives.ts';
import { addAwning } from '../street-parts.ts';
import type { BandSpec } from '../street-profile.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** A long low-rise block with plain windows and an entrance in the middle of the street wall: a door and a canopy over it. */
    slab: {
      entrance?: {
        /** Door width (m): 2.0 by default (the entry's `door` wins; with `doors`, each door's own). */
        width?: number;
        /** Door height (m): 2.6 by default (the entry's `door` wins; with `doors`, each door's own). */
        height?: number;
        /** A colour: the canopy over the door. The entry's trim by default. */
        canopy?: string;
      };
    };
  }
}

const defaultBands = (): BandSpec[] => [{ window: { width: 1.6, height: 1.8 }, floor: 3.6 }];
const DOOR = { width: 2.0, height: 2.6 };
/** The canopy: 2.0 m out, 0.4 m above the door at the wall and falling 0.1 m, a metre wider than the door. */
const CANOPY = { depth: 2.0, rise: 0.4, drop: 0.1, extra: 1.0 };

const def: ArchetypeDef<'slab'> = {
  type: 'slab',

  bands: defaultBands,

  details(spec, ctx, out) {
    const wall = mainWall(ctx);
    if (!wall) return;
    const ground = ctx.groundOf(wall);
    const entrance: Record<string, unknown> = isObject(spec.entrance) ? spec.entrance : {};
    // With `doors` the entrance's size is the defaults of every door, and the canopy clears all of the first one.
    const doors: unknown[] | undefined = Array.isArray(spec.doors) ? spec.doors : undefined;
    const own: Record<string, unknown> = !doors && isObject(spec.door) ? spec.door : {};
    const height = positiveOr(own.height) ?? positiveOr(entrance.height) ?? DOOR.height;
    const width = positiveOr(own.width) ?? positiveOr(entrance.width) ?? DOOR.width;
    const trim = new Color(ctx.look.trim);
    const d: DoorDefaults = { at: 'centre', width, height, colour: trim, shape: 'rect', ground };
    const door = addEntryDoors(out.builder, ctx, wall, spec, d);
    if (!door) return;
    const top = doors && isObject(doors[0]) ? doorExtent(resolveDoor(doors[0], d, ctx.look)).height : height;
    const y = ground + top + CANOPY.rise;
    if (y > wall.top) return;   // no room under the wall's top
    const canopyWidth = Math.min(door.width + CANOPY.extra, wall.length);
    const u = Math.min(Math.max(door.u, canopyWidth / 2), wall.length - canopyWidth / 2);
    addAwning(out.builder, wall, { u, width: canopyWidth, y, depth: CANOPY.depth, drop: CANOPY.drop, colour: colourOr(entrance.canopy, ctx.look.trim) });
  },

  check(spec) {
    const s = spec as unknown as Record<string, unknown>;
    if (s.entrance === undefined) return [];
    if (!isObject(s.entrance)) return ['entrance must be an object'];
    const o = s.entrance;
    const problems = positiveFields(o, ['width', 'height'], 'entrance.');
    if (o.canopy !== undefined && !(typeof o.canopy === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.canopy))) problems.push(`entrance.canopy ${typeof o.canopy === 'string' ? `"${o.canopy}"` : String(o.canopy)} must be #rrggbb`);
    return problems;
  },
};
export default def;
