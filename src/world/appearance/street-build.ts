import { GeometryBuilder, type WallBandsOf } from '../building-geometry.ts';
import type { BuildOptions } from '../buildings.ts';
import type { FacadeGridTable } from '../facade-grid.ts';
import type { PackBuilding } from '../pack-format.ts';
import { archetypeDefs, type ArchetypeContext, type ArchetypeDef } from './archetype-registry.ts';
import { partContext } from './decorate.ts';
import { resolveLook, type Look, type LookOverrides } from './look.ts';
import { buildRoofParts } from './part-registry.ts';
import type { RoofPart } from './profile.ts';
import { archetypeContext, colourField, materialStyle, wallBands } from './street-facade.ts';
import { SignCollector } from './street-details.ts';
import { drawEntryExtras, drawSolidExtras } from './street-extras.ts';
import type { ArchetypeTypes, StreetEntry } from './street-profile.ts';
import type { LoadedEntry } from './street-profiles.ts';
import { entryRoof, gableLook } from './street-roof.ts';
import { resolveBuilding, type ResolvedBuilding } from './walls.ts';

/** Called with the entry's street file (no .ts) and building id when an entry cannot be drawn; once per building. */
export type StreetErrorHandler = (file: string, osm: string, error: unknown) => void;

const warnStreetError: StreetErrorHandler = (file, osm, error) => {
  console.warn(`street "${file}" ${osm}: could not be drawn (${error instanceof Error ? error.message : String(error)}); the building keeps the baseline`);
};

/** An entry's colours and material as look overrides (material → the facade style of the same name); unusable fields are left out. */
export function streetOverrides(entry: StreetEntry): LookOverrides {
  const e = entry as unknown as Record<string, unknown>;
  const o: LookOverrides = {};
  for (const field of ['wall', 'roof', 'trim', 'glass'] as const) {
    const colour = colourField(e[field]);
    if (colour !== undefined) o[field] = colour;
  }
  const style = materialStyle(e.material);
  if (style !== undefined) o.style = style;
  return o;
}

/** What a drawable entry needs, worked out once per building. */
interface Prepared { le: LoadedEntry; def: ArchetypeDef<keyof ArchetypeTypes>; ctx: ArchetypeContext; overrides: LookOverrides; bandsOf: WallBandsOf }

/**
 * Wraps `base` (the profile options) for the buildings with a street entry: their look takes the entry's colours and
 * material, their walls the bands (wallBands), and decorate builds the entry's `parts` after base's. They are not
 * profiled, so they keep the baseline (automatic roof, plinth, coping, value tiers), except that the entry's `roofShape`
 * changes the roof of the part with the main street wall (roofFor). Buildings without an entry are left
 * to `base` untouched. `grids` must be the table the building material and `base` use.
 * An entry that throws (no street wall, an unknown archetype, an archetype whose bands throw) never stops the build:
 * `onError` hears about it once per building and the building is drawn as if it had no entry. Parts are built apart and
 * only added when they all built. The archetype's details come after them, built apart the same way into a builder with
 * the same `grids`; their signs go to `signs` (per chunk) only when the details all built. The entry's extras
 * (drawEntryExtras: the street walls' windows and doors) are drawn with the details and count with them; what they could not draw
 * is a console warning, once per building, and the rest of the building is drawn.
 * In the simplified body (base's `far`, design doc 5.16.7) the parts are drawn as a profile's are, those marked far.
 * For the body people bump into (base's `solid`, design doc 5.22) the walls have no bands and the extras are the roof's only.
 */
/**
 * The building as the entry's roof parts see it: each part ends where its walls are drawn (the context's walls), so a
 * part whose roof the roofShape changes ends at its new eave or flat top, and dormers stand on that, not on the massing.
 */
function drawnBuilding(b: PackBuilding, ctx: ArchetypeContext): ResolvedBuilding {
  const rb = resolveBuilding(b);
  return { ...rb, parts: rb.parts.map((part, i) => {
    const wall = ctx.walls.find((w) => w.part === i);
    return wall ? { ...part, top: wall.top } : part;
  }) };
}

export function streetBuildOptions(
  matched: ReadonlyMap<string, LoadedEntry>, base: Required<BuildOptions>, groundAt: (x: number, z: number) => number,
  grids: FacadeGridTable, onError: StreetErrorHandler = warnStreetError, signs: SignCollector = new SignCollector(),
): Required<BuildOptions> {
  const reported = new Set<string>();
  const report = (b: PackBuilding, le: LoadedEntry, err: unknown) => {
    if (reported.has(b.id)) return;
    reported.add(b.id);
    onError(le.file, b.id, err);
  };
  // What the extras could not draw (the building is drawn without it): a warning, once per building.
  const warned = new Set<string>();
  const warnExtras = (b: PackBuilding, le: LoadedEntry, problems: readonly string[]) => {
    if (problems.length === 0 || warned.has(b.id)) return;
    warned.add(b.id);
    console.warn(`street "${le.file}" ${b.id}: ${problems.join('; ')}`);
  };
  /** null: the entry is broken (and reported). */
  const prepared = new Map<string, Prepared | null>();
  const prepare = (b: PackBuilding): Prepared | undefined => {
    const le = matched.get(b.id);
    if (!le) return undefined;
    const known = prepared.get(b.id);
    if (known !== undefined) return known ?? undefined;
    let out: Prepared | null = null;
    try {
      const archetype = (le.entry as unknown as { archetype?: unknown }).archetype;
      const def = typeof archetype === 'string' ? archetypeDefs().get(archetype) : undefined;
      if (!def) throw new Error(`archetype ${typeof archetype === 'string' ? `"${archetype}"` : String(archetype)} is not a known archetype`);
      const overrides = streetOverrides(le.entry);
      const ctx = archetypeContext(b, le.entry, resolveLook(b, overrides), groundAt);
      out = { le, def, ctx, overrides, bandsOf: wallBands(le.entry, def, ctx, grids) };
    } catch (err) {
      report(b, le, err);
    }
    prepared.set(b.id, out);
    return out ?? undefined;
  };
  return {
    ...base,
    lookFor: (b: PackBuilding) => {
      const p = prepare(b);
      return p ? p.overrides : base.lookFor(b);
    },
    bandsFor: (b: PackBuilding) => {
      if (base.solid) return undefined;
      const p = prepare(b);
      return p ? p.bandsOf : base.bandsFor(b);
    },
    // The entry's roofShape changes the roof of the part with the main street wall (entryRoof), its gables in their fill.
    roofFor: (b: PackBuilding, part: number) => {
      const p = prepare(b);
      if (!p) return base.roofFor(b, part);
      try {
        const swap = entryRoof(p.le.entry, p.ctx, b, part);
        if (swap === undefined || !('roof' in swap)) return swap;
        const spec = (p.le.entry as unknown as { roofShape: Record<string, unknown> }).roofShape;
        const gable = gableLook({ fill: spec.gableFill, colour: spec.gableColour }, p.ctx.look, b.id, grids);
        return gable ? { ...swap, gableColour: gable.colour, gableGrid: gable.grid } : swap;
      } catch (err) {
        report(b, p.le, err);
        return undefined;
      }
    },
    decorate: (b: PackBuilding, builder: GeometryBuilder, look: Look) => {
      base.decorate(b, builder, look);
      const p = prepare(b);
      if (!p) return;
      const parts = (p.le.entry as unknown as { parts?: unknown }).parts;
      if (Array.isArray(parts) && parts.length > 0) {
        try {
          const scratch = new GeometryBuilder(grids);
          buildRoofParts(parts as RoofPart[], partContext(scratch, drawnBuilding(b, p.ctx), look, groundAt), base.solid ? 'solid' : base.far ? 'far' : 'full');
          builder.append(scratch);
        } catch (err) {
          report(b, p.le, err);
        }
      }
      // The archetype's details (bay windows, porches, awnings, signs) and then the entry's extras (the street walls'
      // windows and doors) are built apart too; a building whose details throw keeps its body and parts and files no signs.
      try {
        const scratch = new GeometryBuilder(grids);
        const pending = signs.forBuilding(b);
        p.def.details(p.le.entry as never, p.ctx, { builder: scratch, signs: pending });
        const problems = (base.solid ? drawSolidExtras : drawEntryExtras)(p.le.entry, p.ctx, { builder: scratch, signs: pending }, grids);
        builder.append(scratch);
        pending.commit();
        signs.detailTriangles += scratch.triangleCount;
        warnExtras(b, p.le, problems);
      } catch (err) {
        report(b, p.le, err);
      }
    },
    grids,
  };
}
