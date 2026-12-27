/**
 * How the player's character gets along (design doc 5.22.5): from what is asked of them to how far they want to go in
 * one fixed step, and what becomes of it once the physics has said how far they came. Pure: no engine, no input, no renderer.
 */

/** Metres and seconds. */
export const GAIT = {
  walk: 1.2, run: 6.5,
  /** How fast they get up to a run on the ground and down from it; how hard they brake to turn back; how little they can steer in the air (m/s²). */
  faster: 40, slower: 50, brake: 110, air: 5,
  /** A walk begins and ends more softly (m/s²): at the run's pace it is there, or gone, from one frame to the next. */
  gentle: 14,
  /**
   * They turn to the way they go at most this fast (rad/s), at a walk, at a run and in the air. They get up to it by `spin`
   * (rad/s²), and turn no faster than `ease` times a second as far as they still have to: a turn begins and ends softly,
   * and still keeps close behind the mouse.
   */
  turn: 11, runTurn: 15, airTurn: 4, spin: 300, ease: 24,
  /** Who turns back on their way does not stop dead but goes round, at this pace at least (m/s): a bend a hand wide. */
  round: 0.6,
  /** Straight back is as near one way round as the other. Within `even` of it (rad) they go on the way they are turning, if faster than `turning` (rad/s), or else with their back to the camera. */
  even: 0.4, turning: 1,
} as const;
export const LEAP = {
  height: 0.9, gravity: 19,
  /** Who stands, or does not get along, is pressed down this fast (m/s), so that nobody hangs on an edge or a face too steep to stand on. */
  press: 0.5,
  /** They can still jump this long after the ground has gone from under them (s): just past the edge of a step. */
  late: 0.1,
  /** Pressed this long before they land (s) it counts as they do. */
  early: 0.12,
  /** In the air for less than this (s) they have only come down a step: that is neither a fall nor a landing, and they steer as on the ground. */
  step: 0.16,
  /** Nobody falls faster (m/s). */
  most: 40,
} as const;

/** What is asked of them: a way along the ground in world directions, no longer than 1. `ahead`: the way the picture looks, as a vehicle's yaw. */
export interface Intent { x: number; z: number; run: boolean; jump: boolean; ahead?: number }
/** What they mean to do, whatever becomes of it. */
export type Pace = 'stand' | 'walk' | 'run';
export const paceOf = (intent: Readonly<Intent>): Pace => (intent.x === 0 && intent.z === 0 ? 'stand' : intent.run ? 'run' : 'walk');

export interface Stride {
  /** What they go at (m/s): along the ground as they mean to, whatever is in the way; up and down as they really do. */
  vx: number; vy: number; vz: number;
  /** The way they face, as a vehicle's yaw: (cos yaw, -sin yaw). */
  yaw: number;
  /** The way they mean to face: where they were last asked to go. A tap of a key turns them all the way. */
  aim: number;
  /** How fast they are turning (rad/s). */
  turning: number;
  grounded: boolean;
  /** Seconds since they last stood on something; 0 on the ground. */
  air: number;
  /** In the air because they jumped. */
  jumped: boolean;
  /** m/s along the ground as they really come along, smoothed. */
  speed: number;
}

export const standing = (yaw: number): Stride => ({ vx: 0, vy: 0, vz: 0, yaw, aim: yaw, turning: 0, grounded: true, air: 0, jumped: false, speed: 0 });

/** What the keys ask for, seen from a camera that looks along `cameraYaw` (0 north, growing to the left). */
export function intentOf(forward: number, right: number, cameraYaw: number, run: boolean, jump: boolean): Intent {
  const length = Math.max(1, Math.hypot(forward, right)), f = forward / length, r = right / length;
  const sin = Math.sin(cameraYaw), cos = Math.cos(cameraYaw);
  return { x: -sin * f + cos * r, z: -cos * f - sin * r, run, jump, ahead: cameraYaw + Math.PI / 2 };
}

/** An angle as the same turn between -π and π. */
const wrapped = (a: number): number => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
/** The short way round from one yaw to another. */
export const turnBetween = (from: number, to: number): number => wrapped(to - from);

/** How hard they get up to or down from a speed (m/s²): as a run does while they are faster than a walk or mean to be, and gently near a walk. */
function change(speed: number, want: number, pace: number, left: number): number {
  if (want > speed) return pace > GAIT.walk ? GAIT.faster : GAIT.gentle;
  const hard = Math.abs(left) > Math.PI / 4 ? GAIT.brake : GAIT.slower, share = Math.min(1, Math.max(0, speed / GAIT.walk - 1));
  return GAIT.gentle + (hard - GAIT.gentle) * share;
}

/** How far they have to turn, and which way round. */
function toTurn(s: Readonly<Stride>, aim: number, ahead: number | undefined): number {
  const short = turnBetween(s.yaw, aim);
  if (Math.abs(short) < Math.PI - GAIT.even) return short;
  const way = Math.sign(Math.abs(s.turning) > GAIT.turning ? s.turning : ahead === undefined ? 0 : turnBetween(s.yaw, ahead));
  return way === 0 || way === Math.sign(short) ? short : short + way * 2 * Math.PI;
}

const within = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

/**
 * What they go at for the next `dt` seconds; `jumps` when they leave the ground now. On the ground they go the way they
 * face and no other, so that nobody slides: they turn first, and are as fast as they face where they want to.
 */
export function drive(s: Readonly<Stride>, intent: Readonly<Intent>, dt: number): { stride: Stride; jumps: boolean } {
  const wish = Math.hypot(intent.x, intent.z), pace = intent.run ? GAIT.run : GAIT.walk;
  // Coming down stairs the feet leave the ground at every step.
  const onFoot = s.grounded || (!s.jumped && s.air <= LEAP.step);
  const aim = wish > 0 ? Math.atan2(-intent.z, intent.x) : onFoot ? s.aim : s.yaw, turn = toTurn(s, aim, intent.ahead);
  const wanted = onFoot ? within(turn * Math.min(GAIT.ease, 1 / dt), intent.run ? GAIT.runTurn : GAIT.turn) : within(turn / dt, GAIT.airTurn);
  // Getting up to a turn takes its time; easing out of one is in how far there is to go.
  const turning = onFoot && (wanted * s.turning < 0 || Math.abs(wanted) > Math.abs(s.turning)) ? s.turning + within(wanted - s.turning, GAIT.spin * dt) : wanted;
  const yaw = wrapped(s.yaw + turning * dt), left = turn - turning * dt;
  let { vx, vz } = s;
  if (onFoot) {
    // Whoever lands facing another way than they flew keeps only what goes their way.
    const speed = Math.max(0, vx * Math.cos(s.yaw) - vz * Math.sin(s.yaw)), facing = wish * pace * Math.max(0, Math.cos(left));
    const want = wish > 0 ? Math.max(facing, Math.min(speed, GAIT.round)) : 0;
    const now = speed + within(want - speed, change(speed, want, pace, left) * dt);
    vx = now * Math.cos(yaw);
    vz = -now * Math.sin(yaw);
  } else if (wish > 0) {
    const dx = intent.x * pace - vx, dz = intent.z * pace - vz, share = Math.min(1, (GAIT.air * dt) / Math.max(1e-9, Math.hypot(dx, dz)));
    vx += dx * share;
    vz += dz * share;
  }
  const jumps = intent.jump && !s.jumped && s.air <= LEAP.late;
  // As long as they get along nothing presses them down: the physics keeps them on the ground, and pushed into it they
  // would catch on the seams of its triangles.
  const press = wish === 0 || s.speed < Math.hypot(s.vx, s.vz) / 2 ? LEAP.press : 0;
  // Half a step's fall off it, for steps do not curve: they come as high as they should.
  const vy = jumps ? Math.sqrt(2 * LEAP.gravity * LEAP.height) - (LEAP.gravity * dt) / 2 : s.grounded ? -press : Math.max(-LEAP.most, s.vy - LEAP.gravity * dt);
  return { stride: { ...s, vx, vy, vz, yaw, aim, turning, grounded: s.grounded && !jumps, jumped: s.jumped || jumps }, jumps };
}

/** What becomes of it: they wanted to go `wanted` metres up in `dt` seconds, came `moved` and stand on something or not. `landed`: how fast they came down (m/s) when they have come down from a jump or a fall. */
export function settle(s: Readonly<Stride>, wanted: number, moved: Readonly<{ x: number; y: number; z: number }>, grounded: boolean, dt: number): { stride: Stride; landed: number | null } {
  const speed = s.speed + (Math.hypot(moved.x, moved.z) / dt - s.speed) * Math.min(1, 12 * dt);
  // On the way up the ground they leave does not hold them, and a ceiling stops them.
  const down = grounded && s.vy <= 0;
  if (down) {
    const fell = s.jumped || s.air > LEAP.step;
    return { stride: { ...s, vy: 0, grounded: true, air: 0, jumped: false, speed }, landed: fell ? -s.vy : null };
  }
  const struck = wanted > 0 && moved.y < wanted / 2;
  // Who walks off an edge starts to fall from rest, not from the press.
  return { stride: { ...s, vy: struck || (s.grounded && s.vy < 0) ? 0 : s.vy, grounded: false, air: s.air + dt, speed }, landed: null };
}
