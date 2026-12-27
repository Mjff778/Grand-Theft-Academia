/**
 * The only file that speaks to Rapier (design doc 5.22): it puts up the solids round a place, follows what moves there
 * and answers what is in the way. It takes the engine as it was loaded, so tests run it in Node.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import { distanceToArea, SOLID_KINDS, type Mover, type Solid, type SolidChunk, type SolidKind, type SolidRegistry } from '../world/api.ts';
import type { Body, BodyShape, RayHit, Vec, Walker } from './api.ts';
import { planChunks, SETTLED_RANGE } from './streaming.ts';

export type Rapier = typeof RAPIER;

/** Free fall, m/s²; the player falls by its own rule (src/character/). */
const GRAVITY = 9.81;
/** What moves is followed when it is this near (m). */
const MOVER_RANGE = 30;
/** Triangles put up in one step at most (but always one chunk): half a millisecond or so. Boxes and posts count as a few. */
const STEP_TRIANGLES = 8000;
const PLAIN_COST = 30;

/** The walker keeps this far (m) from what it touches, climbs steps this high (in the air with room this deep behind their edge) and is kept on the ground over drops this high. */
const WALKER = { offset: 0.02, step: 0.35, room: 0.12, snap: 0.35, slope: (50 * Math.PI) / 180 };

/**
 * On the ground a step is taken by hand. Rapier's own step up (0.21) gives only a third of the way asked for wherever the
 * round foot rolls over an edge; a wall at the side holds it below the step for seconds; before a ledge too shallow to
 * stand on it hops up and down, and at a run it gets onto what is higher than a step. So that one is for the air alone, and
 * where Rapier's answer without it gives less than `short` of the way, they are taken up, along and down again, if that
 * leads `better` of the way farther and upward.
 */
const STEP = {
  short: 0.95, better: 0.01, rise: 0.001,
  /** This far behind the edge (m) and this far before it lies a floor, neither more than a step lower: behind it too, for what is thin is stepped over. */
  beside: 0.03,
  /** A body this thin (its radius, m) finds this much room behind the edge. With less it is a ledge along a wall, and they would slide off it again and again. */
  thin: 0.1, room: 0.27,
  /** They keep this far (m) off the wall they go along, or the next cast ends at it where it begins, and takes it for the floor. */
  clear: 5e-4,
};

/**
 * The controller does not move a walker that is inside something, not even out of it. So what has run into the walker (a
 * car, someone who walks on) does not stop it, and pushes it out by this much a step at most (m).
 */
const PUSH = 0.2;

/** Each kind is one of Rapier's 16 groups; the walker and the loose bodies have their own. */
const GROUP = { ...Object.fromEntries(SOLID_KINDS.map((k, i) => [k, 1 << i])) as Record<SolidKind, number>, body: 1 << 14, walker: 1 << 15 };
const ALL = 0xffff;
/** Rapier's interaction groups: what it is, then what it meets. */
const groups = (is: number, meets: number): number => ((is << 16) | meets) >>> 0;
const SEEN = ALL & ~GROUP.boundary & ~GROUP.walker;
const query = (kinds: readonly SolidKind[] | undefined): number => groups(ALL, kinds ? kinds.reduce((bits, k) => bits | GROUP[k], 0) : SEEN);
const kindOf = (collider: RAPIER.Collider): RayHit['kind'] => {
  const is = collider.collisionGroups() >>> 16;
  return SOLID_KINDS.find((k) => GROUP[k] === is) ?? 'body';
};

/** What the walker meets: all but itself. */
const MET = groups(GROUP.walker, ALL & ~GROUP.walker);

const STILL = { x: 0, y: 0, z: 0, w: 1 };
const UP: Vec = { x: 0, y: 1, z: 0 }, DOWN: Vec = { x: 0, y: -1, z: 0 };
/** A turn about y, as a vehicle's yaw, after its nose is lifted by `pitch`. */
const turned = (yaw: number, pitch = 0): { x: number; y: number; z: number; w: number } => {
  const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
  return { x: sy * sp, y: sy * cp, z: cy * sp, w: cy * cp };
};

/**
 * Something that moves: a collider that is put where it is each step, with no body of its own. Beside a kinematic body
 * Rapier's character controller (0.21) holds the walker fast, whichever way it wants to go.
 */
interface Followed { collider: RAPIER.Collider; shape: Mover['shape']; /** As a circle on the ground. */ reach: number; x: number; z: number; lift: number; seen: number }

export interface PhysicsCounts {
  /** Chunks of solids there are, put up, and on their way. */
  chunks: number; held: number; coming: number;
  colliders: number; movers: number;
  /** Milliseconds a fixed step takes, lately. */
  stepMs: number;
}

export class CollisionWorld {
  private readonly R: Rapier;
  private readonly world: RAPIER.World;
  private readonly solids: SolidRegistry;
  private readonly held = new Map<string, RAPIER.Collider[]>();
  /** Chunks asked for and not here yet, and those here and not put up yet. */
  private readonly coming = new Set<string>();
  private readonly arrived: { chunk: SolidChunk; solids: readonly Solid[] }[] = [];
  private readonly movers = new Map<string, Followed>();
  private planned = { revision: -1, x: Infinity, z: Infinity };
  private steps = 0;
  private stepMs = 0;

  constructor(rapier: Rapier, solids: SolidRegistry) {
    this.R = rapier;
    this.solids = solids;
    this.world = new rapier.World({ x: 0, y: -GRAVITY, z: 0 });
  }

  /** One fixed step of `dt` seconds, with things solid round `place`. */
  step(dt: number, place: { x: number; z: number } | null): void {
    const start = performance.now();
    if (place) {
      this.stream(place.x, place.z);
      this.follow(place.x, place.z);
    }
    this.world.timestep = dt;
    this.world.step();
    this.stepMs += (performance.now() - start - this.stepMs) * 0.05;
  }

  /** Whether every chunk within SETTLED_RANGE of the point is up. */
  settled(x: number, z: number): boolean {
    for (const chunk of this.solids.chunks.values()) {
      if (!this.held.has(chunk.id) && distanceToArea(chunk.area, x, z) <= SETTLED_RANGE) return false;
    }
    return true;
  }

  counts(): PhysicsCounts {
    return { chunks: this.solids.chunks.size, held: this.held.size, coming: this.coming.size, colliders: this.world.colliders.len(), movers: this.movers.size, stepMs: this.stepMs };
  }

  castRay(from: Readonly<Vec>, direction: Readonly<Vec>, reach: number, kinds?: readonly SolidKind[]): RayHit | null {
    const hit = this.world.castRayAndGetNormal(new this.R.Ray(from, direction), reach, true, undefined, query(kinds));
    return hit && { distance: hit.timeOfImpact, kind: kindOf(hit.collider), normal: hit.normal };
  }

  castBall(from: Readonly<Vec>, direction: Readonly<Vec>, reach: number, radius: number, kinds?: readonly SolidKind[]): number {
    const hit = this.world.castShape(from, STILL, direction, new this.R.Ball(radius), 0, reach, true, undefined, query(kinds));
    return hit ? hit.time_of_impact : reach;
  }

  createWalker({ radius, height }: { radius: number; height: number }): Walker {
    const { R, world, movers } = this, up = height / 2 + WALKER.offset;
    const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());
    const collider = world.createCollider(R.ColliderDesc.capsule(height / 2 - radius, radius).setCollisionGroups(groups(GROUP.walker, ALL)), body);
    const controller = world.createCharacterController(WALKER.offset);
    controller.enableSnapToGround(WALKER.snap);
    controller.setMaxSlopeClimbAngle(WALKER.slope);
    controller.setMinSlopeSlideAngle(WALKER.slope);
    const feet: Vec = { x: 0, y: 0, z: 0 };
    const middle = (): Vec => ({ x: feet.x, y: feet.y + up, z: feet.z });

    /** The way out of what has run into it, along the ground, and the colliders that have. */
    const wayOut = (): { x: number; z: number; inside: Set<number> } => {
      const at = middle(), out = { x: 0, z: 0, inside: new Set<number>() };
      for (const m of movers.values()) {
        const dx = at.x - m.x, dz = at.z - m.z;
        if (Math.hypot(dx, dz) > m.reach + radius) continue;
        const contact = m.collider.contactShape(collider.shape, at, STILL, 0);
        if (!contact || contact.distance >= 0) continue;
        let { x: nx, z: nz } = contact.normal1;
        // So deep that up is the shortest way out: away from its middle instead.
        if (Math.hypot(nx, nz) < 0.5) [nx, nz] = dx === 0 && dz === 0 ? [1, 0] : [dx, dz];
        const by = Math.min(WALKER.offset - contact.distance, PUSH) / Math.hypot(nx, nz);
        out.x += nx * by;
        out.z += nz * by;
        out.inside.add(m.collider.handle);
      }
      return out;
    };

    const thin = new R.Capsule(height / 2 - radius, STEP.thin);
    /** Whether they stood on something after the last move: in the air nobody is raised by hand, but by Rapier, as they jump at something. */
    let stood = false;
    const aloft = (): void => {
      stood = false;
      controller.enableAutostep(WALKER.step, WALKER.room, false);
    };
    aloft();
    /** Passes over what they are inside of. */
    let free: ((c: RAPIER.Collider) => boolean) | undefined;
    const cast = (at: Vec, way: Vec, reach: number, shape: RAPIER.Shape = collider.shape, gap = WALKER.offset) => world.castShape(at, STILL, way, shape, gap, reach, false, undefined, MET, undefined, undefined, free);
    /** Something to stand on under a point, at most `reach` metres down: how high it lies, and how level (1: quite). */
    const floorUnder = (x: number, y: number, z: number, reach: number): { y: number; level: number } | null => {
      const hit = world.castRayAndGetNormal(new R.Ray({ x, y, z }, DOWN), reach, true, undefined, MET, undefined, undefined, free);
      return hit && hit.timeOfImpact > 0 && hit.normal.y > Math.cos(WALKER.slope) ? { y: y - hit.timeOfImpact, level: hit.normal.y } : null;
    };

    /** Takes `at` level by (wx, wz), and along the walls it meets as long as they lead that way. */
    const slide = (at: Vec, wx: number, wz: number): void => {
      for (let x = wx, z = wz, k = 0; k < 4 && x * wx + z * wz > 0; k++) {
        const far = Math.hypot(x, z), hit = cast(at, { x: x / far, y: 0, z: z / far }, far), share = hit ? hit.time_of_impact / far : 1;
        at.x += x * share;
        at.z += z * share;
        const flat = hit ? Math.hypot(hit.normal1.x, hit.normal1.z) : 0;
        if (!hit || flat < 0.001) return;
        const nx = hit.normal1.x / flat, nz = hit.normal1.z / flat, into = (x * nx + z * nz) * (1 - share) - STEP.clear;
        x = x * (1 - share) - into * nx;
        z = z * (1 - share) - into * nz;
      }
    };

    /**
     * Whether an edge that lies the way (ix, iz) from `at` is that of a step: no higher than one, and with room behind it.
     * The foot leans on it by `lean` (1: stands on top); on a slope it leans as the floor behind does, and that is none.
     */
    const isStep = (at: Vec, edge: Vec, lean: number, ix: number, iz: number): boolean => {
      const bx = ix * STEP.beside, bz = iz * STEP.beside;
      // Behind it from high up: a mesh is hollow, and a floor inside a wall is none.
      const behind = floorUnder(edge.x + bx, at.y, edge.z + bz, at.y - edge.y + WALKER.step), before = floorUnder(edge.x - bx, edge.y + 0.001, edge.z - bz, WALKER.step + 0.01);
      if (!behind || !before || behind.level < lean + 0.001 || Math.max(behind.y, edge.y) - before.y > WALKER.step + 0.005) return false;
      const front = { x: edge.x - ix * STEP.thin, y: at.y, z: edge.z - iz * STEP.thin };
      return cast(front, { x: ix, y: 0, z: iz }, STEP.room, thin, 0) === null;
    };

    /** The way (wx, wz) as a step by hand: where it leads, or null where there is no step. */
    const climb = (wx: number, wz: number): Vec | null => {
      // Up without the gap they keep, or the wall they stand against is a ceiling.
      const from = middle(), reach = WALKER.step + WALKER.offset, lift = Math.max(0, (cast(from, UP, reach, collider.shape, 0)?.time_of_impact ?? reach) - WALKER.offset);
      for (let x = wx, z = wz, k = 0; k < 2 && x * wx + z * wz > 0; k++) {
        const at = { ...from, y: from.y + lift };
        slide(at, x, z);
        const floor = cast(at, DOWN, lift);
        if (!floor) return null;
        const { witness1: edge, normal1: n } = floor, flat = Math.hypot(n.x, n.z), ix = -n.x / flat, iz = -n.z / flat;
        // How far the edge is under the middle of their round foot. Now and then the engine gives a point metres away that they do not touch at all.
        const under = at.y - floor.time_of_impact - height / 2 + radius - edge.y;
        if (Math.abs(Math.hypot(edge.x - at.x, Math.max(0, under), edge.z - at.z) - radius - WALKER.offset) > 0.05) return null;
        if (flat < 0.05 || isStep(at, edge, n.y, ix, iz)) return { x: at.x - from.x, y: lift - floor.time_of_impact, z: at.z - from.z };
        // What is no step is a wall, such as the sloping cheek of a flight: the same way along it.
        const into = Math.max(0, x * ix + z * iz) + STEP.clear;
        x -= into * ix;
        z -= into * iz;
      }
      return null;
    };

    return {
      feet,
      move: (by) => {
        const { x: ox, z: oz, inside } = wayOut(), wx = by.x + ox, wz = by.z + oz, want = Math.hypot(wx, wz);
        free = inside.size > 0 ? (c) => !inside.has(c.handle) : undefined;
        controller.computeColliderMovement(collider, { x: wx, y: by.y, z: wz }, undefined, MET, free);
        let moved: Vec = controller.computedMovement(), grounded = controller.computedGrounded();
        const along = (m: Vec): number => (m.x * wx + m.z * wz) / want;
        if (stood && by.y <= 0 && want > 0 && along(moved) < want * STEP.short) {
          const step = climb(wx, wz);
          if (step && step.y > STEP.rise && along(step) > along(moved) + want * STEP.better) [moved, grounded] = [step, true];
        }
        const { x, y, z } = moved;
        feet.x += x;
        feet.y += y;
        feet.z += z;
        // As settle() has it: on the way up the ground they leave does not hold them.
        if (!grounded || by.y > 0) aloft();
        else {
          stood = true;
          // They have landed when a floor is under them and not just an edge. Who was put down inside something needs Rapier's step up to get out.
          if (controller.autostepEnabled() && floorUnder(feet.x, feet.y + 0.05, feet.z, 0.1) && !world.intersectionWithShape(middle(), STILL, collider.shape, undefined, MET)) controller.disableAutostep();
        }
        body.setNextKinematicTranslation(middle());
        return { moved: { x, y, z }, grounded };
      },
      place: (x, y, z) => {
        Object.assign(feet, { x, y, z });
        aloft();
        body.setTranslation(middle(), false);
        body.setNextKinematicTranslation(middle());
        world.propagateModifiedBodyPositionsToColliders();
      },
      remove: () => {
        world.removeCharacterController(controller);
        world.removeRigidBody(body);
      },
    };
  }

  addBody(shape: BodyShape, at: Readonly<Vec>, mass: number): Body {
    const { R, world } = this;
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x, at.y, at.z).setCcdEnabled(true));
    const desc = shape.shape === 'ball' ? R.ColliderDesc.ball(shape.radius) : R.ColliderDesc.cuboid(shape.hx, shape.hy, shape.hz);
    world.createCollider(desc.setMass(mass).setCollisionGroups(groups(GROUP.body, ALL & ~GROUP.boundary)), body);
    return {
      get at() { return body.translation(); },
      get turn() { return body.rotation(); },
      get velocity() { return body.linvel(); },
      push: (impulse) => body.applyImpulse(impulse, true),
      remove: () => world.removeRigidBody(body),
    };
  }

  /** Puts up and takes down chunks round (x, z): a few thousand triangles a step, so that no step takes long. */
  private stream(x: number, z: number): void {
    const { revision } = this.solids;
    if (revision !== this.planned.revision || Math.hypot(x - this.planned.x, z - this.planned.z) > 1) {
      this.planned = { revision, x, z };
      const { load, drop } = planChunks(this.solids.chunks, this.held.keys(), (id) => this.held.has(id) || this.coming.has(id), x, z);
      for (const id of drop) this.drop(id);
      for (const chunk of load) this.ask(chunk);
    }
    for (let cost = 0; this.arrived.length > 0 && cost < STEP_TRIANGLES;) {
      const { chunk, solids } = this.arrived.shift()!;
      this.coming.delete(chunk.id);
      // It may have been taken away, or left behind, on its way here: the next plan sees to that.
      if (this.solids.chunks.get(chunk.id) === chunk) this.held.set(chunk.id, solids.flatMap((s) => this.put(s, chunk.kind)));
      for (const s of solids) cost += s.shape === 'mesh' ? s.index.length / 3 : PLAIN_COST;
      if (this.arrived.length === 0) this.planned.revision = -1;
    }
  }

  private ask(chunk: SolidChunk): void {
    this.coming.add(chunk.id);
    const came = (solids: readonly Solid[]): void => { this.arrived.push({ chunk, solids }); };
    try {
      const solids = chunk.load();
      if (!(solids instanceof Promise)) came(solids);
      else {
        solids.then(came, (err: unknown) => {
          console.error(err);
          came([]);
        });
      }
    } catch (err) {
      // Whoever waits for it would wait for ever: it counts as there, with nothing in it.
      console.error(err);
      came([]);
    }
  }

  private put(s: Solid, kind: SolidKind): RAPIER.Collider[] {
    const { ColliderDesc } = this.R;
    let desc: RAPIER.ColliderDesc;
    switch (s.shape) {
      case 'box': desc = ColliderDesc.cuboid(s.hx, s.hy, s.hz).setTranslation(s.x, s.y, s.z).setRotation(turned(s.yaw)); break;
      case 'post': desc = ColliderDesc.cylinder(s.height / 2, s.radius).setTranslation(s.x, s.y + s.height / 2, s.z); break;
      case 'mesh':
        if (s.index.length === 0) return [];
        desc = ColliderDesc.trimesh(s.positions, s.index);
    }
    return [this.world.createCollider(desc.setCollisionGroups(groups(GROUP[kind], ALL)))];
  }

  private drop(id: string): void {
    for (const c of this.held.get(id) ?? []) this.world.removeCollider(c, false);
    this.held.delete(id);
  }

  /** The people and cars near (x, z) take their places; those that have gone are forgotten. */
  private follow(x: number, z: number): void {
    const now = ++this.steps;
    this.solids.movers(x, z, MOVER_RANGE, (m) => {
      if (Math.hypot(m.x - x, m.z - z) > MOVER_RANGE) return;
      let f = this.movers.get(m.id);
      // Somebody who has sat down, or got up.
      if (f && f.shape !== m.shape) {
        this.world.removeCollider(f.collider, false);
        f = undefined;
      }
      if (!f) {
        f = this.start(m);
        if (!f) return;
        this.movers.set(m.id, f);
      }
      f.collider.setTranslation({ x: m.x, y: m.y + f.lift, z: m.z });
      f.collider.setRotation(turned(m.yaw, m.pitch));
      f.x = m.x;
      f.z = m.z;
      f.seen = now;
    });
    for (const [id, f] of this.movers) {
      if (f.seen === now) continue;
      this.world.removeCollider(f.collider, false);
      this.movers.delete(id);
    }
  }

  private start(m: Readonly<Mover>): Followed | undefined {
    const { R, world } = this, { shape } = m;
    const desc = shape.shape === 'post' ? R.ColliderDesc.cylinder(shape.height / 2, shape.radius) : R.ColliderDesc.convexHull(shape.points);
    if (!desc) return undefined;
    const collider = world.createCollider(desc.setCollisionGroups(groups(GROUP[m.kind], ALL)));
    let reach = 0;
    if (shape.shape === 'post') reach = shape.radius;
    else for (let i = 0; i < shape.points.length; i += 3) reach = Math.max(reach, Math.hypot(shape.points[i]!, shape.points[i + 2]!));
    return { collider, shape, reach, x: m.x, z: m.z, lift: shape.shape === 'post' ? shape.height / 2 : 0, seen: 0 };
  }
}
