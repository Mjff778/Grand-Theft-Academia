/**
 * How the cars drive (design doc 5.20.7): along the lanes, each following the car ahead, slowing for bends, waiting at a
 * junction until nobody is in its way there, and stopping for people who cross or stand in front of it; round the
 * viewer only, coming and going where nobody sees it. Where a junction has traffic lights (design doc 5.23) they go by
 * them: nobody drives in on red, at amber whoever can still stop does, and a left turn waits in the middle for the oncoming. Plain TypeScript, no three.js: traffic-module.ts draws them.
 *
 * A car's front axle follows its line and the rear one is drawn after it, so that its tail cuts the corner as a real
 * one's does. `s` is where the front axle is along `path`. Yaw is as Object3D.rotation.y turns a model whose nose is at
 * +x: facing (dx, dz) is atan2(−dz, dx).
 */
import type { DriveGraph, DriveLane, DrivePath, DriveTurn, WalkEdge, WalkGraph } from '../nav/api.ts';
import type { Light, Lights } from '../signals/api.ts';
import { closestOnSegment, type XZ } from '../world/api.ts';

/** What a kind of car takes of the road (m): its wheelbase, how far it reaches past the axles, and half its width. */
export interface CarShape { wheelbase: number; front: number; rear: number; half: number }

export interface Car {
  /** A new number each time the car comes back elsewhere. */
  id: number;
  /** Which of the looks the traffic was given. */
  look: number;
  path: DrivePath; s: number;
  /** m/s, m/s². */
  speed: number; accel: number;
  /** The front axle's middle, and the way the body points. */
  x: number; z: number; yaw: number;
  /** How far the front wheels are turned from straight ahead, radians, positive to the left (as `yaw`). */
  steer: number;
  /** Metres driven, for the wheels. */
  travelled: number;
  braking: boolean;
  /** Which way the car shows it will turn: −1 left, 1 right, 0 neither. */
  signal: -1 | 0 | 1;
  /** 0–1: drawn by dithering in, 1 is whole. */
  fade: number;
}

/** Someone on a way people walk, or about to come to it: `s` metres along it as they walk, negative before they reach it. */
export interface OnFoot { edge: WalkEdge; fromB: boolean; s: number; speed: number }
/**
 * Something on the ground that a car must not run into, where it is now. `walks`: it is a person on their way, whom the
 * car has seen coming (OnFoot), so only one right before it matters. `deck`: on a bridge, or under one.
 */
export interface Standing { x: number; z: number; radius: number; walks?: boolean; deck?: boolean }

export interface TrafficWorld {
  drive: DriveGraph; walk: WalkGraph;
  /** The looks' shapes, and how often each comes. */
  looks: readonly { shape: CarShape; weight: number }[];
  /** True where nobody in view would see a car appear. */
  hidden(x: number, z: number): boolean;
  /** Whether one street passes over another there. */
  stacked(x: number, z: number): boolean;
  /** The traffic lights; without them every junction is first come, first served. */
  lights?: Pick<Lights, 'lane'>;
  random(): number; // 0–1, seeded in tests
}

/** Distances in metres, speeds in m/s, accelerations in m/s². */
export const DRIVE = {
  /** Cars come in, out of sight, between these distances of the centre; with no such place, in sight between `far` and `edge`, fading in. */
  spawn: { near: 45, far: 190, edge: 260 },
  /** Past `gone` a car nobody sees is taken away; past `lost` any, fading out. */
  gone: 230, lost: 300,
  /** Farther than this from the centre, turns that lead nearer it are taken first. */
  homeward: 110,
  /** Each driver's share of the fastest the traffic goes on the path. */
  pace: { min: 0.78, max: 0.95 },
  /** Getting away and braking, as a driver in no hurry does; the hardest braking there is. */
  accelerate: 1.9, brake: 2.4, hardest: 8,
  /** Seconds behind the car ahead, and metres left to it at a stand. */
  headway: 1.3, standoff: 2.2,
  /** A driver looks this far ahead: enough to stop gently from the fastest the traffic goes. */
  look: 90,
  /** Braking for a bend (m/s²). */
  ease: 1.6,
  /** What a car keeps from the line of someone crossing: before it, and to each side of the car as they pass. */
  crossing: { before: 2.6, side: 2.1 },
  /** Seconds left between a car clearing a crossing and someone stepping in front of it: at first, and once it has waited `after` seconds. */
  patience: { first: 1.2, last: 0.3, after: 15 },
  /**
   * At amber a driver stops who can do it braking no harder than `amber`, which is what the time it lasts is reckoned from
   * (tools/world-pipeline/signals/plan.ts, RULE.brake); at red who can at `red` at all (m/s²).
   */
  stopping: { amber: 3, red: 6 },
  /**
   * At a junction with lights whoever turns left by more than `bend` (radians) lets the oncoming go first. It waits in the
   * middle, `clear` m from the line of the nearest of them, and drives out when there is a gap, at the latest when they stop.
   */
  left: { bend: -0.6, clear: 2.5 },
  /** Kept clear round a new car. */
  room: 16,
  fade: 1,
  /** Seconds between two tries to find a car without a place one. */
  retry: 0.4,
  tries: 14,
  /** The longest step the sums are done in, seconds. */
  step: 1 / 30,
  /** How fast the front wheels are turned, radians a second. */
  wheel: 1.6,
} as const;

/** A car and what only Traffic needs. */
interface Driver extends Car {
  shape: CarShape; length: number;
  rearX: number; rearZ: number;
  pace: number;
  /** The paths after `path`, and the one before it. */
  route: DrivePath[]; before: DrivePath | null;
  /** The turn it has been given way for; `holding`: only as far as the middle, where it waits for the oncoming. */
  granted: DriveTurn | null; holding: boolean;
  /** Not on the road: seconds until it looks for a place again. */
  parked: boolean; wait: number;
  leaving: boolean;
  /** Stopping for someone: held a little longer than it was decided, so that it does not change its mind each step. */
  yielding: boolean;
  /** Seconds it has stood waiting. */
  waited: number;
}

/** A stretch of a path some car's body is on. */
interface Taken { car: Driver; rear: number; front: number }

interface Queue { waiting: { car: Driver; turn: DriveTurn }[]; inside: Map<Driver, DriveTurn> }

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const isTurn = (path: DrivePath | undefined): path is DriveTurn => (path as DriveTurn | undefined)?.kind === 'turn';
/** Metres from its bumper to the end of the path it is on. */
const toLine = (car: Driver): number => car.path.length - car.s - car.shape.front;

/** Seconds to cover `metres` from `speed`, getting up to `top`. */
function secondsFor(metres: number, speed: number, top: number): number {
  if (metres <= 0) return 0;
  const a = DRIVE.accelerate * 0.8, run = Math.max(0, (top * top - speed * speed) / (2 * a));
  if (metres <= run) return (Math.sqrt(speed * speed + 2 * a * metres) - speed) / a;
  return Math.max(0, top - speed) / a + (metres - run) / Math.max(top, 0.1);
}

export class Traffic {
  readonly list: readonly Car[];
  private readonly cars: Driver[] = [];
  private readonly world: TrafficWorld;
  private readonly queues = new Map<number, Queue>();
  /** How far into the junction each left turn may roll while it waits for the oncoming, metres. */
  private readonly middles = new Map<DriveTurn, number>();
  private taken = new Map<DrivePath, Taken[]>();
  private afoot = new Map<number, OnFoot[]>();
  private standing: readonly Standing[] = [];
  private centre: XZ = [0, 0];
  private wanted = 0;
  private nextId = 1;

  constructor(world: TrafficWorld) {
    this.world = world;
    this.list = this.cars;
  }

  /** How many cars are on the road. */
  get driving(): number {
    return this.cars.filter((c) => !c.parked).length;
  }

  /** Whether the car is on the road: one that is not has no place to be drawn at. */
  onRoad(car: Car): boolean {
    return !(car as Driver).parked;
  }

  /** The car whose body comes within `margin` metres of the point, null for none. */
  carAt(x: number, z: number, margin: number): Car | null {
    for (const car of this.cars) {
      if (car.parked) continue;
      const dx = x - car.x, dz = z - car.z;
      if (dx * dx + dz * dz > 64) continue;
      const cos = Math.cos(car.yaw), sin = Math.sin(car.yaw), along = dx * cos - dz * sin, across = dx * sin + dz * cos;
      const { front, half } = car.shape;
      if (along < front + margin && along > front - car.length - margin && Math.abs(across) < half + margin) return car;
    }
    return null;
  }

  /** How many cars there should be; those over it leave once out of sight. With `at`, the new ones are put round it at once, in sight or not, clear of whoever is about (as for `step`). */
  setCount(count: number, at?: XZ, afoot: readonly OnFoot[] = [], standing: readonly Standing[] = []): void {
    this.wanted = count;
    while (this.cars.length < count) {
      const shape = this.world.looks[0]!.shape;
      this.cars.push({
        id: 0, look: 0, path: this.world.drive.lanes[0]!, s: 0, speed: 0, accel: 0, x: 0, z: 0, yaw: 0, steer: 0, travelled: 0, braking: false, signal: 0, fade: 0,
        shape, length: 0, rearX: 0, rearZ: 0, pace: 1, route: [], before: null, granted: null, holding: false, parked: true, wait: 0, leaving: false, yielding: false, waited: 0,
      });
    }
    if (!at) return;
    this.notice(at, afoot, standing);
    for (const car of this.cars) if (car.parked && this.driving < count && this.place(car, 12, DRIVE.spawn.far, false)) car.fade = 1;
  }

  /** Moves every car `dt` seconds. `afoot`: the people on the walk graph; `standing`: whoever is in the way, where they are now. */
  step(dt: number, centre: XZ, afoot: readonly OnFoot[], standing: readonly Standing[]): void {
    this.notice(centre, afoot, standing);
    const n = Math.max(1, Math.ceil(dt / DRIVE.step - 1e-9));
    for (let k = 0; k < n; k++) this.drive(dt / n);
    this.comeAndGo(dt);
  }

  /** Notes where the middle of it all is and who is about on foot. */
  private notice(centre: XZ, afoot: readonly OnFoot[], standing: readonly Standing[]): void {
    this.centre = [centre[0], centre[1]];
    this.standing = standing;
    this.afoot = new Map();
    for (const p of afoot) {
      const list = this.afoot.get(p.edge.id);
      if (list) list.push(p);
      else this.afoot.set(p.edge.id, [p]);
    }
  }

  private drive(dt: number): void {
    this.occupy();
    this.giveWay();
    const driving = this.cars.filter((c) => !c.parked);
    for (const car of driving) car.accel = this.decide(car, dt);
    for (const car of driving) this.move(car, dt);
  }

  /** Notes which stretches of which paths the cars' bodies are on. */
  private occupy(): void {
    this.taken = new Map();
    const note = (path: DrivePath, car: Driver, rear: number, front: number): void => {
      const list = this.taken.get(path);
      if (list) list.push({ car, rear, front });
      else this.taken.set(path, [{ car, rear, front }]);
    };
    for (const car of this.cars) {
      if (car.parked) continue;
      const front = car.s + car.shape.front, rear = front - car.length;
      note(car.path, car, rear, front);
      if (rear < 0 && car.before) note(car.before, car, car.before.length + rear, car.before.length + front);
      const next = car.route[0];
      if (front > car.path.length && next) note(next, car, rear - car.path.length, front - car.path.length);
    }
  }

  private queueOf(junction: number): Queue {
    let queue = this.queues.get(junction);
    if (!queue) this.queues.set(junction, queue = { waiting: [], inside: new Map() });
    return queue;
  }

  /**
   * Who may enter each junction: in the order they came to it, whoever gets in nobody's way there (not those inside, nor
   * those who came first and still wait) and has room to leave it again. Where it has lights, only on green, left turns
   * after the others and as far as the middle if they have to wait; and whoever has been let in and can still stop when it
   * changes has to come again.
   */
  private giveWay(): void {
    for (const car of this.cars) {
      if (car.parked || car.granted) continue;
      const turn = car.route[0];
      if (!isTurn(turn) || isTurn(car.path)) continue;
      const left = toLine(car);
      if (left > (car.speed * car.speed) / (2 * DRIVE.brake) + car.speed * 0.8 + 6) continue;
      const { waiting } = this.queueOf(turn.junction);
      if (!waiting.some((w) => w.car === car)) waiting.push({ car, turn });
    }
    for (const { waiting, inside } of this.queues.values()) {
      for (const [car, turn] of inside) {
        // Out once its tail has left the turn.
        if (car.parked || (car.path !== turn && car.route[0] !== turn && car.s + car.shape.front - car.length > 0.2)) {
          inside.delete(car);
          if (car.granted === turn) {
            car.granted = null;
            car.holding = false;
          }
        } else if (car.path === turn.from && this.mustStop(car, turn)) {
          inside.delete(car);
          car.granted = null;
          car.holding = false;
          waiting.push({ car, turn });
        }
      }
      const { drive } = this.world, first: DriveTurn[] = [];
      /**
       * Whether somebody is in the way of a car that goes right through, only as far as the `middle`, or `out` from there. Who
       * waits in the middle stands clear of the ways of all who have green with them.
       */
      const blocked = (car: Driver, turn: DriveTurn, goes: 'through' | 'middle' | 'out'): boolean => {
        for (const [other, way] of inside) {
          if (other === car) continue;
          // One at a time in the middle.
          if (goes === 'middle' && other.holding && way.from === turn.from) return true;
          if (!drive.clash(turn, way) || (goes === 'out' && other.holding)) continue;
          if (way.from !== turn.from && (other.holding || goes === 'middle') && this.lightFor(way) === 'green') continue;
          return true;
        }
        // Those who come across at the change let it out first.
        if (goes === 'out' && this.lightFor(turn) !== 'green') return false;
        return goes !== 'middle' && first.some((way) => (goes === 'through' || way.from !== turn.from) && drive.clash(turn, way));
      };
      const left = (turn: DriveTurn): boolean => turn.bend < DRIVE.left.bend && this.lightFor(turn) !== null;
      const letIn = (lefts: boolean): void => {
        for (let k = 0; k < waiting.length; k++) {
          const { car, turn } = waiting[k]!;
          if (left(turn) !== lefts) continue;
          if (car.parked || car.route[0] !== turn) {
            waiting.splice(k--, 1);
            continue;
          }
          const light = this.lightFor(turn);
          if (light !== null && light !== 'green') continue;
          // Behind another that has not been let in, it could not get there; nor does it hold up those who can.
          if ((this.taken.get(car.path) ?? []).some((t) => t.car !== car && !t.car.granted && t.car.path === car.path && t.car.s > car.s)) continue;
          if (!this.roomAfter(car, turn)) continue;
          const out = this.wayOut(car, turn), free = out && !blocked(car, turn, 'through');
          if (!free && (!lefts || blocked(car, turn, 'middle'))) {
            // Whoever is behind one that waits in the middle cannot come before it does.
            if (out && ![...inside].some(([o, way]) => o.holding && way.from === turn.from)) first.push(turn);
            continue;
          }
          inside.set(car, turn);
          car.granted = turn;
          car.holding = !free;
          waiting.splice(k--, 1);
        }
      };
      letIn(false);
      // Those in the middle before those who have yet to come to it.
      for (const [car, turn] of inside) if (car.holding && this.roomAfter(car, turn) && this.wayOut(car, turn) && !blocked(car, turn, 'out')) car.holding = false;
      letIn(true);
    }
  }

  /** What the driver sees at the end of the lane before the turn; null where there are no lights. */
  private lightFor(turn: DriveTurn): Light | null {
    return this.world.lights?.lane(turn.from.id) ?? null;
  }

  /** Whether a car that has been let in, but is not over the line yet, has to stop at it after all. */
  private mustStop(car: Driver, turn: DriveTurn): boolean {
    const light = this.lightFor(turn), left = toLine(car);
    return light !== null && light !== 'green' && left > 0 && left > (car.speed * car.speed) / (2 * DRIVE.stopping[light]);
  }

  /** Metres into the junction a left turn may roll without getting in the way of anybody who has green with it. Asked for while it has. */
  private middleOf(turn: DriveTurn): number {
    let middle = this.middles.get(turn);
    if (middle === undefined) {
      const { drive } = this.world;
      const others = drive.turns.filter((o) => o.from !== turn.from && drive.clash(o, turn) && this.lightFor(o) === 'green');
      const near = (x: number, z: number): boolean => others.some((o) => o.line.some((q, k) => k > 0 && closestOnSegment([x, z], o.line[k - 1]!, q).distance < DRIVE.left.clear));
      middle = 0;
      for (let s = 0; s <= turn.length; s += 0.25) {
        const p = drive.pointAt(turn, s);
        if (near(p.x, p.z)) break;
        middle = s;
      }
      this.middles.set(turn, middle);
    }
    return middle;
  }

  /** Whether the lane after the turn has room for the car, behind those who stand or stop there and all who come to it before the car; or will have: whoever is in the way is moving off. */
  private roomAfter(car: Driver, turn: DriveTurn): boolean {
    const takes = (c: Driver): number => c.length + DRIVE.standoff, there = (this.taken.get(turn.to) ?? []).filter((t) => t.car !== car);
    let coming = 0;
    for (const [other, way] of this.queueOf(turn.junction).inside) if (other !== car && way.to === turn.to && !there.some((t) => t.car === other)) coming += takes(other);
    for (const t of there) {
      const { speed, accel } = t.car;
      if (speed >= 2.5 && accel > -0.5) continue;
      const before = there.reduce((sum, o) => (o !== t && o.rear < t.rear ? sum + takes(o.car) : sum), coming);
      if (t.rear + (speed * speed) / (2 * DRIVE.brake) - before < takes(car) + 0.5) return false;
    }
    // Somebody before it on the same way through has to be moving off.
    const own = car.path === turn ? car.s + car.shape.front : -Infinity;
    for (const [other, way] of this.queueOf(turn.junction).inside) if (other !== car && way === turn) return (this.taken.get(turn) ?? []).every((t) => t.car === car || t.front <= own || t.car.speed > 2.5);
    return true;
  }

  /** Whether nobody is about to cross where the car would leave the junction, so that it does not stop in the middle; after a long wait it goes as far as it can. */
  private wayOut(car: Driver, turn: DriveTurn): boolean {
    if (car.waited > DRIVE.patience.after) return true;
    const lead = toLine(car);
    return !this.world.drive.crossings(turn, this.world.walk, this.world.stacked).some((c) => c.s > car.length
      && (this.afoot.get(c.edge.id) ?? []).some((p) => this.inTheWay(car, p, p.fromB ? c.edge.length - c.u : c.u, lead + c.s, 7)));
  }

  /** The acceleration behind something `gap` metres ahead going `ahead` m/s, wanting to go `top` (the intelligent driver model). */
  private behind(speed: number, top: number, gap: number, ahead: number): number {
    const { accelerate, brake, headway, standoff } = DRIVE;
    const wish = standoff + Math.max(0, speed * headway + (speed * (speed - ahead)) / (2 * Math.sqrt(accelerate * brake)));
    return accelerate * (1 - (speed / top) ** 4 - (wish / Math.max(gap, 0.05)) ** 2);
  }

  private decide(car: Driver, dt: number): number {
    const { drive } = this.world, bumper = car.s + car.shape.front;
    this.extend(car);
    // How fast the road ahead may be taken.
    let top = Infinity;
    for (let ahead = 0, offset = -car.s, k = -1; ahead < DRIVE.look; ahead += 3) {
      let path = k < 0 ? car.path : car.route[k]!;
      while (ahead - offset > path.length && k + 1 < car.route.length) {
        offset += path.length;
        path = car.route[++k]!;
      }
      const there = Math.min(drive.speedAt(path, ahead - offset), path.limit * car.pace);
      top = Math.min(top, Math.sqrt(there * there + 2 * DRIVE.ease * ahead));
    }
    let accel = this.behind(car.speed, top, Infinity, 0), yielding = false;
    const stopIn = (metres: number): void => {
      accel = Math.min(accel, metres <= 0.05 ? -DRIVE.hardest : this.behind(car.speed, top, metres + DRIVE.standoff - 0.1, 0));
    };
    const farthest = (car.speed * car.speed) / (2 * DRIVE.brake) + 22;
    for (let k = -1, offset = -car.s; k < car.route.length && offset - car.shape.front < DRIVE.look; k++) {
      const path = k < 0 ? car.path : car.route[k]!;
      // From the bumper to the start of this path; what lies on it is `lead` + its s away.
      const lead = offset - car.shape.front;
      offset += path.length;
      // At a junction it has not been let into, the stop line ends the road.
      if (isTurn(path) && path !== car.path && car.granted !== path) {
        stopIn(lead);
        break;
      }
      const waits = car.holding && path === car.granted;
      if (waits) stopIn(lead + this.middleOf(path as DriveTurn));
      for (const t of this.taken.get(path) ?? []) {
        if (t.car === car || lead + t.front <= 0) continue;
        // Beside it on the same path (it has just come in from another way): whoever is ahead by the nose goes first.
        if (path === car.path && t.front <= bumper) continue;
        accel = Math.min(accel, this.behind(car.speed, top, lead + t.rear, t.car.speed));
      }
      if (waits) break;
      if (lead > farthest) continue;
      for (const c of drive.crossings(path, this.world.walk, this.world.stacked)) {
        const away = lead + c.s;
        if (away < 0.4 || away > farthest) continue;
        const people = this.afoot.get(c.edge.id);
        if (!people || !people.some((p) => this.inTheWay(car, p, p.fromB ? c.edge.length - c.u : c.u, away, top))) continue;
        yielding = true;
        stopIn(Math.max(away - DRIVE.crossing.before, Math.min(away - 0.6, 0.1)));
        break;
      }
    }
    const room = this.roomAhead(car);
    if (room !== null) stopIn(room);
    car.yielding = yielding;
    accel = Math.max(-DRIVE.hardest, Math.min(DRIVE.accelerate, accel));
    // Nobody stamps on the pedals: but for an emergency the pull changes by so much a second.
    const jerk = 6 * dt;
    return accel < -4 ? accel : Math.max(car.accel - jerk * 2, Math.min(car.accel + jerk, accel));
  }

  /**
   * Whether the car has to wait for someone whose way crosses its own `away` metres ahead of its bumper: they would be
   * there when it is. One it can no longer stop for without slamming on the brakes it passes, if they are not there yet.
   */
  private inTheWay(car: Driver, p: OnFoot, at: number, away: number, top: number): boolean {
    const { side } = DRIVE.crossing, left = at - p.s;
    if (left < -side) return false;
    const pace = Math.max(p.speed, 0.4), comes = (left - side) / pace, goes = (left + side) / pace;
    const { first, last, after } = DRIVE.patience, speed = car.speed;
    const patience = first + (last - first) * Math.min(1, car.waited / after) + (car.yielding && car.waited < after ? 0.5 : 0);
    const clears = secondsFor(away + car.length + 0.5, speed, Math.max(3, Math.min(top, 9)));
    if (comes > clears + patience) return false;
    // By the time it gets there they have gone by.
    if (goes + 0.8 < secondsFor(away, speed, Math.max(speed, 3))) return false;
    const needed = (speed * speed) / (2 * Math.max(away - 0.8, 0.1));
    return needed < 5 || comes <= 0.3;
  }

  /** Metres the car may still go before the nearest thing in its way within 25 m, null for none there; 0 with someone against its side. */
  private roomAhead(car: Driver): number | null {
    let nearest: number | null = null;
    const { front, half } = car.shape, cos = Math.cos(car.yaw), sin = Math.sin(car.yaw);
    for (const b of this.standing) {
      const dx = b.x - car.x, dz = b.z - car.z;
      // Of someone on their way, what is nearer than the car could stop from without a jolt.
      const reach = b.walks ? 1.5 + (car.speed * car.speed) / 8 : 25;
      if (dx * dx + dz * dz > (reach + 5) ** 2) continue;
      if (b.deck !== undefined && b.deck !== car.path.deck && this.world.stacked(b.x, b.z)) continue;
      const along = dx * cos - dz * sin;
      if (along <= front && along > front - car.length && Math.abs(dx * sin + dz * cos) < half + b.radius) return 0;
      const clear = half + b.radius + (b.walks ? 0.1 : 0.35);
      for (let ahead = front, offset = -car.s, k = -1; ahead < front + reach; ahead += 0.8) {
        let path = k < 0 ? car.path : car.route[k]!;
        while (ahead - offset > path.length && k + 1 < car.route.length) {
          offset += path.length;
          path = car.route[++k]!;
        }
        const p = this.world.drive.pointAt(path, ahead - offset);
        if (Math.hypot(p.x - b.x, p.z - b.z) > clear) continue;
        const room = ahead - front - (b.walks ? 0.4 : DRIVE.standoff);
        if (nearest === null || room < nearest) nearest = room;
        break;
      }
    }
    return nearest;
  }

  private move(car: Driver, dt: number): void {
    const before = car.speed;
    car.speed = Math.max(0, car.speed + car.accel * dt);
    if (car.speed < 0.03 && car.accel <= 0) car.speed = 0;
    // Nobody grows impatient at a red light; but whoever did not get away at the last green has not forgotten it.
    const next = car.route[0], light = isTurn(next) && !isTurn(car.path) ? this.lightFor(next) : null;
    if (light === null || light === 'green') car.waited = car.speed < 0.3 ? car.waited + dt : Math.max(0, car.waited - 4 * dt);
    const metres = ((before + car.speed) / 2) * dt;
    car.braking = car.accel < -0.5 || (car.speed < 0.15 && car.accel < 0.2);
    car.s += metres;
    car.travelled += metres;
    while (car.s > car.path.length && car.route.length > 0) {
      car.s -= car.path.length;
      car.before = car.path;
      car.path = car.route.shift()!;
    }
    const p = this.world.drive.pointAt(car.path, car.s);
    car.x = p.x;
    car.z = p.z;
    // The rear axle is drawn after the front one.
    const dx = p.x - car.rearX, dz = p.z - car.rearZ, d = Math.hypot(dx, dz) || 1, { wheelbase } = car.shape;
    car.rearX = p.x - (dx / d) * wheelbase;
    car.rearZ = p.z - (dz / d) * wheelbase;
    car.yaw = Math.atan2(-dz, dx);
    const turned = wrap(Math.atan2(-p.dz, p.dx) - car.yaw), most = DRIVE.wheel * dt;
    car.steer += Math.max(-most, Math.min(most, Math.max(-0.65, Math.min(0.65, turned)) - car.steer));
    this.extend(car);
    const turn = isTurn(car.path) ? car.path : isTurn(car.route[0]) && car.path.length - car.s < 32 ? car.route[0] : null;
    car.signal = turn && Math.abs(turn.bend) > 0.6 ? (turn.bend > 0 ? 1 : -1) : 0;
  }

  /** Chooses the route on until it is as long as a driver looks ahead. */
  private extend(car: Driver): void {
    let left = car.path.length - car.s + car.route.reduce((sum, p) => sum + p.length, 0);
    while (left < DRIVE.look + 10) {
      const last = car.route.at(-1) ?? car.path, next = isTurn(last) ? last.to : this.turnAfter(last as DriveLane);
      car.route.push(next);
      left += next.length;
    }
  }

  /** Straight on more often than not; far out, toward the centre. */
  private turnAfter(lane: DriveLane): DriveTurn {
    const all = this.world.drive.turnsFrom(lane), [cx, cz] = this.centre;
    const away = (p: XZ): number => Math.hypot(p[0] - cx, p[1] - cz), here = away(lane.line.at(-1)!);
    let choice = all;
    if (here > DRIVE.homeward) {
      const nearer = all.filter((t) => away(t.to.line.at(-1)!) < here);
      if (nearer.length > 0) choice = nearer;
    }
    const weights = choice.map((t) => (Math.abs(t.bend) < 0.6 ? 2.2 : 1));
    return choice[this.pick(weights)]!;
  }

  private pick(weights: readonly number[]): number {
    let at = this.world.random() * weights.reduce((a, b) => a + b, 0);
    for (let k = 0; k < weights.length; k++) {
      at -= weights[k]!;
      if (at < 0) return k;
    }
    return weights.length - 1;
  }

  private comeAndGo(dt: number): void {
    const [cx, cz] = this.centre;
    let over = this.driving - this.wanted;
    for (const car of this.cars) {
      if (!car.parked) {
        const away = Math.hypot(car.x - cx, car.z - cz);
        if ((away > DRIVE.gone || over > 0) && this.world.hidden(car.x, car.z)) {
          this.park(car);
          over--;
          continue;
        }
        car.leaving = away > DRIVE.lost;
        car.fade = car.leaving ? car.fade - dt / DRIVE.fade : Math.min(1, car.fade + dt / DRIVE.fade);
        if (car.fade <= 0) this.park(car);
        continue;
      }
      car.wait -= dt;
      if (car.wait > 0 || this.driving >= this.wanted) continue;
      car.wait = DRIVE.retry;
      if (this.place(car, DRIVE.spawn.near, DRIVE.spawn.far, true)) car.fade = 1;
      else if (this.place(car, DRIVE.spawn.far, DRIVE.spawn.edge, false)) car.fade = 0.01;
      // One a step: looking for a place asks a good many questions.
      break;
    }
  }

  private park(car: Driver): void {
    car.parked = true;
    car.wait = 0;
    car.fade = 0;
    car.granted = null;
    car.holding = false;
    for (const queue of this.queues.values()) {
      queue.inside.delete(car);
      queue.waiting = queue.waiting.filter((w) => w.car !== car);
    }
  }

  /** Puts the car on a lane between `near` and `far` metres of the centre, clear of the others; only where nobody sees it when `unseen`. */
  private place(car: Driver, near: number, far: number, unseen: boolean): boolean {
    const { drive, random, looks } = this.world, [cx, cz] = this.centre;
    const look = this.pick(looks.map((l) => l.weight)), { shape } = looks[look]!, length = shape.front + shape.wheelbase + shape.rear;
    const lanes = drive.lanesNear(cx, cz, far).filter((l) => l.length > length + 20);
    if (lanes.length === 0) return false;
    const weights = lanes.map((l) => l.length);
    for (let k = 0, asked = 0; k < 60 && asked < DRIVE.tries; k++) {
      const lane = lanes[this.pick(weights)]!, s = length + random() * (lane.length - length - 14);
      const p = drive.pointAt(lane, s), away = Math.hypot(p.x - cx, p.z - cz);
      if (away < near || away > far) continue;
      if (this.cars.some((c) => c !== car && !c.parked && Math.hypot(c.x - p.x, c.z - p.z) < DRIVE.room + c.speed)) continue;
      if (this.standing.some((b) => Math.hypot(b.x - p.x, b.z - p.z) < 8)) continue;
      const others = this.cars.filter((c) => c !== car && !c.parked && c.path === lane);
      // Not before one that has been let into the junction ahead: it would wait for the new one, and the new one for it to be through.
      if (others.some((c) => c.s < s && c.granted)) continue;
      if (unseen) {
        asked++;
        if (!this.world.hidden(p.x, p.z)) continue;
      }
      // Not where it would have to stamp on the brakes at once for someone in the lane or crossing it.
      if (this.standing.length > 0 && Array.from({ length: 13 }, (_, i) => drive.pointAt(lane, Math.min(lane.length, s + i * 2))).some((q) => this.standing.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 2.5))) continue;
      if (drive.crossings(lane, this.world.walk, this.world.stacked).some((c) => c.s > s - length && c.s < s + 25 && this.afoot.has(c.edge.id))) continue;
      const rear = drive.pointAt(lane, s - shape.wheelbase);
      const pace = DRIVE.pace.min + (DRIVE.pace.max - DRIVE.pace.min) * random();
      Object.assign(car, {
        id: this.nextId++, look, shape, length, path: lane, s, x: p.x, z: p.z, rearX: rear.x, rearZ: rear.z, yaw: Math.atan2(rear.z - p.z, p.x - rear.x), steer: 0,
        pace, speed: 0, accel: 0, travelled: 0, braking: false, signal: 0, route: [], before: null, granted: null, holding: false, parked: false, leaving: false, yielding: false, waited: 0,
      });
      this.extend(car);
      // Already driving, as fast as it could still stop from before the end of the lane, or behind whoever is before it there.
      const stopsIn = (metres: number, ahead: number): number => Math.sqrt(ahead * ahead + 2 * DRIVE.ease * Math.max(0, metres));
      car.speed = Math.min(lane.limit * pace, drive.speedAt(lane, s), stopsIn(toLine(car), 0),
        ...others.filter((c) => c.s > s).map((c) => stopsIn(c.s + c.shape.front - c.length - s - shape.front - DRIVE.standoff, c.speed)));
      return true;
    }
    return false;
  }
}
