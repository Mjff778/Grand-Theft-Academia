/** Footprints (m) of the modelled vehicles: bumper to bumper (push bar, rear step or open doors included) and across the mirrors. Pure: the closure layout and the tools read it. */
export type VehicleKind = 'cruiser' | 'cube-truck' | 'fire-truck' | 'ambulance' | 'sedan' | 'suv' | 'hatchback' | 'pickup' | 'taxi' | 'van' | 'streetcar' | 'food-truck';

export const VEHICLE_DIMS: Readonly<Record<VehicleKind, { length: number; width: number }>> = {
  cruiser: { length: 5.5, width: 2.2 },
  'cube-truck': { length: 7.1, width: 2.6 },
  'fire-truck': { length: 9.8, width: 2.7 },
  ambulance: { length: 7.5, width: 2.6 },
  sedan: { length: 4.9, width: 2.1 },
  suv: { length: 4.65, width: 2.15 },
  hatchback: { length: 4.3, width: 1.98 },
  pickup: { length: 5.45, width: 2.08 },
  taxi: { length: 4.9, width: 2.1 },
  van: { length: 5.9, width: 2.1 },
  // The low-floor streetcar: 30.2 m over the couplers, 2.54 m across the body; its livery is its own.
  streetcar: { length: 30.2, width: 2.54 },
  // A step-van food truck, its serving hatch open: 2.85 m across the mirrors, 1.79 m from the middle to the edge of the raised lid.
  'food-truck': { length: 9.24, width: 3.6 },
};
