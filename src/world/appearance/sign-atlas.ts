import type { SignSink } from './archetype-registry.ts';
import type { SignSpec } from './street-profile.ts';
import type { Wall } from './walls.ts';

/** Pure TypeScript (no three, no DOM): the checks, the atlas layout and the quads of the shop signs. The canvas side is world/sign-texture.ts. */

/** A sign stands this far (m) out of its wall. */
export const SIGN_OFFSET = 0.05;
export const SIGN_MAX_CHARS = 40;
/** The size of one atlas cell, px: every sign is drawn into one cell and stretched onto its board. */
export const SIGN_CELL = { width: 512, height: 64 } as const;
/**
 * The atlas, px, grows with the signs: square at `width` until it is full, then `wide` and as high as its rows need, up to
 * `maxHeight` (1,023 signs; 8192 is what WebGPU promises on every device). A sheet of 4096 × 2880 (354 signs) takes 63 MB
 * of video memory with its mipmaps, the square one 22 MB.
 */
export const SIGN_ATLAS = { width: 2048, wide: 4096, maxHeight: 8192 } as const;
/** The cell's width over its height; a sign of another shape has its text squeezed in the cell to look undistorted on the board. */
export const CELL_ASPECT = SIGN_CELL.width / SIGN_CELL.height;
/** The grey of a board whose own `colour` is unusable. */
export const NEUTRAL_BOARD = '#808080';
/** The cell kept solid white, which plain boards (no text) sample; the board's colour comes from its vertex colour. */
export const PLAIN_CELL = { x: 0, y: 0 } as const;

const HEX = /^#[0-9a-fA-F]{6}$/;
const PRINTABLE_ASCII = /^[\x20-\x7e]+$/;

/** A sign plus the aspect (width / height) of the board it is drawn for; the default is the cell's own. */
export type SignFace = SignSpec & { aspect?: number };
export interface AtlasCell { x: number; y: number }
export interface AtlasSize { width: number; height: number }
type Vec3 = readonly [number, number, number];

/** What is wrong with a sign: text of 1-40 printable ASCII characters, both colours `#rrggbb`. Empty means fine. */
export function signProblems(s: SignSpec): string[] {
  const problems: string[] = [];
  if (typeof s.text !== 'string' || s.text.length < 1 || s.text.length > SIGN_MAX_CHARS) {
    problems.push(`sign text must be 1-${SIGN_MAX_CHARS} characters`);
  } else if (!PRINTABLE_ASCII.test(s.text)) {
    problems.push(`sign text "${s.text}" must be printable ASCII (English only)`);
  }
  if (typeof s.colour !== 'string' || !HEX.test(s.colour)) problems.push(`sign colour ${JSON.stringify(s.colour)} must be #rrggbb`);
  if (typeof s.textColour !== 'string' || !HEX.test(s.textColour)) problems.push(`sign textColour ${JSON.stringify(s.textColour)} must be #rrggbb`);
  return problems;
}

/** The aspect of a board, in steps of 0.5 so boards of nearly the same shape share a cell. */
export function signAspect(width: number, height: number): number {
  const a = width / height;
  if (!Number.isFinite(a) || a <= 0) return CELL_ASPECT;
  return Math.min(64, Math.max(0.5, Math.round(a * 2) / 2));
}

/** What makes two signs the same picture: text, colours, font, weight and board shape. */
export function signKey(s: SignFace): string {
  return [s.font ?? 'sans', s.weight ?? 'regular', s.colour, s.textColour, s.aspect ?? CELL_ASPECT, s.text].join('|');
}

/** The colour of a plain board: the sign's own colour, or a neutral grey when that is unusable. */
export function plainColour(s: SignSpec): string {
  return typeof s.colour === 'string' && HEX.test(s.colour) ? s.colour : NEUTRAL_BOARD;
}

/** The size of the atlas that holds every distinct drawable sign and the plain cell, as far as it may grow (SIGN_ATLAS). */
export function atlasSizeFor(signs: readonly SignFace[], cell: { width: number; height: number }): AtlasSize {
  const cells = new Set(signs.filter((s) => signProblems(s).length === 0).map(signKey)).size + 1;
  const { width, wide, maxHeight } = SIGN_ATLAS;
  if (cells <= Math.floor(width / cell.width) * Math.floor(width / cell.height)) return { width, height: width };
  const rows = Math.ceil(cells / Math.floor(wide / cell.width));
  return { width: wide, height: Math.min(maxHeight, Math.max(width, rows * cell.height)) };
}

/**
 * Gives every distinct drawable sign (by signKey) a cell of the atlas, in order of first appearance. The cell at
 * PLAIN_CELL is kept for plain boards and never handed out. A sign with problems gets no cell and is reported once;
 * when the atlas is full the rest get none either and one warning says so. A sign without a cell is drawn as a plain
 * board in its colour.
 */
export function layoutSigns(
  signs: readonly SignFace[], cell: { width: number; height: number }, atlas: AtlasSize, warn: (message: string) => void = console.warn,
): Map<string, AtlasCell> {
  const cols = Math.floor(atlas.width / cell.width), rows = Math.floor(atlas.height / cell.height);
  const capacity = Math.max(0, cols * rows - 1);
  const out = new Map<string, AtlasCell>();
  const seen = new Set<string>();
  let overflow = 0;
  for (const s of signs) {
    const key = signKey(s);
    if (seen.has(key)) continue;
    seen.add(key);
    const problems = signProblems(s);
    if (problems.length > 0) {
      warn(`sign "${String(s.text)}": ${problems.join('; ')}; it is drawn as a blank board`);
      continue;
    }
    if (out.size >= capacity) {
      overflow++;
      continue;
    }
    const slot = out.size + 1;   // slot 0 is the plain cell
    out.set(key, { x: (slot % cols) * cell.width, y: Math.floor(slot / cols) * cell.height });
  }
  if (overflow > 0) warn(`sign atlas is full (${capacity} cells): ${overflow} more distinct sign${overflow === 1 ? '' : 's'} drawn as plain boards`);
  return out;
}

/** A sign's UV rectangle `[u0, v0, u1, v1]` for a cell of a canvas atlas drawn top-down (v = 1 is the canvas top), inset by one texel against bleeding. */
export function cellUv(c: AtlasCell, cell: { width: number; height: number }, atlas: AtlasSize): [number, number, number, number] {
  const inset = 1;
  return [
    (c.x + inset) / atlas.width,
    1 - (c.y + cell.height - inset) / atlas.height,
    (c.x + cell.width - inset) / atlas.width,
    1 - (c.y + inset) / atlas.height,
  ];
}

/**
 * One sign as a quad: its corners in world space, in order bottom-left, bottom-right, top-right, top-left as seen from
 * outside the wall (counter-clockwise from outside, so its front faces out), each SIGN_OFFSET m out of the wall.
 * Seen from outside, the wall's start `a` is on the right, so the text's left end is at the larger `u`.
 */
export interface SignQuad { corners: readonly [Vec3, Vec3, Vec3, Vec3]; width: number; height: number; normal: readonly [number, number]; sign: SignSpec }

/**
 * Turns sign requests into quads. In a board's request (`add`), `u` is the metres along the wall from `wall.a` to the
 * CENTRE of the board (as for every street part); in a blade's (`addBlade`), to the blade's edge nearest the wall. `y`
 * is the WORLD y of the sign's BOTTOM edge. Requests that are not finite or not positive in size, or on a zero-length
 * wall, are ignored.
 */
export class SignQuads implements SignSink {
  readonly quads: SignQuad[] = [];

  add(wall: Wall, opts: { u: number; y: number; width: number; height: number; sign: SignSpec }): void {
    const { u, y, width, height, sign } = opts;
    if (!usable(wall, u, y, width, height)) return;
    const dx = (wall.b[0] - wall.a[0]) / wall.length, dz = (wall.b[1] - wall.a[1]) / wall.length;
    const [nx, nz] = wall.normal;
    const point = (along: number, up: number): Vec3 => [wall.a[0] + dx * along + nx * SIGN_OFFSET, up, wall.a[1] + dz * along + nz * SIGN_OFFSET];
    const u0 = u - width / 2, u1 = u + width / 2;
    this.quads.push({
      corners: [point(u1, y), point(u0, y), point(u0, y + height), point(u1, y + height)],
      width, height, normal: [nx, nz], sign,
    });
  }

  /**
   * A blade: two quads back to back in the plane square to the wall at `u`, from `out` to `out + width` m out of it, one
   * facing each way along the wall. Each runs bottom-left, bottom-right, top-right, top-left as seen from its own side, so
   * both show the sign the right way round.
   */
  addBlade(wall: Wall, opts: { u: number; y: number; width: number; height: number; out: number; sign: SignSpec }): void {
    const { u, y, width, height, out, sign } = opts;
    if (!usable(wall, u, y, width, height) || !Number.isFinite(out)) return;
    const dx = (wall.b[0] - wall.a[0]) / wall.length, dz = (wall.b[1] - wall.a[1]) / wall.length;
    const [nx, nz] = wall.normal;
    const point = (o: number, up: number): Vec3 => [wall.a[0] + dx * u + nx * o, up, wall.a[1] + dz * u + nz * o];
    const near = out, far = out + width;
    for (const [fx, fz] of [[dx, dz], [-dx, -dz]] as const) {
      // Someone facing this side has (-facing) × up on their right: the end of the blade that lies that way is the text's right end.
      const nearOnRight = fz * nx - fx * nz < 0;
      const [left, right] = nearOnRight ? [far, near] : [near, far];
      this.quads.push({
        corners: [point(left, y), point(right, y), point(right, y + height), point(left, y + height)],
        width, height, normal: [fx, fz], sign,
      });
    }
  }
}

/** A sign request with a finite place and a finite, positive size on a wall of some length. */
function usable(wall: Wall, u: number, y: number, width: number, height: number): boolean {
  return wall.length > 0 && Number.isFinite(u) && Number.isFinite(y) && width > 0 && height > 0 && Number.isFinite(width) && Number.isFinite(height);
}
