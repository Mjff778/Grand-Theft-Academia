/**
 * How the people walk (design doc 5.20.5): along the walk graph, each a little right of the line; at a node into
 * another edge at random, the straighter the likelier, and never back the way they came; some strolling, some in a hurry,
 * a few running, past those slower than they are where there is room, else behind them;
 * into a building where a path ends at its door, and out of it. 100 m from the centre they fade out and come back
 * elsewhere, where nobody would see them appear. Plain TypeScript, no three.js: npc-module.ts draws them.
 *
 * With traffic lights (design doc 5.23) nobody steps onto a way over the road that has one but while it shows "walk". Whoever
 * comes to it at another time is given a place of their own near it (kerbs.ts), the best that is free, and stands there;
 * a moment after the light changes they set off from where they are, beside each other, and find back to their lines on the
 * way over. Those who walk by turn aside round those who stand.
 *
 * Each walker follows a point on the line (`s` along its edge, `offset` to its right) that moves at the walker's
 * speed; the body steers for the point CARROT metres ahead of it, turning at most TURN rad a second, and walks the way
 * it faces. Yaw is as Object3D.rotation.y turns the character, who faces +x at rest: facing (dx, dz) is
 * atan2(−dz, dx), so 0 faces east and π/2 north (−z).
 */
import { roomRight, TURNING, type WalkEdge, type WalkGraph } from '../nav/api.ts';
import type { Lights } from '../signals/api.ts';
import type { XZ } from '../world/api.ts';
import { freePlace, placesAt, walkable, wayPast, type Bystander, type Place } from './kerbs.ts';
import { GAITS, type Gait } from './motion-format.ts';

export interface Walker {
  /** A new id each time the walker comes back elsewhere (DrawnPerson.id). */
  id: number;
  edge: WalkEdge; fromB: boolean; s: number; offset: number;
  x: number; z: number; yaw: number; speed: number;
  /** Metres walked since they came. */
  gone: number;
  fade: number; leaving: boolean; seed: number; bag: number;
  /** Index of the character they look like among those the crowd loaded. */
  character: number;
  /** Seconds they have stood waiting for a light to change; 0 for whoever is on their way. */
  waited: number;
}

export interface WalkerWorld {
  graph: WalkGraph;
  /** True where nobody in view would see someone appear (out of the view, or behind a building). */
  hidden(x: number, z: number): boolean;
  /** How fast the car there goes (m/s), null with none there: nobody walks into one. */
  carAt?(x: number, z: number): number | null;
  /** Who else stands about on foot, for people to go round as they do each other: the player. */
  others?(): readonly Bystander[];
  /** Whether cars drive over an edge that is not marked as a way over a road. */
  driven?(edge: number): boolean;
  /** The traffic lights; without them people walk over the road as they come. */
  lights?: Lights;
  random(): number; // 0–1, seeded in tests
}

/** The numbers of design doc 5.20.5. Distances in metres from the centre, speeds in m/s. */
export const WALK = {
  /** People come in between these distances of the centre. */
  spawn: { near: 25, far: 80 },
  /** Beyond this they fade out and come back elsewhere; with no hidden place found, they fade in between `spawn.far` and this. */
  gone: 100,
  /** Each walker's own pace: how many are of each kind (they add up to 1), and between which speeds. `walk` is 1.1 times the first crowd's 1.05–1.35 m/s. */
  paces: {
    stroll: { share: 0.18, min: 0.75, max: 1 },
    walk: { share: 0.52, min: 1.155, max: 1.485 },
    brisk: { share: 0.22, min: 1.55, max: 1.9 },
    run: { share: 0.08, min: 2.3, max: 3 },
  } satisfies Record<Gait, { share: number; min: number; max: number }>,
  /** How fast they get up to a speed, and down from it (m/s²). */
  faster: 1.2, slower: 4,
  /** Each walker's chosen distance right of the line, cut to the room on that side less `clearance`. */
  offset: { min: 0.45, max: 0.9 },
  clearance: 0.3,
  /**
   * Someone going the same way, up to `ahead` m in front and less than `side` m to either side, slows one down, the less so
   * over the last `ease` m to the side: `near` m behind them one goes as fast as they do, farther off so much faster as one is
   * farther (nobody starts and stops at a line), and nearer falls back, to `least` of their speed right behind them.
   */
  follow: { ahead: 2, side: 0.6, ease: 0.2, near: 1.1, least: 0.5 },
  /**
   * Somebody at least `slower` m/s slower than one's own pace, up to `ahead` seconds of the difference (and `near` m) in front, is
   * passed on their left, `beside` m from them, if the way is that wide and nobody who comes the other way would be there by then;
   * the passing takes at most `longest` s. One steps aside and back at `step` m/s, and not back sooner than `after` s later.
   */
  pass: { slower: 0.15, ahead: 1.6, near: 2, beside: 0.65, longest: 7, step: 0.7, after: 0.9 },
  /** The body steers for the point this far ahead on its line, or so many seconds ahead at its speed if that is farther… */
  carrot: 1.2, carrotSeconds: 0.55,
  /** …turning at most this fast (rad/s). */
  turn: 3,
  /** Seconds to fade in or out. */
  fade: 1,
  /** Where there are too many and nobody out of view, one after another fades out after so many seconds; or all of them at once where the number there should be fell `jump` further than it would have by `dusk` people a second, which is more than it does at dusk (somebody has put the clock on). */
  patience: 25, jump: 4, dusk: 2,
  /**
   * With a car this far in front of them (m), someone waits while it drives; once it stands, slower than `still` m/s, they
   * walk round it: so far from their own line, the first of these that is clear (positive to the left), at this speed at
   * most. Where it is right before them (`stop`) they stand too. Nobody stands longer than so many seconds. Past the car
   * they come back to their line at `back` m/s.
   */
  car: { ahead: 1.1, stop: 0.4, still: 0.3, aside: [0.7, 1.4, -0.7, 2.1, -1.4], speed: 0.9, back: 0.8, patience: 8 },
  /** Hidden places tried before fading in at the far edge. */
  tries: 20,
  /** At a node one way on straight ahead is taken about three times as often as one to the side: cos(turn / 2) to this power. */
  straight: 3,
  /** Farther than `from` m from the centre, the ways on that lead nearer it are `times` times as likely. */
  homeward: { from: 70, times: 4 },
  /**
   * Of those who come back, this share come out of a building's door, if there is one between these distances of the
   * centre: that may be seen. A path to a door is taken this many times as often as another.
   */
  door: { share: 0.4, near: 10, far: 80, taken: 0.6 },
  /** BACKPACK_COLOURS.length (backpack.ts uses three, so it is not imported here; walkers.test.ts keeps the two equal). */
  bags: 5,
} as const;

/** What people do at a traffic light (design doc 5.23). Metres, seconds, m/s, rad. */
export const AT_LIGHT = {
  /** So far before a way over the road whose light does not let them on they turn to a place to wait at (kerbs.ts); so far before it if they come off another. */
  from: 5, over: 2,
  /** They go there in a bow that swings out behind the place by this share of how far off it is, so that they come to it facing the road. */
  bow: 0.5,
  /** On the way there they look so far ahead whether they can walk there. */
  feel: [0.3, 0.7],
  /** From so near their place they go straight to it, whoever stands beside their way, and also after so many seconds of going round people; `there` from it they stand, once they are as `slow` as this. */
  straight: 1, patience: 7, there: 0.1, slow: 0.6,
  /** Those who stand turn to the way over at this speed, each up to `askew` off it to one side or the other. */
  turn: 1.8, askew: 0.35,
  /** They set off so long after the light changes, each after a time of their own. */
  after: { min: 0.15, max: 0.9 },
  /** Nobody goes slower than `pace` on a way over the road with a light, so that all are over before the cars across it get green (RULE.slowest, tools/world-pipeline/signals/plan.ts), and they get up to it so far before it. While there is time enough whoever is too close behind another may fall back at `behind`. */
  pace: 1.05, hurry: 1, behind: 0.8,
  /** Those who set off beside each other go on so over the road, this far at least from its middle and from the end of the room on their side; and find back to their own line at `back`. */
  abreast: 0.3, back: 0.7,
  /** Whoever walks looks out for people who stand so far ahead. */
  look: 2,
} as const;

/** Points drawn while looking for a place in a ring, before giving up. */
const DRAWS = 400;
/** Metres along the way within which two people are beside each other. */
const BESIDE = 0.8;
/** The line point runs at most this many times faster than the walker, to keep `carrot` ahead of a body that cut a corner. */
const CATCH_UP = 1.5;
/** Nodes gone through that are kept in mind besides the last one, where the edges between them are short. */
const MEMORY = 4;
/** Where two lines meet at a sharper turn than this (tangent of half of it), their offsets are cut off there instead of meeting in a long point. */
const MITRE = 1.2;
/** Somebody this near the middle of a door (m) has come to it. */
const AT_DOOR = 0.3;

/**
 * `back`: where they are, or were, `TURNING.look` m before the edge's end (or where they began, if that is nearer).
 * `past`: the nodes gone through since there, the edge's own start among them. `into`: the way they were going when they
 * came to that start, null for where they began.
 */
interface Leg { edge: WalkEdge; fromB: boolean; back: XZ; past: readonly number[]; into: XZ | null }

/** An edge someone is on, or will come to: `s` metres along it as they walk, negative for how far off its start still is. */
export interface Bound { edge: WalkEdge; fromB: boolean; s: number; speed: number }

/** Somebody's place at a light: where it is, the way over the road they wait for, for how many seconds they have been on their way to it, whether they stand there yet, and for how many seconds they still do once the light lets them on. */
interface Wait { x: number; z: number; over: WalkEdge; fromB: boolean; going: number; there: boolean; after: number }

/** A walker and what only Walkers needs. */
interface Body extends Walker, Leg {
  /** Own pace (m/s), and the offset chosen before it is cut to an edge's room. */
  pace: number; want: number;
  /** The edges after this one, chosen as the carrot reaches them. */
  route: Leg[];
  /** Not on the graph: waiting for a place to come back. */
  parked: boolean;
  /** How far left of their own line they walk, round a car (m); and the seconds they have stood waiting for one. */
  aside: number; held: number;
  /** How far left of it they walk past somebody slower (m); and the seconds until they may step back. */
  pass: number; after: number;
  /** Their place at a light, null for whoever is on their way; and how far left of their line they still are since they set off from it (m). */
  wait: Wait | null; abreast: number;
  /** One too many, and told to go: they fade out where they are. */
  sent: boolean;
}

/** Edges to draw points from, by length. */
interface Pool { edges: WalkEdge[]; sums: number[]; total: number }

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const yawOf = (dx: number, dz: number): number => Math.atan2(-dz, dx);
/** `from` brought nearer to `to`, by at most `up` or `down`. */
const toward = (from: number, to: number, up: number, down = up): number => from + Math.max(-down, Math.min(up, to - from));
/** Metres right of the line they walk along now. */
const laneOf = (b: Body): number => b.offset - b.aside - b.pass - b.abreast;

export class Walkers {
  readonly list: readonly Walker[];
  private readonly bodies: Body[] = [];
  private readonly world: WalkerWorld;
  /** How many characters there are to look like. */
  private readonly characters: number;
  private nextId = 1;
  private centre: XZ = [0, 0];
  /** How many there should be, and for how many seconds there have been more of them, all in view. */
  private count: number;
  private over = 0;
  /** How many there should have been a little while ago: comes down to `count` by WALK.dusk a second. */
  private lately: number;
  /** Who is on each edge, this step; and who stands at a light, whom the others walk round. */
  private readonly on = new Map<WalkEdge, Body[]>();
  private standing: Bystander[] = [];
  /** The places before each way over the road that somebody has waited at, by twice its edge, and one more from b. */
  private readonly places = new Map<number, readonly Place[]>();

  /** Places everyone round `centre` at once, spread over the characters in turn. */
  constructor(world: WalkerWorld, count: number, characters: number, centre: XZ) {
    const { lights } = world;
    this.world = lights ? { ...world, graph: world.graph.without((edge) => lights.closed(edge)) } : world;
    this.characters = characters;
    this.count = this.lately = count;
    this.centre = [centre[0], centre[1]];
    this.list = this.bodies;
    if (count > 0 && world.graph.edges.length === 0) throw new Error('The walk graph has no edges to put people on.');
    if (count > 0 && characters === 0) throw new Error('There are no characters to put people in.');
    const pool = this.pool(WALK.spawn.far);
    for (let k = 0; k < count; k++) {
      const body = this.nobody();
      this.dress(body, k);
      // At the start everyone may be in view: no hiding, no fading in.
      if (this.place(body, pool, WALK.spawn.near, WALK.spawn.far, DRAWS, null)) body.fade = 1;
      this.bodies.push(body);
    }
  }

  /** Someone who has yet to come. */
  private nobody(): Body {
    return {
      id: 0, edge: this.world.graph.edges[0]!, fromB: false, s: 0, offset: 0, x: 0, z: 0, yaw: 0, speed: 0, gone: 0, fade: 0, leaving: true, seed: 0, bag: 0, character: 0,
      pace: 0, want: 0, route: [], back: [0, 0], past: [], into: null, parked: true, aside: 0, held: 0, pass: 0, after: 0, wait: null, abreast: 0, waited: 0, sent: false,
    };
  }

  /** There are to be `count` people from now on: more come as those who went come back, and too many go once nobody sees them, or after WALK.patience; at once where there are suddenly far too many. */
  setCount(count: number): void {
    this.count = this.world.graph.edges.length > 0 && this.characters > 0 ? count : 0;
  }

  /** Moves everyone `dt` seconds round `centre`; those past 100 m and those at a door fade out and come back elsewhere. */
  step(dt: number, centre: XZ): void {
    this.centre = [centre[0], centre[1]];
    this.on.clear();
    this.standing = [...this.bodies.filter((b) => !b.parked && b.wait?.there), ...(this.world.others?.() ?? [])];
    for (const b of this.bodies) {
      if (b.parked || b.wait?.there) continue;
      const there = this.on.get(b.edge);
      if (there) there.push(b);
      else this.on.set(b.edge, [b]);
    }
    const speeds = this.bodies.map((b) => (b.parked || b.wait?.there ? 0 : b.wait ? this.behind(b, b.wait) : this.among(b, dt)));
    // One more or one fewer at a time.
    if (this.bodies.length < this.count) this.bodies.push(this.nobody());
    else if (this.bodies.length > this.count) {
      const at = this.bodies.findIndex((b) => b.parked || b.fade === 0), one = at >= 0 ? at : Math.floor(this.world.random() * this.bodies.length), b = this.bodies[one]!;
      if (at >= 0 || this.world.hidden(b.x, b.z)) {
        this.bodies.splice(one, 1);
        speeds.splice(one, 1);
      }
    }
    const stay = this.bodies.filter((b) => !b.sent);
    this.lately = Math.max(this.count, this.lately - WALK.dusk * dt);
    if (stay.length <= this.count) this.over = 0;
    else if (this.lately - this.count >= WALK.jump) this.over = WALK.patience;
    else this.over += dt;
    if (stay.length > this.count && this.over >= WALK.patience) stay[Math.min(stay.length - 1, Math.floor(this.world.random() * stay.length))]!.sent = true;
    let near: Pool | null = null, far: Pool | null = null;
    for (const [k, b] of this.bodies.entries()) {
      if (!b.parked) {
        this.heed(b, dt);
        if (b.wait) this.waitAt(b, b.wait, speeds[k]!, dt);
        else {
          b.speed = toward(b.speed, this.roundCars(b, speeds[k]!, dt), WALK.faster * dt, WALK.slower * dt);
          this.walk(b, dt);
        }
        b.leaving = b.sent || Math.hypot(b.x - centre[0], b.z - centre[1]) > WALK.gone || this.goingIn(b);
        b.fade = b.leaving ? b.fade - dt / WALK.fade : Math.min(1, b.fade + dt / WALK.fade);
        if (b.fade > 1e-6) continue;
        b.fade = 0;
        if (!b.leaving) continue;
      }
      // One too many: not back (the next step drops them).
      b.parked = true;
      if (this.bodies.length > this.count) continue;
      // Gone: back elsewhere, out of a door, or somewhere hidden 25–80 m off, else at the far edge, 80–100 m off.
      near ??= this.pool(WALK.spawn.far);
      far ??= this.pool(WALK.gone);
      this.dress(b);
      if (this.world.random() < WALK.door.share && this.comeOut(b, near)) continue;
      if (!this.place(b, near, WALK.spawn.near, WALK.spawn.far, DRAWS, WALK.tries)) this.place(b, far, WALK.spawn.far, WALK.gone, DRAWS, null);
      b.fade = 0;
    }
  }

  /** Everyone's edge, and the edges they will step onto within `metres` (cars give way to them there); not those a light keeps them from, nor what comes after. Chooses their routes that far on. */
  bound(metres: number): Bound[] {
    const out: Bound[] = [];
    for (const b of this.bodies) {
      if (b.parked) continue;
      // Whoever stands and waits at the end of one way over the road for the next is not on the first any more.
      if (!b.wait?.there || !this.lit(b.edge)) out.push({ edge: b.edge, fromB: b.fromB, s: b.s, speed: b.speed });
      let off = b.edge.length - b.s, at = this.endOf(b);
      for (let k = 1; off < metres && !this.world.graph.doors.has(at); k++) {
        const { edge, fromB } = this.leg(b, k);
        if (!this.mayTake(this.leg(b, k - 1).edge, edge)) break;
        at = this.world.graph.endOf(edge, fromB);
        out.push({ edge, fromB, s: -off, speed: b.speed });
        off += edge.length;
      }
    }
    return out;
  }

  /** A new id, character, pace, offset, seed and bag (nobody runs with one); `character` given spreads the first crowd over them in turn. */
  private dress(b: Body, character?: number): void {
    const r = this.world.random;
    b.id = this.nextId++;
    b.character = character === undefined ? Math.min(this.characters - 1, Math.floor(r() * this.characters)) : character % this.characters;
    let of = r();
    const gait = GAITS.find((g) => (of -= WALK.paces[g].share) < 0) ?? 'walk', { min, max } = WALK.paces[gait];
    b.pace = min + (max - min) * r();
    b.speed = b.pace;
    b.gone = 0;
    b.want = WALK.offset.min + (WALK.offset.max - WALK.offset.min) * r();
    b.seed = r();
    b.bag = gait === 'run' ? -1 : Math.min(WALK.bags - 1, Math.floor(r() * WALK.bags));
  }

  /** The edges within `radius` of the centre that lead somewhere, to draw points from by length; not the ways over a road, where a car may be right before whoever appears, nor any other that has a light. */
  private pool(radius: number): Pool {
    const { graph, driven } = this.world, over = (e: WalkEdge): boolean => e.kind === 'crossing' || this.lit(e) || (driven?.(e.id) ?? false);
    const edges = graph.edgesNear(this.centre[0], this.centre[1], radius).filter((e) => !over(e) && (graph.leadsOn(e, false) || graph.leadsOn(e, true))), sums: number[] = [];
    let total = 0;
    for (const e of edges) sums.push(total += e.length);
    return { edges, sums, total };
  }

  /**
   * Puts `b` at a random point of the pool between `near` and `far` m of the centre, drawing at most `draws` points.
   * With `tries`, only a point `hidden` says nobody sees will do, and at most that many are asked about. False when no
   * place was found: `b` is then parked, out of sight, until a later step finds one.
   */
  private place(b: Body, pool: Pool, near: number, far: number, draws: number, tries: number | null): boolean {
    const { graph, random } = this.world;
    let asked = 0;
    for (let d = 0; d < draws && pool.total > 0 && (tries === null || asked < tries); d++) {
      const at = random() * pool.total;
      let k = 0;
      while (k < pool.edges.length - 1 && pool.sums[k]! < at) k++;
      const edge = pool.edges[k]!, either = random() < 0.5, fromB = graph.leadsOn(edge, either) ? either : !either, s = random() * edge.length;
      const offset = this.offsetOn(b, edge, fromB), p = graph.pointAt(edge, s, fromB, offset);
      const r = Math.hypot(p.x - this.centre[0], p.z - this.centre[1]);
      if (r < near || r > far) continue;
      if (tries !== null) {
        asked++;
        if (!this.world.hidden(p.x, p.z)) continue;
      }
      this.put(b, edge, fromB, s);
      return true;
    }
    b.parked = true;
    b.leaving = true;
    b.fade = 0;
    return false;
  }

  /** Stands `b` `s` m along the edge on their own line, facing along it. */
  private put(b: Body, edge: WalkEdge, fromB: boolean, s: number): void {
    const { graph } = this.world, offset = this.offsetOn(b, edge, fromB);
    const p = graph.pointAt(edge, s, fromB, offset), from = graph.pointAt(edge, s, fromB, 0);
    Object.assign(b, { edge, fromB, s, offset, x: p.x, z: p.z, yaw: yawOf(p.dx, p.dz), back: graph.backOn(edge, fromB, [from.x, from.z], s), past: [graph.endOf(edge, !fromB)], into: null, leaving: false, parked: false, aside: 0, held: 0, pass: 0, after: 0, wait: null, abreast: 0, waited: 0, sent: false, route: [] });
  }

  /** Puts `b` in a door near the centre, on the way out; false where there is none. */
  private comeOut(b: Body, pool: Pool): boolean {
    const { graph, random } = this.world, { near, far } = WALK.door;
    const out = pool.edges.flatMap((edge) => [false, true].filter((fromB) => {
      if (!graph.doors.has(fromB ? edge.b : edge.a) || !graph.leadsOn(edge, fromB)) return false;
      const p = graph.pointAt(edge, 0, fromB, 0), r = Math.hypot(p.x - this.centre[0], p.z - this.centre[1]);
      return r >= near && r <= far;
    }).map((fromB) => ({ edge, fromB })));
    if (out.length === 0) return false;
    const { edge, fromB } = out[Math.min(out.length - 1, Math.floor(random() * out.length))]!;
    this.put(b, edge, fromB, 0);
    // Through the middle of the door.
    const p = graph.pointAt(edge, 0, fromB, 0);
    b.x = p.x;
    b.z = p.z;
    return true;
  }

  /** Whether `b` is on the last steps to a door: as far from it as they walk while they fade. */
  private goingIn(b: Body): boolean {
    const { graph } = this.world, steps = b.pace * WALK.fade;
    let leg: Leg = b, off = b.edge.length - b.s;
    for (let k = 1; !graph.doors.has(this.endOf(leg)); k++) {
      if (off > steps + WALK.carrot) return false;
      leg = this.leg(b, k);
      off += leg.edge.length;
    }
    const p = graph.pointAt(leg.edge, leg.edge.length, leg.fromB, 0);
    return Math.hypot(p.x - b.x, p.z - b.z) <= steps;
  }

  private offsetOn(b: Body, edge: WalkEdge, fromB: boolean): number {
    return Math.min(b.want, Math.max(0, roomRight(edge, fromB) - WALK.clearance));
  }

  /** Everyone on `b`'s way up to `metres` ahead of them and BESIDE behind: how far on they are, and on which side (metres right of the line), going the same way or the other. */
  private *ahead(b: Body, metres: number): Generator<{ other: Body; gap: number; lane: number; along: boolean }> {
    let start = -b.s;
    for (let k = 0, leg: Leg = b; start <= metres; k++) {
      for (const other of this.on.get(leg.edge) ?? []) {
        if (other === b || other.parked) continue;
        const along = other.fromB === leg.fromB, gap = start + (along ? other.s : leg.edge.length - other.s);
        if (gap > -BESIDE && gap <= metres) yield { other, gap, lane: along ? laneOf(other) : -laneOf(other), along };
      }
      start += leg.edge.length;
      if (start > metres || this.world.graph.doors.has(this.endOf(leg))) return;
      leg = this.leg(b, k + 1);
    }
  }

  /** The fastest `b` may walk among the others: their own pace, or less behind someone slower; and whether they step aside to pass them. */
  private among(b: Body, dt: number): number {
    const { follow, pass } = WALK, own = b.offset - b.aside - b.abreast, pace = this.paceOf(b);
    let speed = pace, aside = 0;
    for (const { other, gap, lane, along } of this.ahead(b, Math.max(follow.ahead, pass.near + pass.ahead * pace))) {
      if (!along) continue;
      const clear = Math.abs(lane - laneOf(b));
      if ((gap > 0 || (gap === 0 && other.id < b.id)) && gap <= follow.ahead && clear < follow.side) {
        const held = gap < follow.near ? other.speed * Math.max(follow.least, gap / follow.near) : other.speed + (pace - other.speed) * ((gap - follow.near) / (follow.ahead - follow.near));
        speed = Math.min(speed, held + (pace - held) * Math.max(0, 1 - (follow.side - clear) / follow.ease));
      }
      // Who is beside them or right behind they go on passing, but do not begin to.
      if (gap <= 0 && b.pass === 0) continue;
      const faster = pace - other.speed;
      if (faster < pass.slower || gap > pass.near + pass.ahead * faster || Math.abs(lane - own) >= pass.beside) continue;
      const to = lane - pass.beside;
      if (to < WALK.clearance - roomRight(b.edge, !b.fromB)) continue;
      const seconds = (gap + BESIDE) / faster;
      if ((gap > BESIDE || b.pass === 0) && (seconds > pass.longest || this.comesBy(b, to, seconds))) continue;
      aside = Math.max(aside, own - to);
    }
    b.after = aside > 0 ? pass.after : Math.max(0, b.after - dt);
    if (aside > 0 || b.after === 0) b.pass = toward(b.pass, aside, pass.step * dt);
    const light = this.world.lights?.edge(b.edge.id);
    if (!light) return speed;
    const early = light.show === 'walk' || light.left * AT_LIGHT.pace > b.edge.length - b.s;
    return Math.max(speed, early ? AT_LIGHT.behind : AT_LIGHT.pace);
  }

  /** Whether somebody who comes the other way would be in `lane` within so many seconds. */
  private comesBy(b: Body, lane: number, seconds: number): boolean {
    const most = Math.max(...GAITS.map((g) => WALK.paces[g].max));
    for (const o of this.ahead(b, (b.pace + most) * seconds)) {
      if (!o.along && o.gap < (b.pace + o.other.speed) * seconds && Math.abs(o.lane - lane) < WALK.pass.beside) return true;
    }
    return false;
  }

  /** The speed `b` goes on at, of the `speed` they may: less while a car is in front of them, up to `look` m off, none while there is no way round it. */
  private roundCars(b: Body, speed: number, dt: number, look: number = WALK.car.ahead): number {
    const { carAt } = this.world, { car } = WALK, cos = Math.cos(b.yaw), sin = Math.sin(b.yaw);
    const there = (ahead: number, left: number): number | null => carAt!(b.x + cos * ahead - sin * left, b.z - sin * ahead - cos * left);
    const inFront = carAt ? there(look, 0) : null;
    // Someone a car has come to stand on walks out of it.
    if (inFront === null || there(0, 0) !== null) {
      b.held = 0;
      // Beside the car still: not back yet.
      if (b.aside !== 0 && !this.besideCar(b)) b.aside = Math.sign(b.aside) * Math.max(0, Math.abs(b.aside) - car.back * dt);
      return speed;
    }
    if (inFront < car.still) {
      const way = car.aside.find((left) => there(car.ahead, left) === null && there(car.stop, left) === null);
      if (way !== undefined && (way * b.aside < 0 || Math.abs(way) > Math.abs(b.aside))) b.aside = way;
      if (there(car.stop, 0) === null) {
        b.held = 0;
        return Math.min(speed, car.speed);
      }
    }
    b.held += dt;
    return b.held < car.patience ? 0 : speed;
  }

  /** Whether a car stands on `b`'s own line, where they would be on it or a step or two on. */
  private besideCar(b: Body): boolean {
    return [-0.4, 0.5, 1.4].some((ahead) => {
      const p = this.world.graph.pointAt(b.edge, b.s + ahead, b.fromB, b.offset);
      return this.world.carAt!(p.x, p.z) !== null;
    });
  }

  /** The leg `k` edges after the current one (0 is the current one), choosing the route on as far as needed. */
  private leg(b: Body, k: number): Leg {
    if (k === 0) return b;
    while (b.route.length < k) b.route.push(this.turn(b.route.at(-1) ?? b));
    return b.route[k - 1]!;
  }

  /**
   * The edge taken at the end of `from`: another at random by which they get on (WalkGraph.goesOn), the straighter the likelier,
   * and no way back unless there is no other; far out, rather one that leads nearer the centre.
   */
  private turn(from: Leg): Leg {
    const { graph, random } = this.world;
    const node = this.endOf(from), here = from.fromB ? from.edge.line[0]! : from.edge.line.at(-1)!;
    const others = graph.edgesAt(node).filter((e) => e !== from.edge);
    if (others.length === 0) return this.onto(from, from.edge, !from.fromB);
    const [cx, cz] = this.centre, away = Math.hypot(here[0] - cx, here[1] - cz);
    const ways = others.map((edge) => {
      const fromB = edge.a !== node, turn = graph.turnOff(from.back, edge, fromB);
      let weight = Math.cos(turn / 2) ** WALK.straight;
      const end = fromB ? edge.line[0]! : edge.line.at(-1)!;
      if (away > WALK.homeward.from && Math.hypot(end[0] - cx, end[1] - cz) < away) weight *= WALK.homeward.times;
      if (graph.doors.has(graph.endOf(edge, fromB))) weight *= WALK.door.taken;
      return { edge, fromB, turn, weight, on: graph.leadsOn(edge, fromB), goes: graph.goesOn(from.back, edge, fromB, [...from.past, node]) };
    });
    // Nor round a cluster of short edges, to a node they have only just left: rather out of it at a sharper turn.
    const again = (w: (typeof ways)[0]): boolean => from.past.includes(graph.endOf(w.edge, w.fromB));
    let choice = ways.filter((w) => w.goes && !again(w));
    if (choice.length === 0) {
      const worse = (w: (typeof ways)[0]): number => (w.on ? 0 : 20) + (again(w) ? 10 : 0) + w.turn;
      choice = [ways.reduce((best, w) => (worse(w) < worse(best) ? w : best))];
    }
    let at = random() * choice.reduce((sum, w) => sum + w.weight, 0), k = 0;
    while (k < choice.length - 1 && (at -= choice[k]!.weight) >= 0) k++;
    return this.onto(from, choice[k]!.edge, choice[k]!.fromB);
  }

  private endOf({ edge, fromB }: Leg): number {
    return this.world.graph.endOf(edge, fromB);
  }

  private onto(from: Leg, edge: WalkEdge, fromB: boolean): Leg {
    const { graph } = this.world, end = graph.pointAt(from.edge, from.edge.length, from.fromB, 0), start = graph.endOf(edge, !fromB);
    return {
      edge, fromB, back: graph.backOn(edge, fromB, from.back), into: [end.dx, end.dz],
      past: edge.length >= TURNING.look ? [start] : [...from.past.slice(-MEMORY), start],
    };
  }

  /** The point `ahead` m on from `b`'s line point, along its route. */
  private carrot(b: Body, ahead: number): { x: number; z: number } {
    let s = b.s + ahead, k = 0, leg = this.leg(b, 0);
    const { graph } = this.world;
    while (s > leg.edge.length) {
      // In at the door, through the middle of it.
      if (graph.doors.has(this.endOf(leg))) return graph.pointAt(leg.edge, leg.edge.length, leg.fromB, 0);
      s -= leg.edge.length;
      leg = this.leg(b, ++k);
    }
    return this.beside(b, leg, s, k);
  }

  /**
   * The point `s` m along the leg (`b`'s `k`th from now) on `b`'s own line, their offset to the right. Near a node
   * and near a bend the offset turns into the corner where the two offset lines meet: on the inside of a turn they would otherwise walk on
   * past it and have to swing back, and on the outside cut across. Where the way turns too sharply for that (MITRE) the
   * offset goes down to nothing instead: through the corner itself, and not round in a circle to the other side of it.
   */
  private beside(b: Body, leg: Leg, s: number, k: number): { x: number; z: number } {
    const { graph } = this.world, offset = this.offsetOn(b, leg.edge, leg.fromB) - b.aside - b.pass - b.abreast;
    const p = graph.pointAt(leg.edge, s, leg.fromB, 0), reach = MITRE * Math.abs(offset);
    // (dx, dz) is the way along, (−dz, dx) the right hand.
    let nx = -p.dz, nz = p.dx;
    if (s < 0) {
      // Not at the start yet, but in line with it (setOff).
      p.x += p.dx * s;
      p.z += p.dz * s;
    }
    const left = leg.edge.length - s, bend = graph.bendNear(leg.edge, s, leg.fromB, reach);
    let away = bend?.away ?? reach, other: XZ | null = bend && [bend.dx, bend.dz];
    if (s < away && leg.into) [away, other] = [s, leg.into];
    if (left < away && !graph.doors.has(this.endOf(leg))) {
      const on = this.leg(b, k + 1), q = graph.pointAt(on.edge, 0, on.fromB, 0);
      [away, other] = [left, [q.dx, q.dz]];
    }
    if (other) {
      const cos = Math.max(-0.99, Math.min(1, p.dx * other[0] + p.dz * other[1])), half = Math.sqrt((1 - cos) / (1 + cos));
      if (half > MITRE) return { x: p.x + nx * offset * Math.min(1, away / reach), z: p.z + nz * offset * Math.min(1, away / reach) };
      const near = half * Math.abs(offset), t = near > 1e-6 ? Math.max(0, 1 - away / near) : 0;
      nx += t * ((-p.dz - other[1]) / (1 + cos) - nx);
      nz += t * ((p.dx + other[0]) / (1 + cos) - nz);
    }
    return { x: p.x + nx * offset, z: p.z + nz * offset };
  }

  private walk(b: Body, dt: number): void {
    const ahead = Math.max(WALK.carrot, WALK.carrotSeconds * b.speed), target = this.carrot(b, ahead);
    const tx = target.x - b.x, tz = target.z - b.z, gap = Math.hypot(tx, tz);
    // At the door itself they go in as they came, whichever side of its middle they are.
    const inside = this.world.graph.doors.has(this.endOf(b)) && b.edge.length - b.s < ahead;
    if (gap > (inside ? AT_DOOR : 1e-9)) {
      this.face(b, wayPast(b, yawOf(tx, tz), b.yaw, AT_LIGHT.look, this.standing), WALK.turn * dt);
    }
    // Nobody walks on past the middle of a door.
    const metres = inside && gap <= AT_DOOR ? 0 : b.speed * dt;
    b.x += Math.cos(b.yaw) * metres;
    b.z -= Math.sin(b.yaw) * metres;
    b.gone += metres;
    // The line point keeps `carrot` ahead of the body: slower while the body lags, faster when it cut a corner.
    b.s += metres * Math.min(CATCH_UP, gap > 1e-9 ? ahead / gap : CATCH_UP);
    while (b.s >= b.edge.length) {
      if (this.world.graph.doors.has(this.endOf(b))) {
        b.s = b.edge.length;
        break;
      }
      b.s -= b.edge.length;
      this.goOn(b);
    }
  }

  /** Turns `b` toward `yaw`, by `most` at most. */
  private face(b: Body, yaw: number, most: number): void {
    b.yaw = wrap(b.yaw + Math.max(-most, Math.min(most, wrap(yaw - b.yaw))));
  }

  /** Puts `b` onto the next edge of their route. */
  private goOn(b: Body): void {
    const next = b.route.shift() ?? this.turn(b);
    b.edge = next.edge;
    b.fromB = next.fromB;
    b.back = next.back;
    b.past = next.past;
    b.into = next.into;
    b.offset = this.offsetOn(b, b.edge, b.fromB);
  }

  /** Whether there is a light over the edge. */
  private lit(edge: WalkEdge): boolean {
    return (this.world.lights?.edge(edge.id) ?? null) !== null;
  }

  /** Whether somebody who comes along `from` may step onto `to` now: over a road with a light only while it shows "walk", but on along the same way over whatever it shows. */
  private mayTake(from: WalkEdge, to: WalkEdge): boolean {
    const { lights } = this.world, light = lights?.edge(to.id);
    return !light || light.show === 'walk' || lights!.oneWalk(from.id, to.id);
  }

  /** The speed `b` goes at when nobody is in their way: their own, and at a light no less than AT_LIGHT.pace. */
  private paceOf(b: Body): number {
    if (b.pace >= AT_LIGHT.pace || !this.world.lights) return b.pace;
    return this.lit(b.edge) || (b.edge.length - b.s < AT_LIGHT.hurry && this.lit(this.leg(b, 1).edge)) ? AT_LIGHT.pace : b.pace;
  }

  /** Gives whoever comes to a light that does not let them on a place to wait at; and lets those who wait set off once it does. */
  private heed(b: Body, dt: number): void {
    const { lights, graph, carAt } = this.world, { wait } = b;
    if (!lights) return;
    if (wait) {
      if (lights.edge(wait.over.id)?.show !== 'walk') {
        // Somebody else has come to stand there: the player, or a car.
        if (!wait.there && carAt && carAt(wait.x, wait.z) !== null) b.wait = this.placeFor(b, wait);
      } else if (!wait.there) b.wait = null;
      else if ((wait.after -= dt) <= 0) this.setOff(b, wait);
      return;
    }
    if (b.abreast !== 0) {
      // Over the road they keep beside each other, on their own half of it.
      const room = this.lit(b.edge) ? roomRight(b.edge, b.fromB) - AT_LIGHT.abreast : 0;
      const to = room > AT_LIGHT.abreast ? b.offset - Math.max(AT_LIGHT.abreast, Math.min(room, b.offset - b.abreast)) : 0;
      b.abreast = toward(b.abreast, to, AT_LIGHT.back * dt);
    }
    const from = this.lit(b.edge) ? AT_LIGHT.over : AT_LIGHT.from;
    let off = b.edge.length - b.s;
    for (let k = 1; off < from && !graph.doors.has(this.endOf(this.leg(b, k - 1))); k++) {
      const { edge, fromB } = this.leg(b, k);
      if (!this.mayTake(this.leg(b, k - 1).edge, edge)) {
        b.wait = this.placeFor(b, { over: edge, fromB });
        return;
      }
      off += edge.length;
    }
  }

  /** The best place to wait at that is free; where they are if there is none, unless that is on another way over the road. */
  private placeFor(b: Body, { over, fromB }: Pick<Wait, 'over' | 'fromB'>): Wait {
    const { graph, carAt } = this.world, key = 2 * over.id + (fromB ? 1 : 0), { min, max } = AT_LIGHT.after;
    let places = this.places.get(key);
    if (!places) this.places.set(key, places = placesAt(graph, over, fromB, (edge) => this.lit(graph.edges[edge]!)));
    const taken = this.bodies.flatMap((o) => (o !== b && !o.parked && o.wait ? [o.wait] : []));
    const { x, z } = freePlace(places, b, taken, (p) => (carAt?.(p.x, p.z) ?? null) === null) ?? (this.lit(b.edge) ? places[0] : null) ?? b;
    return { x, z, over, fromB, going: 0, there: false, after: min + (max - min) * b.seed };
  }

  /** How fast `b` may go to their place, which is off the line everyone else keeps to: behind whoever goes the same way right before them as fast as that one, by how close they are. */
  private behind(b: Body, { going }: Wait): number {
    const { near, side, least } = WALK.follow, pace = this.paceOf(b);
    if (going > AT_LIGHT.patience) return pace;
    /** Metres that `q` is ahead of `p`, 0 if not right before them. */
    const ahead = (p: Body, q: Body): number => {
      const cos = Math.cos(p.yaw), sin = Math.sin(p.yaw), dx = q.x - p.x, dz = q.z - p.z;
      return Math.abs(dx * sin + dz * cos) < side ? Math.max(0, dx * cos - dz * sin) : 0;
    };
    let speed = pace;
    for (const o of this.bodies) {
      if (o === b || o.parked || o.wait?.there || Math.cos(o.yaw - b.yaw) < 0) continue;
      const gap = ahead(b, o);
      // Two who come together from either side: one of them goes first.
      if (gap > 0 && gap < near && (ahead(o, b) === 0 || o.id < b.id)) speed = Math.min(speed, Math.max(o.speed, AT_LIGHT.behind / 2) * Math.max(least, gap / near));
    }
    return speed;
  }

  /** Takes `b` on to their place, at the `speed` they may at most, and lets them stand there looking over the road. */
  private waitAt(b: Body, wait: Wait, speed: number, dt: number): void {
    const over = this.world.graph.pointAt(wait.over, 0, wait.fromB, 0), dx = wait.x - b.x, dz = wait.z - b.z, gap = Math.hypot(dx, dz);
    // Not whoever still walks past it, whose next step may be on the road: they come back.
    if (gap < AT_LIGHT.there && b.speed < AT_LIGHT.slow) wait.there = true;
    if (wait.there) {
      this.face(b, yawOf(over.dx, over.dz) + AT_LIGHT.askew * (2 * b.seed - 1), AT_LIGHT.turn * dt);
      // Their patience with cars does not run out here.
      b.held = b.aside = 0;
      speed = 0;
    } else {
      wait.going += dt;
      const way = this.wayTo(b, wait, over, gap);
      this.face(b, way, WALK.turn * dt);
      // Slower as they come near, and while they have yet to turn that way. What is beyond the place is not in their way.
      speed = Math.min(this.roundCars(b, speed, dt, Math.min(WALK.car.ahead, gap)), Math.sqrt(2 * WALK.faster * gap) * Math.max(0, Math.cos(way - b.yaw)));
    }
    b.speed = toward(b.speed, speed, WALK.faster * dt, WALK.slower * dt);
    const metres = b.speed * dt;
    b.x += Math.cos(b.yaw) * metres;
    b.z -= Math.sin(b.yaw) * metres;
    b.gone += metres;
    if (wait.there && b.speed === 0) b.waited += dt;
    // Their point on the line goes on as they near the road, as far as the start of the way over it.
    const left = Math.max(1e-3, Math.hypot(over.x - b.x, over.z - b.z));
    let on = -b.s;
    for (let k = 0; this.leg(b, k).edge !== wait.over; k++) on += this.leg(b, k).edge.length;
    b.s += Math.max(0, on - left);
    while (b.s >= b.edge.length) {
      b.s -= b.edge.length;
      this.goOn(b);
    }
  }

  /** Which way `b` goes to their place, `gap` m off, before the way `over` the road: in the bow, straight there, or along the line they came on, the first of these that keeps to where one can walk; and past whoever stands there. */
  private wayTo(b: Body, wait: Wait, over: { dx: number; dz: number }, gap: number): number {
    const dx = wait.x - b.x, dz = wait.z - b.z, bow = AT_LIGHT.bow * gap, inBow = yawOf(dx - over.dx * bow, dz - over.dz * bow);
    if (gap <= AT_LIGHT.straight) return inBow;
    const past = (yaw: number): number => (wait.going < AT_LIGHT.patience ? wayPast(b, yaw, b.yaw, Math.min(gap, AT_LIGHT.look), this.standing) : yaw);
    const clear = (yaw: number): boolean => AT_LIGHT.feel.every((m) => walkable(this.world.graph, b.x + Math.cos(yaw) * m, b.z - Math.sin(yaw) * m));
    let way = 0;
    for (const to of [() => inBow, () => yawOf(dx, dz), () => { const line = this.carrot(b, WALK.carrot); return yawOf(line.x - b.x, line.z - b.z); }]) {
      way = past(to());
      if (clear(way)) break;
    }
    return way;
  }

  /** Lets `b` go over the road from where they stand: in line with their way over it, as far back and to the side as they are. */
  private setOff(b: Body, wait: Wait): void {
    while (b.edge !== wait.over) this.goOn(b);
    const start = this.world.graph.pointAt(b.edge, 0, b.fromB, 0), x = b.x - start.x, z = b.z - start.z;
    b.s = x * start.dx + z * start.dz;
    b.abreast = b.offset - (z * start.dx - x * start.dz);
    b.into = b.wait = null;
    b.waited = 0;
  }
}
