import type { CoreContext } from '../core/module.ts';
import type { Vec } from '../physics/api.ts';
import type { SolidKind } from '../world/api.ts';
import { aim } from './aim.ts';
import type { CameraController } from './api.ts';
import { between, choose, climbTo, comeAndGo, drift, FOLLOW, lensAt, STRAIGHT, turnBy, type Chosen, type Drift, type Look, type Room, type Way } from './third-person.ts';

/** What the camera does not go through. Trunks, posts and people it does: it would jump in and out all the way down a street. */
const IN_ITS_WAY: readonly SolidKind[] = ['ground', 'bridge', 'building', 'vehicle'];
/** Beside a wall it keeps so much (m) more than it needs, or it would catch on it on the way back. */
const SPARE = 0.03;

/** Where it stands: on which way, what it still has to go over at either end of that, and how far back it is (m). */
interface Place { chosen: Chosen; from: Drift; to: Drift; back: number }

/** Follows the player over the shoulder (the `character` service), in front of whatever the physics says is in the way. */
export function thirdPersonCamera({ input, services, stage }: Pick<CoreContext, 'input' | 'services' | 'stage'>, start: Look): CameraController {
  let look: Look = { ...start }, height: number | null = null, place: Place | null = null;
  return {
    get yaw() { return look.yaw; },
    enter() {
      height = null;
      place = null;
    },
    frame(dt) {
      look = turnBy(look, input.consumeMouseDelta());
      const { x, y, z } = services.get('character').drawn, physics = services.get('physics');
      height = height === null ? y : climbTo(height, y, dt);
      const pivot = { x, y: height + FOLLOW.pivot, z };
      /** The share of the way from one point to another that a ball of this size gets. */
      const share = (from: Vec, to: Vec, radius: number, kinds = IN_ITS_WAY): number => {
        const { direction, distance } = between(from, to);
        return distance < 1e-6 ? 1 : physics.castBall(from, direction, distance, radius, kinds) / distance;
      };
      const back = (way: Way, radius: number, kinds?: readonly SolidKind[]): number => FOLLOW.back * share(lensAt(pivot, look, way, 0), lensAt(pivot, look, way, FOLLOW.back), radius, kinds);
      const seen = (way: Way, from: number): number => share(pivot, lensAt(pivot, look, way, from), FOLLOW.sight);
      const roomOn = (stand: Way): Room => {
        if (stand === STRAIGHT) return { stand, way: stand, back: back(stand, FOLLOW.room) };
        // First aside, as far as a wall there lets it.
        const spare = Math.sign(stand.from) * (FOLLOW.beside - FOLLOW.sight + SPARE), far = stand.from + spare;
        const by = far * share(pivot, lensAt(pivot, look, { from: far, to: far }, 0), FOLLOW.sight) - spare;
        const way = { from: by, to: by }, room = back(way, FOLLOW.beside);
        return { stand, way, back: room * seen(way, room) };
      };
      const ground = ({ stand, way }: Room): number => back(way, stand === STRAIGHT ? FOLLOW.room : FOLLOW.beside, ['ground']);

      const chosen = choose(place?.chosen ?? null, roomOn, (room) => ground(room) < room.back + 0.01, dt), { room } = chosen;
      if (!place) place = { chosen, from: { left: 0, speed: 0 }, to: { left: 0, speed: 0 }, back: room.back };
      else {
        const was = place.chosen.room;
        // On another way from now on: it is where it was, and goes over from there.
        if (was.stand !== room.stand) for (const end of ['from', 'to'] as const) place[end].left += was.way[end] - room.way[end];
        place.chosen = chosen;
        place.from = drift(place.from, dt);
        place.to = drift(place.to, dt);
      }
      const goingOver = Math.abs(place.from.left) + Math.abs(place.to.left) > 0.01;
      let way = { from: room.way.from + place.from.left, to: room.way.to + place.to.left };
      const clear = goingOver ? Math.min(room.back, back(way, FOLLOW.brush)) : room.back;
      if (place.back > clear) place.back = Math.min(place.back, ground(room));
      place.back = comeAndGo(place.back, clear, dt);
      // What the feelers have gone straight along is free. Otherwise there may be something between it and the player: then to
      // this side of it at once, along the line from the one to the other.
      if (goingOver || Math.abs(way.from) > 0.01 || place.back > clear) {
        const sees = seen(way, place.back), over = way.from * (1 - sees);
        place.back *= sees;
        place.from.left -= over;
        place.to.left -= over;
        way = { from: way.from - over, to: way.to - over };
      }
      aim(stage.camera, { ...lensAt(pivot, look, way, place.back), ...look });
    },
  };
}
