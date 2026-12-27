import { Color } from 'three';
import type { ArchetypeDef } from '../archetype-registry.ts';
import { addEntryDoors, mainWall } from '../archetype-kit.ts';
import { materialStyle } from '../street-facade.ts';
import type { BandSpec } from '../street-profile.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** An ordinary building: the walls follow the material like any other, and only the door is drawn (width 1.0, height 2.2, centre by default). */
    'low-rise': {};
  }
}

const DOOR = { width: 1.0, height: 2.2 };

const def: ArchetypeDef<'low-rise'> = {
  type: 'low-rise',

  // One band that names only the material, so the street facade falls back to that style's own grid.
  bands(spec) {
    const band: BandSpec = materialStyle(spec.material) && spec.material ? { material: spec.material } : {};
    return [band];
  },

  details(spec, ctx, out) {
    const wall = mainWall(ctx);
    if (!wall) return;
    addEntryDoors(out.builder, ctx, wall, spec, { at: 'centre', width: DOOR.width, height: DOOR.height, colour: new Color(ctx.look.trim), shape: 'rect', ground: ctx.groundOf(wall) });
  },

  check: () => [],
};
export default def;
