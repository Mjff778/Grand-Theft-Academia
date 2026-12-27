import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const GRANITE = '#8c6c62';
const GRANITE_LIGHT = '#a68a7e';
const POLICE_BLUE = '#33508c';
const EDU_BRICK = '#9c8865';
const EDU_STONE = '#e4e0d4';
const LIMESTONE = '#cfc3a6';
const ODD_BRICK = '#9a4c36';
const ODD_STONE = '#d4c49e';

const entries: StreetEntry[] = [
  {
    osm: 'w22913989', archetype: 'slab', front: [5.29, 36.8], note: '40 College Street (Toronto Police Headquarters)',
    wall: GRANITE, roof: '#5a5656', trim: GRANITE_LIGHT, glass: '#2c3440', material: 'stone',
    bands: [
      { to: 8.0, material: 'stone', colour: GRANITE, mortar: GRANITE_LIGHT, window: 'none' },
      { material: 'stone', colour: GRANITE, mortar: GRANITE_LIGHT, window: { width: 1.6, height: 1.8 }, floor: 3.8, spacing: 3.1, firstSill: 1.0 },
    ],
    floors: [
      { height: 8.0, sill: 0.3, frame: POLICE_BLUE, lintel: 'none', windows: row([3.5, 8.8, 16.2, 21.5], 4.2, 5.6, { panes: [3, 4] }) },
      ...[0, 1, 2].map(() => ({ height: 3.8, sill: 1.0, frame: POLICE_BLUE, lintel: 'none' as const,
        windows: row([2.4, 4.4, 7.7, 9.7, 15.3, 17.3, 20.6, 22.6], 1.5, 1.8, { panes: [1, 2] as [number, number] }) })),
    ],
    doors: [{ at: 12.5, width: 2.8, height: 3.0, glazed: true, colour: POLICE_BLUE, recess: 0.6, transom: 1.2 }],
    mouldings: {
      pilasters: { at: [0.6, 6.2, 11.4, 13.6, 18.8, 24.4], width: 1.1, out: 0.3, colour: GRANITE, to: 8.0 },
      courses: [{ at: 8.0, height: 0.9, out: 0.35, colour: GRANITE_LIGHT }, { at: 19.4, height: 0.5, out: 0.2, colour: GRANITE_LIGHT }],
      plinth: { height: 0.5, colour: '#6e5650' },
    },
    entrance: { canopy: GRANITE_LIGHT, width: 2.8, height: 3.0 },
  },
  {
    osm: 'w150507906', archetype: 'slab', front: [4.15, 14.4], note: '22 College Street (Education House)',
    wall: EDU_BRICK, roof: '#4a4846', trim: EDU_STONE, glass: '#2a3034', material: 'brick',
    bands: [
      { to: 5.4, material: 'brick', colour: EDU_BRICK, mortar: '#b6a88c', window: 'none' },
      { material: 'brick', colour: EDU_BRICK, mortar: '#b6a88c', window: { width: 1.3, height: 1.7 }, floor: 2.82, spacing: 3.9, firstSill: 0.8 },
    ],
    floors: [
      { height: 5.4, sill: 0.5, frame: '#2e2e2c', lintel: 'none', windows: row([2.3, 6.2, 10.1, 14.0], 3.0, 3.7, { head: 'round', panes: [3, 2] }) },
      ...[0, 1, 2, 3, 4].map((i) => ({ height: 2.82, sill: 0.75, frame: EDU_STONE, lintel: EDU_STONE,
        windows: row(i === 0 ? [1.9, 5.8, 8.6, 9.75, 10.9, 13.7, 17.6] : [1.9, 5.8, 9.75, 13.7, 17.6], i === 0 ? 1.0 : 1.3, 1.7, { panes: [2, 2] as [number, number] }) })),
    ],
    doors: [{ at: 17.7, width: 2.2, height: 2.9, glazed: true, colour: '#3a2e26', recess: 0.6, transom: 0.8, head: 'round' }],
    mouldings: {
      pilasters: { at: [0.35, 4.25, 8.15, 12.05, 15.95, 19.1], width: 0.65, out: 0.4, colour: '#ecebe4', to: 4.6 },
      courses: [{ at: 4.6, height: 0.8, out: 0.3, colour: EDU_STONE }, { at: 19.0, height: 0.5, out: 0.25, colour: EDU_STONE }],
      quoins: { colour: EDU_STONE, width: 0.6, height: 0.35 },
    },
    entrance: { canopy: EDU_BRICK, width: 2.2, height: 2.9 },
  },
  {
    osm: 'm27', archetype: 'shop-row', front: [0.43, 1.33], note: '20 College Street, restaurant front (orphan massing)',
    wall: '#26282a', roof: '#3a3a3a', trim: '#1c1c1c', glass: '#30383e', material: 'metal',
    bands: [
      { to: 12.6, material: 'metal', colour: '#26282a', window: 'none' },
      { material: 'brick', colour: '#7e5442', mortar: '#9a7a68', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.2, sill: 0.3, frame: '#1c1c1c', lintel: 'none', windows: { count: 5, width: 1.55, height: 3.2, panes: [1, 2] } },
      { height: 4.0, sill: 0.4, frame: '#1c1c1c', lintel: 'none', windows: { count: 5, width: 1.55, height: 2.9, panes: [1, 2] } },
    ],
    mouldings: {
      courses: [{ at: 8.2, height: 0.9, out: 0.15, colour: '#2a2a2a' }, { at: 12.0, height: 0.5, out: 0.9, colour: '#161616' }],
    },
    shop: {
      height: 4.4, frame: '#1c1c1c', awning: '#6a2a24',
      sign: { text: 'FRANKIE\'S RESTAURANT', colour: '#1c1c1c', textColour: '#e8b04a', font: 'serif' },
      mullions: { count: 2, colour: '#1c1c1c' }, riser: { height: 0.5, colour: '#3a2a22' },
      blade: { text: 'ROOFTOP', colour: '#e6e2da', textColour: '#b0242a', at: 'left', width: 0.7, height: 1.8, y: 4.6 },
      entrance: { at: 'right', recess: 0.5, glazed: true, colour: '#1c1c1c' },
    },
  },
  {
    osm: 'w201841968', archetype: 'low-rise', front: [4.77, 14.17], note: '20 College Street',
    wall: '#7e5442', roof: '#3a3a3a', trim: '#1c1c1c', glass: '#30383e', material: 'brick',
    bands: [{ material: 'brick', colour: '#7e5442', mortar: '#9a7a68', window: { width: 1.0, height: 1.6 }, floor: 3.6 }],
    roofShape: { shape: 'flat' },
  },
  {
    osm: 'w150507907', archetype: 'shop-row', front: [4.15, 14.4], note: '14 College Street (Maple Leaf Medical Arts Building)',
    wall: LIMESTONE, roof: '#4a4846', trim: '#ddd3ba', glass: '#2a3034', material: 'stone',
    bands: [
      { to: 9.2, material: 'stone', colour: LIMESTONE, mortar: '#bcb094', window: 'none' },
      { material: 'stone', colour: LIMESTONE, mortar: '#bcb094', window: { width: 1.2, height: 1.6 }, floor: 3.35, spacing: 1.7, firstSill: 0.9 },
    ],
    floorsFrom: 4.6,
    floors: [
      { height: 4.6, sill: 0.8, frame: '#5a4a3a', lintel: 'none', windows: [
        { at: 2.6, width: 2.4, height: 2.6, panes: [3, 2] }, { at: 6.8, width: 3.4, height: 3.2, sill: 0.4, panes: [6, 4], frame: '#3e3a32' },
        { at: 11.0, width: 2.4, height: 2.6, panes: [3, 2] }] },
      ...[0, 1, 2].map(() => ({ height: 3.35, sill: 0.9, frame: '#e8e2d2', lintel: 'none' as const,
        windows: row([1.4, 2.9, 4.4, 5.9, 7.4, 8.9, 10.4, 11.9], 1.15, 1.6, { panes: [2, 2] as [number, number] }) })),
    ],
    mouldings: {
      pilasters: { at: [0.5, 13.1], width: 1.0, out: 0.3, colour: '#d6cbb0', to: 9.2 },
      courses: [{ at: 9.2, height: 1.0, out: 0.35, colour: '#d6cbb0' }],
      cornice: { colour: '#d6cbb0', height: 0.7, out: 0.5 },
      plinth: { height: 0.6, colour: '#b8ab8e' },
    },
    doors: [{ at: 6.8, width: 1.8, height: 3.0, glazed: true, colour: '#4a3e30', recess: 0.6, transom: 0.6 }],
    shop: { height: 4.6, frame: '#3a3a3a' },
    shops: [
      { from: 0.8, to: 4.4, sign: { text: 'CORNER CARE PHARMACY', colour: '#f2efe6', textColour: '#2a3a7a', weight: 'bold' }, signHeight: 0.7, door: { at: 2.9 } },
      { from: 9.2, to: 12.8, fascia: '#5a4a3a' },
    ],
    parts: [
      { type: 'block', outline: [[2.534, 15.018], [3.302, 14.794], [3.526, 15.562], [2.758, 15.786]], height: 9.2, y: 0, colour: '#d6cbb0' },
      { type: 'block', outline: [[5.034, 14.298], [5.802, 14.074], [6.026, 14.842], [5.258, 15.066]], height: 9.2, y: 0, colour: '#d6cbb0' },
    ],
  },
  {
    osm: 'w61760101', archetype: 'shop-row', front: [2.08, 10.25], note: '450 Yonge Street (Oddfellows Hall)',
    wall: ODD_BRICK, roof: '#3e3a3a', trim: ODD_STONE, glass: '#2a2e30', material: 'brick',
    bands: [
      { to: 4.6, material: 'brick', colour: ODD_BRICK, mortar: '#b8a48a', window: 'none' },
      { material: 'brick', colour: ODD_BRICK, mortar: '#b8a48a', window: { width: 1.1, height: 1.8 }, floor: 3.4, spacing: 3.0, firstSill: 0.9 },
    ],
    floors: [
      { height: 3.5, sill: 0.9, frame: '#ece6d8', lintel: ODD_STONE, windows: row([2.0, 5.4, 9.0, 12.4, 16.0, 19.4, 23.0, 26.4, 30.2, 33.2], 1.1, 1.9, { head: 'segment', panes: [1, 2] }) },
      { height: 3.4, sill: 0.9, frame: '#ece6d8', lintel: ODD_STONE, windows: row([2.0, 5.4, 9.0, 12.4, 16.0, 19.4, 23.0, 26.4, 30.2, 33.2], 1.1, 1.8, { panes: [1, 2] }) },
      { height: 3.2, sill: 0.8, frame: '#ece6d8', lintel: ODD_STONE, windows: row([2.0, 5.4, 9.0, 12.4, 16.0, 19.4, 23.0, 26.4, 30.2, 33.2], 1.0, 1.7, { head: 'round', panes: [1, 2] }) },
    ],
    mouldings: {
      courses: [{ at: 4.6, height: 0.3, out: 0.12, colour: ODD_STONE }, { at: 8.0, height: 0.2, out: 0.06, colour: ODD_STONE }, { at: 11.4, height: 0.2, out: 0.06, colour: ODD_STONE }],
      cornice: { colour: '#7e3a2a', height: 0.5, out: 0.3 },
      plinth: { height: 0.4, colour: ODD_STONE },
    },
    roofShape: { shape: 'flat' },
    shop: { height: 4.6, frame: '#1c1c1c', riser: { height: 0.5, material: 'brick', colour: ODD_BRICK } },
    shops: [
      { from: 0.4, to: 8.0, sign: { text: 'BLUE TABLE CAFE', colour: '#1c1c1c', textColour: '#e6e6e6' }, door: { at: 5.6 } },
      { from: 8.4, to: 14.6, sign: { text: 'CLEAR SIGHT OPTICAL', colour: '#1c1c1c', textColour: '#d8d8d8' }, door: { at: 1.1 } },
      { from: 15.0, to: 21.0, sign: { text: 'COLLEGE EYE CARE', colour: '#1c1c1c', textColour: '#d8d8d8' }, door: { at: 5.0 } },
      { from: 21.4, to: 34.6, sign: { text: 'KYOTO SMOKE CANNABIS', colour: '#1c1c1c', textColour: '#ffffff', weight: 'bold' }, door: { at: 10.8 } },
      { wall: [19.48, -4.85], from: 0.2, to: 2.75, sign: { text: 'KYOTO SMOKE', colour: '#1c1c1c', textColour: '#ffffff', weight: 'bold' } },
      { wall: [19.48, -4.85], from: 3.05, to: 5.9, sign: { text: 'KYOTO SMOKE', colour: '#1c1c1c', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.2 } },
      { wall: [19.48, -4.85], from: 8.3, to: 12.65, sign: { text: 'ego japan', colour: '#1c1c1c', textColour: '#e2382c', weight: 'bold' }, door: { at: 1.0 } },
      { wall: [19.48, -4.85], from: 12.95, to: 15.45, sign: { text: 'ego japan', colour: '#1c1c1c', textColour: '#e2382c', weight: 'bold' } },
    ],
    parts: [
      { type: 'dormers', at: [[-8.97, 13.5], [-2.26, 11.52], [4.46, 9.54], [11.17, 7.56]], width: 3.6, body: 1.0, gable: 2.6, depth: 3.0,
        window: { width: 1.4, height: 1.5, sill: 0.3, glass: '#2a2e30' } },
      { type: 'pinnacle', at: [[-8.97, 13.5], [-2.26, 11.52], [4.46, 9.54], [11.17, 7.56]], width: 0.35, height: 1.2, y: 19.7 },
      { type: 'battlements', parts: [[18.9, 2.2], [15.5, -10]], height: 0.9, merlon: 0.7, gap: 0.5 },
    ],
  },
];

export default entries;
