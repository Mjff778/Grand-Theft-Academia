/** The places where people stand and sit together, read from nav.json (design doc 5.20.5). */
import type { PackSpots } from './nav-format.ts';

/** stand: beside a way; ground: on a lawn; bench: on a bench, whose sitters look the way `yaw` says (FurnitureItem.yaw). `room`: the radius of what is clear round it (m). */
export interface Spot { id: number; kind: 'stand' | 'ground' | 'bench'; x: number; z: number; room: number; yaw: number }

/** How much is clear round a place on a lawn (tools/world-pipeline/nav/spots.ts). */
const LAWN_ROOM = 1.6;

export function readSpots(pack: PackSpots | undefined): Spot[] {
  const out: Spot[] = [];
  /** Every `size` numbers of the list, the first of each the step from the one before. */
  const each = (list: readonly number[] | undefined, size: number, take: (at: readonly number[]) => Omit<Spot, 'id'>): void => {
    let x = 0;
    for (let i = 0; list && i + size <= list.length; i += size) out.push({ id: out.length, ...take([x += list[i]!, ...list.slice(i + 1, i + size)]) });
  };
  each(pack?.stand, 3, ([x, z, room]) => ({ kind: 'stand', x: x! / 10, z: z! / 10, room: room! / 10, yaw: 0 }));
  each(pack?.ground, 2, ([x, z]) => ({ kind: 'ground', x: x! / 10, z: z! / 10, room: LAWN_ROOM, yaw: 0 }));
  each(pack?.bench, 3, ([x, z, yaw]) => ({ kind: 'bench', x: x! / 100, z: z! / 100, room: 1, yaw: yaw! / 100 }));
  return out;
}
