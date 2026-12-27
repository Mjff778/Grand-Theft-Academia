import { debugHooks } from '../core/debug-hooks.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { CoreContext, GameModule } from '../core/module.ts';
import { FOLLOW, THIRD_PERSON } from '../camera/api.ts';
import type { Walker } from '../physics/api.ts';
import type { CharacterQuery, Place } from './api.ts';
import { drive, intentOf, LEAP, paceOf, settle, standing, turnBetween, type Pace, type Stride } from './character-sim.ts';
import { loadCharacterView, type CharacterView } from './character-view.ts';

/** Where the player starts: at the south end of the main lawn, looking over it to the building at its head. `yaw` is the camera's: 0 north, growing to the left. */
export interface WalkStart { x: number; z: number; yaw: number }
export const START: WalkStart = { x: 48, z: 206, yaw: 0.36 };

/** `?walk=x,z` or `?walk=x,z,yaw` (metres, the camera's yaw in radians) as a place to start; null without one, or with anything else in it. */
export function walkFromQuery(search: string): WalkStart | null {
  const raw = new URLSearchParams(search).get('walk');
  if (raw === null) return null;
  const parts = raw.split(',');
  const [x, z, yaw = 0] = parts.map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => p.trim() === '' || !Number.isFinite(Number(p)))) return null;
  return { x: x!, z: z!, yaw };
}

const SIZE = { radius: 0.3, height: 1.8 } as const;
/** Before there is a world to ask, the ground is thought to be here: the main lawn. */
const GROUND = 3;
/** Whoever has got this far under the ground (m) is put back on it. */
const FALLEN = 1.5;

export interface CharacterOptions {
  start: WalkStart;
  /** loadCharacterView when not given (tests give their own). */
  load?: (baseUrl: string) => Promise<CharacterView>;
}

/** `arrived` resolves once the hero is in the scene, or once it is clear that they will not be seen. */
export interface CharacterModule extends GameModule { readonly arrived: Promise<void> }

/**
 * The player's character (design doc 5.22.5). After the physics, whose step it follows, and before the camera that follows
 * it. The keys move it while the third-person camera has the picture; with the fly camera it stands where it was left.
 */
export function characterModule(baseUrl: string, options: CharacterOptions): CharacterModule {
  const { start } = options;
  const feet: Place = { x: start.x, y: GROUND, z: start.z }, before: Place = { ...feet }, drawn: Place = { ...feet };
  /** Where they were drawn last, to tell how far they have walked. */
  const last = { x: start.x, z: start.z };
  let stride: Stride = standing(start.yaw + Math.PI / 2), yawBefore = stride.yaw;
  let ctx: CoreContext | null = null;
  let walker: Walker | null = null;
  let view: CharacterView | null = null;
  let pace: Pace = 'stand';
  /** How fast what they go at changes along the ground (m/s²). */
  const pull = { x: 0, z: 0 };
  /** Seconds for which a jump that was asked for still counts. */
  let jumpAsked = 0;
  let here = false, bring: (() => Promise<void>) | null = null;
  let done: () => void = () => {};
  const arrived = new Promise<void>((resolve) => { done = resolve; });

  const put = (x: number, y: number, z: number): void => {
    Object.assign(feet, { x, y, z });
    Object.assign(before, feet);
    Object.assign(drawn, feet);
    Object.assign(last, { x, z });
    walker?.place(x, y, z);
  };
  const character: CharacterQuery = {
    get here() { return here; },
    feet, drawn, size: SIZE,
    get yaw() { return stride.yaw; },
    get speed() { return stride.speed; },
    get grounded() { return stride.grounded; },
    place(x, z, yaw = stride.yaw) {
      stride = standing(yaw);
      yawBefore = yaw;
      put(x, ctx!.services.get('world').heightAt(x, z), z);
    },
  };

  return {
    id: 'character',
    arrived,
    init(context) {
      ctx = context;
      const { input, services, events } = context;
      services.provide('character', character);
      input.bind('moveForward', ['KeyW', 'ArrowUp']);
      input.bind('moveBack', ['KeyS', 'ArrowDown']);
      input.bind('moveLeft', ['KeyA', 'ArrowLeft']);
      input.bind('moveRight', ['KeyD', 'ArrowRight']);
      input.bind('run', ['ShiftLeft', 'ShiftRight']);
      input.bind('jump', ['Space']);
      events.on('world:ready', () => character.place(start.x, start.z, start.yaw + Math.PI / 2));
      debugHooks.character = () => ({ here, ...feet, yaw: stride.yaw, speed: stride.speed, grounded: stride.grounded, motion: view?.motion ?? null });
      /** Puts them somewhere: for checking what is solid round a building. */
      debugHooks.walkTo = (x?: number, z?: number, yaw?: number) => {
        if (x !== undefined && z !== undefined) character.place(x, z, yaw);
        return { ...feet };
      };
      /** The surface a ray from above finds at a point near the player, beside the world's own answer; null where nothing is solid yet. */
      debugHooks.probe = (x: number = feet.x, z: number = feet.z) => {
        const from = 400, hit = services.get('physics').castRay({ x, y: from, z }, { x: 0, y: -1, z: 0 }, 2 * from);
        return { solid: hit && { y: from - hit.distance, kind: hit.kind }, heightAt: services.get('world').heightAt(x, z) };
      };
      bring = async () => {
        try {
          const made = await (options.load ?? loadCharacterView)(baseUrl);
          services.get('scenery').addCrowd(made.group);
          view = made;
        } catch (err) {
          console.error('The player\'s character cannot be seen: their files could not be loaded.', err);
        } finally {
          done();
        }
      };
    },
    update(step) {
      const { input, services, events } = ctx!;
      const physics = services.get('physics'), cameras = services.get('camera');
      const driven = cameras.active === THIRD_PERSON;
      if (driven && input.wasPressed('jump')) jumpAsked = LEAP.early;
      Object.assign(before, feet);
      yawBefore = stride.yaw;
      if (!physics.ready) return;
      if (!walker) {
        walker = physics.createWalker(SIZE);
        walker.place(feet.x, feet.y, feet.z);
        physics.follow(() => feet);
      }
      // Nobody walks, or falls, before what they stand on is there.
      if (!physics.settled(feet.x, feet.z)) return;
      here = true;
      const axis = (positive: string, negative: string): number => (driven ? (input.isDown(positive) ? 1 : 0) - (input.isDown(negative) ? 1 : 0) : 0);
      const intent = intentOf(axis('moveForward', 'moveBack'), axis('moveRight', 'moveLeft'), cameras.yaw, driven && input.isDown('run'), jumpAsked > 0);
      pace = paceOf(intent);
      const { stride: going, jumps } = drive(stride, intent, step);
      jumpAsked = jumps ? 0 : jumpAsked - step;
      if (jumps) events.emit('character:jumped', {});
      const wanted = going.vy * step, { moved, grounded } = walker.move({ x: going.vx * step, y: wanted, z: going.vz * step });
      const { stride: after, landed } = settle(going, wanted, moved, grounded, step);
      pull.x = (after.vx - stride.vx) / step;
      pull.z = (after.vz - stride.vz) / step;
      stride = after;
      Object.assign(feet, walker.feet);
      if (landed !== null) events.emit('character:landed', { speed: landed });
      const ground = services.get('world').heightAt(feet.x, feet.z, feet.y + LEAP.height);
      if (feet.y < ground - FALLEN) {
        console.warn(`The player fell through the ground at ${feet.x.toFixed(1)}, ${feet.z.toFixed(1)} and was put back on it`);
        stride = standing(stride.yaw);
        put(feet.x, ground, feet.z);
      }
    },
    frame(frameDt, alpha) {
      if (bring) {
        void bring();
        bring = null;
      }
      const dt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
      drawn.x = before.x + (feet.x - before.x) * alpha;
      drawn.y = before.y + (feet.y - before.y) * alpha;
      drawn.z = before.z + (feet.z - before.z) * alpha;
      const gone = Math.hypot(drawn.x - last.x, drawn.z - last.z);
      Object.assign(last, { x: drawn.x, z: drawn.z });
      if (!view) return;
      const { position } = ctx!.stage.camera;
      // With a wall behind them the camera comes right up to them: then they are not in its way.
      const shown = Math.hypot(position.x - drawn.x, position.y - drawn.y - FOLLOW.pivot, position.z - drawn.z) > FOLLOW.hide;
      const airborne = !stride.grounded && (stride.jumped || stride.air > LEAP.step);
      view.draw({ ...drawn, yaw: yawBefore + turnBetween(yawBefore, stride.yaw) * alpha, pace, speed: stride.speed, gone, airborne, turning: stride.turning, going: Math.hypot(stride.vx, stride.vz), pull }, dt, position, shown);
    },
  };
}
