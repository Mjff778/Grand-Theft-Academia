/** The player's character (design doc 5.22.5). Other modules import only this file. */
export interface Place { x: number; y: number; z: number }

export interface CharacterQuery {
  /** Whether they stand in the world: from the moment the ground round them is solid. */
  readonly here: boolean;
  /** Where their feet are, at the last fixed step. */
  readonly feet: Readonly<Place>;
  /** The same for this frame, between two steps: for what is drawn. */
  readonly drawn: Readonly<Place>;
  /** The way they face, as a vehicle's yaw: (cos yaw, -sin yaw). */
  readonly yaw: number;
  /** m/s along the ground, as they really move: 0 against a wall. */
  readonly speed: number;
  readonly grounded: boolean;
  /** How tall they are and how far they reach round their middle (m). */
  readonly size: Readonly<{ radius: number; height: number }>;
  /** Puts them on the ground at (x, z), facing `yaw` if given; on top of a deck when there is one over the ground. */
  place(x: number, z: number, yaw?: number): void;
}

declare module '../core/services.ts' {
  interface Services { character: CharacterQuery }
}

declare module '../core/events.ts' {
  interface GameEvents {
    'character:jumped': Record<string, never>;
    /** `speed`: how fast they came down, m/s. */
    'character:landed': { speed: number };
  }
}
