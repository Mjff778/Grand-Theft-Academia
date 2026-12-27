import type { ArchetypeDef } from '../archetype-registry.ts';
import { colourOr, footBand, frontOriginU, isObject, mainWall, positiveOr } from '../archetype-kit.ts';
import { positiveFields } from '../primitives.ts';
import { materialStyle } from '../street-facade.ts';
import { addBalconies, balconyColumns } from '../street-parts.ts';
import type { BandSpec } from '../street-profile.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** A tall block: one curtain-wall band when it is glass, else concrete with plain windows; balconies on the street wall. */
    tower: {
      /** Balconies along the street wall, one per window bay on every `every`-th floor from floor `from`. None by default. */
      balconies?: {
        /** The first floor with balconies, the ground floor being 0: 2 by default. */
        from?: number;
        /** Metres out of the wall: 1.5 by default. */
        depth?: number;
        /** Slab and parapet colour: the entry's trim by default. */
        colour?: string;
        /** A thin glass-coloured pane for the parapet instead of a solid one. */
        glass?: boolean;
        /** Every n-th floor from `from` (a whole number): 1 by default. */
        every?: number;
      };
    };
  }
}

const CONCRETE_BAND: BandSpec = { material: 'concrete', window: { width: 1.4, height: 1.6 }, floor: 2.9 };
const BALCONY_FROM = 2, BALCONY_DEPTH = 1.5;
/**
 * At most this many balconies per building: each is 26 triangles, so a tower keeps under about 2,000 detail triangles.
 * When more would fit, the rows are spread over the full height (a larger `every`), and when one row alone is too many,
 * only every n-th column gets balconies.
 */
export const MAX_BALCONIES = 72;

const defaultBands = (spec: { material?: unknown }, style: string): BandSpec[] => {
  const glass = (materialStyle(spec.material) ?? style) === 'glass';
  return glass ? [{ material: 'glass' }] : [{ ...CONCRETE_BAND }];
};

const def: ArchetypeDef<'tower'> = {
  type: 'tower',

  bands: (spec, ctx) => defaultBands(spec, ctx.look.style),

  details(spec, ctx, out) {
    const wall = mainWall(ctx);
    const balconies = isObject(spec.balconies) ? spec.balconies : undefined;
    if (!wall || !balconies) return;
    const ground = ctx.groundOf(wall);
    const foot = footBand(spec as unknown as Record<string, unknown>, defaultBands(spec, ctx.look.style)[0], ctx, ground, wall.top);
    const { bay, floor } = foot.grid;
    const from = typeof balconies.from === 'number' && Number.isFinite(balconies.from) && balconies.from >= 0 ? Math.floor(balconies.from) : BALCONY_FROM;
    const every0 = Math.max(1, Math.floor(positiveOr(balconies.every) ?? 1));
    const floors = Math.floor((wall.top - ground) / floor + 1e-9);   // floors whose slab is below the wall's top
    const bays = positiveOr(spec.bays) !== undefined && Number.isInteger(spec.bays) ? (spec.bays as number) : undefined;
    const originU = frontOriginU(ctx, wall, bay, bays);   // the shader's window columns on this wall
    const columnCount = balconyColumns(wall.length, bay, originU).length;
    if (columnCount < 1 || floors <= from) return;
    // Keep to the cap: thin the columns when one row is too many, then thin the rows over the whole height.
    const columnEvery = Math.max(1, Math.ceil(columnCount / MAX_BALCONIES));
    const perRow = Math.ceil(columnCount / columnEvery);
    const rowsAllowed = Math.max(1, Math.floor(MAX_BALCONIES / perRow));
    const every = Math.max(every0, Math.ceil((floors - from) / rowsAllowed));
    addBalconies(out.builder, wall, {
      from, floors, floor, ground, every, bay, originU, columnEvery, depth: positiveOr(balconies.depth) ?? BALCONY_DEPTH,
      colour: colourOr(balconies.colour, ctx.look.trim), glass: balconies.glass === true,
    });
  },

  check(spec) {
    const problems: string[] = [];
    const s = spec as unknown as Record<string, unknown>;
    if (s.balconies === undefined) return problems;
    if (!isObject(s.balconies)) return ['balconies must be an object'];
    const o = s.balconies;
    problems.push(...positiveFields(o, ['depth'], 'balconies.'));
    if (o.from !== undefined && !(typeof o.from === 'number' && Number.isInteger(o.from) && o.from >= 0)) problems.push(`balconies.from ${String(o.from)} must be a whole number, 0 or more`);
    if (o.every !== undefined && !(typeof o.every === 'number' && Number.isInteger(o.every) && o.every > 0)) problems.push(`balconies.every ${String(o.every)} must be a positive whole number`);
    if (o.colour !== undefined && !(typeof o.colour === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.colour))) problems.push(`balconies.colour ${typeof o.colour === 'string' ? `"${o.colour}"` : String(o.colour)} must be #rrggbb`);
    if (o.glass !== undefined && typeof o.glass !== 'boolean') problems.push(`balconies.glass ${String(o.glass)} must be true or false`);
    return problems;
  },
};
export default def;
