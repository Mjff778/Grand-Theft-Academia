import { Color } from 'three';
import type { ArchetypeDef } from '../archetype-registry.ts';
import { addEntryDoors, mainWall } from '../archetype-kit.ts';
import type { BandSpec } from '../street-profile.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** A church: tall arched windows and an arched door in the middle of the street wall; spires and pinnacles are the entry's `parts`. */
    church: {};
  }
}

const defaultBands = (): BandSpec[] => [{ window: { width: 1.4, height: 4.0, head: 'round' }, floor: 8, firstSill: 2.0 }];
const DOOR = { width: 2.0, height: 3.5 };

const def: ArchetypeDef<'church'> = {
  type: 'church',

  bands: defaultBands,

  details(spec, ctx, out) {
    const wall = mainWall(ctx);
    if (!wall) return;
    addEntryDoors(out.builder, ctx, wall, spec, { at: 'centre', width: DOOR.width, height: DOOR.height, colour: new Color(ctx.look.trim), shape: 'arch', ground: ctx.groundOf(wall) });
  },

  check: () => [],
};
export default def;
