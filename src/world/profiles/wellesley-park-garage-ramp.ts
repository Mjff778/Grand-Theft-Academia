import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const CONCRETE = '#c9c5ba', ROOF = '#55585b';
const at = (u: number, v: number): LocalXZ => [Math.round((u * 0.9578 + v * 0.2875) * 100) / 100, Math.round((v * 0.9578 - u * 0.2875) * 100) / 100];
const box = (u0: number, v0: number, u1: number, v1: number, y: number, height: number, colour: string): RoofPart => ({
  type: 'block', outline: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], y, height, colour,
});
const corner = (u: number, y: number, v: number): [number, number, number] => { const [x, z] = at(u, v); return [x, y, z]; };

export default {
  osm: 'w1555145370', name: 'Garage ramp in the park',
  style: 'blank', wall: CONCRETE, roof: ROOF, trim: CONCRETE,
  roofParts: [
    {
      type: 'crystal', colour: ROOF,
      corners: [corner(-3.3, 2.2, -7.8), corner(3.6, 2.2, -7.8), corner(-3.3, 2.2, 3.75), corner(3.6, 2.2, 3.75), corner(-3.3, 2.95, 3.75), corner(3.6, 2.95, 3.75)],
    },
    box(-3.3, 3.7, 3.6, 7.9, 2.95, 0.07, ROOF),
    box(-3.45, 7.9, 3.75, 8.3, 2.15, 1.05, '#e3e0d8'),
    box(-3.3, 3.7, -2.95, 8.2, -0.3, 2.55, CONCRETE), box(3.25, 3.7, 3.6, 8.2, -0.3, 2.55, CONCRETE),
    box(-2.9, 3.6, 3.2, 3.85, -0.3, 2.5, '#242628'),
    box(-2.9, 3.8, 3.2, 3.95, 1.5, 0.7, '#6d7073'),
    box(-2.4, 8.28, 2.7, 8.4, 2.3, 0.22, '#e0b93a'),
    box(-3.9, 4.0, -3.4, 8.4, -0.3, 0.6, CONCRETE), box(3.7, 4.0, 4.2, 8.4, -0.3, 0.6, CONCRETE),
  ],
} satisfies BuildingProfile;
