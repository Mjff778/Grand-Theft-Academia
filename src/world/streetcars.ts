/**
 * The streetcars broken down on their tracks (design doc 5.20.3): out of service, hazard lamps flashing, two of the
 * track crew in front of each. One stands across the top of the south entrance road, two on the streets with rails.
 *
 * Each place was measured off the `tram` markings of the committed world pack: all three bogies over the rails, clear of
 * the crossings and of everything that stands by the road. streetcars.test.ts checks that this still holds.
 * Pure TypeScript.
 */
import type { Rect } from './footprint.ts';
import { streetVehicleRect, type StreetVehicle } from './street-vehicles.ts';

const streetcar = (by: string, x: number, z: number, yaw: number): StreetVehicle => ({ kind: 'streetcar', by, x, z, yaw });

export const STALLED_STREETCARS: readonly StreetVehicle[] = [
  // Eastbound, its middle on the junction: the westbound lanes and the turns out of the side road stay open.
  streetcar('College Street at King\'s College Road', 130.69, 426.64, 0.2856),
  // Eastbound, its nose some 20 m short of the next junction.
  streetcar('College Street at Bay Street', 757.82, 241.34, 0.1976),
  // Southbound.
  streetcar('Spadina Avenue at Willcocks Street', -477.77, 119.53, -1.2887),
];

/** How one of the crew stands there, at a loss: hands on the hips, or arms folded. The one with folded arms is on the other's left. */
export type CrewJob = 'hips' | 'folded';

/** One of the crew: the feet, the way they face (as a vehicle's yaw) and what they are doing. */
export interface CrewSpot { job: CrewJob; x: number; z: number; yaw: number }

/** From the streetcar's nose (m ahead of it, m to the right of its middle) and the turn from the way it faces. */
const PLACES: readonly { job: CrewJob; ahead: number; right: number; turn: number }[] = [
  // Side by side, facing the nose and turned a little toward each other.
  { job: 'hips', ahead: 2.1, right: -0.42, turn: Math.PI + 0.22 },
  { job: 'folded', ahead: 2.2, right: 0.42, turn: Math.PI - 0.22 },
];
/** Half the ground a person takes, arms included (m). */
const PERSON_HALF = 0.45;

export function streetcarCrew(vehicle: StreetVehicle): CrewSpot[] {
  const { x, z, yaw } = vehicle, nose = streetVehicleRect(vehicle).hl;
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  return PLACES.map(({ job, ahead, right, turn }) => ({
    job,
    x: x + cos * (nose + ahead) + sin * right,
    z: z - sin * (nose + ahead) + cos * right,
    yaw: yaw + turn,
  }));
}

/** The ground the streetcars and their crews take: what the lanes cars drive keep clear of. */
export function stalledRects(): Rect[] {
  return STALLED_STREETCARS.flatMap((s) => [
    streetVehicleRect(s),
    ...streetcarCrew(s).map(({ x, z, yaw }): Rect => ({ x, z, ax: Math.cos(yaw), az: -Math.sin(yaw), hl: PERSON_HALF, hw: PERSON_HALF })),
  ]);
}
