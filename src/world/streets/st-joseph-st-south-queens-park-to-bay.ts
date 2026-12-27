import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const BUFF_95 = '#c9b88c';
const CONCRETE_95 = '#a9a59b';
const LEN_95 = 57.1;
const MID_95 = LEN_95 / 2;
const COLUMNS_95 = [4.5, 11.0, 17.0, 23.0].flatMap((d) => [MID_95 - d, MID_95 + d]).sort((a, b) => a - b);
const r1 = (n: number): number => Math.round(n * 10) / 10;
const brickPairs = (width: number, height: number, sill: number): WindowAt[] => {
  const edges = [0.6, ...COLUMNS_95, LEN_95 - 0.6];
  const out: WindowAt[] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const c = (edges[i]! + edges[i + 1]!) / 2;
    if (Math.abs(c - MID_95) < 1) { out.push({ at: r1(c - 2.6), width, height, sill }, { at: r1(c + 2.6), width, height, sill }); continue; }
    out.push({ at: r1(c - 0.85), width, height, sill }, { at: r1(c + 0.85), width, height, sill });
  }
  return out;
};
const topWindows: WindowAt[] = [
  ...COLUMNS_95.flatMap((c) => [{ at: r1(c - 0.75), width: 0.8, height: 1.2 }, { at: r1(c + 0.75), width: 0.8, height: 1.2 }]),
  { at: r1(MID_95), width: 2.6, height: 1.3, panes: [3, 1] },
];

const entries: StreetEntry[] = [
  {
    osm: 'w15401936', archetype: 'low-rise', front: [-7.82, -21.33], note: '95 St. Joseph Street, Cardinal Flahiff Building',
    wall: BUFF_95, roof: '#4a4846', trim: CONCRETE_95, glass: '#2a2e30',
    bands: [{ to: 7.9, material: 'brick', mortar: '#ddd4bc' }, { material: 'concrete', colour: CONCRETE_95 }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 2.6, frame: '#3a3a38', lintel: 'none', windows: brickPairs(0.8, 0.8, 1.4) },
      { height: 2.9, frame: '#3a3a38', lintel: 'none', windows: brickPairs(0.8, 1.9, 0.6) },
      { height: 2.4, frame: '#3a3a38', lintel: 'none', windows: brickPairs(0.8, 1.3, 0.5) },
      { height: 5.0, frame: '#3a3a38', lintel: 'none', windows: topWindows.map((w) => ({ ...w, sill: 1.5 })) },
    ],
    doors: [{
      at: r1(MID_95), width: 1.8, height: 3.6, head: 'round', transom: 0.9, colour: '#7a4e2a', panels: 3, recess: 0.5,
      surround: { kind: 'pilasters', colour: '#b4afa4' },
    }],
    mouldings: {
      pilasters: { at: COLUMNS_95, width: 0.5, out: 0.6, colour: CONCRETE_95 },
      courses: [{ at: 7.7, height: 0.3, out: 0.6, colour: CONCRETE_95 }],
      cornice: { colour: '#9e9a90', height: 0.25, out: 0.1 },
      plinth: { height: 0.6, colour: '#a39d90' },
    },
  },
];

export default entries;
