import { BufferAttribute, BufferGeometry, Group, Mesh, type Material } from 'three';
import { emitter } from '../core/lighting-contract.ts';
import type { VehicleKind } from './dims.ts';
import { letteringMaterial } from './lettering.ts';
import { vehicleMaterials } from './materials.ts';
import { standingParts, wheelAt, wheelOf, type Lettering, type SurfaceName, type VehicleModel, type VehicleParts } from './model.ts';
import { CAR_PAINTS, repainted, type CarPaint } from './paint.ts';
import { vehicleModel } from './registry.ts';
import { merged, mirrored } from './shapes.ts';

/** A wheel of a vehicle that drives: `hub` stands at the axle and turns about y to steer, `spin` in it turns about z to roll. */
export interface RollingWheel { readonly hub: Group; readonly spin: Group; readonly radius: number; readonly steers: boolean }

export interface VehicleView extends Group {
  readonly near: Group; readonly far: Mesh;   // exactly one is visible
  showNear(near: boolean): void;              // starts far
  /** What stands on the wheels of the near body, and the wheels, in the order of `axles`: only with the `rolling` option. */
  readonly chassis: Group | null; readonly wheels: readonly RollingWheel[];
}

export interface VehicleOptions {
  /** 0–1, into the lenses' `beacon` attribute (default 0). */
  phase?: number;
  /** How far each wheel is moved along y (m), in the order of `axles`: the near body then draws its wheels as meshes of their own. */
  wheelLift?: readonly number[];
  /** For a paintable kind (default 'white'); throws for any other kind. */
  paint?: CarPaint;
  /** For a vehicle that drives: its near body's wheels can roll and steer, and the rest of it lean on them (`chassis`). Not with `wheelLift`. */
  rolling?: boolean;
}

class View extends Group implements VehicleView {
  readonly near: Group;
  readonly far: Mesh;
  readonly chassis: Group | null;
  readonly wheels: readonly RollingWheel[];

  constructor(near: Group, far: Mesh, chassis: Group | null, wheels: readonly RollingWheel[]) {
    super();
    this.near = near;
    this.far = far;
    this.chassis = chassis;
    this.wheels = wheels;
    this.add(near, far);
    this.showNear(false);
  }

  showNear(near: boolean): void {
    this.near.visible = near;
    this.far.visible = !near;
  }
}

/** Geometry every vehicle of a model shares: the near body with its wheels on, each wheel on its own, and each word. */
const standing = new WeakMap<VehicleModel, VehicleParts>();
const wheels = new WeakMap<VehicleModel, readonly VehicleParts[]>();
/** The wheel of each axle on its own, its centre at the origin, its outer face out. */
const rollers = new WeakMap<VehicleModel, readonly VehicleParts[]>();
const words = new WeakMap<VehicleModel, readonly Lettering[]>();

function shared<T>(cache: WeakMap<VehicleModel, T>, model: VehicleModel, make: () => T): T {
  let made = cache.get(model);
  if (made === undefined) cache.set(model, made = make());
  return made;
}

/** One mesh a surface, each in that surface's one material. */
function meshesOf(parts: VehicleParts, name: string): Mesh[] {
  const materials = vehicleMaterials();
  return (Object.entries(parts) as [SurfaceName, BufferGeometry][]).map(([surface, geometry]) => {
    const mesh = new Mesh(geometry, materials[surface]);
    mesh.name = `${name} ${surface}`;
    return mesh;
  });
}

/** The parts with their bodywork in `hex`, or as they are when there is no colour to change. */
function paintedParts(parts: VehicleParts, hex: string | null): VehicleParts {
  return hex === null || !parts.paint ? parts : { ...parts, paint: repainted(parts.paint, hex) };
}

/**
 * The lettering with every patch that says the same in the same colours on the same body in one piece: one draw a word,
 * not one a side.
 */
function wordsOf(model: VehicleModel): Lettering[] {
  const same = new Map<string, Lettering[]>();
  for (const l of model.lettering) {
    const key = `${l.word}|${l.ink}|${l.ground}|${l.lit ? 'lit' : ''}|${l.far ? 'far' : ''}`;
    same.set(key, [...(same.get(key) ?? []), l]);
  }
  return [...same.values()].map((patches) => ({ ...patches[0]!, geometry: merged(patches.map((l) => l.geometry), `${model.kind} lettering`) }));
}

/** The lenses with their place in the flash cycle written in; everything but the `beacon` attribute is shared. */
function phasedLenses(lenses: BufferGeometry, phase: number): BufferGeometry {
  const g = new BufferGeometry();
  g.setIndex(lenses.index);
  for (const [name, attribute] of Object.entries(lenses.attributes)) g.setAttribute(name, attribute);
  const beacon = (lenses.getAttribute('beacon') as BufferAttribute).clone();
  for (let k = 0; k < beacon.count; k++) beacon.setY(k, phase);
  g.setAttribute('beacon', beacon);
  return g;
}

/**
 * A vehicle to put in a scene: its near and its far body, one of them visible. Named `vehicle <kind>`. `lens` draws the
 * light bar, marked as an emitter; it hangs on the vehicle itself, so it flashes over either body.
 */
export function createVehicle(kind: VehicleKind, lens: Material, options: VehicleOptions = {}): VehicleView {
  const model = vehicleModel(kind);
  if (options.paint !== undefined && !model.paintable) throw new Error(`The ${kind} cannot be painted ${options.paint}: its colours are its own`);
  const hex = model.paintable ? CAR_PAINTS[options.paint ?? 'white'] : null;
  const near = new Group();
  near.name = 'near';
  const rolling: RollingWheel[] = [];
  const chassis = options.rolling ? new Group() : null;
  if (chassis) {
    chassis.name = 'chassis';
    chassis.add(...meshesOf(paintedParts(model.near, hex), 'body'));
    near.add(chassis);
    const own = shared(rollers, model, () => model.axles.map((axle) => Object.fromEntries(
      (Object.entries(wheelOf(model, axle)) as [SurfaceName, BufferGeometry][]).map(([surface, g]) => [surface, axle.z < 0 ? mirrored(g) : g])) as VehicleParts));
    model.axles.forEach((axle, i) => {
      const hub = new Group(), spin = new Group();
      hub.name = `wheel ${i}`;
      hub.position.set(axle.x, axle.radius, axle.z);
      spin.add(...meshesOf(own[i]!, `wheel ${i}`));
      hub.add(spin);
      near.add(hub);
      rolling.push({ hub, spin, radius: axle.radius, steers: axle.steers });
    });
  } else if (options.wheelLift) {
    near.add(...meshesOf(paintedParts(model.near, hex), 'body'));
    const own = shared(wheels, model, () => model.axles.map((axle) => Object.fromEntries(
      (Object.entries(wheelOf(model, axle)) as [SurfaceName, BufferGeometry][]).map(([surface, g]) => [surface, wheelAt(g, axle)])) as VehicleParts));
    own.forEach((parts, i) => {
      for (const mesh of meshesOf(parts, `wheel ${i}`)) {
        mesh.position.y = options.wheelLift![i] ?? 0;
        near.add(mesh);
      }
    });
  } else near.add(...meshesOf(paintedParts(shared(standing, model, () => standingParts(model)), hex), 'body'));
  const far = new Mesh(hex === null ? model.far : repainted(model.far, hex), vehicleMaterials().far);
  far.name = 'far';
  for (const l of shared(words, model, () => wordsOf(model))) {
    const mesh = new Mesh(l.geometry, letteringMaterial(l));
    mesh.name = `lettering ${l.word}`;
    // A far word hangs on the far body so it hides and shows with it; a lit word glows over either body.
    if (l.far) far.add(mesh);
    else (chassis ?? near).add(mesh);
    if (l.lit) emitter(mesh);
  }
  const view = new View(near, far, chassis, rolling);
  view.name = `vehicle ${kind}`;
  if (model.lenses) {
    const mesh = emitter(new Mesh(phasedLenses(model.lenses, options.phase ?? 0), lens));
    mesh.name = 'lenses';
    view.add(mesh);
  }
  return view;
}
