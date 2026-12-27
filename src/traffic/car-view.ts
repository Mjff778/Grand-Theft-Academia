/**
 * Draws the cars that drive (design doc 5.20.7): a vehicle model for each, standing on the road by its axles, its wheels
 * rolling and steering and its body leaning as it brakes and turns; its near body by the tier's range, its far one
 * beyond; its lamps, halos, beam and belly (car-lights.ts). Cars come and go, their models are kept and used again.
 */
import { Matrix4, Mesh, Vector3, Vector4, type Material, type MeshStandardMaterial } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { Fn, screenCoordinate, userData, vec2 } from 'three/tsl';
import { hash12, type N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { createVehicle, VEHICLE_DIMS, vehicleMaterials, vehicleModel, type CarPaint, type VehicleKind, type VehicleView } from '../vehicle-models/api.ts';
import type { Mover, MoverShape, Scenery } from '../world/api.ts';
import { carLampMaterial, createCarLights, GLOW, LAMPS_KEY, litLamps, type CarLights, type Glow, type LitCar } from './car-lights.ts';
import type { Car, CarShape } from './cars.ts';

/** A car that may come by: its model and colour. */
export interface CarLook { kind: VehicleKind; paint?: CarPaint }

/** What of the road a model takes: its axles, and its footprint less the mirrors. */
export function shapeOf(kind: VehicleKind): CarShape {
  const { axles } = vehicleModel(kind), { length, width } = VEHICLE_DIMS[kind];
  const front = Math.max(...axles.map((a) => a.x)), rear = Math.min(...axles.map((a) => a.x));
  return { wheelbase: front - rear, front: length / 2 - front, rear: length / 2 + rear, half: width / 2 };
}

/** Each model as one bumps into it: the hull round its far body. */
const hulls = new Map<VehicleKind, MoverShape>();
function hullOf(kind: VehicleKind): MoverShape {
  let hull = hulls.get(kind);
  if (!hull) hulls.set(kind, hull = { shape: 'hull', points: Float32Array.from(vehicleModel(kind).far.getAttribute('position').array) });
  return hull;
}
/** A car stops one while it is no more faded than this. */
const SOLID_FADE = 0.5;

/** A near body stays until the eye is this many times the range away (fleet.ts does the same). */
const KEEP = 1.1;
/** How the body leans on its wheels: radians for each m/s² of braking and of cornering, at most `most`; how fast it settles (1/s). */
const LEAN = { pitch: 0.006, roll: 0.011, most: 0.035, settle: 5 } as const;
/** How fast the body follows a change of the ground's height (1/s). */
const SETTLE = 14;
/** A flash of the turn signals, seconds. */
const BLINK = 0.72;

const FADE_KEY = 'carFade';

/** The far body's material while a car fades in or out: it keeps that share of the pixels, others each frame. */
function fadingMaterial(): MeshStandardNodeMaterial {
  const { color, roughness, metalness } = vehicleMaterials().far;
  const material = new MeshStandardNodeMaterial({ vertexColors: true, color, roughness, metalness });
  material.name = 'car-fading';
  const keep: N = Fn(() => hash12(vec2(screenCoordinate as N)).lessThan(userData(FADE_KEY, 'float') as unknown as N))();
  material.maskNode = keep;
  material.maskShadowNode = keep;
  return material;
}

interface Body {
  look: number;
  view: VehicleView;
  lamps: Vector4;
  /** The front and the rear axle's x on the model. */
  front: number; rear: number;
  /** The lamps' places on the model: front, then rear, the left ones; mirrored for the right. */
  headAt: Vector3; tailAt: Vector3;
  car: number | null;
  y: [number, number] | null;
  near: boolean;
  pitch: number; roll: number;
}

export class CarViews {
  private readonly looks: readonly CarLook[];
  private readonly scenery: Scenery;
  private readonly lens: Material;
  private readonly lampMaterial = carLampMaterial();
  private readonly fading = fadingMaterial();
  private readonly bodies: Body[] = [];
  private readonly lights: CarLights;
  private clock = 0;

  constructor(looks: readonly CarLook[], room: number, scenery: Scenery) {
    this.looks = looks;
    this.scenery = scenery;
    // None of these has a light bar: createVehicle asks for its material all the same.
    this.lens = vehicleMaterials().lamp;
    this.lights = createCarLights(room);
    scenery.addCrowd(this.lights.group);
  }

  counts(): { near: number; far: number; made: number } {
    const shown = this.bodies.filter((b) => b.car !== null);
    const near = shown.filter((b) => b.near).length;
    return { near, far: shown.length - near, made: this.bodies.length };
  }

  /**
   * Draws these cars and no others. `heightAt`: the ground's surface at a point, as the world gives it (WorldQuery).
   */
  draw(cars: readonly Car[], eye: Vector3, range: number, dt: number, heightAt: (x: number, z: number, fromY?: number) => number): void {
    this.clock += dt;
    const night = LOOK.lamps.value, lit: LitCar[] = [], glows: Glow[] = [];
    const ids = new Set(cars.map((c) => c.id));
    for (const b of this.bodies) {
      if (b.car === null || ids.has(b.car)) continue;
      b.car = null;
      b.view.visible = false;
    }
    for (const car of cars) {
      const body = this.bodyFor(car), { view } = body;
      const cos = Math.cos(car.yaw), sin = Math.sin(car.yaw), base = body.front - body.rear;
      // On the road under each axle; from where it was, so whoever drives under a bridge stays under it.
      const start = car.path.deck ? undefined : -Infinity;
      const ground = [heightAt(car.x, car.z, body.y?.[0] ?? start), heightAt(car.x - cos * base, car.z + sin * base, body.y?.[1] ?? start)] as const;
      const follow = body.y ? Math.min(1, SETTLE * dt) : 1, y = body.y ??= [ground[0], ground[1]];
      y[0] += (ground[0] - y[0]) * follow;
      y[1] += (ground[1] - y[1]) * follow;
      view.position.set(car.x - cos * body.front, y[1] + ((y[0] - y[1]) * -body.rear) / base, car.z + sin * body.front);
      view.rotation.set(0, car.yaw, Math.atan2(y[0] - y[1], base), 'YZX');
      view.updateMatrixWorld();

      const reach = range * (body.near ? KEEP : 1), near = car.fade >= 1 && eye.distanceToSquared(view.position) < reach * reach;
      body.near = near;
      view.showNear(near);
      const faded = car.fade < 1;
      view.far.material = faded ? this.fading : vehicleMaterials().far;
      view.far.userData[FADE_KEY] = car.fade;
      const settle = Math.min(1, LEAN.settle * dt), clamp = (v: number): number => Math.max(-LEAN.most, Math.min(LEAN.most, v));
      // At a stand the driver's foot is still on the brake (`accel` stays below 0), but nothing slows any more: the body comes level.
      const pull = car.speed > 0 ? car.accel : 0;
      body.pitch += (clamp(pull * LEAN.pitch) - body.pitch) * settle;
      // Turning left presses the body to the right.
      body.roll += (clamp(((car.speed * car.speed * Math.sin(car.steer)) / base) * LEAN.roll) - body.roll) * settle;
      const blink = car.signal !== 0 && this.clock % BLINK < BLINK / 2;
      if (near) {
        view.chassis!.rotation.set(body.roll, 0, body.pitch);
        for (const wheel of view.wheels) {
          if (wheel.steers) wheel.hub.rotation.y = car.steer;
          wheel.spin.rotation.z = -(car.travelled / wheel.radius) % (Math.PI * 2);
        }
        body.lamps.set(night, car.braking ? 1 : 0, blink ? car.signal : 0, 0);
      }
      lit.push({ matrix: view.matrixWorld, yaw: car.yaw, ...VEHICLE_DIMS[this.looks[body.look]!.kind], fade: car.fade });
      this.addGlows(glows, body, car, eye, night, blink);
    }
    this.lights.fill(lit, glows);
  }

  /** The cars as one bumps into them, where they were last drawn (world/solids.ts). */
  movers(hear: (mover: Mover) => void): void {
    for (const { car, view, look } of this.bodies) {
      if (car === null || (view.far.userData[FADE_KEY] as number) < SOLID_FADE) continue;
      const { x, y, z } = view.position;
      hear({ id: `car ${car}`, kind: 'vehicle', x, y, z, yaw: view.rotation.y, pitch: view.rotation.z, shape: hullOf(this.looks[look]!.kind) });
    }
  }

  /** The halos of the lamps that face the eye. */
  private addGlows(glows: Glow[], body: Body, car: Car, eye: Vector3, night: number, blink: boolean): void {
    const { view } = body, dx = eye.x - view.position.x, dz = eye.z - view.position.z, far = Math.hypot(dx, dz) || 1;
    const ahead = (dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)) / far, facing = (v: number): number => Math.min(1, Math.max(0, (v + 0.05) / 0.4));
    // Farther off a lamp is drawn wider, so that it does not flicker between pixels.
    const grow = Math.max(1, far / 60);
    for (const side of [-1, 1] as const) {
      for (const front of [true, false]) {
        const share = facing(front ? ahead : -ahead) * car.fade;
        if (share <= 0) continue;
        const flashing = blink && car.signal === side, colour = front ? GLOW.head(night) : GLOW.tail(night, car.braking, flashing);
        const add = (c: { r: number; g: number; b: number }, size: number, at: Vector3, out: number): void => {
          if (Math.max(c.r, c.g, c.b) * share < 0.02) return;
          const p = new Vector3(at.x + out, at.y, at.z * -side).applyMatrix4(view.matrixWorld);
          glows.push({ x: p.x, y: p.y, z: p.z, size: size * grow, r: c.r * share, g: c.g * share, b: c.b * share });
        };
        add(colour, front ? 1.4 : 0.9, front ? body.headAt : body.tailAt, front ? 0.12 : -0.12);
        if (front && flashing) add(GLOW.signal(night), 0.8, body.headAt, 0.1);
      }
    }
  }

  private bodyFor(car: Car): Body {
    const own = this.bodies.find((b) => b.car === car.id);
    if (own) return own;
    const body = this.bodies.find((b) => b.car === null && b.look === car.look) ?? this.make(car.look);
    Object.assign(body, { car: car.id, y: null, near: false, pitch: 0, roll: 0 });
    body.view.visible = true;
    return body;
  }

  private make(look: number): Body {
    const { kind, paint } = this.looks[look]!, model = vehicleModel(kind);
    const view = createVehicle(kind, this.lens, { rolling: true, ...(paint ? { paint } : {}) });
    const lamps = new Vector4(), shared: MeshStandardMaterial = vehicleMaterials().lamp;
    view.near.traverse((o) => {
      if (!(o instanceof Mesh) || o.material !== shared) return;
      o.geometry = litLamps(o.geometry);
      o.material = this.lampMaterial;
      o.userData[LAMPS_KEY] = lamps;
    });
    view.name = `traffic ${kind}`;
    const xs = model.axles.map((a) => a.x);
    const body: Body = {
      look, view, lamps, front: Math.max(...xs), rear: Math.min(...xs), ...lampPlaces(model.near.lamp!), car: null, y: null, near: false, pitch: 0, roll: 0,
    };
    this.bodies.push(body);
    this.scenery.add(view, { moving: true });
    return body;
  }
}

/** Lenses this far under the highest of their kind are others: fog lamps, reflectors in the bumper (m). */
const ONE_LAMP = 0.25;

/** The middles of the left headlamp and the left tail lamp, from the lamps' own geometry. */
function lampPlaces(lamp: Mesh['geometry']): { headAt: Vector3; tailAt: Vector3 } {
  const lit = litLamps(lamp), kind = lit.getAttribute('lampKind'), at = lit.getAttribute('position');
  const middle = (end: 1 | -1, is: (i: number) => boolean): Vector3 => {
    const own = Array.from({ length: at.count }, (_, i) => i).filter((i) => at.getZ(i) < 0 && is(i));
    const top = Math.max(...own.map((i) => at.getY(i))), lens = own.filter((i) => at.getY(i) > top - ONE_LAMP);
    const sum = new Vector3(), share = 1 / Math.max(lens.length, 1);
    for (const i of lens) sum.add(new Vector3(at.getX(i), at.getY(i), at.getZ(i)).multiplyScalar(share));
    // The halo stands at the lens's outer face.
    sum.x = (sum.x + end * Math.max(0, ...lens.map((i) => at.getX(i) * end))) / 2;
    return sum;
  };
  return { headAt: middle(1, (i) => kind.getX(i) >= 1), tailAt: middle(-1, (i) => kind.getY(i) > 0) };
}
