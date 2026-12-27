import type { StreetEntry } from '../appearance/street-profile.ts';

const pairBrick = '#b3563b';
const pairMortar = '#cdbba6';
const green = '#2f5646';
const stone = '#cbbb9d';
const attic = (at: number) => ({ height: 3.0, sill: 0.3, windows: [{ at: at - 0.35, width: 0.55, height: 0.9, lintel: 'none' as const }, { at: at + 0.35, width: 0.55, height: 0.9, lintel: 'none' as const }] });
function pairHouse(osm: string, front: [number, number], note: string, width: number, outerLeft: boolean, door: string): StreetEntry {
  const g = outerLeft ? 1.9 : width - 1.9;
  const d = outerLeft ? width - 1.1 : 1.1;
  return {
    osm, archetype: 'victorian-house', front, note,
    wall: pairBrick, roof: '#46464c', trim: green,
    bands: [{ material: 'brick', mortar: pairMortar }],
    roofShape: { shape: 'side-gable', eave: 7.8, pitch: 40, gables: [{ at: g, width: 3.6, pitch: 58, depth: 4 }] },
    floors: [
      { height: 4.2, sill: 1.5, frame: '#efede6', lintel: stone, windows: [{ at: g, width: 1.6, height: 1.8, panes: [2, 1] }] },
      { height: 3.6, frame: '#efede6', lintel: stone, windows: [{ at: g - 0.6, width: 0.8, height: 1.7 }, { at: g + 0.6, width: 0.8, height: 1.7 }, { at: d, width: 0.9, height: 2.2 }] },
      attic(g),
    ],
    doors: [{ at: d, width: 1.0, height: 2.4, colour: door, glazed: true, transom: 0.4, recess: 0.2 }],
    mouldings: { courses: [{ at: 4.2, colour: stone }], plinth: { height: 1.3, colour: '#93856f' } },
    porch: { width: 2.4, depth: 2.0, posts: 2, colour: green }, steps: 6, bargeboard: green,
  };
}

const entries: StreetEntry[] = [
  {
    osm: 'w126742865', archetype: 'victorian-house', front: [-10.37, 3.15], note: '381 Huron Street',
    wall: '#6b3d32', roof: '#4b4b50', trim: '#ece7da',
    bands: [{ material: 'brick', mortar: '#9e8c7c' }],
    roofShape: { shape: 'front-gable', eave: 7.5, pitch: 42, gableFill: 'siding', gableColour: '#e4dcc8' },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.6, width: 1.6, height: 1.8, panes: [3, 2] }, { at: 4.1, width: 0.7, height: 1.8 }] },
      { height: 3.5, sill: 0.7, frame: '#e4dcc8', windows: [{ at: 1.7, width: 1.8, height: 1.7, panes: [3, 1] }, { at: 4.5, width: 1.8, height: 1.7, panes: [3, 1] }] },
      { height: 3.0, sill: 0.5, windows: [{ at: 3.35, width: 0.8, height: 1.1, panes: [2, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 5.5, width: 1.0, height: 2.4, colour: '#3a2e28', glazed: true, recess: 0.3 }],
    mouldings: { courses: [{ at: 7.3, colour: '#e4dcc8' }], plinth: { height: 1.2, colour: '#5a4c42' } },
    porch: { width: 2.4, depth: 2.2, posts: 3, colour: '#f2efe8' }, steps: 6, bargeboard: '#ece7da',
  },
  {
    osm: 'w1571233817', archetype: 'victorian-house', front: [-11.02, 3.43], note: '379 Huron Street',
    wall: '#5c3a36', roof: '#414146', trim: '#2c2a2a',
    bands: [{ material: 'brick', mortar: '#8e7c74' }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 45, gables: [{ at: 4.1, width: 3.4, pitch: 58, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.4, frame: '#e8e4dc', windows: [{ at: 4.1, width: 1.5, height: 1.8, panes: [2, 1] }] },
      { height: 3.5, frame: '#e8e4dc', windows: [{ at: 1.5, width: 0.9, height: 2.2 }, { at: 4.1, width: 1.5, height: 1.7, panes: [2, 1] }] },
      { height: 3.0, sill: 0.5, windows: [{ at: 4.1, width: 0.8, height: 1.1, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 1.5, width: 1.0, height: 2.4, colour: '#2a2524', glazed: true, recess: 0.3 }],
    mouldings: { plinth: { height: 1.2, colour: '#4a3e3a' } },
    porch: { width: 5.4, depth: 2.2, posts: 3, colour: '#2c2a2a' }, steps: 6, bargeboard: '#2c2a2a',
  },
  {
    osm: 'w1571233818', archetype: 'victorian-house', front: [-10.97, 3.21], note: '377 Huron Street',
    wall: '#2b2b2c', roof: '#3a3a3e', trim: '#1e1e1f',
    bands: [{ material: 'siding', colour: '#2b2b2c' }],
    roofShape: { shape: 'side-gable', eave: 7.8, pitch: 45, gables: [{ at: 3.6, width: 3.0, pitch: 60, depth: 3 }] },
    floors: [
      { height: 4.2, sill: 1.4, frame: '#f1efe9', windows: [{ at: 3.9, width: 1.6, height: 1.8, panes: [2, 1] }] },
      { height: 3.6, frame: '#f1efe9', windows: [{ at: 2.0, width: 1.4, height: 1.6, panes: [2, 1] }, { at: 4.2, width: 1.4, height: 1.6, panes: [2, 1] }] },
      { height: 3.0, sill: 0.5, frame: '#f1efe9', windows: [{ at: 3.6, width: 0.8, height: 1.1, lintel: 'none' }] },
    ],
    doors: [{ at: 1.5, width: 1.0, height: 2.4, colour: '#5a2e22', glazed: true, recess: 0.2 }],
    mouldings: { plinth: { height: 1.2, colour: '#5a3a32' } },
    porch: { width: 5.0, depth: 2.2, posts: 3, colour: '#1e1e1f' }, steps: 7, bargeboard: '#1e1e1f',
  },
  {
    osm: 'w126742863', archetype: 'victorian-house', front: [-11.04, 3.45], note: '375 Huron Street',
    wall: '#984435', roof: '#3f3f44', trim: '#f1efe9',
    bands: [{ material: 'brick', mortar: '#c2b09f' }],
    roofShape: { shape: 'side-gable', eave: 7.8, pitch: 45, gables: [{ at: 3.6, width: 3.6, pitch: 55, depth: 4 }] },
    floors: [
      { height: 4.2, sill: 1.4, windows: [{ at: 3.9, width: 1.5, height: 1.8, panes: [2, 1] }] },
      { height: 3.6, windows: [{ at: 1.6, width: 0.9, height: 2.2 }, { at: 3.9, width: 1.4, height: 1.6, panes: [2, 1] }] },
      { height: 3.0, sill: 0.3, windows: [{ at: 3.6, width: 0.9, height: 1.0, panes: [2, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 1.6, width: 1.0, height: 2.4, colour: '#3a2a22', glazed: true, recess: 0.2 }],
    mouldings: { plinth: { height: 1.2, colour: '#7a6a5e' } },
    porch: { width: 5.0, depth: 2.4, posts: 3, colour: '#f1efe9' }, steps: 7, bargeboard: '#f1efe9',
  },
  {
    osm: 'w43804428', archetype: 'church', front: [-22.3, 5.27], note: "383 Huron Street, St. Thomas's Anglican Church",
    wall: '#8c4432', roof: '#45474b', trim: '#c9bba3',
    bands: [{ material: 'brick', mortar: '#b5a594' }],
    roofShape: { shape: 'front-gable', eave: 4.6, pitch: 50 },
    floors: [
      { height: 4.6, windows: [] },
      { height: 3.0, sill: 0.6, windows: [{ at: 2.92, width: 0.7, height: 1.3, head: 'pointed', frame: '#c9bba3', lintel: 'none' }] },
    ],
    doors: [{ at: 2.9, width: 1.8, height: 3.0, colour: '#b5402c', head: 'pointed', panels: 3, recess: 0.4, surround: { kind: 'pilasters', colour: '#c9bba3' } }],
    mouldings: { plinth: { height: 1.0, colour: '#6b655c' } },
    parts: [
      { type: 'gableRoof', outline: [[-20.45, 0.87], [17.15, -10.33], [19.85, -1.13], [-17.65, 10.07]], height: 5.7, ridge: 'long' },
      { type: 'gableRoof', outline: [[-8.23, -8.29], [9.11, -13.49], [10.63, -8.41], [-6.7, -3.21]], height: 4.4, ridge: 'short' },
      { type: 'spire', at: [-11.65, 11.97], width: 6.0, height: 4.2, sides: 8 },
      { type: 'block', outline: [[-18.82, 6.24], [-19.28, 4.7], [-19.36, 4.73], [-18.89, 6.26]], y: 8.9, height: 2.4, colour: '#c9bba3' },
      { type: 'block', outline: [[-18.92, 5.9], [-19.18, 5.04], [-19.26, 5.06], [-19, 5.92]], y: 11.3, height: 0.45, colour: '#c9bba3' },
      { type: 'block', outline: [[-18.87, 6.07], [-19.23, 4.87], [-19.35, 4.91], [-18.98, 6.1]], y: 9.05, height: 2.05, colour: '#2b3038' },
      { type: 'block', outline: [[-18.97, 5.73], [-19.13, 5.21], [-19.24, 5.24], [-19.08, 5.77]], y: 11.1, height: 0.5, colour: '#2b3038' },
      { type: 'block', outline: [[-18.985, 5.684], [-19.116, 5.253], [-19.193, 5.276], [-19.062, 5.707]], y: 11.75, height: 0.3, colour: '#c9bba3' },
      { type: 'block', outline: [[-19.021, 5.564], [-19.08, 5.373], [-19.194, 5.408], [-19.136, 5.599]], y: 11.6, height: 0.35, colour: '#2b3038' },
    ],
  },
  pairHouse('w1346238636', [-13, 3.86], '395 Huron Street', 5.95, false, '#3d2c26'),
  pairHouse('w126742247', [-13.05, 3.68], '397 Huron Street', 6.77, true, '#2f4a3e'),
  pairHouse('w1346238637', [-12.61, 3.89], '399 Huron Street', 6.46, false, '#4a2b24'),
  pairHouse('w126742258', [-12.53, 3.5], '401 Huron Street', 6.46, true, '#3d2c26'),
  pairHouse('w1346238638', [-13.38, 3.99], '403 Huron Street', 6.71, false, '#2f4a3e'),
  pairHouse('w126742259', [-13.58, 3.53], '405 Huron Street', 7.31, true, '#4a2b24'),
  {
    osm: 'w126742252', archetype: 'victorian-house', front: [-22.16, 5.89], note: '407 Huron Street',
    wall: '#7a3828', roof: '#3c3b3f', trim: '#7a2f24',
    bands: [{ material: 'brick', mortar: '#a08474' }],
    roofShape: {
      shape: 'side-gable', eave: 8.6, pitch: 45,
      gables: [{ at: 6.7, width: 4.6, pitch: 58, depth: 5, fill: 'shingle', colour: '#6c3326' }, { at: 2.4, width: 2.2, pitch: 60, depth: 2.5 }],
    },
    floors: [
      { height: 4.4, sill: 1.6, frame: '#e8e2d6', windows: [{ at: 6.7, width: 0.9, height: 1.9, head: 'round' }, { at: 8.4, width: 0.7, height: 1.9 }] },
      { height: 4.2, frame: '#e8e2d6', windows: [{ at: 2.4, width: 0.9, height: 2.1 }, { at: 6.7, width: 1.8, height: 1.9, panes: [2, 2] }] },
      { height: 3.2, sill: 0.3, frame: '#e8e2d6', windows: [{ at: 2.4, width: 0.7, height: 0.8, lintel: 'none' }, { at: 6.7, width: 1.8, height: 1.3, panes: [3, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 2.4, width: 1.0, height: 2.5, colour: '#5a2a20', glazed: true, transom: 0.4, recess: 0.3 }],
    mouldings: { courses: [{ at: 4.4, colour: '#5e2a20' }], plinth: { height: 1.4, colour: '#6b5a50' } },
    porch: { width: 3.6, depth: 2.2, posts: 2, colour: '#7a2f24' }, steps: 7, bargeboard: '#7a2f24',
    parts: [
      { type: 'wallCladding', walls: [[20.2, -5.48]], from: 0, depth: 0.04, colour: '#a6583e' },
      { type: 'wallCladding', parts: [[10, -3]], from: 9.7, depth: 0.08, colour: '#8e8e8c' },
      { type: 'block', outline: [[21.51, -0.97], [20.56, -4.34], [20.62, -4.35], [21.57, -0.98]], y: 4.9, height: 4.35, colour: '#1c1c1e' },
      { type: 'block', outline: [[21.47, -1.11], [20.6, -4.19], [20.68, -4.21], [21.55, -1.13]], y: 5.05, height: 4.05, colour: '#3a4450' },
      { type: 'block', outline: [[21.27, -1.84], [21.24, -1.92], [21.35, -1.95], [21.37, -1.87]], y: 5.05, height: 4.05, colour: '#1c1c1e' },
      { type: 'block', outline: [[21.05, -2.61], [21.03, -2.69], [21.13, -2.72], [21.15, -2.64]], y: 5.05, height: 4.05, colour: '#1c1c1e' },
      { type: 'block', outline: [[20.83, -3.38], [20.81, -3.46], [20.92, -3.49], [20.94, -3.41]], y: 5.05, height: 4.05, colour: '#1c1c1e' },
      { type: 'block', outline: [[21.47, -1.11], [20.6, -4.19], [20.71, -4.22], [21.58, -1.14]], y: 7, height: 0.08, colour: '#1c1c1e' },
      { type: 'block', outline: [[19.43, -8.38], [18.96, -10.01], [19.02, -10.03], [19.48, -8.39]], y: 0, height: 9.3, colour: '#1c1c1e' },
      { type: 'block', outline: [[19.38, -8.52], [19.01, -9.87], [19.08, -9.89], [19.46, -8.54]], y: 2.6, height: 6.55, colour: '#3a4450' },
      { type: 'block', outline: [[19.33, -8.72], [19.06, -9.68], [19.14, -9.7], [19.41, -8.74]], y: 0, height: 2.3, colour: '#141416' },
    ],
  },
  {
    osm: 'w126742256', archetype: 'slab', front: [-11.63, 4.97], note: '409 Huron Street',
    wall: '#8e4430', roof: '#3e3e42', trim: '#d8d0c2',
    bands: [{ material: 'brick', mortar: '#b49c88' }],
    roofShape: { shape: 'hipped', pitch: 40 },
    floors: [
      { height: 3.5, sill: 1.4, frame: '#e9e5dc', windows: [{ at: 2.3, width: 2.0, height: 1.5, panes: [3, 1] }, { at: 8.5, width: 1.8, height: 1.5, panes: [3, 1] }] },
      { height: 3.0, frame: '#e9e5dc', windows: [{ at: 2.3, width: 2.0, height: 1.5, panes: [3, 1] }, { at: 4.6, width: 0.7, height: 1.4 }, { at: 6.4, width: 0.7, height: 1.4 }, { at: 8.5, width: 1.8, height: 1.5, panes: [3, 1] }] },
      { height: 2.8, frame: '#e9e5dc', windows: [{ at: 2.3, width: 2.0, height: 1.4, panes: [3, 1] }, { at: 4.6, width: 0.7, height: 1.3 }, { at: 6.4, width: 0.7, height: 1.3 }, { at: 8.5, width: 1.8, height: 1.4, panes: [3, 1] }] },
    ],
    doors: [{ at: 5.5, width: 1.2, height: 2.4, colour: '#2a2a30', glazed: true, recess: 0.4 }],
    mouldings: { plinth: { height: 1.2, colour: '#6e5e52' } },
    entrance: { canopy: '#1f2d55' },
  },
];

export default entries;
