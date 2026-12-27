import type { FacadeGridTable } from '../facade-grid.ts';
import { entryDoorDefaults, fitDoors, mainWall } from './archetype-kit.ts';
import { archetypeDefs, type ArchetypeContext, type DetailSink } from './archetype-registry.ts';
import { addDoor } from './street-doors.ts';
import { drawMouldings } from './street-mouldings.ts';
import type { StreetEntry } from './street-profile.ts';
import { drawRoofExtras } from './street-roof.ts';
import { drawFloors } from './street-windows.ts';

/**
 * What every street entry may add to its archetype's details, whatever the archetype: the street walls' windows floor by
 * floor (`floors`), the street doors (`doors`), the mouldings (`mouldings`) and what stands on the roof (`roofShape`). Drawn after the archetype's details, into the same sink. `grids` is
 * the table the building's body uses (the sink's builder looks the patches' grids up in it too). Returns one English line
 * for each thing it could not draw (the rest is drawn); the caller reports them once per building.
 */
export function drawEntryExtras(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink, grids: FacadeGridTable): string[] {
  return [...drawFloors(entry, ctx, out), ...drawDoors(entry, ctx, out), ...drawMouldings(entry, ctx, out), ...drawRoofExtras(entry, ctx, out, grids)];
}

/**
 * The part of drawEntryExtras people can bump into (design doc 5.22): what stands on the roof. The windows, the doors and
 * the mouldings lie on the walls. It has no problems to report: drawEntryExtras does.
 */
export function drawSolidExtras(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink, grids: FacadeGridTable): string[] {
  drawRoofExtras(entry, ctx, out, grids);
  return [];
}

/**
 * Draws every door of the entry's `doors` on the street walls (`ctx.front`) with the archetype's door defaults, the
 * first on the archetype's door ground when it lines up with the archetype's wall (fitDoors). Returns one English line for each door not drawn, named `doors[i]`.
 */
export function drawDoors(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink): string[] {
  const e = entry as unknown as Record<string, unknown>;
  if (!Array.isArray(e.doors) || ctx.front.length === 0) return [];
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  const { doors, problems } = fitDoors(entry, ctx.front, mainWall(ctx), ctx.groundOf, entryDoorDefaults(ctx), ctx.look, def);
  for (const p of doors) addDoor(out.builder, p.wall, { u: p.u, ground: p.ground, spec: p.door });
  return problems;
}
