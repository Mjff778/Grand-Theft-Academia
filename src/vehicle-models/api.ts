/** The vehicles' models: their sizes, shapes and materials, shared by the closures and, later, the traffic (design doc 5.20.3). */
export { VEHICLE_DIMS, type VehicleKind } from './dims.ts';
export { standingParts, triangles, type VehicleModel } from './model.ts';
export { hasVehicleModel, vehicleModel } from './registry.ts';
export { vehicleMaterials } from './materials.ts';
export { letteringMaterial } from './lettering.ts';
export { createVehicle, type RollingWheel, type VehicleOptions, type VehicleView } from './vehicle-view.ts';
export { standingMatrix, wheelLifts } from './standing.ts';
export { createFleet, type Fleet, type ParkedVehicle } from './fleet.ts';
export { CAR_PAINTS, type CarPaint } from './paint.ts';
