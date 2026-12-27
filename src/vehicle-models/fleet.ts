import { Group, Vector3, type Material, type Matrix4 } from 'three';
import type { VehicleKind } from './dims.ts';
import { createVehicle, type VehicleView } from './vehicle-view.ts';

/** `wheelLift` is left out when every wheel touches within 1 cm: those vehicles share one geometry. */
export interface ParkedVehicle { kind: VehicleKind; matrix: Matrix4; phase: number; wheelLift?: readonly number[] }

export interface Fleet {
  group: Group;                          // named 'vehicles'; one VehicleView a vehicle, in order
  readonly views: readonly VehicleView[];
  /** Shows each vehicle's near body within `range` m of the eye (in three dimensions), its far body from 1.1 × range out; true when any vehicle changed its body. */
  update(eye: Vector3, range: number): boolean;
  counts(): { near: number; far: number };
}

/** A near body stays until the eye is this many times the range away, so that it does not flicker at the edge. */
const KEEP = 1.1;

/** Vehicles that stand still: each is placed once, and only which of its bodies is shown changes. */
export function createFleet(vehicles: readonly ParkedVehicle[], lens: Material): Fleet {
  const group = new Group();
  group.name = 'vehicles';
  const views = vehicles.map(({ kind, matrix, phase, wheelLift }) => {
    const view = createVehicle(kind, lens, wheelLift ? { phase, wheelLift } : { phase });
    matrix.decompose(view.position, view.quaternion, view.scale);
    view.traverse((o) => {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });
    return view;
  });
  if (views.length > 0) group.add(...views);
  const places = vehicles.map((v) => new Vector3().setFromMatrixPosition(v.matrix));
  return {
    group,
    views,
    update(eye, range) {
      let changed = false;
      for (let i = 0; i < views.length; i++) {
        const view = views[i]!, reach = view.near.visible ? range * KEEP : range;
        const near = eye.distanceToSquared(places[i]!) < reach * reach;
        if (near === view.near.visible) continue;
        view.showNear(near);
        changed = true;
      }
      return changed;
    },
    counts() {
      const near = views.filter((v) => v.near.visible).length;
      return { near, far: views.length - near };
    },
  };
}
