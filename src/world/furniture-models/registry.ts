import { FURNITURE_MODELS, type FurnitureModel, type FurnitureModelName } from './model.ts';

/** The model files under models/, found by import.meta.glob: each default-exports `() => FurnitureModel` and is named after its model. */
const files = import.meta.glob<() => FurnitureModel>('./models/*.ts', { eager: true, import: 'default' });
const built = new Map<FurnitureModelName, FurnitureModel>();

/** The model, built the first time it is asked for; throws for one without a file. */
export function furnitureModel(name: FurnitureModelName): FurnitureModel {
  let model = built.get(name);
  if (!model) {
    const build = files[`./models/${name}.ts`];
    if (!build) throw new Error(`There is no model of the ${name} (src/world/furniture-models/models/${name}.ts)`);
    built.set(name, model = build());
  }
  return model;
}

export { FURNITURE_MODELS };
