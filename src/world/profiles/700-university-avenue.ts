import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const STRIP: LocalXZ = [21.5, -2.75];
const CRESCENT: LocalXZ = [30, 15];
const BLOCK: LocalXZ = [-20, 0];
const SLIVER: LocalXZ = [2.49, 39.14];
const PRECAST = [BLOCK, SLIVER];

const CONCRETE = '#c9c0ad';

const BENDS: LocalXZ[] = [[-3.79, -48.51], [-2.68, -40.9], [0.79, -30.79], [5.88, -21.22], [10.56, -14.71], [14.05, -10.51], [21.97, -3.3],
  [26.37, -0.12], [33.29, 4.05], [43.17, 8.33], [52.98, 10.75]];
const COLUMNS: LocalXZ[] = BENDS.flatMap((p, i) => {
  const q = BENDS[i + 1];
  return q ? [p, [+((p[0] + q[0]) / 2).toFixed(2), +((p[1] + q[1]) / 2).toFixed(2)] as LocalXZ] : [p];
});
const column = (p: LocalXZ): RoofPart => ({ type: 'colonnade', from: p, to: [p[0] + 0.01, p[1]], count: 1, radius: 0.5, height: 9.5, y: 0, beam: 0.01, colour: '#bdb5a3' });

export default {
  osm: 'w10334999',
  name: '700 University Avenue',
  wall: '#566a7a',
  roof: '#77746e',
  trim: '#566a7a',
  glass: '#8ea6b8',
  style: 'glass',
  roofParts: [
    { type: 'wallCladding', parts: PRECAST, from: 0, depth: 0.08, colour: CONCRETE },
    { type: 'wallRibs', parts: PRECAST, width: 0.22, depth: 0.16, spacing: 0.75, from: 0.4, colour: CONCRETE },
    ...COLUMNS.map(column),
    { type: 'parapet', parts: [CRESCENT, STRIP], height: 0.8, depth: 0.15 },
    { type: 'cornice', parts: PRECAST, height: 1.2, overhang: 0.12, colour: CONCRETE },
  ],
} satisfies BuildingProfile;
