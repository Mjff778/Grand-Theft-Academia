/**
 * What the people who walk stand on (design doc 5.22): the ground, a bridge, or the steps and terraces of a building,
 * which they climb as the player does, a step at a time. Plain TypeScript: npc-module.ts asks for everyone each frame.
 */
import { LOW_FLOOR } from '../world/api.ts';

/** What there is to stand on. */
export interface Underfoot {
  /** WorldQuery.heightAt: the ground and the bridges. */
  heightAt(x: number, z: number, fromY?: number): number;
  /** The highest low floor of a building there, no higher than `top`; -Infinity with none. */
  floorAt(x: number, z: number, top: number): number;
  /** Whether the buildings there have been read yet. */
  known(x: number, z: number): boolean;
}

export interface Footing {
  /** The height of what they stand on. */
  stand: number;
  /** Where their feet are drawn: on it, or on the way up or down to it. */
  y: number;
  known: boolean;
}

/** As high as the player steps up (WALKER.step in src/physics/collision-world.ts) and a little more, for ground that falls away beside a step (m). */
const STEP = 0.4;
/** Feet go up and down this fast (m/s), and so much faster for each m/s they walk: a flight is climbed evenly and a kerb in a moment. */
const LIFT = { least: 0.7, share: 0.7 };
/** Farther off than this (m) they are put there at once. */
const LEAP = 1.5;

/** Where somebody's feet are now, `dt` seconds after `was`; undefined for somebody new. */
export function footing(was: Footing | undefined, at: { x: number; z: number; speed: number; deck: boolean }, dt: number, under: Underfoot): Footing {
  const { x, z } = at, known = under.known(x, z);
  let stand: number;
  if (was && (was.known || !known)) {
    // From where they stood a frame ago, so whoever walks under a bridge stays under it.
    stand = Math.max(under.heightAt(x, z, was.stand), under.floorAt(x, z, was.stand + STEP));
  } else {
    // Someone new starts on the deck if their edge is on one, else on the lowest surface there, or on a building's steps
    // over it; so does whoever was there before the building was.
    stand = under.heightAt(x, z, at.deck ? undefined : -Infinity);
    if (!at.deck) stand = Math.max(stand, under.floorAt(x, z, stand + LOW_FLOOR));
  }
  if (!was || Math.abs(stand - was.y) > LEAP) return { stand, y: stand, known };
  const by = (LIFT.least + LIFT.share * at.speed) * dt;
  return { stand, y: was.y + Math.min(by, Math.max(-by, stand - was.y)), known };
}
