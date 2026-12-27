import type { BuildingProfile } from '../appearance/profile.ts';
import { at, PORCH } from './kit/isabel-bader-theatre-plan.ts';
import { auditorium, GRAVEL, plant, yard } from './kit/isabel-bader-theatre-roof.ts';
import { CONCRETE, gardenLobby, GLASS, grounds, porch, slot, streetLobby } from './kit/isabel-bader-theatre-street.ts';
import { backDoor, caps, dock, eastSide, greatWindow, JOINT, pathWall, STONE, stonework } from './kit/isabel-bader-theatre-walls.ts';

export default {
  osm: 'w12873892',
  name: 'Isabel Bader Theatre',
  wall: STONE, roof: GRAVEL, trim: CONCRETE, glass: GLASS,
  surface: 'rough-stone', mortar: JOINT,
  style: 'blank',
  doors: [{ wall: at(-17.7, PORCH.n), width: 2, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...stonework(), ...caps(), ...pathWall(), ...streetLobby(), ...gardenLobby(), ...slot(), ...porch(), ...greatWindow(), ...eastSide(), ...dock(), ...backDoor(), ...auditorium(), ...plant(), ...yard(), ...grounds(),
  ],
} satisfies BuildingProfile;
