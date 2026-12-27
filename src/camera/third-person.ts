/**
 * The camera over the player's shoulder (design doc 5.22.5): where it would like to be, which way it takes when walls
 * leave it no room there, and how it comes and goes. Pure; third-person-camera.ts puts it to work.
 */
import type { Vec } from '../physics/api.ts';
import { LOOK_SENSITIVITY } from './fly-camera.ts';

export const FOLLOW = {
  /** It turns round this point over the feet (m), which keeps clear of walls as the body does… */
  pivot: 1.5,
  /** …and stands so far behind it and to its right (m), */
  back: 3.2, right: 0.45,
  /** with this much room round it (m): a wall nearer than that would be cut open by the edge of the picture (FOV 60°, near plane 0.3 m, 16:9). */
  room: 0.31,
  /** Up and down no farther than this (rad): from well above to up along a tower. */
  down: -1.2, up: 1.1,
  /**
   * It comes in by this share a second, in 3 to 5 frames, but at least this fast (m/s), so that it keeps up with a wall that
   * comes nearer as the view turns; and it goes out again by this share. At once only when it would see the player through a
   * wall, and for the ground: that comes nearer little by little as the view goes up, and the picture would lag behind.
   */
  in: 18, least: 8, out: 5,
  /**
   * With less than this behind it (m) it looks for a better place, for it never turns the view: over the shoulder but closer
   * to the player, behind the head, over the left shoulder. There must be `better` times as much room there, and by `aside`
   * more the farther that is from the right shoulder, by the square of the metres: 1.4 times to go behind the head, 2 times
   * from there to the left shoulder, 2.3 times to go straight there. When half a metre more was enough, it changed shoulders
   * at every turn of the view with a wall 2 m away and won nothing by it; and when going behind the head took more than this,
   * it did not do so for a row of piers, but came in and went out at each.
   */
  enough: 2.6, better: 1.1, aside: 1.3,
  /** Back over the right shoulder when that has been as good for this long (s): it does not swing to and fro along a row of piers. */
  free: 0.6,
  /** How fast it goes over (1/s): most of the way in a quarter of a second, and no faster than 4.6 m/s from one shoulder to the other. */
  over: 14,
  /**
   * The balls (m) that feel for the other places. `beside`: a player who walks along a wall keeps 0.32 m from it, and `room`
   * would catch on it. `brush`: while it is still going over, for a wall beside the player would push it in as far as their
   * head; the edge of the picture may cut into the wall for those few frames. Larger, it jumped in at the start of a wall;
   * smaller, it saw the end of one too late. `sight`: from the player's head to the lens, and aside from it; thin, for whoever
   * is pushed a little into a wall would have no way out of it.
   */
  beside: 0.3, brush: 0.25, sight: 0.1,
  /** The pivot follows the feet up and down stairs by this share a second, and at once when they are farther off than this (m). */
  climb: 14, jump: 1.2,
  /** Nearer the pivot than this (m) the player would fill the picture and is not drawn. */
  hide: 0.75,
} as const;

export interface Look { yaw: number; pitch: number }

/** Turns by the mouse, as fast as the fly camera. */
export function turnBy({ yaw, pitch }: Look, mouse: { dx: number; dy: number }): Look {
  return { yaw: yaw - mouse.dx * LOOK_SENSITIVITY, pitch: Math.min(FOLLOW.up, Math.max(FOLLOW.down, pitch - mouse.dy * LOOK_SENSITIVITY)) };
}

/** A way from the pivot to the lens: first `from` metres to the right, then back along the view, to end up `to` metres to the right. */
export interface Way { from: number; to: number }
/** The usual one goes straight to where it would like to be… */
export const STRAIGHT: Way = { from: 0, to: FOLLOW.right };
/** …and these are for when something is in its way there. */
const OTHERS: readonly Way[] = [FOLLOW.right, 0, -FOLLOW.right].map((by) => ({ from: by, to: by }));

/** Where the lens is, `back` metres along the view behind the pivot. */
export function lensAt(pivot: Readonly<Vec>, { yaw, pitch }: Look, { from, to }: Way, back: number): Vec {
  const sin = Math.sin(yaw), cos = Math.cos(yaw), level = Math.cos(pitch) * back, right = from + (to - from) * back / FOLLOW.back;
  return { x: pivot.x + sin * level + cos * right, y: pivot.y - Math.sin(pitch) * back, z: pivot.z + cos * level - sin * right };
}

/** From one place to another: a unit vector and how far. */
export function between(a: Readonly<Vec>, b: Readonly<Vec>): { direction: Vec; distance: number } {
  const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, distance = Math.hypot(x, y, z), by = distance || 1;
  return { direction: { x: x / by, y: y / by, z: z / by }, distance };
}

/** What one of the ways has to offer: the way itself, closer to the player where a wall stands beside them, and how far back there is room (m). */
export interface Room { stand: Way; way: Way; back: number }
/** The way it has taken, and for how long the usual one has been as good (s). */
export interface Chosen { room: Room; free: number }

/** Which way it takes. `roomOn` feels for one of them; `low`: whether it is the ground that ends this one, which is as near on every side. */
export function choose(was: Chosen | null, roomOn: (stand: Way) => Room, low: (room: Room) => boolean, dt: number): Chosen {
  const has = roomOn(was?.room.stand ?? STRAIGHT);
  let free = 0;
  if (has.stand !== STRAIGHT) {
    const usual = roomOn(STRAIGHT);
    // As good but for a twentieth. That is less than `better` asks for, or it would leave again at once, and so on for ever.
    free = usual.back > has.back * 0.95 ? was!.free + dt : 0;
    if (free > FOLLOW.free) return { room: usual, free: 0 };
  }
  if (has.back >= FOLLOW.enough || low(has)) return { room: has, free };
  const off = ({ way }: Room): number => (FOLLOW.right - way.to) ** 2;
  let best = has, most = has.back * FOLLOW.better;
  for (const stand of [STRAIGHT, ...OTHERS]) {
    if (stand === has.stand) continue;
    const room = roomOn(stand), worth = room.back / (1 + FOLLOW.aside * Math.abs(off(room) - off(has)));
    if (worth > most) [best, most] = [room, worth];
  }
  return best === has ? { room: has, free } : { room: best, free: 0 };
}

/** What it still has to go over to where it should be (m), and how fast it does (m/s, away from there). */
export interface Drift { left: number; speed: number }
/** What is left of it after `dt` seconds: it sets off softly, and arrives without swinging past. */
export function drift({ left, speed }: Drift, dt: number): Drift {
  const { over } = FOLLOW, pull = speed + over * left, fade = Math.exp(-over * dt);
  return { left: (left + pull * dt) * fade, speed: (speed - over * pull * dt) * fade };
}

/** How far out the camera is after `dt` seconds, with `clear` metres free that way. */
export function comeAndGo(now: number, clear: number, dt: number): number {
  const then = now + (clear - now) * (1 - Math.exp(-(clear < now ? FOLLOW.in : FOLLOW.out) * dt));
  return clear < now ? Math.max(clear, Math.min(then, now - FOLLOW.least * dt)) : then;
}

/** The height the pivot follows, after `dt` seconds. */
export const climbTo = (now: number, feet: number, dt: number): number => (Math.abs(feet - now) > FOLLOW.jump ? feet : now + (feet - now) * (1 - Math.exp(-FOLLOW.climb * dt)));
