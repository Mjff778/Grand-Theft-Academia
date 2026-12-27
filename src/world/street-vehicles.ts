/**
 * Vehicles parked along the streets, beside the closures' own: the food trucks on the west side of the main campus street
 * (design doc 5.20.3). They head south with the traffic on that side, so their serving hatches open on the sidewalk.
 *
 * Each place was measured off the committed ground pack: the body about 0.2 m off the kerb, clear of the street
 * furniture, the trees and the crossings. street-vehicles.test.ts checks that this still holds when the packs change.
 * Pure TypeScript.
 */
import { VEHICLE_DIMS, type VehicleKind } from '../vehicle-models/dims.ts';
import type { Rect } from './footprint.ts';

/** The middle of the footprint (m) and the turn about y: the nose points to (cos yaw, −sin yaw). */
export interface StreetVehicle { kind: VehicleKind; by: string; x: number; z: number; yaw: number }

const truck = (by: string, x: number, z: number, yaw: number): StreetVehicle => ({ kind: 'food-truck', by, x, z, yaw });

export const STREET_VEHICLES: readonly StreetVehicle[] = [
  // In the lay-by along the library's front.
  truck('Robarts Library', -249.35, -210, -1.2877),
  truck('Robarts Library', -246.53, -200.2, -1.2877),
  truck('Robarts Library', -243.72, -190.4, -1.2877),
  // In the lay-by across the street from the residences, between its street lamp and its bike rings.
  truck('Ramsay Wright Building', -204.23, -56.34, -1.2815),
  truck('Ramsay Wright Building', -200.23, -42.92, -1.2815),
  truck('Ramsay Wright Building', -196.78, -31.32, -1.2815),
  // At the south end of the lay-by, by the way in to the labs between the two science buildings.
  truck('McLennan Physical Laboratories', -129.1, 195, -1.2859),
  truck('McLennan Physical Laboratories', -126.19, 204.8, -1.2859),
  // One in the short lay-by on each side of the main doors, one in the long one farther south.
  truck('Bahen Centre', -85.26, 343, -1.2552),
  truck('Bahen Centre', -78.38, 366, -1.2602),
  truck('Bahen Centre', -69.61, 389, -1.2865),
];

/** The ground a vehicle takes, mirrors and open hatch included. */
export function streetVehicleRect({ kind, x, z, yaw }: StreetVehicle): Rect {
  const { length, width } = VEHICLE_DIMS[kind];
  return { x, z, ax: Math.cos(yaw), az: -Math.sin(yaw), hl: length / 2, hw: width / 2 };
}
