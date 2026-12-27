/**
 * Everything printed on the food truck, drawn by code on one sheet: the menu board with its dishes, the words, the signs,
 * the QR code, the plates. One sheet is one texture and one draw for the whole livery. Nothing here is a real business:
 * the name and the handle are made up. The QR code is a working one, the user's own (a YouTube video), kept cell by cell.
 */
import type { BufferGeometry } from 'three';
import type { PrintedSheet } from './model.ts';

/** White paint in bright sun: lighter than this and the side burns out, its lettering with it. */
export const WHITE = '#acafb1';
export const RED = '#b01c26';
const INK = '#23262b';
const YELLOW = '#f2c230';
const SIZE = 2048;

/** A place on the sheet in pixels, from its top left corner. */
interface Region { x: number; y: number; w: number; h: number }
export const REGIONS = {
  board: { x: 0, y: 0, w: 1840, h: 728 },
  hazard: { x: 1856, y: 0, w: 190, h: 190 },
  cartons: { x: 1856, y: 206, w: 190, h: 156 },
  words: { x: 0, y: 744, w: 720, h: 726 },
  social: { x: 736, y: 744, w: 1000, h: 230 },
  plate: { x: 736, y: 1174, w: 340, h: 170 },
  brand: { x: 736, y: 1372, w: 1312, h: 228 },
  order: { x: 0, y: 1486, w: 320, h: 260 },
  pickUp: { x: 336, y: 1486, w: 320, h: 260 },
  notice: { x: 736, y: 1616, w: 420, h: 380 },
  scan: { x: 1172, y: 1616, w: 392, h: 432 },
} as const satisfies Record<string, Region>;
export type RegionName = keyof typeof REGIONS;

const MENU = ['GYROS', 'SHAWARMA', 'GREEK FRIES', 'FALAFEL'] as const;
const DISHES = [
  'CHICKEN GYRO', 'LAMB GYRO', 'FALAFEL WRAP', 'SHAWARMA', 'BAKLAVA',
  'GYRO PLATE', 'MIXED PLATE', 'KEBAB PLATE', 'RICE BOWL', 'VEGGIE PLATE',
  'GREEK FRIES', 'GREEK SALAD', 'HUMMUS', 'DOLMAS', 'PITA & DIP',
] as const;
/** What the truck says, for the tests: the sheet itself needs a canvas. */
export const FOOD_TRUCK_WORDS: readonly string[] = ['CAMPUS GRILL', ...MENU, 'ORDER HERE', 'PICK UP HERE', 'SCAN MENU', '@CAMPUSGRILL', ...DISHES];

/** The patch's uv (0–1 over it) moved to its region of the sheet. */
export function printed(patch: BufferGeometry, name: RegionName): BufferGeometry {
  const r = REGIONS[name], uv = patch.getAttribute('uv');
  // Half a pixel in, so that no neighbour bleeds over the edge.
  for (let k = 0; k < uv.count; k++) {
    uv.setXY(k, (r.x + 0.5 + uv.getX(k) * (r.w - 1)) / SIZE, 1 - (r.y + 0.5 + (1 - uv.getY(k)) * (r.h - 1)) / SIZE);
  }
  return patch;
}

type Ctx = CanvasRenderingContext2D;
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const SLAB = 'Rockwell, "Roboto Slab", Georgia, serif';

/** The same numbers every time: a drawing must not differ from one load to the next. */
function random(seed: number): () => number {
  let s = seed * 7919 + 17;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** A line of capitals `cap` px high standing on `y`, squeezed only when it is wider than `most`. */
function line(ctx: Ctx, text: string, x: number, y: number, cap: number, most: number, colour: string, font = SANS, weight = 600, align: 'left' | 'center' = 'left'): void {
  ctx.save();
  ctx.font = `${weight} ${cap / 0.715}px ${font}`;
  ctx.fillStyle = colour;
  const wide = ctx.measureText(text).width, squeeze = Math.min(1, most / wide);
  ctx.translate(align === 'center' ? x - (wide * squeeze) / 2 : x, y);
  ctx.scale(squeeze, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, turn: number, colour: string): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fill();
}

const MEAT = ['#8a4f2a', '#a5652f', '#6f3b1f', '#b97a3e'], LEAF = ['#5f8f35', '#7fae45', '#3f6f2a'];
const FILLINGS: readonly (readonly string[])[] = [
  [...MEAT, ...LEAF, '#c83a2a'], [...MEAT, '#c83a2a', '#e8dcc0'], ['#8b6a2c', '#a07d38', ...LEAF, '#c83a2a'], [...MEAT, ...LEAF], ['#c98a35', '#e0ac55', '#a8672a'],
  [...MEAT, '#eadfb8', '#eadfb8'], [...MEAT, ...LEAF, '#eadfb8'], ['#7a3f22', '#93522b', '#eadfb8', '#c83a2a'], ['#efe4c2', '#e6d6a4', ...MEAT], [...LEAF, '#c83a2a', '#efe4c2'],
  ['#e2b04a', '#efc560', '#d39a38'], [...LEAF, '#c83a2a', '#f1efe6'], ['#dcc48e', '#e6d3a5', '#cfb277'], ['#4e6a2b', '#62803a', '#3f5722'], ['#d9b377', '#e7c891', '#c2955a'],
];

/** A dish in its tray on a blue ground: the kind of small photograph a truck's menu board is full of. */
function dish(ctx: Ctx, r: Region, k: number): void {
  const rnd = random(k + 3), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  const ground = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  ground.addColorStop(0, '#2c5f9e');
  ground.addColorStop(1, '#173a6b');
  ctx.fillStyle = ground;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  blob(ctx, cx + 3, cy + 7, r.w * 0.43, r.h * 0.37, 0, 'rgba(5,15,35,0.45)');
  blob(ctx, cx, cy, r.w * 0.43, r.h * 0.37, 0, k < 5 ? '#c9b183' : '#c9c8c3');
  blob(ctx, cx, cy, r.w * 0.37, r.h * 0.31, 0, k < 5 ? '#d6b57a' : '#b5b2a8');
  const colours = FILLINGS[k]!;
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.9;
    blob(ctx, cx + Math.cos(a) * d * r.w * 0.31, cy + Math.sin(a) * d * r.h * 0.26, 4 + rnd() * 9, 3 + rnd() * 5, rnd() * 3, colours[Math.floor(rnd() * colours.length)]!);
  }
  if (k % 5 !== 4) {
    ctx.strokeStyle = 'rgba(250,247,236,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) ctx.lineTo(cx + (i / 3 - 1) * r.w * 0.27, cy + (i % 2 ? 1 : -1) * r.h * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

/** The upright spit of meat on the board's left. */
function spit(ctx: Ctx, cx: number, top: number, high: number): void {
  const rnd = random(91);
  ctx.fillStyle = '#9aa0a5';
  ctx.fillRect(cx - 5, top - 34, 10, high + 80);
  const half = (u: number): number => 74 - 34 * u + 6 * Math.sin(u * 26);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) ctx.lineTo(cx - half(i / 40), top + (high * i) / 40);
  for (let i = 40; i >= 0; i--) ctx.lineTo(cx + half(i / 40), top + (high * i) / 40);
  ctx.closePath();
  const shade = ctx.createLinearGradient(cx - 74, 0, cx + 74, 0);
  for (const [at, c] of [[0, '#5a2c14'], [0.35, '#b56a33'], [0.6, '#9a5327'], [1, '#4a2410']] as const) shade.addColorStop(at, c);
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 240; i++) blob(ctx, cx - 74 + rnd() * 148, top + rnd() * high, 8 + rnd() * 20, 2 + rnd() * 4, (rnd() - 0.5) * 0.5, ['rgba(60,25,8,0.45)', 'rgba(215,140,75,0.5)', 'rgba(120,55,22,0.5)'][i % 3]!);
  ctx.restore();
  blob(ctx, cx, top + high + 44, 92, 16, 0, '#b9bec2');
}

function board(ctx: Ctx, r: Region): void {
  ctx.fillStyle = '#b2b5b7';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  spit(ctx, r.x + 150, r.y + 74, 350);
  // Two rows of five beside the spit, then the last row along the foot.
  const wide = 276, tall = 150, gap = 24, left = r.x + 320;
  DISHES.forEach((name, k) => {
    const x = left + (k % 5) * (wide + gap), y = r.y + 46 + Math.floor(k / 5) * (tall + 82);
    line(ctx, name, x + wide / 2, y - 9, 20, wide, INK, SANS, 700, 'center');
    dish(ctx, { x, y, w: wide, h: tall }, k);
    line(ctx, `$${8 + ((k * 5) % 9)}.99`, x + wide / 2, y + tall + 28, 17, wide, RED, SANS, 700, 'center');
  });
  line(ctx, 'HALAL', r.x + 150, r.y + 572, 34, 200, RED, SANS, 800, 'center');
  line(ctx, 'MADE FRESH DAILY', r.x + 150, r.y + 612, 17, 210, INK, SANS, 600, 'center');
}

/** The QR code under SCAN MENU, a row of cells a string: # is dark. Every cell counts, so it is data, not a picture. */
export const QR_CODE: readonly string[] = [
  '#######...#..###.##..#....#...#######',
  '#.....#.#..####.#.....#.....#.#.....#',
  '#.###.#.#....#####....####.#..#.###.#',
  '#.###.#..#..#.#..###..##.###..#.###.#',
  '#.###.#........###.#..####.#..#.###.#',
  '#.....#..#.####..###.##.#.#...#.....#',
  '#######.#.#.#.#.#.#.#.#.#.#.#.#######',
  '.........###..##.#.#..##.####........',
  '.###.##..##....#.#.##..#.###......##.',
  '....##.#..#.#.####.#####.#.#..####...',
  '...##.#.#.#..##.....#.##.#..##.......',
  '.###......####.#...#.....##.#...#.###',
  '#...###.#...####.##.####.######...#.#',
  '#.#.....###.##...#.##.#.##.##.###.###',
  '....###...#...#...#...#.##..#..##.##.',
  '.###...#....###.###.###...#.####.....',
  '##.#####.##...#.#..#...##...#..#####.',
  '##.##..#.#.#.#.###.......###.##..##.#',
  '.....##.####......#..##...##.##....##',
  '..####.#.##....#.####.##..#.##.##..#.',
  '#.....#...#..#######.##...#.##..#....',
  '.#..##..#.##..##...###........##.####',
  '....#.######.....####..##.#..#..##...',
  '...#....##.#.#.##.#......#####....###',
  '.#..#.#.#..#.#####.....#......#...###',
  '..###..##..#.#..###.#.####..#...#.#.#',
  '.#######.#.#...##.#.#...##.##..#..##.',
  '#...#..#..#.#.#..#####.#..#.##.#...#.',
  '.....##...##...##.#.##.###.#######..#',
  '........#.#..#.#.##..#.###.##...###.#',
  '#######..#..#.#..###..#..##.#.#.##.##',
  '#.....#.#.#.##.....#.#..#...#...##.##',
  '#.###.#..##.###...###..#..#.######.##',
  '#.###.#.##...##......#...#....#...##.',
  '#.###.#.###.#.#.##...##...#.#.######.',
  '#.....#.#.##.#####.#..####.#.#...##..',
  '#######..#..#..####.####..##.#.######',
];
/** The white margin a reader needs round the code, in cells. */
const QUIET = 4;

/** The code on its white label, `cell` px a cell: whole pixels, so that its edges stay sharp. */
function code(ctx: Ctx, x: number, y: number, cell: number): void {
  const size = (QR_CODE.length + 2 * QUIET) * cell;
  ctx.fillStyle = '#a3a6a8';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#0b0c0e';
  QR_CODE.forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '#') ctx.fillRect(x + (QUIET + i) * cell, y + (QUIET + j) * cell, cell, cell);
  }));
}

function sign(ctx: Ctx, r: Region, top: string, foot: string): void {
  ctx.fillStyle = '#b3161f';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#f0e9e2';
  ctx.lineWidth = 7;
  ctx.strokeRect(r.x + 14, r.y + 14, r.w - 28, r.h - 28);
  line(ctx, top, r.x + r.w / 2, r.y + 118, 70, r.w - 56, '#f7f2ec', SLAB, 800, 'center');
  line(ctx, foot, r.x + r.w / 2, r.y + 214, 70, r.w - 56, '#f7f2ec', SLAB, 800, 'center');
}

/** The notices taped in the window: two green and white sheets and a card. */
function notice(ctx: Ctx, r: Region): void {
  for (const [x, y, w, h, head] of [[0, 0, 200, 380, '#2f8f46'], [216, 0, 204, 380, '#2f7f8f']] as const) {
    ctx.fillStyle = '#aeb0ac';
    ctx.fillRect(r.x + x, r.y + y, w, h);
    ctx.fillStyle = head;
    ctx.fillRect(r.x + x + 14, r.y + y + 46, w - 28, 120);
    blob(ctx, r.x + x + w / 2, r.y + y + 106, 40, 40, 0, '#e9f2ea');
    ctx.fillStyle = '#7b8387';
    for (let i = 0; i < 8; i++) ctx.fillRect(r.x + x + 16, r.y + y + 190 + i * 22, (w - 32) * (i % 3 === 2 ? 0.6 : 1), 7);
  }
}

function social(ctx: Ctx, r: Region): void {
  // A speech bubble and a map pin, our own marks.
  for (const [k, hex] of [[0, RED], [1, '#24508f']] as const) {
    const x = r.x + 10 + k * 150;
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.roundRect(x, r.y + 8, 124, 124, 28);
    ctx.fill();
  }
  ctx.fillStyle = '#f4f2ee';
  ctx.beginPath();
  ctx.roundRect(r.x + 36, r.y + 38, 72, 48, 14);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r.x + 50, r.y + 82);
  ctx.lineTo(r.x + 50, r.y + 108);
  ctx.lineTo(r.x + 76, r.y + 84);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r.x + 222, r.y + 58, 30, Math.PI * 0.85, Math.PI * 0.15);
  ctx.lineTo(r.x + 222, r.y + 114);
  ctx.fill();
  blob(ctx, r.x + 222, r.y + 58, 12, 12, 0, '#24508f');
  line(ctx, '@CAMPUSGRILL', r.x + 10, r.y + 212, 52, 960, INK, SANS, 500);
}

function draw(ctx: Ctx): void {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const r = REGIONS;
  board(ctx, r.board);
  MENU.forEach((word, i) => line(ctx, word, r.words.x + 6, r.words.y + 112 + i * 205, 94, r.words.w - 12, RED, SANS, 500));
  line(ctx, 'CAMPUS GRILL', r.brand.x + r.brand.w / 2, r.brand.y + 178, 132, r.brand.w - 30, RED, SLAB, 800, 'center');
  social(ctx, r.social);
  ctx.fillStyle = '#b3161f';
  ctx.fillRect(r.scan.x, r.scan.y, r.scan.w, 84);
  line(ctx, 'SCAN MENU', r.scan.x + r.scan.w / 2, r.scan.y + 63, 43, r.scan.w - 30, YELLOW, SLAB, 800, 'center');
  code(ctx, r.scan.x + 38, r.scan.y + 104, 7);
  sign(ctx, r.order, 'ORDER', 'HERE');
  sign(ctx, r.pickUp, 'PICK UP', 'HERE');
  notice(ctx, r.notice);
  // The gas locker's diamond.
  ctx.save();
  ctx.translate(r.hazard.x + 95, r.hazard.y + 95);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = INK;
  ctx.fillRect(-62, -62, 124, 124);
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 5;
  ctx.strokeRect(-52, -52, 104, 104);
  ctx.restore();
  line(ctx, 'GAS', r.hazard.x + 95, r.hazard.y + 108, 30, 90, WHITE, SANS, 700, 'center');
  ctx.fillStyle = '#e9edf0';
  ctx.fillRect(r.plate.x, r.plate.y, r.plate.w, r.plate.h);
  line(ctx, 'GRILL', r.plate.x + r.plate.w / 2, r.plate.y + 128, 84, r.plate.w - 60, '#27478a', SANS, 600, 'center');
  ctx.fillStyle = '#b87843';
  ctx.fillRect(r.cartons.x, r.cartons.y, r.cartons.w, r.cartons.h);
  line(ctx, 'TIPS', r.cartons.x + 95, r.cartons.y + 98, 46, 160, '#3a2412', SANS, 800, 'center');
}

export const FOOD_TRUCK_SHEET: PrintedSheet = { name: 'food-truck livery', size: SIZE, draw };
