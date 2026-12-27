import type { StreetEntry } from '../appearance/street-profile.ts';

const WINDOWS_181 = [
  { at: 1.55, width: 0.95, height: 1.55 },
  { at: 3.95, width: 0.95, height: 1.55 },
  { at: 6.95, width: 0.95, height: 1.55 },
  { at: 9.35, width: 0.95, height: 1.55 },
];
const WINDOWS_185 = [
  { at: 1.55, width: 0.95, height: 1.6 },
  { at: 3.9, width: 0.95, height: 1.6 },
  { at: 6.75, width: 0.95, height: 1.6 },
  { at: 9.1, width: 0.95, height: 1.6 },
];

const entries: StreetEntry[] = [
  {
    osm: 'w328900137', archetype: 'shop-row', front: [-4.5, -15.5], note: '171 College Street',
    wall: '#dcd4c3', roof: '#4a4a48', trim: '#1f2123', glass: '#1d2326', material: 'painted-brick',
    bands: [
      { to: 3.9, material: 'brick', colour: '#6f5747', mortar: '#b6a592', window: 'none' },
      { material: 'painted-brick', colour: '#dcd4c3', mortar: '#c8bfae', window: { width: 1.0, height: 1.6 }, floor: 3.2, spacing: 2.2, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    mouldings: { cornice: { colour: '#26282a', height: 0.45, out: 0.12 } },
    shop: {
      height: 3.9, frame: '#1b1d1f', panes: 2,
      sign: { text: 'THE BRASS BOOT', colour: '#e8e3d8', textColour: '#5f3427', font: 'serif', weight: 'bold' },
      riser: { height: 0.55, colour: '#6a5142', material: 'brick' },
      mullions: { count: 2, colour: '#1b1d1f' },
    },
    doors: [{ at: 5.7, width: 1.1, height: 2.5, colour: '#1b1d1f', glazed: true, recess: 0.3 }],
    floorsFrom: 3.9,
    floors: [
      {
        height: 3.9, sill: 0.85, frame: '#232527', lintel: 'none',
        windows: [
          { at: 1.45, width: 0.9, height: 2.05 },
          { at: 2.5, width: 0.9, height: 2.05 },
          { at: 3.55, width: 0.9, height: 2.05 },
          { at: 4.6, width: 0.9, height: 2.05 },
          { at: 5.65, width: 0.9, height: 2.05 },
        ],
      },
    ],
  },

  {
    osm: 'w62049195', archetype: 'shop-row', front: [1, -11], note: '179 College Street',
    wall: '#8d5a44', roof: '#4b4b49', trim: '#e9e3d6', glass: '#2b3237', material: 'brick',
    bands: [
      { to: 3.9, material: 'brick', colour: '#8d5a44', mortar: '#b7a48f', window: 'none' },
      { material: 'brick', colour: '#8d5a44', mortar: '#b7a48f', window: { width: 1.0, height: 1.6 } },
    ],
    roofShape: {
      shape: 'hipped', eave: 9.1, pitch: 25,
      gables: [{ at: 3.0, width: 4.8, pitch: 48, fill: 'brick', colour: '#87543f' }],
    },
    mouldings: { cornice: { colour: '#d8d1c2', height: 0.35, out: 0.18 } },
    shop: { height: 3.9, frame: '#efe9da', riser: { height: 0.45, colour: '#9a9082', material: 'stone' } },
    shops: [
      {
        from: 4.9, to: 11.4, height: 3.7, frame: '#efe9da',
        sign: { text: 'BEAN THERE', colour: '#1c1b19', textColour: '#c9a25c', font: 'sans', weight: 'bold' },
        riser: { height: 0.45, colour: '#9a9082', material: 'stone' },
        mullions: { count: 1, colour: '#1f2022' },
        door: { at: 1.2, width: 1.05, height: 2.35, colour: '#1c1b19' },
      },
    ],
    doors: [{ at: 3.45, width: 1.0, height: 2.3, colour: '#5c2b24', recess: 0.25 }],
    floorsFrom: 0,
    floors: [
      { height: 3.9, sill: 0.9, frame: '#e9e3d6', lintel: 'none', windows: [{ at: 1.9, width: 1.35, height: 1.8 }] },
      {
        height: 2.6, sill: 0.85, frame: '#e9e3d6', lintel: 'none',
        windows: [
          { at: 1.8, width: 0.98, height: 1.6 },
          { at: 4.0, width: 0.98, height: 1.6 },
          { at: 6.7, width: 0.98, height: 1.6 },
          { at: 9.0, width: 0.98, height: 1.6 },
        ],
      },
      {
        height: 2.6, sill: 0.85, frame: '#e9e3d6', lintel: 'none',
        windows: [
          { at: 1.8, width: 0.98, height: 1.6 },
          { at: 4.0, width: 0.98, height: 1.6 },
          { at: 6.7, width: 0.98, height: 1.6 },
          { at: 9.0, width: 0.98, height: 1.6 },
        ],
      },
    ],
  },

  {
    osm: 'w62049197', archetype: 'shop-row', front: [-6.5, -9], note: '181-183 College Street',
    wall: '#e4e1d8', roof: '#404447', trim: '#efebe2', glass: '#282e33', material: 'painted-brick',
    bands: [
      { to: 3.6, material: 'painted-brick', colour: '#e4e1d8', mortar: '#cfc8ba', window: 'none' },
      { material: 'painted-brick', colour: '#e4e1d8', mortar: '#cfc8ba', window: { width: 1.0, height: 1.6 } },
    ],
    roofShape: {
      shape: 'side-gable', eave: 8.2, pitch: 13,
      gableFill: 'painted-brick', gableColour: '#e4e1d8',
      gables: [
        { at: 2.75, width: 4.9, pitch: 52, fill: 'painted-brick', colour: '#e6e3da' },
        { at: 8.55, width: 4.9, pitch: 38, fill: 'painted-brick', colour: '#e2dfd6' },
      ],
    },
    mouldings: { cornice: { colour: '#d6d0c3', height: 0.3, out: 0.18 } },
    shop: { height: 3.6, frame: '#f2efe6', riser: { height: 0.55, colour: '#d9d4c7', material: 'stone' } },
    shops: [
      {
        from: 0.5, to: 5.4, height: 3.6, frame: '#f2efe6', fill: '#dedacf',
        sign: { text: 'CHILI SPICE LAB', colour: '#c8202a', textColour: '#ffffff', font: 'sans', weight: 'bold' },
        riser: { height: 0.6, colour: '#e9e5da', material: 'stone' },
      },
      {
        from: 5.8, to: 10.8, height: 3.6, frame: '#f2efe6',
        sign: { text: 'ST CLAIR DENTAL', colour: '#1f8fc4', textColour: '#ffffff', font: 'sans', weight: 'bold' },
        riser: { height: 0.6, colour: '#e9e5da', material: 'stone' },
        mullions: { count: 1, colour: '#2b2d2d' },
      },
    ],
    doors: [
      { at: 4.85, width: 1.0, height: 2.35, colour: '#f2efe6', panels: 2, recess: 0.2 },
      { at: 6.35, width: 1.05, height: 2.35, colour: '#232525', glazed: true, recess: 0.25 },
    ],
    floorsFrom: 0,
    floors: [
      { height: 3.6, sill: 0.9, frame: '#efebe2', lintel: 'none', windows: [] },
      { height: 2.4, sill: 0.85, frame: '#efebe2', lintel: 'none', windows: WINDOWS_181 },
      {
        height: 2.2, sill: 0.8, frame: '#efebe2', lintel: 'none',
        windows: WINDOWS_181.map((w) => ({ ...w, height: 1.4 })),
      },
    ],
  },

  {
    osm: 'w62049194', archetype: 'shop-row', front: [0, -12], note: '185-187 College Street',
    wall: '#d9c9a8', roof: '#3f4346', trim: '#2f4f78', glass: '#27313a', material: 'painted-brick',
    bands: [
      { to: 3.5, material: 'painted-brick', colour: '#d9c9a8', mortar: '#b8a98a', window: 'none' },
      { material: 'painted-brick', colour: '#d9c9a8', mortar: '#b8a98a', window: { width: 1.0, height: 1.6 } },
    ],
    roofShape: {
      shape: 'side-gable', eave: 8.5, pitch: 13,
      gableFill: 'painted-brick', gableColour: '#d9c9a8',
      gables: [
        { at: 2.6, width: 4.9, pitch: 54, fill: 'brick', colour: '#8e4a3b' },
        { at: 8.45, width: 4.7, pitch: 42, fill: 'painted-brick', colour: '#d9c9a8' },
      ],
    },
    mouldings: { cornice: { colour: '#1f3a5c', height: 0.25, out: 0.15 } },
    shop: { height: 3.5, frame: '#2f5478', riser: { height: 0.55, colour: '#8f8a7a', material: 'stone' } },
    shops: [
      {
        from: 0.5, to: 5.35, height: 3.5, frame: '#2f5478',
        sign: { text: 'DEAR BAMBOO', colour: '#1d5c33', textColour: '#f1eee3', font: 'serif', weight: 'bold' },
        riser: { height: 0.5, colour: '#7c7768', material: 'stone' },
        mullions: { count: 1, colour: '#1c2a24' },
      },
      {
        from: 5.75, to: 10.8, height: 3.5, frame: '#1b1b1b',
        sign: { text: 'BURRITO BEAST', colour: '#1a1a1a', textColour: '#e9e5df', font: 'sans', weight: 'bold' },
        riser: { height: 0.5, colour: '#7c7768', material: 'stone' },
        mullions: { count: 1, colour: '#1b1b1b' },
      },
    ],
    doors: [
      { at: 4.55, width: 1.05, height: 2.35, colour: '#1c2c25', glazed: true, recess: 0.25 },
      { at: 6.35, width: 1.0, height: 2.3, colour: '#1b1b1b', glazed: true, recess: 0.25 },
    ],
    floorsFrom: 0,
    floors: [
      { height: 3.5, sill: 0.9, frame: '#efe9da', lintel: 'none', windows: [] },
      { height: 2.5, sill: 0.85, frame: '#2c3138', lintel: 'none', windows: WINDOWS_185 },
      { height: 2.5, sill: 0.85, frame: '#2c3138', lintel: 'none', windows: WINDOWS_185 },
    ],
  },
];

export default entries;
