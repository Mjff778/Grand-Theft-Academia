import type { VehicleKind } from './dims.ts';
import type { VehicleModel } from './model.ts';

/** The model files under models/, found by import.meta.glob: each default-exports `() => VehicleModel` and is named after its kind. Adding a file adds a vehicle. */
const files = import.meta.glob<() => VehicleModel>('./models/*.ts', { eager: true, import: 'default' });
const built = new Map<VehicleKind, VehicleModel>();

const fileOf = (kind: VehicleKind): string => `./models/${kind}.ts`;

export function hasVehicleModel(kind: VehicleKind): boolean {
  return fileOf(kind) in files;
}

/** The kind's model, built the first time it is asked for; throws for a kind without a file. */
export function vehicleModel(kind: VehicleKind): VehicleModel {
  let model = built.get(kind);
  if (!model) {
    const build = files[fileOf(kind)];
    if (!build) throw new Error(`There is no model of the ${kind} (src/vehicle-models/models/${kind}.ts)`);
    built.set(kind, model = build());
  }
  return model;
}
